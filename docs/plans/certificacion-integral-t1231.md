# T1231 — Certificación integral: segunda unión E2E backend (contabilidad/fiscalidad, activos fijos, tesorería, seguridad/aislamiento y producción) — 34 suites sobre `erp_test`; sin cambios de producto; BE `d1b3e5c5`; FE `f8170f10`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1231` (task-168) ·
> **Estado: run 1 (final; 34 suites) CERRADO en verde — 34/34 suites PASS · 207/207 tests PASS.**
> **Base:** raíz `fd97d40` (cierre T1230); `backend-erp` `d1b3e5c5`; `erp-frontend` `f8170f10`
> (cierre T1230). **Hashes T1231:** BE `d1b3e5c5` (sin cambios) · FE `f8170f10` (sin cambios) ·
> raíz `9dd4ffa`.
> **Run 1 (final; 34 suites): 34/34 suites PASS · 207/207 tests PASS** (1.308,174 s de Jest = 21m48,2s;
> pared 04:37:44–04:59:33 = 1.309,3 s = 21m49,3s; `Test Suites: 34 passed, 34 total`; `Tests: 207
> passed, 207 total`; 0 failed · 0 skipped/pending · 0 todo; `JEST_EXIT=0`; **sin reruns ni triage**;
> `erp_test` canónica al cierre: `prepare` final `EXIT=0`, 140/140 migraciones aplicadas, 0 sesiones
> ajenas; puertos 3000/4200 libres y ningún proceso Jest/Playwright/E2E residual).
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario. **Cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1231.log`; sin commit FE/BE en esta ronda: no hay Karma/bundle nuevos; `erp_test` canónica: `prepare` final EXIT 0, 140/140 migraciones, 0 sesiones ajenas), backend **34/34 suites y 207/207 tests PASS** (Jest 1.308,174 s = 21m48,2s; pared 1.309,3 s; 0 failed/pending; sin reruns; `t1231-backend-union-run1.log/.json`): contabilidad/fiscalidad 13/90, activos 2/7, tesorería 5/15, seguridad/aislamiento 8/35, producción 6/60; `erp_test` canónica al cierre; **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), raíz `9dd4ffa`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; cobertura uniones T1218+T1231 **97/197 suites (49,2 %)**.
>
> **Qué es.** Segunda unión E2E backend sobre `erp_test`, continuación de la primera unión de T1218
> ([`docs/plans/certificacion-integral-t1218.md`](certificacion-integral-t1218.md) §8: **63 suites /
> 599 tests PASS**, 53m42s con rerun). T1218 cubrió ventas, POS, compras locales e importación,
> inventario/costos, contabilidad general, inmutabilidad, seguridad y documentos; de las **134**
> suites que no entraron entonces, T1231 ejecuta ahora **34** en cinco bloques: **contabilidad/
> fiscalidad (13)**, **activos fijos (2)**, **tesorería (5)**, **seguridad/aislamiento (8)** y
> **producción (6)**. La ronda es **corrida + documentación**: no cambia producto, tests ni specs
> (`backend-erp` `d1b3e5c5`; `erp-frontend` `f8170f10`), no abre CHANGELOG (§2.3) y no re-despliega
> on-prem ni Railway. **Resultado: 34/34 suites PASS · 207/207 tests PASS**, sin reruns ni triage.
>
> **Las 34 suites (por bloque):**
> - **Contabilidad/fiscalidad (13):** `iue`, `rc-iva`, `exchange-rate-adjustments`,
>   `exchange-rate-remediation`, `exchange-rate-window`, `document-exchange-rate`,
>   `inventory-exchange-rate`, `t816-adjustment-account-nature`, `line-account-override`,
>   `cost-centers`, `cost-center-reports`, `line-distribution-rules`, `dimension-automation`.
> - **Activos fijos (2):** `fixed-asset-acquisition`, `fixed-asset-disposal`.
> - **Tesorería (5):** `bank-reconciliation`, `bank-statements`, `payment-concurrency`,
>   `payment-list-filters`, `payment-list-branch-filter`.
> - **Seguridad/aislamiento (8):** `security-credentials-policy`, `security-lockout`,
>   `security-session-revocation`, `security-superadmin-auth`, `tenant-isolation`,
>   `tenant-isolation-api`, `auth-effective-permissions`, `auth-session`.
> - **Producción (6):** `production-orders`, `production-issues`, `production-receipts`,
>   `production-tracking`, `production-close`, `production-masters`.
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1218.md` (diseño y **§8**,
> en especial §8.1/§8.3 backend y §8.6), `docs/plans/certificacion-integral-t1230.md`,
> `AUDIT.md` (filas T1218 y T1230), `t1218-backend-e2e-min-informe.md`,
> `t1218-backend-min-list.json`, `t1218-backend-min-files.txt`, los 34
> `backend-erp/test/*.e2e-spec.ts` (títulos y recuento estático de `it`), `git status`/`git log` de
> los tres repos, y del run T1231: `t1231-backend-union-run1.log`/`.json`/`.meta`,
> `t1231-backend-union-suites.csv`, `t1231-backend-union-informe.md`,
> `t1231-backend-union-prepare.log` y `t1231-backend-union-prepare-final.log`. Las cifras salen de
> esos logs/informe; lo no medido queda como límite.

