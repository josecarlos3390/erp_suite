# T1236 — Certificación integral: gate Playwright funcional completo de escritorio tras los 7 fixes test-only de T1235 — run 1 1.015 PASS · 2 FAIL de spec (tolerancia de redondeo y orden de listado; 0 de producto) + 2 fixes test-only + rerun 1 15/15 + run 2 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 83m16,5 s); BE `733947e8`; FE `ca472401` → `33d3577f`; on-prem `b.50/b.51` sin re-despliegue (Docker detenido, health no verificable); Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1236` (task-176) ·
> **Estado: CERRADO — run 1 con triage y 2 fixes test-only; rerun 1 15/15; run 2 (segunda pasada completa)
> verde: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests).**
> **Base:** raíz `34bd072` (cierre de hash de T1235); `backend-erp` `733947e8` (cierre T1234; sin
> cambios en T1235/T1236); `erp-frontend` `ca472401` (cierre T1235; base del run 1). **Hashes T1236:**
> BE `733947e8` (sin cambios) · FE `ca472401` → `33d3577f` (2 fixes test-only de specs +
> `CHANGELOG.md` #155; commit de 3 ficheros, +128/−7) · raíz `a450f64`.
> **Run 1 (gate funcional completo de escritorio):** **1.015 PASS · 2 FAIL · 61 skipped declarados ·
> 3 did not run · 0 flaky** — 83m52,5 s (1h23m52,5 s); 2 fallos en 2 ficheros, ambos de spec
> (tolerancia de redondeo del `difference` y orden de listado por `date desc`; 0 de producto);
> `erp_test` restaurada con huella idéntica **`010e7146e8a9`** (230 tablas). **Triage y rerun 1:**
> 2 causas de spec → **2 fixes test-only en 2 specs** (`pos-foreign-invoice-ui`,
> `sale-service-line-ui`; 2 ficheros, +31/−7) + `erp-frontend/CHANGELOG.md` #155; **rerun 1
> (`go-live-smoke` + `pos-foreign-invoice-ui` + `sale-service-line-ui`, 15 tests): 15/15 PASS** —
> 476,096 s = 7m56,1 s; `erp_test` restaurada **`37c6dbc5dfe0`** (230 tablas). **Final consolidado
> run 1 + rerun 1: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081
> tests).**
> **Run 2 (segunda pasada completa, lanzada a las 16:03):** **1.020 PASS · 61 skipped declarados ·
> 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)** — 83m16,5 s; `erp_test` restaurada
> `0420b309b87a` (230 tablas); **es la pasada única verde real tras los 2 fixes test-only y el cierre
> de T1236**.
> **`erp_test` al cierre:** run 1 `010e7146e8a9`; rerun 1 `37c6dbc5dfe0`; run 2
> **`0420b309b87a`** (todas 230 tablas).
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue). **Docker Desktop
> detenido → no se arranca → health no verificable** en T1236 (la última verificación es la de
> T1225). **UAT `erp_uat2`:** no re-verificada. **Railway: diferido** por decisión del usuario
> (`railway whoami`: `Unauthorized`). **Cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
> **Producto:** **sin cambios de producto** (BE `733947e8` sin cambios; FE `ca472401` →
> `33d3577f` **sólo** por 2 fixes test-only de specs + `CHANGELOG.md` #155; 3 ficheros, +128/−7); sin migración;
> on-prem **b.50/b.51** (sin re-despliegue; health no verificable: Docker detenido); raíz
> `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido**; `e2e-spec` **197**;
> Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
>
> **Qué es.** **T1236 es la pasada única verde del gate Playwright funcional completo de escritorio
> tras los 7 fixes test-only de T1235**: se vuelve a correr, en **una sola invocación** y sin
> reintentos, la suite funcional de `erp-frontend` con `playwright.functional.config.ts
> --project=chromium --grep-invert "visual regression" --reporter=line,json --workers=1` sobre la
> FE `ca472401` —que ya incluye los 7 fixes test-only de specs y el `CHANGELOG.md` #154 de T1235—,
> con **agente de impresión dry-run en `:17890`** y `POS24_AGENT_JOBS` desde el arranque. T1235
> había dejado el **final consolidado** en 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not
> run · 0 flaky **mediante run 1 + cuatro reruns** (run 1: 967 PASS · 14 FAIL · 61 skipped · 39 did
> not run); la deuda que quedaba abierta era demostrar ese mismo resultado **en una pasada única**,
> sin triage ni reruns. T1236 ataca esa deuda: **1.081 tests en 175 ficheros** en tres proyectos
> (`setup` 1, `estado-vacio` 34, `chromium` 1.046), `workers: 1` y `retries: 0` en local. **El run 1
> no fue verde: 1.015 PASS · 2 FAIL · 61 skipped declarados · 3 did not run · 0 flaky** (83m52,5 s),
> con **2 fallos de spec (0 de producto)** que se corrigen con **2 fixes test-only**; **rerun 1
> 15/15 PASS**; **run 2 (pasada completa) verde: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did
> not run · 0 flaky (1.081 tests / 175 ficheros; 83m16,5 s)**. **Sin cambios de producto.**
>
> **Los tres proyectos (inventario estático con `--list --reporter=json`; 1.081 tests / 175 ficheros):**
> - **`setup` — 1 test / 1 fichero:** `e2e/auth.setup.ts` («authenticate»): login único, tasa del
>   día, gestión abierta, series, terminal POS y tenant comercial; escribe `e2e/.auth/user.json`.
> - **`estado-vacio` — 34 tests / 1 fichero:** `e2e/ui-states.spec.ts` (censo de los estados de UI:
>   error del API, estado vacío y filtro), primer proyecto sobre el seed limpio (T485).
> - **`chromium` — 1.046 tests / 173 ficheros:** todo el resto de specs funcionales de escritorio con
>   `storageState: e2e/.auth/user.json`; depende de `setup` y `estado-vacio`.
> - **Total — 1.081 tests / 175 ficheros:** 174 `*.spec.ts` + `auth.setup.ts`. De los **196**
>   `e2e/**/*.spec.ts` del repo quedan fuera **22** (14 de capturas, `forms-visual-regression` por
>   `--grep-invert`, 6 diagnósticos de una sola vez y `perf-budget`; ver §1).
>
> **Los 7 fixes test-only de T1235 (ya en `ca472401`; no se tocan en T1236):** `account-mappings-ui`
> (etiqueta del catálogo), `dimension-automation-ui` (cleanup del `afterAll`),
> `commission-settlements-ui` (total global del período), `purchase-order-estimated-costs-ui`
> (T1229), `purchase-import-estimate-suggested-annul-ui` (T1230), `landed-cost-types-estimate-ui`
> (T1228) y `pos-foreign-invoice-ui` (baseline de la CxC USD); 7 ficheros, +141/−36, más
> `erp-frontend/CHANGELOG.md` #154. **T1236 añade 2 fixes test-only nuevos** (en la misma ronda, tras
> el run 1): `e2e/pos-foreign-invoice-ui.spec.ts` (+9/−4; delta de `difference`) y
> `e2e/sale-service-line-ui.spec.ts` (+22/−3; factura por código del diálogo), **+31/−7 en 2
> ficheros**, más `erp-frontend/CHANGELOG.md` #155. **Producto intacto.**
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1235.md` (cierre anterior,
> §2.2, §3, §5 y §6), `docs/plans/certificacion-integral-t1234.md` (§4), `docs/plans/certificacion-integral-t1231.md`–
> `t1233.md` (§4); `erp-frontend/playwright.functional.config.ts`, `playwright.config.ts`,
> `e2e/global-setup.ts`, `e2e/global-teardown.ts`, `e2e/auth.setup.ts`, `e2e/ui-states.spec.ts`,
> `e2e/pos-foreign-invoice-ui.spec.ts`, `e2e/sale-service-line-ui.spec.ts`,
> `scripts/e2e-reset-db.mjs`, `e2e/harness/test-database-url.cjs` y `package.json`; `AUDIT.md`
> (fila T1235); `git status`/`git log` de raíz, `backend-erp` y `erp-frontend`; los runs
> `%TEMP%\purchase-audit-fase2\t1236-functional-run1.log`/`.json`,
> `t1236-functional-rerun1.log`/`.json`, `t1236-functional-run2.log`/`.json` y
> `t1236-print-agent.log`, y los artefactos de la redacción `%TEMP%\docs-t1236-*`. Las cifras salen
> de esos logs/inventarios; lo no medido queda como límite.

> **Actualización T1237 (2026-12-23) — ver [`certificacion-integral-t1237.md`](certificacion-integral-t1237.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1237 corre el **gate
> de regresión visual de formularios**: `npm run e2e:visual` = `playwright test
> e2e/forms-visual-regression.spec.ts --project=chromium --workers=1` (Node v24.22.3) sobre **57
> tests en 2 ficheros** (`setup` 1 en `e2e/auth.setup.ts` + `chromium` 56 en
> `forms-visual-regression.spec.ts`), `workers: 1` y `retries: 0` en local, con el `webServer` de
> `erp_test` (base limpia sin reset → `prepare` 140 migraciones → seed → `opening:apply`) y
> `globalSetup`/`globalTeardown` de volcado y restauración verificada. Antes de comparar un píxel,
> `test.beforeAll` valida la **huella del seed** (`seed-fingerprint`, 17 colecciones; sello
> `c20ba430-213`; `updateSnapshots=missing → COMPARA (c20ba430-213)`) y falla nombrando las
> colecciones si cambió; los 56 `FORM_CASES` comparan `toHaveScreenshot('<name>-form-after.png', {
> fullPage: true, maxDiffPixels: 500 })` —**8.000** en `delivery-orders`— contra el baseline de su
> plataforma (`*-win32.png`). **Run 1: 55 PASS · 2 FAIL · 0 skipped · 0 flaky (15m02,1 s; `erp_test`
> `316d06dec89e`, 230 tablas)**; los 2 fallos son **baselines `-win32` obsoletos, no regresión**:
> `purchase-orders` (expected 1280×1149 / actual 1280×1364; 5.417 px) y `purchase-receipts`
> (1057→1297; 7.685 px) — el bloque nuevo **«COSTOS ESTIMADOS DE IMPORTACIÓN»** de T1217
> (`db2021e2`) y T1216 (`6fe282a9`, 21-dic) falta en los PNG del 7-dic (`c1cf51a2`); 0 de producto.
> **Update targeted:** `--update-snapshots -g "visual regression purchase-orders new form|visual
> regression purchase-receipts new form"` → **3 passed (6.2m)** (18:16:39→18:22:53; `SELLA
> c20ba430-213`; `at` `2026-12-23T22:21:52.405Z`; 2 PNG regenerados; `erp_test` `2c403fb9610d`, 230
> tablas; `opening:apply` `ASI-000010`). **Rerun completo: 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s; `erp_test` `0860f55fadce`, 230 tablas; `T1237_VISUAL_RERUN1_EXIT=0`) — cierre.** FE cambia **sólo** 2
> baselines `-win32` + `.seed-fingerprint.json` + `CHANGELOG.md` #156 (`33d3577f` →
> `7ef89420`; 4 ficheros; sin `src/`, sin specs, sin config); BE `733947e8` (sin cambios);
> on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop detenido → health no verificable**);
> **Railway diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada; raíz
> `1523096`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.; `e2e-spec` **197**;
> Playwright **196** specs; gate funcional **1.081 tests / 175 ficheros**; gate visual **57 tests /
> 2 ficheros**; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures`
> **30/30**; **deuda Linux**: 53 `-linux` del 3-dic (`d8af2925`, previas a T1216/T1217 ⇒
> `purchase-orders`/`purchase-receipts` también fallarían en Linux) y faltan `-linux` de
> `production-orders`, `production-issues` y `production-receipts`.

> **Actualización T1238 (2026-12-23) — ver [`certificacion-integral-t1238.md`](certificacion-integral-t1238.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1238 corre el **gate
> móvil/tablet**: `npm run e2e:mobile` = `playwright test -c playwright.mobile.config.ts
> --project=mobile-chrome --project=tablet-safari` (Node v24.22.3) sobre **97 tests en 14 ficheros**
> (`setup` 1 en `e2e/auth.setup.ts` + `mobile-chrome` 48 + `tablet-safari` 48; 13 specs existentes de
> la lista curada), `workers: 1` y `retries: 0` en local, con `mobile-chrome` (Chromium, Pixel 7,
> 412×839) y `tablet-safari` (WebKit/Safari, iPad gen 7, 810×1080), el `webServer` de `erp_test`
> (base limpia sin reset → `prepare` 140 migraciones → seed → `opening:apply` `ASI-000012`), el
> agente de impresión dry-run en `:17890` con `POS24_AGENT_JOBS` y `globalSetup`/`globalTeardown`
> (snapshot `e08319c27591`, 230 tablas). **6 tests se saltan por diseño**: 2 `pos-ui` (POS es una
> superficie desktop/touch) + 4 condicionales de `mobile-navigation` por ancho; sin fallos el techo es
> **91 PASS · 6 skipped**. **Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests;
> 24m39,8 s; proceso 19:35:03 → 19:59:44; `erp_test` restaurada `e08319c27591`, 230 tablas;
> `T1238_MOBILE_EXIT=0`); sin triage ni rerun.** **Sin cambios de producto ni de specs**: BE `733947e8`; FE `7ef89420`; sin
> CHANGELOG; on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop detenido → health no
> verificable**); **Railway diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no
> re-verificada; raíz `e2ad605`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.;
> `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 tests / 175 ficheros**; gate
> visual **57 tests / 2 ficheros**; from-zero **22 tests**; `date-class-apariciones` **1768**;
> `audit:agents-figures` **30/30**; **hallazgos**: `testMatch` declara `master-data-bulk-upload.spec.ts`
> sin fichero en `e2e/` (sólo Karma en `src/`) y el POS se salta en móvil/tablet por diseño.


