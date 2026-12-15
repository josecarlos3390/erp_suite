# Evidencia — CIERRE on-premise con el código final (credenciales + TLS)

**Fecha:** 2026-12-14, 19:47–20:50 America/La_Paz (23:47–00:50 UTC; el corte de
medianoche UTC aparece en logs como `2026-12-15`).
**Objetivo:** verificar y cerrar el paquete on-premise con el **código final**
(`backend-erp` `ad9dd8be` + `erp-frontend` `c125d21a` + el fix de bootstrap
`8ed3ba95`): actualizar el stack demo `:4300` sin perder datos, instalar **desde
cero con TLS**, probar el **primer acceso obligatorio** (contraseña temporal →
débil→fuerte→re-login→operar), el endurecimiento (404s, rate-limit por IP real,
bloqueo por cuenta 423, cabeceras/cookies), `update.sh` con TLS, y
`backup.sh`/`restore.sh` con overlay. Sin tocar `erp_db`, `erp_uat2`, `:3000` ni
`:4200`.

**Resultado:** ✅ **todo verde**. El stack demo `erp-onprem` quedó actualizado a
`…-cliente-b.4` y sano en `:4300` (admin existente entra normal con
`admin/admin123`, flag `false`). El stack TLS `erp-onprem-tls` se instaló desde
cero con `install.sh --tls=internal` (imagen `…-cliente-b.4`), y tras el ensayo de
`update.sh` corre `…-cliente-b.5` (misma fuente, reetiquetada) en
`https://localhost:8443` / `http://localhost:8080`; primer acceso, FVE-1 + PDF,
rate-limit, bloqueo 423, backup y restore medidos. Se encontró y **corrigió** un
defecto real de la UI en el primer acceso (403 de `/settings` y `/currencies` en
consola): fix `8ed3ba95` con **rojo→verde** y push a `origin main` verificado.

