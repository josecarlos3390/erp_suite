#!/usr/bin/env bash
# ============================================================================
# backup.sh — backup lógico de PostgreSQL del stack on-premise (Cliente B)
# ============================================================================
# Uso:
#   bash backup.sh [--label pre-update] [--keep N]
#
# Qué hace:
#   - `pg_dump --format=custom` dentro del contenedor `db` (no necesita parar la
#     aplicación: pg_dump toma un snapshot consistente).
#   - Escribe el dump en backups/ como erp-onprem-AAAAMMDD-HHMMSS[-label].dump
#     con su .sha256 al lado (para verificar en restore.sh).
#   - Retención: conserva los últimos BACKUP_KEEP (14 por defecto) dumps y
#     borra los más antiguos con su .sha256.
#   - NO incluye `.env` (secretos): respaldalo aparte en un gestor de contraseñas.
#
# Cron sugerido (diario 02:00, hora del servidor):
#   0 2 * * * cd /opt/erp-onprem && bash backup.sh >> backups/cron.log 2>&1
# Copiá los dumps fuera del servidor (rsync/S3/almacenamiento del cliente):
#   un backup en el mismo disco NO protege de un fallo de disco.
# ============================================================================
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_lib.sh"

LABEL=""
KEEP=""
usage() {
  cat <<'EOF'
Uso: bash backup.sh [opciones]

  --label TEXTO   Sufijo del nombre del dump (ej. pre-update, manual).
  --keep N        Retención: cuántos dumps conservar (por defecto BACKUP_KEEP de .env, 14).
  -h, --help      Muestra esta ayuda.

Variables: BACKUP_DIR (carpeta destino; por defecto ./backups).
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --label)
      LABEL="${2:?--label requiere un valor}"
      shift 2
      ;;
    --label=*)
      LABEL="${1#*=}"
      shift
      ;;
    --keep)
      KEEP="${2:?--keep requiere un valor}"
      shift 2
      ;;
    --keep=*)
      KEEP="${1#*=}"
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
require_running db

# Precedencia: variable de entorno BACKUP_DIR (si se exporta) > BACKUP_DIR de
# .env > ./backups. Una ruta relativa se resuelve contra el directorio del paquete.
DEST="${BACKUP_DIR:-$(read_env BACKUP_DIR "${DEPLOY_DIR}/backups")}"
case "$DEST" in
  /*) ;;
  [A-Za-z]:[\\/]*) ;;
  *) DEST="${DEPLOY_DIR}/${DEST}" ;;
esac
mkdir -p "$DEST"

if [[ -z "$KEEP" ]]; then
  KEEP="$(read_env BACKUP_KEEP 14)"
fi
if ! [[ "$KEEP" =~ ^[0-9]+$ ]] || (( KEEP < 1 )); then
  echo "ERROR: --keep debe ser un entero >= 1 (recibido: $KEEP)." >&2
  exit 2
fi

SAFE_LABEL="$(printf '%s' "$LABEL" | tr -c 'A-Za-z0-9_.-' '-' | sed 's/^-*//; s/-*$//')"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
NAME="erp-onprem-${STAMP}${SAFE_LABEL:+-$SAFE_LABEL}.dump"
FILE="${DEST}/${NAME}"
TMP="${FILE}.tmp"
USER_DB="$(read_env POSTGRES_USER erp)"
NAME_DB="$(read_env POSTGRES_DB erp_onprem)"

STARTED=$SECONDS
echo "→ Backup de PostgreSQL (${NAME_DB}) → ${FILE}"
echo "  pg_dump --format=custom (snapshot consistente; la app puede seguir operando)…"

# `docker compose exec -T` evita TTY y permite redirigir stdout; el dump va a un
# fichero temporal y se renombra solo si pg_dump termina bien.
trap 'rm -f "$TMP"' EXIT
if ! compose exec -T db pg_dump -U "$USER_DB" -d "$NAME_DB" \
  --format=custom --compress=6 --no-owner --no-privileges > "$TMP"; then
  echo "ERROR: pg_dump falló; no se generó backup." >&2
  exit 1
fi
mv "$TMP" "$FILE"
trap - EXIT

SIZE_BYTES="$(wc -c < "$FILE" | tr -d '[:space:]')"
if (( SIZE_BYTES < 1024 )); then
  echo "ERROR: el dump mide ${SIZE_BYTES} bytes (demasiado pequeño); se descarta." >&2
  rm -f "$FILE"
  exit 1
fi
HASH="$(sha256_file "$FILE")"
printf '%s  %s\n' "$HASH" "$NAME" > "${FILE}.sha256"

# ── Retención ──────────────────────────────────────────────────────────────
shopt -s nullglob
DUMPS=( "${DEST}"/erp-onprem-*.dump )
shopt -u nullglob
REMOVED=0
if (( ${#DUMPS[@]} > KEEP )); then
  mapfile -t SORTED < <(ls -1t -- "${DUMPS[@]}")
  for OLD in "${SORTED[@]:$KEEP}"; do
    rm -f -- "$OLD" "${OLD}.sha256"
    REMOVED=$((REMOVED + 1))
  done
fi
REMAINING=$((${#DUMPS[@]} - REMOVED))

ELAPSED=$((SECONDS - STARTED))
echo ""
echo "============================================================================"
echo " Backup OK en ${ELAPSED}s"
echo "============================================================================"
echo "  Archivo   : ${FILE}"
echo "  Tamaño    : $(human_size "$SIZE_BYTES") (${SIZE_BYTES} bytes)"
echo "  SHA-256   : ${HASH}"
echo "  Verificar : (cd \"${DEST}\" && sha256sum -c \"${NAME}.sha256\")"
echo "  Retención : ${REMAINING} dump(s) (se conservan los últimos ${KEEP}; borrados ahora: ${REMOVED})"
echo "  Siguiente : copiá el dump fuera del servidor (offsite) y probá restore.sh en un entorno de prueba."
echo "============================================================================"
