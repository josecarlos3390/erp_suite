# T1234 — Certificación integral: quinta y última unión E2E backend (31 suites restantes → 197/197, 100 %); fix mínimo de spec en `account-master-validation` (test-only, autorizado); BE base `3847160e` → `733947e8`; FE `f8170f10`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1234` (task-174) ·
> **Estado: CERRADO con triage y fix de spec** — run 1: **30/31 suites PASS · 241/242 tests PASS**;
> 1 fallo triado (`account-master-validation`, spec vieja vs T1215 E10), fix mínimo **test-only** de
> spec autorizado por el lead (`+14/−15`) y **rerun1 aislado PASS 11/11** → final consolidado:
> **31/31 suites PASS · 242/242 tests PASS; cobertura 197/197 (100 %), 0 restantes.**
> **Base:** raíz `0a4d03a` (cierre T1233); `backend-erp` `3847160e` (cierre T1232); `erp-frontend`
> `f8170f10` (cierre T1230). **Hashes T1234:** BE `733947e8` (base `3847160e` + fix
> `befec3c7` test-only + `CHANGELOG.md` #132) · FE `f8170f10` (sin cambios; fijo) · raíz `271872e`.
> **Run 1 (final; 31 suites): 30/31 suites PASS · 241/242 tests PASS** — `Test Suites: 1 failed, 30
> passed, 31 total`; `Tests: 1 failed, 241 passed, 242 total`; `Snapshots: 0 total`; `Time: 1305,945 s
> (21m45,9s)`; pared 09:57:33–10:19:21 = **1.307,5 s (21m47,5s)**; `JEST_EXIT=1`; 0 skipped/pending
> · 0 todo; Σ duraciones por suite **1.275,519 s** (Jest añade arranque/transformación ≈30,4 s).
> **Triage:** `account-master-validation` (1/11 tests FAIL; 57,243 s; 10:01:32–10:02:29): `:642`
> `expect(importInvalido.status).toBe(201)` → **Expected 201, Received 400** al importar un extracto
> con cuenta inactiva; **spec vieja vs T1215 (E10)** (`assertUsableAccountingAccounts` en
> `importLines`, `src/bank-statements/bank-statements.service.ts:265-279`), no defecto de producto.
> **Fix mínimo de spec (test-only, autorizado por el lead; commit `befec3c7`):**
> `test/account-master-validation.e2e-spec.ts`, **+14/−15** (1 fichero; sin producto) → **rerun1 aislado 10:19:41–10:20:12 PASS 1/1 · 11/11**
> (suite 29,985 s; Jest 30,941 s; pared 31,2 s; `EXIT=0`). **Final consolidado: 31/31 suites PASS ·
> 242/242 tests PASS.** **`erp_test` canónica al cierre:** `prepare` inicial 09:56:53–09:57:25
> **EXIT 0** (32,2 s) y final 10:20:29–10:20:42 **EXIT 0** (12,8 s); 140 migraciones, 140/140
> aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas; puertos 3000/4200 libres y ningún proceso
> Jest/Playwright/E2E residual.
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario. **Cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1234*.log`), backend spec-only **`befec3c7`** + `CHANGELOG.md` #132 **`733947e8`**; pre-push BE **440 suites / 6.168 tests PASS** (`root-be-push-t1234.log`), origin y deploy en `733947e8`; `account-master-validation` PASS tras fix (rerun1 11/11) → **31/31 suites · 242/242 tests PASS** (run1 30/31 · 241/242); `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `733947e8`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG FE), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `271872e`; cobertura uniones **197/197 (100 %)**, **1.569 tests**; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**.
> **Producto:** sin cambios de producto (`backend-erp` sólo cambia por el fix **test-only** de spec y
> `CHANGELOG.md` #132); FE `f8170f10` sin cambios; on-prem **b.50/b.51**; raíz `271872e`;
> UAT `erp_uat2` no re-verificada; **Railway diferido**; `e2e-spec` **197**; Playwright **196**;
> from-zero **22**; cobertura uniones **197/197 (100 %)**, 0 restantes.
>
> **Qué es.** Quinta y última unión E2E backend sobre `erp_test`, continuación de la primera unión de
> T1218 ([`docs/plans/certificacion-integral-t1218.md`](certificacion-integral-t1218.md) §8: **63
> suites / 599 tests PASS**, 53m42s con rerun), de la segunda de T1231
> ([`docs/plans/certificacion-integral-t1231.md`](certificacion-integral-t1231.md) §3: **34 suites /
> 207 tests PASS**, 21m48,2s), de la tercera de T1232
> ([`docs/plans/certificacion-integral-t1232.md`](certificacion-integral-t1232.md) §3: **38 suites /
> 427 tests PASS**, 40m13,8s de run 1 + 3 reruns) y de la cuarta de T1233
> ([`docs/plans/certificacion-integral-t1233.md`](certificacion-integral-t1233.md) §3: **31 suites /
> 94 tests PASS**, 50m12,7s de run 1 + 2 reruns). Tras las cuatro uniones quedaban **31** de las
> **197** `e2e-spec` sin unión; T1234 ejecuta esas **31** en una sola invocación de Jest —maestros/
> tenant (10), config/operación (9), concurrencia (2), migraciones (1), stock (2), storefront/web-orders
> (3) y repetición de T1220 (4: `bulk-import`, `commission-flows`, `discount-groups-crud`,
> `withholding-taxes-crud`)— y cierra la cobertura de uniones en **197/197 (100 %)**. La ronda es
> **corrida + documentación**; el único cambio en `backend-erp` es un **fix mínimo test-only de spec**
> en `account-master-validation` (autorizado por el lead al destapar el run 1 una spec vieja contra
> T1215 E10) y `CHANGELOG.md` #132: sin cambios de producto, sin `src/`, sin migración; no toca
> `erp-frontend`, no re-despliega on-prem ni Railway. **Resultado: run 1 30/31 suites PASS · 241/242
> tests PASS → fix de spec test-only + rerun1 PASS 11/11 → final consolidado 31/31 suites PASS ·
> 242/242 tests PASS.**
>
> **Las 31 suites (por bloque):**
> - **Maestros / tenant (10):** `account-master-validation`, `branch-default-warehouse`, `brands`,
>   `item-operates-in-every-warehouse`, `item-warehouse-accounts-idempotent`,
>   `item-warehouse-accounts`, `maestros-contrato`, `onboarding-tenant-vacio`, `tenant-seed`,
>   `uom-groups`.
> - **Config / operación (9):** `app`, `approvals-wiring`, `cron-lock`, `dashboard-reserva-final`,
>   `invalid-ids`, `pricing-tenantid`, `production-resources`, `query-manager`, `setup-base-masters`.
> - **Concurrencia (2):** `concurrency-confirmations`, `concurrency-documents`.
> - **Migraciones (1):** `migrations-history`.
> - **Stock (2):** `stock-opening`, `low-stock-zero`.
> - **Storefront / web-orders (3):** `storefront-channel`, `web-orders`, `reviews`.
> - **Repetición T1220 (4):** `bulk-import`, `commission-flows`, `discount-groups-crud`,
>   `withholding-taxes-crud` (ya vistas en T1220; se repiten para el cierre 197/197).
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1218.md` (diseño y **§8**),
> `docs/plans/certificacion-integral-t1231.md`, `docs/plans/certificacion-integral-t1232.md`,
> `docs/plans/certificacion-integral-t1233.md` (plan y **§3/§5**), `docs/plans/certificacion-integral-t1220.md`
> (las 4 suites que repiten), `AUDIT.md` (filas T1218, T1231, T1232 y T1233), los 31
> `backend-erp/test/*.e2e-spec.ts` (títulos `describe` y recuento estático de `it`/`it.each`), el
> listado de las 31 suites restantes de T1233 §5, `git status`/`git log` de los tres repos,
> `src/bank-statements/bank-statements.service.ts` y su spec unitario (contexto del triage), y del
> run T1234: `t1234-backend-union-prepare.log`, `t1234-backend-union-run1.log`/`.json`/`.meta`,
> `t1234-backend-union-suites.csv`, `t1234-backend-union-reruns.csv`,
> `t1234-backend-union-rerun1-account-master-validation.*`, `t1234-backend-union-spec-fix.diff`,
> `t1234-backend-union-informe.md` y `t1234-backend-union-prepare-final.log`. Las cifras salen de
> esos logs/informe; lo no medido queda como límite.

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

**T1234 es la quinta y última unión E2E backend: las 31 suites / 242 tests que quedaban fuera de
T1218 (63 suites / 599 tests), T1231 (34 / 207), T1232 (38 / 427) y T1233 (31 / 94), sobre `erp_test`
en siete bloques —maestros/tenant (10 suites / 51 tests), config/operación (9 / 41), concurrencia
(2 / 32), migraciones (1 / 1), stock (2 / 3), storefront/web-orders (3 / 70) y repetición T1220
(4 / 44)—. El run 1 cerró con 30/31 suites PASS · 241/242 tests PASS; el único fallo
(`account-master-validation`, 1 test de 11) es una spec vieja contra T1215 (E10), no un defecto de
producto: se corrigió con un fix mínimo test-only autorizado por el lead (+14/−15) y un rerun aislado
PASS 11/11 deja el final consolidado en 31/31 suites PASS · 242/242 tests PASS y la cobertura de
uniones en 197/197 (100 %).**

- **Run 1 (final; 31 suites): 30/31 suites PASS · 241/242 tests PASS** — `Test Suites: 1 failed, 30
  passed, 31 total`; `Tests: 1 failed, 241 passed, 242 total`; `Snapshots: 0 total`; **Jest 1.305,945 s
  (21m45,9s)**; pared **1.307,5 s (21m47,5s)**; `JEST_EXIT=1`; 0 skipped/pending · 0 todo. Σ
  duraciones por suite **1.275,519 s**. Por bloque: maestros/tenant **9/10 · 50/51** (el fallo),
  config/operación **9/9 · 41/41**, concurrencia **2/2 · 32/32**, migraciones **1/1 · 1/1**, stock
  **2/2 · 3/3**, storefront/web-orders **3/3 · 70/70**, repetición T1220 **4/4 · 44/44**.
- **Triage (1 fallo; spec vieja, no producto):** `account-master-validation` — **1/11 tests FAIL**
  (57,243 s; 10:01:32–10:02:29). `expect(importInvalido.status).toBe(201)` → **Expected 201, Received
  400** (`test/account-master-validation.e2e-spec.ts:642`) al importar un extracto con cuenta
  **inactiva**. T1214 (`e79a858a`) creó la spec esperando import 201 → post 400; T1215 (`30ebcf3f`,
  E10) añadió `assertUsableAccountingAccounts` **en `importLines`** antes de persistir
  (`src/bank-statements/bank-statements.service.ts:265-279`; unitario E10 en
  `src/bank-statements/bank-statements.service.spec.ts:511`). `git show --stat 30ebcf3f` no incluye
  el spec; la suite no se volvió a correr tras T1215. **No es defecto de producto.**
- **Fix mínimo de spec (test-only, autorizado por el lead; commit `befec3c7`):**
  `test/account-master-validation.e2e-spec.ts`, **+14/−15** (1 fichero; sin `src/` ni schema): encabezado bullet 6, título del test, caso (a)
  import→**400** con `/La línea 1 del extracto .* está inactiva/`, DRAFT + `bankStatementLine.count` 0
  + `journalEntry.count` 0, sin `postInvalido`; rama (b) válida (import 201 → post 201) intacta.
  **Rerun1 aislado (10:19:41–10:20:12): PASS 1/1 suite · 11/11 tests** (suite 29,985 s; Jest 30,941 s;
  pared 31,2 s; `EXIT=0`; el test del extracto pasó en 156 ms). **Final consolidado: 31/31 suites
  PASS · 242/242 tests PASS.** Extra: 31,2 s de pared / 30,941 s de Jest.
- **Producto y despliegue:** sin cambios de producto (el único cambio de `backend-erp` es el fix
  test-only de spec `befec3c7` + `CHANGELOG.md` #132; BE final `733947e8`, base `3847160e`); FE
  `f8170f10` sin cambios; sin migración; on-prem **b.50/b.51** sin re-despliegue; Railway diferido;
  UAT `erp_uat2` no re-verificada.
- **Cobertura:** con T1218 + T1231 + T1232 + T1233 + T1234, **197 de 197 `e2e-spec`** cubiertos en
  unión (63 + 34 + 38 + 31 + 31, disjuntas; **100 %**) y **0** pendientes: la cobertura de uniones se
  cierra. T1234 **no** es una corrida única de las 197 suites.
- **Hashes y cierre:** BE `733947e8` (base `3847160e` + fix `befec3c7` test-only + CHANGELOG
  #132); FE `f8170f10`; raíz `271872e`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1234*.log`), backend spec-only **`befec3c7`** + `CHANGELOG.md` #132 **`733947e8`**; pre-push BE **440 suites / 6.168 tests PASS** (`root-be-push-t1234.log`), origin y deploy en `733947e8`; `account-master-validation` PASS tras fix (rerun1 11/11) → **31/31 suites · 242/242 tests PASS** (run1 30/31 · 241/242); `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `733947e8`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG FE), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `271872e`; cobertura uniones **197/197 (100 %)**, **1.569 tests**; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**.;
  `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **197/197 (100 %)**,
  0 restantes.

**En una frase:** T1234 corre la quinta y última unión E2E backend —las **31 suites** restantes
(maestros/tenant, config/operación, concurrencia, migraciones, stock, storefront/web-orders y
repetición T1220)— sobre `erp_test`: run 1 **30/31 suites PASS · 241/242 tests PASS**; el único
fallo (`account-master-validation`) es **spec vieja vs T1215 E10** y se corrige con un **fix mínimo
test-only** (+14/−15) → **rerun1 PASS 11/11** → **final consolidado 31/31 suites PASS · 242/242 tests
PASS**; **sin cambios de producto** (BE base `3847160e` → `733947e8` por el fix test-only +
`CHANGELOG.md` #132; FE `f8170f10`), on-prem **b.50/b.51** sin re-despliegue, Railway diferido; con
T1218, T1231, T1232 y T1233, **197 de 197 `e2e-spec`** cubiertos en unión (100 %) y **0** pendientes.

| Frente T1234 | Movimiento | Estado |
|---|---|---|
| **Maestros / tenant — 10 suites** | `account-master-validation`, `branch-default-warehouse`, `brands`, `item-operates-in-every-warehouse`, `item-warehouse-accounts-idempotent`, `item-warehouse-accounts`, `maestros-contrato`, `onboarding-tenant-vacio`, `tenant-seed`, `uom-groups` | Run 1 **9/10 PASS · 50/51 tests** (falla `account-master-validation`, 10/11, spec vieja); tras fix + rerun1 **10/10 PASS · 51/51 tests** (Σ run 1 371,764 s) |
| **Config / operación — 9 suites** | `app`, `approvals-wiring`, `cron-lock`, `dashboard-reserva-final`, `invalid-ids`, `pricing-tenantid`, `production-resources`, `query-manager`, `setup-base-masters` | **9/9 PASS · 41/41 tests PASS** (run 1; Σ 334,401 s) |
| **Concurrencia — 2 suites** | `concurrency-confirmations`, `concurrency-documents` | **2/2 PASS · 32/32 tests PASS** (run 1; Σ 74,261 s) |
| **Migraciones — 1 suite** | `migrations-history` | **1/1 PASS · 1/1 test PASS** (run 1; Σ 17,772 s) |
| **Stock — 2 suites** | `stock-opening`, `low-stock-zero` | **2/2 PASS · 3/3 tests PASS** (run 1; Σ 64,305 s) |
| **Storefront / web-orders — 3 suites** | `storefront-channel`, `web-orders`, `reviews` | **3/3 PASS · 70/70 tests PASS** (run 1; Σ 130,786 s) |
| **Repetición T1220 — 4 suites** | `bulk-import`, `commission-flows`, `discount-groups-crud`, `withholding-taxes-crud` (ya vistas en T1220; se repiten para el cierre 197/197) | **4/4 PASS · 44/44 tests PASS** (run 1; Σ 282,230 s) |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE** base `3847160e` → `733947e8` (fix test-only + CHANGELOG #132); **FE** `f8170f10`; on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **sin cambios de producto** / **fix test-only de spec** / **FE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar la cobertura de uniones E2E backend ejecutando las **31 suites** que quedaron
fuera de T1218 (63 suites / 599 tests), T1231 (34 / 207), T1232 (38 / 427) y T1233 (31 / 94),
agrupadas en siete bloques: **maestros/tenant, config/operación, concurrencia, migraciones, stock,
storefront/web-orders y repetición T1220**. En concreto, T1234:

1. **Correr las 31 suites** en una sola invocación de Jest E2E sobre `erp_test`, con
   `npm run test:e2e:prepare` al inicio y al final, y registrar PASS/FAIL y tiempo por suite, totales
   de suites/tests/tiempo, reruns y triage, y estado final de `erp_test`.
2. **Triagear los fallos** y dejar en verde el resultado final con reruns aislados: el único fallo del
   run 1 se tria como spec vieja vs T1215 (E10) y se corrige con un **fix mínimo test-only** de spec
   autorizado por el lead, verificado con rerun1; sin cambios de producto.
3. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1234) y en los bloques
   «Actualización T1234» de T1233–T1228, con la evidencia en
   `%TEMP%\purchase-audit-fase2\t1234-*`.
4. **Cerrar la cobertura de uniones**: con T1218, T1231, T1232, T1233 y T1234 quedan **197 de 197**
   `e2e-spec` cubiertos en unión (63 + 34 + 38 + 31 + 31, disjuntas; 100 %) y **0** pendientes; se
   declara que es cobertura **por uniones** (cinco corridas), no una única corrida de 197 suites.
5. **No cambiar producto** (tampoco tests ni specs salvo el fix mínimo test-only autorizado):
   `backend-erp` base `3847160e` + fix `befec3c7` test-only (+14/−15) + `CHANGELOG.md` #132 → final
   `733947e8`; `erp-frontend` queda en `f8170f10`; sin migración; on-prem **b.50/b.51** sin
   re-despliegue; Railway diferido.
6. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright **196** specs; from-zero
   **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; actualizar
   `AUDIT.md` (fila T1234), T1233/T1232/T1231/T1230/T1229/T1228 («Actualización T1234») y este plan;
   `AGENTS.md`/declaraciones no cambian; `docs/plans/recorrido-humano-desde-cero.md` **no se toca**.

**Alcance exacto — las 31 suites y su encuadre.** Todas viven en `backend-erp/test/*.e2e-spec.ts` y
jalan sobre `erp_test` (cada suite crea y limpia su tenant). La lista ejecutada, en el orden de
`--runTestsByPath` acordado con el ejecutor (por bloques: maestros/tenant → config/operación →
concurrencia → migraciones → stock → storefront/web-orders → repetición T1220), es la de §2.2; los
títulos de `describe` leídos para encuadrarlas son:

| Bloque | Suites (tests estáticos) | Qué afirman (título del `describe`) |
|---|---|---|
| Maestros / tenant (10) | `account-master-validation` (11), `branch-default-warehouse` (3), `brands` (8), `item-operates-in-every-warehouse` (2), `item-warehouse-accounts-idempotent` (1), `item-warehouse-accounts` (2), `maestros-contrato` (14), `onboarding-tenant-vacio` (5), `tenant-seed` (2), `uom-groups` (3) | T1214 E3/E9: cuentas de maestros y asientos manuales (validación central); sucursales: el alta deja la sucursal usable; marcas: CRUD del maestro; un artículo nuevo opera en todos los almacenes; `ItemWarehouseAccounts` con batch-upsert idempotente y CRUD; maestros: contrato de vaciado, costo de artículo, lista especial, settings y retiro de `maxCommitment`; onboarding de un tenant vacío: credenciales → wizard → operar; alta de tenant con seed operativo y tasa inicial (D4); UoM groups: borrado y cambio de unidad base (UAT-F1) |
| Config / operación (9) | `app` (3), `approvals-wiring` (2), `cron-lock` (5), `dashboard-reserva-final` (2), `invalid-ids` (6), `pricing-tenantid` (8), `production-resources` (9), `query-manager` (5), `setup-base-masters` (1) | `AppController` (`/`, `/health`, `/metrics`); D1: aprobaciones — FV directa no, orden sí; cerrojo de tareas programadas; Cliente A: dashboard y facturas finales documentales (D2/D3); ids inexistentes: 400/404, nunca 500; precio de entrega con `tenantId` obligatorio (4 zonas × 2 ventanas de borde); `ProductionResources`; Query Manager; setup de maestros base idempotentes (UAT-F1) |
| Concurrencia (2) | `concurrency-confirmations` (7), `concurrency-documents` (25) | Confirmaciones idempotentes y atómicas; T292: concurrencia de operaciones de negocio (facturar/anular entrega, ediciones de líneas, salidas del mismo lote/serie, dos entregas del mismo pedido, doble POST, límite de crédito con dos ventas) |
| Migraciones (1) | `migrations-history` (1) | La base de test tiene el historial de migraciones al día: la migración `t626` registrada y sus columnas existen |
| Stock (2) | `stock-opening` (2), `low-stock-zero` (1) | Apertura de existencia por el motor; reposición: el artículo a CERO aparece |
| Storefront / web-orders (3) | `storefront-channel` (56), `web-orders` (7), `reviews` (7) | Storefront channel (T188 / F1); bandeja de pedidos web (F5); moderación de reseñas (F6) |
| Repetición T1220 (4) | `bulk-import` (20), `commission-flows` (6), `discount-groups-crud` (8), `withholding-taxes-crud` (10) | Importación masiva de maestros (items y partners); T1219: comisiones — plan, reporte, devengo y liquidación; grupos de descuento — ciclo de vida / CRUD; tipos de retención — ciclo de vida / CRUD |

*(Tests = `it` estáticos + `it.each` expandido: `pricing-tenantid` son 4 zonas × 2 ventanas = 8
casos; el total estático es **242** y el run 1 lo confirma en §3.1 con `Tests: 242 total`.
`migrations-history` tiene 1 test —`it`— y un `test (` en el texto del `describe` que no es un caso.
El orden real de ejecución y los tiempos por suite están en §3.1; el informe del run
(`t1234-backend-union-informe.md` §4) publica los mismos 7 bloques: 10/51, 9/41, 2/32, 1/1, 2/3,
3/70 y 4/44 = 31/242.)*

**No es objetivo de T1234:** tocar producto (no se toca `src/`, schema ni migración); re-desplegar
on-prem (sin cambios de producto queda en **b.50/b.51**, verificado en T1225); reintentar Railway
(diferido por el usuario); correr la suite completa de 197 `e2e-spec` en una única invocación (T1234
corre las 31 restantes: la cobertura 197/197 es la **unión** de cinco corridas), el from-zero, el
Playwright funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

---

## 2. Cambios T1234

### 2.1 Fix mínimo de spec test-only; sin cambios de producto

- **`backend-erp`: único cambio = fix mínimo test-only de spec.** `test/account-master-validation.e2e-spec.ts`,
  **+14/−15** (`1 file changed, 14 insertions(+), 15 deletions(-)`; `git diff --numstat`: 14/15).
  Sin cambios en `src/`, sin schema, sin migración, sin configuración. El fix actualiza la
  expectativa del caso «extracto bancario» a la conducta vigente desde T1215 (E10): importar una
  línea con cuenta inactiva → **400** sin persistir (el extracto sigue `DRAFT`, 0 líneas y 0
  asientos); la rama válida con cuenta imputable queda intacta (import 201 → post 201). Lo autorizó
  el lead (commit `befec3c7`, test-only) y lo verificó el ejecutor con un rerun aislado (`PASS
  11/11`); el commit de `CHANGELOG.md` #132 lo hace el root sobre el del fix (base `3847160e` + fix
  `befec3c7` + `CHANGELOG.md` #132 = `733947e8`). Diff completo:
  `%TEMP%\purchase-audit-fase2\t1234-backend-union-spec-fix.diff`.
- **`erp-frontend` queda en `f8170f10`** (cierre T1230); sin cambios ni CHANGELOG FE.
- **Sin cambios de producto**: ni `src/`, ni schema, ni migración; on-prem **b.50/b.51** (sin
  re-despliegue; verificado en T1225); **Railway diferido**; UAT `erp_uat2` no re-verificada. `erp_db`
  no se toca.
- El resto de la ronda en el repo raíz es documental: este plan, la fila T1234 de `AUDIT.md` y los
  bloques «Actualización T1234» de T1233–T1228.

### 2.2 Diseño de la corrida (quinta y última unión E2E backend)

- **Verificación previa:** `backend-erp` limpio en `main` @ `3847160e`; puertos **3000/4200** sin
  listeners; sin procesos Jest/Playwright/E2E en curso; `erp_test` con 0 sesiones ajenas y
  `_prisma_migrations` 140/140 aplicadas (0 sin terminar, 0 rolled-back) ⇒ `pending=0`.
- **`prepare` inicial** (`t1234-backend-union-prepare.log`, 09:56:53–09:57:25, **EXIT 0**, 32,2 s):
  `npm run test:e2e:prepare` → `The database is already in sync with the Prisma schema.`;
  `Historial de migraciones al día … (140 migraciones).` Sin `db:recreate`, sin reset, sin seed: cada
  suite crea y limpia su tenant.
- **Invocación única de Jest** (secuencial; `maxWorkers: 1` de `test/jest-e2e.json`):
  `node --experimental-vm-modules --max-old-space-size=6144 node_modules/jest/bin/jest.js --config
  ./test/jest-e2e.json --runTestsByPath <31 ficheros> --json --outputFile=<t1234-backend-union-run1.json>`
  → `t1234-backend-union-run1.log` (31 374 B) + `.json` + `.meta`; inicio **09:57:33**, fin
  **10:19:21**. El orden de `--runTestsByPath` es el de §1 (maestros/tenant → config/operación →
  concurrencia → migraciones → stock → storefront/web-orders → repetición T1220); el orden real de
  ejecución lo reordenan `maxWorkers: 1` y la caché de duraciones de Jest (§3.1).
- **Triage y rerun** (mismo Jest y config; detalles en §3.2): `account-master-validation` — fix
  mínimo test-only autorizado por el lead (commit `befec3c7`) →
  `t1234-backend-union-rerun1-account-master-validation.*` (10:19:41–10:20:12): aislado, **PASS
  11/11**. Sin cambios de producto.
- **`prepare` final** (`t1234-backend-union-prepare-final.log`, 10:20:29–10:20:42, **EXIT 0**,
  12,8 s): `npm run test:e2e:prepare` → BD en sync; **140 migraciones** al día; 140/140 aplicadas,
  0 unfinished, 0 rolled-back; 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
- **Node:** el runtime antepuesto al `PATH` (`…\dependencies\node\bin`) mide **v24.22.3**, no
  v24.21.0 (que es el `.nvmrc`); `C:\Program Files\nodejs` es v24.14.0. Jest/npm se ejecutaron con el
  binario del runtime (**v24.22.3**). Desviación de versión declarada, no fallo.
- **Sin concurrencia:** no corre ninguna otra suite E2E del backend a la vez (regla 1 de AGENTS.md);
  no se levanta el backend de desarrollo ni Playwright.

### 2.3 CHANGELOG — `backend-erp/CHANGELOG.md` #132

- **`backend-erp/CHANGELOG.md` #132** (nueva entrada, encima de #131 de T1232): **fix mínimo de spec
  test-only** en `account-master-validation` (spec vieja vs T1215 E10; `+14/−15`, sin producto) +
  **quinta y última unión E2E backend** (31 suites / 242 tests; run 1 30/31 · 241/242 → fix +
  rerun1 → 31/31 · 242/242; cobertura 197/197, 100 %). La redacta `docs-t1234` (esta ronda); el
  commit de `CHANGELOG.md` lo hace el root sobre el del fix `befec3c7` → HEAD final de `backend-erp`
  = `733947e8`. **`erp-frontend/CHANGELOG.md` no se toca** (FE sin cambios). Sin entrada de
  producto: no hubo cambio de `src/`, schema ni migración.

### 2.4 On-prem y Railway

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue (health 200 y conteos
  idénticos verificados en T1225; demo b.50 632 s, TLS b.51 181 s).
- **UAT `erp_uat2`:** no re-verificada en T1234.
- **Railway:** diferido por decisión del usuario; backend productivo sigue sin verificar.

---

## 3. Resultados medidos

### 3.1 Run 1 (final; 31 suites) — 30/31 suites PASS · 241/242 tests PASS

**Invocación única** (`t1234-backend-union-run1.log`/`.json`/`.meta`; 31 suites; Node **v24.22.3**;
inicio **09:57:33**, fin **10:19:21** local; **1.305,945 s de Jest = 21m45,9s**; pared del job
**1.307,5 s = 21m47,5s**; `Test Suites: 1 failed, 30 passed, 31 total`; `Tests: 1 failed, 241 passed,
242 total`; `Snapshots: 0 total`; `JEST_EXIT=1`; 0 skipped/pending · 0 todo; **1 fallo triado**, ver
§3.2; Σ duraciones por suite **1.275,519 s** (Jest añade arranque/transformación ≈30,4 s); `erp_test`
canónica al cierre tras el triage: `prepare` final `EXIT=0`, 140/140 migraciones, 0 sesiones ajenas).

| Bloque | Suites | Tests | Run 1 | Tras fix + rerun1 | Σ duraciones run 1 (s) |
|---|---:|---:|---|---|---:|
| Maestros / tenant | 10 | 51 | **9/10 PASS · 50/51 PASS** (falla `account-master-validation`, 10/11) | **10/10 PASS · 51/51 PASS** | 371,764 |
| Config / operación | 9 | 41 | **9/9 PASS · 41/41 PASS** | **9/9 PASS · 41/41 PASS** | 334,401 |
| Concurrencia | 2 | 32 | **2/2 PASS · 32/32 PASS** | **2/2 PASS · 32/32 PASS** | 74,261 |
| Migraciones | 1 | 1 | **1/1 PASS · 1/1 PASS** | **1/1 PASS · 1/1 PASS** | 17,772 |
| Stock | 2 | 3 | **2/2 PASS · 3/3 PASS** | **2/2 PASS · 3/3 PASS** | 64,305 |
| Storefront / web-orders | 3 | 70 | **3/3 PASS · 70/70 PASS** | **3/3 PASS · 70/70 PASS** | 130,786 |
| Repetición T1220 | 4 | 44 | **4/4 PASS · 44/44 PASS** | **4/4 PASS · 44/44 PASS** | 282,230 |
| **Total** | **31** | **242** | **30/31 suites · 241/242 tests** | **31/31 suites · 242/242 tests** | **1.275,519** |

Comprobación aritmética: 10 + 9 + 2 + 1 + 2 + 3 + 4 = **31** suites; 51 + 41 + 32 + 1 + 3 + 70 + 44 =
**242** tests; la suma de duraciones por suite es 371,764 + 334,401 + 74,261 + 17,772 + 64,305 +
130,786 + 282,230 = **1.275,519 s** y Jest añade arranque/transformación hasta 1.305,945 s. El informe
del run (`t1234-backend-union-informe.md` §4) publica los mismos 7 bloques y los mismos totales
(31/242); los 242 tests coinciden con el recuento estático (el `it.each` de `pricing-tenantid`
aporta 8 y en el JSON figura con 8 tests).

**PASS/FAIL y tiempo por suite (orden real de ejecución; 30 PASS y 1 FAIL en run 1):**

| # | Suite | Bloque | Tests | Run 1 | Tiempo (s) | Inicio–Fin | Final |
|---:|---|---|---:|---|---:|---|---|
| 1 | `commission-flows` | Rep. T1220 | 6 | **PASS** | 92,686 | 09:57:37–09:59:10 | PASS |
| 2 | `bulk-import` | Rep. T1220 | 20 | **PASS** | 86,892 | 09:59:11–10:00:38 | PASS |
| 3 | `production-resources` | Config/oper. | 9 | **PASS** | 51,155 | 10:00:39–10:01:31 | PASS |
| 4 | `account-master-validation` | Maestros/tenant | 11 | **FAIL** (10/11 tests; spec vieja vs T1215 E10) | 57,243 | 10:01:32–10:02:29 | **PASS** rerun1 (11/11, tras fix de spec) |
| 5 | `withholding-taxes-crud` | Rep. T1220 | 10 | **PASS** | 58,856 | 10:02:30–10:03:29 | PASS |
| 6 | `storefront-channel` | Storefront/web | 56 | **PASS** | 72,051 | 10:03:30–10:04:42 | PASS |
| 7 | `concurrency-documents` | Concurrencia | 25 | **PASS** | 39,463 | 10:04:43–10:05:23 | PASS |
| 8 | `dashboard-reserva-final` | Config/oper. | 2 | **PASS** | 38,831 | 10:05:23–10:06:02 | PASS |
| 9 | `stock-opening` | Stock | 2 | **PASS** | 33,360 | 10:06:04–10:06:37 | PASS |
| 10 | `discount-groups-crud` | Rep. T1220 | 8 | **PASS** | 43,796 | 10:06:38–10:07:22 | PASS |
| 11 | `maestros-contrato` | Maestros/tenant | 14 | **PASS** | 34,553 | 10:07:23–10:07:57 | PASS |
| 12 | `concurrency-confirmations` | Concurrencia | 7 | **PASS** | 34,798 | 10:07:58–10:08:33 | PASS |
| 13 | `query-manager` | Config/oper. | 5 | **PASS** | 33,315 | 10:08:33–10:09:06 | PASS |
| 14 | `item-operates-in-every-warehouse` | Maestros/tenant | 2 | **PASS** | 30,865 | 10:09:07–10:09:38 | PASS |
| 15 | `pricing-tenantid` | Config/oper. | 8 | **PASS** | 33,512 | 10:09:39–10:10:13 | PASS |
| 16 | `setup-base-masters` | Config/oper. | 1 | **PASS** | 38,694 | 10:10:14–10:10:52 | PASS |
| 17 | `tenant-seed` | Maestros/tenant | 2 | **PASS** | 34,972 | 10:10:53–10:11:28 | PASS |
| 18 | `invalid-ids` | Config/oper. | 6 | **PASS** | 55,176 | 10:11:29–10:12:25 | PASS |
| 19 | `branch-default-warehouse` | Maestros/tenant | 3 | **PASS** | 50,638 | 10:12:26–10:13:16 | PASS |
| 20 | `reviews` | Storefront/web | 7 | **PASS** | 30,805 | 10:13:17–10:13:48 | PASS |
| 21 | `item-warehouse-accounts` | Maestros/tenant | 2 | **PASS** | 30,064 | 10:13:49–10:14:19 | PASS |
| 22 | `brands` | Maestros/tenant | 8 | **PASS** | 50,174 | 10:14:19–10:15:10 | PASS |
| 23 | `web-orders` | Storefront/web | 7 | **PASS** | 27,930 | 10:15:10–10:15:38 | PASS |
| 24 | `approvals-wiring` | Config/oper. | 2 | **PASS** | 31,831 | 10:15:39–10:16:11 | PASS |
| 25 | `low-stock-zero` | Stock | 1 | **PASS** | 30,945 | 10:16:12–10:16:43 | PASS |
| 26 | `item-warehouse-accounts-idempotent` | Maestros/tenant | 1 | **PASS** | 28,306 | 10:16:44–10:17:12 | PASS |
| 27 | `uom-groups` | Maestros/tenant | 3 | **PASS** | 28,719 | 10:17:13–10:17:41 | PASS |
| 28 | `cron-lock` | Config/oper. | 5 | **PASS** | 24,990 | 10:17:42–10:18:07 | PASS |
| 29 | `app` | Config/oper. | 3 | **PASS** | 26,897 | 10:18:08–10:18:35 | PASS |
| 30 | `onboarding-tenant-vacio` | Maestros/tenant | 5 | **PASS** | 26,230 | 10:18:36–10:19:02 | PASS |
| 31 | `migrations-history` | Migraciones | 1 | **PASS** | 17,772 | 10:19:03–10:19:20 | PASS |

**Sin FAIL oculto:** el log tiene **30 líneas `PASS` y 2 líneas `FAIL`** (el único fallo aparece dos
veces en el resumen final: `FAIL test/…` y `FAIL ./…`); 0 skipped/pending · 0 todo; las 31 suites
propuestas existían y corrieron; ninguna se excluyó ni se añadió fuera de lista (31/31 existen; 0
solapamiento con T1218, T1231, T1232 y T1233). El orden real no es el de `--runTestsByPath`:
`maxWorkers: 1` y la caché de duraciones lo reordenaron (empezó por `commission-flows`, 92,686 s, y
terminó por `migrations-history`, 17,772 s). Las 31 duraciones del JSON coinciden con el log y con
`t1234-backend-union-suites.csv`. `JEST_EXIT=1` en el run 1; el rerun1 sale `EXIT=0`.

### 3.2 Reruns y triage — 1 fallo triado (spec vieja vs T1215 E10); fix mínimo test-only; rerun1 PASS 11/11; final 31/31 · 242/242

**1) `account-master-validation` — 1/11 tests FAIL; spec vieja vs T1215 (E10); no es defecto de
producto — fix mínimo test-only autorizado por el lead.** Síntoma del run 1 (57,243 s;
10:01:32–10:02:29):

- Test «extracto bancario: postear con cuenta inactiva → 400 (defensa central) y el extracto sigue
  DRAFT; con cuenta imputable → 201»: `expect(importInvalido.status).toBe(201)` → **Expected 201,
  Received 400** (`test/account-master-validation.e2e-spec.ts:642`); los otros 10 tests de la suite
  pasan.

**Causa (spec vieja vs comportamiento actual):**

- T1214 (`e79a858a`, 2026-12-21 12:55) creó la spec (698 líneas) esperando que
  `POST /api/bank-statements/:id/import` **aceptara** (201) la línea con cuenta inactiva y que el
  400 se produjera recién al `post` (`persistManualJournalEntry`).
- T1215 (`30ebcf3f`, 2026-12-21 15:56) añadió `assertUsableAccountingAccounts` **en `importLines`,
  antes de persistir**: `src/bank-statements/bank-statements.service.ts:265-279` (comentario
  `T1215 (E10)` en :265; llamada en :270; contexto «La línea ${line.lineNum} del extracto
  ${statement.code} (campo accountId)» en :276). Unitario E10:
  `src/bank-statements/bank-statements.service.spec.ts:511` («E10: rechaza importar una línea con
  cuenta inactiva, agrupadora o ajena (400) y no crea nada»).
- `git show --stat 30ebcf3f` **no** incluye `test/account-master-validation.e2e-spec.ts`; la suite no
  volvió a correr en T1218/T1231/T1232/T1233 (sí había pasado 11/11 en T1214, `be-validations-e2e-new-2.log`,
  antes de T1215).
- Comportamiento actual: mensaje 400 desde `accountUsageProblem`
  (`src/common/account-usage-validation.util.ts:129-133`): `La línea 1 del extracto <code> (campo
  accountId): <cuenta> está inactiva; actívela o elija una cuenta activa.`, sin persistir nada.
  **No es defecto de producto ni flake.**

**Fix mínimo de spec (autorizado por el lead; SÓLO `test/account-master-validation.e2e-spec.ts`;
sin tocar producto):** `1 file changed, 14 insertions(+), 15 deletions(-)` (`git diff --numstat`:
14/15), diff completo en `%TEMP%\purchase-audit-fase2\t1234-backend-union-spec-fix.diff`:

1. Encabezado, bullet 6 (L21–23): «desde T1215 (E10) importar una línea con cuenta inactiva → 400
   sin persistir (el extracto sigue en DRAFT, sin líneas ni asientos); con cuenta imputable → 201».
2. Título del test (L609): «extracto bancario: importar con cuenta inactiva → 400 (defensa central
   T1215) sin persistir y el extracto sigue DRAFT; con cuenta imputable → 201».
3. Caso (a): `expect(importInvalido.status).toBe(400)`; `expect(messageDe(importInvalido.body)).toMatch(/La línea 1 del extracto .* está inactiva/)`;
   se mantiene `estadoTrasFallo?.status === 'DRAFT'`; se añade
   `prisma.bankStatementLine.count({ where: { tenantId, statementId } }) === 0`; se conserva
   `prisma.journalEntry.count({ where: { tenantId, sourceDocumentType: 'BANK_STATEMENT' } }) === 0`;
   se elimina el `postInvalido` (ya no se llega).
4. Rama (b) válida intacta: import 201 → post 201 y el asiento queda enlazado.
5. Commit: **`befec3c7`** (`test(e2e): T1234 — actualizar expectativa de import con cuenta inactiva
   (T1215 E10) en account-master-validation`; test-only, ya en `main`), seguido de
   `backend-erp/CHANGELOG.md` #132 (commit del root) → HEAD final de `backend-erp` =
   `733947e8` (base `3847160e` + `befec3c7` + #132).

**Verificación (sin cambio de producto):**

- **rerun1 aislado** (10:19:41–10:20:12; log `t1234-backend-union-rerun1-account-master-validation.log`):
  `PASS test/account-master-validation.e2e-spec.ts (29,985 s)` · `Test Suites: 1 passed, 1 total` ·
  `Tests: 11 passed, 11 total` · `Time: 30,941 s` · pared **31,2 s** · `JEST_EXIT=0`. El test del
  extracto pasa (156 ms) con el mensaje nuevo. **No fue flake: era spec vieja.**
- **Clasificación:** spec vieja vs T1215 (E10); no defecto de producto; no se tocó `src/`.
- **Final consolidado: 31/31 suites PASS · 242/242 tests PASS.** Reruns: 1; tiempo extra **31,2 s de
  pared** y **30,941 s de Jest**. Logs/JSON/meta:
  `t1234-backend-union-rerun1-account-master-validation.*`; resumen en
  `t1234-backend-union-reruns.csv`.
- **`erp_test` canónica al cierre:** `prepare` inicial 09:56:53–09:57:25 **EXIT 0** (32,2 s) y final
  10:20:29–10:20:42 **EXIT 0** (12,8 s); esquema en sync, **140 migraciones**, 140/140 aplicadas, 0
  unfinished/rolled-back, 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
  `erp_db` y `erp_uat2` no se tocan.
- **Ventana total:** 09:55–10:22 ≈ **27 min** (incluye verificación, `prepare` inicial 32,2 s,
  21m47,5s de run 1, fix + rerun 31,2 s y `prepare` final 12,8 s). La ETA era 30–50 min: el run salió
  más rápido (media ≈41 s/suite).
- **Ruido no bloqueante:** `cron-lock.e2e-spec.ts:129` registra `prisma:error` «Unique constraint
  failed on the constraint: `CronRun_name_slot_key`» dentro de un `expect(...).rejects`: es la
  **aserción negativa** del cerrojo; la suite pasa (5/5). Aviso preexistente `A worker process has
  failed to exit gracefully…` (teardown; el rerun sale `EXIT=0`), `ExperimentalWarning: VM Modules`
  y `DeprecationWarning` de pg. Ninguno es fallo.

| Rerun | Ventana local | Suites | Resultado | Tests | Duración suite (log) | Tiempo Jest | Pared | Exit |
|---|---|---|---:|---:|---|---:|---:|---:|
| rerun1 | 10:19:41–10:20:12 | `account-master-validation` (tras fix test-only de spec) | **PASS** | 11/11 | 29,985 s | 30,941 s | 31,2 s | 0 |

### 3.3 Cobertura de las cinco uniones backend

| Unión | Suites | Tests | Tiempo | Resultado |
|---|---|---|---|---|
| **T1218** (primera; `t1218-backend-e2e-min-informe.md`) | 63 (10 mínimos + 4 extras; `t1218-backend-min-list.json`) | 599 | 3.222,1 s = 53m42s (3.179,5 + 42,6 del rerun) | **63/63 suites PASS · 599/599 tests PASS** (bloque 62/63 con 3 FAIL de spec → F4 corregido y re-corrido 4/4 PASS) |
| **T1231** (segunda; `certificacion-integral-t1231.md` §3.1) | 34 | 207 | 1.308,174 s = 21m48,2s (pared 1.309,3 s; Σ suites 1.275,628 s) | **34/34 suites PASS · 207/207 tests PASS** (0 failed/pending; sin reruns ni triage) |
| **T1232** (tercera; `certificacion-integral-t1232.md` §3.1/§3.2) | 38 | 427 | Jest **2.413,77 s** (40m13,8s) en run 1 + **443,907 s** de reruns = **2.857,677 s** (47m37,7s); pared de la ventana ≈52 min | **36/38 suites PASS · 425/427 tests PASS** en run 1 → fix de spec + 3 reruns → **38/38 suites PASS · 427/427 tests PASS** |
| **T1233** (cuarta; `certificacion-integral-t1233.md` §3.1/§3.2) | 31 | 94 | Jest **3.011,677 s** (50m11,7s) en run 1 + **284,105 s** de reruns = **3.295,782 s** (54m55,8s); pared de la ventana ≈59 min | **30/31 suites PASS · 89/94 tests PASS** en run 1 → 2 reruns PASS → **31/31 suites PASS · 94/94 tests PASS** |
| **T1234** (quinta y última; este plan §3.1/§3.2) | 31 | 242 | Jest **1.305,945 s** (21m45,9s) en run 1 + **30,941 s** de rerun = **1.336,886 s** (22m16,9s); pared de la ventana ≈27 min | **30/31 suites PASS · 241/242 tests PASS** en run 1 → fix de spec test-only + rerun1 PASS 11/11 → **31/31 suites PASS · 242/242 tests PASS** |
| **Total uniones (disjuntas)** | **197 de 197 `e2e-spec`** (100 %) | **1.569** (599 + 207 + 427 + 94 + 242) | 12.020,619 s ≈ **3h20m20,6s** (incluye reruns de T1218, T1232, T1233 y T1234) | **197/197 suites con PASS final · 1.569/1.569 tests PASS** |
| **Restantes sin unión** | **0 de 197 `e2e-spec`** (0 %) | — | — | — |

Comprobación de disjunción: la lista de T1218 (`t1218-backend-min-list.json`, 63 nombres), la de
T1231 (34 nombres), la de T1232 (38 nombres), la de T1233 (31 nombres) y la de T1234 (31 nombres)
**no comparten ninguno**; 63 + 34 + 38 + 31 + 31 = 197; `backend-erp/test/*.e2e-spec.ts` = **197**
(conteo directo, 2026-12-23) → las **31** que no estaban en T1218, T1231, T1232 ni T1233 son
exactamente las que corre T1234 y no queda ninguna fuera de las cinco uniones: **197/197 (100 %),
0 restantes**. Cuatro de las 31 (`bulk-import`, `commission-flows`, `discount-groups-crud`,
`withholding-taxes-crud`) ya se corrieron sueltas en T1220 (`certificacion-integral-t1220.md`:
`commission-flows` **6/6 PASS**, `bulk-import` **20/20 PASS**, `withholding-taxes-crud` **10/10** +
`discount-groups-crud` **7/7** en T1220), pero **no formaban parte de las uniones**; T1234 las repite
para el cierre 197/197 y anota la repetición (en T1234 pasan: 6/6, 20/20, 8/8 y 10/10; el
`discount-groups-crud` actual tiene 8 tests). La lista completa de las 31 ejecutadas está en §1 y §5.
La cobertura es **por uniones** (cinco corridas): no se corrió una invocación única de las 197
suites.

### 3.4 Recuento de suites y cobertura

| Concepto | Valor | Fuente |
|---|---|---|
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios) | conteo directo, 2026-12-23 |
| `erp-frontend/e2e/**/*.spec.ts` | **196** specs (sin cambios) | conteo directo, 2026-12-23 |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (sin cambios; no se toca) | recuento T1230 |
| Unión E2E backend T1218 | 63 suites · 599 tests · 63/63 PASS · 53m42s con rerun | `t1218-backend-e2e-min-informe.md` |
| Unión E2E backend T1231 | 34 suites · 207 tests · 34/34 PASS · 21m48,2s | `t1231-backend-union-informe.md` |
| Unión E2E backend T1232 | 38 suites · 427 tests · run 1 36/38 · 425/427 → final **38/38 · 427/427** · Jest 2.413,77 s + 443,907 s de reruns | `certificacion-integral-t1232.md` §3.1/§3.2; `t1232-backend-union-informe.md` |
| Unión E2E backend T1233 | 31 suites · 94 tests · run 1 30/31 · 89/94 → final **31/31 · 94/94** · Jest 3.011,677 s + 284,105 s de reruns | `certificacion-integral-t1233.md` §3.1/§3.2; `t1233-backend-union-informe.md` |
| Unión E2E backend T1234 | **31 suites · 242 tests** · run 1 30/31 · 241/242 → final **31/31 · 242/242** · Jest 1.305,945 s + 30,941 s de rerun | este plan §3.1/§3.2; `t1234-backend-union-informe.md` |
| Suites cubiertas por T1218 + T1231 + T1232 + T1233 + T1234 | **197 / 197** (100 %); **1.569** tests en las cinco uniones | §3.3 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1234-agents-figures.log` |
| Planes actualizados | T1233, T1232, T1231, T1230, T1229 y T1228 («Actualización T1234»); este plan | este repo |
| CHANGELOG | **`backend-erp/CHANGELOG.md` #132** (fix de spec test-only + quinta unión E2E backend); sin CHANGELOG FE | `backend-erp/CHANGELOG.md` |

### 3.5 Gates de la documentación T1234

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4371 ficheros (raíz 385 + backend-erp 1774 + erp-frontend 2212; incluye el plan T1234, trackeado en `d0bed80`; en la redacción previa, con el plan aún sin trackear, dio 4370 / raíz 384); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1234-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **15 entradas**: plan T1234 (completo), fila T1234 de `AUDIT.md`, añadido de `backend-erp/CHANGELOG.md` #132 y las 12 piezas (cabecera + §4) de T1233–T1228; `TOTAL entradas=15 con R1/R2=0` | `docs-t1234-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `ROJO: 0 hallazgos`; `VEREDICTO: VERDE` | `docs-t1234-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs; BE limpio con `befec3c7` + `733947e8` commiteados); plan nuevo: 0 espacios finales / 0 tabs (`PLAN_WS_BAD=0`) | `docs-t1234-diff-check.log` |

---

## 4. Qué sigue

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

1. **Run 1 (final; 31 suites) de la quinta y última unión E2E backend — CERRADO: 30/31 suites PASS ·
   241/242 tests PASS; 1 fallo triado (spec vieja vs T1215 E10); fix mínimo test-only de spec
   (+14/−15) + rerun1 aislado PASS 11/11; final consolidado 31/31 suites PASS · 242/242 tests PASS.**
   Una invocación única de Jest (`t1234-backend-union-run1.log`/`.json`/`.meta`; Node **v24.22.3**;
   09:57:33–10:19:21 local; **1.305,945 s de Jest = 21m45,9s**; pared **1.307,5 s = 21m47,5s**;
   `Test Suites: 1 failed, 30 passed, 31 total`; `Tests: 1 failed, 241 passed, 242 total`; `Snapshots:
   0 total`; `JEST_EXIT=1`; 0 skipped/pending · 0 todo; Σ suites 1.275,519 s): por bloque, maestros/
   tenant **9/10 · 50/51**, config/operación **9/9 · 41/41**, concurrencia **2/2 · 32/32**,
   migraciones **1/1 · 1/1**, stock **2/2 · 3/3**, storefront/web-orders **3/3 · 70/70**, repetición
   T1220 **4/4 · 44/44**. **Fallo:** `account-master-validation` (10/11 tests; 57,243 s; test
   «extracto bancario» `:642` Expected 201/Received 400; spec vieja vs T1215 E10; no defecto).
   **Fix mínimo test-only de spec:** `test/account-master-validation.e2e-spec.ts` **+14/−15** (1
   fichero, sin producto), commit `befec3c7` + `CHANGELOG.md` #132 → BE final `733947e8`
   (base `3847160e`). **Rerun1:** aislado **PASS 1/1 · 11/11** (29,985 s; Jest 30,941 s; 10:19:41–10:20:12;
   pared 31,2 s; `EXIT=0`). **Final consolidado: 31/31 suites PASS · 242/242 tests PASS.** **`erp_test`
   canónica al cierre:** `prepare` inicial 09:56:53–09:57:25 **EXIT 0** (32,2 s) y final
   10:20:29–10:20:42 **EXIT 0** (12,8 s); 140 migraciones; 140/140 aplicadas; 0 unfinished/rolled-back;
   0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes. **Ventana total:** 09:55–10:22
   ≈ **27 min**.
2. **Hashes y cierre — por cerrar (root):** BE base `3847160e` + fix `befec3c7` test-only (+14/−15)
   + `CHANGELOG.md` #132 → **`733947e8`**; FE `f8170f10` (sin cambios); raíz
   `271872e`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1234*.log`), backend spec-only **`befec3c7`** + `CHANGELOG.md` #132 **`733947e8`**; pre-push BE **440 suites / 6.168 tests PASS** (`root-be-push-t1234.log`), origin y deploy en `733947e8`; `account-master-validation` PASS tras fix (rerun1 11/11) → **31/31 suites · 242/242 tests PASS** (run1 30/31 · 241/242); `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `733947e8`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG FE), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `271872e`; cobertura uniones **197/197 (100 %)**, **1.569 tests**; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**..
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Suite backend completa (197 `e2e-spec`) — cobertura de uniones CERRADA:** T1218 (63) + T1231
   (34) + T1232 (38) + T1233 (31) + T1234 (31) = **197/197 (100 %)** y **0** suites sin unión. Lo que
   queda abierto es la **corrida única** de las 197 suites (no hecha: la cobertura es por uniones de
   cinco corridas) y repetir en unión si se quiere una foto única.
