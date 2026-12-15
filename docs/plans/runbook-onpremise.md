# Runbook — ERP Suite ON-PREMISE (Cliente B)

> **Para quién:** quien instala, opera, actualiza y respalda el ERP en el servidor del cliente.
> **Paquete:** `deploy/on-premise/` del repo raíz (`erp_suite`). **Guía detallada:**
> `deploy/on-premise/README.md`. **Evidencia medida del lote (2026-12-14):**
> `deploy/on-premise/EVIDENCIA-INSTALACION.md`,
> `deploy/on-premise/EVIDENCIA-TLS.md` (lote TLS/endurecimiento) y
> `deploy/on-premise/EVIDENCIA-FINAL-ONPREM.md` (cierre con el código final:
> credenciales + TLS + update + restore).
> **Alcance:** frontend Angular + API NestJS + PostgreSQL 16 con Docker Compose en un host.
> **Incluye TLS con Caddy** (overlay `docker-compose.tls.yml`: ACME para dominio real o CA
> interna para local/IP/LAN), redirect HTTP→HTTPS, HSTS/CSP/Permissions-Policy y diagnóstico
> cerrado en el vhost público.
> **No incluye:** storefront, consola super-admin, alta disponibilidad, cifrado de dumps.

Puertos por defecto: con TLS (`TLS_MODE=internal|acme`) **443** HTTPS y **80** redirect son
el único puerto público (Caddy); el frontend queda en **127.0.0.1:4300** (loopback), el backend
en **127.0.0.1:3200** y PostgreSQL en **127.0.0.1:55432**. Sin TLS (`TLS_MODE=off`) el frontend
publica **0.0.0.0:4300**. Proyecto Compose, volúmenes y red: `erp-onprem`,
`erp-onprem_pgdata` (+ `erp-onprem_caddy_data`/`caddy_config` con TLS), `erp-onprem_erp-net`.
**No** usar `:3000`/`:4200` ni `erp_db` (son del UAT/desarrollo).

---

## 0. Resumen en una página

| Operación | Comando (desde `deploy/on-premise/`) | Tiempo medido* |
|---|---|---|
| Instalar con TLS (dominio real) | `bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com` | 68 s con imágenes construidas + seed 26 s / ~6 min build en frío |
| Instalar TLS local/LAN | `bash install.sh --tls=internal --domain localhost` (o IP) | ídem; Caddy emite CA interna en ~1 s |
| Instalar sin TLS (solo pruebas) | `bash install.sh --yes` | ídem |
| Ver estado | `docker compose -f docker-compose.yml -f docker-compose.tls.yml ps` · `curl -ksS https://dominio/health` | < 1 s |
| Backup | `bash backup.sh` | 2 s (1,6 MB) |
| Restore | `bash restore.sh --latest --yes` | 50 s (incluye backup de seguridad) |
| Actualizar | `bash update.sh` | 89 s con rebuild de frontend; ~10–20 s si solo cambia una variable |
| Reiniciar | `docker compose down && docker compose up -d` (con `-f …-tls.yml` si hay TLS) | 3,2 s + 12,9 s (conserva volúmenes) |
| Parar | `docker compose -p erp-onprem down` (**sin `-v`**; con overlay si hay TLS) | 3 s |

\* Medido en local (12 vCPU/16 GB, SSD, base de ejemplo de 1,6 MB). En el servidor del cliente
medir en el ensayo: el RTO de restore crece con el tamaño de la base.

> Los scripts (`install.sh`, `update.sh`, `backup.sh`, `restore.sh`) **eligen solos** el overlay
> TLS según `TLS_MODE` en `.env`. Para comandos manuales usá
> `DC="docker compose -f docker-compose.yml -f docker-compose.tls.yml"` (o `DC="docker compose"`
> si `TLS_MODE=off`).

**Credenciales de ejemplo:** empresa `default` («Empresa Principal») · usuario `admin` /
`admin123`. **En una instalación limpia con seed el primer acceso es obligatorio:** el login con
`admin/admin123` lleva a `/change-password` (la API responde **403
`PASSWORD_CHANGE_REQUIRED`** a todo lo demás) y la contraseña nueva debe cumplir la política
(mínimo 10, 3 de 4 clases, distinta de usuario/correo, no común, no igual a la actual). Tras
cambiarla y volver a entrar, el Dashboard queda operativo. En un stack **ya existente** actualizado
con `update.sh`, el admin actual conserva `mustChangePassword=false` y entra normal. Bloqueo por
cuenta: 10 fallos ⇒ **423** 15 min; login: 5 intentos/min por IP real. Detalle: §2.2 y README §4.2.

---

## 1. Antes de instalar (checklist del servidor)

- [ ] Linux x86_64/arm64 (Ubuntu 22.04/24.04 LTS o Debian 12 recomendado), Docker Engine 24+
      y plugin **Docker Compose v2** (`docker compose version`).
- [ ] 2 vCPU / 4 GB RAM / 20 GB libres mínimo (recomendado 4 vCPU / 8 GB / 40 GB).
- [ ] Acceso a Internet durante la instalación (Docker Hub + npm) **o** imágenes preconstruidas
      cargadas (no automatizado en este lote).
- [ ] Paquete completo en el servidor con la disposición del monorepo:
      `deploy/on-premise/`, `backend-erp/`, `erp-frontend/` (o `BACKEND_CONTEXT` /
      `FRONTEND_CONTEXT` en `.env`).
