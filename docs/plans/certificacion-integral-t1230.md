# T1230 — Certificación integral: Playwright de «Agregar costos sugeridos» en la RECEPCIÓN MANUAL por UI (plantillas `FIXED` 125,50 y `PERCENT_VALUE` 2,5 % × 870 = 21,75 → 147,25; 2.º clic sin duplicar; PDE estimado `APPLIED`, Dr Inventario 147,25 / Cr Provisión 147,25) y de la ANULACIÓN del PDE estimado por UI («Anular» → `CANCELLED`, reversa `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25, valoración de vuelta a 870/87) — nuevo `purchase-import-estimate-suggested-annul-ui` (2 tests); sin cambios de producto; BE `d1b3e5c5`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1230` (task-166) ·
> **Estado: CERRADO por el root — run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS.**
> **Base:** raíz `19897cb` (cierre T1229); `backend-erp` `d1b3e5c5`; `erp-frontend` `20b8d1ca`
> (cierre T1229). **Hashes T1230:** BE `d1b3e5c5` (sin cambios) · FE `f8170f10` · raíz
> `2c8c73c`. **Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS** (531,6 s / 8,8 min; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada `ce5494734899`, 230 tablas; tenant E2E 390 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 12 169 ms; T1230 **2/2** [7 871 · 2 585 ms], `purchase-import-estimate-reception-ui` 2/2 [10 090 · 7 119 ms], `purchase-import-estimate-ui` 2/2 [4 113 · 7 291 ms]).
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario. **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `2c8c73c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1229.md`](certificacion-integral-t1229.md)
> §4. T1225–T1229 cubrieron la importación por interfaz en casi todos sus tramos: variación desde FCP
> directa (T1225), M21 en el from-zero (T1226), recepción manual con estimados (T1227), la
> configuración completa del tipo de gasto por UI (T1228) y la captura de estimados en la orden de
> compra con «Agregar costos sugeridos» + su propagación a la recepción from-order (T1229). Quedaban
> **dos huecos de interfaz** declarados por T1229 (§4 P1 #5/#6 y §6): (a) **«Agregar costos
> sugeridos» en la RECEPCIÓN MANUAL** —el botón existe en `purchase-receipts-form` y sólo Karma lo
> probaba (`purchase-receipts-form-estimated-costs.spec.ts`); (b) **anular el PDE estimado por UI**
> —botón «Anular» en `landed-costs-form`, con `landed-cost-estimates` anulando el estimado y
> revirtiendo devengo y valoración—, cubierto por Karma (`landed-costs-form.component.spec.ts`) y
> backend, no por Playwright. T1230 agrega
> [`erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts`](../../erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts)
> (**nuevo**, 1 481 líneas, 59 279 B, **2 tests seriales**) sobre el **tenant default seed**, con
> **setup API propio** (proyecto `IMP-T1230-<stamp>`; **2 tipos de gasto** con gasto `6.1.2.01.012` +
> clearing `1.1.3.02.001` + provisión `2.1.4.01.001` + variación `6.1.2.01.013`, y plantillas
> **`FIXED` 125,50** y **`PERCENT_VALUE` 2,5**) y recorre **por interfaz**:
>
> 1. **Recepción manual por UI con «Agregar costos sugeridos».** `/purchase-receipts/new?manual=1`
>    («Nueva Recepción Manual»): proveedor `PROV-00001`, almacén `ALM-01` en cabecera **y en la
>    fila** (T1227: la propagación de cabecera no pisa una línea que nació con almacén), `ART-00002`
>    × **10** con **Precio Unit. 100** capturado en la grilla, proyecto `IMP-T1230-*` en «Otros
>    datos»; en «Cabecera», **«Agregar costos sugeridos»** agrega **2 líneas editables** en orden de
>    código: FIJO **125,50** `ROW_TOTAL` y PCT **21,75** (2,5 % × subtotal neto **870**) `QUANTITY`;
>    total estimado **147,25 BOB**; un **2.º clic** —el botón sigue habilitado en la recepción, a
>    diferencia de la OC— omite los tipos ya cargados y **no duplica** (siguen 2 filas); «Crear
>    Recepción» → «Sí, crear» → `POST /purchase-receipts/manual` **201** → `REC` `CLOSED` con
>    `estimatedCosts` (2) y `totalCost` **1.017,25** = 870 + 147,25; ficha con los estimados en
>    **sólo lectura**; **PDE estimado** `APPLIED`/`isEstimate`/`varianceMode`, gastos a la **provisión
>    `.001`** con snapshot de variación `.013`, asiento **Dr Inventario 147,25 / Cr Provisión
>    147,25**, provisiones `estimates=1, receipts=1, pendingAmountBase=147,25`, **F4 lo excluye**
>    (`pdeCount=0`), stock **10 u** y `avgCost` **101,725**.
> 2. **Anular el PDE estimado por UI.** `/landed-costs/:id` del estimado `APPLIED` (badge
>    «Estimado», banner «Estimado devengado»): botón **«Anular»** → diálogo **«¿Anular el Precio de
>    Entrega?»** con aviso del devengo (Dr Inventario / Cr Provisión) y campo **«Motivo de la
>    anulación»** (la UI **no** pide fecha: el backend fecha con el hoy del tenant) → «Sí, anular» →
>    `POST /landed-costs/:id/cancel` **201** → estimado **`CANCELLED`**; su asiento original pasa a
>    `CANCELLED` con `reversalJournalEntryId` y la **reversa `POSTED`** es su espejo exacto **Dr
>    Provisión 147,25 / Cr Inventario 147,25** (neto 0); la **valoración vuelve al costo de compra**:
>    recepción sigue `CLOSED`, `totalCost=870`, `unitCost=87`, stock **10 u**, `avgCost=87`;
>    provisiones pendientes **0**, **F4** todo en 0; ficha con badge «Estimado anulado» y banner «Documento
>    anulado: <motivo>», sin «Anular» ni «Aplicar estimado».
>
> **Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS** (531,6 s / 8,8 min; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada `ce5494734899`, 230 tablas; tenant E2E 390 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 12 169 ms; T1230 **2/2** [7 871 · 2 585 ms], `purchase-import-estimate-reception-ui` 2/2 [10 090 · 7 119 ms], `purchase-import-estimate-ui` 2/2 [4 113 · 7 291 ms]): `IMP-T1230-ZOP1BT`/130, tipos `T1230-FIJO-ZOP1BT`/305 y `T1230-PCT-ZOP1BT`/306; recepción `REC-2`/919 `CLOSED` (sugeridos FIXED 125,50 + 2,5 % = 21,75; total 147,25; 2.º clic sin duplicar) → `PDE-3`/580 `APPLIED` (Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) → anulado por UI → `PDE-3` `CANCELLED` (original #3423 `CANCELLED`, reversa #3424 `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25; recepción `CLOSED` `totalCost` 870, `unitCost` 87; stock 10 @ 87; provisiones 0; F4 0). **Antecedentes:** sin run previo (run 1 es el primer y único run de T1230, verde sin correcciones).
>
> **Insumos leídos (2026-12-23):** `erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts`
> (untracked al arrancar; **1 481 líneas**, **59 279 B**, LF; **2 tests seriales**; 1 `test.describe`;
> docblock T1230, L16-113); `docs/plans/certificacion-integral-t1229.md`, T1228, T1227, T1226, T1225
> y T1224; `AUDIT.md` (fila T1229); `erp-frontend/CHANGELOG.md` #152; `git status` / `git diff` de
> los tres repos; `docs/plans/recorrido-humano-desde-cero.md` (sólo lectura; **no se toca**); los
> specs de referencia `purchase-receipts-form-estimated-costs.spec.ts` (Karma),
> `landed-costs-form.component.spec.ts` (Karma), `purchase-import-estimate-reception-ui.spec.ts`
> (regresión) y `purchase-import-estimate-ui.spec.ts` (regresión); y el código de
> `purchase-receipts-form.component.ts` (`addSuggestedEstimatedCosts`, L1130-1180),
> `landed-costs-form.component.ts` (`cancelDoc`, L2224-2261) y
> `backend-erp/src/landed-costs/landed-costs.service.ts` (`cancelWithinTx`, L4183-4302). Las cifras
> de run salen de los logs/diffs; lo no medido queda como placeholder o como límite.

> **Actualización T1230 (2026-12-23) — ver [`certificacion-integral-t1230.md`](certificacion-integral-t1230.md).**
> Este plan nace en T1230; el bloque de actualización se añade a T1229/T1228/T1227/T1226/T1225/T1224 y
> se replica aquí como referencia de la ronda.

> **Actualización T1231 (2026-12-23) — ver [`certificacion-integral-t1231.md`](certificacion-integral-t1231.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1231 es una **corrida
> de certificación sin cambios de producto ni de specs**: la **segunda unión E2E backend** sobre
> `erp_test`, con **34 suites** que la unión de T1218 (63 suites / 599 tests) no cubrió —
> contabilidad/fiscalidad (13), activos fijos (2), tesorería (5), seguridad/aislamiento (8) y
> producción (6). **Run 1 (final; 34 suites): 34/34 suites PASS · 207/207 tests PASS** (1.308,174 s
> = 21m48,2s; `JEST_EXIT=0`; 0 failed/pending; sin reruns ni triage; `erp_test` canónica al cierre:
> `prepare` final `EXIT=0`, 140/140 migraciones). Con T1218, **97 de 197 `e2e-spec`** quedan
> cubiertos en unión (63 + 34, disjuntas; 49,2 %) y **100** pendientes. **Sin cambios de producto**:
> BE `d1b3e5c5`, FE `f8170f10`; **sin CHANGELOG nuevo**; on-prem **b.50/b.51** sin re-despliegue
> (verificado T1225); **Railway diferido**; hashes raíz `9dd4ffa`, cierre
> `ci:local` **13 pasos en verde** (`root-push-t1231.log`; sin commit FE/BE en esta ronda: no hay Karma/bundle nuevos; `erp_test` canónica: `prepare` final EXIT 0, 140/140 migraciones, 0 sesiones ajenas), backend **34/34 suites y 207/207 tests PASS** (Jest 1.308,174 s = 21m48,2s; pared 1.309,3 s; 0 failed/pending; sin reruns; `t1231-backend-union-run1.log/.json`): contabilidad/fiscalidad 13/90, activos 2/7, tesorería 5/15, seguridad/aislamiento 8/35, producción 6/60; `erp_test` canónica al cierre; **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), raíz `9dd4ffa`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; cobertura uniones T1218+T1231 **97/197 suites (49,2 %)**.; `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

---

## 0. Resumen ejecutivo

**T1230 cierra los dos huecos de interfaz que T1229 dejó declarados —«Agregar costos sugeridos» en la
RECEPCIÓN MANUAL y la anulación del PDE estimado por UI— y demuestra por interfaz que la recepción
manual con sugeridos devenga el estimado y que anularlo revierte devengo y valoración, sin tocar una
línea de producto.** Hasta esta ronda, «Agregar costos sugeridos» en la recepción sólo estaba en
**Karma** (`purchase-receipts-form-estimated-costs.spec.ts`) y la anulación del estimado en **Karma**
(`landed-costs-form.component.spec.ts`) y backend (`landed-cost-estimates`); T1229 cubrió
«Agregar costos sugeridos» en la OC y la propagación OC → recepción from-order, pero no el botón de la
recepción manual ni la anulación del PDE por UI. T1230 añade un spec nuevo —
[`erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts`](../../erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts)
(1 481 líneas, 59 279 B, **2 tests seriales**, tenant default seed, setup API propio)— que recorre
**por interfaz** los dos tramos:

1. **Recepción manual por UI con «Agregar costos sugeridos».** `/purchase-receipts/new?manual=1`
   («Nueva Recepción Manual»): proveedor `PROV-00001`, almacén `ALM-01` en cabecera y en la fila,
   `ART-00002` × **10** con **Precio Unit. 100** → base neta **870** (IVA 13 %);
   proyecto `IMP-T1230-*` en «Otros datos»; «Cabecera» → **«Agregar costos sugeridos»** agrega **2
   líneas editables**: `T1230-FIJO-*` **`FIXED` 125,50** / **`ROW_TOTAL`** y `T1230-PCT-*`
   **`PERCENT_VALUE` 2,5 % × 870 = 21,75** / **`QUANTITY`**; total estimado **147,25 BOB**; un
   **2.º clic** (botón habilitado en la recepción) **no duplica** (siguen 2 filas: omite los tipos ya
   cargados); «Crear Recepción» → «Sí, crear» → `POST /purchase-receipts/manual` **201** → `CLOSED`
   con `estimatedCosts` persistidos (2), `totalCost` **1.017,25** = 870 + 147,25; ficha con
   estimados en **sólo lectura**; **PDE estimado** `APPLIED`/`isEstimate`/`varianceMode`, 2 gastos a
   la **provisión `.001`** con snapshot de variación `.013`, asiento **Dr Inventario 147,25 / Cr
   Provisión 147,25**, provisiones pendientes (`estimates=1, receipts=1, pendingAmountBase=147,25`),
   **F4 lo excluye** (`pdeCount=0`), stock **10 u** y `avgCost` **101,725**.
2. **Anular el PDE estimado por UI.** Ficha `/landed-costs/:id` del estimado `APPLIED` (badge
   «Estimado», banner «Estimado devengado»): **«Anular»** → diálogo **«¿Anular el Precio de
   Entrega?»** con el aviso de que se reversará el asiento del estimado (Dr Inventario / Cr Provisión)
   y campo **«Motivo de la anulación»** (sin fecha: el backend usa el hoy del tenant) → «Sí, anular»
   → `POST /landed-costs/:id/cancel` **201** → estimado **`CANCELLED`** (`cancellationReason` =
   motivo, `cancelledAt`, `cancelledById`, `transactionId` intacto, snapshot de gastos/totales
   intacto); asiento original `CANCELLED` con `reversalJournalEntryId` y **reversa `POSTED`** espejo
   exacto **Dr Provisión 147,25 / Cr Inventario 147,25** (neto 0 en inventario y provisión); la
   **valoración vuelve al costo de compra**: recepción sigue `CLOSED`, `totalCost` **870**, línea
   `unitCost` **87** / `totalCost` 870; stock **10 u**, `avgCost` **87**; provisiones pendientes **0**
   (`estimates=0, receipts=0, pendingAmountBase=0`, `provisions=[]`, `settled=[]`); **F4** todo en 0;
   ficha con badge «Estimado anulado» y banner «Documento anulado: <motivo>», sin «Anular» ni «Aplicar
   estimado».

**Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS** (531,6 s / 8,8 min; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada `ce5494734899`, 230 tablas; tenant E2E 390 `e2e-comercial`; sin timeouts transitorios).

| Frente T1230 | Movimiento | Estado |
|---|---|---|
| **T1216/T1217 — «Agregar costos sugeridos» en la RECEPCIÓN MANUAL por UI** (límite declarado en T1229 §4 P1 #5/#6 y §6, T1228 §4 P1 #5, T1227 §4 P1 #5) | Spec **nuevo** `e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (1 481 líneas, 59 279 B; **2 tests seriales**; Playwright **195 → 196 specs**): `/purchase-receipts/new?manual=1`; proveedor `PROV-00001`, almacén `ALM-01` en cabecera y fila, `ART-00002` × 10 a 100, proyecto `IMP-T1230-*`; «Costos estimados de importación» (`receipt-estimated-costs`, ayuda «Dr Inventario / Cr Provisión») → «Agregar costos sugeridos» con **2 plantillas** (`FIXED` 125,50 `ROW_TOTAL`; `PERCENT_VALUE` 2,5 % × 870 = 21,75 `QUANTITY`; total **147,25 BOB**); 2.º clic (botón habilitado) **sin duplicar**; `POST /purchase-receipts/manual` 201; ficha/API con `estimatedCosts` (2), `totalCost` 1.017,25; PDE estimado `APPLIED`; Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25; F4 `pdeCount=0`; stock 10 @ 101,725 | **CERRADO — run 1 (final) 7/7 PASS** |
| **T1216/T1217 — anulación del PDE estimado por UI** (límite declarado en T1229 §4 P1 #5/#6, T1228 §4 P1 #5, T1227 §4 P1 #5) | Ficha `/landed-costs/:id` del estimado `APPLIED` → «Anular» → diálogo «¿Anular el Precio de Entrega?» (aviso Dr Inventario / Cr Provisión; motivo obligatorio; sin fecha) → «Sí, anular» → `POST /landed-costs/:id/cancel` 201 → estimado `CANCELLED`; asiento original `CANCELLED` + reversa `POSTED` **Dr Provisión 147,25 / Cr Inventario 147,25** (neto 0); recepción sigue `CLOSED`; `totalCost` 870, `unitCost` 87, stock 10, `avgCost` 87; provisiones 0; F4 0; ficha «Estimado anulado» + banner «Documento anulado» | **CERRADO — run 1 (final) 7/7 PASS** |
| **Recuentos / producto / despliegue** | Playwright **195 → 196 specs** (+spec nuevo, 2 tests); `e2e-spec` **197**; from-zero **22 tests** (sin cambios); `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE sin cambios** `d1b3e5c5`; **FE sólo spec** (+ CHANGELOG #153); on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

**En una frase:** T1230 lleva a Playwright por interfaz los **dos huecos que T1229 dejó**: «Agregar
costos sugeridos» en la **recepción manual** (plantillas `FIXED` 125,50 y `PERCENT_VALUE` 2,5 % × 870
= 21,75 → **147,25 BOB**, 2.º clic sin duplicar; PDE estimado `APPLIED` con **Dr Inventario 147,25 /
Cr Provisión 147,25**, provisiones pendientes y F4 excluyente) y la **anulación del PDE estimado por
UI** (`CANCELLED`, reversa `POSTED` **Dr Provisión 147,25 / Cr Inventario 147,25**, valoración de
vuelta a **870/87**, provisiones 0, F4 0, recepción `CLOSED`), **sin tocar producto**: BE
`d1b3e5c5`, on-prem **b.50/b.51** sin re-despliegue, Railway diferido; **Playwright 196 specs**.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar los dos huecos concretos que T1229 §4 (P1 #5/#6) y §6 seguían listando como
pendientes: (a) **«Agregar costos sugeridos» en la recepción manual por interfaz** y (b) **la
anulación del PDE estimado por interfaz**, con la reversión del devengo y de la valoración. Hasta
T1230, el botón de sugeridos de la recepción y la anulación del estimado sólo estaban cubiertos por
**Karma** (`purchase-receipts-form-estimated-costs.spec.ts`, `landed-costs-form.component.spec.ts`) y
**backend** (`landed-cost-estimates`); ningún Playwright recorría la sección «Costos estimados de
importación» de `/purchase-receipts/new?manual=1` ni el botón «Anular» de `/landed-costs/:id` sobre
un estimado `APPLIED`. En concreto, T1230:

1. **Agregar** un spec nuevo
   (`erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts`, 2 tests seriales) sobre
   el **tenant default seed**, con **setup API** de proyecto y **2 tipos de gasto** con cuentas de
   gasto + clearing + provisión + variación y plantillas `FIXED` 125,50 / `PERCENT_VALUE` 2,5, y
   datos únicos de la corrida.
2. **Tramo 1 — recepción manual 100 % por UI con «Agregar costos sugeridos»**:
   `/purchase-receipts/new?manual=1` con proveedor, almacén `ALM-01` (cabecera y fila), `ART-00002`
   × 10 a 100 (subtotal neto 870), proyecto; sección «Costos estimados de importación»; «Agregar
   costos sugeridos» → 2 líneas (FIXED 125,50 `ROW_TOTAL`; PERCENT_VALUE 2,5 % × 870 = 21,75
   `QUANTITY`; total 147,25 BOB); tipo, descripción, importe, reparto y total; segundo intento
   **sin duplicar**; «Crear Recepción» → `POST /purchase-receipts/manual` 201; ficha en sólo lectura;
   API `estimatedCosts`/`totalCost`; el PDE estimado nace `APPLIED` con Dr Inventario 147,25 / Cr
   Provisión 147,25, provisiones pendientes y F4 que lo excluye; valoración con el estimado
   (`totalCost` 1.017,25, stock 10 @ 101,725).
3. **Tramo 2 — anulación del PDE estimado por UI**: ficha del estimado `APPLIED`; «Anular» → motivo;
   `POST /landed-costs/:id/cancel` 201; estimado `CANCELLED`; asiento original `CANCELLED` + reversa
   `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25; la valoración vuelve a 870/87 y el stock
   sigue en 10; provisiones 0; F4 0; recepción sigue `CLOSED`; estado y banner UI.
4. **Declarar límites con honestidad**: el **proyecto** y los **2 tipos** se crean por **API** (el
   tipo por UI ya lo cubre T1228; el proyecto por API es el patrón de T1225–T1229); la recepción
   manual (sugeridos, 2.º clic, crear), su ficha y la anulación del PDE se recorren por UI. **No** se
   cubren: la **recepción from-order** con sugeridos (T1229), la **variación** (`FCP real → SETTLED`;
   T1225–T1228), el **modo estándar** (`CANCELLED`), rechazos 400, la anulación de la recepción ni
   el resto de tramos ya cubiertos. La anulación por UI **sólo pide motivo** (no fecha): el backend
   fecha la reversa con el hoy del tenant.
5. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright pasa de **195 a 196
   specs** (spec nuevo, 2 tests); from-zero sigue en **22 tests**; `date-class-apariciones` **1768**;
   `audit:agents-figures` **30/30**; actualizar `AUDIT.md` (fila T1230), CHANGELOG FE **#153** y
   T1229/T1228/T1227/T1226/T1225/T1224 con bloque «Actualización T1230»; `AGENTS.md`/declaraciones
   sólo si alguna cifra cambia.

**No es objetivo de T1230:** tocar producto (`backend-erp/src` y `erp-frontend/src` quedan como
estaban); re-desplegar on-prem (sin cambios de producto queda en **b.50/b.51**, verificado en
T1225); reintentar Railway (diferido por el usuario); re-correr la suite backend completa ni el
Playwright funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

**Alcance real del spec:** cubre **«Agregar costos sugeridos» en la recepción manual por UI** (con
plantillas), el **devengo del PDE estimado** que dispara la recepción y la **anulación del PDE
estimado por UI** con su reversión contable y de valoración. Es **API** el proyecto, los 2 tipos de
gasto y la consulta a `/landed-costs`, `/reports/landed-cost-provisions`, `/reports/purchase-imports-by-project`,
`/purchase-receipts` y `/items/:id/stock`; es **UI** la recepción manual (sugeridos, segundo clic,
crear), la ficha de la recepción y la ficha/anulación del PDE. **No** cubre recepción from-order con
sugeridos (T1229), el modo estándar, rechazos 400, la anulación de la recepción ni la regulación en
variación (T1225–T1228).

---

## 2. Cambios T1230

### 2.1 Nuevo `erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (1 481 líneas; 2 tests seriales)

**Archivo:** `erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` — **nuevo**
(untracked al arrancar; **1 481 líneas**, **59 279 B**, LF, **2 tests seriales**, sha256
`6cd4cf488bd8…`; el único archivo nuevo de la ronda, además de la documentación). Docblock T1230
(L16-113) que describe alcance, hallazgos y límites; `test.describe.configure({ mode: 'serial' })`;
`test.setTimeout(420000)`; `test.use({ storageState: 'e2e/.auth/user.json' })`; un
`test.describe('T1230 — «Agregar costos sugeridos» en la recepción manual y anulación del PDE
estimado por UI')` con `test.beforeAll`, `test.afterAll` y **2 `test(...)`**. No toca producto ni
otros specs. Helpers propios: `abrirEtapa` (barra `form > luna-form-tabs [role="tab"]`),
`seleccionarProveedor` (`app-partner-selector`), `seleccionarEnEntidad` (`.les-open-btn` →
`.les-search-input input` → `.les-item`; almacén y proyecto), `leerStock` (`GET /items/:id/stock` →
`stockPhysical`/`avgCost` del almacén), `fmt2`/`round2`/`roundCents`, `debitTo`/`creditTo`/
`totalDebit`/`totalCredit` y `authHeaders` (lee el `access_token` de `e2e/.auth/user.json`); y de
los helpers compartidos: `confirmCreatedDocument`, `requireByCode`, `requireItem`,
`requireSupplierPartner`, `requireWarehouse`, `ensureItemWarehouseAccounts`, `tenantToday`.

**Maestros por CÓDIGO (nunca por posición)** — tenant default seed: proveedor `PROV-00001`,
almacén `ALM-01`, artículo `ART-00002`, y cuentas: **`6.1.2.01.012`** (gasto `EXPENSE`),
**`1.1.3.02.001`** (tránsito/clearing), **`2.1.4.01.001`** (provisión, `LIABILITY`),
**`6.1.2.01.013`** (variación P&L, `EXPENSE`/`COST`) e **`1.1.3.01.001`** (inventario). El
`beforeAll` afirma que gasto, clearing, provisión, variación e inventario son **cinco cuentas
distintas**, la naturaleza de gasto/provisión/variación y que están activas; habilita `ART-00002` en
`ALM-01` (`ensureItemWarehouseAccounts`) y crea por **API**:

- **Proyecto** `IMP-T1230-<stamp>` (`POST /projects`; `name` `Importación T1230 <stamp>`,
  descripción «Proyecto del E2E de sugeridos en recepción y anulación (T1230)»).
- **Dos tipos de gasto** (`POST /landed-cost-types`), ambos con gasto `.012`, clearing `.001`,
  provisión `.001` y variación `.013`:
  - `T1230-FIJO-<stamp>` «Flete fijo T1230 <stamp>»: plantilla **`FIXED` 125,50**, reparto por
    defecto **`ROW_TOTAL`**.
  - `T1230-PCT-<stamp>` «Seguro porcentual T1230 <stamp>»: plantilla **`PERCENT_VALUE` 2,5**,
    reparto por defecto **`QUANTITY`**.
  El `beforeAll` verifica en la respuesta `code`, `estimateDefaultMode`/`estimateDefaultValue`,
  `defaultAllocationMethod`, `accrualAccountId`, `varianceAccountId`, `status='ACTIVE'`; y que
  `fixedTypeCode.localeCompare(percentTypeCode) < 0` (el orden de códigos fija el orden de las
  sugerencias: FIJO antes que %). Además consulta `GET /landed-cost-types?limit=100&status=ACTIVE` y
  exige que los tipos con plantilla (`(estimateDefaultMode ?? 'NONE') !== 'NONE'`) sean
  **exactamente** los dos de este spec. Por último lee el stock de `ART-00002` en `ALM-01` y exige
  que **parta de 0** (semilla sin stock; `purchase-import-estimate-reception-ui` recibe en `ALM-02`),
  para que el stock final (10 u) y el `avgCost` (87) sean deterministas.

**Test 1 — `recepción manual por UI: «Agregar costos sugeridos» (FIXED 125,50 + PERCENT_VALUE 2,5 % × 870 = 21,75, total 147,25), 2.º clic sin duplicar, crear → REC CLOSED, PDE estimado APPLIED (Dr Inv 147,25 / Cr Provisión 147,25), provisiones y F4 excluye`.**
Recorrido, tal como está en el spec:

1. **Alta de la recepción manual:** `/purchase-receipts/new?manual=1`
   (`waitForLoadState('domcontentloaded')`) → `app-document-form-header h1` «Nueva Recepción
   Manual»; `receipt-estimated-costs` visible y `receipt-estimated-hint` con «Dr Inventario / Cr
   Provisión». Proveedor en `app-partner-selector` (por nombre: `.ps-combobox-trigger, .ps-trigger`
   → `.ps-combobox-search input, .psm-search-input input` → `.psm-item`) y almacén de cabecera en
   `app-warehouse-selector` (`.les-open-btn` → `.les-search-input input` → `.les-item`;
   `.ws-selected-code` = `ALM-01`).
2. **Detalle:** pestaña «Detalle»; `luna-document-lines-detail`; si no hay filas, «Agregar
   artículo»; `app-item-combobox` (`.icb-trigger` → buscador → `.icb-item, .ism-item` con el nombre
   de `ART-00002`); `[data-label="Precio Unit."] input` = **100** (el precio resuelto por el sistema
   puede quedar en 0: se captura 100 para que la línea tenga valor, base de los % y del costo de
   compra 870); `input[type="number"]` = **10**; **almacén de la fila** (`row.locator('app-warehouse-selector')`)
   = `ALM-01` (la propagación de cabecera no pisa una línea que ya nació con almacén, T1227).
3. **«Otros datos»:** `app-project-selector` → `IMP-T1230-<stamp>` (`.prj-selected-code`).
4. **«Cabecera» → «Agregar costos sugeridos»:** `receipt-estimated-costs` visible;
   `receipt-estimated-suggest` habilitado; sin filas `receipt-estimated-row-*`; clic → **2 filas**
   `receipt-estimated-row-0`/`receipt-estimated-row-1`:
   - fila 0: `select[aria-label="Tipo de gasto del costo estimado 1"]` = `fixedTypeId`;
     `input[aria-label="Descripción del costo estimado 1"]` = `fixedTypeName`; importe (primer
     `input[type="number"]`) ≈ **125,50**; `select[aria-label="Método de reparto del costo estimado 1"]`
     = `ROW_TOTAL`;
   - fila 1: tipo `percentTypeId`; descripción `percentTypeName`; importe **`21.75`** (2,5 % de
     870, redondeado al centavo); reparto `QUANTITY`.
   `receipt-estimated-total` contiene **147,25** y **BOB**.
5. **Segundo intento sin duplicar (comportamiento real de la recepción):** a diferencia de la OC, el
   botón **sigue habilitado** (`expect(suggestBtn).toBeEnabled()`) y no hay hint de «ya agregados»;
   el clic añade sólo los tipos que no estén en el `FormArray` (`addSuggestedEstimatedCosts` omite
   los `expenseTypeId` ya existentes, `purchase-receipts-form.component.ts:1130-1174`): siguen **2
   filas**, **no** existe `receipt-estimated-row-2`, siguen visibles las filas 0/1 y el total sigue
   en 147,25.
6. **«Crear Recepción» → «Sí, crear»:** `POST /purchase-receipts/manual` **201** (se espera la
   respuesta y se exige `status === 201`); respuesta: `id>0`, `code` `/^REC-\d+/` (el prefijo real
   es `REC-`), `status='CLOSED'`, `projectId`, `estimatedCosts` = 2; FIJO: `expenseTypeId`,
   descripción `fixedTypeName`, `amount=amountBase≈125,5`, `allocationMethod='ROW_TOTAL'`,
   `currency='BOB'`, `expenseType.id/code/accrualAccountId`; PCT: `expenseTypeId`, descripción,
   `amount=amountBase≈21,75`, `QUANTITY`, `currency='BOB'`, `expenseType.id/code/accrualAccountId`;
   `items` = 1 (`quantity=10`, `warehouseId`, `id` = `receiptItemId`). Popup «Recepción creada
   correctamente» → `confirmCreatedDocument` → URL `/purchase-receipts/:id`; ficha: h1 «Recepción»,
   `.doc-number-chip` = `receiptCode`.
7. **Ficha de la recepción (sólo lectura):** `receipt-estimated-readonly` visible; `roRow0` contiene
   `fixedTypeCode`, `fixedTypeName`, **`125,50 BOB`** y «Por valor de la línea»; `roRow1` contiene
   `percentTypeCode`, `percentTypeName`, **`21,75 BOB`** y «Por cantidad»; `receipt-estimated-total`
   contiene **`147,25 BOB`**; **no existe** `receipt-estimated-add` ni `receipt-estimated-suggest`
   (`toHaveCount(0)`).
8. **API de la recepción** (`GET /purchase-receipts/:id`): `CLOSED`, `projectId`, `estimatedCosts`
   = 2 (tipo, descripción, importe/`amountBase` —125,50 y 21,75—, reparto, `expenseType.code` y
   `accrualAccountId`); `items` = 1 (`itemId`, `quantity=10`, `warehouseId`); `totalCost` ≈
   **1.017,25** = `costoCompra` (870) + estimado (147,25).
9. **Provisiones pendientes** (`GET /reports/landed-cost-provisions?projectId=…`): `estimates=1`,
   `receipts=1`, `pendingAmountBase≈147,25`, `settledEstimates=0`, `settledVarianceBase=0`;
   `provisions` = 1 con `varianceMode=true`, `receiptId`, `receiptCode`, `purchaseInvoiceId=null`,
   `projectId`, `code` `/^PDE-\d+/`, `totalBase≈147,25`, `lines` = 2 (los dos `expenseTypeId` y la
   provisión `accrualAccountId`), `settled=[]`; `estimateId = pending.landedCostId`,
   `estimateCode = pending.code`.
10. **PDE estimado `APPLIED`** (`GET /landed-costs/:estimateId`): `status='APPLIED'`,
    `isEstimate=true`, `varianceMode=true`, `estimateId=null`, `varianceTotal≈0`,
    `expenseTotalBase=capitalizedTotal≈147,25`, `cogsTotal≈0`, `purchaseReceiptId=receiptId`,
    `purchaseInvoiceId=null`, `projectId`, `transactionId>0`, `appliedAt` no nulo, `settledAt` nulo,
    `settledByLandedCostId` nulo, `cancellationReason` nulo; `expenses` = 2: cada uno con
    **`accountId=accrualAccountId` (provisión `.001`)**, **`varianceAccountId=varianceAccountId`
    (`.013`)**, `amountBase` (125,50 / 21,75), `allocationMethod`, `description`, sin traza
    (`purchaseInvoiceId`/`purchaseInvoiceItemId` null); `items` = 1 con `purchaseReceiptItemId`,
    `quantity=10`, `allocatedAmount=allocatedToInventory≈147,25`, `allocatedToCogs≈0`.
11. **Asiento del estimado:** `accountingEntries` = 1 `POSTED`, `reversalJournalEntryId` nulo;
    **Dr Inventario 147,25 / Cr Provisión 147,25**; D=C=147,25 al céntimo; **ninguna** línea de
    gasto, variación ni clearing.
12. **Valoración con el estimado:** `costoCompra` = Σ `unitCostBefore` × `quantity` del PDE = **870**
    (10 × 87); `totalCost` = 870 + 147,25 = **1.017,25**; `unitCost` de la línea ≈ 1.017,25 / 10 =
    **101,725** (tolerancia 1 decimal); stock tras el estimado **10 u** y `avgCost` ≈ 1.017,25 / 10 =
    **101,725** (tolerancia 4 decimales); se sondea el stock hasta converger.
13. **F4 lo excluye** (`GET /reports/purchase-imports-by-project?projectId=…`): `pdeCount=0`,
    `expenseTotalBase≈0`, `varianceTotal≈0`.
14. Log `[T1230] recepción manual=… (id=…) CLOSED · proyecto=… · sugeridos: 2 líneas [FIJO FIXED
    125,50 ROW_TOTAL · PCT 2,5 % = 21,75 QUANTITY] · total 147,25 BOB · 2.º clic sin duplicar · PDE
    estimado=… (id=…) APPLIED/isEstimate · Dr Inv 147,25 / Cr Provisión 147,25 · provisiones=1/147,25
    · F4 pdeCount=0 · totalCost=… · stock=…/…`.

**Test 2 — `anular el PDE estimado por UI («Anular» → motivo → «Sí, anular»): estimado CANCELLED, reversa POSTED (Dr Provisión / Cr Inventario), valoración de vuelta a 870/87, stock 10, provisiones 0, F4 0 y recepción CLOSED`.**
Recorrido:

1. **Ficha del estimado `APPLIED`:** `/landed-costs/:estimateId` (`waitForLoadState('domcontentloaded')`);
   `landed-cost-status-banner` contiene «Estimado devengado»; `app-document-form-header .status-badge`
   = «Estimado»; **no** existe `landed-cost-variance-banner` ni `pde-apply-estimate`
   (`toHaveCount(0)`); `luna-button` «Anular» visible y su `button` interno habilitado; clic.
2. **Diálogo de anulación:** `app-confirm-dialog .dialog-card` visible; contiene «¿Anular el Precio
   de Entrega?», «Se reversará el asiento del estimado» y «Dr Inventario / Cr Provisión»; `input.dialog-prompt`
   visible («el diálogo pide el motivo de la anulación»); se rellena con `CANCEL_REASON` =
   «Anulación manual del estimado T1230 (E2E)»; **no hay campo de fecha** (el backend fecha con el
   hoy del tenant).
3. **«Sí, anular»:** `POST /landed-costs/:estimateId/cancel` **201**; respuesta: `status='CANCELLED'`,
   `isEstimate=true`, `cancellationReason=CANCEL_REASON`, `transactionId` intacto (= el del test 1).
4. **UI tras anular:** `app-document-form-header .status-badge` = **«Estimado anulado»**;
   `landed-cost-status-banner` contiene «Documento anulado» y el motivo, y **no** contiene «Estimado
   devengado»; **no existe** `luna-button` «Anular» ni `pde-apply-estimate` (`toHaveCount(0)`).
5. **API del estimado anulado** (`GET /landed-costs/:estimateId`): `status='CANCELLED'`,
   `isEstimate=true`, `cancellationReason`, `cancelledAt` no nulo, `cancelledById>0`, `transactionId`
   igual al del test 1; `expenseTotalBase=capitalizedTotal≈147,25` y `expenses` = 2 (el snapshot de
   gastos y totales queda intacto).
6. **Asientos:** `accountingEntries` = 2 (`original` = el del test 1 y `reversal` = el otro);
   `original.status='CANCELLED'`, `original.reversalJournalEntryId = reversal.id`;
   `reversal.status='POSTED'`, `reversal.reversalJournalEntryId=null`; el **original conserva sus
   líneas** (mismas líneas normalizadas que antes de anular: Dr Inventario 147,25 / Cr Provisión
   147,25); la **reversa es su espejo exacto**: **Dr Provisión 147,25 / Cr Inventario 147,25**
   (D=C=147,25 al céntimo; **sin** gasto, variación ni clearing); **neto 0** en inventario
   (Dr del estimado − Cr de la reversa) y en provisión (Cr del estimado − Dr de la reversa).
7. **Valoración de vuelta al costo de compra; recepción sigue `CLOSED`:** `GET /purchase-receipts/:id`
   → `status='CLOSED'`, `totalCost` ≈ `costoCompra` = **870** (≈ subtotal neto), `items` = 1
   (`quantity=10`, `unitCost≈87` con 3 decimales, `totalCost≈870`); stock final **10 u** y `avgCost`
   ≈ **87** (870 / 10).
8. **Provisiones:** `GET /reports/landed-cost-provisions?projectId=…`: `estimates=0`, `receipts=0`,
   `pendingAmountBase≈0`, `settledEstimates=0`, `settledVarianceBase≈0`, `provisions=[]`,
   `settled=[]`.
9. **F4:** `pdeCount=0`, `expenseTotalBase≈0`, `capitalizedTotal≈0`, `cogsTotal≈0`,
   `varianceTotal≈0`.
10. Log `[T1230] anulación UI del PDE estimado=… (id=…) → CANCELLED (motivo «Anulación manual del
    estimado T1230 (E2E)») · asiento original #… CANCELLED · reversa #… POSTED Dr Provisión 147,25 /
    Cr Inventario 147,25 · neto inventario=0 provisión=0 · recepción=… CLOSED totalCost=870,00
    unitCost=87 · stock=10/87,00 · provisiones=0 · F4 pdeCount=0 · badge «Estimado anulado» + banner
    «Documento anulado» OK`.

**`afterAll` (limpieza; en verde es no-op):** con `estimateId > 0`, si el estimado siguiera
`APPLIED` (el test 2 falló antes de anularlo por UI) se llama a `POST /landed-costs/:estimateId/cancel`
con motivo `limpieza T1230: el spec no llegó a anular por UI (fallo)` y `postingDate` = fecha del
tenant (`tenantToday()`), en un `try/catch` que no enmascara el fallo original; así no queda una
provisión pendiente global que ensucie specs siguientes (p. ej. `clearing-report-provisions-empty`
de T1225). Después libera el `requestContext`. El arnés de Playwright vuelca y restaura `erp_test`.
**Logs del spec:** líneas `[T1230]` (setup, recepción y anulación) en la salida del run.

### 2.2 Setup, plantillas, subtotal base y orden de las sugerencias

- **Por qué 2 tipos con cuentas completas.** El spec crea por API dos tipos con gasto `.012` +
  clearing `.001` + provisión `.001` + variación `.013` (la cuenta de inventario es `.001`), ambos
  `ACTIVE`, para que «Agregar costos sugeridos» los proponga y para que el PDE estimado nazca con
  gastos a provisión y snapshot de variación. Usa la cuenta de gasto **`.012`** (no la `.011` de
  T1225) para no alterar el ruteo de clearing que espera `purchase-import-estimate-ui`. Gasto,
  clearing, provisión, variación e inventario son cuentas reales del chart del seed, distintas,
  activas y de la naturaleza que exige el maestro (`EXPENSE`, `LIABILITY`, `EXPENSE`/`COST`).
- **Plantillas.** FIJO: `estimateDefaultMode='FIXED'`, `estimateDefaultValue=125,5`,
  `defaultAllocationMethod='ROW_TOTAL'`. Porcentual: `estimateDefaultMode='PERCENT_VALUE'`,
  `estimateDefaultValue=2,5`, `defaultAllocationMethod='QUANTITY'`. El `beforeAll` afirma que el
  código del FIJO ordena antes que el del % (`localeCompare < 0`), que es el orden en que las
  sugerencias deben aparecer.
- **Base del porcentaje = subtotal NETO.** Con `ART-00002` × 10 a 100 bruto (IVA 13 %), el subtotal
  neto de mercadería es **870** e IVA 130 (total 1.000): la plantilla `PERCENT_VALUE` 2,5 se aplica
  sobre **870** → **21,75** (no sobre 1.000 ni sobre 100), y el `totalCost` de la recepción
  (**1.017,25** = 870 + 147,25) y el `costoCompra` del PDE (**870** = 10 × 87) lo confirman. El spec
  no afirma el pie de totales de la recepción; afirma el importe calculado (21,75), el total
  estimado (147,25) y el `totalCost`/`unitCost`/`avgCost` resultantes. Total estimado: 125,50 +
  21,75 = **147,25 BOB**, en la moneda del documento. La recepción manual captura el precio en la
  grilla (`[data-label="Precio Unit."] input` = 100; el selector deja 0), igual que T1227.
- **«Agregar costos sugeridos» agrega TODOS los tipos `ACTIVE` con provisión y plantilla.** El spec
  **asume** que sólo sus dos tipos tienen plantilla (los tipos de T1225–T1228 no la tienen) y lo
  afirma consultando `/landed-cost-types?limit=100&status=ACTIVE`: los tipos con plantilla deben ser
  exactamente `[fixedTypeCode, percentTypeCode]`. **No se corre junto a
  `landed-cost-types-estimate-ui`**, porque ese spec (T1228) deja un tipo con `PERCENT_VALUE 2,5` que
  aparecería legítimamente como tercera sugerencia; T1229 además exige que sólo sus tipos tengan
  plantilla y este spec deja los suyos activos. **Dependencia de datos declarada** (ver §6).
- **Segundo intento sin duplicar — comportamiento real de la RECEPCIÓN (distinto de la OC).** En la
  OC (T1229) el botón queda deshabilitado con el hint «Los tipos con plantilla ya están agregados.»;
  en la recepción el botón **permanece habilitado** (`estimatedSuggestAvailable` sólo exige
  `!receiptId && canEdit && suggestedEstimateTypes.length > 0`,
  `purchase-receipts-form.component.ts:1031-1035`) y `addSuggestedEstimatedCosts` omite los
  `expenseTypeId` ya cargados (`existingIds`, `purchase-receipts-form.component.ts:1130-1143`): tras
  el 2.º clic siguen **2 filas**, sin `receipt-estimated-row-2`, total intacto 147,25. El spec lo
  afirma ex profeso (`expect(suggestBtn).toBeEnabled()`, clic, `toHaveCount(2)`).
- **La recepción manual es la que dispara el PDE estimado `APPLIED`.** A diferencia de la OC (que es
  planificación: sólo guarda `estimatedCosts`), la recepción con `estimatedCosts` nace `CLOSED` con
  `totalCost` 1.017,25 y genera el **PDE estimado `APPLIED`** (`isEstimate=true`, `varianceMode=true`),
  con las 2 líneas a la **provisión `.001`** y snapshot `.013`, asiento **Dr Inventario / Cr
  Provisión 147,25**, provisiones pendientes y F4 que lo excluye.
- **Anular el estimado revierte devengo y valoración.** «Anular» sobre el estimado `APPLIED` usa el
  flujo existente de anulación (`cancelDoc`, `landed-costs-form.component.ts:2224-2261`):
  `PostLandingCostCancelDto` con `reason` (obligatorio) y `postingDate` opcional; la UI **sólo pide
  motivo** (`input.dialog-prompt`), el backend fecha con el hoy del tenant. `cancelWithinTx`
  (`landed-costs.service.ts:4183-4302`) exige `APPLIED` y motivo, revierte el asiento con
  `reverseJournalEntry` (el original pasa a `CANCELLED` con `reversalJournalEntryId`; la reversa
  `POSTED` es su espejo), marca el documento `CANCELLED` con motivo/fecha/usuario y restaura el costo
  de la recepción y el promedio del inventario (valoración de vuelta a 870/87; provisión neta 0).
  La recepción **sigue `CLOSED`**: la anulación del estimado no toca su estado.
- **Por qué el stock final es determinista.** `ALM-01` parte de 0 u de `ART-00002` (el `beforeAll` lo
  exige); T1230 recibe 10 u y luego anula el estimado → stock **10 u** y `avgCost` **87**. La corrida
  se ordena con `purchase-import-estimate-reception-ui` (recibe en `ALM-02`, va antes) y **no** se
  corre junto a `landed-cost-ui` ni `purchase-order-estimated-costs-ui` (reciben en `ALM-01` antes
  por orden alfabético) ni `landed-cost-types-estimate-ui` (deja un tipo con plantilla `PERCENT_VALUE
  2,5`). `purchase-import-estimate-ui` va después: no toca `ALM-01` antes de las aserciones y su
  clearing ve la provisión pendiente en 0 porque el estimado ya está `CANCELLED`.

### 2.3 Backend sin cambios; frontend sólo spec; on-prem y Railway

- **Backend:** T1230 **no toca `src/` de backend**. `backend-erp` queda en **`d1b3e5c5`** (sin
  commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba verde).
- **Frontend:** T1230 sólo añade **`e2e/purchase-import-estimate-suggested-annul-ui.spec.ts`** (nuevo)
  y `CHANGELOG.md` (#153); **ningún `src/`** ni otro spec. El commit FE de T1230 y el commit raíz los
  hace el root; hashes `f8170f10` / `2c8c73c`.
- **On-prem.** Sin cambios de producto → **no se re-despliega**: queda en **b.50/b.51** (demo b.50
  632 s, TLS b.51 181 s; health 200; conteos idénticos; verificado en T1225). UAT `erp_uat2` no
  re-verificada por la redacción.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1230 no lo intenta ni lo
  trata como pendiente de esta ronda.

---

## 3. Resultados medidos

### 3.1 Run 1 (final; 3 specs + `auth.setup`, 7 tests) — CERRADO: 7/7 PASS

**Run 1 (final)** (`%TEMP%\purchase-audit-fase2\t1230-estimate-run1.log` / `.json`; 3 specs +
`auth.setup` con `--project=chromium --workers=1 --reporter=line,json`, en el orden observado
`purchase-import-estimate-reception-ui` → `purchase-import-estimate-suggested-annul-ui` →
`purchase-import-estimate-ui`; Node **24.21.0**; inicio **01:12:37**, fin **01:21:28** local;
**531,6 s = 8,8 min** de pared; `stats.duration` 530,6 s; `EXIT=0`; **7 passed (8.8m)**;
`expected=7, skipped=0, unexpected=0, flaky=0`; `erp_test` restaurada **`ce5494734899`** en **230
tablas** (volcada 2066 kB); tenant comercial E2E **390** `e2e-comercial`; **0** `timeout exceeded` /
`prisma:error` / respuestas 500 transitorias).

| Spec (run 1 final) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 12 169 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (regresión; sin cambios) | 2 | **2/2 PASS** | 10 090 · 7 119 ms (Σ17,21 s) |
| `purchase-import-estimate-suggested-annul-ui.spec.ts` (nuevo; versión final 1 481 líneas, 59 279 B) | 2 | **2/2 PASS** | 7 871 · 2 585 ms (Σ10,46 s) |
| `purchase-import-estimate-ui.spec.ts` (regresión; sin cambios) | 2 | **2/2 PASS** | 4 113 · 7 291 ms (Σ11,40 s) |

**Lectura.** El **run 1 (final) pasa los 7 tests** y cierra T1230: el test 1 crea por UI la recepción
manual **`REC-2`/919 `CLOSED`** (proyecto **`IMP-T1230-ZOP1BT`/130**; tipos
**`T1230-FIJO-ZOP1BT`/305** y **`T1230-PCT-ZOP1BT`/306**; subtotal neto 870): «Agregar costos
sugeridos» → **FIJO 125,50** `ROW_TOTAL` + **PERCENT_VALUE 2,5 % = 21,75** `QUANTITY`, total
**147,25 BOB**, **2.º clic sin duplicar** (botón habilitado; siguen 2 filas), y la guarda
(`POST /purchase-receipts/manual` 201; ficha en sólo lectura; API con `estimatedCosts` 2 y
`totalCost` **1.017,25**; stock 10 @ **101,725**). Nace el **PDE estimado `PDE-3`/580
`APPLIED`/`isEstimate`** (2 gastos a provisión `.001` con snapshot `.013`; asiento **Dr Inventario
147,25 / Cr Provisión 147,25**; provisiones `estimates=1, receipts=1, pendingAmountBase=147,25`;
**F4 excluye** `pdeCount=0`). El test 2 lo anula **por UI**: **`PDE-3` `CANCELLED`** (motivo
«Anulación manual del estimado T1230 (E2E)»), asiento original **#3423 `CANCELLED`**, **reversa
#3424 `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25** (neto 0), valoración de vuelta a
**870/87** (recepción `REC-2` sigue `CLOSED`, `totalCost` 870, `unitCost` 87; stock 10, `avgCost`
87), provisiones 0, F4 0 y ficha con badge **«Estimado anulado»** y banner «Documento anulado». La
regresión pasa: `purchase-import-estimate-reception-ui` 2/2 (`REC-1`/918 `CLOSED` con estimado 200,
`PDE-1`/578 `APPLIED` → `FCP-1`/831 neto 226,20 → `PDE-2`/579 `APPLIED` variance 26,20; `PDE-1`
`SETTLED`; F4 `pdeCount=1`; clearing UI OK) y `purchase-import-estimate-ui` 2/2, más `auth.setup`.

**Evidencia literal (líneas `[T1230]` del run 1):**

- `[T1230] setup OK · proyecto=IMP-T1230-ZOP1BT (id=130) · proveedor=Samsung Electronics Bolivia · almacén=Almacén Principal (ALM-01) · artículo=ART-00002 «Televisor LED 43" Full HD» · stock antes=0 · tipos: T1230-FIJO-ZOP1BT FIXED 125,50 ROW_TOTAL (id=305) y T1230-PCT-ZOP1BT PERCENT_VALUE 2,5 QUANTITY (id=306) · cuentas: gasto=6.1.2.01.012 clearing=1.1.3.02.001 provisión=2.1.4.01.001 variación=6.1.2.01.013`
- `[T1230] recepción manual=REC-2 (id=919) CLOSED · proyecto=IMP-T1230-ZOP1BT · sugeridos: 2 líneas [T1230-FIJO-ZOP1BT FIXED 125,50 ROW_TOTAL · T1230-PCT-ZOP1BT 2,5 % = 21,75 QUANTITY] · total 147,25 BOB · 2.º clic sin duplicar · PDE estimado=PDE-3 (id=580) APPLIED/isEstimate · Dr Inv 147,25 / Cr Provisión 147,25 · provisiones=1/147,25 · F4 pdeCount=0 · totalCost=1.017,25 · stock=10/101,73`
- `[T1230] anulación UI del PDE estimado=PDE-3 (id=580) → CANCELLED (motivo «Anulación manual del estimado T1230 (E2E)») · asiento original #3423 CANCELLED · reversa #3424 POSTED Dr Provisión 147,25 / Cr Inventario 147,25 · neto inventario=0 provisión=0 · recepción=REC-2 CLOSED totalCost=870,00 unitCost=87 · stock=10/87,00 · provisiones=0 · F4 pdeCount=0 · badge «Estimado anulado» + banner «Documento anulado» OK`

**Evidencia del arnés:** `[arnes] base localhost:5432/erp_test volcada (2066 kB) y huella de 230
tablas: ce5494734899` y `[arnes] base localhost:5432/erp_test restaurada y verificada: huella
identica (ce5494734899) en 230 tablas`; `7 passed (8.8m)`; `EXIT=0 DURATION_SEC=531.6`; `Tenant
comercial E2E: E2E Comercial (e2e-comercial, id=390, creado, cuenta bancaria id=8,
accountingEnabled=false)`. Sin líneas `timeout exceeded` / `prisma:error` ni respuestas 500 en todo
el run.

### 3.2 Antecedentes: sin runs previos (run 1 es el primer y único run)

**Sin antecedentes.** Run 1 es el **primer y único run** de T1230 y salió **verde (7/7 PASS)** sin
correcciones de spec ni de producto; no hay run 2 ni run 3. La única corrección de versión ocurrió
**antes** de que Playwright cargara los tests: el spec pasó de **1 480 líneas / 59 164 B** (sha256
`977d2b20641a…`) a **1 481 líneas / 59 279 B** (sha256 `6cd4cf488bd8…`) para afirmar el badge real
del estimado cancelado (**«Estimado anulado»**, el `statusLabel` del formulario para un estimado
`CANCELLED`, en vez de «Anulado»); el run cargó la versión final (la salida `[T1230]` dice «badge
«Estimado anulado»» y el test 2 pasó en 2 585 ms).

### 3.3 Cobertura del spec nuevo (qué queda afirmado por interfaz)

| Afirmación | Cómo se mide |
|---|---|
| **Hueco previo real (a)**: ningún Playwright recorría «Agregar costos sugeridos» en la RECEPCIÓN manual | Hasta T1229, el botón de la recepción sólo estaba en **Karma** (`purchase-receipts-form-estimated-costs.spec.ts`); T1229 cubrió el botón en la OC (from-order) pero no la recepción manual |
| **Hueco previo real (b)**: ningún Playwright anulaba el PDE estimado por UI | Hasta T1229, la anulación del estimado sólo estaba en **Karma** (`landed-costs-form.component.spec.ts`) y backend (`landed-cost-estimates`); T1229 anulaba el estimado por **API** en su `afterAll` |
| **Recepción manual por UI** | `/purchase-receipts/new?manual=1` → «Nueva Recepción Manual»; proveedor `PROV-00001` (modal), almacén `ALM-01` (`app-warehouse-selector`), `ART-00002` × 10 con Precio Unit. 100 (base neta 870; 2,5 % = 21,75) |
| **Proyecto en «Otros datos»** | `app-project-selector` = `IMP-T1230-<stamp>` (`POST /projects` por API); viaja a la recepción (`projectId`) y al PDE (`projectId`) |
| **Almacén en la fila** | `app-warehouse-selector` de la fila = `ALM-01`; la cabecera no pisa una línea que nació con almacén (T1227) |
| **«Costos estimados de importación»** | `receipt-estimated-costs` visible; `receipt-estimated-hint` «Dr Inventario / Cr Provisión» |
| **«Agregar costos sugeridos» con 2 plantillas** | `receipt-estimated-suggest` habilitado → 2 filas: FIJO `FIXED` 125,50 `ROW_TOTAL` y PCT `PERCENT_VALUE` 2,5 → **21,75** `QUANTITY` (2,5 % × subtotal neto 870); tipo, descripción (= nombre del tipo), importe, reparto y total **147,25 BOB** |
| **Sin duplicar al repetir (recepción)** | El botón sigue habilitado; 2.º clic; siguen 2 filas, sin `receipt-estimated-row-2`, total 147,25 (la acción omite los tipos ya cargados) |
| **Crear recepción y persistencia** | «Crear Recepción» → «Sí, crear» → `POST /purchase-receipts/manual` **201**; popup; ficha `/purchase-receipts/:id` con chip `REC-…`; `estimatedCosts` = 2 y `totalCost` ≈ 1.017,25 |
| **Ficha en sólo lectura** | `receipt-estimated-readonly`; 125,50 BOB «Por valor de la línea»; 21,75 BOB «Por cantidad»; total 147,25 BOB; sin `receipt-estimated-add` ni `receipt-estimated-suggest` |
| **API de la recepción** | `CLOSED`, `projectId`, `estimatedCosts` = 2 con tipo, descripción, importe/`amountBase`, reparto, moneda, `expenseType.code`/`accrualAccountId`; `items` = 1 (`ART-00002`, ×10, `warehouseId`); `totalCost` ≈ 1.017,25 |
| **PDE estimado `APPLIED`** | `GET /landed-costs/:estimateId`: `APPLIED`/`isEstimate`/`varianceMode`, `estimateId=null`, `varianceTotal=0`, `expenseTotalBase=capitalizedTotal=147,25`, `cogsTotal=0`, `purchaseReceiptId`, `purchaseInvoiceId=null`, `projectId`, `transactionId>0`, `appliedAt`; 2 gastos con `accountId=provisión .001` y `varianceAccountId=.013`, `amountBase` 125,50/21,75, reparto; ítem (`quantity=10`) `allocatedAmount=allocatedToInventory=147,25`, `allocatedToCogs=0` |
| **Asiento del estimado** | 1 asiento `POSTED`: **Dr Inventario 147,25 / Cr Provisión 147,25**; D=C al céntimo; sin gasto, variación ni clearing |
| **`totalCost` de la recepción con estimado** | `costoCompra` = Σ `unitCostBefore` × `quantity` del PDE = 10 × 87 = **870**; `totalCost` = 870 + 147,25 = **1.017,25**; `unitCost` ≈ 101,725; stock 10 @ `avgCost` 101,725 |
| **Provisiones pendientes y F4 excluye** | `estimates=1`, `receipts=1`, `pendingAmountBase=147,25`, `settledEstimates=0`, `settledVarianceBase=0`; 1 provisión con `receiptId/receiptCode`, `varianceMode=true`, `purchaseInvoiceId=null`, `projectId`, `totalBase=147,25`, 2 líneas (tipos + provisión), `settled=[]`; F4 `pdeCount=0`, `expenseTotalBase=0`, `varianceTotal=0` |
| **Ficha del estimado `APPLIED`** | Badge «Estimado»; banner «Estimado devengado»; sin `landed-cost-variance-banner` ni `pde-apply-estimate`; `luna-button` «Anular» visible y habilitado |
| **Diálogo de anulación** | «¿Anular el Precio de Entrega?»; «Se reversará el asiento del estimado»; «Dr Inventario / Cr Provisión»; `input.dialog-prompt` (motivo obligatorio); **sin fecha**; «Sí, anular» → `POST /landed-costs/:id/cancel` **201** |
| **Estimado `CANCELLED` y UI** | API: `CANCELLED`, `isEstimate=true`, `cancellationReason`, `cancelledAt`, `cancelledById>0`, `transactionId` intacto, `expenseTotalBase=capitalizedTotal=147,25`, `expenses` = 2; UI: badge «Estimado anulado»; banner «Documento anulado» + motivo, sin «Estimado devengado»; sin «Anular» ni «Aplicar estimado» |
| **Asiento original y reversa** | `accountingEntries` = 2; original `CANCELLED` con `reversalJournalEntryId = reversal.id` y sus líneas intactas (Dr Inv 147,25 / Cr Provisión 147,25); reversa `POSTED` espejo exacto **Dr Provisión 147,25 / Cr Inventario 147,25** (D=C; sin gasto/variación/clearing); neto 0 en inventario y provisión |
| **Valoración de vuelta y recepción `CLOSED`** | Recepción `CLOSED`, `totalCost` 870, `items[0].unitCost` 87 y `totalCost` 870; stock 10 u, `avgCost` 87 |
| **Provisiones 0 y F4 0** | `estimates=0`, `receipts=0`, `pendingAmountBase=0`, `settledEstimates=0`, `settledVarianceBase=0`, `provisions=[]`, `settled=[]`; F4 `pdeCount=0` y totales 0 |
| **Regresión de la invocación** | `purchase-import-estimate-reception-ui` (2 tests; va antes, recibe en `ALM-02`) y `purchase-import-estimate-ui` (2 tests; va después) + `auth.setup`; **se excluyen** `landed-cost-ui`, `purchase-order-estimated-costs-ui` y `landed-cost-types-estimate-ui` |

### 3.4 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1230 no toca backend) | conteo directo, 2026-12-23 |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **195 → 196** (+`purchase-import-estimate-suggested-annul-ui.spec.ts`, 2 tests; 195 trackeados + 1 nuevo) | conteo directo; `git -C erp-frontend status --short` |
| Specs Playwright tocados | **1 nuevo** (`purchase-import-estimate-suggested-annul-ui.spec.ts`, 1 481 líneas, 59 279 B); `purchase-import-estimate-reception-ui`, `purchase-import-estimate-ui`, `landed-cost-ui`, `landed-cost-types-estimate-ui`, `purchase-order-estimated-costs-ui`, `purchase-import-frc-ui`, `purchase-import-fase2-ui` y `auth.setup.ts` **sin cambios** | `git -C erp-frontend status --short`; `git diff --numstat` |
| From-zero (`recorrido-humano-desde-cero.spec.ts`) | **22 tests** (sin cambios: T1230 no lo toca) | conteo directo |
| Run 1 (final; 3 specs + `auth.setup`) | **7/7 PASS**; 8,8 min (531,6 s); `EXIT=0`; `erp_test` restaurada `ce5494734899` (230 tablas); tenant E2E 390 `e2e-comercial`; T1230 2/2 (7 871 · 2 585 ms), `purchase-import-estimate-reception-ui` 2/2 (10 090 · 7 119 ms), `purchase-import-estimate-ui` 2/2 (4 113 · 7 291 ms) + `auth.setup` (12 169 ms); 0 timeouts transitorios | `t1230-estimate-run1.log` / `.json` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1230-agents-figures.log` |
| Planes actualizados | T1229, T1228, T1227, T1226, T1225 y T1224 («Actualización T1230»); este plan | este repo |

### 3.5 Gates de la documentación T1230

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4366 ficheros (raíz 380 + backend-erp 1774 + erp-frontend 2212; medido con el spec T1230 ya commiteado en FE y el plan T1230 sin trackear; la medición previa al commit FE daba 4365 con FE 2211); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1230-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **10 entradas**: plan T1230 (completo), fila T1230 de `AUDIT.md`, añadidos de CHANGELOG #153, spec nuevo (completo), y añadidos de T1229/T1228/T1227/T1226/T1225/T1224 | `docs-t1230-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `VEREDICTO: VERDE` | `docs-t1230-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs) | `docs-t1230-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`) | `docs-t1230-typecheck-e2e.log` |

### 3.6 Gates del agente `t1230-estimate-suggested-annul-ui` / `t1221-playwright` (FE; medidos por la redacción sobre la versión final)

| Gate | Resultado |
|---|---|
| `prettier --check e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` | **exit 0** — «All matched files use Prettier code style!» (medido por la redacción sobre la versión final, 1 481 líneas) |
| `npm run typecheck:e2e` | **exit 0**, 0 errores |
| `git diff --check` | **exit 0** |
| `npm run audit:ci` | **EXIT 0** (`docs-t1230-audit-ci.log`) |

---

## 4. Qué sigue

> **Actualización T1231 (2026-12-23) — ver [`certificacion-integral-t1231.md`](certificacion-integral-t1231.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1231 no toca producto
> ni specs: corre la **segunda unión E2E backend** (34 suites de contabilidad/fiscalidad, activos
> fijos, tesorería, seguridad/aislamiento y producción que no cubrió T1218: 63 suites / 599 tests)
> sobre `erp_test`, con `prepare` al inicio (`EXIT=0`, 140 migraciones) y al final; **Run 1 (final;
> 34 suites): 34/34 suites PASS · 207/207 tests PASS** (1.308,174 s = 21m48,2s; `JEST_EXIT=0`; 0
> failed/pending; sin reruns ni triage; `erp_test` canónica al cierre). Con T1218, **97 de 197
> `e2e-spec`** cubiertos en unión (63 + 34, disjuntas; 49,2 %) y **100** pendientes: el P1 de «suite
> backend completa» **no se cierra**, se reduce. **Sin cambios de producto**: BE `d1b3e5c5`, FE
> `f8170f10` (sin CHANGELOG nuevo); on-prem **b.50/b.51** sin re-despliegue (verificado T1225);
> **Railway diferido**; raíz `9dd4ffa`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1231.log`; sin commit FE/BE en esta ronda: no hay Karma/bundle nuevos; `erp_test` canónica: `prepare` final EXIT 0, 140/140 migraciones, 0 sesiones ajenas), backend **34/34 suites y 207/207 tests PASS** (Jest 1.308,174 s = 21m48,2s; pared 1.309,3 s; 0 failed/pending; sin reruns; `t1231-backend-union-run1.log/.json`): contabilidad/fiscalidad 13/90, activos 2/7, tesorería 5/15, seguridad/aislamiento 8/35, producción 6/60; `erp_test` canónica al cierre; **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; FE `f8170f10`, origin), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), raíz `9dd4ffa`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; cobertura uniones T1218+T1231 **97/197 suites (49,2 %)**.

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

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run 1 (final) combinado de los 3 specs — CERRADO: 7/7 PASS.** Run 1
   (`t1230-estimate-run1.log` / `.json`; 3 specs + `auth.setup`, en el orden observado
   `purchase-import-estimate-reception-ui` → `purchase-import-estimate-suggested-annul-ui` →
   `purchase-import-estimate-ui`; Node **24.21.0**; inicio **01:12:37**, fin **01:21:28** local;
   **531,6 s / 8,8 min**; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada **`ce5494734899`** en
   230 tablas; tenant E2E 390 `e2e-comercial`; 0 timeouts transitorios): **7/7 PASS** — `auth.setup`
   12 169 ms; `purchase-import-estimate-reception-ui` **2/2** (10 090 · 7 119 ms); T1230
   `purchase-import-estimate-suggested-annul-ui` **2/2** (7 871 · 2 585 ms); `purchase-import-estimate-ui`
   **2/2** (4 113 · 7 291 ms). **T1230 CERRADO:** `IMP-T1230-ZOP1BT`/130, tipos 305/306; `REC-2`/919
   `CLOSED` (sugeridos FIXED 125,50 + PERCENT_VALUE 2,5 % = 21,75; total 147,25; 2.º clic sin
   duplicar) → **`PDE-3`/580 `APPLIED`** (Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25;
   F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) → **anulado por UI → `PDE-3` `CANCELLED`**
   (original #3423 `CANCELLED`, reversa #3424 `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25;
   recepción `CLOSED` `totalCost` 870, `unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge
   «Estimado anulado» + banner «Documento anulado»). **Antecedentes:** sin run previo (run 1 es el
   primer y único run, verde sin correcciones).
2. **Hashes y cierre — CERRADOS por root:** FE `f8170f10`; raíz `2c8c73c`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `2c8c73c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **T1216/T1217 — límites de la cobertura T1230:** el spec cubre **«Agregar costos sugeridos» en la
   recepción manual por UI** y la **anulación del PDE estimado por UI**. **No** cubre: la recepción
   from-order con sugeridos (T1229), el modo estándar, rechazos 400, la anulación de la recepción,
   la regulación en variación (`FCP real → SETTLED`; T1225–T1228) ni la anulación del PDE final.
6. **M21 (T1226) — límites que siguen:** el bloque from-zero cubre variación desde FCP directa con
   setup API; siguen sin UI en el from-zero la captura de estimados en OC/FRC, la recepción estimada
   y la confirmación de la OC. La captura de estimados en la OC y «Agregar costos sugeridos» **ya
   están cubiertas** en T1229 (tenant default seed); «Agregar costos sugeridos» en recepción manual y
   la anulación del estimado por UI **ya están cubiertas** en T1230 (tenant default seed).
7. **M20/M19/M18 (T1223/T1224) — límites:** siguen como estaban — NC de factura ya cobrada, NC de
   reserva (FRV), devolución física, aplicación del saldo a favor; cierre de la gestión real 2026
   con saldos de resultados.
8. **Comisiones por UI:** siguen los límites de T1223 (anulación/reverso de `POSTED` desde la UI,
   `accrue`, tramos por UI); no se tocó en T1230.
9. **Importación masiva por UI** sigue sin Playwright dedicado nuevo; el backend HTTP quedó en T1220
   (`bulk-import` 20/20).
10. **`PUT /discount-groups/:grupo` sin `discountPct` = 0 %** (límite declarado de T1221): sigue
    igual; si producto quiere «conservar el anterior», es un cambio de contrato.
11. **Retenciones, IUE/RC-IVA/IT e importación (T05–T11) en el tenant from-zero** (siguen NA).
12. **Suite backend completa (197 `e2e-spec`)** y Playwright funcional completo: no corridos por
    esta redacción. Capturas durables y aserción global de consola; inmutabilidad criptográfica;
    `erp_db` con `prisma migrate status` en el checklist.

**P2 — cuando se retome:**

13. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
14. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1230 (a tener en cuenta al seguir):**

- **(a) Los dos huecos eran reales y de UI, no de producto:** «Agregar costos sugeridos» en la
  recepción y la anulación del PDE estimado ya funcionaban por UI (Karma y backend lo cubrían);
  faltaba el recorrido Playwright que las afirmara, y el spec nuevo lo cubre sin tocar producto: BE
  `d1b3e5c5`, FE sólo spec.
- **(b) Las plantillas se aplican sobre el subtotal NETO:** `FIXED` 125,50 + `PERCENT_VALUE` 2,5 % ×
  **870** = 21,75 → **147,25 BOB** (el bruto es 1.000 con IVA 13 %; no se usa como base).
- **(c) El orden de las sugerencias lo fija el código del tipo** (FIJO antes que %): `localeCompare`
  del setup; el spec exige ese orden (fila 0 FIJO, fila 1 %).
- **(d) En la RECEPCIÓN el 2.º clic no duplica con el botón habilitado** (a diferencia de la OC, que
  lo deshabilita y muestra hint): `addSuggestedEstimatedCosts` omite los tipos ya presentes en el
  `FormArray`; siguen 2 filas.
- **(e) La recepción manual con estimados devenga el PDE `APPLIED`:** a diferencia de la OC
  (planificación), dispara el asiento **Dr Inventario 147,25 / Cr Provisión 147,25**, provisiones
  `estimates=1, receipts=1, pendingAmountBase=147,25`, F4 excluyente y valoración `totalCost`
  1.017,25 / `avgCost` 101,725.
- **(f) La anulación por UI sólo pide motivo** (`input.dialog-prompt`), no fecha: el backend fecha
  con el hoy del tenant y exige `APPLIED`; el asiento original no se reescribe —pasa a `CANCELLED`
  con `reversalJournalEntryId` y sus líneas intactas— y la reversa `POSTED` es el espejo exacto **Dr
  Provisión 147,25 / Cr Inventario 147,25**; neto 0 en ambas cuentas.
- **(g) Anular no toca la recepción:** sigue `CLOSED`; `totalCost` vuelve a **870**, `unitCost` 87,
  stock **10 u**, `avgCost` **87**; provisiones 0; F4 0.
- **(h) Dependencia de datos de «Agregar costos sugeridos»:** agrega **todos** los tipos `ACTIVE`
  con provisión y plantilla; el spec afirma que sólo sus 2 tipos la tienen y **no debe correrse**
  junto a `landed-cost-types-estimate-ui` (deja un tipo con `PERCENT_VALUE 2,5`), ni junto a
  `landed-cost-ui`/`purchase-order-estimated-costs-ui` (reciben en `ALM-01`). Orden con
  `purchase-import-estimate-reception-ui` (antes; `ALM-02`) y `purchase-import-estimate-ui`
  (después).
- **(i) Documental:** `AGENTS.md` y las declaraciones **no cambian** (salvo que alguna cifra se
  mueva: `date-class-apariciones` 1768; `audit:agents-figures` 30/30); Playwright pasa de **195 a
  196 specs**; from-zero sigue en **22 tests**; este plan y CHANGELOG FE #153 son nuevos.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1230-estimate-run1.log` / `.json` | **Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS**; 8,8 min (531,6 s); `EXIT=0`; `erp_test` restaurada `ce5494734899` (230 tablas); tenant E2E 390 `e2e-comercial`; `auth.setup` 12 169 ms; `purchase-import-estimate-reception-ui` 2/2 (10 090 · 7 119 ms), T1230 **2/2** (7 871 · 2 585 ms), `purchase-import-estimate-ui` 2/2 (4 113 · 7 291 ms); `IMP-T1230-ZOP1BT`/130, tipos 305/306; `REC-2`/919 `CLOSED` → `PDE-3`/580 `APPLIED` → anulado por UI → `CANCELLED` (§3.1) |
| `erp-frontend/e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (nuevo; 1 481 líneas, 59 279 B, 2 tests) | Spec nuevo: recepción manual por UI con «Agregar costos sugeridos» (2 plantillas) → crear → ficha/API → PDE estimado `APPLIED` → provisiones/F4 → anulación del PDE por UI → `CANCELLED` + reversa → valoración de vuelta a 870/87 y recepción `CLOSED` (§2.1) |
| `erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts` (T1227; 2 tests) | Regresión de la invocación (va antes; recibe en `ALM-02`) |
| `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` (T1225; 2 tests) | Regresión de la invocación (va después; FCP directa) |
| `erp-frontend/src/app/pages/purchase-receipts/purchase-receipts-form-estimated-costs.spec.ts` (Karma) | Cobertura previa de `addSuggestedEstimatedCosts` en recepción (no Playwright) |
| `erp-frontend/src/app/pages/landed-costs/landed-costs-form.component.spec.ts` (Karma) | Cobertura previa de «Anular» del estimado y de la reversa (no Playwright) |
| `backend-erp/src/landed-costs/landed-costs.service.ts` (`cancelWithinTx`, L4183-4302) | Anulación del PDE aplicado: reversa, `CANCELLED`, restauración de valoración |
| `AUDIT.md` (fila T1230) y `erp-frontend/CHANGELOG.md` (#153) | Ledger y CHANGELOG de la ronda |
| `docs/plans/certificacion-integral-t1229.md`, T1228, T1227, T1226, T1225, T1224 | Planes actualizados con bloque «Actualización T1230» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1230 (22 tests; sin cambios) |
| `docs-t1230-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures` 30/30, `git diff --check`, `typecheck:e2e` |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1230-*` y `%TEMP%\docs-t1230-*`; no
hay `e2e-cert-retain.config.ts` en el árbol (los runs usan el arnés normal); **no se commitea ningún
temporal**.

---

## 6. Límites honestos

- **BE sin cambios; FE sólo spec + CHANGELOG:** T1230 añade
  `e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (**1 481 líneas**, 59 279 B, 2 tests) y
  **ninguna línea de producto**. `backend-erp` queda en `d1b3e5c5`; `erp-frontend` no toca `src/`.
  **On-prem** queda en **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**.
- **Cobertura nueva = «Agregar costos sugeridos» en la recepción manual por UI y la anulación del PDE
  estimado por UI** (con reversión contable y de valoración), con setup API de proyecto y 2 tipos de
  gasto; **no** cubre: la recepción from-order con sugeridos (T1229), el modo estándar (`CANCELLED`),
  rechazos 400, la anulación de la recepción, la regulación en variación (`FCP real → SETTLED`;
  T1225–T1228) ni la anulación del PDE final.
- **Datos del caso propios de la corrida**: proyecto `IMP-T1230-<stamp>`, tipos `T1230-FIJO-<stamp>` y
  `T1230-PCT-<stamp>` (por API), recepción `REC-…` y PDE `PDE-…`; importes: `QTY=10`, `PRICE_GROSS=100`,
  subtotal neto 870, IVA 130, total 1.000, `FIXED=125,5`, `PERCENT_VALUE=2,5`, `PERCENT_AMOUNT=21,75`,
  `ESTIMATED_TOTAL=147,25`; `costoCompra` 870, `totalCost` 1.017,25, `unitCost` 101,725; tras anular,
  `totalCost` 870, `unitCost` 87 y `avgCost` 87. `afterAll` anula por API el estimado que siguiera
  `APPLIED` (fallo del test 2; en verde es no-op). El arnés de Playwright vuelca y restaura `erp_test`.
- **Dependencia de datos de «Agregar costos sugeridos»**: agrega todos los tipos `ACTIVE` con
  provisión y plantilla; el spec asume que sólo sus dos tipos la tienen y **no debe correrse junto a
  `landed-cost-types-estimate-ui`** (deja un tipo con `PERCENT_VALUE 2,5`), ni junto a
  `landed-cost-ui`/`purchase-order-estimated-costs-ui` (reciben en `ALM-01`). Declarado en el
  docblock del spec y en §2.2.
- **Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS** (531,6 s / 8,8 min; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada `ce5494734899` en 230 tablas; tenant E2E 390 `e2e-comercial`; 0 timeouts transitorios): `auth.setup` + T1230 2/2 (7 871 · 2 585 ms) + `purchase-import-estimate-reception-ui` 2/2 (10 090 · 7 119 ms) + `purchase-import-estimate-ui` 2/2 (4 113 · 7 291 ms). Sin runs previos.
- **Karma / pre-push / suites completas:** no corridos por esta redacción (el run es Playwright; el
  pre-push y `ci:local` los corre el root). No hay cambio de `src/` que exija Karma nueva.
- **Huecos previos que siguen abiertos:** recepción from-order con sugeridos (cubierta por T1229 sólo
  en OC), recepción estimada y captura de estimados en el from-zero, modo estándar, rechazos 400 y
  anulación del PDE final (E2E backend / Karma); T05–T11 NA en from-zero; inmutabilidad criptográfica
  no existe; `erp_db` con drift (no es base de certificación); `audit:line-accounts` y
  `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios). `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1230-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~Run y gates de la redacción~~ | **RESUELTO** en cabecera/§0/§3.1/§3.2/§3.4/§3.5/§3.6/§4/§5/§6/§7 y en bloques/AUDIT/CHANGELOG | **Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS** (531,6 s / 8,8 min; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada `ce5494734899` en 230 tablas; tenant E2E 390 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 12 169 ms; T1230 **2/2** [7 871 · 2 585 ms], `purchase-import-estimate-reception-ui` 2/2 [10 090 · 7 119 ms], `purchase-import-estimate-ui` 2/2 [4 113 · 7 291 ms]): `IMP-T1230-ZOP1BT`/130, tipos 305/306; `REC-2`/919 `CLOSED` (sugeridos FIXED 125,50 + 2,5 % = 21,75; total 147,25; 2.º clic sin duplicar) → `PDE-3`/580 `APPLIED` (Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) → anulado por UI → `PDE-3` `CANCELLED` (original #3423 `CANCELLED`, reversa #3424 `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25; recepción `CLOSED` `totalCost` 870, `unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado» + banner «Documento anulado»). Sin runs previos. Gates: encoding VERDE, R1/R2 limpio, agents-figures 30/30, diff exit 0, typecheck:e2e exit 0, audit:ci EXIT 0 |
| `f8170f10` | cabecera, §2.3, §4, §7 | **Puesto**: commit de `erp-frontend` T1230 (spec final 1 481 líneas / 59 279 B + CHANGELOG #153; origin) |
| `2c8c73c` | cabecera, §2.3, §4, §7 | **Puesto**: commit raíz T1230 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `2c8c73c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**. |
| Placeholder de la redacción | este plan | `docs-t1230` (task-166): redacción cerrada; actualizó T1229/T1228/T1227/T1226/T1225/T1224, `AUDIT.md` y CHANGELOG FE #153; no tocó producto, tests ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1230` (task-166) creó este plan, añadió «Actualización T1230» en
T1229/T1228/T1227/T1226/T1225/T1224, la fila T1230 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y la entrada **#153** de `erp-frontend/CHANGELOG.md`; **no tocó** producto, tests ni
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. El run y los gates de la redacción quedaron
rellenos por `docs-t1230`; cerrados por el root: FE `f8170f10`, raíz `2c8c73c`, cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `2c8c73c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**.