6. **From-zero:** sigue en 22 tests (M0–M21); límites declarados en T1218/T1226/T1229/T1230 (M7b–M13
   por API; `trackingType` no configurado en M7 → I02; UI M0–M7).
7. **Playwright funcional completo y gate funcional:** no corridos en T1234 (el root corre lo que
   corresponda; la ronda es backend E2E).
8. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1233 §4): inmutabilidad criptográfica,
   `erp_db` con drift y no certificable, `audit:line-accounts`/`audit:copiar-a:check` preexistentes,
   T05–T11 NA en from-zero, hardware/pasarelas/banco online/migración real fuera del alcance.
9. **Si reaparece el flake de conexión del pool (`uat2-p2-d13-produccion` de T1233):** la opción de
   arnés acordada (no aplicada) es acotar `max` de los pools de specs o cerrar pools entre suites /
   subir `connectionTimeoutMillis` solo en E2E; es opción de arnés, no de producto. En T1234 no hubo
   flakes ni timeouts de entorno.

**P2 — cuando se retome:**

10. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
11. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1234 (a tener en cuenta al seguir):**

- **(a) La quinta unión cerró con un fallo, pero en verde tras triage y fix de spec:** run 1 **30/31
  suites PASS · 241/242 tests PASS**; 1 fallo sin defecto de producto —spec vieja vs T1215 E10—;
  fix mínimo **test-only** (+14/−15) + rerun1 aislado **PASS 11/11** → **31/31 suites PASS · 242/242
  tests PASS**. Sin cambios de producto (`src/` intacto).