Evidencia cruda en `%TEMP%\onprem-final\` (esta máquina) y copia en
`erp-frontend/test-results/onprem-final/` (gitignored; `SHA256SUMS.txt`).
Guías actualizadas: [`README.md`](README.md) (§4.2 primer acceso, §12, §13, §14),
[`runbook-onpremise.md`](../../docs/plans/runbook-onpremise.md) (§2.2, §8, §9) y
notas de continuidad en [`EVIDENCIA-TLS.md`](EVIDENCIA-TLS.md) y
[`EVIDENCIA-INSTALACION.md`](EVIDENCIA-INSTALACION.md).

---

## 1. Entorno, stacks y aislamiento

| Elemento | Valor |
|---|---|
| Host | Windows 11, Docker Desktop (WSL2), 12 vCPU / 16 GB |
| Docker / Compose | **29.4.0** / **v5.1.2** |
| Caddy | `caddy:2.10-alpine` → **v2.10.2** |
| Node | repo **v24.21.0** (gates/Karma/build) · PATH del host v24.14.0 |
| Navegador | Chromium headless **158** (Playwright 1.61, `ignoreHTTPSErrors: true`) |
| Stack demo | proyecto **`erp-onprem`**: frontend `0.0.0.0:4300`, backend `127.0.0.1:3200`, db `127.0.0.1:55432`, volumen `erp-onprem_pgdata` |
| Stack TLS | proyecto **`erp-onprem-tls`**: Caddy `0.0.0.0:8443` (HTTPS) y `0.0.0.0:8080` (redirect), frontend `127.0.0.1:4301`, backend `127.0.0.1:3201`, db `127.0.0.1:55433`; volúmenes `erp-onprem-tls_{pgdata,caddy_data,caddy_config}` y red `erp-onprem-tls_erp-net` |
| Aislados | `:3000`/`:4200` (UAT), `erp_db`, `erp_uat2` **no se tocaron**; `.env` y `.env.tls-local` son locales (gitignored) |

**Aislamiento:** el stack TLS se levantó con `ONPREM_ENV_FILE=.env.tls-local`,
proyecto/puertos/volúmenes propios; el stack demo se actualizó en su propio
proyecto con `update.sh`. Los secretos no se imprimen ni se copian a la
evidencia; `.env.tls-local` se regeneró desde `.env.example` en la instalación
limpia (64/96 hex, `600` no representable en NTFS/Git Bash).

---

## 2. Repos, commits, imágenes y gates

| Repo | Commit | Verificación |
|---|---|---|
| **`backend-erp`** | `ad9dd8be2d6a37739afcd8f9fac51baab20c8f23` (`origin` = `deploy`) | `git ls-remote origin/deploy refs/heads/main` = `ad9dd8be…` (los dos espejos) |
| **`erp-frontend`** | `8ed3ba954d59de90c89d2e4b2c5afad38ed6623e` encima de `c125d21a` | `git ls-remote origin refs/heads/main` = `8ed3ba95…`; push `c125d21a..8ed3ba95` con pre-push verde |
| **raíz (`erp_suite`)** | **sin commit** (lo integra el root) | `deploy/on-premise/*`, `docs/plans/runbook-onpremise.md`, `docs/user-manual/*` |

**Migración de credenciales:** `20261214120000_p1_credentials_policy` (tres
columnas aditivas en `User`: `mustChangePassword` default `false`,
`failedLoginAttempts` default `0`, `lockedUntil`). Aplicada por el entrypoint
(`prisma migrate deploy`) en las tres instalaciones medidas (demo `.b.3`, TLS
`.b.3` y TLS `.b.4`) y por `update.sh` en el demo (`.b.3` y `.b.4`).

**Imágenes on-premise (misma fuente, etiquetas del ensayo):**

| Etiqueta | Contenido | Dónde se usó |
|---|---|---|
| `…-cliente-b.1` | lote base (sin credenciales) | stack demo antes de este cierre (conservada para rollback) |
| `…-cliente-b.2` | lote TLS/endurecimiento (sin credenciales) | ensayo TLS anterior (volúmenes/CA borrados) |
| `…-cliente-b.3` | `ad9dd8be` + `c125d21a` (**sin** el fix de bootstrap) | update 1 del demo; instalación limpia TLS 1 (donde se detectó el 403) |
| `…-cliente-b.4` | **código final**: `ad9dd8be` + `c125d21a` + `8ed3ba95` | update 2 del demo; instalación limpia TLS definitiva |
| `…-cliente-b.5` | misma fuente que `.b.4` + `THROTTLE_LIMIT_SHARED=601` en el env | ensayo de `update.sh` con TLS (stack TLS final) |

> `.b.4` se construyó dos veces desde la misma fuente (demo y TLS): el rebuild
> del stack TLS reetiquetó `.b.4` con otra ID de imagen; los contenedores del
> demo se alinearon con el tag vigente con una re-ejecución idempotente de
> `update.sh` (§4.2). El código de ambos builds es el mismo commit.

**Fix `8ed3ba95` — gates medidos (frontend, node v24.21.0 del repo):**

- **Rojo→verde dirigido:** `src/app/app.config.spec.ts` (3 casos). Con el código
  anterior: **1 FAILED / 2 SUCCESS** (`karma-appconfig-red.log`; falla
  «mustChangePassword=true NO pide /settings ni /currencies»: los tres spies se
  llamaban). Con el fix: **3 SUCCESS** (`karma-appconfig-green.log`). Karma
  dirigido: 25,9 s + 26,8 s de build.
- **Karma completo:** **4 013 / 4 013 SUCCESS** (baseline 4 010 + 3 nuevos;
  1 min 46 s de ejecución; `karma-full.log`).
- `npm run lint` **0/0** · `npm run typecheck:e2e` **0** · `npm run audit:ci`
  **0** · `npm run format:check:touched` **OK** · `npm run build` **0** (AOT) ·
  `audit:bundle:check`: arranque **156,4 kB** (techo 163), total **2036,2 kB**
  (techo 2040) · `smoke:routes:check` 326 pantallas · `smoke:routes:ids:check`
  43 dinámicas resueltas, 0 sin resolver.
- **Pre-push** (audit:ci + smoke + Karma 4 013 + build + bundle) verde; push
  `c125d21a..8ed3ba95 main -> main`; `origin main` = `8ed3ba95…`
  (`push-frontend.log`, `frontend-gates.log`).

---

## 3. Defectos y rozaduras

### 3.1 DEFECTO corregido — 403 en consola por `/settings` y `/currencies` con `mustChangePassword` (frontend, `8ed3ba95`)

- **Síntoma:** en una instalación limpia con el seed on-premise (`locale=es-ES`),
  tras login `admin/admin123` → `/change-password`, la consola del navegador
  mostraba **4 errores** (`Failed to load resource: 403`):
  `2 × /api/currencies` + `2 × /api/settings`. `pageErrors=0`, fallos de red 0.
- **Repro:** `e2e-first-access.mjs` sobre `.b.3` (pre-fix): summary
  `e2e/e2e-first-access-summary.json` → `consoleErrors=4`, los 4 son 403 de
  `/api/settings` y `/api/currencies`; `ok=false` (solo por consola; el resto del
  flujo funcionaba). El A/B del lote (99) no lo vio porque el tenant `cli-pwd`
  comparte el locale de arranque y el login **no recarga**; en on-premise el
  login recarga la app (`boot es-BO → tenant es-ES`) y `initializeSettings`
  corría ya con el flag activo, pidiendo dos endpoints que
  `PasswordChangeGuard` bloquea con 403.
- **Causa:** `erp-frontend/src/app/app.config.ts` → `initializeSettings()` solo
  comprobaba `auth.isLoggedIn()`.
- **Fix mínimo:** `if (!auth.isLoggedIn() || auth.mustChangePassword) return;`
  (y exportar la función para el spec). La pantalla de cambio vive fuera del
  layout y no usa settings; tras el re-login la app corre igual que antes (esas
  peticiones ya fallaban con 403). Sin cambios en rutas, guards, servicios ni
  plantillas.
- **Verificación:** rojo→verde (arriba) + E2E final sobre `.b.4`:
  **`consola=0` (guard-403=0, CSP=0)**, 122 respuestas `/api/` y **0 no-2xx**.
- **Evidencia pre-fix:** `e2e-first-access.log` (`e2e/`) y
  `e2e/e2e-first-access-summary.json`; **post-fix:** `e2e-final/`.

### 3.2 Instrumento de la evidencia (no es defecto de producto)

- **PDF en Chromium headless:** el botón **Imprimir** hace
  `window.open(URL.createObjectURL(blob))`; en headless el `blob:` se materializa
  como **descarga `.pdf`** y una pestaña con URL `":"`, no como visor. El GET
  `/api/sale-invoices/1/pdf?format=carta` devolvió **200, `application/pdf`,
  22 952 B, `%PDF-`**, la descarga ocurrió y el popup no tuvo errores de consola.
  El script se adaptó para aceptar descarga o `blob:` (no es un fallo de la app).
- **`quantity` serializada como string:** `GET /api/sale-invoices/1` devuelve
  `quantity: "1"` (Decimal de Prisma) y `total: 250` numérico; la primera corrida
  final falló solo por una aserción del script (`quantity inesperada: 1`), con
  `consola=0` ya. Corregido `Number(quantity)`; la corrida definitiva está en
  `e2e-final/` y la primera se conserva en `e2e-final-run1/`
  (`e2e-first-access-final-run1.log`).

### 3.3 Rozaduras documentadas (no bloquean; sin cambio de código)

- **Alias de Swagger en el vhost público:** `/metrics`, `/api-docs` y `/api-json`
  son **404** (los tres exigidos). Además `/api-yaml`, `/api-docs-json` y
  `/swagger` devuelven **200 `text/html`** (el `index.csr.html` de la SPA, no la
  spec) y `/api/` devuelve el saludo del backend (26 B); la spec YAML queda solo
  por loopback (`http://127.0.0.1:3201/api-yaml` → 200). No hay fuga de la
  especificación; si se quiere 404 también para esos alias, añadirlos al
  `location` de `onprem/nginx.conf` y reconstruir.
- **Un reset del admin no levanta un bloqueo vigente:** `PATCH /users` fija
  contraseña temporal (`mustChangePassword=true`) pero no toca `lockedUntil`; el
  bloqueo vence a los 15 min (o desbloqueo SQL de README §4.2). El reset del
  super-admin sí lo limpia, pero la consola super-admin está deshabilitada por
  defecto en on-premise. Documentado.
- **¿Admin olvidado?** El único admin del seed no tiene otro admin que lo
  resetee ni consola super-admin: se documentó el procedimiento de emergencia
  (dump previo o hash bcrypt por SQL, README §4.2).
- **Mensaje final de `install.sh`:** dice «cambiá la contraseña de admin en el
  primer acceso (Usuarios → admin)»; con el cambio obligatorio la UI lleva sola a
  `/change-password` y no se llega a Usuarios antes de cambiarla. Es solo copy
  del resumen (no se tocó `install.sh` en este cierre); la guía (README §4.2) sí
  describe el flujo real.
- **Documentación anterior desactualizada:** `EVIDENCIA-TLS.md` decía que el
  lote de credenciales no se había probado y README/runbook decían «la UI puede
  exigir»; se actualizó a comportamiento definitivo y se añadieron notas de
  continuidad en `EVIDENCIA-TLS.md` y `EVIDENCIA-INSTALACION.md`.
- **Docker Desktop:** los navegadores del host comparten la IP de gateway para el
  rate-limit (limitación conocida de Docker Desktop, documentada); el límite por
  cliente se verificó con contenedores con IP propia. En Linux se conserva la IP
  real del cliente.

---

## 4. Actualización del stack demo `erp-onprem` (:4300)

**Estado inicial:** 3 contenedores `healthy`; imágenes `…-cliente-b.1`; `User`
sin las columnas nuevas; `Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1`;
`admin` con `admin123` (login 201 normal); `FVE-1` total 250,00.

### 4.1 Update 1: `.b.1` → `.b.3` (`ad9dd8be` + `c125d21a`) — 303 s

Se subió `ERPNET_VERSION` a `.b.3` y se ejecutó `bash update.sh`
(`demo-update.log`):

```
→ Conteos antes de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
→ Backup previo a la actualización… erp-onprem-20261214-235052-pre-update.dump
   (1.608.675 B · SHA-256 dd7b1cfe3c6ae8895874518e54dee96bf209368c1b6ec608c7a5991912fddeeb · 2 s)
→ Reconstruyendo imágenes (ERPNET_VERSION=2026.12.14-cliente-b.3)…  backend + frontend (build real)
→ Aplicando cambios… Recreate backend/frontend; db Running
  ✓ backend y frontend sanos a los 1s
→ Conteos después de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
  ✓ Conteos de tablas clave idénticos antes/después (sin pérdida de datos).
 Actualización completada en 303s
  Versión de imagen: 2026.12.14-cliente-b.3
```

Verificado después (`demo-post-check.log`, `demo-post-onprem-lines.txt`):

- **Migración aplicada:** `20261214120000_p1_credentials_policy` a las
  19:55:03; el log del entrypoint muestra `Applying migration …` y luego
  `Seed omitido (marcador existente, base con datos o SEED_EXAMPLE=false)`.
- **Columnas:** `mustChangePassword boolean default false`,
  `failedLoginAttempts integer default 0`, `lockedUntil timestamp`.
- **Datos intactos:** filas de `User` `1|admin|ADMIN|f|0|`, `2|vendedor1|USER|f|0|`,
  `3|vendedor2|USER|f|0|` (el admin existente conserva **flag `false`**);
  `FVE-1|217.50|32.50|250.00|1|1|OPEN`; `_onprem_state example_seed=done`.
- **Login `admin/admin123`:** **201**, `user.mustChangePassword=false`;
  `GET /api/auth/me` 200; `GET /api/items` 200; `GET /api/sale-invoices` 200.
  **No** se fuerza el cambio en un stack existente (la migración es aditiva).
- **Health:** `/health` 200 con `prisma: up`; `/healthz` `ok`; 3 contenedores
  `healthy` con imagen `.b.3`.
- **Navegador (`e2e-demo-login.mjs`, `e2e-demo-login.log`):** login 201 →
  `/dashboard` (flag `false`), `/api/auth/me` + `/api/items` 200, `/items` **137
  resultados**, **0 errores de consola / 0 pageerror / 0 fallos de red**;
  capturas `demo-e2e/01-login.png`, `02-dashboard.png`, `03-items.png`.

### 4.2 Update 2: `.b.3` → `.b.4` (código final con el fix `8ed3ba95`) — 102 s

Tras el fix se subió `ERPNET_VERSION` a `.b.4` y se repitió `bash update.sh`
(`demo-update-b4.log`): backup `erp-onprem-20261215-002349-pre-update.dump`
(**1.609.002 B**, SHA-256 `4fcb47bb2570ba9f74ff428fc63f61648f7bdaaa22624c743a16ddf8d07dd20a`);
build de frontend (backend en caché) y recreate; **102 s**; conteos idénticos
(`Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1`); `FVE-1 250,00` intacta;
`admin` sigue con flag `false`; mismo resultado de login y E2E de navegador
(`demo-post-check-b4.log`, `e2e-demo-login-b4.log`, `demo-e2e-b4/`).

> El demo queda con **`…-cliente-b.4`** (código final). Se conservan en el host
> las etiquetas `.b.1`, `.b.2`, `.b.3` y `.b.4` para rollback por etiqueta; los
> dumps `pre-update` quedan en `deploy/on-premise/backups/` (retención 14).

### 4.3 Re-ejecución idempotente para alinear el tag `.b.4` — 55 s

El build del stack TLS reetiquetó `…-cliente-b.4` (misma fuente, otra ID de
imagen) y los contenedores del demo quedaron apuntando al build anterior
(imagen sin tag). Se re-ejecutó `bash update.sh` (`demo-update-b4-refresh.log`):
backup `erp-onprem-20261215-004747-pre-update.dump` (**1.609.004 B**, SHA-256
`caf3e783f34f2df0b10c6c6c645442e3d7ce3e03d4dc9710ad14479c0ba19885`); recreate de
backend/frontend con el tag `.b.4` vigente; **55 s**; conteos idénticos
(`Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1`); `FVE-1` intacta; login
`admin/admin123` 201 flag `false`; E2E de navegador OK (0 consola). Estado
final: `erp-onprem-{backend,frontend}-1` con `…-cliente-b.4` (`final-state.txt`).

---

## 5. Instalación limpia con TLS (`.b.4`, código final)

**Limpieza previa** (`tls-down-final.log`, `tls-down-final2.log`): `down -v` del
stack TLS anterior (contenedores, red, volúmenes `erp-onprem-tls_{pgdata,caddy_data,caddy_config}`
y CA de prueba **eliminados**), `.env.tls-local` borrado para que
`install.sh` lo generara desde `.env.example`. `erp-onprem` (:4300) no se tocó.

**Comando** (desde `deploy/on-premise/`, sin `.env.tls-local` previo):

```bash
ONPREM_ENV_FILE=.env.tls-local bash install.sh --yes \
  --tls=internal --domain localhost --https-port 8443 --http-port 8080 \
  --port 4301 --backend-port 3201 --db-port 55433 --project-name erp-onprem-tls
```

**Tiempos medidos** (imágenes `.b.4` ya construidas por el update del demo; caché
de build caliente):

| Corrida | `docker compose up` | health + TLS | `install.sh` | total del wrapper |
|---|---|---|---|---|
| Limpia `.b.4` #1 (`install-tls-final.log`) | 52 s | 1 s + 2 s | **60 s** | 88 s |
| Limpia `.b.4` #2 (`install-tls-final2.log`, definitiva) | 53 s | 0 s + 3 s | **61 s** | — |
| (referencia) limpia `.b.3` pre-fix (`install-tls.log`) | 65 s | 1 s + 2 s | 74 s | 114 s |

Salida de la corrida definitiva (`install-tls-final2.log`):

```
→ No existe …/.env.tls-local: generándolo desde .env.example con secretos aleatorios…
  ✓ POSTGRES_PASSWORD generado (64 hex aleatorios; no se imprime)
  ✓ JWT_SECRET generado (96 hex aleatorios; no se imprime)
  ✓ TLS_MODE=internal: https://localhost:8443 (redirect desde :8080)
  Proyecto Compose : erp-onprem-tls · URL pública: https://localhost:8443
  Frontend local : http://127.0.0.1:4301 (solo loopback) · Backend: 127.0.0.1:3201 · DB: 127.0.0.1:55433
  (TLS_MODE=internal fija FRONTEND_BIND=127.0.0.1; validate_env lo exige)
→ Construyendo imágenes y levantando el stack con TLS (TLS_MODE=internal)…
  ✓ docker compose up terminó a los 53s
→ Esperando health … ✓ backend y frontend sanos a los 0s
→ Esperando TLS … ✓ Caddy→nginx→/healthz por HTTPS a los 3s
  ✓ GET https://localhost:8443/health → 200 con prisma OK
  ✓ http://localhost:8080/health → https://localhost:8443/health (301)
  ✓ HSTS, CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options y Referrer-Policy presentes
  ✓ empresa de ejemplo 'default' visible en GET /api/tenants/active
 ERP ON-PREMISE instalado y sano en 61s
```

(La primera limpia `.b.4` se repitió porque el script E2E tenía una aserción
propia mal tipada —`quantity` string—, no por un fallo del producto; ambas
partieron de volúmenes/CA vacíos y dieron el mismo estado inicial.)

**Migración + seed desde cero** (`tls-db-after-install-final.log`,
`tls-db-tras-e2e-final.log`): 118 migraciones aplicadas en una base nueva
(última `20261214120000_p1_credentials_policy` a las 20:27:18), `example_seed=done`,
`Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=0`; los tres usuarios del seed
nacen con **`mustChangePassword=true`** (`admin`, `vendedor1`, `vendedor2`),
`failedLoginAttempts=0`, `lockedUntil=null`. Logs: `[onprem] … seed de ejemplo
(solo primera instalación)`, `[onprem-state] marcador example_seed=done`.

**Contenedores y puertos** (`collect-tls.log` §11/§13): 4 `healthy`; solo Caddy
publica en `0.0.0.0` (`8443->8443`, `8080->80`); frontend/backend/db en
`127.0.0.1` (4301/3201/55433); backend `uid=1000(node) gid=1000(node)`.

---

## 6. Primer acceso obligatorio, flujo completo y FVE-1 (E2E)

Script: `e2e-first-access.mjs` (Playwright, Chromium headless, contra
`https://localhost:8443`; `ignoreHTTPSErrors` por la CA interna; permite caída
de sesión/recarga). Corrida definitiva sobre la instalación limpia `.b.4`:
**14/14 pasos OK**, summary `e2e-final/e2e-first-access-summary.json`, log
`e2e-first-access-final.log`.

| Paso | Resultado medido |
|---|---|
| `/` → `/login`, empresa «Empresa Principal», cabeceras | 200; HSTS `max-age=31536000; includeSubDomains`, CSP `default-src 'self' …`, Permissions-Policy `camera=(), microphone=(), geolocation=(), payment=(), usb=()`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`; **`Server: null`** |
| Login `admin/admin123` | **201**; `user.mustChangePassword=true`; `Set-Cookie: access_token=…; HttpOnly; Secure; SameSite=None`, `XSRF-TOKEN=…; Secure; SameSite=None` (sin HttpOnly; `document.cookie` solo muestra `XSRF-TOKEN`); aterriza en **`/change-password`** |
| Guard del backend con flag | `GET /api/auth/me` **200**; `GET /api/items` **403 `PASSWORD_CHANGE_REQUIRED`**; `POST /api/items` **403** mismo código; sin sesión `GET /api/items` **401** |
| Guard del router | navegar directo a `/dashboard` con flag → redirige a **`/change-password`** |
| API: contraseña débil | `PATCH /api/users/me/password` → **400 `PASSWORD_POLICY_VIOLATION`** para `corta123` (longitud), `abcdefghij` (clases) y `Password123!` (común), con el `message` exacto de cada regla |
| UI: contraseña débil | error visible en el campo y botón **deshabilitado** (`data-disabled=true`) para los tres casos: «…al menos 10 caracteres.», «…al menos 3 de estas 4 clases…», «…demasiado común…» (capturas `03`–`05`) |
| Contraseña fuerte | `PATCH /api/users/me/password` → **200** `Contraseña actualizada correctamente`; la sesión se revoca (`sessionStorage` vacío) y vuelve a `/login` |
| Contraseña anterior | login `admin/admin123` → **401 `UNAUTHORIZED`** «Credenciales inválidas» |
| Re-login con la nueva | **201**, `user.mustChangePassword=false` → **`/dashboard`** (captura `08`); `auth/me` y `/items` 200 |
| No repetir la actual | `PATCH` con la misma contraseña nueva → **400 `PASSWORD_POLICY_VIOLATION`** «La nueva contraseña no puede ser igual a la actual.» |
| Listado `/items` | **137 resultados** (captura `09`) |
| **FVE-1 por UI** | `POST /api/sale-invoices/manual` → **201**; `id=1`, **`number="FVE-1"`**, `subtotal=217.5`, `tax=32.5`, **`total=250`**, `branchId=1`, `warehouseId=1`; detalle (captura `11`) y listado `/sale-invoices` (captura `12`) |
| **Imprimir PDF** | botón Imprimir → `GET /api/sale-invoices/1/pdf?format=carta` → **200, `application/pdf`, 22 952 B, `%PDF-`**; descarga `.pdf` (`01c96754-….pdf`); popup sin errores de consola |
| API de la factura | `GET /api/sale-invoices/1` → **200**; `number=FVE-1`, `total=250`, `subtotal=217.5`, `itemId=22`, `quantity="1"`, `branchId=1`, `warehouseId=1` |
| **Red / consola** | **122** respuestas `/api/` por HTTPS, **0 no-2xx**; **0** `http://`; **0** errores de consola (guard-403=0, CSP=0); **0** `pageerror`; **0** fallos de red; 13 `net::ERR_ABORTED` esperados por recargas de locale/login |

- **CSP:** 0 violaciones/errores de consola en login, cambio obligatorio,
  listados, alta de factura y PDF. La CSP no necesita `'unsafe-eval'`.
- **Contraseña de prueba usada en el stack TLS:** `OnPrem2026!Prueba` (solo en
  la base local `erp_onprem` del stack desechable `erp-onprem-tls`; cámbiala o
  baja el stack antes de cualquier uso real).
- **Capturas:** `e2e-final/01-login-empresa.png`, `02-change-password.png`,
  `03-weak-longitud.png`, `04-weak-clases.png`, `05-weak-comun.png`,
  `06-strong-ready.png`, `07-login-after-change.png`, `08-dashboard.png`,
  `09-items-listado.png`, `10-factura-form.png`, `11-factura-detalle.png`,
  `12-facturas-listado.png`.
- **Pre-fix (`.b.3`):** el mismo recorrido daba `consoleErrors=4` (los 403 de
  `/api/settings` y `/api/currencies`), `guardConsoleErrors=4`, `ok=false`
  (`e2e/e2e-first-access-summary.json`); tras el fix `consoleErrors=0`,
  `guardConsoleErrors=0`, `ok=true`.

---

## 7. Endurecimiento verificado (`.b.4`)

| Comprobación | Resultado | Fuente |
|---|---|---|
| Certificado servido | hoja `CN=` vacío, SAN `DNS:localhost`, emisor `Caddy Local Authority - ECC Intermediate`, 12 h (`Dec 15 00:27:50 → 12:27:50 2026 GMT`) | `tls/collect-tls.log` §1 |
| CA raíz interna | `CN=Caddy Local Authority - 2026 ECC Root`, 10 años, SHA-256 `F1:D5:16:B2:…:B3:9F`; `openssl s_client -CAfile root.crt` → **Verification: OK / 0 (ok)** | §2–§3, `tls/caddy-root.crt` |
| Redirect HTTP→HTTPS | `http://localhost:8080/` → **301** `Location: https://localhost:8443/`; `/healthz` → `https://localhost:8443/healthz` | §4 |
| HSTS/CSP/Permissions-Policy/X-*/Referrer | presentes en `/` y en `/api/tenants/active`; HSTS solo por HTTPS | §5–§6 |
| `Server` | **sin cabecera** por Caddy (`Via: 1.1 Caddy`); nginx directo (loopback 4301) `Server: nginx` sin versión (`server_tokens off`) | §5, §12 |
| `/metrics`, `/api-docs`, `/api-json` (público) | **404 / 404 / 404** | §8 |
| `/health`, `/healthz` (público HTTPS) | **200** con `{"status":"ok",…prisma up…}` / `ok` | §7 |
| Diagnóstico solo loopback | `127.0.0.1:3201`: `/metrics` 200, `/api-json` 200, `/api` 200; `/api-docs` 404 (la UI Swagger no aplica en on-premise) | §9 |
| Backend no root | `uid=1000(node) gid=1000(node)` | §10 |
| Puertos | solo Caddy en `0.0.0.0`; resto en `127.0.0.1` | §11 |
| `TRUST_PROXY` / CIDR | backend `TRUST_PROXY=true`; frontend `ONPREM_TRUSTED_PROXY_CIDR=172.16.0.0/12` | §12 |
| **Rate-limit por IP real** (2 contenedores, usuario inexistente) | A `172.22.0.6`: **401×5 → 429 `TOO_MANY_REQUESTS`**; B `172.22.0.7`: **401** (otra IP, no comparte cubo) | `hardening.log` |
| **Bloqueo por cuenta** (cuenta `vendedor1`, 2 IP) | A2 `172.22.0.8`: 401×5; B2 `172.22.0.9`: 401×4 y **5.º (fallo 10) → 423 `ACCOUNT_LOCKED`**, `retryAfterSeconds: 900`, `lockedUntil: 2026-12-15T00:51:30.282Z`; C2 `172.22.0.10` con la **contraseña correcta** → **423**; BD: `vendedor1|10|<lockedUntil>|t`; `admin|0||f` | `hardening.log` |
| Cookies | `access_token` `HttpOnly; Secure; SameSite=None`; `XSRF-TOKEN` `Secure; SameSite=None` sin HttpOnly; `GET /api/items` **solo con cookie** → 200 (20 ítems de la página) | `e2e-final` + `login-cookie.log` |
| Limpieza | sondas `tls-probe-*` eliminadas; bloqueo de `vendedor1` reseteado tras la prueba; sin contenedores huérfanos | `hardening.log` |

