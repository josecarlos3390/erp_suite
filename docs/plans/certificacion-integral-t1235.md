# T1235 — Certificación integral: gate Playwright funcional completo de escritorio (1.081 tests / 175 ficheros; `setup` + `estado-vacio` + `chromium`); 7 fixes test-only de specs en `erp-frontend` (sin cambios de producto); BE `733947e8`; FE `f8170f10` → `ca472401`; on-prem `b.50/b.51` sin re-despliegue (Docker detenido, health no verificable); Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1235` (task-175) ·
> **Estado: CERRADO con triage y 7 fixes test-only** — run 1 **967 PASS · 14 FAIL · 61 skipped
> declarados · 39 did not run · 0 flaky**; reruns 1–4 con las 53 pruebas fallidas/no corridas en
> verde → **final consolidado: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0
> flaky (1.081 tests).**
> **Base:** raíz `a28fb6c` (cierre T1234); `backend-erp` `733947e8` (cierre T1234); `erp-frontend`
> `f8170f10` (cierre T1230; base del run 1). **Hashes T1235:** BE `733947e8` (sin cambios) · FE
> `ca472401` (base `f8170f10` + 7 fixes test-only de specs + `erp-frontend/CHANGELOG.md`
> #154) · raíz `ab00cc7`.
> **Run 1 (gate funcional completo de escritorio):** **967/1.081 PASS · 14 FAIL · 61 skipped
> declarados · 39 did not run · 0 flaky · 0 reintentos** — 91m09,3 s (1h31m); 14 fallos en 13
> ficheros, todos de spec (5 causas; 0 de producto); `erp_test` restaurada con huella idéntica
> `ff2c7ba8903e` (230 tablas).
> **Triage y reruns aislados:** 5 causas de spec en run 1 → 5 fixes test-only; reruns 1–2 destapan
> 3 causas más de aislación de la suite completa → 2 fixes nuevos + ampliaciones = **7 fixes
> test-only en 7 specs**; **reruns: r1 55 PASS · 3 FAIL · 5 did not run; r2 17 PASS · 1 FAIL · 3 did
> not run; r3 7/7 PASS; r4 14/14 PASS** → **final consolidado: 1.020 PASS · 61 skipped declarados ·
> 0 FAIL · 0 did not run · 0 flaky (1.081 tests).**
> **`erp_test` al cierre:** todas las restauraciones verificadas por huella (230 tablas): run 1
> `ff2c7ba8903e`; r1 `2ed92594358e`; r2 `6572130ae837`; r3 `f76d382da612`; **r4/final
> `cb789af67259`**.
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue). **Docker
> Desktop estaba detenido desde ~09:45 y no se arranca ⇒ health no verificable** en T1235 (la última
> verificación es la de T1225). **UAT `erp_uat2`:** no re-verificada. **Railway: diferido** por
> decisión del usuario. **Cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
> **Producto:** sin cambios de producto (BE `733947e8`; FE `f8170f10` → `ca472401` sólo por
> 7 fixes **test-only** de specs + `erp-frontend/CHANGELOG.md` #154); on-prem **b.50/b.51** (sin
> re-despliegue; health no verificable: Docker detenido); raíz `ab00cc7`; UAT `erp_uat2`
> no re-verificada; **Railway diferido**; `e2e-spec` **197**; Playwright **196** specs; from-zero
> **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
>
> **Qué es.** **T1235 es el gate Playwright funcional completo de escritorio**: la corrida única de
> la suite funcional de `erp-frontend` con `playwright.functional.config.ts --project=chromium
> --grep-invert "visual regression"` (el script `npm run e2e:functional`), con `workers: 1` y
> `retries: 0` en local. Al fijar `--project=chromium`, Playwright ejecuta **tres proyectos**:
> `setup` (`e2e/auth.setup.ts`, 1 test), `estado-vacio` (`e2e/ui-states.spec.ts`, 34 tests, sobre el
> seed limpio) y `chromium` (173 ficheros, 1.046 tests) → **1.081 tests en 175 ficheros**. El gate
> incluye `recorrido-humano-desde-cero.spec.ts` (22 tests) y `smoke-routes.spec.ts` (333 tests),
> entre otros. Es la deuda que quedaba abierta en T1218 y T1231–T1234 («Playwright funcional
> completo no corrido»): T1234 cerró la cobertura de uniones E2E backend (197/197) y T1235 ataca el
> otro gate pendiente. La ronda es **corrida + triage + documentación**: no hay cambios de producto;
> el run 1 destapó **14 fallos en 13 ficheros** (todos de spec; 5 causas) y los reruns 1–2 destaparon
> **3 causas más de aislación de la suite completa**; el lead autorizó **7 fixes test-only en 7
> specs** (`account-mappings-ui`, `commission-settlements-ui`, `dimension-automation-ui`,
> `purchase-order-estimated-costs-ui` T1229, `purchase-import-estimate-suggested-annul-ui` T1230,
> `landed-cost-types-estimate-ui` T1228 y `pos-foreign-invoice-ui`; **7 ficheros, +141/−36**;
> `erp-frontend/CHANGELOG.md` #154); FE final `ca472401`, BE sigue `733947e8`, sin
> migración. **Run 1: 967 PASS · 14 FAIL · 61 skipped · 39 did not run. Reruns: r1 55/3/5 · r2
> 17/1/3 · r3 7/7 · r4 14/14 → final consolidado: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0
> did not run · 0 flaky (1.081 tests).**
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
>   `--grep-invert "visual regression"`, 6 diagnósticos de una sola vez y `perf-budget`; ver §1).
>
> **Los 7 fixes test-only (autorizados por el lead; sin cambios de producto; FE `ca472401`):**
> - **`e2e/account-mappings-ui.spec.ts:78` (`+1/−1`)** — `'Salida de Mercadería'` → `'Salida de
>   Inventario'`: spec vieja de etiqueta frente al catálogo de T1213 (fallos #1–#2; no producto).
> - **`e2e/dimension-automation-ui.spec.ts` `afterAll` (`+10/−5`)** — restaurar `previousPolicies`
>   **antes** de `configPrevia` (con comentario T1235): limpia bien las políticas y evita la cascada
>   de 400 por `POS_SALE/PROJECT` y `PURCHASE_INVOICE/PROJECT` (fallos #4–#10; spec, no producto).
> - **`e2e/commission-settlements-ui.spec.ts:535-536` (`+17/−2`)** — `resumenTotales` contra la suma
>   de `porVendedor[].base/comision` (+ `≥ neto/comisión` propios): el resumen es del período global,
>   no sólo de su vendedor (fallo #3; supuesto de aislamiento, no producto).
> - **`e2e/purchase-order-estimated-costs-ui.spec.ts` (T1229, `+16/−2`) y
>   `e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (T1230, `+43/−19`)** — el censo
>   `withTemplate` global se filtra a `code.endsWith('-' + stamp)` (los 2 tipos propios; fallos
>   #13–#14); además T1230 hace **stock/avgCost relativos** a `stockInicialQty`/`stockInicialAvg`
>   (ALM-01 puede traer stock en la suite completa) y T1229/T1230 hacen **DELETE best-effort** de
>   sus 2 `LandedCostType` con plantilla en `afterAll`.
> - **`e2e/landed-cost-types-estimate-ui.spec.ts` (T1228, `+9/−0`)** — DELETE best-effort de su tipo
>   con plantilla en `afterAll` (dejaba una sugerencia extra a T1229/T1230; rerun1).
> - **`e2e/pos-foreign-invoice-ui.spec.ts` (d) (`+45/−7`)** — baseline de la CxC USD
>   (`1.1.2.01.002`) con preview a tasa 7,00 antes de crear su factura; asserts por delta
>   (`baselineBalance + totalUsd`) y `|difference|` análogo; tasa restaurada. Absorbe la CxC USD de
>   100 que deja `go-live-smoke` (su cancel se bloquea por la guarda de entrega viva) sin reordenar
>   la suite.
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1234.md` (cierre anterior y
> §4), `docs/plans/certificacion-integral-t1218.md` (antecedente del gate funcional pendiente),
> `docs/plans/certificacion-integral-t1231.md`–`t1233.md` (§4); `erp-frontend/playwright.functional.config.ts`,
> `playwright.config.ts`, `e2e/global-setup.ts`, `e2e/global-teardown.ts`, `e2e/auth.setup.ts`,
> `e2e/ui-states.spec.ts`, `scripts/e2e-reset-db.mjs`, `e2e/harness/test-database-url.cjs` y
> `package.json`; `AUDIT.md` (fila T1234); `git status`/`git log` de raíz, `backend-erp` y
> `erp-frontend`; el inventario estático `--list --reporter=json` (`docs-t1235-list.json`,
> 1.081 tests / 175 ficheros) y el run `%TEMP%\purchase-audit-fase2\t1235-functional-run1.log`/`.json`.
> Las cifras salen de esos logs/inventario; lo no medido queda como límite.

> **Actualización T1236 (2026-12-23) — ver [`certificacion-integral-t1236.md`](certificacion-integral-t1236.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1236 es la **pasada
> única verde del gate Playwright funcional completo de escritorio tras los 7 fixes test-only de
> T1235**: `playwright.functional.config.ts --project=chromium --grep-invert "visual regression"
> --reporter=line,json --workers=1` (Node v24.22.3), con agente de impresión dry-run en `:17890` y
> `POS24_AGENT_JOBS`, sobre **1.081 tests / 175 ficheros** (`setup` 1, `estado-vacio` 34, `chromium`
> 1.046), `workers: 1` y `retries: 0` en local. **Run 1: 1.015 PASS · 2 FAIL · 61 skipped
> declarados · 3 did not run · 0 flaky** (83m52,5 s; 2 fallos de spec, 0 de producto:
> `pos-foreign-invoice-ui` (d) `difference` 34,1508 vs 34,14 por redondeo por cuenta; y
> `sale-service-line-ui` `data[0]` de `GET /sale-invoices?limit=5` no era la factura recién creada
> por empate de `date desc`) → **2 fixes test-only** (`pos-foreign-invoice-ui` +9/−4,
> `sale-service-line-ui` +22/−3; +31/−7; `erp-frontend/CHANGELOG.md` #155) + **rerun 1 15/15 PASS**
> (7m56,1 s; `erp_test` `37c6dbc5dfe0`) → final consolidado run 1 + rerun 1: **1.020 PASS · 61
> skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests)**; **run 2 (segunda pasada
> completa, lanzada 16:03): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky
> (1.081 tests / 175 ficheros; 83m16,5 s; `erp_test` `0420b309b87a`, 230 tablas) — pasada única verde
> real**.**Sin cambios de producto**: BE `733947e8`; FE
> `ca472401` → `33d3577f` (sólo 2 fixes test-only de specs + `CHANGELOG.md` #155); on-prem
> **b.50/b.51** sin re-despliegue (**Docker Desktop detenido → health no verificable**); **Railway
> diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada; raíz
> `a450f64`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
> `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero
> **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

**T1235 corre el gate Playwright funcional completo de escritorio: 1.081 tests en 175 ficheros,
repartidos en tres proyectos (`setup` 1, `estado-vacio` 34, `chromium` 1.046), con `workers: 1` y
`retries: 0` en local, sobre `erp_test` preparada por el `webServer` (reset por base sucia →
`test:e2e:prepare` → seed → `opening:apply`) y con `globalSetup`/`globalTeardown` de volcado y
restauración verificada de la base. El **run 1** termina con **967 PASS · 14 FAIL · 61 skipped
declarados · 39 did not run · 0 flaky** en **91m09,3 s**; los **14 fallos** (13 ficheros) son todos
**de spec** (5 causas; 0 de producto) y los reruns 1–2 destapan 3 causas más de aislación de la
suite completa. El lead autoriza **7 fixes test-only en 7 specs** (`account-mappings-ui`,
`commission-settlements-ui`, `dimension-automation-ui`, `purchase-order-estimated-costs-ui` T1229,
`purchase-import-estimate-suggested-annul-ui` T1230, `landed-cost-types-estimate-ui` T1228 y
`pos-foreign-invoice-ui`; **7 ficheros, +141/−36**; `erp-frontend/CHANGELOG.md` #154) → FE
`f8170f10` → `ca472401`; BE sigue `733947e8`. **Reruns: r1 55 PASS · 3 FAIL · 5 did not
run; r2 17 PASS · 1 FAIL · 3 did not run; r3 7/7 PASS; r4 14/14 PASS → final consolidado: 1.020
PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests).** Sin cambios de
producto.**

- **Run 1 (gate funcional completo de escritorio):** **967 PASS · 14 FAIL · 61 skipped declarados ·
  39 did not run · 0 flaky · 0 reintentos** — `stats`: `expected=967`, `unexpected=14`,
  `skipped=100` (61 declarados + 39 did not run), `flaky=0`; **`duration` 5.469,333 s = 91m09,3 s
  (1h31m)**; Σ duraciones por spec **4.707,831 s = 78m27,8 s** (el resto es preparación `webServer`
  + snapshot/teardown); wrapper **11:14:13 → 12:45:24 = 1h31m11s**; `EXIT=1`. Por proyecto:
  `setup` **1/1 PASS** (15,785 s), `estado-vacio` **34/34 PASS** (234,872 s), `chromium` **932 PASS
  · 14 FAIL · 100 skipped (61 declarados + 39 did not run)** de 1.046 (4.457,174 s). Los **61 skips
  declarados**: `smoke-routes` 54, `mobile-navigation` 4, `ssr-smoke` 2, `density-audit` 1.
- **Triage, fixes y reruns (14 fallos, 13 ficheros; todos de spec, 0 de producto):** run 1: 5
  causas → 5 fixes; reruns 1–2: 3 causas más de aislación → 2 fixes nuevos + ampliaciones = **7
  fixes test-only en 7 specs** (detalle §3.2): (1) `account-mappings-ui` ×2 — etiqueta vieja
  `'Salida de Mercadería'` vs catálogo `'Salida de Inventario'` (fix `:78`); (2)
  `commission-settlements-ui` — total global del período vs neto propio (fix `:535-536`); (3) **7
  fallos en cascada #4–#10** (`document-audit-history-ui`, `go-live-smoke`, `pos-currency-ui`,
  `pos-delivery-advanced-ui`, `pos-delivery-ui`, `pos-foreign-invoice-ui`, `pos-loyalty-ui`) por
  las políticas `POS_SALE/PURCHASE_INVOICE + PROJECT` que filtraba el `afterAll` de
  `dimension-automation-ui` (limpieza mid-run de `erp_test` + fix del `afterAll`); (4) **#13–#14**
  — censo global de tipos con plantilla en `purchase-order-estimated-costs-ui` y
  `purchase-import-estimate-suggested-annul-ui` (fix `endsWith('-'+stamp)`), más stock relativo de
  T1230 y DELETE de tipos en T1228/T1229/T1230; (5) **#11–#12** — `pos-parked-sales-ui` y
  `pos-printing-ui`: resueltos en rerun1 sin fix (el segundo con agente de impresión dry-run en
  `:17890`); (6) `pos-foreign-invoice-ui` (d) — baseline de la CxC USD (`1.1.2.01.002`) tras
  rerun1/2. **Reruns: r1 14 ficheros/63 tests → 55 PASS · 3 FAIL · 5 did not run (15m25,5 s); r2 5
  ficheros/21 tests → 17 PASS · 1 FAIL · 3 did not run (8m21,6 s); r3 `pos-foreign-invoice-ui` 7/7
  (7m08,4 s); r4 `go-live-smoke` + `pos-foreign-invoice-ui` 14/14 (8m14,1 s). Final consolidado:
  1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests).** Los 14
  fallos + 39 `did not run` del run 1 (53 pruebas) quedan verdes en reruns (967 + 53 = 1.020).
- **`erp_test`:** run 1: `globalTeardown` restauró y verificó la huella **`ff2c7ba8903e`** en **230
  tablas** (`[arnes] … huella identica`), tras el reset inicial por base sucia (140 migraciones,
  seed, opening). Tras los reruns: r1 `2ed92594358e`, r2 `6572130ae837`, r3 `f76d382da612`, r4/final
  **`cb789af67259`** (todas 230 tablas). `erp_db` y `erp_uat2` no se tocan.
- **Producto y despliegue:** sin cambios de producto; `erp-frontend` cambia sólo por **7 fixes
  test-only de specs** + `CHANGELOG.md` #154 (`ca472401`); BE `733947e8`; on-prem
  **b.50/b.51** sin re-despliegue; **Docker Desktop detenido desde ~09:45 → health no verificable**
  (no se arranca); Railway diferido; UAT `erp_uat2` no re-verificada.
- **Recuentos:** `e2e-spec` **197**; Playwright **196** specs (`196` ficheros `.spec.ts`); gate
  funcional **1.081 tests / 175 ficheros**; from-zero **22 tests** (incluidos en `chromium` como
  `recorrido-humano-desde-cero.spec.ts`); `date-class-apariciones` **1768**;
  `audit:agents-figures` **30/30**.
- **Hashes y cierre:** BE `733947e8` (sin cambios); FE `ca472401` (base `f8170f10` + 7
  fixes test-only + CHANGELOG #154); raíz `ab00cc7`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

**En una frase:** T1235 ejecuta el **gate Playwright funcional completo de escritorio** —1.081
tests / 175 ficheros en `setup` (1) + `estado-vacio` (34) + `chromium` (1.046), `workers: 1`,
`retries: 0` local— sobre `erp_test` recién preparada y con snapshot/restauración verificada: run 1
**967 PASS · 14 FAIL · 61 skipped · 39 did not run · 0 flaky** en 91m09,3 s; los 14 fallos son de
spec y se corrigen con **7 fixes test-only** (sin producto; FE `ca472401`, BE `733947e8`),
on-prem **b.50/b.51** sin re-despliegue (Docker detenido → **health no verificable**), Railway
diferido y UAT no re-verificada. **Final consolidado tras los 4 reruns: 1.020 PASS · 61 skipped
declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests).**

| Frente T1235 | Movimiento | Estado |
|---|---|---|
| **`setup` — 1 test / 1 fichero** | `e2e/auth.setup.ts`: login único + tasa del día, gestión abierta, series, terminal POS y tenant comercial; `storageState` para el resto | **1/1 PASS** (run 1; 15,785 s) |
| **`estado-vacio` — 34 tests / 1 fichero** | `e2e/ui-states.spec.ts`: censo de error del API, estado vacío y filtro sobre el seed limpio; depende de `setup` | **34/34 PASS** (run 1; 234,872 s) |
| **`chromium` — 1.046 tests / 173 ficheros** | Resto de specs funcionales de escritorio con `storageState`; depende de `setup` y `estado-vacio` | **932 PASS · 14 FAIL · 100 skipped (61 decl. + 39 did not run)** (run 1; 4.457,174 s) |
| **Total — 1.081 tests / 175 ficheros** | 174 `*.spec.ts` + `auth.setup.ts`; de los 196 `e2e/**/*.spec.ts` quedan fuera 22 (capturas, visual, diagnósticos, perf) | **Run 1: 967 PASS · 14 FAIL · 61 skipped · 39 did not run · 0 flaky**; **final tras reruns 1–4: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky** (14 fallos + 39 dnr cubiertos; 7 fixes test-only en 7 specs) |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; gate **1.081 / 175**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; BE `733947e8`; FE `f8170f10` → `ca472401` (7 fixes test-only + CHANGELOG #154); on-prem **b.50/b.51** (sin re-despliegue; Docker detenido → health no verificable); Railway diferido | **sin cambios de producto** / **FE sólo fixes test-only** / **on-prem sin re-despliegue** / **Railway diferido** |

---

## 1. Objetivo y alcance

**Objetivo.** Correr el **gate Playwright funcional completo de escritorio** en una sola invocación
y dejar su resultado medido en el ledger, que es la deuda declarada en T1218 y T1231–T1234
(«Playwright funcional completo no corrido»). En concreto, T1235:

1. **Correr el gate completo** con `playwright.functional.config.ts --project=chromium --grep-invert
   "visual regression"` (script `npm run e2e:functional`), con `workers: 1` y `retries: 0` en local,
   registrando passed/failed/skipped/flaky, duración, resultado por proyecto y por fichero, fallos y
   `did not run`.
2. **Triagear los fallos** y hacer reruns aislados para distinguir flake/entorno de defecto de
   producto o spec vieja; no tocar producto ni specs sin autorización del lead. El run 1 destapó
   **5 causas de fallo de spec** (etiqueta vieja en `account-mappings-ui`, total global en
   `commission-settlements-ui`, cleanup que filtra políticas en `dimension-automation-ui` y censo
   global de tipos con plantilla en `purchase-order-estimated-costs-ui` y
   `purchase-import-estimate-suggested-annul-ui`) y el lead autorizó **7 fixes test-only**; FE pasa
   a `ca472401` (+ `CHANGELOG.md` #154) y BE sigue `733947e8`.
3. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1235) y en los bloques
   «Actualización T1235» de T1234/T1233/T1232/T1231/T1230/T1229, con la evidencia en
   `%TEMP%\purchase-audit-fase2\t1235-*` y `docs-t1235-*`.
4. **No cambiar producto:** BE `733947e8` sin cambios; FE `f8170f10` → `ca472401` **sólo**
   por 7 fixes test-only de specs + `CHANGELOG.md` #154; sin migración; `recorrido-humano-desde-cero.md`
   **no se toca** (su spec sí corre dentro del gate como un fichero más de `chromium`).
5. **Declarar el estado de despliegue:** on-prem **b.50/b.51** sin re-despliegue — **Docker Desktop
   estaba detenido desde ~09:45; no se arranca; health no verificable** (la última verificación es
   T1225); Railway diferido; UAT `erp_uat2` no re-verificada.
6. **Recuento y ledger.** `e2e-spec` **197**; Playwright **196** specs; gate **1.081 / 175**;
   from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; actualizar
   `AUDIT.md` (fila T1235), T1234/T1233/T1232/T1231/T1230/T1229 («Actualización T1235») y este
   plan; `AGENTS.md`/declaraciones no cambian.

**Alcance exacto — la invocación y sus tres proyectos.** La corrida lanzada por el root es:

```text
node_modules\@playwright\test\cli.js test -c playwright.functional.config.ts \
  --project=chromium --grep-invert "visual regression" --reporter=line,json --workers=1
```

(con el Node del runtime `…\dependencies\node\bin\node.exe`, **v24.22.3**). El script npm equivalente
es `npm run e2e:functional` (`playwright test -c playwright.functional.config.ts --project=chromium
--grep-invert "visual regression"`); `workers: 1` se pasa también explícito y coincide con
`playwright.config.ts:112`; los reintentos locales son **0** (`retries: process.env['CI'] ? 2 : 0`,
`playwright.config.ts:111`). El inventario estático con `--list --reporter=json` da **1.081 tests en
175 ficheros**:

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

**Ficheros más grandes del gate (tests estáticos, `--list`):** `smoke-routes` **333** (smoke de las
rutas del router con seis aserciones soft por ruta), `ui-states` **34** (`estado-vacio`),
`permissions-denied` **26**, `qa-visual-checks` **25**, `recorrido-humano-desde-cero` **22**,
`filter-url` **20**, `erp-flows` **18**, `anulacion-composicion-factura-ui` **17**, `master-data-ui`
**14**, `a11y-audit` **12**, `alta-sucursal-ui` **12**, `system-outputs-permissions-ui` **11**,
`ux-cotizacion-piloto` **11**, `header-consistency` **9** y cinco ficheros con 8 tests
(`pos-currency-ui`, `pos-delivery-ui`, `pos-offline-ui`, `qa-multitienda`,
`ux-inventario-etapas-mobile`). La lista completa de los 175 ficheros con su recuento está en §5.

**No es objetivo de T1235:** tocar producto (no se toca `src/`, schema ni migración); correr
`e2e:visual`, `e2e:mobile`, `e2e:functional:all-browsers`, `e2e:ssr` ni `e2e:perf`;
re-desplegar on-prem ni arrancar Docker Desktop (está detenido desde ~09:45); reintentar
Railway (diferido); re-verificar UAT `erp_uat2`; correr la suite backend (`e2e-spec` 197) ni Karma;
correr el pre-push ni `ci:local` (lo hace el root); editar `docs/plans/recorrido-humano-desde-cero.md`
(**no se toca**; su spec de 22 tests sí corre dentro de `chromium`); commitear (lo hace el root).

---

## 2. Cambios T1235

### 2.1 Sin cambios de producto; 7 fixes test-only de specs (`erp-frontend`)

- **`backend-erp` queda en `733947e8`** (cierre T1234): sin cambios de producto, sin migración, sin
  configuración. **`erp-frontend`**: sin cambios de `src/`, schema ni configuración; sólo **7 fixes
  test-only de specs** (`7 files changed, 141 insertions(+), 36 deletions(-)`) + `CHANGELOG.md` #154 →
  FE `f8170f10` → `ca472401`. No se toca `erp_db` ni `erp_uat2`; el run escribe solo en
  `erp_test` y el `globalTeardown` la restaura.
- **`e2e/account-mappings-ui.spec.ts:78` (`+1/−1`) — etiqueta vieja vs catálogo T1213.** `inventoryCard()`
  busca la tarjeta `STOCK_EXIT` por `hasText: 'Salida de Mercadería'` (fallback local,
  `account-mappings.component.ts:291`), pero la UI pinta el label del **catálogo del backend**
  (`catalogDocLabels.get(dt) ?? docTypeLabels[dt]`, `:553`), que desde T1213+T1214 (`e79a858a`,
  `869d6303`) es `'Salida de Inventario'` (`backend-erp/src/account-mappings/document-entry-types.util.ts:67-68`).
  Snapshot del fallo: pestaña Inventario seleccionada, `heading "Salida de Inventario" [level=3]`,
  `STOCK_EXIT` y su botón de cuenta `5.1.1.01.001 Costos de Mercaderías Vendidas` presentes. Fix:
  `'Salida de Mercadería'` → `'Salida de Inventario'` (1 línea). **Fallo #1–#2**; spec vieja, no
  producto.
- **`e2e/dimension-automation-ui.spec.ts` `afterAll` (`+10/−5`) — cleanup que filtraba políticas.**
  La spec marca por UI «Exigir Proyecto en Venta POS» y «Exigir Proyecto en Factura de compra»
  (`:395-441`) y su `afterAll` (`:181-222`) restauraba **primero** `/dimensions/config` a
  `configPrevia` (`:198-201`) y **después** `PUT /dimensions/automation/policies` con
  `previousPolicies` (`:204-209`), con `.catch(() => undefined)`. `previousPolicies` se leyó en
  `beforeAll` cuando la spec ya había **habilitado** la dimensión 1 (`:124-136`, `configCambiada=true`;
  los 5 defaults están `enabled:false`, `dimensions.service.ts:56-75`) y `GET /policies` sólo devuelve
  targets `DIMENSION_n` de dimensiones habilitadas (`dimension-automation.service.ts:914-956`), así
  que `previousPolicies` incluye `DIMENSION_1`; con la config ya restaurada, `setPolicies` valida
  `La dimensión 1 no está habilitada` y responde 400 → el catch lo traga → quedan `required:true`
  `POS_SALE/PROJECT` y `PURCHASE_INVOICE/PROJECT`. **Fallos #4–#10** (confirm de compra ×2, `POST
  /pos` ×3, entrega POS ×2; cascada). Fix: restaurar `previousPolicies` **antes** de `configPrevia`
  (+ comentario T1235). Spec, no producto.
- **`e2e/commission-settlements-ui.spec.ts:535-536` (`+17/−2`) — supuesto de total global.** El test
  «el reporte de comisiones…» (fallo #3) esperaba `informe.resumenTotales.base === neto` (870) y
  recibió **3.126,78**; su propia fila `filaApi` (870) sí pasaba. `resumenTotales` es el total del
  **período para todos los vendedores**: `reports.service.ts:5049-5052` suma `totalBase.plus(base)` en
  el bucle de `porVendedor`. En la suite completa hay más facturas del día (sonda 11:54:
  `resumen.base=6.897,49` con filas de Ana Flores 174, Carlos Vargas 3.251,76 y sin vendedor
  3.471,73). Fix: `resumenTotales` contra la **suma de `porVendedor[].base/comision`** y
  `≥ neto/comisión` propios. Spec, no producto.
- **`e2e/purchase-order-estimated-costs-ui.spec.ts` (T1229, `+16/−2`) y
  `e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (T1230, `+43/−19`) — censo global de
  tipos con plantilla, stock relativo y limpieza de tipos.** (a) Ambos exigen que «sólo los 2 tipos
  de este spec tengan plantilla» (`:729` y `:689`) listando **todos** los `LandedCostType` `ACTIVE`
  con `estimateDefaultMode !== 'NONE'`; en la suite completa T1228/T1229/T1230 dejan tipos con
  plantilla de otros `stamp` y el censo global falla (**fallos #13–#14**). Fix: filtrar
  `withTemplate` a `code.endsWith('-' + stamp)` (los 2 propios). (b) Tras rerun1, T1230 cambia
  además sus aserciones de **stock/`avgCost`** a **relativas** a `stockInicialQty`/`stockInicialAvg`
  (`qty = inicial + 10`; `avg = (inicialQty·inicialAvg + totalCost)/qty`) porque `ALM-01/ART-00002`
  puede traer stock de specs anteriores en la suite completa (con inicial 0 dan los literales
  10 / 101,725 / 87). (c) T1229 y T1230 hacen **DELETE best-effort** de sus 2 `LandedCostType` con
  plantilla en `afterAll` (el DELETE los inactiva si tienen uso) para no contaminar «Agregar costos
  sugeridos» de specs posteriores. Spec, no producto.
- **`e2e/landed-cost-types-estimate-ui.spec.ts` (T1228, `+9/−0`) — DELETE best-effort de su tipo con
  plantilla.** Dejaba un `LandedCostType` con plantilla (`PERCENT_VALUE 2,5`) que aparecía como
  sugerencia extra en T1229/T1230; su `afterAll` ahora intenta `DELETE /landed-cost-types/:id`
  (best-effort). Spec, no producto (rerun1).
- **`e2e/pos-foreign-invoice-ui.spec.ts` (d) (`+45/−7`) — baseline de la CxC USD (`1.1.2.01.002`).**
  En rerun1/2 su caso (d) veía `balance` **40,11 vs 140,11** (+100,00): `go-live-smoke` deja una
  factura USD de 100,00 abierta (su `cancel` se bloquea por `assertNoLiveEffectsOnAnnulment`:
  entrega viva; el `.catch` lo traga) y la revaluación por cuenta suma **toda** la CxC USD. Fix:
  antes de crear la factura se toma una **línea base** con `POST /exchange-rate-adjustments/preview`
  a tasa 7,00 (`baselineBalance` de la cuenta `1.1.2.01.002` USD), se restaura la tasa, y se
  asertan los **deltas**: `balance = baselineBalance + totalUsd` y `|difference| =
  (baselineBalance + totalUsd) × (7,00 − RATE_USD)`. El cambio de `go-live-smoke` que intentaba
  anular la factura USD se **revirtió** (no podía anular con entrega viva; no se deja código
  muerto). Spec, no producto.
- **Fallos #11–#12 — resueltos en rerun1 sin fix de spec.** #11 `pos-parked-sales-ui.spec.ts:399`
  «(c) Descartar…»: `locator.click` 30 s sobre `.product-card` `WEB-0100` (resuelto, pero no
  clickeable: un `<luna-modal>` intercepta); #12 `pos-printing-ui.spec.ts:476` «(a) agente
  ESC/POS…»: `app-toast .toast--success` «Ticket enviado a la impresora» no visible (`:575`).
  **Rerun1:** `pos-parked-sales-ui` **3/3** y `pos-printing-ui` **3/3** con el agente de impresión
  dry-run en `:17890`. No se tocaron esos specs.
- **Limpieza mid-run de `erp_test` (root):** con las dos políticas filtradas leídas por API
  (`required=true` en `POS_SALE/PROJECT` y `PURCHASE_INVOICE/PROJECT`; `config` con los 5 Dim
  `enabled:false`), el root ejecutó `UPDATE "DimensionPolicy" SET required=false WHERE id IN (1,5)`
  y verificó que no quedaba ninguna `required:true`; la cascada de 400 se cortó (sin fallos nuevos
  de política; #13–#14 son de la otra causa). El `globalTeardown` restaura el snapshot tomado al
  inicio (políticas todas `false`); la limpieza mid-run no sobrevive al teardown, pero el fix del
  cleanup evita la recaída.
- **Sin cambios de producto** (`src/` de BE y FE intactos; sin schema ni migración). El único
  cambio de BE es ninguno; en FE, sólo los 7 specs test-only + `CHANGELOG.md` #154. El resto de la
  ronda en el repo raíz es documental: este plan, la fila T1235 de `AUDIT.md` y los bloques
  «Actualización T1235» de T1234/T1233/T1232/T1231/T1230/T1229. `AGENTS.md` y
  `scripts/audit-agents-figures.declarations.json` **no cambian** (las cifras no se mueven: 197
  `e2e-spec`; 196 Playwright specs; from-zero 22; `date-class-apariciones` 1768;
  `audit:agents-figures` 30/30). `docs/plans/recorrido-humano-desde-cero.md` **no se toca**.

### 2.2 Diseño de la corrida (gate Playwright funcional completo de escritorio)

- **Preparación previa:** puertos **3000/4200** libres al lanzar el run; sin otra suite E2E del
  backend ni Playwright en paralelo (regla 1 de AGENTS.md y límite de login de 5 intentos/min por
  IP). La corrida la lanza el root y su wrapper escribe
  `%TEMP%\purchase-audit-fase2\t1235-functional-run1.log` (+ `.json` con el reporter de Playwright).
- **Invocación** (ver §1): `playwright.functional.config.ts --project=chromium --grep-invert
  "visual regression" --reporter=line,json --workers=1` con Node **v24.22.3** del runtime; el
  inventario estático (`--list --reporter=json`) confirma **1.081 tests / 175 ficheros** y los tres
  proyectos efectivos (`setup` 1, `estado-vacio` 34, `chromium` 1.046). El config extiende
  `playwright.config.ts`: `fullyParallel: true` pero **`workers: 1`**, `retries: 0` en local
  (2 si `CI`), `expect.timeout: 15000`, `actionTimeout: 30000`, reporter `line,json` en esta
  invocación.
- **`webServer` (dos entradas, la primera escribe):**
  - **Backend (:3000):** `node scripts/e2e-reset-db.mjs --if-dirty && cd ..\backend-erp && npm run
    test:e2e:prepare && npx prisma db seed && npm run opening:apply -- --slug default && npm run
    start`, con `PORT=3000`, `DATABASE_URL` y `E2E_DATABASE_URL` = URL de `erp_test` derivada de
    `backend-erp/.env` por el arnés (`test-database-url.cjs`; guarda que aborta si la base es
    `erp_db`); `reuseExistingServer: false`; timeout 1200 s.
  - **Frontend (:4200):** `npm run start` (`ng serve`), `reuseExistingServer: true` en local;
    timeout 600 s.
- **Estado de `erp_test` observado al arrancar (log del run):** `e2e-reset-db --if-dirty` detectó
  base **sucia** de una corrida interrumpida (`tenants=2 (pactados=0) branches=3
  warehousesActivos=5 => SUCIA`) y **la reseteó** antes de `test:e2e:prepare`; el `prepare` aplicó
  **140 migraciones** desde cero (`Applying migration …` ×140), siguió el seed y `opening:apply`
  cuadró la apertura: **192 pares · 3.085 u · importe 4.123.965 · asiento `ASI-000001` · 0 sin
  costo** (11:16:05), y arrancó `nest build && nest start`. Es el camino previsto por el arnés
  (la base de una corrida muerta no envenena la siguiente).
- **`globalSetup`/`globalTeardown`:** el arnés `e2e/harness/db-snapshot.mjs` **vuelca `erp_test` y
  toma su huella de contenido** antes de las pruebas y **restaura + verifica la huella** al
  terminar; si la huella no coincide, el teardown **lanza** y la corrida se marca fallida. El orden
  medido es `webServer` → `globalSetup`: el volcado incluye el seed + la apertura; lo que escribe
  `e2e/auth.setup.ts` (gestión, períodos, series, terminal POS, tenant comercial) ocurre después y
  lo revierte la restauración. Estado final: `globalTeardown` restauró y verificó la huella final
  **`cb789af67259`** en **230 tablas** (r4); antes, run 1 `ff2c7ba8903e` y reruns r1
  `2ed92594358e`, r2 `6572130ae837`, r3 `f76d382da612` (todas 230 tablas).
- **Node:** runtime **v24.22.3** (`…\dependencies\node\bin\node.exe`), frente al `.nvmrc`
  **24.21.0** y al `C:\Program Files\nodejs` v24.14.0. Desviación de versión declarada, no fallo.
- **Sin concurrencia:** no corre ninguna otra suite E2E (backend/Playwright) a la vez; `erp_uat2` y
  `erp_db` no se tocan.

### 2.3 CHANGELOG — `erp-frontend/CHANGELOG.md` #154

- **`erp-frontend/CHANGELOG.md` #154** (nueva entrada, encima de #153 de T1230): **7 fixes test-only
  de specs** (`account-mappings-ui` etiqueta del catálogo; `dimension-automation-ui` cleanup que
  filtraba políticas; `commission-settlements-ui` total global del período;
  `purchase-order-estimated-costs-ui` T1229 y `purchase-import-estimate-suggested-annul-ui` T1230
  censo `withTemplate` + stock relativo + DELETE de tipos; `landed-cost-types-estimate-ui` T1228
  DELETE de su tipo; `pos-foreign-invoice-ui` baseline de la CxC USD) + **gate Playwright funcional
  completo de escritorio** (1.081 tests / 175 ficheros; run 1, triage, fixes y reruns; resultado
  final **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky**). La redacta
  `docs-t1235`; el commit de FE lo hace el root sobre `f8170f10` → `ca472401`.
- **`backend-erp/CHANGELOG.md` no se toca** (BE sin cambios: `733947e8`). Sin entrada de producto:
  no hubo cambio de `src/`, schema ni migración.

### 2.4 On-prem, Railway y UAT

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue. **Docker Desktop estaba
  detenido desde ~09:45 y no se arranca** (decisión del lead): **health no verificable** en T1235;
  no se mide `/health` ni conteos. La última verificación on-prem es la de T1225 (demo b.50 632 s,
  TLS b.51 181 s; health 200; conteos idénticos), que se cita como antecedente, no como medición de
  esta ronda.
- **UAT `erp_uat2`:** no re-verificada en T1235.
- **Railway:** diferido por decisión del usuario; el backend productivo sigue sin verificar.

---

## 3. Resultados medidos

### 3.1 Run 1 (gate funcional completo) — 967 PASS · 14 FAIL · 61 skipped · 39 did not run

**Invocación:** `playwright.functional.config.ts --project=chromium --grep-invert "visual
regression" --reporter=line,json --workers=1` (Node **v24.22.3**; wrapper **11:14:13 → 12:45:24 =
1h31m11s**; `e2e-reset-db` 11:14:14; `opening:apply` 11:16:05; primer test `[1/1081] [setup]
auth.setup` 11:23:19; último `[1081/1081]` ~12:45:13; teardown restauró y verificó la base a las
12:45:24). `FUNCTIONAL_EXIT=1` (14 failed); `retries: 0` local, **0 reintentos ejecutados**; 0
flaky; 0 errores globales del reporter; 0 suites sin resultado.

- **Totales oficiales (JSON/log):** `967 passed · 14 failed · 61 skipped · 39 did not run · 0
  flaky`; `stats`: `expected=967`, `unexpected=14`, `skipped=100` (61 declarados + 39 did not run),
  `flaky=0`; **`duration` 5.469,333 s = 91m09,3 s (1h31m)**; Σ duraciones por spec **4.707,831 s =
  78m27,8 s** (el resto es preparación `webServer` + snapshot/teardown); el fichero más lento,
  `smoke-routes.spec.ts` (**11.7m**, 333 tests).
- **Por proyecto:** `setup` **1/1 PASS** (15,785 s); `estado-vacio` **34/34 PASS** (234,872 s);
  `chromium` **932 PASS · 14 FAIL · 100 skipped (61 declarados + 39 did not run)** de 1.046
  (4.457,174 s). Comprobación: 1 + 34 + 932 + 14 + 100 = 1.081; 100 = 61 + 39.
- **Skips declarados (61, no fallos):** `smoke-routes` 54 (rutas declaradas sin id, en el
  manifiesto), `mobile-navigation` 4, `ssr-smoke` 2, `density-audit` 1. **Sin FAIL oculto:** 14
  fallos en 13 ficheros; 39 `did not run` son la cascada serial de esos mismos ficheros (detalle
  abajo).
- **`erp_test`:** `globalTeardown` restauró y verificó la huella **`ff2c7ba8903e`** en **230
  tablas** (`[arnes] base localhost:5432/erp_test restaurada y verificada: huella identica
  (ff2c7ba8903e) en 230 tablas: la base de TEST quedo como estaba.`), tras el reset inicial por
  base sucia (140 migraciones, seed, opening; §2.2). Tras los reruns, huellas idénticas: r1
  `2ed92594358e`, r2 `6572130ae837`, r3 `f76d382da612`, r4/final **`cb789af67259`** (230 tablas
  cada una).

| Proyecto | Ficheros | Tests | PASS | FAIL | Skipped (decl. + did not run) | Duración Σ (s) |
|---|---:|---:|---:|---:|---|---:|
| `setup` | 1 | 1 | **1** | 0 | 0 | 15,785 |
| `estado-vacio` | 1 | 34 | **34** | 0 | 0 | 234,872 |
| `chromium` | 173 | 1.046 | **932** | **14** | **100** (61 + 39) | 4.457,174 |
| **Total** | **175** | **1.081** | **967** | **14** | **100** (61 + 39) | **4.707,831** |

**Los 14 fallos, por fichero (run 1; todos `unexpected`, ninguno flaky):**

| Fichero | Tests | PASS | FAIL | did not run | Duración (s) | Fallo(s) / causa |
|---|---:|---:|---:|---:|---:|---|
| `account-mappings-ui` | 6 | 1 | **2** | 3 | 49,574 | `:326` «la lista carga…» y `:578` «diagnóstico: un rol sin cuenta…» — spec vieja de etiqueta (#1–#2) |
| `commission-settlements-ui` | 4 | 0 | **1** | 3 | 2,588 | `:479` «el reporte de comisiones…» — supuesto de total global (#3) |
| `document-audit-history-ui` | 1 | 0 | **1** | 0 | 1,203 | `:30` «la ficha del documento…» — cascada de política (#4) |
| `go-live-smoke` | 7 | 0 | **1** | 6 | 0,955 | `:223` «Compra: cotización → … → pago» — cascada de política (#5) |
| `pos-currency-ui` | 8 | 1 | **1** | 6 | 22,062 | `:997` «(b) apertura con fondo en USD…» — cascada de política (#6) |
| `pos-delivery-advanced-ui` | 5 | 1 | **1** | 3 | 29,604 | `:839` «(b) COD con distancia 8 km…» — cascada de política (#7) |
| `pos-delivery-ui` | 8 | 1 | **1** | 6 | 29,931 | `:995` «(b) COD en el POS…» — cascada de política (#8) |
| `pos-foreign-invoice-ui` | 7 | 1 | **1** | 5 | 10,877 | `:797` «(b) venta en efectivo USD…» — cascada de política (#9) |
| `pos-loyalty-ui` | 5 | 1 | **1** | 3 | 18,944 | `:767` «(b) venta con cupón %…» — cascada de política (#10) |
| `pos-parked-sales-ui` | 3 | 2 | **1** | 0 | 54,798 | `:399` «(c) Descartar…» — modal intercepta `.product-card` (#11; pendiente rerun) |
| `pos-printing-ui` | 3 | 0 | **1** | 2 | 22,368 | `:476` «(a) agente ESC/POS…» — toast «Ticket enviado…» no visible (#12; pendiente rerun) |
| `purchase-import-estimate-suggested-annul-ui` | 2 | 0 | **1** | 1 | 0,000 | `:733` (falla en `beforeAll`, `:689`: censo global de tipos con plantilla; #13) |
| `purchase-order-estimated-costs-ui` | 2 | 0 | **1** | 1 | 0,000 | `:768` (falla en `beforeAll`, `:729`: censo global de tipos con plantilla; #14) |
| **13 ficheros** | **61** | **8** | **14** | **39** | **242,904** | 14 fallos = 2 + 1 + 7 + 2 + 2 |

Los otros **162 ficheros** (1.020 tests) cierran **959 PASS y 61 skipped declarados**, 0 FAIL y 0
`did not run`. Comprobación global: 967 PASS = 8 (13 ficheros fallidos) + 959 (resto); 61 skips
declarados; 14 FAIL; 39 `did not run`; 967 + 14 + 61 + 39 = **1.081** tests; 13 + 162 = 175
ficheros. Σ de los 14 fallos: 20,497 + 21,735 + 2,588 + 1,203 + 0,955 + 12,031 + 20,696 + 18,831 +
7,552 + 7,818 + 32,122 + 22,368 + 0 + 0 = **168,396 ms** (≈2m48,4s; el resto del tiempo es trabajo
de los tests que pasan). **39 `did not run`** (cascada serial): `go-live-smoke` 6,
`pos-currency-ui` 6, `pos-delivery-ui` 6, `pos-foreign-invoice-ui` 5, `account-mappings-ui` 3,
`commission-settlements-ui` 3, `pos-delivery-advanced-ui` 3, `pos-loyalty-ui` 3, `pos-printing-ui`
2, `purchase-import-estimate-suggested-annul-ui` 1 y `purchase-order-estimated-costs-ui` 1.

**Duración y reparto:** wrapper 11:14:13 → 12:45:24 = **1h31m11s**; JSON `duration` 5.469,333 s =
**91m09,3 s**; Σ por spec 4.707,831 s = 78m27,8 s; preparación (reset + 140 migraciones + seed +
opening + `nest build` + `ng serve` 77,5 s + `setup`) ≈ 9m; teardown/restore ≈ 11 s. **Sin
timeouts de entorno en el run** salvo el ruido transitorio de pool en `setup` (§3.2). **Ventana
total** ≈ 1h31m. **Media** ≈ 4,35 s/test (Σ specs 4.707,831 s / 1.081); los ficheros más lentos:
`smoke-routes` 701,9 s, `recorrido-humano-desde-cero` 283,7 s, `ui-states` 234,9 s,
`qa-multitienda` 173,5 s, `traceability-flow` 169,6 s, `purchase-full-journey-ui` 158,9 s,
`sales-full-journey-ui` 141,0 s.

### 3.2 Triage, fixes test-only y reruns

**14 fallos en 13 ficheros → 5 causas, todas de spec (0 de producto).** El run 1 se ejecutó con
`f8170f10` (base FE) y `733947e8` (BE). Los reruns 1–2 destaparon **3 causas más de aislación de la
suite completa** (no visibles en run 1 porque los specs que las producen fallaban antes o no
llegaban a su aserción). Los fixes son **test-only**, autorizados por el lead y aplicados por el
root sobre `erp-frontend` (**7 ficheros, +141/−36**; `erp-frontend/CHANGELOG.md` #154): 5 iniciales
(`account-mappings-ui`, `commission-settlements-ui`, `dimension-automation-ui`, T1229 y T1230) + 2
de rerun1 (`landed-cost-types-estimate-ui` T1228 y `pos-foreign-invoice-ui`) + ampliaciones de T1229
y T1230. `src/` de FE y BE, schema y migración intactos.

**1) `account-mappings-ui.spec.ts:326` y `:578` — 2 fallos (#1–#2); spec vieja de etiqueta.**
`inventoryCard()` (`:78`) busca `luna-card` por `hasText: 'Salida de Mercadería'`; el snapshot de
Playwright muestra la pestaña Inventario seleccionada y la tarjeta con `heading "Salida de
Inventario"` + `STOCK_EXIT` + `5.1.1.01.001 Costos de Mercaderías Vendidas`. La UI pinta el label
del catálogo del backend (`catalogDocLabels.get(dt) ?? docTypeLabels[dt]`,
`account-mappings.component.ts:553`) y desde T1213+T1214 (`e79a858a`, `869d6303`) ese label es
`'Salida de Inventario'` (`backend-erp/src/account-mappings/document-entry-types.util.ts:67-68`);
el fallback local `'Salida de Mercadería'` (`:291`) solo aplica sin catálogo. El spec (último
cambio `0b15d629`, 2026-12-02) quedó atrás. **Fix:** `:78` `'Salida de Mercadería'` →
`'Salida de Inventario'` (+1/−1). **No producto**; 3 tests de la cadena serial quedaron `did not
run` y se rerunean con el fichero.

**2) `commission-settlements-ui.spec.ts:479` — 1 fallo (#3); supuesto de total global.**
`expect(informe.resumenTotales.base).toBeCloseTo(neto, 2)` → **Expected 870, Received 3.126,78**
(`:535`); la fila propia `filaApi` (870) pasaba (`:533`). `resumenTotales` es el total del
**período para todos los vendedores** (`backend-erp/src/reports/reports.service.ts:5049-5052`,
`totalBase.plus(base)` en el bucle de `porVendedor`); en la suite completa hay más facturas del día
(sonda API 11:54: `resumen.base=6.897,49`; filas de Ana Flores 174, Carlos Vargas 3.251,76 y sin
vendedor 3.471,73). **Fix (`:535-536`, +17/−2):** `resumenTotales.base/comision` contra la **suma
de `porVendedor[].base/comision`** y `≥ neto/comisión` propios (comentario de período global). **No
producto**; 3 tests seriales `did not run` se rerunean con el fichero.

**3) #4–#10 — 7 fallos en cascada; políticas filtradas por el `afterAll` de
`dimension-automation-ui.spec.ts`.** Fallos: `document-audit-history-ui:30` y `go-live-smoke:223`
(`POST /purchase-invoices/{5,9}/confirm` → 400 `El documento requiere «Proyecto»…`), y
`pos-currency-ui:997`, `pos-delivery-advanced-ui:839`, `pos-delivery-ui:995`,
`pos-foreign-invoice-ui:797`, `pos-loyalty-ui:767` (`POST /pos` o entrega POS → 400; Expected
201/200). **Causa:** `dimension-automation-ui.spec.ts` (corrió [145]/[146]) marca por UI «Exigir
Proyecto en Venta POS» y «Exigir Proyecto en Factura de compra» (`:395-441`); su `afterAll`
(`:181-222`) restauraba **primero** `/dimensions/config` (`configPrevia`: 5 dims `enabled:false`,
`dimensions.service.ts:56-75`) y **después** `PUT /dimensions/automation/policies` con
`previousPolicies` (`:204-209`, `.catch(() => undefined)`). `previousPolicies` se leyó cuando la
spec ya había habilitado la dimensión 1 (`configCambiada=true`) y `GET /policies` solo devuelve
`DIMENSION_n` de dimensiones habilitadas (`dimension-automation.service.ts:914-956`) → incluye
`DIMENSION_1`; con la config ya restaurada, `setPolicies` responde 400 `La dimensión 1 no está
habilitada` y el catch lo traga → quedan `POS_SALE/PROJECT` y `PURCHASE_INVOICE/PROJECT`
`required:true`. La sonda API en vivo lo confirmó (`required=true` en esas 2; `config` 5
`enabled:false`). **Fix:** restaurar `previousPolicies` **antes** de `configPrevia` (+ comentario
T1235; +10/−5). **Limpieza mid-run:** el root ejecutó `UPDATE "DimensionPolicy" SET required=false
WHERE id IN (1,5)` y verificó por API que no quedaba ninguna `required:true` → la cascada de 400 se
cortó. **No producto**; los tests posteriores de POS/compra ya pasaron.

**4) `purchase-import-estimate-suggested-annul-ui.spec.ts:733` (T1230) y
`purchase-order-estimated-costs-ui.spec.ts:768` (T1229) — 2 fallos (#13–#14); censo global de tipos
con plantilla.** El `beforeAll` de ambos exige que «sólo los 2 tipos de este spec» tengan plantilla
(`withTemplate` global: `:689` y `:729`), pero T1228/T1229/T1230 dejan tipos `ACTIVE` con
`estimateDefaultMode !== 'NONE'` de otros `stamp` en la suite completa → `toEqual([fixed, percent])`
falla (duración 0 ms; el primer test no llega a correr y su compañero serial queda `did not run`).
**Fix:** `const propiosConPlantilla = withTemplate.filter((code) => code.endsWith('-' + stamp))` y
se compara esa lista con los 2 códigos propios. **No producto.** Tras el rerun1 se amplió: T1230
también hace **stock/`avgCost` relativos** a `stockInicialQty`/`stockInicialAvg` (en el subconjunto
`ALM-01` no partía de 0: 5 u) y T1228/T1229/T1230 hacen **DELETE best-effort** de sus
`LandedCostType` con plantilla en `afterAll` (T1229 veía 4 filas `po-estimated-row-*` en vez de 2
por los 2 tipos que dejaba T1230; en el full gate además suma el de T1228).

**5) #11–#12 — `pos-parked-sales-ui.spec.ts:399` y `pos-printing-ui.spec.ts:476`; resueltos en
rerun1 sin fix de spec.** #11 `:399` «(c) Descartar…»: `TimeoutError: locator.click: Timeout 30000
ms exceeded` sobre `.product-card` con `WEB-0100`; el log de Playwright añade «`<div
class="luna-modal-body">…` from `<luna-modal size="md">…` subtree intercepts pointer events»
(modal abierto intercepta la tarjeta). #12 `:476` «(a) agente ESC/POS…»:
`app-toast .toast--success` «Ticket enviado a la impresora» no visible a los 10 s (`:575`).
**Rerun1:** `pos-parked-sales-ui` **3/3 PASS** y `pos-printing-ui` **3/3 PASS** con el **agente de
impresión dry-run** en `:17890` (`POS24_AGENT_JOBS`; sin él no llega el toast). No se tocaron esos
specs.

**6) `pos-foreign-invoice-ui.spec.ts` (d) — 1 fallo nuevo en rerun1/2; baseline de la CxC USD (no
producto).** En rerun1 y rerun2 el caso (d) (`:1078`) falla en `:1199`:
`expect(usdReceivable.balance).toBeCloseTo(totalUsd, 2)` → **Expected 40,11, Received 140,11**
(+100,00 exactos). La revaluación por cuenta `1.1.2.01.002` (CxC Clientes M/E, USD) suma **toda** la
CxC USD abierta; `go-live-smoke` (que en rerun1/2 ya pasa y corre antes) deja una factura USD de
**100,00** de «Multi-moneda: venta en USD…» (`go-live-smoke.spec.ts:653-768`) sin cobrar ni anular.
El root intentó primero anularla en el `afterAll` de `go-live-smoke` (`usdInvoiceId` +
`POST /sale-invoices/:id/cancel`), pero **rerun2 siguió en 140,11**: la anulación se rechaza porque
`assertNoLiveEffectsOnAnnulment` bloquea una factura con **entrega viva** (`annulment-guard.util.ts`,
sección 3: la factura nace de `sale-reserve-invoices/from-delivery` con entrega `CLOSED` y la
mercadería no volvió) y el `.catch` lo tragaba; el cambio de `go-live-smoke` se **revirtió** (no se
deja código muerto). **Fix final (test-only):** en (d) se toma una **línea base** antes de crear la
factura — `POST /exchange-rate-adjustments/preview` con la tasa de hoy en 7,00 → `baselineBalance`
de `1.1.2.01.002` USD, y se restaura la tasa — y se asertan los **deltas**: `balance =
baselineBalance + totalUsd` y `|difference| = (baselineBalance + totalUsd) × (7,00 − RATE_USD)`.
**Rerun3** (pos-foreign solo) **7/7 PASS**; **rerun4** (`go-live-smoke` + `pos-foreign-invoice-ui`,
orden real, con la CxC de 100 presente) valida el baseline. **No producto.**

**Ruido no bloqueante:** en `setup` (11:23:29) se registraron 28 líneas `prisma:error timeout
exceeded when trying to connect` / `Connection terminated due to connection timeout` (pg-pool) con
`GET /setup/status → 500` y `GET /tenants → 500`; el setup siguió y terminó OK (`✓ Terminal POS
E2E…`, `✓ Tenant comercial E2E: E2E Comercial (e2e-comercial, id=2, creado…)`) y continuó a
`[2/1081]` (las 1.081 corrieron). Es el mismo síntoma de pool que el flake de T1233
(`uat2-p2-d13-produccion`); no produjo fallos aquí.

**Rerun 1 (14 ficheros, `--no-deps`, agente de impresión dry-run en `:17890`; 63 tests):** **55 PASS ·
3 FAIL · 5 did not run · 0 flaky · 0 retries**; `duration` 925,520 s = **15m25,5 s** (12:49:08 →
13:04:34); `erp_test` restaurada: huella **`2ed92594358e`** en **230 tablas**. Pasaron **11 de los
14 ficheros**: `account-mappings-ui` 6/6, `commission-settlements-ui` 4/4, `dimension-automation-ui`
2/2 (cleanup validado), `document-audit-history-ui` 1/1, `go-live-smoke` 7/7, `pos-currency-ui` 8/8,
`pos-delivery-advanced-ui` 5/5, `pos-delivery-ui` 8/8, `pos-loyalty-ui` 5/5, `pos-parked-sales-ui`
3/3 (resuelto #11) y `pos-printing-ui` 3/3 (resuelto #12 con el agente de impresión dry-run en
`:17890`; sin él no llega el toast «Ticket enviado a la impresora»). **3 fallos nuevos** (no estaban
en el run 1; aislación/orden, ninguno de producto):
- **`pos-foreign-invoice-ui:1078` «(d) crédito USD…»** — `usdReceivable.balance` **40,11 vs
  140,11** (+100,00 exactos). La revaluación por cuenta `1.1.2.01.002` incluye **toda** la CxC USD;
  `go-live-smoke` (que ahora pasa 7/7 y corre antes) deja una factura USD de 100,00 sin cobrar ni
  anular en «Multi-moneda: venta en USD…» (`go-live-smoke.spec.ts:653-768`; su `afterAll` `:214-217`
  sólo restaura settings). En run1 no se veía (go-live fallaba en `:223` antes de multi-moneda y
  pos-foreign fallaba en (b) → (d) no corría). Supuesto de aislamiento: (d) asume que la cuenta
  tiene sólo su factura; el producto suma bien. 3 tests (e)–(g) `did not run`.
- **`purchase-import-estimate-suggested-annul-ui:702` (`beforeAll`)** — `ALM-01 debe partir sin
  stock de ART-00002`: **0 vs 5**. Precondición de orden: en el subconjunto del rerun el stock de
  `ALM-01` no se consume como en el run 1. Su `beforeAll` ya creó sus 2 tipos con plantilla
  (`:621-661`) y su `afterAll` (`:712-740`) **no** los borra/desactiva; el primer test falla y el
  segundo queda `did not run`.
- **`purchase-order-estimated-costs-ui:885`** — `locator('[data-testid^="po-estimated-row-"]')`
  **2 vs 4**: los 2 tipos con plantilla que dejó T1230 + los 2 propios de T1229. En el full gate
  pasaría igual (T1230 corre antes que T1229: [381-382] vs [393-394]; T1228 deja además un tipo con
  plantilla) → hace falta limpiar/desactivar los tipos en `afterAll` (T1228/T1229/T1230) o acotar
  «Agregar costos sugeridos»/los specs por `stamp`. 1 test `did not run`.

**Rerun 2 (5 ficheros: `go-live-smoke`, `landed-cost-types-estimate-ui`, `pos-foreign-invoice-ui`,
T1230, T1229; `--no-deps`; 21 tests):** **17 PASS · 1 FAIL · 3 did not run · 0 flaky**;
`duration` 501,632 s = **8m21,6 s** (13:08:50 → 13:17:12); `erp_test` restaurada: huella
**`6572130ae837`** en **230 tablas**. `go-live-smoke` **7/7**, `landed-cost-types-estimate-ui`
(T1228) **3/3**, `purchase-import-estimate-suggested-annul-ui` (T1230) **2/2**,
`purchase-order-estimated-costs-ui` (T1229) **2/2**; `pos-foreign-invoice-ui` **3/7** (sigue el
fallo (d) 40,11 vs 140,11; (e)–(g) 3 `did not run`). Los fixes de limpieza de tipos, stock relativo
y T1228 funcionaron; el único fallo persistente es el baseline de la CxC USD (punto 6: el cancel de
go-live no puede anular con entrega viva) → se revirtió el cambio de `go-live-smoke` y se aplicó el
baseline en (d).

**Rerun 3 (`pos-foreign-invoice-ui` solo; `--no-deps`; 7 tests):** **7/7 PASS**; `duration`
428,363 s = **7m08,4 s** (13:18:33 → 13:25:42); `erp_test` restaurada: huella **`f76d382da612`** en
**230 tablas**.

**Rerun 4 (`go-live-smoke` + `pos-foreign-invoice-ui`, orden real, para validar el baseline con la
CxC USD de 100 de go-live presente; 14 tests):** **14/14 PASS**; `duration` 494,130 s = **8m14,1 s**
(13:27:08 → 13:35:22); `erp_test` restaurada: huella **`cb789af67259`** en **230 tablas**. El
baseline de la CxC USD queda validado con la factura USD de 100 de `go-live-smoke` presente.

**Final consolidado (único por test): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run ·
0 flaky — 1.081 tests.** Los **14 fallos + 39 `did not run`** del run 1 (53 pruebas) quedan verdes
en los reruns: 967 PASS del run 1 + 53 = 1.020; los 61 skips declarados siguen. Por proyecto:
`setup` **1/1**, `estado-vacio` **34/34**, `chromium` **985 PASS + 61 skipped** (1.046). Esfuerzo:
run 1 91m09,3 s + reruns 15m25,5 + 8m21,6 + 7m08,4 + 8m14,1 = **2.349,645 s = 39m09,6 s** de
reruns; ventana total 11:14:13 → 13:35:22 = **2h21m09s**. `erp_test` final: huella
**`cb789af67259`** en **230 tablas**.

### 3.3 Cobertura, recuentos y alcance

| Concepto | Valor | Fuente |
|---|---|---|
| `erp-frontend/e2e/**/*.spec.ts` | **196** (sin cambios) | conteo directo, 2026-12-23 |
| Gate funcional: ficheros ejecutados | **175** = 174 `.spec.ts` + `auth.setup.ts` | `--list --reporter=json` (`docs-t1235-list.json`) |
| Gate funcional: tests | **1.081** = `setup` 1 + `estado-vacio` 34 + `chromium` 1.046 | `--list --reporter=json` |
| Fuera del gate | **22** `.spec.ts` = 14 capturas + 1 visual (`grep-invert`) + 6 diagnósticos + 1 perf | §1; `NON_REGRESSION_SPECS` |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (incluidos en `chromium`; no se toca el documento) | `--list`; recuento T1230 |
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios) | conteo directo, 2026-12-23 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1235-agents-figures.log` |
| Planes actualizados | T1234, T1233, T1232, T1231, T1230 y T1229 («Actualización T1235»); este plan | este repo |
| CHANGELOG | **`erp-frontend/CHANGELOG.md` #154** (7 fixes test-only + gate funcional; FE `f8170f10` → `ca472401`); **sin CHANGELOG BE** | `erp-frontend/CHANGELOG.md` |

**Alcance de este gate frente a otras corridas.** El gate funcional es **solo `chromium` de
escritorio** y excluye visual/mobile/tablet/SSR/perf; no es la corrida de 197 `e2e-spec` backend
(esa cobertura quedó cerrada por uniones en T1218+T1231+T1232+T1233+T1234) ni Karma. El
`recorrido-humano-desde-cero` de 22 tests se ejecuta **dentro** del gate como un fichero de
`chromium`; no es una corrida from-zero aparte.

### 3.4 Recuento de la ronda

| Concepto | Run 1 |
|---|---:|
| Ficheros / tests ejecutados | 175 / 1.081 |
| PASS | **967** |
| FAIL | **14** (13 ficheros; todos de spec, 5 causas) |
| skipped declarados | **61** (`smoke-routes` 54, `mobile-navigation` 4, `ssr-smoke` 2, `density-audit` 1) |
| `did not run` | **39** (cascada serial de los 11 ficheros con fallo) |
| flaky / reintentos | **0 / 0** |
| Exit | **1** (`FUNCTIONAL_EXIT=1`) |
| Duración JSON | **5.469,333 s = 91m09,3 s (1h31m)** |
| Σ duraciones por spec | **4.707,831 s = 78m27,8 s** |
| Ventana del wrapper | 11:14:13 → 12:45:24 = **1h31m11s** |
| `erp_test` | restaurada y verificada: huella **`ff2c7ba8903e`**, **230 tablas** |
| Rerun 1 (14 ficheros, 63 tests) | **55 PASS · 3 FAIL · 5 did not run · 0 flaky**; 925,520 s = **15m25,5 s** (12:49:08→13:04:34); huella `2ed92594358e`, 230 tablas |
| Rerun 2 (5 ficheros, 21 tests) | **17 PASS · 1 FAIL · 3 did not run · 0 flaky**; 501,632 s = **8m21,6 s** (13:08:50→13:17:12); huella `6572130ae837`, 230 tablas |
| Rerun 3 (1 fichero, 7 tests) | **7 PASS · 0 FAIL**; 428,363 s = **7m08,4 s** (13:18:33→13:25:42); huella `f76d382da612`, 230 tablas |
| Rerun 4 (2 ficheros, 14 tests) | **14 PASS · 0 FAIL**; 494,130 s = **8m14,1 s** (13:27:08→13:35:22); huella `cb789af67259`, 230 tablas |
| Final consolidado (1.081 tests) | **1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky**; 53 pruebas (14 FAIL + 39 dnr) cubiertas por reruns; esfuerzo total run 1 + reruns = **7.818,978 s = 2h10m19s**; ventana 11:14:13→13:35:22 = **2h21m09s** |

### 3.5 Gates de la documentación T1235

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4371 ficheros (raíz 385 + backend-erp 1774 + erp-frontend 2212; el plan T1235 está aún **sin trackear** y el gate resuelve por `git ls-files`, así que no entra: al commitearlo el root pasará a 4372 / raíz 386); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1235-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **15 entradas**: plan T1235 (completo), fila T1235 de `AUDIT.md`, añadido de `erp-frontend/CHANGELOG.md` #154 (commit `ca472401`) y las 12 piezas (cabecera + §4) de T1234–T1229; `TOTAL entradas=15 con R1/R2=0` | `docs-t1235-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `ROJO: 0 hallazgos`; `VEREDICTO: VERDE` | `docs-t1235-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs; BE limpio; FE en `ca472401` con 7 specs + `CHANGELOG.md` #154, árbol FE limpio); plan nuevo: 0 espacios finales / 0 tabs (`PLAN_WS_BAD=0`) | `docs-t1235-diff-check.log` |

---

## 4. Qué sigue

> **Actualización T1236 (2026-12-23) — ver [`certificacion-integral-t1236.md`](certificacion-integral-t1236.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1236 es la **pasada
> única verde del gate Playwright funcional completo de escritorio tras los 7 fixes test-only de
> T1235**: se corre el gate completo (`--project=chromium --grep-invert "visual regression"
> --reporter=line,json --workers=1`; Node v24.22.3), con agente de impresión dry-run en `:17890` y
> `POS24_AGENT_JOBS`, sobre **1.081 tests / 175 ficheros** (`setup` 1, `estado-vacio` 34, `chromium`
> 1.046). **Run 1: 1.015 PASS · 2 FAIL · 61 skipped declarados · 3 did not run · 0 flaky**
> (83m52,5 s; 2 fallos de spec, 0 de producto) → **2 fixes test-only** (`pos-foreign-invoice-ui`
> +9/−4, `sale-service-line-ui` +22/−3; +31/−7; `CHANGELOG.md` #155) + **rerun 1 15/15 PASS**
> (7m56,1 s) → final consolidado run 1 + rerun 1: **1.020 PASS · 61 skipped declarados · 0 FAIL · 0
> did not run · 0 flaky (1.081 tests)**; **run 2 (segunda pasada completa): 1.020 PASS · 61 skipped
> declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 83m16,5 s; `erp_test`
> `0420b309b87a`, 230 tablas) — pasada única verde real**.
> **Sin cambios de producto**: BE `733947e8`; FE `ca472401` → `33d3577f` (2 fixes test-only
> de specs + `CHANGELOG.md` #155); on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop
> detenido → health no verificable**); **Railway diferido** (`railway whoami`: `Unauthorized`); UAT
> `erp_uat2` no re-verificada; raíz `a450f64`; **cierre verificado (root):**
> `ci:local` **13 pasos en verde** (`root-push-t1236.log`), FE `33d3577f` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 2 fixes test-only + CHANGELOG #155; +128/−7; `root-fe-push-t1236.log`), backend `733947e8` (sin cambios; origin=deploy); Playwright funcional completo **run 2 (pasada única verde): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros; 4.996,485 s = 83m16,5 s; `t1236-functional-run2.log/.json`; `erp_test` `0420b309b87a`)**; run 1 1.015 PASS · 2 FAIL · 61 skipped · 3 dnr (83m52,5 s; `010e7146e8a9`) → 2 fixes test-only (pos-foreign `difference` con baseline y redondeo por cuenta; sale-service-line por código del diálogo de éxito) + rerun1 15/15 (7m56,1 s; `37c6dbc5dfe0`) → **run 2 verde**; `erp_test` final `0420b309b87a` (230 tablas); **sin cambios de producto** (FE sólo 2 fixes test-only de specs + CHANGELOG #155; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `a450f64`; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate **1.081 tests / 175 ficheros**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

1. **Run 1 del gate Playwright funcional completo de escritorio — CERRADO con triage y 7 fixes
   test-only: 967 PASS · 14 FAIL · 61 skipped declarados · 39 did not run · 0 flaky.**
   Invocación: `playwright.functional.config.ts --project=chromium --grep-invert "visual
   regression" --reporter=line,json --workers=1` (Node **v24.22.3**; wrapper **11:14:13 →
   12:45:24 = 1h31m11s**; `duration` JSON **5.469,333 s = 91m09,3 s**; Σ por spec 4.707,831 s =
   78m27,8 s; `FUNCTIONAL_EXIT=1`). **1.081 tests / 175 ficheros** en `setup` (1) + `estado-vacio`
   (34) + `chromium` (1.046): `setup` **1/1**, `estado-vacio` **34/34**, `chromium` **932 PASS ·
   14 FAIL · 100 skipped (61 declarados + 39 did not run)**. **14 fallos en 13 ficheros, todos de
   spec (0 de producto; 5 causas):** #1–#2 `account-mappings-ui` (etiqueta vieja; fix `:78`); #3
   `commission-settlements-ui` (total global; fix `:535-536`); #4–#10 cascada por las políticas que
   filtraba el `afterAll` de `dimension-automation-ui` (fix `afterAll`; limpieza mid-run
   `UPDATE "DimensionPolicy" SET required=false WHERE id IN (1,5)`); #13–#14 censo global de tipos
   con plantilla en `purchase-order-estimated-costs-ui` y
   `purchase-import-estimate-suggested-annul-ui` (fix `endsWith('-'+stamp)` + T1230 stock relativo
   + DELETE de tipos en T1228/T1229/T1230); #11–#12 `pos-parked-sales-ui` y `pos-printing-ui`:
   resueltos en rerun1 sin fix (3/3 y 3/3 con agente dry-run). **`erp_test`:** teardown restauró y
   verificó la huella **`ff2c7ba8903e`** en **230 tablas**. **Rerun 1 (14 ficheros, 63 tests): 55
   PASS · 3 FAIL · 5 did not run · 0 flaky en 15m25,5 s** (12:49:08→13:04:34; huella
   `2ed92594358e`, 230 tablas); 11/14 ficheros verdes (incluidos los 5 fixes iniciales,
   `dimension-automation-ui`, #11 y #12 con agente dry-run); quedan 3 fallos de aislación
   (`pos-foreign-invoice-ui` (d), T1230 stock `ALM-01`, T1229 4 tipos con plantilla). **Rerun 2 (5
   ficheros, 21 tests): 17 PASS · 1 FAIL · 3 did not run · 0 flaky en 8m21,6 s**
   (13:08:50→13:17:12; huella `6572130ae837`, 230 tablas): T1228 3/3, T1229 2/2, T1230 2/2,
   go-live-smoke 7/7; `pos-foreign-invoice-ui` 3/7 (sigue (d) 40,11 vs 140,11; el cancel de
   go-live se bloquea por entrega viva y se revierte → baseline de CxC USD en (d)). **Rerun 3
   (`pos-foreign-invoice-ui` solo, 7 tests): 7/7 PASS en 7m08,4 s** (13:18:33→13:25:42; huella
   `f76d382da612`, 230 tablas). **Rerun 4 (`go-live-smoke` + `pos-foreign-invoice-ui`, 14 tests):
   14/14 PASS en 8m14,1 s** (13:27:08→13:35:22; huella `cb789af67259`, 230 tablas), baseline de la
   CxC USD validado con la factura USD de 100 de go-live presente. **Final consolidado (único por
   test): 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky — 1.081 tests.**
2. **Hashes y cierre — por cerrar (root):** BE `733947e8` (sin cambios); FE `f8170f10` →
   `ca472401` (7 fixes test-only de specs + `CHANGELOG.md` #154); raíz
   `ab00cc7`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue).
   **Docker Desktop detenido desde ~09:45 → no se arranca → health no verificable** en T1235 (la
   última verificación es T1225). UAT `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Otros gates de UI no corridos en T1235:** `e2e:visual` (regresión visual,
   `forms-visual-regression`, baseline por plataforma), `e2e:mobile` (gate móvil/tablet curado),
   `e2e:functional:all-browsers` (firefox + mobile + tablet), `e2e:ssr` y `e2e:perf` siguen
   pendientes de corrida en esta ronda. El gate funcional de escritorio no los sustituye.
6. **From-zero:** los 22 tests (M0–M21) corren dentro del gate; los límites declarados en
   T1218/T1226/T1229/T1230 siguen (M7b–M13 por API; `trackingType` en M7; etc.).
7. **Suite backend completa:** cobertura de uniones **197/197 (100 %)** cerrada en T1234 (63 + 34 +
   38 + 31 + 31, 1.569 tests); lo que queda abierto es una **corrida única** de las 197 suites (no
   hecha: la cobertura es por uniones de cinco corridas).
8. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1234 §4): inmutabilidad criptográfica,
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
    arranca en T1235); backfill de los 49 cobros históricos con `branchId` NULL sólo si se migra esa
    base.

**Hallazgos T1235 (a tener en cuenta al seguir):**

- **(a) Alcance del gate:** **1.081 tests / 175 ficheros** en tres proyectos (`setup` 1,
  `estado-vacio` 34, `chromium` 1.046), con `workers: 1` y `retries: 0` en local. De los 196
  `e2e/**/*.spec.ts` del repo quedan fuera 22 (14 capturas, `forms-visual-regression` por
  `--grep-invert`, 6 diagnósticos y `perf-budget`).
- **(b) `erp_test` sucia al arrancar:** `e2e-reset-db --if-dirty` detectó `tenants=2 (pactados=0)
  branches=3 warehousesActivos=5 => SUCIA` (residuo de una corrida interrumpida) y la reseteó antes
  de `test:e2e:prepare`; el `prepare` aplicó **140 migraciones** desde cero; seed y `opening:apply`
  dejaron **192 pares · 3.085 u · 4.123.965 · asiento `ASI-000001` · 0 sin costo**. El arnés hizo
  su trabajo; no es defecto de producto.
- **(c) Arnés de base:** `globalSetup` vuelca `erp_test` con huella de contenido y `globalTeardown`
  restaura y verifica la huella (si no coincide, lanza y la corrida falla cargada al arnés);
  `webServer` corre antes del `globalSetup`, así que el volcado incluye seed + apertura y la
  restauración revierte lo que provisiona `auth.setup.ts`. Tras el run 1 la huella es idéntica
  (**`ff2c7ba8903e`** en **230 tablas**); tras los reruns, idénticas también: r1 `2ed92594358e`,
  r2 `6572130ae837`, r3 `f76d382da612`, r4/final **`cb789af67259`** (230 tablas).
- **(d) Producto y despliegue:** sin cambios de producto: BE `733947e8` (sin cambios); FE
  `f8170f10` → `ca472401` sólo por 7 fixes test-only de specs + `CHANGELOG.md` #154.
  **On-prem b.50/b.51** sin re-despliegue; **Docker Desktop detenido desde ~09:45 → no se arranca →
  health no verificable**; Railway diferido; UAT `erp_uat2` no re-verificada. `erp_db` y `erp_uat2`
  no se tocan.
- **(e) Node:** runtime **v24.22.3**; `.nvmrc` fija 24.21.0 (no localizado) y
  `C:\Program Files\nodejs` es v24.14.0; desviación de versión declarada, no fallo.
- **(f) Resultado del run y triage:** **967 PASS · 14 FAIL · 61 skipped declarados · 39 did not
  run · 0 flaky · 0 reintentos** en **91m09,3 s** (1h31m); 14 fallos en 13 ficheros, todos de spec
  (5 causas; 0 de producto); 7 fixes test-only en 7 specs (+141/−36); 61 skips declarados
  (`smoke-routes` 54, `mobile-navigation` 4, `ssr-smoke` 2, `density-audit` 1). **Reruns: r1
  55 PASS · 3 FAIL · 5 did not run (15m25,5 s), r2 17 PASS · 1 FAIL · 3 did not run (8m21,6 s), r3
  7/7 (7m08,4 s), r4 `go-live-smoke` + `pos-foreign-invoice-ui` 14/14 (8m14,1 s).** Los reruns 1–2
  destaparon 3 causas de aislación de suite completa (CxC USD de `go-live-smoke`; stock `ALM-01` de
  T1230; tipos con plantilla de T1228/T1229/T1230), todas de spec y corregidas test-only. **Final
  consolidado: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081
  tests)**; 14 fallos + 39 `did not run` cubiertos (967 + 53 = 1.020).

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1235-functional-run1.log` | Salida completa del run 1 (wrapper del root; reporter `line,json`; 1.259.522 B): preparación del `webServer` (reset por base sucia, 140 migraciones, seed, opening), build/arranque y resultado; `14 failed · 61 skipped · 39 did not run · 967 passed`; `[arnes] … restaurada y verificada: huella identica (ff2c7ba8903e) en 230 tablas` |
| `%TEMP%\purchase-audit-fase2\t1235-functional-run1.json` | Resultado JSON de Playwright del run 1 (1.729.034 B): 1.081 tests; `expected=967`, `unexpected=14`, `skipped=100`, `flaky=0`, `duration=5.469.332,973 ms`; por proyecto/fichero y errores (base de §3.1) |
| `%TEMP%\purchase-audit-fase2\t1235-functional-rerun1.log` / `.json` | Rerun 1 (14 ficheros, 63 tests; 12:49:08→13:04:34): 55 PASS · 3 FAIL · 5 did not run; `duration=925.519,565 ms`; huella `2ed92594358e` (230 tablas) |
| `%TEMP%\purchase-audit-fase2\t1235-functional-rerun2.log` / `.json` | Rerun 2 (5 ficheros, 21 tests; 13:08:50→13:17:12): 17 PASS · 1 FAIL · 3 did not run; `duration=501.632,326 ms`; huella `6572130ae837` |
| `%TEMP%\purchase-audit-fase2\t1235-functional-rerun3.log` / `.json` | Rerun 3 (`pos-foreign-invoice-ui`, 7 tests; 13:18:33→13:25:42): 7/7 PASS; `duration=428.362,999 ms`; huella `f76d382da612` |
| `%TEMP%\purchase-audit-fase2\t1235-functional-rerun4.log` / `.json` | Rerun 4 (`go-live-smoke` + `pos-foreign-invoice-ui`, 14 tests; 13:27:08→13:35:22): 14/14 PASS; `duration=494.130,019 ms`; huella `cb789af67259` |
| `%TEMP%\purchase-audit-fase2\t1235-print-agent.log`, `t1235-print-agent-jobs/` | Agente de impresión dry-run en `:17890` (`pos-print-agent/agent.mjs --dry-run --port 17890 --jobs-dir …`): prerrequisito de `pos-printing-ui` (sin él no llega el toast «Ticket enviado a la impresora») |
| `%TEMP%\docs-t1235-run-analysis.json`, `docs-t1235-files-outcome.csv`, `docs-t1235-run-details.json`, `docs-t1235-run-analysis.txt` | Derivados del JSON del run 1: totales, por proyecto, por fichero (175 filas), fallos, `did not run` (39), skips declarados (61) |
| `%TEMP%\docs-t1235-list.json` y `%TEMP%\docs-t1235-files.csv` | Inventario estático con `--list --reporter=json`: 1.081 tests / 175 ficheros, por proyecto y por fichero (base de §1, §3.3 y §5) |
| `%TEMP%\docs-t1235-encoding.log`, `docs-t1235-r1r2.log`, `docs-t1235-diff-check.log`, `docs-t1235-agents-figures.log` | Gates de la redacción T1235 (§3.5) |
| `erp-frontend/playwright.functional.config.ts` y `playwright.config.ts` | Configuración del gate: `NON_REGRESSION_SPECS`, proyectos (`setup`, `estado-vacio`, `chromium`), `workers: 1`, `retries` local 0, `webServer`, `globalSetup`/`globalTeardown` |
| `erp-frontend/e2e/auth.setup.ts` | Proyecto `setup` (1 test): login único, tasa del día, gestión abierta, series, terminal POS y tenant comercial; `storageState` |
| `erp-frontend/e2e/ui-states.spec.ts` | Proyecto `estado-vacio` (34 tests): censo de error del API, vacío y filtro |
| `erp-frontend/e2e/global-setup.ts` y `e2e/global-teardown.ts`; `e2e/harness/db-snapshot.mjs` | Volcado + huella de contenido antes y restauración verificada después; `webServer` → `globalSetup` |
| `erp-frontend/scripts/e2e-reset-db.mjs` y `e2e/harness/test-database-url.cjs` | Reset de `erp_test` si está sucia (`--if-dirty`) y derivación/guarda de la URL de test (nunca `erp_db`) |
| `docs/plans/certificacion-integral-t1234.md` y `AUDIT.md` (fila T1234) | Cierre anterior: uniones E2E backend 197/197; antecedente de esta ronda |
| `docs/plans/certificacion-integral-t1234.md`, T1233, T1232, T1231, T1230, T1229 | Planes actualizados con bloque «Actualización T1235» (cabecera + §4) |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1235 (22 tests; su spec corre dentro de `chromium`) |
| `erp-frontend/CHANGELOG.md` #154 | Entrada nueva (encima de #153): 7 fixes test-only + gate funcional; run 1 + reruns + final consolidado |
| `AUDIT.md` (fila T1235) y este plan | Ledger y detalle de la ronda |

**Los 175 ficheros ejecutados (inventario `--list`, 2026-12-23; tests entre paréntesis).**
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

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1235-*` y `%TEMP%\docs-t1235-*`; no
se commitea ningún temporal. La ronda no deja `e2e-cert-retain.config.ts` ni otro fichero en el
árbol.

---

## 6. Límites honestos

- **Sin cambios de producto:** BE `733947e8` (sin cambios); FE `f8170f10` → `ca472401` sólo
  por 7 fixes test-only de specs + `erp-frontend/CHANGELOG.md` #154; sin migración. `erp_db` y
  `erp_uat2` no se tocan. La escritura en raíz es documental (este plan, fila T1235 de `AUDIT.md` y
  bloques de T1234–T1229); `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Run 1: 967 PASS · 14 FAIL · 61 skipped declarados · 39 did not run · 0 flaky · 0 reintentos**
  en **91m09,3 s** (1h31m); 14 fallos en 13 ficheros, **todos de spec** (5 causas; 0 de producto);
  **7 fixes test-only** (+141/−36 en 7 specs; `CHANGELOG.md` #154). Reruns: **r1 55 PASS · 3 FAIL ·
  5 did not run** en 15m25,5 s (huella `2ed92594358e`, 230 tablas); **r2 17 PASS · 1 FAIL · 3 did
  not run** en 8m21,6 s (huella `6572130ae837`); **r3 7/7 PASS** en 7m08,4 s (huella
  `f76d382da612`); **r4 (`go-live-smoke` + `pos-foreign-invoice-ui`, 14 tests): 14/14 PASS** en
  8m14,1 s (huella `cb789af67259`). Los reruns 1–2 destaparon 3 causas de aislación de suite
  completa (no producto): CxC USD +100 de `go-live-smoke` en `pos-foreign-invoice-ui` (d) →
  baseline de la CxC; T1230 `ALM-01` stock 5 vs 0 → stock relativo; T1229 4 tipos con plantilla →
  DELETE de tipos en T1228/T1229/T1230. **Final consolidado: 1.020 PASS · 61 skipped declarados · 0
  FAIL · 0 did not run · 0 flaky (1.081 tests)**; 14 fallos + 39 `did not run` cubiertos en reruns
  (967 + 53 = 1.020).
- **On-prem:** **b.50/b.51** sin re-despliegue. **Docker Desktop estaba detenido desde ~09:45 y no
  se arranca ⇒ health no verificable** en T1235 (no se mide `/health` ni conteos; la última
  verificación es T1225). **Railway diferido**; UAT `erp_uat2` no re-verificada.
- **Alcance:** solo `chromium` de escritorio; no `e2e:visual` (regresión visual), `e2e:mobile`,
  `e2e:functional:all-browsers`, `e2e:ssr` ni `e2e:perf`; no Karma; no la suite backend de 197
  `e2e-spec` (cerrada por uniones en T1234); no el pre-push ni `ci:local`. El from-zero de 22 tests
  corre **dentro** de `chromium`, no como corrida aparte.
- **Exclusiones del gate:** 22 de los 196 `.spec.ts` quedan fuera por diseño (14 capturas, 1
  visual por `--grep-invert`, 6 diagnósticos y `perf-budget`); el gate no cubre esas pantallas.
- **`erp_test`:** al arrancar estaba **sucia** (`tenants=2`, `branches=3`, `warehousesActivos=5`) y
  el arnés la reseteó; 140 migraciones aplicadas, seed y apertura (192 pares · 3.085 u · 4.123.965 ·
  `ASI-000001` · 0 sin costo). Tras el run 1 el teardown restauró y verificó la huella
  **`ff2c7ba8903e`** en **230 tablas**. La limpieza mid-run de las 2 políticas (`UPDATE
  "DimensionPolicy" SET required=false WHERE id IN (1,5)`) no sobrevive al teardown (el snapshot
  inicial ya las tenía en `false`); el fix del `afterAll` evita la recaída. Tras los reruns, huella
  final **`cb789af67259`** en **230 tablas** (r4).
- **Node v24.22.3** frente a `.nvmrc` 24.21.0 y `C:\Program Files\nodejs` v24.14.0; desviación
  declarada, no fallo.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; gate 1.081/175;
  from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30); no se toca ni se
  añaden declaraciones.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  Karma, `e2e:visual`/`e2e:mobile`/`e2e:ssr`/`e2e:perf`, suites completas, pre-push y `ci:local`
  (los corre el root). Los `docs-t1235-*` son de la redacción, no sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| Resultado funcional del run 1 (placeholder ya rellenado) | cabecera, §0, §3.1, §3.2, §3.4, §4 (P0 #1 y Hallazgos), §6; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Rellenado por `docs-t1235`**: run 1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s); reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14; **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky** (1.081 tests); `erp_test` final `cb789af67259` (230 tablas) |
| `ab00cc7` | cabecera, §0, §4 (P0 #2), §7; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Puesto**: commit raíz de T1235 (plan + AUDIT + bloques; commit D + cierre) |
| `ca472401` | cabecera, §0, §2.1, §2.3, §4 (P0 #2), §6, §7; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Puesto**: FE `ca472401` (commit de `erp-frontend`: base `f8170f10` + 7 fixes test-only de specs + `CHANGELOG.md` #154) |
| cierre verificado (root) | cabecera, §0, §4 (P0 #2), §7; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |
| `733947e8` | cabecera, §0, §1, §2.1, §2.2, §4, §6, §7; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Puesto**: `backend-erp` cierre T1234 (sin cambios en T1235; sin CHANGELOG BE nuevo) |
| `f8170f10` | cabecera, §0, §1, §2.1, §2.2, §4, §6, §7; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Puesto**: `erp-frontend` base del run 1 (cierre T1230); no es el HEAD final: ver `ca472401` |
| `a28fb6c` | cabecera, §7 | **Puesto**: raíz base de T1235 (cierre de hash de T1234); no es el HEAD final: ver `ab00cc7` |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6, §7; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Puesto**: on-prem sin re-despliegue; **health no verificable** (Docker Desktop detenido; no se arranca) |
| Resultado del run / triage / fixes / reruns / gates | cabecera, §0, §3.1–§3.5, §4 (P0 #1 y Hallazgos), §5, §6; fila T1235 de `AUDIT.md`; bloques «Actualización T1235» | **Rellenado por `docs-t1235`** con los logs/JSON del run y de los reruns (`t1235-*`) y los `docs-t1235-*`; cerrado por el root: raíz `ab00cc7`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |
| Placeholder de la redacción | este plan | `docs-t1235` (task-175): redacta el plan, actualiza T1234/T1233/T1232/T1231/T1230/T1229 y `AUDIT.md` y redacta `erp-frontend/CHANGELOG.md` #154; **no toca** producto (`src/`, schema, migración), tests (los 7 fixes test-only los aplica el root) ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1235` (task-175) creó este plan, añadió «Actualización T1235» en
T1234/T1233/T1232/T1231/T1230/T1229, la fila T1235 de `AUDIT.md` (2 celdas, CRLF preservado,
pipes escapados) y redactó `erp-frontend/CHANGELOG.md` #154; **no tocó** producto (`src/`, schema,
migración), tests (los 7 fixes test-only los aplicó el root) ni
`docs/plans/recorrido-humano-desde-cero.md`; **no commiteó**. Run, triage, fixes, reruns y gates de
la redacción quedan rellenados (run 1 + reruns 1–4; final 1.020 PASS · 61 skipped declarados · 0
FAIL · 0 did not run · 0 flaky); quedan por cerrar
el root: raíz `ab00cc7` y **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. (FE ya en `ca472401`).