> **Actualización T1232 (2026-12-23) — ver [`certificacion-integral-t1232.md`](certificacion-integral-t1232.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1232 es una **corrida
> de certificación con triage**: la **tercera unión E2E backend** sobre `erp_test`, con **38 suites**
> de las 100 que quedaban fuera de T1218 (63/599) y T1231 (34/207) — POS avanzado (14), multimoneda/
> compras/importación (14) y documentos/ventas (10). **Run 1 (final; 38 suites): 36/38 suites PASS ·
> 425/427 tests PASS** (2 fallos: `purchase-import-report-g2`, spec vieja T1211 vs T1217 → fix mínimo
> de spec +4/−1, commit `a0613572`; `partner-foreign-accounts`, 4/4 tests PASS pero timeout de 30 s
> del hook `afterAll`, flake); **3 reruns PASS** (2 suites / 6 tests; 220,277 s de Jest el rerun3) →
> **final consolidado: 38/38 suites PASS · 427/427 tests PASS**. Con T1218, T1231 y T1232, **135 de
> 197 `e2e-spec`** quedan cubiertos en unión (63 + 34 + 38, disjuntas; 68,5 %) y **62** pendientes.
> **Sin cambios de producto**: BE base `d1b3e5c5` + fix de spec `a0613572` (test-only; HEAD final
> `3847160e`), FE `f8170f10`; **CHANGELOG BE #131** (FE sin CHANGELOG); on-prem **b.50/b.51**
> sin re-despliegue (verificado T1225); **Railway diferido**; raíz `14c2a32`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1232.log`), backend spec-only `a0613572` (fix +4/−1) + `CHANGELOG.md` #131 `3847160e`; pre-push BE **440 suites / 6.168 tests PASS** (205,28 s; `root-be-push-t1232-retry1.log`), origin y deploy en `3847160e`; `purchase-import-report-g2` PASS tras fix (rerun2/rerun3) y `partner-foreign-accounts` PASS (rerun1/rerun3) → **38/38 suites · 427/427 tests PASS**; `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `14c2a32`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **135/197 (68,5 %)**, 62 restantes.; `e2e-spec` **197**; Playwright **196** specs; from-zero **22
> tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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


---

## 0. Resumen ejecutivo

**T1231 es la segunda unión E2E backend: 34 suites / 207 tests sobre `erp_test` en cinco bloques que
la primera unión (T1218) no cubrió —contabilidad/fiscalidad, activos fijos, tesorería,
seguridad/aislamiento y producción—, y cerró en verde: 34/34 suites PASS · 207/207 tests PASS, sin
tocar una línea de producto ni de tests.** T1218 (§8) corrió una unión de **63 suites / 599 tests**
(10 mínimos + 4 extras) y cerró en verde con un único FAIL de spec corregido y re-corrido; la suite
completa de **197 `e2e-spec`** siguió sin correrse y quedó declarada como pendiente en T1219–T1230
(§4, P1). T1231 da el siguiente paso: ejecutó las **34 suites** de esos cinco dominios en una sola
invocación de Jest, con `prepare` de `erp_test` al inicio y al final:

- **34/34 suites PASS · 207/207 tests PASS**; 0 failed · 0 skipped/pending · 0 todo. **`JEST_EXIT=0`**.
- **Jest 1.308,174 s (21m48,2s)**; pared del job **04:37:44–04:59:33 = 1.309,3 s (21m49,3s)**; la
  suma de duraciones por suite que reporta el JSON es 1.275,628 s (Jest añade arranque/cierre).
- **Sin reruns ni triage:** ninguna suite ni test falló; no se tocó producto, specs ni configuración.
- **`erp_test` canónica al cierre:** `prepare` inicial **EXIT 0** (16,8 s) y final **EXIT 0** (12,3 s);
  esquema en sync, **140/140** migraciones aplicadas, 0 sin terminar/rolled-back, 0 sesiones ajenas;
  puertos 3000/4200 libres y sin procesos Jest/Playwright/E2E residuales.
- **Cobertura:** con T1218, **97 de 197 `e2e-spec`** cubiertos en unión (63 + 34, disjuntas; 49,2 %) y
  **100** pendientes. T1231 **no** es la suite completa.

**En una frase:** T1231 corre la segunda unión E2E backend —**34 suites / 207 tests** de
contabilidad/fiscalidad (13/90), activos fijos (2/7), tesorería (5/15), seguridad/aislamiento (8/35)
y producción (6/60)— y la cierra en verde (**34/34 suites PASS · 207/207 tests PASS**; 21m48,2s de
Jest; `EXIT=0`; sin reruns ni triage), **sin tocar producto ni tests**: BE `d1b3e5c5`, FE `f8170f10`,
on-prem **b.50/b.51** sin re-despliegue, Railway diferido; con T1218, **97 de 197 `e2e-spec`**
cubiertos en unión y **100** pendientes.

| Frente T1231 | Movimiento | Estado |
|---|---|---|
| **Contabilidad/fiscalidad — 13 suites** | `iue`, `rc-iva`, `exchange-rate-adjustments`, `exchange-rate-remediation`, `exchange-rate-window`, `document-exchange-rate`, `inventory-exchange-rate`, `t816-adjustment-account-nature`, `line-account-override`, `cost-centers`, `cost-center-reports`, `line-distribution-rules`, `dimension-automation` | **13/13 PASS · 90/90 tests PASS** (524,066 s Σ) |
| **Activos fijos — 2 suites** | `fixed-asset-acquisition`, `fixed-asset-disposal` | **2/2 PASS · 7/7 tests PASS** (77,630 s Σ) |
| **Tesorería — 5 suites** | `bank-reconciliation`, `bank-statements`, `payment-concurrency`, `payment-list-filters`, `payment-list-branch-filter` | **5/5 PASS · 15/15 tests PASS** (178,160 s Σ) |
| **Seguridad/aislamiento — 8 suites** | `security-credentials-policy`, `security-lockout`, `security-session-revocation`, `security-superadmin-auth`, `tenant-isolation`, `tenant-isolation-api`, `auth-effective-permissions`, `auth-session` | **8/8 PASS · 35/35 tests PASS** (234,638 s Σ) |
| **Producción — 6 suites** | `production-orders`, `production-issues`, `production-receipts`, `production-tracking`, `production-close`, `production-masters` | **6/6 PASS · 60/60 tests PASS** (261,134 s Σ) |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE sin cambios** `d1b3e5c5`; **FE sin cambios** `f8170f10`; on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE/FE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

---

## 1. Objetivo y alcance

**Objetivo.** Ampliar la cobertura E2E backend de la certificación integral de T1218 ejecutando las
**34 suites** que quedaron fuera de su unión (63 suites / 599 tests; 197 `e2e-spec` en el repo al
cierre T1230), agrupadas en los cinco dominios que T1218 no recorrió: **contabilidad/fiscalidad,
activos fijos, tesorería, seguridad/aislamiento y producción**. En concreto, T1231:

1. **Correr las 34 suites** en una sola invocación de Jest E2E sobre `erp_test`, con
   `npm run test:e2e:prepare` al inicio y al final, y registrar PASS/FAIL y tiempo por suite, totales
   de suites/tests/tiempo, reruns y triage, y estado final de `erp_test`.
2. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1231) y en los bloques
   «Actualización T1231» de T1225–T1230, con la evidencia en `%TEMP%\purchase-audit-fase2\t1231-*`.