- [ ] **DNS** `erp.miempresa.com` → IP del servidor.
- [ ] **TLS** decidido (ver §3):
      - **dominio real** → `TLS_MODE=acme`: DNS `A`/`AAAA` + puertos **80 y 443** accesibles desde
        Internet + `TLS_EMAIL`;
      - **local/IP/LAN** → `TLS_MODE=internal`: CA propia de Caddy; distribuir la CA raíz a los
        clientes (o aceptar el aviso);
      - **proxy externo del cliente** → `TLS_MODE=off` + `FRONTEND_BIND=127.0.0.1` (§3.5).
      Sin TLS, solo `http://localhost` es una prueba válida; no exponer a usuarios por `http://IP`.
- [ ] **Firewall:** con TLS, abrir solo 80/443 (o `TLS_HTTP_PORT`/`TLS_HTTPS_PORT`); **no** abrir
      4300/3200/55432. Sin TLS, solo 4300 (y solo para pruebas/proxy externo).
- [ ] **Secretos:** `install.sh` genera `POSTGRES_PASSWORD` (64 hex) y `JWT_SECRET` (96 hex) si
      faltan o son de ejemplo, deja `.env` en `600` y valida la fuerza; guardar una copia de `.env`
      (y de la CA raíz/`caddy_data` si es `internal`) en el gestor de contraseñas del cliente.
- [ ] **Decisión de datos:** `SEED_EXAMPLE=true` (empresa/`admin` de ejemplo, recomendado para
      demo/arranque) o `false` (base vacía para provisión propia). **No** cambiar a `true` una
      base con datos reales: el seed nunca se re-ejecuta si hay empresas/marcador, pero la
      decisión debe tomarse antes de instalar.
      Si el cliente ya tiene datos reales, instalar con `SEED_EXAMPLE=false` y provisionar.
- [ ] **Backups:** destino offsite definido (NAS/rsync/S3 del cliente), responsable y horario.
- [ ] **Ventana de instalación** acordada (la primera vez tarda minutos; el update tiene una
      ventana corta de segundos a decenas de segundos).
- [ ] Confirmar que en el servidor **no** se usan los puertos 4300/3200/55432 por otro servicio
      (`ss -ltnp | grep -E ':(4300|3200|55432)\b'`).
- [ ] Con TLS, confirmar que 80/443 están libres (`ss -ltnp | grep -E ':(80|443)\b'`); si no,
      usar `--https-port`/`--http-port` en `internal` (p. ej. 8443/8080) o liberar 80/443 para
      `acme`. La imagen `caddy:2.10-alpine` se descarga de Docker Hub en la instalación.

---

## 2. Instalación

```bash
sudo mkdir -p /opt/erp_suite && sudo chown "$USER" /opt/erp_suite
# copiar deploy/on-premise + backend-erp + erp-frontend (rsync/scp/git)
cd /opt/erp_suite/deploy/on-premise

# Dominio real con TLS automático (ACME: Let's Encrypt/ZeroSSL):
bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com

# Local / IP / LAN con CA propia de Caddy (sin dominio público):
bash install.sh --tls=internal --domain localhost
# bash install.sh --tls=internal --domain 192.168.1.50

# Solo si el cliente pone su propio reverse proxy TLS (ver §3.5) o para pruebas:
# bash install.sh --yes
```

`install.sh`:

1. comprueba Docker/Compose;
2. crea `.env` desde `.env.example` si no existe (o repara placeholders del existente): genera
   `POSTGRES_PASSWORD` (64 hex) y `JWT_SECRET` (96 hex) si faltan o son de ejemplo, **nunca pisa
   secretos reales**, deja `.env` en `600` y no imprime secretos; valida fuerza y coherencia;
3. con TLS fija `PUBLIC_DOMAIN`, `TLS_EMAIL`, `TLS_HTTPS_PORT`, `TLS_HTTP_PORT`, calcula
   `FRONTEND_URL` y fuerza `FRONTEND_BIND=127.0.0.1` (el nginx interno no se expone);
4. `docker compose up -d --build` (con TLS añade `docker-compose.tls.yml` y arranca `caddy`);
5. espera `/health` (backend con Prisma), `/healthz` (nginx) y, con TLS, HTTPS + redirect 301 +
   HSTS/CSP/Permissions-Policy/cabeceras;
6. verifica que la empresa `default` aparece en `GET /api/tenants/active`.

**Salida esperada (final):**

```
  ✓ docker compose up terminó a los 58s
  ✓ backend y frontend sanos a los 1s
  ✓ Caddy→nginx→/healthz por HTTPS a los 1s
  ✓ GET https://erp.miempresa.com/health → 200 con prisma OK
  ✓ http://erp.miempresa.com/health → https://erp.miempresa.com/health (301)
  ✓ HSTS, CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options y Referrer-Policy presentes
  ✓ empresa de ejemplo 'default' visible en GET /api/tenants/active
 ERP ON-PREMISE instalado y sano en 60s
```

Si falla, `install.sh` imprime `docker compose ps` y las últimas líneas de backend/frontend
(y de `caddy` en TLS). Guía de síntomas: README §11.

**Windows (pruebas):**
`powershell -ExecutionPolicy Bypass -File .\install.ps1 -EnableTls -Domain localhost -Yes`
(requiere Git Bash). El servidor del cliente debe ser Linux.

