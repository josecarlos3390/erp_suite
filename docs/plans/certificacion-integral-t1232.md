# T1232 — Certificación integral: tercera unión E2E backend (POS avanzado, multimoneda/compras/importación y documentos/ventas) — 38 suites sobre `erp_test`; sin cambios de producto; fix mínimo de spec en `backend-erp` (+4/−1, `a0613572`) y CHANGELOG BE #131; BE base `d1b3e5c5`; FE `f8170f10`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1232` (task-170) ·
> **Estado: CERRADO con triage — run 1: 36/38 suites PASS · 425/427 tests PASS; 2 fallos triados
> (spec vieja `purchase-import-report-g2` → fix mínimo de spec, commit `a0613572`;
> `partner-foreign-accounts` → timeout del hook `afterAll`, flake) y 3 reruns PASS; final
> consolidado: 38/38 suites PASS · 427/427 tests PASS.**
> **Base:** raíz `64215b6` (cierre T1231); `backend-erp` `d1b3e5c5` (base del run 1); `erp-frontend`
> `f8170f10` (cierre T1230). **Hashes T1232:** BE `3847160e` (base `d1b3e5c5` + fix de spec
> `a0613572`, sólo test; + `backend-erp/CHANGELOG.md` #131) · FE `f8170f10` (sin cambios) · raíz
> `14c2a32`.
> **Run 1 (final; 38 suites): 36/38 suites PASS · 425/427 tests PASS** — `Test Suites: 2 failed, 36
> passed, 38 total`; `Tests: 2 failed, 425 passed, 427 total`; `Snapshots: 0 total`; `Time: 2413.77 s
> (40m13,8s)`; pared 06:08:26–06:48:40 = **2.414,3 s (40m14,3s)**; `JEST_EXIT=1`; 0 skipped/pending
> · 0 todo; Σ duraciones por suite **2.360,558 s** (Jest añade arranque/transformación ≈53 s).
> **Triage:** `purchase-import-report-g2` (spec T1211 vs contrato T1217: `notes` 6→7 y `summary` sin
> `varianceTotal: 0`; 2/2 tests FAIL) → fix mínimo de spec **+4/−1** (commit `a0613572`, sin tocar
> producto) y PASS en rerun2/rerun3; `partner-foreign-accounts` (4/4 tests PASS, suite FAIL por
> timeout de 30 s del hook `afterAll`; flake/entorno) → PASS en rerun1/rerun3. **Reruns:** 3
> (rerun1 aislado 06:49:01–06:50:52, 110,8 s; rerun2 aislado 06:51:17–06:53:13, 116,2 s; rerun3 ambos
> 06:53:21–06:57:02, 221,7 s; `EXIT=0` los tres; Jest 109,014 + 114,616 + 220,277 = 443,907 s):
> **2 suites / 6 tests PASS**. **Final consolidado: 38/38 suites PASS · 427/427 tests PASS.**
> **`erp_test` canónica al cierre:** `prepare` inicial 06:08:02–06:08:20 **EXIT 0** (17,1 s) y final
> 06:58:29–06:59:11 **EXIT 0** (41,3 s); 140 migraciones, 140/140 aplicadas, 0 unfinished/rolled-back,
> 0 sesiones ajenas; puertos 3000/4200 libres y ningún proceso Jest/Playwright/E2E residual.
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario. **Cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1232.log`), backend spec-only `a0613572` (fix +4/−1) + `CHANGELOG.md` #131 `3847160e`; pre-push BE **440 suites / 6.168 tests PASS** (205,28 s; `root-be-push-t1232-retry1.log`), origin y deploy en `3847160e`; `purchase-import-report-g2` PASS tras fix (rerun2/rerun3) y `partner-foreign-accounts` PASS (rerun1/rerun3) → **38/38 suites · 427/427 tests PASS**; `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `14c2a32`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **135/197 (68,5 %)**, 62 restantes.
>
> **Qué es.** Tercera unión E2E backend sobre `erp_test`, continuación de la primera unión de T1218
> ([`docs/plans/certificacion-integral-t1218.md`](certificacion-integral-t1218.md) §8: **63 suites /
> 599 tests PASS**, 53m42s con rerun) y de la segunda de T1231
> ([`docs/plans/certificacion-integral-t1231.md`](certificacion-integral-t1231.md) §3: **34 suites /
> 207 tests PASS**, 21m48,2s). Tras T1218 y T1231 quedaban **100** de las **197** `e2e-spec` sin unión;
> T1232 ejecuta ahora **38** en tres bloques: **POS avanzado (14)**, **multimoneda/compras/importación
> (14)** y **documentos/ventas (10)**. La ronda es **corrida + documentación**: no cambia producto,
> tests ni specs **salvo un fix mínimo de spec autorizado por el lead** (`test/purchase-import-report-g2.e2e-spec.ts`,
> +4/−1, commit `a0613572`; test-only, sin tocar `src/`), abre **`backend-erp/CHANGELOG.md` #131** por
> ese cambio de test (§2.3), no toca `erp-frontend` y no re-despliega on-prem ni Railway. **Resultado:
> 36/38 suites PASS · 425/427 tests PASS en run 1 → triage → 38/38 suites PASS · 427/427 tests PASS.**
>
> **Las 38 suites (por bloque):**
> - **POS avanzado (14):** `pos-cash-report-filters`, `pos-close-concurrency`, `pos-currency`,
>   `pos-customers-discounts`, `pos-delivery-advanced`, `pos-delivery`, `pos-loyalty`, `pos-offline`,
>   `pos-parked-sales`, `pos-printing-drawer`, `pos-roles-backfill`, `pos-sales-docs`,
>   `pos-terminal-users`, `pos-tips`.
> - **Multimoneda/compras/importación (14):** `advance-application-foreign-currency`,
>   `assembly-exchange-rate`, `foreign-currency`, `multi-currency-pricing`,
>   `partner-foreign-accounts`, `pricing-quantity-breaks`, `purchase-import-fase1`,
>   `purchase-import-fase2`, `purchase-import-invoice-origin`, `purchase-import-lifecycle`,
>   `purchase-import-report-g2`, `landed-cost-clearing`, `landed-cost-preview`,
>   `landed-cost-preview-tracking`.
> - **Documentos/ventas (10):** `billing`, `debit-notes`, `credit-policy`, `discount-propagation`,
>   `document-flow-chain`, `quotation-close-cancel`, `sales-order-item-invoiced-qty`,
>   `sales-orders-list-status-filter`, `sales-return-anchor`, `sale-invoice-from-delivery-default`.
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1218.md` (diseño y **§8**),
> `docs/plans/certificacion-integral-t1231.md` (plan y **§3/§5**), `docs/plans/certificacion-integral-t1230.md`,
> `AUDIT.md` (filas T1218, T1231 y T1230), `t1218-backend-e2e-min-informe.md`,
> `t1218-backend-min-list.json`, `t1218-backend-min-files.txt`, `backend-erp/CHANGELOG.md` (#127 y
> #130), los 38 `backend-erp/test/*.e2e-spec.ts` (títulos `describe` y recuento de `it`), el spec
> viejo `purchase-import-report-g2` y el hermano `purchase-import-report`, `src/reports/purchase-import-report.service.ts`,
> `git status`/`git log` de los tres repos, y del run T1232: `t1232-backend-union-run1.log`/`.json`/`.meta`,
> `t1232-backend-union-suites.csv`, `t1232-backend-union-reruns.csv`,
> `t1232-backend-union-rerun{1,2,3}*.log`/`.json`/`.meta`, `t1232-backend-union-spec-fix.diff`,
> `t1232-backend-union-informe.md`, `t1232-backend-union-prepare.log` y
> `t1232-backend-union-prepare-final.log`. Las cifras salen de esos logs/informe; lo no medido queda
> como límite.

> **Actualización T1233 (2026-12-23) — ver [`certificacion-integral-t1233.md`](certificacion-integral-t1233.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1233 es la **cuarta
> unión E2E backend** sobre `erp_test`, con **31 suites** de las 62 que quedaban fuera de T1218
> (63/599), T1231 (34/207) y T1232 (38/427) — reservas/FRC/importación restante (13),
> documentos/servicios (8), flujos UAT (6), sucursales (2) y stock/inventario (2). **Run 1 (final;
> 31 suites): 30/31 suites PASS · 89/94 tests PASS (1 fallo: `uat2-p2-d13-produccion`, timeout de conexión del pool pg → 500 en `PATCH /api/items` y 5 tests en cascada; flake/entorno) + 2 reruns aislados PASS (5/5) → final consolidado 31/31 suites PASS · 94/94 tests PASS; Jest 3.011,677 s = 50m11,7s; pared 3.012,7 s**. Con T1218 + T1231 + T1232 + T1233, **166 de 197
> `e2e-spec`** quedan cubiertos en unión (63 + 34 + 38 + 31, disjuntas; 84,3 %) y **31** pendientes.
> **Sin cambios de producto**: BE `3847160e`, FE `f8170f10`; **sin CHANGELOG nuevo**; on-prem
> **b.50/b.51** sin re-despliegue (verificado T1225); **Railway diferido**; raíz
> `d273886`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1233.log`), backend **31/31 suites · 94/94 tests PASS** con reruns (run1 30/31 suites · 89/94 tests; `uat2-p2-d13-produccion` falló por timeout de conexión pg-pool en `PATCH /api/items` y 5 tests en cascada → **2 reruns aislados PASS 5/5**, flake/entorno; sin fix ni cambios; Jest run1 3.011,677 s = 50m11,7s; pared 3.012,7 s; `t1233-backend-union-run1.log/.json`; `erp_test` canónica: prepare final EXIT 0, 140/140 migraciones), **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG nuevo), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `d273886`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **166/197 (84,3 %)**, 31 restantes.; `e2e-spec` **197**; Playwright
> **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures`
> **30/30**.

> **Actualización T1234 (2026-12-23) — ver [`certificacion-integral-t1234.md`](certificacion-integral-t1234.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1234 es la **quinta y
> última unión E2E backend** sobre `erp_test`, con las **31 suites** que quedaban fuera de T1218
> (63/599), T1231 (34/207), T1232 (38/427) y T1233 (31/94) — maestros/tenant (10/51),
> config/operación (9/41), concurrencia (2/32), migraciones (1/1), stock (2/3), storefront/web-orders
> (3/70) y repetición T1220 (4/44: `bulk-import`, `commission-flows`, `discount-groups-crud`,
> `withholding-taxes-crud`). **Run 1 (final; 31 suites): 30/31 suites PASS · 241/242 tests PASS (1
> fallo: `account-master-validation`, spec vieja vs T1215 E10; 1 test) → fix mínimo test-only de spec
> (`befec3c7`, +14/−15) + rerun1 aislado PASS 11/11 → final consolidado 31/31 suites PASS · 242/242
> tests PASS; Jest 1.305,945 s = 21m45,9s; pared 1.307,5 s**. Con T1218 + T1231 + T1232 + T1233 +
> T1234, **197 de 197 `e2e-spec`** quedan cubiertos en unión (63 + 34 + 38 + 31 + 31, disjuntas;
> 100 %) y **0** pendientes: la cobertura de uniones se cierra. **Sin cambios de producto**: único
> cambio BE = fix test-only de spec + `CHANGELOG.md` #132; BE base `3847160e` → `733947e8`;
> FE `f8170f10`; sin CHANGELOG FE; on-prem **b.50/b.51** sin re-despliegue (verificado T1225);
> **Railway diferido**; raíz `271872e`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1234*.log`), backend spec-only **`befec3c7`** + `CHANGELOG.md` #132 **`733947e8`**; pre-push BE **440 suites / 6.168 tests PASS** (`root-be-push-t1234.log`), origin y deploy en `733947e8`; `account-master-validation` PASS tras fix (rerun1 11/11) → **31/31 suites · 242/242 tests PASS** (run1 30/31 · 241/242); `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `733947e8`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG FE), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `271872e`; cobertura uniones **197/197 (100 %)**, **1.569 tests**; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**.;
> `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones`
> **1768**; `audit:agents-figures` **30/30**.
> **Actualización T1235 (2026-12-23) — ver [`certificacion-integral-t1235.md`](certificacion-integral-t1235.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1235 **cierra el P1
> de «Playwright funcional completo y gate funcional»**: corre el **gate Playwright funcional
> completo de escritorio** —`playwright.functional.config.ts --project=chromium --grep-invert
> "visual regression"`, `workers: 1`, `retries: 0` local—: **1.081 tests / 175 ficheros** en tres
> proyectos (`setup` 1, `estado-vacio` 34, `chromium` 1.046), con `webServer` que prepara `erp_test`
> (reset por base sucia → `test:e2e:prepare` → seed → `opening:apply`) y `globalSetup`/
> `globalTeardown` de volcado/restauración verificada. **Run 1: 967 PASS · 14 FAIL · 61 skipped declarados · 39 did not run · 0 flaky; reruns 1–4: r1 55/3/5 · r2 17/1/3 · r3 7/7 · r4 14/14 → final consolidado: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests; 7 fixes test-only)**.
> **Sin cambios de producto**: BE `733947e8`; FE `f8170f10` → `ca472401` (7 fixes
> test-only de specs: `account-mappings-ui`, `dimension-automation-ui`, `commission-settlements-ui`,
> `purchase-order-estimated-costs-ui`, `purchase-import-estimate-suggested-annul-ui`,
> `landed-cost-types-estimate-ui`, `pos-foreign-invoice-ui`; `erp-frontend/CHANGELOG.md` #154);
> on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop
> detenido desde ~09:45 → health no verificable**;
> no se arranca); **Railway diferido**; raíz `ab00cc7`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.;
> `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones`
> **1768**; `audit:agents-figures` **30/30**.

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

**T1232 es la tercera unión E2E backend: 38 suites / 427 tests sobre `erp_test` en tres bloques que
quedaban fuera de T1218 y T1231 —POS avanzado, multimoneda/compras/importación y documentos/ventas—.
El run 1 cerró con 36/38 suites PASS · 425/427 tests PASS; los 2 fallos se triaron sin tocar producto
—una spec vieja (`purchase-import-report-g2`, corregida con un fix mínimo de test +4/−1, commit
`a0613572`) y un timeout del hook `afterAll` de `partner-foreign-accounts` (flake, 4/4 tests PASS)— y
los 3 reruns cerraron en verde: final consolidado 38/38 suites PASS · 427/427 tests PASS.**
T1218 (§8) corrió **63 suites / 599 tests** (10 mínimos + 4 extras) y T1231 (§3) **34 suites / 207
tests**; con ambas quedaron **100 de 197 `e2e-spec`** sin correr en unión. T1232 ejecuta **38** de esas
100 en una sola invocación de Jest, con `prepare` de `erp_test` al inicio y al final:

- **Run 1 (final; 38 suites): 36/38 suites PASS · 425/427 tests PASS** — `Test Suites: 2 failed, 36
  passed, 38 total`; `Tests: 2 failed, 425 passed, 427 total`; `Snapshots: 0 total`; **Jest 2.413,77 s
  (40m13,8s)**; pared **2.414,3 s (40m14,3s)**; `JEST_EXIT=1`; 0 skipped/pending · 0 todo. Σ
  duraciones por suite **2.360,558 s**. Por dominio: POS avanzado **14/14 · 288/288**, multimoneda/
  compras/importación **12/14 · 74/76** (12/14 suites: fallan g2 y partner; 74/76 tests: los 2 tests
  de `purchase-import-report-g2`), documentos/ventas **10/10 · 63/63**.
- **Triage (2 fallos, ambos sin tocar producto):** `purchase-import-report-g2` — **spec T1211 contra el
  contrato T1217** (`notes` 6→7 y `summary` sin `varianceTotal: 0`; 2/2 tests FAIL): fix mínimo de
  spec **+4/−1**, commit `a0613572`; `partner-foreign-accounts` — **4/4 tests PASS**, suite FAIL por
  `Exceeded timeout of 30000 ms for a hook` en `afterAll` (`cleanupAllTestData`, línea 135): flake de
  arnés en la corrida larga.
- **Reruns (3):** rerun1 `partner-foreign-accounts` aislado **PASS 4/4** (105,464 s); rerun2
  `purchase-import-report-g2` con el fix **PASS 2/2** (111,279 s); rerun3 ambos **PASS 2/2 suites ·
  6/6 tests** (220,277 s de Jest). `EXIT=0` los tres. **Final consolidado: 38/38 suites PASS ·
  427/427 tests PASS.**
- **Cambio de test (no de producto):** el único cambio en `backend-erp` es
  `test/purchase-import-report-g2.e2e-spec.ts` (+4/−1, `a0613572`) y `CHANGELOG.md` #131. `erp-frontend`
  queda en `f8170f10` (sin CHANGELOG FE); on-prem **b.50/b.51** sin re-despliegue; Railway diferido.
- **Cobertura:** con T1218 y T1231, **135 de 197 `e2e-spec`** cubiertos en unión (63 + 34 + 38,
  disjuntas; 68,5 %) y **62** pendientes. T1232 **no** es la suite completa.
- **Hashes y cierre:** BE `3847160e` (base `d1b3e5c5` + fix de spec `a0613572`); raíz
  `14c2a32`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1232.log`), backend spec-only `a0613572` (fix +4/−1) + `CHANGELOG.md` #131 `3847160e`; pre-push BE **440 suites / 6.168 tests PASS** (205,28 s; `root-be-push-t1232-retry1.log`), origin y deploy en `3847160e`; `purchase-import-report-g2` PASS tras fix (rerun2/rerun3) y `partner-foreign-accounts` PASS (rerun1/rerun3) → **38/38 suites · 427/427 tests PASS**; `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `14c2a32`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **135/197 (68,5 %)**, 62 restantes.

**En una frase:** T1232 corre la tercera unión E2E backend —**38 suites / 427 tests** de POS avanzado
(14), multimoneda/compras/importación (14) y documentos/ventas (10)—, destapa una spec vieja y un
flake, los tria (fix mínimo de spec +4/−1, commit `a0613572`; 3 reruns PASS) y cierra en verde
**38/38 suites PASS · 427/427 tests PASS**, **sin tocar producto**: BE base `d1b3e5c5` + fix de spec
`a0613572`, FE `f8170f10`, on-prem **b.50/b.51** sin re-despliegue, Railway diferido; con T1218 y
T1231, **135 de 197 `e2e-spec`** cubiertos en unión y **62** pendientes.

| Frente T1232 | Movimiento | Estado |
|---|---|---|
| **POS avanzado — 14 suites** | `pos-cash-report-filters`, `pos-close-concurrency`, `pos-currency`, `pos-customers-discounts`, `pos-delivery-advanced`, `pos-delivery`, `pos-loyalty`, `pos-offline`, `pos-parked-sales`, `pos-printing-drawer`, `pos-roles-backfill`, `pos-sales-docs`, `pos-terminal-users`, `pos-tips` | **14/14 PASS · 288/288 tests PASS** (run 1; Σ 809,061 s) |
| **Multimoneda/compras/importación — 14 suites** | `advance-application-foreign-currency`, `assembly-exchange-rate`, `foreign-currency`, `multi-currency-pricing`, `partner-foreign-accounts`, `pricing-quantity-breaks`, `purchase-import-fase1`, `purchase-import-fase2`, `purchase-import-invoice-origin`, `purchase-import-lifecycle`, `purchase-import-report-g2`, `landed-cost-clearing`, `landed-cost-preview`, `landed-cost-preview-tracking` | Run 1 **12/14 PASS · 74/76 tests** (2 tests FAIL de `purchase-import-report-g2`; suite `partner-foreign-accounts` FAIL por hook `afterAll`, 4/4 tests PASS); tras fix + reruns **14/14 PASS · 76/76 tests** (Σ run 1 995,258 s) |
| **Documentos/ventas — 10 suites** | `billing`, `debit-notes`, `credit-policy`, `discount-propagation`, `document-flow-chain`, `quotation-close-cancel`, `sales-order-item-invoiced-qty`, `sales-orders-list-status-filter`, `sales-return-anchor`, `sale-invoice-from-delivery-default` | **10/10 PASS · 63/63 tests PASS** (run 1; Σ 556,239 s) |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE** base `d1b3e5c5` + fix de spec `a0613572` (test-only; `3847160e`); **FE sin cambios** `f8170f10`; on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE: cambio de test, sin producto** / **FE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

---

## 1. Objetivo y alcance

**Objetivo.** Ampliar la cobertura E2E backend de la certificación integral ejecutando las **38
suites** de las 100 que quedaron fuera de T1218 (63 suites / 599 tests) y T1231 (34 suites / 207
tests), agrupadas en los tres bloques que restan: **POS avanzado, multimoneda/compras/importación y
documentos/ventas**. En concreto, T1232:

1. **Correr las 38 suites** en una sola invocación de Jest E2E sobre `erp_test`, con
   `npm run test:e2e:prepare` al inicio y al final, y registrar PASS/FAIL y tiempo por suite, totales
   de suites/tests/tiempo, reruns y triage, y estado final de `erp_test`.
2. **Triagear los fallos** y dejar en verde el resultado final con reruns aislados, sin tocar producto:
   la spec vieja se corrige con un **fix mínimo de spec** (test-only, autorizado por el lead); el flake
   de limpieza se documenta y se re-corre aislado.
3. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1232), en
   `backend-erp/CHANGELOG.md` **#131** y en los bloques «Actualización T1232» de T1226–T1231, con la
   evidencia en `%TEMP%\purchase-audit-fase2\t1232-*`.
4. **Declarar los límites con honestidad**: no es la suite completa de 197 `e2e-spec`; con T1218,
   T1231 y T1232 quedan **135 de 197** suites cubiertas en unión (63 + 34 + 38, disjuntas; 68,5 %) y
   **62** pendientes. No es from-zero, no es Playwright, no toca `erp_db` ni `erp_uat2` ni on-prem.
5. **No cambiar producto; sí un fix mínimo de spec**: `backend-erp` queda en base `d1b3e5c5` + commit
   de test `a0613572` (HEAD final `3847160e`, con `CHANGELOG.md` #131); `erp-frontend` en
   `f8170f10`; sin cambios de producto ni migración; on-prem **b.50/b.51** sin re-despliegue;
   Railway diferido.
6. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright **196** specs; from-zero
   **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; actualizar
   `AUDIT.md` (fila T1232), T1231/T1230/T1229/T1228/T1227/T1226 («Actualización T1232») y
   `backend-erp/CHANGELOG.md` #131; `AGENTS.md`/declaraciones no cambian;
   `docs/plans/recorrido-humano-desde-cero.md` **no se toca**.

**Alcance exacto — las 38 suites y su encuadre.** Todas viven en `backend-erp/test/*.e2e-spec.ts` y
jalan sobre `erp_test` (cada suite crea y limpia su tenant). La lista ejecutada, en orden de
`--runTestsByPath` (14 + 14 + 10), es la de §2.2; los títulos de `describe` que se leyeron para
encuadrarlas son:

| Bloque | Suites (tests ejecutados) | Qué afirman (título del `describe`) |
|---|---|---|
| POS avanzado (14) | `pos-cash-report-filters` (16), `pos-close-concurrency` (1), `pos-currency` (30), `pos-customers-discounts` (24), `pos-delivery-advanced` (13), `pos-delivery` (21), `pos-loyalty` (30), `pos-offline` (33), `pos-parked-sales` (26), `pos-printing-drawer` (42), `pos-roles-backfill` (6), `pos-sales-docs` (27), `pos-terminal-users` (2), `pos-tips` (17) | Reporte de caja con filtros `branchId`/`status`/`itemId`; cierre de caja concurrente; cobro multi-moneda y caja por moneda; alta rápida de cliente, tope de descuento manual y precio manual; delivery avanzado (propina real, reserva COD, tarifa por distancia, canal apps); delivery (configuración, `deliveryFee`, COD/prepago, no entregado, reporte); lealtad, cupones y regalos; offline/contingencia (bootstrap, sync, conflictos, descarte); venta en espera (aparcar/retomar/descartar); impresión y cajón; backfill de roles; pedido y cotización desde el POS; terminal asignada a su creador; propinas |
| Multimoneda/compras/importación (14) | `advance-application-foreign-currency` (4), `assembly-exchange-rate` (6), `foreign-currency` (5), `multi-currency-pricing` (8), `partner-foreign-accounts` (4), `pricing-quantity-breaks` (1), `purchase-import-fase1` (13), `purchase-import-fase2` (4), `purchase-import-invoice-origin` (4), `purchase-import-lifecycle` (9), `purchase-import-report-g2` (2), `landed-cost-clearing` (8), `landed-cost-preview` (5), `landed-cost-preview-tracking` (3) | Anticipos en moneda extranjera; valorización del ensamblaje en la moneda del documento; moneda extranjera en cuentas M/E; listas de precios multi-moneda y moneda del documento; cuentas M/N vs M/E del partner; tramos por cantidad en el precio de entrega; Fase 1 compras/importación (precio/costo, cadena OC y Precio de Entrega); Fase 2 (gastos contabilizados, links PDE, TC de recepción, anulación con stock vendido); PDE con origen en Factura de Compra directa; ciclo de vida post-costeo; F4 × G2 «Importación por proyecto» con revalorizaciones; clearing por tipo de gasto; asiento preliminar `LANDED_COST`; preview DRAFT con lote/serie y paridad 1:1 con apply |
| Documentos/ventas (10) | `billing` (5), `debit-notes` (3), `credit-policy` (7), `discount-propagation` (30), `document-flow-chain` (3), `quotation-close-cancel` (4), `sales-order-item-invoiced-qty` (1), `sales-orders-list-status-filter` (2), `sales-return-anchor` (6), `sale-invoice-from-delivery-default` (2) | Billing; notas de débito de venta y compra; política de crédito `off`/aviso/bloqueo; propagación de descuentos CQ→SO→DO→FRV; cadena documental con cantidades derivadas; cierre/anulación de cotizaciones; `SalesOrderItem.invoicedQty`; filtro de estado de pedidos por entrega y factura; ancla de la devolución de venta; factura desde entrega con `isReserve` por defecto |

*(Tests = los `it` ejecutados; suman 288 + 76 + 63 = **427**, y coinciden con el recuento estático de
los 38 ficheros y con el run 1. El orden real de ejecución y los tiempos por suite están en §3.1.)*

**No es objetivo de T1232:** tocar producto (el fix de spec está autorizado y es test-only);
re-desplegar on-prem (sin cambios de producto queda en **b.50/b.51**, verificado en T1225); reintentar
Railway (diferido por el usuario); correr las **62** suites restantes, la suite completa de 197
`e2e-spec`, el from-zero, el Playwright funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

---

## 2. Cambios T1232

### 2.1 Sin cambios de producto; único cambio en backend: un spec (test-only)

- **`backend-erp` base `d1b3e5c5`** (base del run 1) + commit de test **`a0613572`**
  (`test(e2e): T1232 — actualizar expectativas del informe F4×G2 (notes 7, varianceTotal 0) tras
  T1217`): **1 fichero, +4/−1**, `test/purchase-import-report-g2.e2e-spec.ts` — sólo expectativas;
  **no toca `src/`, schema ni migración**. HEAD final `3847160e` (incluye
  `backend-erp/CHANGELOG.md` #131, commiteado por el root).
- **`erp-frontend` queda en `f8170f10`** (cierre T1230); sin cambios ni CHANGELOG FE.
- El resto de la ronda en el repo raíz es documental: este plan, la fila T1232 de `AUDIT.md` y los
  bloques «Actualización T1232» de T1226–T1231.
- **On-prem** sigue en **b.50/b.51** (sin re-despliegue: no hay cambio de producto; verificado en
  T1225); **Railway diferido**; UAT `erp_uat2` no re-verificada. `erp_db` no se toca.

### 2.2 Diseño de la corrida (tercera unión E2E backend)

- **Verificación previa:** `backend-erp` limpio en `main` @ `d1b3e5c5`; puertos **3000/4200** sin
  listeners; sin procesos Jest/Playwright/E2E en curso; `erp_test` con 0 sesiones ajenas y
  `_prisma_migrations` 140/140 aplicadas (0 sin terminar, 0 rolled-back) ⇒ `pending=0`.
- **`prepare` inicial** (`t1232-backend-union-prepare.log`, 06:08:02–06:08:20, 17,1 s):
  `npm run test:e2e:prepare` → **EXIT 0**; `The database is already in sync with the Prisma schema.`;
  **140 migraciones** al día. Sin `db:recreate`, sin reset, sin seed: cada suite crea y limpia su
  tenant.
- **Invocación única de Jest** (secuencial; `maxWorkers: 1` de `test/jest-e2e.json`):
  `node --experimental-vm-modules --max-old-space-size=6144 node_modules/jest/bin/jest.js --config
  ./test/jest-e2e.json --runTestsByPath <38 ficheros> --json --outputFile=<t1232-backend-union-run1.json>`
  → `t1232-backend-union-run1.log` + `.json` + `.meta`. El orden de `--runTestsByPath` es el de §1
  (POS avanzado → multimoneda/compras/importación → documentos/ventas); el orden real de ejecución lo
  reordenaron `maxWorkers: 1` y la caché de duraciones de Jest (§3.1).
- **Triage y reruns** (mismo Jest y config; detalles en §3.2):
  - `t1232-backend-union-rerun1-partner-foreign-accounts.*` (06:49:01–06:50:52): aislado, sin cambios.
  - `t1232-backend-union-rerun2-purchase-import-report-g2.*` (06:51:17–06:53:13): aislado, tras el
    fix de spec en working tree.
  - `t1232-backend-union-rerun3-ambas.*` (06:53:21–06:57:02): ambos juntos, tras el fix de spec.
  - Commit del fix de spec: `a0613572` (06:57:41; `t1232-backend-union-spec-fix.diff`).
- **`prepare` final** (`t1232-backend-union-prepare-final.log`, 06:58:29–06:59:11, 41,3 s):
  `npm run test:e2e:prepare` → **EXIT 0**; BD en sync; **140 migraciones** al día; 140/140 aplicadas,
  0 unfinished, 0 rolled-back; 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
- **Node:** el `node.exe` del runtime antepuesto al `PATH` (`…\dependencies\node\bin`) mide
  **v24.22.3**, no v24.21.0 (que es el `.nvmrc`); `C:\Program Files\nodejs` es v24.14.0. Jest/npm se
  ejecutaron con el binario del runtime (**v24.22.3**). Desviación de versión declarada, no fallo
  (informe §1/§9; §6).
- **Sin concurrencia:** no corre ninguna otra suite E2E del backend a la vez (regla 1 de AGENTS.md);
  no se levanta el backend de desarrollo ni Playwright.

### 2.3 CHANGELOG — sí se abre BE #131 (cambio de test); FE no

- **`backend-erp/CHANGELOG.md` #131** (`test(e2e): T1232 — actualizar expectativas del informe F4×G2
  (notes 7, varianceTotal 0) tras T1217 y tercera unión E2E backend`), al estilo de #127 (T1218): el
  run 1 destapó una **spec vieja** y el lead autorizó un **fix mínimo de spec** (+4/−1, commit
  `a0613572`). Como T1232 **sí cambia un test** (aunque no producto), la convención de T1218/T1230
  manda abrir entrada; se documenta el fix, el triage del flake y la unión 38/427 con su resultado
  final.
- **`erp-frontend/CHANGELOG.md` no se toca** (sin cambios de specs FE). El registro de la ronda es
  este plan, `AUDIT.md`, `backend-erp/CHANGELOG.md` #131 y los bloques de T1226–T1231.

### 2.4 On-prem y Railway

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue (health 200 y conteos
  idénticos verificados en T1225; demo b.50 632 s, TLS b.51 181 s). El fix de spec no cambia el
  binario.
- **UAT `erp_uat2`:** no re-verificada en T1232.
- **Railway:** diferido por decisión del usuario; backend productivo sigue sin verificar.

---

## 3. Resultados medidos

### 3.1 Run 1 (final; 38 suites) — 36/38 suites PASS · 425/427 tests PASS

**Invocación única** (`t1232-backend-union-run1.log`/`.json`/`.meta`; 38 suites; Node **v24.22.3**;
inicio **06:08:26**, fin **06:48:40** local; **2.413,77 s de Jest = 40m13,8s**; pared del job
**2.414,3 s = 40m14,3s**; `Test Suites: 2 failed, 36 passed, 38 total`; `Tests: 2 failed, 425 passed,
427 total`; `Snapshots: 0 total`; `JEST_EXIT=1`; 0 skipped/pending · 0 todo; **2 fallos triados**, ver
§3.2; Σ duraciones por suite **2.360,558 s** (Jest añade arranque/transformación ≈53 s); `erp_test`
canónica al cierre tras el triage: `prepare` final `EXIT=0`, 140/140 migraciones, 0 sesiones ajenas).

| Dominio | Suites | Tests | Run 1 | Tras fix de spec + reruns | Σ duraciones run 1 (s) |
|---|---:|---:|---|---|---:|
| POS avanzado | 14 | 288 | **14/14 PASS · 288/288 PASS** | **14/14 PASS · 288/288 PASS** | 809,061 |
| Multimoneda / compras / importación | 14 | 76 | **12/14 PASS · 74/76 PASS** (2 tests FAIL de `purchase-import-report-g2`; suite `partner-foreign-accounts` FAIL por hook `afterAll`, 4/4 tests PASS) | **14/14 PASS · 76/76 PASS** | 995,258 |
| Documentos / ventas | 10 | 63 | **10/10 PASS · 63/63 PASS** | **10/10 PASS · 63/63 PASS** | 556,239 |
| **Total** | **38** | **427** | **36/38 suites · 425/427 tests** | **38/38 suites · 427/427 tests** | **2.360,558** |

Comprobación aritmética: 288 + 76 + 63 = **427** tests; 14 + 14 + 10 = **38** suites; la suma de
duraciones por suite es 809,061 + 995,258 + 556,239 = **2.360,558 s** y Jest añade arranque/
transformación hasta 2.413,77 s. La Σ incluye `partner-foreign-accounts` con su duración real del log
(65,585 s) y no el `0` que publica el JSON para una suite con hook fallido (nota *).

**PASS/FAIL y tiempo por suite (orden real de ejecución; 36 PASS y 2 FAIL en run 1):**

| # | Suite | Dominio | Tests | Run 1 | Tiempo (s) | Inicio–Fin | Final |
|---:|---|---|---:|---|---:|---|---|
| 1 | `credit-policy` | Doc. | 7 | **PASS** | 43,610 | 06:08:27–06:09:11 | PASS |
| 2 | `pos-offline` | POS | 33 | **PASS** | 63,369 | 06:09:12–06:10:15 | PASS |
| 3 | `pos-currency` | POS | 30 | **PASS** | 55,737 | 06:10:16–06:11:12 | PASS |
| 4 | `landed-cost-clearing` | MM/comp. | 8 | **PASS** | 45,585 | 06:11:13–06:11:59 | PASS |
| 5 | `pos-loyalty` | POS | 30 | **PASS** | 61,105 | 06:12:00–06:13:01 | PASS |
| 6 | `pos-sales-docs` | POS | 27 | **PASS** | 58,996 | 06:13:01–06:14:00 | PASS |
| 7 | `pos-parked-sales` | POS | 26 | **PASS** | 47,502 | 06:14:01–06:14:49 | PASS |
| 8 | `pos-tips` | POS | 17 | **PASS** | 58,184 | 06:14:50–06:15:48 | PASS |
| 9 | `document-flow-chain` | Doc. | 3 | **PASS** | 47,220 | 06:15:49–06:16:36 | PASS |
| 10 | `landed-cost-preview` | MM/comp. | 5 | **PASS** | 50,249 | 06:16:37–06:17:28 | PASS |
| 11 | `purchase-import-fase2` | MM/comp. | 4 | **PASS** | 59,297 | 06:17:29–06:18:28 | PASS |
| 12 | `landed-cost-preview-tracking` | MM/comp. | 3 | **PASS** | 52,606 | 06:18:30–06:19:22 | PASS |
| 13 | `purchase-import-fase1` | MM/comp. | 13 | **PASS** | 56,876 | 06:19:23–06:20:20 | PASS |
| 14 | `pos-delivery-advanced` | POS | 13 | **PASS** | 59,270 | 06:20:21–06:21:21 | PASS |
| 15 | `pos-printing-drawer` | POS | 42 | **PASS** | 63,571 | 06:21:22–06:22:25 | PASS |
| 16 | `purchase-import-lifecycle` | MM/comp. | 9 | **PASS** | 69,426 | 06:22:26–06:23:36 | PASS |
| 17 | `purchase-import-report-g2` | MM/comp. | 2 | **FAIL** (0/2 tests) | 51,857 | 06:23:37–06:24:29 | **PASS** rerun2 (2/2) y rerun3 |
| 18 | `discount-propagation` | Doc. | 30 | **PASS** | 61,046 | 06:24:30–06:25:31 | PASS |
| 19 | `pos-customers-discounts` | POS | 24 | **PASS** | 50,278 | 06:25:32–06:26:23 | PASS |
| 20 | `purchase-import-invoice-origin` | MM/comp. | 4 | **PASS** | 48,135 | 06:26:24–06:27:12 | PASS |
| 21 | `assembly-exchange-rate` | MM/comp. | 6 | **PASS** | 45,445 | 06:27:13–06:27:59 | PASS |
| 22 | `quotation-close-cancel` | Doc. | 4 | **PASS** | 50,768 | 06:28:00–06:28:51 | PASS |
| 23 | `sales-orders-list-status-filter` | Doc. | 2 | **PASS** | 108,762 | 06:28:53–06:30:42 | PASS |
| 24 | `pos-delivery` | POS | 21 | **PASS** | 72,137 | 06:30:44–06:31:56 | PASS |
| 25 | `partner-foreign-accounts` | MM/comp. | 4 | **FAIL** (hook `afterAll`; 4/4 tests PASS) | 65,585* | 06:31:57–06:33:03* | **PASS** rerun1 (4/4) y rerun3 |
| 26 | `pricing-quantity-breaks` | MM/comp. | 1 | **PASS** | 106,278 | 06:33:08–06:34:55 | PASS |
| 27 | `foreign-currency` | MM/comp. | 5 | **PASS** | 141,642 | 06:34:57–06:37:18 | PASS |
| 28 | `debit-notes` | Doc. | 3 | **PASS** | 40,289 | 06:37:20–06:38:00 | PASS |
| 29 | `sale-invoice-from-delivery-default` | Doc. | 2 | **PASS** | 51,879 | 06:38:01–06:38:53 | PASS |
| 30 | `pos-cash-report-filters` | POS | 16 | **PASS** | 45,880 | 06:38:54–06:39:40 | PASS |
| 31 | `sales-order-item-invoiced-qty` | Doc. | 1 | **PASS** | 41,323 | 06:39:41–06:40:22 | PASS |
| 32 | `advance-application-foreign-currency` | MM/comp. | 4 | **PASS** | 96,965 | 06:40:24–06:42:00 | PASS |
| 33 | `multi-currency-pricing` | MM/comp. | 8 | **PASS** | 105,312 | 06:42:02–06:43:48 | PASS |
| 34 | `sales-return-anchor` | Doc. | 6 | **PASS** | 68,576 | 06:43:49–06:44:58 | PASS |
| 35 | `pos-close-concurrency` | POS | 1 | **PASS** | 61,474 | 06:44:59–06:46:00 | PASS |
| 36 | `billing` | Doc. | 5 | **PASS** | 42,766 | 06:46:02–06:46:44 | PASS |
| 37 | `pos-terminal-users` | POS | 2 | **PASS** | 51,019 | 06:46:46–06:47:37 | PASS |
| 38 | `pos-roles-backfill` | POS | 6 | **PASS** | 60,539 | 06:47:39–06:48:39 | PASS |

\* `partner-foreign-accounts`: el JSON de Jest de una suite con hook fallido trae
`startTime = endTime = 06:48:40` (cierre del run); su duración real es la del log
(`FAIL test/partner-foreign-accounts.e2e-spec.ts (65.585 s)`) y su posición real es entre
`pos-delivery` (termina 06:31:56) y `pricing-quantity-breaks` (empieza 06:33:08): ventana inferida
**06:31:57–06:33:03**, así en el CSV y en el informe §5. El resto de tiempos/salidas es JSON+log.

**Sin FAIL oculto:** el log tiene **36 líneas `PASS` y 2 suites `FAIL`** (cada fallo aparece dos
veces en el resumen final); 0 skipped/pending · 0 todo; las 38 suites propuestas existían y corrieron;
ninguna se excluyó ni se añadió fuera de lista (38/38 existen; 0 solapamiento con T1218, T1231 y
T1219–T1221). El orden real no es el de `--runTestsByPath`: `maxWorkers: 1` y la caché de duraciones
lo reordenaron (empezó por `credit-policy`, 43,610 s, y terminó por `pos-roles-backfill`, 60,539 s).

### 3.2 Reruns y triage — 2 fallos triados; 3 reruns; final 38/38 · 427/427

**1) `purchase-import-report-g2` — spec desactualizada (2/2 tests; no flake) — corregido (spec-only,
autorizado por el lead).** Síntoma del run 1 (51,857 s): test (1) «suma las G2 APPLIED del período…»:
`expect(report.notes).toHaveLength(6)` → **Expected length: 6, Received length: 7** (línea 706; el 7.º
note es el de `Revalorizaciones G2 (revaluationDelta y revaluations)…`); test (2) «sin G2 devuelve
revaluationDelta 0…»: `expect(vacio.summary).toEqual({...})` → **Received +1: `"varianceTotal": 0`**
(línea 937). **Causa:** el spec se creó en T1211 (`94019f10`) y no se volvió a tocar; T1217
(`4ac71371`) añadió `varianceTotal` al informe y la 7.ª nota a `REPORT_NOTES`
(`src/reports/purchase-import-report.service.ts:208-216`, `:748`, `:786-787`); el fix de T1218
(`12eb74bd`) actualizó el spec hermano `purchase-import-report.e2e-spec.ts` con `notes.length 6→7` y
`varianceTotal: 0` en sus 9 `summary` `toEqual`, pero el spec G2 quedó fuera del barrido. **No es
defecto de producto.** **Fix mínimo (commit `a0613572`, 06:57:41):** `notes` → 7 (línea 706) y
`varianceTotal: 0,` en los **tres** `summary` `toEqual` (líneas 850, 944, 964); **+4/−1**, revisado el
resto sin más `notes`/`summary` afectados. **Verificación:** rerun2 aislado → `PASS
test/purchase-import-report-g2.e2e-spec.ts (111.279 s)`, 1/1 suite, 2/2 tests, EXIT 0; rerun3 junto a
partner → PASS (108,469 s), 2/2 tests. **No fue flake.**

**2) `partner-foreign-accounts` — timeout del hook `afterAll` (4/4 tests PASS) — flake/entorno.**
Síntoma del run 1 (65,585 s): «Test suite failed to run — thrown: Exceeded timeout of 30000 ms for a
hook» en `afterAll` (`test/partner-foreign-accounts.e2e-spec.ts:135`, `cleanupAllTestData`). Los 4
tests pasaron (1543 / 568 / 448 / 542 ms); el fallo es sólo del hook de limpieza al superar el
`testTimeout: 30000` de `test/jest-e2e.json`, en la corrida larga tras `pos-delivery`. **Rerun1
aislado (sin cambios):** `PASS test/partner-foreign-accounts.e2e-spec.ts (105.464 s)` · 1/1 suite ·
4/4 tests · Jest 109,014 s · EXIT 0. **Rerun3 junto a g2:** PASS (106,69 s), 4/4. **Clasificación:**
flake/entorno; no se tocó producto ni spec. **Opción si reaparece:** timeout explícito en el `afterAll`
(p. ej. `}, 120000)` en la línea 135) o limpieza más liviana; no aplicada en esta ronda.

| Rerun | Ventana local | Suites | Resultado | Tests | Duración suite (log) | Tiempo Jest | Pared | Exit |
|---|---|---|---|---:|---|---:|---:|---:|
| rerun1 | 06:49:01–06:50:52 | `partner-foreign-accounts` (sin cambios) | **PASS** | 4/4 | 105,464 s | 109,014 s | 110,8 s | 0 |
| rerun2 | 06:51:17–06:53:13 | `purchase-import-report-g2` (tras fix de spec) | **PASS** | 2/2 | 111,279 s | 114,616 s | 116,2 s | 0 |
| rerun3 | 06:53:21–06:57:02 | ambos juntos (tras fix de spec) | **2/2 PASS** | 6/6 | g2 108,469 s · partner 106,690 s | 220,277 s | 221,7 s | 0 |

- **Final consolidado: 38/38 suites PASS · 427/427 tests PASS.** Reruns: 3; tiempo extra
  **448,7 s de pared** (7m28,7s) y **443,907 s de Jest**. Logs/JSON/meta:
  `t1232-backend-union-rerun1-partner-foreign-accounts.*`,
  `t1232-backend-union-rerun2-purchase-import-report-g2.*`,
  `t1232-backend-union-rerun3-ambas.*`; resumen en `t1232-backend-union-reruns.csv`.
- **`erp_test` canónica al cierre:** `prepare` inicial 06:08:02–06:08:20 **EXIT 0** (17,1 s) y final
  06:58:29–06:59:11 **EXIT 0** (41,3 s); esquema en sync, **140 migraciones**, 140/140 aplicadas, 0
  unfinished/rolled-back, 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
  `erp_db` y `erp_uat2` no se tocan.
- **Ventana total:** 06:07:41–07:00 ≈ **52 min** (incluye verificación, `prepare` inicial, 40m14s de
  run 1, 3 reruns 7m29s y `prepare` final).
- **Ruido no bloqueante:** aviso preexistente `A worker process has failed to exit gracefully…` en
  run 1 y reruns (los reruns salen `EXIT=0`); `ExperimentalWarning: VM Modules` y `DeprecationWarning`
  de pg; un `prisma:error … Unique constraint failed … PosOfflineSale_tenantId_clientUuid_key` de
  consola dentro de `pos-offline` (suite 33/33 PASS; caso de doble sync/P2002 que el servicio registra
  y revierte). Ninguno es fallo.

### 3.3 Cobertura de las tres uniones backend

| Unión | Suites | Tests | Tiempo | Resultado |
|---|---|---|---|---|
| **T1218** (primera; `t1218-backend-e2e-min-informe.md`) | 63 (10 mínimos + 4 extras; `t1218-backend-min-list.json`) | 599 | 3.222,1 s = 53m42s (3.179,5 + 42,6 del rerun) | **63/63 suites PASS · 599/599 tests PASS** (bloque 62/63 con 3 FAIL de spec → F4 corregido y re-corrido 4/4 PASS) |
| **T1231** (segunda; `certificacion-integral-t1231.md` §3.1) | 34 | 207 | 1.308,174 s = 21m48,2s (pared 1.309,3 s; Σ suites 1.275,628 s) | **34/34 suites PASS · 207/207 tests PASS** (0 failed/pending; sin reruns ni triage) |
| **T1232** (tercera; este plan §3.1/§3.2) | 38 | 427 | Jest **2.413,77 s** (40m13,8s) en run 1 + **443,907 s** de reruns = **2.857,677 s** (47m37,7s); pared de la ventana ≈52 min | **36/38 suites PASS · 425/427 tests PASS** en run 1 → fix de spec + 3 reruns → **38/38 suites PASS · 427/427 tests PASS** |
| **Total uniones (disjuntas)** | **135 de 197 `e2e-spec`** (68,5 %) | **1.233** (599 + 207 + 427) | 7.387,951 s ≈ 2h03m08s (incluye reruns de T1218 y T1232) | **135/135 suites con PASS final · 1.233/1.233 tests PASS** |
| **Restantes sin unión** | **62 de 197 `e2e-spec`** (31,5 %) | — | — | — |

Comprobación de disjunción: la lista de T1218 (`t1218-backend-min-list.json`, 63 nombres), la de
T1231 (34 nombres) y la de T1232 (38 nombres) **no comparten ninguno**; 63 + 34 + 38 = 135;
`backend-erp/test/*.e2e-spec.ts` = **197** (conteo directo, 2026-12-23) → de las **100** que no
estaban en T1218 ni T1231, T1232 corre **38** y quedan **62** suites fuera de las tres uniones (p.
ej. `account-master-validation`, `approvals-wiring`, `commission-flows`, `migrations-history`,
`onboarding-tenant-vacio`, `opening-balances`, `received-qty-drift`, `storefront-channel`,
`tenant-seed`, `web-orders`…). Algunas de las 62 ya se corrieron en rondas individuales
T1219–T1221 (`commission-flows`, `bulk-import`, `withholding-taxes-crud`, `discount-groups-crud`),
pero **no forman parte de las uniones** y no se repitieron en T1232. T1232 **no** es la suite
completa. La lista completa de las 62 restantes está en §5.

### 3.4 Recuento de suites y cobertura

| Concepto | Valor | Fuente |
|---|---|---|
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios; el fix de spec no añade ficheros) | conteo directo, 2026-12-23 |
| `erp-frontend/e2e/**/*.spec.ts` | **196** specs (sin cambios) | conteo directo, 2026-12-23 |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (sin cambios; no se toca) | recuento T1230 |
| Unión E2E backend T1218 | 63 suites · 599 tests · 63/63 PASS · 53m42s con rerun | `t1218-backend-e2e-min-informe.md` |
| Unión E2E backend T1231 | 34 suites · 207 tests · 34/34 PASS · 21m48,2s | `t1231-backend-union-informe.md` |
| Unión E2E backend T1232 | **38 suites · 427 tests** · run 1 36/38 · 425/427 → final **38/38 · 427/427** · Jest 2.413,77 s + 443,907 s de reruns | este plan §3.1/§3.2; `t1232-backend-union-informe.md` |
| Suites cubiertas por T1218 + T1231 + T1232 | **135 / 197** (68,5 %); **1.233** tests en las tres uniones | §3.3 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1232-agents-figures.log` |
| Planes actualizados | T1231, T1230, T1229, T1228, T1227 y T1226 («Actualización T1232»); este plan | este repo |
| CHANGELOG | `backend-erp/CHANGELOG.md` **#131** (fix de spec + unión); FE sin CHANGELOG | `backend-erp/CHANGELOG.md` |

### 3.5 Gates de la documentación T1232

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4368 ficheros (raíz 382 + backend-erp 1774 + erp-frontend 2212; el plan T1232 nuevo ya entra en el recuento: raíz 382 frente a 381 de T1231); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1232-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **9 entradas**: plan T1232 (completo), fila T1232 de `AUDIT.md`, añadidos de T1231/T1230/T1229/T1228/T1227/T1226 y añadido de `backend-erp/CHANGELOG.md` (#131); `TOTAL entradas=9 con R1/R2=0` | `docs-t1232-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `ROJO: 0 hallazgos`; `VEREDICTO: VERDE` | `docs-t1232-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs) | `docs-t1232-diff-check.log` |

---

## 4. Qué sigue

> **Actualización T1233 (2026-12-23) — ver [`certificacion-integral-t1233.md`](certificacion-integral-t1233.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1233 no toca producto
> ni specs: corre la **cuarta unión E2E backend** —31 suites de reservas/FRC/importación restante
> (13), documentos/servicios (8), flujos UAT (6), sucursales (2) y stock/inventario (2), de las 62
> que quedaban tras T1218, T1231 y T1232— sobre `erp_test`, con `prepare` al inicio y al final. **Run 1
> (final; 31 suites): 30/31 suites PASS · 89/94 tests PASS (1 fallo: `uat2-p2-d13-produccion`, timeout de conexión del pool pg → 500 en `PATCH /api/items` y 5 tests en cascada; flake/entorno) + 2 reruns aislados PASS (5/5) → final consolidado 31/31 suites PASS · 94/94 tests PASS; Jest 3.011,677 s = 50m11,7s; pared 3.012,7 s**. Con T1218 + T1231 + T1232 + T1233, **166 de 197
> `e2e-spec`** cubiertos en unión (disjuntas; 84,3 %) y **31** pendientes: el P1 de «suite backend
> completa» **no se cierra**, se reduce. **Sin cambios de producto**: BE `3847160e`, FE `f8170f10`
> (sin CHANGELOG nuevo); on-prem **b.50/b.51** sin re-despliegue (verificado T1225); **Railway
> diferido**; raíz `d273886`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1233.log`), backend **31/31 suites · 94/94 tests PASS** con reruns (run1 30/31 suites · 89/94 tests; `uat2-p2-d13-produccion` falló por timeout de conexión pg-pool en `PATCH /api/items` y 5 tests en cascada → **2 reruns aislados PASS 5/5**, flake/entorno; sin fix ni cambios; Jest run1 3.011,677 s = 50m11,7s; pared 3.012,7 s; `t1233-backend-union-run1.log/.json`; `erp_test` canónica: prepare final EXIT 0, 140/140 migraciones), **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG nuevo), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `d273886`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **166/197 (84,3 %)**, 31 restantes.; `e2e-spec`
> **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**;
> `audit:agents-figures` **30/30**.
> **Actualización T1234 (2026-12-23) — ver [`certificacion-integral-t1234.md`](certificacion-integral-t1234.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1234 no toca producto:
> corre la **quinta y última unión E2E backend** —las 31 suites restantes de maestros/tenant (10),
> config/operación (9), concurrencia (2), migraciones (1), stock (2), storefront/web-orders (3) y
> repetición T1220 (4)— sobre `erp_test`, con `prepare` al inicio y al final. **Run 1 (final; 31
> suites): 30/31 suites PASS · 241/242 tests PASS (1 fallo: `account-master-validation`, spec vieja vs
> T1215 E10) → fix mínimo test-only de spec (`befec3c7`, +14/−15) + rerun1 aislado PASS 11/11 → final
> consolidado 31/31 suites PASS · 242/242 tests PASS**. Con T1218 + T1231 + T1232 + T1233 + T1234,
> **197 de 197 `e2e-spec`** cubiertos en unión (disjuntas; 100 %) y **0** pendientes: el P1 de «suite
> backend completa» **se cierra** en cobertura de uniones (no es una corrida única de 197). **Sin
> cambios de producto**: único cambio BE = fix test-only de spec + `CHANGELOG.md` #132; BE base
> `3847160e` → `733947e8`; FE `f8170f10`; on-prem **b.50/b.51** sin re-despliegue (verificado
> T1225); **Railway diferido**; raíz `271872e`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1234*.log`), backend spec-only **`befec3c7`** + `CHANGELOG.md` #132 **`733947e8`**; pre-push BE **440 suites / 6.168 tests PASS** (`root-be-push-t1234.log`), origin y deploy en `733947e8`; `account-master-validation` PASS tras fix (rerun1 11/11) → **31/31 suites · 242/242 tests PASS** (run1 30/31 · 241/242); `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `733947e8`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG FE), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `271872e`; cobertura uniones **197/197 (100 %)**, **1.569 tests**; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**.;
> `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones`
> **1768**; `audit:agents-figures` **30/30**.

> **Actualización T1235 (2026-12-23) — ver [`certificacion-integral-t1235.md`](certificacion-integral-t1235.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1235 **cierra el P1
> de «Playwright funcional completo y gate funcional»**: corre el **gate Playwright funcional
> completo de escritorio** (`playwright.functional.config.ts --project=chromium --grep-invert
> "visual regression"`, `workers: 1`, `retries: 0` local) —**1.081 tests / 175 ficheros** en
> `setup` (1), `estado-vacio` (34) y `chromium` (1.046)— sobre `erp_test` recién preparada (reset
> por base sucia → `test:e2e:prepare` → seed → `opening:apply`; 140 migraciones) y con
> `globalSetup`/`globalTeardown` de volcado/restauración verificada. **Run 1: 967 PASS · 14 FAIL · 61 skipped declarados · 39 did not run · 0 flaky; reruns 1–4: r1 55/3/5 · r2 17/1/3 · r3 7/7 · r4 14/14 → final consolidado: 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests; 7 fixes test-only)**.
> **Sin cambios de producto**: BE `733947e8`; FE `f8170f10` → `ca472401` (7 fixes
> test-only de specs: `account-mappings-ui`, `dimension-automation-ui`, `commission-settlements-ui`,
> `purchase-order-estimated-costs-ui`, `purchase-import-estimate-suggested-annul-ui`,
> `landed-cost-types-estimate-ui`, `pos-foreign-invoice-ui`; `erp-frontend/CHANGELOG.md` #154);
> on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop
> detenido desde ~09:45; health no verificable**;
> no se arranca); **Railway diferido**; raíz `ab00cc7`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1235.log`), FE `ca472401` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, +141/−36 en 7 specs test-only + CHANGELOG #154; `root-fe-push-t1235.log`), backend `733947e8` (sin cambios; origin=deploy), Playwright funcional completo run1 **967 PASS · 14 FAIL · 61 skipped · 39 did not run** (91m09,3 s; `t1235-functional-run1.log/.json`; `erp_test` `ff2c7ba8903e`) + **reruns r1 55/3/5, r2 17/1/3, r3 7/7, r4 14/14** → **final 1.020 PASS · 61 skipped declarados · 0 FAIL · 0 did not run · 0 flaky (1.081 tests / 175 ficheros)**; `erp_test` final `cb789af67259` (230 tablas); **sin cambios de producto** (FE sólo 7 fixes test-only de specs + CHANGELOG #154; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `ab00cc7`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196** specs; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.;
> `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones`
> **1768**; `audit:agents-figures` **30/30**.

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

1. **Run 1 (final; 38 suites) de la tercera unión E2E backend — 36/38 suites PASS · 425/427 tests
   PASS; 2 fallos triados; 3 reruns; final 38/38 · 427/427.** Una invocación única de Jest
   (`t1232-backend-union-run1.log`/`.json`/`.meta`; Node **v24.22.3**; 06:08:26–06:48:40 local;
   **2.413,77 s de Jest = 40m13,8s**; pared **2.414,3 s = 40m14,3s**; `Test Suites: 2 failed, 36
   passed, 38 total`; `Tests: 2 failed, 425 passed, 427 total`; `Snapshots: 0 total`; `JEST_EXIT=1`;
   0 skipped/pending · 0 todo; Σ suites 2.360,558 s): por dominio, POS avanzado **14/14 · 288/288**,
   multimoneda/compras/importación **12/14 · 74/76**, documentos/ventas **10/10 · 63/63**.
   **Fallos:** `purchase-import-report-g2` (2/2 tests; spec T1211 vs T1217: `notes` 6→7 y `summary`
   sin `varianceTotal: 0`) → fix mínimo de spec **+4/−1**, commit **`a0613572`**; `partner-foreign-accounts`
   (4/4 tests PASS; suite FAIL por timeout de 30 s del hook `afterAll`, línea 135; flake/entorno).
   **Reruns:** rerun1 aislado `partner-foreign-accounts` **PASS 4/4** (105,464 s; 06:49:01–06:50:52);
   rerun2 aislado `purchase-import-report-g2` (tras fix) **PASS 2/2** (111,279 s; 06:51:17–06:53:13);
   rerun3 ambos **PASS 2/2 suites · 6/6 tests** (Jest 220,277 s; 06:53:21–06:57:02); `EXIT=0` los
   tres; extra 448,7 s de pared (443,907 s de Jest). **Final consolidado: 38/38 suites PASS ·
   427/427 tests PASS.** **`erp_test` canónica al cierre:** `prepare` inicial 06:08:02–06:08:20
   **EXIT 0** (17,1 s) y final 06:58:29–06:59:11 **EXIT 0** (41,3 s); 140 migraciones; 140/140
   aplicadas; 0 unfinished/rolled-back; 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos
   remanentes. **Ventana total:** 06:07:41–07:00 ≈ 52 min.
2. **Hashes y cierre — por cerrar (root):** BE base `d1b3e5c5` + fix de spec `a0613572` (test-only;
   `+4/−1`); HEAD final `3847160e` (incluye `backend-erp/CHANGELOG.md` #131); FE `f8170f10`
   (sin cambios); raíz `14c2a32`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1232.log`), backend spec-only `a0613572` (fix +4/−1) + `CHANGELOG.md` #131 `3847160e`; pre-push BE **440 suites / 6.168 tests PASS** (205,28 s; `root-be-push-t1232-retry1.log`), origin y deploy en `3847160e`; `purchase-import-report-g2` PASS tras fix (rerun2/rerun3) y `partner-foreign-accounts` PASS (rerun1/rerun3) → **38/38 suites · 427/427 tests PASS**; `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `14c2a32`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **135/197 (68,5 %)**, 62 restantes.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Suite backend completa (197 `e2e-spec`):** tras T1218 (63) + T1231 (34) + T1232 (38) quedan
   **62 suites** sin correr en unión; T1232 no cierra el hueco, lo reduce. Próxima unión: las 62
   restantes (maestros/validaciones, aprobaciones, comisiones, concurrencia, migraciones,
   onboarding, aperturas, stock, sucursales, UAT2…; lista en §5). Cuatro de ellas (`commission-flows`,
   `bulk-import`, `withholding-taxes-crud`, `discount-groups-crud`) ya se corrieron sueltas en
   T1219–T1221, pero no en unión.
6. **From-zero:** sigue en 22 tests (M0–M21); límites declarados en T1218/T1226/T1229/T1230 (M7b–M13
   por API; `trackingType` no configurado en M7 → I02; UI M0–M7).
7. **Playwright funcional completo y gate funcional:** no corridos en T1232 (el root corre lo que
   corresponda; la ronda es backend E2E).
8. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1231 §4): inmutabilidad criptográfica,
   `erp_db` con drift y no certificable, `audit:line-accounts`/`audit:copiar-a:check` preexistentes,
   T05–T11 NA en from-zero, hardware/pasarelas/banco online/migración real fuera del alcance.
