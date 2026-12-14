# Informe de revisión de seguridad — ERP Suite

**Fecha:** 2026-12-14 (America/La_Paz).
**Repos revisados:** `backend-erp` (base `bf31d9db`) y `erp-frontend` (base `7cf4e1d3`).
**Entornos sondeados (solo lectura):** UAT `:3000` (`erp_uat2`), on-premise `:4300` → nginx → backend `:3200` (`erp_onprem`), frontend dev `:4200`.
**Pruebas que escriben:** únicamente `erp_test` (E2E del backend). **No se tocaron** `erp_db`, `erp_uat2` (más allá de lecturas HTTP y logins, que actualizan `User.lastActivityAt`), ni el stack on-premise (`erp-onprem`, 4300/3200/55432); `:3000`/`:4200` no se reiniciaron.
**Evidencia cruda:** `%TEMP%\seguridad\` y copia en `erp-frontend\test-results\seguridad\`.
**Estado:** informe **sin commitear** (raíz, `docs/plans/`); los fixes van en `backend-erp` con commits `fix(security): …`.

---

## 0. Resumen ejecutivo

| Severidad | Hallazgos | Estado |
|---|---|---|
| **P0** | 1 | **Corregido** (`ceb9178f`): escalada USER → ADMIN por `PUT /permissions`. |
| **P1** | 7 | **5 corregidos**: token por query (`2151d1ac`), sesiones/rol (`922cdf55`), SSRF por logo (`485feda1`), SQL directo del Query Manager (`8bdb3f7d`), y dentro de `ceb9178f` la sobre-concesión `permissions:edit`/`settings:edit` del rol USER. **2 abiertos** (decisión de producto/operación): credenciales por defecto + política de contraseña; resto del default USER sobre-privilegiado / on-premise sin TLS por defecto. |
| **P2** | 10 | Declarados (webhook de billing sin firma, métricas/OpenAPI públicos, logout sin revocación, secretos locales débiles, dependencias, CSV, ACL/backups, Docker, `@Body` sin DTO, CSP). |
| **P3** | 6 | Endurecimiento y deuda declarada. |

**Lo más grave, medido en vivo en UAT:** el usuario `vendedor1` (rol USER) recibía en su JWT
`permissions:edit`, `settings:edit`, `tenants:view/create/edit`, `query-manager:edit/run`, etc.; con
`PUT /permissions {"config":{"USER":{"*":["view"]}}}` un USER se concedía `*:*` y pasaba a ser
administrador total en la petición siguiente. Cerrado en tres capas (defaults + guardia del handler +
validación/lectura). El A/B está en `test/security-permissions-escalation.e2e-spec.ts` (5/5 rojo → 5/5
verde).

**A/B medido (rojo contra el commit padre → verde con el fix):**

| Fix | Commit | Rojo | Verde |
|---|---|---|---|
| P0 permisos | `ceb9178f` | 5/5 fallos | 5/5 |
| Token por query | `2151d1ac` | 1 fallo / 4 pasan | 5/5 |
| Sesiones y rol | `922cdf55` | 7/7 fallos | 7/7 |
| SSRF logo | `485feda1` | 5/5 fallos | 5/5 |
| SQL directo | `8bdb3f7d` | 4 fallos / 33 pasan | 0 fallos (53 tests) |

Logs: `%TEMP%\seguridad\fixes\red-*.log` / `green-*.log`.

---

## 1. Alcance y metodología

1. **Lectura previa (sin duplicar):** `audit:security-headers`, `audit:tenant-isolation`,
   `audit:suppressions`, `audit:fixtures`, `permissions-coverage.spec`, `tenant-isolation.audit.spec`,
   y las suites existentes `security-isolation-multitenant`, `branch-required`,
   `tenant-isolation-api`, `auth-effective-permissions`, `auth-session`, `billing`,
   `query-manager`, `warehouse-restriction`, `auth-guard`, `permissions-denied`.
   Se corrieron además `npm run gate:rapido` y la regresión E2E indicada en §4.
2. **Revisión estática dirigida a los huecos:** autenticación/sesión, autorización por endpoint y por
   rol, IDOR, SQL crudo, path traversal, XSS, CSV, SSRF, uploads, mass assignment, cabeceras/CORS,
   errores, secretos, Docker, dependencias. Se siguió el hilo de lo que el JWT del rol base concede
   realmente (no solo lo que declaran los guards) y de lo que el servidor hace con datos del usuario
   (logo, SQL, webhook, backups).
3. **Sondas en vivo controladas** (sin escrituras): login de USER/ADMIN/superadmin en UAT y de
   `admin/admin123` en on-premise; cabeceras, cookies, CORS, CSRF, descarga de backup, endpoints
   admin, IDOR por id/tenant, token por query, logout, `/metrics`, `/api-json`, `/api-docs`,
   `/api/metrics`; rate limit con 5+1 intentos (y con `X-Forwarded-For` falsificado a través de
   nginx).
4. **Rojo → verde:** cada fix se midió primero contra el código padre (spec E2E/unit nueva fallando)
   y después con el fix. Las pruebas que escriben crean su propio tenant/usuarios en `erp_test` y los
   borran al terminar.
5. **Verificación de no-regresión:** `typecheck:all`, `lint:ci`, `audit:security-headers`,
   `audit:tenant-isolation:check`, `audit:suppressions:check`, `audit:fixtures:check`, `gate:rapido`,
   E2E de regresión (`security-isolation-multitenant`, `auth-effective-permissions`,
   `warehouse-restriction`, `billing`: 4 suites / 30 tests verdes) y el `pre-push` completo del
   backend (21 auditorías + typecheck + lint + suite) al empujar.

### Límites de la evidencia (declarados)

- Las sondas de UAT/on-premise fueron **lecturas y logins**; no se probó un exploit de escritura
  contra UAT/on-premise (el rojo→verde de los fixes corre en `erp_test`). Por eso el P0 se demuestra
  en dos piezas: el JWT de USER con `permissions:edit` (medido en vivo) y la escalada completa
  (E2E contra el código padre).
- `TRUST_PROXY` de Railway/producción no se puede observar desde aquí; el de on-premise sí se probó a
  través de nginx (§2).
- No hay pentest externo, TLS real ni prueba de carga/DoS (ver §6).

---

## 2. Matriz de controles

Leyenda: **V** verde / correcto, **F** corregido en este lote, **A** abierto (hallazgo), **N/A** no
aplica. Evidencia en `%TEMP%\seguridad\` salvo que se indique.

### 2.1 Autenticación y sesión

| Control | Probado | Resultado | Evidencia |
|---|---|---|---|
| `JWT_SECRET` obligatorio al arrancar (`validateEnv`) | Código + arranque on-premise | **V** (`REQUIRED_ENV_VARS`); on-premise `.env` con 64 hex; UAT local con **15** caracteres → **A P2** | `deploy/on-premise/.env` (longitud, sin valor), `backend-erp/.env` |
| Firma/expiración del JWT | Código (`HS256`, `expiresIn: '1d'`); token decodificado | **V** (exp 24 h; cookie `Max-Age=86400`); sin revocación de logout → **A P2** | `uat/login-vendedor1.headers.txt` |
| `?token=` aceptado | Código + vivo UAT y on-premise | **F**: antes 200 en `/items` y `/auth/me`; ahora 401 fuera de SSE | `uat/token-query-*.json`, `onprem/token-query-items.json`, `fixes/*token-query*` |
| Cookies (`HttpOnly`/`Secure`/`SameSite`) | Vivo UAT (dev) y on-premise (prod) | **V parcial**: `access_token` HttpOnly; en UAT `SameSite=Lax` sin `Secure` (dev); en on-premise `Secure; SameSite=None` sobre **HTTP** → el navegador las descarta (la app usa Bearer); superadmin `Strict` | `uat/login-*.headers.txt`, `onprem/login-admin.headers.txt` |
| XSRF (doble envío) | Vivo: `POST /items` sin token → 403; con Bearer pasa | **V** (activo para cookie; excluido para Bearer/`X-Storefront-Key`/webhook por diseño); `XSRF-TOKEN` se rota en login/refresh | `uat/csrf-post-items.json`, `onprem/csrf-post-items.json` |
| Refresh token | Código + E2E `auth-session` / `auth-effective-permissions` | **V** (`/auth/refresh-token` autenticado, re-emite con permisos vigentes); ahora también con rol de base y `sessionVersion` | `fixes/green-session-revocation.log`, `gates/e2e-regression.log` |
| Logout | Código + vivo UAT | **A P2**: `POST /auth/logout` solo borra cookies; el JWT reusado sigue 200 (stateless); no hay denylist por sesión | `uat/logout.json`, `uat/after-logout-me.json` |
| Superadmin: endpoint, hash, rate limit, separación | Código + vivo UAT | **V parcial**: `/super-admin/auth/login` separado; bcrypt contra `SUPERADMIN_PASSWORD_HASH` (coste 10); 5/min → 429 al 6.º; **A P1**: credenciales `superadmin/superadmin123` en UAT; **A P3**: comparación de usuario no timing-safe, mismo `JWT_SECRET`, sin revocación, cookie `Strict` en prod | `ratelimit/uat-sa-*.json`, `ratelimit/uat-login-*.json` |
| Rate limit login / fuerza bruta | Vivo UAT: 1–5 → 401, 6.º → 429; on-premise por nginx con `X-Forwarded-For` falsificado: 6.º → 429 | **V** por IP (5/min); **A P1**: sin bloqueo por cuenta ni límite global; cuentas con contraseña por defecto; `TRUST_PROXY=1` de on-premise funciona con nginx (`$proxy_add_x_forwarded_for` + confianza de 1 salto) | `ratelimit/*` |
| `TRUST_PROXY` | Código + sonda on-premise | **V**: sin fuga por XFF falsificado a través de nginx; en Railway no verificable | `ratelimit/onprem-login-*.json` |
| Bloqueo por intentos / cambio forzado | Código + docs | **A P1**: no existe; `admin/admin123` en on-premise y `superadmin/superadmin123` en UAT; sin `mustChangePassword` | `docs/user-manual/01-primeros-pasos.md`; `onprem/login-admin.json` |
| Política de contraseña | DTOs (`MinLength(6)`), seed | **A P1**: mínimo 6, sin complejidad, sin historia/breach; `admin123`/`vendedor123` en seed | `users/dto/update-password.dto.ts`, `create-user.dto.ts` |
| Cambio de contraseña: actual, invalidación | E2E `security-session-revocation` | **F**: antes `PATCH /users/me/password` daba 403 a USER y no revocaba; ahora self-service (exige actual), sube `sessionVersion` y el token viejo responde 401 | `fixes/green-session-revocation.log` |
| Reset de contraseña (admin / superadmin) | E2E | **F**: `PATCH /users/:id {password}` y `TenantService.resetUserPassword` suben `sessionVersion`; token viejo 401 | ídem |
| Rol vigente | E2E (cambio por API y directo en BD) | **F**: `JwtStrategy` lee `role` de la base; un ADMIN degradado pierde `*:*`; cambio por API además revoca la sesión | ídem + `jwt.strategy.spec` |
| Sesiones concurrentes / revocación | Código + E2E | **V parcial**: `sessionVersion` revoca **todas** las sesiones del usuario; `POST /users/:id/revoke-session` y `me/revoke-session`; sin revocación por dispositivo → riesgo aceptado | `users.service.ts`, `security-session-revocation` |
| Edición de perfil propio | E2E | **F**: `GET/PATCH /users/me` pasan a `@AuthenticatedOnly`; antes USER recibía 403 en `PATCH` | `fixes/green-session-revocation.log` |

### 2.2 Autorización

| Control | Probado | Resultado | Evidencia |
|---|---|---|---|
| Guards globales (JWT, Tenant, Throttler, Permissions, BranchRequired, Subscription, SuperAdmin, SystemExchangeRate, DiscountPolicy) | Código + `permissions-coverage.spec` + E2E | **V**: fail-closed; `permissions-coverage` exige `@RequirePermission`/`@Public`/`@AuthenticatedOnly` y acción correcta; 0 handlers desnudos | `gates/typecheck-all.log`, `fixes/*permissions*` |
| `PUT /permissions` | Vivo UAT + E2E | **F P0**: antes USER con `permissions:edit` → 200 y `*:*`; ahora `admin:manage` + `*:*` en handler + `validatePermissionsConfig` + `*` solo ADMIN | `fixes/red-permissions-escalation.log`, `green-permissions-escalation.log` |
| Default de USER | Login UAT + código | **F parcial**: se quitan `permissions:edit` y `settings:edit`; **A P1**: siguen `tenants:view/create/edit` (mitigado por `@SuperAdminOnly`), `query-manager:create/edit/run`, `audit-logs:view`, `document-series:delete`, `warehouses:create/edit`, `sap-integration:sync`, `approvals:edit`, etc.; el manual dice «Usuario: 0 permisos propios» | `uat/login-vendedor1.json`, `permissions.service.ts` |
| Superadmin vs admin | Vivo + código | **V**: `/admin/*` y `/tenants/*` con `@SuperAdminOnly`; USER y ADMIN de tenant reciben 403 en `/admin/tenant-health`; `/admin/backup` USER 403; backup exige superadmin + `admin:manage` | `uat/admin-tenant-health-user.json`, `uat/backup-user.json` |
| IDOR por id | Vivo: `GET /users/4` (tenant 2) como `vendedor1` → 404; E2E de aislamiento | **V** en lo probado; `audit:tenant-isolation:check` sin filtros (0) | `uat/idor-user4.json`, `fixes/*`, `gates/e2e-regression.log` |
| `tenantId` por body/params/query | Vivo: `GET /items?tenantId=2` → 403; `TenantGuard`; E2E | **V** | `uat/tenant-guard.json` |
| **Query Manager (SQL crudo)** | Código + unit + E2E | **F P1**: `sql-mode` y `runSql` solo `*:*`; `READ ONLY` real; tope también para `WITH`; bloquea `WebApiKey`/`WebCustomer`/`_onprem_state` | `fixes/red-query-manager-sql.log`, `green-query-manager-sql.log`, `green-query-manager-e2e.log` |
| `audit-logs` | Código + vivo UAT | **V** (filtra por `user.tenantId`; sin `tenantId` de query; USER con `audit-logs:view` lo ve) | `uat/audit-logs-user.json` |
| `search` | Código | **V** (todas las consultas con `tenantId`; `limit` acotado) | `search.service.ts` |
| `reports`/exportaciones | Código (revisión dirigida) | **V** en aislamiento (raw SQL con `Prisma.sql` y tenant; E2E de informes existentes); **A P2** CSV sin neutralizar fórmulas | `incoming-payments/refund-report-csv.util.ts`, `withholding-reports.service.ts` |
| `documents`/`import` (Excel) | Código + multer | **V**: 5 MB, 1 archivo, MIME Excel, `fields:0`; sin path local; **A P3**: no se probó un `.xlsx` malicioso | `common/multer-options.ts` |
| `media` | Código | **V**: claves R2 bajo prefijo del tenant; permisos `items:edit`/`web-content:edit`; descarte idempotente | `media.controller.ts` |
| `billing` webhook | Código + vivo `/billing/status` | **A P2**: `POST /billing/webhook/:provider` público, sin firma y con `provider` ignorado; cambia estado/periodo por `providerSubscriptionId` (expuesto a `billing:view`; en UAT hoy `null`; el admin del tenant puede fijarlo en `activate`). Sin partner configurado | `uat/billing-status-user.json` |
| `admin/backup` | Código + vivo | **V** (superadmin + `admin:manage`); **A P3**: devuelve la ruta absoluta del dump; ejecuta `node scripts/backup-db.js` con el `process.env` del API | `uat/backup-user.json`, `admin-backup.service.ts` |
| Superadmin lee datos de tenant | Código | **V/N/A**: `tenants/:id/users`, seed, backups; no hay endpoint que devuelva documentos de un tenant con token superadmin (`tenantId=0` no matchea); `TenantGuard` deja pasar al superadmin pero los servicios consultan por `tenantId=0` | `tenant.guard.ts` |
| `TenantMiddleware` | Código | **V**: no está aplicado en `AppModule.configure` (solo `RequestContextMiddleware`); se le quitó el `?token=` igualmente | `tenant.middleware.ts` |

### 2.3 Inyección / entrada

| Control | Probado | Resultado | Evidencia |
|---|---|---|---|
| SQL crudo | `audit:tenant-isolation` + revisión de `$queryRaw*`/`$executeRaw*` | **V** en el resto (Prisma `$queryRaw` con plantilla o `Prisma.sql`; `$executeRawUnsafe` con identificadores de constantes en `bulk-import`/`code-generator`); **F** en query-manager | `gates/typecheck-all.log`; `fixes/*query-manager*` |
| Path traversal | Revisión de `fs`/`path`/descargas | **V**: sin lecturas de ruta del usuario; backup usa ruta fija; media va a R2; `import`/export trabajan en memoria | `admin-backup.service.ts`, `media` |
| XSS (frontend) | Revisión de sinks `[innerHTML]`/`bypassSecurityTrust*` | **V parcial**: dashboard/sidebar/luna usan SVG estático; ayuda es contenido empaquetado con `escapeHtml` y consulta escapada; no se encontró HTML de usuario sin sanitizar; **A P2**: sin CSP; token en `sessionStorage` hace que un XSS robe la sesión | `dashboard.component.ts`, `help-panel.component.ts`, `auth.service.ts` |
| XSS (tienda) | Revisión de `dangerouslySetInnerHTML` | **V** en JSON-LD (escapa `<` → `\u003c`); script de tema es constante | `storefront/src/components/json-ld.tsx` |
| CSV injection | Código | **A P2**: `refundsToCsv` y `_practicedToCsv` entrecomillan `"`/`;`/salto pero no neutralizan `= + - @`; un nombre de socio `=HYPERLINK(...)` se evalúa en Excel | `refund-report-csv.util.ts`, `withholding-reports.service.ts:1847` |
| SSRF | Revisión de `fetch`/HTTP salientes | **F P1** en el logo del PDF; `mail` usa URL fija; SAP no hace HTTP; **A P3** residual: DNS rebinding entre lookup y conexión | `fixes/red-logo-ssrf.log`, `green-logo-ssrf.log` |
| Uploads | Multer Excel + media | **V**: límites y MIME; sin ejecución de macros; **no probado** fichero malicioso | `multer-options.ts` |
| Deserialización | Código | **V**: sin `eval`/`new Function`/deserializadores nativos; JSON estándar | revisión |
| Mass assignment | `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`) + DTOs | **V parcial**: DTOs estrictos; **A P2**: 23 handlers usan `@Body() body: {…}` literal (sin DTO) y el pipe no los valida (p. ej. `PUT /permissions`, que era uno y ahora valida; `POST /billing/webhook` parsea a mano; listas de ids en documentos). No se encontró escritura directa de campos sensibles | `grep '@Body() ...: {'`; `permissions.controller.ts` |
| Límites de tamaño | `main.ts`/multer/nginx | **V parcial**: multer 5 MB; nginx `client_max_body_size 64m`; no se midió el límite JSON de Express (10 MB por defecto) ni el body-parser de on-premise | `onprem/nginx.conf`, `multer-options.ts` |

### 2.4 Web, cabeceras y errores

| Control | Probado | Resultado | Evidencia |
|---|---|---|---|
| `X-Powered-By` | `audit:security-headers` + vivo | **V** (desactivado en `main.ts`; 0 encendidos; no aparece en `/health`) | `uat`, `onprem` headers |
| `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` | Vivo UAT / on-premise | **V** (backend y nginx; en `/api` se duplican) | `uat/health`, `onprem` headers |
| HSTS | Vivo | **V parcial**: backend lo envía con `NODE_ENV=production` (on-premise), pero nginx no y el acceso por defecto es HTTP; en UAT (no-prod) no; Vercel config no declara cabeceras | `onprem/headers`, `erp-frontend/vercel.json` |
| CSP / Permissions-Policy | Vivo + config | **A P2**: ausentes en backend, nginx y Vercel; `Server: nginx/1.27.5` visible | ídem |
| CORS | Vivo: `Origin: https://evil.example` → sin `ACAO`; `http://localhost:4200` en UAT dev → `ACAO` + credenciales; on-premise mismo origen → `ACAO`; `evil` → sin `ACAO`; preflight evil → 404 | **V** (lista explícita + tiendas publicadas; `credentials: true` solo para orígenes permitidos) | `uat`/`onprem` probes |
| Errores (stack/SQL/PII) | Vivo: 400, 401, 403, 404, login malformado | **V** en lo probado: contrato `code` + `requestId`, sin stack ni SQL; **no probado** un 500 provocado | `verificacion/errores-uat.txt`, `uat/login-*.json` |
| `requestId` / `X-Request-Id` | Vivo | **V** (cabecera y cuerpo; `RequestContextMiddleware` antes de los guards) | `uat/*.headers.txt` |
| Logs con secretos/PII | Revisión de logger/request-context/mail | **No auditado a fondo** (no se leyeron logs de producción); `RequestContextLogger`; el query token ahora solo SSE; **A P3**: el JWT del SSE sigue pudiendo quedar en logs de acceso | — |
| `health` | Vivo | **V** (público, solo `prisma/memory/disk` up; sin versión ni credenciales); `/api-json` y `/api-docs` públicos → **A P2** | `uat/health`, `onprem` exposure |
| `metrics` | Vivo UAT y on-premise (`/api/metrics`) | **A P2**: público, 16,8 KB / 10,5 KB, con `tenant="1"`, ruta/método/estado, memoria y CPU; no contiene PII ni tokens | `uat/metrics-unauth.txt`, `onprem/api-metrics.txt` |
| OpenAPI | Vivo UAT y on-premise | **A P2**: `/api-json` 1.172.539 B y `/api-docs` públicos (on-premise y UAT); el spec completo revela todos los endpoints/DTOs; en on-premise es deliberado («diagnóstico») y el procedimiento de verificación de despliegue lo usa | `uat/api-json-unauth.json`, `onprem` exposure |

### 2.5 Secretos, configuración e infraestructura

| Control | Probado | Resultado | Evidencia |
|---|---|---|---|
| `.env` versionado | `git ls-files` backend/frontend/raíz | **V**: no versionado (`.gitignore`); `deploy/on-premise/.env` y `backups/` ignorados; sí versionado `.env.example` | `git ls-files` |
| Secretos en repo/historial | `git grep` de literales y `dev_secret` | **A P2/P3**: `dev_secret` como fallback (`auth.module`/`storefront.module`/`jwt.strategy`; producción lanza por `validateEnv`); `admin123` en `prisma/seed-min.ts`, `run_discount_circuits.py`, `perf/config.ts`, `load-tests/k6/config.js`, docs y seed; no se hizo un escaneo de historial completo (gitleaks/trufflehog) | `git grep`; §5 |
| `JWT_SECRET` local (UAT) | `.env` (longitud, sin imprimir valor) | **A P2**: 15 caracteres, 11 distintos; no se valida longitud mínima; on-premise genera 64 hex; superadmin hash `$2b$10$` | `.env` (longitud), `deploy/on-premise/.env` |
| `.env`/backups: permisos | ACL Windows de `deploy/on-premise/.env` y `backups/` | **A P2**: `Usuarios autenticados` con Modify y `Usuarios` con Read en el host de desarrollo; en Linux `install.sh` hace `chmod 600`; dumps **sin cifrar** (contienen hashes de contraseñas) | `Get-Acl`; `verificacion`; `deploy/on-premise/backups/*.dump` |
| Seed / credenciales de ejemplo | Código + vivo | **A P1**: `admin/admin123` (on-premise, verificado 201) y `superadmin/superadmin123` (UAT, verificado 201); `vendedor1/Vendedor123` documentado en `docs/user-manual/01-primeros-pasos.md` | `onprem/login-admin.json`, `uat/login-superadmin.json` |
| Docker | Dockerfiles + compose + `docker exec id` | **A P2/P3**: backend corre como **root** (`uid=0`), imagen con `node_modules` completo (devDependencies), sin `USER node`, `cap_drop`, `read_only` ni `no-new-privileges`; nginx master root; backend/db en loopback (correcto); frontend 4300 publicado | `Dockerfile`, `docker-compose.yml`, `docker exec erp-onprem-backend-1 id` |
| Backups accesibles | Código + ACL | **A P2**: `backups/` local con dumps del cliente (1,6 MB) y ACL permisiva en Windows; no hay endpoint de descarga; `admin/backup` solo superadmin | `verificacion`, `admin-backup.service.ts` |
| Dependencias | `npm audit --omit=dev` y full, backend y frontend | **A P2** (detalle en §3): backend 11 prod (1 critical, 8 high), 38 total; frontend 6 prod (1 critical, 3 high), 58 total | `deps/*.json` |

---

## 3. Hallazgos

Severidad: **P0** explotable ya con impacto crítico; **P1** alto, explotable o con impacto serio;
**P2** medio, requiere condiciones o información adicional; **P3** bajo/endurecimiento.

### P0-01 — Escalada de privilegios USER → ADMIN por `PUT /permissions` — **CORREGIDO** (`ceb9178f`)

- **Repro vivo (lectura):** login de `vendedor1` (tenant `default`, rol `USER`) en UAT → el JWT traía
  `permissions:edit`, `settings:edit`, `query-manager:edit`, `query-manager:run`, `tenants:create`,
  `tenants:edit`, `document-series:delete`, etc.; `GET /permissions` respondía 200
  (`uat/login-vendedor1.json`, `uat/permissions-get.json`).
- **Repro completo (E2E, `erp_test`):** con el commit padre, `PUT /permissions
  {"config":{"USER":{"*":["view"]}}}` → 200; `GET /auth/me` → `permissions: ["*:*"]`; `GET /roles`
  → 200 (antes 403). Causa: `DEFAULT_PERMISSIONS.USER` incluía `permissions:edit`; el handler solo
  pedía `permissions:edit`; `setConfig` guardaba cualquier JSON; `getRolePermissions` devolvía `*:*`
  para cualquier rol con la clave `*`; `JwtStrategy` recalcula permisos por petición.
- **Impacto:** cualquier usuario autenticado (incluido `vendedor1`, que es el rol base) se convierte
  en administrador total del tenant: lee y escribe todos los módulos, usuarios, roles, configuración,
  series, etc.
- **Fix (tres capas):** (1) `USER` pierde `permissions:edit` y `settings:edit` del default
  (`settings:edit` queda concedible por `AccessRole` vía `ENFORCED_ONLY_PERMISSIONS`); `PUT
  /permissions` exige `admin:manage` **y** `*:*` en el handler; (2) `validatePermissionsConfig`
  rechaza roles desconocidos, formas inválidas y comodines (`*` o acción `*`) fuera de ADMIN;
  (3) `getRolePermissions`/`hasPermission` solo tratan `*` como acceso total para `ADMIN`.
- **A/B:** `test/security-permissions-escalation.e2e-spec.ts` 5/5 rojo → 5/5 verde; unit
  `permissions.service.spec` + `permissions-coverage.spec` 15/15. Logs en `fixes/`.

### P1-01 — El JWT por `?token=` autenticaba en cualquier ruta — **CORREGIDO** (`2151d1ac`)

- **Repro vivo:** `GET /items?limit=1&token=<JWT>` → **200** (2.671 B) y `GET /auth/me?token=<JWT>` →
  **200** sin `Authorization` en UAT; `GET /api/items?limit=1&token=<JWT>` → **200** en on-premise
  (`uat/token-query-items.json`, `uat/token-query-me.json`, `onprem/token-query-items.json`).
- **Impacto:** el JWT (1 día) viaja en la URL: queda en logs de acceso/proxies, historial, Referer de
  enlaces; además cualquier `<img src>`/enlace con el token sirve como autenticación. La ruta SSE de
  listas de precios sí necesita query (EventSource no manda cabeceras).
- **Fix:** `queryTokenFromRequest` solo acepta `?token=` si `req.path` termina en
  `/price-lists/events/default`; `TenantMiddleware` deja de leer query (no está aplicado, pero se
  alinea).
- **A/B:** `test/auth-session.e2e-spec.ts` (antes 200 en `/items?token=`; ahora 401; Bearer 200).
  Rojo 1 fallo / 4 pasan → verde 5/5; unit `jwt.strategy.spec` 5/5.
- **Residual:** el SSE sigue llevando el token en la query (necesario para `EventSource`); se
  recomienda ticket efímero de un solo uso en un próximo incremento (P3).

### P1-02 — Rol congelado en el token y sesiones vivas tras cambiar/resetear contraseña — **CORREGIDO** (`922cdf55`)

- **Repro (E2E, rojo 7/7):**
  1. `JwtStrategy.validate` pasaba `payload.role` a `getPermissionsForUser`: un ADMIN degradado a
     USER conservaba `*:*` hasta caducar el token (24 h); con un cambio de rol directo en BD,
     `GET /auth/me` seguía diciendo `ADMIN` y `GET /roles` seguía 200.
  2. `PATCH /users/me/password`, `PATCH /users/:id {password}` y
     `TenantService.resetUserPassword` no subían `sessionVersion`: el token viejo seguía 200 tras
     cambiar o resetear la contraseña.
  3. `PATCH /users/me`, `PATCH /users/me/password` y `POST /users/me/revoke-session` exigían
     `users:edit` (USER no lo tiene): la pantalla `/profile` ofrecía cambiar contraseña y revocar
     sesión, y el backend respondía 403.
- **Impacto:** un administrador degradado o un usuario con la contraseña filtrada conservaba acceso;
  el usuario legítimo no podía cambiar su contraseña sin pedírselo a un admin.
- **Fix:** rol desde la base en `JwtStrategy`; `sessionVersion++` en `updatePassword`,
  `updateUser` (contraseña, rol o estado) y `resetUserPassword`; `me`, `me/password` y
  `me/revoke-session` pasan a `@AuthenticatedOnly()` (operan sobre `user.sub`; el cambio exige la
  contraseña actual).
- **A/B:** `test/security-session-revocation.e2e-spec.ts` 7/7 rojo → 7/7 verde; unit
  `jwt.strategy`/`users.service`/`tenant.service` 18/18.

### P1-03 — SSRF por el logo del emisor en los PDF — **CORREGIDO** (`485feda1`)

- **Repro:** `UpdateCompanyProfileDto.logoUrl` es texto libre; `resolveLogoDataUrl` hacía
  `fetch(logoUrl)` sin validar host/esquema/redirecciones. Un USER con `settings:edit` (lo tenía por
  defecto) guardaba `http://169.254.169.254/latest/meta-data/…`, `http://backend:3000/…` o
  `http://127.0.0.1:3200/health` y el servidor hacía la petición desde dentro al generar un PDF
  (`%TEMP%\seguridad\fixes\red-logo-ssrf.log`, 5/5 rojo).
- **Impacto:** SSRF ciego contra la red interna de Docker/on-premise y el metadata de la nube
  (Railway/EC2/GCP); el cuerpo se embebía como imagen del PDF (sin devolverlo crudo), pero la
  petición salía igual y se seguían redirecciones.
- **Fix:** solo `http(s)` públicos; `data:image/…;base64` sin red; se rechazan `localhost`,
  `*.local`/`*.internal`, nombres de un solo label y toda IP privada/loopback/link-local/CGNAT/
  multicast/IPv6 no global, incluida la resuelta por DNS; `redirect: 'manual'`; 3 s y 2 MB.
  **Límite declarado:** ventana de DNS rebinding.
- **A/B:** `src/common/pdf/document-pdf.util.spec.ts` 5/5 rojo → 5/5 verde.

### P1-04 — SQL directo del Query Manager: cualquier USER podía habilitarlo, ejecutarlo y saltarse el tope — **CORREGIDO** (`8bdb3f7d`)

- **Repro (código + unit):** `DEFAULT_PERMISSIONS.USER` trae `query-manager:edit/run`; en una
  instancia dedicada (on-premise, 1 tenant) `POST /query-manager/sql-mode {enabled:true}` y
  `POST /query-manager/run {sql}` no exigían más que esos permisos. El guard de texto bloquea DML/DDL,
  pero no funciones que escriben (`SELECT nextval(...)` o una función PL/pgSQL de la casa); y
  `wrapWithRowCap` no envolvía `WITH`, que devolvía la tabla entera.
- **Impacto:** un USER leía tablas de negocio sin pasar por los permisos de cada módulo (bancos,
  empleados, contabilidad, etc.) y podía ejecutar efectos laterales vía funciones; un `WITH` anulaba
  el tope de 5.000 filas (exfiltración/DoS). `WebApiKey`, `WebCustomer` y `_onprem_state` no estaban
  bloqueadas.
- **Fix:** `sql-mode` y `runSql` exigen `*:*` (defensa en profundidad en el servicio; el constructor
  de consultas sigue con `query-manager:run`); la transacción abre con `SET TRANSACTION READ ONLY`
  (PostgreSQL rechaza escrituras y `nextval`, verificado contra `erp_test`); `wrapWithRowCap` envuelve
  también `WITH`; se añaden las tres tablas al bloqueo.
- **A/B:** 4 fallos contra el padre (tablas sensibles, `WITH` con tope y las dos puertas de
  administrador) → 0; `src/query-manager/` 4 suites / 53 tests; E2E `query-manager` 5/5.
- **Residual:** las consultas guardadas en modo SQL que un no-admin pueda crear son inertes (no se
  ejecutan por `runSql`); se recomienda rechazar `sql` en `create/update` para no-admin (P3).

### P1-05 — Credenciales por defecto, política de contraseña y cambio forzado — **ABIERTO** (decisión de producto/operación)

- **Repro vivo:** `POST :4300/api/auth/login` con `default/admin/admin123` → **201** (on-premise,
  datos de ejemplo); `POST :3000/super-admin/auth/login` con `superadmin/superadmin123` → **201** en
  UAT. `docs/user-manual/01-primeros-pasos.md` publica `admin/admin123`,
  `vendedor1/Vendedor123`, `comprador1/Comprador123`. Seed: `prisma/seed.ts:603` (`admin123`),
  `prisma/seed-min.ts:56`; UAT: superadmin documentado en el encargo.
- **Impacto:** acceso administrativo inmediato a on-premise (expuesto en LAN vía `:4300`) y a la
  consola de plataforma de UAT con credenciales conocidas; el rate limit (5/min por IP) frena fuerza
  bruta pero no el uso de credenciales publicadas. Contraseña mínima de 6 caracteres, sin
  complejidad, sin historia y sin `mustChangePassword`; no hay bloqueo por cuenta (solo por IP).
- **Recomendación:** (a) rotar `superadmin` en UAT y no documentar su contraseña; (b) en on-premise
  que `install.sh` fije una contraseña aleatoria para `admin` o fuerce cambio en el primer login
  (`mustChangePassword` / `passwordChangedAt`); (c) subir el mínimo a 10–12 con complejidad y
  prohibir las de ejemplo; (d) bloqueo temporal por cuenta con backoff; (e) desactivar
  `seed-min`/`k6`/`perf` con credenciales por defecto fuera de local.
- **Por qué no se aplica aquí:** el cambio de política y el flujo de primer login alteran contrato,
  seed y UI (decisión de producto); el E2E y la demo de on-premise dependen de `admin/admin123`.
  Se deja repro y recomendación.

### P1-06 — El rol USER sigue sobre-privilegiado más allá de lo corregido — **ABIERTO** (decisión de producto)

- **Medido:** el login de `vendedor1` (rol USER) incluye (además de lo quitado) `query-manager` (solo
  constructor tras P1-04), `audit-logs:view`, `tenants:view/create/edit` (los endpoints son
  `@SuperAdminOnly`: no explotable, pero confunde), `document-series:delete`, `warehouses:create/edit`,
  `sap-integration:sync`, `approvals:edit`, `users:view`, `settings:view`, `permissions:view`,
  `billing:view`, `reports:view`, `journal-entries:view`, etc. El manual (`05-usuarios-roles-permisos.md:78`)
  describe al rol Usuario como «0 permisos propios» y la UI/`app.config.ts` asume que «USER nace sin
  permisos»; el default real concede ~70 módulos.
- **Impacto:** un vendedor puede leer auditoría, facturación, asientos, bancos y configuración;
  puede crear/editar almacenes, series (incluido borrar), aprobaciones y sincronizar SAP. No se
  encontró una escalada directa adicional (los endpoints de tenants están guardados; la
  configuración y los permisos ya no se editan), pero el principio de mínimo privilegio no se cumple
  y cualquier endpoint futuro sin permiso granular quedaría concedido.
- **Recomendación:** definir con el dueño la matriz mínima de USER (probablemente solo documentos
  operativos y maestros de lectura) y migrar el default + un `seed` que cree un AccessRole
  «Vendedor»/«Comprador» con lo necesario; o alinear el manual/UI con el default actual. No se
  aplica: es una decisión de producto que afecta a UAT y a la operación diaria (los usuarios
  existentes perderían pantallas si se recorta sin AccessRoles).

### P1-07 — On-premise sin TLS por defecto; cookies `Secure` sobre HTTP; token en `sessionStorage` — **ABIERTO** (operación/decisión)

- **Medido:** `deploy/on-premise/.env` nace con `FRONTEND_URL=http://localhost:4300`; `install.sh`
  no exige HTTPS; el login (`NODE_ENV=production`) emite `access_token=…; HttpOnly; Secure;
  SameSite=None` y `XSRF-TOKEN; Secure` por **HTTP** (`onprem/login-admin.headers.txt`): el navegador
  descarta ambas (el login cuerpo-`Bearer` funciona porque el frontend guarda el JWT en
  `sessionStorage` y lo manda en `Authorization`; el flujo de cookies/XSRF queda inoperante). El
  backend manda HSTS incluso sobre HTTP (el navegador lo ignora); nginx no manda HSTS; `Server:
  nginx/1.27.5`.
- **Impacto:** en una LAN sin TLS, el JWT y los datos viajan en claro; un XSS lee el token de
  `sessionStorage`; las cookies `Secure` no protegen (no se almacenan) y no hay defensa en
  profundidad por cookie.
- **Recomendación:** que `install.sh`/runbook exijan un proxy TLS (Caddy/nginx) delante o al menos
  avisen; emitir `Secure` solo cuando la URL pública sea `https:` (o `COOKIE_SECURE`); considerar
  CSP; migrar a cookie HttpOnly como autenticación primaria (cambio de arquitectura, no se aplica).
  `runbook-onpremise.md` ya recomienda TLS; el cambio es de instalador/documentación y de contrato
  de cookies.

### P2 — hallazgos medios

- **P2-01 `/metrics` y `/api/metrics` públicos; `/api-json` y `/api-docs` públicos.**
  Vivo: UAT `GET /metrics` 200 / 16.833 B (`tenant="1"`, método/estado/ruta, memoria/CPU);
  on-premise `GET /api/metrics` 200 / 10.544 B a través de nginx; `/api-json` 1.172.539 B y
  `/api-docs` 200 en ambos. Impacto: reconocimiento (superficie, tenants, tráfico, versiones);
  `api-json` es el contrato y lo usa la verificación de despliegue. Recomendación: mover `/metrics` a
  loopback/token/red interna (on-premise: bloquear `/api/metrics` en nginx); decidir si `/api-json`
  se publica en producción (o solo con token/red interna). Evidencia: `uat/metrics-unauth.txt`,
  `onprem/api-metrics.txt`, `uat/api-json-unauth.json`.
- **P2-02 Webhook de billing sin firma.** `POST /billing/webhook/:provider` público, sin
  autenticación ni firma; `provider` solo se registra; `providerSubscriptionId` se busca y actualiza
  estado/periodo importe/moneda. `GET /billing/status` lo devuelve a `billing:view` (USER lo tiene);
  en UAT hoy `providerSubscriptionId: null` (`uat/billing-status-user.json`). Impacto: un USER con
  `billing:view` (o cualquiera que conozca el id) puede activar/renovar/cancelar la suscripción;
  `SubscriptionGuard` condiciona la operación. Recomendación: firma HMAC sobre cuerpo crudo con
  secreto por proveedor (y `rawBody: true`), o deshabilitar el webhook si no hay secreto; validar
  `provider`; minimizar el id en la respuesta. No se aplica: cambia contrato con el partner (no hay
  partner configurado hoy).
- **P2-03 Logout no revoca el JWT.** `POST /auth/logout` público solo limpia cookies; el token
  reusado sigue 200 (`uat/after-logout-me.json`). `sessionVersion` es por usuario: revocar una sesión
  cierra todas. Mitigación: expiración 24 h; el frontend borra `sessionStorage`; para revocar de
  verdad está `POST /users/me/revoke-session` (ahora disponible para USER). Recomendación: llamar a
  `revoke-session` en el logout del cliente o aceptar el riesgo; denylist por `jti` si se necesita
  revocación por dispositivo.
- **P2-04 Secreto JWT local débil y sin validación de longitud.** `.env` de UAT: 15 caracteres, 11
  distintos; `validateEnv` solo comprueba presencia; fallbacks `dev_secret` en `auth.module.ts:29`,
  `storefront.module.ts:55`, `jwt.strategy.ts:80` (producción lanza antes). On-premise: 64 hex
  (correcto). Superadmin: bcrypt coste 10. Recomendación: exigir ≥ 32 bytes en producción/UAT, rotar
  UAT, eliminar fallbacks o hacerlos fallar también en `NODE_ENV=test` salvo `JWT_SECRET` explícito.
- **P2-05 Dependencias.** `npm audit --omit=dev` (2026-12-14): **backend** 11 (1 critical, 8 high,
  2 moderate): `cross-spawn` critical (inyección de comandos en **Windows** al spawnear `.bat`;
  entra por `prisma`/`@prisma/dev` y por `eslint`/`jest`; la imagen on-premise es Linux, pero el
  `node_modules` completo y el CLI `prisma` van en runtime); `@nestjs/platform-express`/`multer`
  (DoS por `fileFilter` asíncrono), `body-parser` (DoS por bytes tras cuerpo comprimido), `prisma`/
  `@prisma/config`/`deepmerge-ts`/`effect`/`mysql2` (toolchain Prisma; fix disponible 7.10.1).
  **frontend** 6 (1 critical, 3 high, 2 moderate): `proxy-addr` critical (IP spoofing por IPv4-mapped
  IPv6 en `trust proxy`, vía `express` del SSR/`webpack-dev-server`), `body-parser` DoS, `source-map-js`
  DoS, `zod` memoria. Full: backend 38 (29 moderate), frontend 58 (5 critical, 21 high; casi todo
  dev). **No se actualizó nada** (el encargo pide no hacer actualizaciones masivas y valorar
  explotabilidad): recomendación de subir `prisma` a 7.10.1, `@nestjs/platform-express`/`multer` y
  `body-parser`, y revisar `express`/`proxy-addr` del frontend; validar en CI con `npm audit
  --omit=dev` y una allowlist. Evidencia: `deps/*.json`, `npm ls`.
- **P2-06 CSV injection.** `refundsToCsv` (`incoming-payments/refund-report-csv.util.ts:36`) y
  `_practicedToCsv` (`withholding-reports.service.ts:1847`) solo entrecomillan `"`/`;`/salto; un
  valor que empiece por `= + - @` (nombre de socio, referencia, razón social) se evalúa en Excel.
  Recomendación: prefijar `'` o espacio a celdas con esos inicios (y test de exportación).
- **P2-07 ACL de `.env`/backups en Windows y dumps sin cifrar.** `deploy/on-premise/.env` (JWT,
  `POSTGRES_PASSWORD`) y `backups/*.dump` (1,6 MB cada uno, hashes de contraseñas) tienen
  `NT AUTHORITY\Usuarios autenticados: Modify` y `BUILTIN\Usuarios: Read` en este host Windows;
  `install.sh` hace `chmod 600` (Linux). En git están ignorados. Recomendación: ACL por usuario del
  servicio en Windows, cifrado de dumps/almacenamiento fuera del host, rotación de secretos si el
  host se comparte; no hay endpoint de descarga (correcto).
- **P2-08 Docker.** Backend como `root` (`uid=0` verificado), `node_modules` completo con
  devDependencies y CLI de Prisma; sin `USER node`, `cap_drop`, `read_only`, `no-new-privileges`;
  nginx master root; frontend publica `0.0.0.0:4300`. Mitigaciones actuales: backend/db en
  `127.0.0.1`, red interna. Recomendación: usuario no root, `npm prune --omit=dev` (si se separa la
  migración), `cap_drop: ALL`, `read_only` + tmpfs, healthchecks ya presentes.
- **P2-09 23 `@Body()` con tipo literal sin DTO.** El `ValidationPipe` global no valida esos
  cuerpos (no hay metadato de clase; `forbidNonWhitelisted` no aplica). Se revisó el caso de
  `PUT /permissions` (era uno; ahora valida) y `billing/webhook` (parseo manual); el resto son listas
  de ids/objetos acotados que los servicios revalidan, pero es deuda: un campo extra no se rechaza y
  el tipado no protege en runtime. Recomendación: DTOs con `class-validator` en esos 23 handlers.
- **P2-10 Sin CSP ni `Permissions-Policy`.** Backend, nginx y `vercel.json` no declaran CSP; tampoco
  HSTS en nginx/Vercel; `Server: nginx/1.27.5`. `X-Powered-By` sí está apagado (gate verde). Con el
  token en `sessionStorage`, una CSP estricta es la defensa natural ante XSS. Recomendación: CSP con
  hashes/nonces para Angular (o al menos `default-src 'self'`), `Permissions-Policy`, HSTS en el
  borde TLS; headers de Vercel por `headers[]`.

### P3 — endurecimiento y deuda

- **P3-01 Superadmin:** token con el mismo `JWT_SECRET`, sin `sessionVersion` ni revocación,
  expiración 24 h, `/super-admin/auth/login` devuelve 201; comparación de `username` con `!==` antes
  del bcrypt (diferencia de tiempo para descubrir el usuario; el rate limit 5/min lo mitiga); bcrypt
  coste 10. Recomendación: expiración corta, revocación/rotación, coste 12, comparación constante.
- **P3-02 `JWT_SECRET` fallbacks** (`dev_secret`/`dev_secret_NOT_FOR_PRODUCTION`) siguen en el
  código; `validateEnv` los tapa en producción, pero un despliegue con `JWT_SECRET` vacío en no-prod
  firma con secreto conocido. Recomendación: un único helper, fallar también en `test` salvo
  variable explícita.
- **P3-03 Credenciales de ejemplo en herramientas versionadas:** `prisma/seed-min.ts`,
  `run_discount_circuits.py`, `perf/config.ts`, `load-tests/k6/config.js` (default `admin123`).
  Recomendación: exigir variable de entorno (sin default) en scripts de carga/seed.
- **P3-04 `admin/backup`:** devuelve `filePath` absoluto (solo superadmin) y ejecuta el script con
  todo el `process.env`; el archivo no se sirve por HTTP. Recomendación: devolver solo `fileName` y
  pasar un entorno mínimo al hijo.
- **P3-05 SSE con token en query:** se mantiene en `/price-lists/events/default`; los logs de acceso
  pueden capturarlo. Recomendación: ticket efímero de un solo uso o `fetch` streaming con Bearer.
- **P3-06 `query-manager`:** un no-admin puede crear/editar consultas guardadas con `sql` (inertes
  porque `runSql` exige `*:*`); el catálogo publica `sqlMode` con `tenantCount`. Recomendación:
  rechazar `sql` en create/update sin `*:*`.
- **P3-07** `Server: nginx/1.27.5`; headers de seguridad duplicados en `/api`; `GET /items?limit=abc`
  se ignora silenciosamente (200) en vez de 400; `/tenants/active` público (por diseño);
  `GET /health` público (por diseño); `GET /api-docs` 404 en UAT, 200 en on-premise.

---

## 4. Fixes aplicados

Commits en `backend-erp` (rama `main`, base `bf31d9db`); **sin cambios en `erp-frontend`** (no había
defecto de seguridad propio que corregir en este alcance; la evidencia se copia a
`erp-frontend/test-results/seguridad/`, ignorada por git).

| Commit | Título | Archivos clave | Rojo → verde |
|---|---|---|---|
| `ceb9178f` | `fix(security): cierra la escalada USER->ADMIN por la configuracion de permisos` | `auth/permissions.service.ts`, `permissions.controller.ts`, `permissions.service.spec.ts`, `test/security-permissions-escalation.e2e-spec.ts` | 5/5 rojo → 5/5 verde; unit 15/15 |
| `2151d1ac` | `fix(security): el token de sesion por query solo se acepta en el stream SSE` | `auth/jwt.strategy.ts`, `tenants/tenant.middleware.ts`, `jwt.strategy.spec.ts`, `test/auth-session.e2e-spec.ts` | 1 fallo → 5/5; unit 5/5 |
| `922cdf55` | `fix(security): invalida sesiones al cambiar la contrasena y aplica el rol vigente de la base` | `auth/jwt.strategy.ts`, `users/users.controller.ts`, `users/users.service.ts`, `tenants/tenant.service.ts`, `jwt.strategy.spec.ts`, `test/security-session-revocation.e2e-spec.ts` | 7/7 rojo → 7/7 verde; unit 18/18 |
| `485feda1` | `fix(security): impide SSRF por el logo del emisor en los PDF` | `common/pdf/document-pdf.util.ts`, `document-pdf.util.spec.ts` | 5/5 rojo → 5/5 verde |
| `8bdb3f7d` | `fix(security): endurece el SQL directo del Query Manager (RBAC, READ ONLY real y tope)` | `query-manager/sql-guard.util.ts`, `query-manager.service.ts`, `query-manager.controller.ts` + specs | 4 fallos → 0; unit 53; E2E 5/5 |
| `0505f1df` | `style(test): prettier en la spec de revocacion de sesiones` | solo formato | `lint:ci` 0/0 |
| `4d14da7c` | `test(security): quita la cita T530 sin marca de la spec de sesiones (audit:fixtures)` | comentario de spec | `audit:fixtures:check` verde |
| `9f7f924a` | `fix(gates): permissions-coverage reconoce @AuthenticatedOnly (self-service de /users/me)` | `auth/permissions-coverage.spec.ts` | 5/5 (antes 3 handlers `me/*` denunciados) |
| `5c069be5` / `998e09ee` | `docs(security): CHANGELOG …` + ajuste del CHANGELOG | `CHANGELOG.md` | — |

**Gates (backend):**

- `npm run typecheck:all` → **0 errores** (`gates/typecheck-all.log`).
- `npm run lint:ci` → **0 errores / 0 avisos** tras `0505f1df` (`gates/lint-ci.log`; primera pasada
  detectó 2 `prettier/prettier` en la spec nueva de test, que `lint-staged` no cubre).
- `audit:security-headers` → **VERDE** (0 hallazgos); `audit:tenant-isolation:check` → **VERDE**
  (0 sin filtro); `audit:suppressions:check` → **VERDE** (0 directivas nuevas);
  `audit:fixtures:check` → **VERDE**; `gate:rapido` → 2/3 y falló solo `fixtures` por la cita T530,
  corregida en `4d14da7c` (después: `fixtures` verde).
- **Regresión E2E:** `security-isolation-multitenant`, `auth-effective-permissions`,
  `warehouse-restriction`, `billing` → **4 suites / 30 tests verdes** (`gates/e2e-regression.log`).
- **`pre-push` completo** (21 auditorías + `typecheck:all` + `lint:ci` + suite): primer intento
  **4637 pasan / 1 falla** (`permissions-coverage`: el parser no leía `@AuthenticatedOnly` aunque su
  docstring decía que sí y denunciaba los tres handlers `me/*` del self-service; el resto —21
  auditorías, typecheck, lint y 4637 tests— verde). Corregido en `9f7f924a` con caso propio; segundo
  intento: **379 suites / 4639 tests verdes**, 21 auditorías + typecheck + lint verdes; `origin` y
  `deploy` actualizados a `998e09ee` (el segundo espejo omitió la suite por sello de contenido);
  `ls-remote` de ambos = `998e09ee`. Logs: `gates/push-backend-origin.log` (fallo),
  `gates/push-backend-origin-2.log` y `gates/push-backend-deploy-2.log` (verde),
  `gates/permissions-coverage-postfix.log`.
- **Despliegue Railway:** el push a `deploy` se completó; la verificación por medición contra
  `https://backend-erp-production-5c3b.up.railway.app` **no es posible**: `/health` responde **404
  `Application not found`** (`verificacion/railway-health.json`), es decir el proyecto/dominio de
  producción documentado en el CHANGELOG ya no existe o no está servido en esa URL. No se pudo
  confirmar la build desplegada ni el entorno de producción (variables, TLS, `TRUST_PROXY`); se
  declara como límite. El estado de la app en Railway debe confirmarlo el lead en el panel.

**No aplicado (declarado):** política de contraseñas/forzado de cambio (P1-05), recorte amplio del
default USER (P1-06), TLS/cookies en on-premise (P1-07), webhook de billing con HMAC (P2-02),
actualización de dependencias (P2-05), CSP/HSTS en Vercel/nginx (P2-10), DTOs de los 23 `@Body`
(P2-09), neutralización CSV (P2-06). Todos con repro/impacto/recomendación arriba.

---

## 5. Decisiones y riesgos aceptados

1. **`settings:edit` fuera del rol USER** (`ceb9178f`): el rol base queda con `settings:view`; editar
   la configuración (monedas, zona horaria, perfil fiscal, logo, política de crédito) exige ADMIN o
   un `AccessRole` con `settings:edit`. Es la decisión de mínimo privilegio para una configuración de
   empresa; si algún flujo de demo necesita que un vendedor edite ajustes, se le concede por rol.
2. **No se recorta el resto del default USER** (P1-06): decisión de producto pendiente; el encargo
   pide no cambiar contrato sin declararlo y la matriz de permisos de UAT depende de ello.
3. **No se actualizan dependencias** (P2-05): se declaran vulnerabilidades y rutas; la explotabilidad
   real es limitada (cross-spawn Windows-only; DoS por body/multer requiere autenticación o límites;
   proxy-addr en el SSR del frontend, no en el despliegue CSR de Vercel). Se recomienda subir Prisma y
   Nest/multer/body-parser en un incremento propio con gates.
4. **`/api-json` y `/api-docs` siguen públicos** (P2-01): el procedimiento de verificación de
   despliegue y on-premise los usan; el spec no contiene secretos. Se recomienda red interna/token
   para `/metrics` y decidir `/api-json` en producción.
5. **JWT stateless de 24 h, sin denylist**: logout limpia cookies/cliente; `sessionVersion` revoca
   todas las sesiones del usuario (cambio/reset de contraseña, rol/estado, revoke-session). Se acepta
   la ventana de 24 h y la revocación por usuario (no por dispositivo); el SSE conserva `?token=`.
6. **SSRF:** queda la ventana de DNS rebinding (lookup → conexión) declarada; no se fijó la IP en el
   conector.
7. **On-premise sin TLS incluido:** el paquete recomienda un proxy TLS del cliente; se declara el
   riesgo de HTTP por defecto y las cookies `Secure` descartadas (el Bearer sigue funcionando).
8. **`admin/admin123` y `superadmin/superadmin123`** se mantienen para demo/UAT; no se rotan aquí
   porque cambiar credenciales/entorno sin coordinar rompe la UAT y el runbook; se deja P1-05.
9. **`erp-frontend` sin cambios**: el frontend no es el origen de los hallazgos explotables (la
   escalada, SSRF, SQL, sesiones y token-query se cierran en backend); la evidencia de UI (perfil,
   permisos) se limita a lo que el backend expone. No hay push del frontend.
10. **`erp_test`:** las suites nuevas crean y borran sus tenants/usuarios; quedan 4 usuarios
    `seg-*` de `test-tenant-*` que pertenecen a `security-isolation-multitenant` (no a este lote);
    no se limpiaron datos ajenos.

---

## 6. Lo que NO se probó (limitaciones)

- Pentest externo, fuzzing, pruebas de intrusión con herramientas (Burp/ZAP/nuclei), revisión manual
  de todos los ~900 ficheros de `src/`; la revisión fue dirigida por riesgo y por los huecos que las
  auditorías y suites existentes no cubren.
- TLS real (certificados, HSTS preload, redirección 80→443), WAF, DDoS/DoS sostenido, límites de
  conexión; el rate limit se midió con 6 peticiones, no con carga distribuida.
- Explotación de dependencias (PoC de `cross-spawn`/`proxy-addr`/`multer`), escaneo de imagen Docker
  (Trivy/Grype), cadena de suministro (SBOM), integridad de `package-lock`.
- Historial completo de git con escáner de secretos (gitleaks/trufflehog): solo `git grep` de
  literales y `.env` versionados.
- XSS exhaustivo de las 100+ pantallas Angular y de la tienda; solo se revisaron los sinks
  `innerHTML`/`bypassSecurityTrust*`/`dangerouslySetInnerHTML` y la ayuda; sin CSP.
- Inyección en cada endpoint (se revisó SQL crudo + auditoría estática + query-manager); no se probó
  SSTI/NoSQL/deserialización (no hay superficies identificadas), ni path traversal en R2/imports con
  ficheros reales; no se subió un `.xlsx` malicioso ni un CSV con fórmulas a Excel.
- IDOR exhaustivo de los ~600 endpoints: se cubrió la matriz existente + `users`, `audit-logs`,
  `search`, `reports`, `billing`, `admin`, `query-manager`, `media`; el resto se apoya en
  `audit:tenant-isolation` (0 sin filtro) y la matriz E2E (15/15).
- Lógica de negocio/fraude (precios, descuentos, crédito, anulaciones), concurrencia, idempotencia.
- Logs de producción/PII, exportaciones a R2/backups, restauración de backups, SAP, correo, tienda
  storefront (repo raíz, no es el objetivo), POS/móvil, `erp_db`/`erp_uat2` a nivel SQL (solo
  fingerprints de lectura y API read-only de UAT).
- Entorno de Railway (variables, `TRUST_PROXY`, secretos de producción, TLS, dominio); UAT es local
  con `NODE_ENV` no-producción (por eso no lleva HSTS/`Secure`).
- Un 500 provocado (no se forzó un fallo interno para ver si el filtro global filtra stack); sí se
  probaron 400/401/403/404 y JSON malformado, sin stack ni SQL.
- RLS/roles de PostgreSQL, permisos del usuario de BD, seguridad de la red del host, backups del
  host; Windows ACL solo se inspeccionó en `deploy/on-premise`.

---

## 7. Estado de servicios, espejos y limpieza

### 7.1 Servicios y datos (cierre)

- **Vivos y sanos:** `:3000` UAT (`/health` 200, `prisma/memory/disk` up), `:4200` (200), `:4300`
  on-premise (`/health` 200 vía nginx, `/healthz` 200, `:3200` 200), `:55432` PostgreSQL de
  `erp-onprem`. `docker ps`: `erp-onprem-{frontend,backend,db}-1` **healthy**; `:3000`/`:4200` no se
  reiniciaron (mismo PID 5968/25596).
- **`erp_db` (lectura):** Tenant 2 · User 2 · Partner 6 · Item 123 · SaleInvoice 33 ·
  PurchaseInvoice 8 · Stock 212 · StockMovement 23 · Batch 0 · SerialNumber 0; `User.maxUpdatedAt`
  2026-12-12T16:52:27Z, `Tenant.maxUpdatedAt` 2026-12-06T01:09:20Z — **sin cambios**.
- **`erp_uat2` (lectura):** Tenant 2 · User 4 · Partner 6 · Item 10 · SaleInvoice 9 ·
  PurchaseInvoice 16 · Stock 22 · StockMovement 64 · Batch 3 · SerialNumber 2. Los únicos efectos de
  esta revisión son `User.lastActivityAt/updatedAt` de los logins de sonda (`vendedor1`
  22:36:54Z, `admin` 22:32:55Z; la lectura con `pg` de columnas `timestamp` sin zona muestra +4 h
  respecto al reloj del host, coherente con el `Date` de las respuestas). **Observación:** al cierre,
  `User.maxUpdatedAt` es 23:26:16Z y `Tenant` id 2 (`cliente-a`) tiene `updatedAt` 18:58:10Z
  (14:58 local), ambos posteriores a nuestras sondas y **no atribuibles a esta revisión** (no se hizo
  `PUT /settings`, `company-profile`, `plan-limits` ni escrituras; los únicos `POST` a UAT fueron
  login, logout y los 6 intentos fallidos de rate limit); se reporta para que el lead lo cruce con
  otra sesión/proceso. `Tenant` id 1 `updatedAt` 14:25:21Z (anterior a la revisión).
- **`erp_test`:** sin tenants `seg-permisos-*`/`seg-sesion-*` (limpieza de las suites nuevas);
  quedan 4 usuarios `seg-*` del tenant `test-tenant-*` de `security-isolation-multitenant` (spec
  preexistente, no de este lote). `prepare-test-db` dejó el esquema en sync (117 migraciones).
- **`erp_onprem`:** contenedores sanos, sin reinicios; solo `GET`/1 login por nuestra parte; la
  carga de `carga-concurrencia` terminó y borró su `erp_k6`/`:3301` (confirmado por su mensaje);
  on-premise recibió de ambos 1 login (2 en total, ventanas separadas) y lecturas.

### 7.2 Git, commits y espejos

- `backend-erp`: `main` con 10 commits sobre `bf31d9db`: `ceb9178f`, `2151d1ac`, `922cdf55`,
  `485feda1`, `8bdb3f7d`, `0505f1df`, `4d14da7c`, `5c069be5`, `9f7f924a`, `998e09ee` (CHANGELOG).
  Sin `--force`/`--no-verify`; hook `pre-commit` (lint-staged) y `pre-push` ejecutados;
  `core.hooksPath` presente (no worktree).
- **Push y espejos:** `origin` y `deploy` **ambos en `998e09ee`** (`git ls-remote … refs/heads/main`
  idéntico; local `HEAD` = `998e09ee`). El `pre-push` completo pasó en el segundo intento: 21
  auditorías + `typecheck:all` + `lint:ci` + **379 suites / 4639 tests**; el segundo espejo omitió la
  suite por sello de contenido. El primer intento falló solo por el gate `permissions-coverage`
  (parser de `@AuthenticatedOnly`, corregido en `9f7f924a`); evidencia en `gates/push-*.log`.
- **Producción en Railway:** `https://backend-erp-production-5c3b.up.railway.app/health` → **404
  `Application not found`**; no se pudo verificar la build desplegada (ver §4). El push a `deploy`
  (dispara el despliegue del espejo `josekilla3390`) sí se completó.
- `erp-frontend`: sin cambios de código; `origin/main` sigue en `7cf4e1d3`; no se hace push.
- Raíz: `docs/plans/informe-seguridad.md` **sin commitear**; evidencia copiada a
  `erp-frontend/test-results/seguridad/` (ignorada por git); sin temporales en el repo
  (`_tmp_*` eliminados).

### 7.3 Evidencia

- `%TEMP%\seguridad\uat\` — login/permisos/cookies/cabeceras/CORS/CSRF/token-query/logout/IDOR/
  tenant-guard/billing/metrics/api-json/api-docs.
- `%TEMP%\seguridad\onprem\` — cabeceras, exposición, login/cookies, `/api/metrics`,
  token-query, usuarios.
- `%TEMP%\seguridad\ratelimit\` — 6 intentos de login UAT, 6 de superadmin UAT, 6 por nginx con
  X-Forwarded-For falsificado.
- `%TEMP%\seguridad\fixes\` — rojo/verde de los 5 fixes + E2E de query-manager.
- `%TEMP%\seguridad\gates\` — typecheck, lint, gate:rapido, regresión E2E, push.
- `%TEMP%\seguridad\deps\` — auditorías npm (backend/frontend, omit-dev y full).
- `%TEMP%\seguridad\verificacion\` — fingerprints de `erp_db`/`erp_uat2`, errores 400/404,
  contenedor root; copia en `erp-frontend/test-results/seguridad/`.

---

## 8. Recomendaciones siguientes (priorizadas)

1. **P1-05:** rotar `superadmin` de UAT, contraseña aleatoria/forzada en on-premise, política de
   contraseña (≥ 10–12, complejidad) y bloqueo por cuenta.
2. **P1-06:** matriz mínima del rol USER + AccessRoles por defecto; alinear manual/UI.
3. **P1-07:** TLS obligatorio/recomendado en `install.sh`, cookies `Secure` condicionadas a HTTPS,
   CSP; evaluar cookie HttpOnly como autenticación primaria.
4. **P2-02:** firma HMAC del webhook de billing o deshabilitarlo si no hay secreto.
5. **P2-05:** actualización dirigida de Prisma/Nest/multer/body-parser/express y `npm audit` en CI.
6. **P2-01/P2-10:** `/metrics` y `/api-json` restringidos; CSP y `Permissions-Policy` en nginx/Vercel;
   HSTS en el borde.
7. **P2-06/P2-09:** neutralizar CSV y convertir los 23 `@Body` a DTOs.
8. **P3:** ticket SSE, `SESSION`/logout con revocación, coste bcrypt 12, eliminar credenciales de
   ejemplo de scripts, Docker no-root, backups cifrados/ACL.
