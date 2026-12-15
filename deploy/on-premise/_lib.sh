#!/usr/bin/env bash
# Helpers compartidos por install.sh / update.sh / backup.sh / restore.sh.
# Se carga con `source`; no ejecuta nada por sí solo.
# Requiere bash 4+ (Linux o Git Bash en Windows).
#
# Variables de entorno que respeta:
#   ONPREM_ENV_FILE  ruta alternativa al .env del paquete (pruebas/aislamiento:
#                    permite levantar un stack TLS en otro proyecto/puertos sin
#                    tocar el .env del stack en producción).
#   COMPOSE_FILE     no se usa: los scripts pasan -f explícitamente (base + TLS).

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# .env del paquete; ONPREM_ENV_FILE permite apuntar a otro (pruebas aisladas).
if [[ -n "${ONPREM_ENV_FILE:-}" ]]; then
  case "$ONPREM_ENV_FILE" in
    /*) ENV_FILE="$ONPREM_ENV_FILE" ;;
    [A-Za-z]:[\\/]*) ENV_FILE="$ONPREM_ENV_FILE" ;;
    *) ENV_FILE="${DEPLOY_DIR}/${ONPREM_ENV_FILE}" ;;
  esac
else
  ENV_FILE="${DEPLOY_DIR}/.env"
fi
cd "$DEPLOY_DIR"

# ── Docker / Compose ────────────────────────────────────────────────────────
# compose() usa SIEMPRE el compose base y, si .env tiene TLS_MODE=internal|acme,
# añade el overlay docker-compose.tls.yml (Caddy). Así install/update/backup/
# restore consultan el mismo proyecto sin depender de COMPOSE_FILE.
compose() {
  local args=(-f docker-compose.yml)
  if [[ -f "$ENV_FILE" ]] && [[ "$(read_env TLS_MODE off)" != "off" ]]; then
    args+=(-f docker-compose.tls.yml)
  fi
  local envargs=()
  [[ -f "$ENV_FILE" ]] && envargs=(--env-file "$ENV_FILE")
  docker compose --project-directory "$DEPLOY_DIR" "${envargs[@]}" "${args[@]}" "$@"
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

# set_env CLAVE VALOR — fija/actualiza una clave de .env sin tocar el resto.
# Nunca imprime el valor. Conserva permisos 600 y hace reemplazo atómico en el
# mismo directorio. Rechaza valores con `|` o saltos de línea (delimitador de
# sed / una línea por clave).
set_env() {
  local key="$1" value="$2" tmp esc
  if [[ ! -f "$ENV_FILE" ]]; then
    echo "ERROR: no existe ${ENV_FILE}." >&2
    return 1
  fi
  case "$value" in
    *"|"* | *$'\n'* | *$'\r'*)
      echo "ERROR: valor inválido para ${key} (contiene '|' o salto de línea)." >&2
      return 1
      ;;
  esac
  # Escapar `\` y `&` para el reemplazo de sed.
  esc="${value//\\/\\\\}"
  esc="${esc//&/\\&}"
  tmp="$(mktemp "${ENV_FILE}.XXXXXX")" || {
    echo "ERROR: no se pudo crear un temporal junto a ${ENV_FILE}." >&2
    return 1
  }
  if grep -qE "^[[:space:]]*${key}=" "$ENV_FILE"; then
    sed -e "s|^[[:space:]]*${key}=.*|${key}=${esc}|" "$ENV_FILE" >"$tmp"
  else
    cat "$ENV_FILE" >"$tmp"
    # Asegurar salto de línea final antes de añadir la clave.
    if [[ -s "$tmp" && "$(tail -c 1 "$tmp" | od -An -tx1 | tr -d ' \n')" != "0a" ]]; then
      printf '\n' >>"$tmp"
    fi
    printf '%s=%s\n' "$key" "$value" >>"$tmp"
  fi
  chmod 600 "$tmp" 2>/dev/null || true
  mv "$tmp" "$ENV_FILE"
}

# Un secreto "placeholder" (o vacío) es el de .env.example o uno obvio de ejemplo.
secret_is_placeholder() {
  local value="$1"
  case "$value" in
    "" | CAMBIAR* | *CAMBIAR* | CHANGEME* | *CHANGEME* | change-me* | *change-me* | changeme* | *changeme*) return 0 ;;
    *) return 1 ;;
  esac
}

# Ajusta .env a 600 si estaba más abierto (avisa sin imprimir secretos).
ensure_env_perms() {
  local mode
  mode="$(stat -c %a "$ENV_FILE" 2>/dev/null || true)"
  if [[ -n "$mode" && "$mode" != "600" && "$mode" != "400" ]]; then
    chmod 600 "$ENV_FILE" 2>/dev/null || true
    # En Git Bash/Windows (NTFS) chmod no refleja permisos POSIX: no se avisa
    # de algo que el sistema de ficheros no puede sostener. En Linux sí.
    case "$(uname -s 2>/dev/null || true)" in
      MINGW* | MSYS* | CYGWIN*) ;;
      *) echo "  ⚠ ${ENV_FILE} tenía permisos ${mode}; se ajustaron a 600." >&2 ;;
    esac
  fi
}

require_env_file() {
  if [[ ! -f "$ENV_FILE" ]]; then
    echo "ERROR: falta ${ENV_FILE}. Copiá .env.example a .env y completá los valores, o corré: bash install.sh" >&2
    exit 1
  fi
  validate_env
}

# ── Validaciones ────────────────────────────────────────────────────────────
# Valida secretos (fuertes, no placeholders) y coherencia TLS antes de tocar
# contenedores. Los errores dicen qué corregir sin imprimir secretos.
validate_env() {
  local pg jwt hash mode
  pg="$(read_env POSTGRES_PASSWORD)"
  jwt="$(read_env JWT_SECRET)"
  hash="$(read_env SUPERADMIN_PASSWORD_HASH)"

  if secret_is_placeholder "$pg" || secret_is_placeholder "$jwt"; then
    echo "ERROR: ${ENV_FILE} todavía tiene valores de ejemplo (CAMBIAR…). Generá secretos reales con: bash install.sh" >&2
    exit 1
  fi
  if [[ ! "$pg" =~ ^[A-Za-z0-9_-]{24,}$ ]]; then
    echo "ERROR: POSTGRES_PASSWORD debe tener >= 24 caracteres y solo [A-Za-z0-9_-] (va en la URL de conexión)." >&2
    echo "       Generá uno con: bash install.sh (o editá .env y volvé a correr install.sh/update.sh)." >&2
    exit 1
  fi
  if [[ ${#jwt} -lt 48 || "$jwt" =~ [[:space:]] ]]; then
    echo "ERROR: JWT_SECRET debe ser aleatorio y tener >= 48 caracteres sin espacios (el backend de producción lo exige fuerte)." >&2
    echo "       Generá uno con: bash install.sh (cambiar JWT_SECRET invalida las sesiones abiertas; los datos no se pierden)." >&2
    exit 1
  fi
  # bcrypt: $2a$/$2b$/$2y$ + 53 chars; si está definido debe ser un hash, nunca clave en claro.
  if [[ -n "$hash" && ! "$hash" =~ ^\$2[aby]\$[0-9]{2}\$.{53}$ ]]; then
    echo "ERROR: SUPERADMIN_PASSWORD_HASH no parece un hash bcrypt (\$2a\$/\$2b\$/\$2y\$). Dejalo vacío (superadmin deshabilitado) o pegá el hash." >&2
    exit 1
  fi

  mode="$(read_env TLS_MODE off)"
  case "$mode" in
    off | internal | acme) ;;
    *)
      echo "ERROR: TLS_MODE inválido: '${mode}' (valores: off, internal, acme)." >&2
      exit 1
      ;;
  esac
  validate_tls_config
}

# Valida la coherencia del modo TLS: dominio, email ACME, puertos, FRONTEND_URL
# exacta y que el nginx interno NO quede expuesto a la LAN (FRONTEND_BIND=127.0.0.1).
validate_tls_config() {
  local mode domain email https_port http_port bind url expected
  mode="$(read_env TLS_MODE off)"
  [[ "$mode" == "off" ]] && return 0

  domain="$(read_env PUBLIC_DOMAIN)"
  email="$(read_env TLS_EMAIL)"
  https_port="$(read_env TLS_HTTPS_PORT 443)"
  http_port="$(read_env TLS_HTTP_PORT 80)"
  bind="$(read_env FRONTEND_BIND 0.0.0.0)"
  url="$(read_env FRONTEND_URL)"

  if [[ -z "$domain" ]]; then
    echo "ERROR: TLS_MODE=${mode} exige PUBLIC_DOMAIN en ${ENV_FILE} (p. ej. erp.miempresa.com o localhost)." >&2
    exit 1
  fi
  if [[ ! "$domain" =~ ^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$ && ! "$domain" =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]]; then
    echo "ERROR: PUBLIC_DOMAIN inválido: '${domain}' (sin esquema, sin puerto y sin ruta; ej. erp.miempresa.com)." >&2
    exit 1
  fi
  local p
  for p in "$https_port" "$http_port"; do
    if [[ ! "$p" =~ ^[0-9]+$ ]] || (( p < 1 || p > 65535 )); then
      echo "ERROR: puerto TLS inválido: '${p}' (TLS_HTTPS_PORT/TLS_HTTP_PORT deben ser 1..65535)." >&2
      exit 1
    fi
  done
  if [[ "$https_port" == "$http_port" ]]; then
    echo "ERROR: TLS_HTTPS_PORT y TLS_HTTP_PORT no pueden ser el mismo (${https_port})." >&2
    exit 1
  fi

  if [[ "$mode" == "acme" ]]; then
    if [[ -z "$email" || ! "$email" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$ ]]; then
      echo "ERROR: TLS_MODE=acme exige TLS_EMAIL con un correo válido (cuenta ACME). Ej.: --email ops@miempresa.com." >&2
      exit 1
    fi
    case "$domain" in
      localhost | *.localhost | *.local | *.internal | *.home.arpa)
        echo "ERROR: TLS_MODE=acme no aplica a '${domain}' (dominio local). Usá TLS_MODE=internal." >&2
        exit 1
        ;;
    esac
    if [[ "$domain" =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]]; then
      echo "ERROR: TLS_MODE=acme no aplica a una IP (${domain}); para IP/LAN usá TLS_MODE=internal." >&2
      exit 1
    fi
    if [[ "$https_port" != "443" || "$http_port" != "80" ]]; then
      echo "ERROR: TLS_MODE=acme exige TLS_HTTPS_PORT=443 y TLS_HTTP_PORT=80 (Let's Encrypt/ZeroSSL validan por 80/443)." >&2
      echo "       Si hay un NAT delante, reenviá 80→80 y 443→443 del host; para pruebas locales usá TLS_MODE=internal." >&2
      exit 1
    fi
  fi

  # En modo TLS el único puerto público debe ser Caddy: el frontend en loopback.
  if [[ "$bind" != "127.0.0.1" ]]; then
    echo "ERROR: con TLS_MODE=${mode}, FRONTEND_BIND debe ser 127.0.0.1 (el nginx interno no se expone; el único puerto público es Caddy)." >&2
    echo "       Corregí FRONTEND_BIND=127.0.0.1 en .env (install.sh --tls lo fija solo) y reintentá." >&2
    exit 1
  fi

  # FRONTEND_URL = origen exacto del navegador (CORS). Debe ser el del vhost HTTPS.
  if [[ "$https_port" == "443" ]]; then
    expected="https://${domain}"
  else
    expected="https://${domain}:${https_port}"
  fi
  if [[ "$url" != "$expected" ]]; then
    echo "ERROR: con TLS_MODE=${mode}, FRONTEND_URL debe ser '${expected}' (origen exacto del navegador, sin barra final)." >&2
    echo "       Valor actual: '${url}'. Corregilo en .env (o usá install.sh --tls … que lo calcula) y reintentá." >&2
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

# curl_https RUTA [--resolve host:puerto:127.0.0.1] — GET HTTPS con -k contra
# 127.0.0.1 usando SNI/Host del dominio público (CA interna o ACME).
tls_curl() {
  local path="$1" domain https_port
  domain="$(read_env PUBLIC_DOMAIN)"
  https_port="$(read_env TLS_HTTPS_PORT 443)"
  curl -ksS --max-time 10 \
    --resolve "${domain}:${https_port}:127.0.0.1" \
    "https://${domain}:${https_port}${path}"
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
  if [[ "$(read_env TLS_MODE off)" != "off" ]]; then
    echo "--- últimas líneas de caddy ---" >&2
    compose logs --tail=60 caddy >&2 || true
  fi
  return 1
}

# wait_tls_healthy [timeout_s] — en modo TLS espera a que Caddy sirva HTTPS y
# llegue a /healthz por el proxy (certificado emitido/servido; en ACME la
# emisión inicial puede tardar). No hace nada si TLS_MODE=off.
wait_tls_healthy() {
  local timeout="${1:-180}" started=$SECONDS domain https_port
  [[ "$(read_env TLS_MODE off)" == "off" ]] && return 0
  if ! command -v curl >/dev/null 2>&1; then
    echo "ERROR: TLS_MODE activo requiere curl en el host para verificar HTTPS." >&2
    return 1
  fi
  domain="$(read_env PUBLIC_DOMAIN)"
  https_port="$(read_env TLS_HTTPS_PORT 443)"
  echo "→ Esperando TLS en https://${domain}:${https_port} (vía 127.0.0.1, tope ${timeout}s)…"
  while (( SECONDS - started < timeout )); do
    if tls_curl /healthz 2>/dev/null | grep -q '^ok'; then
      echo "  ✓ Caddy→nginx→/healthz por HTTPS a los $((SECONDS - started))s"
      return 0
    fi
    printf '.'
    sleep 2
  done
  echo ""
  echo "✗ Caddy no respondió por HTTPS en ${timeout}s." >&2
  compose ps >&2 || true
  compose logs --tail=80 caddy >&2 || true
  return 1
}

# verify_tls_public — comprueba en modo TLS: /health por HTTPS, redirect
# HTTP→HTTPS (301/308 al mismo host/puerto HTTPS) y cabeceras HSTS/CSP/
# Permissions-Policy/X-* en la respuesta HTTPS. Falla con mensaje claro.
verify_tls_public() {
  local mode domain https_port http_port health redirect status loc expected_location
  local headers missing="" name needle
  mode="$(read_env TLS_MODE off)"
  [[ "$mode" == "off" ]] && return 0
  domain="$(read_env PUBLIC_DOMAIN)"
  https_port="$(read_env TLS_HTTPS_PORT 443)"
  http_port="$(read_env TLS_HTTP_PORT 80)"

  health="$(tls_curl /health 2>/dev/null || true)"
  if [[ "$health" != *'"status":"ok"'* ]]; then
    echo "ERROR: HTTPS /health no devolvió status ok. Respuesta: ${health:0:200}" >&2
    return 1
  fi
  echo "  ✓ GET https://${domain}:${https_port}/health → 200 con prisma OK"

  # Redirect HTTP→HTTPS con el Host/SNI del dominio público.
  redirect="$(curl -sS --max-time 10 -o /dev/null -D - \
    --resolve "${domain}:${http_port}:127.0.0.1" \
    "http://${domain}:${http_port}/health" 2>/dev/null | tr -d '\r')"
  status="$(printf '%s\n' "$redirect" | awk 'NR==1{print $2}')"
  loc="$(printf '%s\n' "$redirect" | awk 'tolower($1)=="location:"{print $2; exit}')"
  if [[ "$https_port" == "443" ]]; then
    expected_location="https://${domain}/health"
  else
    expected_location="https://${domain}:${https_port}/health"
  fi
  if [[ "$status" != "301" && "$status" != "308" ]] || [[ "$loc" != "$expected_location" ]]; then
    echo "ERROR: HTTP→HTTPS no redirige a ${expected_location} (status='${status}', Location='${loc}')." >&2
    return 1
  fi
  echo "  ✓ http://${domain}:${http_port}/health → ${loc} (${status})"

  # Cabeceras de seguridad en la respuesta HTTPS del frontend.
  headers="$(curl -ksS --max-time 10 -o /dev/null -D - \
    --resolve "${domain}:${https_port}:127.0.0.1" \
    "https://${domain}:${https_port}/" 2>/dev/null | tr -d '\r')"
  check_header() {
    local hname="$1" hneedle="$2" line
    line="$(printf '%s\n' "$headers" | grep -iE "^${hname}:" | head -n 1 || true)"
    if [[ -z "$line" ]] || [[ "$line" != *"$hneedle"* ]]; then
      missing="${missing} ${hname}"
    fi
  }
  check_header "strict-transport-security" "max-age=31536000"
  check_header "content-security-policy" "default-src 'self'"
  check_header "permissions-policy" "camera=(), microphone=(), geolocation=()"
  check_header "x-content-type-options" "nosniff"
  check_header "x-frame-options" "DENY"
  check_header "referrer-policy" "strict-origin-when-cross-origin"
  if [[ -n "$missing" ]]; then
    echo "ERROR: faltan cabeceras de seguridad en HTTPS:${missing}" >&2
    printf '%s\n' "$headers" >&2
    return 1
  fi
  if printf '%s\n' "$headers" | grep -qiE '^server:.*nginx/[0-9]'; then
    echo "ERROR: la respuesta expone la versión de nginx en Server." >&2
    return 1
  fi
  echo "  ✓ HSTS, CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options y Referrer-Policy presentes"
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