`login-cookie.log`: `POST /api/auth/login` (admin / contraseña nueva) → **201**,
`mustChangePassword=false`, cabeceras de seguridad y `X-Request-Id`; cookie-only
`GET /api/items` → **200**.

---

## 8. `update.sh` con TLS (`.b.4` → `.b.5`) y rate-limit posterior

Se subió `ERPNET_VERSION` a `.b.5` y se cambió `THROTTLE_LIMIT_SHARED=600 → 601`
en `.env.tls-local` (para forzar recreate real de backend); `bash update.sh`
(`update-tls.log`, `post-update-checks.log`):

```
→ Conteos antes de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
→ Backup previo a la actualización… erp-onprem-20261215-004325-pre-update.dump
   (1.608.999 B · SHA-256 85a1dcd66e92007ffca2745a6dc74e4b2ed98d675d70000268db9025fab73afd · 2 s)
→ Reconstruyendo imágenes (ERPNET_VERSION=2026.12.14-cliente-b.5)…  backend + frontend (caché; 5 s)
→ Aplicando cambios: backend Recreated · frontend Recreated · caddy Running · db Running
  ✓ backend y frontend sanos a los 0s
  ✓ Caddy→nginx→/healthz por HTTPS a los 2s
  ✓ GET https://localhost:8443/health → 200 con prisma OK
  ✓ http://localhost:8080/health → https://localhost:8443/health (301)
  ✓ HSTS, CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options y Referrer-Policy presentes
→ Conteos después de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
  ✓ Conteos de tablas clave idénticos antes/después (sin pérdida de datos).
 Actualización completada en 79s
```

