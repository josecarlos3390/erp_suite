# Informe de carga y concurrencia — ERP Suite (capacidad para 2 clientes)

**Fecha:** 2026-12-14, 14:29–15:04 (America/La_Paz, UTC-4)
**Alcance:** medición de rendimiento y concurrencia reales del backend local (`backend-erp`, HEAD **`bf31d9db`**, el `dist` preexistente) sobre una base descartable `erp_k6` y un backend efímero en `:3301`; sonda read-only al stack on-premise (`erp-onprem`, `:4300`/`:3200`).
**Nota de versión:** al cierre de la medición (15:04:31), otro agente movió `backend-erp/main` a **`8bdb3f7d`** (`fix(security): endurece el SQL directo del Query Manager…`), posterior a nuestras corridas y no incluido en el `dist` usado. **Todo lo medido corresponde a `bf31d9db`.**
**Fuera de alcance / no tocado:** `erp_db`, `erp_uat2`, `erp-onprem`, `:3000`, `:4200`, `:4300`, `:3100` (no se reiniciaron ni se reseteó ninguna base). `erp_k6` se creó con `db:recreate` y se eliminó al terminar.
**Estado:** informe sin commitear (lo hará el root). No se modificó código de producto ni de los arneses. Evidencia en `%TEMP%\carga\` y copia en `erp-frontend\test-results\carga\` (73 archivos, 1,48 MB).

---

## 0. Resumen ejecutivo

1. **Carga (`k6` small, 5 VUs):** todos los escenarios terminaron con **0 % de errores HTTP**, **100 % de checks** y **0 fugas entre tenants**. Se incumplió el SLA de latencia documentado en `sale-invoice-load`: **p95 = 1,72 s** (umbral 1,5 s; en una repetición 1,61 s); p99 = 2,18 s (< 3 s). El resto de umbrales k6 pasó. `npm run perf:k6` sale con exit 1 **solo** por ese p95.
2. **Carga (`autocannon`, `npm run perf`):** venta **4,34 req/s** con p50 954 ms / p99 3.163 ms (SLA p99 2 s ✗); compra 8,34 req/s (p99 1,44 s ✓); traspaso 10,07 req/s (p99 1,23 s ✓); kardex 48,4 req/s (p99 211 ms ✓); aislamiento con 2 tenants × 5 conexiones p99 6.665 s / 3,133 ms (SLA 3 s ✗). El escenario `bulk-import` de `perf` es un **falso verde**: 201 con `created: 0` (todas las filas inválidas), no importó nada.
3. **Concurrencia e invariantes (lo importante):** de 10 escenarios, **7 cumplen** (sobreventa de stock, doble confirmación de F. Venta, dos salidas de la misma serie, dos salidas del mismo lote, dos entregas de la misma F. Reserva, cobros concurrentes `POST /incoming-payments`, numeración de series) y **3 rompen invariantes**:
   - **P0 — doble confirmación de F. Compra** (`POST /purchase-invoices/:id/confirm` ×2 en paralelo): ambos 201; **2 asientos** (`ASI-000411`, `ASI-000412`), **2 movimientos**, stock **+10 en vez de +5** (FCP-133, item 5). Reproducido dos veces (también FCP-2 / `ASI-000305-306`).
   - **P1 — doble confirmación de salida de mercadería** (`POST /stock-exits/:id/confirm` ×2): ambos 201; 2 movimientos `MANUAL_OUT` (qty 4 en vez de 2), stock 10→6 en vez de 10→8, 2 asientos (`ASI-000444-445`).
   - **P1 — aplicaciones concurrentes de saldo a favor** (`POST /incoming-payments/apply-balance` ×2 de 80 sobre factura de 100): ambos 201; **2 reconciliaciones por 160** sobre una factura de 100; la factura queda `paidAmount=80 / balanceDue=20` y el saldo a favor del socio baja 80 (120 en vez de 40). Sobre-aplicación + lost update.
   - No se corrigieron: el encargo pedía reportar; los tres requieren candado + re-validación dentro de la transacción y pruebas de concurrencia (no es un “fix trivial”).
4. **Cuellos de botella medidos:** (a) **fila caliente de `DocumentSeries`**: 221/221 esperas de lock observadas en `UPDATE "DocumentSeries" SET "nextNumber" = "nextNumber" + 1`, con hasta **5,27 s** de espera; es el principal serializador de la facturación concurrente; (b) **amplificación de escrituras/consultas por request** (`User.lastActivityAt` se actualiza en cada request: 3.919 updates para ~3.746 requests en k6; ≈26,6 transacciones SQL por request), `Warehouse`/`User`/`Partner`/`ItemGroup`/`ItemWarehouseAccount` con decenas de miles de `seq_scan` sobre tablas de 3–157 filas; (c) **pool Prisma de 50** conexiones (pico observado 57 conexiones a `erp_k6`, 31 idle retenidas); (d) **kardex** con ~22 relaciones incluidas (≈31 transacciones SQL por request); (e) **import masivo de stock** serializado por advisory lock: 200 filas ≈ 25–35 s por import.
5. **Veredicto de capacidad para 2 clientes: CONDICIONAL / MARGINAL.** Con 2 clientes y operación normal (hasta ~5 usuarios concurrentes totales, sin ráfagas de facturación) el sistema responde con 0 errores, lectura holgada (kardex p95 99–126 ms; listas 12–35 ms) y throughput muy por encima de una operación de 2 empresas. **No está validado** para 6–10 escritores concurrentes ni para ráfagas: con 10 conexiones de facturación (2 tenants × 5, mismo partner/ítem) el p99 fue 3,1–6,7 s y ya con 5 VUs el SLA p95 de venta del repo (1,5 s) se incumple. Antes de dar por bueno 2 clientes en producción hay que corregir los 3 hallazgos de integridad y la serialización de `DocumentSeries`, y repetir `small`/`large` en hardware dedicado.
6. **On-premise (read-only):** login por nginx 201 en 178 ms (1 muestra); lecturas 200 con p50 4,8–17,2 ms (proxy) / 4,4–15,9 ms (directo); el proxy nginx suma **0–1,3 ms** en p50. No se creó ni modificó ningún documento; la única huella que cambia es `User.updatedAt` por `lastActivityAt` (efecto del login/GETs).

---

## (a) Entorno y metodología

### Entorno

| Elemento | Valor |
|---|---|
| Host | Windows 11 Pro 10.0.26300, `GIRSRZSISLJD` |
| CPU / RAM | Intel Core i7-1365U, 10 núcleos / 12 lógicos; 31,66 GB (11,49 GB libres al inicio) |
| Backend | `backend-erp` HEAD **`bf31d9db`** (rama `main`, 2026-12-14 13:33 -0400), `dist/` ya existente (build 13:45) |
| Node backend | `C:\Program Files\nodejs\node.exe` **v24.14.0** (el repo fija `.nvmrc` 24.21.0; los orquestadores k6/perf y `db:recreate` se lanzaron con el Node del repo **v24.21.0** — ver limitaciones) |
| PostgreSQL | 18.3 x86_64 Windows local, puerto 5432; `max_connections=100`, `shared_buffers=128 MB` (16384 páginas), `effective_cache_size=4 GB`, `work_mem=4 MB`, `synchronous_commit=on`, `fsync=on`, `log_min_duration_statement=-1` (sin log de lentas), `track_activity_query_size` por defecto, `pg_stat_statements` **no preinstalado** |
| Base de prueba | `erp_k6`, creada con `DATABASE_URL=…/erp_k6 npm run db:recreate` (reset + push + SQL manuales + seed + `opening:apply`: 192 pares · 3.085 u · importe 4.123.965 · asiento `ASI-000001`). Tamaño 36 MB |
| Backend efímero | `PORT=3301 DATABASE_URL=…/erp_k6 node dist/main.js`; `NODE_ENV` sin definir (Prisma solo warn/error) |
| Throttle de prueba | `THROTTLE_LIMIT_SHARED=100000`, `THROTTLE_LIMIT_DEDICATED=100000` (override explícito; `.env` ya traía 20000). `THROTTLE_LIMIT_PUBLIC` por defecto (60/min). **El login conserva el límite de producto 5/min/IP** (`@Throttle` en `auth.controller.ts:53`), verificado aparte |
| Pool Prisma | `PRISMA_POOL_OPTIONS = { max: 50, connectionTimeoutMillis: 5000, idleTimeoutMillis: 300000 }` en `src/prisma/prisma-client.factory.ts` (Prisma 7 + `@prisma/adapter-pg`; `connection_limit` de la URL no aplica). Pico observado: **57 conexiones** a `erp_k6` = pool backend hasta 50 + Prisma del orquestador (≤6) + `psql` del muestreador (1). Tras k6 quedaron **31 conexiones idle** retenidas por el backend |
| Servicios vivos durante la prueba | `:3000` (UAT, `erp_uat2`), `:4200` (frontend dev), Docker `erp-onprem` (`:4300` nginx, `:3200` backend, `:55432` db), otros procesos/agentes. **No es un host dedicado**: los números son una cota inferior y tienen ruido de vecinos |
| Otros agentes | `backend-erp` apareció con cambios sin commitear en `src/query-manager/*` durante la ventana; al cierre (15:04:31) otro agente los commiteó como `8bdb3f7d` (no son de este trabajo; no se tocaron y no entraron en el `dist` medido). `erp_uat2`/`:3000` tuvieron actividad ajena (ver huellas) |

### Herramientas y ejecución

1. **k6 (`load-tests/k6`, perfil `small`)** — orquestador `npm run perf:k6`:
   `PERF_BASE_URL=http://127.0.0.1:3301 DATABASE_URL=…/erp_k6 K6_PROFILE=small K6_LATENCY_MODE=enforce npm run perf:k6`.
   Escenarios: `sale-invoice-smoke`, `sale-invoice-load` (5 VUs, 30 s), `kardex-report` (5 VUs), `bulk-import-concurrency` (`/items/bulk-import-stock`, 5 VUs, 200 filas/VU), `multitenant-isolation` (2 tenants). El orquestador resetea el tenant `default` y crea/destruye tenants dedicados; **solo contra `erp_k6`**.
   - El resumen de k6 imprime `avg/min/med/max/p(90)/p(95)`; **no imprime p99** por defecto. Para `sale-invoice-load` y `kardex-report` se repitieron individualmente con `--summary-trend-stats 'avg,min,med,max,p(50),p(90),p(95),p(99)'`.
   - El kardex del orquestador usa `K6_ITEM_ID = saleItemId` (ítem 22, servicio, **0 movimientos**). Se repitió el kardex con el ítem 4 (**20 movimientos**, de la prueba de numeración) para medir un kardex poblado; se declara.
2. **autocannon (`perf/`, `npm run perf`)** — perfil documentado: 5 conexiones / 15 s por escenario; `bulk-import` 2 conexiones / 30 s; `multitenant-isolation` 2 tenants × 5 conexiones / 15 s; `login` 1 conexión / 5 requests. SLA del repo: p99 < 2.000 ms (venta/resto), p99 < 30.000 ms (bulk), p99 < 3.000 ms (aislamiento), error rate < 1 %.
3. **Mediciones suplementarias (scripts propios en `%TEMP%\carga\scripts\`, copiados a evidencia):**
   - `autocannon-extra.cjs`: mismos payloads/headers que `perf/helpers.ts` (más `X-Forwarded-For`), 5 conexiones / 15 s, **captura p95 y los códigos HTTP** (el histrograma de autocannon solo registra 2xx y `errors` solo errores de red). Escenarios: venta, compra, traspaso.
   - `login-probe.cjs`: 20 logins secuenciales desde IPs simuladas distintas (`X-Forwarded-For`, con `TRUST_PROXY=1`) + 7 intentos desde la misma IP. El backend se reinició con `TRUST_PROXY=1` solo para esta sonda (el resto de las corridas fue sin `TRUST_PROXY`, como en local; ver limitaciones).
   - `onprem-probe.cjs`: sonda read-only on-premise (1 login + 160 GETs intercalados proxy/directo).
   - `sampler.ps1`: cada ~4 s (2 s + costo de 4 `psql`) muestrea CPU del proceso backend (`TotalProcessorTime`), working set/privado, conexiones/activas/esperas a `erp_k6`, y `pg_stat_database` (`xact_commit/rollback`, `blks_read/hit`, `tup_returned/fetched`).
   - `qsampler.ps1` + `actividad.sql`: cada 400 ms captura consultas activas y locks no concedidos en `erp_k6`.
   - `invariantes.cjs`: pruebas de concurrencia reales (HTTP `Promise.all` + fixtures/verificación SQL) — ver sección (c).
4. **Evidencia cruda:** `%TEMP%\carga\logs\` (salidas k6/perf/autocannon/login/on-prem/backend), `%TEMP%\carga\results\` (JSON de invariantes, CSVs de muestreo, huellas, `pgstats-*.txt`, `actividad-perf.log`, `login-probe.json`, `onprem-probe.json`), `%TEMP%\carga\scripts\` (reproducible). Copia íntegra en `erp-frontend\test-results\carga\`.

### Tamaño de la evidencia y trazabilidad

- `invariantes.json` (consolidado, 10 escenarios, 11 invariantes FAIL), `inv-*.json` (corridas individuales), `autocannon-extra.json`, `login-probe.json`, `onprem-probe.json`, `sampler-k6.csv`, `sampler-perf.csv`, `actividad-perf.log`, `pgstats-after-k6.txt`, `pgstats-final.txt`, `huella-*.txt`, `onprem-pg-settings.txt`.
- Logs: `k6-small.log`, `k6-sale-p99.log`, `k6-kardex-p99.log`, `perf.log`, `autocannon-extra.log`, `login-probe.log`, `onprem-probe.log`, `local-read-probe.log`, `bulk-probe.log`, `invariantes-all.log`, `backend-3301-load.log`, `backend-3301-trust.log`, `db-recreate.log`.
- Comandos de reproducción: ver Anexo.

---

## (b) Resultados por escenario

### B.1 k6 — perfil `small` (corrida principal, 14:40–14:45; 281,9 s totales; exit 1 por el p95 de venta)

Todos con `checks` 100 % y `http_req_failed` 0 %. `p50 = med` de k6. `p99` solo se imprime en las repeticiones con `--summary-trend-stats`.

| Escenario | VUs / carga | Requests | Throughput | p50 | p95 | p99 | Errores | Duración | SLA repo | Veredicto |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| `sale-invoice-smoke` | 1 VU, 5 iters | 6 (5 facturas + login) | 2,40 req/s | 276 ms | 694 ms | n/d (5 muestras) | 0 % (12/12 checks) | ~2 s | p95<1,5 s, p99<3 s | ✓ |
| `sale-invoice-load` | 5 VUs, 30 s (+ramp 10+10) | 234 | **4,62 req/s** | 811 ms | **1,72 s** | 2,18 s (repetición) | 0 % (468/468) | 50 s | p95<1,5 s / p99<3 s | **✗ p95** (1,72 s > 1,5 s) |
| `kardex-report` (ítem 22, sin movimientos) | 5 VUs, 50 s | 3.208 | 63,53 req/s | 60,3 ms | 98,7 ms | n/d | 0 % (6.416/6.416) | 50 s | p95<2 s / p99<5 s | ✓ |
| `bulk-import-concurrency` (`/items/bulk-import-stock`) | 5 VUs, 200 filas/VU, safe mode | 12 (11 imports + login) | 0,159 req/s (0,146 imports/s) | 27,97 s | 34,33 s | ≥ umbral (p99<55 s exigido y ✓; no impreso) | 0 % (13/13); 11 completas + 1 interrumpida | 75,6 s (50 s + rampa de bajada) | p95<45 s / p99<55 s | ✓ |
| `multitenant-isolation` | 2 tenants, 5 VUs, 50 s | 286 (284 facturas + 2 login) | 5,62 req/s | 670,5 ms | 1,13 s | ≥ umbral (p99<5 s exigido y ✓; no impreso) | 0 % (286/286); A=123, B=161 facturas; **sin fuga** | 50 s | p95<2,5 s / p99<5 s | ✓ |

**Repeticiones con p99 (misma configuración, unos minutos después):**

| Escenario | Requests | Throughput | p50 | p90 | p95 | p99 | max | Errores | SLA |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `sale-invoice-load` (repetición) | 260 | **5,14 req/s** | 690 ms | 1,32 s | **1,61 s** | **2,18 s** | 3,91 s | 0 % (520/520) | p95 ✗ (1,61 s > 1,5 s); p99 ✓ (2,18 s < 3 s) |
| `kardex-report` (ítem 4, 20 movimientos) | 2.512 | **49,76 req/s** | 84,2 ms | 115,2 ms | **126,2 ms** | **167,9 ms** | 212,4 ms | 0 % (5.024/5.024) | ✓ |

Lectura: la venta manual con 5 VUs rinde **4,3–5,5 req/s** y **no** cumple el p95 de 1,5 s en este host (1,61–1,72 s); el p99 sí queda por debajo de 3 s (2,18 s). El kardex poblado va a ~50 req/s con p99 168 ms. El import de stock es el escenario más lento: ~25–35 s por archivo de 200 filas (serializado por advisory lock; ver (d)); aun así cumple sus umbrales y crea de verdad las 200 filas (2.200 `StockEntryItem` para 11 imports).

### B.2 autocannon — `npm run perf` (14:51:35–14:53:44; 129,4 s; exit 1 por p99 de venta y aislamiento)

`Errores` = `result.errors` de autocannon = **errores de red**; **no** cuenta respuestas non-2xx (los histogramas de latencia de autocannon solo registran 2xx). Ver *falso verde* de `bulk-import` y la nota de `login`.

| Escenario | Requests | Throughput | p50 | p99 | p99.9 | Errores (red) | Duración | SLA repo | Veredicto |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| `login` | 5 | 5 req/s | 158 ms | 195 ms | 195 ms | 0 | 1,02 s | — | ⚠️ ver nota (1 de los 5 sería 429, no contabilizado) |
| `sale-invoice` | 65 | **4,34 req/s** | 954 ms | **3.163 ms** | 3.163 ms | 0 | 15,07 s | p99<2.000 ms | **✗ p99** |
| `purchase-invoice` | 125 | **8,34 req/s** | 531 ms | 1.440 ms | 1.505 ms | 0 | 15,07 s | p99<2.000 ms | ✓ |
| `stock-transfer` | 151 | **10,07 req/s** | 441 ms | 1.226 ms | 1.424 ms | 0 | 15,10 s | p99<2.000 ms | ✓ |
| `kardex-report` (kardex ítem 2 + stock-valuation + item-profitability) | 726 | **48,4 req/s** | 89 ms | 211 ms | 3.738 ms | 0 | 15,09 s | p99<2.000 ms | ✓ |
| `bulk-import` (`/items/bulk-import`, 500 filas) | 569 | 18,97 req/s | 96 ms | 205 ms | 251 ms | 0 | 30,17 s | p99<30.000 ms | ⚠️ **falso verde**: 0 artículos creados (ver abajo) |
| `multitenant-isolation` (2 tenants × 5 conexiones) | 36 (result[0]; el otro tenant en paralelo) | 2,4 req/s (result[0]) | 1.626 ms | **6.665 ms** (el otro: 3.133 ms) | 6.665 ms | 0 | 15,06 s | p99<3.000 ms | **✗ p99** (ambos tenants); sin fuga |

**Notas de `perf`:**

- **`login`:** el orquestador hace 1 login (`defaultSession`) antes del escenario y el escenario hace 5 más desde la misma IP; con el límite de producto 5/min/IP el 6.º intento es 429. Autocannon no cuenta el 429 en `errors` ni en la latencia (solo registra 2xx). La medición válida del coste de login es `login-probe.cjs` (B.4): p50 141 ms, p95 191 ms, p99 479 ms, ~6,7 logins/s en serie, y 5×201 + 429 al 6.º desde la misma IP.
- **`bulk-import` (falso verde):** los 569 requests respondieron **201** pero con `{"created":0,"errors":[{"row":2,"message":"Combinación inválida: sold=true, purchased=true, inventoried=false"}, …]}` (sonda `bulk-probe.cjs`; el fixture de `perf/helpers.ts` genera `canBeSold=1, canBePurchased=1, canBeInventoried=0`, combinación rechazada fila a fila). En la ventana de `perf` se crearon **0 `Item`** (`q10/q11.sql`). El arnés lo reporta como “✓ 18,97 req/s, p99 205 ms, 0 errores” porque no valida `created > 0` ni los non-2xx. **No debe usarse como medida de importación de artículos.** El import masivo real medido es el de stock de k6 (B.1) y el de `/items/bulk-import` con un fixture válido queda pendiente.
- **`multitenant-isolation`:** el escenario de `perf` usa **un solo partner y un solo ítem por tenant** con 5 conexiones cada uno; por eso el p99 es pesimista (contención artificial en serie de documento, saldo de socio y lock de stock). El de k6, que reparte partner e ítem por VU, dio p95 1,13 s con 5 VUs. Ambos sin fugas: `leaked=false`; k6 A=123 / B=161 facturas.

### B.3 autocannon suplementario (`autocannon-extra.cjs`, 5 conexiones / 15 s; p95 + estados)

| Escenario | Requests | Throughput | p50 | p95 | p99 | max | Estados | Errores | Duración |
|---|---:|---:|---:|---:|---:|---:|---|---:|---:|
| `sale-invoice` | 83 | 5,54 req/s | 790,7 ms | **1.554,1 ms** | 2.150,1 ms | 2.150,1 ms | 83×201 | 0 | 15,07 s |
| `purchase-invoice` | 184 | 12,27 req/s | 356,7 ms | **825,8 ms** | 1.141,7 ms | 1.954,4 ms | 184×201 | 0 | 15,12 s |
| `stock-transfer` | 116 | 7,74 req/s | 626,9 ms | **842,8 ms** | 942,4 ms | 961,6 ms | 116×201 | 0 | 15,16 s |

Segunda corrida con el mismo backend; la variación frente a `perf` (venta 4,34→5,54 req/s; compra 8,34→12,27; traspaso 10,07→7,74) muestra el ruido del host compartido. **Todos los requests fueron 201** (sin non-2xx), lo que respalda que los `errors=0` de `perf` en estos tres escenarios corresponden a operaciones exitosas (no así en `bulk-import`).

### B.4 Login (sonda con `TRUST_PROXY=1`, 20 IPs distintas + misma IP)

| Medición | Resultado |
|---|---|
| 20 logins secuenciales, cada uno con `X-Forwarded-For` distinto | **20×201**; avg **149,5 ms**, p50 **141,2 ms**, p95 **191,2 ms**, p99 **479,3 ms**; min 72,7 ms / max 479,3 ms; ≈ **6,7 logins/s en serie** |
| 7 intentos desde la misma IP (`10.77.1.1`) | **5×201** (158–169 ms) + **2×429** (2,8–4,3 ms) |
| Prueba directa localhost (sin `TRUST_PROXY`, 14:33) | 5×201 + 3×429 (6.º, 7.º, 8.º) — `login-1..8.json` y `login-6.json` |
| Regla de producto | 5 intentos/min/IP; con 2 clientes (2 IPs) el techo es ~10 logins/min = 0,17/s. **El login no es cuello de botella**; su coste (~150 ms de CPU por bcrypt) sí puede notarse si hay ráfagas de logins |

### B.5 CPU, memoria y PostgreSQL (muestreo)

| Ventana | CPU backend | RSS máx (working set) | Conexiones a `erp_k6` | Activas máx | Locks en espera máx | Transacciones (`xact_commit` / rollback) | Bloques |
|---|---|---|---|---|---|---|---|
| k6 — carga (14:41:24–14:45:35, 245,9 s) | **196,4 s** → **79,9 % de 1 núcleo** promedio (pico por muestra **137 %** de 1 núcleo) | **845,8 MB** | 57 (pool backend ≤50 + orquestador + sampler) | 5 | 4 (muestreo ~4 s; `qsampler` aparte) | +99.623 / +0 | hit +2,07 M; read **0**; returned +1,90 M; fetched +1,06 M |
| k6 — corrida completa (incl. compilación ts-node y limpieza, 437 s) | 203 s → 46,4 % de 1 núcleo | 845,8 MB | 57 | 5 | 4 | +100.812 / +3 | hit +4,08 M; read 37; returned +18,9 M; fetched +1,14 M |
| perf — ventana completa (incl. compilación, 287 s) | 97 s → 33,8 % de 1 núcleo | **887 MB** | 57 | 8 | 8 | +27.206 / **+156** | hit +2,21 M; read 8 |

- PostgreSQL: base de 36 MB; `blks_read` ≈ 0 durante la carga (todo cacheado; hit ratio > 99,99 %); `temp_files=0`; `deadlocks=0` en `pg_stat_database` hasta el corte (14:44). El cuello **no es disco**.
- Tras k6 quedaron **31 conexiones idle** del pool del backend; el pool llegó a su `max=50` (57 incluyendo orquestador y sampler). `max_connections=100` deja poco margen si se suman las conexiones de `:3000`/UAT y otros clientes al mismo PostgreSQL (ver (d)).
- El backend (un solo proceso Node) usa ~0,85–0,89 GB RSS y ~0,8–1,4 núcleos en carga; el host de 10 núcleos/32 GB tiene margen sobrado. En un VM on-premise de 2–4 GB habría que dimensionar (~1 GB backend + PostgreSQL + nginx/frontend).

---

## (c) Concurrencia e invariantes

### Método

- Script `%TEMP%\carga\scripts\invariantes.cjs` (copia en evidencia). Corre contra `http://127.0.0.1:3301` (`erp_k6`) con `Promise.all` de llamadas HTTP reales, un `pg.Client` para preparar fixtures (stock/serie/lote/saldo inicial) y verificar el estado final, y `Admin` (`default`, tenant 1, sucursal/almacén 1). Cada escenario tiene su propio artículo/lote/serie para no mezclarse.
- Payloads: `POST /sale-invoices/manual` (`{partnerId,date,postingDate,warehouseId,branchId,items:[{itemId,quantity,price,…}]}`), `POST /purchase-invoices/manual` (`supplierId:9`, ítem 5, qty 5), `POST /stock-exits/manual` (`confirm:false`, ítem 9, qty 2), `POST /incoming-payments` (`paymentMethod:'CASH'`, `lines:[{saleInvoiceId,amount}]`), `POST /incoming-payments/apply-balance` (`{saleInvoiceId,amount}`), `POST /sale-reserve-invoices/manual` + `POST /delivery-orders/from-reserve-invoice/:id`, etc.
- Verificación SQL: `Stock`, `StockBatch`, `SerialNumber`, `SaleInvoice`/`SaleInvoiceItem`, `PurchaseInvoice`, `StockExit`, `DeliveryOrderItem`, `StockMovement`, `JournalEntry` (por `sourceDocumentType`/`sourceDocumentId`), `IncomingPaymentLine`, `PaymentReconciliation`, `DocumentSeries`, `AuditLog`.
- Corrida consolidada: `node invariantes.cjs all` → `resultados/invariantes.json` (10 escenarios; **11 invariantes en FAIL**). Los fallos se reprodujeron también por separado (`inv-confirm.json`, `inv-payments.json`, `inv-series-exit.json`, `inv-stock.json`, `inv-serial-batch-delivery.json`).

### Resultados

| # | Invariante / prueba | Concurrencia | Resultado | Evidencia (corrida consolidada) |
|---|---|---|---|---|
| 1 | **Sobrevendida de stock** — 10 facturas sobre el último artículo (ítem 2, stock 1) | 10 POST concurrentes, partners 1–10 | **PASS** | 1×201 + 9×400; stock 1→**0** (nunca negativo); 1 línea vendida; 1 movimiento `SALE_INVOICE` qty 1; los perdedores reciben `400 Stock físico insuficiente…`; sin 5xx |
| 2 | **Doble confirmación F. Compra** — 2 `POST /purchase-invoices/:id/confirm` sobre el mismo borrador (FCP-133, ítem 5, qty 5) | 2 POST paralelos | **FAIL (P0)** | **2×201**; **2 asientos** `ASI-000411`, `ASI-000412`; **2 movimientos** `PURCHASE_INVOICE` qty **10**; stock **0→10** (esperado 5); `transactionId` final 791 (solo uno de los dos asientos queda enlazado a la factura); `status=OPEN`. Reproducido antes: FCP-2, `ASI-000305/306`, stock 0→10 |
| 3 | **Doble confirmación F. Venta** — 2 `POST /sale-invoices/:id/confirm` (FVE-398) | 2 POST paralelos | **PASS** | ambos 201 (no-op idempotente documentado); sigue habiendo **1 asiento** (`ASI-000413`), **1 movimiento** qty 1; stock 10→9 una sola vez |
| 4 | **Doble confirmación salida de mercadería** — 2 `POST /stock-exits/:id/confirm` sobre borrador OPEN (ítem 9, qty 2) | 2 POST paralelos | **FAIL (P1)** | **2×201**; **2 movimientos** `MANUAL_OUT` qty **4**; stock **10→6** (esperado 8); **2 asientos** `ASI-000444`, `ASI-000445`; la salida queda `CONFIRMED` |
| 5 | **Dos salidas de la misma serie** — 2 facturas con `serialNumberId=1` (ítem 1, stock 2, serie 1 AVAILABLE) | 2 POST paralelos | **PASS** | 1×201 + 1×400 `El número de serie AP-ART-00001-5-001 no está disponible (estado: SOLD)`; serie queda `SOLD`; **1 línea** con la serie; stock 2→1; **1 movimiento** qty 1 con la serie; sin 5xx |
| 6 | **Dos salidas del mismo lote** — 2 facturas con el mismo lote (ítem 19, lote qty 1) | 2 POST paralelos | **PASS** | 1×201 + 1×400 `Stock insuficiente del lote LOTE-INV-… para "Detergente Líquido 5L": disponible 0, solicitado 1`; `StockBatch` 1→**0** (no negativo); stock 1→0; 1 movimiento qty 1 |
| 7 | **Dos entregas de la misma F. Reserva** — 2 `POST /delivery-orders/from-reserve-invoice/787` (qty 5 del ítem 6) | 2 POST paralelos | **PASS** | 1×201 + 1×400 `Cantidad excede lo pendiente para "Laptop Core i7 16GB 512GB SSD". Pendiente: 0`; 1 línea de entrega (qty 5, `baseDocType=SALE_RESERVE_INVOICE`, `baseDocId=787`); stock 20→15; 1 movimiento `SALE_DELIVERY` qty 5; la reserva queda con saldo 0; sin 5xx |
| 8 | **Cobros concurrentes `POST /incoming-payments`** sobre la misma factura | (a) 2×100 sobre factura 100; (b) 3×40 sobre factura 100 | **PASS** | (a) 1×201 + 1×400 `La factura 788 no tiene saldo pendiente`; factura `CLOSED`, paid 100, balance 0, 1 línea, 1 reconciliación. (b) 2×201 + 1×400 `El monto de la línea (40) excede el saldo pendiente de la factura 789 (20)`; paid 80, balance 20, 2 líneas sum 80, 2 reconciliaciones sum 80; sin saldo negativo |
| 9 | **Aplicaciones concurrentes de saldo a favor** — 2 `POST /incoming-payments/apply-balance` de 80 sobre factura 100 (socio 2 con `incomingBalance=200`) | 2 POST paralelos | **FAIL (P1)** | **2×201**; **2 reconciliaciones por 160** sobre factura de 100; factura `paidAmount=80`, `balanceDue=20` (paid+balance=100 pero solo refleja 80 de 160); **saldo a favor del socio = 120** (esperado 40 si se aplicaran 160; o 120 si solo se aplicara 80 → se registró sobre-aplicación y se perdió el update) |
| 10 | **Numeración de series concurrente** — 20 facturas de venta en paralelo (ítem 4, partners 1–8) | 20 POST concurrentes | **PASS** | 20×201; **20 códigos distintos** `FVE-404…FVE-423` (contiguos, sin huecos ni repetidos); 0 duplicados en la tabla; `DocumentSeries.nextNumber` 404→**424** (+20 exacto); sin 5xx |
| — | **Aislamiento multi-tenant** (k6) | 2 tenants, 5 VUs | **PASS** | A=123 / B=161 facturas; 0 fugas; `leaked=false` en `perf` |

**Resumen:** 10 escenarios; **7 PASS completos**, **3 con fallo** (11 invariantes FAIL: 4 en F. Compra, 4 en salida de mercadería, 3 en `apply-balance`). El resto de invariantes (sobreventa, series, lotes, entregas, cobros, numeración, aislamiento) se cumple con números coherentes y sin 5xx.

### Hallazgos de integridad (no corregidos)

#### P0 — Doble confirmación de Factura de Compra duplica stock y asiento

- **Reproducción:** crear borrador `POST /purchase-invoices/manual` (ítem 5, qty 5, proveedor 9, almacén 1) → `POST /purchase-invoices/:id/confirm` **dos veces en paralelo** (`Promise.all`). Evidencia: `resultados/invariantes.json` → escenario `purchase-confirm`; `resultados/inv-confirm.json`; `logs/invariantes-all.log`; `logs/inv-confirm.log`.
- **Observado (FCP-133):** inicial `DRAFT`, 0 asientos, 0 movimientos, stock 0. Tras el doble confirm: **2×201**, `JournalEntry` `ASI-000411` y `ASI-000412` (ambos `sourceDocumentType=PURCHASE_INVOICE`, `sourceDocumentId=133`), **2 `StockMovement`** `PURCHASE_INVOICE` (qty 5+5 = **10**), `Stock.stockPhysical` **0 → 10**, `status=OPEN`, `transactionId=791` (solo apunta al último asiento; el otro queda huérfano).
- **Causa raíz (código, solo lectura):** `PurchaseInvoicesService.confirm` (`src/purchase-invoices/purchase-invoices.service.ts:5401-5444`) llama a `findOrFailDraft` **fuera** de la transacción y luego abre `$transaction` → `_executeConfirmLogic` (`:4796`). No hay `lockDocument` ni relectura de estado dentro de la tx; `_executeConfirmLogic` actualiza `PurchaseInvoice.status` con `where: { tenantId_id }` sin condición de estado; `_persist` (`src/common/accounting/journal-entry-core.ts:967`) crea un `JournalEntry` nuevo sin idempotencia por documento; los `StockMovement` se insertan con `createMany` sin restricción única por `purchaseInvoiceId`. El `confirm` de venta sí es no-op idempotente; el de compra no.
- **Impacto:** un doble clic, un reintento de red o dos pestañas duplican el stock y el asiento contable de una compra (CxP/IVA/Inventario), con un asiento huérfano. Es corrupción de datos de inventario y contabilidad, no solo latencia.
- **Arreglo sugerido (no aplicado):** `lockDocument(tx, 'pi'|'prv', id)` al inicio de la transacción + releer `status` dentro de la tx; si ya no es `DRAFT`, responder idempotente (200 con la factura) o 409; y una unicidad/«insert if absent» para el asiento y el movimiento. Prueba de concurrencia en la suite (`invariantes.cjs` sirve de base).

#### P1 — Doble confirmación de Salida de Mercadería duplica salida, stock y asiento

- **Reproducción:** `POST /stock-exits/manual` con `confirm:false` (ítem 9, qty 2) → dos `POST /stock-exits/:id/confirm` en paralelo. Evidencia: `invariantes.json` → `stock-exit`; `inv-series-exit.json`.
- **Observado (exit 2):** inicial `OPEN`, stock 10, 0 asientos/movimientos. Tras el doble confirm: **2×201**, 2 `StockMovement` `MANUAL_OUT` (qty 2+2 = **4**), stock **10 → 6** (esperado 8), 2 asientos `ASI-000444`, `ASI-000445`.
- **Causa raíz:** `StockExitsService.confirm` (`src/stock-exits/stock-exits.service.ts:499-520`) valida `exit.status !== OPEN` **antes** de la transacción y dentro de la tx actualiza el estado a `CONFIRMED` sin condición ni `lockDocument`; el procesamiento posterior (movimiento + asiento) se ejecuta en ambas transacciones.
- **Impacto:** doble salida de stock y doble asiento de costo; mismo patrón que la F. Compra. Debe entrar en el mismo arreglo y prueba.

#### P1 — `apply-balance` concurrente sobre-aplica el saldo a favor y desincroniza factura y socio

- **Reproducción:** factura de 100 (ítem 10, socio 2) con `Partner.incomingBalance=200` → dos `POST /incoming-payments/apply-balance` de 80 en paralelo. Evidencia: `invariantes.json` → `apply-balance`; `inv-payments.json`.
- **Observado (factura 790):** **2×201**; **2 `PaymentReconciliation`** por 80 = **160** sobre una factura de 100; `SaleInvoice.paidAmount=80`, `balanceDue=20`; `Partner.incomingBalance=120` (200−80; lo correcto si se aplicaran 160 sería 40; si solo debiera aplicarse 80, sobra una reconciliación). No hay saldo negativo, pero **se registra más aplicación que el saldo de la factura** y se pierde una actualización.
- **Causa raíz:** `IncomingPaymentsService.applyBalance` (`src/incoming-payments/incoming-payments.service.ts:2815-2946`) lee factura y socio, valida y luego actualiza, **sin el advisory lock** que sí usa `createOne` (`cobro:${tenantId}:${facturaId}`, `:1269-1286`) ni `FOR UPDATE` sobre el socio. Dos transacciones leen el mismo saldo y escriben valores calculados sobre la foto vieja.
- **Impacto:** doble clic en «aplicar saldo a favor» deja reconciliaciones por encima del total de la factura y saldos de socio/factura incoherentes; afecta cobranza. Corregir con el mismo lock por factura + lock/bloqueo de la fila del socio y relectura dentro de la tx; validar contra saldos frescos.

#### Nota sobre lo que sí está bien protegido

- **Stock global y por lote/serie:** `upsertStock`/`upsertStockBatch` toman advisory lock por clave lógica + `FOR UPDATE` y rechazan el negativo dentro del lock; `validateSerialNumber`/`validateBatchStock` usan `FOR UPDATE` de la serie/lote. Resultado: 1 ganador y N−1 rechazos 400 en sobreventa, serie y lote.
- **Entregas:** `createFromReserveInvoice` toma advisory lock `entrega:${tenantId}:${reservaId}` y revalida lo pendiente; una sola entrega.
- **Cobros:** `POST /incoming-payments` bloquea las facturas referenciadas (`cobro:tenant:factura`, ordenadas) antes de validar; 2×100 y 3×40 se comportan correctamente.
- **Numeración:** `DocumentSeries` usa `UPDATE … nextNumber = nextNumber + 1` atómico; 20 concurrentes dieron códigos únicos y contiguos. El problema es el **coste** de esa fila caliente (sección (d)), no la unicidad.

### Lo que NO se probó en concurrencia

- Entregas desde **pedido de venta** (`from-order`) — se probó la cadena reserva→entrega.
- Confirmación de **F. Reserva de compra** (`isReserve='Y'`), que también pasa por `_executeConfirmLogic` y es candidata al mismo fallo que F. Compra (no se ejecutó).
- Concurrencia de `POST /incoming-payments/reconcile` (anticipos), anulaciones simultáneas (`cancel` tiene `lockDocument`), y `PATCH`/ediciones con bloqueo optimista (`version`).
- Dos instancias del backend o dos procesos concurrentes; solo un proceso Node.
- Carga concurrente sobre on-premise (solo sonda read-only).

---

## (d) Cuellos de botella y recomendaciones

### D.1 Fila caliente de `DocumentSeries` — el principal serializador de escritura

**Evidencia:**
- `qsampler` durante `perf` (400 ms): **600 líneas**, 379 muestras de consultas activas y **221 muestras de locks no concedidos**; **221/221** corresponden a `UPDATE "DocumentSeries" SET "nextNumber" = "nextNumber" + 1 WHERE "id" = $1 AND "tenantId" = $2 AND "isActive" = true AND ("endNumber" IS NULL OR "nextNumber" <= …)`. Edad máxima observada en esa consulta: **5,27 s** (`actividad-perf.log`, resumen en `resultados/...`).
- Todos los documentos numerados por serie (facturas de venta, compras, entregas, etc.) actualizan la misma fila de `DocumentSeries` (una por tenant/docType/serie). Con 5–10 conexiones concurrentes, las transacciones hacen cola en `transactionid`/`tuple`; mientras esperan, ocupan conexión del pool y alargan el p50/p99.
- Consecuencia medida: venta p50 690–954 ms, p95 1,55–1,72 s, p99 2,15–3,16 s con 5 conexiones; aislamiento con 2 tenants × 5 conexiones (10 escritores) p99 3,13–6,67 s. Todo con 0 errores funcionales.

**Recomendación (prioridad alta):**
1. Sustituir el `UPDATE` de fila por una **secuencia PostgreSQL** (`nextval`, no transaccional, sin lock de fila) o una **asignación por bloques** (`UPDATE … SET nextNumber = nextNumber + N RETURNING …` una vez cada N documentos). Mantener la unicidad `(tenantId, code)` como red de seguridad.
2. Si la serie debe ser contigua sin huecos (requisito fiscal), evaluar una secuencia con reserva de rango por transacción y reconciliación; o al menos separar series por sucursal/usuario para reducir la contención (hoy `default` usa una sola `FVE-2026`).
3. Medir de nuevo con k6 `small`/`large` tras el cambio; el objetivo es p95 venta < 1,5 s y p99 < 2 s con 5–10 conexiones.

### D.2 Amplificación de escrituras y consultas por request (auth + `lastActivityAt`)

**Evidencia (`pgstats-after-k6.txt`, `pgstats-final.txt`):**
- `User.n_tup_upd = 3.919` al final de k6 para ~3.746 requests HTTP (≈1 update por request; `User` tiene 3 filas) y `User.seq_scan = 17.744`; en la sesión completa `User.n_tup_upd = 14.430`. El backend actualiza `User.lastActivityAt` en cada request autenticado.
- `Warehouse` (4 filas) 34.501 `seq_scan` tras k6 (65.191 al final); `Partner` 35.141; `ItemGroup` (9 filas) 32.504; `ItemWarehouseAccount` 31.837; `Item` 32.495; `Account` 4.812 seq + 75.940 idx; `StockMovement` 21.306 seq.
- ≈**26,6 transacciones SQL por request** en la ventana de k6 (99.623 `xact_commit` / ~3.746 requests; incluye lecturas, que también son transacciones). `tup_returned` 18,9 M / `tup_fetched` 1,14 M.
- En on-prem, la sonda read-only confirmó el efecto: `User.updatedAt` cambió aunque no se creó ningún documento (el login/GET actualizan `lastActivityAt`).

**Recomendación:**
1. Actualizar `lastActivityAt` como máximo una vez por minuto por usuario (o de forma asíncrona/fuera de la transacción); no hacerlo en GET de solo lectura.
2. Cachear por request (o TTL corto) `settings`, sucursal/almacén por defecto, usuario/permisos y catálogos estables (`Warehouse`, `ItemGroup`, `ItemWarehouseAccount`); evitar que cada guard vuelva a consultar `User`/`Tenant`.
3. Revisar `JwtStrategy`/guards: ~4–5 lecturas de `User` por request (17.744 seq scans / 3.746 requests) es un objetivo claro.

### D.3 Pool de Prisma y conexiones a PostgreSQL

**Evidencia:**
- `PRISMA_POOL_OPTIONS.max = 50`; pico de **57 conexiones** a `erp_k6` (pool backend + orquestador + sampler); **31 conexiones idle** retenidas tras k6. `max_connections=100` en el PostgreSQL local, **compartido** con `erp_db`/`erp_uat2`/`erp_test` y otros procesos.
- `connection_limit` en la URL no existe en Prisma 7 (se delega en `pg.Pool`); el tamaño efectivo es 50.
- El muestreo `pg_stat_activity` mostró hasta 8 activas y 8 locks en espera durante `perf`; el pool llega a 50 aunque el backend solo tenga 5–10 requests concurrentes (transacciones interactivas + consultas paralelas con `Promise.all`).

**Recomendación:**
1. Para 2 clientes, bajar el pool a **15–25** por instancia (o usar PgBouncer en modo transacción); 50 es innecesario y consume el presupuesto de `max_connections` del PostgreSQL compartido.
2. Vigilar `pg_stat_activity`/pool en producción; añadir alerta si `waiting > 0` sostenido o conexiones > 80 % de `max_connections`.
3. En on-premise, el compose ya usa `connection_limit=30` en la URL — **no tiene efecto** con Prisma 7/`adapter-pg`: el `max` real lo fija `PRISMA_POOL_OPTIONS` (50). Corregir la expectativa o parametrizar `max` por entorno (hoy es constante en el código).

### D.4 Kardex: 22 relaciones incluidas y ~31 consultas por request

**Evidencia:**
- `ItemsService.getKardex` (`src/items/items.service.ts:2218`) hace `Promise.all([count, findMany({ include: { warehouse, batch, saleInvoice, purchaseInvoice, … ~22 relaciones } }), $queryRaw(agregado)])`. Prisma resuelve cada `include` con consultas adicionales (no hay `relationLoadStrategy: 'join'`).
- En la ventana de kardex de k6 se observó un pico de **~7.000–8.600 commits cada 4 s** (~2.000 tx/s) con ~64 req/s → **≈31 transacciones SQL por request** (los `xact_commit` incluyen lecturas). `getKardex` en ítem 4 (20 movimientos) dio 49,76 req/s, p50 84 ms, p95 126 ms, p99 168 ms: la latencia está bien para 2 clientes, pero el volumen de consultas es alto y escala mal con más VUs/relaciones.
- `StockMovement` tiene 21.306 `seq_scan` (278 filas al final); el planificador elige seq scan por tamaño pequeño; a volumen conviene revisar. Existen índices `(tenantId,itemId,batchId)`, `(tenantId,type,documentDate)`, `(tenantId,warehouseId)`; no hay `(tenantId,itemId,warehouseId,documentDate,id)` para el orden/filtro del kardex.
- `kardex-report` de `perf` (que mezcla kardex + `stock-valuation` + `item-profitability`) dio 48,4 req/s, p99 211 ms, pero un p99.9 de **3.738 ms** (un outlier; ver ruido del host).

**Recomendación:**
1. En `getKardex`, limitar los `include` a los campos que la respuesta necesita y evaluar `relationLoadStrategy: 'join'` o una proyección SQL única; medir de nuevo el número de transacciones por request.
2. Evaluar índice compuesto `StockMovement(tenantId, itemId, warehouseId, documentDate, id)` (y `(tenantId, documentDate)`) si el volumen crece; el `pg_stat_statements` en staging confirmará el plan.
3. Para reportes agregados (`stock-valuation`, `item-profitability`), paginar/limitar por fecha y considerar materialización/caché si el volumen crece.

### D.5 Importación masiva de stock (`/items/bulk-import-stock`)

**Evidencia:**
- k6: 11 imports de 200 filas en 50 s (5 VUs); avg 24,97 s, p50 27,97 s, p95 34,33 s, max 35,55 s; 0 errores; 2.200 `StockEntryItem` creados/borrados (confirma import real). El modo seguro serializa por `(tenantId, itemId, warehouseId)` con advisory lock; el archivo reparte 200 filas entre 20 artículos; aun así cada import tarda decenas de segundos y 5 VUs hacen cola.
- `xact_commit` del k6: 99.623 en 246 s; `StockEntryItem` 2.200 inserciones + 2.200 borrados (limpieza); el import masivo aporta buena parte del tráfico de escritura.
- El `bulk-import` de `perf` (`/items/bulk-import`, artículos) es un **falso verde** (creó 0; 201 con errores por fila); no sirve para medir import de artículos.

**Recomendación:**
1. Revisar el bucle de `bulkImportStock`: agrupar escrituras (`createMany`/COPY), reutilizar lecturas por lote y evitar una transacción de 60 s por archivo; considerar procesar por lotes de filas con commit parcial y reporte de errores.
2. Operación: no lanzar 5 imports simultáneos del mismo tenant/artículos/almacén; repartir por archivos/lotes y fuera de hora pico. Documentar el techo (~200 filas ≈ 25–35 s; el advisory lock serializa por artículo/almacén).
3. Corregir el fixture de `perf/helpers.ts` (`canBeSold`/`canBePurchased`/`canBeInventoried`) o hacer que el arnés valide `created > 0` y los non-2xx; hoy puede dar «✓» con 0 artículos importados.

### D.6 Latencia de creación de documentos (no solo la serie)

**Evidencia:** venta manual p50 690–954 ms / p95 1,55–1,72 s / p99 2,15–3,16 s con 5 conexiones; compra 357–531 ms p50 / p95 826 ms; traspaso 627 ms p50 / p95 843 ms. En venta cada request: ~26 consultas/transacciones, actualización de `User.lastActivityAt`, actualización de saldo de socio (`PartnerBalance`), asiento, kardex, auditoría, serie (`DocumentSeries`), etc. En compra el borrador no contabiliza ni mueve stock → es más rápido (p50 531 ms); en venta el alta ya contabiliza y mueve stock → el doble (p50 954 ms). El arnés `perf` con un solo partner por escenario serializa además el saldo del socio (`PartnerBalance` 600 updates en k6); k6 con 20 partners dio p50 811 ms (no toda la diferencia es del socio).
- La ventana de k6 usó **79,9 % de un núcleo** en promedio y 137 % en pico; el host tiene 12 hilos, pero Node es un solo proceso (event loop) y las partes CPU (bcrypt, serialización, GC) compiten. **No se hizo perfilado por función** (no hay APM; `log_min_duration_statement=-1`; `pg_stat_statements` no precargado).

**Recomendación:** en un entorno de staging, precargar `pg_stat_statements`, activar `log_min_duration_statement` temporalmente y perfilar una factura de venta y un kardex; con eso se decide si el siguiente esfuerzo va a reducir consultas por request (auth/catálogos), a `relationLoadStrategy`, o a la serie. Repetir la medición con `k6 small` y `large` en hardware dedicado.

### D.7 Lo que NO es cuello de botella

- **Disco/DB:** `blks_read` 37 en toda la corrida k6 contra 4,08 M `blks_hit`; `temp_files=0`; base 36 MB; `shared_buffers=128 MB`. No hay presión de I/O.
- **Memoria:** backend 0,85–0,89 GB RSS; host 32 GB con 11,5 GB libres al inicio. Sin OOM ni swap apreciable.
- **Aislamiento multi-tenant:** no se detectaron fugas; el coste del aislamiento es el mismo que el de facturar (los dos tenants comparten CPU/DB).
- **Login:** ~150 ms por login (bcrypt) y 5/min/IP; no es un límite de capacidad para 2 clientes.
- **Lecturas:** listas 12–35 ms (on-prem 12–17 ms); kardex 50–64 req/s; sobrado para 2 clientes.

---

## (e) Veredicto de capacidad para 2 clientes

### Supuestos de uso

- **2 clientes** = 2 tenants independientes (Cliente A compartido/multitenant y Cliente B on-premise o dos tenants en el mismo backend). No se probó un backend sirviendo a los 2 clientes con datos reales simultáneos más allá de `multitenant-isolation`.
- Perfil típico de una PyME: **2–4 usuarios concurrentes por cliente** (4–8 en total), con facturación/compra/traspaso y consultas; login esporádico; un import masivo ocasional (200–1.000 filas); sin ráfagas masivas de facturación simultánea.
- El hardware de referencia es este host (i7-1365U, 12 hilos, 32 GB, PostgreSQL 18 local) **compartido** con UAT (`:3000`), frontend dev (`:4200`), Docker on-prem y otros agentes. Los números reales en un host dedicado deberían ser iguales o mejores.

### Lo medido frente a lo necesario

| Dimensión | Medido | Necesidad estimada 2 clientes | Holgura |
|---|---|---|---|
| Lecturas (listas) | 12–35 ms p50 local; 12–17 ms on-prem | < 500 ms percibido | Mucha |
| Kardex / reportes | 49,8–63,5 req/s; p95 99–126 ms; p99 168 ms | decenas de lecturas/min | Mucha |
| Login | ~150 ms; 5/min/IP; 2 IPs = 10/min | ~10–30 logins/día | Mucha (regla de producto) |
| Venta (escritura) | 4,3–5,5 req/s a 5 conexiones; p95 1,55–1,72 s; p99 2,15–2,18 s | ~0,01–0,1 req/s promedio; picos de 1–2 req/s | Throughput: mucha; **latencia p95: incumple SLA del repo** |
| Compra | 8,3–12,3 req/s; p95 826 ms; p99 1,14–1,44 s | similar | holgada |
| Traspaso | 7,7–10,1 req/s; p95 843 ms; p99 0,94–1,23 s | similar | holgada |
| 2 tenants × 5 conexiones (10 escritores, mismo partner/ítem) | 2,4 req/s por tenant; p99 3,13–6,67 s | pico raro, pero posible si ambos clientes facturan a la vez con el mismo ítem/cliente | **insuficiente para SLA p99 < 2–3 s** |
| Import stock 200 filas | 25–35 s por import; serializado por tenant/artículo/almacén | ocasional, fuera de pico | aceptable con ventana; no concurrente |
| Pool/DB | 57 conexiones pico; `max_connections=100` (PG compartido) | 2 clientes → 15–25 conexiones bastan | ajustar pool; riesgo si se comparte PG con UAT/otros |
| CPU/RAM backend | 80 % de 1 núcleo en carga; 0,85–0,89 GB RSS | 2–4 vCPU / 4–8 GB en on-prem | holgada en este host; dimensionar VM |

### Veredicto

**Capacidad para 2 clientes: CONDICIONAL / MARGINAL con el build actual (`bf31d9db`).**

- **Sí alcanza** para la operación normal de 2 empresas con **hasta ~5 usuarios concurrentes totales** (2–3 por cliente) y sin ráfagas de facturación simultánea: 0 errores funcionales, lectura holgada, throughput de escritura 4–10 req/s muy por encima de cientos de documentos/día, p99 de venta ~2,2 s. El volumen diario estimado (p. ej., 2 clientes × 4 usuarios × 200–300 documentos/día ≈ 1.600–2.400 documentos/día ≈ 0,02–0,03 req/s promedio; ×10 en hora pico ≈ 0,2–0,3 req/s) está **muy por debajo** del throughput medido.
- **No está validado** para 2 clientes con 3–4 usuarios concurrentes cada uno (6–8 escritores) ni para ráfagas simultáneas: ya con **5 VUs de venta** el p95 (1,61–1,72 s) supera el SLA del repo (1,5 s), y con **10 escritores concurrentes** (2 tenants × 5 conexiones) el p99 llega a **3,1–6,7 s**. El techo lo pone la contención de escritura (fila de `DocumentSeries`, saldo del socio, 26 consultas/request), no el hardware ni el disco.
- **Bloqueantes antes de dar por bueno 2 clientes en producción:**
  1. Corregir los 3 hallazgos de integridad de (c): doble confirmación de F. Compra (**P0**), doble confirmación de salida de mercadería (**P1**) y `apply-balance` concurrente (**P1**). Un doble clic puede duplicar stock/asientos o sobre-aplicar saldo a favor; es más grave que la latencia.
  2. Corregir la serialización de `DocumentSeries` y volver a medir; sin eso, el p95/p99 de facturación simultánea seguirá por encima de los SLA del repo.
  3. Ráfagas de import masivo: planificarlas por tenant/artículo/almacén y fuera de pico; no lanzar 5 imports del mismo tenant a la vez (hoy ≈ 25–35 s c/u).
  4. Ajustar el pool de Prisma a 15–25 conexiones por backend y verificar el presupuesto de `max_connections` si el PostgreSQL se comparte con UAT/otros.
- **Con esas correcciones**, el throughput y la lectura dan margen de sobra para 2 clientes; el límite práctico estimado sería **~5–8 usuarios concurrentes totales** con p95 dentro de SLA y **~10 escritores** con p99 de 2–3 s si baja la contención de serie/saldo; por encima de ~10–15 escritores concurrentes habría que medir el perfil `large`/`enterprise` en hardware dedicado y probablemente escalar el backend (más instancias/colas) o rediseñar la asignación de series.
- **No se midió** `large` (25 VUs) ni `medium`; el README de k6 documenta que a 25 VUs el techo de escritura da p95 ≈ 6,7 s (medición de 2026-09-12, no repetida aquí). No usar este informe como validación de `large`.

---

## (f) Comparativa on-premise (solo lectura)

**Stack:** proyecto Compose `erp-onprem` (Docker), imágenes `erp-onprem-frontend:2026.12.14-cliente-b.1`, `erp-onprem-backend:2026.12.14-cliente-b.1`, PostgreSQL `16-alpine`; frontend/nginx en `0.0.0.0:4300`, backend en loopback `127.0.0.1:3200`, DB en `127.0.0.1:55432`. Los 3 contenedores `healthy` antes y después. Nginx publica `/api/…` y quita el prefijo (`rewrite ^/api/(.*)$ /$1`). PostgreSQL del contenedor: 16.16, `max_connections=100`, `shared_buffers=128 MB`, `effective_cache_size=4 GB`, `work_mem=4 MB`, `synchronous_commit=on`; base `erp_onprem` 31 MB.

**Sonda (`onprem-probe.cjs`):** 1 login (`admin` / empresa `default`, credenciales del seed de ejemplo) por `http://127.0.0.1:4300/api/auth/login` → **201 en 178,14 ms**; luego GETs intercalados por nginx (`:4300/api/...`) y directo al backend (`:3200/...`), sin crear ni modificar documentos. Resultados (ms):

| Endpoint | n (proxy/directo) | Proxy p50 / p95 / p99 | Directo p50 / p95 / p99 | Sobrecoste proxy (p50) | Estados |
|---|---|---|---|---|---|
| `GET /health` | 10 / 10 | 4,95 / 9,40 / 9,40 | 4,41 / 9,92 / 9,92 | **+0,54 ms** | 200/200 |
| `GET /auth/me` | 10 / 10 | 4,83 / 22,82 / 22,82 | 5,22 / 6,73 / 6,73 | −0,39 ms | 200/200 |
| `GET /items?page=1&limit=20` | 20 / 20 | 17,20 / 25,75 / 44,94 | 15,90 / 23,54 / 37,15 | **+1,30 ms** | 200/200 |
| `GET /partners?page=1&limit=20` | 20 / 20 | 11,53 / 16,11 / 47,77 | 11,48 / 18,68 / 18,70 | +0,05 ms | 200/200 |
| `GET /sale-invoices?page=1&limit=20` | 20 / 20 | 11,86 / 24,24 / 30,85 | 11,90 / 20,64 / 22,96 | −0,04 ms | 200/200 |

- **El proxy nginx suma 0–1,3 ms en p50** (ruido de ±0,5 ms incluido); el coste está en el backend/DB. Los p95/p99 de 20–48 ms son outliers aislados del host compartido.
- **Comparación con el local `:3301`** (misma sonda, datos distintos: local 157 ítems / 34 socios / 377 facturas vs on-prem 137 / 14 / 1; PostgreSQL 18 local vs 16.16 en contenedor): local p50 health 5,4 ms, `auth/me` 12,0 ms, items 33,6 ms, partners 31,3 ms, sale-invoices 25,0 ms; login 276 ms (1 muestra, arranque en frío). On-prem lee **más rápido** en listas (12–17 ms vs 25–34 ms), atribuible a menos filas y a un stack más pequeño; no es una comparación equivalente de hardware/DB. El login on-prem (178 ms) es del mismo orden que el local (p50 141 ms / avg 149 ms).
- **Sin cambios en datos de negocio:** huellas antes/después (`huella-erp_onprem-before/preprobe/after.txt`) — las 12 tablas de control (Tenant, User, Partner, Item, SaleInvoice, PurchaseInvoice, Stock, StockMovement, Batch, SerialNumber, JournalEntry, DocumentSeries) quedan idénticas **salvo `User.updatedAt`** (18:36:53.908 → 19:01:13.499 UTC), por la actualización de `lastActivityAt` al hacer login/GET (efecto de la capa de autenticación, no de negocio). No se creó ni anuló ningún documento; no se reseteó nada.
- **Declarado:** no se midió carga/throughput on-premise (habría exigido escrituras y/o estrés sobre el stack del cliente); no se probó el límite de login on-premise para no consumir el cupo de 5/min (se hizo **1 login**); no se tocó `deploy/on-premise/.env` ni los volúmenes. La comparativa es de **latencia de lectura** en un equipo compartido, no un benchmark de capacidad on-premise.

---

## (g) Fixes / commits

- **No se hizo ningún fix ni commit/push.** El encargo pedía medir y reportar; los hallazgos de integridad (c) requieren candado + re-validación en transacción + pruebas y no se consideraron «triviales y seguros» para un cambio de rendimiento no planificado. `backend-erp` no fue modificado por este trabajo.
- **Estado del árbol al cierre:** `backend-erp` tenía cambios ajenos en `src/query-manager/*` durante la ventana; otro agente los commiteó como `8bdb3f7d` a las 15:04:31, **después** de nuestras corridas. No son de este trabajo, no se tocaron y no están incluidos en el `dist` medido (`bf31d9db`). `erp-frontend` sin cambios versionados; la evidencia está en `erp-frontend/test-results/carga/` (copia de evidencia, no versionada/ignorada). `docs/plans/informe-carga.md` (raíz) queda **sin commitear** para que lo haga el root.
- **Cambios en el arnés sugeridos (no aplicados):** corregir el fixture de `perf/helpers.ts` para `bulk-import` (o validar `created > 0`/non-2xx en `perf/run.ts`); pasar `--summary-trend-stats` en k6 para incluir p99 en el resumen; que el `login` de `perf` use IPs/ventanas distintas o documente el 429; en `load-tests/k6/run.ts`, usar un ítem con movimientos para `kardex-report` (hoy `saleItemId`).

---

## (h) Limpieza y estado de servicios

| Acción | Resultado |
|---|---|
| Backend efímero `:3301` | **Detenido** (PIDs 16564 y 28840); puerto 3301 libre; sin procesos `node` de la prueba |
| Base `erp_k6` | **Eliminada** (`DROP DATABASE erp_k6`, exit 0); `erp_k6_shadow` nunca se creó; `SHADOW_DATABASE_URL` se apuntó a `erp_k6_shadow` y no se tocó `erp_db_shadow` |
| `erp_db` | Huella antes/después **IDÉNTICA** (`huella-erp_db-before.txt` vs `-after.txt`) |
| `erp_uat2` | Sin cambios de conteos ni documentos; solo `User.updatedAt` 18:33:17 → 18:36:54 UTC (14:36 local), atribuible a actividad ajena en `:3000`; no fue tocada por esta prueba |
| On-premise | Contenedores `healthy`; huellas de negocio idénticas salvo `User.updatedAt` por nuestro login/GETs (`lastActivityAt`); no se reinició ni se modificó `.env`/volúmenes |
| `:3000` (UAT) | Vivo; `GET /health/live` **200** |
| `:4200` (frontend dev) | Vivo; `GET /` **200** |
| `:4300` / `:3200` / `:55432` (on-premise) | Vivos; `:4300/api/health` **200**, `:3200/health` **200**; los 3 contenedores `healthy` |
| `:3100` | No tocado (no se levantó ni se detuvo) |
| Evidencia | `%TEMP%\carga\` + copia `erp-frontend\test-results\carga\` (73 archivos, 1,48 MB) |
| Samplers / jobs | Todos detenidos; sin jobs en segundo plano al cierre |

**Huellas de control (resumen):** `erp_db` = 2 tenants / 2 users / 6 partners / 123 items / 33 facturas venta / 8 compras / 212 stock / 23 movimientos / 0 lotes / 0 series / 57 asientos / 61 series documentales (idéntico antes y después). `erp_uat2` = 2/4/6/10/9/16/22/64/3/2/86/66 (idéntico; solo `User.updatedAt`). On-prem = 1/3/14/137/1/0/212/0/0/0/1/33 (idéntico; solo `User.updatedAt`).

---

## Limitaciones y lo no medido

1. **Host compartido y ruidoso:** durante toda la ventana corrían UAT (`:3000`), frontend dev (`:4200`), Docker on-prem y otros agentes; la carga de CPU/IO ajena no se aisló. Las repeticiones variaron (venta 4,34–5,54 req/s; p99 2,15–3,16 s; compra 8,34–12,27 req/s; traspaso 7,74–10,07). Los números deben leerse como **cota inferior orientativa**, no como benchmark certificado.
2. **Solo perfil `small`** de k6 (5 VUs); `medium` (10), `large` (25) y `enterprise` (50) no se corrieron. El README de k6 documenta que a 25 VUs el techo de escritura da p95 ≈ 6,7 s (2026-09-12), no re-medido aquí.
3. **k6 no imprime p99 por defecto:** se obtuvo con repeticiones de `sale-invoice-load` y `kardex-report` con `--summary-trend-stats`; para `bulk-import-concurrency` y `multitenant-isolation` el p99 solo se verificó contra su umbral (p99<55 s y p99<5 s, ambos ✓), no se imprimió su valor. El p99 de `bulk-import`/`multitenant-isolation` de la tabla de `perf` corresponde a otro arnés/otra carga (ítem bulk de artículos; 2 tenants × 5 conexiones), no al mismo escenario.
4. **El kardex de la corrida principal de k6 usó el ítem 22 (servicio, 0 movimientos)** por cómo el orquestador arma `K6_ITEM_ID`; la medición representativa es la repetición sobre el ítem 4 (20 movimientos) y la de `perf` (ítem 2 + reportes).
5. **arnés `autocannon`:** `errors` cuenta solo errores de red; los non-2xx no se reflejan y los histogramas solo registran 2xx. Por eso: (a) el `login` de `perf` oculta el 429 del 6.º intento; (b) `bulk-import` (artículos) es un falso verde con 0 creados; (c) el `p99` de `perf` es de 2xx. Se compensó con `autocannon-extra.cjs`, `bulk-probe.cjs` y `login-probe.cjs`, que capturan estados y p95.
6. **Sin APM ni log de consultas lentas:** `log_min_duration_statement=-1`, `pg_stat_statements` no precargado, sin trazas distribuidas. La atribución de cuellos de botella se basa en `pg_stat_activity`/`pg_locks` muestreados (400 ms), `pg_stat_user_tables/indexes`, `pg_stat_database` y lectura del código (citas en (d)); no hay perfil por función ni EXPLAIN de las consultas concretas.
7. **Un solo proceso backend**, sin balanceador; no se probó multi-instancia ni concurrencia entre procesos. No se probó TLS/WAN; todo es loopback local.
8. **Invariantes:** no se cubrieron entregas desde pedido de venta, confirmación de F. Reserva de compra, `reconcile` de anticipos, ediciones concurrentes (`version`), ni anulaciones concurrentes (estas sí tienen `lockDocument` en el código). Las pruebas usan fixtures SQL directos sobre `erp_k6` (stock/serie/lote/saldo) y no la UI.
9. **Node:** backend con v24.14.0 (PATH) y orquestadores con v24.21.0 (repo); `.nvmrc` pide 24.21.0. Puede haber diferencias menores de rendimiento; no se repitió el backend con 24.21.0. El `dist` usado es el preexistente del HEAD `bf31d9db` (build 13:45), no se reconstruyó.
10. **On-premise:** solo sonda read-only ligera; sin carga, sin escrituras, sin prueba de límite de login; un solo login; datos distintos a los locales; stack Docker en el mismo host (no una VM remota). El sobrecoste de nginx medido (0–1,3 ms) es válido para este host; una red real añade latencia.
11. **`erp_uat2`:** no fue tocada por esta prueba, pero su `User.updatedAt` cambió durante la ventana por actividad ajena; no se atribuye a esta medición. `erp_db` quedó idéntica. `backend-erp` recibió un commit ajeno posterior (`8bdb3f7d`, query-manager) que no fue medido.
12. **Duración/volumen:** la evidencia cubre una sesión de ~35 min con ~3.746 requests k6 + ~1.800 de `perf` + sonda/invariantes; no es una prueba de soak (horas) ni de memoria a largo plazo. El pool retuvo 31 conexiones idle al terminar; a largo plazo conviene vigilar fugas de conexiones/transacciones.

---

## Anexo — reproducción y mapa de evidencia

### Comandos (PowerShell, desde `D:\ProyectosPython\erp_suite\backend-erp`)

```powershell
# 1) Base desechable
$env:DATABASE_URL='postgresql://postgres:***@localhost:5432/erp_k6?schema=public'
$env:SHADOW_DATABASE_URL='postgresql://postgres:***@localhost:5432/erp_k6_shadow?schema=public'
npm run db:recreate

# 2) Backend efímero (sin NODE_ENV=development para no loguear cada query)
$env:PORT='3301'; $env:DATABASE_URL='…/erp_k6?schema=public'
$env:THROTTLE_LIMIT_SHARED='100000'; $env:THROTTLE_LIMIT_DEDICATED='100000'
node dist/main.js   # :3301

# 3) k6 small (destructivo solo contra erp_k6)
$env:PERF_BASE_URL='http://127.0.0.1:3301'; $env:DATABASE_URL='…/erp_k6?schema=public'; $env:K6_PROFILE='small'
npm run perf:k6

# 4) autocannon
$env:PERF_BASE_URL='http://127.0.0.1:3301'; $env:DATABASE_URL='…/erp_k6?schema=public'
npm run perf

# 5) Invariantes (Node con pg de backend-erp)
$env:NODE_PATH='D:\ProyectosPython\erp_suite\backend-erp\node_modules'
$env:BASE_URL='http://127.0.0.1:3301'; $env:DATABASE_URL='…/erp_k6'
$env:OUT="$env:TEMP\carga\results\invariantes.json"
node "$env:TEMP\carga\scripts\invariantes.cjs" all
# Fallos concretos:
node "$env:TEMP\carga\scripts\invariantes.cjs" purchase-confirm
node "$env:TEMP\carga\scripts\invariantes.cjs" stock-exit
node "$env:TEMP\carga\scripts\invariantes.cjs" apply-balance

# 6) p99 de k6 (repetición individual)
.\load-tests\.bin\k6.exe run load-tests\k6\scenarios\sale-invoice-load.js `
  --summary-trend-stats 'avg,min,med,max,p(50),p(90),p(95),p(99)'
# (con K6_BASE_URL, K6_TENANT_SLUG, K6_USERNAME, K6_PASSWORD, K6_PARTNER_ID, K6_PARTNER_IDS,
#  K6_ITEM_ID, K6_WAREHOUSE_ID, K6_PROFILE=small)

# 7) on-premise read-only (1 login + GETs; ver script)
$env:OUT="$env:TEMP\carga\results\onprem-probe.json"
node "$env:TEMP\carga\scripts\onprem-probe.cjs"

# 8) Limpieza
Stop-Process -Id <pid-:3301>   # o Ctrl+C
psql 'postgresql://postgres:***@localhost:5432/postgres' -c 'DROP DATABASE erp_k6'
```

### Archivos clave de evidencia

| Archivo | Contenido |
|---|---|
| `results/invariantes.json` | 10 escenarios, 11 invariantes FAIL, IDs y números de la corrida consolidada (fuente de la sección (c)) |
| `results/inv-*.json`, `logs/inv-*.log`, `logs/invariantes-all.log` | Corridas individuales y reproducibilidad (FCP-2/`ASI-000305-306`, exit 1/`ASI-000338-339`, etc.) |
| `logs/k6-small.log`, `logs/k6-sale-p99.log`, `logs/k6-kardex-p99.log` | Salidas k6 (checks, throughput, latencias, tenants, cleanup, exit codes) |
| `logs/perf.log` | Salida `npm run perf` (7 escenarios, SLAs, exit 1) |
| `results/autocannon-extra.json`, `logs/autocannon-extra.log` | p95 + códigos 201 de venta/compra/traspaso |
| `results/login-probe.json`, `logs/login-probe.log` | 20 logins IPs distintas + 5×201/2×429 misma IP |
| `results/onprem-probe.json`, `results/onprem-pg-settings.txt`, `results/huella-erp_onprem-*.txt` | Sonda on-prem, ajustes PG16 y huellas |
| `results/sampler-k6.csv`, `results/sampler-perf.csv` | CPU/RSS/conexiones/locks/`pg_stat_database` por muestra |
| `results/actividad-perf.log` | Consultas activas y locks no concedidos (400 ms); 221/221 `DocumentSeries UPDATE` |
| `results/pgstats-after-k6.txt`, `results/pgstats-final.txt` | `pg_stat_user_tables`, `pg_stat_user_indexes`, `pg_indexes`, top seq scans/writes |
| `results/huella-*.txt`, `results/login-1..8.json`, `logs/smoke.log`, `logs/bulk-probe.log` | Huellas antes/después, límite de login, smoke de payloads y falso verde de bulk-import |
| `scripts/` | `invariantes.cjs`, `sampler.ps1`, `qsampler.ps1`, `actividad.sql`, `autocannon-extra.cjs`, `login-probe.cjs`, `onprem-probe.cjs`, `bulk-probe.cjs`, `smoke.cjs`, `q*.sql`, `huella.sql` |

*Informe generado sin commitear. Evidencia copiada a `erp-frontend\test-results\carga\`.*

---

## (g) Correcciones aplicadas — 2026-12-14 (posteriores a la medición)

**Base:** `backend-erp` `998e09ee` → **`1c749551`** (rama `main`; `origin` y `deploy` empujados y verificados con `git ls-remote`). **Informe completo de la corrección:** `%TEMP%\conc-fix\INFORME-CONCURRENCIA.md`; evidencia en `%TEMP%\conc-fix\` (`concurrencia.cjs`, `rojo-final.*`, `verde-final2.*`). **Sin commitear** (lo hará el root). `erp_db`, `erp_uat2` y on-premise no se tocaron; `:3000`/`:4200`/`:4300` no se reiniciaron.

### Cómo se verificó

Base desechable **`erp_fixconc`** (`db:recreate`; borrada al terminar) + backend efímero en **`:3302`**; script propio `%TEMP%\conc-fix\concurrencia.cjs` (10 escenarios con `Promise.all` real: los 3 fallos + los 7 que ya cumplían; `apply-balance` con saldo a favor inicial 120 para que el verde quede en **a favor 40**). A/B limpio: `git stash` + `db:recreate` + build → rojo; `stash pop` + build → verde.

| Escenario | Antes (`998e09ee`) | Después (`1c749551`) |
|---|---|---|
| 2×`purchase-invoices/:id/confirm` | 2×201; 2 asientos `ASI-000003/004`; 2 movimientos (qty 10); stock 0→10 | **201+400**; 1 asiento; 1 movimiento qty 5; stock **0→5**; `transactionId` = el asiento |
| 2×`stock-exits/:id/confirm` | 2×201; 2 movimientos `MANUAL_OUT` (qty 4); stock 10→6; 2 asientos `ASI-000036/037` | **201+400**; 1 movimiento qty 2; stock **10→8**; 1 asiento |
| 2×`incoming-payments/apply-balance` (80+80 sobre 100) | 2×201; 2 reconciliaciones (160); paid 80 / balance 20; socio 40 con 160 aplicados | **201+400**; 1 reconciliación (80); paid 80 / balance 20; a favor **40** |
| 7 escenarios que ya cumplían | PASS | **siguen PASS** |

`RESULTADO`: rojo **10 escenarios / 13 invariantes FAIL** (`rojo-final.json`); verde **10 escenarios / 0 FAIL** (`verde-final2.json`).

### Causa y arreglo

- **P0/P1 (misma causa):** `confirm` leía `DRAFT`/`OPEN` **fuera** de la tx y dentro no tomaba lock ni revalidaba; `_persist` crea un `JournalEntry` nuevo sin idempotencia por documento. Arreglo: `lockDocument(tx, <familia>, id)` como primera sentencia de la tx (mismo lock que `cancel`), relectura fresca dentro del lock y 400 si ya no está en el estado de partida (la primera sigue 201). `apply-balance`: `cobro:tenant:factura` (misma clave que `createOne`) + `socio:tenant:socio` antes de leer/validar/actualizar.
- **Barrido (mismo hueco):** `stock-entries` (`sen`), `stock-adjustments` (`sa`, cubre `stock-counts.adjust`), `stock-transfers` (`st`), `purchase-receipts` (`pr`), `purchase-orders` (`po`), `delivery-orders` (`do`), notas de crédito venta/compra (`scn`/`pcn`), `production-orders` (`prod`: plan/release/revert/cancel/close/reopen), `bank-statements.post/unpost` (`bs`, con reclamo atómico `updateMany`), `landed-costs` (`lc`), `fixed-assets.dispose` (`fa`), `journal-entries.post` (`je`), `stock-counts` (`sc`). `sale-invoices.confirm` es no-op idempotente por diseño (se afirma). `stock-transfers`/`purchase-receipts`/notas no tienen endpoint de doble confirmación (el alta confirma en su tx); sus métodos se blindaron igualmente.
- **Idempotencia de asientos:** no se añadió unicidad `(sourceDocumentType, sourceDocumentId)` porque `ADVANCE_APPLICATION` y otras familias comparten `sourceDocumentId = 0`; la garantía de un solo asiento por confirmación es el lock + la revalidación (probada por script y E2E).
- **Rendimiento:** `User.lastActivityAt` pasa de un `UPDATE` por request a **máx. 1/minuto/usuario/proceso** (`8a9eeff0`; unitario nuevo). **`DocumentSeries`** se evaluó y **no se cambió**: el `UPDATE … RETURNING` es atómico y la fila queda bloqueada hasta el commit porque el número se asigna dentro de la tx; `nextval`/reserva por bloques rompería la contigüidad por serie/sucursal. Recomendación para decisión: aceptar huecos con secuencia o separar series por sucursal/usuario, y re-medir con k6. **Índices:** sin cambio (PK; tablas pequeñas con seq scan por planificador); el coste real es la repetición de lecturas por request (caché de catálogos, otro alcance). No se re-midió k6 (declarado).

### Commits

`cfe7e4b4` (P0 F. Compra), `2e71485a` (P1 salida), `eb1c4e19` (P1 `apply-balance`), `0e79f438` (barrido), `8a9eeff0` (perf auth), `9b27e0da` (E2E nuevo), `1c749551` (CHANGELOG, entrada 2026-12-14 (85)).

### Gates y prueba nueva

- **E2E nuevo:** `backend-erp/test/concurrency-confirmations.e2e-spec.ts` — 7 casos con `Promise.all` real (P0 compra, P1 salida, P1 `apply-balance` + barrido: entrada, ajuste, pedido de compra y `plan` de producción). Dirigido: 4 suites / **14 tests** en verde (con `bank-statements`, `payment-concurrency`, `delivery-reserve-concurrency`).
- `npm test`: **379 suites / 4640 tests** en verde (mocks de tx actualizados; sin cambiar expectativas de negocio).
- `npm run gate:rapido`: **7/7** en verde (188 s; re-ancladas por contenido las declaraciones de `derived-invariants` que movieron línea; **sin subir líneas base**).
- `npm run typecheck:all` 0; `npm run lint:ci` 0/0; `npm run build` 0.

### Límites declarados

`apply-balance` serializa por factura y por socio, pero `createOne` solo toma el lock de factura (facturas distintas del mismo socio, un cobro + una aplicación, podrían perder el saldo del socio). `production-issues/receipts.create` validan el pendiente fuera de la tx (sobre-consumo concurrente, carrera distinta). `commission-settlements.contabilizar` no se tocó. Throttle de `lastActivityAt` por proceso. No se corrió la suite E2E completa ni k6; no se midió con dos procesos backend.

---

## (h) Remedición post-`DocumentSeries` — 2026-12-14 (T-perf)

**Base:** `backend-erp` **`ad9dd8be`** → commits `673713a9` (`perf(series)`), `339b9e4e` (`test(series)`), `d9826fdc` (`feat(series): audit:series-gaps`), `9c6f8b4e` (`fix(stock): orden determinista…`), `ecc70942` (`test(perf): p99 en k6`) y `0a563928` (`docs(changelog)`). Se empujan a `origin` y `deploy`; ambos espejos verificados con `git ls-remote` en **`0a563928c15f99f550ca74945fdcc475a49e6a83`** (el `pre-push` corrió la suite completa 381/4.682 en `origin` y el sello por contenido omitió la segunda pasada en `deploy`).
**Entorno:** base desechable **`erp_k6_perf`** (`db:recreate`) + backend efímero **`:3301`**; mismo host compartido que la medición original; `:3000`, `:4200`, `:4300`/`:8443`, `erp_db` y `erp_uat2` intactos. Evidencia en **`%TEMP%\perf-series\`** (logs, resultados, scripts) y copia en **`erp-frontend\test-results\perf-series\`**. `erp_k6_perf` se eliminó y `:3301` se apagó al cierre.
**Nota de línea base:** en `ad9dd8be` la venta ya rendía bastante mejor que en la fotografía de `bf31d9db` (sección B): entre medio entró el throttle de `User.lastActivityAt` (`8a9eeff0`) y la host estuvo menos cargada. La línea base de esta sección es la **re-medida** en `ad9dd8be` con las mismas condiciones que el «después»; no se compara contra las cifras de las 14:40.

### H.1 Línea base medida (`ad9dd8be`, código anterior)

| Escenario | Carga | Requests / iters | Throughput | p50 | p95 | p99 | Errores | Esperas de lock (DS) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| k6 `sale-invoice-load` (small, 5 VUs, rampas 10+30+10 s) | 5 VUs | 494 req / 493 it | 9,85 req/s | 383 ms | **790 ms** | **1,16 s** | 0 % | n/d en esta corrida |
| ídem, repetición enfocada #1 | 5 VUs | 399 req / 398 it | 7,94 req/s | 444 ms | **1,05 s** | **1,32 s** | 0 % | **166/166** (solo DS), max **1,65 s**, p95 0,81 s |
| ídem, repetición enfocada #2 | 5 VUs | 406 req / 405 it | 8,10 req/s | 453 ms | **1,07 s** | **1,42 s** | 0 % | **167/168**, max **1,32 s**, p95 0,72 s |
| ídem, 5 VUs **constantes** 30 s | 5 VUs | 234 req / 233 it | 7,57 req/s | 543 ms | **1,34 s** | **1,83 s** | 0 % | **127/127**, max **1,89 s**, p95 1,04 s |
| ídem, **10 VUs constantes** 30 s | 10 VUs | 234 req / 233 it | 7,47 req/s (no escala) | 1,14 s | **2,89 s ✗** | **4,36 s ✗** | 0 % | **309/309**, max **4,04 s**, p95 2,41 s |
| k6 `kardex-report` (ítem 22, 0 mov.) | 5 VUs | 5.406 req / 5.405 it | 107,8 req/s | 36,8 ms | 58,0 ms | 71,8 ms | 0 % | — |
| k6 `kardex-report` (ítem 4, 20 movimientos) | 5 VUs | 4.894 req / 4.893 it | 97,6 req/s | 42,0 ms | 64,5 ms | 80,8 ms | 0 % | — |
| k6 `bulk-import-concurrency` (200 filas/VU) | 5 VUs | 21 req / 20 it | 0,37 req/s | 12,49 s | 13,45 s | 13,59 s | 0 % | — (locks de stock) |
| k6 `multitenant-isolation` (2 tenants, 5 VUs) | 5 VUs | 578 req / 576 it | 11,51 req/s | 337 ms | 626 ms | 718 ms | 0 % | — |
| `npm run perf`: venta | 5 conn | 137 | 9,14 req/s | 498 ms | — | 1.191 ms | 0 | — |
| `npm run perf`: compra / traspaso | 5 conn | 353 / 366 | 23,5 / 24,4 req/s | 161 / 197 ms | — | 790 / 338 ms | 0 | — |
| `npm run perf`: multitenant (1 partner/ítem por tenant) | 2×5 conn | 85 | 5,67 req/s | 772 ms | — | **2.137 ms** | 0 | — |
| concurrencia `series` (20 altas en paralelo) | 20 | 20×201 | — | — | — | — | 0 | 20 códigos únicos y **contiguos**; `nextNumber` +20 |
| `perf` completo | — | — | — | — | — | — | — | **exit 0**: todos los SLA pasaban ya en `ad9dd8be` |

**Lectura de la base:** la fila de `DocumentSeries` seguía siendo el serializador: con 5 VUs constantes el throughput se estancaba en **7,6 req/s** y **127/127** esperas de lock eran el `UPDATE "DocumentSeries"`; al subir a 10 VUs el throughput **no subía** (7,47 req/s) y la espera máxima trepaba a **4,04 s** (p95 2,89 s, p99 4,36 s, umbral k6 roto). La CPU del proceso Node era 61–70 % de un núcleo: la cola era de lock, no de CPU.

### H.2 Diseño elegido y por qué

**Elegido: asignación del correlativo FUERA de la transacción del documento (autocommit, cliente raíz).** `DocumentSeriesService.nextDocumentCode` conserva su firma (`tx` por compatibilidad: el código se sigue generando antes de insertar), pero `_consumeSeries` y `_healSeriesCounter` ejecutan el `UPDATE "DocumentSeries" SET "nextNumber" = "nextNumber" + 1 … RETURNING "nextNumber" - 1` contra `this.prisma` (cliente raíz, **autocommit**): la sentencia es su propia transacción, el lock de fila se libera al terminar la sentencia (microsegundos) y **`nextNumber` se actualiza en la misma operación atómica** (la UI y `peekNextDocumentCode` siguen viendo el próximo número coherente). El chequeo de colisión (`SELECT 1 … AS taken`) y el auto-sanado (`AS maxnum` + `UPDATE … WHERE nextNumber <= max`) pasan también a autocommit; el reintento por rondas (T131) y el cache por proceso se conservan.

Evaluación de alternativas:

- **(a) fuera de la tx / autocommit** — **elegida**. Cambio mínimo (un servicio), sin DDL, `nextNumber` coherente, único por construcción (`UPDATE … RETURNING` atómico), sin deadlocks con la tx del documento (la sentencia solo toca la fila de la serie y no espera por ninguna tx de documento). Coste: **huecos** si el documento falla después de reservar (política en H.3).
- **(b) secuencia PostgreSQL por serie (`nextval`)** — `nextval` no es transaccional y es libre de lock, pero exige DDL por serie (crear/borrar/renumerar al editar `startNumber`/continuar), `setval` para sanar colisiones, y `nextNumber` para la UI deja de estar en la misma operación atómica (habría que actualizarlo aparte, con otra escritura a la fila caliente). Misma política de huecos que (a). Más superficie y migración por un beneficio que (a) ya da.
- **(c) bloques / allocator por proceso (`+N` una vez cada N)** — menos escrituras a la fila, pero **pierde bloques enteros** al reiniciar/crashear (huecos de N) y complica la coherencia de `nextNumber`/preview y multi-proceso. Peor contigüidad sin beneficio medible: la fila ya no es el cuello con (a).
- **(d) reducir el tiempo de la tx** (mover trabajo no crítico) — ortogonal; se atacó lo que el benchmark justificó: la serie (a) y el orden de locks de stock (H.5). No se tocaron includes del kardex ni índices: el kardex no cambió (H.4) y el resto no era cuello en `ad9dd8be`.

**Motor único / cobertura.** Todos los llamadores de `nextDocumentCode` (ventas, compras, NC/ND, devoluciones, cobros/pagos, inventario, producción, cancelaciones, landed cost, revalorización) pasan por el mismo método y heredan el cambio. Se completó `DOC_TYPE_TABLE` (movido a `document-series.constants.ts`): faltaban **4 tipos** de `ALL_SERIES_DOC_TYPES` y quedaban fuera del auto-sanado y del `taken`: `SALE_CANCELLATION`/`PURCHASE_CANCELLATION` → `DocumentCancellation`, `LANDED_COST` → `LandedCost`, `STOCK_REVALUATION` → `StockRevaluation`. Ahora el mapa cubre los 31 tipos con serie. Las numeraciones que **no** usan serie (asientos `ASI`, grupos `RCN`, empleados, activos fijos, artículos, login/`posInvoices` de venta menor, cobro del POS) siguen con `generateCode`/secuencias; **no se cambiaron** (no son la fila de `DocumentSeries` y cambiar el POS sería cambio de contrato).

### H.3 Política de huecos (decisión declarada)

- **Operación normal: correlativo contiguo por serie.** Cada reserva incrementa `nextNumber` de a uno y el documento inserta ese mismo número. 20 altas concurrentes ⇒ 20 códigos únicos y contiguos; `nextNumber` +20 exacto (medido antes y después: H.4/H.6).
- **Fallo DESPUÉS de reservar: hueco permitido.** La tx del documento puede fallar tras recibir el código (p. ej. `Stock físico insuficiente` al confirmar la factura, que valida stock **después** de generar el código). El número ya consumido **no se devuelve**: queda un hueco. No se renumera ni se reutiliza (reutilizarlo bajo concurrencia rompería la unicidad; renumerar rompería códigos ya impresos/enviados). **No hay facturación electrónica de por medio**; si en el futuro se exige correlativo fiscal estricto, la alternativa es volver a retener el lock (aceptando la serialización) o una secuencia fiscal por serie con su propia política.
- **Cómo se audita:** `npm run audit:series-gaps` (script nuevo, **solo lectura**, `--self-test` 5/5; **no es gate**: los huecos son un hecho operativo). Por `(tenantId, tabla, prefijo)` reporta: (1) **huecosDentro** = números ausentes entre el mínimo y el máximo emitidos; (2) **colaReservada** por serie = `nextNumber - 1 - maxEmitido` (>0 si el último intento falló; vuelve a 0 con el siguiente documento); (3) **reservadosSinEmitidos** informativo (contador avanzado sin ningún documento: puede ser limpieza/borrado en bases de prueba, no entra en el veredicto); (4) **duplicados** (fallo de integridad; sale con 1). `--fail-on-gaps` convierte los huecos en rojo si se usa como control puntual. **Límite declarado:** un hueco *anterior al primer documento emitido* de un prefijo no es distinguible de una serie que arrancó más tarde (continuada, saneada o con `startNumber` alto); si hay un documento posterior, el hueco sí aparece como `huecosDentro`.
- **Evidencia (base `erp_k6_perf`):** sonda con factura de venta sobre ítem con stock 0 ⇒ `400 Stock físico insuficiente…`; `nextNumber` 4162 → 4163 (reservado), siguiente factura correcta `FVE-4163`, `nextNumber` 4164; emitidos `…4161, 4163`. `npm run audit:series-gaps -- --tenant=1` ⇒ `SALE_INVOICE FVE … emitidos=41 min=4122 max=4163 huecosDentro=1 [4162] duplicados=0`. El caso está fijado en `test/document-series-numbering.e2e-spec.ts` (en rojo antes del arreglo: `Expected: 22, Received: 21`).

### H.4 Comparativa antes / después (mismas condiciones)

**k6 `small` completo** (`npm run perf:k6`, 5 VUs, 4 escenarios + bulk + multitenant; `K6_LATENCY_MODE=enforce`):

| Escenario | Antes (`ad9dd8be`) | Después (final) | Δ |
|---|---|---|---|
| `sale-invoice-load` | 493 it · 9,85 req/s · p50 383 ms · p95 **790 ms** · p99 **1,16 s** | 592 it · 11,80 req/s · p50 365 ms · p95 **486 ms** · p99 **540 ms** | +20 % throughput · p95 −38 % · p99 −53 % |
| `kardex-report` (ítem 22) | 5.405 it · 107,8 req/s · p95 58 ms · p99 72 ms | 5.218 it · 103,9 req/s · p95 61 ms · p99 76 ms | sin cambio significativo (ruta no tocada; ruido) |
| `bulk-import-concurrency` | 20 it · p50 12,49 s · p95 13,45 s · p99 13,59 s · 0 % err | 16 it · p50 17,39 s · p95 18,36 s · p99 18,61 s · **0 % err** | dentro de SLA (45 s/55 s); ver H.5 |
| `multitenant-isolation` | 576 it · 11,51 req/s · p50 337 ms · p95 626 ms · p99 718 ms · 0 fugas | 461 it · 9,21 req/s · p50 477 ms · p95 583 ms · p99 624 ms · 0 fugas | throughput/p50 con ruido del host; p95/p99 mejor; 0 fugas |
| **exit** | 0 | **0** (7 escenarios, todos los SLA) | — |

**Venta enfocada, 5 VUs** (rampas 10+30+10 s, dos repeticiones):

| Corrida | Iters | req/s | p50 | p95 | p99 | Esperas de lock (DS) |
|---|---:|---:|---:|---:|---:|---|
| antes #1 | 398 | 7,94 | 444 ms | 1,05 s | 1,32 s | 166/166, max 1,65 s |
| antes #2 | 405 | 8,10 | 453 ms | 1,07 s | 1,42 s | 167/168, max 1,32 s |
| después #1 | 473 | 9,25 | 405 ms | 785 ms | 1,04 s | **0** |
| después #2 | 679 | 13,51 | 291 ms | 487 ms | 699 ms | **0** |

**Venta con VUs constantes 30 s (techo; `K6_VUS`/`K6_DURATION`, sin rampas):**

| Carga | Antes | Después | Δ |
|---|---|---|---|
| **5 VUs** | 233 it · 7,57 req/s · p50 543 ms · p95 1,34 s · p99 1,83 s · 127 locks DS (max 1,89 s) | 358 it · 11,82 req/s · p50 411 ms · p95 **513 ms** · p99 **1,04 s** · **0 locks** | **+56 %** throughput · p95 −62 % · p99 −43 % |
| **10 VUs** | 233 it · 7,47 req/s · p50 1,14 s · p95 **2,89 s ✗** · p99 **4,36 s ✗** · 309 locks DS (max 4,04 s) | 430 it · 14,24 req/s · p50 723 ms · p95 **820 ms** · p99 **857 ms** · **0 locks** | **+91 %** throughput · p95 −72 % · p99 −80 % · pasa de **rojo a verde** (SLA 1,5 s / 3 s) |
| **20 VUs** | no medido (10 VUs ya rompía) | 400 it · 13,22 req/s · p50 1,52 s · p95 **1,73 s ✗ (umbral 1,5 s)** · p99 **1,90 s ✓** · 0 errores · **0 locks** | — |

**`npm run perf` (autocannon, 5 conexiones / 15 s):**

| Escenario | Antes | Después |
|---|---|---|
| venta | 9,14 req/s · p50 498 ms · p99 1.191 ms | **11,0 req/s · p50 387 ms · p99 1.133 ms** |
| compra | 23,5 req/s · p99 790 ms | **28,0 req/s · p99 273 ms** |
| traspaso | 24,4 req/s · p99 338 ms | 25,9 req/s · p99 415 ms |
| kardex | 151,3 req/s · p99 67 ms | 150,0 req/s · p99 65 ms |
| multitenant (1 partner/ítem) | 5,67 req/s · p50 772 ms · p99 **2.137 ms** | 6,34 req/s · p50 782 ms · p99 **1.001 ms** |

**Kardex poblado (ítem 4):** antes 4.893 it · 97,6 req/s · p50 42 ms · p95 64 ms · p99 81 ms (20 movimientos) → después 4.279 it · 85,3 req/s · p50 49 ms · p95 77 ms · p99 96 ms (40 movimientos; más trabajo por request). La ruta del kardex **no se tocó**; no se atribuye a la serie.

**Recursos y locks (`pg_locks` muestreado cada 400 ms + CPU/RSS del proceso):**

| Corrida | CPU (de 1 núcleo) | RSS máx | Conexiones máx | Locks en espera | De ellos `DocumentSeries` |
|---|---|---:|---:|---:|---:|
| antes 5 VUs const. | 69,9 % | 624 MB | 6 | 4 (pico muestreo) | **127/127** (qsampler) |
| antes 10 VUs const. | 63,5 % | 634 MB | 20 | 9 | **309/309**, max 4,04 s |
| después 5 VUs const. | 98,7 % | 782 MB | 9 | 0 | **0** |
| después 10 VUs const. | 93,6 % | 643 MB | 50* | 0 | **0** |
| después 20 VUs const. | 94,3 % | 643 MB | 50* | 0 | **0** |
| después k6 small (final) | 58,8 % (193 s/328 s) | 1.111 MB | 57 (pool 50 + orquestador) | 4 | **0** (184 locks de stock advisory en bulk) |

(*) El pool creció a 50 con 10/20 VUs (se reutilizaron conexiones ociosas); en las enfocadas de 5 VUs el pico fue 9–10. El RSS de las enfocadas de 5 VUs "antes" (1,45 GB) refleja el pool de 50 ya calentado por la corrida `small` previa; en la comparación enfocada limpia (const. 5 VUs) fue 624 MB antes vs 782 MB después.

**Concurrencia de numeración (script `concurrencia.cjs series`):** antes 20×201, 20 códigos únicos y contiguos, `nextNumber` +20. Después, dos corridas: `FVE-4122…4141` y `FVE-4142…4161`, 20 únicos/contiguos, `nextNumber` +20 exacto, 0 errores, 0 duplicados. **La contigüidad en operación normal se conserva.**

### H.5 Hallazgo colateral del benchmark: deadlock de locks de stock en `bulk-import-concurrency`

En la **primera** corrida posterior (solo con el cambio de series), el `small` completo falló **solo** en `bulk-import-concurrency`: **3 de 15** importaciones con `500` y `40P01 se ha detectado un deadlock` en `lockStockKey` → `upsertStock` → `applyIncomingStock` (`stock-entries.confirm`). El `DETALLE` de PostgreSQL mostró dos transacciones esperándose mutuamente sobre los advisory locks `7:227:11` y `7:235:11` (dos artículos del mismo tenant/almacén): cada confirm recorre sus líneas y toma el lock de stock línea a línea; si dos entradas concurrentes recorren sus líneas en **orden distinto**, se produce el abrazo mortal. Se reprodujo de forma determinista con una sonda propia: 5 entradas de 200 líneas concurrentes en órdenes opuestos ⇒ **2 de 5 con `40P01`**.

**Arreglo (commit `9c6f8b4e`):** en `stock-entries.confirm`, antes de `applyIncomingStock`, se ordenan las líneas por `(almacén, artículo, id)` (`stockItems`). Todas las transacciones adquieren los locks de stock en el mismo orden; no cambia qué se escribe ni los importes (solo puede cambiar el id relativo de los movimientos de kardex de una misma entrada). A/B: misma sonda en órdenes opuestos ⇒ **5/5 `201`, 0 deadlocks**; `bulk-import-concurrency` del `small` final ⇒ **16/16, 0 % errores** y **exit 0**. Es un defecto **preexistente** de ordenación de locks (no de la numeración), expuesto al quitar la serialización que la fila de `DocumentSeries` imponía en la creación de borradores; queda declarado porque el benchmark lo justificó.

### H.6 Tests, gates y A/B rojo→verde

- **Unitario (rojo antes):** `document-series.service.spec.ts` con la prueba «el correlativo se consume en autocommit contra el cliente raíz, NO dentro de la tx» ⇒ **1 failed / 51 passed**; tras el cambio **52/52**. Mocks de `$queryRaw`/`$executeRaw` movidos al cliente raíz; se afirma que `tx.$queryRaw`/`tx.$executeRaw` no se llaman.
- **E2E de numeración (rojo antes):** `test/document-series-numbering.e2e-spec.ts` ⇒ **4 passed / 1 failed** (`fallo tras reservar el número…`: `Expected: 22, Received: 21`); tras el cambio **5/5**: 20 altas concurrentes únicas y contiguas + `nextNumber` +20; hueco por fallo con `huecosDentro=[4162]`; serie por sucursal (la default de la sucursal gana a la global); serie por tipo (FRV no consume FVE); serie por año (la que cubre la fecha).
- **Regresión E2E dirigida (16 suites, todas verdes):** `document-series-numbering` (5), `concurrency-confirmations`, `f2-reserva-factura-final`, `purchase-flow`, `sale-credit-note-iva`, `concurrency-documents`, `sales-flow`, `incoming-payments`, `payment-concurrency`, `landed-costs`, `stock-revaluations`, `production-orders`, `production-issues`, `production-receipts`, `delivery-reserve-concurrency`, `branch-required`. La tanda de 15 se partió en dos: 12 PASS y el worker de Jest murió por heap (6 GB) tras la 12.ª (**no** es fallo de producto; el proceso salió 134); las 3 restantes PASS aparte (3 suites / 7 tests). Tras el arreglo de stock se repitieron `stock-flow`, `purchase-flow`, `concurrency-confirmations`, `concurrency-documents`, `document-series-numbering` (**5 suites / 61 tests**) y `inventory-exchange-rate`, `stock-initial-tracking`, `batch-serial-flow`, `n07-compra-no-fiscal-descuento`, `production-receipts`, `landed-costs` (**6 suites / 44 tests**), todas en verde.
- **`npm test` (suite completa):** primera pasada **380/381 suites, 4.681/4.682 tests**; el único fallo fue `SetupService › T536: toda cita engineGuard resuelve a un throw REAL`, porque el recorte de `document-series.service.ts` movió la línea citada (`:158` → `:111`). Corregida la cita (y el comentario de `concurrency-documents` que atribuía la serialización de E6 a la numeración), `setup.service.spec` queda **40/40** y la suite completa final ⇒ **381 suites / 4.682 tests en verde** (exit 0).
- **Gates:** `npm run gate:rapido` **7/7 en verde** (96 s); `npm run typecheck:all` **0**; `npm run lint:ci` **0 errores / 0 avisos**; `npm run build` **0**; `audit:series-gaps:self-test` **5/5**; `audit:series-gaps` contra `erp_k6_perf` reporta el hueco 4162; `audit:non-null`, `suppressions`, `collection-caps`, `spec-clock`, `explicit-any`, `fixtures`, `branch-required`, `day-helpers`, `date-class`, `money`, `census:bulk`, `census:inmemory` en verde. `census:bulk:update-baseline` **no** se aplicó: arrastraba deriva ajena (ficheros 914→956) y la cifra que vigila el gate (281 sitios / 0 movibles) no cambia.

### H.7 Veredicto de capacidad actualizado (2 clientes)

- **Antes (`ad9dd8be`):** el techo práctico con SLA p95 < 1,5 s era **~5 escritores concurrentes** (5 VUs const. p95 1,34 s ✓; 10 VUs p95 2,89 s / p99 4,36 s ✗, throughput estancado en 7,5 req/s por la fila de serie).
- **Después:** **10 VUs constantes** pasan con holgura (**p95 820 ms, p99 857 ms, 0 errores, 14,24 req/s**); **20 VUs** sostienen **p99 1,90 s y 0 errores** (13,22 req/s) pero **p95 1,73 s** cruza el umbral de 1,5 s. El proceso Node va al **94–99 % de un núcleo** ya con 5–10 VUs: el cuello ya **no es `DocumentSeries`** sino la CPU de un solo proceso (y el trabajo por request). La fila de serie dejó de aparecer en `pg_locks` (**0** esperas en todas las corridas posteriores; 166–309 antes).
- **Veredicto para 2 clientes:** **APTO con holgura para la operación normal** — hasta **~10 usuarios concurrentes facturando a la vez** con p95 < 1,5 s y p99 < 3 s (2–3× el techo anterior), y hasta **~20 concurrentes** con p99 < 2 s y 0 errores si se acepta p95 ~1,7 s. El throughput de un backend es **~14 req/s** de venta (vs ~7,5 antes) y las lecturas siguen holgadas (kardex 104–150 req/s). Los bloqueantes de integridad de (c) ya estaban cerrados en `1c749551`; el «import masivo» sigue siendo la operación más lenta (200 filas ≈ 13–19 s por archivo, 5 VUs compiten entre sí; sin deadlocks tras `9c6f8b4e`). **Siguiente cuello si se quiere más:** CPU del proceso Node (un núcleo) — el `large` (25 VUs) y el multi-proceso/instancias quedan **no medidos**; `medium` (10 VUs) queda validado por esta medición con VUs constantes (30 s, no el perfil de 60 s del README).

### H.8 Limitaciones y lo no medido

1. **Host compartido y ruidoso:** las repeticiones de 5 VUs variaron 9,25–13,51 req/s y p99 0,70–1,04 s; `multitenant-isolation` del `small` bajó de 11,5 a 9,2 req/s en una corrida (p95/p99 mejoraron). Los números son orientativos, no benchmark certificado.
2. **La línea base de esta sección se re-midió en `ad9dd8be`**; las cifras de B (14:40, `bf31d9db`) no son comparables (host más cargado y sin el throttle de `lastActivityAt`).
3. **`K6_VUS`/`K6_DURATION` son variables nativas de k6:** al usarlas para el techo, los escenarios corren con VUs **constantes** (sin rampas) y `K6_PROFILE` no aplica; las corridas de 5 VUs con rampas y las de 5/10/20 constantes se reportan por separado. `medium` (60 s) no se corrió; `large` (25) y `enterprise` (50) tampoco.
4. **20 VUs:** p95 1,73 s > 1,5 s (umbral del repo); p99 1,90 s ✓. No se probó 15 VUs ni se afinó el punto exacto de cruce (entre 10 y 20).
5. **Bulk:** la línea base pasó 20 imports y la primera corrida posterior falló 3/15 por deadlock de stock (H.5); no es una tasa de fallo estable (sonda 5×200: 2/5 en órdenes opuestos antes; 0/5 después). El arreglo cubre el orden en `stock-entries.confirm`; **no** se ordenan las líneas en el resto de flujos (`applyOutgoingStock`, traspasos, etc.) — un deadlock entre una entrada y otro flujo con orden distinto queda fuera de lo medido.
6. **Huecos:** la política se probó con un fallo de stock; no se enumeran los fallos posibles de cada familia. Un hueco anterior al primer documento emitido no es distinguible por `audit:series-gaps` (declarado). No hay facturación electrónica.
7. **Línea base de `census:bulk`:** no se actualizó (deriva ajena); el gate pasó (281/0) y las claves de `document-series` en el baseline quedan con la forma `tx.` anterior (el gate no compara contenido, solo cifras). No se tocó para no mezclar cambios ajenos.
8. **Bajo el capó de la 1.ª corrida posterior:** no se aisló por qué el `StockEntryItem` de un import quedó en un orden distinto del otro (Prisma inserta las líneas anidadas en orden inverso al array y la lectura de `confirm` no fija `orderBy`); el arreglo hace el orden determinista **en la lectura/lock** y no depende de esa causa.
9. **No medido:** dos procesos backend (multi-instancia), WAN/TLS, soak, `bulk-import` de artículos (`perf`) que sigue siendo falso verde (`created: 0`), y el resto de familias de documentos en carga (solo venta/compra/traspaso/kardex/bulk/multitenant).

### H.9 Limpieza y estado de servicios

| Acción | Resultado |
|---|---|
| Backend efímero `:3301` | **Detenido** al cierre; puerto libre |
| Base `erp_k6_perf` (+ shadow) | **Eliminada** (`DROP DATABASE`); `erp_db`/`erp_uat2`/on-premise no se tocaron |
| `:3000` / `:4200` / `:4300` / `:8443` | Vivos y sin reiniciar; `erp-onprem` no se tocó |
| `erp_test` | Solo el uso normal de `npm run test:e2e` (sincronización de esquema y suites dirigidas) |
| Evidencia | `%TEMP%\perf-series\` + copia `erp-frontend\test-results\perf-series\` |
| `docs/plans/informe-carga.md` | Actualizado en la raíz, **sin commitear** (lo hará el root) |
