#!/usr/bin/env bash
# ============================================================================
# restore.sh — restauración de un backup del stack on-premise (Cliente B)
# ============================================================================
# Uso:
#   bash restore.sh [--latest | --file RUTA] [--yes] [--no-safety-backup] [--skip-verify]
#
# Qué hace (ORDEN SEGURO):
#   1. Resuelve el dump (--file o el más reciente de backups/).
#   2. Verifica su SHA-256 contra el .sha256 (aborta si no coincide).
#   3. Pide confirmación explícita (salvo --yes): esto BORRA la base actual.
#   4. Hace un backup de seguridad de la base actual (salvo --no-safety-backup).
#   5. Para backend y frontend (deja db levantada).
#   6. DROP DATABASE ... WITH (FORCE) + CREATE DATABASE + pg_restore.
#   7. Arranca de nuevo (migraciones idempotentes; el seed NO se repite) y espera health.
#   8. Compara conteos de tablas clave antes/después.
#
# Si pg_restore falla, el backend queda PARADO a propósito y se imprime la ruta
# del backup de seguridad para volver atrás.
# ============================================================================
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_lib.sh"

FILE_ARG=""
ASSUME_YES=0
SAFETY=1
VERIFY=1

usage() {
  cat <<'EOF'
Uso: bash restore.sh [opciones]

  --latest             Restaura el dump más reciente de backups/ (por defecto),
                       ignorando los *-pre-restore.dump de restores anteriores.
  --file RUTA          Restaura un dump concreto (ruta o nombre dentro de backups/).
  --yes, -y            No pedir confirmación (para automatización/runbook).
  --no-safety-backup   No hacer backup de la base actual antes de restaurar.
  --skip-verify        No verificar el SHA-256 (solo para dumps externos sin .sha256).
  -h, --help           Muestra esta ayuda.

Ejemplos:
  bash restore.sh --latest
  bash restore.sh --file backups/erp-onprem-20261214-120000-pre-update.dump --yes
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --latest)
      FILE_ARG=""
      shift
      ;;
    --file)
      FILE_ARG="${2:?--file requiere una ruta}"
      shift 2
      ;;
    --file=*)
      FILE_ARG="${1#*=}"
      shift
      ;;
    --yes | -y)
      ASSUME_YES=1
      shift
      ;;
    --no-safety-backup)
      SAFETY=0
      shift
      ;;
    --skip-verify)
      VERIFY=0
      shift
      ;;
    -h | --help)
      usage
      exit 0
      ;;
    -)
      echo "ERROR: opción desconocida: $1" >&2
      usage >&2
      exit 2
      ;;
    -*)
      echo "ERROR: opción desconocida: $1" >&2
      usage >&2
      exit 2
      ;;
    *)
      FILE_ARG="$1"
      shift
      ;;
  esac
done

require_docker
require_env_file
require_running db