Verificado (`post-update-checks.log`):

- **Caddy NO se recreó:** mismo contenedor `id=b7b8ddb5…` `created=2026-12-15T00:32:25Z`
  antes y después; `caddy_data`/`caddy_config` con el mismo `CreatedAt`; SHA-256
  de la CA raíz `fafe0aa7…` idéntico antes/después (no se reemitió el
  certificado). **CA intacta.**
- **Cambio aplicado:** backend `printenv THROTTLE_LIMIT_SHARED=601`; contenedores
  `.b.5`; `No pending migrations to apply`; `Seed omitido` (`example_seed=done`).
- **Datos:** `FVE-1 250,00` intacta; `SaleInvoice=1`; usuarios y flags iguales.
- **Rate-limit post-update:** sonda nueva `172.22.0.6` → **401×5 → 429**; sonda
  eliminada.
- **E2E post-update** (`e2e-tls.mjs` con la contraseña nueva → `e2e-tls-post-update/`,
  `e2e-tls-post-update.log`): login → dashboard, `/items`, `/partners`, **FVE-2
  (250,00)**, verificación API, **136 peticiones `/api/` por HTTPS, 0 `http://`,
  0 errores de consola, 0 pageErrors, 0 fallos de red**.

> `ERPNET_VERSION` del ejemplo (`.env.example`) es **`.b.4`** (código final). La
> etiqueta `.b.5` es la misma fuente reetiquetada para el ensayo de update; el
> stack TLS final corre `.b.5`.