9. **Si reaparece el flake de `partner-foreign-accounts`:** opción mínima acordada (no aplicada):
   timeout explícito al `afterAll` (`test/partner-foreign-accounts.e2e-spec.ts:135`, p. ej.
   `}, 120000)`) o limpieza más liviana de `cleanupAllTestData`.

**P2 — cuando se retome:**

10. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
11. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1232 (a tener en cuenta al seguir):**

- **(a) La tercera unión no cerró limpia, pero sí en verde tras triage:** run 1 **36/38 suites PASS ·
  425/427 tests PASS**; 2 fallos sin defecto de producto —spec vieja + flake de limpieza—; tras el
  fix mínimo de spec (`a0613572`) y 3 reruns, **38/38 suites PASS · 427/427 tests PASS**. Sólo cambió
  un test (+4/−1); producto intacto.
- **(b) Spec vieja F4×G2 (mismo patrón que T1218):** T1211 (`94019f10`) escribió
  `purchase-import-report-g2` contra el informe anterior a T1217 (`4ac71371`: 7.ª nota en
  `REPORT_NOTES` y `varianceTotal` en proyectos y `summary`). T1218 (`12eb74bd`) ya había corregido
  lo mismo en el spec hermano `purchase-import-report` (notes 6→7 + `varianceTotal: 0` en 9
  `summary`), pero el G2 quedó fuera del barrido; falló deterministamente en 2/2 tests y se corrigió
  con **+4/−1** (notas 7; `varianceTotal: 0` en sus 3 `summary`). **No es defecto de producto.**