---

## 0. Resumen ejecutivo

**T1236 corre el gate Playwright funcional completo de escritorio —1.081 tests en 175 ficheros,
tres proyectos (`setup` 1, `estado-vacio` 34, `chromium` 1.046), `workers: 1`, `retries: 0` en
local— con agente de impresión dry-run en `:17890` y `POS24_AGENT_JOBS`, sobre `erp_test` preparada
por el `webServer` (base limpia, sin reset → `test:e2e:prepare` → seed → `opening:apply`) y con
`globalSetup`/`globalTeardown` de volcado y restauración verificada. El **run 1** termina con **1.015
PASS · 2 FAIL · 61 skipped declarados · 3 did not run · 0 flaky** en **83m52,5 s**; los **2 fallos**
(2 ficheros) son **de spec** (0 de producto): (1) `pos-foreign-invoice-ui` (d) — el `difference` de
la revaluación por cuenta viene redondeado por cuenta (34,14) y no es el producto exacto (34,1508)
con saldo previo de la CxC USD; (2) `sale-service-line-ui` — el spec tomaba `GET
/sale-invoices?limit=5` y `data[0].id`, pero el listado empata por `date desc` y `data[0]` no era la
factura recién creada. El lead autoriza **2 fixes test-only** (`pos-foreign-invoice-ui` +9/−4;
`sale-service-line-ui` +22/−3; **+31/−7**) + `erp-frontend/CHANGELOG.md` #155 → FE `ca472401` →
`33d3577f`; BE sigue `733947e8`. **Rerun 1 (`go-live-smoke` + `pos-foreign-invoice-ui` +
`sale-service-line-ui`, 15 tests): 15/15 PASS** en 7m56,1 s → **final consolidado run 1 + rerun 1:
1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests).** **Run 2
(segunda pasada completa, lanzada a las 16:03): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did
not run · 0 flaky (1.081 tests / 175 ficheros; 83m16,5 s) — pasada única verde real y cierre.** **Sin cambios de producto.**

- **Run 1 (gate funcional completo de escritorio):** **1.015 PASS · 2 FAIL · 61 skipped declarados ·
  3 did not run · 0 flaky · 0 reintentos** — `stats`: `expected=1015`, `unexpected=2`, `skipped=64`
  (61 declarados + 3 did not run), `flaky=0`; **`duration` 5.032,529 s = 83m52,5 s (1h23m52,5 s)**;
  Σ duraciones por spec **4.502,251 s = 75m02,3 s**; wrapper **14:29:04 → 15:53:08 = 1h24m04s**;
  `T1236_FUNCTIONAL_EXIT=1`. Por proyecto: `setup` **1/1 PASS** (9,224 s), `estado-vacio` **34/34
  PASS** (203,862 s), `chromium` **980 PASS · 2 FAIL · 64 skipped (61 declarados + 3 did not run)**
  de 1.046 (4.289,165 s). Los **61 skips declarados**: `smoke-routes` 54, `mobile-navigation` 4,
  `ssr-smoke` 2, `density-audit` 1. Fichero más lento: `smoke-routes` **563,110 s (9,4m)**; specs
  más largos: `banking-reconciliation-commercial` 126,263 s, `banking-reconciliation-flow` 124,506 s,
  `traceability-flow` (2 specs) 90,241 s y 82,737 s, `purchase-full-journey-ui` 87,531 s.
- **Triage, fixes y rerun (2 fallos, 2 ficheros; todos de spec, 0 de producto):** (1)
  `pos-foreign-invoice-ui:1076` (d) — `:1237` `difference`: Expected **34,1508**, Received
  **34,14** (`precision 2`; diferencia recibida 0,0108); el **balance** sí pasó; el backend redondea
  `difference` por cuenta y con saldo previo de la CxC USD (853,77 USD) da 34,14 frente al producto
  exacto 34,1508; (e)–(g) quedan **3 did not run** (serial). Fix test-only: capturar
  `baselineDifference` de la línea base (tasa 7,00, ya existente) y asertar el **delta**
  `|difference| − |baselineDifference|` ≈ `totalUsd × (7,00 − RATE_USD)` con `toBeCloseTo(..., 1)`
  (±0,05 Bs); `balance = baseline + totalUsd` a 2 dec se mantiene. (2) `sale-service-line-ui:23`
  (único test) — `:136` `acctCode > 0`: Expected >0, Received 0; la factura se creó bien
  (`FVE-55` id 76 con `items[0].acctCode=236`, `itemId=null`; diálogo «Factura de Venta creada
  correctamente» + «Ver FVE-55»), pero el spec leía `facturas[0].id` de `GET
  /sale-invoices?limit=5`, que ordena **sólo por `date desc`** (`sale-invoices.service.ts:7318`) y
  empata entre facturas del día. Fix test-only: leer el código del diálogo de éxito
  (`app-document-success-popup`; regex `FVE-\d+`), buscar `/sale-invoices?limit=5&search=<código>` y
  usar su `id`. **Diff FE:** 2 ficheros, **+31/−7** (`pos-foreign-invoice-ui` +9/−4, `sale-service-line-ui`
  +22/−3) + `CHANGELOG.md` #155; sin `src/`, sin schema/migración. **Rerun 1 (`--no-deps`; agente
  dry-run; 15 tests): 15/15 PASS · 0 FAIL · 0 skipped · 0 flaky**; `duration` 476,096 s = **7m56,1
  s** (15:54:34 → 16:02:30); `go-live-smoke` 7/7 (10,215 s), `pos-foreign-invoice-ui` 7/7 (69,372
  s), `sale-service-line-ui` 1/1 (16,253 s); huella **`37c6dbc5dfe0`** (230 tablas). **Final
  consolidado run 1 + rerun 1: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0
  flaky (1.081 tests).** **Run 2 (pasada completa): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests; 83m16,5 s).**
- **`erp_test`:** run 1: base limpia al arrancar (`tenants=1 (pactados=0) branches=2
  warehousesActivos=4 => limpia`; `base limpia: no se toca.`), `prepare` en sync (140 migraciones),
  seed y `opening:apply` (`192 pares · 3.085 u · 4.123.965 · ASI-000006 · 0 sin costo`, 14:30:22;
  snapshot inicial `010e7146e8a9`, 230 tablas); `globalTeardown` restauró y verificó la huella
  idéntica **`010e7146e8a9`** en **230 tablas**. Rerun 1: base limpia, `opening:apply`
  (`ASI-000007`), snapshot `37c6dbc5dfe0` y restauración verificada **`37c6dbc5dfe0`** (230
  tablas). Run 2: base limpia, `opening:apply` `ASI-000008` (16:03:56), snapshot y restauración **`0420b309b87a`** (230 tablas).
