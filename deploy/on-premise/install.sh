#!/usr/bin/env bash
# ============================================================================
# install.sh — instalación desde cero del ERP on-premise (Cliente B)
# ============================================================================
# Uso:
#   bash install.sh [--url https://erp.miempresa.com] [--port 4300] [--yes] [--no-build]
#
# Qué hace:
#   1. Comprueba Docker + Compose.
#   2. Si no existe `.env`, lo crea desde `.env.example` con POSTGRES_PASSWORD y
#      JWT_SECRET aleatorios; FRONTEND_URL sale de --url (o se pregunta / localhost).
#   3. `docker compose up -d --build` (build de backend y frontend + arranque).
#   4. Espera a que backend (/health, con Prisma) y frontend respondan.
#   5. Comprueba la empresa de ejemplo (si SEED_EXAMPLE=true).
#
# La primera instalación tarda varios minutos: construye dos imágenes (npm ci +
# Angular) y, si SEED_EXAMPLE=true, ejecuta el seed completo antes de escuchar
# en :3000. Es idempotente: si el stack ya está sano, repetirlo no rompe nada.
# ============================================================================
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_lib.sh"

URL=""
HTTP_PORT=""
ASSUME_YES=0
BUILD=1

usage() {
  cat <<'EOF'
Uso: bash install.sh [opciones]

  --url URL        URL pública del ERP (FRONTEND_URL). Ej.: https://erp.miempresa.com
                   Si se omite y no hay .env: se pregunta (o http://localhost:<puerto>).
  --port N         Puerto local del frontend (FRONTEND_PORT). Por defecto 4300.
  --yes, -y        No preguntar (toma los valores por defecto).
  --no-build       No reconstruir imágenes (usa las ya construidas).
  -h, --help       Muestra esta ayuda.

Variables útiles: HEALTH_TIMEOUT (segundos; por defecto 1200).
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --url)
      URL="${2:?--url requiere un valor}"
      shift 2
      ;;
    --url=*)
      URL="${1#*=}"
      shift
      ;;
    --port)
      HTTP_PORT="${2:?--port requiere un valor}"
      shift 2
      ;;
    --port=*)
      HTTP_PORT="${1#*=}"
      shift
      ;;
    --yes | -y)
      ASSUME_YES=1
      shift
      ;;
    --no-build)
      BUILD=0
      shift
      ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      echo "ERROR: opción desconocida: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

if [[ -n "$HTTP_PORT" && ! "$HTTP_PORT" =~ ^[0-9]+$ ]]; then
  echo "ERROR: --port debe ser numérico (recibido: $HTTP_PORT)." >&2
  exit 2
fi

require_docker

