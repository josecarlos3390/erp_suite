#!/usr/bin/env bash
# ============================================================================
# install.sh — instalación desde cero del ERP on-premise (Cliente B)
# ============================================================================
# Uso:
#   bash install.sh [--url URL] [--port N]
#                    [--tls [internal|acme|off]] [--domain DOMINIO] [--email EMAIL]
#                    [--https-port N] [--http-port N] [--yes] [--no-build]
#                    [--project-name NOMBRE] [--backend-port N] [--db-port N]
#
# Qué hace:
#   1. Comprueba Docker + Compose.
#   2. Crea `.env` desde `.env.example` (o repara el existente) con secretos
#      aleatorios fuertes si faltan / son de ejemplo: POSTGRES_PASSWORD (64 hex)
#      y JWT_SECRET (96 hex). Los secretos reales existentes NO se pisan. El
#      `.env` queda en permisos 600 y los secretos nunca se imprimen.
#   3. Con --tls (o TLS_MODE=internal|acme en .env) añade el overlay
#      docker-compose.tls.yml: Caddy publica HTTPS + redirect HTTP→HTTPS y el
#      frontend queda en loopback. Sin --tls, el stack es el directo :4300.
#   4. `docker compose up -d --build` (build de backend y frontend + arranque;
#      con TLS también arranca Caddy).
#   5. Espera a que backend (/health, con Prisma) y frontend respondan; en TLS
#      verifica además HTTPS, redirect, HSTS/CSP/Permissions-Policy y cabeceras.
#   6. Comprueba la empresa de ejemplo (si SEED_EXAMPLE=true).
#
# La primera instalación tarda varios minutos: construye dos imágenes (npm ci +
# Angular) y, si SEED_EXAMPLE=true, ejecuta el seed completo antes de escuchar
# en :3000. Es idempotente: si el stack ya está sano, repetirlo no rompe nada.
#
# TLS:
#   --tls                 activa TLS; sin valor elige `acme` si --domain es un
#                         dominio público y hay --email; si no, `internal`.
#                         `--tls=internal` = CA propia de Caddy (local/IP/LAN).
#                         `--tls=acme`     = dominio real (Let's Encrypt/ZeroSSL).
#                         `--tls=off`      = desactiva TLS (stack directo :4300).
#   --domain DOMINIO      dominio público (sin esquema ni puerto). localhost/Ip
#                         para internal; dominio real para acme.
#   --email EMAIL         correo de la cuenta ACME (obligatorio con acme).
#   --https-port N        puerto HTTPS publicado (por defecto 443; 8443 en pruebas).
#   --http-port N         puerto HTTP publicado para el redirect (por defecto 80;
#                         8080 en pruebas).
#
# Variables útiles: HEALTH_TIMEOUT (segundos; por defecto 1200),
#                   TLS_TIMEOUT (segundos de espera de HTTPS; por defecto 180),
#                   ONPREM_ENV_FILE (ruta alternativa de .env para pruebas).
# ============================================================================
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_lib.sh"

URL=""
URL_SET=0
HTTP_PORT=""
BACKEND_PORT_OPT=""
DB_PORT_OPT=""
PROJECT_NAME=""
TLS_OPT=""
TLS_OPT_SET=0
DOMAIN=""
DOMAIN_SET=0
EMAIL=""
EMAIL_SET=0
HTTPS_PORT_OPT=""
HTTPS_PORT_SET=0
HTTP_PORT_OPT=""
HTTP_PORT_SET=0
ASSUME_YES=0
BUILD=1