### 2.1 Verificación post-instalación (obligatoria)

```bash
# Con TLS (internal: -k/CA interna; acme: normal):
curl -ksS https://erp.miempresa.com/health                # {"status":"ok",...}
curl -ksS https://erp.miempresa.com/api/tenants/active    # [{"slug":"default",...}]
curl -sS -i http://erp.miempresa.com/ | head -5           # 301 → https://…
curl -ksS -D - -o /dev/null https://erp.miempresa.com/ | grep -Ei 'strict-transport|content-security|permissions-policy|x-frame|x-content|referrer-policy|^server:'
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/metrics   # 404 (cerrado)
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3200/metrics        # 200 (solo loopback)
DC="docker compose -f docker-compose.yml -f docker-compose.tls.yml"
$DC ps                                          # 4 servicios healthy (db, backend, frontend, caddy)
$DC logs --tail=80 backend                     # migraciones + seed (si 1ª vez) + arranque
$DC logs --tail=80 caddy                       # emisión/renovación TLS

# Sin TLS (TLS_MODE=off):
curl -fsS http://127.0.0.1:4300/healthz        # ok
curl -fsS http://127.0.0.1:4300/health         # {"status":"ok",...}
curl -fsS http://127.0.0.1:4300/api/tenants/active   # [{"slug":"default",...}]
docker compose ps                              # 3 servicios healthy
docker compose logs --tail=80 backend          # migraciones + seed (si 1ª vez) + arranque
```

- [ ] Abrir `https://erp.miempresa.com` en un navegador: carga la lista de empresas.
- [ ] Entrar como `admin/admin123` (empresa «Empresa Principal»): en una instalación limpia con
      seed la UI lleva a **`/change-password`** y el backend responde 403
      `PASSWORD_CHANGE_REQUIRED` a cualquier otro endpoint (comprobar `/api/settings` o `/api/items`).
      En un stack actualizado (admin existente con flag `false`) entra directo al Dashboard.
- [ ] **Cambio obligatorio** (instalación limpia): una contraseña débil (`corta123`,
      `abcdefghij`, `Password123!`) se rechaza en el campo y el botón queda deshabilitado (API:
      400 `PASSWORD_POLICY_VIOLATION`); una fuerte se acepta (`PATCH /users/me/password` 200),
      la UI vuelve a `/login`; la contraseña anterior da 401; el re-login con la nueva entra al
      Dashboard con `mustChangePassword=false`.
- [ ] DevTools → Cookies: `access_token` con `HttpOnly`, `Secure`, `SameSite=None`; `XSRF-TOKEN`
      legible y `Secure`; ninguna petición `http://` en la pestaña Red.
- [ ] Cargar un listado (`Artículos`, `Partners`) y abrir una ficha.
- [ ] Crear una operación mínima (p. ej. una Factura de Venta manual con un servicio) y verla
      en el listado.
- [ ] Consola del navegador (F12): **0 errores**; en la pestaña Red, las llamadas van a
      `/api/...` del mismo dominio (ninguna a `railway.app`).
- [ ] Reiniciar el servidor (o `$DC down && $DC up -d`) y comprobar que el stack vuelve solo,
      `/health` = OK y los datos siguen.

---

### 2.2 Primer acceso obligatorio, política y bloqueo (código final 2026-12-14)

**Qué cambia en el primer acceso.** El seed on-premise corre con `NODE_ENV=production`: `admin`,
`vendedor1` y `vendedor2` nacen con `mustChangePassword=true`. Hasta cambiar la contraseña no se
puede operar:

- `POST /auth/login` → 201 con `user.mustChangePassword=true`; la SPA navega a
  `/change-password` (ruta fuera del layout). La sesión vale solo para `GET /auth/me`,
  `PATCH /users/me/password`, `POST /auth/refresh-token` y `POST /auth/logout`; el resto
  (incluidos `/settings`, `/currencies`, `/items`, `/users/me`) responde **403
  `PASSWORD_CHANGE_REQUIRED`**.
- **Política** (toda contraseña nueva; nunca al login): **10–72** caracteres, **3 de 4 clases**
  (mayúscula/minúscula/número/símbolo), distinta de usuario/correo/parte local, no en la lista
  corta de comunes y no igual a la actual. Incumplirla ⇒ **400 `PASSWORD_POLICY_VIOLATION`**
  (`message` + `errors`); la UI muestra el mismo texto en el campo y deshabilita el botón.
- **Aceptar:** `PATCH /users/me/password` → 200; el backend revoca la sesión
  (`sessionVersion++`) y baja el flag; la UI vuelve a `/login`; la contraseña vieja da **401**;
  el re-login con la nueva entra al Dashboard. Un admin puede resetear la contraseña de otro
  usuario (la nueva nace temporal: `mustChangePassword=true`); el cambio propio posterior está en
  **Mi perfil**.
- **Bloqueo por cuenta:** 10 fallos consecutivos de login (mismo usuario+tenant) ⇒ **423
  `ACCOUNT_LOCKED`** con `retryAfterSeconds` y `lockedUntil` durante **15 min**; el 10.º fallo y
  cualquier intento posterior (incluso con la clave correcta) reciben 423. El contador se limpia
  al entrar bien, al cambiar la contraseña y con el reset del super-admin (deshabilitado por
  defecto); un bloqueo vencido reinicia el contador. Un reset del admin **no** levanta un bloqueo
  vigente: esperar 15 min o desbloquear por SQL (README §4.2).