- **(b) Spec vieja — `account-master-validation`:** T1214 (`e79a858a`) esperaba import 201 con
  cuenta inactiva y 400 al postear; T1215 (`30ebcf3f`, E10) valida la cuenta inactiva **en
  `importLines`** (`bank-statements.service.ts:265-279`) y responde 400 sin persistir (unitario E10:
  `bank-statements.service.spec.ts:511`). La suite no se volvió a correr tras T1215. Fix test-only de
  la expectativa (commit `befec3c7`; import→400 + mensaje, DRAFT, 0 líneas, 0 asientos; rama válida
  intacta) y `CHANGELOG.md` #132; BE final `733947e8`.
- **(c) Repetición declarada:** `bulk-import`, `commission-flows`, `discount-groups-crud` y
  `withholding-taxes-crud` ya se corrieron en T1220 (sueltas, fuera de las uniones); T1234 las repite
  para cerrar 197/197 y lo anota. No es doble cómputo: la cobertura cuenta cada suite una vez.
- **(d) Cobertura:** T1218 (63) + T1231 (34) + T1232 (38) + T1233 (31) + T1234 (31) = **197 de 197**
  `e2e-spec` (100 %), 0 pendientes; **1.569 tests** en las cinco uniones (599 + 207 + 427 + 94 + 242).
  Es cobertura **por uniones** (cinco corridas), no una corrida única de las 197.