3. **Declarar los límites con honestidad**: no es la suite completa de 197 `e2e-spec`; con T1218 y
   T1231 quedan **97 de 197** suites cubiertas en unión (63 + 34, disjuntas; 49,2 %) y **100**
   pendientes. No es from-zero, no es Playwright, no toca `erp_db` ni `erp_uat2` ni on-prem.
4. **No cambiar producto ni tests**: `backend-erp` queda en `d1b3e5c5` y `erp-frontend` en
   `f8170f10`; sin commits/push BE/FE; **sin CHANGELOG nuevo** (convención de una corrida sin
   cambios, §2.3); on-prem **b.50/b.51** sin re-despliegue; Railway diferido.
5. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright **196** specs; from-zero
   **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; actualizar
   `AUDIT.md` (fila T1231) y T1230/T1229/T1228/T1227/T1226/T1225 con bloque «Actualización T1231»;
   `AGENTS.md`/declaraciones sólo si alguna cifra cambia; `docs/plans/recorrido-humano-desde-cero.md`
   **no se toca**.

**Alcance exacto — las 34 suites y su encuadre.** Todas viven en `backend-erp/test/*.e2e-spec.ts` y
jalan sobre `erp_test` (cada suite crea y limpia su tenant). La lista ejecutada, en orden de
`--runTestsByPath` (13 + 2 + 5 + 8 + 6), es la de §2.2; los títulos de `describe` que se leyeron para
encuadrarlas son:

| Bloque | Suites (tests ejecutados) | Qué afirman (título del `describe`) |
|---|---|---|
| Contabilidad/fiscalidad (13) | `iue` (3), `rc-iva` (4), `exchange-rate-adjustments` (3), `exchange-rate-remediation` (6), `exchange-rate-window` (1), `document-exchange-rate` (10), `inventory-exchange-rate` (14), `t816-adjustment-account-nature` (2), `line-account-override` (14), `cost-centers` (8), `cost-center-reports` (7), `line-distribution-rules` (7), `dimension-automation` (11) | IUE y RC-IVA; ajuste y remediación de diferencia de cambio; ventana de tasas; tasa del documento en venta e inventario; naturaleza de cuenta del ajuste de inventario; cuenta capturada por línea; centros de costo (maestro, reparto y reportes); automatización de dimensiones |
| Activos fijos (2) | `fixed-asset-acquisition` (1), `fixed-asset-disposal` (6) | Alta de activo fijo con contrapartida; borrado de activo con asientos sin romper contabilidad ni categoría |
| Tesorería (5) | `bank-reconciliation` (3), `bank-statements` (5), `payment-concurrency` (1), `payment-list-filters` (3), `payment-list-branch-filter` (3) | Conciliación y extractos bancarios; concurrencia de cobros/pagos; filtros «Tipo»/«Método» y de Sucursal en cobros y pagos |
| Seguridad/aislamiento (8) | `security-credentials-policy` (6), `security-lockout` (5), `security-session-revocation` (7), `security-superadmin-auth` (2), `tenant-isolation` (3), `tenant-isolation-api` (3), `auth-effective-permissions` (4), `auth-session` (5) | Política de credenciales; bloqueo por intentos; revocación de sesiones y rol vigente; login/payload/rate limit de superadmin; aislamiento por tenant (extensión y API); unión efectiva de permisos y catálogo; fail-closed de sesión |
| Producción (6) | `production-orders` (18), `production-issues` (9), `production-receipts` (11), `production-tracking` (5), `production-close` (6), `production-masters` (11) | Órdenes, consumos, recepciones, seguimiento por lote, cierre y maestros de producción |

*(Tests = los `it` ejecutados; suman 90 + 7 + 15 + 35 + 60 = **207**, y coinciden con el recuento
estático de los 34 ficheros. El orden real de ejecución y los tiempos por suite están en §3.1.)*

**No es objetivo de T1231:** tocar producto, tests ni specs; re-desplegar on-prem (sin cambios de
producto queda en **b.50/b.51**, verificado en T1225); reintentar Railway (diferido por el usuario);
correr las **100** suites restantes, la suite completa de 197 `e2e-spec`, el from-zero, el Playwright
funcional completo ni el pre-push (lo hace el root); abrir CHANGELOG; editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

---

## 2. Cambios T1231

### 2.1 Sin cambios de producto, tests ni specs

- `backend-erp` queda en **`d1b3e5c5`** y `erp-frontend` en **`f8170f10`** (cierre T1230); no hay
  commits, ni diffs de producto/tests/specs, ni push BE/FE en T1231.
- El único cambio de la ronda en el repo raíz es documental: este plan, la fila T1231 de `AUDIT.md`
  y los bloques «Actualización T1231» de T1225–T1230.
- **On-prem** sigue en **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**;
  UAT `erp_uat2` no re-verificada. `erp_db` no se toca.

### 2.2 Diseño de la corrida (segunda unión E2E backend)

- **Verificación previa:** `backend-erp` limpio en `main` @ `d1b3e5c5`; puertos **3000/4200** sin
  listeners; sin procesos Jest/Playwright/E2E en curso; `erp_test` con 0 sesiones ajenas y
  `_prisma_migrations` 140/140 aplicadas (0 sin terminar, 0 rolled-back) ⇒ `pending=0`.
- **`prepare` inicial** (`t1231-backend-union-prepare.log`, 16,8 s): `npm run test:e2e:prepare` →
  **EXIT 0**; `The database is already in sync with the Prisma schema.`; **140 migraciones** al día.
  Sin `db:recreate`, sin reset, sin seed: cada suite crea y limpia su tenant.
