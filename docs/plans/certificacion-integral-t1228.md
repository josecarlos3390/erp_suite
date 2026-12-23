# T1228 — Certificación integral: Playwright del TIPO DE GASTO DE IMPORTACIÓN por UI (gasto + clearing + provisión + variación + plantilla de estimado) y su uso en un costeo estimado + variación (T1216/T1217) — nuevo `landed-cost-types-estimate-ui` (3 tests); sin cambios de producto; BE `d1b3e5c5`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1228` (task-162) ·
> **Estado: CERRADO por el root.** **Base:**
> raíz `ef59167` (cierre T1227); `backend-erp` `d1b3e5c5`; `erp-frontend` `50eadbf9` (cierre T1227).
> **Hashes T1228:** BE `d1b3e5c5` (sin cambios) · FE `53457073` · raíz `cfc6226`.
> **Run 2 (final; 4 specs + `auth.setup`, 10 tests): 10/10 PASS** (609,4 s / 10,2 min;
> `10 passed (10.1m)`; `EXIT=0`; `erp_test` restaurada **`e45a9a12805a`** en 230 tablas; tenant E2E
> 385 `e2e-comercial`; sin timeouts transitorios): `auth.setup` 10 923 ms;
> `landed-cost-types-estimate-ui` **3/3** (8 518 · 4 206 · 6 151 ms), `landed-cost-ui` **2/2**
> (6 986 · 3 003 ms), `purchase-import-estimate-reception-ui` **2/2** (8 088 · 5 641 ms),
> `purchase-import-estimate-ui` **2/2** (4 526 · 6 332 ms). **T1228 CERRADO:** tipo
> `T1228-UI-ZIKFL1`/304 por UI (`FIXED` 125,50 → variación `.014` + `PERCENT_VALUE` 2,5, validación
> cruzada OK) → `PDE-1`/578 `APPLIED` (Dr Inventario 200 / Cr Provisión 200, provisión `.001`,
> snapshot `.014`, provisiones 1/200, F4 `pdeCount=0`) → FCP real `FCP-2`/832 (neto 226,20 →
> clearing) → `PDE-2`/579 `APPLIED` (`varianceTotal` 26,20; estimado `PDE-1`/578 `SETTLED`; asiento
> Dr Provisión 200 + Dr Variación 26,20 (`.014`) / Cr Clearing 226,20; provisión y clearing netos 0;
> F4 `pdeCount=1`; clearing UI OK).
> **Antecedentes (no finales):** **run 1** — **9 passed · 1 failed** (T1228 test 3:
> `finalExpense.varianceAccountId` esperado 286, recibido 0 — aserción del spec sobre un snapshot que
> sólo se persiste en el estimado; **spec, no producto**, corregida en la versión para run 2; 11,2
> min; `EXIT=1`; `erp_test` restaurada `5412e635ce8b` en 230 tablas; tenant E2E 384 `e2e-comercial`;
> detalle en §3.2).
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario.
> **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `cfc6226`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1227.md`](certificacion-integral-t1227.md)
> §4 (P1 #5 y #6). T1225 cubrió la variación desde FCP directa, T1226 la llevó al from-zero (M21) y
> T1227 la recepción con estimados; las tres configuraban el **tipo de gasto por API**
> (`accountId` + `clearingAccountId` + `accrualAccountId` + `varianceAccountId`). El único tipo
> creado por UI era el de `landed-cost-ui`, **sólo con cuenta de gasto** (`6.1.2.01.011`, reparto
> `QUANTITY`, y se borra al final). T1228 agrega
> [`erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts`](../../erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts)
> (**nuevo**, 1 890 líneas, 75 455 B, **3 tests seriales**) sobre el **tenant default seed**, con
> **setup API propio** (proyecto `IMP-T1228-<stamp>`; FCP directa de mercadería `isReserve='N'` —
> 10 × `ART-00002` a 100 en `ALM-02` transitorio — como origen del PDE; FCP real de gasto 260 →
> neto 226,20 en el test 3) y recorre **por interfaz**:
>
> 1. **Tipo de gasto por UI — alta, listado, ficha y edición.** `/landed-cost-types/new` →
>    «Nuevo Tipo de Gasto de Importación»: código `T1228-UI-<stamp>`, nombre, descripción, cuenta de
>    gasto **`6.1.2.01.012`** (no la `.011` de `landed-cost-ui`/T1225), criterio **`ROW_TOTAL`**,
>    cuenta de tránsito/clearing **`1.1.3.02.001`**, cuenta de provisión **`2.1.4.01.001`**
>    (LIABILITY) y cuenta de variación **`6.1.2.01.013`**, plantilla de costo estimado
>    **`FIXED` 125,50**. **Validación cruzada visible**: con clearing = gasto aparece el error «La
>    cuenta de tránsito/clearing no puede ser la misma que la cuenta de gasto.» y **«Crear» queda
>    deshabilitado**; al corregir a `.001` el error desaparece y el botón se habilita. «Crear» →
>    `POST /landed-cost-types` **201** (cuentas, plantilla, reparto, `ACTIVE`, `isSystem=false`).
>    **Listado** (`/landed-cost-types`): la fila filtrada muestra las cuatro cuentas,
>    `Importe fijo: 125.50`, «Por valor de la línea» y «Activo». **Ficha** (`?view=1`): sólo lectura
>    (campos `disabled`, sin «Guardar cambios»). **Edición por UI** desde el menú de la fila
>    («⋮ → Editar», `/landed-cost-types/:id`): nombre, descripción, **variación `.013 → .014`** y
>    plantilla **`PERCENT_VALUE` 2,5** → `PATCH /landed-cost-types/:id` **200**; listado y
>    `GET /landed-cost-types/:id` confirman el cambio y que gasto/clearing/provisión/reparto/código
>    siguen intactos.
> 2. **El tipo (ya editado: variación `.014`) se usa en un estimado.** FCP directa (API) →
>    «Copiar a → Precio de Entrega» → `/landed-costs/new?invoiceId=…`: origen FCP, proyecto heredado;
>    «Detalle» sin gastos pendientes; «+ Agregar gasto» con el **tipo creado por UI** (propone su
>    cuenta de gasto `.012`), descripción e importe **200** → **«Aplicar estimado» directo** sobre el
>    PDE nuevo (`POST /landed-costs` 201 + `POST /landed-costs/:id/apply-estimate` 201, sin navegar):
>    PDE **`APPLIED`/`isEstimate`/`varianceMode`**, gasto con **`accountId` = provisión `.001`** y
>    snapshot de **variación editada `.014`**, asiento **Dr Inventario 200 / Cr Provisión 200**,
>    provisiones pendientes (`estimates=1, receipts=0, pendingAmountBase=200`), **F4 lo excluye**
>    (`pdeCount=0`); UI: badge «Estimado», banner «Estimado devengado», sin «Aplicar estimado» y URL
>    `/landed-costs/:id`.
> 3. **Regularización en variación con el tipo editado.** FCP real de gasto (API: bruto **260** →
>    neto **226,20**, cuenta `.012`): por el clearing del tipo (T1212) su asiento debita
>    **clearing `226,20`** y `project-expenses` publica `accountId=clearing`/`accountSource=JOURNAL`.
>    Segunda copia de la FCP directa → PDE final: auto-carga de **1 gasto** (la FCP real, clearing
>    precargado), se le asigna el **tipo de UI**, «Guardar borrador» (`POST /landed-costs` 201,
>    `DRAFT`, traza a la FCP y a su línea), «Aplicar costeo» (`POST /landed-costs/:id/apply` 201) →
>    **auto-settle** del estimado de la misma FCP: final `APPLIED`/`varianceMode`, **`varianceTotal`
>    26,20**, `capitalizedTotal=200`, `cogsTotal=0`, `expenseTotalBase=226,20`; estimado
>    **`SETTLED`** (asiento y `transactionId` intactos); asiento único **Dr Provisión 200 + Dr
>    Variación 26,20 (`.014`, no `.013`) / Cr Clearing 226,20** (sin Inventario ni Gasto); **neto 0**
>    de provisión y clearing; provisiones settled (0 pendientes, 26,20); **F4 API + UI** cuenta sólo
>    el final (`pdeCount=1`, `Bs +26,20`, origen la FCP directa); **clearing UI** con la fila settled,
>    modo variación y `provisions-empty`.
>
> **Insumos leídos (2026-12-22):** `erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts`
> (untracked al arrancar; **1 890 líneas**, **75 455 B**, LF; **3 tests seriales**; 1 `test.describe`;
> docblock T1228, L15-109); los otros tres specs de la invocación: `landed-cost-ui.spec.ts`
> (603 líneas, 25 783 B, 2 tests), `purchase-import-estimate-ui.spec.ts` (1 231 líneas, 48 591 B,
> 2 tests), `purchase-import-estimate-reception-ui.spec.ts` (1 708 líneas, 68 063 B, 2 tests); logs
> `%TEMP%\purchase-audit-fase2\t1228-types-ui-run1.log` / `.json`, `t1228-run1-nonserver.txt`;
> `docs/plans/certificacion-integral-t1227.md`, T1226, T1225, T1224, T1223 y T1222; `AUDIT.md`
> (fila T1227); `erp-frontend/CHANGELOG.md` #150; `git status` / `git diff` de los tres repos;
> `docs/plans/recorrido-humano-desde-cero.md` (sólo lectura; **no se toca**). Las cifras salen de
> esos logs/diffs; lo no medido queda como placeholder o como límite.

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
---

## 0. Resumen ejecutivo

**T1228 cierra el hueco de configuración del tipo de gasto de importación por interfaz —el que
T1225, T1226 y T1227 dejaron declarado— y demuestra que ese tipo, editado por UI, gobierna de verdad
un costeo estimado y su regularización en variación, sin tocar una línea de producto.** Hasta esta
ronda, el único tipo creado por UI era el de `landed-cost-ui` (sólo cuenta de gasto `.011`, reparto
`QUANTITY`; se borra al final) y los recorridos de estimado/variación (T1225–T1227) creaban el tipo
**por API** con `accountId + clearingAccountId + accrualAccountId + varianceAccountId`. T1228 añade un
spec nuevo —[`erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts`](../../erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts)
(1 890 líneas, 75 455 B, **3 tests seriales**, tenant default seed, setup API propio)— que recorre
**por interfaz** los tres tramos:

1. **Tipo de gasto por UI — alta, listado, ficha y edición.** `/landed-cost-types/new` → «Nuevo Tipo
   de Gasto de Importación»: `T1228-UI-<stamp>`, cuenta de gasto **`6.1.2.01.012`**, clearing
   **`1.1.3.02.001`**, provisión **`2.1.4.01.001`** (LIABILITY), variación **`6.1.2.01.013`**,
   reparto **`ROW_TOTAL`**, plantilla **`FIXED` 125,50**; **validación cruzada visible** (clearing =
   gasto ⇒ error + «Crear» off; corregir ⇒ ok); `POST /landed-cost-types` **201**; listado con las
   cuatro cuentas, `Importe fijo: 125.50`, «Por valor de la línea» y «Activo»; ficha `?view=1` en
   **sólo lectura**; **edición por UI** desde «⋮ → Editar»: nombre, descripción, **variación
   `.013 → .014`** y plantilla **`PERCENT_VALUE` 2,5** → `PATCH` **200** + `GET`/listado (gasto,
   clearing, provisión, reparto y código intactos).
2. **El tipo creado por UI se usa en un estimado `APPLIED`.** FCP directa (API: 10 × `ART-00002` a
   100 en `ALM-02`, `isReserve='N'`, proyecto `IMP-T1228-…`) → «Copiar a → Precio de Entrega» →
   gasto manual **200** con el tipo de UI → **«Aplicar estimado» directo** sobre el PDE nuevo
   (`POST /landed-costs` 201 + `POST /landed-costs/:id/apply-estimate` 201): `APPLIED`/`isEstimate`/
   `varianceMode`, gasto a la **provisión `.001`** y snapshot de la **variación editada `.014`**,
   asiento **Dr Inventario 200 / Cr Provisión 200**, provisiones pendientes (`estimates=1`,
   `receipts=0`), **F4 excluye** (`pdeCount=0`); UI: badge «Estimado», banner «Estimado devengado»,
   sin «Aplicar estimado».
3. **Regularización en variación con el tipo editado.** FCP real de gasto (API: bruto **260** →
   neto **226,20**, cuenta `.012`; por el clearing del tipo T1212 su asiento debita **clearing
   226,20** y `project-expenses` publica esa cuenta/JOURNAL) → segunda copia de la FCP directa →
   auto-carga de **1 gasto** → tipo de UI → «Guardar borrador» (`DRAFT`) → «Aplicar costeo»: final
   `APPLIED`/`varianceMode`, **`varianceTotal` 26,20**, `capitalizedTotal=200`, `cogsTotal=0`,
   `expenseTotalBase=226,20`; estimado **`SETTLED`**; asiento único **Dr Provisión 200 + Dr Variación
   26,20 (`.014`, no `.013`) / Cr Clearing 226,20**; **neto 0** de provisión y clearing; provisiones
   settled; **F4 API + UI** (`pdeCount=1`, `Bs +26,20`, origen la FCP directa) y **clearing UI**
   (fila settled, modo variación, `provisions-empty`).

**Run 2 (final; 4 specs + `auth.setup`, 10 tests): 10/10 PASS** (609,4 s / 10,2 min; `10 passed (10.1m)`;
`EXIT=0`; `erp_test` restaurada **`e45a9a12805a`** en 230 tablas; tenant E2E **385** `e2e-comercial`; sin
timeouts transitorios): `auth.setup` 10 923 ms; `landed-cost-types-estimate-ui` **3/3** (8 518 · 4 206 ·
6 151 ms), `landed-cost-ui` **2/2** (6 986 · 3 003 ms), `purchase-import-estimate-reception-ui` **2/2**
(8 088 · 5 641 ms), `purchase-import-estimate-ui` **2/2** (4 526 · 6 332 ms). **T1228 CERRADO:** tipo
`T1228-UI-ZIKFL1`/304 por UI (`FIXED` 125,50 → variación `.014` + `PERCENT_VALUE` 2,5, validación
cruzada OK) → `PDE-1`/578 `APPLIED` (Dr Inventario 200 / Cr Provisión 200, provisión `.001`, snapshot
`.014`, provisiones 1/200, F4 `pdeCount=0`) → FCP real `FCP-2`/832 (neto 226,20 → clearing) →
`PDE-2`/579 `APPLIED` (`varianceTotal` 26,20; estimado `PDE-1`/578 `SETTLED`; asiento Dr Provisión 200
+ Dr Variación 26,20 (`.014`) / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`;
clearing UI OK). **Antecedente (no final):** **run 1** — **9 passed · 1 failed** (T1228 test 3:
`finalExpense.varianceAccountId` esperado 286, recibido 0 — aserción del spec sobre un snapshot que
sólo se persiste en el estimado; **spec, no producto**, corregida; 11,2 min; `EXIT=1`; `erp_test`
restaurada `5412e635ce8b`, 230 tablas; tenant E2E 384 `e2e-comercial`; detalle en §3.2).

