# T1233 — Certificación integral: cuarta unión E2E backend (reservas/FRC/importación restante, documentos/servicios, flujos UAT, sucursales y stock/inventario) — 31 suites sobre `erp_test`; sin cambios de producto; BE `3847160e`; FE `f8170f10`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1233` (task-172) ·
> **Estado: CERRADO con triage — run 1: 30/31 suites PASS · 89/94 tests PASS; 1 fallo triado
> (`uat2-p2-d13-produccion`: timeout de conexión del pool pg → 500 en `PATCH /api/items` y 5 tests
> en cascada; flake/entorno) y 2 reruns aislados PASS (5/5) → final consolidado: 31/31 suites PASS ·
> 94/94 tests PASS.**
> **Base:** raíz `185f8a4` (cierre T1232); `backend-erp` `3847160e` (cierre T1232); `erp-frontend`
> `f8170f10` (cierre T1230). **Hashes T1233:** BE `3847160e` (sin cambios; fijo) · FE `f8170f10`
> (sin cambios; fijo) · raíz `d273886`.
> **Run 1 (final; 31 suites): 30/31 suites PASS · 89/94 tests PASS** — `Test Suites: 1 failed, 30
> passed, 31 total`; `Tests: 5 failed, 89 passed, 94 total`; `Snapshots: 0 total`; `Time: 3011.677 s
> (50m11,7s)`; pared 08:25:19–09:15:32 = **3.012,7 s (50m12,7s)**; `JEST_EXIT=1`; 0 skipped/pending
> · 0 todo; Σ duraciones por suite **2.935,768 s** (Jest añade arranque/transformación ≈76 s).
> **Triage:** `uat2-p2-d13-produccion` (5/5 tests FAIL; test 1 `PATCH /api/items/8179` → **500
> `timeout exceeded when trying to connect`** de pg-pool/Prisma, 08:37:26; tests 2–5 en cascada;
> flake/entorno) → **2 reruns aislados PASS** (5/5 tests cada uno; 137,877 s y 139,096 s; `EXIT=0`).
> **Final consolidado: 31/31 suites PASS · 94/94 tests PASS.** **`erp_test` canónica al cierre:**
> `prepare` inicial 08:24:51–08:25:13 **EXIT 0** (22,0 s) y final 09:21:46–09:22:28 **EXIT 0**
> (41,9 s); 140 migraciones, 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas; puertos
> 3000/4200 libres y ningún proceso Jest/Playwright/E2E residual.
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario. **Cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1233.log`), backend **31/31 suites · 94/94 tests PASS** con reruns (run1 30/31 suites · 89/94 tests; `uat2-p2-d13-produccion` falló por timeout de conexión pg-pool en `PATCH /api/items` y 5 tests en cascada → **2 reruns aislados PASS 5/5**, flake/entorno; sin fix ni cambios; Jest run1 3.011,677 s = 50m11,7s; pared 3.012,7 s; `t1233-backend-union-run1.log/.json`; `erp_test` canónica: prepare final EXIT 0, 140/140 migraciones), **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG nuevo), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `d273886`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **166/197 (84,3 %)**, 31 restantes.
>
> **Qué es.** Cuarta unión E2E backend sobre `erp_test`, continuación de la primera unión de T1218
> ([`docs/plans/certificacion-integral-t1218.md`](certificacion-integral-t1218.md) §8: **63 suites /
> 599 tests PASS**, 53m42s con rerun), de la segunda de T1231
> ([`docs/plans/certificacion-integral-t1231.md`](certificacion-integral-t1231.md) §3: **34 suites /
> 207 tests PASS**, 21m48,2s) y de la tercera de T1232
> ([`docs/plans/certificacion-integral-t1232.md`](certificacion-integral-t1232.md) §3: **38 suites /
> 427 tests PASS**, 40m13,8s de run 1 + 3 reruns). Tras T1218, T1231 y T1232 quedaban **62** de las
> **197** `e2e-spec` sin unión; T1233 ejecuta ahora **31** en cinco bloques: **reservas/FRC/importación
> restante (13)**, **documentos/servicios (8)**, **flujos UAT (6)**, **sucursales (2)** y
> **stock/inventario (2)**. La ronda es **corrida + documentación**: no cambia producto, tests ni
> specs; no toca `erp-frontend`, no re-despliega on-prem ni Railway y no abre CHANGELOG. **Resultado:
> run 1 30/31 suites PASS · 89/94 tests PASS → 1 fallo flake triado con 2 reruns PASS → final
> consolidado 31/31 suites PASS · 94/94 tests PASS.**
>
> **Las 31 suites (por bloque):**
> - **Reservas/FRC/importación restante (13):** `f2-reserva-factura-final`,
>   `frc-tracking-inheritance`, `from-multi-idempotency`, `landed-cost-transit-warehouse`,
>   `landed-cost-types-csv`, `t270-enters-purchase-books`, `t277a-receipt-invoicedqty-frc`,
>   `t277b-return-invoicedqty`, `t289a-reconciliation-duplicada`,
>   `t289b-delivery-multi-frv-vinculo`, `t289c-manual-invoice-receipt-header`,
>   `t779-reserve-status-sweep`, `t802-reserve-from-delivery-tax`.
> - **Documentos/servicios (8):** `service-credit-note`, `service-credit-note-purchase`,
>   `service-lines`, `credit-note-reason`, `credit-note-return-pending`,
>   `delivery-reserve-concurrency`, `order-header-patch`, `received-qty-drift`.
> - **Flujos UAT (6):** `uat-f3-copy-period`, `uat2-f3-obs2-transito`, `uat2-p2-d13-produccion`,
>   `uat2-p2-d5-bitacora`, `uat2-p2-n11-base-column`, `uat2-p2-obs1-confirm-sale`.
> - **Sucursales (2):** `sucursales-circuito-a`, `sucursales-equivalencia`.
> - **Stock/inventario (2):** `opening-balances`, `stock-initial-tracking`.
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1218.md` (diseño y **§8**),
> `docs/plans/certificacion-integral-t1231.md` (plan y **§3/§5**), `docs/plans/certificacion-integral-t1232.md`
> (plan y **§3/§5**), `docs/plans/certificacion-integral-t1230.md`, `AUDIT.md` (filas T1218, T1231 y
> T1232), `t1218-backend-e2e-min-informe.md`, `t1218-backend-min-list.json`,
> `t1218-backend-min-files.txt`, `t1231-backend-union-informe.md`, `t1232-backend-union-informe.md`,
> los 31 `backend-erp/test/*.e2e-spec.ts` (títulos `describe` y recuento estático de `it`), el listado
> de las 62 suites restantes de T1232 §5, `git status`/`git log` de los tres repos, y del run T1233:
> `t1233-backend-union-run1.log`/`.json`/`.meta`, `t1233-backend-union-suites.csv`,
> `t1233-backend-union-reruns.csv`, `t1233-backend-union-rerun1/2-uat2-p2-d13-produccion.*`,
> `t1233-backend-union-informe.md`, `t1233-backend-union-prepare.log` y
> `t1233-backend-union-prepare-final.log`. Las cifras salen de esos logs/informe; lo no medido queda
> como límite.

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

**T1233 es la cuarta unión E2E backend: 31 suites / 94 tests sobre `erp_test` en cinco bloques que
quedaban fuera de T1218, T1231 y T1232 —reservas/FRC/importación restante, documentos/servicios,
flujos UAT, sucursales y stock/inventario—. El run 1 cerró con 30/31 suites PASS · 89/94 tests PASS;
el único fallo (`uat2-p2-d13-produccion`, 5 tests en cascada por un timeout de conexión del pool pg
en el primer `PATCH /api/items`) es un flake/entorno que no reproduce: 2 reruns aislados PASS (5/5) y
el final consolidado queda en 31/31 suites PASS · 94/94 tests PASS.** T1218 (§8) corrió **63 suites /
599 tests**, T1231 (§3) **34 suites / 207 tests** y T1232 (§3) **38 suites / 427 tests**; con las tres
quedaron **62 de 197 `e2e-spec`** sin correr en unión. T1233 ejecuta **31** de esas 62 en una sola
invocación de Jest, con `prepare` de `erp_test` al inicio y al final:

- **Run 1 (final; 31 suites): 30/31 suites PASS · 89/94 tests PASS** — `Test Suites: 1 failed, 30
  passed, 31 total`; `Tests: 5 failed, 89 passed, 94 total`; `Snapshots: 0 total`; **Jest 3.011,677 s
  (50m11,7s)**; pared **3.012,7 s (50m12,7s)**; `JEST_EXIT=1`; 0 skipped/pending · 0 todo. Σ
  duraciones por suite **2.935,768 s**. Por bloque: reservas/FRC/importación restante **13/13 ·
  39/39**, documentos/servicios **8/8 · 20/20**, flujos UAT **5/6 · 14/19** (el fallo),
  sucursales **2/2 · 9/9**, stock/inventario **2/2 · 7/7**.
- **Triage (1 fallo, sin tocar producto ni spec):** `uat2-p2-d13-produccion` — **5/5 tests FAIL**
  (104,272 s; 08:35:50–08:37:35). Test 1: `expect(patched.status).toBe(200)` → **500** en `PATCH
  /api/items/8179` (`:121`/`:203`); log: `timeout exceeded when trying to connect` (pg-pool → Prisma
  adapter-pg → `ItemsService.findOne`/`update`, 08:37:26; `requestId` `25149338-a285-40be-937f-ba3a65c1b920`);
  tests 2–5 en cascada (status `undefined`, 404, 400, 400). **Flake/entorno** (timeout de adquisición
  de conexión del pool en corrida larga; `PRISMA_POOL_OPTIONS {max:50, connectionTimeoutMillis:5000,
  idleTimeoutMillis:300000}`, `src/prisma/prisma-client.factory.ts:22-25`; PG local
  `max_connections=100`; dos pools por suite). **No es spec vieja ni defecto de producto.**
- **Reruns (2, aislados, sin cambios):** rerun1 09:15:58–09:18:22 **PASS 1/1 suite · 5/5 tests**
  (suite 137,877 s; Jest 141,497 s; pared 143,7 s; `EXIT=0`); rerun2 09:18:31–09:20:55 **PASS 1/1 ·
  5/5** (suite 139,096 s; Jest 142,608 s; pared 144,1 s; `EXIT=0`). **Final consolidado: 31/31 suites
  PASS · 94/94 tests PASS.** Extra: 287,8 s de pared / 284,105 s de Jest.
- **Sin cambios de producto** (tampoco de specs): BE `3847160e`, FE `f8170f10`; **sin CHANGELOG
  nuevo**; sin migración; on-prem **b.50/b.51** sin re-despliegue; Railway diferido; UAT `erp_uat2`
  no re-verificada.
- **Cobertura:** con T1218 + T1231 + T1232 + T1233, **166 de 197 `e2e-spec`** cubiertos en unión
  (63 + 34 + 38 + 31, disjuntas; 84,3 %) y **31** pendientes. T1233 **no** es la suite completa.