- **Invocación única de Jest** (secuencial; `maxWorkers: 1` de `test/jest-e2e.json`):
  `node --experimental-vm-modules --max-old-space-size=6144 node_modules/jest/bin/jest.js --config
  ./test/jest-e2e.json --runTestsByPath <34 ficheros> --json --outputFile=<t1231-backend-union-run1.json>`
  → `t1231-backend-union-run1.log` + `.json` + `.meta`. El orden de `--runTestsByPath` es el de §1
  (contabilidad/fiscalidad → activos → tesorería → seguridad/aislamiento → producción); el orden
  real de ejecución lo reordenaron `maxWorkers: 1` y la caché de duraciones de Jest (§3.1).
- **`prepare` final** (`t1231-backend-union-prepare-final.log`, 12,3 s): `npm run test:e2e:prepare`
  → **EXIT 0**; BD en sync; **140 migraciones** al día; `_prisma_migrations` 140/140 aplicadas, 0
  unfinished, 0 rolled-back; 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
- **Node:** el `node.exe` del runtime antepuesto al `PATH` (`…\dependencies\node\bin`) mide
  **v24.22.3**, no v24.21.0 (que es el `.nvmrc`); `C:\Program Files\nodejs` es v24.14.0. Jest/npm se
  ejecutaron con el binario del runtime (**v24.22.3**). Desviación de versión declarada, no fallo
  (informe §2/§8; §6).
- **Sin concurrencia:** no corre ninguna otra suite E2E del backend a la vez (regla 1 de AGENTS.md);
  no se levanta el backend de desarrollo ni Playwright.

### 2.3 CHANGELOG — no se toca (convención confirmada)