usage() {
  cat <<'EOF'
Uso: bash install.sh [opciones]

  --url URL           URL pública del ERP (FRONTEND_URL). Ej.: https://erp.miempresa.com
                      Con --tls se calcula sola; si la pasás debe coincidir con el vhost.
  --port N            Puerto loopback del frontend (FRONTEND_PORT). Por defecto 4300.
  --tls [MODO]        Activa TLS: internal (CA propia; local/IP/LAN), acme (dominio
                      real + Let's Encrypt/ZeroSSL) u off. Sin valor: acme si --domain
                      es un dominio público y hay --email; si no, internal.
  --domain DOMINIO    Dominio público (PUBLIC_DOMAIN), sin esquema ni puerto.
  --email EMAIL       Email de la cuenta ACME (TLS_EMAIL); obligatorio con acme.
  --https-port N      Puerto HTTPS publicado (TLS_HTTPS_PORT). Por defecto 443.
  --http-port N       Puerto HTTP para el redirect (TLS_HTTP_PORT). Por defecto 80.
  --project-name NAME Proyecto Compose (por defecto erp-onprem).
  --backend-port N    Puerto loopback del backend (BACKEND_PORT). Por defecto 3200.
  --db-port N         Puerto loopback de PostgreSQL (DB_PORT). Por defecto 55432.
  --yes, -y           No preguntar (toma los valores por defecto).
  --no-build          No reconstruir imágenes (usa las ya construidas).
  -h, --help          Muestra esta ayuda.

Ejemplos:
  # Producción con dominio real y TLS automático:
  bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com

  # Local / LAN / IP con CA interna de Caddy:
  bash install.sh --tls=internal --domain localhost

  # Prueba local en puertos propios sin tocar el stack de :4300:
  ONPREM_ENV_FILE=.env.tls-local bash install.sh --tls=internal --domain localhost \
      --https-port 8443 --http-port 8080 --port 4301 --backend-port 3201 \
      --db-port 55433 --project-name erp-onprem-tls
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --url)
      URL="${2:?--url requiere un valor}"
      URL_SET=1
      shift 2
      ;;
    --url=*)
      URL="${1#*=}"
      URL_SET=1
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
    --backend-port)
      BACKEND_PORT_OPT="${2:?--backend-port requiere un valor}"
      shift 2
      ;;
    --backend-port=*)
      BACKEND_PORT_OPT="${1#*=}"
      shift
      ;;
    --db-port)
      DB_PORT_OPT="${2:?--db-port requiere un valor}"
      shift 2
      ;;
    --db-port=*)
      DB_PORT_OPT="${1#*=}"
      shift
      ;;
    --project-name)
      PROJECT_NAME="${2:?--project-name requiere un valor}"
      shift 2
      ;;
    --project-name=*)
      PROJECT_NAME="${1#*=}"
      shift
      ;;
    --tls)
      TLS_OPT_SET=1
      if [[ $# -ge 2 && ( "$2" == "internal" || "$2" == "acme" || "$2" == "off" ) ]]; then
        TLS_OPT="$2"
        shift 2
      else
        TLS_OPT="auto"
        shift
      fi
      ;;
    --tls=*)
      TLS_OPT="${1#*=}"
      TLS_OPT_SET=1
      shift
      ;;
    --domain)
      DOMAIN="${2:?--domain requiere un valor}"
      DOMAIN_SET=1
      shift 2
      ;;
    --domain=*)
      DOMAIN="${1#*=}"
      DOMAIN_SET=1
      shift
      ;;
    --email)
      EMAIL="${2:?--email requiere un valor}"
      EMAIL_SET=1
      shift 2
      ;;
    --email=*)
      EMAIL="${1#*=}"
      EMAIL_SET=1
      shift
      ;;
    --https-port)
      HTTPS_PORT_OPT="${2:?--https-port requiere un valor}"
      HTTPS_PORT_SET=1
      shift 2
      ;;
    --https-port=*)
      HTTPS_PORT_OPT="${1#*=}"
      HTTPS_PORT_SET=1
      shift
      ;;
    --http-port)
      HTTP_PORT_OPT="${2:?--http-port requiere un valor}"
      HTTP_PORT_SET=1
      shift 2
      ;;
    --http-port=*)
      HTTP_PORT_OPT="${1#*=}"
      HTTP_PORT_SET=1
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

# ── Validaciones de opciones ────────────────────────────────────────────────
check_port_opt() {
  local name="$1" value="$2"
  if [[ -n "$value" ]] && { [[ ! "$value" =~ ^[0-9]+$ ]] || (( value < 1 || value > 65535 )); }; then
    echo "ERROR: ${name} debe ser un puerto 1..65535 (recibido: ${value})." >&2
    exit 2
  fi
}
check_port_opt "--port" "$HTTP_PORT"
check_port_opt "--backend-port" "$BACKEND_PORT_OPT"
check_port_opt "--db-port" "$DB_PORT_OPT"
check_port_opt "--https-port" "$HTTPS_PORT_OPT"
check_port_opt "--http-port" "$HTTP_PORT_OPT"
if [[ -n "$PROJECT_NAME" && ! "$PROJECT_NAME" =~ ^[a-z0-9][a-z0-9_-]*$ ]]; then
  echo "ERROR: --project-name solo admite minúsculas, dígitos, '-' y '_' (recibido: ${PROJECT_NAME})." >&2
  exit 2