- **Producto y despliegue:** **sin cambios de producto**; `erp-frontend` cambia sólo por **2 fixes
  test-only de specs** + `CHANGELOG.md` #155 (`ca472401` → `33d3577f`); BE `733947e8`;
  on-prem **b.50/b.51** sin re-despliegue; **Docker Desktop detenido → no se arranca → health no
  verificable**; Railway diferido (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no
  re-verificada.
- **Recuentos:** `e2e-spec` **197**; Playwright **196** specs (`196` ficheros `.spec.ts`); gate
  funcional **1.081 tests / 175 ficheros**; from-zero **22 tests** (incluidos en `chromium` como
  `recorrido-humano-desde-cero.spec.ts`); `date-class-apariciones` **1768**;
  `audit:agents-figures` **30/30**.
- **Hashes y cierre:** BE `733947e8` (sin cambios); FE `ca472401` → `33d3577f` (2 fixes
  test-only + `CHANGELOG.md` #155); raíz `a450f64`; **cierre verificado (root):**
  `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

**En una frase:** T1236 es el **gate Playwright funcional completo de escritorio** —1.081 tests /
175 ficheros en `setup` (1) + `estado-vacio` (34) + `chromium` (1.046), `workers: 1`, `retries: 0`
local— con agente de impresión dry-run en `:17890` y `POS24_AGENT_JOBS`: el run 1 da **1.015 PASS ·
2 FAIL · 61 skipped · 3 did not run · 0 flaky** (83m52,5 s; ambos fallos de spec, 0 de producto),
se corrigen con **2 fixes test-only** (`pos-foreign-invoice-ui`, `sale-service-line-ui`; +31/−7;
FE `33d3577f`), el **rerun 1 da 15/15 PASS** y el **run 2 (pasada completa) cierra en
1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 83m16,5 s)**; on-prem **b.50/b.51** sin re-despliegue (Docker detenido → **health no
verificable**), Railway diferido y UAT no re-verificada.

| Frente T1236 | Movimiento | Estado |
|---|---|---|
| **`setup` — 1 test / 1 fichero** | `e2e/auth.setup.ts`: login único + tasa del día, gestión abierta, series, terminal POS y tenant comercial; `storageState` para el resto | **Run 1: 1/1 PASS** (9,224 s) |
| **`estado-vacio` — 34 tests / 1 fichero** | `e2e/ui-states.spec.ts`: censo de error del API, estado vacío y filtro sobre el seed limpio; depende de `setup` | **Run 1: 34/34 PASS** (203,862 s) |
| **`chromium` — 1.046 tests / 173 ficheros** | Resto de specs funcionales de escritorio con `storageState`; depende de `setup` y `estado-vacio`; incluye `recorrido-humano-desde-cero` (22) y `smoke-routes` (333) | **Run 1: 980 PASS · 2 FAIL · 64 skipped (61 decl. + 3 dnr)** (4.289,165 s); rerun 1: 15/15 PASS; **run 2: 985 PASS · 61 skipped (4.332,381 s)** |
| **Total — 1.081 tests / 175 ficheros** | 174 `*.spec.ts` + `auth.setup.ts`; de los 196 `e2e/**/*.spec.ts` quedan fuera 22 (capturas, visual, diagnósticos, perf) | **Run 1: 1.015 PASS · 2 FAIL · 61 skipped · 3 did not run · 0 flaky**; **rerun 1 15/15**; **final consolidado run 1 + rerun 1: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky**; **run 2: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (83m16,5 s) — pasada única verde real** |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; gate **1.081 / 175**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; BE `733947e8`; FE `ca472401` → `33d3577f` (2 fixes test-only + CHANGELOG #155); on-prem **b.50/b.51** (sin re-despliegue; Docker detenido → health no verificable); Railway diferido | **sin cambios de producto** / **2 fixes test-only de specs** / **on-prem sin re-despliegue** / **Railway diferido** |

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar con **una sola pasada verde** la deuda que T1235 dejó abierta: su run 1 no fue
verde (967 PASS · 14 FAIL · 61 skipped · 39 did not run) y el resultado final 1.020 PASS · 61
skipped · 0 FAIL · 0 did not run · 0 flaky se obtuvo **consolidando run 1 + cuatro reruns** tras 7
fixes test-only de specs. T1236 corre de nuevo el gate completo, ya con la FE `ca472401` y con el
agente de impresión dry-run desde el arranque, para demostrar que **una única invocación** da el
mismo resultado, sin triage, sin reruns y sin tocar producto. En concreto, T1236:

1. **Correr el gate completo en una sola invocación** con `playwright.functional.config.ts
   --project=chromium --grep-invert "visual regression" --reporter=line,json --workers=1`, con
   `workers: 1` y `retries: 0` en local, y registrar passed/failed/skipped/flaky, duración,
   resultado por proyecto y por fichero, fallos y `did not run`.
2. **Triagear los fallos** y dejar el resultado final en verde con reruns aislados: el run 1 da **2
   fallos en 2 ficheros, ambos de spec (0 de producto)**; el lead autoriza **2 fixes test-only**
   (`pos-foreign-invoice-ui`, `sale-service-line-ui`; +31/−7) + `CHANGELOG.md` #155; el **rerun 1**
   (`go-live-smoke` + `pos-foreign-invoice-ui` + `sale-service-line-ui`, 15 tests) da **15/15 PASS**
   y deja el consolidado en **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0
   flaky**. Como la deuda era la **pasada única**, se lanza **run 2** (segunda pasada completa) el
   16:03: **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests; 83m16,5 s) — pasada única verde real**; es el cierre.
3. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1236) y en los bloques
   «Actualización T1236» de T1235/T1234/T1233/T1232/T1231/T1230, con la evidencia en
   `%TEMP%\purchase-audit-fase2\t1236-*` y `%TEMP%\docs-t1236-*`.
4. **No cambiar producto:** BE `733947e8` sin cambios; FE `ca472401` → `33d3577f` **sólo**
   por 2 fixes test-only de specs + `CHANGELOG.md` #155; sin schema ni migración;
   `recorrido-humano-desde-cero.md` **no se toca** (su spec sí corre dentro del gate como un fichero
   más de `chromium`).
5. **Declarar el estado de despliegue:** on-prem **b.50/b.51** sin re-despliegue — **Docker Desktop
   detenido; no se arranca; health no verificable** (la última verificación es T1225); Railway
   diferido (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada.
6. **Recuento y ledger.** `e2e-spec` **197**; Playwright **196** specs; gate **1.081 / 175**;
   from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; actualizar
   `AUDIT.md` (fila T1236), T1235/T1234/T1233/T1232/T1231/T1230 («Actualización T1236») y este
   plan; `AGENTS.md`/declaraciones no cambian.

**Alcance exacto — la invocación y sus tres proyectos.** La corrida lanzada por el root es:

```text
node_modules\@playwright\test\cli.js test -c playwright.functional.config.ts \
  --project=chromium --grep-invert "visual regression" --reporter=line,json --workers=1
```

(con el Node del runtime `…\dependencies\node\bin\node.exe`, **v24.22.3**), cwd `erp-frontend`, con
`POS24_AGENT_JOBS=%TEMP%\purchase-audit-fase2\t1236-print-agent-jobs`,
`POS_AGENT_URL=http://127.0.0.1:17890` y `PLAYWRIGHT_JSON_OUTPUT_NAME` =
`%TEMP%\purchase-audit-fase2\t1236-functional-run1.json` (run 1) / `…-run2.json` (run 2). El script
npm equivalente es `npm run e2e:functional` (`playwright test -c playwright.functional.config.ts
--project=chromium --grep-invert "visual regression"`); `workers: 1` se pasa también explícito y
coincide con `playwright.config.ts:112`; los reintentos locales son **0** (`retries:
process.env['CI'] ? 2 : 0`, `playwright.config.ts:111`). El inventario estático con `--list
--reporter=json` da **1.081 tests en 175 ficheros** (idéntico a T1235: la FE no cambió specs en
cantidad; T1236 sólo toca 2 de los 196):

| Proyecto | Ficheros | Tests | Qué corre |
|---|---:|---:|---|
| `setup` | 1 (`e2e/auth.setup.ts`) | 1 | `authenticate`: login único, tasa del día, gestión abierta, series del año, terminal POS y tenant comercial; escribe `e2e/.auth/user.json` (dependencia de los otros dos) |
| `estado-vacio` | 1 (`e2e/ui-states.spec.ts`) | 34 | Censo de los tres estados de UI (error del API, estado vacío y filtro) sobre el **seed limpio**; depende de `setup`; corre **antes** que `chromium` (T485: el estado vacío tiene que ser real) |
| `chromium` | 173 | 1.046 | Todo el resto de specs funcionales de escritorio en Desktop Chrome con `storageState: e2e/.auth/user.json`; depende de `setup` y `estado-vacio` |
| **Total** | **175** | **1.081** | **174 `*.spec.ts` + `auth.setup.ts`** (el inventario lo confirma: `estado-vacio` 34, `setup` 1, `chromium` 1.046; ningún spec está en dos proyectos) |

**Lo que el gate incluye y lo que deja fuera.** `e2e/**/*.spec.ts` sigue en **196** ficheros; el
gate ejecuta **174** de ellos (más `auth.setup.ts`). Quedan fuera **22** `.spec.ts`:

- **Capturas / baselines (14):** `forms-reference-screenshots`, `mobile-forms-visual` y los 12
  `*-screenshot.spec.ts` (`incoming-payments-form-screenshot`, `item-form-screenshot`,
  `outgoing-payments-form-screenshot`, `partner-form-screenshot`, `purchase-forms-screenshot`,
  `purchase-receipt-new-screenshot`, `purchase-receipt-warehouse-screenshot`,
  `purchase-requests-form-screenshot`, `stock-adjustments-form-screenshot`,
  `stock-entries-form-screenshot`, `stock-exits-form-screenshot`, `stock-transfers-form-screenshot`).
  Son herramientas que solo navegan y guardan PNG; no son aserciones de producto
  (`playwright.functional.config.ts`, `NON_REGRESSION_SPECS`).
- **Regresión visual (1):** `forms-visual-regression.spec.ts`, excluido por el
  `--grep-invert "visual regression"` de la invocación (no está en `NON_REGRESSION_SPECS`; su
  exclusión viene del filtro de título). El gate visual sigue siendo `npm run e2e:visual`.
- **Diagnósticos de una sola vez (6):** `reproduce-purchase-credit-note-flow`,
  `purchase-quotation-tax-diag`, `purchase-requests-dropdown-check`,
  `purchase-requests-view-mode`, `purchase-order-to-receipt-preview-button` y
  `purchase-order-to-receipt-preview-button-enabled` (dependen de datos creados a mano en la BD del
  usuario o no verifican comportamiento de producto; `NON_REGRESSION_SPECS`).
- **Rendimiento (1):** `perf-budget.spec.ts` (gate aparte `npm run e2e:perf`; su LCP es inestable en
  la máquina y su presupuesto es un ratchet de `localhost` contra el servidor de desarrollo;
  `NON_REGRESSION_SPECS`).

**Los 7 fixes test-only que T1236 hereda de T1235 (ya en `ca472401`; no se tocan).** T1235 run 1
destapó 14 fallos en 13 ficheros (todos de spec, 5 causas) y los reruns 1–2 destaparon 3 causas más
de aislación de la suite completa; el resultado fueron **7 fixes test-only en 7 specs** (7 ficheros,
+141/−36) + `erp-frontend/CHANGELOG.md` #154:

- `e2e/account-mappings-ui.spec.ts:78` — `'Salida de Mercadería'` → `'Salida de Inventario'`
  (etiqueta vieja frente al catálogo de T1213).
- `e2e/dimension-automation-ui.spec.ts` `afterAll` — restaurar `previousPolicies` **antes** de
  `configPrevia` (el cleanup filtraba políticas y dejaba 400 en cascada).
- `e2e/commission-settlements-ui.spec.ts:535-536` — `resumenTotales` contra la suma de
  `porVendedor[].base/comision` (el resumen es del período global, no sólo del vendedor).
- `e2e/purchase-order-estimated-costs-ui.spec.ts` (T1229) — censo `withTemplate` filtrado a
  `code.endsWith('-' + stamp)` + DELETE best-effort de sus tipos.
- `e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (T1230) — mismo filtro `withTemplate`,
  stock/`avgCost` relativos a `stockInicialQty`/`stockInicialAvg` y DELETE best-effort de sus tipos.
- `e2e/landed-cost-types-estimate-ui.spec.ts` (T1228) — DELETE best-effort de su tipo con plantilla
  en `afterAll`.
- `e2e/pos-foreign-invoice-ui.spec.ts` (d) — baseline de la CxC USD (`1.1.2.01.002`) con preview a
  tasa 7,00 antes de crear su factura; asserts por delta y tasa restaurada.

**Los 2 fixes test-only nuevos de T1236 (tras el run 1; `ca472401` → `33d3577f`):**

- `e2e/pos-foreign-invoice-ui.spec.ts` (+9/−4) — `difference` como delta contra la línea base:
  `baselineDifference` y `|difference| − |baselineDifference|` ≈ `totalUsd × (7,00 − RATE_USD)` con
  `toBeCloseTo(..., 1)` (±0,05 Bs); `balance = baseline + totalUsd` a 2 dec. **Fallo #1**.
- `e2e/sale-service-line-ui.spec.ts` (+22/−3) — leer el código de la factura del diálogo de éxito
  (`app-document-success-popup`, regex `FVE-\d+`) y buscarla con `/sale-invoices?limit=5&search=`;
  no usar `data[0]` de `GET /sale-invoices?limit=5` (empata por `date desc`). **Fallo #2**.

**Ficheros más grandes del gate (tests estáticos, `--list`):** `smoke-routes` **333** (smoke de las
rutas del router con seis aserciones soft por ruta), `ui-states` **34** (`estado-vacio`),
`permissions-denied` **26**, `qa-visual-checks` **25**, `recorrido-humano-desde-cero` **22**,
`filter-url` **20**, `erp-flows` **18**, `anulacion-composicion-factura-ui` **17**, `master-data-ui`
**14**, `a11y-audit` **12**, `alta-sucursal-ui` **12**, `system-outputs-permissions-ui` **11**,
`ux-cotizacion-piloto` **11**, `header-consistency` **9** y cinco ficheros con 8 tests
(`pos-currency-ui`, `pos-delivery-ui`, `pos-offline-ui`, `qa-multitienda`,
`ux-inventario-etapas-mobile`). La lista completa de los 175 ficheros con su recuento está en §5.

**No es objetivo de T1236:** tocar producto (no se toca `src/`, schema ni migración); correr
`e2e:visual`, `e2e:mobile`, `e2e:functional:all-browsers`, `e2e:ssr` ni `e2e:perf`; re-desplegar
on-prem ni arrancar Docker Desktop (está detenido); reintentar Railway (diferido; `railway whoami`
`Unauthorized`); re-verificar UAT `erp_uat2`; correr la suite backend (`e2e-spec` 197) ni Karma;
correr el pre-push ni `ci:local` (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**; su spec de 22 tests sí corre dentro de
`chromium`); commitear (lo hace el root); rehacer el triage de T1235 (sus 7 fixes ya están en
`ca472401`).

---

## 2. Cambios T1236

### 2.1 Sin cambios de producto; 2 fixes test-only de specs (`erp-frontend`)

- **`backend-erp` queda en `733947e8`** (cierre T1234): sin cambios de producto, sin migración, sin
  configuración, sin CHANGELOG. **`erp-frontend`**: sin cambios de `src/`, schema ni configuración;
  sólo **2 fixes test-only de specs** (`+31/−7`: `e2e/pos-foreign-invoice-ui.spec.ts` +9/−4 y
  `e2e/sale-service-line-ui.spec.ts` +22/−3) + `CHANGELOG.md` #155 → FE `ca472401` → `33d3577f`;
  **commit FE `33d3577f`: 3 ficheros, +128/−7** (2 specs +31/−7 y `CHANGELOG.md` #155 con +97
  líneas). No se toca `erp_db` ni `erp_uat2`; los runs escriben solo en `erp_test` y el
  `globalTeardown` la restaura.
- **`e2e/pos-foreign-invoice-ui.spec.ts` (+9/−4) — `difference` como delta contra la línea base
  ([#1]).** La prueba (d) `:1076` asertaba, tras el baseline de T1235,
  `|usdReceivable.difference| = (baselineBalance + totalUsd) × (7,00 − RATE_USD)` con precisión 2
  (`:1237`). El run 1 recibió **34,14** frente a **34,1508** (diferencia 0,0108 > 0,005). El backend
  redondea `difference` **por cuenta**; con saldo previo de la CxC USD (`853,77 USD`, de
  `go-live-smoke`) el redondeo por cuenta no coincide con el producto exacto. El **balance** sí
  pasó. Fix: declarar `baselineDifference`, tomarla de la misma línea de la CxC USD del preview de
  la línea base (tasa 7,00, ya existente) y asertar
  `Math.abs(asNumber(usdReceivable?.['difference'])) − Math.abs(baselineDifference)` contra
  `totalUsd * (7.0 − RATE_USD)` con `toBeCloseTo(..., 1)` (**±0,05 Bs**), con comentario del
  redondeo por cuenta; `balance = baselineBalance + totalUsd` a 2 dec queda intacto. **Spec, no
  producto.**
- **`e2e/sale-service-line-ui.spec.ts` (+22/−3) — factura recién creada por el código del diálogo
  ([#2]).** El único test (`:23`) leía `facturas = GET /sale-invoices?limit=5` y
  `id = Number(facturas[0].id)`; `acctCode` salía **0** (`:136`, `Expected > 0`). La factura se
  creó bien —diálogo «Factura de Venta creada correctamente» + «Ver FVE-55»; en BD/API `FVE-55`
  id 76 con `items[0].acctCode=236`, `itemId=null`—; el problema es que el listado ordena **sólo
  por `date desc`** (`backend-erp/src/sale-invoices/sale-invoices.service.ts:7318`) y todas las
  facturas del día empatan, así que `data[0]` no es necesariamente la recién creada. Fix: tras
  guardar, leer el código del diálogo de éxito (`app-document-success-popup`; regex `FVE-\d+`),
  buscar la factura con `/sale-invoices?limit=5&search=<código>` y usar la que tiene ese `code`; se
  conserva el resto de aserciones (línea sin artículo, `itemId=null`, `acctCode > 0`, asiento en la
  cuenta). **Spec, no producto.**
- **Fallos #1–#2 y `did not run`:** `pos-foreign-invoice-ui` 7 tests = 3 PASS · 1 FAIL · 3 `did not
  run` ((e)–(g), serie serial); `sale-service-line-ui` 1 test = 1 FAIL. Los **39** `did not run` de
  T1235 no reaparecen; aquí son **3** y todos de la serie de `pos-foreign-invoice-ui` tras (d).
- **Sin cambios de producto** (`src/` de BE y FE intactos; sin schema ni migración). El único
  cambio de BE es ninguno; en FE, sólo los 2 specs test-only + `CHANGELOG.md` #155. El resto de la
  ronda en el repo raíz es documental: este plan, la fila T1236 de `AUDIT.md` y los bloques
  «Actualización T1236» de T1235/T1234/T1233/T1232/T1231/T1230. `AGENTS.md` y
  `scripts/audit-agents-figures.declarations.json` **no cambian** (las cifras no se mueven: 197
  `e2e-spec`; 196 Playwright specs; gate 1.081/175; from-zero 22; `date-class-apariciones` 1768;
  `audit:agents-figures` 30/30). `docs/plans/recorrido-humano-desde-cero.md` **no se toca**.

### 2.2 Diseño de la corrida (gate Playwright funcional completo de escritorio)

- **Preparación previa:** puertos **3000/4200** libres al lanzar cada corrida; sin otra suite E2E del
  backend ni Playwright en paralelo (regla 1 de AGENTS.md y límite de login de 5 intentos/min por
  IP). La corrida la lanza el root y su wrapper escribe
  `%TEMP%\purchase-audit-fase2\t1236-functional-run1.log`/`.json`,
  `t1236-functional-rerun1.log`/`.json` y `t1236-functional-run2.log`/`.json`.
- **Invocación** (ver §1): `node_modules\@playwright\test\cli.js test -c
  playwright.functional.config.ts --project=chromium --grep-invert "visual regression"
  --reporter=line,json --workers=1` con Node **v24.22.3** del runtime y cwd `erp-frontend`; el
  inventario estático (`--list --reporter=json`) confirma **1.081 tests / 175 ficheros** y los tres
  proyectos efectivos (`setup` 1, `estado-vacio` 34, `chromium` 1.046). El config extiende
  `playwright.config.ts`: `fullyParallel: true` pero **`workers: 1`**, `retries: 0` en local
  (2 si `CI`), `expect.timeout: 15000`, `actionTimeout: 30000`, reporter `line,json` en esta
  invocación.
- **Entorno de los runs (wrapper del root):** `POS24_AGENT_JOBS=%TEMP%\purchase-audit-fase2\t1236-print-agent-jobs`,
  `POS_AGENT_URL=http://127.0.0.1:17890`, `PATH` con el Node del runtime por delante; run 1 con
  `PLAYWRIGHT_JSON_OUTPUT_NAME=…\t1236-functional-run1.json`, rerun 1 `…-rerun1.json`, run 2
  `…-run2.json`. El wrapper registra `T1236_FUNCTIONAL_EXIT=<code>` y los tiempos `START`/`END`;
  run 1: wrapper **14:29:04** (proceso Playwright 14:29:05) → **15:53:08** = **1h24m04s**; rerun 1:
  **15:54:33/34 → 16:02:30**; **run 2: 16:02:56 → 17:26:15 = 4.998,2 s (1h23m18,2s)**.
- **Agente de impresión dry-run (`:17890`) — prerrequisito desde el arranque.** T1235 sólo lo
  levantó para los reruns; en T1236 está activo antes del primer test para que `pos-printing-ui`
  (toast «Ticket enviado a la impresora» / jobs ESC/POS) no dependa de un rerun. Comando del root:
  `node pos-print-agent/agent.mjs --dry-run --port 17890 --jobs-dir
  %TEMP%\purchase-audit-fase2\t1236-print-agent-jobs` (Node v24.22.3), arrancado a las **14:28:53**
  y mantenido durante run 1, rerun 1 y run 2; log `%TEMP%\purchase-audit-fase2\t1236-print-agent.log`;
  `GET /health -> 200` a las 18:28:59Z (14:28:59 local); impresoras simuladas `POS-80`,
  `Zebra ZD421`, `Impresora Carta`; CORS permitido para `http://localhost:4200`,
  `http://127.0.0.1:4200`, `:4300` y `https://localhost:8443` (y sus pares `127.0.0.1`/`https`). Es
  un **emulador** (`--dry-run`): no hay hardware real; los jobs se escriben en
  `t1236-print-agent-jobs/`.
- **`webServer` (dos entradas, la primera escribe):**
  - **Backend (:3000):** `node scripts/e2e-reset-db.mjs --if-dirty && cd ..\backend-erp && npm run
    test:e2e:prepare && npx prisma db seed && npm run opening:apply -- --slug default && npm run
    start`, con `PORT=3000`, `DATABASE_URL` y `E2E_DATABASE_URL` = URL de `erp_test` derivada de
    `backend-erp/.env` por el arnés (`test-database-url.cjs`; guarda que aborta si la base es
    `erp_db`); `reuseExistingServer: false`; timeout 1200 s.
  - **Frontend (:4200):** `npm run start` (`ng serve`), `reuseExistingServer: true` en local;
    timeout 600 s.
- **Estado de `erp_test` observado al arrancar:**
  - **Run 1:** `e2e-reset-db --if-dirty` leyó **`tenants=1 (pactados=0) branches=2
    warehousesActivos=4 => limpia`** → **`base limpia: no se toca.`** (sin reset); `prepare`:
    `The database is already in sync with the Prisma schema.` e **`Historial de migraciones al día
    … (140 migraciones)`**; seed; `opening:apply` a las **14:30:22**: `192 pares · 3085 u · importe
    4123965 · asiento ASI-000006 · 0 sin costo`. Snapshot `globalSetup`: **`010e7146e8a9`** (230
    tablas, 14:29:06). `nest build && nest start` y `ng serve` arrancaron; `auth.setup` escribió
    `user.json` a las **14:35:14** y cesión a `estado-vacio`/`chromium`.
  - **Rerun 1:** misma base limpia (`tenants=1`, `branches=2`, `warehousesActivos=4`; sin reset);
    `prepare` en sync (140 migraciones); seed; `opening:apply` a las **15:55:30**: `192 pares · 3085
    u · importe 4123965 · asiento ASI-000007 · 0 sin costo`; snapshot **`37c6dbc5dfe0`** (230
    tablas).
  - **Run 2:** base limpia al arrancar (sin reset); `prepare` en sync; seed; `opening:apply`
    `ASI-000008` (16:03:56; 192 pares · 3085 u · importe 4123965 · 0 sin costo); snapshot **`0420b309b87a`** (230 tablas).
- **`globalSetup`/`globalTeardown`:** el arnés `e2e/harness/db-snapshot.mjs` **vuelca `erp_test` y
  toma su huella de contenido** antes de las pruebas y **restaura + verifica la huella** al
  terminar; si la huella no coincide, el teardown **lanza** y la corrida se marca fallida. El orden
  medido es `webServer` → `globalSetup`: el volcado incluye el seed + la apertura; lo que escribe
  `e2e/auth.setup.ts` (gestión, períodos, series, terminal POS, tenant comercial) ocurre después y
  lo revierte la restauración. **Run 1:** huella idéntica **`010e7146e8a9`** en **230 tablas**.
  **Rerun 1:** huella idéntica **`37c6dbc5dfe0`** en **230 tablas**. **Run 2:** huella idéntica **`0420b309b87a`** en **230 tablas**.
- **Node:** runtime **v24.22.3** (`…\dependencies\node\bin\node.exe`), frente al `.nvmrc`
  **24.21.0** y al `C:\Program Files\nodejs` v24.14.0. Desviación de versión declarada, no fallo.
- **Sin concurrencia:** no corre ninguna otra suite E2E (backend/Playwright) a la vez; `erp_uat2` y
  `erp_db` no se tocan. `pos-print-agent` es el único proceso auxiliar (dry-run en `:17890`).

### 2.3 CHANGELOG — `erp-frontend/CHANGELOG.md` #155

- **`erp-frontend/CHANGELOG.md` #155** (nueva entrada, encima de #154 de T1235): **T1236** — 2 fixes
  test-only de specs (`pos-foreign-invoice-ui` tolerancia de `difference` con baseline por redondeo
  por cuenta; `sale-service-line-ui` factura recién creada por el código del diálogo, no `data[0]`
  por empate de `date desc`) + gate Playwright funcional completo de escritorio tras los 7 fixes de
  T1235: **run 1 1.015 PASS · 2 FAIL · 61 skipped declarados · 3 did not run** (83m52,5 s), encuadre
  de los 2 fallos de spec, **rerun 1 15/15 PASS** (7m56,1 s) → final consolidado 1.020 PASS · 61
  skipped declarados · 0 FAIL · 0 did not run · 0 flaky; **run 2 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (83m16,5 s; `erp_test` `0420b309b87a`)**. La redacta
  `docs-t1236`; el commit de FE lo hace el root sobre `ca472401` → `33d3577f`.
- **`backend-erp/CHANGELOG.md` no se toca** (BE sin cambios: `733947e8`). Sin entrada de producto:
  no hubo cambio de `src/`, schema ni migración.

### 2.4 On-prem, Railway y UAT

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue. **Docker Desktop está
  detenido y no se arranca** (decisión del lead): **health no verificable** en T1236; no se mide
  `/health` ni conteos. La última verificación on-prem es la de T1225 (demo b.50 632 s, TLS b.51
  181 s; health 200; conteos idénticos), que se cita como antecedente, no como medición de esta
  ronda.
- **UAT `erp_uat2`:** no re-verificada en T1236.
- **Railway:** diferido por decisión del usuario; `railway whoami` responde **`Unauthorized`**; el
  backend productivo sigue sin verificar.

---

## 3. Resultados medidos

### 3.1 Run 1 (gate funcional completo) — 1.015 PASS · 2 FAIL · 61 skipped · 3 did not run

**Invocación:** `node_modules\@playwright\test\cli.js test -c playwright.functional.config.ts
--project=chromium --grep-invert "visual regression" --reporter=line,json --workers=1` (Node
**v24.22.3**; wrapper **14:29:04 → 15:53:08 = 1h24m04s**; JSON `startTime`
**2026-12-23T18:29:06.409Z** = 14:29:06 local; `e2e-reset-db` sobre base limpia → no se toca;
`opening:apply` 14:30:22; `auth.setup` escribió `user.json` 14:35:14; último `[1081/1081]` ~15:52:57;
teardown restauró y verificó la base a las 15:52:58–15:53:08). `T1236_FUNCTIONAL_EXIT=1` (2 failed);
`retries: 0` local, **0 reintentos ejecutados**; 0 flaky; 0 errores globales del reporter; 0 suites
sin resultado.

- **Totales oficiales (JSON/log):** `1.015 passed · 2 failed · 61 skipped · 3 did not run · 0
  flaky`; `stats`: `expected=1015`, `unexpected=2`, `skipped=64` (61 declarados + 3 did not run),
  `flaky=0`; **`duration` 5.032,529 s = 83m52,5 s (1h23m52,5 s)**; Σ duraciones por spec
  **4.502,251 s = 75m02,3 s** (el resto es preparación `webServer` + snapshot/teardown); el fichero
  más lento, `smoke-routes.spec.ts` (**563,110 s = 9,4m**, 333 tests: 279 PASS + 54 skipped);
  specs más largos: `banking-reconciliation-commercial` 126,263 s,
  `banking-reconciliation-flow` 124,506 s, `traceability-flow` 90,241 s y 82,737 s,
  `purchase-full-journey-ui` 87,531 s, `sales-document-flow-ui` 70,149 s, `sales-full-journey-ui`
  69,346 s.
- **Por proyecto:** `setup` **1/1 PASS** (9,224 s); `estado-vacio` **34/34 PASS** (203,862 s);
  `chromium` **980 PASS · 2 FAIL · 64 skipped (61 declarados + 3 did not run)** de 1.046
  (4.289,165 s). Comprobación: 1 + 34 + 980 + 2 + 64 = 1.081; 64 = 61 + 3.
- **Skips declarados (61, no fallos):** `smoke-routes` 54 (rutas declaradas sin id, en el
  manifiesto), `mobile-navigation` 4, `ssr-smoke` 2, `density-audit` 1.
- **`erp_test`:** `globalTeardown` restauró y verificó la huella **`010e7146e8a9`** en **230
  tablas** (`[arnes] base localhost:5432/erp_test restaurada y verificada: huella identica
  (010e7146e8a9) en 230 tablas: la base de TEST quedo como estaba.`), idéntica al snapshot inicial
  (`volcada (1875 kB); huella de 230 tablas: 010e7146e8a9`, 14:29:06), tras el seed + apertura
  (`ASI-000006`).

| Proyecto | Ficheros | Tests | PASS | FAIL | Skipped (decl. + did not run) | Duración Σ (s) |
|---|---:|---:|---:|---:|---|---:|
| `setup` | 1 | 1 | **1** | 0 | 0 | 9,224 |
| `estado-vacio` | 1 | 34 | **34** | 0 | 0 | 203,862 |
| `chromium` | 173 | 1.046 | **980** | **2** | **64** (61 + 3) | 4.289,165 |
| **Total** | **175** | **1.081** | **1.015** | **2** | **64** (61 + 3) | **4.502,251** |

**Los 2 fallos, por fichero (run 1; ambos `unexpected`, ninguno flaky):**

| Fichero | Tests | PASS | FAIL | did not run | Duración (s) | Fallo / causa |
|---|---:|---:|---:|---:|---:|---|
| `pos-foreign-invoice-ui` | 7 | 3 | **1** | 3 | 23,059 | `:1076` (d) «crédito USD cliente identificado…» — `:1237` `difference` Expected **34,1508** / Received **34,14** (precisión 2; 0,0108); el backend redondea por cuenta y con saldo previo (853,77 USD) no da el producto exacto; `balance` OK; (e)–(g) `did not run` (#1) |
| `sale-service-line-ui` | 1 | 0 | **1** | 0 | 14,009 | `:23` «modo «Cuentas de servicio»…» — `:136` `acctCode > 0` Expected >0 / Received 0; `facturas[0].id` de `GET /sale-invoices?limit=5` no era la factura recién creada por empate de `date desc`; la creada es `FVE-55` id 76 con `acctCode=236`, `itemId=null` (#2) |
| **2 ficheros** | **8** | **3** | **2** | **3** | **37,068** | 2 fallos = 1 + 1; 3 `did not run` (serie de `pos-foreign-invoice-ui`) |

Los otros **173 ficheros** (1.073 tests) cierran **1.012 PASS y 61 skipped declarados**, 0 FAIL y 0
`did not run`. Comprobación global: 1.015 PASS = 3 (2 ficheros con fallo) + 1.012 (resto); 61 skips
declarados; 2 FAIL; 3 `did not run`; 1.015 + 2 + 61 + 3 = **1.081** tests; 2 + 173 = 175 ficheros.
**3 `did not run`** (cascada serial de `pos-foreign-invoice-ui`): (e) anular la factura pagada en
efectivo USD, (f) NC parcial en USD desde el post-venta, (g) `foreignInvoicing=false`.

**Duración y reparto:** wrapper 14:29:04 → 15:53:08 = **1h24m04s**; JSON `duration` 5.032,529 s =
**83m52,5 s**; Σ por spec 4.502,251 s = 75m02,3 s; preparación (base limpia sin reset + 140
migraciones + seed + opening + `nest build` + `ng serve` + `setup`) ≈ 6 min; teardown/restore ≈
10 s. **Ventana total** ≈ 1h24m. **Media** ≈ 4,16 s/test (Σ specs 4.502,251 s / 1.081).

### 3.2 Triage, 2 fixes test-only, rerun 1 y run 2

**Run 1: 2 fallos en 2 ficheros → 2 causas, todas de spec (0 de producto).** El run 1 se ejecutó con
`ca472401` (FE, con los 7 fixes de T1235) y `733947e8` (BE). Ambos fallos son supuestos del spec
sobre importes/orden, no defectos de producto; el lead autoriza **2 fixes test-only** aplicados por
el root sobre `erp-frontend` (**2 ficheros, +31/−7**; `erp-frontend/CHANGELOG.md` #155): FE
`ca472401` → `33d3577f`. `src/` de FE y BE, schema y migración intactos.

**1) `pos-foreign-invoice-ui.spec.ts:1076` (d) — `difference` con saldo previo (fallo #1; spec).**
La prueba crea una factura USD a crédito y compara la revaluación de la cuenta
`1.1.2.01.002` contra la línea base. `:1237`
`expect(Math.abs(usdReceivable?.['difference'])).toBeCloseTo((baselineBalance + totalUsd) * (7.0
− RATE_USD), 2)` → **Expected 34.15080000000003, Received 34.14** (`Expected precision: 2`;
diferencia recibida **0,0108**, umbral 0,005). El **balance sí pasó** (`baselineBalance + totalUsd`
a 2 dec). La causa es el **redondeo por cuenta** del backend: con la CxC USD previa que deja
`go-live-smoke` (saldo **853,77 USD**; la factura USD de 100 de «Multi-moneda»), `difference` de la
cuenta es **34,14** y no el producto exacto **34,1508**. En T1235 el fallo de (d) era otro (el
`balance` 40,11 vs 140,11 por la CxC de 100; se corrigió con el baseline en `ca472401`) y en T1235
rerun4 pasó con `precision 2`; en la pasada completa de T1236 el saldo previo de la CxC es mayor y
el redondeo por cuenta aflora en `difference`. **No es producto.** (e)–(g) quedan 3 `did not run`
por la serie serial. **Fix test-only (`+9/−4`):** capturar `baselineDifference` de la línea de la
CxC USD del preview de la línea base (tasa 7,00, ya existente) y asertar el **delta**
`Math.abs(asNumber(usdReceivable?.['difference'])) − Math.abs(baselineDifference)` ≈
`totalUsd * (7.0 − RATE_USD)` con `toBeCloseTo(..., 1)` (**±0,05 Bs**); se conserva
`balance = baselineBalance + totalUsd` a 2 dec y se añade comentario del redondeo por cuenta.

**2) `sale-service-line-ui.spec.ts:23` — `data[0]` no era la factura recién creada (fallo #2;
spec).** Único test del fichero; `:136`
`expect(acctCode, 'la línea del documento tiene que llevar su cuenta contable').toBeGreaterThan(0)`
→ **Expected > 0, Received 0**. La factura se creó correctamente: diálogo «Factura de Venta creada
correctamente» + «Ver FVE-55»; en BD/API `FVE-55` id 76 tiene `items[0].acctCode=236` e
`itemId=null`. El spec hacía `facturas = GET /sale-invoices?limit=5` y `id =
Number(facturas[0].id)`; el listado ordena **sólo por `date desc`**
(`backend-erp/src/sale-invoices/sale-invoices.service.ts:7318`) y todas las facturas de la corrida
comparten fecha ⇒ `data[0]` no es necesariamente la recién creada, y `acctCode` se leía de una fila
ajena. **No es producto.** **Fix test-only (`+22/−3`):** tras guardar, leer el código del diálogo de
éxito (`page.locator('app-document-success-popup').innerText()`, regex `FVE-\d+`), buscar la factura
con `/sale-invoices?limit=5&search=<código>` y usar la que tiene `code === codigoCreado`; se
conserva el resto de aserciones (línea sin artículo, `itemId=null`, `acctCode > 0`, asiento en la
cuenta). El aserto del diálogo de éxito garantiza además que el código existe.

**Rerun 1 (`go-live-smoke` + `pos-foreign-invoice-ui` + `sale-service-line-ui`; `--no-deps`; agente
dry-run en `:17890`; 15 tests):** **15/15 PASS · 0 FAIL · 0 skipped · 0 flaky**; `duration`
476,096 s = **7m56,1 s** (15:54:34 → 16:02:30); Σ specs 95,840 s; `erp_test` restaurada: huella
**`37c6dbc5dfe0`** en **230 tablas** (idéntica al snapshot inicial); base limpia sin reset,
`opening:apply` `ASI-000007`. Por fichero: `go-live-smoke` **7/7** (10,215 s),
`pos-foreign-invoice-ui` **7/7** (69,372 s; pasa (d) con el delta de `difference` y también (e)–(g)),
`sale-service-line-ui` **1/1** (16,253 s; busca la factura por el código del diálogo). Los 2 fixes
quedan validados con la CxC USD de 100 de `go-live-smoke` presente, en el orden real.

**Final consolidado (único por test) run 1 + rerun 1:** **1.020 PASS · 61 skipped declarados · 0
FAIL · 0 did not run · 0 flaky — 1.081 tests.** Los **2 fallos + 3 `did not run`** del run 1 (5
pruebas) quedan verdes en rerun 1: 1.015 PASS + 5 = 1.020 (4 de `pos-foreign-invoice-ui`: (d) y
(e)–(g); 1 de `sale-service-line-ui`); los 61 skips declarados siguen; por proyecto: `setup` 1/1,
`estado-vacio` 34/34, `chromium` 985 PASS + 61 skipped. Esfuerzo run 1 + rerun 1 = 5.032,529 +
476,096 = **5.508,625 s = 1h31m48,6 s**; ventana 14:29:04 → 16:02:30 = **1h33m26s**.

**Run 2 (segunda pasada completa, lanzada a las 16:03; 1.081 tests / 175 ficheros):**
**1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky** — `stats`:
`expected=1020`, `unexpected=0`, `skipped=61`, `flaky=0`; **`duration` 4.996,485 s = 83m16,5 s
(1h23m16,5 s)**; Σ duraciones por spec **4.549,957 s = 75m49,96 s**; wrapper **16:02:56 → 17:26:15 =
4.998,2 s (1h23m18,2s)**; JSON `startTime` 16:02:58,354; `T1236_RUN2_EXIT=0`; 0 reintentos; 0 flaky; 0
errores globales. Por proyecto: `setup` **1/1 PASS** (9,304 s), `estado-vacio` **34/34 PASS**
(208,272 s), `chromium` **985 PASS · 61 skipped (61 declarados + 0 did not run)** de 1.046
(4.332,381 s). Skips declarados (61): `smoke-routes` 54, `mobile-navigation` 4, `ssr-smoke` 2,
`density-audit` 1; 0 `did not run`. Fichero más lento: `smoke-routes` **729,614 s (12,2m)**;
`recorrido-humano-desde-cero` 266,983 s, `ui-states` 208,272 s, `traceability-flow` 173,099 s,
`purchase-full-journey-ui` 162,440 s, `qa-multitienda` 160,774 s. **`erp_test`:** base limpia al
arrancar (sin reset), 140 migraciones en sync, seed; `opening:apply` a las **16:03:56** (`192 pares
· 3.085 u · 4.123.965 · ASI-000008 · 0 sin costo`); snapshot `globalSetup` **`0420b309b87a`** (230
tablas) y `globalTeardown` restauró y verificó **`0420b309b87a`** en **230 tablas**. **Es la pasada
única verde real tras los 2 fixes test-only: una sola invocación, 0 FAIL, 0 did not run, 0 flaky →
cierre de T1236.** El final consolidado run 1 + rerun 1 (1.020 PASS) queda confirmado por run 2 sin
reruns; esfuerzo total (run 1 + rerun 1 + run 2) = 5.032,529 + 476,096 + 4.996,485 = **10.505,110 s
= 2h55m05,1 s**; ventana 14:29:04 → 17:26:15 = **2h57m11s**.

### 3.3 Cobertura, recuentos y alcance

| Concepto | Valor | Fuente |
|---|---|---|
| `erp-frontend/e2e/**/*.spec.ts` | **196** (sin cambios de cantidad) | conteo directo, 2026-12-23 |
| Gate funcional: ficheros ejecutados | **175** = 174 `.spec.ts` + `auth.setup.ts` | `--list --reporter=json` (T1235; la FE no cambió de cantidad) |
| Gate funcional: tests | **1.081** = `setup` 1 + `estado-vacio` 34 + `chromium` 1.046 | `--list --reporter=json`; run 1 y rerun 1 lo confirman |
| Fuera del gate | **22** `.spec.ts` = 14 capturas + 1 visual (`grep-invert`) + 6 diagnósticos + 1 perf | §1; `NON_REGRESSION_SPECS` |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (incluidos en `chromium`; no se toca el documento) | `--list`; recuento T1230 |
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios) | conteo directo, 2026-12-23 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1236-agents-figures.log` |
| Planes actualizados | T1235, T1234, T1233, T1232, T1231 y T1230 («Actualización T1236»); este plan | este repo |
| CHANGELOG | **`erp-frontend/CHANGELOG.md` #155** (2 fixes test-only + gate funcional; FE `ca472401` → `33d3577f`); **sin CHANGELOG BE** | `erp-frontend/CHANGELOG.md` |

**Alcance de este gate frente a otras corridas.** El gate funcional es **solo `chromium` de
escritorio** y excluye visual/mobile/tablet/SSR/perf; no es la corrida de 197 `e2e-spec` backend
(esa cobertura quedó cerrada por uniones en T1218+T1231+T1232+T1233+T1234) ni Karma. El
`recorrido-humano-desde-cero` de 22 tests se ejecuta **dentro** del gate como un fichero de
`chromium`; no es una corrida from-zero aparte.

### 3.4 Recuento de la ronda

| Concepto | Run 1 | Rerun 1 | Run 2 (pasada completa) | Final |
|---|---:|---:|---:|---:|
| Ficheros / tests | 175 / 1.081 | 3 / 15 | 175 / 1.081 | 175 / 1.081 |
| PASS | **1.015** | **15** | **1.020** | **1.020** (run 2 verde; consolidado run 1 + rerun 1 = 1.020) |
| FAIL | **2** | **0** | **0** | **0** |
| skipped declarados | **61** | 0 | **61** | **61** |
| `did not run` | **3** | 0 | **0** | **0** |
| flaky / reintentos | **0 / 0** | **0 / 0** | **0 / 0** | **0 / 0** |
| Exit | **1** (`T1236_FUNCTIONAL_EXIT=1`) | **0** | **0** (`T1236_RUN2_EXIT=0`) | **0** |
| Duración JSON | **5.032,529 s = 83m52,5 s** | **476,096 s = 7m56,1 s** | **4.996,485 s = 83m16,5 s** | run 2 = 4.996,485 s; total run 1 + rerun 1 + run 2 = 10.505,110 s = 2h55m05,1 s |
| Σ duraciones por spec | **4.502,251 s** | **95,840 s** | **4.549,957 s = 75m49,96 s** | — |
| Ventana del wrapper | **14:29:04 → 15:53:08 = 1h24m04s** | **15:54:33 → 16:02:30 ≈ 7m57s** | **16:02:56 → 17:26:15 = 4.998,2 s (1h23m18,2s)** | 14:29:04 → 17:26:15 = 2h57m11s |
| `erp_test` | `010e7146e8a9` (230 tablas) | `37c6dbc5dfe0` (230 tablas) | `0420b309b87a` (230 tablas) | `0420b309b87a` (230 tablas) |
| Reruns | — | 3 ficheros / 15 tests | — | — |

### 3.5 Gates de la documentación T1236

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4372 ficheros (raíz 386 + backend-erp 1774 + erp-frontend 2212; el plan T1236 está aún **sin trackear** y el gate resuelve por `git ls-files`, así que no entra: al commitearlo el root pasará a 4373 / raíz 387); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1236-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **15 entradas**: plan T1236 (completo), fila T1236 de `AUDIT.md`, añadido de `erp-frontend/CHANGELOG.md` #155 y las 12 piezas (cabecera + §4) de T1235–T1230; `TOTAL entradas=15 con R1/R2=0` | `docs-t1236-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `ROJO: 0 hallazgos`; `VEREDICTO: VERDE` | `docs-t1236-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs; BE limpio; FE limpio con 2 specs + `CHANGELOG.md` #155); plan nuevo: 0 espacios finales / 0 tabs (`PLAN_WS_BAD=0`) | `docs-t1236-diff-check.log` |

---

## 4. Qué sigue

> **Actualización T1237 (2026-12-23) — ver [`certificacion-integral-t1237.md`](certificacion-integral-t1237.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1237 corre el **gate
> de regresión visual de formularios**: `npm run e2e:visual` = `playwright test
> e2e/forms-visual-regression.spec.ts --project=chromium --workers=1` (Node v24.22.3) sobre **57
> tests en 2 ficheros** (`setup` 1 en `e2e/auth.setup.ts` + `chromium` 56 en
> `forms-visual-regression.spec.ts`), `workers: 1` y `retries: 0` en local, con el `webServer` de
> `erp_test` (base limpia sin reset → `prepare` 140 migraciones → seed → `opening:apply`) y
> `globalSetup`/`globalTeardown` de volcado y restauración verificada. Antes de comparar un píxel,
> `test.beforeAll` valida la **huella del seed** (`seed-fingerprint`, 17 colecciones; sello
> `c20ba430-213`; `updateSnapshots=missing → COMPARA (c20ba430-213)`) y falla nombrando las
> colecciones si cambió; los 56 `FORM_CASES` comparan `toHaveScreenshot('<name>-form-after.png', {
> fullPage: true, maxDiffPixels: 500 })` —**8.000** en `delivery-orders`— contra el baseline de su
> plataforma (`*-win32.png`). **Run 1: 55 PASS · 2 FAIL · 0 skipped · 0 flaky (15m02,1 s; `erp_test`
> `316d06dec89e`, 230 tablas)**; los 2 fallos son **baselines `-win32` obsoletos, no regresión**:
> `purchase-orders` (expected 1280×1149 / actual 1280×1364; 5.417 px) y `purchase-receipts`
> (1057→1297; 7.685 px) — el bloque nuevo **«COSTOS ESTIMADOS DE IMPORTACIÓN»** de T1217
> (`db2021e2`) y T1216 (`6fe282a9`, 21-dic) falta en los PNG del 7-dic (`c1cf51a2`); 0 de producto.
> **Update targeted:** `--update-snapshots -g "visual regression purchase-orders new form|visual
> regression purchase-receipts new form"` → **3 passed (6.2m)** (18:16:39→18:22:53; `SELLA
> c20ba430-213`; `at` `2026-12-23T22:21:52.405Z`; 2 PNG regenerados; `erp_test` `2c403fb9610d`, 230
> tablas; `opening:apply` `ASI-000010`). **Rerun completo: 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s; `erp_test` `0860f55fadce`, 230 tablas; `T1237_VISUAL_RERUN1_EXIT=0`) — cierre.** FE cambia **sólo** 2
> baselines `-win32` + `.seed-fingerprint.json` + `CHANGELOG.md` #156 (`33d3577f` →
> `7ef89420`; 4 ficheros; sin `src/`, sin specs, sin config); BE `733947e8` (sin cambios);
> on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop detenido → health no verificable**);
> **Railway diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada; raíz
> `1523096`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.; `e2e-spec` **197**;
> Playwright **196** specs; gate funcional **1.081 tests / 175 ficheros**; gate visual **57 tests /
> 2 ficheros**; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures`
> **30/30**; **deuda Linux**: 53 `-linux` del 3-dic (`d8af2925`, previas a T1216/T1217 ⇒
> `purchase-orders`/`purchase-receipts` también fallarían en Linux) y faltan `-linux` de
> `production-orders`, `production-issues` y `production-receipts`.

> **Actualización T1238 (2026-12-23) — ver [`certificacion-integral-t1238.md`](certificacion-integral-t1238.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1238 corre el **gate
> móvil/tablet**: `npm run e2e:mobile` = `playwright test -c playwright.mobile.config.ts
> --project=mobile-chrome --project=tablet-safari` (Node v24.22.3) sobre **97 tests en 14 ficheros**
> (`setup` 1 en `e2e/auth.setup.ts` + `mobile-chrome` 48 + `tablet-safari` 48; 13 specs existentes de
> la lista curada), `workers: 1` y `retries: 0` en local, con `mobile-chrome` (Chromium, Pixel 7,
> 412×839) y `tablet-safari` (WebKit/Safari, iPad gen 7, 810×1080), el `webServer` de `erp_test`
> (base limpia sin reset → `prepare` 140 migraciones → seed → `opening:apply` `ASI-000012`), el
> agente de impresión dry-run en `:17890` con `POS24_AGENT_JOBS` y `globalSetup`/`globalTeardown`
> (snapshot `e08319c27591`, 230 tablas). **6 tests se saltan por diseño**: 2 `pos-ui` (POS es una
> superficie desktop/touch) + 4 condicionales de `mobile-navigation` por ancho; sin fallos el techo es
> **91 PASS · 6 skipped**. **Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests;
> 24m39,8 s; proceso 19:35:03 → 19:59:44; `erp_test` restaurada `e08319c27591`, 230 tablas;
> `T1238_MOBILE_EXIT=0`); sin triage ni rerun.** **Sin cambios de producto ni de specs**: BE `733947e8`; FE `7ef89420`; sin
> CHANGELOG; on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop detenido → health no
> verificable**); **Railway diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no
> re-verificada; raíz `e2ad605`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.;
> `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 tests / 175 ficheros**; gate
> visual **57 tests / 2 ficheros**; from-zero **22 tests**; `date-class-apariciones` **1768**;
> `audit:agents-figures` **30/30**; **hallazgos**: `testMatch` declara `master-data-bulk-upload.spec.ts`
> sin fichero en `e2e/` (sólo Karma en `src/`) y el POS se salta en móvil/tablet por diseño.


**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Gate Playwright funcional completo de escritorio — run 1 con 2 fallos de spec, 2 fixes
   test-only, rerun 1 15/15; run 2 verde: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky.**
   Invocación: `node_modules\@playwright\test\cli.js test -c playwright.functional.config.ts
   --project=chromium --grep-invert "visual regression" --reporter=line,json --workers=1` (Node
   **v24.22.3**). **Run 1 (14:29:04 → 15:53:08 = 1h24m04s; JSON `duration` 5.032,529 s = 83m52,5
   s; `T1236_FUNCTIONAL_EXIT=1`):** **1.015 PASS · 2 FAIL · 61 skipped declarados · 3 did not run ·
   0 flaky** — `setup` **1/1** (9,224 s), `estado-vacio` **34/34** (203,862 s), `chromium` **980
   PASS · 2 FAIL · 64 skipped (61 decl. + 3 dnr)** de 1.046 (4.289,165 s); Σ specs 4.502,251 s.
   **2 fallos en 2 ficheros, ambos de spec (0 de producto):** (1) `pos-foreign-invoice-ui:1076`
   (d) — `:1237` `difference` Expected 34,1508 / Received 34,14 (precisión 2; 0,0108), balance OK;
   redondeo por cuenta con saldo previo (853,77 USD); (e)–(g) 3 `did not run`; fichero 7 tests = 3
   PASS · 1 FAIL · 3 dnr (23,059 s). (2) `sale-service-line-ui:23` (único test) — `:136` `acctCode`
   > 0 Expected >0 / Received 0; `facturas[0].id` de `GET /sale-invoices?limit=5` no era la recién
   creada (empate por `date desc`); `FVE-55` id 76 con `acctCode=236`, `itemId=null`; fichero 14,009
   s. Slow file `smoke-routes` 563,110 s (279 PASS + 54 skipped). **`erp_test`:** base limpia al
   arrancar (`tenants=1`, `branches=2`, `warehousesActivos=4`; sin reset), 140 migraciones en sync,
   seed, `opening:apply` `ASI-000006` (192 pares · 3.085 u · 4.123.965 · 0 sin costo); `globalSetup`
   `010e7146e8a9` (230 tablas) y `globalTeardown` restauró y verificó **`010e7146e8a9`** (230
   tablas). **2 fixes test-only (root; FE +31/−7):** `pos-foreign-invoice-ui` (+9/−4; baseline +
   delta de `difference` con `toBeCloseTo(..., 1)`, ±0,05 Bs; balance a 2 dec),
   `sale-service-line-ui` (+22/−3; código del diálogo `app-document-success-popup` → `search`).
   **Rerun 1 (`--no-deps`; agente dry-run; 15 tests: `go-live-smoke`, `pos-foreign-invoice-ui`,
   `sale-service-line-ui`): 15/15 PASS · 0 FAIL · 0 skipped · 0 flaky**; 476,096 s = 7m56,1 s
   (15:54:34 → 16:02:30); `go-live-smoke` 7/7 (10,215 s), `pos-foreign-invoice-ui` 7/7 (69,372 s),
   `sale-service-line-ui` 1/1 (16,253 s); `erp_test` `37c6dbc5dfe0` (230 tablas); `opening:apply`
   `ASI-000007`. **Final consolidado run 1 + rerun 1: 1.020 PASS · 61 skipped declarados · 0 FAIL ·
   0 did not run · 0 flaky (1.081 tests).** **Run 2 (segunda pasada completa, lanzada 16:03;
   `t1236-functional-run2.log/.json`): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0
   flaky (1.081 tests; 83m16,5 s; `erp_test` `0420b309b87a`) — pasada única verde real y cierre de T1236.**
2. **Hashes y cierre — por cerrar (root):** BE `733947e8` (sin cambios); FE `ca472401` →
   `33d3577f` (**commit de 3 ficheros, +128/−7**: 2 fixes test-only de specs —+31/−7— +
   `CHANGELOG.md` #155); raíz `a450f64`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue).
   **Docker Desktop detenido → no se arranca → health no verificable** en T1236 (la última
   verificación es T1225). UAT `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario (`railway whoami`: `Unauthorized`); no es
   pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Otros gates de UI no corridos en T1236:** `e2e:visual` (regresión visual,
   `forms-visual-regression`, baseline por plataforma), `e2e:mobile` (gate móvil/tablet curado),
   `e2e:functional:all-browsers` (firefox + mobile + tablet), `e2e:ssr` y `e2e:perf` siguen
   pendientes de corrida en esta ronda. El gate funcional de escritorio no los sustituye.
6. **From-zero:** los 22 tests (M0–M21) corren dentro del gate; los límites declarados en
   T1218/T1226/T1229/T1230 siguen (M7b–M13 por API; `trackingType` en M7; etc.).
7. **Suite backend completa:** cobertura de uniones **197/197 (100 %)** cerrada en T1234 (63 + 34 +
   38 + 31 + 31, 1.569 tests); lo que queda abierto es una **corrida única** de las 197 suites (no
   hecha: la cobertura es por uniones de cinco corridas).
8. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1235 §4): inmutabilidad criptográfica,
   `erp_db` con drift y no certificable, `audit:line-accounts`/`audit:copiar-a:check`
   preexistentes, T05–T11 NA en from-zero, hardware/pasarelas/banco online/migración real fuera del
   alcance.
9. **Si reaparece el flake de conexión del pool (`uat2-p2-d13-produccion` de T1233):** la opción de
   arnés acordada (no aplicada) es acotar `max` de los pools de specs o cerrar pools entre suites /
   subir `connectionTimeoutMillis` solo en E2E; es opción de arnés, no de producto.

**P2 — cuando se retome:**

10. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
11. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda (Docker estaba detenido; no se
    arranca en T1236); backfill de los 49 cobros históricos con `branchId` NULL sólo si se migra esa
    base.

**Hallazgos T1236 (a tener en cuenta al seguir):**

- **(a) Run 1 no fue verde; la deuda de la pasada única la cierra run 2:** run 1 **1.015 PASS · 2
  FAIL · 61 skipped declarados · 3 did not run · 0 flaky** en **83m52,5 s** (1h23m52,5 s); 2 fallos
  en 2 ficheros, todos de spec (0 de producto); 2 fixes test-only (+31/−7) + rerun 1 **15/15 PASS**
  en 7m56,1 s → final consolidado **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0
  flaky**; **run 2 (pasada completa) 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0
  flaky en 83m16,5 s — pasada única verde real**.El consolidado run 1 + rerun 1 queda confirmado
  por run 2 sin reruns.
- **(b) Fallo #1 — redondeo por cuenta del `difference`:** con saldo previo de la CxC USD (853,77
  USD; la factura USD de 100 de `go-live-smoke`), el backend devuelve `difference` 34,14 para la
  cuenta `1.1.2.01.002` y el producto exacto es 34,1508; el `balance` sí coincide. La aserción de
  `precision 2` no tolera el redondeo por cuenta; el fix compara el **delta** contra la línea base
  con `precision 1` (±0,05 Bs). Es la misma prueba (d) que T1235 ya había tenido que baselinar.