- **(e) Duración:** run 1 **21m47,5 s** de pared (Jest 1.305,945 s), por debajo de la ETA 30–50 min;
  media ≈41 s/suite; las más largas `commission-flows` 92,686 s, `bulk-import` 86,892 s,
  `storefront-channel` 72,051 s, `withholding-taxes-crud` 58,856 s y `account-master-validation`
  57,243 s (la más corta `migrations-history` 17,772 s). Ventana total ≈27 min; rerun 31,2 s.
- **(f) Ruido no bloqueante:** `cron-lock` emite `prisma:error` de constraint única
  (`CronRun_name_slot_key`) dentro de su aserción negativa (5/5 PASS); `A worker process has failed
  to exit gracefully…` (teardown, preexistente), `ExperimentalWarning: VM Modules` y
  `DeprecationWarning` de pg. Ninguno afecta veredictos.
- **(g) Node v24.22.3, no 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3; `.nvmrc` fija
  24.21.0 (no localizado en la máquina) y `C:\Program Files\nodejs` es v24.14.0. Jest/npm corrieron
  con el binario del runtime; se declara desviación de versión, no fallo.
- **(h) Documental:** `AGENTS.md` y las declaraciones **no cambian** (`e2e-spec` 197; Playwright 196
  specs; from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30); **sí** se abre
  `backend-erp/CHANGELOG.md` #132 (fix test-only + quinta unión); sin CHANGELOG FE; este plan, la
  fila T1234 y los bloques de T1233–T1228 completan la escritura; `recorrido-humano-desde-cero.md`
  no se toca.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-prepare.log` | `prepare` inicial (09:56:53–09:57:25, **EXIT 0**, 32,2 s): esquema en sync, **140 migraciones** al día |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-prepare-final.log` | `prepare` final (10:20:29–10:20:42, **EXIT 0**, 12,8 s): BD en sync, **140 migraciones**; 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-run1.log` | Salida completa de Jest del **Run 1** (31 374 B, UTF-16LE): **30 líneas `PASS` y 2 `FAIL`** (el único fallo aparece dos veces); `Test Suites: 1 failed, 30 passed, 31 total`; `Tests: 1 failed, 241 passed, 242 total`; `Time: 1305.945 s`; incluye el `Expected 201 / Received 400` de `account-master-validation:642` y el `prisma:error` esperado de `cron-lock` |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-run1.json` | Resultado Jest (136 494 B): 31 suites, 242 tests; `numFailedTestSuites=1`, `numFailedTests=1`, `numRuntimeErrorTestSuites=0`; duraciones e inicio/fin por suite (usado para §3.1; coincide con el log y el CSV) |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-run1.meta` | `START=2026-12-23 09:57:33`, `END=2026-12-23 10:19:21`, `DURATION_S=1307.5`, `JEST_EXIT=1`, `SUITES=31`, `NODE=v24.22.3`, `JSON_EXISTS=True`, `LOG_BYTES=31374` |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-suites.csv` | Tabla por suite derivada del JSON/log en orden real: `Suite,Status,Tests,Passed,Failed,DurationS,Start,End` (31 filas; `account-master-validation` FAIL 10/11 en su sitio real, 57,243 s) |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-reruns.csv` | Resumen de reruns: `Run,Suite,Status,Tests,Passed,Failed,DurationS,Start,End,JestTimeS,WallS,JEST_EXIT` (1 fila: rerun1, PASS 11/11, 29,985 s, `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-rerun1-account-master-validation.{log,json,meta}` | rerun1 aislado (10:19:41–10:20:12; **1/1 suite · 11/11 tests PASS**; suite 29,985 s; Jest 30,941 s; pared 31,2 s; `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-spec-fix.diff` | Diff del fix test-only de spec (3 716 B): `1 file changed, 14 insertions(+), 15 deletions(-)`, sólo `test/account-master-validation.e2e-spec.ts` |
| `%TEMP%\purchase-audit-fase2\t1234-backend-union-informe.md` | Informe del run (`t1234-backend-union`): comandos, totales por bloque, PASS/FAIL por suite en orden real, triage del fallo, fix de spec, rerun, estado final, límites |
| `%TEMP%\purchase-audit-fase2\t1234-static.json` (y `t1234-static.cjs`) | Lista estática de las 31 suites, títulos `describe`, `it`/`it.each` (242) y comprobación de disjunción con las uniones anteriores |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-informe.md`, `t1232-backend-union-informe.md`, `t1231-backend-union-informe.md`, `t1218-backend-e2e-min-informe.md` y `t1218-backend-min-list.json` | Uniones anteriores (63/599, 34/207, 38/427 y 31/94); listas usadas para la disjunción y la cobertura acumulada |
| `backend-erp/test/*.e2e-spec.ts` (197) | Las 31 suites ejecutadas y el resto del universo `e2e-spec`; sólo cambia `test/account-master-validation.e2e-spec.ts` (+14/−15, test-only) |
| `backend-erp/src/bank-statements/bank-statements.service.ts` (`:265-279`) y `bank-statements.service.spec.ts` (`:511`) | Contexto del triage: `assertUsableAccountingAccounts` en `importLines` (T1215 E10); sin cambios en T1234 |
| `docs/plans/certificacion-integral-t1220.md` | Antecedente de las 4 suites que repiten (`bulk-import`, `commission-flows`, `discount-groups-crud`, `withholding-taxes-crud`), corridas sueltas en T1220 |
| `AUDIT.md` (fila T1234) y este plan | Ledger y detalle de la ronda |
| `docs/plans/certificacion-integral-t1233.md`, T1232, T1231, T1230, T1229, T1228 | Planes actualizados con bloque «Actualización T1234» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1234 (22 tests; sin cambios) |
| `docs-t1234-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures`, `git diff --check` |