fi
if [[ "$TLS_OPT_SET" == "1" ]]; then
  case "$TLS_OPT" in
    auto | internal | acme | off) ;;
    *)
      echo "ERROR: --tls inválido: '${TLS_OPT}' (valores: internal, acme, off; o sin valor)." >&2
      exit 2
      ;;
  esac
fi

# Dominio "público" = no localhost/*.local/*.internal/IP (candidato a ACME).
is_public_domain() {
  local d="$1"
  [[ "$d" =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]] && return 1
  case "$d" in
    localhost | *.localhost | *.local | *.internal | *.home.arpa) return 1 ;;
  esac
  return 0
}

# Imprime host y puerto (vacío si no hay) de una URL http(s)://host[:puerto]/...
# Uso: read -r URL_HOST URL_PORT < <(parse_url_host_port "$URL")
parse_url_host_port() {
  local u="$1" hostport host="" port=""
  hostport="${u#*://}"
  hostport="${hostport%%/*}"
  host="${hostport%%:*}"
  if [[ "$hostport" == *:* ]]; then
    port="${hostport##*:}"
  fi
  printf '%s %s\n' "$host" "$port"
}

require_docker

# ── 1. .env: crear o reparar (sin pisar secretos reales) ────────────────────
NEW_ENV=0
if [[ ! -f "$ENV_FILE" ]]; then
  NEW_ENV=1
  echo "→ No existe ${ENV_FILE}: generándolo desde .env.example con secretos aleatorios…"
  cp "$DEPLOY_DIR/.env.example" "$ENV_FILE"
  chmod 600 "$ENV_FILE" 2>/dev/null || true
else
  echo "→ .env existente: se conservan los secretos y los valores no indicados."
fi

# Opciones simples: se aplican tanto si el .env es nuevo como si ya existía.
OLD_FRONTEND_URL_BEFORE="$(read_env FRONTEND_URL)"
OLD_FRONTEND_PORT_BEFORE="$(read_env FRONTEND_PORT 4300)"
[[ -n "$PROJECT_NAME" ]] && set_env COMPOSE_PROJECT_NAME "$PROJECT_NAME"
[[ -n "$HTTP_PORT" ]] && set_env FRONTEND_PORT "$HTTP_PORT"
[[ -n "$BACKEND_PORT_OPT" ]] && set_env BACKEND_PORT "$BACKEND_PORT_OPT"
[[ -n "$DB_PORT_OPT" ]] && set_env DB_PORT "$DB_PORT_OPT"

# Secretos: se generan si faltan, son placeholder o no son fuertes. Un secreto
# real existente NUNCA se pisa (cambiarlo invalidaría sesiones/claves).
PG_CURRENT="$(read_env POSTGRES_PASSWORD)"
if secret_is_placeholder "$PG_CURRENT" || [[ ! "$PG_CURRENT" =~ ^[A-Za-z0-9_-]{24,}$ ]]; then
  set_env POSTGRES_PASSWORD "$(random_secret 32)"
  echo "  ✓ POSTGRES_PASSWORD generado (64 hex aleatorios; no se imprime)"