---

## 9. Backup y restore con overlay TLS

- **Backup D1** (estado con **FVE-1**, antes de crear FVE-2) — `bash backup.sh
  --label antes-fve2` con `BACKUP_DIR` temporal (`backup-tls-d1.log`):
  `erp-onprem-20261215-003727-antes-fve2.dump`, **1.610.647 B**, **3 s**, SHA-256
  `964298fa4432a80aad883edab9ea90cc47562050b6cd44f204ad0887ec921755`; retención 1.
- **Mutación posterior:** `e2e-tls.mjs` crea **FVE-2**; antes de restaurar hay
  **2 facturas** (`FVE-1`, `FVE-2`).
- **Restore D1** (`bash restore.sh --latest --yes`, `restore-tls.log`):
  integridad SHA-256 OK; backup de seguridad pre-restore
  `erp-onprem-20261215-004051-pre-restore.dump` (1.610.851 B, SHA `b6350fbb…`,
  3 s); `DROP DATABASE … WITH (FORCE)` + `CREATE DATABASE` + `pg_restore`;
  `compose up -d` (backend/frontend recreados; **Caddy sigue corriendo**);
  health + TLS verificados; **Restore completado en 77 s** (88 s con el wrapper).
  - **Antes:** `Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=2`
  - **Después:** `Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1`
  - Facturas tras restaurar: **solo `1|FVE-1|250.00`**; `FVE-2` desaparece;
    `admin` mantiene la contraseña nueva (flag `false`); `_onprem_state=done`;
    `Seed omitido`; Caddy con el mismo `id`/`created`.
