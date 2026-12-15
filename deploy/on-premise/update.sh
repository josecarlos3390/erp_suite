#!/usr/bin/env bash
# ============================================================================
# update.sh — actualización del stack on-premise (Cliente B) sin perder datos
# ============================================================================
# Uso:
#   bash update.sh [--skip-backup] [--pull]
#
# Flujo:
#   1. Backup de la base ANTES de tocar nada (salvo --skip-backup).
#   2. Reconstruye las imágenes con el código actual (docker compose build).
#      --pull fuerza a refrescar las imágenes base (node, nginx, postgres).
#   3. `docker compose up -d`: recrea backend/frontend si cambió la imagen o el
#      entorno. El entrypoint del backend corre `prisma migrate deploy` + SQL
#      manuales; el seed de ejemplo NO se repite (marcador `_onprem_state`).
#      Si `.env` tiene TLS_MODE=internal|acme, los scripts añaden el overlay
#      docker-compose.tls.yml: Caddy se crea/recrea y sirve HTTPS.
#   4. Espera health, verifica TLS (si aplica) y compara conteos de tablas
#      clave antes/después.
#
# El volumen `erp-onprem_pgdata` no se toca: `up`/`down` (sin -v) lo conservan.
# Rollback: ver README §"Actualización y rollback" (restaurar dump + volver a
# la etiqueta ERPNET_VERSION anterior).
# ============================================================================
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_lib.sh"

SKIP_BACKUP=0
PULL=0

usage() {
  cat <<'EOF'
Uso: bash update.sh [opciones]

  --skip-backup   No hace backup previo (no recomendado en producción).
  --pull          Fuerza `docker compose build --pull` (refresca imágenes base).
  -h, --help      Muestra esta ayuda.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-backup)
      SKIP_BACKUP=1
      shift
      ;;
    --pull)
      PULL=1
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

require_docker
require_env_file

STARTED=$SECONDS
STACK_RUNNING=0
if [[ -n "$(compose ps -q backend 2>/dev/null || true)" ]]; then
  STACK_RUNNING=1
fi

COUNTS_BEFORE="n/a"
if [[ "$STACK_RUNNING" == "1" && -n "$(compose ps -q db 2>/dev/null || true)" ]]; then
  COUNTS_BEFORE="$(db_counts 2>/dev/null || echo 'n/a')"
fi
echo "→ Conteos antes de actualizar: ${COUNTS_BEFORE}"

# ── 1. Backup previo ───────────────────────────────────────────────────────
if [[ "$SKIP_BACKUP" == "0" ]]; then
  if [[ "$STACK_RUNNING" == "1" ]]; then
    echo ""
    echo "→ Backup previo a la actualización…"
    bash "$DEPLOY_DIR/backup.sh" --label pre-update | sed 's/^/  /'
  else
    echo "⚠ El stack no está corriendo: se omite el backup previo (no hay base que volcar)." >&2
  fi
else
  echo "⚠ --skip-backup: NO se hizo backup previo." >&2
fi

# ── 2. Build ───────────────────────────────────────────────────────────────
echo ""
echo "→ Reconstruyendo imágenes (ERPNET_VERSION=$(read_env ERPNET_VERSION local))…"
BUILD_ARGS=()
if [[ "$PULL" == "1" ]]; then
  BUILD_ARGS+=(--pull)
fi
compose build "${BUILD_ARGS[@]}" 

# ── 3. Recrear servicios ───────────────────────────────────────────────────
echo ""
echo "→ Aplicando cambios (docker compose up -d; migraciones idempotentes)…"
compose up -d --remove-orphans

# ── 4. Health ──────────────────────────────────────────────────────────────
wait_stack_healthy "${HEALTH_TIMEOUT:-900}"
TLS_MODE_NOW="$(read_env TLS_MODE off)"
if [[ "$TLS_MODE_NOW" != "off" ]]; then
  wait_tls_healthy "${TLS_TIMEOUT:-180}"
  verify_tls_public
fi

# ── 5. Verificación de datos ───────────────────────────────────────────────
COUNTS_AFTER="$(db_counts 2>/dev/null || echo 'n/a')"
echo "→ Conteos después de actualizar: ${COUNTS_AFTER}"
if [[ "$COUNTS_BEFORE" != "n/a" && "$COUNTS_BEFORE" != "$COUNTS_AFTER" ]]; then
  echo "  ⚠ Los conteos cambiaron (puede ser normal si hubo actividad durante el update)." >&2
  echo "    Antes:   ${COUNTS_BEFORE}" >&2
  echo "    Después: ${COUNTS_AFTER}" >&2
else
  echo "  ✓ Conteos de tablas clave idénticos antes/después (sin pérdida de datos)."
fi

echo ""
echo "============================================================================"
echo " Actualización completada en $((SECONDS - STARTED))s"
echo "============================================================================"
echo "  Versión de imagen: $(read_env ERPNET_VERSION local)"
echo "  ERP: $(read_env FRONTEND_URL)"
if [[ "$TLS_MODE_NOW" != "off" ]]; then
  echo "  TLS: ${TLS_MODE_NOW} · https://$(read_env PUBLIC_DOMAIN):$(read_env TLS_HTTPS_PORT 443) · redirect :$(read_env TLS_HTTP_PORT 80)"
fi
echo "  Si algo no funciona: revisá 'docker compose logs backend' y, si hace falta,"
echo "  restaurá el backup 'pre-update' con: bash restore.sh --latest"
echo "============================================================================"
compose ps