**Las 31 suites ejecutadas en T1234 (conteo directo, 2026-12-23):** `account-master-validation`,
`app`, `approvals-wiring`, `branch-default-warehouse`, `brands`, `bulk-import`, `commission-flows`,
`concurrency-confirmations`, `concurrency-documents`, `cron-lock`, `dashboard-reserva-final`,
`discount-groups-crud`, `invalid-ids`, `item-operates-in-every-warehouse`,
`item-warehouse-accounts-idempotent`, `item-warehouse-accounts`, `low-stock-zero`,
`maestros-contrato`, `migrations-history`, `onboarding-tenant-vacio`, `pricing-tenantid`,
`production-resources`, `query-manager`, `reviews`, `setup-base-masters`, `stock-opening`,
`storefront-channel`, `tenant-seed`, `uom-groups`, `web-orders`, `withholding-taxes-crud`.

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1234-*`, `%TEMP%\t1234-static.json`
(lista estática y las 31 restantes) y `%TEMP%\docs-t1234-*`; no se commitea ningún temporal. La ronda
no deja `e2e-cert-retain.config.ts` ni otro fichero en el árbol.

---

## 6. Límites honestos

- **Sin cambios de producto:** `backend-erp` sólo cambia por el fix **test-only** de spec
  (`test/account-master-validation.e2e-spec.ts`, commit `befec3c7`, +14/−15) y `CHANGELOG.md` #132;
  `src/`, schema y
  migración intactos. `erp-frontend` queda en `f8170f10`; sin CHANGELOG FE. **On-prem** queda en
  **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**; UAT `erp_uat2` no
  re-verificada.
- **Alcance = 31 suites / 242 tests**, no una corrida única de 197: T1218 (63/599) + T1231 (34/207) +
  T1232 (38/427) + T1233 (31/94) + T1234 (31/242) = **197 de 197** `e2e-spec` (100 %) por **unión de
  cinco corridas**, 0 suites sin unión. No es from-zero ni Playwright; no se corre el pre-push ni
  `ci:local` por esta redacción.
- **Run 1: 30/31 suites PASS · 241/242 tests PASS; final consolidado tras fix de spec + rerun1:
  31/31 suites PASS · 242/242 tests PASS.** El único fallo del run 1 no es defecto de producto ni
  flake: `account-master-validation` tenía una spec vieja contra T1215 (E10) —1 test de 11: import de
  extracto con cuenta inactiva esperado 201, actual 400—. Se corrigió con un fix mínimo test-only
  (+14/−15, autorizado por el lead) y se verificó con un rerun1 aislado PASS 11/11. La lista se
  ejecutó completa: 31/31 suites propuestas existían y corrieron; ninguna se excluyó ni se añadió.
  **No se repitió el run completo de 31 suites tras el fix**: el cierre se sostiene en el rerun1
  aislado de la única suite corregida y en que no se cambió `src/`.
- **`erp_test`:** `prepare` inicial 09:56:53–09:57:25 **EXIT 0** (32,2 s) y final 10:20:29–10:20:42
  **EXIT 0** (12,8 s); esquema en sync, **140 migraciones**, 140/140 aplicadas, 0
  unfinished/rolled-back, 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
  `erp_db` y `erp_uat2` no se tocan.
- **Duración:** run 1 **21m47,5 s** de pared (Jest 1.305,945 s), por debajo de la ETA 30–50 min;
  media ≈41 s/suite, la más larga `commission-flows` 92,686 s. Ventana total ≈27 min; rerun 31,2 s
  (30,941 s de Jest).
- **Node v24.22.3 frente a `.nvmrc` 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3 (no hay
  24.21.0 localizado; `C:\Program Files\nodejs` es v24.14.0). Jest/npm corrieron con el binario del
  runtime; desviación de versión declarada, no fallo.
- **Ruido no bloqueante:** `cron-lock` emite `prisma:error` de constraint única dentro de su
  aserción negativa (5/5 PASS); `A worker process has failed to exit gracefully…` (teardown,
  preexistente), `ExperimentalWarning: VM Modules` y `DeprecationWarning` de pg. No afectan
  veredictos; el rerun sale `EXIT=0`.
- **Huecos previos que siguen abiertos:** corrida única de las 197 suites (la cobertura es por
  uniones); from-zero con límites (M7b–M13 por API, `trackingType` no configurado en M7 → I02);
  Playwright funcional completo no corrido; inmutabilidad criptográfica inexistente; `erp_db` con
  drift y no certificable; `audit:line-accounts` y `audit:copiar-a:check` preexistentes; hardware,
  pasarelas, banco online y migración real fuera de alcance.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; from-zero 22;
  `date-class-apariciones` 1768; `audit:agents-figures` 30/30), así que no se toca ni se añaden
  declaraciones. `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push (los corre el root). Los `docs-t1234-*` son de la redacción, no
  sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| `733947e8` | cabecera, §0, §2.1, §2.2, §3.2, §4 (P0 #1 y #2), §6, §7; fila T1234 de `AUDIT.md`; bloques «Actualización T1234» | **Puesto**: HEAD final de `backend-erp` = base `3847160e` + fix `befec3c7` test-only (`+14/−15`) + `backend-erp/CHANGELOG.md` #132 (`733947e8`, commit del CHANGELOG; árbol BE limpio) |
| `271872e` | cabecera, §0, §4 (P0 #2), §7; fila T1234 de `AUDIT.md`; bloques «Actualización T1234» | **Puesto**: commit raíz de T1234 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §0, §4 (P0 #2), §7; fila T1234 de `AUDIT.md`; bloques «Actualización T1234» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1234*.log`), backend spec-only **`befec3c7`** + `CHANGELOG.md` #132 **`733947e8`**; pre-push BE **440 suites / 6.168 tests PASS** (`root-be-push-t1234.log`), origin y deploy en `733947e8`; `account-master-validation` PASS tras fix (rerun1 11/11) → **31/31 suites · 242/242 tests PASS** (run1 30/31 · 241/242); `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `733947e8`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG FE), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `271872e`; cobertura uniones **197/197 (100 %)**, **1.569 tests**; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**. |
| `3847160e` | cabecera, §0, §1, §2.1, §2.2, §4, §6, §7; fila T1234 de `AUDIT.md`; bloques «Actualización T1234» | **Puesto**: base de `backend-erp` (cierre T1232); el run 1 corre sobre este HEAD; ya no es el HEAD final: ver `733947e8` |
| `f8170f10` | cabecera, §0, §1, §2.1, §4, §6, §7; fila T1234 de `AUDIT.md`; bloques «Actualización T1234» | **Puesto**: `erp-frontend` cierre T1230 (sin cambios en T1234; sin CHANGELOG FE nuevo) |
| `0a4d03a` | cabecera, §7 | **Puesto**: raíz base de T1234 (cierre de hash de T1233); no es el HEAD final: ver `271872e` |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6, §7 | **Puesto**: on-prem sin re-despliegue (verificado en T1225) |
| Resultado del run 1 / triage / fix / rerun / gates | cabecera, §0, §1, §2.2, §2.3, §3.1–§3.5, §4 (P0 #1 y Hallazgos), §5, §6; fila T1234 de `AUDIT.md`; bloques «Actualización T1234» | **Rellenado por `docs-t1234`** con los logs/informe/diff del run (`t1234-*`) y los `docs-t1234-*` |
| Placeholder de la redacción | este plan | `docs-t1234` (task-174): redacta el plan, actualiza T1233/T1232/T1231/T1230/T1229/T1228 y `AUDIT.md`; redacta `backend-erp/CHANGELOG.md` #132; no toca producto, tests ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1234` (task-174) creó este plan, añadió «Actualización T1234» en
T1233/T1232/T1231/T1230/T1229/T1228, la fila T1234 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y redactó `backend-erp/CHANGELOG.md` #132; **no tocó** producto (`src/`, schema,
migración), tests ni `docs/plans/recorrido-humano-desde-cero.md`; **no commiteó**. Run, triage, fix,
rerun y gates de la redacción rellenos; el BE final quedó en `733947e8` (puesto); cerrados por el root: raíz `271872e` y **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1234*.log`), backend spec-only **`befec3c7`** + `CHANGELOG.md` #132 **`733947e8`**; pre-push BE **440 suites / 6.168 tests PASS** (`root-be-push-t1234.log`), origin y deploy en `733947e8`; `account-master-validation` PASS tras fix (rerun1 11/11) → **31/31 suites · 242/242 tests PASS** (run1 30/31 · 241/242); `erp_test` canónica (`prepare` final EXIT 0, 140/140 migraciones); **sin cambios de producto** (BE `733947e8`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG FE), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `271872e`; cobertura uniones **197/197 (100 %)**, **1.569 tests**; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**..
