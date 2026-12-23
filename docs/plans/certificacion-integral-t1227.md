# T1227 — Certificación integral: Playwright de costos estimados capturados en la RECEPCIÓN por UI (T1216: recepción manual → PDE estimado → FCP real/clearing → variación → F4/clearing) — nuevo `purchase-import-estimate-reception-ui` (2 tests); sin cambios de producto; BE `d1b3e5c5`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1227` (task-160) ·
> **Estado: CERRADO por el root.** **Base:** raíz
> `4a5c0d0` (cierre T1226); `backend-erp` `d1b3e5c5`; `erp-frontend` `3da895b9` (cierre T1226).
> **Hashes T1227:** BE `d1b3e5c5` (sin cambios) · FE `50eadbf9` · raíz `898d6fc`.
> **Run 3 (final; 4 specs + `auth.setup`, 8 tests): 8/8 PASS** (471,5 s / 7,8 min;
> `8 passed (7.8m)`; `EXIT=0`; `erp_test` restaurada **`3faac274c4b7`** en 230 tablas; tenant E2E
> 383 `e2e-comercial`; sin timeouts transitorios): `auth.setup` 11 642 ms; `purchase-import-estimate-reception-ui`
> **2/2** (8 249 · 5 723 ms), `purchase-import-estimate-ui` **2/2** (4 675 · 6 615 ms),
> `purchase-import-fase2-ui` **1/1** (9 644 ms), `purchase-import-frc-ui` **2/2** (4 078 · 4 638 ms).
> **T1227 CERRADO:** `REC-1`/918 `CLOSED` con estimado 200 → `PDE-1`/578 `APPLIED` (Dr Inventario
> 200 / Cr Provisión 200, provisiones 1/200, F4 `pdeCount=0`; `costoCompra` 870,00, `totalCost`
> 1.070,00, `avgCost` 107,00, stock `ALM-02` 0→10); FCP real `FCP-1`/831 (neto 226,20 → clearing) →
> `PDE-2`/579 `APPLIED` (`varianceTotal` 26,20, estimado `PDE-1`/578 `SETTLED`, asiento Dr Provisión
> 200 + Dr Variación 26,20 / Cr Clearing 226,20, provisión y clearing netos 0, F4 `pdeCount=1`,
> clearing UI OK).
> **Antecedentes (no finales):** **run 1** — **5 passed · 2 failed · 1 did not run** (T1227 test 1:
> `POST /purchase-receipts/manual` **400** porque el spec dejó `Precio Unit.` «resuelto por el
> sistema» → línea con valor 0 y `ROW_TOTAL` sin base, **spec, no producto**, corregido capturando
> `Precio Unit.` **100**; `purchase-import-fase2-ui`: `ECONNRESET` en `GET /document-flow/…/graph`,
> **hipo de conexión PG del entorno**; T1227 test 2 no corrida por serial); 8,5 min; `EXIT=1`;
> `erp_test` restaurada `2fbea2019519` (230 tablas); tenant E2E 381 `e2e-comercial`. **run 2** —
> **5 passed · 2 failed · 1 did not run** (T1227 test 1: `receiptItem.warehouseId` 1 en vez de 2 —
> la **línea** nació en `ALM-01` y el cambio de cabecera no pisa una línea con almacén ya
> asignado; **spec, no producto**, corregido eligiendo `ALM-02` en el selector de la fila;
> `purchase-import-estimate-ui` test 2: `clearing-report-provisions-empty` ausente, **colateral** del
> estimado pendiente que dejó T1227 test 1; test 2 de T1227 no corrido por serial); 9,8 min;
> `EXIT=1`; `erp_test` restaurada `27e5da1ed12b` (230 tablas); tenant E2E 382 `e2e-comercial`;
> detalle en §3.2.
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario.
> **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `898d6fc`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1226.md`](certificacion-integral-t1226.md)
> §4 (P1 #5: la **captura de estimados en la recepción** por UI seguía como límite declarado de
> T1225 y T1226). T1225 cubrió la **variación desde FCP directa** y T1226 llevó ese recorrido al
> from-zero; el E2E backend (`purchase-receipt-estimated-costs`, `landed-cost-estimates*`) y Karma
> (`purchase-receipts-form-estimated-costs`) cubrían la recepción con `estimatedCosts`, pero
> **ningún Playwright recorría la captura de costos estimados en la RECEPCIÓN desde la UI**. T1227
> agrega [`erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts`](../../erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts)
> (**nuevo**, 1 708 líneas, 68 063 B, **2 tests seriales**) sobre el **tenant default seed**, con
> **setup API propio**: proyecto `IMP-T1227-<stamp>`; tipo de gasto `T1227-R-<stamp>` con cuenta de
> gasto **`6.1.2.01.012`**, **clearing/tránsito `1.1.3.02.001`**, **provisión `2.1.4.01.001`** y
> **variación P&L `6.1.2.01.013`** (modo variación; la cuenta de gasto `.012` —no la `.011` de
> T1225— para no alterar el ruteo por clearing que espera `purchase-import-estimate-ui`); FCP real
> de gasto por API (**bruto 260 → neto 226,20**). Recorre **por interfaz** los dos tramos de T1216:
>
> 1. **Recepción manual 100% por UI → PDE estimado `APPLIED`.** `/purchase-receipts/new?manual=1` →
>    «Nueva Recepción Manual»: proveedor `PROV-00001` (selector modal), almacén `ALM-02`
>    (transitorio), artículo `ART-00002` **× 10** en la etapa «Detalle», proyecto `IMP-T1227-…` en
>    «Otros datos», y en «Cabecera» la sección **«Costos estimados de importación»**
>    (`receipt-estimated-costs`): «+ Agregar costo estimado» → tipo propio (`T1227-R-…`; toma el
>    método por defecto `ROW_TOTAL`), descripción `Flete estimado T1227 (recepción manual)`, importe
>    **200**; el total de la sección muestra `200,00 BOB`. «Crear Recepción» → «Sí, crear» →
>    `POST /purchase-receipts/manual` **201**: la recepción nace **`CLOSED`** con **`estimatedCosts`**
>    persistidos (tipo, descripción, importe/base, reparto `ROW_TOTAL`, moneda `BOB`,
>    `expenseType.accrualAccountId`), **PDE estimado** `APPLIED`/`isEstimate=true`/`varianceMode=true`
>    (gastos a la cuenta de **provisión**, snapshot de variación; `expenseTotalBase=capitalizedTotal=200`,
>    `cogsTotal=0`, `varianceTotal=0`, `purchaseReceiptId=recepción`, `purchaseInvoiceId=null`), con
>    asiento único **Dr Inventario 200 / Cr Provisión 200** (sin gasto, variación ni clearing),
>    **provisiones** pendientes (`estimates=1, receipts=1, pendingAmountBase=200`, origen recepción,
>    `varianceMode=true`), y **F4 lo excluye** (`pdeCount=0`). `totalCost` de la recepción queda
>    valorizado con el estimado: **`totalCost = costoCompra + 200`**, `unitCost = totalCost / 10` y
>    `avgCost` ponderado del almacén; stock +10. Al volver al detalle (popup «Ver Recepción») la
>    sección se ve en **sólo lectura** (`receipt-estimated-readonly`, total `200,00`, sin alta).
> 2. **FCP real (clearing) + PDE final desde la recepción por UI → variación.** Se crea por API la
>    **FCP de gasto real** del proyecto (línea de servicio con `acctCode` `6.1.2.01.012`, bruto
>    **260** → neto/base **226,20**; confirmada): por el ruteo de clearing (T1212) su asiento
>    **debita clearing `1.1.3.02.001`** (`226,20`), y `project-expenses` publica esa cuenta
>    (`accountId=clearing`, `accountSource=JOURNAL`) y la auto-carga la precarga. Desde el detalle de
>    la recepción: «Copiar a → Precio de Entrega» → `/landed-costs/new?receiptId=…`: origen
>    Recepción, proyecto heredado, auto-carga de **1 gasto** del proyecto (la FCP real), se le asigna
>    el tipo propio (cuenta de gasto = **clearing**), «Guardar borrador» → PDE final `DRAFT` trazado a
>    la FCP y a la recepción → **«Aplicar costeo»** (`POST /landed-costs/:id/apply`) → auto-settle del
>    estimado de la misma recepción en **modo variación**: final `APPLIED`/`isEstimate=false`/
>    `estimateId`, **`varianceTotal = 226,20 − 200 = 26,20`**, `capitalizedTotal=200`, `cogsTotal=0`,
>    `expenseTotalBase=226,20`; el estimado pasa a **`SETTLED`** (`settledAt`/`settledById`/
>    `settledByLandedCostId`, su asiento y `transactionId` intactos); asiento único **Dr Provisión
>    200 + Dr Variación 26,20 / Cr Clearing 226,20** (sin Inventario ni Gasto); **neto 0 de provisión
>    y de clearing** para nuestros documentos (Cr estimado 200 − Dr final 200; Dr FCP 226,20 − Cr
>    final 226,20); la recepción y el stock **no se tocan** (inventario al estimado); provisiones
>    `estimates=0, receipts=0, pendingAmountBase=0, settledEstimates=1, settledVarianceBase=26,20` con
>    `settled[]` (recepción de origen, `purchaseInvoiceId=null`); **F4** (API + UI por proyecto) cuenta
>    sólo el final (`pdeCount=1`, `varianceTotal=26,20`), con **origen la recepción** (`REC-…`); y el
>    reporte de clearing/provisiones muestra la fila settled, modo variación y sin provisiones
>    vigentes.
>
> **Insumos leídos (2026-12-22):** `erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts`
> (untracked al arrancar; **1 708 líneas**, **68 063 B**, LF; **2 tests seriales**; 1 `test.describe`;
> commit FE `50eadbf9`); los tres specs de la invocación: `purchase-import-estimate-ui.spec.ts`
> (1 231 líneas, 48 591 B, 2 tests), `purchase-import-fase2-ui.spec.ts` (411 líneas, 16 374 B, 1
> test), `purchase-import-frc-ui.spec.ts` (275 líneas, 10 047 B, 2 tests); logs
> `%TEMP%\purchase-audit-fase2\t1227-import-ui-run1.log` / `.json`, `…run2.log` / `.json` y
> `…run3.log` / `.json`, `t1227-audit-ci-final.log`; `docs/plans/certificacion-integral-t1226.md`,
> T1225, T1224, T1223, T1222 y T1221; `AUDIT.md` (fila T1226); `erp-frontend/CHANGELOG.md` #149;
> `git status` / `git diff` de los tres repos; `docs/plans/recorrido-humano-desde-cero.md` (sólo
> lectura; **no se toca**). Las cifras salen de esos logs/diffs; lo no medido queda como placeholder
> o como límite.

> **Actualización T1228 (2026-12-22) — ver [`certificacion-integral-t1228.md`](certificacion-integral-t1228.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1228 cierra o mueve:
> **configuración del TIPO de gasto de importación por UI + su uso en un estimado y su regularización
> en variación (T1216/T1217) — CERRADO en spec nuevo**: `e2e/landed-cost-types-estimate-ui.spec.ts`
> (nuevo; 1 890 líneas, 75 455 B; **3 tests seriales**; tenant default seed; **Playwright
> 193 → 194 specs**). **Por UI:** `/landed-cost-types/new` con gasto `6.1.2.01.012` + clearing
> `1.1.3.02.001` + provisión `2.1.4.01.001` + variación `6.1.2.01.013` + `ROW_TOTAL` + plantilla
> `FIXED` 125,50; validación cruzada visible (clearing = gasto ⇒ error «La cuenta de
> tránsito/clearing no puede ser la misma que la cuenta de gasto.» + «Crear» off; corregir ⇒ ok);
> `POST` 201; listado (cuatro cuentas, `Importe fijo: 125.50`, «Por valor de la línea», «Activo»);
> ficha `?view=1` en sólo lectura; edición por UI desde «⋮ → Editar» (nombre, descripción, variación
> `.013 → .014`, plantilla `PERCENT_VALUE` 2,5) → `PATCH` 200 + `GET`/listado con gasto/clearing/
> provisión/reparto/código intactos. **Estimado `APPLIED` con ese tipo:** FCP directa (API: 10 ×
> `ART-00002` a 100 en `ALM-02`, `isReserve N`, proyecto `IMP-T1228-*`) → «Copiar a → Precio de
> Entrega» → gasto manual 200 con el tipo de UI → «Aplicar estimado» directo (`POST /landed-costs`
> 201 + `…/apply-estimate` 201) → `APPLIED`/`isEstimate`/`varianceMode`, gasto a provisión `.001` con
> snapshot de variación editada `.014`, asiento **Dr Inventario 200 / Cr Provisión 200**, provisiones
> `estimates=1, receipts=0`, F4 excluye (`pdeCount=0`). **Regularización:** FCP real 260 (neto 226,20)
> ruteada a clearing → segunda copia → auto-carga de 1 gasto → tipo de UI → borrador → «Aplicar
> costeo» → `varianceTotal` 26,20, estimado `SETTLED`, asiento **Dr Provisión 200 + Dr Variación
> 26,20 (`.014`, no `.013`) / Cr Clearing 226,20**, provisión/clearing netos 0, F4 API+UI
> (`pdeCount=1`, `Bs +26,20`, origen FCP directa) y clearing UI (fila settled, modo variación,
> `provisions-empty`). Cuentas `.012`+clearing `.001` (no la `.011` de T1225/`landed-cost-ui`);
> `afterAll` anula el estimado por API si quedara `APPLIED` por fallo. **Run 2 (final; 4 specs +
> `auth.setup`, 10 tests): 10/10 PASS** (609,4 s / 10,2 min; `10 passed (10.1m)`; `EXIT=0`; `erp_test`
> restaurada `e45a9a12805a`, 230 tablas; tenant E2E 385 `e2e-comercial`; 0 timeouts transitorios;
> T1228 3/3 [8 518 · 4 206 · 6 151 ms] + `landed-cost-ui` 2/2 + `purchase-import-estimate-reception-ui`
> 2/2 + `purchase-import-estimate-ui` 2/2 + `auth.setup`): tipo `T1228-UI-ZIKFL1`/304 → `PDE-1`/578
> `APPLIED` → FCP real `FCP-2`/832 (neto 226,20 → clearing) → `PDE-2`/579 `APPLIED` (`varianceTotal`
> 26,20; estimado `PDE-1`/578 `SETTLED`; asiento Dr Provisión 200 + Dr Variación 26,20 (`.014`) / Cr
> Clearing 226,20; netos 0; F4 `pdeCount=1`; clearing UI OK). **Antecedente (no final):** **run 1** —
> **9 passed · 1 failed** (T1228 test 3: `finalExpense.varianceAccountId` esperado 286, recibido 0 —
> aserción del spec sobre un snapshot que sólo se persiste en el estimado; **spec, no producto**,
> corregida; 11,2 min; `EXIT=1`; `erp_test` restaurada `5412e635ce8b`, 230 tablas; tenant E2E 384
> `e2e-comercial`). **Ficha `?view=1` sin botón «Editar»** (la edición va por «⋮ → Editar» del
> listado): observación de UX, no defecto. **Sin cambios de producto**: BE `d1b3e5c5`; **on-prem
> b.50/b.51** sin re-despliegue (verificado T1225); **Railway diferido**; hashes FE
> `53457073`, raíz `cfc6226`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `cfc6226`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**.
> `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**; `date-class-apariciones`
> **1768**; `audit:agents-figures` **30/30**.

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