- El restore se ejecutó porque el stack `erp-onprem-tls` es **desechable**; no se
  tocó `:4300`, `erp_db` ni `erp_uat2`. Para una base real: ensayar en staging
  (procedimiento y RTO en el runbook §6).

---

## 10. Documentación actualizada

- `deploy/on-premise/README.md`: primer acceso definitivo + nueva **§4.2**
  (flujo, política, bloqueo 423, dos capas, desbloqueo SQL, admin olvidado,
  dev/test), §4.1 (imágenes `.b.4`), §12 (credenciales y bloqueo; alias de
  Swagger), §13 (checklist de primer acceso), §14 (limitaciones), §15 (evidencia).
- `docs/plans/runbook-onpremise.md`: cabecera (evidencia final), §0 credenciales,
  §2.1 checklist con el flujo obligatorio, nueva **§2.2** (primer acceso,
  política, bloqueo, verificación y stack existente), §8 (síntomas 423 y 403
  `PASSWORD_CHANGE_REQUIRED`), §9 checklist, §10 referencias.
- `deploy/on-premise/EVIDENCIA-TLS.md` y `EVIDENCIA-INSTALACION.md`: nota de
  continuidad al cierre; la limitación «lote de credenciales no probado» queda
  superada y apunta a este documento.
- `deploy/on-premise/.env.example`: `ERPNET_VERSION=2026.12.14-cliente-b.4`.
- `erp-frontend/CHANGELOG.md`: entrada **(100)** del fix de bootstrap (defecto,
  fix, rojo→verde, gates, verificación en vivo, límites).