- **Dos capas:** login limitado a **5/min por IP real** (429; `realip` + `TRUST_PROXY`, §3.1) y
  bloqueo por cuenta (423, 10 fallos, 15 min).

**Qué verificar en el ensayo** (medido en `EVIDENCIA-FINAL-ONPREM.md`):

```bash
# 1) Primer login: mustChangePassword=true y 403 en el resto de la API
curl -ksS -D - -o login.json -H 'Content-Type: application/json' \
  -d '{"tenantSlug":"default","username":"admin","password":"admin123"}' \
  https://dominio/api/auth/login | grep -Ei 'HTTP/|set-cookie'
#    → 201; user.mustChangePassword=true; Set-Cookie Secure; HttpOnly; SameSite=None
#    Con el token de login: GET /api/auth/me → 200; GET /api/items → 403 PASSWORD_CHANGE_REQUIRED
# 2) Contraseña débil rechazada: PATCH /api/users/me/password → 400 PASSWORD_POLICY_VIOLATION
# 3) Contraseña fuerte aceptada → 200; re-login con la nueva → 201 y mustChangePassword=false
# 4) Bloqueo: 10 fallos de una cuenta (repartidos en ≥2 IP para no chocar con el límite de 5/min)
#    → el 10.º y el siguiente con clave correcta responden 423 ACCOUNT_LOCKED
```

**Instalación ya existente tras `update.sh`:** la migración `20261214120000_p1_credentials_policy`
es aditiva (`DEFAULT false`): las filas existentes conservan `mustChangePassword=false` y
`admin/admin123` entra normal (verificado en el stack `:4300`). El admin puede forzar el cambio a
otros usuarios reseteándoles la contraseña.

**¿Admin olvidado?** No hay consola super-admin por defecto ni otro admin que lo resetee:
restaurar el dump previo o fijar un hash bcrypt por SQL (procedimiento de emergencia en README
§4.2). No usar `SEED_MUST_CHANGE_PASSWORD=false` en producción on-premise.

---

## 3. TLS (incluido con Caddy)

El backend emite cookies `Secure; SameSite=None`. En `http://localhost` Chromium las acepta;
en `http://IP` **no** (y HSTS se ignora sobre HTTP). **Publicar por HTTPS.** El paquete ya trae
Caddy como overlay (`docker-compose.tls.yml`); los scripts lo activan con `TLS_MODE=internal|acme`.

| Modo | Cuándo | Cómo | Certificado |
|---|---|---|---|
| `acme` | dominio real con DNS y 80/443 públicos | `bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com` | Let's Encrypt/ZeroSSL, renovación automática |
| `internal` | localhost, IP o LAN sin dominio público | `bash install.sh --tls=internal --domain <host/IP>` | CA propia de Caddy (`tls internal`) |
| `off` | pruebas, o proxy TLS externo del cliente (§3.5) | `bash install.sh --yes` | — |

### 3.1 Qué garantiza el overlay TLS

- **HTTPS** en `TLS_HTTPS_PORT` (443 en prod) y **redirect 301** desde `TLS_HTTP_PORT` (80)
  conservando ruta/query; en `internal` el redirect conserva el puerto no estándar (p. ej.
  `https://localhost:8443/`).
- **HSTS** (`max-age=31536000; includeSubDomains`) solo cuando la petición entró por HTTPS.
- **CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy**;
  `server_tokens off` y sin cabecera `Server` (Caddy `-Server`). La CSP es la misma del build
  CSR de Angular/SSR y se probó con 0 errores de consola y 0 peticiones `http://`
(`EVIDENCIA-TLS.md` §11).
- **Único puerto público Caddy**: en TLS `FRONTEND_BIND=127.0.0.1` (lo exige `validate_env`);
  frontend/backend/db en loopback. Firewall: solo 80/443 (o los puertos TLS).
- **Diagnóstico cerrado**: `/metrics`, `/api-docs`, `/api-json` → **404** en el vhost público;
  solo por loopback al backend (`http://127.0.0.1:3200/metrics`, `/api`, `/api-json`).
- **IP real por cliente**: nginx `realip` confía en el `X-Forwarded-For` de Caddy solo desde
  `ONPREM_TRUSTED_PROXY_CIDR` (172.16.0.0/12 por defecto) y reenvía `$remote_addr`; backend con
  `TRUST_PROXY=true` (1 salto). Verificado con dos contenedores: A 401×5→429, B 401.

Detalle completo (variables, Caddyfiles, CSP, CA interna, renovación): README §6.

### 3.2 Modo `acme` (dominio real)

Requisitos: DNS `A`/`AAAA` → IP del servidor; **80 y 443** accesibles desde Internet (o NAT
externo 80→80/443→443); `TLS_EMAIL` válido. Caddy usa HTTP-01/TLS-ALPN-01 y por defecto
Let's Encrypt con respaldo ZeroSSL; guarda certificado/cuenta en `erp-onprem_caddy_data` y
renueva solo. No hay certbot ni cron.

**No probado contra un CA real en este lote** (entorno local sin DNS público): se validó la
configuración (`caddy adapt`/`validate`) y la lógica de `install.sh`. En el primer despliegue:

```bash
DC="docker compose -f docker-compose.yml -f docker-compose.tls.yml"
$DC ps                                  # caddy debe estar healthy
$DC logs caddy | grep -i -E 'certificate|acme|error'
curl -sS -I https://erp.miempresa.com/  # 200 y HSTS (sin -k: cadena pública)
```

Si Caddy no emite: revisar DNS (`dig +short`), firewall/80/443 y logs (`acme`); Caddy reintenta
con backoff. Para evitar cuotas en pruebas, usar el endpoint staging de Let's Encrypt en
`caddy/Caddyfile.acme` y volver a producción después.

### 3.3 Modo `internal` (CA propia; local/IP/LAN)

```bash
bash install.sh --tls=internal --domain localhost
# o --domain 192.168.1.50 (IP fija del servidor en la LAN)
```

Caddy crea su CA raíz ("Caddy Local Authority"); el certificado hoja es de 12 h y se renueva
solo. **Los clientes deben confiar en la CA raíz** (o aceptar el aviso). Exportala:

```bash
$DC cp caddy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
# o: docker cp erp-onprem-caddy-1:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
```

e importala como autoridad raíz de confianza en los equipos de los usuarios (Linux:
`/usr/local/share/ca-certificates/` + `update-ca-certificates`; Windows/macOS: importar en
"Entidades de certificación raíz de confianza"). Sin confianza, el navegador muestra aviso.
No borrar `erp-onprem_caddy_data`: si se pierde la CA, hay que redistribuirla.

Verificar cadena (OpenSSL; en Windows Git Bash `curl` usa Schannel y puede fallar por
revocación):

```bash
openssl s_client -connect localhost:8443 -servername localhost \
  -CAfile caddy-root.crt -verify_return_error </dev/null 2>&1 | grep 'Verify return code'
```

No abrir 80/443 a Internet en este modo.

### 3.4 Renovación, respaldo y actualización de Caddy

- `acme`: renovación automática (Caddy renueva ~30 días antes); estado en `caddy_data`.
- `internal`: hoja de 12 h renovada sola; raíz de 10 años en `caddy_data`.
- `backup.sh` respalda **solo PostgreSQL**; `.env`, `caddy_data` y (en `internal`) la CA raíz
  se respaldan aparte.
- `update.sh` añade el overlay según `.env`, recrea Caddy si cambió y verifica TLS; `--pull`
  refresca también `caddy`. `docker compose down` (sin `-v`) conserva `caddy_data`; **`down -v`
  lo borra** (y `pgdata`).
- `CADDY_IMAGE` en `.env` permite fijar la etiqueta de Caddy (rollback).

### 3.5 Proxy TLS externo del cliente (`TLS_MODE=off`)

Si el cliente ya tiene nginx/Traefik/balanceador con TLS, dejar `TLS_MODE=off` y en `.env`:

```ini
FRONTEND_URL=https://erp.miempresa.com   # origen exacto; sin barra final
FRONTEND_BIND=127.0.0.1                  # 4300 solo loopback
```

Aplicar con `bash update.sh`. El proxy debe terminar TLS, redirigir HTTP→HTTPS, reenviar
`X-Forwarded-For` y `X-Forwarded-Proto: https` al `127.0.0.1:4300`, y si viene de otra
red/contenedor definir `ONPREM_TRUSTED_PROXY_CIDR` con su CIDR. **No probado en este lote.**

### 3.6 Checklist TLS

- [ ] Certificado válido: en `acme`, `logs caddy` con `certificate obtained successfully`; en
      `internal`, CA raíz distribuida y cadena verificada con OpenSSL.
- [ ] `http://` redirige a `https://` (301) y `https://` responde 200.
- [ ] HSTS, CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy
      presentes; sin cabecera `Server` con versión.
- [ ] `FRONTEND_URL` = origen exacto del navegador (sin barra final).
- [ ] Firewall: solo 80/443 (o puertos TLS); 4300/3200/55432 en loopback/cerrados.
- [ ] `/metrics`, `/api-docs`, `/api-json` → 404 público; 200 por loopback al backend.
- [ ] Login por HTTPS: cookies `Secure; HttpOnly; SameSite=None`; 0 errores de consola; 0
      peticiones `http://`.
- [ ] Consola super-admin deshabilitada (`SUPERADMIN_PASSWORD_HASH=` vacío) salvo necesidad
      explícita; si se usa, hash bcrypt (README §7), nunca la clave en claro.
- [ ] `caddy_data` y `.env` incluidos en el respaldo/gestor del cliente.

---

## 4. Operación diaria

```bash
cd /opt/erp_suite/deploy/on-premise
# Con TLS (internal|acme): DC="docker compose -f docker-compose.yml -f docker-compose.tls.yml"
# Sin TLS:                 DC="docker compose"
$DC ps                                # estado/health (4 con Caddy · 3 sin TLS)
$DC logs -f backend                   # logs en vivo (Ctrl-C para salir)
$DC logs --tail=200 frontend
$DC logs --tail=200 caddy             # emisión/renovación TLS, errores ACME
$DC restart backend                   # reinicio sin perder datos
$DC down                              # parar (los volúmenes SE CONSERVAN)
$DC up -d                             # levantar
```

- **NUNCA `docker compose down -v`** ni `docker volume rm`: borra `erp-onprem_pgdata` (datos) y,
  con TLS, `erp-onprem_caddy_data` (CA/certificados/cuenta ACME).