> **Actualización T1229 (2026-12-22) — ver [`certificacion-integral-t1229.md`](certificacion-integral-t1229.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1229 cierra o mueve:
> **captura de los COSTOS ESTIMADOS en la ORDEN DE COMPRA por UI (manual + «Agregar costos
> sugeridos» con plantillas `FIXED` 125,50 y `PERCENT_VALUE` 2,5) y su propagación OC → recepción
> from-order (completa 10/10) → devengo → OC `CLOSED` automática — CERRADO en spec nuevo**:
> `e2e/purchase-order-estimated-costs-ui.spec.ts` (nuevo; 1 623 líneas, 65 039 B; **2 tests
> seriales**; tenant default seed; **Playwright 194 → 195 specs**). **Setup API:** proyecto
> `IMP-T1229-*`; **2 tipos de gasto** con gasto `6.1.2.01.012` + clearing `1.1.3.02.001` + provisión
> `2.1.4.01.001` + variación `6.1.2.01.013` (y cuenta de inventario `1.1.3.01.001`): `T1229-FIJO-*`
> «Flete fijo T1229 …» (`FIXED` 125,50, `ROW_TOTAL`) y `T1229-PCT-*` «Seguro porcentual T1229 …»
> (`PERCENT_VALUE` 2,5, `QUANTITY`; el código del FIJO ordena antes que el del %). **Tramo 1 — OC
> manual por UI:** `/purchase-orders/new?manual=1` («Nueva Orden Manual»), proveedor `PROV-00001`,
> almacén `ALM-01`, `ART-00002` × 10 a 100 → **Subtotal (sin IVA) 870,00** (IVA 130,00; total
> 1.000,00), proyecto `IMP-T1229-*` en «Otros datos»; «Cabecera» → **«Costos estimados de
> importación»** (`po-estimated-costs`; ayuda «Planificación: no contabiliza ni valoriza stock») →
> **«Agregar costos sugeridos»** agrega **2 líneas editables** en orden de código: FIJO 125,50 ·
> `ROW_TOTAL` y PCT **21,75** (2,5 % × 870) · `QUANTITY`; total estimado **147,25 BOB**; el segundo
> intento queda **deshabilitado** con «Los tipos con plantilla ya están agregados.» y **no duplica**
> (siguen 2 filas); «Crear Orden» + «Sí, registrar» → `POST /purchase-orders/manual` **201**; popup
> → ficha `/purchase-orders/:id` (Abierta; 2 líneas guardadas; total 147,25) y listado (búsqueda
> por código: proveedor + «Abierta»); API: `OPEN`, `projectId`, `subtotal=870`, `tax=130`,
> `total=1000`, `estimatedCosts` en orden (`lineNum` 0-based: 0/1; la UI no lo envía) con
> tipo/descripción/importe/`amountBase`/moneda/TC/reparto y `expenseType` (código, nombre,
> `accrualAccountId`), **sin PDE ni asiento ni provisión**. **Tramo 2 — propagación a la recepción
> from-order y devengo (recepción completa 10/10):** ficha de la OC → «Copiar a → Recepción de
> compra» → `/purchase-receipts/new?orderId=…` («Nueva Recepción»): hereda el proyecto y **los 2
> estimados del pedido** (total 147,25) como líneas editables; en «Detalle» la línea del pedido
> (ART-00002) llega con la cantidad pendiente **10** y se recibe **completa (10/10)**; «Crear
> Recepción» + «Sí, crear» → `POST /purchase-receipts/from-order/:orderId` **201** → `CLOSED`;
> ficha con estimados en **sólo lectura**; API: recepción `CLOSED`, `purchaseOrderId=OC`, `projectId`,
> `estimatedCosts` de la recepción (2 líneas, cuentas del tipo), `items` **10 u** (subtotal **870**,
> IVA **130**, total **1.000**) y `totalCost` = **1.017,25** (`870 + 147,25`; `unitCost` = 101,725);
> **PDE estimado** `APPLIED`/`isEstimate`/`varianceMode`, `varianceTotal=0`,
> `expenseTotalBase=capitalizedTotal=147,25`, `cogsTotal=0`, `purchaseReceiptId=recepción`,
> `purchaseInvoiceId=null`, `projectId`; 2 gastos a la **provisión `.001`** con snapshot de
> variación `.013` y reparto `ROW_TOTAL`/`QUANTITY`; ítem `allocatedAmount=allocatedToInventory=147,25`,
> `allocatedToCogs=0`; asiento **Dr Inventario 147,25 / Cr Provisión 147,25** (sin
> gasto/variación/clearing); provisiones pendientes (`estimates=1, receipts=1,
> pendingAmountBase=147,25`, `receiptId`, `varianceMode`, `lines` con los 2 tipos y la provisión);
> **F4 lo excluye** (`pdeCount=0`, `expenseTotalBase=0`, `varianceTotal=0`); **con la recepción
> completa la OC se cierra automáticamente**: API `status='CLOSED'` (`estimatedCosts` intactos) y
> ficha recargada «Cerrada», no editable, **sin «Confirmar»** y con los estimados en sólo lectura
> (125,50 «Por valor de la línea»; 21,75 «Por cantidad»; total 147,25). **Hallazgo (no defecto):**
> «Confirmar» sólo aplica a una OC `OPEN` sin recepción (`canConfirm` exige `OPEN`;
> `canCopyToReceipt` también; en run3 con recepción parcial 4/10 la OC quedaba `OPEN` y no editable
> pero la ficha tampoco ofreció «Confirmar»): la confirmación por UI no se cubre y se afirma el
> auto-cierre real. **Run 4 (final; 4 specs + `auth.setup`, 9 tests): 9/9 PASS** (429,5 s / 7,2 min; `9 passed (7.1m)`; `EXIT=0`; `erp_test` restaurada `c72530115390`, 230 tablas; tenant E2E 389 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 8 723 ms; T1229 **2/2** [7 479 · 5 945 ms], `landed-cost-ui` 2/2 [7 046 · 2 359 ms], `purchase-import-estimate-reception-ui` 2/2 [6 855 · 6 330 ms], `purchase-import-estimate-ui` 2/2 [3 748 · 6 301 ms]): `IMP-T1229-ZMR3LE`/132, tipos `T1229-FIJO-ZMR3LE`/307 y `T1229-PCT-ZMR3LE`/308; OC `PO-1`/482 `OPEN` → `REC-3`/920 `CLOSED` (10/10; `totalCost` 1.017,25; `unitCost`≈101,725) → `PDE-6`/583 `APPLIED` (gastos a provisión `.001` + snapshot `.013`; Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25; F4 `pdeCount=0`) → OC `PO-1` `CLOSED` automáticamente (ficha «Cerrada», no editable, sin «Confirmar»; estimados intactos). **Antecedentes (no finales):** run 1 (7 passed · 1 failed · 1 skipped; `lineNum` [1,2] vs [0,1]; spec, no producto), run 2 (8 passed · 1 failed; «Confirmar» ausente tras 10/10; auto-cierre), run 3 (8 passed · 1 failed; «Confirmar» ausente también con parcial 4/10). **Sin cambios de producto**: BE
> `d1b3e5c5`; **on-prem b.50/b.51** sin re-despliegue (verificado T1225); **Railway diferido**;
> hashes FE `20b8d1ca`, raíz `04f8b5f`; **cierre verificado (root):**
> pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `04f8b5f`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**.; `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

---

## 0. Resumen ejecutivo

**T1227 cierra el hueco de T1216 que T1225/T1226 dejaron declarado —la captura de costos estimados
de importación en la RECEPCIÓN por interfaz— sin tocar una línea de producto.** Hasta esta ronda, el
estimado devengado y la variación P&L estaban cubiertos por Playwright **desde FCP directa**
(`purchase-import-estimate-ui`, T1225) y, en el from-zero, por el bloque M21 (T1226); la recepción
con `estimatedCosts` sólo tenía **E2E backend** (`purchase-receipt-estimated-costs`,
`landed-cost-estimates*`) y **Karma** (`purchase-receipts-form-estimated-costs`). T1227 añade un
spec nuevo —[`erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts`](../../erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts)
(1 708 líneas, 68 063 B, **2 tests seriales**, tenant default seed, setup API propio)— que recorre
**por interfaz** los dos tramos:

1. **Recepción manual 100% por UI con «Costos estimados de importación» → PDE estimado `APPLIED`.**
   `/purchase-receipts/new?manual=1` → «Nueva Recepción Manual»: proveedor `PROV-00001`, almacén
   `ALM-02`, artículo `ART-00002` **× 10**, proyecto `IMP-T1227-…` en «Otros datos», y la sección
   «Costos estimados de importación» (`receipt-estimated-costs`) con **tipo propio, descripción e
   importe 200** (total `200,00 BOB`); «Crear Recepción» → «Sí, crear» → `POST
   /purchase-receipts/manual` **201**: recepción **`CLOSED`** con `estimatedCosts` persistidos,
   **PDE estimado** `APPLIED`/`isEstimate=true`/`varianceMode=true` (gastos a la **provisión**),
   asiento único **Dr Inventario 200 / Cr Provisión 200**, **provisiones pendientes** (`estimates=1,
   receipts=1, pendingAmountBase=200`, origen la recepción), **F4 `pdeCount=0`** (excluye el
   estimado), y **stock/totalCost/avgCost** con el estimado: stock +10, `totalCost = costoCompra +
   200`, `unitCost = totalCost / 10`, `avgCost` ponderado; detalle en **sólo lectura**.
2. **FCP real (clearing) + «Copiar a → Precio de Entrega» desde la recepción → PDE final →
   variación.** FCP real de gasto por API (bruto **260** → neto **226,20**; línea `6.1.2.01.012`;
   por el ruteo de clearing T1212 la FCP **debita clearing `1.1.3.02.001`**); en la recepción,
   «Copiar a → Precio de Entrega» → auto-carga de **1 gasto** del proyecto (cuenta **clearing**
   precargada, `accountSource=JOURNAL`) → tipo → «Guardar borrador» (`DRAFT`, traza a la FCP y a la
   recepción) → **«Aplicar costeo»** → final `APPLIED`/`varianceMode`, **`varianceTotal` 26,20**,
   `capitalizedTotal=200`, `cogsTotal=0`, `expenseTotalBase=226,20`; el estimado pasa a
   **`SETTLED`** (mismo `transactionId`); asiento único **Dr Provisión 200 + Dr Variación 26,20 / Cr
   Clearing 226,20** (sin Inventario ni Gasto); **neto 0 de provisión y de clearing** para nuestros
   documentos; la recepción y el stock **no se tocan**; provisiones settled (0 pendientes, 26,20);
   **F4 por API y UI** cuenta sólo el final (`pdeCount=1`, `varianceTotal=26,20`, origen `REC-…`); y
   el **clearing UI** muestra la fila settled, modo variación y `clearing-report-provisions-empty`.

**Run 3 (final; 4 specs + `auth.setup`, 8 tests): 8/8 PASS** (471,5 s / 7,8 min; `8 passed (7.8m)`;
`EXIT=0`; `erp_test` restaurada `3faac274c4b7` en 230 tablas; tenant E2E 383 `e2e-comercial`; sin
timeouts transitorios): `auth.setup` 11 642 ms; `purchase-import-estimate-reception-ui` **2/2**
(8 249 · 5 723 ms), `purchase-import-estimate-ui` **2/2** (4 675 · 6 615 ms),
`purchase-import-fase2-ui` **1/1** (9 644 ms), `purchase-import-frc-ui` **2/2** (4 078 · 4 638 ms).
**T1227 CERRADO:** `REC-1`/918 `CLOSED` con estimado 200 → `PDE-1`/578 `APPLIED` (Dr Inventario 200
/ Cr Provisión 200, provisiones 1/200, F4 `pdeCount=0`, `costoCompra` 870,00, `totalCost` 1.070,00,
`avgCost` 107,00, stock `ALM-02` 0→10, detalle sólo lectura); FCP real `FCP-1`/831 (neto 226,20 →
clearing) → `PDE-2`/579 `APPLIED` (`varianceTotal` 26,20, estimado `PDE-1`/578 `SETTLED`, asiento Dr
Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20, provisión neta 0 y clearing neto 0, F4
`pdeCount=1`, clearing UI OK). **Antecedentes (no finales):** **run 1** — **5 passed · 2 failed · 1 did not run** (T1227 test 1 cayó en `spec:880`:
`POST /purchase-receipts/manual` 400, línea con valor 0 y `ROW_TOTAL` sin base; **spec, no
producto**; corregido capturando `Precio Unit.` **100**; `purchase-import-fase2-ui` en
`ECONNRESET` sobre `GET /document-flow/…/graph`, **hipo de conexión PG del entorno**; T1227 test 2
no corrida por serial); 8,5 min; `EXIT=1`; `erp_test` restaurada `2fbea2019519` (230 tablas);
tenant E2E 381 `e2e-comercial`. **run 2** — **5 passed · 2 failed · 1 did not run** (T1227 test 1:
`receiptItem.warehouseId` 1 en vez de 2 — la **línea** nació en `ALM-01` y la cabecera `ALM-02` no
pisa una línea con almacén ya asignado; **spec, no producto**; corregido eligiendo `ALM-02` en el
selector de la fila; `purchase-import-estimate-ui` test 2: `clearing-report-provisions-empty`
ausente, **colateral** del estimado pendiente que dejó T1227 test 1; test 2 de T1227 no corrido por
serial); 9,8 min; `EXIT=1`; `erp_test` restaurada `27e5da1ed12b` (230 tablas); tenant E2E 382
`e2e-comercial`; ver §3.2.

| Frente T1227 | Movimiento | Estado |
|---|---|---|
| **T1216 — costos estimados capturados en la RECEPCIÓN por UI** (límite declarado en T1225 §4 / T1226 §4 #5) | Spec **nuevo** `e2e/purchase-import-estimate-reception-ui.spec.ts` (1 708 líneas, 68 063 B; **2 tests seriales**; Playwright **192 → 193 specs**): recepción manual 100% UI con «Costos estimados de importación» (200) → `REC-…` `CLOSED` + PDE estimado `APPLIED` (Dr Inventario 200 / Cr Provisión 200, provisiones 1/200, F4 0, stock/totalCost/avgCost, detalle sólo lectura) → FCP real (clearing, bruto 260 → neto 226,20) + «Copiar a → Precio de Entrega» desde la recepción → auto-carga → tipo → borrador → «Aplicar costeo» → estimado `SETTLED`, `varianceTotal` 26,20, asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20, provisión y clearing netos 0, F4 sólo el final (API+UI, origen `REC-…`), clearing UI | **CERRADO — run 3 (final) 8/8 PASS** (471,5 s / 7,8 min; `EXIT=0`; `erp_test` restaurada `3faac274c4b7`, 230 tablas; `REC-1`/918 → `PDE-1`/578 → `PDE-2`/579, `varianceTotal` 26,20, asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20, F4 `pdeCount=1`, clearing UI OK) |
| **Ruteo por clearing (T1212) y cuenta de gasto `.012`** | Tipo `T1227-R-*`: gasto `6.1.2.01.012` (no la `.011` de T1225), clearing/tránsito `1.1.3.02.001`, provisión `2.1.4.01.001`, variación `6.1.2.01.013`; la FCP real debita clearing (226,20) y el PDE final lo acredita; `project-expenses` publica `accountId=clearing`/`accountSource=JOURNAL`; sin tocar el ruteo que espera `purchase-import-estimate-ui` | Afirmado en el spec |
| **Recuentos / producto / despliegue** | Playwright **192 → 193 specs** (+spec nuevo, 2 tests); `e2e-spec` **197**; from-zero **22 tests** (sin cambios); `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE sin cambios** `d1b3e5c5`; **FE sólo spec** (+ CHANGELOG #150); on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

**En una frase:** T1227 lleva a Playwright por interfaz la **captura de costos estimados en la
recepción** (recepción manual 100% UI → PDE estimado con Dr Inventario/Cr Provisión → FCP real por
clearing → PDE final → variación 26,20 → F4 y clearing), con asientos, provisiones, stock/costos y
saldos verificados por API, **sin tocar producto**: BE `d1b3e5c5`, on-prem **b.50/b.51** sin
re-despliegue, Railway diferido; **Playwright 193 specs**.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar el hueco concreto que T1225 §4 (P1 #7) y T1226 §4 (P1 #5) seguían listando como
pendiente: la **captura de costos estimados de importación en la RECEPCIÓN por interfaz** (T1216).
Hasta T1227 había cobertura de backend (`purchase-receipt-estimated-costs.e2e-spec.ts`,
`landed-cost-estimates*.e2e-spec.ts`) y de Karma del formulario
(`purchase-receipts-form-estimated-costs.spec.ts`), y la variación estaba cubierta por Playwright
**desde FCP directa** (T1225 y M21 de T1226); **ningún Playwright** recorría la recepción con
`estimatedCosts` desde la UI. En concreto, T1227:

1. **Agregar** un spec nuevo
   (`erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts`, 2 tests seriales) sobre el
   **tenant default seed**, con **scaffold API propio** (proyecto, tipo de gasto con gasto +
   clearing + provisión + variación, y FCP real de gasto) y datos únicos de la corrida.
2. **Tramo 1 — recepción manual 100% por UI** en `/purchase-receipts/new?manual=1`: proveedor,
   almacén `ALM-02`, `ART-00002` × 10, proyecto en «Otros datos», y «Costos estimados de importación»
   con tipo propio, descripción e importe **200** → «Crear Recepción» → verificar por **API**:
   `estimatedCosts` persistidos, recepción `CLOSED`, **PDE estimado `APPLIED`/`isEstimate`** (gastos a
   provisión, snapshot de variación), asiento **Dr Inventario 200 / Cr Provisión 200**, provisiones
   pendientes (`estimates=1, receipts=1`), **F4 `pdeCount=0`**, stock/**totalCost**/**avgCost** con
   el estimado; y que el detalle muestra la sección en **sólo lectura**.
3. **Tramo 2 — FCP real (clearing) + regularización desde la recepción por UI**: FCP real de gasto
   por API (bruto 260 → neto 226,20; ruteada a **clearing**), «Copiar a → Precio de Entrega» desde la
   recepción, auto-carga del gasto real, tipo propio, «Guardar borrador», «Aplicar costeo» →
   estimado **`SETTLED`**, **`varianceTotal` 26,20**, asiento único **Dr Provisión 200 + Dr Variación
   26,20 / Cr Clearing 226,20**, **neto 0** de provisión y clearing en nuestros documentos, recepción
   y stock intactos, F4 sólo el final (API + UI, origen `REC-…`) y clearing UI.
4. **Declarar límites con honestidad**: la recepción es **manual** (no nace de FRC/OC en este spec;
   el scaffold FRC→recepción y recepción→PDE sin estimados ya está cubierto por
   `purchase-import-frc-ui` y `purchase-import-fase2-ui`); el **tipo** y el **proyecto** se configuran
   por API; **no** se cubren captura de estimados en el **Pedido de Compra** ni «Agregar costos
   sugeridos»/plantillas, ni el **modo estándar** (estimado `CANCELLED`), ni los rechazos 400, ni la
   edición del tipo por UI, ni anulaciones/reversas.
5. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright pasa de **192 a 193
   specs** (spec nuevo, 2 tests); from-zero sigue en **22 tests**; `date-class-apariciones` **1768**;
   `audit:agents-figures` **30/30**; actualizar `AUDIT.md` (fila T1227), CHANGELOG FE **#150** y
   T1226/T1225/T1224/T1223/T1222/T1221 con bloque «Actualización T1227»; `AGENTS.md`/declaraciones
   sólo si alguna cifra cambia.

**No es objetivo de T1227:** tocar producto (`backend-erp/src` y `erp-frontend/src` quedan como
estaban); re-desplegar on-prem (sin cambios de producto queda en **b.50/b.51**, verificado en
T1225); reintentar Railway (diferido por el usuario); re-correr la suite backend completa ni el
Playwright funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

**Alcance real del spec:** cubre la **recepción manual con costos estimados** y su **regularización
en variación desde la recepción**, con **setup API** de proyecto, tipo (gasto + clearing + provisión
+ variación) y FCP real de gasto. Es **UI** la recepción (cabecera, etapas, sección de estimados,
alta y confirmación), la sección en sólo lectura del detalle, «Copiar a → Precio de Entrega», la
auto-carga, la asignación del tipo, «Guardar borrador», «Aplicar costeo», el informe F4 y el
clearing. **No** cubre: que la recepción nazca de FRC/OC (scaffold FRC en `purchase-import-frc-ui` /
`purchase-import-fase2-ui`), captura de estimados en el PO, configuración del tipo por UI, modo
estándar, rechazos 400 ni anulación/reversa (E2E backend).

---

## 2. Cambios T1227

### 2.1 Nuevo `erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts` (1 708 líneas; 2 tests seriales)

**Archivo:** `erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts` — **nuevo** (untracked
al arrancar; **1 708 líneas**, **68 063 B**, LF, **2 tests seriales**; el único archivo nuevo de la
ronda, además de la documentación). Cabecera propia (docblock T1227) que describe el alcance y los
límites; `test.describe.configure({ mode: 'serial' })`; `test.setTimeout(420000)`;
`test.use({ storageState: 'e2e/.auth/user.json' })`; un `test.describe('T1227 — costos estimados en
la recepción (UI)')` con `test.beforeAll`, `test.afterAll` y **2 `test(...)`**. No toca producto ni
otros specs.

**Maestros por CÓDIGO (nunca por posición)** — tenant default seed: proveedor `PROV-00001`, almacén
principal/de venta `ALM-01`, almacén **transitorio `ALM-02`** (destino de la recepción), artículo
`ART-00002`, y cuentas: **`6.1.2.01.012`** (gasto `EXPENSE`), **`1.1.3.02.001`** (tránsito/clearing),
**`2.1.4.01.001`** (provisión), **`6.1.2.01.013`** (variación P&L) y **`1.1.3.01.001`** (inventario).
El `beforeAll` afirma que gasto, clearing, provisión y variación son **cuatro cuentas distintas**,
habilita `ART-00002` en `ALM-02` y `ALM-01` con sus cuentas estándar
(`ensureItemWarehouseAccounts`), y crea por **API**:

- **Proyecto** `IMP-T1227-<stamp>` (`POST /projects`).
- **Tipo de gasto propio** `T1227-R-<stamp>` (`POST /landed-cost-types`) con `accountId`
  (gasto `.012`), **`clearingAccountId`** (tránsito `1.1.3.02.001`), **`accrualAccountId`**
  (provisión `2.1.4.01.001`), **`varianceAccountId`** (variación `6.1.2.01.013`) y
  `defaultAllocationMethod: 'ROW_TOTAL'`; se afirma que la API devuelve las cuatro cuentas. Es la
  **configuración previa por API** documentada: el alta del maestro por UI no se recorre aquí.
- **FCP real de gasto** (sólo en el test 2, `POST /purchase-invoices/manual` + `confirm`): 1 línea
  de servicio con `acctCode` = cuenta de gasto `.012`, bruto **260**, descripción `Flete real E2E
  T1227`, `projectCode`, almacén `ALM-01`; `FCP-…`.

**Test 1 — `recepción manual por UI con «Costos estimados de importación» → estimado APPLIED (Dr
Inventario / Cr Provisión), provisiones pendiente, F4 lo excluye y stock/totalCost con el
estimado`.** Recorrido, tal como está en el spec:

1. Lee el stock previo de `ART-00002` en `ALM-02` (`GET /items/:id/stock`: `qty`/`avgCost`).
2. **Alta manual 100% UI:** `/purchase-receipts/new?manual=1` → `h1` «Nueva Recepción Manual»;
   `receipt-estimated-costs` visible y `receipt-estimated-hint` contiene «Dr Inventario / Cr
   Provisión»; proveedor por el selector modal de socios (`app-partner-selector`); almacén `ALM-02`
   por el selector de entidad (`app-warehouse-selector` → `.ws-selected-code` = `ALM-02`).
3. **Detalle:** fila con `ART-00002` (combobox de artículo); se captura explícitamente `Precio
   Unit.` = **100** en la grilla (`[data-label="Precio Unit."] input`) y la cantidad **10**. El
   precio se captura a mano —no se deja «resuelto por el sistema»— para que la línea tenga valor y
   el reparto `ROW_TOTAL` («Por valor de la línea») tenga base: el run 1 falló precisamente porque
   la línea quedó en 0 y el backend rechazó el alta con 400 (ver §3.2).
4. **«Otros datos»:** proyecto `IMP-T1227-…` en `app-project-selector`
   (`.prj-selected-code` = proyecto).
5. **«Cabecera» — «Costos estimados de importación»:** `receipt-estimated-add` habilitado cuando
   carga el catálogo de tipos con provisión; «+ Agregar costo estimado» → fila
   `receipt-estimated-row-0`; `select[aria-label="Tipo de gasto del costo estimado 1"]` = tipo propio
   por id; el método `select[aria-label="Método de reparto del costo estimado 1"]` toma el default
   del tipo **`ROW_TOTAL`**; `input[aria-label="Descripción del costo estimado 1"]` =
   `Flete estimado T1227 (recepción manual)`; importe **200**; `receipt-estimated-total` =
   `200,00 BOB`.
6. **«Crear Recepción»** → diálogo confirmado con «Sí, crear» → `POST /purchase-receipts/manual`
   **201**: `id`, `code` con forma `REC-\d+`, `status='CLOSED'`, `projectId`, `estimatedCosts`
   de longitud **1** (`expenseTypeId`, `description`, `amount`/`amountBase` 200, `allocationMethod`
   `ROW_TOTAL`, `currency` `BOB`, `expenseType.id/code` y `expenseType.accrualAccountId` =
   provisión), `items` de longitud 1 con `quantity` 10; se captura `receiptItemId`.
7. **Popup «Recepción creada correctamente»** → «Ver Recepción» → URL `/purchase-receipts/:id`,
   `h1` «Recepción», chip `REC-…`, y en el detalle la sección en **sólo lectura**
   (`receipt-estimated-readonly` visible; fila con código/nombre del tipo, descripción, `200,00 BOB`
   y «Por valor de la línea»; total `200,00 BOB`; `receipt-estimated-add` **ya no existe**).
8. **API de la recepción:** `GET /purchase-receipts/:id` → `CLOSED`, `projectId`, `estimatedCosts`
   persistidos (mismos valores + `expenseType.accrualAccountId`), ítem con `quantity` 10,
   `itemId` = `ART-00002`, `warehouseId` = `ALM-02`.
9. **Provisiones** (`GET /reports/landed-cost-provisions?projectId=…`): `estimates=1`, `receipts=1`,
   `pendingAmountBase=200`, `settledEstimates=0`, `settledVarianceBase=0`; `provisions` de longitud
   1 con `varianceMode=true`, `receiptId`, `receiptCode`, `purchaseInvoiceId=null`, `projectId`,
   `code` `PDE-\d+`, `totalBase=200`, 1 línea (`expenseTypeId`, `accrualAccountId`); `settled=[]`.
   De aquí salen `estimateId` (`landedCostId`) y `estimateCode`.
10. **PDE estimado** (`GET /landed-costs/:id`): `status='APPLIED'`, `isEstimate=true`,
    `varianceMode=true`, `estimateId=null`, `varianceTotal=0`, `expenseTotalBase=200`,
    `capitalizedTotal=200`, `cogsTotal=0`, `purchaseReceiptId=receiptId`,
    `purchaseInvoiceId=null`, `projectId`, `transactionId>0`, `appliedAt` no nulo, `settledAt`/
    `settledByLandedCostId` nulos; 1 gasto con `expenseTypeId`, **`accountId=accrualAccountId`**
    (provisión), snapshot `varianceAccountId`, `amountBase=200`, descripción, sin traza
    (`purchaseInvoiceId`/`ItemId` null); 1 ítem con `purchaseReceiptItemId`, `quantity=10`,
    `allocatedAmount=200`, `allocatedToInventory=200`, `allocatedToCogs=0`.
11. **Asiento del estimado:** `accountingEntries` de longitud 1, `POSTED`, sin reversa; líneas
    **Dr Inventario 200 / Cr Provisión 200**, D=C=200 al céntimo; **ninguna** línea de gasto,
    variación ni clearing.
12. **Stock/costo de la recepción:** `costoCompra = Σ(unitCostBefore × quantity)` > 0;
    `receipt.totalCost = costoCompra + 200` (al céntimo); `receiptItem.cost ≈ unitCost`;
    `unitCost ≈ totalCost / 10`; `totalCost ≈ unitCost × 10`; stock posterior: `qty = qtyAntes +
    10` y `avgCost` = promedio ponderado `(qtyAntes × avgAntes + totalCost) / (qtyAntes + 10)`.
13. **F4** (`GET /reports/purchase-imports-by-project?projectId=…`): **`pdeCount=0`**,
    `expenseTotalBase=0`, `varianceTotal=0` (el estimado no cuenta como costeo aplicado).
14. Log `[T1227] recepción=… CLOSED con estimado 200 · PDE estimado=… APPLIED · costoCompra=…
    totalCost=… avgCost=… qty=… · stockAntes=… · provisiones pendientes=1 · F4 pdeCount=0`.

**Test 2 — `FCP real (clearing) + PDE final desde la recepción por UI: «Aplicar costeo» regulariza
en variación (estimado SETTLED, provisión y clearing en 0, F4 sólo el final)`.** Recorrido:

1. **FCP real por API:** `POST /purchase-invoices/manual` (proveedor `PROV-00001`, `ALM-01`,
   proyecto, `date`/`postingDate` = `tenantToday()`, 1 línea cantidad 1 × precio **260**, `acctCode`
   `.012`, descripción `Flete real E2E T1227`, `projectCode`) → `FCP-\d+`; `confirm` (estado `OPEN`
   o `CLOSED`).
2. **Candidata de gasto y ruteo:** `GET /landed-costs/project-expenses?projectId=…` publica
   **exactamente** esa FCP con 1 línea; se leen `realAmount`/`realBase` (neto/base **226,20**),
   `description`, `projectCode` y la cuenta: **`accountId=clearingAccountId`** (`1.1.3.02.001`) y
   **`accountSource='JOURNAL'`**; `varianceEsperada = round2(realBase − 200)` (**26,20**).
3. **Asiento de la FCP real** (`GET /journal-entries?sourceDocumentType=PURCHASE_INVOICE&…`):
   1 asiento `POSTED`; **debe clearing = `realBase`** (226,20) y **debe cuenta de gasto = 0**.
4. **«Copiar a → Precio de Entrega» desde la recepción (UI):** `/purchase-receipts/:id` →
   `app-document-copy-to-menu` → «Precio de Entrega» → URL `/landed-costs/new?receiptId=:id`;
   «Nuevo Precio de Entrega»; `#lc-project .prj-selected-code` = proyecto; `#lc-receipt` = código de
   la recepción.
5. **Auto-carga y tipo (UI):** «Detalle» → `.auto-load-summary` «Se cargaron automáticamente 1
   gasto(s) del proyecto»; fila con el código `FCP-…`; `input[aria-label="Importe del gasto"]` ≈
   `realAmount`; `select[aria-label="Cuenta de gasto"]` **precargado con clearing**; se asigna
   `select[aria-label="Tipo de gasto"]` = tipo propio y la cuenta de gasto **sigue siendo clearing**.
6. **«Guardar borrador»:** `POST /landed-costs` **201** → `DRAFT`, `isEstimate=false`,
   `estimateId=null`, `varianceMode=false`, `purchaseReceiptId=receiptId`, `purchaseInvoiceId=null`,
   `projectId`; 1 gasto con `expenseTypeId`, **`accountId=clearingId`**, `purchaseInvoiceId` y
   `purchaseInvoiceItemId` = la FCP y su línea (traza), `amountBase=realBase`; la UI navega a
   `/landed-costs/:id` con badge **«Borrador»**.
7. **«Aplicar costeo» (UI):** se espera el `<button>` interno habilitado tras el preview de
   `Diferencia 0,00`; confirmación «Sí, aplicar» → `POST /landed-costs/:id/apply` **201**:
   `APPLIED`, `isEstimate=false`, `varianceMode=true`, `estimateId=<estimado>`, **`varianceTotal`
   = `varianceEsperada` (26,20)**, `expenseTotalBase=realBase` (226,20), `capitalizedTotal=200`,
   `cogsTotal=0`, identidad `capitalizedTotal + cogsTotal + varianceTotal = expenseTotalBase`,
   `purchaseReceiptId`, `purchaseInvoiceId=null`, `projectId`, `transactionId>0`.
8. **Pantalla final:** banner `landed-cost-status-banner` «Regularización aplicada»; banner de
   variación `landed-cost-variance-banner` visible; `landed-cost-variance-total` `+26,20`;
   `landed-cost-replaces-estimate` «Reemplaza al PDE estimado #<estimateId>»; `pde-apply-estimate`
   ya no existe.
9. **Estimado `SETTLED`:** `GET /landed-costs/:estimateId` → `SETTLED`, `isEstimate=true`,
   `varianceMode=true`, `settledByLandedCostId=finalId`, `settledById>0`, `settledAt` no nulo, **mismo
   `transactionId`**, `capitalizedTotal=200`, `expenseTotalBase=200`, `varianceTotal=0`,
   `purchaseReceiptId`.
10. **Detalle del final:** `APPLIED`, `varianceMode=true`, `estimateId`; 1 gasto con
    `expenseTypeId`, `accountId=clearing`, traza a la FCP y su línea, `amountBase=realBase`; 1 ítem
    con `purchaseReceiptItemId`, `allocatedToInventory=200`, `allocatedToCogs=0` (foto valorizada
    del estimado); `accountingEntries` 1 `POSTED`: **Dr Provisión 200**, **Dr Variación 26,20**,
    **Cr Clearing 226,20**; **sin Inventario** y **sin cuenta de gasto**; D=C al céntimo; total
    debe = 200 + variación.
11. **Netos:** `provisionNet = Cr provisión del estimado (200) − Dr provisión del final (200) = 0`;
    `clearingNet = Dr clearing de la FCP (226,20) − Cr clearing del final (226,20) = 0`.
12. **Recepción y stock intactos:** `GET /purchase-receipts/:id` sigue `CLOSED`, `totalCost` igual
    al posterior al estimado, 1 ítem con `unitCost = totalCost / 10`; `qty`/`avgCost` en `ALM-02`
    iguales a los del estimado.
13. **Provisiones:** `estimates=0`, `receipts=0`, `pendingAmountBase=0`, `settledEstimates=1`,
    `settledVarianceBase=26,20`, `provisions=[]`; `settled[0]` con `finalLandedCostId`, `finalCode`,
    `estimateId`, `estimateCode`, `receiptId`, `receiptCode`, `purchaseInvoiceId=null`,
    `purchaseInvoiceCode=null`, `projectId`, `varianceMode=true`, `estimatedBase=200`,
    `actualBase=realBase`, `differenceBase=varianceBase=26,20`, `settledAt`.
14. **F4 API:** `pdeCount=1`, `expenseTotalBase=realBase`, `capitalizedTotal=200`, `cogsTotal=0`,
    `varianceTotal=26,20`; 1 proyecto (`projectId`, `projectCode`, importes) y 1 PDE (el final:
    `APPLIED`, `receiptId`/`receiptCode`, `purchaseInvoiceId=null`, `varianceTotal`, `expenseTotalBase`,
    `capitalizedTotal=200`, `cogsTotal=0`).
15. **F4 por UI:** `/reports/purchase-imports` (`purchase-import-title`) → el select `#pi-project`
    ofrece el proyecto → «Generar» → `GET /reports/purchase-imports-by-project?projectId=…` **200**;
    tarjeta `purchase-import-card-variance` = **`Bs +26,20`**; tabla `purchase-import-pdes-table` con
    **1 fila**: código del final, `purchase-import-pde-origin` = **`REC-…`** y
    `purchase-import-pde-variance` = `+26,20`.
16. **Clearing/provisiones por UI:** espera `GET /reports/landed-cost-provisions` **200**; en
    `/reports/landed-cost-clearing` (`clearing-report-title`): fila `clearing-report-settled-row-<finalId>`
    visible con `finalCode`, `estimateCode`, `receiptCode` y `+26,20`; modo
    `clearing-report-settled-mode-<finalId>` = variación; `clearing-report-provisions-empty` visible.
17. Log `[T1227] FCP real=… neto=226,20 → clearing (Dr 226,20) · PDE final=… APPLIED varianceMode=true
    variance=26,20 capitalizado=200 · estimado=… SETTLED · provisión neta=0 clearing neto=0 · F4
    pdeCount=1 · clearing UI fila settled OK`.

**`afterAll` (limpieza defensiva si el spec falla a medias):** si `estimateId > 0` y el estimado
sigue `APPLIED` (es decir, el tramo 2 no llegó a regularizarlo), se llama a `POST
/landed-costs/:id/cancel` con motivo `limpieza T1227: el spec no llegó a regularizar (fallo)` y
`postingDate` = fecha del tenant, en un `try/catch` que no enmascara el fallo original; así un
fallo del test 1 no deja una provisión abierta que ensucie los specs siguientes de la misma
invocación (p. ej. la vista de clearing de `purchase-import-estimate-ui`, que espera la sección de
provisiones vigentes vacía). En una corrida verde el estimado ya está `SETTLED` y el bloque no
hace nada. Después libera el `requestContext`; **no anula** el resto de documentos (proyecto, tipo,
recepción con su PDE estimado `SETTLED`, FCP real y PDE final son propios de la corrida; el arnés
de Playwright vuelca y restaura `erp_test`). **Logs del spec:** líneas `[T1227]` (setup,
recepción/estimado y final) en la salida del run.

### 2.2 Setup, ruteo por clearing (T1212) y por qué la cuenta de gasto es `6.1.2.01.012`

- **Ruteo por clearing.** El tipo `T1227-R-*` lleva **`clearingAccountId`** (`1.1.3.02.001`) además
  de gasto/provisión/variación. Por el ruteo de clearing (T1212), la **FCP real de gasto** no debita
  la cuenta de gasto: su asiento **debita clearing** (`226,20`), y `GET
  /landed-costs/project-expenses` publica la línea con `accountId` = clearing y
  `accountSource='JOURNAL'`; la auto-carga del PDE final precarga esa cuenta (y la conserva al
  asignar el tipo). El PDE final, en modo variación, acredita **clearing** por el real (`226,20`) y
  debita provisión (`200`) + variación (`26,20`). Por eso el neto de clearing en **nuestros**
  documentos (FCP real + PDE final) es **0**, y el neto de provisión (estimado + final) es **0**; el
  asiento no toca Inventario (el inventario quedó capitalizado en el estimado) ni la cuenta de gasto
  (el gasto real fue a clearing).
- **Cuenta de gasto `.012`, no `.011`.** Se usa **`6.1.2.01.012`** (y clearing `1.1.3.02.001`) —
  distinta de la `6.1.2.01.011` de T1225— **para no alterar el ruteo por clearing que espera
  `purchase-import-estimate-ui`** (que corre en la misma invocación y afirma su propio recorrido de
  FCP directa). El tipo propio y el proyecto se configuran por **API** (configuración previa
  documentada); el spec usa cuentas reales del chart del seed y afirma que gasto, clearing,
  provisión y variación son cuatro cuentas distintas.
- **Estimado devengado por la recepción.** El alta manual con `estimatedCosts` crea el **PDE
  estimado** en la misma transacción (`APPLIED`/`isEstimate`), con gastos a la **provisión** y
  snapshot de variación; la recepción queda `CLOSED` y su `totalCost`/`unitCost`/`avgCost` se
  valorizan con el estimado. La regularización posterior (PDE final + `apply`) **auto-settlea** el
  estimado de la misma recepción en modo variación (`SETTLED`, conservando asiento y
  `transactionId`).
- **F4:** con el estimado `APPLIED`, F4 devuelve `pdeCount=0` y no suma; sólo el PDE final
  (`APPLIED`, no estimado) entra en F4 con `varianceTotal=26,20` y origen la recepción (`REC-…`).

### 2.3 Backend sin cambios; frontend sólo spec; on-prem y Railway

- **Backend:** T1227 **no toca `src/` de backend**. `backend-erp` queda en **`d1b3e5c5`** (sin
  commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba verde).
- **Frontend:** T1227 sólo añade **`e2e/purchase-import-estimate-reception-ui.spec.ts`** (nuevo) y
  `CHANGELOG.md` (#150); **ningún `src/`** ni otro spec. El commit FE de T1227 y el commit raíz los
  hace el root; hashes en `50eadbf9` / `898d6fc`.
- **On-prem.** Sin cambios de producto → **no se re-despliega**: queda en **b.50/b.51** (demo b.50
  632 s, TLS b.51 181 s; health 200; conteos idénticos; verificado en T1225). UAT `erp_uat2` no
  re-verificada por la redacción.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1227 no lo intenta ni lo
  trata como pendiente de esta ronda.

---

## 3. Resultados medidos

### 3.1 Run 3 (final; 4 specs + `auth.setup`, 8 tests) — CERRADO: 8/8 PASS

**Run 3 (final)** (`%TEMP%\purchase-audit-fase2\t1227-import-ui-run3.log` / `.json`; invocación
`node node_modules\@playwright\test\cli.js test e2e/purchase-import-estimate-reception-ui.spec.ts
e2e/purchase-import-estimate-ui.spec.ts e2e/purchase-import-fase2-ui.spec.ts
e2e/purchase-import-frc-ui.spec.ts --project=chromium --workers=1 --reporter=line,json`; Node
**24.21.0**; inicio **21:05:46**, fin **21:13:36** local; **471,5 s = 7,8 min** de pared;
`stats.duration` 470,3 s; `EXIT=0`; **8 passed (7.8m)**; `expected=8, skipped=0, unexpected=0,
flaky=0`; `erp_test` restaurada **`3faac274c4b7`** en **230 tablas**; tenant comercial E2E **383**
`e2e-comercial`; **0** `timeout exceeded`/`prisma:error`/timeouts transitorios).

| Spec (run 3 final) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 11 642 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (nuevo; 1 708 líneas, 68 063 B) | 2 | **2/2 PASS** | 8 249 · 5 723 ms (Σ13,97 s) |
| `purchase-import-estimate-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 4 675 · 6 615 ms (Σ11,29 s) |
| `purchase-import-fase2-ui.spec.ts` (sin cambios) | 1 | **1/1 PASS** | 9 644 ms |
| `purchase-import-frc-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 4 078 · 4 638 ms (Σ8,72 s) |

**Lectura.** El **run 3 (final) pasa los 8 tests** y cierra T1216 por interfaz: el test 1 crea por UI
la recepción `REC-1`/918 (`CLOSED`, `ALM-02`, `ART-00002` × 10 a 100 → `costoCompra` 870,00) con el
costo estimado de 200 (tipo `T1227-R-ZFTYHK`/304, proyecto `IMP-T1227-ZFTYHK`/129), y afirma
`estimatedCosts`, el PDE estimado **`PDE-1`/578** (`APPLIED`/`isEstimate`, asiento Dr Inventario 200
/ Cr Provisión 200, `totalCost` 1.070,00, `avgCost` 107,00, stock `ALM-02` 0→10, provisiones 1/200,
F4 `pdeCount=0`) y el detalle en sólo lectura; el test 2 crea la FCP real `FCP-1`/831 (neto 226,20,
ruteada a clearing), copia a Precio de Entrega, auto-carga, tipo, borrador y «Aplicar costeo» →
**`PDE-2`/579** (`APPLIED`, `varianceTotal` **26,20**, capitalizado 200,00, COGS 0, asiento Dr
Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20), estimado **`PDE-1`/578** `SETTLED`,
provisión neta 0 y clearing neto 0, recepción/stock intactos, provisiones settled, F4
`pdeCount=1`/`varianceTotal=26,20`/origen `REC-1` (API+UI) y clearing UI (fila settled, modo
variación, `provisions-empty`). Los 3 specs de regresión pasan: `purchase-import-estimate-ui` 2/2,
`purchase-import-fase2-ui` 1/1 y `purchase-import-frc-ui` 2/2.

**Evidencia literal (líneas `[T1227]` del run 3):**

- `[T1227] setup OK · proyecto=IMP-T1227-ZFTYHK (id=129) · tipo=T1227-R-ZFTYHK (id=304) · gasto=6.1.2.01.012 clearing=1.1.3.02.001 provisión=2.1.4.01.001 variación=6.1.2.01.013 · artículo=ART-00002 «Televisor LED 43" Full HD» · almacén=ALM-02 «Almacén Secundario»`
- `[T1227] recepción=REC-1 (id=918) CLOSED con estimado 200 · PDE estimado=PDE-1 (id=578) APPLIED · costoCompra=870,00 totalCost=1.070,00 avgCost=107,00 qty=10 · stockAntes=0/0,00 · provisiones pendientes=1 · F4 pdeCount=0`
- `[T1227] FCP real=FCP-1 (id=831) neto=226,20 → clearing (Dr 226,20) · PDE final=PDE-2 (id=579) APPLIED varianceMode=true variance=26,20 capitalizado=200,00 · estimado=PDE-1 SETTLED · provisión neta=0 clearing neto=0 · F4 pdeCount=1 · clearing UI fila settled OK`

**Evidencia del arnés:** `[arnes] base localhost:5432/erp_test volcada (2063 kB); huella de 230
tablas: 3faac274c4b7` y `[arnes] base localhost:5432/erp_test restaurada y verificada: huella
identica (3faac274c4b7) en 230 tablas`; `8 passed (7.8m)`; `EXIT=0 DURATION_SEC=471.5`. Sin líneas
`timeout exceeded`/`prisma:error` ni respuestas 500 en todo el run.

**Nota de versión.** El run 3 ejecutó la versión de **1 689 líneas / 66 809 B**; después
del run, el agente amplió sólo el **docblock** de cabecera —**1 708 líneas / 68 063 B**— con
«Datos de la UI (observado)» (precio resuelto 0 → `Precio Unit.` 100) y «Hallazgo UX observado»
(almacén de la línea), sin cambios de lógica ni de aserciones. Los gates `prettier`, `typecheck:e2e`,
`audit:e2e-conditional`, `audit:fixtures` y `audit:ci` se corrieron sobre la versión final.

### 3.2 Antecedentes: run 1 (precio de línea en el spec; incidente de entorno en `purchase-import-fase2-ui`) y run 2 (almacén de la línea en el spec; colateral en `purchase-import-estimate-ui`); no producto

**Run 1** (`%TEMP%\purchase-audit-fase2\t1227-import-ui-run1.log` / `.json`; invocación
`node node_modules\@playwright\test\cli.js test e2e/purchase-import-estimate-reception-ui.spec.ts
e2e/purchase-import-estimate-ui.spec.ts e2e/purchase-import-fase2-ui.spec.ts
e2e/purchase-import-frc-ui.spec.ts --project=chromium --workers=1 --reporter=line,json`; Node
**24.21.0**; inicio **20:42:50**, fin **20:51:23** local; **513,5 s = 8,5 min** de pared;
`stats.duration` 512,3 s; `EXIT=1`; `5 passed (8.5m)`; `expected=5, skipped=1, unexpected=2,
flaky=0`; `erp_test` restaurada **`2fbea2019519`** en **230 tablas**; tenant comercial E2E **381**
`e2e-comercial`).

| Spec (run 1) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 11 348 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (versión run 1: 1 644 líneas, 64 847 B) | 2 | **1 failed** (`spec:880`, 8 418 ms) · **1 did not run** (serial) | — |
| `purchase-import-estimate-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 5 579 · 7 563 ms |
| `purchase-import-fase2-ui.spec.ts` (sin cambios) | 1 | **1 failed** (`spec:384`, 10 105 ms) | — |
| `purchase-import-frc-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 5 173 · 4 703 ms |

**Fallo 1 (spec nuevo, versión run 1): dato de línea del propio spec, no producto.** El test 1 llegó
hasta «Crear Recepción» y el `POST /purchase-receipts/manual` respondió **400**:
`{"message":"El criterio «Por valor de la línea» no tiene base para repartir: revise que las líneas
tengan valor mayor que cero",...}` (`error-context.md` y captura: «Subtotal (sin IVA) 0,00 Bs. ·
Total de referencia 0,00 Bs.», con la fila de estimado 200 / `Por valor de la línea` / total
`200,00 BOB`). El spec había dejado `Precio Unit.` «resuelto por el sistema» (no lo capturaba); la
línea quedó en 0 y el reparto `ROW_TOTAL` («Por valor de la línea») se rechaza con 400 en backend.
`[T1227] setup OK · proyecto=IMP-T1227-ZF16AN (id=129) · tipo=T1227-R-ZF16AN (id=304) ·
gasto=6.1.2.01.012 clearing=1.1.3.02.001 provisión=2.1.4.01.001 variación=6.1.2.01.013 ·
artículo=ART-00002 «Televisor LED 43" Full HD» · almacén=ALM-02 «Almacén Secundario»`; no se emitió
ningún `[T1227] recepción=…` (la recepción no llegó a crearse) ni se ejecutó el test 2. **Triage:
fallo de preparación del spec, no de producto** (el mensaje del backend es el contrato accionable;
el test no había capturado precio). **Corrección (versión para run 2, 1 654 líneas, 65 367 B):**
captura explícita de `Precio Unit.` = **100** en la grilla (`[data-label="Precio Unit."] input`) y
después la cantidad **10**; el comentario del spec deja escrito que el precio resuelto por el
sistema puede quedar en 0 si la resolución de precios no responde. El `ROW_TOTAL` recibe así una
base > 0.

**Fallo 2 (`purchase-import-fase2-ui`, `spec:384`): hipo de conexión PG del entorno, no del
cambio.** `apiRequestContext.get: read ECONNRESET` en `GET
http://localhost:3000/document-flow/PURCHASE_ORDER/482/graph`, justo después de crear OC, FRC,
recepción y PDE y de verificar el mapa por UI (`dfm-node` de PDE, recepción y FRC visibles). En el
arranque, entre `auth.setup` y `[2/8]`, el log trae **8** `prisma:error` (**5** `timeout exceeded
when trying to connect` + **3** `Connection terminated due to connection timeout`) y **4** respuestas
**500** transitorias (`GET /setup/status` ×2, `POST /alerts/evaluate`, `GET /branches`); el backend
siguió vivo y los specs siguientes (`purchase-import-estimate-ui` 2/2, `purchase-import-frc-ui`
2/2) pasaron. Sin cambios de producto ni de `purchase-import-fase2-ui` en T1227. **Triage:
incidente de entorno (ráfaga de timeouts de conexión PG), no del cambio**; run 2 relanza los mismos
4 specs.

**Run 2 (antecedente, no final)** (`%TEMP%\purchase-audit-fase2\t1227-import-ui-run2.log` / `.json`;
inicio **20:54:38**, fin **21:04:27** local; **589,3 s = 9,8 min** de pared; `stats.duration` 588,3 s;
`EXIT=1`; `5 passed (9.8m)`; `expected=5, skipped=1, unexpected=2, flaky=0`; `erp_test` restaurada
**`27e5da1ed12b`** en **230 tablas**; tenant comercial E2E **382** `e2e-comercial`; la versión del
spec ejecutada es la de 1 654 líneas / 65 367 B, con `Precio Unit.` 100 ya capturado).

| Spec (run 2) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 13 049 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (1 654 líneas) | 2 | **1 failed** (`spec:975`, 8 392 ms) · **1 did not run** (serial) | — |
| `purchase-import-estimate-ui.spec.ts` (sin cambios) | 2 | **1 passed** · **1 failed** (`spec:1229`, 22 226 ms) | 5 145 ms (test 1) |
| `purchase-import-fase2-ui.spec.ts` (sin cambios) | 1 | **1/1 PASS** | 8 882 ms |
| `purchase-import-frc-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 4 634 · 4 987 ms |

**Fallo 1 (T1227 test 1, `spec:975`): almacén de la línea, no de producto.** La recepción **sí** se
creó por UI (`REC-1`, `CLOSED`, captura: cabecera **Almacén ALM-02 «Almacén Secundario»**, Subtotal
870,00 + IVA 130,00 = Total 1.000,00; `[T1227] setup OK · proyecto=IMP-T1227-ZFHQMM (id=129) ·
tipo=T1227-R-ZFHQMM (id=304)`), y pasaron las aserciones de `estimatedCosts`, ítem, PDE estimado y
asiento; falló al final del bloque, en
`expect(Number(receiptItem.warehouseId)).toBe(transitWarehouseId)` → **Expected 2 (ALM-02),
Received 1 (ALM-01)**: la **línea** quedó en el almacén por defecto (`ALM-01`) aunque la cabecera
se había elegido en `ALM-02`. Causa medida en el formulario: la fila vacía inicial nace con
`warehouseId = defaultWarehouseId` (1) (`purchase-receipts-form.component.ts:1800`) y
`propagateWarehouseToLines` (`commercial-document-form.base.ts:1497-1512`) sólo propaga si
`lineWh == null || lineWh === this._lastPropagatedWarehouseId`, con `_lastPropagatedWarehouseId`
arrancando `null` (L110), así que el cambio de cabecera 1→2 **no pisa** la línea ya creada; el
payload manda `items[].warehouseId = l.get('warehouseId')?.value ?? manualHeaderWh` (L3213) → 1.
**Triage: preparación del spec, no producto** (la grilla «Detalle» tiene columna **Almacén** por
línea, `lineDetailColumns` key `warehouse`, y `onLineWarehouseSelected` L2097).
**Corrección (versión para run 3, 1 689 líneas, 66 809 B):** se elige **ALM-02 en el selector
de almacén de la propia fila** (`row.locator('app-warehouse-selector')` → `.ws-selected-code` =
`ALM-02`) antes de crear; el test 2 no llegó a correr.

**Fallo 2 (`purchase-import-estimate-ui`, test 2, `spec:1229`): colateral del estimado pendiente que
dejó T1227 test 1; no es una regresión independiente.**
`getByTestId('clearing-report-provisions-empty')` no encontrado (15 s) en
`/reports/landed-cost-clearing`. El informe de clearing **sin filtros** lista las provisiones
vigentes y sólo muestra el vacío si `provisions.length === 0`
(`landed-cost-clearing-report.component.html:444`); como T1227 test 1 falló **antes** de que su
estimado se regularizara (y su test 2 —que lo settlea— no corrió por serial), el estimado quedó
pendiente (`estimates=1, receipts=1`) y la sección «Provisiones vigentes» no estaba vacía. Con los
dos tests de T1227 en verde (estimado `SETTLED`) la sección vuelve a quedar vacía; además la
versión final del spec añadió en `afterAll` una **limpieza defensiva**: si el estimado quedó
`APPLIED` (fallo del tramo 2), lo **cancela** (`POST /landed-costs/:id/cancel`) para no dejar una
provisión abierta que ensucie los specs siguientes de la misma invocación. Por eso run 3 relanza
los mismos 4 specs.

**Transitorios (run 2):** 12 `prisma:error` (10 `timeout exceeded when trying to connect` + 2
`Connection terminated due to connection timeout`) y 3 respuestas **500** transitorias (`GET
/setup/status` ×2, `GET /alerts`); `fase2-ui` y `frc-ui` pasaron. La versión del spec de run 2
(1 654 líneas / 65 367 B) ya incluía la captura de `Precio Unit.` 100 de run 1.

### 3.3 Cobertura del spec nuevo (qué queda afirmado por interfaz)

| Afirmación | Cómo se mide |
|---|---|
| **Hueco previo real**: ningún Playwright usaba estimados capturados en la recepción | T1225/T1226 cubrían variación desde FCP directa (seed y from-zero); la recepción con `estimatedCosts` sólo tenía E2E backend y Karma; el spec nuevo es el primero que recorre `receipt-estimated-costs` en Playwright |
| **Recepción manual 100% por UI** | `/purchase-receipts/new?manual=1` → «Nueva Recepción Manual»: proveedor `PROV-00001` (selector modal), `ALM-02`, `ART-00002` × 10 (combobox), proyecto `IMP-T1227-…` («Otros datos»); `POST /purchase-receipts/manual` 201 → `REC-…` `CLOSED`; `estimatedCosts` persistidos (tipo, descripción, 200, `ROW_TOTAL`, `BOB`, provisión) |
| **«Costos estimados de importación» en el formulario** | `receipt-estimated-costs` + hint «Dr Inventario / Cr Provisión»; `receipt-estimated-add` habilitado con el catálogo de tipos con provisión; fila con tipo propio, método por defecto `ROW_TOTAL`, descripción e importe 200; total `200,00 BOB`; tras crear, `receipt-estimated-readonly` (sólo lectura) y `receipt-estimated-add` ya no existe |
| **PDE estimado `APPLIED`** | `GET /landed-costs/:id`: `isEstimate=true`, `varianceMode=true`, `estimateId=null`, `varianceTotal=0`, `expenseTotalBase=capitalizedTotal=200`, `cogsTotal=0`, `purchaseReceiptId`, `purchaseInvoiceId=null`, `transactionId>0`; gasto con `accountId=accrualAccountId` y snapshot de variación; ítem `allocatedToInventory=200` / `allocatedToCogs=0` |
| **Asiento del estimado** | 1 asiento `POSTED`: **Dr Inventario 200 / Cr Provisión 200**; D=C=200; sin gasto, variación ni clearing |
| **Provisiones pendientes** | `estimates=1, receipts=1, pendingAmountBase=200, settledEstimates=0`; 1 provisión con `receiptId`/`receiptCode`, `varianceMode=true`, `purchaseInvoiceId=null`, `totalBase=200`, 1 línea con `accrualAccountId`; `settled=[]` |
| **F4 excluye el estimado** | `GET /reports/purchase-imports-by-project?projectId=…`: `pdeCount=0`, `expenseTotalBase=0`, `varianceTotal=0` |
| **Stock/totalCost/avgCost con el estimado** | stock `ALM-02` +10; `receipt.totalCost = costoCompra + 200`; `unitCost = totalCost / 10`; `receiptItem.cost = unitCost`; `totalCost = unitCost × 10`; `avgCost` = promedio ponderado |
| **FCP real (clearing)** | `POST /purchase-invoices/manual` + confirm: 1 línea `6.1.2.01.012`, bruto 260 → `realBase` 226,20; `project-expenses` publica 1 candidata con `accountId=clearing` y `accountSource='JOURNAL'`; asiento de la FCP: debe clearing 226,20, debe gasto 0 |
| **«Copiar a → Precio de Entrega» desde la recepción** | menú `app-document-copy-to-menu` → `/landed-costs/new?receiptId=…`; origen Recepción (`#lc-receipt`), proyecto heredado; auto-carga «Se cargaron automáticamente 1 gasto(s) del proyecto»; importe ≈ `realAmount`; cuenta de gasto precargada = clearing y se conserva al elegir el tipo |
| **Borrador del PDE final** | `POST /landed-costs` 201 → `DRAFT`, `isEstimate=false`, `estimateId=null`, `varianceMode=false`, `purchaseReceiptId`, `purchaseInvoiceId=null`, `projectId`; 1 gasto con `accountId=clearing`, traza a FCP y línea, `amountBase=realBase`; badge «Borrador» |
| **«Aplicar costeo» → variación** | `POST /landed-costs/:id/apply` 201 → `APPLIED`, `varianceMode=true`, `estimateId`, `varianceTotal=26,20`, `expenseTotalBase=226,20`, `capitalizedTotal=200`, `cogsTotal=0`, identidad contable, `transactionId>0`; pantalla «Regularización aplicada», `+26,20`, «Reemplaza al PDE estimado #<id>» |
| **Estimado `SETTLED`** | `status='SETTLED'`, `isEstimate=true`, `varianceMode=true`, `settledByLandedCostId=finalId`, `settledById>0`, `settledAt`; mismo `transactionId`; `varianceTotal=0`, `capitalizedTotal=expenseTotalBase=200` |
| **Asiento del final y netos** | 1 asiento `POSTED`: Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; sin Inventario ni gasto; D=C; provisión neta 0 (Cr estimado 200 − Dr final 200); clearing neto 0 (Dr FCP 226,20 − Cr final 226,20) |
| **Recepción y stock intactos** | `GET /purchase-receipts/:id` sigue `CLOSED`, `totalCost`/`unitCost` iguales al estimado; stock `ALM-02` (`qty`/`avgCost`) igual que tras el estimado |
| **Provisiones settled** | `estimates=0, receipts=0, pendingAmountBase=0, settledEstimates=1, settledVarianceBase=26,20`, `provisions=[]`; `settled[0]` con final/estimado, `receiptId`/`receiptCode`, `purchaseInvoiceId=null`, `varianceMode=true`, `estimatedBase=200`, `actualBase=226,20`, `differenceBase=varianceBase=26,20` |
| **F4 API + UI (sólo el final)** | API: `pdeCount=1`, `varianceTotal=26,20`, `expenseTotalBase=226,20`, `capitalizedTotal=200`, `cogsTotal=0`, 1 proyecto y 1 PDE con `receiptId`/`receiptCode` y sin factura; UI `/reports/purchase-imports`: `purchase-import-card-variance` `Bs +26,20`, 1 fila con código, origen `REC-…` y `+26,20` |
| **Clearing/provisiones por UI** | `/reports/landed-cost-clearing`: fila `clearing-report-settled-row-<finalId>` con final, estimado, recepción y `+26,20`; modo variación; `clearing-report-provisions-empty` visible |
| **Regresión de la invocación** | `purchase-import-estimate-ui` (2 tests, variación desde FCP directa; cuenta `.011` intacta), `purchase-import-fase2-ui` (1 test; OC→FRC→recepción→PDE→mapa), `purchase-import-frc-ui` (2 tests; confirmar FRC y «Copiar a → Precio de Entrega») + `auth.setup` |

### 3.4 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1227 no toca backend) | conteo directo, 2026-12-22 |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **192 → 193** (+`purchase-import-estimate-reception-ui.spec.ts`, 2 tests; 192 trackeados + 1 nuevo) | conteo directo; `git -C erp-frontend status --short` |
| Specs Playwright tocados | **1 nuevo** (`purchase-import-estimate-reception-ui.spec.ts`, 1 708 líneas, 68 063 B); `purchase-import-estimate-ui`, `purchase-import-fase2-ui`, `purchase-import-frc-ui` y `auth.setup.ts` **sin cambios** (re-verificados en la invocación) | `git -C erp-frontend status --short`; `git diff --numstat` |
| From-zero (`recorrido-humano-desde-cero.spec.ts`) | **22 tests** (sin cambios: T1227 no lo toca) | conteo directo |
| Run 1 (antecedente, no final; 4 specs + `auth.setup`) | **5 passed · 2 failed · 1 did not run**; 8,5 min; `EXIT=1`; `erp_test` restaurada `2fbea2019519` (230 tablas); T1227 test 1: 400 por línea sin valor (spec); `fase2-ui`: ECONNRESET (entorno); T1227 test 2 no corrida (serial) | `t1227-import-ui-run1.log` / `.json` |
| Run 2 (antecedente, no final; 4 specs + `auth.setup`) | **5 passed · 2 failed · 1 did not run**; 9,8 min; `EXIT=1`; `erp_test` restaurada `27e5da1ed12b` (230 tablas); T1227 test 1: línea en ALM-01 vs cabecera ALM-02 (spec); `purchase-import-estimate-ui` test 2: `clearing-report-provisions-empty` ausente (colateral del estimado pendiente); T1227 test 2 no corrido (serial) | `t1227-import-ui-run2.log` / `.json` |
| Run 3 (final; 4 specs + `auth.setup`) | **8/8 PASS**; 7,8 min; `EXIT=0`; `erp_test` restaurada `3faac274c4b7` (230 tablas); por spec: T1227 2/2 (8 249 · 5 723 ms), `purchase-import-estimate-ui` 2/2 (4 675 · 6 615 ms), `fase2-ui` 1/1 (9 644 ms), `frc-ui` 2/2 (4 078 · 4 638 ms) + `auth.setup` (11 642 ms); 0 timeouts transitorios | `t1227-import-ui-run3.log` / `.json` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1227-agents-figures.log` |
| Planes actualizados | T1226, T1225, T1224, T1223, T1222 y T1221 («Actualización T1227»); este plan | este repo |

### 3.5 Gates de la documentación T1227

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4359 ficheros (raíz 377 + backend-erp 1774 + erp-frontend 2208) medido con el FE T1227 aún sin commitear; con el FE `50eadbf9` ya en árbol la medida posterior es **4360** (erp-frontend 2209) y el plan T1227 sigue sin trackear; R1 **0**; R2 **24**, las 24 cubiertas por declaración (0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1227-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **10 entradas**: plan T1227 (completo), fila T1227 de `AUDIT.md`, añadidos de CHANGELOG #150, spec nuevo (completo), y añadidos de T1226/T1225/T1224/T1223/T1222/T1221 | `docs-t1227-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `VEREDICTO: VERDE` | `docs-t1227-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs y CHANGELOG) | `docs-t1227-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`) | `docs-t1227-typecheck-e2e.log` |

**Todos los gates de la redacción en verde** (encoding + R1/R2 + `audit:agents-figures` 30/30 +
`git diff --check` + `typecheck:e2e`). Los del agente `t1227-import-ui` (FE), en §3.6.

### 3.6 Gates del agente `t1227-import-ui` (FE; medidos por la redacción sobre la versión final y reporte al root)

| Gate | Resultado |
|---|---|
| `prettier --check e2e/purchase-import-estimate-reception-ui.spec.ts` | **exit 0** — «All matched files use Prettier code style!» (medido por la redacción sobre la versión final, 1 708 líneas) |
| `npm run typecheck:e2e` | **exit 0**, 0 errores |
| `node scripts/audit-e2e-conditional.mjs` | **exit 0** — **58** hallazgos en `e2e/`: R1 **17** (15 de entorno/proyecto, 2 marcados, 0 sin justificar), R2 **41** (41 marcadas, 0 sin justificar); **0 nuevos** en el spec nuevo (58 = misma cifra que T1226) |
| `npm run audit:fixtures:check` | **exit 0** — verde, sin regresiones |
| `npm run audit:tenant-day:check` | **exit 0** — autoprueba 27/27; `OK — sin regresiones (base: total=0 S1=17 S2=2 · actual: total=0 S1=17 S2=2)` |
| `npm run audit:ci` | **EXIT 0** (76,2 s; reporte de `t1221-playwright`/`t1227-import-ui` al root; `t1227-audit-ci-final.log`) |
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

> **Actualización T1229 (2026-12-22) — ver [`certificacion-integral-t1229.md`](certificacion-integral-t1229.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1229 cierra o mueve:
> **captura de los COSTOS ESTIMADOS en la ORDEN DE COMPRA por UI (manual + «Agregar costos
> sugeridos» con plantillas `FIXED` 125,50 y `PERCENT_VALUE` 2,5) y su propagación OC → recepción
> from-order (completa 10/10) → devengo → OC `CLOSED` automática — CERRADO en spec nuevo**:
> `e2e/purchase-order-estimated-costs-ui.spec.ts` (nuevo; 1 623 líneas, 65 039 B; **2 tests
> seriales**; tenant default seed; **Playwright 194 → 195 specs**). **Setup API:** proyecto
> `IMP-T1229-*`; **2 tipos de gasto** con gasto `6.1.2.01.012` + clearing `1.1.3.02.001` + provisión
> `2.1.4.01.001` + variación `6.1.2.01.013` (y cuenta de inventario `1.1.3.01.001`): `T1229-FIJO-*`
> «Flete fijo T1229 …» (`FIXED` 125,50, `ROW_TOTAL`) y `T1229-PCT-*` «Seguro porcentual T1229 …»
> (`PERCENT_VALUE` 2,5, `QUANTITY`; el código del FIJO ordena antes que el del %). **Tramo 1 — OC
> manual por UI:** `/purchase-orders/new?manual=1` («Nueva Orden Manual»), proveedor `PROV-00001`,
> almacén `ALM-01`, `ART-00002` × 10 a 100 → **Subtotal (sin IVA) 870,00** (IVA 130,00; total
> 1.000,00), proyecto `IMP-T1229-*` en «Otros datos»; «Cabecera» → **«Costos estimados de
> importación»** (`po-estimated-costs`; ayuda «Planificación: no contabiliza ni valoriza stock») →
> **«Agregar costos sugeridos»** agrega **2 líneas editables** en orden de código: FIJO 125,50 ·
> `ROW_TOTAL` y PCT **21,75** (2,5 % × 870) · `QUANTITY`; total estimado **147,25 BOB**; el segundo
> intento queda **deshabilitado** con «Los tipos con plantilla ya están agregados.» y **no duplica**
> (siguen 2 filas); «Crear Orden» + «Sí, registrar» → `POST /purchase-orders/manual` **201**; popup
> → ficha `/purchase-orders/:id` (Abierta; 2 líneas guardadas; total 147,25) y listado (búsqueda
> por código: proveedor + «Abierta»); API: `OPEN`, `projectId`, `subtotal=870`, `tax=130`,
> `total=1000`, `estimatedCosts` en orden (`lineNum` 0-based: 0/1; la UI no lo envía) con
> tipo/descripción/importe/`amountBase`/moneda/TC/reparto y `expenseType` (código, nombre,
> `accrualAccountId`), **sin PDE ni asiento ni provisión**. **Tramo 2 — propagación a la recepción
> from-order y devengo (recepción completa 10/10):** ficha de la OC → «Copiar a → Recepción de
> compra» → `/purchase-receipts/new?orderId=…` («Nueva Recepción»): hereda el proyecto y **los 2
> estimados del pedido** (total 147,25) como líneas editables; en «Detalle» la línea del pedido
> (ART-00002) llega con la cantidad pendiente **10** y se recibe **completa (10/10)**; «Crear
> Recepción» + «Sí, crear» → `POST /purchase-receipts/from-order/:orderId` **201** → `CLOSED`;
> ficha con estimados en **sólo lectura**; API: recepción `CLOSED`, `purchaseOrderId=OC`, `projectId`,
> `estimatedCosts` de la recepción (2 líneas, cuentas del tipo), `items` **10 u** (subtotal **870**,
> IVA **130**, total **1.000**) y `totalCost` = **1.017,25** (`870 + 147,25`; `unitCost` = 101,725);
> **PDE estimado** `APPLIED`/`isEstimate`/`varianceMode`, `varianceTotal=0`,
> `expenseTotalBase=capitalizedTotal=147,25`, `cogsTotal=0`, `purchaseReceiptId=recepción`,
> `purchaseInvoiceId=null`, `projectId`; 2 gastos a la **provisión `.001`** con snapshot de
> variación `.013` y reparto `ROW_TOTAL`/`QUANTITY`; ítem `allocatedAmount=allocatedToInventory=147,25`,
> `allocatedToCogs=0`; asiento **Dr Inventario 147,25 / Cr Provisión 147,25** (sin
> gasto/variación/clearing); provisiones pendientes (`estimates=1, receipts=1,
> pendingAmountBase=147,25`, `receiptId`, `varianceMode`, `lines` con los 2 tipos y la provisión);
> **F4 lo excluye** (`pdeCount=0`, `expenseTotalBase=0`, `varianceTotal=0`); **con la recepción
> completa la OC se cierra automáticamente**: API `status='CLOSED'` (`estimatedCosts` intactos) y
> ficha recargada «Cerrada», no editable, **sin «Confirmar»** y con los estimados en sólo lectura
> (125,50 «Por valor de la línea»; 21,75 «Por cantidad»; total 147,25). **Hallazgo (no defecto):**
> «Confirmar» sólo aplica a una OC `OPEN` sin recepción (`canConfirm` exige `OPEN`;
> `canCopyToReceipt` también; en run3 con recepción parcial 4/10 la OC quedaba `OPEN` y no editable
> pero la ficha tampoco ofreció «Confirmar»): la confirmación por UI no se cubre y se afirma el
> auto-cierre real. **Run 4 (final; 4 specs + `auth.setup`, 9 tests): 9/9 PASS** (429,5 s / 7,2 min; `9 passed (7.1m)`; `EXIT=0`; `erp_test` restaurada `c72530115390`, 230 tablas; tenant E2E 389 `e2e-comercial`; 0 timeouts transitorios; `auth.setup` 8 723 ms; T1229 **2/2** [7 479 · 5 945 ms], `landed-cost-ui` 2/2 [7 046 · 2 359 ms], `purchase-import-estimate-reception-ui` 2/2 [6 855 · 6 330 ms], `purchase-import-estimate-ui` 2/2 [3 748 · 6 301 ms]): `IMP-T1229-ZMR3LE`/132, tipos `T1229-FIJO-ZMR3LE`/307 y `T1229-PCT-ZMR3LE`/308; OC `PO-1`/482 `OPEN` → `REC-3`/920 `CLOSED` (10/10; `totalCost` 1.017,25; `unitCost`≈101,725) → `PDE-6`/583 `APPLIED` (gastos a provisión `.001` + snapshot `.013`; Dr Inv 147,25 / Cr Provisión 147,25; provisiones 1/147,25; F4 `pdeCount=0`) → OC `PO-1` `CLOSED` automáticamente (ficha «Cerrada», no editable, sin «Confirmar»; estimados intactos). **Antecedentes (no finales):** run 1 (7 passed · 1 failed · 1 skipped; `lineNum` [1,2] vs [0,1]; spec, no producto), run 2 (8 passed · 1 failed; «Confirmar» ausente tras 10/10; auto-cierre), run 3 (8 passed · 1 failed; «Confirmar» ausente también con parcial 4/10). **Sin cambios de producto**: BE
> `d1b3e5c5`; **on-prem b.50/b.51** sin re-despliegue (verificado T1225); **Railway diferido**;
> hashes FE `20b8d1ca`, raíz `04f8b5f`; **cierre verificado (root):**
> pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `04f8b5f`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**.; `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

> **Actualización T1228 (2026-12-22) — ver [`certificacion-integral-t1228.md`](certificacion-integral-t1228.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1228 cierra o mueve:
> **configuración del TIPO de gasto de importación por UI + su uso en un estimado y su regularización
> en variación (T1216/T1217) — CERRADO en spec nuevo**: `e2e/landed-cost-types-estimate-ui.spec.ts`
> (nuevo; 1 890 líneas, 75 455 B; **3 tests seriales**; tenant default seed; **Playwright
> 193 → 194 specs**). **Por UI:** `/landed-cost-types/new` con gasto `6.1.2.01.012` + clearing
> `1.1.3.02.001` + provisión `2.1.4.01.001` + variación `6.1.2.01.013` + `ROW_TOTAL` + plantilla
> `FIXED` 125,50; validación cruzada visible (clearing = gasto ⇒ error «La cuenta de
> tránsito/clearing no puede ser la misma que la cuenta de gasto.» + «Crear» off; corregir ⇒ ok);
> `POST` 201; listado (cuatro cuentas, `Importe fijo: 125.50`, «Por valor de la línea», «Activo»);
> ficha `?view=1` en sólo lectura; edición por UI desde «⋮ → Editar» (nombre, descripción, variación
> `.013 → .014`, plantilla `PERCENT_VALUE` 2,5) → `PATCH` 200 + `GET`/listado con gasto/clearing/
> provisión/reparto/código intactos. **Estimado `APPLIED` con ese tipo:** FCP directa (API: 10 ×
> `ART-00002` a 100 en `ALM-02`, `isReserve N`, proyecto `IMP-T1228-*`) → «Copiar a → Precio de
> Entrega» → gasto manual 200 con el tipo de UI → «Aplicar estimado» directo (`POST /landed-costs`
> 201 + `…/apply-estimate` 201) → `APPLIED`/`isEstimate`/`varianceMode`, gasto a provisión `.001` con
> snapshot de variación editada `.014`, asiento **Dr Inventario 200 / Cr Provisión 200**, provisiones
> `estimates=1, receipts=0`, F4 excluye (`pdeCount=0`). **Regularización:** FCP real 260 (neto 226,20)
> ruteada a clearing → segunda copia → auto-carga de 1 gasto → tipo de UI → borrador → «Aplicar
> costeo» → `varianceTotal` 26,20, estimado `SETTLED`, asiento **Dr Provisión 200 + Dr Variación
> 26,20 (`.014`, no `.013`) / Cr Clearing 226,20**, provisión/clearing netos 0, F4 API+UI
> (`pdeCount=1`, `Bs +26,20`, origen FCP directa) y clearing UI (fila settled, modo variación,
> `provisions-empty`). Cuentas `.012`+clearing `.001` (no la `.011` de T1225/`landed-cost-ui`);
> `afterAll` anula el estimado por API si quedara `APPLIED` por fallo. **Run 2 (final; 4 specs +
> `auth.setup`, 10 tests): 10/10 PASS** (609,4 s / 10,2 min; `10 passed (10.1m)`; `EXIT=0`; `erp_test`
> restaurada `e45a9a12805a`, 230 tablas; tenant E2E 385 `e2e-comercial`; 0 timeouts transitorios;
> T1228 3/3 [8 518 · 4 206 · 6 151 ms] + `landed-cost-ui` 2/2 + `purchase-import-estimate-reception-ui`
> 2/2 + `purchase-import-estimate-ui` 2/2 + `auth.setup`): tipo `T1228-UI-ZIKFL1`/304 → `PDE-1`/578
> `APPLIED` → FCP real `FCP-2`/832 (neto 226,20 → clearing) → `PDE-2`/579 `APPLIED` (`varianceTotal`
> 26,20; estimado `PDE-1`/578 `SETTLED`; asiento Dr Provisión 200 + Dr Variación 26,20 (`.014`) / Cr
> Clearing 226,20; netos 0; F4 `pdeCount=1`; clearing UI OK). **Antecedente (no final):** **run 1** —
> **9 passed · 1 failed** (T1228 test 3: `finalExpense.varianceAccountId` esperado 286, recibido 0 —
> aserción del spec sobre un snapshot que sólo se persiste en el estimado; **spec, no producto**,
> corregida; 11,2 min; `EXIT=1`; `erp_test` restaurada `5412e635ce8b`, 230 tablas; tenant E2E 384
> `e2e-comercial`). **Ficha `?view=1` sin botón «Editar»** (la edición va por «⋮ → Editar» del
> listado): observación de UX, no defecto. **Sin cambios de producto**: BE `d1b3e5c5`; **on-prem
> b.50/b.51** sin re-despliegue (verificado T1225); **Railway diferido**; hashes FE
> `53457073`, raíz `cfc6226`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `cfc6226`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**.
> `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**; `date-class-apariciones`
> **1768**; `audit:agents-figures` **30/30**.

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

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run 3 (final) combinado de los 4 specs — CERRADO: 8/8 PASS.** Run 3 (`t1227-import-ui-run3.log`
   / `.json`; invocación `node node_modules\@playwright\test\cli.js test
   e2e/purchase-import-estimate-reception-ui.spec.ts e2e/purchase-import-estimate-ui.spec.ts
   e2e/purchase-import-fase2-ui.spec.ts e2e/purchase-import-frc-ui.spec.ts --project=chromium
   --workers=1 --reporter=line,json`; Node **24.21.0**; inicio **21:05:46**, fin **21:13:36** local;
   **471,5 s / 7,8 min**; `8 passed (7.8m)`; `EXIT=0`; `erp_test` restaurada **`3faac274c4b7`** en
   230 tablas; tenant E2E 383 `e2e-comercial`; 0 timeouts transitorios): **8/8 PASS** — `auth.setup`
   + `purchase-import-estimate-reception-ui` **2/2** (8 249 · 5 723 ms), `purchase-import-estimate-ui`
   **2/2** (4 675 · 6 615 ms), `purchase-import-fase2-ui` **1/1** (9 644 ms), `purchase-import-frc-ui`
   **2/2** (4 078 · 4 638 ms). **T1227 CERRADO:** `REC-1`/918 → `PDE-1`/578 `APPLIED` (Dr Inventario
   200 / Cr Provisión 200; `totalCost` 1.070,00, `avgCost` 107,00, stock 0→10; provisiones 1/200; F4
   0) → FCP real `FCP-1`/831 → `PDE-2`/579 `APPLIED` (`varianceTotal` 26,20; estimado `PDE-1`/578
   `SETTLED`; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing
   netos 0; F4 `pdeCount=1`; clearing UI OK). **Antecedentes (no finales; detalle en §3.2):** **run 1**
   (`t1227-import-ui-run1.log`/`.json`; 20:42:50→20:51:23; 8,5 min; `EXIT=1`; `erp_test` restaurada
   `2fbea2019519`, 230 tablas; tenant E2E 381 `e2e-comercial`): 5 passed · 2 failed · 1 did not run —
   T1227 test 1: `POST /purchase-receipts/manual` 400 por línea con valor 0 y `ROW_TOTAL` sin base
   (**spec, no producto**; corregido capturando `Precio Unit.` 100); `purchase-import-fase2-ui`:
   `ECONNRESET` en `GET /document-flow/…/graph` (**hipo de conexión PG del entorno**; 8 `prisma:error`
   y 4 respuestas 500 transitorias); T1227 test 2 no corrida por serial. **run 2**
   (`t1227-import-ui-run2.log`/`.json`; 20:54:38→21:04:27; 9,8 min; `EXIT=1`; `erp_test` restaurada
   `27e5da1ed12b`, 230 tablas; tenant E2E 382 `e2e-comercial`): 5 passed · 2 failed · 1 did not run —
   T1227 test 1: `receiptItem.warehouseId` 1 en vez de 2 (la **línea** nació en `ALM-01`; la cabecera
   `ALM-02` no pisa una línea con almacén ya asignado; **spec, no producto**; corregido eligiendo
   `ALM-02` en el selector de la fila); `purchase-import-estimate-ui` test 2:
   `clearing-report-provisions-empty` ausente (**colateral** del estimado pendiente que dejó T1227
   test 1); T1227 test 2 no corrido por serial. La versión final del spec es 1 708 líneas / 68 063 B
   (incluye la limpieza defensiva `afterAll` con `cancel` del estimado si quedó `APPLIED`).
2. **Hashes y cierre — CERRADOS por root:** FE `50eadbf9`; raíz `898d6fc`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `898d6fc`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **T1216 — límites de la cobertura T1227:** el recorrido cubre la **recepción manual** con costos
   estimados y su regularización en variación, con **setup API** de proyecto, tipo (gasto + clearing
   + provisión + variación) y FCP real. **No** cubre: que la recepción nazca de **FRC/OC** (el
   scaffold FRC→recepción y recepción→PDE sin estimados está en `purchase-import-frc-ui` /
   `purchase-import-fase2-ui`), **captura de estimados en el Pedido de Compra** ni «Agregar costos
   sugeridos»/plantillas (Karma), **modo estándar** (estimado `CANCELLED` en vez de `SETTLED`),
   **rechazos 400** (tipo sin provisión/inactivo, importe ≤ 0 — E2E backend), **configuración del
   tipo por UI** ni la **anulación/reversa** (E2E backend).
6. **M21 (T1226) — límites que siguen:** el bloque from-zero cubre variación desde FCP directa con
   setup API; siguen sin UI la configuración del tipo (gasto + provisión + variación), la captura de
   estimados en FRC/PO, la recepción estimada en el from-zero, el modo estándar, los rechazos 400 y
   la anulación del PDE final.
7. **M20/M19/M18 (T1223/T1224) — límites:** siguen como estaban — NC de factura ya cobrada, NC de
   reserva (FRV), devolución física, aplicación del saldo a favor; cierre de la gestión real 2026
   con saldos de resultados.
8. **Comisiones por UI:** siguen los límites de T1223 (anulación/reverso de `POSTED` desde la UI,
   `accrue`, tramos por UI); no se tocó en T1227.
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

**Hallazgos T1227 (a tener en cuenta al seguir):**

- **(a) El hueco era real y de UI, no de producto:** la recepción con `estimatedCosts` ya funcionaba
  en backend y Karma; faltaba el recorrido Playwright. El spec nuevo lo cubre sin tocar producto:
  BE `d1b3e5c5`, FE sólo spec.
- **(b) El ruteo por clearing (T1212) cambia el asiento del real:** con un tipo que lleva
  `clearingAccountId`, la FCP real de gasto **debita clearing** (no gasto) y `project-expenses`
  publica `accountId=clearing`/`accountSource='JOURNAL'`; la auto-carga precarga clearing y el PDE
  final lo acredita: Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20. En **nuestros**
  documentos el neto de provisión es 0 (Cr estimado 200 − Dr final 200) y el de clearing es 0 (Dr FCP
  226,20 − Cr final 226,20).
- **(c) Cuenta `.012` para no mover el ruteo de `purchase-import-estimate-ui`:** el nuevo tipo usa
  gasto `6.1.2.01.012` (no `.011`) y clearing `1.1.3.02.001`; el spec de T1225 sigue verde en la
  misma invocación.
- **(d) El estimado nace en la misma transacción de la recepción manual y se auto-settlea:**
  `APPLIED`/`isEstimate` con asiento Dr Inventario 200 / Cr Provisión 200; `capitalizedTotal=200`,
  `cogsTotal=0`; provisiones `estimates=1, receipts=1`; F4 lo excluye (`pdeCount=0`); tras «Aplicar
  costeo» el estimado queda `SETTLED` conservando asiento y `transactionId`, y F4 cuenta sólo el
  final (`pdeCount=1`, `varianceTotal=26,20`).
- **(e) El inventario se capitaliza en el estimado y la variación no lo toca:** `totalCost =
  costoCompra + 200`, `unitCost = totalCost / 10`, `avgCost` ponderado; tras la regularización, la
  recepción y el stock (`qty`/`avgCost`) no cambian y el asiento final no toca Inventario.
- **(f) El detalle de la recepción queda en sólo lectura:** `receipt-estimated-readonly` visible,
  total `200,00 BOB`, `receipt-estimated-add` ya no existe.
- **(g) Documental:** `AGENTS.md` y las declaraciones **no cambian** (`date-class-apariciones`
  1768; `audit:agents-figures` 30/30); Playwright pasa de **192 a 193 specs**; from-zero sigue en
  **22 tests**; este plan y CHANGELOG FE #150 son nuevos.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1227-import-ui-run1.log` / `.json` | **Run 1 (antecedente, no final; 4 specs + `auth.setup`)**: **5 passed · 2 failed · 1 did not run**; 8,5 min; `EXIT=1`; `erp_test` restaurada `2fbea2019519` (230 tablas); T1227 test 1: 400 por línea sin valor (`ROW_TOTAL` sin base; spec); `fase2-ui`: `ECONNRESET` (hipo PG del entorno); T1227 test 2 no corrida (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1227-import-ui-run2.log` / `.json` | **Run 2 (antecedente, no final; 4 specs + `auth.setup`)**: **5 passed · 2 failed · 1 did not run**; 9,8 min; `EXIT=1`; `erp_test` restaurada `27e5da1ed12b` (230 tablas); T1227 test 1: `receiptItem.warehouseId` 1 en vez de 2 (línea en ALM-01; spec, corregido eligiendo ALM-02 en la fila); `purchase-import-estimate-ui` test 2: `clearing-report-provisions-empty` ausente (colateral del estimado pendiente); T1227 test 2 no corrido (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1227-import-ui-run3.log` / `.json` | **Run 3 (final; 4 specs + `auth.setup`)**: **8/8 PASS** (7,8 min; `EXIT=0`; `erp_test` restaurada `3faac274c4b7`, 230 tablas; tenant E2E 383 `e2e-comercial`; sin timeouts transitorios); T1227: `REC-1`/918 → `PDE-1`/578 `APPLIED`, `totalCost` 1.070,00, `avgCost` 107,00, stock 0→10, provisiones 1/200, F4 0; `FCP-1`/831 → `PDE-2`/579 `APPLIED` (`varianceTotal` 26,20, estimado `PDE-1`/578 `SETTLED`, asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20, provisión y clearing netos 0, F4 `pdeCount=1`, clearing UI OK) (§3.1) |
| `erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts` (nuevo; 1 708 líneas, 68 063 B, 2 tests) | Spec nuevo: recepción manual 100% UI con estimados → PDE estimado APPLIED; FCP real (clearing) → «Copiar a → Precio de Entrega» → borrador → «Aplicar costeo» → SETTLED/variación 26,20 → F4/clearing (§2.1) |
| `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` (1 231 líneas, 2 tests) | Regresión de la invocación: variación desde FCP directa (T1225; cuenta `.011`); sin cambios |
| `erp-frontend/e2e/purchase-import-fase2-ui.spec.ts` (411 líneas, 1 test) | Regresión: OC → FRC → recepción → PDE (auto-carga) → mapa de trazabilidad; sin cambios |
| `erp-frontend/e2e/purchase-import-frc-ui.spec.ts` (275 líneas, 2 tests) | Regresión: confirmar FRC y «Copiar a → Precio de Entrega»; sin cambios |
| `AUDIT.md` (fila T1227) y `erp-frontend/CHANGELOG.md` (#150) | Ledger y CHANGELOG de la ronda |
| `docs/plans/certificacion-integral-t1226.md`, T1225, T1224, T1223, T1222, T1221 | Planes actualizados con bloque «Actualización T1227» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1227 (22 tests; sin cambios) |
| `docs-t1227-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures` 30/30, `git diff --check`, `typecheck:e2e` |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1227-*` y `%TEMP%\docs-t1227-*`; no
hay `e2e-cert-retain.config.ts` en el árbol (los runs usan el arnés normal); **no se commitea ningún
temporal**.

---

## 6. Límites honestos

- **BE sin cambios; FE sólo spec + CHANGELOG:** T1227 añade
  `e2e/purchase-import-estimate-reception-ui.spec.ts` (1 708 líneas, 2 tests) y **ninguna línea de
  producto**. `backend-erp` queda en `d1b3e5c5`; `erp-frontend` no toca `src/`. **On-prem** queda en
  **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**.
- **Cobertura nueva = recepción manual con costos estimados y regularización en variación desde la
  recepción**, con setup API de proyecto, tipo (gasto + clearing + provisión + variación) y FCP real
  de gasto; **no** cubre: recepción nacida de FRC/OC (scaffold en `purchase-import-frc-ui` /
  `purchase-import-fase2-ui`), captura de estimados en el PO ni «Agregar costos sugeridos», modo
  estándar, rechazos 400, configuración del tipo por UI ni anulaciones/reversas.
- **Almacén de la línea (hallazgo de UX, no producto):** en la recepción manual la cabecera **no
  pisa** una línea que ya nació con almacén por defecto (`ALM-01`): la fila tiene su propio selector
  de Almacén y es el que manda. Con la cabecera en `ALM-02` y la fila en `ALM-01` la recepción queda
  con la cabecera en `ALM-02` pero la línea en `ALM-01` (run 2, `spec:975`: `warehouseId` 1 en vez
  de 2); el spec elige `ALM-02` en el selector de la **fila** para que recepción y estimado queden
  íntegros en `ALM-02`. La causa medida es `propagateWarehouseToLines`
  (`commercial-document-form.base.ts:1497-1512`; `_lastPropagatedWarehouseId` arranca `null`, L110)
  y el payload `items[].warehouseId = l.get('warehouseId')?.value ?? manualHeaderWh`
  (`purchase-receipts-form.component.ts:3213`). No se toca producto; queda como hallazgo de UX.
- **Limpieza defensiva en `afterAll`:** si el spec falla con el estimado aún `APPLIED`, se cancela
  (`POST /landed-costs/:id/cancel`) para no dejar una provisión abierta que ensucie los specs
  siguientes de la misma invocación (p. ej. `clearing-report-provisions-empty` de
  `purchase-import-estimate-ui`); en una corrida verde no hace nada. Run 2 lo demostró: el fallo del
  test 1 de T1227 dejó pendiente la provisión y `purchase-import-estimate-ui` test 2 cayó por
  colateral; `purchase-import-estimate-ui` no es una regresión independiente.
- **Datos del caso propios de la corrida**: proyecto `IMP-T1227-<stamp>`, tipo `T1227-R-<stamp>`,
  recepción `REC-…`, FCP real `FCP-…`, PDE estimado `PDE-…` y PDE final `PDE-…`; importes:
  `RECEIPT_QTY=10`, `ESTIMATE_AMOUNT=200`, `REAL_EXPENSE_GROSS=260`; `realBase`/`varianceEsperada` se
  leen de la API (esperado: bruto 260 → neto 226,20 → variación 26,20). `afterAll` **no anula** los
  documentos de una corrida verde (el estimado ya está `SETTLED`); sólo si el spec falla a medias
  (estimado aún `APPLIED`) lo **cancela** para no dejar una provisión abierta que ensucie los specs
  siguientes; el arnés de Playwright vuelca y restaura `erp_test`.
- **Run 3 (final; 4 specs + `auth.setup`): 8/8 PASS** (471,5 s / 7,8 min; `8 passed (7.8m)`;
  `EXIT=0`; `erp_test` restaurada `3faac274c4b7` en 230 tablas; tenant E2E 383 `e2e-comercial`; 0
  timeouts transitorios): `auth.setup` + T1227 2/2 (8 249 · 5 723 ms) + `purchase-import-estimate-ui`
  2/2 (4 675 · 6 615 ms) + `fase2-ui` 1/1 (9 644 ms) + `frc-ui` 2/2 (4 078 · 4 638 ms). **Runs 1 y 2**
  quedaron como
  antecedentes con triage (§3.2): **run 1** — **5 passed · 2 failed · 1 did not run** (T1227 test 1:
  400 por `Precio Unit.` sin capturar → línea 0 y `ROW_TOTAL` sin base; **spec, no producto**,
  corregido capturando `Precio Unit.` 100; `purchase-import-fase2-ui`: `ECONNRESET` en `GET
  /document-flow/…/graph`, **hipo de conexión PG del entorno**; T1227 test 2 no corrida por
  serial); 8,5 min; `EXIT=1`; `erp_test` restaurada `2fbea2019519` (230 tablas); tenant E2E 381
  `e2e-comercial`. **run 2** — **5 passed · 2 failed · 1 did not run** (T1227 test 1:
  `receiptItem.warehouseId` 1 en vez de 2 — la **línea** nació en `ALM-01` y la cabecera `ALM-02`
  no pisa una línea con almacén ya asignado; **spec, no producto**, corregido eligiendo `ALM-02`
  en el selector de la fila; `purchase-import-estimate-ui` test 2: `clearing-report-provisions-empty`
  ausente, **colateral** del estimado pendiente que dejó T1227 test 1; T1227 test 2 no corrido por
  serial); 9,8 min; `EXIT=1`; `erp_test` restaurada `27e5da1ed12b` (230 tablas); tenant E2E 382
  `e2e-comercial`.
- **Karma / pre-push / suites completas:** no corridos por esta redacción (el run es Playwright; el
  pre-push y `ci:local` los corre el root). No hay cambio de `src/` que exija Karma nueva.
- **Huecos previos que siguen abiertos:** captura de estimados en FRC/PO por UI, configuración del
  tipo por UI, modo estándar, rechazos 400 y anulación del PDE final (E2E backend); T05–T11 NA en
  from-zero; inmutabilidad criptográfica no existe; `erp_db` con drift (no es base de certificación);
  `audit:line-accounts` y `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios). `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1227-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_RECEPTION_UI`~~ | **RESUELTO** en cabecera/§0/§3.1/§3.4/§4/§5/§6/§7 | **Run 3 (final; 4 specs + `auth.setup`, 8 tests): 8/8 PASS** (471,5 s / 7,8 min; `8 passed (7.8m)`; `EXIT=0`; `erp_test` restaurada `3faac274c4b7`, 230 tablas; tenant E2E 383 `e2e-comercial`; 0 timeouts transitorios; por spec: T1227 2/2 [8 249 · 5 723 ms], `purchase-import-estimate-ui` 2/2 [4 675 · 6 615 ms], `fase2-ui` 1/1 [9 644 ms], `frc-ui` 2/2 [4 078 · 4 638 ms] + `auth.setup` [11 642 ms]); `t1227-import-ui-run3.log`/`.json`; `REC-1`/918 → `PDE-1`/578 `APPLIED` → `PDE-2`/579 `APPLIED` (`varianceTotal` 26,20; estimado `PDE-1`/578 `SETTLED`); runs 1 y 2 como antecedentes en §3.2 |
| `50eadbf9` | cabecera, §2.3, §4, §7 | **Puesto**: commit de `erp-frontend` T1227 (spec nuevo + CHANGELOG #150; origin) |
| `898d6fc` | cabecera, §2.3, §4, §7 | **Puesto**: commit raíz T1227 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §2.3, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `898d6fc`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**. |
| `d1b3e5c5` | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222–T1227; origin = deploy) |
| on-prem b.50/b.51 | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: sin cambios de producto → sin re-despliegue (verificado en T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos) |
| Placeholder de la redacción | este plan | `docs-t1227` (task-160): creó este plan, actualizó T1226/T1225/T1224/T1223/T1222/T1221, `AUDIT.md` y CHANGELOG FE #150; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** `docs-t1227` (task-160) creó este plan, añadió «Actualización T1227» en
T1226/T1225/T1224/T1223/T1222/T1221, la fila T1227 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y la entrada **#150** de `erp-frontend/CHANGELOG.md`; **no tocó** producto, tests ni
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. El **run 3 (final)** cerró T1227 con **8/8
PASS** (471,5 s / 7,8 min; `EXIT=0`; `erp_test` restaurada `3faac274c4b7` en 230 tablas; tenant E2E
383 `e2e-comercial`; `REC-1`/918 → `PDE-1`/578 `APPLIED` → `PDE-2`/579 `APPLIED`; `varianceTotal`
26,20; estimado `PDE-1`/578 `SETTLED`); detalle en §3.1. Los runs 1 y 2 quedaron documentados como
antecedentes con su triage en §3.2. Cerrados por el root: FE `50eadbf9`, raíz `898d6fc`, cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `898d6fc`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**.