Una corrida de certificación **sin cambios de producto ni de specs** no abre CHANGELOG. En T1218 sí
hubo CHANGELOG (BE **#127** y FE **#141**) porque la ronda incluyó un **fix de producto**
(`pos.service.ts`: `branchId` de los cobros del POS) y **3 specs FE corregidos**; el bloque de unión
E2E en sí no generó entrada. En T1230 sólo se abrió **#153** porque el spec nuevo es un cambio de
tests. T1231 no cambia ni producto ni tests: **no hay entrada nueva en CHANGELOG BE ni FE**, y no se
toca `erp-frontend/CHANGELOG.md` ni `backend-erp/CHANGELOG.md`. El registro de la ronda es este
plan, `AUDIT.md` y los bloques de T1225–T1230.

### 2.4 On-prem y Railway

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue (health 200 y conteos
  idénticos verificados en T1225; demo b.50 632 s, TLS b.51 181 s).
- **UAT `erp_uat2`:** no re-verificada en T1231.
- **Railway:** diferido por decisión del usuario; backend productivo sigue sin verificar.

---

## 3. Resultados medidos

### 3.1 Run 1 (final; 34 suites) — CERRADO: 34/34 suites PASS · 207/207 tests PASS

**Invocación única** (`t1231-backend-union-run1.log`/`.json`/`.meta`; 34 suites; Node **v24.22.3**;
inicio **04:37:44**, fin **04:59:33** local; **1.308,174 s de Jest = 21m48,2s**; pared del job
**1.309,3 s = 21m49,3s**; `Test Suites: 34 passed, 34 total`; `Tests: 207 passed, 207 total`;
`Snapshots: 0 total`; `JEST_EXIT=0`; 0 failed · 0 skipped/pending · 0 todo; **sin reruns ni
triage**; `erp_test` canónica al cierre: `prepare` final `EXIT=0`, 140/140 migraciones, 0 sesiones
ajenas; puertos 3000/4200 libres y ningún proceso Jest/Playwright/E2E residual).

| Dominio | Suites | Tests | Resultado | Σ duraciones por suite (s) |
|---|---:|---:|---|---:|
| Contabilidad / fiscalidad | 13 | 90 | **13/13 PASS · 90/90 PASS** | 524,066 |
| Activos fijos | 2 | 7 | **2/2 PASS · 7/7 PASS** | 77,630 |
| Tesorería | 5 | 15 | **5/5 PASS · 15/15 PASS** | 178,160 |
| Seguridad / aislamiento | 8 | 35 | **8/8 PASS · 35/35 PASS** | 234,638 |
| Producción | 6 | 60 | **6/6 PASS · 60/60 PASS** | 261,134 |
| **Total** | **34** | **207** | **34/34 PASS · 207/207 PASS** | **1.275,628** |

Comprobación aritmética: 90 + 7 + 15 + 35 + 60 = **207**; 13 + 2 + 5 + 8 + 6 = **34**; la suma de
duraciones por suite es 1.275,628 s y Jest añade arranque/cierre hasta 1.308,174 s.

**PASS/FAIL y tiempo por suite (orden real de ejecución; todas PASS):**

| # | Suite | Dominio | Tests | Resultado | Tiempo (s) | Inicio–Fin |
|---:|---|---|---:|---|---:|---|
| 1 | `dimension-automation` | Contab./fiscalidad | 11 | **PASS** | 59,393 | 04:37:46–04:38:45 |
| 2 | `inventory-exchange-rate` | Contab./fiscalidad | 14 | **PASS** | 51,676 | 04:38:47–04:39:38 |
| 3 | `exchange-rate-remediation` | Contab./fiscalidad | 6 | **PASS** | 45,872 | 04:39:40–04:40:25 |
| 4 | `line-account-override` | Contab./fiscalidad | 14 | **PASS** | 46,414 | 04:40:26–04:41:13 |
| 5 | `bank-statements` | Tesorería | 5 | **PASS** | 43,437 | 04:41:14–04:41:58 |
| 6 | `exchange-rate-adjustments` | Contab./fiscalidad | 3 | **PASS** | 44,249 | 04:41:59–04:42:43 |
| 7 | `t816-adjustment-account-nature` | Contab./fiscalidad | 2 | **PASS** | 41,814 | 04:42:44–04:43:26 |
| 8 | `bank-reconciliation` | Tesorería | 3 | **PASS** | 35,012 | 04:43:27–04:44:02 |
| 9 | `production-issues` | Producción | 9 | **PASS** | 40,828 | 04:44:03–04:44:44 |
| 10 | `production-receipts` | Producción | 11 | **PASS** | 45,951 | 04:44:45–04:45:31 |
| 11 | `production-orders` | Producción | 18 | **PASS** | 45,145 | 04:45:32–04:46:17 |
| 12 | `production-tracking` | Producción | 5 | **PASS** | 45,994 | 04:46:18–04:47:04 |
| 13 | `production-close` | Producción | 6 | **PASS** | 45,544 | 04:47:05–04:47:51 |
| 14 | `fixed-asset-acquisition` | Activos fijos | 1 | **PASS** | 41,949 | 04:47:52–04:48:34 |
| 15 | `production-masters` | Producción | 11 | **PASS** | 37,672 | 04:48:35–04:49:12 |
| 16 | `fixed-asset-disposal` | Activos fijos | 6 | **PASS** | 35,681 | 04:49:13–04:49:49 |
| 17 | `tenant-isolation-api` | Seguridad/aislamiento | 3 | **PASS** | 40,725 | 04:49:50–04:50:30 |
| 18 | `payment-concurrency` | Tesorería | 1 | **PASS** | 31,740 | 04:50:31–04:51:03 |
| 19 | `security-credentials-policy` | Seguridad/aislamiento | 6 | **PASS** | 29,913 | 04:51:04–04:51:34 |
| 20 | `document-exchange-rate` | Contab./fiscalidad | 10 | **PASS** | 36,739 | 04:51:34–04:52:11 |
| 21 | `payment-list-filters` | Tesorería | 3 | **PASS** | 34,035 | 04:52:12–04:52:46 |
| 22 | `payment-list-branch-filter` | Tesorería | 3 | **PASS** | 33,936 | 04:52:47–04:53:21 |
| 23 | `auth-session` | Seguridad/aislamiento | 5 | **PASS** | 29,182 | 04:53:22–04:53:51 |
| 24 | `auth-effective-permissions` | Seguridad/aislamiento | 4 | **PASS** | 28,147 | 04:53:52–04:54:20 |
| 25 | `cost-centers` | Contab./fiscalidad | 8 | **PASS** | 32,510 | 04:54:21–04:54:53 |
| 26 | `rc-iva` | Contab./fiscalidad | 4 | **PASS** | 31,672 | 04:54:54–04:55:26 |
| 27 | `line-distribution-rules` | Contab./fiscalidad | 7 | **PASS** | 34,093 | 04:55:26–04:56:00 |
| 28 | `cost-center-reports` | Contab./fiscalidad | 7 | **PASS** | 33,586 | 04:56:01–04:56:35 |
| 29 | `iue` | Contab./fiscalidad | 3 | **PASS** | 35,484 | 04:56:36–04:57:11 |
| 30 | `security-session-revocation` | Seguridad/aislamiento | 7 | **PASS** | 31,741 | 04:57:12–04:57:44 |
| 31 | `exchange-rate-window` | Contab./fiscalidad | 1 | **PASS** | 30,564 | 04:57:45–04:58:15 |
| 32 | `security-lockout` | Seguridad/aislamiento | 5 | **PASS** | 27,673 | 04:58:16–04:58:44 |
| 33 | `security-superadmin-auth` | Seguridad/aislamiento | 2 | **PASS** | 25,388 | 04:58:44–04:59:10 |
| 34 | `tenant-isolation` | Seguridad/aislamiento | 3 | **PASS** | 21,869 | 04:59:11–04:59:32 |

**Sin FAIL, sin pendientes:** el log tiene **34 líneas `PASS` y 0 `FAIL`**; sin marcadores de worker
caído, `open handles`, `Jest did not exit`, `UnhandledPromiseRejection` ni suite que no arranque
(`t1231-backend-union-informe.md` §6). La lista se ejecutó completa: las 34 suites propuestas
existían y corrieron; ninguna se excluyó ni se añadió fuera de lista.

### 3.2 Reruns y triage — sin reruns ni triage

**Reruns: 0.** Ninguna suite ni test falló; 0 skipped/pending; no hubo que relanzar nada. **Triage:
no aplica.** No se modificó ningún fichero de producto, spec ni configuración. **Antecedentes:** sin
run previo: run 1 es el primer y único run de T1231 y cerró en verde sin correcciones.
**Desviación de entorno declarada:** el `node.exe` del runtime indicado mide **v24.22.3** (no
v24.21.0, que es el `.nvmrc`; `C:\Program Files\nodejs` es v24.14.0); Jest/npm corrieron con el
binario del runtime v24.22.3 — desviación de versión, no fallo (informe §2/§8; §6).

### 3.3 Cobertura de las dos uniones backend

| Unión | Suites | Tests | Tiempo | Resultado |
|---|---|---|---|---|
| **T1218** (primera; `t1218-backend-e2e-min-informe.md`) | 63 (10 mínimos + 4 extras; `t1218-backend-min-list.json`) | 599 | 3.222,1 s = 53m42s (3.179,5 + 42,6 del rerun) | **63/63 suites PASS · 599/599 tests PASS** (bloque 62/63 con 3 FAIL de spec → F4 corregido y re-corrido 4/4 PASS) |
| **T1231** (segunda; este plan §3.1) | 34 | 207 | 1.308,174 s = 21m48,2s (pared 1.309,3 s; Σ suites 1.275,628 s) | **34/34 suites PASS · 207/207 tests PASS** (0 failed/pending; sin reruns ni triage) |
| **Total uniones (disjuntas)** | **97 de 197 `e2e-spec`** (49,2 %) | **806** (599 + 207) | 4.530,274 s ≈ 75m30s | **97/97 suites PASS · 806/806 tests PASS** en las dos uniones |
| **Restantes sin unión** | **100 de 197 `e2e-spec`** (50,8 %) | — | — | — |

Comprobación de disjunción: la lista de T1218 (`t1218-backend-min-list.json`, 63 nombres) y la de
T1231 (34 nombres) **no comparten ninguno**; 63 + 34 = 97; `backend-erp/test/*.e2e-spec.ts` = **197**
(conteo directo, 2026-12-23) → de las **134** que no estaban en T1218, T1231 corre **34** y quedan
**100** suites fuera de ambas uniones (p. ej. `account-master-validation`, `bulk-import`,
`commission-flows`, `credit-policy`, `foreign-currency`, `landed-cost-preview`,
`onboarding-tenant-vacio`, `migrations-history`…). T1231 **no** es la suite completa.

### 3.4 Recuento de suites y cobertura

| Concepto | Valor | Fuente |
|---|---|---|
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios) | conteo directo, 2026-12-23 |
| `erp-frontend/e2e/**/*.spec.ts` | **196** specs (sin cambios) | conteo directo, 2026-12-23 |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (sin cambios; no se toca) | recuento T1230 |
| Unión E2E backend T1218 | 63 suites · 599 tests · 63/63 PASS · 53m42s con rerun | `t1218-backend-e2e-min-informe.md` |
| Unión E2E backend T1231 | **34 suites · 207 tests · 34/34 PASS · 21m48,2s** | este plan §3.1; `t1231-backend-union-informe.md` |
| Suites cubiertas por T1218 + T1231 | **97 / 197** (49,2 %); 806 tests en las dos uniones | §3.3 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1231-agents-figures.log` |
| Planes actualizados | T1230, T1229, T1228, T1227, T1226 y T1225 («Actualización T1231»); este plan | este repo |

### 3.5 Gates de la documentación T1231

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4367 ficheros (raíz 381 + backend-erp 1774 + erp-frontend 2212); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas`. Nota: el plan T1231 nuevo está untracked al medir ⇒ no entra en `git ls-files` de encoding; se mide aparte con R1/R2 | `docs-t1231-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **8 entradas**: plan T1231 (completo), fila T1231 de `AUDIT.md`, añadidos de T1230/T1229/T1228/T1227/T1226/T1225; `TOTAL entradas=8 con R1/R2=0` | `docs-t1231-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `VEREDICTO: VERDE` | `docs-t1231-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs) | `docs-t1231-diff-check.log` |

---

## 4. Qué sigue

> **Actualización T1232 (2026-12-23) — ver [`certificacion-integral-t1232.md`](certificacion-integral-t1232.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1232 no toca producto:
> corre la **tercera unión E2E backend** —38 suites de POS avanzado (14), multimoneda/compras/
> importación (14) y documentos/ventas (10), de las 100 que quedaban tras T1218 y T1231— sobre
> `erp_test`, con `prepare` al inicio y al final. **Run 1: 36/38 suites PASS · 425/427 tests PASS**
> (2 fallos triados: spec vieja `purchase-import-report-g2` → fix mínimo de spec +4/−1, commit
> `a0613572`; `partner-foreign-accounts` → timeout de 30 s del hook `afterAll`, flake); **3 reruns
> PASS** → **final consolidado 38/38 suites PASS · 427/427 tests PASS**. Con T1218 + T1231 + T1232,
> **135 de 197 `e2e-spec`** cubiertos en unión (disjuntas; 68,5 %) y **62** pendientes: el P1 de
> «suite backend completa» **no se cierra**, se reduce. **Sin cambios de producto** (sólo test): BE
> base `d1b3e5c5` + fix de spec `a0613572` (HEAD final `3847160e`), FE `f8170f10`;
> **CHANGELOG BE #131** (FE sin CHANGELOG); on-prem **b.50/b.51** sin re-despliegue (verificado
> T1225); **Railway diferido**; raíz `14c2a32`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1232.log`), backend spec-only `a0613572` (fix +4/−1) + `CHANGELOG.md` #131 `3847160e`; pre-push BE **440 suites / 6.168 tests PASS** (205,28 s; `root-be-push-t1232-retry1.log`), origin y deploy en `3847160e`; `purchase-import-report-g2` PASS tras fix (rerun2/rerun3) y `partner-foreign-accounts` PASS (rerun1/rerun3) → **38/38 suites · 427/427 tests PASS**; `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `14c2a32`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **135/197 (68,5 %)**, 62 restantes.; `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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