- **Hashes y cierre:** BE `3847160e`; FE `f8170f10`; raíz `d273886`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1233.log`), backend **31/31 suites · 94/94 tests PASS** con reruns (run1 30/31 suites · 89/94 tests; `uat2-p2-d13-produccion` falló por timeout de conexión pg-pool en `PATCH /api/items` y 5 tests en cascada → **2 reruns aislados PASS 5/5**, flake/entorno; sin fix ni cambios; Jest run1 3.011,677 s = 50m11,7s; pared 3.012,7 s; `t1233-backend-union-run1.log/.json`; `erp_test` canónica: prepare final EXIT 0, 140/140 migraciones), **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG nuevo), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `d273886`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **166/197 (84,3 %)**, 31 restantes..

**En una frase:** T1233 corre la cuarta unión E2E backend —**31 suites / 94 tests** de
reservas/FRC/importación restante (13), documentos/servicios (8), flujos UAT (6), sucursales (2) y
stock/inventario (2)— sobre `erp_test`: run 1 **30/31 suites PASS · 89/94 tests PASS** con un solo
fallo (`uat2-p2-d13-produccion`, timeout de conexión del pool pg) que 2 reruns aislados dejan en
**PASS 5/5** → **final consolidado 31/31 suites PASS · 94/94 tests PASS**, **sin tocar producto ni
specs**: BE `3847160e`, FE `f8170f10`, on-prem **b.50/b.51** sin re-despliegue, Railway diferido;
con T1218, T1231 y T1232, **166 de 197 `e2e-spec`** cubiertos en unión y **31** pendientes.

| Frente T1233 | Movimiento | Estado |
|---|---|---|
| **Reservas/FRC/importación restante — 13 suites** | `f2-reserva-factura-final`, `frc-tracking-inheritance`, `from-multi-idempotency`, `landed-cost-transit-warehouse`, `landed-cost-types-csv`, `t270-enters-purchase-books`, `t277a-receipt-invoicedqty-frc`, `t277b-return-invoicedqty`, `t289a-reconciliation-duplicada`, `t289b-delivery-multi-frv-vinculo`, `t289c-manual-invoice-receipt-header`, `t779-reserve-status-sweep`, `t802-reserve-from-delivery-tax` | **13/13 PASS · 39/39 tests PASS** (run 1; Σ 1.288,497 s) |
| **Documentos/servicios — 8 suites** | `service-credit-note`, `service-credit-note-purchase`, `service-lines`, `credit-note-reason`, `credit-note-return-pending`, `delivery-reserve-concurrency`, `order-header-patch`, `received-qty-drift` | **8/8 PASS · 20/20 tests PASS** (run 1; Σ 729,757 s) |
| **Flujos UAT — 6 suites** | `uat-f3-copy-period`, `uat2-f3-obs2-transito`, `uat2-p2-d13-produccion`, `uat2-p2-d5-bitacora`, `uat2-p2-n11-base-column`, `uat2-p2-obs1-confirm-sale` | Run 1 **5/6 PASS · 14/19 tests** (falla `uat2-p2-d13-produccion`, 0/5, flake de pool); tras 2 reruns **6/6 PASS · 19/19 tests** (Σ run 1 564,675 s) |
| **Sucursales — 2 suites** | `sucursales-circuito-a`, `sucursales-equivalencia` | **2/2 PASS · 9/9 tests PASS** (run 1; Σ 185,561 s) |
| **Stock/inventario — 2 suites** | `opening-balances`, `stock-initial-tracking` | **2/2 PASS · 7/7 tests PASS** (run 1; Σ 167,278 s) |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE** `3847160e`; **FE** `f8170f10`; on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE sin cambios** / **FE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

---

## 1. Objetivo y alcance

**Objetivo.** Ampliar la cobertura E2E backend de la certificación integral ejecutando las **31
suites** de las 62 que quedaron fuera de T1218 (63 suites / 599 tests), T1231 (34 suites / 207 tests)
y T1232 (38 suites / 427 tests), agrupadas en los cinco bloques que restan: **reservas/FRC/importación
restante, documentos/servicios, flujos UAT, sucursales y stock/inventario**. En concreto, T1233:

1. **Correr las 31 suites** en una sola invocación de Jest E2E sobre `erp_test`, con
   `npm run test:e2e:prepare` al inicio y al final, y registrar PASS/FAIL y tiempo por suite, totales
   de suites/tests/tiempo, reruns y triage, y estado final de `erp_test`.
2. **Triagear los fallos** y dejar en verde el resultado final con reruns aislados, sin tocar producto
   ni specs: el único fallo del run 1 se re-corre aislado dos veces y se documenta como flake/entorno.
3. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1233) y en los bloques
   «Actualización T1233» de T1227–T1232, con la evidencia en `%TEMP%\purchase-audit-fase2\t1233-*`.
4. **Declarar los límites con honestidad**: no es la suite completa de 197 `e2e-spec`; con T1218,
   T1231, T1232 y T1233 quedan **166 de 197** suites cubiertas en unión (63 + 34 + 38 + 31, disjuntas;
   84,3 %) y **31** pendientes. No es from-zero, no es Playwright, no toca `erp_db` ni `erp_uat2` ni
   on-prem.
5. **No cambiar producto** (tampoco tests ni specs): `backend-erp` queda en `3847160e`;
   `erp-frontend` en `f8170f10`; sin CHANGELOG nuevo; sin migración; on-prem **b.50/b.51** sin
   re-despliegue; Railway diferido.
6. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright **196** specs; from-zero
   **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; actualizar
   `AUDIT.md` (fila T1233), T1232/T1231/T1230/T1229/T1228/T1227 («Actualización T1233») y este plan;
   `AGENTS.md`/declaraciones no cambian; `docs/plans/recorrido-humano-desde-cero.md` **no se toca**.

**Alcance exacto — las 31 suites y su encuadre.** Todas viven en `backend-erp/test/*.e2e-spec.ts` y
jalan sobre `erp_test` (cada suite crea y limpia su tenant). La lista ejecutada, en orden de
`--runTestsByPath` (13 + 8 + 6 + 2 + 2), es la de §2.2; los títulos de `describe` leídos para
encuadrarlas son:

| Bloque | Suites (tests ejecutados) | Qué afirman (título del `describe`) |
|---|---|---|
| Reservas/FRC/importación restante (13) | `f2-reserva-factura-final` (5), `frc-tracking-inheritance` (4), `from-multi-idempotency` (2), `landed-cost-transit-warehouse` (1), `landed-cost-types-csv` (5), `t270-enters-purchase-books` (2), `t277a-receipt-invoicedqty-frc` (1), `t277b-return-invoicedqty` (1), `t289a-reconciliation-duplicada` (4), `t289b-delivery-multi-frv-vinculo` (2), `t289c-manual-invoice-receipt-header` (7), `t779-reserve-status-sweep` (3), `t802-reserve-from-delivery-tax` (2) | Cierre F2 UAT2: la FRC/FRV es la factura final; lote/serie heredados de la recepción en la FRC; `Idempotency-Key` de `from-multi-*` describe la petición entera; almacén transitorio: PDE y traspaso conservan el costo (T1209); tipos de gasto de importación CSV export/import; `entersPurchaseBooks` como UDF del documento (T270); `invoicedQty` de recepción nacida de FRC (T277A); la devolución no es factura: `invoicedQty` (T277B/T275); `PaymentReconciliation` duplicada del anticipo con plan de cuotas (T289-A1); vínculo de la entrega multi-FRV y cifras que publica (T289-A2); vínculo de CABECERA factura de compra ↔ recepción y guard T865 en el alta manual (T289-A3); la F. Reserva con saldo nace OPEN (T779); la FRV desde entrega conserva el indicador fiscal (T802) |
| Documentos/servicios (8) | `service-credit-note` (1), `service-credit-note-purchase` (1), `service-lines` (2), `credit-note-reason` (2), `credit-note-return-pending` (6), `delivery-reserve-concurrency` (1), `order-header-patch` (3), `received-qty-drift` (4) | NC de servicio (línea sin artículo); NC de compra de servicio (línea sin artículo); servicios: línea sin artículo con cuenta; notas de crédito: el motivo declarado se persiste; NC → Devolución: pendiente derivado; entregas: dos simultáneas de la misma reserva; N-15: PATCH de solo cabecera conserva las líneas del pedido; T388: la columna `receivedQty` de compra contra sus recepciones (E2E con fixture) |
| Flujos UAT (6) | `uat-f3-copy-period` (3), `uat2-f3-obs2-transito` (1), `uat2-p2-d13-produccion` (5), `uat2-p2-d5-bitacora` (6), `uat2-p2-n11-base-column` (1), `uat2-p2-obs1-confirm-sale` (3) | UAT F3 N-10: la copia a pedido valida el período cerrado; UAT2 F3 OBS-2: recepción → FRC (factura final), inventario una sola vez y tránsito 0; D13/D10 UAT2: producción — costo real, tiempo real y merma; UAT2 P2 D5: bitácora de producción, ensamblaje y notas de débito; N-11 UAT2: la columna legacy es espejo de la doble expresión; OBS-1 UAT2: `POST /sale-invoices/:id/confirm` |
| Sucursales (2) | `sucursales-circuito-a` (5), `sucursales-equivalencia` (4) | Circuito A: una sucursal con un almacén por punto de venta (T615); Circuito A vs Circuito B: el mismo resultado contable (T616) |
| Stock/inventario (2) | `opening-balances` (5), `stock-initial-tracking` (2) | Apertura de saldos: kardex, asiento e idempotencia; stock inicial con lote/serie (UAT-F1) |

*(Tests = los `it` ejecutados; suman 39 + 20 + 19 + 9 + 7 = **94**, y coinciden con el recuento
estático de los 31 ficheros y con el run 1. El orden real de ejecución y los tiempos por suite están
en §3.1. El informe del run (`t1233-backend-union-informe.md` §4) agrupa además por dominio operativo
en 4 bloques —Reservas/FRC/compras/stock 18/54, Documentos/NC 5/12, UAT 6/19, Sucursales 2/9—; los 5
bloques de este plan son el encuadre de la lista de `--runTestsByPath` y suman lo mismo: 31/94.)*

**No es objetivo de T1233:** tocar producto, tests ni specs; re-desplegar on-prem (sin cambios de
producto queda en **b.50/b.51**, verificado en T1225); reintentar Railway (diferido por el usuario);
correr las **31** suites restantes, la suite completa de 197 `e2e-spec`, el from-zero, el Playwright
funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

---

## 2. Cambios T1233

### 2.1 Sin cambios de producto, tests ni specs

- **`backend-erp` queda en `3847160e`** (cierre T1232); **sin commits ni cambios de T1233**: ni
  `src/`, ni schema, ni migración, ni specs. El único fallo del run 1 es un flake de conexión a BD y
  no se corrigió nada (2 reruns PASS).
- **`erp-frontend` queda en `f8170f10`** (cierre T1230); sin cambios ni CHANGELOG FE.
- El resto de la ronda en el repo raíz es documental: este plan, la fila T1233 de `AUDIT.md` y los
  bloques «Actualización T1233» de T1227–T1232.
- **On-prem** sigue en **b.50/b.51** (sin re-despliegue: no hay cambio de producto; verificado en
  T1225); **Railway diferido**; UAT `erp_uat2` no re-verificada. `erp_db` no se toca.

### 2.2 Diseño de la corrida (cuarta unión E2E backend)

- **Verificación previa:** `backend-erp` limpio en `main` @ `3847160e`; puertos **3000/4200** sin
  listeners; sin procesos Jest/Playwright/E2E en curso; `erp_test` con 0 sesiones ajenas y
  `_prisma_migrations` 140/140 aplicadas (0 sin terminar, 0 rolled-back) ⇒ `pending=0`.
- **`prepare` inicial** (`t1233-backend-union-prepare.log`, 08:24:51–08:25:13, **22,0 s**):
  `npm run test:e2e:prepare` → **EXIT 0**; `The database is already in sync with the Prisma schema.`;
  **140 migraciones** al día. Sin `db:recreate`, sin reset, sin seed: cada suite crea y limpia su
  tenant.
- **Invocación única de Jest** (secuencial; `maxWorkers: 1` de `test/jest-e2e.json`):
  `node --experimental-vm-modules --max-old-space-size=6144 node_modules/jest/bin/jest.js --config
  ./test/jest-e2e.json --runTestsByPath <31 ficheros> --json --outputFile=<t1233-backend-union-run1.json>`
  → `t1233-backend-union-run1.log` + `.json` + `.meta`; inicio **08:25:19**, fin **09:15:32**. El
  orden de `--runTestsByPath` es el de §1 (reservas/FRC/importación restante → documentos/servicios →
  flujos UAT → sucursales → stock/inventario); el orden real de ejecución lo reordenaron
  `maxWorkers: 1` y la caché de duraciones de Jest (§3.1).
- **Triage y reruns** (mismo Jest y config, sin cambios; detalles en §3.2):
  - `t1233-backend-union-rerun1-uat2-p2-d13-produccion.*` (09:15:58–09:18:22): aislado, **PASS 5/5**.
  - `t1233-backend-union-rerun2-uat2-p2-d13-produccion.*` (09:18:31–09:20:55): aislado, **PASS 5/5**.
  - Sin fix de spec ni de producto: no se modificó ningún fichero de `backend-erp`.
- **`prepare` final** (`t1233-backend-union-prepare-final.log`, 09:21:46–09:22:28, **41,9 s**):
  `npm run test:e2e:prepare` → **EXIT 0**; BD en sync; **140 migraciones** al día; 140/140 aplicadas,
  0 unfinished, 0 rolled-back; 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
- **Node:** el runtime antepuesto al `PATH` (`…\dependencies\node\bin`) mide **v24.22.3**, no
  v24.21.0 (que es el `.nvmrc`); `C:\Program Files\nodejs` es v24.14.0. Jest/npm se ejecutaron con el
  binario del runtime (**v24.22.3**). Desviación de versión declarada, no fallo (informe §1/§9; §6).
- **Sin concurrencia:** no corre ninguna otra suite E2E del backend a la vez (regla 1 de AGENTS.md);
  no se levanta el backend de desarrollo ni Playwright.

### 2.3 CHANGELOG — no se abre ninguno

- **`backend-erp/CHANGELOG.md` no se toca**; **`erp-frontend/CHANGELOG.md` no se toca**. T1233 no
  cambia producto, tests ni specs (el fallo del run 1 es un flake de entorno y no se corrigió nada),
  así que no hay entrada nueva que registrar. El registro de la ronda es este plan, `AUDIT.md` y los
  bloques de T1227–T1232.

### 2.4 On-prem y Railway

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue (health 200 y conteos
  idénticos verificados en T1225; demo b.50 632 s, TLS b.51 181 s).
- **UAT `erp_uat2`:** no re-verificada en T1233.
- **Railway:** diferido por decisión del usuario; backend productivo sigue sin verificar.

---

## 3. Resultados medidos

### 3.1 Run 1 (final; 31 suites) — 30/31 suites PASS · 89/94 tests PASS

**Invocación única** (`t1233-backend-union-run1.log`/`.json`/`.meta`; 31 suites; Node **v24.22.3**;
inicio **08:25:19**, fin **09:15:32** local; **3.011,677 s de Jest = 50m11,7s**; pared del job
**3.012,7 s = 50m12,7s**; `Test Suites: 1 failed, 30 passed, 31 total`; `Tests: 5 failed, 89 passed,
94 total`; `Snapshots: 0 total`; `JEST_EXIT=1`; 0 skipped/pending · 0 todo; **1 fallo triado**, ver
§3.2; Σ duraciones por suite **2.935,768 s** (Jest añade arranque/transformación ≈76 s); `erp_test`
canónica al cierre tras el triage: `prepare` final `EXIT=0`, 140/140 migraciones, 0 sesiones ajenas).

| Bloque | Suites | Tests | Run 1 | Tras 2 reruns | Σ duraciones run 1 (s) |
|---|---:|---:|---|---|---:|
| Reservas/FRC/importación restante | 13 | 39 | **13/13 PASS · 39/39 PASS** | **13/13 PASS · 39/39 PASS** | 1.288,497 |
| Documentos/servicios | 8 | 20 | **8/8 PASS · 20/20 PASS** | **8/8 PASS · 20/20 PASS** | 729,757 |
| Flujos UAT | 6 | 19 | **5/6 PASS · 14/19 PASS** (falla `uat2-p2-d13-produccion`, 0/5, flake de pool) | **6/6 PASS · 19/19 PASS** | 564,675 |
| Sucursales | 2 | 9 | **2/2 PASS · 9/9 PASS** | **2/2 PASS · 9/9 PASS** | 185,561 |
| Stock/inventario | 2 | 7 | **2/2 PASS · 7/7 PASS** | **2/2 PASS · 7/7 PASS** | 167,278 |
| **Total** | **31** | **94** | **30/31 suites · 89/94 tests** | **31/31 suites · 94/94 tests** | **2.935,768** |

Comprobación aritmética: 39 + 20 + 19 + 9 + 7 = **94** tests; 13 + 8 + 6 + 2 + 2 = **31** suites; la
suma de duraciones por suite es 1.288,497 + 729,757 + 564,675 + 185,561 + 167,278 = **2.935,768 s**
y Jest añade arranque/transformación hasta 3.011,677 s. El informe del run (`t1233-backend-union-informe.md`
§4) publica 4 dominios operativos —Reservas/FRC/compras/stock **18/54**, Documentos/NC **5/12**, UAT
**6/19**, Sucursales **2/9**—, que suman lo mismo (31/94).

**PASS/FAIL y tiempo por suite (orden real de ejecución; 30 PASS y 1 FAIL en run 1):**

| # | Suite | Bloque | Tests | Run 1 | Tiempo (s) | Inicio–Fin | Final |
|---:|---|---|---:|---|---:|---|---|
| 1 | `landed-cost-transit-warehouse` | Res/FRC | 1 | **PASS** | 90,084 | 08:25:23–08:26:53 | PASS |
| 2 | `f2-reserva-factura-final` | Res/FRC | 5 | **PASS** | 135,456 | 08:26:55–08:29:11 | PASS |
| 3 | `service-credit-note-purchase` | Doc/serv. | 1 | **PASS** | 127,482 | 08:29:13–08:31:21 | PASS |
| 4 | `t270-enters-purchase-books` | Res/FRC | 2 | **PASS** | 89,749 | 08:31:22–08:32:52 | PASS |
| 5 | `uat2-p2-n11-base-column` | UAT | 1 | **PASS** | 171,368 | 08:32:57–08:35:48 | PASS |
| 6 | `uat2-p2-d13-produccion` | UAT | 5 | **FAIL** (0/5 tests; 500 por timeout de conexión del pool pg) | 104,272 | 08:35:50–08:37:35 | **PASS** rerun1 (5/5) y rerun2 (5/5) |
| 7 | `landed-cost-types-csv` | Res/FRC | 5 | **PASS** | 99,875 | 08:37:37–08:39:16 | PASS |
| 8 | `credit-note-return-pending` | Doc/serv. | 6 | **PASS** | 75,485 | 08:39:19–08:40:35 | PASS |
| 9 | `stock-initial-tracking` | Stock | 2 | **PASS** | 96,370 | 08:40:39–08:42:15 | PASS |
| 10 | `service-credit-note` | Doc/serv. | 1 | **PASS** | 84,825 | 08:42:17–08:43:42 | PASS |
| 11 | `sucursales-equivalencia` | Sucursal | 4 | **PASS** | 108,256 | 08:43:44–08:45:32 | PASS |
| 12 | `uat-f3-copy-period` | UAT | 3 | **PASS** | 52,078 | 08:45:33–08:46:25 | PASS |
| 13 | `t277a-receipt-invoicedqty-frc` | Res/FRC | 1 | **PASS** | 98,852 | 08:46:27–08:48:06 | PASS |
| 14 | `from-multi-idempotency` | Res/FRC | 2 | **PASS** | 106,075 | 08:48:08–08:49:54 | PASS |
| 15 | `credit-note-reason` | Doc/serv. | 2 | **PASS** | 111,286 | 08:49:56–08:51:48 | PASS |
| 16 | `frc-tracking-inheritance` | Res/FRC | 4 | **PASS** | 110,532 | 08:51:50–08:53:40 | PASS |
| 17 | `uat2-p2-d5-bitacora` | UAT | 6 | **PASS** | 44,615 | 08:53:42–08:54:27 | PASS |
| 18 | `t277b-return-invoicedqty` | Res/FRC | 1 | **PASS** | 79,672 | 08:54:29–08:55:48 | PASS |
| 19 | `uat2-f3-obs2-transito` | UAT | 1 | **PASS** | 46,626 | 08:55:49–08:56:36 | PASS |
| 20 | `delivery-reserve-concurrency` | Doc/serv. | 1 | **PASS** | 47,239 | 08:56:38–08:57:25 | PASS |
| 21 | `t289a-reconciliation-duplicada` | Res/FRC | 4 | **PASS** | 59,111 | 08:57:26–08:58:25 | PASS |
| 22 | `uat2-p2-obs1-confirm-sale` | UAT | 3 | **PASS** | 145,716 | 08:58:28–09:00:53 | PASS |
| 23 | `sucursales-circuito-a` | Sucursal | 5 | **PASS** | 77,305 | 09:00:56–09:02:13 | PASS |
| 24 | `t289b-delivery-multi-frv-vinculo` | Res/FRC | 2 | **PASS** | 98,739 | 09:02:14–09:03:53 | PASS |
| 25 | `t802-reserve-from-delivery-tax` | Res/FRC | 2 | **PASS** | 72,156 | 09:03:55–09:05:07 | PASS |
| 26 | `t779-reserve-status-sweep` | Res/FRC | 3 | **PASS** | 114,164 | 09:05:10–09:07:04 | PASS |
| 27 | `service-lines` | Doc/serv. | 2 | **PASS** | 89,597 | 09:07:06–09:08:36 | PASS |
| 28 | `received-qty-drift` | Doc/serv. | 4 | **PASS** | 83,728 | 09:08:39–09:10:03 | PASS |
| 29 | `opening-balances` | Stock | 5 | **PASS** | 70,908 | 09:10:05–09:11:16 | PASS |
| 30 | `order-header-patch` | Doc/serv. | 3 | **PASS** | 110,115 | 09:11:21–09:13:11 | PASS |
| 31 | `t289c-manual-invoice-receipt-header` | Res/FRC | 7 | **PASS** | 134,032 | 09:13:16–09:15:30 | PASS |

**Sin FAIL oculto:** el log tiene **30 líneas `PASS` y 2 líneas `FAIL`** (el único fallo aparece dos
veces en el resumen final: `FAIL test/…` y `FAIL ./…`); 0 skipped/pending · 0 todo; las 31 suites
propuestas existían y corrieron; ninguna se excluyó ni se añadió fuera de lista (31/31 existen; 0
solapamiento con T1218, T1231, T1232 y T1219–T1221). El orden real no es el de `--runTestsByPath`:
`maxWorkers: 1` y la caché de duraciones lo reordenaron (empezó por `landed-cost-transit-warehouse`,
90,084 s, y terminó por `t289c-manual-invoice-receipt-header`, 134,032 s). A diferencia de T1232, el
JSON no clobbea ningún `startTime`/`endTime`: las 31 suites tienen duración propia y coinciden con
el log.

### 3.2 Reruns y triage — 1 fallo triado; 2 reruns; final 31/31 · 94/94

**1) `uat2-p2-d13-produccion` — timeout de conexión del pool en corrida larga (5 tests en cascada)
— flake/entorno — sin cambios.** Síntoma del run 1 (104,272 s; 08:35:50–08:37:35): los 5 tests
fallan; el primero es la causa y los otros 4 son cascada porque el fixture no se crea.

- Test 1 «ejecuta el ciclo hasta el cierre (emisión, partes, recibo con merma y cierre)»:
  `expect(patched.status).toBe(200)` → **Expected 200, Received 500** (`test/uat2-p2-d13-produccion.e2e-spec.ts:121`,
  dentro de `prepararFabrica`; caller en `:203`). El log muestra `[Nest] ERROR [ApiException]
  [25149338-a285-40be-937f-ba3a65c1b920] PATCH /api/items/8179 → 500: timeout exceeded when trying to
  connect` (08:37:26) con stack `pg-pool/index.js:45:11` → `PrismaPgAdapter.performIO` →
  `ItemsService.findOne` (`src/items/items.service.ts:1274`) → `update` (`:1344`); además
  `prisma:error timeout exceeded when trying to connect` y `Connection terminated due to connection
  timeout`. Es un fallo de **adquisición de conexión** (5 s), no de lógica ni de aserción.
- Test 2: `closedDetail.body.status` → `undefined` vs `'CLOSED'` (`:263`).
- Test 3: `GET /api/production-reports/orders/:id/cost` → **404** vs 200 (`:271`).
- Test 4: `crearOrdenLiberada` → `POST /api/production-orders` **400** vs 201 (`:303`).
- Test 5: `POST /api/production-orders` **400** vs 201 (`:338`).

**Contexto del pool (hipótesis de causa, no defecto de producto):**
`src/prisma/prisma-client.factory.ts:22-25` define `PRISMA_POOL_OPTIONS = { max: 50,
connectionTimeoutMillis: 5_000, idleTimeoutMillis: 300_000 }`; cada suite crea **dos** pools (el
`PrismaService` de la app vía `bootstrapTestApp` y el `new PrismaClient({ adapter: createPrismaAdapter(...) })`
del spec, `uat2-p2-d13-produccion.e2e-spec.ts:67-70`), y PostgreSQL local tiene `max_connections=100`.
En una corrida larga (`maxWorkers: 1`, 50 min, con suites de hasta 171 s) una saturación/contensión
transitoria del pool hace que un `connect` supere los 5 s ⇒ `timeout exceeded when trying to
connect` ⇒ 500 ⇒ cascada. **No hay evidencia servidor-side**: no se muestreó `pg_stat_activity` en
el instante exacto del fallo (08:37:26) y el log del servidor PG de 2026-12-23 está vacío (0 B); la
clasificación se apoya en el error de `pg-pool`, en que el primer fallo es de conexión y en que **no
reproduce** en aislamiento. Antecedente de la casa: `AUDIT.md:1123` documenta un P2024 por pool
agotado (allí `connection_limit` 21→50); con Prisma 7 el pool lo construye `@prisma/adapter-pg` y el
dueño es `prisma-client.factory.ts`.

**Verificación (sin cambio de código):**
- **rerun1 aislado** (09:15:58–09:18:22): `PASS test/uat2-p2-d13-produccion.e2e-spec.ts (137.877 s)` ·
  1/1 suite · **5/5 tests** · Jest 141,497 s · pared 143,7 s · EXIT 0.
- **rerun2 aislado** (09:18:31–09:20:55): `PASS test/uat2-p2-d13-produccion.e2e-spec.ts (139.096 s)` ·
  1/1 suite · **5/5 tests** · Jest 142,608 s · pared 144,1 s · EXIT 0.
- Los 5 tests en aislamiento: 7819 / 102 / 176 / 797 / 807 ms (rerun1); 139…907 ms (rerun2). Sin
  `prisma:error` ni `timeout exceeded` en los reruns.
- **Clasificación:** flake/entorno (timeout de conexión del pool en corrida larga). **No se tocó
  producto ni spec.** Opción si reaparece (no aplicada): a nivel de arnés, acotar `max` de los pools
  de specs o cerrar pools explícitamente entre suites / subir `connectionTimeoutMillis` solo en E2E.

| Rerun | Ventana local | Suites | Resultado | Tests | Duración suite (log) | Tiempo Jest | Pared | Exit |
|---|---|---|---:|---:|---|---:|---:|---:|
| rerun1 | 09:15:58–09:18:22 | `uat2-p2-d13-produccion` (sin cambios) | **PASS** | 5/5 | 137,877 s | 141,497 s | 143,7 s | 0 |
| rerun2 | 09:18:31–09:20:55 | `uat2-p2-d13-produccion` (sin cambios) | **PASS** | 5/5 | 139,096 s | 142,608 s | 144,1 s | 0 |

- **Final consolidado: 31/31 suites PASS · 94/94 tests PASS.** Reruns: 2; tiempo extra **287,8 s de
  pared** (4m47,8s) y **284,105 s de Jest** (4m44,1s). Logs/JSON/meta:
  `t1233-backend-union-rerun1-uat2-p2-d13-produccion.*`,
  `t1233-backend-union-rerun2-uat2-p2-d13-produccion.*`; resumen en
  `t1233-backend-union-reruns.csv`.
- **`erp_test` canónica al cierre:** `prepare` inicial 08:24:51–08:25:13 **EXIT 0** (22,0 s) y final
  09:21:46–09:22:28 **EXIT 0** (41,9 s); esquema en sync, **140 migraciones**, 140/140 aplicadas, 0
  unfinished/rolled-back, 0 sesiones ajenas; puertos 3000/4200 libres; sin procesos remanentes.
  `erp_db` y `erp_uat2` no se tocan.
- **Ventana total:** 08:23:56–09:23 ≈ **59 min** (incluye verificación, `prepare` inicial, 50m12,7s
  de run 1, 2 reruns 4m47,8s y `prepare` final). La ETA de 25–40 min se quedó corta: las suites de
  esta ronda son más pesadas (media ≈95 s/suite; la más larga `uat2-p2-n11-base-column` 171,368 s).
- **Ruido no bloqueante:** aviso preexistente `A worker process has failed to exit gracefully…` en
  run 1 y reruns (los reruns salen `EXIT=0`); `ExperimentalWarning: VM Modules` y
  `DeprecationWarning` de pg. Ninguno es fallo.

### 3.3 Cobertura de las cuatro uniones backend

| Unión | Suites | Tests | Tiempo | Resultado |
|---|---|---|---|---|
| **T1218** (primera; `t1218-backend-e2e-min-informe.md`) | 63 (10 mínimos + 4 extras; `t1218-backend-min-list.json`) | 599 | 3.222,1 s = 53m42s (3.179,5 + 42,6 del rerun) | **63/63 suites PASS · 599/599 tests PASS** (bloque 62/63 con 3 FAIL de spec → F4 corregido y re-corrido 4/4 PASS) |
| **T1231** (segunda; `certificacion-integral-t1231.md` §3.1) | 34 | 207 | 1.308,174 s = 21m48,2s (pared 1.309,3 s; Σ suites 1.275,628 s) | **34/34 suites PASS · 207/207 tests PASS** (0 failed/pending; sin reruns ni triage) |
| **T1232** (tercera; `certificacion-integral-t1232.md` §3.1/§3.2) | 38 | 427 | Jest **2.413,77 s** (40m13,8s) en run 1 + **443,907 s** de reruns = **2.857,677 s** (47m37,7s); pared de la ventana ≈52 min | **36/38 suites PASS · 425/427 tests PASS** en run 1 → fix de spec + 3 reruns → **38/38 suites PASS · 427/427 tests PASS** |
| **T1233** (cuarta; este plan §3.1/§3.2) | 31 | 94 | Jest **3.011,677 s** (50m11,7s) en run 1 + **284,105 s** de reruns = **3.295,782 s** (54m55,8s); pared de la ventana ≈59 min | **30/31 suites PASS · 89/94 tests PASS** en run 1 → 2 reruns PASS → **31/31 suites PASS · 94/94 tests PASS** |
| **Total uniones (disjuntas)** | **166 de 197 `e2e-spec`** (84,3 %) | **1.327** (599 + 207 + 427 + 94) | 10.683,733 s ≈ 2h58m03,7s (incluye reruns de T1218, T1232 y T1233) | **166/166 suites con PASS final · 1.327/1.327 tests PASS** |
| **Restantes sin unión** | **31 de 197 `e2e-spec`** (15,7 %) | — | — | — |

Comprobación de disjunción: la lista de T1218 (`t1218-backend-min-list.json`, 63 nombres), la de
T1231 (34 nombres), la de T1232 (38 nombres) y la de T1233 (31 nombres) **no comparten ninguno**;
63 + 34 + 38 + 31 = 166; `backend-erp/test/*.e2e-spec.ts` = **197** (conteo directo, 2026-12-23) → de
las **62** que no estaban en T1218, T1231 ni T1232, T1233 corre **31** y quedan **31** suites fuera
de las cuatro uniones. Algunas de las 31 ya se corrieron en rondas individuales T1219–T1221
(`commission-flows`, `bulk-import`, `withholding-taxes-crud`, `discount-groups-crud`), pero **no
forman parte de las uniones** y no se repitieron en T1233. T1233 **no** es la suite completa. La
lista completa de las 31 restantes está en §5.

### 3.4 Recuento de suites y cobertura

| Concepto | Valor | Fuente |
|---|---|---|
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios) | conteo directo, 2026-12-23 |
| `erp-frontend/e2e/**/*.spec.ts` | **196** specs (sin cambios) | conteo directo, 2026-12-23 |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (sin cambios; no se toca) | recuento T1230 |
| Unión E2E backend T1218 | 63 suites · 599 tests · 63/63 PASS · 53m42s con rerun | `t1218-backend-e2e-min-informe.md` |
| Unión E2E backend T1231 | 34 suites · 207 tests · 34/34 PASS · 21m48,2s | `t1231-backend-union-informe.md` |
| Unión E2E backend T1232 | 38 suites · 427 tests · run 1 36/38 · 425/427 → final **38/38 · 427/427** · Jest 2.413,77 s + 443,907 s de reruns | `certificacion-integral-t1232.md` §3.1/§3.2; `t1232-backend-union-informe.md` |
| Unión E2E backend T1233 | **31 suites · 94 tests** · run 1 30/31 · 89/94 → final **31/31 · 94/94** · Jest 3.011,677 s + 284,105 s de reruns | este plan §3.1/§3.2; `t1233-backend-union-informe.md` |
| Suites cubiertas por T1218 + T1231 + T1232 + T1233 | **166 / 197** (84,3 %); **1.327** tests en las cuatro uniones | §3.3 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1233-agents-figures.log` |
| Planes actualizados | T1232, T1231, T1230, T1229, T1228 y T1227 («Actualización T1233»); este plan | este repo |
| CHANGELOG | sin cambios (no se abre ninguno) | — |

