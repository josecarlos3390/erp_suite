# Evidencia — TLS y endurecimiento ON-PREMISE (Cliente B)

**Fecha:** 2026-12-14, 18:14–18:30 America/La_Paz (22:14–22:30 UTC).
**Objetivo:** añadir **TLS real** (Caddy delante del nginx del frontend), endurecer
el paquete (HSTS/CSP/Permissions-Policy, diagnóstico cerrado, secretos fuertes,
backend no root) y **probarlo de verdad** en local, sin tocar el stack
`erp-onprem` que corre en `:4300` ni el UAT (`:3000`/`:4200`, `erp_db`,
`erp_uat2`).

**Resultado:** ✅ **TLS `internal` probado de punta a punta** en un stack aislado
`erp-onprem-tls` (HTTPS **8443**, redirect **8080**, proyecto/volúmenes/red
propios): certificado de CA interna de Caddy, redirect 301, HSTS, CSP,
Permissions-Policy, cookies `Secure; HttpOnly; SameSite=None`, login + FVE +
consulta con **0 errores de consola y 0 peticiones `http://`**, `update.sh`,
`backup.sh`, `realip` por cliente y backend no root. El modo `acme` (dominio
real) se **validó como configuración** (`caddy adapt`/`validate`), pero **no se
probó una emisión real** (ver §15). El stack `erp-onprem` de `:4300` quedó
intacto y sano durante todo el lote.

Evidencia cruda en `erp-frontend/test-results/onpremise-tls/` (gitignored) y
copia en `%TEMP%\onpremise-tls\`. Guía: [`README.md`](README.md) §6 y §4.1;
runbook: `docs/plans/runbook-onpremise.md` (§3).

> **Nota de continuidad — cierre con credenciales + TLS (2026-12-14, noche).**
> Este documento conserva la evidencia del lote TLS/endurecimiento con las
> imágenes `.b.2` (anteriores al lote de credenciales). El **cierre** con el
> código final (`ad9dd8be` + `c125d21a` + fix de bootstrap `8ed3ba95`), el
> **primer acceso obligatorio** (cambio de contraseña, política, bloqueo 423),
> la instalación limpia TLS con `.b.4`/`.b.5`, el `update.sh` con Caddy intacto
> y el `backup.sh`/`restore.sh` con overlay están en
> [`EVIDENCIA-FINAL-ONPREM.md`](EVIDENCIA-FINAL-ONPREM.md). Las limitaciones de
> §15 sobre «lote de credenciales no probado» quedan **superadas** por ese
> documento; el resto de limitaciones sigue vigente.

---

## 1. Entorno y alcance

| Elemento | Valor |
|---|---|
| Host | Windows 11, Docker Desktop (WSL2) |
| Docker / Compose | **29.4.0** / **v5.1.2** |
| Caddy | `caddy:2.10-alpine` → **v2.10.2** (83,2 MB) |
| Imágenes construidas | `erp-onprem-frontend:2026.12.14-cliente-b.2` (**85,1 MB**), `erp-onprem-backend:2026.12.14-cliente-b.2` (**1,45 GB**) |
| Stack de prueba | proyecto **`erp-onprem-tls`** (contenedores `erp-onprem-tls-{db,backend,frontend,caddy}-1`) |
| Red / volúmenes de prueba | `erp-onprem-tls_erp-net` (172.22.0.0/16) · `erp-onprem-tls_pgdata`, `erp-onprem-tls_caddy_data`, `erp-onprem-tls_caddy_config` |
| Puertos de prueba | Caddy `0.0.0.0:8443` (HTTPS) y `0.0.0.0:8080` (HTTP→HTTPS); frontend `127.0.0.1:4301`; backend `127.0.0.1:3201`; db `127.0.0.1:55433` |
| Stack existente | **`erp-onprem` sin tocar**: `erp-onprem-frontend:…b.1` en `0.0.0.0:4300`, backend `127.0.0.1:3200`, db `127.0.0.1:55432`, `.env` con `ERPNET_VERSION=2026.12.14-cliente-b.1` y `FRONTEND_URL=http://localhost:4300` |
| Navegador de la prueba | Chromium headless (Playwright 1.61, `erp-frontend/node_modules`) con `ignoreHTTPSErrors: true` |
| Fecha del tenant | 2026-12-14 (America/La_Paz) |

**Aislamiento:** el stack de prueba se levantó con `ONPREM_ENV_FILE=.env.tls-local`
(archivo alternativo, gitignored), `COMPOSE_PROJECT_NAME=erp-onprem-tls`,
`ERPNET_VERSION=2026.12.14-cliente-b.2`, puertos 4301/3201/55433, `TLS_MODE=internal`,
`PUBLIC_DOMAIN=localhost`, `TLS_HTTPS_PORT=8443`, `TLS_HTTP_PORT=8080`. No se
modificó el `.env` del stack de 4300 ni se recreó ninguno de sus contenedores.
`erp_db`/`erp_uat2`/`:3000`/`:4200` no se tocaron.

---

## 2. Arquitectura TLS y puertos

```
navegador ──https──▶ caddy :8443 (TLS; CA interna o ACME) ──http──▶ frontend nginx :80 ──▶ backend :3000 ──▶ db :5432
             │                        │  (solo Caddy publicado)        (127.0.0.1)             (127.0.0.1:3201)
             └─http :8080 ──301──▶ https://localhost:8443/
```