| Frente T1228 | Movimiento | Estado |
|---|---|---|
| **T1216/T1217 — configuración del TIPO de gasto por UI** (límite declarado en T1225 §4 / T1226 §4 #6 / T1227 §4 #5) | Spec **nuevo** `e2e/landed-cost-types-estimate-ui.spec.ts` (1 890 líneas, 75 455 B; **3 tests seriales**; Playwright **193 → 194 specs**): tipo por UI con gasto `.012` + clearing `.001` + provisión `.001` + variación `.013` + plantilla `FIXED 125,50` + `ROW_TOTAL` → validación cruzada visible → `POST` 201 → listado/ficha `?view=1` → edición por UI (variación `.014`, `PERCENT_VALUE` 2,5) → PATCH 200; estimado `APPLIED` con ese tipo (Dr Inventario 200 / Cr Provisión 200, snapshot `.014`, provisiones, F4 excluye); regularización con FCP real 260 → neto 226,20 → `varianceTotal` 26,20, estimado `SETTLED`, asiento Dr Provisión 200 + Dr Variación 26,20 (`.014`) / Cr Clearing 226,20, netos 0, F4 API+UI y clearing UI | **CERRADO — run 2 (final) 10/10 PASS** (609,4 s / 10,2 min; `EXIT=0`; `erp_test` restaurada `e45a9a12805a`, 230 tablas; `PDE-1`/578 → `PDE-2`/579, `varianceTotal` 26,20, asiento Dr Provisión 200 + Dr Variación 26,20 (`.014`) / Cr Clearing 226,20, F4 `pdeCount=1`, clearing UI OK) |
| **Ruteo por clearing (T1212) y cuentas `.012` / `.014`** | Tipo `T1228-UI-*`: gasto `6.1.2.01.012` (no la `.011` de T1225 ni la de `landed-cost-ui`), clearing/tránsito `1.1.3.02.001`, provisión `2.1.4.01.001`, variación inicial `6.1.2.01.013` y **editada `6.1.2.01.014`**; la FCP real debita clearing y el PDE final lo acredita; la variación del asiento final va a `.014` (prueba de que rige la edición) y **no** a `.013` | Afirmado en el spec |
| **Recuentos / producto / despliegue** | Playwright **193 → 194 specs** (+spec nuevo, 3 tests); `e2e-spec` **197**; from-zero **22 tests** (sin cambios); `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE sin cambios** `d1b3e5c5`; **FE sólo spec** (+ CHANGELOG #151); on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

**En una frase:** T1228 lleva a Playwright por interfaz la **configuración completa del tipo de gasto
de importación** (gasto + clearing + provisión + variación + plantilla + reparto, con validación
cruzada, ficha de sólo lectura y edición) y prueba que ese tipo —con la variación editada `.014`—
gobierna el **estimado** (Dr Inventario / Cr Provisión) y la **regularización en variación**
(`varianceTotal` 26,20; Dr Provisión + Dr Variación `.014` / Cr Clearing; netos 0; F4 y clearing),
**sin tocar producto**: BE `d1b3e5c5`, on-prem **b.50/b.51** sin re-despliegue, Railway diferido;
**Playwright 194 specs**.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar el hueco concreto que T1225 §4 (P1 #7), T1226 §4 (P1 #6) y T1227 §4 (P1 #5)
seguían listando como pendiente: la **configuración del tipo de gasto de importación por interfaz**
(T1216/T1217). Hasta T1228, `landed-cost-ui.spec.ts` creaba un tipo por UI **sólo con cuenta de
gasto** (`6.1.2.01.011`) y reparto `QUANTITY`, y lo borraba al final; los recorridos de estimado y
variación (T1225 desde FCP directa, M21 de T1226 en el from-zero y T1227 en la recepción) creaban el
tipo **por API** con gasto + clearing + provisión + variación. **Ningún Playwright** configuraba por
UI las cuentas de provisión/variación/clearing ni la plantilla de estimado, ni editaba el tipo por
UI, ni usaba ese tipo en un estimado y su regularización. En concreto, T1228:

1. **Agregar** un spec nuevo
   (`erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts`, 3 tests seriales) sobre el **tenant
   default seed**, con **scaffold API propio** (proyecto, FCP directa de mercadería y FCP real de
   gasto) y datos únicos de la corrida.
2. **Tramo 1 — tipo de gasto 100% por UI**: alta en `/landed-cost-types/new` con gasto `.012`,
   clearing `.001`, provisión `.001`, variación `.013`, reparto `ROW_TOTAL` y plantilla `FIXED`
   125,50; validación cruzada visible (clearing = gasto ⇒ error + «Crear» deshabilitado); `POST`
   201; listado y ficha `?view=1` en sólo lectura; edición por UI desde el menú de la fila (nombre,
   descripción, variación `.014`, plantilla `PERCENT_VALUE` 2,5) → `PATCH` 200 + `GET`/listado.
3. **Tramo 2 — estimado `APPLIED` con ese tipo**: FCP directa → «Copiar a → Precio de Entrega» →
   gasto manual 200 con el tipo de UI → «Aplicar estimado» directo → `APPLIED`/`isEstimate`,
   gasto a provisión `.001` con snapshot de variación `.014`, asiento Dr Inventario 200 / Cr
   Provisión 200, provisiones pendientes y F4 que lo excluye.
4. **Tramo 3 — regularización en variación**: FCP real 260 → neto 226,20 (clearing) → segunda copia
   → auto-carga de 1 gasto → tipo de UI → borrador → «Aplicar costeo» → `varianceTotal` 26,20,
   estimado `SETTLED`, asiento Dr Provisión 200 + Dr Variación 26,20 (`.014`) / Cr Clearing 226,20,
   provisión y clearing netos 0, F4 API+UI y clearing UI.
5. **Declarar límites con honestidad**: el tipo se crea/edita por UI; el **proyecto** y las **FCP**
   (directa de mercadería y real de gasto) son datos de gasto por API; el costeo (estimado y final)
   es por UI. **No** se cubren: plantilla usada por «Agregar costos sugeridos» en recepción/PO
   (Karma), reparto distinto de `ROW_TOTAL` en el costeo, modo estándar (estimado `CANCELLED`),
   rechazos 400 del maestro, importación/exportación CSV ni anular el tipo/documentos.
6. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright pasa de **193 a 194
   specs** (spec nuevo, 3 tests); from-zero sigue en **22 tests**; `date-class-apariciones` **1768**;
   `audit:agents-figures` **30/30**; actualizar `AUDIT.md` (fila T1228), CHANGELOG FE **#151** y
   T1227/T1226/T1225/T1224/T1223/T1222 con bloque «Actualización T1228»; `AGENTS.md`/declaraciones
   sólo si alguna cifra cambia.

**No es objetivo de T1228:** tocar producto (`backend-erp/src` y `erp-frontend/src` quedan como
estaban); re-desplegar on-prem (sin cambios de producto queda en **b.50/b.51**, verificado en
T1225); reintentar Railway (diferido por el usuario); re-correr la suite backend completa ni el
Playwright funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (**no se toca**); commitear (lo hace el root).

**Alcance real del spec:** cubre la **configuración del tipo por UI** (alta, validación cruzada,
listado, ficha de sólo lectura y edición), y **su uso por UI** en un estimado y en su regularización
en variación. Es **API** el proyecto, la FCP directa de mercadería y la FCP real de gasto; es **UI**
el tipo (alta/edición), el costeo (estimado y final), el informe F4 y el clearing. **No** cubre:
plantillas en «Agregar costos sugeridos» de recepción/PO, reparto distinto de `ROW_TOTAL` en el
costeo, modo estándar, rechazos 400 del maestro ni importación/exportación CSV.

---

## 2. Cambios T1228

### 2.1 Nuevo `erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts` (1 890 líneas; 3 tests seriales)

**Archivo:** `erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts` — **nuevo** (untracked al
arrancar; **1 890 líneas**, **75 455 B**, LF, **3 tests seriales**; el único archivo nuevo de la
ronda, además de la documentación). Docblock T1228 (L15-109) que describe alcance y límites;
`test.describe.configure({ mode: 'serial' })`; `test.setTimeout(420000)`;
`test.use({ storageState: 'e2e/.auth/user.json' })`; un `test.describe('T1228 — tipo de gasto por UI y
su uso en un estimado')` con `test.beforeAll`, `test.afterAll` y **3 `test(...)`**. No toca producto
ni otros specs.

**Maestros por CÓDIGO (nunca por posición)** — tenant default seed: proveedor `PROV-00001`, almacén de
venta `ALM-01`, almacén **transitorio `ALM-02`**, artículo `ART-00002`, y cuentas: **`6.1.2.01.012`**
(gasto `EXPENSE`), **`1.1.3.02.001`** (tránsito/clearing), **`2.1.4.01.001`** (provisión,
`LIABILITY`), **`6.1.2.01.013`** (variación P&L inicial, `EXPENSE`) y **`6.1.2.01.014`** (variación
P&L editada, `EXPENSE`) e **`1.1.3.01.001`** (inventario). El `beforeAll` afirma que gasto, clearing,
provisión y las dos variaciones son **cinco cuentas distintas**, la naturaleza de cada una (gasto
`EXPENSE`, provisión `LIABILITY`, variaciones `EXPENSE`/`COST`) y que están activas; habilita
`ART-00002` en `ALM-02` y `ALM-01` (`ensureItemWarehouseAccounts`) y crea por **API**:

- **Proyecto** `IMP-T1228-<stamp>` (`POST /projects`).
- **FCP directa de mercadería** (`POST /purchase-invoices/manual` + `confirm`): proveedor
  `PROV-00001`, almacén `ALM-02` (transitorio), proyecto, fecha del tenant (`tenantToday()`), 1
  línea `ART-00002` **× 10 a 100**; la FCP queda `OPEN`, `isReserve='N'`, `purchaseReceiptId=null`,
  1 ítem en `ALM-02`; `GET /landed-costs/invoice/:id` no tiene costeos previos. Es el origen del
  PDE estimado (test 2) y —segunda copia— del PDE final (test 3).
- **FCP real de gasto** (sólo en el test 3, `POST /purchase-invoices/manual` + `confirm`): 1 línea
  con `acctCode` = cuenta de gasto `.012`, bruto **260**, descripción `Flete real E2E T1228`,
  `projectCode`, almacén `ALM-01`.

**Test 1 — `tipo de gasto por UI: alta con gasto + clearing + provisión + variación + plantilla,
validación cruzada, listado/ficha y edición (PATCH/GET)`.** Recorrido, tal como está en el spec:

1. **Alta:** `/landed-cost-types/new` → `h1` «Nuevo Tipo de Gasto de Importación»; se capturan
   `Código` (`T1228-UI-<stamp>`), `Nombre` (`Flete UI T1228 <stamp>`) y `Descripción / uso previsto`
   (`Tipo creado por UI T1228 (estimados e importación)`).
2. **Cuentas por código** (selector modal `app-account-selector`: `.les-open-btn` → buscador
   `.les-search-input input` → opción `.les-item` → `.acc-selected-code` = código): gasto
   `6.1.2.01.012` (primer `app-account-selector`), clearing `1.1.3.02.001`
   (`landed-cost-type-clearing-account`), provisión `2.1.4.01.001`
   (`landed-cost-type-accrual-account`) y variación `6.1.2.01.013`
   (`landed-cost-type-variance-account`).
3. **Reparto y plantilla:** `#lct-method` = `ROW_TOTAL`; `#lct-estimate-mode` = `FIXED`;
   `landed-cost-type-estimate-value input` = **125.5** (`Tab`).
4. **Validación cruzada visible:** se elige clearing = gasto `.012` → aparece el texto exacto «La
   cuenta de tránsito/clearing no puede ser la misma que la cuenta de gasto.» y el botón «Crear»
   queda **deshabilitado**; al corregir clearing a `.001` el error desaparece y «Crear» se habilita.
5. **`POST /landed-cost-types` 201:** código (mayúsculas), nombre, descripción, `accountId`,
   `clearingAccountId`, `accrualAccountId`, `varianceAccountId` (las cuatro cuentas),
   `estimateDefaultMode='FIXED'`, `estimateDefaultValue≈125.5`,
   `defaultAllocationMethod='ROW_TOTAL'`, `status='ACTIVE'`, `isSystem=false` y las relaciones
   `account/clearingAccount/accrualAccount/varianceAccount` con su código.
6. **Listado** (`/landed-cost-types`, `h1` «Tipos de Gasto de Importación», filtro
   `.filter-search input`): la fila del tipo muestra nombre, las **cuatro cuentas** por código,
   `Importe fijo: 125.50`, «Por valor de la línea» y «Activo».
7. **Ficha de sólo lectura:** clic en la fila → `/landed-cost-types/:id?view=1`; `h1` con el código;
   `Nombre`, `Código`, `Descripción` con su valor y `disabled`; los cuatro selectores muestran su
   código; `#lct-method` = `ROW_TOTAL` disabled; `#lct-estimate-mode` = `FIXED` disabled; el input
   de importe ≈125.50 disabled; **no existe** «Guardar cambios». La ficha **no renderiza botón
   «Editar»**: la edición se entra desde el listado (menú de la fila «⋮ → Editar»), como hace el
   paso 8; observación de UX, no defecto (el spec no la exige en la ficha).
8. **Edición por UI desde el listado:** vuelta a `/landed-cost-types`, filtro por código, menú de
   la fila (`luna-button[action="moreHorizontal"]` → `.luna-menu__dropdown:visible` → «Editar») →
   `/landed-cost-types/:id`. Se cambian nombre (`… · editado`), descripción (`Editado por UI T1228:
   variación .014 y plantilla %`), **variación `.013 → .014`** y plantilla **`PERCENT_VALUE` 2,5**
   (gasto, clearing, provisión, reparto y código no se tocan).
9. **`PATCH /landed-cost-types/:id` 200:** el payload y la respuesta confirman nombre/descripción
   nuevos, `varianceAccountId` = `.014`, `estimateDefaultMode='PERCENT_VALUE'`,
   `estimateDefaultValue≈2.5`, y que `code`, `accountId` (`.012`), `clearingAccountId` (`.001`),
   `accrualAccountId` (`.001`) y `defaultAllocationMethod='ROW_TOTAL'` **siguen iguales**.
10. **Persistencia:** listado con la fila editada (nombre nuevo, `.014`, `% del valor de la
    mercadería: 2.5 %`, «Por valor de la línea», «Activo», **sin** `.013`) y
    `GET /landed-cost-types/:id` con los mismos valores y relaciones (`.014` como
    `varianceAccount`).
11. Log `[T1228] tipo UI=… (id=…) creado con gasto .012 + clearing .001 + provisión .001 + variación
    .013 + FIXED 125,50 · validación cruzada OK · ficha ?view=1 en sólo lectura OK · editado por UI
    a variación .014 + PERCENT_VALUE 2,5 · PATCH 200 + GET/listado OK (gasto/clearing/provisión/
    reparto/código intactos)`.

**Test 2 — `el tipo creado por UI se usa en un estimado: FCP directa → «Aplicar estimado» directo →
APPLIED, Dr Inventario 200 / Cr Provisión 200, provisiones y F4 lo excluye`.** Recorrido:

1. **«Copiar a → Precio de Entrega» desde la FCP directa:** `/purchase-invoices/:id` (`h1` «Factura
   de Compra», chip `FCP-…`) → `app-document-copy-to-menu` → «Copiar a» →
   `[data-testid="copy-to-landed-cost"] button` → `/landed-costs/new?invoiceId=…` (`h1` «Nuevo
   Precio de Entrega»).
2. **PDE nuevo:** `pde-origin-invoice` contiene `Factura de Compra FCP-…`; `#lc-project
   .prj-selected-code` = `IMP-T1228-…`; `pde-estimate-help` contiene «Aplicar estimado»; el botón
   `pde-apply-estimate button` está **deshabilitado**; en «Detalle» el aviso de auto-carga dice «Sin
   gastos pendientes del proyecto» (aún no hay FCP de gasto real).
3. **Gasto manual con el tipo de UI:** «+ Agregar gasto» → 1 fila en
   `luna-data-table[tableKey="landed-costs-expenses"]`; `select[aria-label="Tipo de gasto"]` =
   `typeId`; la **cuenta de gasto** propuesta es `.012` (`select[aria-label="Cuenta de gasto"]`);
   descripción `Flete estimado T1228 (tipo creado por UI)` e importe **200**; el botón «Aplicar
   estimado» se habilita.
4. **«Aplicar estimado» directo (sin guardar antes):** clic en `pde-apply-estimate button` →
   confirmación «Sí, aplicar estimado» → exactamente `POST /landed-costs` **201** (`DRAFT`, 1 gasto
   con `expenseTypeId=typeId` y `accountId=.012`) y `POST /landed-costs/:id/apply-estimate` **201**;
   el registro de peticiones es exactamente `['/landed-costs', '/landed-costs/<id>/apply-estimate']`.
5. **PDE estimado:** `APPLIED`, `isEstimate=true`, `varianceMode=true`, `estimateId=null`,
   `varianceTotal=0`, `expenseTotalBase=capitalizedTotal=200`, `cogsTotal=0`,
   `purchaseInvoiceId` = la FCP directa, `purchaseReceiptId=null`, `projectId`, `transactionId>0`,
   `appliedAt` no nulo, `settledAt`/`settledByLandedCostId` nulos; 1 gasto con `expenseTypeId=typeId`,
   **`accountId=accrualAccountId` (provisión `.001`)**, **`varianceAccountId=variance2 (.014)`**
   (snapshot de la variación editada), `amountBase=200`, descripción, sin traza
   (`purchaseInvoiceId`/`ItemId` null); 1 ítem con `allocatedAmount=200`,
   `allocatedToInventory=200`, `allocatedToCogs=0`.
6. **UI:** la misma pantalla queda aplicada — `landed-cost-status-banner` «Estimado devengado»,
   badge «Estimado», URL `/landed-costs/:id`; `pde-apply-estimate` ya no existe; sin banner de
   variación ni «Reemplaza al PDE estimado».
7. **Asiento del estimado:** `accountingEntries` de longitud 1, `POSTED`, sin reversa; líneas
   **Dr Inventario 200 / Cr Provisión 200**, D=C=200 al céntimo; **ninguna** línea de gasto,
   variación (`.013`/`.014`) ni clearing.
8. **Provisiones** (`GET /reports/landed-cost-provisions?projectId=…`): `estimates=1`, `receipts=0`,
   `pendingAmountBase=200`, `settledEstimates=0`, `settledVarianceBase=0`; 1 provisión con
   `landedCostId=estimateId`, `code`, `varianceMode=true`, `receiptId=null`,
   `purchaseInvoiceId=goodsInvoiceId`, `purchaseInvoiceCode`, `projectId`, `totalBase=200`, 1 línea
   (`expenseTypeId=typeId`, `accrualAccountId`); `settled=[]`.
9. **F4** (`GET /reports/purchase-imports-by-project?projectId=…`): **`pdeCount=0`**,
   `varianceTotal=0`, `expenseTotalBase=0` (el estimado no cuenta como costeo aplicado).
10. Log `[T1228] estimado con tipo UI=… (id=…) → PDE=… (id=…) APPLIED/isEstimate · gasto: provisión
    .001 + snapshot variación editada .014 · Dr Inv 200 / Cr Provisión 200 · provisiones=1 pendiente
    · F4 pdeCount=0`.

**Test 3 — `regularización en variación con el tipo editado por UI: FCP real 260 → copia →
auto-carga → tipo → borrador → «Aplicar costeo» → SETTLED, asiento de variación (.014),
provisión/clearing 0, F4 y clearing UI`.** Recorrido:

1. **FCP real por API:** `POST /purchase-invoices/manual` (proveedor `PROV-00001`, `ALM-01`,
   proyecto, fecha del tenant, 1 línea cantidad 1 × precio **260**, `acctCode` `.012`, descripción
   `Flete real E2E T1228`, `projectCode`) + `confirm` → `FCP-…`.
2. **Candidata de gasto y ruteo:** `GET /landed-costs/project-expenses?projectId=…` publica
   **exactamente** esa FCP con 1 línea; se leen `realAmount`/`realBase` (**226,20**),
   `expenseItemLineId`, descripción y proyecto; la línea trae **`accountId=clearingAccountId`**
   (`1.1.3.02.001`) y **`accountSource='JOURNAL'`**; `varianceEsperada = round2(realBase − 200)` =
   **26,20**.
3. **Asiento de la FCP real** (`GET /journal-entries?sourceDocumentType=PURCHASE_INVOICE&…`):
   1 asiento `POSTED`; **debe clearing = `realBase`** (226,20) y **debe cuenta de gasto = 0**.
4. **Segunda copia de la FCP directa → Precio de Entrega:** `copiarAPrecioDeEntrega` de nuevo sobre
   la FCP de mercadería → `/landed-costs/new?invoiceId=…` con su origen y proyecto; «Detalle»:
   `.auto-load-summary` «Se cargaron automáticamente 1 gasto(s) del proyecto»; fila con
   `FCP-…` real, `input[aria-label="Importe del gasto"]` ≈ `realAmount` y
   `select[aria-label="Cuenta de gasto"]` **precargado con clearing**; se asigna el tipo de UI
   (`select[aria-label="Tipo de gasto"]`) y la cuenta **sigue siendo clearing**.
5. **«Guardar borrador»:** `POST /landed-costs` **201** → `DRAFT`, `isEstimate=false`,
   `estimateId=null`, `varianceMode=false`, `purchaseInvoiceId` = FCP directa, `purchaseReceiptId=null`,
   `projectId`; 1 gasto con `expenseTypeId=typeId`, **`accountId=clearingId`**, traza a la FCP real y
   su línea (`purchaseInvoiceId`/`purchaseInvoiceItemId`), `amountBase=realBase`; la UI navega a
   `/landed-costs/:id` con badge **«Borrador»**.
6. **«Aplicar costeo» (UI):** se espera el `<button>` interno habilitado tras el preview
   (confirmación «Sí, aplicar») → `POST /landed-costs/:id/apply` **201**: `APPLIED`,
   `isEstimate=false`, `varianceMode=true`, `estimateId`, **`varianceTotal` = `varianceEsperada`
   (26,20)**, `expenseTotalBase=realBase` (226,20), `capitalizedTotal=200`, `cogsTotal=0`,
   identidad `capitalizedTotal + cogsTotal + varianceTotal = expenseTotalBase`, `purchaseInvoiceId`
   = FCP directa, `purchaseReceiptId=null`, `projectId`, `transactionId>0`.
7. **Pantalla final:** `landed-cost-status-banner` «Regularización aplicada»; banner de variación
   `landed-cost-variance-banner` visible; `landed-cost-variance-total` `+26,20`;
   `landed-cost-replaces-estimate` «Reemplaza al PDE estimado #<estimateId>»; `pde-apply-estimate`
   ya no existe.
8. **Estimado `SETTLED`:** `GET /landed-costs/:estimateId` → `SETTLED`, `isEstimate=true`,
   `varianceMode=true`, `settledByLandedCostId=finalId`, `settledById>0`, `settledAt` no nulo, **mismo
   `transactionId`**, `capitalizedTotal=expenseTotalBase=200`, `varianceTotal=0`.
9. **Detalle del final:** `APPLIED`, `varianceMode=true`, `estimateId`; 1 gasto con
   `expenseTypeId=typeId`, `accountId=clearing`, `varianceAccountId=.014`, traza a la FCP real y su
   línea, `amountBase=realBase`; `accountingEntries` 1 `POSTED`: **Dr Provisión 200**, **Dr Variación
   26,20** en la cuenta **editada `.014`** (el spec afirma que **ninguna** línea usa la `.013`
   original), **Cr Clearing 226,20**; **sin Inventario** y **sin cuenta de gasto**; D=C al céntimo;
   total debe = 200 + 26,20.
10. **Netos:** `provisionNet = Cr provisión del estimado (200) − Dr provisión del final (200) = 0`;
    `clearingNet = Dr clearing de la FCP (226,20) − Cr clearing del final (226,20) = 0`.
11. **Provisiones:** `estimates=0`, `receipts=0`, `pendingAmountBase=0`, `settledEstimates=1`,
    `settledVarianceBase=26,20`, `provisions=[]`; `settled[0]` con `finalLandedCostId`,
    `finalCode`, `estimateId`, `estimateCode`, `receiptId=null`, `purchaseInvoiceId=goodsInvoiceId`,
    `purchaseInvoiceCode`, `projectId`, `varianceMode=true`, `estimatedBase=200`,
    `actualBase=realBase`, `differenceBase=varianceBase=26,20`, `settledAt`.
12. **F4 API:** `pdeCount=1`, `expenseTotalBase=realBase`, `capitalizedTotal=200`, `cogsTotal=0`,
    `varianceTotal=26,20`; 1 proyecto y 1 PDE (el final: `APPLIED`, `purchaseInvoiceId`/`Code` de la
    FCP directa, importes y variación).
13. **F4 por UI:** `/reports/purchase-imports` (`purchase-import-title`) → el select `#pi-project`
    ofrece el proyecto → «Generar» → `GET /reports/purchase-imports-by-project?projectId=…` **200**;
    tarjeta `purchase-import-card-variance` = **`Bs +26,20`**; tabla `purchase-import-pdes-table`
    con **1 fila**: código del final, `purchase-import-pde-origin` = `FCP-…` y
    `purchase-import-pde-variance` = `+26,20`.
14. **Clearing/provisiones por UI:** espera `GET /reports/landed-cost-provisions` **200**; en
    `/reports/landed-cost-clearing` (`clearing-report-title`): fila
    `clearing-report-settled-row-<finalId>` visible con `finalCode`, `estimateCode`, la FCP directa
    y `+26,20`; modo `clearing-report-settled-mode-<finalId>` = variación;
    `clearing-report-provisions-empty` visible.
15. Log `[T1228] FCP real=… (id=…) neto=226,20 → clearing (Dr 226,20) · PDE final=… (id=…)
    APPLIED varianceMode=true variance=26,20 capitalizado=200,00 → variación a .014 · estimado=…
    SETTLED · provisión neta=0 clearing neto=0 · F4 pdeCount=1 · clearing UI fila settled OK`.

**`afterAll` (limpieza defensiva si el spec falla a medias):** si `estimateId > 0` y el estimado
sigue `APPLIED` (es decir, el tramo 3 no llegó a regularizarlo), se llama a `POST
/landed-costs/:id/cancel` con motivo `limpieza T1228: el spec no llegó a regularizar (fallo)` y
`postingDate` = fecha del tenant, en un `try/catch` que no enmascara el fallo original; así un
fallo del test 2 no deja una provisión abierta que ensucie los specs siguientes de la misma
invocación (p. ej. la vista de clearing de `purchase-import-estimate-ui`, que espera la sección de
provisiones vigentes vacía). En una corrida verde el estimado ya está `SETTLED` y el bloque no hace
nada. Después libera el `requestContext`; **no anula** el resto de documentos (proyecto, tipo,
FCP directa, FCP real y PDEs son propios de la corrida; el arnés de Playwright vuelca y restaura
`erp_test`). **Logs del spec:** líneas `[T1228]` (setup, tipo, estimado y final) en la salida del
run.

### 2.2 Setup, ruteo por clearing (T1212) y por qué la cuenta de gasto es `6.1.2.01.012`

- **Ruteo por clearing.** El tipo `T1228-UI-*` lleva **`clearingAccountId`** (`1.1.3.02.001`) además
  de gasto/provisión/variación. Por el ruteo de clearing (T1212), la **FCP real de gasto** no debita
  la cuenta de gasto: su asiento **debita clearing** (`226,20`), y `GET /landed-costs/project-expenses`
  publica la línea con `accountId` = clearing y `accountSource='JOURNAL'`; la auto-carga del PDE final
  precarga esa cuenta (y la conserva al asignar el tipo). El PDE final, en modo variación, acredita
  **clearing** por el real (`226,20`) y debita provisión (`200`) + variación (`26,20`). Por eso el
  neto de clearing en **nuestros** documentos (FCP real + PDE final) es **0**, y el neto de provisión
  (estimado + final) es **0**; el asiento no toca Inventario (el inventario quedó capitalizado en el
  estimado) ni la cuenta de gasto (el gasto real fue a clearing).
- **Cuenta de gasto `.012`, no `.011`.** Se usa **`6.1.2.01.012`** (y clearing `1.1.3.02.001`) —
  distinta de la `6.1.2.01.011` de T1225 y de la que crea `landed-cost-ui`— **para no alterar el
  ruteo por clearing que espera `purchase-import-estimate-ui`** (que corre en la misma invocación y
  afirma su propio recorrido de FCP directa) y para que `landed-cost-ui` siga intacto. El spec usa
  cuentas reales del chart del seed y afirma que gasto, clearing, provisión y las dos variaciones
  son cuentas distintas, activas y de la naturaleza que exige el maestro (`EXPENSE`, `LIABILITY`,
  `EXPENSE`/`COST`).
- **Dos variaciones y prueba de la edición.** La variación inicial es `.013` y la editada por UI es
  `.014`. El test 2 crea el estimado **ya con la variación editada**: el snapshot
  `varianceAccountId` del gasto es `.014`. El test 3 comprueba que la **variación del asiento final
  va a `.014`** (y que **no** hay línea en `.013`), es decir, que rige el tipo **editado** por UI y
  no la configuración inicial.
- **Plantilla de estimado.** El tipo nace con plantilla **`FIXED` 125,50** y se edita por UI a
  **`PERCENT_VALUE` 2,5**; se verifica en alta, listado, ficha, `PATCH`/`GET` y listado tras editar
  (`% del valor de la mercadería: 2.5 %`). El spec **no** ejercita la plantilla desde «Agregar costos
  sugeridos» de recepción/PO (eso es Karma de T1216/T1217); su uso aquí es el metadato del maestro.
- **F4:** con el estimado `APPLIED`, F4 devuelve `pdeCount=0` y no suma; sólo el PDE final
  (`APPLIED`, no estimado) entra en F4 con `varianceTotal=26,20` y origen la FCP directa.

### 2.3 Backend sin cambios; frontend sólo spec; on-prem y Railway

- **Backend:** T1228 **no toca `src/` de backend**. `backend-erp` queda en **`d1b3e5c5`** (sin
  commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba verde).
- **Frontend:** T1228 sólo añade **`e2e/landed-cost-types-estimate-ui.spec.ts`** (nuevo) y
  `CHANGELOG.md` (#151); **ningún `src/`** ni otro spec. El commit FE de T1228 y el commit raíz los
  hace el root; hashes en `53457073` / `cfc6226`.
- **On-prem.** Sin cambios de producto → **no se re-despliega**: queda en **b.50/b.51** (demo b.50
  632 s, TLS b.51 181 s; health 200; conteos idénticos; verificado en T1225). UAT `erp_uat2` no
  re-verificada por la redacción.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1228 no lo intenta ni lo
  trata como pendiente de esta ronda.

---

## 3. Resultados medidos

### 3.1 Run 2 (final; 4 specs + `auth.setup`, 10 tests) — CERRADO: 10/10 PASS

**Run 2 (final)** (`%TEMP%\purchase-audit-fase2\t1228-types-ui-run2.log` / `.json`; invocación
`node node_modules\@playwright\test\cli.js test e2e/landed-cost-types-estimate-ui.spec.ts
e2e/purchase-import-estimate-ui.spec.ts e2e/landed-cost-ui.spec.ts
e2e/purchase-import-estimate-reception-ui.spec.ts --project=chromium --workers=1
--reporter=line,json`; Node **24.21.0**; inicio **22:20:19**, fin **22:30:28** local;
**609,4 s = 10,2 min** de pared; `stats.duration` 607,0 s; `EXIT=0`; **10 passed (10.1m)**;
`expected=10, skipped=0, unexpected=0, flaky=0`; `erp_test` restaurada **`e45a9a12805a`** en
**230 tablas**; tenant comercial E2E **385** `e2e-comercial`; **0** `timeout exceeded`/
`prisma:error`/respuestas 500 transitorias).

| Spec (run 2 final) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 10 923 ms |
| `landed-cost-types-estimate-ui.spec.ts` (nuevo; versión final 1 890 líneas, 75 455 B) | 3 | **3/3 PASS** | 8 518 · 4 206 · 6 151 ms (Σ18,88 s) |
| `landed-cost-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 6 986 · 3 003 ms (Σ9,99 s) |
| `purchase-import-estimate-reception-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 8 088 · 5 641 ms (Σ13,73 s) |
| `purchase-import-estimate-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 4 526 · 6 332 ms (Σ10,86 s) |

**Lectura.** El **run 2 (final) pasa los 10 tests** y cierra T1228: el test 1 crea por UI el tipo
**`T1228-UI-ZIKFL1`/304** (proyecto `IMP-T1228-ZIKFL1`/129; gasto `.012`, clearing `.001`, provisión
`.001`, variación `.013`, `FIXED` 125,50), valida la cruza, lo ve en listado/ficha `?view=1` y lo
edita a variación `.014` + `PERCENT_VALUE` 2,5; el test 2 usa ese tipo en el estimado **`PDE-1`/578**
(`APPLIED`/`isEstimate`, gasto a provisión `.001` con snapshot `.014`, asiento Dr Inventario 200 / Cr
Provisión 200, provisiones `estimates=1`, F4 `pdeCount=0`); el test 3 crea la FCP real **`FCP-2`/832**
(neto 226,20 → clearing), copia la FCP directa `FCP-1`/831, auto-carga, asigna el tipo, guarda
borrador y «Aplicar costeo» → **`PDE-2`/579** (`APPLIED`, `varianceTotal` **26,20**, asiento Dr
Provisión 200 + Dr Variación 26,20 en `.014` / Cr Clearing 226,20), estimado `PDE-1`/578 `SETTLED`,
provisión y clearing netos 0, F4 `pdeCount=1`, clearing UI (fila settled, modo variación,
`provisions-empty`). Los otros tres specs pasan: `landed-cost-ui` 2/2,
`purchase-import-estimate-reception-ui` 2/2 y `purchase-import-estimate-ui` 2/2, más `auth.setup`.

**Evidencia literal (líneas `[T1228]` del run 2):**

- `[T1228] setup OK · proyecto=IMP-T1228-ZIKFL1 (id=129) · FCP directa=FCP-1 (id=831) · cuentas: gasto=6.1.2.01.012 clearing=1.1.3.02.001 provisión=2.1.4.01.001 variación=6.1.2.01.013→6.1.2.01.014 · tipo a crear=T1228-UI-ZIKFL1`
- `[T1228] tipo UI=T1228-UI-ZIKFL1 (id=304) creado con gasto .012 + clearing .001 + provisión .001 + variación .013 + FIXED 125,50 · validación cruzada OK · ficha ?view=1 en sólo lectura OK · editado por UI a variación .014 + PERCENT_VALUE 2,5 · PATCH 200 + GET/listado OK (gasto/clearing/provisión/reparto/código intactos)`
- `[T1228] estimado con tipo UI=T1228-UI-ZIKFL1 (id=304) → PDE=PDE-1 (id=578) APPLIED/isEstimate · gasto: provisión .001 + snapshot variación editada .014 · Dr Inv 200 / Cr Provisión 200 · provisiones=1 pendiente · F4 pdeCount=0`
- `[T1228] FCP real=FCP-2 (id=832) neto=226,20 → clearing (Dr 226,20) · PDE final=PDE-2 (id=579) APPLIED varianceMode=true variance=26,20 capitalizado=200,00 → variación a .014 · estimado=PDE-1 SETTLED · provisión neta=0 clearing neto=0 · F4 pdeCount=1 · clearing UI fila settled OK`

**Evidencia del arnés:** `[arnes] base localhost:5432/erp_test volcada (2064 kB) y huella de 230
tablas: e45a9a12805a` y `[arnes] base localhost:5432/erp_test restaurada y verificada: huella
identica (e45a9a12805a) en 230 tablas`; `10 passed (10.1m)`; `EXIT=0 DURATION_SEC=609.4`. Sin líneas
`timeout exceeded`/`prisma:error` ni respuestas 500 en todo el run.

### 3.2 Antecedente: run 1 (9 passed · 1 failed — aserción del spec sobre el snapshot `varianceAccountId` del gasto final; spec, no producto)

**Run 1** (`%TEMP%\purchase-audit-fase2\t1228-types-ui-run1.log` / `.json`; invocación
`node node_modules\@playwright\test\cli.js test e2e/landed-cost-types-estimate-ui.spec.ts
e2e/purchase-import-estimate-ui.spec.ts e2e/landed-cost-ui.spec.ts
e2e/purchase-import-estimate-reception-ui.spec.ts --project=chromium --workers=1
--reporter=line,json`; Node **24.21.0**; inicio **22:07:12**, fin **22:18:25** local;
**673,7 s = 11,2 min** de pared; `stats.duration` 672,8 s; `EXIT=1`; **9 passed (11.2m)**;
`expected=9, skipped=0, unexpected=1, flaky=0`; `erp_test` restaurada **`5412e635ce8b`** en
**230 tablas**; tenant comercial E2E **384** `e2e-comercial`).

| Spec (run 1) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 15 144 ms |
| `landed-cost-types-estimate-ui.spec.ts` (versión run 1: 1 887 líneas, 75 220 B) | 3 | **2 passed · 1 failed** (`spec:1679`, 6 834 ms) | 10 433 · 5 903 ms |
| `landed-cost-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 10 129 · 3 632 ms |
| `purchase-import-estimate-reception-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 10 273 · 8 632 ms |
| `purchase-import-estimate-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 5 836 · 8 555 ms |

**Fallo (T1228 test 3, `spec:1679`): aserción del spec que exigía un snapshot que el producto no
persiste en el PDE final; spec, no producto.** El test 3 llegó a `APPLIED`/`varianceMode`/
`varianceTotal` 26,20 y al estimado `SETTLED` (con sus banners y la identidad contable), y cayó en
`expect(Number(finalExpense.varianceAccountId)).toBe(variance2AccountId)` → **Expected 286,
Received 0**: el `LandedCostExpense.varianceAccountId` de la línea del PDE **final** llega
`null`/0. La causa medida: el **snapshot** `varianceAccountId` por línea sólo se persiste en el
**estimado** (`applyEstimate`, `landed-costs.service.ts:2790-2805`); el asiento de variación del
final usa el snapshot del estimado (`.014`, ya verificado en el test 2). Las aserciones del asiento
final del test 3 (que comprueban el debe en `.014` y la ausencia de `.013`) quedaron **después** del
punto de fallo y no llegaron a ejecutarse en run 1. **Triage: aserción del spec mal puesta, no
defecto de producto.** **Corrección (versión para run 2: 1 890 líneas, 75 455 B):** se quita ese
`expect` y se deja una nota en el spec (el snapshot sólo existe en el estimado; la verificación de
que la variación va a `.014` sigue en las líneas del asiento final). El run 2 relanza los mismos 4
specs. Detalle de la causa en §2.1 (el estimado guarda `varianceAccountId=.014`; el final no lo
persiste).

**Nota de versión.** El run 1 ejecutó la versión de **1 887 líneas / 75 220 B**; la versión para
run 2 —**1 890 líneas / 75 455 B**— sólo quita el `expect` de `finalExpense.varianceAccountId` y
añade la nota de 4 líneas; no cambia lógica ni otras aserciones.

### 3.3 Cobertura del spec nuevo (qué queda afirmado por interfaz)

| Afirmación | Cómo se mide |
|---|---|
| **Hueco previo real**: ningún Playwright configuraba el tipo con provisión/variación/clearing ni lo editaba por UI | `landed-cost-ui` creaba un tipo sólo con cuenta de gasto `.011` y reparto `QUANTITY` (y lo borraba); T1225–T1227 creaban el tipo por API con gasto + clearing + provisión + variación; el spec nuevo es el primero que recorre el maestro completo por UI y lo usa en un estimado y su variación |
| **Alta por UI con cuentas y plantilla** | `/landed-cost-types/new` → «Nuevo Tipo de Gasto de Importación»; `T1228-UI-<stamp>`, cuentas `.012`/`.001`/`.001`/`.013` por selector modal, `#lct-method=ROW_TOTAL`, `#lct-estimate-mode=FIXED`, importe 125.50; `POST` 201 con cuentas, plantilla, reparto, `ACTIVE`, `isSystem=false` y relaciones |
| **Validación cruzada visible** | clearing = gasto `.012` ⇒ error «La cuenta de tránsito/clearing no puede ser la misma que la cuenta de gasto.» visible y «Crear» deshabilitado; corregir a `.001` ⇒ error ausente y botón habilitado |
| **Listado** | `/landed-cost-types` filtrado: fila con nombre, las cuatro cuentas por código, `Importe fijo: 125.50`, «Por valor de la línea», «Activo» |
| **Ficha de sólo lectura** | `?view=1`: `h1` con el código; nombre/código/descripción disabled; los cuatro selectores con su código; `#lct-method=ROW_TOTAL` disabled; `#lct-estimate-mode=FIXED` disabled; importe 125.50 disabled; sin «Guardar cambios»; **sin botón «Editar»** en la ficha (la edición se entra desde «⋮ → Editar» del listado) |
| **Edición por UI** | Menú de la fila «⋮ → Editar» → `/landed-cost-types/:id`; nombre, descripción, variación `.013 → .014`, plantilla `PERCENT_VALUE` 2,5 → `PATCH` **200**; payload/respuesta y `GET`/listado confirman el cambio y que gasto, clearing, provisión, reparto y código siguen intactos; el listado ya no muestra `.013` |
| **Estimado `APPLIED` con el tipo de UI** | FCP directa → «Copiar a → Precio de Entrega» → gasto manual 200 con `expenseTypeId=typeId`; «Aplicar estimado» directo → `POST /landed-costs` 201 + `POST /landed-costs/:id/apply-estimate` 201 (exactamente esos dos POST); `APPLIED`/`isEstimate`/`varianceMode`, `expenseTotalBase=capitalizedTotal=200`, `cogsTotal=0`, `varianceTotal=0`, `transactionId>0`; gasto con `accountId=provisión .001` y **`varianceAccountId=.014`**; ítem `allocatedToInventory=200`/`allocatedToCogs=0`; UI: «Estimado devengado», badge «Estimado», sin «Aplicar estimado» |
| **Asiento del estimado** | 1 asiento `POSTED`: **Dr Inventario 200 / Cr Provisión 200**; D=C=200; sin gasto, variación ni clearing |
| **Provisiones pendientes y F4 excluye** | `estimates=1, receipts=0, pendingAmountBase=200, settledEstimates=0`; 1 provisión con origen la FCP directa (`receiptId=null`), `varianceMode=true`, `totalBase=200`, línea con `expenseTypeId=typeId` y `accrualAccountId`; `settled=[]`; F4 `pdeCount=0`, `varianceTotal=0`, `expenseTotalBase=0` |
| **FCP real (clearing) y auto-carga** | FCP real de gasto: 1 línea cantidad 1 × precio 260, `acctCode=.012` → `realBase` 226,20; `project-expenses` publica sólo esa FCP con `accountId=clearing`/`accountSource='JOURNAL'`; asiento de la FCP: debe clearing 226,20, debe gasto 0; segunda copia → auto-carga «Se cargaron automáticamente 1 gasto(s) del proyecto», importe ≈ `realAmount`, cuenta precargada clearing y se conserva al elegir el tipo |
| **Borrador del PDE final** | `POST /landed-costs` 201 → `DRAFT`, `isEstimate=false`, `estimateId=null`, `varianceMode=false`, `purchaseInvoiceId` = FCP directa, `projectId`; 1 gasto con `accountId=clearing`, traza a FCP real y línea, `amountBase=realBase`; badge «Borrador» |
| **«Aplicar costeo» → variación** | `POST /landed-costs/:id/apply` 201 → `APPLIED`, `varianceMode=true`, `estimateId`, `varianceTotal=26,20`, `expenseTotalBase=226,20`, `capitalizedTotal=200`, `cogsTotal=0`, identidad contable, `transactionId>0`; pantalla «Regularización aplicada», `+26,20`, «Reemplaza al PDE estimado #<id>» |
| **Estimado `SETTLED`** | `status='SETTLED'`, `isEstimate=true`, `varianceMode=true`, `settledByLandedCostId=finalId`, `settledById>0`, `settledAt`; mismo `transactionId`; `varianceTotal=0`, `capitalizedTotal=expenseTotalBase=200` |
| **Asiento del final y netos** | 1 asiento `POSTED`: Dr Provisión 200 + **Dr Variación 26,20 en `.014`** (ninguna línea en `.013`) / Cr Clearing 226,20; sin Inventario ni gasto; D=C; provisión neta 0 (Cr estimado 200 − Dr final 200); clearing neto 0 (Dr FCP 226,20 − Cr final 226,20) |
| **Provisiones settled** | `estimates=0, receipts=0, pendingAmountBase=0, settledEstimates=1, settledVarianceBase=26,20`, `provisions=[]`; `settled[0]` con final/estimado, `receiptId=null`, `purchaseInvoiceId=goodsInvoiceId`, `purchaseInvoiceCode`, `varianceMode=true`, `estimatedBase=200`, `actualBase=226,20`, `differenceBase=varianceBase=26,20` |
| **F4 API + UI (sólo el final)** | API: `pdeCount=1`, `varianceTotal=26,20`, `expenseTotalBase=226,20`, `capitalizedTotal=200`, `cogsTotal=0`, 1 proyecto y 1 PDE con la FCP directa de origen; UI `/reports/purchase-imports`: `purchase-import-card-variance` `Bs +26,20`, 1 fila con código, origen `FCP-…` y `+26,20` |
| **Clearing/provisiones por UI** | `/reports/landed-cost-clearing`: fila `clearing-report-settled-row-<finalId>` con final, estimado, FCP directa y `+26,20`; modo variación; `clearing-report-provisions-empty` visible |
| **Regresión de la invocación** | `purchase-import-estimate-ui` (2 tests; variación desde FCP directa; cuenta `.011` intacta), `landed-cost-ui` (2 tests; incluye su tipo por UI con `.011`/`QUANTITY`), `purchase-import-estimate-reception-ui` (2 tests; recepción manual con estimados) + `auth.setup` |

### 3.4 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1228 no toca backend) | conteo directo, 2026-12-22 |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **193 → 194** (+`landed-cost-types-estimate-ui.spec.ts`, 3 tests; 193 trackeados + 1 nuevo) | conteo directo; `git -C erp-frontend status --short` |
| Specs Playwright tocados | **1 nuevo** (`landed-cost-types-estimate-ui.spec.ts`, 1 890 líneas, 75 455 B); `landed-cost-ui`, `purchase-import-estimate-ui`, `purchase-import-estimate-reception-ui` y `auth.setup.ts` **sin cambios** (re-verificados en la invocación) | `git -C erp-frontend status --short`; `git diff --numstat` |
| From-zero (`recorrido-humano-desde-cero.spec.ts`) | **22 tests** (sin cambios: T1228 no lo toca) | conteo directo |
| Run 1 (antecedente, no final; 4 specs + `auth.setup`) | **9 passed · 1 failed**; 11,2 min; `EXIT=1`; `erp_test` restaurada `5412e635ce8b` (230 tablas); T1228 test 3: aserción sobre `finalExpense.varianceAccountId` (esperado 286, recibido 0; spec, no producto); tests 1–2 PASS; `landed-cost-ui`, `purchase-import-estimate-reception-ui` y `purchase-import-estimate-ui` 2/2 | `t1228-types-ui-run1.log` / `.json` |
| Run 2 (final; 4 specs + `auth.setup`) | **10/10 PASS**; 10,2 min; `EXIT=0`; `erp_test` restaurada `e45a9a12805a` (230 tablas); T1228 3/3 (8 518 · 4 206 · 6 151 ms), `landed-cost-ui` 2/2 (6 986 · 3 003 ms), `purchase-import-estimate-reception-ui` 2/2 (8 088 · 5 641 ms), `purchase-import-estimate-ui` 2/2 (4 526 · 6 332 ms) + `auth.setup` (10 923 ms); 0 timeouts transitorios; `PDE-1`/578 → `PDE-2`/579 (`varianceTotal` 26,20) | `t1228-types-ui-run2.log` / `.json` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1228-agents-figures.log` |
| Planes actualizados | T1227, T1226, T1225, T1224, T1223 y T1222 («Actualización T1228»); este plan | este repo |

### 3.5 Gates de la documentación T1228

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4361 ficheros (raíz 378 + backend-erp 1774 + erp-frontend 2209), medido con el spec T1228 aún sin commitear y el plan T1228 sin trackear; con ambos commiteados la medida derivará (erp-frontend 2210; raíz 379); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1228-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **10 entradas**: plan T1228 (completo), fila T1228 de `AUDIT.md`, añadidos de CHANGELOG #151, spec nuevo (completo), y añadidos de T1227/T1226/T1225/T1224/T1223/T1222 | `docs-t1228-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `VEREDICTO: VERDE` | `docs-t1228-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; sólo avisos LF→CRLF de git en docs y CHANGELOG) | `docs-t1228-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`) | `docs-t1228-typecheck-e2e.log` |

**Todos los gates de la redacción en verde** (encoding + R1/R2 + `audit:agents-figures` 30/30 +
`git diff --check` + `typecheck:e2e`). Los del agente `t1228-types-ui` / `t1221-playwright` (FE), en
§3.6.

### 3.6 Gates del agente `t1228-types-ui` / `t1221-playwright` (FE; medidos por la redacción sobre la versión final y reporte al root)

| Gate | Resultado |
|---|---|
| `prettier --check e2e/landed-cost-types-estimate-ui.spec.ts` | **exit 0** — «All matched files use Prettier code style!» (medido por la redacción sobre la versión final, 1 890 líneas) |
| `npm run typecheck:e2e` | **exit 0**, 0 errores |
| `node scripts/audit-e2e-conditional.mjs` | **exit 0** — **58** hallazgos en `e2e/`: R1 **17** (15 de entorno/proyecto, 2 marcados, 0 sin justificar), R2 **41** (41 marcadas, 0 sin justificar); **0 nuevos** en el spec nuevo (58 = misma cifra que T1227) |
| `npm run audit:fixtures:check` | **exit 0** — verde, sin regresiones |
| `npm run audit:tenant-day:check` | **exit 0** — autoprueba 27/27; `OK — sin regresiones (base: total=0 S1=17 S2=2 · actual: total=0 S1=17 S2=2)` |
| `npm run audit:ci` | **EXIT 0** (`docs-t1228-audit-ci.log`) |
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

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run 2 (final) combinado de los 4 specs — CERRADO: 10/10 PASS.** Run 2
   (`t1228-types-ui-run2.log` / `.json`; invocación `node node_modules\@playwright\test\cli.js test
   e2e/landed-cost-types-estimate-ui.spec.ts e2e/purchase-import-estimate-ui.spec.ts
   e2e/landed-cost-ui.spec.ts e2e/purchase-import-estimate-reception-ui.spec.ts
   --project=chromium --workers=1 --reporter=line,json`; Node **24.21.0**; inicio **22:20:19**, fin
   **22:30:28** local; **609,4 s / 10,2 min**; `10 passed (10.1m)`; `EXIT=0`; `erp_test` restaurada
   **`e45a9a12805a`** en 230 tablas; tenant E2E 385 `e2e-comercial`; 0 timeouts transitorios): **10/10
   PASS** — `auth.setup` + `landed-cost-types-estimate-ui` **3/3** (8 518 · 4 206 · 6 151 ms),
   `landed-cost-ui` **2/2** (6 986 · 3 003 ms), `purchase-import-estimate-reception-ui` **2/2**
   (8 088 · 5 641 ms), `purchase-import-estimate-ui` **2/2** (4 526 · 6 332 ms). **T1228 CERRADO:**
   tipo `T1228-UI-ZIKFL1`/304 por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación
   `.013`, `FIXED` 125,50 → validación cruzada OK → edición a variación `.014` + `PERCENT_VALUE` 2,5);
   estimado `PDE-1`/578 `APPLIED` (provisión `.001` + snapshot `.014`, Dr Inv 200 / Cr Provisión 200,
   provisiones 1, F4 0); FCP real `FCP-2`/832 (neto 226,20 → clearing) → `PDE-2`/579 `APPLIED`
   (`varianceTotal` 26,20, estimado `PDE-1`/578 `SETTLED`, asiento Dr Provisión 200 + Dr Variación
   26,20 (`.014`) / Cr Clearing 226,20, netos 0, F4 `pdeCount=1`, clearing UI OK). **Antecedente (no
   final; detalle en §3.2):** **run 1** (`t1228-types-ui-run1.log`/`.json`; 22:07:12→22:18:25; 11,2
   min; `EXIT=1`; `erp_test` restaurada `5412e635ce8b`, 230 tablas; tenant E2E 384 `e2e-comercial`):
   **9 passed · 1 failed** — T1228 test 3: `finalExpense.varianceAccountId` esperado 286, recibido 0
   (aserción del spec sobre un snapshot que sólo se persiste en el estimado; **spec, no producto**;
   corregido quitando el `expect` y dejando la verificación de `.014` en el asiento final; versión
   final 1 890 líneas / 75 455 B); tests 1–2 y los tres specs de regresión PASS.
2. **Hashes y cierre — CERRADOS por root:** FE `53457073`; raíz `cfc6226`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `cfc6226`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **T1216/T1217 — límites de la cobertura T1228:** el spec cubre la configuración del tipo por UI
   (alta/edición, cuentas, plantilla, reparto) y su uso por UI en un estimado y su regularización.
   **No** cubre: la plantilla aplicada por «Agregar costos sugeridos» en **recepción/PO** (Karma de
   T1216/T1217), **reparto distinto de `ROW_TOTAL`** en el costeo, **modo estándar** (estimado
   `CANCELLED`), **rechazos 400** del maestro (cuenta no LIABILITY/EXPENSE, tipos inactivos, etc.
   — Karma/backend), **importación/exportación CSV** de tipos ni **anular** el tipo/documentos
   (E2E backend), ni la recepción nacida de FRC/OC con estimados (scaffold en
   `purchase-import-frc-ui` / `purchase-import-fase2-ui`).
6. **M21 (T1226) — límites que siguen:** el bloque from-zero cubre variación desde FCP directa con
   setup API; siguen sin UI la captura de estimados en FRC/PO, la recepción estimada en el
   from-zero, el modo estándar, los rechazos 400 y la anulación del PDE final. La configuración del
   tipo por UI **ya está cubierta** en T1228 (tenant default seed).
7. **M20/M19/M18 (T1223/T1224) — límites:** siguen como estaban — NC de factura ya cobrada, NC de
   reserva (FRV), devolución física, aplicación del saldo a favor; cierre de la gestión real 2026
   con saldos de resultados.
8. **Comisiones por UI:** siguen los límites de T1223 (anulación/reverso de `POSTED` desde la UI,
   `accrue`, tramos por UI); no se tocó en T1228.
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

**Hallazgos T1228 (a tener en cuenta al seguir):**

- **(a) El hueco era real y de UI, no de producto:** el maestro de tipos ya aceptaba cuentas de
  clearing/provisión/variación y plantilla por UI; faltaba el recorrido Playwright que lo
  configurara y lo usara. El spec nuevo lo cubre sin tocar producto: BE `d1b3e5c5`, FE sólo spec.
- **(b) La validación cruzada es visible y bloquea:** con clearing = gasto aparece el error
  «La cuenta de tránsito/clearing no puede ser la misma que la cuenta de gasto.» y «Crear» queda
  deshabilitado; al corregir se habilita. Queda afirmado por UI, no sólo por backend.
- **(c) La edición por UI rige el costeo:** el tipo se edita a variación `.014`; el estimado nace
  con snapshot `.014` y el asiento final debita variación en `.014` (ninguna línea en `.013`). Es la
  prueba de que el costeo usa la configuración **editada** y no la inicial.
- **(d) El ruteo por clearing (T1212) cambia el asiento del real:** con el clearing del tipo, la FCP
  real de gasto **debita clearing** (no gasto) y `project-expenses` publica
  `accountId=clearing`/`accountSource='JOURNAL'`; la auto-carga precarga clearing y el PDE final lo
  acredita: Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20. En **nuestros** documentos
  el neto de provisión es 0 (Cr estimado 200 − Dr final 200) y el de clearing es 0 (Dr FCP 226,20 −
  Cr final 226,20).
- **(e) Cuenta `.012` para no mover el ruteo de `purchase-import-estimate-ui`:** el nuevo tipo usa
  gasto `6.1.2.01.012` (no `.011`) y clearing `1.1.3.02.001`; `landed-cost-ui` (`.011`/`QUANTITY`)
  y `purchase-import-estimate-ui` siguen verdes en la misma invocación.
- **(f) El estimado nace `APPLIED` con el tipo de UI y se auto-settlea:** `APPLIED`/`isEstimate` con
  asiento Dr Inventario 200 / Cr Provisión 200; `capitalizedTotal=200`, `cogsTotal=0`; provisiones
  `estimates=1, receipts=0`; F4 lo excluye (`pdeCount=0`); tras «Aplicar costeo» el estimado queda
  `SETTLED` conservando asiento y `transactionId`, y F4 cuenta sólo el final (`pdeCount=1`,
  `varianceTotal=26,20`).
- **(g) Documental:** `AGENTS.md` y las declaraciones **no cambian** (`date-class-apariciones`
  1768; `audit:agents-figures` 30/30); Playwright pasa de **193 a 194 specs**; from-zero sigue en
  **22 tests**; este plan y CHANGELOG FE #151 son nuevos.
- **(h) Ficha `?view=1` sin botón «Editar» (observación de UX, no defecto):** en modo lectura el
  formulario **no renderiza** un botón «Editar»; la edición se entra desde el listado (menú de la
  fila → «Editar»), que es el camino que usa el spec. No se toca producto; queda como observación.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1228-types-ui-run1.log` / `.json` | **Run 1 (antecedente, no final; 4 specs + `auth.setup`)**: **9 passed · 1 failed**; 11,2 min; `EXIT=1`; `erp_test` restaurada `5412e635ce8b` (230 tablas); tenant E2E 384 `e2e-comercial`; T1228 test 3: aserción sobre `finalExpense.varianceAccountId` (spec, no producto; corregida); tests 1–2 y regresión 2/2 (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1228-types-ui-run2.log` / `.json` | **Run 2 (final; 4 specs + `auth.setup`)**: **10/10 PASS** (10,2 min; `EXIT=0`; `erp_test` restaurada `e45a9a12805a`, 230 tablas; tenant E2E 385 `e2e-comercial`; sin timeouts transitorios); T1228 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2 + `auth.setup`; `PDE-1`/578 → `PDE-2`/579 (`varianceTotal` 26,20) (§3.1) |
| `%TEMP%\purchase-audit-fase2\t1228-run1-nonserver.txt`, `t1228-run2-nonserver.txt` | Salida de Playwright sin las líneas `[WebServer]` (runs 1 y 2) |
| `erp-frontend/e2e/landed-cost-types-estimate-ui.spec.ts` (nuevo; 1 890 líneas, 75 455 B, 3 tests) | Spec nuevo: tipo de gasto por UI (alta, validación cruzada, listado/ficha, edición) → estimado APPLIED con ese tipo → regularización en variación `.014` → F4/clearing (§2.1) |
| `erp-frontend/e2e/landed-cost-ui.spec.ts` (603 líneas, 2 tests) | Regresión de la invocación: tipo de gasto por UI con sólo cuenta de gasto `.011`/`QUANTITY` (y su borrado) + flujo de Precio de Entrega; sin cambios |
| `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` (1 231 líneas, 2 tests) | Regresión de la invocación: variación desde FCP directa (T1225; cuenta `.011`); sin cambios |
| `erp-frontend/e2e/purchase-import-estimate-reception-ui.spec.ts` (1 708 líneas, 2 tests) | Regresión de la invocación: recepción manual con estimados y variación (T1227); sin cambios |
| `AUDIT.md` (fila T1228) y `erp-frontend/CHANGELOG.md` (#151) | Ledger y CHANGELOG de la ronda |
| `docs/plans/certificacion-integral-t1227.md`, T1226, T1225, T1224, T1223, T1222 | Planes actualizados con bloque «Actualización T1228» |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1228 (22 tests; sin cambios) |
| `docs-t1228-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures` 30/30, `git diff --check`, `typecheck:e2e` |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1228-*` y `%TEMP%\docs-t1228-*`; no
hay `e2e-cert-retain.config.ts` en el árbol (los runs usan el arnés normal); **no se commitea ningún
temporal**.

---

## 6. Límites honestos

- **BE sin cambios; FE sólo spec + CHANGELOG:** T1228 añade
  `e2e/landed-cost-types-estimate-ui.spec.ts` (1 890 líneas, 3 tests) y **ninguna línea de
  producto**. `backend-erp` queda en `d1b3e5c5`; `erp-frontend` no toca `src/`. **On-prem** queda en
  **b.50/b.51** (sin re-despliegue; verificado en T1225); **Railway diferido**.
- **Cobertura nueva = configuración del tipo por UI y su uso en un estimado y su regularización en
  variación**, con setup API de proyecto, FCP directa de mercadería y FCP real de gasto; **no**
  cubre: plantilla usada por «Agregar costos sugeridos» en recepción/PO (Karma), reparto distinto de
  `ROW_TOTAL` en el costeo, modo estándar (estimado `CANCELLED`), rechazos 400 del maestro,
  importación/exportación CSV ni anular el tipo/documentos.
- **Datos del caso propios de la corrida**: proyecto `IMP-T1228-<stamp>`, tipo `T1228-UI-<stamp>`
  (creado y editado por UI), FCP directa `FCP-…`, FCP real `FCP-…`, PDE estimado `PDE-…` y PDE final
  `PDE-…`; importes: `GOODS_QTY=10`, `GOODS_PRICE=100`, `ESTIMATE_AMOUNT=200`,
  `REAL_EXPENSE_GROSS=260`, plantilla `FIXED=125.5` → `PERCENT_VALUE=2.5`;
  `realBase`/`varianceEsperada` se leen de la API (esperado: bruto 260 → neto 226,20 → variación
  26,20). `afterAll` **no anula** los documentos de una corrida verde (el estimado ya está
  `SETTLED`); sólo si el spec falla a medias (estimado aún `APPLIED`) lo **cancela** para no dejar
  una provisión abierta que ensucie los specs siguientes; el arnés de Playwright vuelca y restaura
  `erp_test`.
- **Run 2 (final; 4 specs + `auth.setup`, 10 tests): 10/10 PASS** (609,4 s / 10,2 min; `10 passed
  (10.1m)`; `EXIT=0`; `erp_test` restaurada `e45a9a12805a` en 230 tablas; tenant E2E 385
  `e2e-comercial`; 0 timeouts transitorios): `auth.setup` + T1228 3/3 (8 518 · 4 206 · 6 151 ms) +
  `landed-cost-ui` 2/2 (6 986 · 3 003 ms) + `purchase-import-estimate-reception-ui` 2/2 (8 088 ·
  5 641 ms) + `purchase-import-estimate-ui` 2/2 (4 526 · 6 332 ms). **Run 1 (antecedente, no
  final):** **9 passed · 1 failed** (T1228 test 3: aserción sobre `finalExpense.varianceAccountId`
  —esperado 286, recibido 0—; el snapshot sólo se persiste en el estimado; **spec, no producto**;
  corregido; 11,2 min; `EXIT=1`; `erp_test` restaurada `5412e635ce8b`, 230 tablas; tenant E2E 384
  `e2e-comercial`); detalle en §3.1–§3.2.
- **Ficha `?view=1` sin botón «Editar» (observación de UX, no defecto):** en modo lectura el
  formulario no renderiza un botón «Editar»; la edición se entra desde el listado (menú de la fila →
  «Editar»), que es el camino que usa el spec. No se toca producto.
- **Karma / pre-push / suites completas:** no corridos por esta redacción (el run es Playwright; el
  pre-push y `ci:local` los corre el root). No hay cambio de `src/` que exija Karma nueva.
- **Huecos previos que siguen abiertos:** plantilla en «Agregar costos sugeridos» de recepción/PO,
  captura de estimados en FRC/PO por UI, modo estándar, rechazos 400 y anulación del PDE final (E2E
  backend / Karma); T05–T11 NA en from-zero; inmutabilidad criptográfica no existe; `erp_db` con
  drift (no es base de certificación); `audit:line-accounts` y `audit:copiar-a:check` siguen como
  estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios). `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1228-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_TYPES_UI`~~ | **RESUELTO** en cabecera/§0/§3.1/§3.2/§3.4/§4/§5/§6/§7 | **Run 2 (final; 4 specs + `auth.setup`, 10 tests): 10/10 PASS** (609,4 s / 10,2 min; `10 passed (10.1m)`; `EXIT=0`; `erp_test` restaurada `e45a9a12805a`, 230 tablas; tenant E2E 385 `e2e-comercial`; 0 timeouts transitorios; por spec: T1228 3/3 [8 518 · 4 206 · 6 151 ms], `landed-cost-ui` 2/2 [6 986 · 3 003 ms], `purchase-import-estimate-reception-ui` 2/2 [8 088 · 5 641 ms], `purchase-import-estimate-ui` 2/2 [4 526 · 6 332 ms] + `auth.setup` [10 923 ms]); `t1228-types-ui-run2.log`/`.json`; `PDE-1`/578 `APPLIED` → `PDE-2`/579 `APPLIED` (`varianceTotal` 26,20; estimado `PDE-1`/578 `SETTLED`); run 1 como antecedente en §3.2 |
| `53457073` | cabecera, §2.3, §4, §7 | **Puesto**: commit de `erp-frontend` T1228 (spec nuevo + CHANGELOG #151; origin) |
| `cfc6226` | cabecera, §2.3, §4, §7 | **Puesto**: commit raíz T1228 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `cfc6226`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**. |
| `d1b3e5c5` | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222–T1228; origin = deploy) |
| on-prem b.50/b.51 | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: sin cambios de producto → sin re-despliegue (verificado en T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos) |
| Placeholder de la redacción | este plan | `docs-t1228` (task-162): creó este plan, actualizó T1227/T1226/T1225/T1224/T1223/T1222, `AUDIT.md` y CHANGELOG FE #151; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** `docs-t1228` (task-162) creó este plan, añadió «Actualización T1228» en
T1227/T1226/T1225/T1224/T1223/T1222, la fila T1228 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y la entrada **#151** de `erp-frontend/CHANGELOG.md`; **no tocó** producto, tests ni
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. Cerrados por el root: FE `53457073`, raíz `cfc6226`, cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `cfc6226`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**. El run 2
(final) cerró la parte de ejecución con **10/10 PASS**; el run 1 quedó como antecedente con su
triage en §3.2.