- **(c) Flake de limpieza — `partner-foreign-accounts`:** los 4 tests pasan, pero el hook `afterAll`
  (`cleanupAllTestData`, `:135`) superó los 30 s del `testTimeout` al final de la corrida larga;
  rerun1 aislado y rerun3 junto a g2 pasaron 4/4. Si reaparece: timeout explícito en el hook o
  limpieza más liviana; no aplicado.
- **(d) El orden real y los tiempos de `partner-foreign-accounts`:** el JSON de una suite con hook
  fallido clobbea `startTime`/`endTime` a 06:48:40; la duración real es la del log (65,585 s) y su
  posición real se infiere entre `pos-delivery` y `pricing-quantity-breaks` (06:31:57–06:33:03). El
  CSV/informe usan el orden real; `maxWorkers: 1` y la caché de duraciones reordenaron la lista.
- **(e) Node v24.22.3, no 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3; `.nvmrc` fija
  24.21.0 (no localizado en la máquina) y `C:\Program Files\nodejs` es v24.14.0. Jest/npm corrieron
  con el binario del runtime; se declara desviación de versión, no fallo.
- **(f) Cobertura real:** T1218 (63/599) + T1231 (34/207) + T1232 (38/427) = **135 de 197**
  `e2e-spec` (68,5 %) y **1.233 tests** en las tres uniones; **62 suites** siguen sin unión. T1232
  suma 2.413,77 s de Jest en run 1, 443,907 s de reruns (2.857,677 s) y una pared de ventana ≈52 min.