- **Overlay** `deploy/on-premise/docker-compose.tls.yml`: añade `caddy`
  (`caddy:2.10-alpine`), publica `TLS_HTTP_PORT`→80 y `TLS_HTTPS_PORT`→`TLS_HTTPS_PORT`,
  monta `caddy/Caddyfile.${TLS_MODE}` + `caddy/common.caddy` y los volúmenes
  `caddy_data`/`caddy_config`. Pasa `ONPREM_TRUSTED_PROXY_CIDR=172.16.0.0/12`
  al frontend.
- **Caddy** solo termina TLS, redirige HTTP→HTTPS (301), proxea a `frontend:80`
  y quita `Server` (`-Server`). **Las cabeceras de seguridad las emite nginx**
  (`onprem/security-headers.conf`), una sola definición para modo directo y TLS.
- **`Caddyfile.internal`** (`TLS_MODE=internal`): `tls internal` (CA propia) y
  redirect explícito (`auto_https disable_redirects`) para conservar el puerto
  no estándar en el `Location`. `Caddyfile.acme`: sin `tls` explícito → ACME
  automático (Let's Encrypt + fallback ZeroSSL), `email` global y mismo redirect.
- **Nginx** (`onprem/nginx.conf`, plantilla envsubst): `server_tokens off`;
  `realip` con `ONPREM_TRUSTED_PROXY_CIDR`; HSTS condicional
  (`$scheme=https` o `X-Forwarded-Proto: https`); `proxy_hide_header` de las
  cabeceras que el backend también emite; `/metrics`, `/api-docs` y `/api-json`
  → 404 en el vhost público; `X-Forwarded-For: $remote_addr` (IP real ya
  resuelta) y `X-Forwarded-Proto` mapeado.
- **En modo TLS** `FRONTEND_BIND=127.0.0.1` (lo fija `install.sh`; lo exige
  `validate_env`), backend y db siguen en loopback. El único puerto público es
  Caddy.
- **Backend** `user: "1000:1000"` (usuario `node` de `node:22-slim`).

---

## 3. Repos, commits y espejos

| Repo | Cambio | Commit / espejo |
|---|---|---|
| **`erp-frontend`** | `onprem/nginx.conf`, `onprem/security-headers.conf` (nuevo), `onprem/e2e-tls.mjs` (nuevo), `Dockerfile`, `CHANGELOG.md` | **`474ec3a2`** — `feat(onpremise): TLS con Caddy, cabeceras de seguridad y endurecimiento del paquete`; push a `origin main` **verificado**: `7cf4e1d3..474ec3a2  main -> main`, `git ls-remote origin refs/heads/main` = `474ec3a235e841bb9c44db4c8ee1b0ff3ba53850` |
| **raíz (`erp_suite`)** | `deploy/on-premise/{docker-compose.yml,docker-compose.tls.yml,caddy/*,.env.example,_lib.sh,install.sh,install.ps1,update.sh,README.md,EVIDENCIA-TLS.md,EVIDENCIA-INSTALACION.md}`, `docs/plans/runbook-onpremise.md` | **sin commit** (lo integra el root; indicado por el encargo) |
| **`backend-erp`** | **sin cambios** (solo lectura; otra rama de trabajo toca credenciales/migraciones) | — |
| **`erp_db` / `erp_uat2` / `:3000` / `:4200`** | no tocados | — |

> El backend de la prueba es la imagen `erp-onprem-backend:2026.12.14-cliente-b.2`
> (= `…b.1` reetiquetada + rebuild con el mismo código en `update.sh`), anterior al
> lote de credenciales que hará obligatorio el cambio de contraseña del seed. Si
> se reconstruye con ese lote, `onprem/e2e-tls.mjs` avisa si el login deriva a la
> pantalla de cambio de contraseña (ver §15).

**Gates del pre-push de `erp-frontend`** (`push-frontend.log`, 2026-12-14 18:31–18:37):
`audit:ci` completo en verde · `smoke:routes:check` (325 pantallas) · `smoke:routes:ids:check`
(43 rutas dinámicas con id real, 0 sin resolver) · Karma **3995 SUCCESS** · `ng build`
(warnings NG8113 preexistentes) · `audit:bundle:check` (arranque **156.1 kB**/techo 163;
total **2029.7 kB**/techo 2040) · `PUSH_EXIT=0`. El commit se hizo con
`node v24.21.0` del repo en el `PATH` (el `node` del PATH del host es v24.14.0 y el
Angular CLI exige ≥ 24.15; ver AGENTS §Reglas de entorno).

---

## 4. Ficheros del lote (frontend y paquete)

**`erp-frontend` (commit `474ec3a2`):**

- `onprem/nginx.conf` — plantilla nginx (envsubst de `ONPREM_TRUSTED_PROXY_CIDR`),
  `realip`, HSTS condicional, CSP/Permissions-Policy, `server_tokens off`,
  cierre de `/metrics`/`/api-docs`/`/api-json`, XFF/XFP correctos.
- `onprem/security-headers.conf` — HSTS, CSP, Permissions-Policy,
  X-Content-Type-Options, X-Frame-Options, Referrer-Policy (incluido en el
  server y en el location de estáticos).
- `onprem/e2e-tls.mjs` — prueba Playwright del stack TLS (cabeceras, cookies,
  login, listados/fichas, FVE, API, red, capturas).
- `Dockerfile` — copia la plantilla a `/etc/nginx/templates/default.conf.template`
  y el snippet a `/etc/nginx/snippets/`; `ENV ONPREM_TRUSTED_PROXY_CIDR=127.0.0.1/32`.
- `CHANGELOG.md` — entrada 2026-12-14 (98).

**Raíz (sin commit):** `deploy/on-premise/docker-compose.tls.yml`,
`deploy/on-premise/caddy/{Caddyfile.internal,Caddyfile.acme,common.caddy}`,
`deploy/on-premise/docker-compose.yml` (env del frontend + `user` del backend),
`deploy/on-premise/.env.example` (sección TLS, `ERPNET_VERSION=…b.2`,
`BACKEND_USER`, notas), `deploy/on-premise/_lib.sh` (overlay automático,
`ONPREM_ENV_FILE`, `validate_env`/`validate_tls_config`, `set_env`,
`wait_tls_healthy`, `verify_tls_public`, `realip`), `deploy/on-premise/install.sh`
(`--tls`/`--domain`/`--email`/`--https-port`/`--http-port`/`--project-name`/
`--backend-port`/`--db-port`, generación/reparación de `.env`, verificación TLS),
`deploy/on-premise/install.ps1`, `deploy/on-premise/update.sh` (verificación TLS),
`deploy/on-premise/restore.sh` (verificación TLS tras restaurar),
`deploy/on-premise/README.md`, `deploy/on-premise/EVIDENCIA-TLS.md`,
`deploy/on-premise/EVIDENCIA-INSTALACION.md` (nota de continuidad),
`docs/plans/runbook-onpremise.md`.

---

## 5. Instalación desde cero con TLS (stack aislado)

Comando (desde `deploy/on-premise/`, sin `.env.tls-local` previo; imágenes ya
construidas):

```bash
ONPREM_ENV_FILE=.env.tls-local bash install.sh --no-build --yes \
  --tls=internal --domain localhost --https-port 8443 --http-port 8080 \
  --port 4301 --backend-port 3201 --db-port 55433 --project-name erp-onprem-tls
```

Salida (extracto de `install-tls.log`; **ningún secreto impreso**):

```
→ No existe /d/.../deploy/on-premise/.env.tls-local: generándolo desde .env.example con secretos aleatorios…
  ✓ POSTGRES_PASSWORD generado (64 hex aleatorios; no se imprime)
  ✓ JWT_SECRET generado (96 hex aleatorios; no se imprime)
  ✓ TLS_MODE=internal: https://localhost:8443 (redirect desde :8080)
  Proyecto Compose : erp-onprem-tls
  URL pública      : https://localhost:8443
  TLS              : internal · https://localhost:8443 · redirect :8080
  Frontend local   : http://127.0.0.1:4301 (solo loopback; el público es Caddy)
  Backend (loopback): http://127.0.0.1:3201
  PostgreSQL (loopback): 127.0.0.1:55433/erp_onprem
→ Construyendo imágenes y levantando el stack con TLS (TLS_MODE=internal)…
  …
  ✓ docker compose up terminó a los 61s
→ Esperando health del stack en http://127.0.0.1:4301/health (tope 1200s; la 1ª vez corre migraciones + seed)...
  ✓ backend y frontend sanos a los 1s
→ Esperando TLS en https://localhost:8443 (vía 127.0.0.1, tope 180s)…
  ✓ Caddy→nginx→/healthz por HTTPS a los 1s
  ✓ GET https://localhost:8443/health → 200 con prisma OK
  ✓ http://localhost:8080/health → https://localhost:8443/health (301)
  ✓ HSTS, CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options y Referrer-Policy presentes
  ✓ empresa de ejemplo 'default' visible en GET /api/tenants/active
 ERP ON-PREMISE instalado y sano en 68s
```

Estado final (`compose ps`, 4 servicios healthy):

```
erp-onprem-tls-backend-1    erp-onprem-backend:…b.2    127.0.0.1:3201->3000/tcp    healthy
erp-onprem-tls-caddy-1      caddy:2.10-alpine          0.0.0.0:8443->8443/tcp, 0.0.0.0:8080->80/tcp   healthy
erp-onprem-tls-db-1         postgres:16-alpine         127.0.0.1:55433->5432/tcp   healthy
erp-onprem-tls-frontend-1   erp-onprem-frontend:…b.2   127.0.0.1:4301->80/tcp      healthy
```

- `.env.tls-local` resultante: `POSTGRES_PASSWORD` **64** chars, `JWT_SECRET`
  **96** chars, `SUPERADMIN_PASSWORD_HASH=` vacío, `FRONTEND_BIND=127.0.0.1`,
  `TLS_MODE=internal`, `PUBLIC_DOMAIN=localhost`, `TLS_HTTPS_PORT=8443`,
  `TLS_HTTP_PORT=8080`, `FRONTEND_URL=https://localhost:8443`.
- **Permisos de `.env`:** en Git Bash/Windows (NTFS) `chmod 600` no se refleja y
  `ls -l` muestra `644`; `install.sh` lo intenta y **no avisa en MINGW/MSYS**
  (el aviso solo sale en Linux). En el servidor Linux el `chmod 600` de
  `install.sh`/`set_env` es el que aplica; no se pudo medir el modo POSIX real
  en este host Windows.
- El seed corrió en una base **nueva** con el backend **no root** (uid 1000):
  migraciones + `_onprem_state` + datos de ejemplo, sin errores.

---

## 6. Certificado y CA interna (Caddy `internal`)

`openssl s_client -connect localhost:8443 -servername localhost`:

```
subject=
issuer=CN=Caddy Local Authority - ECC Intermediate
notBefore=Dec 14 22:15:01 2026 GMT
notAfter=Dec 15 10:15:01 2026 GMT
X509v3 Subject Alternative Name: critical
    DNS:localhost
```

CA raíz exportada de `erp-onprem-tls-caddy-1:/data/caddy/pki/authorities/local/root.crt`
→ `erp-frontend/test-results/onpremise-tls/caddy-root.crt`:

```
subject=CN=Caddy Local Authority - 2026 ECC Root
issuer=CN=Caddy Local Authority - 2026 ECC Root
notBefore=Dec 14 22:15:01 2026 GMT
notAfter=Oct 22 22:15:01 2036 GMT
sha256 Fingerprint=02:F9:E2:8E:6F:C8:7A:49:68:97:32:38:EF:43:44:89:18:F5:D7:D4:5F:64:55:E5:07:C5:1B:37:F3:E5:6C:7F
```

Verificación de la cadena **con la CA raíz** (sin `-k`):

```
$ openssl s_client -connect localhost:8443 -servername localhost \
    -CAfile caddy-root.crt -verify_return_error </dev/null 2>&1 | grep -E 'Verification:|Verify return code'
Verification: OK
Verify return code: 0 (ok)
```

Notas medidas:

- **Hoja de 12 h** (22:15 → 10:15) firmada por el intermedio de Caddy: Caddy la
  renueva sola; la raíz dura 10 años. No hay certbot ni cron.
- El `curl` de Git Bash (Windows/Schannel) **falla** con la CA interna por
  `CERT_TRUST_REVOCATION_STATUS_UNKNOWN`; no es un defecto del certificado: con
  OpenSSL la cadena valida y `curl -k`/navegador con `ignoreHTTPSErrors`
  funcionan. En Linux/curl OpenSSL `--cacert` funciona; documentado en README.
- El CN del hoja va vacío (Caddy usa SAN `DNS:localhost`), normal.

---

## 7. Redirect y cabeceras de seguridad (curl)

**Redirect HTTP→HTTPS** (puerto 8080 de prueba → 8443):

```
$ curl -sS -i http://localhost:8080/ | head -4
HTTP/1.1 301 Moved Permanently
Location: https://localhost:8443/
```

(con `TLS_HTTPS_PORT=443` el `Location` es `https://<dominio>/…` sin `:443`;
probado en el `caddy adapt` de §13.3).

**Cabeceras HTTPS de la app** (`/`):

```
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://*.r2.cloudflarestorage.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; worker-src 'self' blob:; manifest-src 'self'
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Via: 1.1 Caddy
```

- **Sin cabecera `Server`** (Caddy `-Server` + nginx `server_tokens off`).
- **API** (`/api/tenants/active`) sale con las **mismas** cabeceras y
  `X-Request-Id`/`X-RateLimit-*`; las cabeceras duplicadas del backend se
  ocultan con `proxy_hide_header` (una sola aparición de cada una).
- Sobre HTTP plano no se envía HSTS (el mapa `$scheme:$http_x_forwarded_proto`
  devuelve vacío); con Caddy (`X-Forwarded-Proto: https`) sí.
- `caddy/common.caddy` no repite CSP/HSTS: nginx es la única definición; Caddy
  quita `Server` y pasa el resto. (Evita valores divergentes entre capas.)

Salida completa: `curl-tls-evidence.log`.

---

## 8. API, health, diagnóstico cerrado, backend no root y puertos

```
=== 7. Health / API por HTTPS ===
{"status":"ok","info":{"prisma":{"status":"up"},"memory":{"status":"up"},"disk":{"status":"up"}},"error":{},"details":{...}}
[{"slug":"default","name":"Empresa Principal","logoUrl":null,"locale":"es-ES"}]

=== 8. Diagnostico CERRADO en el vhost publico (esperado 404) ===
  https://localhost:8443/metrics -> HTTP 404
  https://localhost:8443/api-docs -> HTTP 404
  https://localhost:8443/api-json -> HTTP 404

=== 9. Diagnostico SOLO por loopback al backend (esperado 200) ===
  http://127.0.0.1:3201/metrics -> HTTP 200
  http://127.0.0.1:3201/api-json -> HTTP 200
  http://127.0.0.1:3201/api -> HTTP 200

=== 10. Backend no root (id dentro del contenedor) ===
uid=1000(node) gid=1000(node) groups=1000(node)

=== 11. Puertos publicados (solo Caddy en 0.0.0.0; frontend/backend/db en loopback) ===
erp-onprem-tls-caddy-1      0.0.0.0:8443->8443/tcp, 0.0.0.0:8080->80/tcp
erp-onprem-tls-frontend-1   127.0.0.1:4301->80/tcp
erp-onprem-tls-backend-1    127.0.0.1:3201->3000/tcp
erp-onprem-tls-db-1         127.0.0.1:55433->5432/tcp
```

- `/metrics` era público sin autenticación en el backend (prom-client); ahora
  solo por loopback. `/api-docs`/`/api-json` (Swagger/spec) igual. `/health`,
  `/health/live`, `/health/ready` y `/healthz` siguen públicos.
- El backend no root ejecutó migraciones + seed en la instalación limpia y
  `update.sh` (§12); la imagen no escribe en `/app` en runtime.

---

## 9. IP real y límite de login por cliente (`realip`)

Prueba con **dos contenedores simultáneos** en `erp-onprem-tls_erp-net`, cada
uno con su IP, pegándole a Caddy (`--resolve localhost:8443:<IP caddy>`):

```
CADDY_IP=172.22.0.5
IP A=172.22.0.6  IP B=172.22.0.7
--- A (6 intentos) ---
A#1 -> HTTP 401
A#2 -> HTTP 401
A#3 -> HTTP 401
A#4 -> HTTP 401
A#5 -> HTTP 401
A#6 -> HTTP 429
--- B (1 intento, IP distinta) ---
B#1 -> HTTP 401
```

- nginx `realip` resolvió la IP de Caddy en el `X-Forwarded-For` (`$remote_addr`
  = 172.22.0.6 / .7) y reenvió una sola entrada al backend; el backend con
  `TRUST_PROXY=true` (1 salto) contó el límite **por cliente**. Si `realip` no
  actuara, ambos contenedores compartirían la IP de Caddy y B también daría 429.
- **Docker Desktop (Windows):** los clientes del host llegan a Caddy con la IP
  del gateway (172.22.0.1), así que en este host los navegadores locales
  comparten cubo; no es el caso de Linux (destino), donde Docker conserva la IP
  del cliente. Verificado también **después** de `update.sh` (mismo resultado;
  `realip-throttle-post-update.log`).
- `ONPREM_TRUSTED_PROXY_CIDR` por defecto 172.16.0.0/12; la red de prueba es
  172.22.0.0/16. En modo directo el valor por defecto es 127.0.0.1/32 (no confía
  en XFF de nadie).

---

## 10. Cookies de sesión y sesión por cookie (HTTPS)

Login por `POST https://localhost:8443/api/auth/login` (curl; cabeceras en
`login-headers.txt`, token redactado en la evidencia):

```
HTTP/1.1 201 Created
Set-Cookie: access_token=<redacted>; Max-Age=86400; Path=/; Expires=…; HttpOnly; Secure; SameSite=None
Set-Cookie: XSRF-TOKEN=<redacted>;  Max-Age=86400; Path=/; Expires=…; Secure; SameSite=None
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Request-Id: 7a45e52a-7ea5-4619-8b52-912a971a437c
```

- `access_token`: **HttpOnly + Secure + SameSite=None** (cookie de sesión).
- `XSRF-TOKEN`: **Secure + SameSite=None**, sin HttpOnly (la app la lee para el
  doble submit); `document.cookie` solo muestra `XSRF-TOKEN`.
- Petición autenticada **solo con la cookie** (sin `Authorization`):
  `GET https://localhost:8443/api/items` → **HTTP 200**. La cookie `Secure`
  viaja por HTTPS a través de Caddy y autentica.
- En la prueba de navegador (§11) el contexto de Playwright confirma
  `access_token secure=true httpOnly=true sameSite=None` y
  `XSRF-TOKEN secure=true httpOnly=false sameSite=None`.

---

## 11. Prueba de navegador real (Playwright + Chromium, `https://localhost:8443`)

Script: `erp-frontend/onprem/e2e-tls.mjs` (nuevo, en el commit; no usa el arnés
de `erp_test`; `ignoreHTTPSErrors: true` por la CA interna). Se corrió **antes y
después** de `update.sh`.

| Paso | Antes de update (`e2e-tls.log`) | Después de update (`e2e-tls-post-update.log`) |
|---|---|---|
| `/` → `/login`, empresa `Empresa Principal`, cabeceras de seguridad | OK (HSTS/CSP/Permissions-Policy/X-*/Referrer-Policy; sin `Server` con versión) | OK |
| Login `admin/admin123` | `POST /api/auth/login` **201**, tenant `default`, `role=ADMIN`, aterriza en `/dashboard`; cookies `Secure; HttpOnly; SameSite=None` | ídem |
| Listado `/items` | **137 resultados** | ídem |
| Ficha `ART-00001` | OK | ídem |
| Listado `/partners` + ficha `CLI-00001` | OK | ídem |
| **Alta Factura de Venta** (`ART-00022`, cantidad 1) | `POST /api/sale-invoices/manual` **201**, **`FVE-1`**, total **250,00** (subtotal 217,50 + IVA 32,50), `branchId=1`, `warehouseId=1` | **`FVE-2`**, total 250,00 |
| Detalle y listado `/sale-invoices` | OK | OK |
| Verificación API `GET /api/sale-invoices/:id` por HTTPS | **200**, `itemId=22`, `quantity=1` | OK |
| Red | **136** peticiones `/api/` por HTTPS · **0 `http://`** · 0 Railway · 0 externas | **136** · **0 `http://`** · 0 externas |
| Consola / página / red | **0 errores de consola**, **0 `pageerror`**, **0 fallos de red**; 18 `net::ERR_ABORTED` esperados por el reload de login | 0 / 0 / 0; 16 abortadas por reload |
| **PDF (blob:)** — `e2e-tls-pdf.mjs` | n/d | Botón **Imprimir** de `FVE-2` → descarga `…pdf` (1 archivo), popup `blob:` abierto, **0 errores de consola** en página y popup |

- **CSP:** 0 violaciones/errores de consola en login, listados, ficha y alta de
  factura. La app (Angular CSR con beasties) funciona con `'unsafe-inline'` en
  script/style; no se necesitó `'unsafe-eval'`.
- **Todo por HTTPS:** `summary.insecureRequests` vacío; el script registra
  cualquier petición `http://` como fallo.
- **PDF con CSP:** `window.open(URL.createObjectURL(blob))` de la factura
  (`FVE-2`, botón Imprimir) descarga un `.pdf` y abre el blob con 0 errores de
  consola (página y popup): `default-src 'self'` no bloquea la descarga/visor
  del blob. Evidencia: `e2e-tls-pdf.log` (script auxiliar `e2e-tls-pdf.mjs`,
  gitignored).
- **Resumen estructurado:** `e2e-tls-summary.json` (pre-update, en la raíz de
  `test-results/onpremise-tls/`) y `post-update/e2e-tls-summary.json`.

**Capturas** (`test-results/onpremise-tls/`, 10 PNG; las `post-update/` repiten
el recorrido):

| # | Fichero | Qué muestra |
|---|---|---|
| 01 | `01-login-empresa.png` | Login con la tarjeta «Empresa Principal» sobre HTTPS |
| 02 | `02-login-credenciales.png` | Paso de credenciales |
| 03 | `03-dashboard.png` | Dashboard tras login (`admin`, SUC-01) |
| 04 | `04-items-listado.png` | Listado de artículos (137 resultados) |
| 05 | `05-item-maestro.png` | Ficha de `ART-00001` |
| 06 | `06-partners-listado.png` | Listado de socios |
| 07 | `07-partner-maestro.png` | Ficha de `CLI-00001` |
| 08 | `08-factura-form.png` | Factura manual con `ART-00022` (total 250,00) |
| 09 | `09-factura-detalle.png` | Detalle `FVE-1` (post-update: `FVE-2`) |
| 10 | `10-facturas-listado.png` | Listado con la factura nueva |

---

## 12. `update.sh`, reinstalación idempotente y backup con overlay

**`update.sh`** (`ONPREM_ENV_FILE=.env.tls-local bash update.sh --skip-backup`;
`update-tls.log`) — se omitió el backup previo **solo** para esta prueba, para
no mezclar dumps del stack de prueba con `backups/` del stack real:

```
→ Conteos antes de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
  …build de imágenes (backend + frontend)…
 Container erp-onprem-tls-db-1 Running
 Container erp-onprem-tls-backend-1 Recreate / Recreated
 Container erp-onprem-tls-frontend-1 Recreate / Recreated
 Container erp-onprem-tls-caddy-1 Running          ← Caddy NO se recreó; caddy_data intacto
→ Esperando health del stack en http://127.0.0.1:4301/health (tope 900s; la 1ª vez corre migraciones + seed)...
  ✓ backend y frontend sanos a los 1s
→ Esperando TLS en https://localhost:8443 (vía 127.0.0.1, tope 180s)…
  ✓ Caddy→nginx→/healthz por HTTPS a los 2s
  ✓ GET https://localhost:8443/health → 200 con prisma OK
  ✓ http://localhost:8080/health → https://localhost:8443/health (301)
  ✓ HSTS, CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options y Referrer-Policy presentes
→ Conteos después de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
  ✓ Conteos de tablas clave idénticos antes/después (sin pérdida de datos).
 Actualización completada en 298s     ← rebuild real de backend (caché de build fría) + frontend
  Versión de imagen: 2026.12.14-cliente-b.2
  ERP: https://localhost:8443
  TLS: internal · https://localhost:8443 · redirect :8080
```

- `update.sh` añadió el overlay por `TLS_MODE=internal`, recreó backend/frontend,
  **no tocó Caddy ni `caddy_data`** (certificado/CA persistieron), verificó TLS y
  comparó conteos. Después se repitió la E2E (§11, `FVE-2`) y el test de `realip`
  (§9): ambos OK.
- `update.sh --skip-backup` imprimió el aviso correspondiente; en producción se
  usa sin `--skip-backup` (backup `pre-update` normal).

**Reinstalación idempotente** (`ONPREM_ENV_FILE=.env.tls-local bash install.sh
--yes --no-build`, sin flags TLS; `install-rerun-tls.log`): conservó `.env` y
secretos, mantuvo `TLS_MODE=internal`, verificó health + TLS y **no** recreó
nada; salida `RERUN_EXIT=0`.

**`backup.sh` con overlay TLS** (`BACKUP_DIR=<temp>` para no mezclar;
`backup-tls.log`): dump `1.610.625 bytes` (1,6 MB), SHA-256
`5f8b1cf4d232ce59dd8b3d7ebd83a76a754518b1f4fd5d887a7307c4db511a87`, **2 s**,
retención 1 dump. Confirma que `compose()` incluye el overlay y que
`backup.sh`/`restore.sh` siguen operando sobre `db` sin cambios. **`restore.sh`
no se re-ejecutó en este lote** (ya se probó en `EVIDENCIA-INSTALACION.md`;
usa el mismo `compose()` y `wait_stack_healthy`).

---

## 13. Validación de configuración (sin contenedores)

### 13.1 `validate_env` / `validate_tls_config` — 12 casos (`validate-config.log`)

`RESULTADO validación: 12 ok · 0 fallos`:

| Caso | Esperado | Resultado |
|---|---|---|
| Stack 4300 real (`.env`, TLS off, secretos actuales 64/48) | ok | ✓ |
| `.env.example` con placeholders `CAMBIAR…` | error | ✓ |
| `JWT_SECRET` < 48 | error | ✓ |
| TLS con `FRONTEND_BIND=0.0.0.0` | error | ✓ |
| TLS con `FRONTEND_URL` que no coincide con el vhost | error | ✓ |
| `acme` sin `TLS_EMAIL` | error | ✓ |
| `acme` con dominio local (`localhost`) | error | ✓ |
| `acme` con puertos 8443/8080 | error | ✓ |
| TLS `internal` válido (`.env.tls-local`) | ok | ✓ |
| `acme` válido (dominio real + email + 443/80) | ok | ✓ |
| `SUPERADMIN_PASSWORD_HASH` con clave en claro | error | ✓ |
| `POSTGRES_PASSWORD` con caracteres fuera de `[A-Za-z0-9_-]` | error | ✓ |

### 13.2 Compose base + overlay

`docker compose --env-file <tmp> -f docker-compose.yml -f docker-compose.tls.yml
config -q` → **exit 0**. Comprobado en la config resultante: `caddy` con
`Caddyfile.internal`, puertos `8080→80` y `8443→8443`, volúmenes
`erp-onprem-tls_caddy_data/config`, `ONPREM_TRUSTED_PROXY_CIDR=172.16.0.0/12`
en frontend, `user: 1000:1000` en backend.

### 13.3 Caddyfiles

- `caddy adapt` + `caddy validate` de `Caddyfile.acme` con
  `PUBLIC_DOMAIN=erp.miempresa.com`, `TLS_EMAIL=ops@miempresa.com`,
  `TLS_HTTPS_PORT=443` → **Valid configuration**; emisores ACME resultantes:
  Let's Encrypt (con `email`) y ZeroSSL; redirect `https://erp.miempresa.com{uri}`
  (sin `:443`).
- `caddy adapt` de `Caddyfile.internal` con `PUBLIC_DOMAIN=localhost`,
  `TLS_HTTPS_PORT=8443` → issuer `internal`, redirect
  `https://localhost:8443{uri}`.
- `caddy fmt` aplicado a los tres ficheros; sin warnings de formato.

---

## 14. Estado de stacks, aislamiento y limpieza

- **`erp-onprem` (:4300) intacto y sano** al cierre del lote:
  - `curl -fsS http://127.0.0.1:4300/health` → `{"status":"ok",…,"prisma":{"status":"up"}…}`;
    `/healthz` → `ok`; 3 contenedores `healthy`; `.env` sin `TLS_MODE` y con
    `ERPNET_VERSION=2026.12.14-cliente-b.1`; nunca se reinició ni se recreó.
  - Su imagen `erp-onprem-frontend:…b.1` no se sobrescribió (el build del lote
    usa la etiqueta `…b.2`); `caddy` no existía en ese proyecto.
- **`erp-onprem-tls`** (prueba): se deja **corriendo** para inspección del lead
  (HTTPS `https://localhost:8443`, HTTP `http://localhost:8080`, proyecto y
  volúmenes propios; 4 contenedores healthy). **Cómo bajarlo:**

  ```bash
  cd deploy/on-premise
  # solo parar (conserva base/CA para re-inspeccionar):
  ONPREM_ENV_FILE=.env.tls-local docker compose --env-file .env.tls-local \
    -f docker-compose.yml -f docker-compose.tls.yml -p erp-onprem-tls down
  # parar y borrar la base/CA de PRUEBA (no toca erp-onprem):
  ONPREM_ENV_FILE=.env.tls-local docker compose --env-file .env.tls-local \
    -f docker-compose.yml -f docker-compose.tls.yml -p erp-onprem-tls down -v
  ```

  Sus volúmenes (`erp-onprem-tls_pgdata`, `_caddy_data`, `_caddy_config`) y su
  red son del proyecto de prueba; no son huérfanos ni se mezclan con los de
  `erp-onprem`. No quedaron contenedores efímeros de las pruebas (`tls-probe-a/b`
  se eliminaron; `caddy-probe`/`nginx-probe` también).
- El `.env.tls-local` está en `.gitignore` (`.env.*`); no se versiona ni se
  incluye en la entrega.
- `:3000`, `:4200`, `erp_db` y `erp_uat2` no se usaron.

---

## 15. Limitaciones y lo que NO se midió

- **`acme` real (emisión Let's Encrypt/ZeroSSL) NO se probó**: no hay DNS
  público ni 80/443 accesibles desde Internet en este entorno. Se validó la
  configuración (`caddy adapt`/`validate`, emisores, redirect, `validate_env`) y
  el flujo de `install.sh`; la emisión/renovación real está documentada como
  paso de primer despliegue (README §6.3). Tampoco se probó el staging de
  Let's Encrypt.
- **ACME sin DNS-01**: no hay certificados comodín; sólo HTTP-01/TLS-ALPN-01.
- **Reverse proxy externo (`TLS_MODE=off` + proxy del cliente)**: documentado
  (§6.5) pero no probado.
- **Transición a `off`** (`--tls=off` + `update.sh` quitando Caddy): validación
  de configuración sí; no se ejecutó el cambio de modo en el stack de prueba.
- **`restore.sh`** no se re-ejecutó con el overlay (mismo `compose()` que
  update/backup; restore completo probado en `EVIDENCIA-INSTALACION.md`). Se le
  añadió la verificación TLS tras `wait_stack_healthy` (usa `wait_tls_healthy`
  + `verify_tls_public`, ya probadas en install/update); esa rama concreta no se
  ejecutó en este lote.
- **CSP con `'unsafe-inline'`** en script/style y `img-src https:` + R2 en
  `connect-src`: compatible y medido con 0 errores, pero no es la CSP más
  estricta posible (nonce/hash = mejora futura).
- **Permisos POSIX de `.env`**: en Windows/Git Bash/NTFS `chmod 600` no se
  refleja (644 en `ls -l`); el script lo intenta y omite el aviso en
  MINGW/MSYS. En Linux aplica el `600`; no se midió el modo POSIX real aquí.
- **Docker Desktop** enmascara la IP del cliente del host como gateway (el
  límite por IP se agrupa para navegadores del host); en Linux se conserva y
  `realip` se validó con contenedores. No usar Docker Desktop como servidor de
  producción.
- **Lote de credenciales**: la imagen de backend usada en este lote es anterior
  al cambio que hace obligatorio cambiar la contraseña del seed. Ese flujo se
  probó en el cierre con el código final: ver
  [`EVIDENCIA-FINAL-ONPREM.md`](EVIDENCIA-FINAL-ONPREM.md).
- **`EVIDENCIA-INSTALACION.md`** sigue siendo la fuente para backup/restore/
  reinicio/rollback de base y para la primera instalación sin TLS; este
  documento cubre el delta TLS/endurecimiento. No se repitieron todas aquellas
  pruebas.
- **Cifrado de dumps** (`age`/`gpg`): no implementado (opcional declarado);
  `backup.sh` sigue dejando el dump sin cifrar.
- `install.ps1` con los flags nuevos no se ejecutó en esta máquina (se probó
  `install.sh` desde Git Bash; el envoltorio solo reenvía argumentos).

---

## 16. Cómo reproducir la prueba TLS local

```bash
cd deploy/on-premise

# 1) Construir el frontend con el nginx nuevo (etiqueta .b.2). El backend no
#    cambió en este lote; si no hay imagen .b.2, construirla también.
docker build -t erp-onprem-frontend:2026.12.14-cliente-b.2 ../../erp-frontend
# (o: docker tag erp-onprem-backend:2026.12.14-cliente-b.1 \
#      erp-onprem-backend:2026.12.14-cliente-b.2  si ya existe la .b.1)

# 2) Instalar el stack TLS aislado (proyecto/volúmenes/puertos propios):
ONPREM_ENV_FILE=.env.tls-local bash install.sh --no-build --yes \
  --tls=internal --domain localhost --https-port 8443 --http-port 8080 \
  --port 4301 --backend-port 3201 --db-port 55433 --project-name erp-onprem-tls

# 3) Evidencia curl/cert/headers/cookies/infra:
bash ../../erp-frontend/test-results/onpremise-tls/collect-tls-evidence.sh
#   (o los comandos equivalentes de README §6; la CA queda en caddy-root.crt)

# 4) E2E Playwright (pre/post update; requiere erp-frontend/node_modules):
cd ../../erp-frontend
node onprem/e2e-tls.mjs https://localhost:8443 test-results/onpremise-tls

# 5) Update + rerun + backup (backup a un directorio temporal para no mezclar):
cd ../deploy/on-premise
ONPREM_ENV_FILE=.env.tls-local bash update.sh --skip-backup
ONPREM_ENV_FILE=.env.tls-local bash install.sh --yes --no-build
ONPREM_ENV_FILE=.env.tls-local BACKUP_DIR=/tmp/erp-tls-backups bash backup.sh
cd ../../erp-frontend && node onprem/e2e-tls.mjs https://localhost:8443 \
  test-results/onpremise-tls/post-update

# 6) Bajar el stack de prueba:
cd ../deploy/on-premise
ONPREM_ENV_FILE=.env.tls-local docker compose --env-file .env.tls-local \
  -f docker-compose.yml -f docker-compose.tls.yml -p erp-onprem-tls down -v
```

> La ventana del limitador de login es 5/min por IP: entre corridas de E2E o
> tras las pruebas de throttling, esperar ≥ 60 s (en Docker Desktop el host
> comparte la IP de gateway; los contenedores usan IP propia).

---

## 17. Ficheros de evidencia

En `erp-frontend/test-results/onpremise-tls/` (gitignored):

- `install-tls.log`, `install-rerun-tls.log`, `update-tls.log`, `backup-tls.log`
- `curl-tls-evidence.log`, `login-cookie-evidence.log`, `login-headers.txt`,
  `login-body.json` (token), `caddy-root.crt`
- `realip-throttle.log`, `realip-throttle-post-update.log`,
  `realip-attempts.sh`, `realip-throttle-test.sh` (primer intento, superado)
- `e2e-tls.log`, `e2e-tls-pre-update.log`, `e2e-tls-post-update.log`,
  `e2e-tls-summary.json`, `e2e-tls-summary-pre-update.json`,
  `post-update/e2e-tls-summary.json`
- `e2e-tls-pdf.mjs`, `e2e-tls-pdf.log` (prueba extra de PDF/blob bajo CSP)
- `01..10-*.png` (+ `post-update/01..10-*.png`)
- `validate-config.sh`, `validate-config.log`, `validation-tmp/`
- `collect-tls-evidence.sh`, `login-cookie-check.sh`, `push-frontend.log`,
  `push-frontend.sh`, `node-check.sh`
- `SHA256SUMS.txt` (50 ficheros de evidencia; `sha256sum -c SHA256SUMS.txt`
  desde ese directorio)

Copia en `%TEMP%\onpremise-tls\` (hecha al cierre) y en `%TEMP%\onpremise\`
(logs del lote base).
El commit `474ec3a2` de `erp-frontend` y su push se verifican con
`git -C erp-frontend log --oneline -1` y `git ls-remote origin refs/heads/main`
(este último devolvió `474ec3a235e841bb9c44db4c8ee1b0ff3ba53850` tras el push).