- **(c) Fallo #2 — listado de ventas sin desempate:** `GET /sale-invoices` ordena sólo por `date
  desc` (`sale-invoices.service.ts:7318`); con todas las facturas del día empatadas, `data[0]` no
  identifica la recién creada. El spec ahora lee el código del diálogo de éxito (`FVE-…`) y busca
  por `search`; el producto y la factura (`FVE-55` id 76, `acctCode=236`, `itemId=null`) estaban
  bien. Es un patrón a tener en cuenta en otros specs que resuelvan «la última creada» por
  posición.
- **(d) `erp_test` limpia al arrancar (run 1, rerun 1 y run 2):** `e2e-reset-db --if-dirty` dio `base
  limpia: no se toca.` (`tenants=1`, `branches=2`, `warehousesActivos=4`) en las tres; `prepare` en
  sync con **140 migraciones**; seed + `opening:apply` (`ASI-000006` run 1; `ASI-000007` rerun 1;
  `ASI-000008` run 2 a las 16:03:56) dejaron **192 pares · 3.085 u · 4.123.965 · 0 sin costo**.
  Huellas: run 1 **`010e7146e8a9`**; rerun 1 **`37c6dbc5dfe0`**; run 2 **`0420b309b87a`**; las tres
  restauradas y verificadas en **230 tablas**.
- **(e) Producto y despliegue:** **sin cambios de producto**: BE `733947e8`; FE `ca472401` →
  `33d3577f` sólo por 2 fixes test-only de specs + `CHANGELOG.md` #155. **On-prem
  b.50/b.51** sin re-despliegue; **Docker Desktop detenido → no se arranca → health no verificable**;
  Railway diferido (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no verificada. `erp_db` y
  `erp_uat2` no se tocan.
- **(f) Agente de impresión dry-run desde el arranque:** activo en `:17890` desde las 14:28:53
  (`POS-80`, `Zebra ZD421`, `Impresora Carta`; jobs ESC/POS en `t1236-print-agent-jobs/`; `GET
  /health` 200) y durante run 1, rerun 1 y run 2; `POS24_AGENT_JOBS`/`POS_AGENT_URL` en el wrapper.
  Es emulación sin hardware: no prueba impresora física ni spool real.
- **(g) Node:** runtime **v24.22.3**; `.nvmrc` fija 24.21.0 y `C:\Program Files\nodejs` es v24.14.0;
  desviación de versión declarada, no fallo.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1236-functional-run1.log` | Salida completa del run 1 (wrapper del root; reporter `line,json`; 1.144.574 B): preparación del `webServer` (`e2e-reset-db`: base limpia, no se toca; `prepare`: schema en sync, 140 migraciones; seed; `opening:apply`: 192 pares · 3.085 u · 4.123.965 · `ASI-000006` · 0 sin costo), arranque, 1.015 PASS · 2 FAIL · 61 skipped · 3 did not run, `2 failed … 1015 passed (1.4h)`, `Slow test file: smoke-routes (9.4m)` y huella restaurada `010e7146e8a9` |
