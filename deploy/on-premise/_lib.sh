#!/usr/bin/env bash
# Helpers compartidos por install.sh / update.sh / backup.sh / restore.sh.
# Se carga con `source`; no ejecuta nada por sí solo.
# Requiere bash 4+ (Linux o Git Bash en Windows).

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="${DEPLOY_DIR}/.env"
cd "$DEPLOY_DIR"

# ── Docker / Compose ────────────────────────────────────────────────────────
compose() {
  docker compose --project-directory "$DEPLOY_DIR" "$@"
}

require_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    echo "ERROR: docker no está instalado o no está en el PATH." >&2
    exit 1
  fi
  if ! docker info >/dev/null 2>&1; then
    echo "ERROR: el daemon de Docker no responde. ¿Está arrancado Docker / Docker Desktop?" >&2
    exit 1
  fi
  if ! docker compose version >/dev/null 2>&1; then
    echo "ERROR: falta el plugin Docker Compose v2 (probá: docker compose version)." >&2
    exit 1
  fi
}

# ── .env ────────────────────────────────────────────────────────────────────
# read_env CLAVE [default] — lee una clave de .env (sin comillas envolventes).
read_env() {
  local key="$1" fallback="${2:-}" value=""
  if [[ -f "$ENV_FILE" ]]; then
    value="$(grep -E "^[[:space:]]*${key}=" "$ENV_FILE" | tail -n 1 | cut -d= -f2- || true)"
    value="${value%$'\r'}"
    if [[ "$value" == \"*\" ]]; then
      value="${value#\"}"
      value="${value%\"}"
    fi
    if [[ "$value" == \'*\' ]]; then
      value="${value#\'}"
      value="${value%\'}"
    fi
  fi
  if [[ -n "$value" ]]; then
    printf '%s' "$value"
  else
    printf '%s' "$fallback"
  fi
}

require_env_file() {
  if [[ ! -f "$ENV_FILE" ]]; then
    echo "ERROR: falta ${ENV_FILE}. Copiá .env.example a .env y completá los valores, o corré: bash install.sh" >&2
    exit 1
  fi
  if grep -qE '^(POSTGRES_PASSWORD|JWT_SECRET)=.*CAMBIAR' "$ENV_FILE"; then
    echo "ERROR: ${ENV_FILE} todavía tiene valores de ejemplo (CAMBIAR…). Generá secretos reales con: bash install.sh" >&2
    exit 1
  fi
}

random_secret() {
  local bytes="${1:-24}"
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex "$bytes"
  elif [[ -r /dev/urandom ]]; then
    head -c "$bytes" /dev/urandom | od -An -tx1 | tr -d ' \n'
  else
    echo "ERROR: no hay openssl ni /dev/urandom para generar secretos." >&2
    return 1
  fi
}

# ── HTTP / health ───────────────────────────────────────────────────────────
http_get() {
  local url="$1" timeout="${2:-10}"
  if command -v curl >/dev/null 2>&1; then
    curl -fsS --max-time "$timeout" "$url" 2>/dev/null
  elif command -v wget >/dev/null 2>&1; then
    wget -qO- --timeout="$timeout" "$url" 2>/dev/null
  else
    echo "ERROR: no hay curl ni wget en el host para sondear ${url}." >&2
    return 1
  fi
}

# wait_stack_healthy [timeout_s] — espera /health (a través de nginx) y /healthz.
wait_stack_healthy() {
  local timeout="${1:-900}" started=$SECONDS dots=0
  local port base body
  port="$(read_env FRONTEND_PORT 4300)"
  base="http://127.0.0.1:${port}"
  echo "→ Esperando health del stack en ${base}/health (tope ${timeout}s; la 1ª vez corre migraciones + seed)..."
  while (( SECONDS - started < timeout )); do
    body=""
    if body="$(http_get "${base}/health" 8 2>/dev/null)" && [[ "$body" == *'"status":"ok"'* ]]; then
      if http_get "${base}/healthz" 5 >/dev/null 2>&1; then
        echo ""
        echo "  ✓ backend y frontend sanos a los $((SECONDS - started))s"
        return 0
      fi
    fi
    printf '.'
    dots=$((dots + 1))
    if (( dots % 30 == 0 )); then
      printf ' %ss\n' "$((SECONDS - started))"
    fi
    sleep 2
  done
  echo ""
  echo "✗ El stack no quedó sano en ${timeout}s." >&2
  compose ps >&2 || true
  echo "--- últimas líneas del backend ---" >&2
  compose logs --tail=80 backend >&2 || true
  echo "--- últimas líneas del frontend ---" >&2
  compose logs --tail=40 frontend >&2 || true
  return 1
}

# ── PostgreSQL (vía `docker compose exec db`) ───────────────────────────────
require_running() {
  local svc="$1" id state
  id="$(compose ps -q "$svc" 2>/dev/null || true)"
  if [[ -z "$id" ]]; then
    echo "ERROR: el servicio '$svc' no existe todavía. Levantá el stack: bash install.sh" >&2
    exit 1
  fi
  state="$(docker inspect -f '{{.State.Running}}' "$id" 2>/dev/null || true)"
  if [[ "$state" != "true" ]]; then
    echo "ERROR: el servicio '$svc' no está corriendo (estado: ${state:-desconocido})." >&2
    exit 1
  fi
}

db_query() {
  local sql="$1" user db
  user="$(read_env POSTGRES_USER erp)"
  db="$(read_env POSTGRES_DB erp_onprem)"
  compose exec -T db psql -U "$user" -d "$db" -v ON_ERROR_STOP=1 -tAc "$sql"
}

# Conteos de tablas clave para evidenciar que update/restore no pierden datos.
db_counts() {
  local t n out=""
  for t in Tenant User Item Partner SaleInvoice; do
    n="$(db_query "SELECT count(*) FROM \"$t\"" 2>/dev/null | tr -d '[:space:]' || true)"
    out="${out}${t}=${n:-?} "
  done
  printf '%s' "${out% }"
}

# ── Ficheros ────────────────────────────────────────────────────────────────
sha256_file() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print $1}'
  else
    echo "ERROR: no hay sha256sum ni shasum en el host." >&2
    return 1
  fi
}

human_size() {
  if command -v numfmt >/dev/null 2>&1; then
    numfmt --to=iec --suffix=B "$1"
  else
    printf '%s bytes' "$1"
  fi
}