### 3.5 Gates de la documentación T1233

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4370 ficheros (raíz 384 + backend-erp 1774 + erp-frontend 2212; el plan T1233 commiteado suma +1: 4369 / raíz 383 en la redacción previa, con el plan aún sin trackear); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1233-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **8 entradas**: plan T1233 (completo), fila T1233 de `AUDIT.md` y añadidos de T1232/T1231/T1230/T1229/T1228/T1227; `TOTAL entradas=8 con R1/R2=0` | `docs-t1233-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `ROJO: 0 hallazgos`; `VEREDICTO: VERDE` | `docs-t1233-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs) | `docs-t1233-diff-check.log` |

---

## 4. Qué sigue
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

1. **Run 1 (final; 31 suites) de la cuarta unión E2E backend — CERRADO: 30/31 suites PASS · 89/94
   tests PASS; 1 fallo triado; 2 reruns; final 31/31 suites PASS · 94/94 tests PASS.** Una invocación
   única de Jest (`t1233-backend-union-run1.log`/`.json`/`.meta`; Node **v24.22.3**;
   08:25:19–09:15:32 local; **3.011,677 s de Jest = 50m11,7s**; pared **3.012,7 s = 50m12,7s**;
   `Test Suites: 1 failed, 30 passed, 31 total`; `Tests: 5 failed, 89 passed, 94 total`; `Snapshots:
   0 total`; `JEST_EXIT=1`; 0 skipped/pending · 0 todo; Σ suites 2.935,768 s): por bloque,
   reservas/FRC/importación restante **13/13 · 39/39**, documentos/servicios **8/8 · 20/20**, flujos
   UAT **5/6 · 14/19**, sucursales **2/2 · 9/9**, stock/inventario **2/2 · 7/7**. **Fallo:**
   `uat2-p2-d13-produccion` (5/5 tests FAIL; 104,272 s; test 1 `PATCH /api/items/8179` → 500
   `timeout exceeded when trying to connect` de pg-pool/Prisma, 08:37:26; tests 2–5 en cascada;
   flake/entorno; sin tocar producto ni spec). **Reruns:** rerun1 aislado **PASS 1/1 · 5/5**
   (137,877 s; 09:15:58–09:18:22; pared 143,7 s); rerun2 aislado **PASS 1/1 · 5/5** (139,096 s;
   09:18:31–09:20:55; pared 144,1 s); `EXIT=0` los dos; extra 287,8 s de pared (284,105 s de Jest).
   **Final consolidado: 31/31 suites PASS · 94/94 tests PASS.** **`erp_test` canónica al cierre:**
   `prepare` inicial 08:24:51–08:25:13 **EXIT 0** (22,0 s) y final 09:21:46–09:22:28 **EXIT 0**
   (41,9 s); 140 migraciones; 140/140 aplicadas; 0 unfinished/rolled-back; 0 sesiones ajenas; puertos
   3000/4200 libres; sin procesos remanentes. **Ventana total:** 08:23:56–09:23 ≈ 59 min.