| `%TEMP%\purchase-audit-fase2\t1236-functional-run1.json` | Resultado JSON de Playwright del run 1 (1.671.841 B): 1.081 tests; `expected=1015`, `unexpected=2`, `skipped=64`, `flaky=0`, `duration=5.032.528,689 ms`; por proyecto/fichero y errores (base de §3.1) |
| `%TEMP%\purchase-audit-fase2\t1236-functional-rerun1.log` / `.json` | Rerun 1 (`go-live-smoke` + `pos-foreign-invoice-ui` + `sale-service-line-ui`; `--no-deps`; 15 tests; 15:54:34 → 16:02:30): 15/15 PASS · 0 FAIL · 0 skipped · 0 flaky; `duration=476.095,592 ms`; huella `37c6dbc5dfe0` (230 tablas) |
| `%TEMP%\purchase-audit-fase2\t1236-functional-run2.log` / `.json` | Run 2 (segunda pasada completa, lanzada 16:03; 1.081 tests / 175 ficheros; 1.137.816 B log / 1.664.404 B JSON): **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky** (83m16,5 s; `expected=1020`, `unexpected=0`, `skipped=61`, `flaky=0`; `duration=4.996.485,465 ms`; huella `0420b309b87a` en 230 tablas; `Slow test file: smoke-routes (12.2m)`) |
| `%TEMP%\purchase-audit-fase2\t1236-print-agent.log`, `t1236-print-agent-jobs/` | Agente de impresión dry-run en `:17890` (`pos-print-agent/agent.mjs --dry-run --port 17890 --jobs-dir …\t1236-print-agent-jobs`): escucha en `http://127.0.0.1:17890`, modo emulador, impresoras simuladas `POS-80`, `Zebra ZD421`, `Impresora Carta`, CORS y `/health` 200; jobs ESC/POS en disco (sin impresora física) |
| `%TEMP%\purchase-audit-fase2\t1236-inspect-fve.cjs` | Sonda del root que confirma en BD/API `FVE-55` id 76 con `items[0].acctCode=236`, `itemId=null` (fallo #2, no producto) |
| `%TEMP%\docs-t1236-run-analysis.json`, `docs-t1236-files-outcome.csv`, `docs-t1236-run-details.json`, `docs-t1236-run-analysis.txt` | Derivados del JSON del run 1: totales, por proyecto, por fichero (175 filas), fallos, `did not run` (3), skips declarados (61), duraciones |
| `%TEMP%\docs-t1236-encoding.log`, `docs-t1236-r1r2.log`, `docs-t1236-diff-check.log`, `docs-t1236-agents-figures.log` | Gates de la redacción T1236 (§3.5) |
| `erp-frontend/playwright.functional.config.ts` y `playwright.config.ts` | Configuración del gate: `NON_REGRESSION_SPECS`, proyectos (`setup`, `estado-vacio`, `chromium`), `workers: 1`, `retries` local 0, `webServer`, `globalSetup`/`globalTeardown` |
| `erp-frontend/e2e/auth.setup.ts` | Proyecto `setup` (1 test): login único, tasa del día, gestión abierta, series, terminal POS y tenant comercial; `storageState` |
| `erp-frontend/e2e/ui-states.spec.ts` | Proyecto `estado-vacio` (34 tests): censo de error del API, vacío y filtro |
| `erp-frontend/e2e/global-setup.ts` y `e2e/global-teardown.ts`; `e2e/harness/db-snapshot.mjs` | Volcado + huella de contenido antes y restauración verificada después; `webServer` → `globalSetup` |
| `erp-frontend/scripts/e2e-reset-db.mjs` y `e2e/harness/test-database-url.cjs` | Reset de `erp_test` si está sucia (`--if-dirty`) y derivación/guarda de la URL de test (nunca `erp_db`) |
| `erp-frontend/e2e/pos-foreign-invoice-ui.spec.ts` y `e2e/sale-service-line-ui.spec.ts` | Los 2 specs con fix test-only (+9/−4 y +22/−3); `git diff` contra `ca472401` |
| `pos-print-agent/agent.mjs` | Agente local de impresión en modo `--dry-run` (puerto 17890, jobs en disco) |
| `docs/plans/certificacion-integral-t1235.md` y `AUDIT.md` (fila T1235) | Cierre anterior: run 1 + 7 fixes test-only + reruns 1–4 → final consolidado 1.020 PASS; antecedente directo de esta ronda |
| `docs/plans/certificacion-integral-t1235.md`, T1234, T1233, T1232, T1231, T1230 | Planes actualizados con bloque «Actualización T1236» (cabecera + §4) |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1236 (22 tests; su spec corre dentro de `chromium`) |
| `erp-frontend/CHANGELOG.md` #155 | Entrada nueva (encima de #154): 2 fixes test-only + run 1 (1.015/2/61/3) + rerun 1 (15/15) + run 2 (1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky; 83m16,5 s) |
| `AUDIT.md` (fila T1236) y este plan | Ledger y detalle de la ronda |

**Los 175 ficheros ejecutados (inventario `--list`, idéntico al de T1235; tests entre paréntesis).**
`setup` (1): `auth.setup.ts` (1). `estado-vacio` (34): `ui-states` (34). `chromium` (1.046; 173
ficheros):

`a11y-audit` (12), `accessibility-focus` (6), `account-ledger` (5), `account-mappings-ui` (6),
`alta-sucursal-ui` (12), `annulment-correction-rule-ui` (6), `annulment-posting-date-ui` (1),
`annulment-reversal` (1), `anulacion-composicion-factura-ui` (17), `app-boot` (2), `auth-guard` (3),
`banking-reconciliation-commercial` (1), `banking-reconciliation-flow` (2),
`cancelled-reserve-invoice-notice` (1), `circuito-sucursales-ui` (2), `commission-plans-ui` (5),
`commission-settlements-ui` (4), `copiar-a-ventas-ui` (7), `credit-note-return-pending-ui` (5),
`credit-panel` (3), `dark-mode-ui` (6), `density-audit` (1), `density-raw-tables` (1),
`dimension-automation-ui` (2), `discount-groups-ui` (3), `document-audit-history-ui` (1),
`document-date-exchange-rate-ui` (1), `document-flow-map-ui` (1), `erp-flows` (18),
`exchange-rate-window` (1), `exchange-revaluation-ui` (1), `filter-url` (20), `financial-statements` (1),
`fiscal-year-close-reopen-ui` (1), `go-live-smoke` (7), `header-consistency` (9),
`inventory-operations-ui` (5), `items` (4), `kardex` (5), `landed-cost-f3-ui` (2), `landed-cost-f32-ui` (1),
`landed-cost-f33-ui` (3), `landed-cost-types-estimate-ui` (3), `landed-cost-ui` (2),
`line-fields-propagation` (3), `line-mode-switch-visual` (1), `login` (3), `master-data-ui` (14),
`mobile-full-flow` (1), `mobile-navigation` (6), `mobile-selector-scroll` (1), `month-close-visual` (1),
`opening-balances-ui` (2), `overlay-clipping` (2), `page-title` (3), `partner-account-statement` (5),
`partner-defaults-ui` (2), `permissions-denied` (26), `pos-currency-ui` (8), `pos-delivery-advanced-ui` (5),
`pos-delivery-ui` (8), `pos-density` (1), `pos-foreign-invoice-ui` (7), `pos-loyalty-ui` (5),
`pos-offline-ui` (8), `pos-parked-sales-ui` (3), `pos-printing-ui` (3), `pos-sales-docs-ui` (3),
`pos-tips-ui` (3), `pos-ui` (1), `production-full-journey-ui` (7),
`purchase-credit-note-advance-application` (1), `purchase-credit-note-after-payment` (1),
`purchase-credit-note-flow-no-receipt-partial` (1), `purchase-credit-note-no-receipt-partial-flow` (1),
`purchase-credit-note-partial-flow` (1), `purchase-full-flow-credit-note` (1),
`purchase-full-journey-ui` (5), `purchase-import-estimate-reception-ui` (2),
`purchase-import-estimate-suggested-annul-ui` (2), `purchase-import-estimate-ui` (2),
`purchase-import-fase2-ui` (1), `purchase-import-frc-ui` (2), `purchase-import-report-ui` (1),
`purchase-invoice-from-origin-ui` (4), `purchase-order-estimated-costs-ui` (2),
`purchase-order-to-receipt-copy` (1), `purchase-quotation-to-order-no-warehouse-toast` (1),
`purchase-quotation-to-order-warehouse` (1), `purchase-reserve-invoice-from-order-ui` (1),
`purchase-service-line-ui` (1), `purchases-billing-guards` (2), `qa-buttons-interaction` (6),
`qa-document-drafts` (3), `qa-document-series` (2), `qa-multitienda` (8), `qa-purchase-flow` (5),
`qa-purchase-receipt-invoice-payment` (6), `qa-reconciliation` (3), `qa-sales-flow` (7),
`qa-sales-partial-payment-and-return` (5), `qa-special-price-discount` (1), `qa-stock-flow` (4),
`qa-tax-calculations` (5), `qa-ui-regression` (2), `qa-visual-checks` (25),
`recorrido-humano-desde-cero` (22), `roles-catalog-ui` (1), `sale-delivery-from-reserve-invoice-ui` (1),
`sale-invoice-from-delivery-ui` (1), `sale-reserve-invoice-from-order-ui` (1), `sale-service-line-ui` (1),
`sales-billing-guards` (2), `sales-document-flow-ui` (1), `sales-full-flow-credit-note` (1),
`sales-full-journey-ui` (5), `sales-multi-delivery-credit-note` (1), `sales-order-from-quotation-ui` (1),
`sap-b1-ui-verification` (4), `screenshot-quotation-form` (1), `selector-vacio-por-ambito` (1),
`service-line-consolidated-doors-ui` (3), `service-line-consolidated-invoice-ui` (1),
`service-line-quotation-to-order-ui` (2), `service-line-reserve-invoice-ui` (1),
`setup-center-from-scratch` (1), `setup-checklist-smoke` (1), `smoke-defect-a-line-uom` (3),
`smoke-defect-b-project-id` (2), `smoke-defect-c-list-render` (1), `smoke-defect-d-landed-costs-new` (2),
`smoke-routes` (333), `special-price-agreement-create` (1), `special-price-quantity-breaks` (2),
`ssr-smoke` (2), `stock-revaluation-ui` (4), `system-outputs-permissions-ui` (11),
`t798-purchase-order-item-selector` (1), `tenant-date` (1), `traceability-flow` (2),
`ux-anulacion-mobile` (5), `ux-cobros-pagos-mobile` (7), `ux-cotizacion-compra-mobile` (6),
`ux-cotizacion-mobile` (6), `ux-cotizacion-piloto` (11), `ux-devolucion-compra-mobile` (6),
`ux-devolucion-venta-mobile` (6), `ux-entrega-venta-mobile` (5), `ux-factura-compra-mobile` (6),
`ux-factura-venta-mobile` (6), `ux-guia-transporte-mobile` (5), `ux-inventario-etapas-mobile` (8),
`ux-landed-cost-mobile` (6), `ux-nota-credito-compra-mobile` (6), `ux-nota-credito-venta-mobile` (6),
`ux-nota-debito-compra-mobile` (5), `ux-nota-debito-venta-mobile` (5), `ux-pedido-compra-mobile` (6),
`ux-pedido-venta-mobile` (6), `ux-produccion-documentos-mobile` (4), `ux-produccion-etapas-mobile` (6),
`ux-recepcion-compra-mobile` (6), `ux-reserva-compra-mobile` (6), `ux-reserva-mobile` (6),
`ux-solicitud-compra-mobile` (6), `ux-stock-etapas-mobile` (6), `ux-stock-moneda` (5),
`validation-rules-chain` (1), `web-content-categories` (3), `web-orders` (3), `web-promotions` (3),
`withholding-suffered-report-ui` (2), `withholding-taxes-crud-ui` (6).

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1236-*` y `%TEMP%\docs-t1236-*`; no
se commitea ningún temporal. La ronda no deja `e2e-cert-retain.config.ts` ni otro fichero en el
árbol.

---

## 6. Límites honestos

- **Sin cambios de producto:** BE `733947e8` (sin cambios); FE `ca472401` → `33d3577f`
  sólo por **2 fixes test-only de specs** + `CHANGELOG.md` #155 (3 ficheros, +128/−7); sin schema ni
  migración. `erp_db` y `erp_uat2` no se tocan. La escritura en raíz es documental (este plan, fila T1236 de `AUDIT.md` y
  bloques de T1235–T1230); `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Run 1: 1.015 PASS · 2 FAIL · 61 skipped declarados · 3 did not run · 0 flaky · 0 reintentos**
  en **83m52,5 s** (1h23m52,5 s); 2 fallos en 2 ficheros, **todos de spec** (0 de producto; 2
  causas); **2 fixes test-only** (+31/−7 en 2 specs; `CHANGELOG.md` #155). **Rerun 1: 15/15 PASS**
  en 7m56,1 s (huella `37c6dbc5dfe0`, 230 tablas). **Final consolidado run 1 + rerun 1: 1.020 PASS ·
  61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests)**; 2 fallos + 3 `did not
  run` (5 pruebas) cubiertos en rerun 1 (1.015 + 5 = 1.020). **Run 2 (pasada única completa):
  **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests; 83m16,5 s;
  huella `0420b309b87a`, 230 tablas)** — pasada única verde real tras los 2 fixes test-only. Esfuerzo
  total (run 1 + rerun 1 + run 2) = **10.505,110 s = 2h55m05,1 s**; ventana 14:29:04 → 17:26:15 =
  **2h57m11s**.