**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run 1 (final; 34 suites) de la segunda unión E2E backend — CERRADO: 34/34 suites PASS · 207/207
   tests PASS.** Una invocación única de Jest (`t1231-backend-union-run1.log`/`.json`/`.meta`; Node
   **v24.22.3**; 04:37:44–04:59:33 local; **1.308,174 s de Jest = 21m48,2s**; pared **1.309,3 s =
   21m49,3s**; `Test Suites: 34 passed, 34 total`; `Tests: 207 passed, 207 total`; `Snapshots: 0
   total`; `JEST_EXIT=0`; 0 failed · 0 skipped/pending · 0 todo): **34/34 suites PASS · 207/207 tests
   PASS**, por dominio: contabilidad/fiscalidad **13/13 · 90/90**, activos fijos **2/2 · 7/7**,
   tesorería **5/5 · 15/15**, seguridad/aislamiento **8/8 · 35/35**, producción **6/6 · 60/60**.
   **Sin reruns ni triage** (0 suites fallidas); no se tocó producto, specs ni configuración.
   **`erp_test` canónica al cierre:** `prepare` inicial 04:37:13–04:37:29 **EXIT 0** (16,8 s) y
   final 04:59:51–05:00:03 **EXIT 0** (12,3 s); 140 migraciones; 140/140 aplicadas; 0
   unfinished/rolled-back; 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
   **Ventana total:** 04:35:29–05:00:03 ≈ 24m34s (incluye verificación, `prepare` inicial, 21m49s de
   Jest y `prepare` final).
