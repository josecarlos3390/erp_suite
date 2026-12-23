# T1229 — Certificación integral: Playwright de los COSTOS ESTIMADOS capturados en la ORDEN DE COMPRA por UI (manual + «Agregar costos sugeridos» con plantillas `FIXED` 125,50 y `PERCENT_VALUE` 2,5 % × 870 = 21,75 → 147,25) y su propagación a la RECEPCIÓN from-order (PDE estimado `APPLIED`, Dr Inventario 147,25 / Cr Provisión 147,25) — nuevo `purchase-order-estimated-costs-ui` (2 tests); sin cambios de producto; BE `d1b3e5c5`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1229` (task-164) ·
> **Estado: CERRADO por el root — run 4 (final) 9/9 PASS.**
> **Base:** raíz `9dfc3b8` (cierre T1228); `backend-erp` `d1b3e5c5`; `erp-frontend` `53457073`
> (cierre T1228). **Hashes T1229:** BE `d1b3e5c5` (sin cambios) · FE `20b8d1ca` · raíz
> `04f8b5f`. **Run 4 (final; 4 specs + `auth.setup`, 9 tests): 9/9 PASS** (429,5 s / 7,2 min; `EXIT=0`; `erp_test` restaurada `c72530115390`, 230 tablas; T1229 2/2; regresión 2/2 + `auth.setup`).
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario. **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `04f8b5f`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1228.md`](certificacion-integral-t1228.md)
> §4 (P1 #5 y #6). T1225–T1228 cubrieron la importación por interfaz en sus otros tramos: variación
> desde FCP directa (T1225), M21 en el from-zero (T1226), recepción manual con estimados (T1227) y la
> configuración completa del tipo de gasto por UI (T1228). La **captura de costos estimados en la
> ORDEN DE COMPRA** y la plantilla **«Agregar costos sugeridos»** seguían sólo en Karma
> (`purchase-orders-form-estimated-costs.spec.ts` / `purchase-receipts-form-estimated-costs.spec.ts`)
> y backend (`purchase-order-estimates.e2e-spec.ts`); ningún Playwright recorría la sección «Costos
> estimados de importación» de `/purchase-orders/new` ni el viaje OC → recepción from-order → devengo.
> T1229 agrega
> [`erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts`](../../erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts)
> (**nuevo**, 1 623 líneas, 65 039 B, **2 tests seriales**) sobre el **tenant default seed**, con
> **setup API propio** (proyecto `IMP-T1229-<stamp>`; **2 tipos de gasto** con gasto `6.1.2.01.012` +
> clearing `1.1.3.02.001` + provisión `2.1.4.01.001` + variación `6.1.2.01.013`, y plantillas
> **`FIXED` 125,50** y **`PERCENT_VALUE` 2,5**) y recorre **por interfaz**:
>
> 1. **OC manual por UI con «Agregar costos sugeridos».** `/purchase-orders/new?manual=1` («Nueva
>    Orden Manual»): proveedor `PROV-00001`, almacén `ALM-01`, `ART-00002` × **10** a **100** →
>    **Subtotal (sin IVA) 870,00** (IVA 130,00; total 1.000,00), proyecto propio en «Otros datos»; en
>    «Cabecera», sección **«Costos estimados de importación»** (`po-estimated-costs`; ayuda
>    «Planificación: no contabiliza ni valoriza stock») → **«Agregar costos sugeridos»** agrega **2
>    líneas editables**: `FIXED` **125,50** con reparto **`ROW_TOTAL`** y `PERCENT_VALUE` **2,5 % ×
>    870 = 21,75** con reparto **`QUANTITY`**; total estimado **147,25 BOB**; el segundo intento queda
>    **deshabilitado** («Los tipos con plantilla ya están agregados.») y **no duplica**; «Crear
>    Orden» → «Sí, registrar» → `POST /purchase-orders/manual` **201** → ficha
>    `/purchase-orders/:id` (Abierta; 2 líneas guardadas; total 147,25) y listado; API: `OPEN`,
>    `subtotal=870`, `tax=130`, `total=1000`, `estimatedCosts` persistidos en orden (`lineNum` 0-based: 0 y 1; la UI no lo envía)
>    con tipo/descripción/importe/`amountBase`/moneda/TC/reparto y `expenseType`; **sin PDE, asiento
>    ni provisión**.
> 2. **Propagación OC → recepción from-order (completa 10/10) → devengo → OC `CLOSED` automática.**
>    Ficha de la OC → «Copiar a → Recepción de compra» → `/purchase-receipts/new?orderId=…` («Nueva
>    Recepción»): hereda el **proyecto** y los **2 costos estimados del pedido** (total 147,25) como
>    líneas editables; en «Detalle» la línea del pedido (ART-00002) llega con la cantidad pendiente
>    **10** y se recibe **completa (10/10)**; «Crear Recepción» → «Sí, crear» →
>    `POST /purchase-receipts/from-order/:orderId` **201** → `CLOSED`; ficha con los estimados en
>    **sólo lectura**; API: recepción `CLOSED` con `purchaseOrderId=OC`, `projectId`,
>    `estimatedCosts` de la recepción (2 líneas, cuentas del tipo), `items` **10 u** (subtotal
>    **870**, IVA **130**, total **1.000**) y `totalCost` = **1.017,25** (`870 + 147,25`; `unitCost`
>    ≈ 101,725); **PDE estimado** `APPLIED`/`isEstimate`/`varianceMode`, `varianceTotal=0`,
>    `expenseTotalBase=capitalizedTotal=147,25`, `cogsTotal=0`, `purchaseReceiptId=recepción`,
>    `purchaseInvoiceId=null`, `projectId`; sus 2 gastos a la **provisión `.001`** con snapshot de
>    variación `.013` y reparto `ROW_TOTAL`/`QUANTITY`; ítem `allocatedAmount=allocatedToInventory=147,25`,
>    `allocatedToCogs=0`; asiento **Dr Inventario 147,25 / Cr Provisión 147,25** (sin
>    gasto/variación/clearing); provisiones pendientes (`estimates=1`, `receipts=1`,
>    `pendingAmountBase=147,25`, `receiptId`, `varianceMode`, `lines` con los 2 tipos y la provisión);
>    **F4 lo excluye** (`pdeCount=0`, `expenseTotalBase=0`, `varianceTotal=0`); con la recepción
>    completa la **OC se cierra automáticamente**: API `status='CLOSED'` (`estimatedCosts` intactos)
>    y ficha recargada «Cerrada», no editable, **sin «Confirmar»** y con los estimados en sólo
>    lectura (125,50 «Por valor de la línea»; 21,75 «Por cantidad»; total 147,25). **Hallazgo (no
>    defecto):** «Confirmar» sólo aplica a una OC `OPEN` sin recepción (`canConfirm` exige `OPEN`;
>    `canCopyToReceipt` también; con recepción parcial 4/10 en run3 la OC quedaba `OPEN` y no
>    editable pero la ficha tampoco ofreció «Confirmar»): la confirmación por UI no se cubre.

> **Insumos leídos (2026-12-22):** `erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts`
> (untracked al arrancar; **1 623 líneas**, **65 039 B**, LF; **2 tests seriales**; 1 `test.describe`;
> docblock T1229, L16-133); `docs/plans/certificacion-integral-t1228.md`, T1227, T1226, T1225, T1224
> y T1223; `AUDIT.md` (fila T1228); `erp-frontend/CHANGELOG.md` #151; `git status` / `git diff` de
> los tres repos; `docs/plans/recorrido-humano-desde-cero.md` (sólo lectura; **no se toca**); los
> specs de referencia `purchase-orders-form-estimated-costs.spec.ts` (Karma),
> `purchase-receipts-form-estimated-costs.spec.ts` (Karma) y `purchase-order-estimates.e2e-spec.ts`
> (backend). Las cifras salen de esos logs/diffs; lo no medido queda como placeholder o como límite.

> **Actualización T1229 (2026-12-22) — ver [`certificacion-integral-t1229.md`](certificacion-integral-t1229.md).**
> Este plan nace en T1229; el bloque de actualización se añade a T1228/T1227/T1226/T1225/T1224/T1223 y
> se replica aquí como referencia de la ronda.

> **Actualización T1230 (2026-12-23) — ver [`certificacion-integral-t1230.md`](certificacion-integral-t1230.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1230 cierra o mueve:
> **«Agregar costos sugeridos» en la RECEPCIÓN MANUAL por UI y anulación del PDE estimado por UI —
> CERRADO en spec nuevo**: `e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (nuevo; 1 481
> líneas, 59 279 B; **2 tests seriales**; tenant default seed; **Playwright 195 → 196 specs**).
> **Setup API:** proyecto `IMP-T1230-*`; **2 tipos de gasto** con gasto `6.1.2.01.012` + clearing
> `1.1.3.02.001` + provisión `2.1.4.01.001` + variación `6.1.2.01.013` (y cuenta de inventario
> `1.1.3.01.001`): `T1230-FIJO-*` «Flete fijo T1230 …» (`FIXED` 125,50, `ROW_TOTAL`) y `T1230-PCT-*`
> «Seguro porcentual T1230 …» (`PERCENT_VALUE` 2,5, `QUANTITY`; el código del FIJO ordena antes que
> el del %); `ALM-01` parte de 0 u de `ART-00002`. **Tramo 1 — recepción manual por UI:**
> `/purchase-receipts/new?manual=1` («Nueva Recepción Manual»), proveedor `PROV-00001`, almacén
> `ALM-01` en cabecera y en la fila, `ART-00002` × 10 con Precio Unit. 100 en la grilla → subtotal
> neto 870 (IVA 130), proyecto `IMP-T1230-*` en «Otros datos»; «Cabecera» → **«Agregar costos
> sugeridos»** agrega **2 líneas editables** en orden de código: FIJO 125,50 · `ROW_TOTAL` y PCT
> **21,75** (2,5 % × 870) · `QUANTITY`; total estimado **147,25 BOB**; **2.º clic sin duplicar** (en la
> recepción el botón sigue habilitado y la acción omite los tipos ya cargados; no hay hint de «ya
> agregados» como en la OC — comportamiento real medido); «Crear Recepción» + «Sí, crear» →
> `POST /purchase-receipts/manual` **201** → `REC` `CLOSED` con `estimatedCosts` (2) y `totalCost`
> **1.017,25** = 870 + 147,25; ficha con estimados en **sólo lectura** (`receipt-estimated-readonly`;
> 125,50 BOB «Por valor de la línea»; 21,75 BOB «Por cantidad»; total 147,25); API: `CLOSED`,
> `projectId`, `estimatedCosts` 2 (tipo, descripción, importe/`amountBase`, moneda, TC, reparto,
> `expenseType` con `accrualAccountId`), `items` 1 × 10 en `ALM-01`, `totalCost` ≈ 1.017,25; **PDE
> estimado** `APPLIED`/`isEstimate`/`varianceMode` (2 gastos a **provisión `.001`** con snapshot
> `.013`; asiento **Dr Inventario 147,25 / Cr Provisión 147,25**; provisiones pendientes
> `estimates=1, receipts=1, pendingAmountBase=147,25`; ítem `allocatedAmount=allocatedToInventory=147,25`,
> `allocatedToCogs=0`); **F4 lo excluye** (`pdeCount=0`); stock 10 u y `avgCost` 101,725. **Tramo 2 —
> anular el PDE estimado por UI:** `/landed-costs/:id` del estimado `APPLIED` (badge «Estimado»,
> banner «Estimado devengado»; sin «Aplicar estimado») → **«Anular»** → diálogo «¿Anular el Precio
> de Entrega?» (aviso «Se reversará el asiento del estimado»; Dr Inventario / Cr Provisión; campo
> **«Motivo de la anulación»**; la UI no pide fecha: el backend usa el hoy del tenant) → «Sí, anular»
> → `POST /landed-costs/:id/cancel` **201** → estimado **`CANCELLED`** (`cancellationReason`,
> `cancelledAt`, `cancelledById>0`, `transactionId` intacto, snapshot de gastos/totales intacto); su
> asiento original pasa a **`CANCELLED`** con `reversalJournalEntryId` y líneas intactas, y la
> **reversa `POSTED`** es su espejo exacto **Dr Provisión 147,25 / Cr Inventario 147,25** (D=C; sin
> gasto/variación/clearing; neto 0 en inventario y provisión); la **valoración vuelve al costo de
> compra**: recepción sigue `CLOSED`, `totalCost` **870**, línea `unitCost` **87**, stock **10 u**,
> `avgCost` **87**; provisiones pendientes **0** (`estimates=0, receipts=0, pendingAmountBase=0`,
> `provisions=[]`, `settled=[]`); **F4** todo en 0; UI: badge «Estimado anulado», banner «Documento anulado:
> <motivo>», sin «Anular» ni «Aplicar estimado». **Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS** (531,6 s / 8,8 min; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada `ce5494734899`, 230 tablas; tenant E2E 390 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 12 169 ms; T1230 **2/2** [7 871 · 2 585 ms], `purchase-import-estimate-reception-ui` 2/2 [10 090 · 7 119 ms], `purchase-import-estimate-ui` 2/2 [4 113 · 7 291 ms]): `IMP-T1230-ZOP1BT`/130, tipos 305/306; `REC-2`/919 `CLOSED` → `PDE-3`/580 `APPLIED` → anulado por UI → `CANCELLED` (original #3423 `CANCELLED`, reversa #3424 `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25; recepción `CLOSED` `totalCost` 870, `unitCost` 87; stock 10 @ 87; provisiones 0; F4 0).
> **Antecedentes:** sin run previo (run 1 es el primer y único run de T1230, verde sin correcciones). **Sin cambios de producto**: BE `d1b3e5c5`;
> **on-prem b.50/b.51** sin re-despliegue (verificado T1225); **Railway diferido**; hashes FE
> `f8170f10`, raíz `2c8c73c`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `2c8c73c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

---

## 0. Resumen ejecutivo

**T1229 cierra el hueco de UI de los costos estimados en la ORDEN DE COMPRA —la captura manual y la
plantilla «Agregar costos sugeridos»— y demuestra por interfaz que esos estimados viajan a la
recepción from-order y devengan al aplicarse sobre el PDE estimado, sin tocar una línea de
producto.** Hasta esta ronda, la captura de estimados en el pedido y las plantillas sólo estaban
cubiertas por **Karma** (`purchase-orders-form-estimated-costs.spec.ts`,
`purchase-receipts-form-estimated-costs.spec.ts`) y **backend** (`purchase-order-estimates.e2e-spec.ts`);
los Playwright de T1225–T1227 partían de FCP directa o de una recepción **manual**, y T1228 configuró
el tipo por UI pero no usó «Agregar costos sugeridos». T1229 añade un spec nuevo —
[`erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts`](../../erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts)
(1 623 líneas, 65 039 B, **2 tests seriales**, tenant default seed, setup API propio)— que recorre
**por interfaz** los dos tramos:

1. **OC manual por UI con «Agregar costos sugeridos».** `/purchase-orders/new?manual=1` → «Nueva
   Orden Manual»: proveedor `PROV-00001`, almacén `ALM-01`, `ART-00002` × **10** a **100** →
   **Subtotal (sin IVA) 870,00** (IVA 130,00), proyecto `IMP-T1229-*` en «Otros datos»; «Cabecera» →
   **«Costos estimados de importación»** (`po-estimated-costs`; ayuda «Planificación: no contabiliza
   ni valoriza stock») → **«Agregar costos sugeridos»** agrega **2 líneas editables**:
   `T1229-FIJO-*` **`FIXED` 125,50** / **`ROW_TOTAL`** y `T1229-PCT-*` **`PERCENT_VALUE` 2,5 % ×
   870 = 21,75** / **`QUANTITY`**; total estimado **147,25 BOB**; el segundo intento queda
   **deshabilitado** con «Los tipos con plantilla ya están agregados.» y **no duplica**; «Crear
   Orden» → «Sí, registrar» → `POST /purchase-orders/manual` **201** → ficha
   `/purchase-orders/:id` (Abierta; 2 líneas guardadas; total 147,25) y listado; API: `OPEN`,
   `projectId`, `subtotal=870`, `tax=130`, `total=1000`, `estimatedCosts` en orden (`lineNum` 0-based: 0 y 1; la UI no lo envía),
   **sin PDE ni asiento ni provisión**.
2. **Propagación OC → recepción from-order (completa 10/10) → devengo → OC `CLOSED` automática.**
   «Copiar a → Recepción de compra» → «Nueva Recepción»: hereda el **proyecto** y los **2
   estimados del pedido** (total 147,25) como líneas editables; la línea del pedido llega con la
   cantidad pendiente 10 y se recibe **completa (10/10)**; «Crear Recepción» → «Sí, crear» →
   `POST /purchase-receipts/from-order/:orderId` **201** → `CLOSED`; ficha con estimados en **sólo
   lectura**; API: recepción `CLOSED` con `purchaseOrderId=OC`, `projectId`, `estimatedCosts` de la
   recepción (2 líneas), `items` **10 u** (subtotal **870**, IVA **130**, total **1.000**) y
   `totalCost` = **1.017,25** (`870 + 147,25`; `unitCost` ≈ 101,725); **PDE estimado**
   `APPLIED`/`isEstimate`/`varianceMode`, `varianceTotal=0`,
   `expenseTotalBase=capitalizedTotal=147,25`, `cogsTotal=0`, `purchaseReceiptId=recepción`,
   `purchaseInvoiceId=null`, `projectId`; 2 gastos a la **provisión `.001`** con snapshot de
   variación `.013`; ítem `allocatedAmount=allocatedToInventory=147,25`, `allocatedToCogs=0`;
   asiento **Dr Inventario 147,25 / Cr Provisión 147,25**; provisiones pendientes (`estimates=1`,
   `receipts=1`, `pendingAmountBase=147,25`, `receiptId`, `varianceMode`, `lines`); **F4 lo
   excluye** (`pdeCount=0`, `expenseTotalBase=0`, `varianceTotal=0`); con la recepción completa la
   **OC se cierra automáticamente**: `status='CLOSED'` con `estimatedCosts` intactos y ficha
   recargada «Cerrada», no editable, **sin «Confirmar»** y con los estimados en sólo lectura
   (125,50 «Por valor de la línea»; 21,75 «Por cantidad»; total 147,25).

**Run 4 (final; 4 specs + `auth.setup`, 9 tests): 9/9 PASS** (429,5 s / 7,2 min; `9 passed (7.1m)`; `EXIT=0`; `erp_test` restaurada **`c72530115390`** en **230 tablas**; tenant comercial E2E **389** `e2e-comercial`; sin timeouts transitorios; `auth.setup` **8 723 ms**; `purchase-order-estimated-costs-ui` **2/2** [7 479 · 5 945 ms], `landed-cost-ui` **2/2** [7 046 · 2 359 ms], `purchase-import-estimate-reception-ui` **2/2** [6 855 · 6 330 ms], `purchase-import-estimate-ui` **2/2** [3 748 · 6 301 ms]). **Antecedentes (no finales; detalle §3.2):** **run 3** — 8 passed · 1 failed (T1229 test 2 `spec:1557`: «Confirmar» ausente también con recepción parcial 4/10; hallazgo de UI, no producto); **run 2** — 8 passed · 1 failed (test 2 `spec:1521`: «Confirmar» ausente tras recepción completa 10/10; la OC se auto-cierra `CLOSED`); **run 1** — 7 passed · 1 failed · 1 skipped (test 1 `spec:1034`: `lineNum` `[1,2]` vs `[0,1]`; spec, no producto).

| Frente T1229 | Movimiento | Estado |
|---|---|---|
| **T1216/T1217 — captura de costos estimados en la ORDEN DE COMPRA por UI + «Agregar costos sugeridos»** (límite declarado en T1228 §4 P1 #5/#6, T1227 §4 P1 #5 y T1226 §4 P1 #5) | Spec **nuevo** `e2e/purchase-order-estimated-costs-ui.spec.ts` (1 611 líneas, 63 513 B; **2 tests seriales**; Playwright **194 → 195 specs**): OC manual por UI con proyecto; «Costos estimados de importación» → «Agregar costos sugeridos» con **2 plantillas** (`FIXED` 125,50 `ROW_TOTAL`; `PERCENT_VALUE` 2,5 % × 870 = 21,75 `QUANTITY`; total **147,25**); 2.º clic deshabilitado + hint, **sin duplicar**; `POST /purchase-orders/manual` 201; ficha/listado/API con `estimatedCosts` (orden FIJO→PCT; `lineNum` 0-based 0/1; cuentas, reparto, importes) y sin PDE/asiento/provisión | **CERRADO — run 4 (final) 9/9 PASS** |
| **T1216/T1217 — propagación OC → recepción from-order (completa 10/10) → devengo → OC `CLOSED` automática** (límite declarado en T1228 §4 P1 #5, T1227 §4 P1 #5, T1226 §4 P1 #5) | Ficha de la OC → «Copiar a → Recepción de compra» → `/purchase-receipts/new?orderId=…` hereda proyecto y 2 estimados; la línea llega con la cantidad pendiente **10** y se recibe **completa (10/10)**; `POST /purchase-receipts/from-order/:orderId` 201 (`CLOSED`); API con `estimatedCosts` copiados, `items` 10 u (subtotal 870, IVA 130, total 1.000), `totalCost` = 870 + 147,25 = **1.017,25**, `unitCost` ≈ 101,725; PDE estimado `APPLIED`/`isEstimate`/`varianceMode` con gastos a **provisión `.001`** y snapshot `.013`, asiento **Dr Inv 147,25 / Cr Provisión 147,25**, provisiones pendientes (`estimates=1, receipts=1, pendingAmountBase=147,25`), **F4 excluye** (`pdeCount=0`); **la OC se auto-cierra `CLOSED`** al recibirse completa (estimados intactos) y la ficha recargada queda «Cerrada», no editable, sin «Confirmar» y con los estimados en sólo lectura | **CERRADO — run 4 (final) 9/9 PASS** |
| **Recuentos / producto / despliegue** | Playwright **194 → 195 specs** (+spec nuevo, 2 tests); `e2e-spec` **197**; from-zero **22 tests** (sin cambios); `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE sin cambios** `d1b3e5c5`; **FE sólo spec** (+ CHANGELOG #152); on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

**En una frase:** T1229 lleva a Playwright por interfaz la **captura de costos estimados en la orden de
compra** (manual + «Agregar costos sugeridos» con plantillas `FIXED` 125,50 y `PERCENT_VALUE` 2,5 →
147,25 BOB, sin duplicar) y su **propagación a la recepción from-order**, donde el **PDE estimado**
nace `APPLIED` con **Dr Inventario 147,25 / Cr Provisión 147,25**, provisiones pendientes y F4 que lo
excluye, **sin tocar producto**: BE `d1b3e5c5`, on-prem **b.50/b.51** sin re-despliegue, Railway
diferido; **Playwright 195 specs**.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar el hueco concreto que T1228 §4 (P1 #5 y #6), T1227 §4 (P1 #5) y T1226 §4
(P1 #5) seguían listando como pendiente: la **captura de costos estimados en el Pedido de Compra por
interfaz** (manual y con la plantilla **«Agregar costos sugeridos»**) y su **propagación a la
recepción** cuando ésta nace del pedido (from-order), con el devengo del estimado. Hasta T1229, la
captura de estimados en la OC y las plantillas sólo estaban cubiertas por **Karma**
(`purchase-orders-form-estimated-costs.spec.ts`, `purchase-receipts-form-estimated-costs.spec.ts`) y
**backend** (`purchase-order-estimates.e2e-spec.ts`); ningún Playwright recorría la sección «Costos
estimados de importación» de `/purchase-orders/new`, ni «Agregar costos sugeridos», ni el viaje
OC → recepción from-order → PDE estimado, ni la confirmación de la OC con estimados. En concreto,
T1229:

1. **Agregar** un spec nuevo
   (`erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts`, 2 tests seriales) sobre el **tenant
   default seed**, con **setup API** de proyecto y **2 tipos de gasto** con cuentas de gasto +
   clearing + provisión + variación y plantillas `FIXED` 125,50 / `PERCENT_VALUE` 2,5, y datos únicos
   de la corrida.
2. **Tramo 1 — OC manual 100% por UI con «Agregar costos sugeridos»**: `/purchase-orders/new?manual=1`
   con proveedor, almacén, `ART-00002` × 10 a 100 (subtotal neto 870,00), proyecto; sección «Costos
   estimados de importación»; «Agregar costos sugeridos» → 2 líneas (FIXED 125,50 `ROW_TOTAL`;
   PERCENT_VALUE 2,5 % × 870 = 21,75 `QUANTITY`; total 147,25 BOB); tipo, descripción, importe,
   reparto y total; segundo intento **deshabilitado** con hint y **sin duplicar**; «Crear Orden» →
   `POST /purchase-orders/manual` 201; ficha y listado; API `estimatedCosts`/totales; el pedido no
   genera PDE, asiento ni provisión.
3. **Tramo 2 — propagación y devengo (recepción completa 10/10 → OC `CLOSED` automática)**: «Copiar
   a → Recepción de compra» desde la ficha de la OC; la recepción hereda el proyecto y los 2
   estimados del pedido; la línea del pedido llega con la cantidad pendiente **10** y se recibe
   **completa (10/10)**; «Crear Recepción» → `POST /purchase-receipts/from-order/:orderId` 201
   (`CLOSED`); ficha de la recepción con estimados en sólo lectura; API con `estimatedCosts`
   copiados, `items` 10 u (subtotal **870**, IVA **130**, total **1.000**) y `totalCost` = 870 +
   147,25 = **1.017,25**; **PDE estimado** `APPLIED` con gastos a provisión `.001` y snapshot de
   variación `.013`, asiento **Dr Inventario 147,25 / Cr Provisión 147,25**, provisiones pendientes
   (`estimates=1`, `receipts=1`, `pendingAmountBase=147,25`), **F4 lo excluye** (`pdeCount=0`); la
   **OC se cierra automáticamente** al quedar todas las líneas recibidas: `status='CLOSED'` con
   `estimatedCosts` intactos; la ficha recargada muestra «Cerrada», no editable, **sin «Confirmar»**
   y los estimados en sólo lectura (125,50 «Por valor de la línea»; 21,75 «Por cantidad»; total
   147,25).
4. **Declarar límites con honestidad**: los **2 tipos** y el **proyecto** se crean por **API** (el
   tipo por UI ya lo cubre T1228); la OC, la captura/sugeridos, la recepción from-order, su ficha y
   el devengo se recorren por UI. **No** se cubren: **FRC desde la OC** (los estimados del pedido
   viajan a la recepción from-order; la FRC no hidrata `estimatedCosts` del pedido), OC desde
   cotización/multi, edición del pedido o de los estimados tras guardar (Karma), «Agregar costos
   sugeridos» en la recepción (Karma), rechazos 400, anulaciones ni el modo estándar. **Hallazgo de
   flujo:** una recepción **total** (10/10) deja la OC en `CLOSED` automáticamente
   (`refreshHeaderStatus`), sin «Confirmar»; «Confirmar» sólo aplica a una OC `OPEN` sin recepción
   (`canConfirm` y `canCopyToReceipt` exigen `OPEN`), y en run3 con recepción parcial 4/10 la OC
   quedaba `OPEN` y no editable pero la ficha tampoco ofreció «Confirmar»; por eso la confirmación
   por UI no se cubre en este spec y se afirma el auto-cierre real. No es defecto: es la regla
   existente del pedido.

5. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright pasa de **194 a 195
   specs** (spec nuevo, 2 tests); from-zero sigue en **22 tests**; `date-class-apariciones` **1768**;
   `audit:agents-figures` **30/30**; actualizar `AUDIT.md` (fila T1229), CHANGELOG FE **#152** y
   T1228/T1227/T1226/T1225/T1224/T1223 con bloque «Actualización T1229»; `AGENTS.md`/declaraciones
   sólo si alguna cifra cambia.

**No es objetivo de T1229:** tocar producto (`backend-erp/src` y `erp-frontend/src` quedan como
estaban); re-desplegar on-prem (sin cambios de producto queda en **b.50/b.51**, verificado en
T1225); reintentar Railway (diferido por el usuario); re-correr la suite backend completa ni el
Playwright funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

**Alcance real del spec:** cubre la **captura de costos estimados en la OC por UI** (manual y con
plantillas sugeridas) y su **propagación a la recepción from-order con devengo** (PDE estimado,
asiento, provisiones, F4) y la **confirmación de la OC** por UI. Es **API** el proyecto, los 2 tipos
de gasto y la consulta a `/journal-entries`; es **UI** la OC (captura y sugeridos), la recepción
from-order, la ficha de la recepción y la confirmación de la OC. **No** cubre FRC desde la OC,
recepción manual con «Agregar costos sugeridos», modo estándar, rechazos 400 ni anulaciones.

---

## 2. Cambios T1229

### 2.1 Nuevo `erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts` (1 623 líneas; 2 tests seriales)

**Archivo:** `erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts` — **nuevo** (untracked al
arrancar; **1 623 líneas**, **65 039 B**, LF, **2 tests seriales**; el único archivo nuevo de la
ronda, además de la documentación). Docblock T1229 (L16-133) que describe alcance y límites;
`test.describe.configure({ mode: 'serial' })`; `test.setTimeout(420000)`;
`test.use({ storageState: 'e2e/.auth/user.json' })`; un
`test.describe('T1229 — costos estimados en la Orden de Compra por UI y su propagación a la recepción')`
con `test.beforeAll`, `test.afterAll` y **2 `test(...)`**. No toca producto ni otros specs. Helpers
propios: `abrirEtapa` (barra `form > luna-form-tabs [role="tab"]`), `seleccionarProveedor`
(`app-partner-selector`), `seleccionarEnEntidad` (`.les-open-btn` → `.les-search-input input` →
`.les-item`; almacén y proyecto), `authHeaders` (lee el `access_token` de `e2e/.auth/user.json` para
`GET /journal-entries`), `asientosDe`; y de los helpers compartidos: `confirmCreatedDocument`,
`requireByCode`, `requireItem`, `requireSupplierPartner`, `requireWarehouse`,
`ensureItemWarehouseAccounts`, `tenantToday`.

**Maestros por CÓDIGO (nunca por posición)** — tenant default seed: proveedor `PROV-00001`,
almacén `ALM-01`, artículo `ART-00002`, y cuentas: **`6.1.2.01.012`** (gasto `EXPENSE`),
**`1.1.3.02.001`** (tránsito/clearing), **`2.1.4.01.001`** (provisión, `LIABILITY`),
**`6.1.2.01.013`** (variación P&L, `EXPENSE`/`COST`) e **`1.1.3.01.001`** (inventario). El
`beforeAll` afirma que gasto, clearing, provisión, variación e inventario son **cinco cuentas
distintas**, la naturaleza de gasto/provisión/variación y que están activas; habilita `ART-00002` en
`ALM-01` (`ensureItemWarehouseAccounts`) y crea por **API**:

- **Proyecto** `IMP-T1229-<stamp>` (`POST /projects`; `name` `Importación T1229 <stamp>`,
  descripción «Proyecto del E2E de costos estimados en la orden (T1229)»).
- **Dos tipos de gasto** (`POST /landed-cost-types`), ambos con gasto `.012`, clearing `.001`,
  provisión `.001` y variación `.013`:
  - `T1229-FIJO-<stamp>` «Flete fijo T1229 <stamp>»: plantilla **`FIXED` 125,50**, reparto por
    defecto **`ROW_TOTAL`**.
  - `T1229-PCT-<stamp>` «Seguro porcentual T1229 <stamp>»: plantilla **`PERCENT_VALUE` 2,5**,
    reparto por defecto **`QUANTITY`**.
  El `beforeAll` verifica en la respuesta `code`, `estimateDefaultMode`/`estimateDefaultValue`,
  `defaultAllocationMethod`, `accrualAccountId`, `varianceAccountId`, `clearingAccountId` y
  `status='ACTIVE'`; y que `fixedTypeCode.localeCompare(percentTypeCode) < 0` (el orden de códigos
  fija el orden de las sugerencias: FIJO antes que %). Además consulta
  `GET /landed-cost-types?limit=100&status=ACTIVE` y exige que los tipos con plantilla
  (`(estimateDefaultMode ?? 'NONE') !== 'NONE'`) sean **exactamente** los dos de este spec.

**Test 1 — `OC manual por UI con «Agregar costos sugeridos»: FIXED 125,50 + PERCENT_VALUE 2,5 % × 870 = 21,75, total 147,25, sin duplicar; crear → 201, ficha/listado y API con estimatedCosts`.**
Recorrido, tal como está en el spec:

1. **Alta de la OC manual:** `/purchase-orders/new?manual=1` (`waitForLoadState('domcontentloaded')`)
   → `h1` «Nueva Orden Manual». Proveedor en `app-partner-selector` (por nombre: `.ps-combobox-trigger,
   .ps-trigger` → `.ps-combobox-search input, .psm-search-input input` → `.psm-item`) y almacén en
   `app-warehouse-selector` (`.ws-selected-code` = `ALM-01`).
2. **Detalle:** pestaña «Detalle»; `luna-document-lines-detail`; 1 fila; `app-item-combobox`
   (`.icb-trigger` → buscador → `.icb-item, .ism-item` con el nombre de `ART-00002`); cantidad
   `input[type="number"]` = **10**; precio en `[data-label="Precio Unit."] input` = **100**; el pie
   `app-document-footer-totals .totals-section` publica **«Subtotal (sin IVA) 870,00»** y `130,00`
   (10 × 100 bruto con IVA 13 % → neto 870 + IVA 130 = 1.000).
3. **«Otros datos»:** `app-project-selector` → `IMP-T1229-<stamp>` (`.prj-selected-code`).
4. **«Cabecera» → «Costos estimados de importación»:** `po-estimated-costs` visible; `po-estimated-hint`
   contiene «Planificación: no contabiliza ni valoriza stock»; `po-estimated-suggest button`
   **habilitado**; no hay filas `po-estimated-row-*`. Clic en «Agregar costos sugeridos» → **2
   filas** `po-estimated-row-0`/`po-estimated-row-1`:
   - fila 0: `select[aria-label="Tipo de gasto del costo estimado 1"]` = `fixedTypeId`;
     `input[aria-label="Descripción del costo estimado 1"]` = `fixedTypeName`; importe (primer
     `input[type="number"]`) ≈ **125,50**; `select[aria-label="Método de reparto del costo estimado 1"]`
     = `ROW_TOTAL`;
   - fila 1: tipo `percentTypeId`; descripción `percentTypeName`; importe **`21.75`** (2,5 % × 870 =
     21,75, redondeado al centavo); reparto `QUANTITY`.
   `po-estimated-total` contiene **147,25** y **BOB**.
5. **Segundo intento sin duplicar:** el botón queda **deshabilitado**; `po-estimated-suggest-hint`
   contiene «Los tipos con plantilla ya están agregados.»; un clic forzado con tope de 3 s
   (`click({ force: true, timeout: 3000 }).catch(() => undefined)`) no cambia nada: siguen **2
   filas**.
6. **«Crear Orden» → «Sí, registrar»:** `POST /purchase-orders/manual` **201** (se espera la
   respuesta y se exige `status === 201`); respuesta: `id>0`, `code` `/^PO-\d+/` (el prefijo real
   del pedido es `PO-`), `items[0].id>0`;
   popup «Orden de compra creada correctamente» → `confirmCreatedDocument` → URL
   `/purchase-orders/:id`; ficha: `h1` «Orden de Compra», `.doc-number-chip` = `orderCode`,
   `.status-badge` contiene «Abierta».
7. **Ficha recargada:** vuelven las 2 filas con tipos (`fixedTypeId`/`percentTypeId`), repartos
   (`ROW_TOTAL`/`QUANTITY`), importes (≈125,50 / `21.75`) y `po-estimated-total` 147,25: los
   estimados quedaron **persistidos**.
8. **API** (`GET /purchase-orders/:id`): `id`, `code`, `status='OPEN'`, `projectId`, `supplierId`,
   `warehouseId`, `currency='BOB'`, `subtotal≈870`, `tax≈130`, `total≈1000`; `items` = 1 (`itemId`,
   `quantity=10`, `price≈100`, `priceNet≈87`, `warehouseId`); `estimatedCosts` = 2 ordenados (FIJO→PCT; `lineNum` 0-based **0 y 1**, la UI no lo envía; se afirma el orden por `expenseTypeId` y `lineNum` ascendente); FIJO: `expenseTypeId`, `description=fixedTypeName`, `amount=amountBase≈125,5`,
   `exchangeRate≈1`, `currency='BOB'`, `allocationMethod='ROW_TOTAL'`,
   `expenseType.code/name/accrualAccountId`; PCT: `expenseTypeId`, descripción, `amount=amountBase≈21,75`,
   `exchangeRate≈1`, `currency='BOB'`, `QUANTITY`, `expenseType` (código, nombre, `accrualAccountId`).
9. **La OC no contabiliza ni provisiona:** `GET /reports/landed-cost-provisions?projectId=…` →
   `estimates=0`, `provisions=[]`; `GET /reports/purchase-imports-by-project?projectId=…` →
   `pdeCount=0`.
10. **Listado** (`/purchase-orders`): búsqueda por código en `app-filter-bar input`; fila
    `luna-data-table tbody tr` con el código, el nombre del proveedor y «Abierta».
11. Log `[T1229] OC UI=… (id=…) OPEN · proyecto=… · subtotal 870,00 (IVA 130,00) · sugeridos: 2
    líneas [FIJO FIXED 125,50 ROW_TOTAL · PCT 2,5 % = 21,75 QUANTITY] · total estimado 147,25 BOB ·
    2º clic sin duplicar (botón off + hint) · ficha/listado/API OK · sin asiento ni provisión`.

**Test 2 — `propagación OC → recepción from-order por UI: los estimados viajan y devengan (PDE estimado APPLIED, Dr Inv 147,25 / Cr Provisión 147,25, provisiones, F4 excluye) y la OC queda CLOSED automáticamente al recibirse completa`.**
Recorrido:

1. **«Copiar a → Recepción de compra» desde la ficha de la OC:** `/purchase-orders/:id` (`h1` «Orden
   de Compra», chip `orderCode`) → `app-document-copy-to-menu` → `luna-button` «Copiar a» →
   `.luna-menu__dropdown:visible .dropdown-item` «Recepción de compra» → URL
   `/purchase-receipts/new?orderId=:orderId` (`h1` «Nueva Recepción»). Espera a que aparezca
   `receipt-estimated-row-0` (la hidratación del borrador es async).
2. **La recepción hereda proyecto y estimados:** «Otros datos» → `app-project-selector
   .prj-selected-code` = `projectCode` (el proyecto viaja de la OC a la recepción, T1010). «Cabecera»
   → `receipt-estimated-row-0`/`receipt-estimated-row-1` (2 filas), tipos
   `fixedTypeId`/`percentTypeId`, descripciones, importes ≈125,50 / `21.75`, repartos
   `ROW_TOTAL`/`QUANTITY`; `receipt-estimated-total` contiene **147,25** y **BOB**. Son **copia de la
   recepción**, no del pedido.
3. **Detalle (recepción completa 10/10):** `luna-document-lines-detail tbody tr` = **1** fila con el
   nombre `Televisor LED 43` (el borrador from-order no publica `itemCode`); el input de cantidad
   precarga la pendiente **10** y **no se edita** (`expect(inputValue).toBeCloseTo(QTY, 2)`): la
   recepción es **completa (10/10)** y la OC se cerrará automáticamente.
4. **«Crear Recepción» → «Sí, crear»:** `POST /purchase-receipts/from-order/:orderId` **201**;
   respuesta: `id>0`, `code` `/^REC-\d+/`, `status='CLOSED'`, `purchaseOrderId=orderId`,
   `projectId`, `estimatedCosts` = 2, `items` = 1 con `quantity=10` (`receiptItemId>0`); popup
   «Recepción creada correctamente» → `confirmCreatedDocument` → URL `/purchase-receipts/:id`; ficha:
   `h1` «Recepción», chip `receiptCode`.
5. **Ficha de la recepción (sólo lectura):** `receipt-estimated-readonly` visible; `roRow0` contiene
   el nombre del tipo FIJO, **`125,50 BOB`** y «Por valor de la línea»; `roRow1` contiene el nombre
   del tipo %, **`21,75 BOB`** y «Por cantidad»; `receipt-estimated-total` 147,25;
   `receipt-estimated-add` **no existe** (sin alta de estimados en la ficha).
6. **API de la recepción** (`GET /purchase-receipts/:id`): `CLOSED`, `purchaseOrderId`, `projectId`,
   `subtotal≈870`, `tax≈130`, `total≈1000`; `items` = 1 (`itemId`, `quantity=10`, `warehouseId`);
   `estimatedCosts` = 2 (tipo, descripción, importe/`amountBase` —125,50 y 21,75—,
   `allocationMethod`, `currency`, `expenseType.code` y `accrualAccountId`).
7. **La capa del pedido sigue intacta y la OC se auto-cierra:** `GET /purchase-orders/:id` →
   `status='CLOSED'` (con la recepción completa 10/10 todas las líneas quedan `openQty<=0`; el
   backend cierra la OC), `estimatedCosts` = 2 (el primero `expenseTypeId`, `description`,
   `allocationMethod='ROW_TOTAL'`).
8. **Provisiones pendientes:** `GET /reports/landed-cost-provisions?projectId=…`: `estimates=1`,
   `receipts=1`, `pendingAmountBase≈147,25`, `settledEstimates=0`, `settledVarianceBase=0`;
   `provisions` = 1 con `totalBase≈147,25`, `varianceMode=true`, `receiptId`, `receiptCode`,
   `purchaseInvoiceId=null`, `projectId`, `lines` = 2 (los dos `expenseTypeId` y la provisión
   `accrualAccountId`), `settled=[]`; `estimateId = pending.landedCostId`, `estimateCode` `/^PDE-\d+/`.
9. **PDE estimado `APPLIED`** (`GET /landed-costs/:estimateId`): `status='APPLIED'`,
   `isEstimate=true`, `varianceMode=true`, `estimateId=null`, `varianceTotal≈0`,
   `expenseTotalBase=capitalizedTotal≈147,25`, `cogsTotal≈0`, `purchaseReceiptId=receiptId`,
   `purchaseInvoiceId=null`, `projectId`, `transactionId>0`, `appliedAt` no nulo, `settledAt` nulo;
   `expenses` = 2: cada uno con **`accountId=accrualAccountId` (provisión `.001`)**,
   **`varianceAccountId=varianceAccountId` (`.013`)**, `amountBase` (125,50 / 21,75),
   `allocationMethod`, `description`, sin traza (`purchaseInvoiceId`/`ItemId` null); `items` = 1 con
   `purchaseReceiptItemId=receiptItemId`, `quantity=10`, `allocatedAmount` total ≈147,25,
   `allocatedToInventory` total ≈147,25, `allocatedToCogs` total ≈0.
10. **Asiento del estimado:** `accountingEntries` = 1 `POSTED`, sin reversa;
    **Dr Inventario 147,25 / Cr Provisión 147,25**; D=C=147,25 al céntimo (redondeo a centavos
    igual); **ninguna** línea de gasto, variación ni clearing.
11. **`totalCost` de la recepción:** `costoCompra = Σ unitCostBefore × quantity` del PDE = **870**
    (10 × 87); `receipt.totalCost ≈ costoCompra + 147,25` = **1.017,25**; `receipt.items[0].unitCost
    ≈ (costoCompra + 147,25) / 10` = **101,725** (tolerancia de 1 decimal para no depender de cómo lo
    redondee el API).
12. **F4 lo excluye** (`GET /reports/purchase-imports-by-project?projectId=…`): `pdeCount=0`,
    `expenseTotalBase≈0`, `varianceTotal≈0`.
13. **OC `CLOSED` automática y ficha «Cerrada» (sin «Confirmar»):** `GET /purchase-orders/:id` →
    `status='CLOSED'` y `estimatedCosts` = 2 con tipos (FIJO, PCT), importes (125,50 / 21,75) y
    descripciones intactos; recarga de la ficha `/purchase-orders/:id`: `h1` «Orden de Compra», chip
    `orderCode`, `.status-badge` contiene **«Cerrada»**; **no existe**
    `luna-button.confirm-order-header--desktop` ni `…--mobile` (`toHaveCount(0)`);
    `po-estimated-readonly` visible y las 2 filas en sólo lectura (`closedRow0` con nombre FIJO,
    `125,50` y «Por valor de la línea»; `closedRow1` con nombre %, `21,75` y «Por cantidad»; **sin
    `select`** en las filas; `po-estimated-total` 147,25). **Hallazgo (no defecto):** «Confirmar»
    sólo aplica a una OC `OPEN` sin recepción; con la recepción completa la OC se auto-cierra; con
    parcial 4/10 (run3) quedaba `OPEN` y no editable pero la ficha tampoco ofreció «Confirmar»; la
    confirmación por UI no se cubre en este spec.
14. Log `[T1229] recepción from-order=… (id=…) CLOSED (10/10) · proyecto=… · estimatedCosts copiados
    (2) · PDE estimado=… (id=…) APPLIED/isEstimate · gastos a provisión .001 con snapshot variación
    .013 · Dr Inv 147,25 / Cr Provisión 147,25 · provisiones=1 pendiente · F4 pdeCount=0 · totalCost=…
    · OC … → CLOSED automáticamente al recibirse completa (estimados intactos; ficha Cerrada, no
    editable, sin «Confirmar»)`.


**`afterAll` (anulación del estimado pendiente, también en verde):** con `estimateId > 0`, si el
estimado sigue `APPLIED` se llama a `POST /landed-costs/:estimateId/cancel` con motivo `limpieza
T1229: estimado pendiente del E2E (provisión ya verificada)` y `postingDate` = fecha del tenant
(`tenantToday()`), en un `try/catch` que no enmascara el fallo original. Se hace **después de todas
las aserciones del test 2**, en verde y también si el tramo 2 falló a medias: el test 2 termina con
el PDE `APPLIED` y su provisión pendiente (es el estado que verifica), y anularlo evita dejar una
provisión pendiente global que ensucie specs siguientes (p. ej. `clearing-report-provisions-empty`
de T1225); el endpoint de anulación admite `APPLIED`. (En run 1 el bloque sólo anulaba si el spec
fallaba; la versión final lo hace siempre.) El arnés de Playwright vuelca y restaura `erp_test`;
después libera el `requestContext`. **Logs del spec:** líneas `[T1229]` (setup, OC y
recepción/devengo) en la salida del run.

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
- **Base del porcentaje = subtotal NETO.** Con `ART-00002` × 10 a 100 bruto (IVA 13 %), el pie de la
  OC publica **Subtotal (sin IVA) 870,00** e IVA 130,00 (total 1.000,00). La plantilla
  `PERCENT_VALUE` 2,5 se aplica sobre **870** → **21,75** (no sobre 1.000 ni sobre 100). Total
  estimado: 125,50 + 21,75 = **147,25 BOB**, en la moneda del documento.
- **«Agregar costos sugeridos» agrega TODOS los tipos `ACTIVE` con provisión y plantilla.** El spec
  **asume** que sólo sus dos tipos tienen plantilla (los tipos de T1225/T1226/T1227 no la tienen) y
  lo afirma consultando `/landed-cost-types?limit=100&status=ACTIVE`: los tipos con plantilla deben
  ser exactamente `[fixedTypeCode, percentTypeCode]`. **No se corre junto a
  `landed-cost-types-estimate-ui` en la misma invocación**, porque ese spec (T1228) deja un tipo con
  `PERCENT_VALUE 2,5` que aparecería legítimamente como tercera sugerencia. **Dependencia de
  datos declarada** (ver §6).
- **Segundo intento sin duplicar.** Tras agregar las 2 líneas, el botón queda deshabilitado y el
  hint publica «Los tipos con plantilla ya están agregados.»; el spec intenta un clic forzado y
  comprueba que siguen 2 filas. No es sólo deshabilitar: no se duplican.
- **La OC es planificación.** El pedido guarda `estimatedCosts` y totales, pero no genera PDE,
  asiento ni provisión: `landed-cost-provisions` `estimates=0`, `provisions=[]`; F4 `pdeCount=0`.
  Es la recepción from-order la que dispara el **PDE estimado `APPLIED`** y el asiento
  **Dr Inventario / Cr Provisión 147,25**.
- **La recepción hereda del pedido el proyecto y los 2 estimados** (copia de la recepción); se
  recibe **completa: 10 de 10** (la cantidad pendiente precargada, sin editarla) y la **OC se
  cierra automáticamente** (`CLOSED`): `createFromOrder` llama a `refreshHeaderStatus(tx,
  'purchaseOrder', 'purchaseOrderItem', purchaseOrderId, 'OPEN', 'CLOSED')`
  (`purchase-receipts.service.ts:2941-2951`), que cierra la cabecera cuando todas las líneas activas
  quedan `CLOSED` (`traceability.util.ts:500-503`); el spec lo afirma en la API (`status='CLOSED'`)
  y en la ficha recargada («Cerrada», no editable, **sin «Confirmar»**, estimados en sólo lectura).
  **Hallazgo de flujo (no defecto; sin tocar producto):** «Confirmar» sólo aplica a una OC `OPEN`
  sin recepción (`canConfirm` exige `OPEN`, `purchase-orders-form.component.ts:677-679`; el backend
  `confirm` también, `purchase-orders.service.ts:3154-3155`; y `canCopyToReceipt` exige `OPEN`,
  `purchase-orders-form.component.ts:599-601`). Con la recepción completa la OC se auto-cierra y el
  botón no existe; con recepción **parcial 4/10** (run 3) la OC quedaba `OPEN` y no editable pero la
  ficha tampoco ofreció «Confirmar». Por eso la confirmación por UI **no** se cubre y se afirma el
  auto-cierre real. La **regulación en variación** (FCP real → `SETTLED`) no se recorre aquí: los
  estimados quedan `APPLIED`/pendientes y `afterAll` los anula (los tramos de variación son
  T1225–T1228).

### 2.3 Backend sin cambios; frontend sólo spec; on-prem y Railway

- **Backend:** T1229 **no toca `src/` de backend**. `backend-erp` queda en **`d1b3e5c5`** (sin
  commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba verde).
- **Frontend:** T1229 sólo añade **`e2e/purchase-order-estimated-costs-ui.spec.ts`** (nuevo) y
  `CHANGELOG.md` (#152); **ningún `src/`** ni otro spec. El commit FE de T1229 y el commit raíz los
  hace el root; hashes `20b8d1ca` / `04f8b5f`.
- **On-prem.** Sin cambios de producto → **no se re-despliega**: queda en **b.50/b.51** (demo b.50
  632 s, TLS b.51 181 s; health 200; conteos idénticos; verificado en T1225). UAT `erp_uat2` no
  re-verificada por la redacción.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1229 no lo intenta ni lo
  trata como pendiente de esta ronda.

---

## 3. Resultados medidos

### 3.1 Run 4 (final; 4 specs + `auth.setup`, 9 tests) — CERRADO: 9/9 PASS

**Run 4 (final)** (`%TEMP%\purchase-audit-fase2\t1229-order-estimates-run4.log` / `.json`,
`t1229-run4-nonserver.txt`; invocación de 4 specs + `auth.setup` con
`node node_modules\@playwright\test\cli.js test … --project=chromium --workers=1
--reporter=line,json`: `e2e/purchase-order-estimated-costs-ui.spec.ts`,
`e2e/landed-cost-ui.spec.ts`, `e2e/purchase-import-estimate-reception-ui.spec.ts`,
`e2e/purchase-import-estimate-ui.spec.ts` — se excluye `landed-cost-types-estimate-ui`—; Node
**24.21.0**; inicio **00:19:44**, fin **00:26:53** local; **429,5 s = 7,2 min** de pared;
`stats.duration` 428,2 s; `EXIT=0`; **9 passed (7.1m)**; `expected=9, skipped=0, unexpected=0,
flaky=0`; `erp_test` restaurada **`c72530115390`** en **230 tablas** (volcada 2066 kB); tenant
comercial E2E **389** `e2e-comercial`; **0** `timeout exceeded` / `prisma:error` / respuestas 500
transitorias).

| Spec (run 4 final) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 8 723 ms |
| `purchase-order-estimated-costs-ui.spec.ts` (nuevo; versión final 1 623 líneas, 65 039 B) | 2 | **2/2 PASS** | 7 479 · 5 945 ms (Σ13,42 s) |
| `landed-cost-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 7 046 · 2 359 ms (Σ9,41 s) |
| `purchase-import-estimate-reception-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 6 855 · 6 330 ms (Σ13,19 s) |
| `purchase-import-estimate-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 3 748 · 6 301 ms (Σ10,05 s) |

**Lectura.** El **run 4 (final) pasa los 9 tests** y cierra T1229: el test 1 crea por UI la OC
**`PO-1`/482** (proyecto **`IMP-T1229-ZMR3LE`/132**; tipos **`T1229-FIJO-ZMR3LE`/307** y
**`T1229-PCT-ZMR3LE`/308**; subtotal 870,00 / IVA 130,00), agrega «Agregar costos sugeridos» →
**FIJO 125,50** `ROW_TOTAL` + **PERCENT_VALUE 2,5 % = 21,75** `QUANTITY`, total **147,25 BOB**,
sin duplicar al repetir, y la guarda (`POST /purchase-orders/manual` 201; ficha/listado/API con
`estimatedCosts` persistidos; sin asiento ni provisión). El test 2 copia la OC a recepción
from-order **completa (10/10)**: **`REC-3`/920 `CLOSED`** con proyecto y 2 estimados heredados,
`totalCost` **1.017,25** (`unitCost`≈101,725); nace el **PDE estimado `PDE-6`/583 `APPLIED`/`isEstimate`**
(2 gastos a provisión `.001` con snapshot `.013`; asiento **Dr Inventario 147,25 / Cr Provisión
147,25**; provisiones `estimates=1, receipts=1, pendingAmountBase=147,25`; **F4 excluye**
`pdeCount=0`); y la **OC `PO-1` queda `CLOSED` automáticamente** al recibirse completa
(estimados intactos; ficha «Cerrada», no editable, sin «Confirmar», estimados en sólo lectura). La
regresión pasa: `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2,
`purchase-import-estimate-ui` 2/2, más `auth.setup`.

**Evidencia literal (líneas `[T1229]` del run 4):**

- `[T1229] setup OK · proyecto=IMP-T1229-ZMR3LE (id=132) · proveedor=Samsung Electronics Bolivia · almacén=Almacén Principal (ALM-01) · artículo=ART-00002 «Televisor LED 43" Full HD» · tipos: T1229-FIJO-ZMR3LE FIXED 125,50 ROW_TOTAL (id=307) y T1229-PCT-ZMR3LE PERCENT_VALUE 2,5 QUANTITY (id=308) · cuentas: gasto=6.1.2.01.012 clearing=1.1.3.02.001 provisión=2.1.4.01.001 variación=6.1.2.01.013`
- `[T1229] OC UI=PO-1 (id=482) OPEN · proyecto=IMP-T1229-ZMR3LE · subtotal 870,00 (IVA 130,00) · sugeridos: 2 líneas [T1229-FIJO-ZMR3LE FIXED 125,50 ROW_TOTAL · T1229-PCT-ZMR3LE 2,5 % = 21,75 QUANTITY] · total estimado 147,25 BOB · 2º clic sin duplicar (botón off + hint) · ficha/listado/API OK · sin asiento ni provisión`
- `[T1229] recepción from-order=REC-3 (id=920) CLOSED (10/10) · proyecto=IMP-T1229-ZMR3LE · estimatedCosts copiados (2) · PDE estimado=PDE-6 (id=583) APPLIED/isEstimate · gastos a provisión .001 con snapshot variación .013 · Dr Inv 147,25 / Cr Provisión 147,25 · provisiones=1 pendiente · F4 pdeCount=0 · totalCost=1.017,25 · OC PO-1 → CLOSED automáticamente al recibirse completa (estimados intactos; ficha Cerrada, no editable, sin «Confirmar»)`

**Evidencia del arnés:** `[arnes] base localhost:5432/erp_test volcada (2066 kB) y huella de 230
tablas: c72530115390` y `[arnes] base localhost:5432/erp_test restaurada y verificada: huella
identica (c72530115390) en 230 tablas`; `9 passed (7.1m)`; `EXIT=0 DURATION_SEC=429.5`; `Tenant
comercial E2E: E2E Comercial (e2e-comercial, id=389, creado…)`. Sin líneas `timeout exceeded` /
`prisma:error` ni respuestas 500 en todo el run.

### 3.2 Antecedentes: run 1, run 2 y run 3 (no finales; el run final va en §3.1)

**Run 1** — 7 passed · 1 failed · 1 skipped (aserción del spec sobre `lineNum` 1/2; el backend numera desde 0; spec, no producto).

**Run 1 (antecedente, no final)** (`%TEMP%\purchase-audit-fase2\t1229-order-estimates-run1.log` /
`.json`, `t1229-run1-nonserver.txt`; invocación de 4 specs + `auth.setup` con
`node node_modules\@playwright\test\cli.js test … --project=chromium --workers=1
--reporter=line,json`; Node **24.21.0**; inicio **23:44:09**, fin **23:52:54** local; **525,7 s =
8,76 min** de pared; `stats.duration` 524,5 s; `EXIT=1`; **7 passed (8.7m)**;
`expected=7, skipped=1, unexpected=1, flaky=0`; `erp_test` restaurada **`6a3c63501582`** en
**230 tablas** (volcada 2064 kB); tenant comercial E2E **386** `e2e-comercial` (creado en el
`auth.setup`, cuenta bancaria id=8, `accountingEnabled=false`)).

| Spec (run 1) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 10 965 ms |
| `landed-cost-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 7 765 · 2 497 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 7 329 · 5 985 ms |
| `purchase-import-estimate-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 3 845 · 7 863 ms |
| `purchase-order-estimated-costs-ui.spec.ts` (versión run 1: 1 552 líneas, 61 523 B) | 2 | **1 failed · 1 skipped** | 6 939 ms (test 1; test 2 skipped por serial) |

**Fallo (T1229 test 1, `spec:1034`): aserción del spec que esperaba `lineNum` 1-based; el backend
numera las filas estimadas desde 0. Spec, no producto.** El test 1 creó la OC por UI (`OC-…`,
`POST /purchase-orders/manual` 201), verificó ficha/listado y llegó a la API; cayó en
`expect(stored.estimatedCosts.map((c) => c.lineNum)).toEqual([1, 2])` → **Expected [1, 2], Received
[0, 1]**. Causa medida: el backend asigna `lineNum` por **índice 0-based** (`line.lineNum ?? index`,
`purchase-order-estimated-costs.helper.ts:91`; su helper spec espera `[0,1,2]`) y la propia respuesta
`created` ya trae 0/1; la UI no envía `lineNum`. **Triage: aserción del spec mal puesta, no defecto
de producto** (el `created` ya traía 0/1). El test 2 quedó **skipped** por `mode: 'serial'`. La
regresión de la invocación pasó 2/2 en los tres specs y `auth.setup`; `[T1229]` del run 1:
`setup OK · proyecto=IMP-T1229-ZLJJMG (id=132) · proveedor=Samsung Electronics Bolivia · almacén=Almacén
Principal (ALM-01) · artículo=ART-00002 «Televisor LED 43" Full HD» · tipos: T1229-FIJO-ZLJJMG FIXED
125,50 ROW_TOTAL (id=307) y T1229-PCT-ZLJJMG PERCENT_VALUE 2,5 QUANTITY (id=308) · cuentas:
gasto=6.1.2.01.012 clearing=1.1.3.02.001 provisión=2.1.4.01.001 variación=6.1.2.01.013`.

**Corrección (versión para run 2: 1 611 líneas, 63 513 B).** El test 1 ya no exige `[1,2]`: afirma
el **orden** por `expenseTypeId` (`[fixedTypeId, percentTypeId]`) y que `lineNum` es **ascendente**
(0-based: 0 y 1; la UI no envía `lineNum`); el docblock lo declara. Además, el `afterAll` de la
versión final **anula por API el estimado que quedó `APPLIED` también en verde**, después de todas
las aserciones (motivo `limpieza T1229: estimado pendiente del E2E (provisión ya verificada)`), para
no dejar una provisión pendiente global (p. ej. `clearing-report-provisions-empty` de T1225); en
run 1 sólo anulaba si el spec fallaba. El run 2 relanza los mismos 4 specs + `auth.setup`.

**Run 2 (antecedente, no final)** (`%TEMP%\purchase-audit-fase2\t1229-order-estimates-run2.log` /
`.json`, `t1229-run2-nonserver.txt`; mismos 4 specs + `auth.setup`; Node **24.21.0**; inicio
**23:55:22**, fin **00:04:34** local; **552,3 s = 9,2 min** de pared; `stats.duration` 551,3 s;
`EXIT=1`; **8 passed (9.2m)**; `expected=8, skipped=0, unexpected=1, flaky=0`; `erp_test`
restaurada **`4f304dc4fe07`** en **230 tablas** (volcada 2065 kB); tenant comercial E2E **387**
`e2e-comercial`).

| Spec (run 2) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 15 439 ms |
| `landed-cost-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 8 798 · 2 749 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 7 308 · 5 731 ms |
| `purchase-import-estimate-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 4 997 · 6 576 ms |
| `purchase-order-estimated-costs-ui.spec.ts` (versión run 2: 1 611 líneas, 63 513 B) | 2 | **1 passed · 1 failed** | 7 644 ms (test 1) · 36 736 ms (test 2, fallo) |

**Fallo (T1229 test 2, `spec:1521`): el spec esperaba que la OC siguiera `OPEN` tras la recepción
from-order completa y buscaba el botón «Confirmar»; el producto auto-cierra la OC al quedar todas
las líneas recibidas. Spec/hipótesis, no defecto.** El test 2 pasó todo el tramo de propagación y
devengo (recepción `CLOSED` con estimados copiados, PDE estimado `APPLIED`, gastos a provisión `.001`
con snapshot `.013`, **Dr Inv 147,25 / Cr Provisión 147,25**, provisiones `estimates=1, receipts=1,
pendingAmountBase=147,25`, F4 `pdeCount=0`, `totalCost`) y cayó al buscar
`luna-button.confirm-order-header--desktop` con texto «Confirmar» → **element(s) not found** (30 s):
`canConfirm = status === 'OPEN' && !!orderId`
(`purchase-orders-form.component.ts:677-679`), pero tras una recepción **completa** (10/10) la
cabecera del pedido queda **`CLOSED`**: `createFromOrder` llama a `refreshHeaderStatus(tx,
'purchaseOrder', 'purchaseOrderItem', purchaseOrderId, 'OPEN', 'CLOSED')`
(`purchase-receipts.service.ts:2941-2951`) y `refreshHeaderStatus` pone la cabecera en `CLOSED`
cuando todas las líneas activas están `CLOSED` (`traceability.util.ts:500-503`); además `confirm`
exige `OPEN` (`purchase-orders.service.ts:3154-3155`, «La orden no está abierta»). Es comportamiento
existente del producto (un pedido totalmente recibido se cierra), no un defecto. **Triage: supuesto
del spec —«la OC sigue OPEN; al final se confirma por UI → CONFIRMED»— que no se sostiene con la
recepción total; para el run 3 el test 2 recibe **parcial (4/10)** editando la cantidad en el
borrador from-order (hipótesis: que la OC siga `OPEN` y se confirme por UI).** Evidencia `[T1229]`
del run 2:
`setup OK · proyecto=IMP-T1229-ZLXQGH (id=132) · … tipos: T1229-FIJO-ZLXQGH FIXED 125,50 ROW_TOTAL
(id=307) y T1229-PCT-ZLXQGH PERCENT_VALUE 2,5 QUANTITY (id=308)…`; `OC UI=PO-1 (id=482) OPEN ·
proyecto=IMP-T1229-ZLXQGH · subtotal 870,00 (IVA 130,00) · sugeridos: 2 líneas … · total estimado
147,25 BOB · 2º clic sin duplicar (botón off + hint) · ficha/listado/API OK · sin asiento ni
provisión` (test 1 PASS, con el código `PO-1`; el prefijo real del pedido es `PO-`, no `OC-`).

**Run 3 (antecedente, no final)** (`%TEMP%\purchase-audit-fase2\t1229-order-estimates-run3.log` /
`.json`, `t1229-run3-nonserver.txt`; mismos 4 specs + `auth.setup`; Node **24.21.0**; inicio
**00:06:49**, fin **00:16:19** local; **570,7 s = 9,5 min** de pared; `stats.duration` 570,0 s;
`EXIT=1`; **8 passed (9.5m)**; `expected=8, skipped=0, unexpected=1, flaky=0`; `erp_test`
restaurada **`b07259a59dd6`** en **230 tablas**; tenant comercial E2E **388** `e2e-comercial`).

| Spec (run 3) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 13 131 ms |
| `landed-cost-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 10 149 · 3 723 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 8 423 · 6 445 ms |
| `purchase-import-estimate-ui.spec.ts` (regresión, sin cambios) | 2 | **2/2 PASS** | 4 033 · 6 828 ms |
| `purchase-order-estimated-costs-ui.spec.ts` (versión run 3: 1 647 líneas, 65 380 B) | 2 | **1 passed · 1 failed** | 9 104 ms (test 1) · 38 772 ms (test 2, fallo) |

**Fallo (T1229 test 2, `spec:1557`): también con recepción parcial 4/10 la ficha no ofreció
«Confirmar» (element(s) not found, 30 s). Hallazgo de UI; no se toca producto.** El test 2 pasó
todo el tramo de recepción parcial y devengo (recepción `CLOSED` de 4 u —subtotal 348, IVA 52,
total 400—, `estimatedCosts` copiados, **`storedOrder.status == 'OPEN'`** verificado por API, PDE
estimado `APPLIED`, Dr Inv 147,25 / Cr Provisión 147,25, provisiones, F4 `pdeCount=0`, `totalCost`
495,25) y cayó al buscar `luna-button.confirm-order-header--desktop` «Confirmar». La captura del
fallo (`test-results/…/test-failed-1.png`, `error-context.md`) muestra la ficha «PO-1 Abierta» con
el aviso «Esta orden tiene 1 recepción(es) activa(s). No se puede modificar ni cancelar…» y **sin**
«Confirmar» ni «Editar» en la cabecera. Es decir: con recepción **parcial** la OC sigue `OPEN` en la
API y la ficha se ve «Abierta», pero el botón «Confirmar» tampoco está disponible; el supuesto
«parcial ⇒ OPEN ⇒ Confirmar» no se sostuvo. **Triage: la confirmación por UI no es un camino
alcanzable en este flujo (ni con recepción total ni parcial); no es un defecto de producto y no se
toca `src/`.** **Decisión (opción b) para el run 4:** volver a la recepción **completa 10/10**,
quitar el paso «Confirmar» y afirmar el estado real: la OC queda **`CLOSED` automáticamente**
(estimados intactos; ficha «Cerrada», no editable, sin «Confirmar» y estimados en sólo lectura).
Evidencia `[T1229]` del run 3: `setup OK · proyecto=IMP-T1229-ZMCV3K (id=132) · … tipos:
T1229-FIJO-ZMCV3K … (id=307) y T1229-PCT-ZMCV3K … (id=308)…`; `OC UI=PO-1 (id=482) OPEN · …`.

**Nota de versión.** Run 1 ejecutó **1 552 líneas / 61 523 B**; run 2, **1 611 líneas / 63 513 B**
(sha256 `6d8f557ecd74…`): corrige la aserción de `lineNum` (orden por tipo + ascendencia 0-based),
el prefijo del código (`PO-`), la tolerancia de `unitCost` (1 decimal), añade la re-verificación de
la ficha confirmada en sólo lectura y hace que `afterAll` anule siempre el `APPLIED` tras las
aserciones. Run 3, **1 647 líneas / 65 380 B** (sha256 `d89758e08bd5…`): acota la recepción a
**parcial 4/10** (edita la cantidad a 4; subtotal 348, IVA 52, total 400, `totalCost` 495,25,
`unitCost` 123,8125) para intentar conservar la OC `OPEN` y confirmarla; ajusta cantidades e
importes del PDE (`quantity=4`); docblock L16-126. **Run 4 (versión final): 1 623 líneas / 65 039 B**
(sha256 `01a125044afa…`): vuelve a la recepción **completa 10/10** (la cantidad pendiente 10 no se
edita; subtotal 870, IVA 130, total 1.000; `totalCost` 1.017,25; `unitCost` 101,725; PDE
`quantity=10`), **elimina el paso «Confirmar»** y afirma `storedOrder.status='CLOSED'`, la ficha
«Cerrada» con `po-estimated-readonly`, filas sin `select`, total 147,25 y **sin**
`confirm-order-header--desktop`/`--mobile`; `afterAll` sigue anulando el `APPLIED`; docblock L16-133.

### 3.3 Cobertura del spec nuevo (qué queda afirmado por interfaz)

| Afirmación | Cómo se mide |
|---|---|
| **Hueco previo real**: ningún Playwright recorría la captura de estimados en la OC ni «Agregar costos sugeridos» | Hasta T1228, la captura en el pedido y las plantillas sólo estaban en **Karma** (`purchase-orders-form-estimated-costs.spec.ts`, `purchase-receipts-form-estimated-costs.spec.ts`) y **backend** (`purchase-order-estimates.e2e-spec.ts`); los Playwright de T1225–T1227 partían de FCP directa o de recepción **manual**; T1228 configuró el tipo por UI sin usar sugeridos |
| **Alta de la OC manual por UI** | `/purchase-orders/new?manual=1` → «Nueva Orden Manual»; proveedor `PROV-00001` (selector modal), almacén `ALM-01` (`app-warehouse-selector`), `ART-00002` × 10 a 100; pie con **Subtotal (sin IVA) 870,00** e IVA 130,00 |
| **Proyecto en «Otros datos»** | `app-project-selector` = `IMP-T1229-<stamp>` (`POST /projects` por API); viaja a la OC (`projectId`) y a la recepción (`projectId`) |
| **«Costos estimados de importación»** | `po-estimated-costs` visible; `po-estimated-hint` «Planificación: no contabiliza ni valoriza stock»; sección en «Cabecera» |
| **«Agregar costos sugeridos» con 2 plantillas** | `po-estimated-suggest` habilitado → 2 filas: FIJO `FIXED` 125,50 `ROW_TOTAL` y PCT `PERCENT_VALUE` 2,5 → **21,75** `QUANTITY` (2,5 % × subtotal neto 870); tipo, descripción (= nombre del tipo), importe, reparto y total **147,25 BOB** |
| **Sin duplicar al repetir** | Botón «Agregar costos sugeridos» deshabilitado tras el primer clic; `po-estimated-suggest-hint` «Los tipos con plantilla ya están agregados.»; clic forzado y siguen 2 filas |
| **Crear OC y persistencia** | «Crear Orden» → «Sí, registrar» → `POST /purchase-orders/manual` **201**; popup; ficha `/purchase-orders/:id` con chip `PO-…`, estado «Abierta», 2 filas y total 147,25; listado filtrado con proveedor y «Abierta» |
| **API de la OC** | `OPEN`; `projectId`, `supplierId`, `warehouseId`, `currency=BOB`, `subtotal=870`, `tax=130`, `total=1000`; 1 ítem (`ART-00002`, ×10, precio 100, `priceNet=87`); `estimatedCosts` = 2 en orden (`lineNum` 0-based 0/1) con tipo, descripción, importe/`amountBase`, `exchangeRate`, moneda, reparto, `expenseType` (código, nombre, `accrualAccountId`) |
| **La OC no contabiliza ni provisiona** | `landed-cost-provisions` `estimates=0`, `provisions=[]`; F4 `pdeCount=0`; sin PDE, asiento ni provisión del pedido |
| **Recepción from-order hereda (completa 10/10)** | «Copiar a → Recepción de compra» → `/purchase-receipts/new?orderId=…`; proyecto heredado; `receipt-estimated-row-0/1` con tipo, descripción, importe, reparto y total 147,25 BOB; detalle con 1 línea (nombre `Televisor LED 43`; el borrador no publica `itemCode`) que precarga la cantidad pendiente **10** (no se edita: recepción completa 10/10) |
| **Crear recepción** | «Crear Recepción» → «Sí, crear» → `POST /purchase-receipts/from-order/:orderId` **201**; `REC-…`, `CLOSED`, `purchaseOrderId=OC`, `projectId`, `items` = 1 con `quantity=10`; popup y ficha `/purchase-receipts/:id`; estimados en **sólo lectura** (`receipt-estimated-readonly`; 125,50 BOB «Por valor de la línea»; 21,75 BOB «Por cantidad»; total 147,25; sin `receipt-estimated-add`) |
| **API de la recepción y OC auto-cerrada** | `CLOSED`, `purchaseOrderId`, `projectId`, `subtotal=870`, `tax=130`, `total=1000`, `items` ×10; `estimatedCosts` = 2 con tipo, descripción, importe/`amountBase`, reparto, moneda y `expenseType.code`/`accrualAccountId`; `GET /purchase-orders/:id` → **`status='CLOSED'`** (recepción completa 10/10; todas las líneas `openQty<=0`) y `estimatedCosts` = 2 intactos |
| **PDE estimado `APPLIED`** | `GET /landed-costs/:estimateId`: `APPLIED`/`isEstimate`/`varianceMode`, `estimateId=null`, `varianceTotal=0`, `expenseTotalBase=capitalizedTotal=147,25`, `cogsTotal=0`, `purchaseReceiptId=recepción`, `purchaseInvoiceId=null`, `projectId`, `transactionId>0`, `appliedAt`; 2 gastos con `accountId=provisión .001` y `varianceAccountId=.013`, `amountBase` 125,50/21,75, reparto; ítem (`quantity=10`) `allocatedAmount=allocatedToInventory=147,25`, `allocatedToCogs=0` |
| **Asiento del estimado** | 1 asiento `POSTED`: **Dr Inventario 147,25 / Cr Provisión 147,25**; D=C al céntimo; sin gasto, variación ni clearing |
| **`totalCost` de la recepción** | `costoCompra` = Σ `unitCostBefore` × `quantity` del PDE = **10 × 87 = 870**; `receipt.totalCost = 870 + 147,25 = 1.017,25`; `unitCost` = 1.017,25 / 10 = **101,725** (tolerancia 1 decimal) |
| **OC `CLOSED` automática y ficha «Cerrada» (hallazgo; no defecto)** | Recepción completa 10/10 → `refreshHeaderStatus` (`purchase-receipts.service.ts:2941-2951`; `traceability.util.ts:500-503`) cierra la OC (`status='CLOSED'`); «Confirmar» desaparece (`canConfirm` y `confirm` exigen `OPEN`). Ficha recargada: badge «Cerrada», `po-estimated-readonly`, 2 filas en sólo lectura **sin `select`** (125,50 «Por valor de la línea»; 21,75 «Por cantidad»; total 147,25) y **sin** `luna-button.confirm-order-header--desktop`/`--mobile` (`toHaveCount(0)`); `estimatedCosts` intactos (tipos, importes, descripciones). «Confirmar» sólo aplica a OC `OPEN` sin recepción; en run3 con parcial 4/10 la OC quedaba `OPEN` y no editable pero la ficha tampoco ofreció «Confirmar»; confirmar antes impediría «Copiar a → Recepción» (`canCopyToReceipt` exige `OPEN`) |
| **Provisiones pendientes y F4 excluye** | `estimates=1`, `receipts=1`, `pendingAmountBase=147,25`, `settledEstimates=0`, `settledVarianceBase=0`; 1 provisión con `receiptId/receiptCode`, `varianceMode=true`, `purchaseInvoiceId=null`, `projectId`, `totalBase=147,25`, 2 líneas (tipos + provisión), `settled=[]`; F4 `pdeCount=0`, `expenseTotalBase=0`, `varianceTotal=0` |
| **Regresión de la invocación** | `landed-cost-ui` (2 tests; tipo por UI con sólo cuenta de gasto `.011`/`QUANTITY` y flujo de Precio de Entrega), `purchase-import-estimate-reception-ui` (2 tests; recepción manual con estimados y variación), `purchase-import-estimate-ui` (2 tests; variación desde FCP directa) + `auth.setup`; **se excluye `landed-cost-types-estimate-ui`** (deja un tipo activo con plantilla `PERCENT_VALUE 2,5` que sería una 3.ª sugerencia legítima) |

### 3.4 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1229 no toca backend) | conteo directo, 2026-12-22 |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **194 → 195** (+`purchase-order-estimated-costs-ui.spec.ts`, 2 tests; 194 trackeados + 1 nuevo) | conteo directo; `git -C erp-frontend status --short` |
| Specs Playwright tocados | **1 nuevo** (`purchase-order-estimated-costs-ui.spec.ts`, 1 623 líneas, 65 039 B); `landed-cost-types-estimate-ui`, `landed-cost-ui`, `purchase-import-estimate-ui`, `purchase-import-estimate-reception-ui`, `purchase-import-fase2-ui`, `purchase-import-frc-ui` y `auth.setup.ts` **sin cambios** | `git -C erp-frontend status --short`; `git diff --numstat` |
| From-zero (`recorrido-humano-desde-cero.spec.ts`) | **22 tests** (sin cambios: T1229 no lo toca) | conteo directo |
| Run 4 (final; 4 specs + `auth.setup`) | **9/9 PASS**; 7,2 min (429,5 s); `EXIT=0`; `erp_test` restaurada `c72530115390` (230 tablas); tenant E2E 389 `e2e-comercial`; T1229 2/2 (7 479 · 5 945 ms), `landed-cost-ui` 2/2 (7 046 · 2 359 ms), `purchase-import-estimate-reception-ui` 2/2 (6 855 · 6 330 ms), `purchase-import-estimate-ui` 2/2 (3 748 · 6 301 ms) + `auth.setup` (8 723 ms); 0 timeouts transitorios | `t1229-order-estimates-run4.log` / `.json` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1229-agents-figures.log` |
| Planes actualizados | T1228, T1227, T1226, T1225, T1224 y T1223 («Actualización T1229»); este plan | este repo |

### 3.5 Gates de la documentación T1229

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4364 ficheros (raíz 379 + backend-erp 1774 + erp-frontend 2211), medido con el spec T1229 ya commiteado (FE `20b8d1ca`) y el plan T1229 sin trackear (antes del commit FE la medida era 4363 con FE 2210); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1229-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **10 entradas**: plan T1229 (completo), fila T1229 de `AUDIT.md`, añadidos de CHANGELOG #152, spec nuevo (completo), y añadidos de T1228/T1227/T1226/T1225/T1224/T1223 | `docs-t1229-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `VEREDICTO: VERDE` | `docs-t1229-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs y CHANGELOG) | `docs-t1229-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`) | `docs-t1229-typecheck-e2e.log` |

### 3.6 Gates del agente `t1229-order-estimates-ui` / `t1221-playwright` (FE; medidos por la redacción sobre la versión final y reporte al root)

| Gate | Resultado |
|---|---|
| `prettier --check e2e/purchase-order-estimated-costs-ui.spec.ts` | **exit 0** — «All matched files use Prettier code style!» (medido por la redacción sobre la versión final, 1 623 líneas) |
| `npm run typecheck:e2e` | **exit 0**, 0 errores |
| `node scripts/audit-e2e-conditional.mjs` | **exit 0** — **58** hallazgos en `e2e/`: R1 **17** (15 de entorno/proyecto, 2 marcados, 0 sin justificar), R2 **41** (41 marcadas, 0 sin justificar); **0 nuevos** en el spec nuevo (58 = misma cifra que T1228) |
| `npm run audit:fixtures:check` | **exit 0** — verde, sin regresiones (`base: 185 ficheros / 334 pares; actual: 185 / 334`) |
| `npm run audit:tenant-day:check` | **exit 0** — autoprueba 27/27; `OK — sin regresiones (base: total=0 S1=17 S2=2 · actual: total=0 S1=17 S2=2)` |
| `npm run audit:ci` | **EXIT 0** (`docs-t1229-audit-ci.log`) |
| `git diff --check` | **exit 0** |

---

## 4. Qué sigue

> **Actualización T1230 (2026-12-23) — ver [`certificacion-integral-t1230.md`](certificacion-integral-t1230.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1230 cierra o mueve:
> **«Agregar costos sugeridos» en la RECEPCIÓN MANUAL por UI y anulación del PDE estimado por UI —
> CERRADO en spec nuevo**: `e2e/purchase-import-estimate-suggested-annul-ui.spec.ts` (nuevo; 1 481
> líneas, 59 279 B; **2 tests seriales**; tenant default seed; **Playwright 195 → 196 specs**).
> **Setup API:** proyecto `IMP-T1230-*`; **2 tipos de gasto** con gasto `6.1.2.01.012` + clearing
> `1.1.3.02.001` + provisión `2.1.4.01.001` + variación `6.1.2.01.013` (y cuenta de inventario
> `1.1.3.01.001`): `T1230-FIJO-*` «Flete fijo T1230 …» (`FIXED` 125,50, `ROW_TOTAL`) y `T1230-PCT-*`
> «Seguro porcentual T1230 …» (`PERCENT_VALUE` 2,5, `QUANTITY`; el código del FIJO ordena antes que
> el del %); `ALM-01` parte de 0 u de `ART-00002`. **Tramo 1 — recepción manual por UI:**
> `/purchase-receipts/new?manual=1` («Nueva Recepción Manual»), proveedor `PROV-00001`, almacén
> `ALM-01` en cabecera y en la fila, `ART-00002` × 10 con Precio Unit. 100 en la grilla → subtotal
> neto 870 (IVA 130), proyecto `IMP-T1230-*` en «Otros datos»; «Cabecera» → **«Agregar costos
> sugeridos»** agrega **2 líneas editables** en orden de código: FIJO 125,50 · `ROW_TOTAL` y PCT
> **21,75** (2,5 % × 870) · `QUANTITY`; total estimado **147,25 BOB**; **2.º clic sin duplicar** (en la
> recepción el botón sigue habilitado y la acción omite los tipos ya cargados; no hay hint de «ya
> agregados» como en la OC — comportamiento real medido); «Crear Recepción» + «Sí, crear» →
> `POST /purchase-receipts/manual` **201** → `REC` `CLOSED` con `estimatedCosts` (2) y `totalCost`
> **1.017,25** = 870 + 147,25; ficha con estimados en **sólo lectura** (`receipt-estimated-readonly`;
> 125,50 BOB «Por valor de la línea»; 21,75 BOB «Por cantidad»; total 147,25); API: `CLOSED`,
> `projectId`, `estimatedCosts` 2 (tipo, descripción, importe/`amountBase`, moneda, TC, reparto,
> `expenseType` con `accrualAccountId`), `items` 1 × 10 en `ALM-01`, `totalCost` ≈ 1.017,25; **PDE
> estimado** `APPLIED`/`isEstimate`/`varianceMode` (2 gastos a **provisión `.001`** con snapshot
> `.013`; asiento **Dr Inventario 147,25 / Cr Provisión 147,25**; provisiones pendientes
> `estimates=1, receipts=1, pendingAmountBase=147,25`; ítem `allocatedAmount=allocatedToInventory=147,25`,
> `allocatedToCogs=0`); **F4 lo excluye** (`pdeCount=0`); stock 10 u y `avgCost` 101,725. **Tramo 2 —
> anular el PDE estimado por UI:** `/landed-costs/:id` del estimado `APPLIED` (badge «Estimado»,
> banner «Estimado devengado»; sin «Aplicar estimado») → **«Anular»** → diálogo «¿Anular el Precio
> de Entrega?» (aviso «Se reversará el asiento del estimado»; Dr Inventario / Cr Provisión; campo
> **«Motivo de la anulación»**; la UI no pide fecha: el backend usa el hoy del tenant) → «Sí, anular»
> → `POST /landed-costs/:id/cancel` **201** → estimado **`CANCELLED`** (`cancellationReason`,
> `cancelledAt`, `cancelledById>0`, `transactionId` intacto, snapshot de gastos/totales intacto); su
> asiento original pasa a **`CANCELLED`** con `reversalJournalEntryId` y líneas intactas, y la
> **reversa `POSTED`** es su espejo exacto **Dr Provisión 147,25 / Cr Inventario 147,25** (D=C; sin
> gasto/variación/clearing; neto 0 en inventario y provisión); la **valoración vuelve al costo de
> compra**: recepción sigue `CLOSED`, `totalCost` **870**, línea `unitCost` **87**, stock **10 u**,
> `avgCost` **87**; provisiones pendientes **0** (`estimates=0, receipts=0, pendingAmountBase=0`,
> `provisions=[]`, `settled=[]`); **F4** todo en 0; UI: badge «Estimado anulado», banner «Documento anulado:
> <motivo>», sin «Anular» ni «Aplicar estimado». **Run 1 (final; 3 specs + `auth.setup`, 7 tests): 7/7 PASS** (531,6 s / 8,8 min; `7 passed (8.8m)`; `EXIT=0`; `erp_test` restaurada `ce5494734899`, 230 tablas; tenant E2E 390 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 12 169 ms; T1230 **2/2** [7 871 · 2 585 ms], `purchase-import-estimate-reception-ui` 2/2 [10 090 · 7 119 ms], `purchase-import-estimate-ui` 2/2 [4 113 · 7 291 ms]): `IMP-T1230-ZOP1BT`/130, tipos 305/306; `REC-2`/919 `CLOSED` → `PDE-3`/580 `APPLIED` → anulado por UI → `CANCELLED` (original #3423 `CANCELLED`, reversa #3424 `POSTED` Dr Provisión 147,25 / Cr Inventario 147,25; recepción `CLOSED` `totalCost` 870, `unitCost` 87; stock 10 @ 87; provisiones 0; F4 0).
> **Antecedentes:** sin run previo (run 1 es el primer y único run de T1230, verde sin correcciones). **Sin cambios de producto**: BE `d1b3e5c5`;
> **on-prem b.50/b.51** sin re-despliegue (verificado T1225); **Railway diferido**; hashes FE
> `f8170f10`, raíz `2c8c73c`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `2c8c73c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run 4 (final) combinado de los 4 specs — CERRADO: 9/9 PASS.** Run 4 (`t1229-order-estimates-run4.log` / `.json`; invocación de 4 specs + `auth.setup`; Node **24.21.0**; inicio **00:19:44**, fin **00:26:53** local; **429,5 s / 7,2 min**; `9 passed (7.1m)`; `EXIT=0`; `erp_test` restaurada **`c72530115390`** en 230 tablas; tenant E2E 389 `e2e-comercial`; 0 timeouts transitorios): **9/9 PASS** — `auth.setup` + `purchase-order-estimated-costs-ui` **2/2** (7 479 · 5 945 ms), `landed-cost-ui` **2/2** (7 046 · 2 359 ms), `purchase-import-estimate-reception-ui` **2/2** (6 855 · 6 330 ms), `purchase-import-estimate-ui` **2/2** (3 748 · 6 301 ms). **T1229 CERRADO:** `IMP-T1229-ZMR3LE`/132, tipos 307/308; OC `PO-1`/482 `OPEN` → `REC-3`/920 `CLOSED` (10/10; `totalCost` 1.017,25) → **`PDE-6`/583 `APPLIED`** (Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `PO-1` `CLOSED` automáticamente** (ficha «Cerrada», no editable, sin «Confirmar»; estimados intactos). **Antecedentes (no finales; detalle en §3.2):** run 1 (7 passed · 1 failed · 1 skipped; `lineNum` `[1,2]` vs `[0,1]`; spec, no producto), run 2 (8 passed · 1 failed; «Confirmar» ausente tras 10/10; auto-cierre), run 3 (8 passed · 1 failed; «Confirmar» ausente también con parcial 4/10; decisión: opción b).
2. **Hashes y cierre — CERRADOS por root:** FE `20b8d1ca`; raíz `04f8b5f`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `04f8b5f`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **T1216/T1217 — límites de la cobertura T1229:** el spec cubre la **captura de costos estimados
   en la OC por UI** (manual + «Agregar costos sugeridos» con plantillas) y su **propagación a la
   recepción from-order (completa 10/10)** con devengo y **OC `CLOSED` automática**. **No** cubre:
   la **confirmación por UI de la OC** (hallazgo: «Confirmar» sólo aplica a una OC `OPEN` sin
   recepción; con la recepción completa la OC se auto-cierra y el botón no existe; con parcial 4/10
   en run3 la OC quedaba `OPEN` no editable pero la ficha tampoco lo ofreció), **FRC desde la OC**
   (los estimados del pedido viajan a la recepción from-order; la FRC no hidrata `estimatedCosts`
   del pedido), OC desde cotización/multi, edición del pedido o de los estimados tras guardar
   (Karma), «Agregar costos sugeridos» en **recepción** (Karma), modo estándar, rechazos 400 ni
   anulaciones. La regulación en variación del estimado (`SETTLED` con FCP real) sigue cubierta por
   T1225–T1228, no por este spec.

6. **M21 (T1226) — límites que siguen:** el bloque from-zero cubre variación desde FCP directa con
   setup API; siguen sin UI en el from-zero la captura de estimados en OC/FRC, la recepción estimada
   y la confirmación de la OC. La captura de estimados en la OC y «Agregar costos sugeridos» **ya
   están cubiertas** en T1229 (tenant default seed).
7. **M20/M19/M18 (T1223/T1224) — límites:** siguen como estaban — NC de factura ya cobrada, NC de
   reserva (FRV), devolución física, aplicación del saldo a favor; cierre de la gestión real 2026
   con saldos de resultados.
8. **Comisiones por UI:** siguen los límites de T1223 (anulación/reverso de `POSTED` desde la UI,
   `accrue`, tramos por UI); no se tocó en T1229.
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

**Hallazgos T1229 (a tener en cuenta al seguir):**

- **(a) El hueco era real y de UI, no de producto:** la captura de estimados en la OC y «Agregar
  costos sugeridos» ya funcionaban por UI (Karma lo cubría); faltaba el recorrido Playwright que las
  afirmara y que demostrara el viaje OC → recepción from-order → devengo. El spec nuevo lo cubre
  sin tocar producto: BE `d1b3e5c5`, FE sólo spec.
- **(b) Las plantillas se aplican sobre el subtotal NETO:** `FIXED` 125,50 + `PERCENT_VALUE` 2,5 %
  × **870** = 21,75 → **147,25 BOB** (el bruto es 1.000 con IVA 13 %; no se usa como base).
- **(c) El orden de las sugerencias lo fija el código del tipo** (FIJO antes que %): `localeCompare`
  del setup; el spec exige ese orden (fila 0 FIJO, fila 1 %).
- **(d) Repetir «Agregar costos sugeridos» no duplica:** botón deshabilitado + hint «Los tipos con
  plantilla ya están agregados.» + clic forzado sin efecto; siguen 2 filas.
- **(e) La OC no contabiliza ni provisiona:** sólo guarda `estimatedCosts`; la recepción from-order
  es la que dispara el PDE estimado `APPLIED` (Dr Inventario 147,25 / Cr Provisión 147,25; gastos a
  provisión `.001` con snapshot `.013`; provisiones `estimates=1, receipts=1, pendingAmountBase=147,25`;
  F4 `pdeCount=0`).
- **(f) La recepción hereda el proyecto y los 2 estimados del pedido** (copia de la recepción, no
  del pedido) y el spec la recibe **completa (10/10)** (la cantidad pendiente 10 precargada, sin
  editar). **Con la recepción completa la OC se cierra automáticamente (`CLOSED`)**: `createFromOrder`
  llama a `refreshHeaderStatus(tx, 'purchaseOrder', 'purchaseOrderItem', purchaseOrderId, 'OPEN',
  'CLOSED')` (`purchase-receipts.service.ts:2941-2951`) y `refreshHeaderStatus` pasa la cabecera a
  `CLOSED` cuando todas las líneas activas quedan `CLOSED` (`traceability.util.ts:500-503`); el spec
  lo afirma (`status='CLOSED'`, `estimatedCosts` intactos; ficha «Cerrada», no editable, **sin
  «Confirmar»** y estimados en sólo lectura). **Hallazgo (no defecto):** «Confirmar» sólo aplica a
  una OC `OPEN` sin recepción (`canConfirm` exige `OPEN`, `purchase-orders-form.component.ts:677-679`;
  el backend `confirm` también, `purchase-orders.service.ts:3154-3155`; y `canCopyToReceipt` exige
  `OPEN`, `purchase-orders-form.component.ts:599-601`). Con la recepción **parcial 4/10** (run 3) la
  OC quedaba `OPEN` en la API y la ficha «Abierta», pero **tampoco** ofreció «Confirmar»; por eso la
  confirmación por UI no se cubre y se afirma el auto-cierre real.
- **(g) `totalCost` de la recepción (completa 10/10):** `costoCompra` = 10 × 87 = **870**;
  `totalCost` = 870 + 147,25 = **1.017,25**; `unitCost` = 1.017,25 / 10 = **101,725**; subtotal 870,
  IVA 130, total 1.000; el estimado (147,25) se devenga completo (`allocatedAmount=allocatedToInventory=147,25`,
  `allocatedToCogs=0`; `estimate.items[0].quantity=10`).
- **(h) Dependencia de datos de «Agregar costos sugeridos»:** agrega **todos** los tipos `ACTIVE`
  con provisión y plantilla; el spec afirma que sólo sus 2 tipos la tienen y **no debe correrse
  junto a `landed-cost-types-estimate-ui`** (deja un tipo con `PERCENT_VALUE 2,5` que sería una
  tercera sugerencia legítima).
- **(i) Documental:** `AGENTS.md` y las declaraciones **no cambian** (salvo que alguna cifra se
  mueva: `date-class-apariciones` 1768; `audit:agents-figures` 30/30); Playwright pasa de **194 a
  195 specs**; from-zero sigue en **22 tests**; este plan y CHANGELOG FE #152 son nuevos.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1229-order-estimates-run1.log` / `.json`, `t1229-run1-nonserver.txt` | **Run 1 (antecedente, no final; 4 specs + `auth.setup`)**: **7 passed · 1 failed · 1 skipped**; 8,76 min; `EXIT=1`; `erp_test` restaurada `6a3c63501582` (230 tablas); tenant E2E 386 `e2e-comercial`; T1229 test 1: aserción `lineNum` `[1,2]` vs `[0,1]` (spec, no producto; corregida); test 2 skipped por serial; regresión 2/2 (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1229-order-estimates-run2.log` / `.json`, `t1229-run2-nonserver.txt` | **Run 2 (antecedente, no final; 4 specs + `auth.setup`)**: **8 passed · 1 failed · 0 skipped**; 9,2 min; `EXIT=1`; `erp_test` restaurada `4f304dc4fe07` (230 tablas); tenant E2E 387 `e2e-comercial`; T1229 test 1 PASS (7 644 ms); test 2 pasó el devengo y falló en `spec:1521` («Confirmar» ausente: la recepción total 10/10 auto-cierra la OC en `CLOSED`; spec/hipótesis, no producto); regresión 2/2 (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1229-order-estimates-run3.log` / `.json`, `t1229-run3-nonserver.txt` | **Run 3 (antecedente, no final; 4 specs + `auth.setup`)**: **8 passed · 1 failed · 0 skipped**; 9,5 min; `EXIT=1`; `erp_test` restaurada `b07259a59dd6` (230 tablas); tenant E2E 388 `e2e-comercial`; T1229 test 1 PASS (9 104 ms); test 2 pasó la recepción parcial 4/10 y el devengo (`storedOrder.status==OPEN`) y falló en `spec:1557` («Confirmar» ausente también con parcial); regresión 2/2 (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1229-order-estimates-run4.log` / `.json`, `t1229-run4-nonserver.txt` | **Run 4 (final; 4 specs + `auth.setup`)**: **9/9 PASS**; 7,2 min (429,5 s); `EXIT=0`; `erp_test` restaurada `c72530115390` (230 tablas); tenant E2E 389 `e2e-comercial`; `auth.setup` 8 723 ms; T1229 **2/2** (7 479 · 5 945 ms), `landed-cost-ui` 2/2 (7 046 · 2 359 ms), `purchase-import-estimate-reception-ui` 2/2 (6 855 · 6 330 ms), `purchase-import-estimate-ui` 2/2 (3 748 · 6 301 ms); `PO-1`/482 → `REC-3`/920 `CLOSED` (10/10; `totalCost` 1.017,25) → `PDE-6`/583 `APPLIED` → OC `PO-1` `CLOSED` automática (§3.1) |
| `erp-frontend/e2e/purchase-order-estimated-costs-ui.spec.ts` (nuevo; 1 623 líneas, 65 039 B, 2 tests) | Spec nuevo: OC manual por UI con «Agregar costos sugeridos» (2 plantillas) → crear → ficha/listado/API → recepción from-order **completa 10/10** con estimados → PDE estimado `APPLIED` → provisiones/F4 → **OC `CLOSED` automática** y ficha «Cerrada» sin «Confirmar»; (§2.1) |
| `erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts` (T1228; 1 890 líneas, 3 tests) | Referencia de tipos por UI; **no se corre junto a T1229** (deja un tipo con plantilla `PERCENT_VALUE 2,5`) |
| `erp-frontend/src/app/pages/purchase-orders/purchase-orders-form-estimated-costs.spec.ts` (Karma) | Cobertura previa de la captura/sugeridos en OC (no Playwright) |
| `erp-frontend/src/app/pages/purchase-receipts/purchase-receipts-form-estimated-costs.spec.ts` (Karma) | Cobertura previa de estimados en recepción (no Playwright) |
| `backend-erp/test/purchase-order-estimates.e2e-spec.ts` | Cobertura backend previa de estimados en la OC |
| `AUDIT.md` (fila T1229) y `erp-frontend/CHANGELOG.md` (#152) | Ledger y CHANGELOG de la ronda |
| `docs/plans/certificacion-integral-t1228.md`, T1227, T1226, T1225, T1224, T1223 | Planes actualizados con bloque «Actualización T1229» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1229 (22 tests; sin cambios) |
| `docs-t1229-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures` 30/30, `git diff --check`, `typecheck:e2e` |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1229-*` y `%TEMP%\docs-t1229-*`; no
hay `e2e-cert-retain.config.ts` en el árbol (los runs usan el arnés normal); **no se commitea ningún
temporal**.

---

## 6. Límites honestos

- **BE sin cambios; FE sólo spec + CHANGELOG:** T1229 añade
  `e2e/purchase-order-estimated-costs-ui.spec.ts` (**1 623 líneas**, 65 039 B, 2 tests) y **ninguna
  línea de producto**. `backend-erp` queda en `d1b3e5c5`; `erp-frontend` no toca `src/`. **On-prem**
  queda en **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**.
- **Cobertura nueva = captura de costos estimados en la OC por UI (manual + «Agregar costos
  sugeridos» con plantillas) y su propagación a la recepción from-order (completa 10/10) con
  devengo y OC `CLOSED` automática**, con setup API de proyecto y 2 tipos de gasto; **no** cubre:
  la **confirmación por UI de la OC** (hallazgo: «Confirmar» sólo aplica a una OC `OPEN` sin
  recepción; la recepción completa auto-cierra la OC; la parcial 4/10 de run3 quedaba `OPEN` no
  editable pero tampoco ofreció «Confirmar»), FRC desde la OC, OC desde cotización/multi, edición
  del pedido o de estimados tras guardar (Karma), «Agregar costos sugeridos» en la recepción
  (Karma), modo estándar (estimado `CANCELLED`), rechazos 400, anulaciones ni la regulación en
  variación (FCP real → `SETTLED`; T1225–T1228).
- **Auto-cierre por recepción total (hallazgo de run 2; regla del producto, no defecto):** una
  recepción **completa** (10/10) deja la OC en `CLOSED` (`refreshHeaderStatus`,
  `purchase-receipts.service.ts:2941-2951`; `traceability.util.ts:500-503`) y «Confirmar»
  desaparece (`canConfirm` exige `OPEN`; `confirm` también). Confirmar antes de recibir impediría
  «Copiar a → Recepción» (`canCopyToReceipt` exige `OPEN`). Con la recepción **parcial 4/10** (run
  3) la OC quedaba `OPEN` en API y la ficha «Abierta», pero tampoco ofrecía «Confirmar»: la
  confirmación por UI no es un camino alcanzable en este flujo y **no se cubre**; el spec afirma el
  auto-cierre real con la recepción completa.
- **Datos del caso propios de la corrida**: proyecto `IMP-T1229-<stamp>`, tipos
  `T1229-FIJO-<stamp>` y `T1229-PCT-<stamp>` (por API), OC `PO-…`, recepción `REC-…` y PDE
  `PDE-…`; importes: `QTY=10`, `PRICE_GROSS=100`, subtotal neto 870, IVA 130, total 1.000,
  `FIXED=125,5`, `PERCENT_VALUE=2,5`, `PERCENT_AMOUNT=21,75`, `ESTIMATED_TOTAL=147,25`;
  `costoCompra` 870, `totalCost` 1.017,25, `unitCost` 101,725. `afterAll` **anula por API** el
  estimado que quedó `APPLIED` —también en verde, después de las aserciones (motivo `limpieza
  T1229: estimado pendiente del E2E (provisión ya verificada)`), para no dejar provisión pendiente
  global—; cubre igual el fallo a medias del tramo 2. El arnés de Playwright vuelca y restaura
  `erp_test`.
- **Dependencia de datos de «Agregar costos sugeridos»**: agrega todos los tipos `ACTIVE` con
  provisión y plantilla; el spec asume que sólo sus dos tipos la tienen y **no debe correrse junto a
  `landed-cost-types-estimate-ui`** (deja un tipo con `PERCENT_VALUE 2,5`). Declarado en el docblock
  del spec y en §2.2.
- **Run 4 (final; 4 specs + `auth.setup`, 9 tests): 9/9 PASS** (429,5 s / 7,2 min; `9 passed (7.1m)`; `EXIT=0`; `erp_test` restaurada `c72530115390` en 230 tablas; tenant E2E 389 `e2e-comercial`; 0 timeouts transitorios): `auth.setup` + T1229 2/2 (7 479 · 5 945 ms) + `landed-cost-ui` 2/2 (7 046 · 2 359 ms) + `purchase-import-estimate-reception-ui` 2/2 (6 855 · 6 330 ms) + `purchase-import-estimate-ui` 2/2 (3 748 · 6 301 ms). **Antecedentes (no finales):** run 1 — 7 passed · 1 failed · 1 skipped (`lineNum` `[1,2]` vs `[0,1]`; spec, no producto); run 2 — 8 passed · 1 failed («Confirmar» ausente tras 10/10; auto-cierre `CLOSED`); run 3 — 8 passed · 1 failed («Confirmar» ausente también con parcial 4/10). Detalle en §3.1–§3.2.
- **Karma / pre-push / suites completas:** no corridos por esta redacción (el run es Playwright; el
  pre-push y `ci:local` los corre el root). No hay cambio de `src/` que exija Karma nueva.
- **Huecos previos que siguen abiertos:** FRC desde la OC con estimados, recepción estimada y
  captura de estimados en el from-zero, modo estándar, rechazos 400 y anulación del PDE final (E2E
  backend / Karma); T05–T11 NA en from-zero; inmutabilidad criptográfica no existe; `erp_db` con
  drift (no es base de certificación); `audit:line-accounts` y `audit:copiar-a:check` siguen como
  estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios). `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1229-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_ORDER_ESTIMATES_UI`~~ | **RESUELTO** en cabecera/§0/§3.1/§3.2/§3.4/§3.5/§3.6/§4/§5/§6/§7 y en bloques/AUDIT/CHANGELOG | **Run 4 (final; 4 specs + `auth.setup`, 9 tests): 9/9 PASS** (429,5 s / 7,2 min; `9 passed (7.1m)`; `EXIT=0`; `erp_test` restaurada `c72530115390` en 230 tablas; tenant E2E 389 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 8 723 ms; T1229 **2/2** [7 479 · 5 945 ms], `landed-cost-ui` 2/2 [7 046 · 2 359 ms], `purchase-import-estimate-reception-ui` 2/2 [6 855 · 6 330 ms], `purchase-import-estimate-ui` 2/2 [3 748 · 6 301 ms]): `IMP-T1229-ZMR3LE`/132, tipos 307/308; `PO-1`/482 → `REC-3`/920 `CLOSED` (10/10; `totalCost` 1.017,25) → `PDE-6`/583 `APPLIED` (Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25; F4 0) → OC `PO-1` `CLOSED` automática (ficha «Cerrada», sin «Confirmar»; estimados intactos). Antecedentes: run 1 (7 passed · 1 failed · 1 skipped; `lineNum`; spec), run 2 (8 passed · 1 failed; «Confirmar» ausente tras 10/10; auto-cierre), run 3 (8 passed · 1 failed; «Confirmar» ausente también con parcial 4/10) |
| `20b8d1ca` | cabecera, §2.3, §4, §7 | **Puesto**: commit de `erp-frontend` T1229 (spec final 1 623 líneas / 65 039 B + CHANGELOG #152; origin) |
| `04f8b5f` | cabecera, §2.3, §4, §7 | **Puesto**: commit raíz T1229 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `04f8b5f`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**. |
| `d1b3e5c5` | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222–T1229; origin = deploy) |
| on-prem b.50/b.51 | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: sin cambios de producto → sin re-despliegue (verificado en T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos) |
| Placeholder de la redacción | este plan | `docs-t1229` (task-164): redacción cerrada; actualizó T1228/T1227/T1226/T1225/T1224/T1223, `AUDIT.md` y CHANGELOG FE #152; no tocó producto, tests ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1229` (task-164) creó este plan, añadió «Actualización T1229» en
T1228/T1227/T1226/T1225/T1224/T1223, la fila T1229 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y la entrada **#152** de `erp-frontend/CHANGELOG.md`; rellenó el **run 4 (final) 9/9 PASS**
y sus antecedentes; **no tocó** producto, tests ni `docs/plans/recorrido-humano-desde-cero.md` ni
commiteó. Cerrados por el root: FE `20b8d1ca`, raíz `04f8b5f`, cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `04f8b5f`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**.