- **Health:** `/health` (Prisma+memoria+disco) por HTTPS (`https://<dominio>/health`) o en
  `127.0.0.1:3200/health`; `/healthz` solo nginx; `/health/live` solo proceso. Monitorizar
  `/health` cada 1–5 min. En `internal` con CA no confiada, usar `curl -k` o la CA raíz.
- **Logs:** rotación Docker `10m × 5` por servicio. Para ver el entrypoint:
  `$DC logs backend | grep '\[onprem\]'`.
- **Certificado:** en `internal`, distribuir la CA raíz (§3.3); en `acme`, renovación automática
  (`$DC logs caddy`). Verificar que `caddy` figure `healthy`.
- **Disco:** `docker system df`; los dumps los poda la retención (`BACKUP_KEEP`); imágenes
  viejas: `docker image prune` (**no** `-a` si querés conservar la versión anterior para
  rollback). No borrar `erp-onprem-backend:<versión anterior>` ni la imagen de Caddy hasta
  validar la nueva.
- **Usuarios/permisos:** desde la UI (Administración). No tocar la base.
- **Super-admin:** opcional; ver README §7.
- **Seed:** no se re-ejecuta solo. Si alguna vez hay que re-sembrar una base de demo, es una
  operación destructiva (borra transacciones) y **no** está automatizada en el paquete: hacer
  backup, y ejecutar `npx prisma db seed` dentro del backend solo con decisión explícita.

---

## 5. Backup

```bash
bash backup.sh                    # dump ahora → backups/erp-onprem-AAAAMMDD-HHMMSS.dump (+ .sha256)
bash backup.sh --label manual     # sufijo
bash backup.sh --keep 30          # retención puntual (por defecto BACKUP_KEEP=14)
```

- `pg_dump --format=custom` dentro de `db`; **no** requiere parar la app.
- Guarda dump + SHA-256; retención de los últimos `BACKUP_KEEP` (14).
- Funciona igual con TLS: `backup.sh` usa `compose()` (overlay incluido) y el mismo `db`.
- **No** incluye `.env` ni `caddy_data`: guardar los secretos y (en `internal`) la CA
  raíz/volumen aparte (gestor de contraseñas/respaldo del cliente).
- **El dump no va cifrado**: si el cliente lo exige, cifrar la copia offsite con `age`/`gpg` en
  el pipeline de operación (no implementado en el paquete).
- **Offsite obligatorio:** copiar `backups/*.dump` + `.sha256` fuera del servidor (rsync/S3/NAS
  del cliente). Un backup en el mismo disco no sirve ante fallo de disco/ransomware.

**Cron sugerido (diario 02:00, hora del servidor):**

```cron
0 2 * * * cd /opt/erp_suite/deploy/on-premise && bash backup.sh >> backups/cron.log 2>&1
```

Verificar al día siguiente: hay dump nuevo, `backups/cron.log` sin errores, y la copia offsite
se actualizó.

**RPO:** intervalo entre backups (≤ 24 h con el cron diario); además hay backup automático
`pre-update` antes de cada actualización y `pre-restore` antes de cada restore.

---

## 6. Restore (procedimiento)

**Cuándo:** corrupción, borrado accidental, migración fallida, servidor perdido con backup
offsite.

1. **Avisar** y, si es posible, parar escrituras de usuarios (o bajar el frontend: `$DC stop
   frontend`).
2. Identificar el dump correcto: `ls -lt backups/*.dump`. Verificar integridad:
   `(cd backups && sha256sum -c <nombre>.dump.sha256)`.
   `--latest` ignora los `*-pre-restore.dump` (backups de seguridad de restores anteriores);
   si querés restaurar uno de ellos, pasalo con `--file`.
3. Ejecutar:

   ```bash
   bash restore.sh --file backups/<dump>.dump        # pide escribir RESTORE
   # o, sin preguntas (runbook/automatización):
   bash restore.sh --latest --yes
   ```

   El script: verifica SHA-256 → pide confirmación → hace **backup de seguridad** de la base
   actual → para backend/frontend → `DROP DATABASE … WITH (FORCE)` + `CREATE DATABASE` →
   `pg_restore` → `$DC up -d` → migraciones idempotentes (**no** siembra) → health
   (y verificación TLS si aplica) →
   compara conteos (`Tenant`, `User`, `Item`, `Partner`, `SaleInvoice`).
4. **Verificar tras el restore:**
   - `$DC ps` (4 healthy con TLS, 3 sin TLS) y `curl -ksS https://dominio/health` (o
     `http://127.0.0.1:4300/health` sin TLS);
   - login real por HTTPS, abrir el listado de facturas y una ficha; confirmar el dato que se
     quería recuperar;
   - `$DC logs backend | grep -E '\[onprem\]|Seed'` → `Seed omitido`, migraciones
     sin pendientes.
5. Si `pg_restore` falla: el backend queda **parado** a propósito y se imprime el backup de
   seguridad. Volver atrás con
   `bash restore.sh --file backups/<…>-pre-restore.dump --yes --no-safety-backup` y escalar.
6. Registrar en el parte: dump restaurado (nombre/SHA), hora, duración, verificación y causa.

**RTO medido en local (base de ejemplo 1,6 MB): 50 s** de restore completo (incluye 2 s de
backup de seguridad, parada, restore, arranque, migraciones y health). Con la base real, medir
en el ensayo; el RTO a prometer = tiempo medido + detección/decisión.