2. **Hashes y cierre — CERRADOS por root:** raíz `9dd4ffa`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1231.log`; sin commit FE/BE en esta ronda: no hay Karma/bundle nuevos; `erp_test` canónica: `prepare` final EXIT 0, 140/140 migraciones, 0 sesiones ajenas), backend **34/34 suites y 207/207 tests PASS** (Jest 1.308,174 s = 21m48,2s; pared 1.309,3 s; 0 failed/pending; sin reruns; `t1231-backend-union-run1.log/.json`): contabilidad/fiscalidad 13/90, activos 2/7, tesorería 5/15, seguridad/aislamiento 8/35, producción 6/60; `erp_test` canónica al cierre; **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), raíz `9dd4ffa`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; cobertura uniones T1218+T1231 **97/197 suites (49,2 %)**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Suite backend completa (197 `e2e-spec`):** tras T1218 (63) + T1231 (34) quedan **100 suites**
   sin correr en unión; T1231 no cierra el hueco, lo reduce. Próxima unión: las 100 restantes
   (onboarding/maestros, importación masiva, comisiones, crédito, moneda extranjera, landed-cost
   preview, migraciones, concurrencia…).
6. **From-zero:** sigue en 22 tests (M0–M21); límites declarados en T1218/T1226/T1229/T1230 (M7b–M13
   por API; `trackingType` no configurado en M7 → I02; UI M0–M7).
7. **Playwright funcional completo y gate funcional:** no corridos en T1231 (el root corre lo que
   corresponda; la ronda es backend E2E).
8. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1230 §4): inmutabilidad criptográfica,
   `erp_db` con drift y no certificable, `audit:line-accounts`/`audit:copiar-a:check` preexistentes,
   T05–T11 NA en from-zero, hardware/pasarelas/banco online/migración real fuera del alcance.

**P2 — cuando se retome:**

9. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
   `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
10. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1231 (a tener en cuenta al seguir):**

- **(a) La segunda unión cerró en verde y sin cambios:** 34/34 suites PASS · 207/207 tests PASS, 0
  failed · 0 pending · 0 todo; `JEST_EXIT=0`; sin reruns ni triage; `backend-erp` `d1b3e5c5` y
  `erp-frontend` `f8170f10` intactos. Ninguno de estos 34 dominios destapó defecto de producto, spec
  viejo ni flake en esta corrida.
- **(b) El orden real de ejecución no es el de `--runTestsByPath`:** `maxWorkers: 1` y la caché de
  duraciones de Jest reordenaron la lista (empezó por `dimension-automation`, 59,393 s, y terminó por
  `tenant-isolation`, 21,869 s); los tiempos por suite se leen en el orden del JSON/CSV/informe §5
  (§3.1), no en el de la lista de §1.
- **(c) `erp_test` quedó canónica:** `prepare` inicial y final `EXIT 0`; 140 migraciones; 140/140
  aplicadas; 0 unfinished/rolled-back; 0 sesiones ajenas al inicio y al cierre; puertos 3000/4200
  libres; sin procesos Jest/Playwright/E2E remanentes. `erp_db` y `erp_uat2` no se tocaron.
- **(d) Node v24.22.3, no 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3; `.nvmrc` fija
  24.21.0 (no localizado en la máquina) y `C:\Program Files\nodejs` es v24.14.0. Jest/npm corrieron
  con el binario del runtime; se declara desviación de versión, no fallo.
- **(e) Cobertura real:** T1218 (63/599) + T1231 (34/207) = **97 de 197** `e2e-spec` (49,2 %) y **806
  tests** en las dos uniones; **100 suites** siguen sin unión. La suma de duraciones por suite de
  T1231 (1.275,628 s) es menor que el `Time` de Jest (1.308,174 s) por el arranque/cierre.