- `docs/user-manual/01-primeros-pasos.md` y `05-usuarios-roles-permisos.md` ya
  venían actualizados por el lote de credenciales (sin cambios en este cierre).

---

## 11. Estado final de stacks y cómo bajarlos

**Stack demo `erp-onprem` — CORRIENDO y sano (se deja actualizado):**

- `http://localhost:4300` · health `http://127.0.0.1:4300/health`
- imágenes **`…-cliente-b.4`** (código final); 3 contenedores `healthy` con el
  tag `.b.4` vigente.
- Credenciales: `admin` / `admin123` (admin existente, `mustChangePassword=false`;
  entra normal al Dashboard). Datos: `Tenant=1 User=3 Item=137 Partner=14
  SaleInvoice=1` (`FVE-1`, 250,00).
- Bajar (conserva el volumen): `cd deploy/on-premise && docker compose down`
  (**sin `-v`**); para borrar también datos: `docker compose down -v` (destructivo).

**Stack TLS `erp-onprem-tls` — CORRIENDO (se deja para inspección):**

- `https://localhost:8443` (CA interna de Caddy; `-k` o importar
  `tls/caddy-root.crt`) · redirect `http://localhost:8080` · health
  `https://localhost:8443/health`.
- imágenes **`…-cliente-b.5`** (misma fuente que `.b.4`); 4 contenedores
  `healthy`; proyecto/volúmenes/red propios.
- Credenciales de prueba: `admin` / `OnPrem2026!Prueba` (contraseña cambiada en
  el primer acceso; la anterior `admin123` da 401); estado: `FVE-1` + `FVE-2`
  (250,00 cada una) tras el E2E post-update; `vendedor1`/`vendedor2` con
  `mustChangePassword=true` (sin usar).
- Bajar conservando base/CA:

  ```bash
  cd deploy/on-premise
  ONPREM_ENV_FILE=.env.tls-local docker compose --env-file .env.tls-local \
    -f docker-compose.yml -f docker-compose.tls.yml -p erp-onprem-tls down
  ```

  Para bajar **y borrar** base/CA de prueba (no toca `erp-onprem`):

  ```bash
  ONPREM_ENV_FILE=.env.tls-local docker compose --env-file .env.tls-local \
    -f docker-compose.yml -f docker-compose.tls.yml -p erp-onprem-tls down -v
  ```

