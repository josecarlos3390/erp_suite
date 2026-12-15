# Evidencia de instalación y pruebas — ERP on-premise (Cliente B)

**Fecha:** 2026-12-14 (America/La_Paz; 15:25–15:45 UTC en los logs).
**Objetivo:** armar y **probar de verdad** el paquete on-premise (frontend + backend +
PostgreSQL con Docker) que se instala en el servidor del cliente: instalación desde cero,
datos de ejemplo, login real por navegador, operación mínima, backup/restore, actualización,
reinicio y rollback, sin tocar el UAT (`:3000`/`:4200`, `erp_db`, `erp_uat2`).

**Resultado:** ✅ **instalación, login, operación, backup/restore, update y reinicio probados
en local con Docker**. El stack queda **corriendo y sano** en el proyecto `erp-onprem`
(puertos 4300/3200/55432). Evidencia cruda (logs, capturas, resumen JSON) en
`erp-frontend/test-results/onpremise/` (gitignored) y copia en `%TEMP%\onpremise\`.

> **Nota de continuidad — lote TLS / endurecimiento (mismo 2026-12-14).** Este documento
> conserva íntegra la evidencia del **lote base** (instalación sin TLS, backup/restore,
> update, reinicio, rollback). El lote posterior añadió **Caddy/TLS** (overlay
> `docker-compose.tls.yml`, `TLS_MODE=internal|acme`), **HSTS/CSP/Permissions-Policy**,
> cierre de `/metrics`/`/api-docs`/`/api-json` en el vhost público, **backend no root** y
> secretos fuertes generados/validados; su evidencia medida está en
> [`EVIDENCIA-TLS.md`](EVIDENCIA-TLS.md). Las limitaciones de la §11 sobre «TLS no va
> incluido» quedan **superadas** por ese lote; el resto de limitaciones sigue vigente.
> El stack `erp-onprem` de :4300 **no se tocó** durante el lote TLS: sigue con las
> imágenes `…cliente-b.1` de este documento; el lote TLS se probó en un stack aislado
> `erp-onprem-tls` (8443/8080) y construyó la etiqueta `…cliente-b.2`.
>
> **Cierre credenciales + TLS (2026-12-14, noche).** Un lote posterior aplicó el
> **código final** (`backend-erp` `ad9dd8be` + `erp-frontend` `c125d21a` + fix de
> bootstrap `8ed3ba95`): migración `20261214120000_p1_credentials_policy`, cambio
> obligatorio de contraseña en el primer acceso, política, bloqueo por cuenta 423,
> y la verificación final del paquete (update de `:4300` a `.b.3`, instalación
> limpia TLS con `.b.4`, primer acceso débil→fuerte, FVE-1, PDF, rate-limit,
> bloqueo, update TLS, backup/restore). Su evidencia está en
> [`EVIDENCIA-FINAL-ONPREM.md`](EVIDENCIA-FINAL-ONPREM.md); el stack `:4300`
> quedó actualizado y sano. Lo medido en este documento (lote base) se conserva
> como historia; las cifras de imágenes/commits de este documento son del lote base.

---

## 1. Entorno de la prueba

| Elemento | Valor |
|---|---|
| Host | Windows 11, Docker Desktop (WSL2) |
| CPU / RAM / disco | 12 vCPU · 16 GB · ~1 TB (uso 3 %) |
| Docker / Compose | **29.4.0** / **v5.1.2** |
| Node del host | v24.14.0 (PATH) · v24.21.0 (repo, usado para los gates) |
| Imágenes base | `node:24-bookworm-slim` (v24.24.0), `node:22-slim`, `nginx:1.27-alpine`, `postgres:16-alpine` |
| Imágenes construidas | `erp-onprem-frontend:2026.12.14-cliente-b.1` (**85,1 MB**) · `erp-onprem-backend:2026.12.14-cliente-b.1` (**1,45 GB**) |
| Proyecto Compose | `erp-onprem` (contenedores `erp-onprem-{db,backend,frontend}-1`) |
| Volumen / red | `erp-onprem_pgdata` / `erp-onprem_erp-net` |
| Navegador de la prueba | Chromium headless (Playwright 1.61, `erp-frontend/node_modules`) |
| Fecha del tenant | 2026-12-14 (America/La_Paz) |

**UAT intacto:** antes y después de todo el lote, `:3000` y `:4200` siguen escuchando (procesos
del UAT); `:5432` (PostgreSQL del host, `erp_db`) no se usó. Todas las consultas de este lote
fueron por `docker compose exec db psql … -d erp_onprem` (contenedor del stack, puerto publicado
solo en `127.0.0.1:55432`). El proyecto Compose, el volumen y la red son propios (`erp-onprem`).

---

## 2. Repos, commits y espejos

| Repo | Commit local | Contenido del lote | Espejos |
|---|---|---|---|
| raíz (`erp_suite`) | `da7fcaa` + cambios **sin commitear** | `deploy/on-premise/**`, `docs/plans/runbook-onpremise.md` | **No commitea el subagente**; lo integra el root |
| `erp-frontend` | **`940b8f61`** | `Dockerfile`, `.dockerignore`, `onprem/nginx.conf`, `src/environments/environment.onprem.ts`, `angular.json` (config `onprem`), `package.json` (`build:onprem`), `CHANGELOG.md` | `origin/main` = `940b8f61` ✔ (push con hook completo: `audit:ci`, smoke de rutas, Karma **3989 SUCCESS**, `ng build`, bundle **156,1 kB arranque / 2029,8 kB total** dentro del techo) |
| `backend-erp` | **`6c4d7115`** (TRUST_PROXY) + **`cc1ad858`** (rename `currentStatus`→`previousStatus`) | `src/main.ts`, `.env.example`, `CHANGELOG.md`; commit aparte `src/fiscal-years/accounting-periods.service.ts` | `origin/main` y `deploy/main` = **`6c4d7115`** ✔ (push con hook completo: 21 auditorías + `typecheck:all` + `lint:ci` + Jest **378 suites / 4611 tests OK**; el segundo espejo omitió la suite por sello de contenido) |

**Espejos verificados con `git ls-remote`:**

```
origin  refs/heads/main = 6c4d71159aca29624cf81f18416e35ab0c920edb
deploy  refs/heads/main = 6c4d71159aca29624cf81f18416e35ab0c920edb
origin  (erp-frontend) refs/heads/main = 940b8f611708346fa7f3757981c5b435c78b48fa
```

Resumen de gates (logs completos en `%TEMP%\onpremise\push-frontend.log` y
`push-backend-origin.log`; extracto en `test-results/onpremise/push-*-resumen.log`):

- **frontend** (`940b8f61`): `audit:ci` verde; `smoke:routes:check` (325 pantallas) y
  `smoke:routes:ids:check` (43 dinámicas, 0 sin resolver) verdes; Karma **3989 SUCCESS**;
  `ng build` OK; `audit:bundle:check` dentro de presupuesto (156,1 kB arranque / 2029,8 kB
  total; techos 163 / 2040).
- **backend** (`6c4d7115`): 21 auditorías verdes (incluidas `derived-invariants` y
  `single-engine`); `typecheck:all` 0 errores; `lint:ci` 0 avisos; Jest **378 suites / 4611
  tests** OK (164,85 s). El segundo espejo (`deploy`) reutilizó el sello de contenido y no
  repitió la suite.

**Nota de desbloqueo (backend, commit aparte `cc1ad858`).** El HEAD previo (`6f5a2902`) tenía
`audit:derived-invariants:check` **rojo** (comprobado también con mis cambios en `git stash`):
la UI de activos fijos del frontend (`c51bddd2`, ya en origin) usa `currentStatus` y el censo de
derivados cruza nombres con `erp-frontend/src`; la variable local
`const currentStatus = period.status` de `accounting-periods.service.ts` (alias de columna, no
cantidad derivada) entraba como diana nueva. Se renombró a `previousStatus` (3 líneas, mismo
número de líneas para conservar la cita `:324` de la declaración `saldo`), **sin tocar baseline
ni declaraciones**. Tras el rename: `audit:derived-invariants:check` verde (`diana=78
sinDeclarar=0`) y `gate:rapido` **7/7** (110 s). Aprobado por el lead antes de commitear.

---

## 3. Paquete y arquitectura (ver `README.md`)

```
navegador → [reverse proxy TLS del cliente, opcional] → frontend nginx :4300
                                                        ├─ /            → index.csr.html (Angular CSR)
                                                        ├─ /api/...     → backend:3000/... (quita /api)
                                                        ├─ /api-docs    → Swagger; /api-json → OpenAPI
                                                        └─ /health*, /healthz
                                                     backend :3000 (solo red Docker + 127.0.0.1:3200)
                                                     db postgres:16 (solo red Docker + 127.0.0.1:55432)
```

- **Frontend:** imagen multi-stage `node:24-bookworm-slim` → `nginx:1.27-alpine`. Build con
  `npm run build:onprem` (`angular.json` config `onprem` → `environment.onprem.ts`,
  `apiUrl: '/api'`). Se sirve el **browser build CSR** (`index.csr.html`), el mismo que Vercel;
  no se usa `server.ts` (SSR). Se elige nginx estático en vez del servidor SSR de Node: el
  despliegue de producción ya es CSR, y así el cliente tiene un solo proceso (estáticos + proxy
  + TLS delante) con menos memoria y piezas que actualizar.
- **Backend:** imagen existente de `backend-erp/Dockerfile` (sin modificar el Dockerfile). El
  paquete monta read-only `backend-entrypoint.sh` + `onprem-state.cjs` en `/app/onprem/`:
  `prisma migrate deploy` → SQL manuales (`--best-effort`) → seed de ejemplo **solo la primera
  vez** → `node dist/main.js`.
- **Seed:** `SEED_EXAMPLE=true`; se ejecuta solo si no existe el marcador `_onprem_state`
  (`example_seed`) y la base no tiene empresas; tras éxito marca `done`. `in_progress` permite
  reintentar si el seed muere; `skipped-existing-data` protege una base con datos reales.
  `update.sh`/`restore.sh`/`reinicios` **no** siembran (comprobado en logs).
- **Red/volumen:** `erp-onprem_erp-net` y `erp-onprem_pgdata`; `restart: unless-stopped`;
  healthchecks de db (`pg_isready`), backend (`node -e fetch(/health)`) y frontend (`wget
  /healthz`); rotación de logs `10m × 5` por servicio.

Puertos: **4300** frontend (publicado en `0.0.0.0`), **3200** backend (solo `127.0.0.1`),
**55432** PostgreSQL (solo `127.0.0.1`). Configurables en `.env`.

---

## 4. Decisiones técnicas verificadas

### 4.1 URL del API: relativa (`/api`) + proxy en nginx (opción (a))

`environment.onprem.ts` define `apiUrl: '/api'`; el build `onprem` lo sustituye por
`environment.ts`; nginx reenvía `/api/...` → `backend:3000/...` quitando el prefijo. Se descartó
el build arg con URL absoluta porque obligaría a reconstruir la imagen por dominio y volvería a
un esquema cross-origin (CORS + cookies de terceros). Verificado en navegador real:

- `POST http://localhost:4300/api/auth/login` → **201**; el frontend nunca llama a Railway.
- **136** peticiones a `/api/` por nginx durante el recorrido; **0** a `railway.app`; **0**
  externas.
- Cookies emitidas por el backend (en `NODE_ENV=production`): `access_token`
  (`HttpOnly; Secure; SameSite=None`) y `XSRF-TOKEN` (`Secure; SameSite=None`, legible por JS).
  En `http://localhost`, Chromium las acepta y las envía (`context.cookies()` las muestra y
  `document.cookie` contiene `XSRF-TOKEN`). La mutación `POST /api/sale-invoices/manual` viajó
  con **cookie + `X-XSRF-TOKEN` + `Authorization: Bearer`** (comprobado en `e2e-summary.json`).
- **CORS:** `FRONTEND_URL=http://localhost:4300`; como el navegador llama al mismo origen, no
  hay preflight. `FRONTEND_URL` es obligatoria en producción y sigue siendo el origen exacto.
- **Sin cambios en Vercel/UAT:** `environment.prod.ts` (Railway) y `environment.ts` (dev) no se
  tocaron; `npm run build` (Vercel) corrió en el pre-push del frontend y pasó (bundle dentro de
  presupuesto).

### 4.2 nginx: resolución dinámica del backend

`resolver 127.0.0.11 valid=10s` + `proxy_pass` con variable (`set $erp_backend` dentro del
`server`). Comprobado que el frontend sigue sirviendo tras recrear backend/frontend en
`update.sh` y tras `down`/`up` (el health y la app responden sin `restart` manual de nginx).

### 4.3 Cliente real tras nginx (`TRUST_PROXY=true`, cambio en backend)

Sin `trust proxy`, Express ve `req.ip` = IP del contenedor de nginx y el límite de login
(5/min) y los endpoints públicos serían **globales** para todo el cliente. Se añadió en
`backend-erp/src/main.ts`: si `TRUST_PROXY` es `1`/`true`, `app.set('trust proxy', 1)`
(apagado por defecto; el backend on-premise solo es alcanzable desde nginx).

**Prueba (dos contenedores en `erp-onprem_erp-net`, cada uno con su IP, contra
`POST /api/auth/login` a través de nginx, contraseña incorrecta):**

```
IP contenedor A = 172.21.0.5
IP contenedor B = 172.21.0.6
A#1..A#5 -> HTTP 401
A#6      -> HTTP 429          (límite 5/min por IP agotado)
B#1      -> HTTP 401          (su bucket no se contamina con el de A)
```

Sin el cambio, B habría recibido **429** (ambos comparten la IP de nginx). Script:
`test-results/onpremise/trust-proxy-test.sh`; salida: `trust-proxy.log`. Los contenedores
temporales se eliminaron (`docker rm -f tp-a tp-b`).

### 4.4 PostgreSQL interno sin TLS (`sslmode=disable`)

El adapter de Prisma 7 (`prisma-client.factory.ts`) activa TLS para hosts que no sean
`localhost`/`127.0.0.1`; la base del stack es `db` y PostgreSQL no habla TLS. La `DATABASE_URL`
derivada en `docker-compose.yml` lleva `sslmode=disable` (el backend la respeta como decisión
explícita). **Defecto encontrado en el primer arranque:** sin eso, `apply-manual-migrations`
moría con `Error opening a TLS connection: The server does not support SSL connections` y el
backend entraba en bucle de reinicio (ver §5.1). Si la base es externa con TLS, se define
`DATABASE_URL` en `.env` sin `sslmode=disable`.

### 4.5 Seed de ejemplo solo una vez

Primera instalación (log `install-final.log` / `docker logs backend`):

```
[onprem] 15:25:25Z — migraciones (prisma migrate deploy)      (14 s)
[onprem] 15:25:39Z — SQL manuales (prisma/manual/)
[onprem] 15:25:40Z — seed de ejemplo (solo primera instalación)
[onprem-state] marcador example_seed=in_progress
✓ Tenant: Empresa Principal (id=1)
✓ admin / admin123
✓ Tasa de cambio del día: 1 USD = 6,96 BOB (2026-12-14)
[onprem-state] marcador example_seed=done
[onprem] 15:26:06Z — arrancando API en :3000                   (seed: 26 s)
```

Actualización, restore y reinicio: `Seed omitido` + `[onprem-state] seed omitido: ya se sembró
en esta base (example_seed=done)` (ver §7–§9). `_onprem_state` viaja en el dump: un restore no
vuelve a sembrar.

---

## 5. Instalación desde cero

### 5.1 Ensayo en frío y defectos encontrados (corregidos antes de la instalación final)

1. **Primer `install.sh` (build en frío, 11:04:19→11:10:42 = 6 min 23 s).** Las imágenes se
   construyeron bien y el `up` falló al arrancar el backend por **`sslmode=disable`** (§4.4):
   el entrypoint moría en SQL manuales y el healthcheck lo marcaba unhealthy. **Corrección:**
   `sslmode=disable` en la `DATABASE_URL` derivada de `docker-compose.yml` + nota en
   `.env.example`. No requiere rebuild (solo entorno del compose). Log:
   `install-01-frio-fallo-sslmode.log`.
   Tiempos del build en frío medidos en ese log: frontend `npm ci` **84,2 s** + `ng build`
   **65,5 s**; backend `npm ci` **158,6 s** + `prisma generate`/`nest build` **129,9 s**; export
   de capas **32,1 s**.
2. **Segundo `install.sh` (11:11:56→11:16:28).** El seed ya corría, pero nginx entraba en bucle:
   `"set" directive is not allowed here` (el `set $erp_backend` estaba en el contexto `http`
   de `conf.d`). **Corrección:** mover `set` dentro del `server` (`erp-frontend/onprem/nginx.conf`,
   commit `940b8f61`); `nginx -t` OK; rebuild del frontend 1,3 s (caché). Log:
   `install-02-fallo-nginx.log`. La imagen del backend se reconstruyó en ese intento (caché de
   build no reutilizada en ese paso); no afectó a la instalación final.
3. **Prueba de navegador (arnés).** El primer clic en el selector de cliente podía caer mientras
   `loadManualData` aún cargaba (el trigger está deshabilitado y el modal no se abre). El arnés
   se endureció (espera a que el trigger esté habilitado + reintento acotado del clic); la
   corrida final pasó. No se cambió código de producto por esto.

### 5.2 Instalación limpia final (estado cero + caché de build caliente)

Se limpió todo (`docker compose -p erp-onprem down -v`, `.env` y `backups/` borrados) y se
ejecutó `bash install.sh --yes --url http://localhost:4300`:

```
→ No existe .env: generándolo desde .env.example con secretos aleatorios…
  ✓ .env creado: POSTGRES_PASSWORD y JWT_SECRET aleatorios; FRONTEND_URL=http://localhost:4300
  Proyecto Compose : erp-onprem
  URL pública      : http://localhost:4300
→ Construyendo imágenes y levantando el stack…
  ✓ docker compose up terminó a los 58s
→ Esperando health del stack en http://127.0.0.1:4300/health …
  ✓ backend y frontend sanos a los 1s
  ✓ empresa de ejemplo 'default' visible en GET /api/tenants/active
 ERP ON-PREMISE instalado y sano en 60s          (68 s de reloj de pared en el log)
```

- `docker compose up -d --build`: **58 s** (build cacheado; migraciones 14 s + seed 26 s +
  arranque 4 s + healthchecks).
- Health: `GET /health` → `{"status":"ok","info":{"prisma":{"status":"up"},"memory":{"status":"up"},"disk":{"status":"up"}}}`;
  `GET /healthz` → `ok`; `GET /api/tenants/active` → `[{"slug":"default","name":"Empresa Principal",...,"locale":"es-ES"}]`.
- `docker compose ps`: los tres servicios `healthy`; backend `127.0.0.1:3200->3000`, db
  `127.0.0.1:55432->5432`, frontend `0.0.0.0:4300->80`.
- **En frío** (sin caché de build) el build de las dos imágenes midió ~6 min 20 s en este host
  (ver §5.1). En un servidor de 2 vCPU prever 15–25 min.

### 5.3 Datos de ejemplo (seed)

`Tenant=1 · User=3 · Partner=14 · Item=137`; empresa `default` («Empresa Principal»),
`admin/admin123`, sucursal `SUC-01`, almacenes `ALM-01..03`, 137 artículos (`ART-00001…`,
servicios `ART-00022+`), 14 socios (8 clientes, 5 proveedores, 1 partner), impuestos
(`IVA13`, `IVA13SIN`, `EXENTO`, `TASA_CERO`), series `FVE-2026`, tasa USD→BOB 6,96 del día.
Verificado en la UI: `/items` muestra **137 resultados**; `/partners` **14 resultados**.

---

## 6. Prueba de navegador real (Playwright + Chromium)

Script: `erp-frontend/test-results/onpremise/onprem-e2e.mjs` (no usa el arnés de `erp_test`;
apunta a `http://localhost:4300` y a la base `erp_onprem` del stack). Corrida final:
**11:27:58→11:28:24 (26 s), `RESULTADO: OK`**.

Recorrido y resultado:

| Paso | Resultado |
|---|---|
| `/` redirige a `/login` y lista la empresa de ejemplo | `Empresa Principal` (`default`) visible |
| Seleccionar empresa y login `admin/admin123` | `POST /api/auth/login` **201**, `tenantSlug=default`, `role=ADMIN`; aterriza en `/dashboard` |
| Cookies / sesión | `access_token` HttpOnly+Secure+SameSite=None, `XSRF-TOKEN` legible; `document.cookie` con `XSRF-TOKEN`; `sessionStorage` con `auth_token` y `auth_user` |
| Listado de artículos `/items` | **137 resultados**; carga de la tabla |
| Buscar `ART-00001` y abrir la ficha `/items/1` | «Televisor LED 55" 4K», precio 3.500,00; maestro cargado |
| Listado de socios `/partners` y ficha de `CLI-00001` | «Juan Carlos Mendoza Ríos»; maestro cargado |
| **Alta de Factura de Venta** (`/sale-invoices/new?manual=1`) | socio `Juan Carlos Mendoza Ríos`, línea `ART-00022` (Servicio de Mantenimiento PC, sin inventario), cantidad 1 → **`POST /api/sale-invoices/manual` 201**, **`FVE-1`**, subtotal 217,50, IVA 13 % 32,50, **total 250,00**; `branchId=1`, `warehouseId=1` |
| Popup de éxito → detalle `/sale-invoices/1` | «Factura de Venta creada correctamente» → detalle de `FVE-1` |
| Listado `/sale-invoices` | `FVE-1` visible (total 250,00, cliente Juan Carlos, BOB) |
| Verificación por API a través de nginx | `GET /api/sale-invoices/1` **200**, `code=FVE-1`, `total=250`, `itemId=22`, `quantity=1` |
| Consola / red | **0 errores de consola**, **0 `pageerror`**, **0 fallos de red**; 16 `net::ERR_ABORTED` esperados por el reload de la app tras login (cambio de locale `es-ES`), registrados aparte; **136** peticiones `/api/` por nginx, **0** a Railway, **0** externas |

Capturas (en `erp-frontend/test-results/onpremise/` y `%TEMP%\onpremise\`):

| # | Fichero | Qué muestra |
|---|---|---|
| 01 | `01-login-empresa.png` | Login con la tarjeta «Empresa Principal» |
| 02 | `02-login-credenciales.png` | Paso de credenciales |
| 03 | `03-dashboard.png` | Dashboard tras login (`admin`, SUC-01, módulos operativos, «Servidor de correo: Pendiente») |
| 04 | `04-items-listado.png` | Listado de artículos (137 resultados) |
| 05 | `05-item-maestro.png` | Ficha de `ART-00001` |
| 06 | `06-partners-listado.png` | Listado de socios (14 resultados) |
| 07 | `07-partner-maestro.png` | Ficha de `CLI-00001` |
| 08 | `08-factura-form.png` | Factura manual con socio y línea `ART-00022` (total 250,00) |
| 09 | `09-factura-detalle.png` | Popup «Factura de Venta creada correctamente» / `FVE-1` |
| 10 | `10-facturas-listado.png` | Listado con `FVE-1` |

Resumen estructurado: `e2e-summary.json` (login, cookies, factura, `apiChecks`, red, pasos y
tiempos). Log: `e2e-final2.log`.

---

## 7. Backup, restore y retención

### 7.1 Backup

```
$ bash backup.sh
→ Backup de PostgreSQL (erp_onprem) → .../backups/erp-onprem-20261214-152936.dump
  pg_dump --format=custom (snapshot consistente; la app puede seguir operando)…
 Backup OK en 2s
  Tamaño    : 1.6MB (1610319 bytes)
  SHA-256   : e92b6f8946686ca31656c4305ed1fd8dbe043e1d9275be27f5fdbe8ef7bc88cb
  Retención : 1 dump(s) (se conservan los últimos 14; borrados ahora: 0)
```

`pg_dump` corre dentro del contenedor `db`; no para la app. Dump + `.sha256` en `backups/`.
Log: `backup-01.log`. **RPO**: con el cron diario sugerido, ≤ 24 h; antes de cada `update.sh`
se hace un backup automático (`pre-update`) y antes de un restore uno de seguridad
(`pre-restore`).

### 7.2 Corrupción → restore → verificación

Se corrompió la base **después** del backup:

```sql
UPDATE "Partner" SET name='CLIENTE CORRUPTO (post-backup)' WHERE id=1;
UPDATE "SaleInvoice" SET total=9999, subtotal=9999 WHERE id=1;
-- verificado: partner1|CLIENTE CORRUPTO (post-backup) ; invoice1|FVE-1|9999.00|9999.00
```

Después `bash restore.sh --latest --yes`:

```
→ Integridad OK (SHA-256 e92b6f89…88cb)
  Dump: .../erp-onprem-20261214-152936.dump (1,6 MB)
→ Conteos actuales (antes de restaurar): Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
→ Backup de seguridad de la base actual… (pre-restore: 1,6 MB, 2 s)
→ Parando backend y frontend (la base sigue levantada)…
→ Reemplazando la base 'erp_onprem' (DROP + CREATE)… → pg_restore…
→ Arrancando de nuevo el stack… ✓ backend y frontend sanos a los 0s
→ Conteos tras restaurar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
 Restore completado en 50s
```

Verificación posterior (DB + API + logs):

```
partner1|Juan Carlos Mendoza Ríos            ← restaurado
invoice1|FVE-1|250.00|217.50                 ← restaurado
marker|example_seed|done
[onprem] 15:30:27Z migraciones → 15:30:29Z seed → "Seed omitido"
login host → 200/201; GET /api/sale-invoices/1 → code=FVE-1 total=250 subtotal=217.5
```

- **RTO medido: 50 s** para el dataset de ejemplo (incluye 2 s de backup de seguridad, parada,
  DROP/CREATE, `pg_restore`, reinicio, migraciones y health). El grueso es el arranque del
  backend; con la base real crecerá con el tamaño del dump y el disco: **ensayar en el servidor**.
- `backup.sh` no incluye `.env` (secretos): respaldarlo aparte.
- Logs: `restore-01.log`; el dump de seguridad quedó como
  `erp-onprem-20261214-153010-pre-restore.dump` (eliminado luego al probar retención, ver §7.3).

### 7.3 Retención y rechazo de dump alterado

- **Retención:** `bash backup.sh --keep 2` creó `erp-onprem-20261214-153339.dump` (1.608.670 B,
  SHA `958e8c3a…8539`) y borró los 2 más antiguos: quedaron **2 dumps** (el nuevo y el
  `pre-update`). Log: `backup-retention.log`.
- **Tamper:** se copió un dump + su `.sha256` y se le añadió basura; `bash restore.sh --file
  backups/tamper.dump --yes` abortó **antes de tocar nada**:
  `ERROR: SHA-256 NO coincide; el dump está corrupto o fue modificado. Se aborta.` (esperado
  `958e8c3a…` vs actual `74d54ab1…`, exit 1). `/health` siguió OK. Log: `restore-tamper.log`.
- **Confirmación:** `bash restore.sh --latest` sin `--yes` en modo no interactivo aborta con
  `ERROR: restore sin --yes en un entorno no interactivo; abortado.` (exit 1, sin cambios).
  Log: `restore-noninteractive.log`.
- **`--latest` no re-elige un `pre-restore`:** se plantó un
  `erp-onprem-20991231-235959-pre-restore.dump` (copia del último dump, más nuevo por fecha) y
  `restore.sh --latest` avisó `--latest ignora 1 backup(s) *-pre-restore.dump`, resolvió
  `erp-onprem-20261214-153339.dump` y abortó en la confirmación no interactiva (exit 1, sin
  tocar la base). Log: `restore-latest-skip-prerestore.log`. Así un segundo
  `restore.sh --latest` no puede volver a la base que se acababa de descartar; un `pre-restore`
  concreto se pasa con `--file`.

---

## 8. Actualización (`update.sh`)

Se cambió `ERPNET_VERSION` (`2026.12.14-cliente-b` → `.b.1`) y una variable
(`THROTTLE_LIMIT_SHARED=600` → `601`) en `.env`, y se ejecutó `bash update.sh`:

```
→ Conteos antes de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
→ Backup previo a la actualización… erp-onprem-20261214-153142-pre-update.dump
  (1.608.670 B, SHA d67b35cf…5268, 2 s)
→ Reconstruyendo imágenes (ERPNET_VERSION=2026.12.14-cliente-b.1)…
  frontend: COPY . . + ng build (43,5 s; contexto 1,25 MB — .dockerignore ya sin documentation.json)
  backend : todo CACHED
→ Aplicando cambios (docker compose up -d; migraciones idempotentes)…
  Recreate backend/frontend; ✓ sanos a los 0s
→ Conteos después de actualizar: Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1
  ✓ Conteos de tablas clave idénticos antes/después (sin pérdida de datos).
 Actualización completada en 89s
```

Verificado después:

- `docker compose ps`: backend/frontend con imagen `…-cliente-b.1`; `THROTTLE_LIMIT_SHARED=601`
  dentro del backend (`printenv`); **la imagen anterior `.b` sigue local** (rollback por tag).
- `FVE-1` (total 250,00), socio `Juan Carlos Mendoza Ríos`, `example_seed=done` y conteos
  intactos; logs: `Seed omitido` (`example_seed=done`), migraciones sin pendientes.
- **El seed no se re-ejecutó.** Log: `update-01.log`.
- Duración: **89 s** con build de frontend real (44 s) + recreate; con caché caliente total
  (p. ej. solo cambio de variable) el build es ~0 s y el recreate ~10 s.

**Rollback:** (a) solo app: volver `ERPNET_VERSION` a `.b` y `docker compose up -d` **sin
`--build`** (la imagen anterior está en el host); (b) con datos/esquema: `bash restore.sh --file
backups/…-pre-update.dump --yes` + imágenes/código anteriores. El procedimiento está en
`README.md` §10.

---

## 9. Reinicio e instalación idempotente

- **`docker compose down` (sin `-v`)** → **3,2 s**; volumen `erp-onprem_pgdata` intacto;
  contenedores eliminados. **`docker compose up -d`** → **12,9 s** hasta healthy. Datos:
  `partner1` y `FVE-1` intactos; `counts` idénticos; `Seed omitido`; `/health` OK.
  Log: `evidence-update-restart.log`.
- **Re-ejecutar `install.sh`** sobre el stack existente: conserva `.env` (no pisa secretos ni
  URL), `up -d --build` 18 s, health 0 s, datos intactos (mismo `FVE-1`, `counts`). Log:
  `install-rerun.log`.
- **`install.ps1`** (envoltorio Windows → Git Bash): ejecutado dos veces sobre el stack;
  `INSTALL_PS1_EXIT=0` en ambas, `.env` conservado y stack sano. Las dos corridas
  reconstruyeron imágenes porque el contexto de build incluye `CHANGELOG.md` (se editó entre
  medias) y la segunda coincidió con el pre-push del backend: **293 s** y **304 s**
  (`install-ps1-rerun.log`, `install-ps1-rerun2.log`); no son medidas limpias del wrapper (la
  instalación limpia con caché caliente midió 68 s en §5.2). La segunda reconstruyó además
  `erp-onprem-backend:2026.12.14-cliente-b.1` con el código ya commiteado (`6c4d7115` +
  `cc1ad858`); el stack quedó sano con esa imagen. `install.ps1` reenvía `--url/--port/--yes/
  --no-build` a `install.sh`; el servidor del cliente usa `bash install.sh`.

---

## 10. Aislamiento del UAT y limpieza

- Puertos escuchando al cierre: `0.0.0.0:3000` y `0.0.0.0:4200` (UAT, intactos),
  `127.0.0.1:3200`, `127.0.0.1:4300` + `0.0.0.0:4300`, `127.0.0.1:55432` (on-premise).
  `:5432` (PostgreSQL del host con `erp_db`) no se tocó; ninguna consulta de este lote salió
  del contenedor `db` del proyecto `erp-onprem` (`erp_onprem`).
- No se tocó la consola super-admin (sin cambios de código; en on-premise queda deshabilitada
  por defecto con `SUPERADMIN_PASSWORD_HASH=`).
- Contenedores temporales de la prueba de throttling (`tp-a`, `tp-b`) eliminados. No quedan
  contenedores huérfanos del proyecto: solo los 3 servicios.
- **Estado final: el stack queda CORRIENDO** (decisión del lote, para poder verificarlo):
  - ERP: `http://localhost:4300` · Swagger: `http://localhost:4300/api-docs` ·
    Health: `http://localhost:4300/health`
  - Para bajarlo: `cd deploy/on-premise && docker compose -p erp-onprem down`
    (**sin `-v`**; con `-v` se borra el volumen y los datos).
  - Imágenes locales: `erp-onprem-{frontend,backend}:2026.12.14-cliente-b` y `…-b.1` (la
    primera se conserva para rollback); dumps en `deploy/on-premise/backups/` (2).

---

## 11. Limitaciones y lo que NO se midió

- **TLS / dominio real / reverse proxy del cliente:** no se levantó un proxy con certificado ni
  un DNS público. La app se probó en `http://localhost:4300` (Chromium acepta cookies `Secure`
  en localhost). **Para usuarios reales hace falta HTTPS** (`README.md` §6); sin TLS, un
  navegador en `http://IP` no guarda las cookies `Secure` (la app tiene el respaldo de Bearer,
  pero no es la configuración prevista).
- **Prueba de carga / concurrencia / rendimiento:** no se hizo; el runtime es ligero pero no
  hay medición de throughput ni de muchos usuarios simultáneos.
- **Base con datos reales:** los tiempos de backup/restore (1,6 MB) no escalan linealmente;
  el RTO hay que medirlo en el servidor con el volumen real. El dump no va cifrado ni se copia
  offsite automáticamente (lo hace operación).
- **`SEED_EXAMPLE=false`:** no se ejecutó una instalación limpia con seed desactivado; sí se
  probó que el seed se omite con marcador `done`/base con datos y la lógica
  `skipped-existing-data` está implementada.
- **Restore selectivo de un documento:** no existe; `restore.sh` reemplaza la base completa.
- **Consola super-admin:** fuera de alcance; no se probó su login en on-premise.
- **Empaquetado offline (`docker save`/`load`)** y servidor Windows como destino: no probados;
  el modelo probado es build en el servidor con acceso a npm/Docker Hub. `install.ps1` es un
  envoltorio para Windows con Git Bash, no un instalador nativo.
- **Los gates del frontend y del backend** se corrieron en el host Windows (node 24.21 del repo
  para el frontend). Ambos pushes se hicieron con el hook completo y los espejos se verificaron
  con `git ls-remote`; resultado y SHA en §2.
- **Fecha del tenant:** la prueba usó el 2026-12-14; si se repite otro día, el seed crea la
  tasa del día nuevo (el login no debería desviar a `/exchange-rates`).

---

## 12. Ficheros del lote y reproducción

**Raíz (sin commitear; los integra el root):** `deploy/on-premise/{docker-compose.yml,.env.example,.gitignore,README.md,EVIDENCIA-INSTALACION.md,_lib.sh,install.sh,install.ps1,update.sh,backup.sh,restore.sh,backend-entrypoint.sh,onprem-state.cjs}`,
`docs/plans/runbook-onpremise.md`.

**`erp-frontend` (`940b8f61`):** `Dockerfile`, `.dockerignore`, `onprem/nginx.conf`,
`src/environments/environment.onprem.ts`, `angular.json`, `package.json`, `CHANGELOG.md`.

**`backend-erp`:** `6c4d7115` (`src/main.ts`, `.env.example`, `CHANGELOG.md`) y `cc1ad858`
(`src/fiscal-years/accounting-periods.service.ts`, rename que desbloquea el censo).

**Evidencia cruda:** `erp-frontend/test-results/onpremise/` y `%TEMP%\onpremise\`:
`01..10-*.png`, `e2e-summary.json`, `onprem-e2e.mjs`, `trust-proxy-test.sh`,
`EVIDENCIA-INSTALACION.md`, `runbook-onpremise.md`, `SHA256SUMS.txt`,
`install-final.log`, `install-01-frio-fallo-sslmode.log`, `install-02-fallo-nginx.log`,
`install-rerun.log`, `install-ps1-rerun.log`, `install-ps1-rerun2.log`, `update-01.log`,
`backup-01.log`, `backup-retention.log`, `restore-01.log`, `restore-tamper.log`,
`restore-noninteractive.log`, `restore-latest-skip-prerestore.log`, `trust-proxy.log`,
`evidence-runtime.log`, `evidence-update-restart.log`, `evidence-final.log`,
`evidence-cierre.log`, `e2e-final2.log`, `test-latest.sh`,
`push-frontend-resumen.log`, `push-backend-resumen.log` (logs completos de los pushes solo en
`%TEMP%\onpremise\`). `SHA256SUMS.txt` lista el hash de todos los ficheros de evidencia.

**Cómo reproducir el ensayo (local, sin tocar `:3000`/`:4200`):**

```bash
cd deploy/on-premise
bash install.sh --yes --url http://localhost:4300     # o: bash install.sh --url https://…
node ../../erp-frontend/test-results/onpremise/onprem-e2e.mjs http://localhost:4300 \
     ../../erp-frontend/test-results/onpremise
bash backup.sh && bash restore.sh --latest --yes
bash update.sh
docker compose down && docker compose up -d           # sin -v: conserva el volumen
docker compose -p erp-onprem down                     # al terminar
```

> La prueba de throttling (`trust-proxy-test.sh`) usa dos contenedores efímeros en
> `erp-onprem_erp-net`; esperar ≥ 60 s desde el último login para que la ventana de 5/min esté
> limpia. El script de navegador necesita `erp-frontend/node_modules` (Playwright) y Chromium.