2. **Hashes y cierre — por cerrar (root):** BE `3847160e` (sin cambios); FE `f8170f10` (sin
   cambios); raíz `d273886`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1233.log`), backend **31/31 suites · 94/94 tests PASS** con reruns (run1 30/31 suites · 89/94 tests; `uat2-p2-d13-produccion` falló por timeout de conexión pg-pool en `PATCH /api/items` y 5 tests en cascada → **2 reruns aislados PASS 5/5**, flake/entorno; sin fix ni cambios; Jest run1 3.011,677 s = 50m11,7s; pared 3.012,7 s; `t1233-backend-union-run1.log/.json`; `erp_test` canónica: prepare final EXIT 0, 140/140 migraciones), **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG nuevo), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `d273886`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **166/197 (84,3 %)**, 31 restantes..
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Suite backend completa (197 `e2e-spec`):** tras T1218 (63) + T1231 (34) + T1232 (38) + T1233
   (31) quedan **31 suites** sin correr en unión; T1233 no cierra el hueco, lo reduce. Próxima unión:
   las 31 restantes (maestros/validaciones, aprobaciones, comisiones, concurrencia, migraciones,
   onboarding, stock, tienda/web-orders, retenciones…; lista en §5). Cuatro de ellas
   (`commission-flows`, `bulk-import`, `withholding-taxes-crud`, `discount-groups-crud`) ya se
   corrieron sueltas en T1219–T1221, pero no en unión.
6. **From-zero:** sigue en 22 tests (M0–M21); límites declarados en T1218/T1226/T1229/T1230 (M7b–M13
   por API; `trackingType` no configurado en M7 → I02; UI M0–M7).
7. **Playwright funcional completo y gate funcional:** no corridos en T1233 (el root corre lo que
   corresponda; la ronda es backend E2E).
8. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1232 §4): inmutabilidad criptográfica,
   `erp_db` con drift y no certificable, `audit:line-accounts`/`audit:copiar-a:check` preexistentes,
   T05–T11 NA en from-zero, hardware/pasarelas/banco online/migración real fuera del alcance.
9. **Si reaparece el flake de conexión del pool (`uat2-p2-d13-produccion`):** opción de arnés
   acordada (no aplicada): acotar `max` de los pools de specs o cerrar pools entre suites / subir
   `connectionTimeoutMillis` solo en E2E; es opción de arnés, no de producto.

**P2 — cuando se retome:**

10. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
11. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1233 (a tener en cuenta al seguir):**

- **(a) La cuarta unión no cerró limpia, pero sí en verde tras triage:** run 1 **30/31 suites PASS ·
  89/94 tests PASS**; 1 fallo sin defecto de producto ni spec vieja —timeout de conexión del pool
  pg—; tras 2 reruns aislados **31/31 suites PASS · 94/94 tests PASS**. No cambió ningún fichero de
  producto ni de test.
- **(b) Flake de conexión — `uat2-p2-d13-produccion`:** los 5 tests fallan en cascada tras
  `PATCH /api/items/8179 → 500: timeout exceeded when trying to connect` (pg-pool/Prisma, 08:37:26;
  `ItemsService.update`→`findOne`); `PRISMA_POOL_OPTIONS {max:50, connectionTimeoutMillis:5000,
  idleTimeoutMillis:300000}` y dos pools por suite contra `max_connections=100` son el contexto;
  2/2 reruns aislados PASS (5/5; 137,877 s y 139,096 s) sin `prisma:error`. Si reaparece: ajuste de
  arnés (pools/timeout solo E2E), no de producto; no aplicado.
- **(c) Duración:** run 1 **50m12,7 s** de pared (Jest 3.011,677 s), por encima de la ETA 25–40 min:
  las 31 suites promedian ≈95 s (la más larga `uat2-p2-n11-base-column` 171,368 s; luego 145,716 s,
  135,456 s, 134,032 s, 127,482 s). Ventana total ≈59 min; reruns 4m47,8s de pared.
- **(d) Orden real y JSON consistente:** `maxWorkers: 1` y la caché de duraciones reordenaron la
  lista (empezó `landed-cost-transit-warehouse` 90,084 s; terminó
  `t289c-manual-invoice-receipt-header` 134,032 s). A diferencia de T1232, ninguna suite con hook
  fallido: el JSON no clobbea `startTime`/`endTime`; las 31 duraciones coinciden con el log.
- **(e) Node v24.22.3, no 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3; `.nvmrc` fija
  24.21.0 (no localizado en la máquina) y `C:\Program Files\nodejs` es v24.14.0. Jest/npm corrieron
  con el binario del runtime; se declara desviación de versión, no fallo.
- **(f) Cobertura real:** T1218 (63/599) + T1231 (34/207) + T1232 (38/427) + T1233 (31/94) = **166 de
  197** `e2e-spec` (84,3 %) y **1.327 tests** en las cuatro uniones; **31 suites** siguen sin unión.
  T1233 suma 3.011,677 s de Jest en run 1 y 284,105 s de reruns (3.295,782 s) y una pared de ventana
  ≈59 min.
- **(g) Documental:** `AGENTS.md` y las declaraciones **no cambian** (`e2e-spec` 197; Playwright 196
  specs; from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30); **sin
  CHANGELOG** (ni BE ni FE); este plan, la fila T1233 y los bloques de T1227–T1232 completan la
  escritura; `recorrido-humano-desde-cero.md` no se toca.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-prepare.log` | `prepare` inicial (08:24:51–08:25:13, **EXIT 0**, 22,0 s): esquema en sync, **140 migraciones** al día |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-prepare-final.log` | `prepare` final (09:21:46–09:22:28, **EXIT 0**, 41,9 s): BD en sync, **140 migraciones**; 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-run1.log` | Salida completa de Jest del **Run 1** (61 996 B, UTF-16LE): **30 líneas `PASS` y 2 `FAIL`** (el único fallo aparece dos veces); `Test Suites: 1 failed, 30 passed, 31 total`; `Tests: 5 failed, 89 passed, 94 total`; `Time: 3011.677 s`; incluye el `ApiException` del `PATCH /api/items/8179` y el `prisma:error` del pool |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-run1.json` | Resultado Jest (64 964 B): 31 suites, 94 tests; `numFailedTestSuites=1`, `numFailedTests=5`, `numRuntimeErrorTestSuites=0`; duraciones e inicio/fin por suite (usado para §3.1; coincide con el log, sin clobber) |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-run1.meta` | `START=2026-12-23 08:25:19`, `END=2026-12-23 09:15:32`, `DURATION_S=3012.7`, `JEST_EXIT=1`, `SUITES=31`, `NODE=v24.22.3`, `JSON_EXISTS=True`, `LOG_BYTES=61996` |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-suites.csv` | Tabla por suite derivada del JSON/log en orden real: `Suite,Status,Tests,Passed,Failed,DurationS,Start,End` (31 filas; `uat2-p2-d13-produccion` FAIL 0/5 en su sitio real, 104,272 s) |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-reruns.csv` | Resumen de reruns: `Run,Suite,Status,Tests,Passed,Failed,DurationS,Start,End,JestTimeS,WallS,JEST_EXIT` (2 filas: rerun1 y rerun2, PASS 5/5, `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-rerun1-uat2-p2-d13-produccion.{log,json,meta}` | rerun1 aislado (09:15:58–09:18:22; **1/1 suite · 5/5 tests PASS**; suite 137,877 s; Jest 141,497 s; pared 143,7 s; `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-rerun2-uat2-p2-d13-produccion.{log,json,meta}` | rerun2 aislado (09:18:31–09:20:55; **1/1 suite · 5/5 tests PASS**; suite 139,096 s; Jest 142,608 s; pared 144,1 s; `EXIT=0`) |
| `%TEMP%\purchase-audit-fase2\t1233-backend-union-informe.md` | Informe del run (`t1233-backend-union`, 167 líneas): comandos, totales por dominio, PASS/FAIL por suite en orden real, triage del fallo con contexto de pool, reruns, estado final, límites |
| `%TEMP%\purchase-audit-fase2\t1232-backend-union-informe.md`, `t1231-backend-union-informe.md`, `t1218-backend-e2e-min-informe.md` y `t1218-backend-min-list.json` | Uniones anteriores (63/599, 34/207 y 38/427); listas usadas para la disjunción y la cobertura acumulada |
| `backend-erp/test/*.e2e-spec.ts` (197) | Las 31 suites ejecutadas y el resto del universo `e2e-spec`; el spec del fallo es `test/uat2-p2-d13-produccion.e2e-spec.ts` (no modificado) |
| `backend-erp/src/prisma/prisma-client.factory.ts` (`:22-25`) | `PRISMA_POOL_OPTIONS` (`max: 50`, `connectionTimeoutMillis: 5_000`, `idleTimeoutMillis: 300_000`), contexto del triage; sin cambios en T1233 |
| `AUDIT.md` (fila T1233) y este plan | Ledger y detalle de la ronda |
| `docs/plans/certificacion-integral-t1232.md`, T1231, T1230, T1229, T1228, T1227 | Planes actualizados con bloque «Actualización T1233» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1233 (22 tests; sin cambios) |
| `docs-t1233-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures`, `git diff --check` |

**Las 31 suites restantes fuera de las cuatro uniones (conteo directo, 2026-12-23):**
`account-master-validation`, `app`, `approvals-wiring`, `branch-default-warehouse`, `brands`,
`bulk-import`, `commission-flows`, `concurrency-confirmations`, `concurrency-documents`,
`cron-lock`, `dashboard-reserva-final`, `discount-groups-crud`, `invalid-ids`,
`item-operates-in-every-warehouse`, `item-warehouse-accounts-idempotent`, `item-warehouse-accounts`,
`low-stock-zero`, `maestros-contrato`, `migrations-history`, `onboarding-tenant-vacio`,
`pricing-tenantid`, `production-resources`, `query-manager`, `reviews`, `setup-base-masters`,
`stock-opening`, `storefront-channel`, `tenant-seed`, `uom-groups`, `web-orders`,
`withholding-taxes-crud`.

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1233-*`, `%TEMP%\t1233-static.json`
(lista estática y las 31 restantes) y `%TEMP%\docs-t1233-*`; no se commitea ningún temporal. La ronda
no deja `e2e-cert-retain.config.ts` ni otro fichero en el árbol.

---

## 6. Límites honestos

- **Sin cambios de producto, tests ni specs:** `backend-erp` queda en `3847160e` y `erp-frontend` en
  `f8170f10`; no hay migración, cambio en `src/` ni en specs, ni CHANGELOG nuevo. **On-prem** queda
  en **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**; UAT `erp_uat2` no
  re-verificada.
- **Alcance = 31 suites / 94 tests**, no la suite completa: T1218 (63/599) + T1231 (34/207) + T1232
  (38/427) + T1233 (31/94) = **166 de 197** `e2e-spec` (84,3 %); quedan **31** suites sin unión
  (§3.3/§5). No es from-zero ni Playwright; no se corre el pre-push ni `ci:local` por esta redacción.
- **Run 1: 30/31 suites PASS · 89/94 tests PASS; final consolidado tras triage: 31/31 suites PASS ·
  94/94 tests PASS.** El único fallo del run 1 no es defecto de producto ni spec vieja:
  `uat2-p2-d13-produccion` falló 5/5 tests en cascada tras un timeout de conexión del pool pg en el
  primer `PATCH /api/items`; 2/2 reruns aislados PASS (5/5 cada uno). La lista se ejecutó completa:
  31/31 suites propuestas existían y corrieron; ninguna se excluyó ni se añadió. **No se repitió el
  run completo de 31 suites tras el triage**: el cierre se sostiene en los 2 reruns aislados de la
  única suite fallida y en que no se cambió ningún fichero.
- **Triage con límite de evidencia:** no se muestreó `pg_stat_activity` en el instante exacto del
  fallo (08:37:26) y el log del servidor PG de 2026-12-23 está vacío (0 B); la clasificación
  flake/entorno se apoya en el error de `pg-pool` (`timeout exceeded when trying to connect`), en que
  el primer fallo es de adquisición de conexión y en que no reproduce en 2 reruns aislados. La
  opción si reaparece es de arnés (pools/timeout solo E2E), no de producto; no aplicada.
- **Duración:** run 1 **50m12,7 s** de pared (Jest 3.011,677 s), por encima de la ETA 25–40 min;
  media ≈95 s/suite, la más larga `uat2-p2-n11-base-column` 171,368 s. Ventana total ≈59 min; reruns
  287,8 s de pared (284,105 s de Jest).
- **Node v24.22.3 frente a `.nvmrc` 24.21.0:** el runtime antepuesto al `PATH` mide v24.22.3 (no hay
  24.21.0 localizado; `C:\Program Files\nodejs` es v24.14.0). Jest/npm corrieron con el binario del
  runtime; desviación de versión declarada, no fallo.
- **Datos y entorno:** `erp_test` sincronizada con `prepare` al inicio y al final (**140
  migraciones**, 140/140 aplicadas, 0 unfinished/rolled-back, 0 sesiones ajenas); cada suite crea y
  limpia su tenant; no se usa `erp_db` ni `erp_uat2`; no hay dos suites E2E del backend a la vez
  (regla 1 de AGENTS.md).
- **Ruido no bloqueante:** `A worker process has failed to exit gracefully…` (preexistente, en run 1
  y reruns), `ExperimentalWarning: VM Modules` y `DeprecationWarning` de pg. No afectan veredictos;
  los reruns salen `EXIT=0`.
- **Huecos previos que siguen abiertos:** 31 `e2e-spec` sin unión; from-zero con límites (M7b–M13
  por API, `trackingType` no configurado en M7 → I02); Playwright funcional completo no corrido;
  inmutabilidad criptográfica inexistente; `erp_db` con drift y no certificable;
  `audit:line-accounts` y `audit:copiar-a:check` preexistentes; hardware, pasarelas, banco online y
  migración real fuera de alcance.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; from-zero 22;
  `date-class-apariciones` 1768; `audit:agents-figures` 30/30), así que no se toca ni se añaden
  declaraciones. `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push (los corre el root). Los `docs-t1233-*` son de la redacción, no
  sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| `d273886` | cabecera, §0, §4 (P0 #2), §7; fila T1233 de `AUDIT.md`; bloques «Actualización T1233» | **Puesto**: commit raíz de T1233 (plan + AUDIT + bloques; commit D + cierre). FE `f8170f10` es fijo |
| cierre verificado (root) | cabecera, §0, §4 (P0 #2), §7 (párrafo de cierre); fila T1233 de `AUDIT.md`; bloques «Actualización T1233» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1233.log`), backend **31/31 suites · 94/94 tests PASS** con reruns (run1 30/31 suites · 89/94 tests; `uat2-p2-d13-produccion` falló por timeout de conexión pg-pool en `PATCH /api/items` y 5 tests en cascada → **2 reruns aislados PASS 5/5**, flake/entorno; sin fix ni cambios; Jest run1 3.011,677 s = 50m11,7s; pared 3.012,7 s; `t1233-backend-union-run1.log/.json`; `erp_test` canónica: prepare final EXIT 0, 140/140 migraciones), **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG nuevo), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `d273886`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **166/197 (84,3 %)**, 31 restantes. |
| `3847160e` | cabecera, §0, §1, §2.1, §4, §6, §7; fila T1233 de `AUDIT.md`; bloques «Actualización T1233» | **Puesto**: `backend-erp` cierre T1232; fijo en T1233 (sin cambios ni fix de spec) |
| `f8170f10` | cabecera, §0, §1, §2.1, §4, §6, §7; fila T1233 de `AUDIT.md`; bloques «Actualización T1233» | **Puesto**: `erp-frontend` cierre T1230 (sin cambios en T1233; sin CHANGELOG FE nuevo) |
| `185f8a4` | cabecera, §7 | **Puesto**: raíz base de T1233 (cierre de hash de T1232); no es el HEAD final: ver `d273886` |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6, §7 | **Puesto**: on-prem sin re-despliegue (verificado en T1225) |
| Resultado del run 1 / triage / reruns / gates | cabecera, §0, §1, §2.2, §3.1–§3.5, §4 (P0 #1 y Hallazgos), §5, §6; fila T1233 de `AUDIT.md`; bloques «Actualización T1233» | **Rellenado por `docs-t1233`** con los logs/informe del run (`t1233-*`) y los `docs-t1233-*`; no quedan pendientes del run |
| Placeholder de la redacción | este plan | `docs-t1233` (task-172): redacta el plan, actualiza T1232/T1231/T1230/T1229/T1228/T1227 y `AUDIT.md`; no toca producto, tests, CHANGELOGs ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1233` (task-172) creó este plan, añadió «Actualización T1233» en
T1232/T1231/T1230/T1229/T1228/T1227 y la fila T1233 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados); **no tocó** producto, tests, CHANGELOGs ni `docs/plans/recorrido-humano-desde-cero.md`;
**no commiteó**. Run, triage, reruns y gates de la redacción rellenos (run 1 30/31 · 89/94 → 2 reruns
PASS → final 31/31 · 94/94; encoding, R1/R2, agents-figures y diff en verde); quedan por cerrar el
root: BE `3847160e`, FE `f8170f10`, raíz `d273886` y **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1233.log`), backend **31/31 suites · 94/94 tests PASS** con reruns (run1 30/31 suites · 89/94 tests; `uat2-p2-d13-produccion` falló por timeout de conexión pg-pool en `PATCH /api/items` y 5 tests en cascada → **2 reruns aislados PASS 5/5**, flake/entorno; sin fix ni cambios; Jest run1 3.011,677 s = 50m11,7s; pared 3.012,7 s; `t1233-backend-union-run1.log/.json`; `erp_test` canónica: prepare final EXIT 0, 140/140 migraciones), **sin cambios de producto** (BE `3847160e`, origin=deploy; FE `f8170f10`, origin; sin CHANGELOG nuevo), on-prem **b.50/b.51** sin re-despliegue (health 200), raíz `d273886`; UAT `erp_uat2` no re-verificada; **Railway diferido** (backend productivo 404); `e2e-spec` **197**; Playwright **196**; from-zero **22**; cobertura uniones **166/197 (84,3 %)**, 31 restantes.