**Limpieza:** no quedan contenedores sonda (`tls-probe-*`), contenedores
huérfanos ni volúmenes sin proyecto; los únicos volúmenes on-premise son
`erp-onprem_pgdata` y `erp-onprem-tls_{pgdata,caddy_data,caddy_config}`.
`:3000` y `:4200` (UAT) siguen escuchando; `erp_db`/`erp_uat2` no se tocaron.
Los dumps de prueba y la evidencia están en `%TEMP%\onprem-final\` y en
`erp-frontend/test-results/onprem-final/`.

---

## 12. Limitaciones y lo que NO se midió

- **`acme` real** (Let's Encrypt/ZeroSSL): no se probó emisión contra Internet;
  sigue validado como configuración (ver `EVIDENCIA-TLS.md` §13). Este cierre
  usó `TLS_MODE=internal`.
- **`restore.sh` con `--file` de un dump concreto, tamper y no-interactivo** ya
  se probó en el lote base (`EVIDENCIA-INSTALACION.md` §7.3); aquí se probó
  `--latest --yes` con overlay TLS y pérdida/recuperación de un documento.
- **Bloqueo:** se probó el 423 y el `retryAfterSeconds=900`/`lockedUntil`; **no**
  se esperó 15 min a que venciera (se reseteó el contador por SQL tras capturar
  la evidencia) ni se probó el desbloqueo por reset del super-admin
  (consola deshabilitada en on-premise).
- **Política:** se probaron longitud, clases, común y no-repetir; identidad
  (usuario/correo) se cubre en los specs del backend/frontend, no en este E2E.
- **`--tls=off` / cambio de modo TLS** y **proxy TLS externo** del cliente: no
  se ejecutaron en este cierre (documentados y validados por config en
  `EVIDENCIA-TLS.md`).
- **Suite funcional completa de Playwright / `e2e:visual`:** no se re-ejecutaron
  por el fix de bootstrap (el E2E de primer acceso y el `e2e-tls` sí; el layout
  no cambia); Karma completo 4 013 sí.
- **Rendimiento / carga:** no se repitió; sigue lo declarado en
  `EVIDENCIA-INSTALACION.md`.
- **Windows/Docker Desktop:** el rate-limit por IP real se validó con
  contenedores; los navegadores del host comparten IP de gateway (limitación de
  Docker Desktop, no de Linux).

---

## 13. Reproducción y ficheros de evidencia

**Reproducción (desde `deploy/on-premise/`, Git Bash o Linux):**

```bash
# 1) Demo: update a la imagen final (conserva datos; backup pre-update)
#    .env: ERPNET_VERSION=2026.12.14-cliente-b.4 ; luego:
bash update.sh
curl -fsS http://127.0.0.1:4300/health
#    login admin/admin123 -> 201 con mustChangePassword=false

# 2) TLS limpio (stack aislado; borra antes sus volúmenes/CA si existían)
ONPREM_ENV_FILE=.env.tls-local docker compose --env-file .env.tls-local \
  -f docker-compose.yml -f docker-compose.tls.yml -p erp-onprem-tls down -v
rm -f .env.tls-local
ONPREM_ENV_FILE=.env.tls-local bash install.sh --yes \
  --tls=internal --domain localhost --https-port 8443 --http-port 8080 \
  --port 4301 --backend-port 3201 --db-port 55433 --project-name erp-onprem-tls

# 3) Evidencia TLS/hardening (desde erp-frontend/, con node del repo)
node test-results/onprem-final/e2e-first-access.mjs https://localhost:8443 \
  /tmp/onprem-final/e2e-final
bash /tmp/onprem-final/collect-tls.sh /tmp/onprem-final/tls
bash /tmp/onprem-final/hardening.sh          # rate-limit 2 IP + bloqueo 423

# 4) Backup / FVE-2 / restore / update TLS / E2E post-update
bash /tmp/onprem-final/backup-d1.sh
ONPREM_E2E_PASS='OnPrem2026!Prueba' node onprem/e2e-tls.mjs \
  https://localhost:8443 /tmp/onprem-final/e2e-tls-fve2
bash /tmp/onprem-final/restore-d1.sh
#    .env.tls-local: ERPNET_VERSION=.b.5 y THROTTLE_LIMIT_SHARED=601
bash /tmp/onprem-final/update-tls.sh
bash /tmp/onprem-final/post-update-checks.sh
```

**Ficheros en `%TEMP%\onprem-final\` y copia en
`erp-frontend/test-results/onprem-final/`** (`SHA256SUMS.txt` generado con
`sha256sum`; verificado con `sha256sum -c`):

**164 ficheros · 24 MB** en la copia; `SHA256SUMS.txt` verificado OK
(`copy-evidence.log`, `copy-evidence.sh`). La evidencia incluye los dumps de
prueba (`backups-tls-restore/`, `backups-tls-update/`, ~6 MB) y las capturas.

- **Demo:** `demo-update.log`, `demo-update-b4.log`, `demo-update-b4-refresh.log`,
  `demo-pre-*.txt`, `demo-post-check.log`, `demo-post-check-b4.log`,
  `demo-post-lines.txt`, `demo-post-onprem-lines.txt`, `final-state.txt`,
  `e2e-demo-login.log`, `e2e-demo-login-b4.log`, `demo-e2e/`, `demo-e2e-b4/`,
  `e2e-demo-login.mjs`.
- **TLS / E2E:** `tls-down*.log`, `install-tls*.log`, `install-tls-final2.log`,
  `tls-db-*.log`, `tls/collect-tls.log`, `tls/caddy-root.crt`,
  `tls-db-after-install-final.log`, `tls-db-tras-e2e-final.log`,
  `e2e-first-access-final.log`, `e2e-final/` (12 capturas + summary 26 KB),
  `e2e-first-access-final-run1.log`, `e2e-final-run1/`,
  `e2e-first-access.log` + `e2e/` (pre-fix, 4×403), `e2e-first-access.mjs`.
- **Endurecimiento:** `hardening.log`, `attempts.sh`, `collect-tls.sh`,
  `login-cookie.log`, `cookies-curl.txt`, `login-new-headers.txt` (tokens
  redactados).
- **Backup/restore/update:** `backup-tls-d1.log`, `backups-tls-restore/`,
  `restore-tls.log`, `caddy-id-after-restore.txt`,
  `invoices-after-restore.txt`, `update-tls.log`, `backups-tls-update/`,
  `post-update-checks.log`, `e2e-tls-fve2/`, `e2e-tls-post-update/`,
  `e2e-tls-fve2.log`, `e2e-tls-post-update.log`.
- **Fix frontend:** `karma-appconfig-red.log`, `karma-appconfig-green.log`,
  `karma-full.log`, `frontend-gates.log`, `push-frontend.log`,
  `commit-frontend.log`.
- **Otros:** `env-check.sh`, `copy-evidence.sh`, `reset-admin-tls.sh` (reinicio
  de diagnóstico, no usado en la corrida final), `SHA256SUMS.txt`.

**Copia y verificación de integridad:**

```bash
cd erp-frontend/test-results/onprem-final
sha256sum -c SHA256SUMS.txt | tail -3
```