**Ensayar el restore antes de producción** (o en una copia): backup → corromper un dato →
restore → verificar. En el lote del 2026-12-14 se hizo: se renombró un socio y se puso total
9999 a `FVE-1`, el restore devolvió nombre y total 250,00, `FVE-1` presente y `example_seed=done`.

Notas:

- Un restore deja la base en el estado del dump: se pierden los documentos posteriores.
- Un dump alterado se rechaza por SHA-256 (probado); no usar `--skip-verify` salvo dump externo
  confiable sin `.sha256`.
- `restore.sh` sin `--yes` en modo no interactivo aborta sin tocar nada (probado).
- **No hay restore selectivo** de un documento: restaurar en una base aparte (no automatizado).

---

## 7. Actualización

1. **Backup manual previo** (opcional; `update.sh` lo hace solo): `bash backup.sh --label
   pre-update`.
2. Traer el código nuevo: `git pull` en `backend-erp/` y `erp-frontend/` (o reemplazar los
   directorios por la versión entregada) y actualizar `deploy/on-premise/`.
3. **Subir `ERPNET_VERSION`** en `.env` (p. ej. `2026.12.14-cliente-b` → `2027.01.15-cliente-b`)
   para etiquetar la imagen nueva y conservar la anterior. Con TLS no cambies `TLS_MODE`/
   `PUBLIC_DOMAIN`; `update.sh` mantiene Caddy y `caddy_data` (el certificado no se reemite).
4. Ejecutar:

   ```bash
   bash update.sh             # backup pre-update + build + up -d + migraciones + health (+ TLS)
   bash update.sh --skip-backup   # solo si acabás de respaldar
   bash update.sh --pull          # además refresca imágenes base (node/nginx/postgres/caddy)
   ```

5. **Verificar:** salida con `Conteos de tablas clave idénticos`; `$DC ps` con la etiqueta nueva;
   `/health`; en TLS, la salida de `verify_tls_public` (HTTPS, redirect, cabeceras); login; una
   factura y un listado; logs con `Seed omitido`.
   Hacerlo en horario de baja actividad: `up -d` recrea backend/frontend (segundos a decenas
   de segundos; medido: 89 s con rebuild real de frontend, ~10–20 s si solo cambia una
   variable).

**Rollback:**

- **Solo app (sin cambio de esquema incompatible):** volver `ERPNET_VERSION` a la etiqueta
  anterior en `.env` y `$DC up -d` **sin `--build`** (la imagen anterior está en el host; con
  TLS, `$DC` incluye el overlay). Validar login y una operación. `caddy_data` no se toca.
- **Con datos/esquema:** `bash restore.sh --file backups/…-pre-update.dump --yes` y volver
  código/imágenes a la versión anterior. Guardar el `ERPNET_VERSION` anterior y los dumps
  `pre-update` hasta validar la nueva versión (y su copia offsite).
- No reescribir historia publicada ni usar `--force`; si algo salió mal, se corrige con un
  commit nuevo y se restaura el backup si hace falta.

---

## 8. Incidentes frecuentes

`DC` = `docker compose` (sin TLS) o `docker compose -f docker-compose.yml -f docker-compose.tls.yml`
(con TLS). En TLS, `$DC logs --tail=120 caddy` suele dar la causa exacta.

| Síntoma | Diagnóstico | Acción |
|---|---|---|
| `/health` no responde o 503 | backend caído/arrancando | `$DC ps`; `$DC logs --tail=120 backend`; si murió por config, corregir y `$DC up -d` |
| 502 en `/api/...` | backend caído o nginx con IP vieja | `$DC ps`; reiniciar frontend: `$DC restart frontend` |
| 502 a través de Caddy | frontend/backend caídos o Caddy sin upstream | `$DC ps`; `$DC logs caddy backend frontend`; `curl -ksS https://dominio/healthz` |
| Aviso de certificado en `internal` | CA raíz de Caddy no confiada | exportar `root.crt` e importarla (§3.3); `PUBLIC_DOMAIN` = host/IP que se abre |
| Caddy `unhealthy` / sin HTTPS en `acme` | DNS, 80/443, email o cuota ACME | `$DC logs caddy` (`acme`/`error`); `dig +short`; abrir 80/443; Caddy reintenta solo |
| Redirect a puerto equivocado | `TLS_HTTPS_PORT`/`PUBLIC_DOMAIN` incoherentes | en `internal` el redirect conserva el puerto; en `acme` exige 443/80; `FRONTEND_URL` exacta (la valida `validate_env`) |
| Login 429 | 5 intentos/min de esa IP | esperar ~1 min (por IP real con `realip`/`TRUST_PROXY`); en Docker Desktop los clientes del host comparten IP de gateway; en Linux es por cliente |
| Login 423 `ACCOUNT_LOCKED` | 10 fallos consecutivos de esa cuenta | esperar 15 min (o desbloqueo SQL de README §4.2); el contador se limpia al entrar bien o cambiar la contraseña |
| Tras login, la UI va a `/change-password` y la API da 403 `PASSWORD_CHANGE_REQUIRED` | **esperado** en instalación limpia con seed (contraseña temporal) | cambiar la contraseña (política: mínimo 10, 3 de 4 clases); después re-login. Si no debe exigirse, revisar `SEED_MUST_CHANGE_PASSWORD`/`NODE_ENV` |
| Contraseña rechazada con `PASSWORD_POLICY_VIOLATION` | no cumple la política | mínimo 10 caracteres, 3 de 4 clases, distinta de usuario/correo, no común, no igual a la actual |
| Login no persiste / cookie rechazada | acceso por `http://IP` sin TLS | publicar por HTTPS (§3); probar en `http://localhost:4300` |
| «No se pudo cargar la lista de empresas» | backend no responde | `curl -ksS https://dominio/api/tenants/active` (o `127.0.0.1:4300`); logs backend |
| `/metrics`, `/api-docs`, `/api-json` → 404 | **intencional** (diagnóstico cerrado) | por loopback: `http://127.0.0.1:3200/metrics`, `/api`, `/api-json`; reabrir exige editar nginx (no recomendado) |
| El seed no aparece en base existente | marcador/basura previa | normal: no se re-siembra para no borrar datos; consultar `_onprem_state` |
| Disco lleno | dumps/logs/imágenes | `docker system df`; revisar `backups/`; ajustar `BACKUP_KEEP`; podar imágenes viejas con cuidado |
| `docker compose` dice puerto ocupado | 80/443 o 4300/3200/55432 en uso | en `internal` cambiar `TLS_HTTP_PORT`/`TLS_HTTPS_PORT`; en `acme` liberar 80/443; en directo cambiar `FRONTEND_PORT`/`BACKEND_PORT`/`DB_PORT`; `bash update.sh` |
| Restore falló | dump corrupto o error de DB | leer el error; el backend queda parado; restaurar el `pre-restore` (§6.5) y escalar |