fi
JWT_CURRENT="$(read_env JWT_SECRET)"
if secret_is_placeholder "$JWT_CURRENT" || [[ ${#JWT_CURRENT} -lt 48 || "$JWT_CURRENT" =~ [[:space:]] ]]; then
  set_env JWT_SECRET "$(random_secret 48)"
  echo "  ✓ JWT_SECRET generado (96 hex aleatorios; no se imprime)"
fi
# Superadmin: placeholder de ejemplo → vacío = login deshabilitado. Un hash
# bcrypt real se conserva (validate_env comprueba su forma).
SA_HASH_CURRENT="$(read_env SUPERADMIN_PASSWORD_HASH)"
if [[ -n "$SA_HASH_CURRENT" ]] && secret_is_placeholder "$SA_HASH_CURRENT"; then
  set_env SUPERADMIN_PASSWORD_HASH ""
  echo "  ℹ SUPERADMIN_PASSWORD_HASH de ejemplo vaciado (superadmin deshabilitado)."
fi
ensure_env_perms

# ── 2. TLS y URL pública ────────────────────────────────────────────────────
CURRENT_TLS="$(read_env TLS_MODE off)"
TLS_REQUESTED=0
if (( TLS_OPT_SET || DOMAIN_SET || EMAIL_SET || HTTPS_PORT_SET || HTTP_PORT_SET )); then
  TLS_REQUESTED=1
fi

# Resolver modo final.
MODE="$CURRENT_TLS"
if (( NEW_ENV || TLS_REQUESTED )); then
  if (( TLS_OPT_SET )); then
    MODE="$TLS_OPT"
  elif [[ "$CURRENT_TLS" != "off" ]]; then
    MODE="$CURRENT_TLS"
  else
    MODE="auto"
  fi
fi

# "auto": acme si el dominio es público y hay email; si no, internal.
if [[ "$MODE" == "auto" ]]; then
  if [[ -n "$DOMAIN" ]]; then
    AUTO_DOMAIN="$DOMAIN"
  elif [[ -n "$(read_env PUBLIC_DOMAIN)" ]]; then
    AUTO_DOMAIN="$(read_env PUBLIC_DOMAIN)"
  elif (( URL_SET )); then
    read -r URL_HOST URL_PORT < <(parse_url_host_port "$URL")
    AUTO_DOMAIN="$URL_HOST"
  else
    AUTO_DOMAIN="localhost"
  fi
  AUTO_EMAIL="$EMAIL"
  [[ -z "$AUTO_EMAIL" ]] && AUTO_EMAIL="$(read_env TLS_EMAIL)"
  if is_public_domain "$AUTO_DOMAIN" && [[ -n "$AUTO_EMAIL" ]]; then
    MODE="acme"
  else
    MODE="internal"
  fi
fi

if [[ "$MODE" == "off" ]]; then
  if (( TLS_OPT_SET )) && [[ "$TLS_OPT" == "off" ]]; then
    set_env TLS_MODE off
    # Volver al stack directo: el frontend vuelve a publicarse y la URL deja de
    # ser https (salvo que el operador use un reverse proxy externo y la ajuste).
    set_env FRONTEND_BIND 0.0.0.0
    OLD_URL="$(read_env FRONTEND_URL)"
    OLD_DOMAIN="$(read_env PUBLIC_DOMAIN)"
    FRONTEND_PORT_NOW="$(read_env FRONTEND_PORT 4300)"
    if [[ "$OLD_URL" == https://* && -n "$OLD_DOMAIN" ]]; then
      if [[ "$FRONTEND_PORT_NOW" == "80" ]]; then
        set_env FRONTEND_URL "http://${OLD_DOMAIN}"
      else
        set_env FRONTEND_URL "http://${OLD_DOMAIN}:${FRONTEND_PORT_NOW}"
      fi
    fi
    echo "  ℹ TLS desactivado: stack directo en :${FRONTEND_PORT_NOW} (revisá FRONTEND_URL/FRONTEND_BIND)."
  fi
  if (( URL_SET )); then
    URL="${URL%/}"
    if [[ ! "$URL" =~ ^https?://[^[:space:]]+$ ]]; then
      echo "ERROR: URL inválida: '${URL}' (debe empezar por http:// o https://)." >&2
      exit 2
    fi
    set_env FRONTEND_URL "$URL"
    if [[ "$URL" == https://* ]]; then
      echo "  ⚠ FRONTEND_URL es https:// pero TLS_MODE=off: se asume un reverse proxy" >&2
      echo "    EXTERNO delante de :$(read_env FRONTEND_PORT 4300) (ver README §6)." >&2
    fi
  elif (( NEW_ENV )) && [[ -z "$(read_env FRONTEND_URL)" || "$(read_env FRONTEND_URL)" == "http://localhost:4300" ]]; then
    FRONTEND_PORT_NOW="$(read_env FRONTEND_PORT 4300)"
    set_env FRONTEND_URL "http://localhost:${FRONTEND_PORT_NOW}"
  elif [[ -n "$HTTP_PORT" ]]; then
    # Cambió --port en un stack directo: mantener la URL local coherente.
    FRONTEND_PORT_NOW="$(read_env FRONTEND_PORT 4300)"
    if [[ "$OLD_FRONTEND_URL_BEFORE" == "http://localhost:${OLD_FRONTEND_PORT_BEFORE}" || "$OLD_FRONTEND_URL_BEFORE" == "http://127.0.0.1:${OLD_FRONTEND_PORT_BEFORE}" ]]; then
      set_env FRONTEND_URL "http://localhost:${FRONTEND_PORT_NOW}"
    fi
  fi
  echo "  TLS: off (stack directo; para producción usar --tls=acme o --tls=internal)"
else
  # ── Resolver dominio / puertos / email / URL ──
  EXISTING_DOMAIN="$(read_env PUBLIC_DOMAIN)"
  EXISTING_EMAIL="$(read_env TLS_EMAIL)"
  EXISTING_HTTPS="$(read_env TLS_HTTPS_PORT)"
  EXISTING_HTTP="$(read_env TLS_HTTP_PORT)"
  URL_HOST=""
  URL_PORT=""
  if (( URL_SET )); then
    URL="${URL%/}"
    if [[ ! "$URL" =~ ^https://[^[:space:]]+$ ]]; then
      echo "ERROR: con TLS activo, --url debe empezar por https:// (recibido: '${URL}')." >&2
      echo "       El vhost HTTPS se calcula con --domain y --https-port; --url es redundante." >&2
      exit 2
    fi
    read -r URL_HOST URL_PORT < <(parse_url_host_port "$URL")
  fi

  FINAL_DOMAIN="$DOMAIN"
  if [[ -z "$FINAL_DOMAIN" ]]; then
    FINAL_DOMAIN="$EXISTING_DOMAIN"
  fi
  if [[ -z "$FINAL_DOMAIN" && -n "$URL_HOST" ]]; then
    FINAL_DOMAIN="$URL_HOST"
  fi
  if [[ -z "$FINAL_DOMAIN" ]]; then
    if [[ "$MODE" == "acme" ]]; then
      echo "ERROR: TLS_MODE=acme exige --domain (o --url https://<dominio>) y --email." >&2
      echo "       Ej.: bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com" >&2
      exit 2
    fi
    FINAL_DOMAIN="localhost"
  fi

  FINAL_HTTPS_PORT="$HTTPS_PORT_OPT"
  if [[ -z "$FINAL_HTTPS_PORT" ]]; then
    # Si --url trae puerto explícito, manda sobre el valor por defecto/heredado.
    if [[ -n "$URL_PORT" ]]; then
      FINAL_HTTPS_PORT="$URL_PORT"
    elif [[ "$CURRENT_TLS" != "off" || "$TLS_REQUESTED" == "1" ]]; then
      FINAL_HTTPS_PORT="${EXISTING_HTTPS:-443}"
    else
      FINAL_HTTPS_PORT="443"
    fi
  fi
  FINAL_HTTP_PORT="$HTTP_PORT_OPT"
  if [[ -z "$FINAL_HTTP_PORT" ]]; then
    FINAL_HTTP_PORT="${EXISTING_HTTP:-80}"
  fi
  FINAL_EMAIL="$EMAIL"
  if [[ -z "$FINAL_EMAIL" ]]; then
    FINAL_EMAIL="$EXISTING_EMAIL"
  fi

  # URL esperada del navegador (origen exacto, sin barra final).
  if [[ "$FINAL_HTTPS_PORT" == "443" ]]; then
    EXPECTED_URL="https://${FINAL_DOMAIN}"
  else
    EXPECTED_URL="https://${FINAL_DOMAIN}:${FINAL_HTTPS_PORT}"
  fi
  if (( URL_SET )) && [[ "$URL" != "$EXPECTED_URL" ]]; then
    echo "ERROR: --url '${URL}' no coincide con el vhost HTTPS (${EXPECTED_URL})." >&2
    echo "       Pasá --domain ${FINAL_DOMAIN} --https-port ${FINAL_HTTPS_PORT} y omití --url, o corregí --url." >&2
    exit 2
  fi

  set_env TLS_MODE "$MODE"
  set_env PUBLIC_DOMAIN "$FINAL_DOMAIN"
  set_env TLS_EMAIL "$FINAL_EMAIL"
  set_env TLS_HTTPS_PORT "$FINAL_HTTPS_PORT"
  set_env TLS_HTTP_PORT "$FINAL_HTTP_PORT"
  set_env FRONTEND_URL "$EXPECTED_URL"
  # El nginx interno NO se publica: el único puerto público es Caddy.
  set_env FRONTEND_BIND 127.0.0.1

  echo "  ✓ TLS_MODE=${MODE}: https://${FINAL_DOMAIN}:${FINAL_HTTPS_PORT} (redirect desde :${FINAL_HTTP_PORT})"
  if [[ "$MODE" == "internal" ]]; then
    echo "    CA interna de Caddy: los clientes deben confiar en la CA raíz o aceptar el aviso (README §6)."
  else
    echo "    ACME: requiere DNS ${FINAL_DOMAIN} → IP del servidor y 80/443 accesibles desde Internet."
  fi
fi

require_env_file

FINAL_PORT="$(read_env FRONTEND_PORT 4300)"
FINAL_URL="$(read_env FRONTEND_URL)"
FINAL_BACKEND_PORT="$(read_env BACKEND_PORT 3200)"
FINAL_DB_PORT="$(read_env DB_PORT 55432)"
FINAL_TLS_MODE="$(read_env TLS_MODE off)"
SEED_EXAMPLE="$(read_env SEED_EXAMPLE true)"
echo "  Proyecto Compose : $(read_env COMPOSE_PROJECT_NAME erp-onprem)"
echo "  URL pública      : ${FINAL_URL}"
if [[ "$FINAL_TLS_MODE" == "off" ]]; then
  echo "  Frontend local   : http://127.0.0.1:${FINAL_PORT}"
else
  echo "  TLS              : ${FINAL_TLS_MODE} · https://$(read_env PUBLIC_DOMAIN):$(read_env TLS_HTTPS_PORT 443) · redirect :$(read_env TLS_HTTP_PORT 80)"
  echo "  Frontend local   : http://127.0.0.1:${FINAL_PORT} (solo loopback; el público es Caddy)"
fi
echo "  Backend (loopback): http://127.0.0.1:${FINAL_BACKEND_PORT}"
echo "  PostgreSQL (loopback): 127.0.0.1:${FINAL_DB_PORT}/$(read_env POSTGRES_DB erp_onprem)"

# Validar la interpolación del compose (base + overlay TLS si aplica) antes de construir.
compose config -q

# ── 3. Build + up ──────────────────────────────────────────────────────────
STARTED=$SECONDS
echo ""
if [[ "$FINAL_TLS_MODE" == "off" ]]; then
  echo "→ Construyendo imágenes y levantando el stack…"
else
  echo "→ Construyendo imágenes y levantando el stack con TLS (TLS_MODE=${FINAL_TLS_MODE})…"
fi
echo "  (primera vez: npm ci + build Angular + build NestJS + seed; puede tardar varios minutos)"
if [[ "$BUILD" == "1" ]]; then
  compose up -d --build
else
  compose up -d
fi
echo "  ✓ docker compose up terminó a los $((SECONDS - STARTED))s"

# ── 4. Health ──────────────────────────────────────────────────────────────
wait_stack_healthy "${HEALTH_TIMEOUT:-1200}"
if [[ "$FINAL_TLS_MODE" != "off" ]]; then
  wait_tls_healthy "${TLS_TIMEOUT:-180}"
  verify_tls_public
fi

# ── 5. Verificación funcional mínima (sin credenciales) ───────────────────
TENANTS_JSON="$(http_get "http://127.0.0.1:${FINAL_PORT}/api/tenants/active" 10 || true)"
if [[ "$TENANTS_JSON" == *'"slug":"default"'* ]]; then
  echo "  ✓ empresa de ejemplo 'default' visible en GET /api/tenants/active"
elif [[ "$SEED_EXAMPLE" == "true" ]]; then
  echo "  ⚠ SEED_EXAMPLE=true pero 'default' no aparece en /api/tenants/active." >&2
  echo "    Revisá: docker compose logs backend | tail -120" >&2
else
  echo "  ℹ SEED_EXAMPLE=${SEED_EXAMPLE}: base sin empresa de ejemplo (provisión propia)."
fi

# ── 6. Resumen ─────────────────────────────────────────────────────────────
TOTAL=$((SECONDS - STARTED))
if [[ "$FINAL_TLS_MODE" == "off" ]]; then
  PUBLIC_BASE="http://localhost:${FINAL_PORT}"
  HEALTH_URL="http://localhost:${FINAL_PORT}/health"
else
  PUBLIC_BASE="$(read_env FRONTEND_URL)"
  HEALTH_URL="${PUBLIC_BASE}/health"
fi
echo ""
echo "============================================================================"
echo " ERP ON-PREMISE instalado y sano en ${TOTAL}s"
echo "============================================================================"
echo "  ERP (usuarios)   : ${PUBLIC_BASE}"
if [[ "$FINAL_TLS_MODE" != "off" ]]; then
  echo "  Local (loopback) : http://127.0.0.1:${FINAL_PORT} (solo host; no usar en navegadores remotos)"
  echo "  API (vía TLS)    : ${PUBLIC_BASE}/api  (p. ej. /api/tenants/active)"
  echo "  Health (TLS)     : ${HEALTH_URL}"
  echo "  Redirect HTTP    : http://$(read_env PUBLIC_DOMAIN):$(read_env TLS_HTTP_PORT 80)/ → ${PUBLIC_BASE}/"
  echo "  Swagger/metrics  : CERRADOS en el vhost público; por loopback al backend:"
  echo "                     http://127.0.0.1:${FINAL_BACKEND_PORT}/api  ·  /api-json  ·  /metrics"
  if [[ "$FINAL_TLS_MODE" == "internal" ]]; then
    echo "  CA interna       : volumen $(read_env COMPOSE_PROJECT_NAME erp-onprem)_caddy_data →"
    echo "                     /data/caddy/pki/authorities/local/root.crt (ver README §6)"
  fi
else
  echo "  Local            : http://localhost:${FINAL_PORT}"
  echo "  API (vía nginx)  : http://localhost:${FINAL_PORT}/api  (p. ej. /api/tenants/active)"
  echo "  Swagger/metrics  : CERRADOS en el vhost público; por loopback al backend:"
  echo "                     http://127.0.0.1:${FINAL_BACKEND_PORT}/api  ·  /api-json  ·  /metrics"
  echo "  Health           : http://localhost:${FINAL_PORT}/health"
fi
if [[ "$SEED_EXAMPLE" == "true" ]]; then
  echo ""
  echo "  Datos de ejemplo : empresa 'default' · usuario admin / admin123"
  echo "  → CAMBIAR la contraseña de admin en el primer acceso (Usuarios → admin)."
fi
echo ""
echo "  Operación:"
if [[ "$FINAL_TLS_MODE" == "off" ]]; then
  echo "    docker compose ps                 # estado"
  echo "    docker compose logs -f backend    # logs"
else
  echo "    docker compose -f docker-compose.yml -f docker-compose.tls.yml ps"
  echo "    docker compose -f docker-compose.yml -f docker-compose.tls.yml logs -f caddy backend"
fi
echo "    bash backup.sh                    # backup ahora"
echo "    bash update.sh                    # actualizar (backup + rebuild + migraciones)"
echo "    bash restore.sh --latest          # restaurar (pide confirmación)"
echo "    docker compose down               # parar (los datos quedan en el volumen)"
echo ""
if [[ "$FINAL_TLS_MODE" == "off" ]]; then
  echo "  Antes de exponerlo a Internet: activá TLS (bash install.sh --tls=acme --domain … --email …"
  echo "  o --tls=internal para LAN/IP), cambiá admin/admin123 y revisá README §6/§12."
else
  echo "  TLS activo (${FINAL_TLS_MODE}). Revisá README §6 (DNS, CA interna, renovación, firewall) y"
  echo "  cambiá admin/admin123. El .env contiene secretos: respaldalo aparte."
fi
echo "============================================================================"
compose ps