- **(f) Documental:** `AGENTS.md` y las declaraciones **no cambian** (`e2e-spec` 197; Playwright 196
  specs; from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30); **sin CHANGELOG
  nuevo** (convención T1218 confirmada, §2.3); este plan y los bloques de T1225–T1230 son la única
  escritura de la ronda.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-prepare.log` | `prepare` inicial (04:37:13–04:37:29, **EXIT 0**, 16,8 s): esquema en sync, **140 migraciones** al día |
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-prepare-final.log` | `prepare` final (04:59:51–05:00:03, **EXIT 0**, 12,3 s): BD en sync, **140 migraciones**; 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas |
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-run1.log` | Salida completa de Jest del **Run 1** (31 758 B): 34 líneas `PASS`, 0 `FAIL`; `Test Suites: 34 passed, 34 total`; `Tests: 207 passed, 207 total`; `Time: 1308.174 s` |
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-run1.json` | Resultado Jest (110 527 B): 34 suites, 207 tests, 0 failed/pending/todo; duraciones e inicio/fin por suite (usado para §3.1/§3.3) |
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-run1.meta` | `START=2026-12-23 04:37:44`, `END=2026-12-23 04:59:33`, `DURATION_S=1309.3`, `JEST_EXIT=0`, `SUITES=34`, `NODE=v24.22.3`, `JSON_EXISTS=True` |
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-suites.csv` | Tabla por suite derivada del JSON: `Suite`, `Status`, `Tests`, `Passed`, `Failed`, `DurationS`, `Start`, `End` (34 filas, todas `passed`) |
| `%TEMP%\purchase-audit-fase2\t1231-backend-union-informe.md` | Informe del run (`t1231-backend-union`, 9 787 B): comandos, totales por dominio, PASS/FAIL por suite en orden real, reruns/triage, estado final, límites |
| `%TEMP%\purchase-audit-fase2\t1218-backend-e2e-min-informe.md` y `t1218-backend-min-list.json` | Primera unión T1218: 63 suites / 599 tests; lista de 63 nombres usada para la disjunción (63 + 34 = 97) |
| `backend-erp/test/*.e2e-spec.ts` (197) | Las 34 suites ejecutadas y el resto del universo `e2e-spec` |
| `docs/plans/certificacion-integral-t1218.md` (§8) | Diseño y resultados de la primera unión y de la certificación T1218 |
| `AUDIT.md` (fila T1231) y este plan | Ledger y detalle de la ronda |
| `docs/plans/certificacion-integral-t1230.md`, T1229, T1228, T1227, T1226, T1225 | Planes actualizados con bloque «Actualización T1231» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1231 (22 tests; sin cambios) |
| `docs-t1231-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures`, `git diff --check` |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1231-*` y `%TEMP%\docs-t1231-*`; no
se commitea ningún temporal. La ronda no deja `e2e-cert-retain.config.ts` ni otro fichero en el árbol.

---

## 6. Límites honestos

- **BE y FE sin cambios:** T1231 es una corrida + documentación. `backend-erp` queda en `d1b3e5c5`;
  `erp-frontend` en `f8170f10`; no hay commits, push, ni CHANGELOG nuevo (§2.3). **On-prem** queda en
  **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**; UAT `erp_uat2` no
  re-verificada.
- **Alcance = 34 suites / 207 tests**, no la suite completa: T1218 (63/599) + T1231 (34/207) = **97
  de 197** `e2e-spec` (49,2 %) y **806 tests**; quedan **100** suites sin unión (§3.3). No es
  from-zero ni Playwright; no se corre el pre-push ni `ci:local` por esta redacción.
- **Run 1 (final; 34 suites): 34/34 suites PASS · 207/207 tests PASS** (Jest **1.308,174 s =
  21m48,2s**; pared **1.309,3 s = 21m49,3s**; `JEST_EXIT=0`; 0 failed · 0 skipped/pending · 0 todo;
  sin reruns ni triage). La lista se ejecutó completa: 34/34 suites propuestas existían y corrieron;
  ninguna se excluyó ni se añadió.
- **Node v24.22.3 frente a `.nvmrc` 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3 (no hay
  24.21.0 localizado; `C:\Program Files\nodejs` es v24.14.0). Jest/npm corrieron con el binario del
  runtime; desviación de versión declarada, no fallo (informe §2/§8).
- **Datos y entorno:** `erp_test` sincronizada con `prepare` al inicio y al final (**140
  migraciones**, 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas); cada suite crea y
  limpia su tenant; no se usa `erp_db` ni `erp_uat2`; no hay dos suites E2E del backend a la vez
  (regla 1 de AGENTS.md). La ventana total (04:35:29–05:00:03 ≈ 24m34s) incluye verificación,
  `prepare` inicial, 21m49s de Jest y `prepare` final.
- **Huecos previos que siguen abiertos:** 100 `e2e-spec` sin unión; from-zero con límites (M7b–M13
  por API, `trackingType` no configurado en M7 → I02); Playwright funcional completo no corrido;
  inmutabilidad criptográfica inexistente; `erp_db` con drift y no certificable;
  `audit:line-accounts` y `audit:copiar-a:check` preexistentes; hardware, pasarelas, banco online y
  migración real fuera de alcance.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; from-zero 22;
  `date-class-apariciones` 1768; `audit:agents-figures` 30/30), así que no se toca ni se añaden
  declaraciones. `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1231-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~Run / gates de la redacción~~ | **RESUELTO** en cabecera, §0, §1, §2.2, §3.1–§3.5, §4, §5, §6, §7; fila T1231 de `AUDIT.md`; bloques «Actualización T1231» de T1225–T1230 | **Run 1 (final; 34 suites): 34/34 suites PASS · 207/207 tests PASS** (1.308,174 s = 21m48,2s; pared 1.309,3 s; `JEST_EXIT=0`; 0 failed/pending; sin reruns ni triage; `erp_test` canónica al cierre: 140/140 migraciones). Gates de la redacción medidos (§3.5) |
| `9dd4ffa` | cabecera, §4 (P0 #2), §7; fila T1231 de `AUDIT.md`; bloques «Actualización T1231» | **Puesto**: commit raíz de T1231 (plan + AUDIT + bloques; commit D + cierre). BE `d1b3e5c5` y FE `f8170f10` son fijos |
| cierre verificado (root) | cabecera, §4 (P0 #2), §7; fila T1231 de `AUDIT.md`; bloques «Actualización T1231» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1231.log`; sin commit FE/BE en esta ronda: no hay Karma/bundle nuevos; `erp_test` canónica: `prepare` final EXIT 0, 140/140 migraciones, 0 sesiones ajenas), backend **34/34 suites y 207/207 tests PASS** (Jest 1.308,174 s = 21m48,2s; pared 1.309,3 s; 0 failed/pending; sin reruns; `t1231-backend-union-run1.log/.json`): contabilidad/fiscalidad 13/90, activos 2/7, tesorería 5/15, seguridad/aislamiento 8/35, producción 6/60; `erp_test` canónica al cierre; **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), raíz `9dd4ffa`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; cobertura uniones T1218+T1231 **97/197 suites (49,2 %)**. |
| `d1b3e5c5` | cabecera, §0, §1, §2.1, §4, §6, §7 | **Puesto**: `backend-erp` HEAD (sin cambios en T1231; origin = deploy) |
| `f8170f10` | cabecera, §0, §1, §2.1, §4, §6, §7 | **Puesto**: `erp-frontend` cierre T1230 (sin cambios en T1231; sin CHANGELOG FE nuevo) |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6, §7 | **Puesto**: on-prem sin re-despliegue (verificado en T1225) |
| Placeholder de la redacción | este plan | `docs-t1231` (task-168): redacción cerrada; actualizó T1230/T1229/T1228/T1227/T1226/T1225 y `AUDIT.md`; no tocó producto, tests, CHANGELOGs ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1231` (task-168) creó este plan, añadió «Actualización T1231» en
T1230/T1229/T1228/T1227/T1226/T1225 y la fila T1231 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados); **no tocó** producto, tests, CHANGELOGs ni
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. Run y gates de la redacción rellenos;
cerrados por el root: raíz `9dd4ffa` y cierre verificado (root): `ci:local` **13 pasos en verde** (`root-push-t1231.log`; sin commit FE/BE en esta ronda: no hay Karma/bundle nuevos; `erp_test` canónica: `prepare` final EXIT 0, 140/140 migraciones, 0 sesiones ajenas), backend **34/34 suites y 207/207 tests PASS** (Jest 1.308,174 s = 21m48,2s; pared 1.309,3 s; 0 failed/pending; sin reruns; `t1231-backend-union-run1.log/.json`): contabilidad/fiscalidad 13/90, activos 2/7, tesorería 5/15, seguridad/aislamiento 8/35, producción 6/60; `erp_test` canónica al cierre; **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), raíz `9dd4ffa`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; cobertura uniones T1218+T1231 **97/197 suites (49,2 %)**.