- **(g) Documental:** `AGENTS.md` y las declaraciones **no cambian** (`e2e-spec` 197; Playwright 196
  specs; from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30); **sí** se abre
  `backend-erp/CHANGELOG.md` **#131** (cambio de test + unión; FE sin CHANGELOG); este plan, la fila
  T1232 y los bloques de T1226–T1231 completan la escritura; `recorrido-humano-desde-cero.md` no se
  toca.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-prepare.log` | `prepare` inicial (06:08:02–06:08:20, **EXIT 0**, 17,1 s): esquema en sync, **140 migraciones** al día |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-prepare-final.log` | `prepare` final (06:58:29–06:59:11, **EXIT 0**, 41,3 s): BD en sync, **140 migraciones**; 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-run1.log` | Salida completa de Jest del **Run 1** (64 322 B, UTF-16LE): **36 `PASS` y 2 `FAIL`**; `Test Suites: 2 failed, 36 passed, 38 total`; `Tests: 2 failed, 425 passed, 427 total`; `Time: 2413.77 s`; incluye los 2 fallos con detalle y el ruido de consola de `pos-offline` |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-run1.json` | Resultado Jest (292 341 B): 38 suites, 427 tests; `numFailedTestSuites=2`, `numFailedTests=2`, `numRuntimeErrorTestSuites=1`; duraciones e inicio/fin por suite (usado para §3.1; el JSON clobbea `partner-foreign-accounts`, ver nota *) |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-run1.meta` | `START=2026-12-23 06:08:26`, `END=2026-12-23 06:48:40`, `DURATION_S=2414.3`, `JEST_EXIT=1`, `SUITES=38`, `NODE=v24.22.3`, `JSON_EXISTS=True`, `LOG_BYTES=64322` |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-suites.csv` | Tabla por suite derivada del JSON/log en orden real: `Suite,Status,Tests,Passed,Failed,DurationS,Start,End` (38 filas; `partner-foreign-accounts` en su sitio real con 65,585 s y ventana inferida) |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-reruns.csv` | Resumen de reruns: `Run,Suite,Status,Tests,Passed,Failed,DurationS,Start,End,JestTimeS,WallS,JEST_EXIT` (4 filas: rerun1, rerun2 y las 2 suites de rerun3) |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-rerun1-partner-foreign-accounts.{log,json,meta}` | rerun1 aislado (06:49:01–06:50:52; **1/1 suite · 4/4 tests PASS**; suite 105,464 s; Jest 109,014 s; pared 110,8 s; `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-rerun2-purchase-import-report-g2.{log,json,meta}` | rerun2 aislado tras el fix de spec (06:51:17–06:53:13; **1/1 suite · 2/2 tests PASS**; suite 111,279 s; Jest 114,616 s; pared 116,2 s; `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-rerun3-ambas.{log,json,meta}` | rerun3 ambos juntos tras el fix (06:53:21–06:57:02; **2/2 suites · 6/6 tests PASS**; g2 108,469 s · partner 106,690 s; Jest 220,277 s; pared 221,7 s; `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-spec-fix.diff` | Diff del commit `a0613572` (`test/purchase-import-report-g2.e2e-spec.ts`, +4/−1): `notes` 6→7 y `varianceTotal: 0` en 3 `summary` |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-informe.md` | Informe del run (`t1232-backend-union`, 187 líneas): comandos, totales por dominio, PASS/FAIL por suite en orden real, triage de los 2 fallos, reruns, estado final, límites |
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-informe.md`, `.json`, `.log` | Segunda unión T1231: 34 suites / 207 tests; usada para la cobertura acumulada (97 → 135) |
| `%TEMP%\purchase-audit-fase2\t1218-backend-e2e-min-informe.md` y `t1218-backend-min-list.json` | Primera unión T1218: 63 suites / 599 tests; lista de 63 nombres usada para la disjunción |
| `backend-erp/test/*.e2e-spec.ts` (197) | Las 38 suites ejecutadas y el resto del universo `e2e-spec`; el spec corregido es `test/purchase-import-report-g2.e2e-spec.ts` |
| `backend-erp/src/reports/purchase-import-report.service.ts` | Contrato vigente del informe (`REPORT_NOTES` con 7 notas, `:208-216`; `varianceTotal` en proyecto `:748` y summary `:786-787`); sin cambios en T1232 |
| `docs/plans/certificacion-integral-t1218.md` (§8) | Diseño y resultados de la primera unión y de la certificación T1218; precedente del fix de spec (#127) |
| `AUDIT.md` (fila T1232) y este plan | Ledger y detalle de la ronda |
| `backend-erp/CHANGELOG.md` (#131) | Entrada de la ronda: fix de spec (+4/−1) + tercera unión 38/427 y triage |
| `docs/plans/certificacion-integral-t1231.md`, T1230, T1229, T1228, T1227, T1226 | Planes actualizados con bloque «Actualización T1232» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1232 (22 tests; sin cambios) |
| `docs-t1232-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures`, `git diff --check` |

**Las 62 suites restantes fuera de las tres uniones (conteo directo, 2026-12-23):**
`account-master-validation`, `app`, `approvals-wiring`, `branch-default-warehouse`, `brands`,
`bulk-import`, `commission-flows`, `concurrency-confirmations`, `concurrency-documents`,
`credit-note-reason`, `credit-note-return-pending`, `cron-lock`, `dashboard-reserva-final`,
`delivery-reserve-concurrency`, `discount-groups-crud`, `f2-reserva-factura-final`,
`frc-tracking-inheritance`, `from-multi-idempotency`, `invalid-ids`,
`item-operates-in-every-warehouse`, `item-warehouse-accounts-idempotent`, `item-warehouse-accounts`,
`landed-cost-transit-warehouse`, `landed-cost-types-csv`, `low-stock-zero`, `maestros-contrato`,
`migrations-history`, `onboarding-tenant-vacio`, `opening-balances`, `order-header-patch`,
`pricing-tenantid`, `production-resources`, `query-manager`, `received-qty-drift`, `reviews`,
`service-credit-note-purchase`, `service-credit-note`, `service-lines`, `setup-base-masters`,
`stock-initial-tracking`, `stock-opening`, `storefront-channel`, `sucursales-circuito-a`,
`sucursales-equivalencia`, `t270-enters-purchase-books`, `t277a-receipt-invoicedqty-frc`,
`t277b-return-invoicedqty`, `t289a-reconciliation-duplicada`, `t289b-delivery-multi-frv-vinculo`,
`t289c-manual-invoice-receipt-header`, `t779-reserve-status-sweep`, `t802-reserve-from-delivery-tax`,
`tenant-seed`, `uat-f3-copy-period`, `uat2-f3-obs2-transito`, `uat2-p2-d13-produccion`,
`uat2-p2-d5-bitacora`, `uat2-p2-n11-base-column`, `uat2-p2-obs1-confirm-sale`, `uom-groups`,
`web-orders`, `withholding-taxes-crud`.

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1232-*`, `%TEMP%\t1232-static.json`
(lista estática y las 62 restantes) y `%TEMP%\docs-t1232-*`; no se commitea ningún temporal. La ronda
no deja `e2e-cert-retain.config.ts` ni otro fichero en el árbol.

---

## 6. Límites honestos

- **Sin cambios de producto; sí un fix de spec (test-only):** `backend-erp` queda en base
  `d1b3e5c5` + commit `a0613572` (1 fichero, `test/purchase-import-report-g2.e2e-spec.ts`, +4/−1) +
  `CHANGELOG.md` #131 (HEAD final `3847160e`); `erp-frontend` en `f8170f10` (sin cambios);
  no hay migración ni cambio en `src/`. **On-prem** queda en **b.50/b.51** (sin re-despliegue;
  verificado en T1225); **Railway diferido**; UAT `erp_uat2` no re-verificada.
- **Alcance = 38 suites / 427 tests**, no la suite completa: T1218 (63/599) + T1231 (34/207) + T1232
  (38/427) = **135 de 197** `e2e-spec` (68,5 %); quedan **62** suites sin unión (§3.3/§5). No es
  from-zero ni Playwright; no se corre el pre-push ni `ci:local` por esta redacción.
- **Run 1: 36/38 suites PASS · 425/427 tests PASS; final consolidado tras triage: 38/38 suites PASS ·
  427/427 tests PASS.** Los 2 fallos del run 1 no son defecto de producto: `purchase-import-report-g2`
  falló 2/2 tests por spec vieja (T1211 vs contrato T1217) y se corrigió con +4/−1 (`a0613572`);
  `partner-foreign-accounts` pasó 4/4 tests pero la suite falló por timeout de 30 s del hook
  `afterAll` (flake de limpieza; PASS en rerun1 y rerun3). La lista se ejecutó completa: 38/38
  suites propuestas existían y corrieron; ninguna se excluyó ni se añadió. **No se repitió el run
  completo de 38 suites tras el fix**: el cierre se sostiene en rerun2/rerun3 (g2 y ambos) y en que el
  cambio es sólo de expectativas de un spec.
- **Node v24.22.3 frente a `.nvmrc` 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3 (no hay
  24.21.0 localizado; `C:\Program Files\nodejs` es v24.14.0). Jest/npm corrieron con el binario del
  runtime; desviación de versión declarada, no fallo (informe §1/§9).
- **Datos y entorno:** `erp_test` sincronizada con `prepare` al inicio y al final (**140
  migraciones**, 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas); cada suite crea y
  limpia su tenant; no se usa `erp_db` ni `erp_uat2`; no hay dos suites E2E del backend a la vez
  (regla 1 de AGENTS.md). `partner-foreign-accounts` es el único punto con tiempos inferidos: JSON
  clobbeado por el hook fallido; duración real del log (65,585 s) y ventana deducida entre dos
  suites consecutivas (06:31:57–06:33:03).
- **Ruido no bloqueante:** `A worker process has failed to exit gracefully…` (preexistente, en run 1
  y reruns), avisos de Node/pg, y el `prisma:error` de consola de `pos-offline` (P2002 del caso de
  doble sync; suite PASS). No afectan veredictos; los reruns salen `EXIT=0`.
- **Huecos previos que siguen abiertos:** 62 `e2e-spec` sin unión; from-zero con límites (M7b–M13
  por API, `trackingType` no configurado en M7 → I02); Playwright funcional completo no corrido;
  inmutabilidad criptográfica inexistente; `erp_db` con drift y no certificable;
  `audit:line-accounts` y `audit:copiar-a:check` preexistentes; hardware, pasarelas, banco online y
  migración real fuera de alcance.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; from-zero 22;
  `date-class-apariciones` 1768; `audit:agents-figures` 30/30), así que no se toca ni se añaden
  declaraciones. `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push (los corre el root). Los `docs-t1232-*` son de la redacción, no
  sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| `3847160e` | cabecera, §0, §1, §2.1, §4 (P0 #2), §6, §7; fila T1232 de `AUDIT.md`; bloques «Actualización T1232» | **HEAD final de `backend-erp`** en T1232: base `d1b3e5c5` + fix de spec `a0613572` (+4/−1, test-only) + `CHANGELOG.md` #131; lo rellena el root al commitear el CHANGELOG. BE deja de ser fijo en T1232 |
| `14c2a32` | cabecera, §0, §4 (P0 #2), §7; fila T1232 de `AUDIT.md`; bloques «Actualización T1232» | **Puesto**: commit raíz de T1232 (plan + AUDIT + bloques; commit D + cierre). FE `f8170f10` es fijo |
| cierre verificado (root) | cabecera, §0, §4 (P0 #2), §7 (párrafo de cierre); fila T1232 de `AUDIT.md`; bloques «Actualización T1232» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1232.log`), backend spec-only `a0613572` (fix +4/−1) + `CHANGELOG.md` #131 `3847160e`; pre-push BE **440 suites / 6.168 tests PASS** (205,28 s; `root-be-push-t1232-retry1.log`), origin y deploy en `3847160e`; `purchase-import-report-g2` PASS tras fix (rerun2/rerun3) y `partner-foreign-accounts` PASS (rerun1/rerun3) → **38/38 suites · 427/427 tests PASS**; `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `14c2a32`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **135/197 (68,5 %)**, 62 restantes. |
| `d1b3e5c5` | cabecera, §0, §1, §2.1, §4, §6, §7 | **Puesto**: base de `backend-erp` (base del run 1; no es el HEAD final: ver `3847160e`) |
| `a0613572` | cabecera, §0, §1, §2.1, §3.2, §4, §6, §7 | **Puesto**: commit del fix mínimo de spec (`test(e2e)` F4×G2, +4/−1); test-only |
| `f8170f10` | cabecera, §0, §1, §2.1, §4, §6, §7 | **Puesto**: `erp-frontend` cierre T1230 (sin cambios en T1232; sin CHANGELOG FE nuevo) |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6, §7 | **Puesto**: on-prem sin re-despliegue (verificado en T1225) |
| Placeholder de la redacción | este plan | `docs-t1232` (task-170): redacta el plan, actualiza T1231/T1230/T1229/T1228/T1227/T1226, `AUDIT.md` y `backend-erp/CHANGELOG.md` #131; no toca producto, tests, otros CHANGELOGs ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1232` (task-170) creó este plan, añadió «Actualización T1232» en
T1231/T1230/T1229/T1228/T1227/T1226, la fila T1232 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y `backend-erp/CHANGELOG.md` #131; **no tocó** producto, specs distintos del fix
autorizado, otros CHANGELOGs ni `docs/plans/recorrido-humano-desde-cero.md`; **no commiteó**. Run,
triage, reruns y gates de la redacción rellenos; cerrados por el root: BE `3847160e`, raíz
`14c2a32` y **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1232.log`), backend spec-only `a0613572` (fix +4/−1) + `CHANGELOG.md` #131 `3847160e`; pre-push BE **440 suites / 6.168 tests PASS** (205,28 s; `root-be-push-t1232-retry1.log`), origin y deploy en `3847160e`; `purchase-import-report-g2` PASS tras fix (rerun2/rerun3) y `partner-foreign-accounts` PASS (rerun1/rerun3) → **38/38 suites · 427/427 tests PASS**; `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `14c2a32`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **135/197 (68,5 %)**, 62 restantes.