**Escalar a desarrollo** con: hora, `$DC ps`, `$DC logs --tail=200 backend frontend caddy`,
`curl -ksS https://dominio/health` (o `http://127.0.0.1:4300/health`), dump si aplica, y el
`X-Request-Id` de la respuesta de error (si la hay). No enviar `.env` ni secretos por canales
abiertos.

---

## 9. Checklist de puesta en producción

- [ ] Servidor Linux con Docker + Compose v2; recursos y disco verificados.
- [ ] DNS + TLS funcionando (`acme` con `logs caddy` OK; `internal` con CA raíz distribuida);
      `http://` redirige a `https://`; HSTS/CSP/Permissions-Policy presentes; `FRONTEND_URL` exacto.
- [ ] `.env` en `600`: secretos fuertes, `FRONTEND_BIND=127.0.0.1` (lo fija `install.sh`),
      `SUPERADMIN_PASSWORD_HASH=` vacío (o configurado a conciencia), `SEED_EXAMPLE` decidido.
      Copia de `.env` (y `caddy_data`/CA si `internal`) en gestor de contraseñas.
- [ ] `bash install.sh --tls=…` (o `--yes` si `off`) termina con health OK, TLS verificado y
      `default` visible (si seed).
- [ ] Login real por HTTPS con `admin/admin123`; primer acceso **obligatorio** (débil→fuerte→
      re-login→Dashboard), bloqueo 423 y rate-limit 5/min comprobados; cuentas nominales creadas.
- [ ] `/metrics`, `/api-docs`, `/api-json` → 404 público; 200 por loopback al backend.
- [ ] Operación mínima hecha (listado + maestro + factura) y datos verificados; consola sin
      errores; red solo contra el propio dominio (`/api/...`).
- [ ] `bash backup.sh` ejecutado; **copia offsite** verificada; cron diario configurado y
      probado al día siguiente.
- [ ] **Ensayo de restore** hecho y documentado (RTO medido con la base real).
- [ ] Reinicio del servidor probado: el stack vuelve solo, `/health` OK, datos intactos.
- [ ] `update.sh` ensayado en staging o con backup reciente; `ERPNET_VERSION` anterior y dump
      `pre-update` conservados.
- [ ] Firewall: solo 80/443 (o puertos TLS); 4300/3200/55432 en loopback/cerrados; SSH
      endurecido; SO actualizado.
- [ ] Responsable del cliente informado: qué es un backup, dónde vive, a quién avisar, ventana
      de mantenimiento y RPO/RTO acordados.
- [ ] Evidencia de instalación y este runbook archivados con el cliente.

---

## 10. Referencias

- `deploy/on-premise/README.md` — guía completa (arquitectura, TLS, operación, troubleshooting,
  limitaciones).
- `deploy/on-premise/EVIDENCIA-INSTALACION.md` — evidencia medida (2026-12-14): comandos,
  tiempos, hashes, capturas, backup/restore/update/reinicio y defectos encontrados.
- `deploy/on-premise/EVIDENCIA-TLS.md` — evidencia medida del lote TLS/endurecimiento:
  certificado y CA interna, redirect, cabeceras, cookies, E2E Playwright, realip, update/backup.
- `deploy/on-premise/EVIDENCIA-FINAL-ONPREM.md` — cierre con el código final: update del stack
  `:4300`, instalación limpia TLS, primer acceso obligatorio (débil→fuerte→re-login), FVE-1 + PDF,
  hardening (404s, rate limit, bloqueo 423, cabeceras/cookies), update con Caddy intacto,
  backup/restore y el fix de bootstrap de `erp-frontend`.
- `deploy/on-premise/.env.example` — todas las variables documentadas.
- `erp-frontend/test-results/onpremise/`, `onpremise-tls/` y `onprem-final/` — logs, capturas y
  resúmenes JSON (gitignored).