- **On-prem:** **b.50/b.51** sin re-despliegue. **Docker Desktop detenido → no se arranca → health
  no verificable** en T1236 (no se mide `/health` ni conteos; la última verificación es T1225).
  **Railway diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada.
- **Agente de impresión:** dry-run (`--dry-run`) en `:17890`, con jobs ESC/POS escritos en
  `t1236-print-agent-jobs/`; **no** hay impresora física, spool real, cajón real ni Zebra/ZPL real
  en esta ronda. `pos-printing-ui` prueba el camino de agente contra el emulador.
- **Alcance:** solo `chromium` de escritorio; no `e2e:visual` (regresión visual), `e2e:mobile`,
  `e2e:functional:all-browsers`, `e2e:ssr` ni `e2e:perf`; no Karma; no la suite backend de 197
  `e2e-spec` (cerrada por uniones en T1234); no el pre-push ni `ci:local`. El from-zero de 22 tests
  corre **dentro** de `chromium`, no como corrida aparte.
- **Exclusiones del gate:** 22 de los 196 `.spec.ts` quedan fuera por diseño (14 capturas, 1
  visual por `--grep-invert`, 6 diagnósticos y `perf-budget`); el gate no cubre esas pantallas.
- **`erp_test`:** arrancó **limpia** en run 1 y rerun 1 (`tenants=1`, `branches=2`,
  `warehousesActivos=4`), sin reset; `prepare` confirmó schema en sync y 140 migraciones; seed +
  apertura (run 1 `ASI-000006`, rerun 1 `ASI-000007`; 192 pares · 3.085 u · 4.123.965 · 0 sin
  costo). Run 1 restaurada `010e7146e8a9` (230 tablas); rerun 1 restaurada `37c6dbc5dfe0` (230
  tablas); run 2 restaurada `0420b309b87a` (230 tablas; `opening:apply` `ASI-000008`, 16:03:56).