# ── 1. .env ────────────────────────────────────────────────────────────────
if [[ ! -f "$ENV_FILE" ]]; then
  echo "→ No existe .env: generándolo desde .env.example con secretos aleatorios…"
  cp "$DEPLOY_DIR/.env.example" "$ENV_FILE"
  chmod 600 "$ENV_FILE" 2>/dev/null || true

  PG_SECRET="$(random_secret 24)"
  JWT_SECRET_VALUE="$(random_secret 32)"

  if [[ -z "$HTTP_PORT" ]]; then
    HTTP_PORT="$(read_env FRONTEND_PORT 4300)"
  fi
  if [[ -z "$URL" ]]; then
    if [[ "$ASSUME_YES" == "1" || ! -t 0 ]]; then
      URL="http://localhost:${HTTP_PORT}"
    else
      read -r -p "URL pública del ERP (ej. https://erp.miempresa.com) [http://localhost:${HTTP_PORT}]: " URL
      URL="${URL:-http://localhost:${HTTP_PORT}}"
    fi
  fi
  URL="${URL%/}"
  if [[ ! "$URL" =~ ^https?://[^[:space:]]+$ ]]; then
    echo "ERROR: URL inválida: '$URL' (debe empezar por http:// o https://)." >&2
    exit 2
  fi

  # Valores generados = hex; reemplazo con | como delimitador (sin caracteres especiales).
  sed -i \
    -e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=${PG_SECRET}|" \
    -e "s|^JWT_SECRET=.*|JWT_SECRET=${JWT_SECRET_VALUE}|" \
    -e "s|^FRONTEND_URL=.*|FRONTEND_URL=${URL}|" \
    -e "s|^FRONTEND_PORT=.*|FRONTEND_PORT=${HTTP_PORT}|" \
    "$ENV_FILE"

  echo "  ✓ .env creado: POSTGRES_PASSWORD y JWT_SECRET aleatorios; FRONTEND_URL=${URL}"
  echo "  ⚠ Revisá .env si el cliente publica el ERP en otro dominio/puerto:"
  echo "    FRONTEND_URL debe ser el origen EXACTO con el que se abre el ERP (sin barra final)."
  echo "    Después de editarlo: bash update.sh"
else
  echo "→ .env existente: se conserva tal cual (no se pisan secretos ni URL)."
  if [[ -n "$URL" ]]; then
    echo "  ⚠ Se ignoró --url porque .env ya existe; editá FRONTEND_URL en .env y corré: bash update.sh" >&2
  fi
fi

require_env_file

FINAL_PORT="$(read_env FRONTEND_PORT 4300)"
FINAL_URL="$(read_env FRONTEND_URL)"
SEED_EXAMPLE="$(read_env SEED_EXAMPLE true)"
echo "  Proyecto Compose : $(read_env COMPOSE_PROJECT_NAME erp-onprem)"
echo "  URL pública      : ${FINAL_URL}"
echo "  Frontend local   : http://127.0.0.1:${FINAL_PORT}"
echo "  Backend (loopback): http://127.0.0.1:$(read_env BACKEND_PORT 3200)"
echo "  PostgreSQL (loopback): 127.0.0.1:$(read_env DB_PORT 55432)/$(read_env POSTGRES_DB erp_onprem)"

# Validar la interpolación del compose antes de construir nada.
compose config -q

# ── 2. Build + up ─────────────────────────────────────────────────────────
STARTED=$SECONDS
echo ""
echo "→ Construyendo imágenes y levantando el stack…"
echo "  (primera vez: npm ci + build Angular + build NestJS + seed; puede tardar varios minutos)"
if [[ "$BUILD" == "1" ]]; then
  compose up -d --build
else
  compose up -d
fi
echo "  ✓ docker compose up terminó a los $((SECONDS - STARTED))s"

# ── 3. Health ──────────────────────────────────────────────────────────────
wait_stack_healthy "${HEALTH_TIMEOUT:-1200}"

# ── 4. Verificación funcional mínima (sin credenciales) ───────────────────
TENANTS_JSON="$(http_get "http://127.0.0.1:${FINAL_PORT}/api/tenants/active" 10 || true)"
if [[ "$TENANTS_JSON" == *'"slug":"default"'* ]]; then
  echo "  ✓ empresa de ejemplo 'default' visible en GET /api/tenants/active"
elif [[ "$SEED_EXAMPLE" == "true" ]]; then
  echo "  ⚠ SEED_EXAMPLE=true pero 'default' no aparece en /api/tenants/active." >&2
  echo "    Revisá: docker compose logs backend | tail -120" >&2
else
  echo "  ℹ SEED_EXAMPLE=${SEED_EXAMPLE}: base sin empresa de ejemplo (provisión propia)."
fi

# ── 5. Resumen ─────────────────────────────────────────────────────────────
TOTAL=$((SECONDS - STARTED))
echo ""
echo "============================================================================"
echo " ERP ON-PREMISE instalado y sano en ${TOTAL}s"
echo "============================================================================"
echo "  ERP (usuarios)   : ${FINAL_URL}"
echo "  Local            : http://localhost:${FINAL_PORT}"
echo "  API (vía nginx)  : http://localhost:${FINAL_PORT}/api  (p. ej. /api/tenants/active)"
echo "  Swagger          : http://localhost:${FINAL_PORT}/api-docs"
echo "  Health           : http://localhost:${FINAL_PORT}/health"
if [[ "$SEED_EXAMPLE" == "true" ]]; then
  echo ""
  echo "  Datos de ejemplo : empresa 'default' · usuario admin / admin123"
  echo "  → CAMBIAR la contraseña de admin en el primer acceso (Usuarios → admin)."
fi
echo ""
echo "  Operación:"
echo "    docker compose ps                 # estado"
echo "    docker compose logs -f backend    # logs"
echo "    bash backup.sh                    # backup ahora"
echo "    bash update.sh                    # actualizar (backup + rebuild + migraciones)"
echo "    bash restore.sh --latest          # restaurar (pide confirmación)"
echo "    docker compose down               # parar (los datos quedan en el volumen)"
echo ""
echo "  Antes de exponerlo a Internet: TLS + reverse proxy (ver README §TLS) y"
echo "  cambiar admin/admin123. El .env contiene secretos: respaldalo aparte."
echo "============================================================================"
compose ps