USER_DB="$(read_env POSTGRES_USER erp)"
NAME_DB="$(read_env POSTGRES_DB erp_onprem)"
if [[ ! "$NAME_DB" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
  echo "ERROR: POSTGRES_DB='${NAME_DB}' no es un identificador seguro; se aborta." >&2
  exit 1
fi
if [[ ! "$USER_DB" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
  echo "ERROR: POSTGRES_USER='${USER_DB}' no es un identificador seguro; se aborta." >&2
  exit 1
fi

# ── 1. Resolver el dump ────────────────────────────────────────────────────
DEST="${BACKUP_DIR:-$(read_env BACKUP_DIR "${DEPLOY_DIR}/backups")}"
case "$DEST" in
  /*) ;;
  [A-Za-z]:[\\/]*) ;;
  *) DEST="${DEPLOY_DIR}/${DEST}" ;;
esac

if [[ -n "$FILE_ARG" ]]; then
  if [[ -f "$FILE_ARG" ]]; then
    DUMP="$FILE_ARG"
  elif [[ -f "${DEST}/${FILE_ARG}" ]]; then
    DUMP="${DEST}/${FILE_ARG}"
  else
    echo "ERROR: no existe el dump '${FILE_ARG}' (ni en el directorio actual ni en ${DEST})." >&2
    exit 1
  fi
else
  # `--latest` = el dump más reciente que NO sea un backup de seguridad de un
  # restore anterior (`*-pre-restore.dump`): si no, un segundo `restore.sh
  # --latest` después de un restore podría volver a la base que se acababa de
  # descartar. Un `pre-restore` concreto se restaura con `--file`.
  shopt -s nullglob
  ALL_DUMPS=( "${DEST}"/erp-onprem-*.dump )
  REGULAR_DUMPS=()
  for f in "${ALL_DUMPS[@]}"; do
    if [[ "$f" != *-pre-restore.dump ]]; then
      REGULAR_DUMPS+=( "$f" )
    fi
  done
  shopt -u nullglob
  if (( ${#ALL_DUMPS[@]} == 0 )); then
    echo "ERROR: no hay dumps en ${DEST}. Generá uno con: bash backup.sh" >&2
    exit 1
  fi
  if (( ${#REGULAR_DUMPS[@]} == 0 )); then
    echo "⚠ Solo hay backups *-pre-restore.dump: se usa el más reciente (usá --file para elegir)." >&2
    CANDIDATES=( "${ALL_DUMPS[@]}" )
  else
    CANDIDATES=( "${REGULAR_DUMPS[@]}" )
    SKIPPED=$(( ${#ALL_DUMPS[@]} - ${#REGULAR_DUMPS[@]} ))
    if (( SKIPPED > 0 )); then
      echo "→ --latest ignora ${SKIPPED} backup(s) *-pre-restore.dump (para uno concreto: --file RUTA)" >&2
    fi
  fi
  mapfile -t SORTED < <(ls -1t -- "${CANDIDATES[@]}")
  DUMP="${SORTED[0]}"
fi
DUMP_DIR="$(cd "$(dirname "$DUMP")" && pwd)"
DUMP_NAME="$(basename "$DUMP")"
DUMP="${DUMP_DIR}/${DUMP_NAME}"

# ── 2. Verificar SHA-256 ───────────────────────────────────────────────────
if [[ "$VERIFY" == "1" ]]; then
  SHA_FILE="${DUMP}.sha256"
  if [[ ! -f "$SHA_FILE" ]]; then
    echo "ERROR: falta ${SHA_FILE} (no se puede verificar la integridad del dump)." >&2
    echo "       Si el dump viene de fuera y confiás en su origen: --skip-verify" >&2
    exit 1
  fi
  EXPECTED="$(awk '{print $1}' "$SHA_FILE" | head -n 1)"
  ACTUAL="$(sha256_file "$DUMP")"
  if [[ -z "$EXPECTED" || "$EXPECTED" != "$ACTUAL" ]]; then
    echo "ERROR: SHA-256 NO coincide; el dump está corrupto o fue modificado. Se aborta." >&2
    echo "  esperado: ${EXPECTED:-<vacío>}" >&2
    echo "  actual  : ${ACTUAL}" >&2
    exit 1
  fi
  echo "→ Integridad OK (SHA-256 ${ACTUAL})"
else
  echo "⚠ --skip-verify: no se verificó el SHA-256 del dump." >&2
fi

SIZE_BYTES="$(wc -c < "$DUMP" | tr -d '[:space:]')"
echo "  Dump     : ${DUMP}"
echo "  Tamaño   : $(human_size "$SIZE_BYTES") (${SIZE_BYTES} bytes)"
echo "  Destino  : base '${NAME_DB}' del proyecto $(read_env COMPOSE_PROJECT_NAME erp-onprem)"

# ── 3. Confirmación ────────────────────────────────────────────────────────
if [[ "$ASSUME_YES" != "1" ]]; then
  if [[ ! -t 0 ]]; then
    echo "ERROR: restore sin --yes en un entorno no interactivo; abortado." >&2
    exit 1
  fi
  echo ""
  echo "  ⚠ ATENCIÓN: se va a REEMPLAZAR por completo la base '${NAME_DB}' del proyecto"
  echo "    '$(read_env COMPOSE_PROJECT_NAME erp-onprem)' con el dump de arriba."
  echo "    Los datos actuales que no estén en el dump se pierden."
  echo ""
  read -r -p "  Escribí RESTORE (en mayúsculas) para continuar: " REPLY
  if [[ "$REPLY" != "RESTORE" ]]; then
    echo "Cancelado; no se tocó nada."
    exit 1
  fi
fi

STARTED=$SECONDS
COUNTS_BEFORE="$(db_counts 2>/dev/null || echo 'n/a')"
echo ""
echo "→ Conteos actuales (antes de restaurar): ${COUNTS_BEFORE}"

# ── 4. Backup de seguridad ─────────────────────────────────────────────────
SAFETY_FILE=""
if [[ "$SAFETY" == "1" ]]; then
  echo ""
  echo "→ Backup de seguridad de la base actual…"
  bash "$DEPLOY_DIR/backup.sh" --label pre-restore
  SAFETY_FILE="$(ls -1t "${DEST}"/erp-onprem-*-pre-restore.dump 2>/dev/null | head -n 1 || true)"
  if [[ -z "$SAFETY_FILE" ]]; then
    echo "ERROR: no se encontró el backup de seguridad recién creado; se aborta el restore." >&2
    exit 1
  fi
  echo "  Backup de seguridad: ${SAFETY_FILE}"
else
  echo "⚠ --no-safety-backup: no se respaldó la base actual antes de restaurar." >&2
fi

# ── 5. Parar app (la base sigue levantada) ─────────────────────────────────
echo ""
echo "→ Parando backend y frontend (la base sigue levantada)…"
compose stop backend frontend >/dev/null 2>&1 || true

# ── 6. Reemplazar la base ──────────────────────────────────────────────────
echo "→ Reemplazando la base '${NAME_DB}' (DROP + CREATE)…"
if ! compose exec -T db psql -U "$USER_DB" -d postgres -v ON_ERROR_STOP=1 \
  -c "DROP DATABASE IF EXISTS \"${NAME_DB}\" WITH (FORCE);" \
  -c "CREATE DATABASE \"${NAME_DB}\" OWNER \"${USER_DB}\";"; then
  echo "ERROR: no se pudo recrear la base '${NAME_DB}'." >&2
  echo "  Restaurá el backup de seguridad: ${SAFETY_FILE:-<no se hizo>}" >&2
  exit 1
fi

echo "→ pg_restore…"
if ! compose exec -T db pg_restore -U "$USER_DB" -d "$NAME_DB" \
  --no-owner --no-privileges --exit-on-error < "$DUMP"; then
  echo "" >&2
  echo "ERROR: pg_restore falló; la base '${NAME_DB}' quedó parcial." >&2
  echo "  El backend sigue PARADO a propósito (no se sirven datos parciales)." >&2
  if [[ -n "$SAFETY_FILE" ]]; then
    echo "  Backup de seguridad de la base anterior: ${SAFETY_FILE}" >&2
    echo "  Para volver a los datos anteriores:" >&2
    echo "    bash restore.sh --file \"${SAFETY_FILE}\" --yes --no-safety-backup" >&2
  fi
  exit 1
fi

# ── 7. Arrancar y esperar health ───────────────────────────────────────────
echo ""
echo "→ Arrancando de nuevo el stack (migraciones idempotentes; el seed NO se repite)…"
compose up -d --remove-orphans
wait_stack_healthy "${HEALTH_TIMEOUT:-900}"
TLS_MODE_NOW="$(read_env TLS_MODE off)"
if [[ "$TLS_MODE_NOW" != "off" ]]; then
  wait_tls_healthy "${TLS_TIMEOUT:-180}"
  verify_tls_public
fi

# ── 8. Verificación de datos ───────────────────────────────────────────────
COUNTS_AFTER="$(db_counts 2>/dev/null || echo 'n/a')"
echo "→ Conteos tras restaurar: ${COUNTS_AFTER}"
echo ""
echo "============================================================================"
echo " Restore completado en $((SECONDS - STARTED))s"
echo "============================================================================"
echo "  Dump restaurado      : ${DUMP}"
echo "  Tamaño               : $(human_size "$SIZE_BYTES") (${SIZE_BYTES} bytes)"
echo "  SHA-256              : $(sha256_file "$DUMP")"
echo "  Conteos antes        : ${COUNTS_BEFORE}"
echo "  Conteos después      : ${COUNTS_AFTER}"
if [[ -n "$SAFETY_FILE" ]]; then
  echo "  Backup de seguridad  : ${SAFETY_FILE}"
fi
echo "  ERP                  : $(read_env FRONTEND_URL)"
echo "  Verificá la app con un login real y una consulta antes de dar el restore por bueno."
echo "============================================================================"