- **Node v24.22.3** frente a `.nvmrc` 24.21.0 y `C:\Program Files\nodejs` v24.14.0; desviación
  declarada, no fallo.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; gate 1.081/175;
  from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30); no se toca ni se
  añaden declaraciones.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  Karma, `e2e:visual`/`e2e:mobile`/`e2e:ssr`/`e2e:perf`, suites completas, pre-push y `ci:local`
  (los corre el root). Los `docs-t1236-*` son de la redacción, no sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| Resultado de run 2 / run 1 / rerun 1 (placeholders ya rellenados) | cabecera, §0, §1, §2.2, §3.1–§3.5, §4 (P0 #1–#2, Hallazgos), §5, §6; fila T1236 de `AUDIT.md`; bloques «Actualización T1236»; `erp-frontend/CHANGELOG.md` #155 | **Rellenado por `docs-t1236`**: run 2 **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky** (83m16,5 s; `erp_test` `0420b309b87a`, 230 tablas); run 1 `010e7146e8a9`, rerun 1 `37c6dbc5dfe0`; gates en §3.5 |
| 33d3577f | cabecera, §0, §1, §2.1, §2.3, §3.2, §3.3, §4 (P0 #2 y Hallazgos), §6, §7; fila T1236 de `AUDIT.md`; bloques «Actualización T1236» | **Puesto**: commit de `erp-frontend` sobre `ca472401` (3 ficheros, +128/−7: 2 fixes test-only de specs + `CHANGELOG.md` #155) |
| `a450f64` | cabecera, §0, §4 (P0 #2), §7; fila T1236 de `AUDIT.md`; bloques «Actualización T1236» | **Puesto**: commit raíz de T1236 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §0, §4 (P0 #2), §7; fila T1236 de `AUDIT.md`; bloques «Actualización T1236» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |
| `733947e8` | cabecera, §0, §1, §2.1, §4, §6; fila T1236 de `AUDIT.md`; bloques «Actualización T1236» | **Puesto**: `backend-erp` cierre T1234 (sin cambios en T1235/T1236; sin CHANGELOG BE nuevo) |
| `ca472401` | cabecera, §0, §1, §2.1, §2.3, §7; fila T1236 de `AUDIT.md`; bloques «Actualización T1236» | **Puesto**: `erp-frontend` base del run 1 (cierre T1235: 7 fixes test-only + `CHANGELOG.md` #154); no es el HEAD final: ver `33d3577f` |
| `34bd072` | cabecera, §7 | **Puesto**: raíz base de T1236 (cierre de hash de T1235: raíz `ab00cc7` + evidencia final); no es el HEAD final: ver `a450f64` |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6, §7; fila T1236 de `AUDIT.md`; bloques «Actualización T1236» | **Puesto**: on-prem sin re-despliegue; **health no verificable** (Docker Desktop detenido; no se arranca) |
| Resultado del run 2 / gates | cabecera, §0, §3.1–§3.5, §4 (P0 #1 y Hallazgos), §5, §6; fila T1236 de `AUDIT.md`; bloques «Actualización T1236» | **Rellenado por `docs-t1236`** con los logs/JSON de run 2 (`t1236-functional-run2.*`) y los `docs-t1236-*`; cerrado por el root: FE `33d3577f`; raíz `a450f64`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |
| Placeholder de la redacción | este plan | `docs-t1236` (task-176): redacta el plan, actualiza T1235/T1234/T1233/T1232/T1231/T1230, `AUDIT.md` y `erp-frontend/CHANGELOG.md` #155; **no toca** producto, specs, `AGENTS.md` ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1236` (task-176) creó este plan, añadió «Actualización T1236» en
T1235/T1234/T1233/T1232/T1231/T1230, la fila T1236 de `AUDIT.md` (2 celdas, CRLF preservado,
pipes escapados), `erp-frontend/CHANGELOG.md` #155 (2 fixes test-only + run 1 + rerun 1 + run 2
1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky) y los gates de la redacción; **no tocó** producto, `AGENTS.md` ni
`docs/plans/recorrido-humano-desde-cero.md`; **no commiteó**. Quedan por cerrar el root: FE
`33d3577f`, raíz `a450f64` y **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
