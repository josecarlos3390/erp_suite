# T1226 — Certificación integral: M21 importación/landed-cost por interfaz en el from-zero (serie `LANDED_COST` creada por UI; estimado 200 → gasto real 260 → variación 26,20; F4, provisiones y clearing) — 21 → 22 tests; sin cambios de producto; BE `d1b3e5c5`; on-prem `b.50/b.51` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1226` (task-158) ·
> **Estado: CERRADO por el root.** **Base:** raíz `ba41d90` (cierre T1225); `backend-erp` `d1b3e5c5`;
> `erp-frontend` `23e881d1` (cierre T1225). **Hashes T1226:** BE `d1b3e5c5` (sin cambios) ·
> FE `3da895b9` · raíz `6dffd46`.
> **Run final (run 3, from-zero, 22 tests):** **22/22 PASS** (12,73 min; `22 passed (12.7m)`;
> `exit=0`; `erp_test` restaurada **`667e15ae5df7`** en 230 tablas; tenant **380** `humano-312183`,
> admin sub 526, sucursal 410, almacén 423). **M21 CERRADO**: `PDE-1`/578 `SETTLED`, final
> `PDE-2`/579, `varianceTotal` **26,20**, asiento **3446**; `avgCost` **18,933333 → 80,812121 →
> 98,993939**; valorización **888,93 → 1.088,93**; F4 `pdeCount=1`; clearing UI OK.
> **Antecedente (run 1, no final):** **21 passed · 1 failed** (M21, fallo de **precondición del
> spec**, no de producto: `ART-INV` en `ALM-02` estaba en **1**, no 0; lo deja M9 y M10–M20 no lo
> mueven); 12,9 min (`18:38:44→18:51:37`; `exit=1`; `erp_test` restaurada `8c08ef86b3a0`, 230
> tablas; tenant **378** `humano-583171`, admin sub 520, sucursal 406, almacén 419).
> **Antecedente (run 2, no final):** **21 passed · 1 failed** (M21, fallo de **aserción del
> spec**, no de producto: `project-expenses.amount` es el **neto** 226,20, no el bruto 260;
> `spec:8237`); 12,46 min (`18:54:28→19:06:56`; `exit=1`; `erp_test` restaurada **`172a90b6e329`**,
> 230 tablas; tenant **379** `humano-494681`, admin sub 523, sucursal 408, almacén 421). El
> estimado `PDE-1`/578 sí quedó afirmado por UI (`RECORRIDO_M21_UI_ESTIMADO`, asiento 3443):
> `avgCost` real del kardex **18,933333 → 80,812121 → 98,993939**, valorización **888,93 →
> 1.088,93**.
> **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `6dffd46`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**.
> **On-prem:** sin cambios de producto → queda en **b.50/b.51** (sin re-despliegue; verificado en
> T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos). **Railway: diferido** por
> decisión del usuario.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1225.md`](certificacion-integral-t1225.md)
> §4 (P1 #6: M21 — importación/landed-cost desde cero seguía **no incluido**). T1226 cierra **M21
> dentro del from-zero**: agrega un bloque **M21** al final de
> [`erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts`](../../erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts)
> (**+1 652 líneas**, 21 → **22 tests**) que recorre **por interfaz** la importación con **costo
> estimado** y su **regularización en variación P&L** sobre el **tenant from-zero real**: serie
> `LANDED_COST` creada **por UI**; FCP directa de mercadería por API en `ALM-02` (10 × `ART-INV` a
> 100; `ALM-02` ya trae **1 u.** del traspaso de M9 → queda en **11** con promedio ponderado
> (18,933333 × 1 + 87 × 10) / 11 ≈ **80,812121** y valorización **888,93**), estimado manual **200** →
> «Aplicar estimado» directo → `APPLIED`/`isEstimate`, Dr Inventario 200 / Cr Provisión 200,
> `avgCost` ≈ **98,993939** y valorización **1.088,93**; FCP de gasto real por API (260, neto
> **226,20**) → segunda copia a Precio de Entrega con auto-carga → «Guardar borrador» → «Aplicar
> costeo» → estimado `SETTLED`, `varianceTotal` **26,20**, asiento único Dr Provisión 200 + Dr
> Variación 26,20 / Cr Gasto 226,20, provisiones settled, F4 por UI+API (+26,20, `pdeCount` 1) y
> clearing por UI. Extra del from-zero: stock `ALM-02` **1 → 11** (compra; 11 tras estimado y
> final), kardex 11, valorización **888,93 → 1.088,93 → 1.088,93** (la variación no revalúa), CxC
> 300 y `advanceAR` 100 intactos, CxP 0 → 1.000 → 1.260.
>
> **Hallazgo análogo a M20 (serie `SALE_CANCELLATION`):** el from-zero **no tiene serie
> `LANDED_COST`** (M6 crea 14 series; ninguna es «Precio de entrega») y `nextDocumentCode(LANDED_COST)`
> **no tiene fallback** (si el tipo no tiene series → 400 «Defina primero una serie de numeración
> para LANDED_COST…»). M21 la crea **por UI** en `/document-series` («Precio de entrega»,
> `PDE-2026`, prefijo `PDE`, gestión 2026, por defecto; **idempotente**; log `RECORRIDO_M21_SERIE`)
> para que los PDE salgan `PDE-1`/`PDE-2`. **Sin cambios de producto** (sólo spec + documentación):
> `backend-erp` sigue en `d1b3e5c5`; on-prem queda **b.50/b.51** (sin re-despliegue); **Railway
> diferido**.
>
> **Insumos leídos (2026-12-22):** `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` (diff
> **+1 652/−13**; 7 111 → **8 750 líneas**; 267 310 → **338 146 B**; 21 → **22 tests**; un solo test
> M21 al final, tras M20), `backend-erp/src/document-series/document-series.service.ts`
> (`nextDocumentCode`, docblock y error L626-627), `document-series.constants.ts` (`LANDED_COST` →
> «Precio de entrega»), `landed-costs.service.ts` (L1410 y L1726: `nextDocumentCode(... LANDED_COST)`),
> logs `%TEMP%\purchase-audit-fase2\t1226-fromzero-run1.log`, `…run2.log` y `…run3.log` / `.meta`,
> T1225/T1224/T1223/T1222/T1221/T1220, `AUDIT.md` (fila T1225), `erp-frontend/CHANGELOG.md` #148,
> `git status` / `git diff` de los tres repos; `docs/plans/recorrido-humano-desde-cero.md` (sólo
> lectura; la edita `t1219-fromzero`, actualizada en T1226).
> Las cifras salen de esos logs/diffs; lo no medido queda como placeholder o como límite.

> **Actualización T1227 (2026-12-22) — ver [`certificacion-integral-t1227.md`](certificacion-integral-t1227.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1227 cierra o mueve:
> **costos estimados capturados en la RECEPCIÓN por UI (T1216) — CERRADO en spec nuevo**:
> `e2e/purchase-import-estimate-reception-ui.spec.ts` (nuevo; 1 708 líneas, 68 063 B; **2 tests
> seriales**; tenant default seed; **Playwright 192 → 193 specs**); setup API de proyecto
> `IMP-T1227-*`, tipo `T1227-R-*` (gasto `6.1.2.01.012` + **clearing** `1.1.3.02.001` + provisión
> `2.1.4.01.001` + variación `6.1.2.01.013`; la cuenta `.012` para no alterar el ruteo que espera
> `purchase-import-estimate-ui`) y FCP real de gasto (bruto 260 → neto 226,20). **Por UI**: recepción
> manual (`/purchase-receipts/new?manual=1`: `PROV-00001`, `ALM-02`, `ART-00002` × 10 con `Precio
> Unit.` 100 capturado en la grilla, proyecto en
> «Otros datos», «Costos estimados de importación» con tipo propio/descripción/200) → «Crear
> Recepción» → `REC-…` `CLOSED` con `estimatedCosts`, **PDE estimado** `APPLIED`/`isEstimate`/
> `varianceMode` (gastos a provisión), asiento **Dr Inventario 200 / Cr Provisión 200**, provisiones
> pendientes (`estimates=1, receipts=1`), **F4 `pdeCount=0`**, `totalCost = costoCompra + 200`,
> `unitCost = totalCost / 10`, `avgCost` ponderado, stock +10, detalle sólo lectura; FCP real por
> clearing (T1212; su asiento debita clearing 226,20) → «Copiar a → Precio de Entrega» desde la
> recepción → auto-carga de 1 gasto (cuenta clearing precargada) → tipo → «Guardar borrador»
> (`DRAFT`) → «Aplicar costeo» → estimado **`SETTLED`**, **`varianceTotal` 26,20**, asiento único
> **Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20** (sin Inventario ni gasto), **neto 0**
> de provisión y clearing en nuestros documentos, recepción y stock intactos; **F4 sólo el final**
> (API+UI; `pdeCount=1`, `varianceTotal` 26,20, origen `REC-…`) y clearing UI (fila settled, modo
> variación, sin pendientes); antecedentes: run 1 — 5 passed · 2 failed · 1 did not run (precio de
> línea en el spec: `ROW_TOTAL` sin base; `ECONNRESET` de entorno en `purchase-import-fase2-ui`);
> run 2 — 5 passed · 2 failed · 1 did not run (almacén de la línea en el spec: la cabecera `ALM-02`
> no pisa una línea con almacén ya asignado; `clearing-report-provisions-empty` colateral del
> estimado pendiente); run 3 (final, 4 specs + `auth.setup`): **8/8 PASS** (471,5 s / 7,8 min;
> `EXIT=0`; `erp_test` restaurada `3faac274c4b7`, 230 tablas; tenant E2E 383 `e2e-comercial`; sin
> timeouts transitorios; `REC-1`/918 → `PDE-1`/578 `APPLIED` → `PDE-2`/579 `APPLIED`, `varianceTotal`
> 26,20, asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20, provisión y clearing
> netos 0, F4 `pdeCount=1`, clearing UI OK; T1227 2/2 + `purchase-import-estimate-ui` 2/2 +
> `purchase-import-fase2-ui` 1/1 + `purchase-import-frc-ui` 2/2);
> **sin cambios de producto**: BE `d1b3e5c5`; **on-prem b.50/b.51 sin re-despliegue** (verificado en
> T1225); **Railway sigue diferido**; hashes FE `50eadbf9`, raíz `898d6fc`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `898d6fc`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**. `e2e-spec` **197**; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. Límites: recepción **manual**
> (el scaffold FRC/OC está en `purchase-import-frc-ui`/`purchase-import-fase2-ui`), tipo y proyecto
> por API; el almacén de la línea manda (la cabecera no pisa una línea con almacén ya asignado); no
> captura en PO, ni modo estándar, ni rechazos 400, ni edición del tipo por UI.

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

---

## 0. Resumen ejecutivo

**T1226 cierra M21 —la importación/landed-cost por interfaz en el from-zero, el hueco que T1224 y
T1225 dejaron declarado— sin tocar una línea de producto.** Hasta esta ronda, el recorrido humano
desde cero llegaba a **M20** (anulación de factura de venta por UI) y **no** tocaba la importación:
M21 figuraba como límite en T1224 §2.3 y T1225 §4. T1226 añade **un bloque M21** al final de la
spec from-zero (1 652 líneas nuevas, **1 test**, la spec pasa de **21 a 22 tests**): sobre el **tenant
from-zero ya operado** (M0–M20) crea la **serie `LANDED_COST` por UI** —hallazgo análogo a la serie
`SALE_CANCELLATION` de M20—, prepara **por API** un proyecto, un tipo de gasto con cuentas de
gasto/provisión/variación y dos FCP directas, y recorre **por interfaz** la cadena completa de
**estimado → gasto real → variación**:

1. **Estimado manual → APPLIED (`isEstimate`)**: FCP directa de mercadería (10 × `ART-INV` a 100 en
   `ALM-02`, proyecto) → «Copiar a → Precio de Entrega» → «Detalle» → «+ Agregar gasto» (tipo propio,
   importe **200**) → **«Aplicar estimado» directo sobre el PDE nuevo** (confirmación «Sí, aplicar
   estimado»): `POST /landed-costs` **201** (`DRAFT`) + `POST /landed-costs/:id/apply-estimate`
   **201**; exactamente esos dos POST; PDE **`APPLIED`**, `isEstimate=true`, `varianceMode=true`,
   `varianceTotal=0`, `expenseTotalBase=200`, `capitalizedTotal=200`, `cogsTotal=0`; cada gasto toma
   la **cuenta de provisión** del tipo; asiento único **Dr Inventario 200 / Cr Provisión 200**; el
   costo promedio de `ALM-02` pasa de ≈ **80,812121** a ≈ **98,993939** al capitalizar los 200 sobre
   las 11 u. (promedio ponderado) y la valorización de **888,93** a **1.088,93**; provisiones
   pendientes **200**; F4 lo **excluye** (`pdeCount=0`).
2. **Gasto real → PDE final → «Aplicar costeo»**: FCP de **gasto real** por API (línea de servicio
   `6.1.2.01.011`, bruto **260**, neto/base **226,20**, proyecto; `project-expenses` publica 1
   candidata) → segunda copia a Precio de Entrega → **auto-carga** de 1 gasto → tipo → «Guardar
   borrador» (`POST /landed-costs` **201**, `DRAFT` con traza) → «Aplicar costeo» («Sí, aplicar») →
   `POST /landed-costs/:id/apply` **201**: final **`APPLIED`**, `isEstimate=false`, `varianceMode=true`,
   `estimateId=<estimado>`, **`varianceTotal` 26,20**, `expenseTotalBase=226,20`,
   `capitalizedTotal=200`, `cogsTotal=0`; el estimado pasa a **`SETTLED`** (conserva su asiento y su
   `transactionId`); asiento **único** **Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20**
   (sin Inventario); provisiones **sin pendientes** y `settled[]` (estimado vs real); **F4 por UI y
   API** (`pdeCount=1`, `varianceTotal=26,20`, tarjeta «Variación P&L», fila del PDE) y **clearing
   por UI** (fila regularizada, modo variación, sin provisiones vigentes).
3. **Extra del from-zero**: `ALM-02` ya trae **1 u.** del traspaso de M9 y la FCP de mercadería la
   lleva a **11** (la cantidad entra al confirmar la FCP; el costeo no mueve cantidades); kardex 11;
   `avgCost` ≈ 80,812121 → **98,993939** → 98,993939; valorización 888,93 → **1.088,93** → 1.088,93
   (la variación va a P&L y no revalúa); CxC **300** y `advanceAR` **100** intactos (`netBalance`
   200), CxP **0 → 1.000 → 1.260**; `ALM-01` sigue con 1.

**Run final (run 3, from-zero, 22 tests): 22/22 PASS** (12,73 min; `exit=0`; `erp_test` restaurada
`667e15ae5df7`, 230 tablas; tenant 380 `humano-312183`; `PDE-1`/578 → `SETTLED`, final `PDE-2`/579,
`varianceTotal` 26,20, asiento 3446; `avgCost` 18,933333 → 80,812121 → 98,993939; valorización
888,93 → 1.088,93). Antecedente **run 1** (no final): **21 passed · 1 failed** —M21 cayó en la **precondición del spec** (`ALM-02` tenía 1 u. de M9, no 0), 12,9 min, `exit=1`, `erp_test` restaurada `8c08ef86b3a0` (230 tablas; tenant 378 `humano-583171`). **Antecedente run 2** (no final): **21 passed · 1 failed** —M21 llegó al estimado `PDE-1`/578 (asiento 3443; `avgCost` 18,933333 → 80,812121 → 98,993939; valorización 888,93 → 1.088,93) y falló en la aserción del **neto** de `project-expenses` (`amount` 226,20 vs bruto 260; spec, no producto), 12,46 min, `exit=1`, `erp_test` restaurada `172a90b6e329`, tenant 379 `humano-494681`; ver §3.2.

| Frente T1226 | Movimiento | Estado |
|---|---|---|
| **M21 — importación/landed-cost por UI en el from-zero** (hueco declarado en T1224 §2.3 / T1225 §4) | Bloque **M21** nuevo al final de `e2e/recorrido-humano-desde-cero.spec.ts` (+1 652 líneas; **1 test**; 21 → **22 tests**): serie `LANDED_COST` por UI (`PDE-2026`, idempotente) → setup API (proyecto `IMP-T1226-*`, tipo `T1226-F-*`, FCP directa de mercadería y FCP de gasto real) → por UI estimado 200 → «Aplicar estimado» → APPLIED/isEstimate → FCP de gasto real 260 → segunda copia con auto-carga → «Guardar borrador» → «Aplicar costeo» → SETTLED / `varianceTotal` 26,20 / asiento único / provisiones settled / F4 UI+API / clearing UI | **CERRADO — run 3 (final) 22/22 PASS (12,73 min; `667e15ae5df7`)**: `PDE-1`/578 → SETTLED, `PDE-2`/579, `varianceTotal` 26,20, asiento 3446 |
| **Hallazgo análogo a M20**: el from-zero no tiene serie `LANDED_COST` y `nextDocumentCode` no tiene fallback | M6 crea **14** series y ninguna es «Precio de entrega»; el backend responde 400 «Defina primero una serie de numeración para LANDED_COST…»; M21 la crea **por UI** (`PDE-2026`, prefijo `PDE`, gestión 2026, por defecto; idempotente; `RECORRIDO_M21_SERIE`). **No se toca producto** | **CERRADO en el spec** (decisión: alta por UI, como M20) |
| **Extra from-zero**: stock/kardex/valorización y saldos previos | `ALM-02` **1 → 11** (1 u. de M9 + 10 × `ART-INV` a 100; costo de compra 87); `ALM-01` sigue 1; `avgCost` ponderado ≈ 80,812121 → **98,993939** → 98,993939; valorización 888,93 → **1.088,93** → 1.088,93; CxC 300 y `advanceAR` 100 intactos; CxP 0 → 1.000 → 1.260 | Afirmado en el bloque M21 |
| **Recuentos / producto / despliegue** | from-zero **21 → 22 tests**; Playwright **192 specs** (spec modificado, **no** nuevo); `e2e-spec` **197**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; **BE sin cambios** `d1b3e5c5`; **FE sólo spec** (+ CHANGELOG #149); on-prem **b.50/b.51** (sin re-despliegue; verificado en T1225), Railway diferido | **BE sin cambios** / **on-prem sin cambios** / **Railway diferido** |

**En una frase:** T1226 lleva al **from-zero** el recorrido de **importación/landed-cost por interfaz**
(serie `LANDED_COST` creada por UI, estimado 200 → gasto real 260 → `SETTLED`/`varianceTotal` 26,20 →
asiento único de variación → F4 y clearing), con las comprobaciones extra de stock, kardex,
valorización y saldos, **sin tocar producto**: BE `d1b3e5c5`, on-prem **b.50/b.51** sin re-despliegue,
Railway diferido; **from-zero 22 tests**.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar el hueco concreto que T1224 §2.3 y T1225 §4 seguían listando como pendiente:
llevar a **Playwright de interfaz dentro del from-zero** el recorrido de **importación/landed-cost**
que T1225 ya había cubierto sobre el **tenant default seed** (`purchase-import-estimate-ui`), pero
ahora sobre el **tenant que nace vacío** y con sus **maestros reales** (proveedor/cliente/almacenes/
artículo/cuentas creados por M2–M9) y con la **parametrización previa mínima por API**. En concreto:

1. **Agregar** un bloque **M21** al final de `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts`
   (un test serial; la spec pasa de 21 a 22 tests) que, partiendo del estado que deja M20, recorra
   **por UI** la cadena **estimado manual → «Aplicar estimado» → FCP de gasto real → PDE final →
   «Aplicar costeo» → F4 → clearing**, y verifique por **API** estado, asientos, provisiones,
   stock/kardex/valorización y saldos.
2. **Resolver el hallazgo del from-zero**: la serie **`LANDED_COST`** no existe (M6 crea 14 series)
   y `nextDocumentCode` no tiene fallback; crear **`PDE-2026`** («Precio de entrega», prefijo `PDE`,
   gestión 2026, por defecto) **por la pantalla Series de numeración**, de forma **idempotente**,
   para que los PDE salgan **`PDE-1`/`PDE-2`** — el mismo patrón con el que M20 creó
   `SALE_CANCELLATION`/`CAN-2026`.
3. **Afirmar el extra del from-zero**: `ALM-02` 1 → 11 (la unidad previa es la del traspaso de M9),
   `ALM-01` intacto (1), kardex 11, `avgCost` ponderado ≈ 80,812121 → **98,993939** → 98,993939,
   valorización 888,93 → **1.088,93** → 1.088,93, CxC 300 y `advanceAR` 100 intactos, CxP
   0 → 1.000 → 1.260.
4. **Declarar límites con honestidad**: el setup de **proyecto, tipo de gasto y FCPs es por API**
   (no hay configuración del tipo por UI en este recorrido); **no** se cubre FRC/PO/recepción
   estimada, ni el **modo estándar** (sin `varianceAccountId`), ni la edición del tipo/plantilla por
   UI, ni rechazos 400, ni la anulación del PDE final; M21 cubre **variación desde FCP directa** en
   el from-zero.
5. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright sigue en **192 specs**
   (spec modificado, no nuevo); from-zero **21 → 22 tests**; `date-class-apariciones` **1768**;
   `audit:agents-figures` **30/30**; actualizar `AUDIT.md` (fila T1226), CHANGELOG FE **#149** y
   T1225/T1224/T1223/T1222/T1221/T1220 con bloque «Actualización T1226»; `AGENTS.md`/declaraciones
   sólo si alguna cifra cambia.

**No es objetivo de T1226:** tocar producto (`backend-erp/src` y `erp-frontend/src` quedan como
estaban); re-desplegar on-prem (sin cambios de producto queda en **b.50/b.51**, verificado en
T1225); reintentar Railway (diferido por el usuario); re-correr la suite backend completa ni el
Playwright funcional completo ni el pre-push (lo hace el root); editar
`docs/plans/recorrido-humano-desde-cero.md` (lo edita `t1219-fromzero`); commitear (lo hace el root).

**Alcance real del bloque M21:** cubre **modo variación desde FCP directa** en el **tenant
from-zero**; el **setup** de proyecto, tipo de gasto (con `accrualAccountId` + `varianceAccountId`)
y las **dos FCP** (mercadería directa en `ALM-02` y gasto real en `ALM-01`) es por **API**; es
**UI** la serie `LANDED_COST`, «Copiar a → Precio de Entrega», el gasto estimado manual, «Aplicar
estimado», la auto-carga del gasto real, «Guardar borrador», «Aplicar costeo», el informe F4 y el
clearing/provisiones. **No** cubre: FRC/PO (captura de estimados), edición por UI del
tipo/plantilla/cuentas, modo estándar, rechazos 400 (política mixta, gasto trazado, tipo sin
provisión) ni la anulación del PDE final (todos ellos, E2E backend).

---

## 2. Cambios T1226

### 2.1 Bloque M21 nuevo en `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` (+1 652/−13; 21 → 22 tests)

**Archivo:** `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` — **+1 652/−13 líneas**
(7 111 → **8 750 líneas**; 267 310 → **338 146 B**; 21 → **22 tests**): el bloque M21 se agrega al
final, después de M20, y se actualiza la **cabecera** del fichero (alcance **T1219–T1226**, 22
tests, M21 incluido con su setup acotado; 13 líneas reemplazadas); **ningún otro archivo de
producto o de test cambia**. La spec mantiene
`test.describe.configure({ mode: 'serial', timeout: 1_800_000 })` y `test.setTimeout(1_800_000)`;
**1 test** nuevo (`M21 · importación/landed-cost por interfaz: estimado 200 → gasto real 260 →
variación 26,20 (F4 + provisiones)`), serial, mismo `page`/tenant from-zero (línea **7367** en la
versión final). M0–M20 **no se tocan**. Los datos del caso son
propios de la corrida (`IMP-T1226-<stamp>`, `T1226-F-<stamp>`); el arnés de Playwright vuelca y
restaura `erp_test` (no anula documentos).

**Dependencia del estado previo (lo deja M20, con la unidad que dejó M9):** `ART-INV` con **1** en
el almacén principal y **1** en `ALM-02` (traspaso de M9, `stockBase2 + 1`; **no** 0); CxC del
`Cliente Recorrido` **300**; `advanceAR` **100**; CxP del `Proveedor Recorrido` **0**. El bloque lo
afirma antes de empezar (no lo da por supuesto) y **lee del kardex** el `avgCost` real de partida
(18,933333), sin fijarlo a mano; el run 1 falló precisamente por asumir `ALM-02 = 0` (ver §3.2) y la
versión final calcula los promedios ponderados desde ese estado real.

**Setup (API, documentado; maestros por código/nombre, nunca por posición):**

- **Maestros reales del from-zero:** proveedor `Proveedor Recorrido`, cliente `Cliente Recorrido`,
  almacén principal (`isDefault`) y **`ALM-02`** (transitorio, creado por M9), artículo **`ART-INV`**
  (nombre exacto), cuentas del chart M4: **`6.1.2.01.011`** (gasto `EXPENSE`), **`2.1.4.01.001`**
  (provisión `LIABILITY`), **`6.1.2.01.013`** (variación `EXPENSE`) y **`1.1.3.01.001`** (inventario
  `ASSET`) —se afirma que gasto, provisión y variación son **tres cuentas distintas** y que
  `ART-INV` a nivel `ITEM` tiene la matriz artículo-almacén de `ALM-02` apuntando a
  `1.1.3.01.001` (M7b/M9)—. `GET /auth/me` da la sucursal por defecto.
- **Proyecto** `IMP-T1226-<stamp>` (`POST /projects`).
- **Tipo de gasto propio** `T1226-F-<stamp>` (`POST /landed-cost-types`) con `accountId` (gasto),
  **`accrualAccountId` (provisión)**, **`varianceAccountId` (variación)**,
  `defaultAllocationMethod: 'ROW_TOTAL'`. Es la **configuración previa por API** documentada: el
  seed/from-zero no trae tipos con esas cuentas y la pantalla del maestro es opt-in.
- **FCP directa de mercadería** (`POST /purchase-invoices/manual` + `confirm`; `isReserve='N'`,
  `projectId` heredado, `projectCode` en la línea, **10 u. de `ART-INV` a 100** en `ALM-02`):
  `FCP-…` **`OPEN`**, sin recepción, con proyecto; `GET /landed-costs/invoice/:id` la da por
  elegible (`existingLandedCosts: []`, 1 ítem en `ALM-02`). Confirmar la FCP lleva el stock de
  `ALM-02` de **1 a 11**, contabiliza el asiento de compra (debe Inventario `1.1.3.01.001`; costo
  unitario **87** = 100 bruto con IVA 13 %), deja kardex 11 y `avgCost` ponderado
  `(18,933333 × 1 + 87 × 10) / 11 ≈ 80,812121` (valorización **888,93**) y sube la CxP a **1.000**.
- **FCP de gasto real** (`POST /purchase-invoices/manual` + `confirm`): 1 línea de servicio con
  `acctCode` **`6.1.2.01.011`**, bruto **260**, descripción `Flete real E2E T1226`, `projectCode`,
  almacén principal; `GET /landed-costs/project-expenses?projectId=…` publica **sólo** esa FCP
  candidata con su línea (`amount` = subtotal **226,20**, `amountBase` 226,20 —el bruto 260 es el `total` de la FCP—, `accountId` = gasto, `projectCode`); la
  spec **lee de la API** `realBase`/`realAmount` y calcula `varianceEsperada = round2(realBase − 200)`
  (esperado **26,20**). La CxP sube a **1.260**.

**Recorrido del test (por bloques, como está en el spec):**

0. **Maestros y estado anterior**: lecturas/afirmaciones de los maestros reales y de los saldos
   previos (ver arriba); matrices artículo-almacén; `ART-INV` en `ALM-02` → inventario
   `1.1.3.01.001`.
1. **Serie `LANDED_COST` por UI** (`/document-series` → «Nueva serie» → tipo **«Precio de entrega»**,
   `code` **`PDE-<año>`** (año del tenant, `PDE-2026`), `name` «Precios de entrega 2026», prefijo
   **`PDE`**, número inicial 1, gestión 2026, por defecto → «Crear serie»). Es **idempotente**:
   consulta `/document-series?docType=LANDED_COST&active=true` y sólo crea si no existe; afirma que
   queda la serie activa con ese código. Evidencia `RECORRIDO_M21_SERIE`.
2. **Estimado manual por UI** (primera fase del test M21): `/purchase-invoices/:id` → «Copiar a → Precio de Entrega»
   → `/landed-costs/new?invoiceId=…` («Nuevo Precio de Entrega»); origen `pde-origin-invoice` =
   «Factura de Compra `FCP-…`»; proyecto (`#lc-project .prj-selected-code` = `IMP-T1226-…`); ayuda
   `pde-estimate-help`; `pde-apply-estimate` **deshabilitado** sin gastos; «Detalle» sin gastos
   pendientes («Sin gastos pendientes del proyecto»); «+ Agregar gasto» (1 fila; tipo propio; la
   cuenta de gasto propuesta es `6.1.2.01.011`; descripción `Flete estimado T1226 (manual)`; importe
   **200**). Luego **«Aplicar estimado» directo sobre el PDE nuevo** (sin «Guardar borrador»;
   confirmación «Sí, aplicar estimado»): `POST /landed-costs` **201** (`DRAFT`) y `POST
   /landed-costs/:id/apply-estimate` **201**; se afirma que los POST son **exactamente**
   `['/landed-costs', '/landed-costs/<id>/apply-estimate']`. Respuesta del apply: **`APPLIED`**,
   `isEstimate=true`, `varianceMode=true`, `estimateId=null`, `varianceTotal=0`,
   `expenseTotalBase=200`, `capitalizedTotal=200`, `cogsTotal=0`, `purchaseInvoiceId` = FCP directa,
   `purchaseReceiptId=null`, `projectId`, `transactionId>0`; 1 gasto con `expenseTypeId` = tipo
   propio, **`accountId` = provisión (`accrualAccountId`)**, snapshot `varianceAccountId`, `amountBase=200`,
   descripción, **sin traza** (`purchaseInvoiceId`/`purchaseInvoiceItemId` null); `estimateId` = id
   del borrador creado. Pantalla: banner `landed-cost-status-banner` **«Estimado devengado»**; ya
   no hay `pde-apply-estimate`, ni banner de variación, ni `landed-cost-replaces-estimate`; badge
   **«Estimado»** y URL `/landed-costs/:id` **en la misma instancia** (sin recarga). API: 1 asiento
   `POSTED` **Dr Inventario 200 / Cr Provisión 200** (totales 200/200; sin gasto ni variación); 1
   gasto. Stock/kardex/costo: `ALM-02` sigue **11** y `ALM-01` **1**; `avgCost` ≈ **80,812121 →
   98,993939** (`(80,812121 × 11 + 200) / 11`); valorización **1.088,93** (888,93 + 200). Provisiones (`/reports/landed-cost-provisions?projectId=…`):
   `estimates=1`, `receipts=0`, `pendingAmountBase=200`, `settledEstimates=0`, 1 provisión
   (`landedCostId`/`code` del estimado, `varianceMode=true`, `receiptId=null`, `purchaseInvoiceId`/code
   de la FCP directa, `projectId`, `totalBase=200`, 1 línea con `accrualAccountId`); `settled=[]`.
   **F4** (`/reports/purchase-imports-by-project?projectId=…`): **`pdeCount=0`**, `varianceTotal=0`
   (el estimado no cuenta como costeo aplicado). Evidencia `RECORRIDO_M21_UI_ESTIMADO`.
3. **PDE final con el gasto real por UI** (segunda fase del test M21): FCP de gasto real por API → **misma FCP directa →
   «Copiar a → Precio de Entrega»**; en «Detalle», la **auto-carga** dice «Se cargaron
   automáticamente 1 gasto(s) del proyecto»; la fila trae el código de la FCP de gasto y el importe
   igual a `realAmount`; se asigna el **tipo propio** (la cuenta de gasto ya viene de la FCP real);
   **«Guardar borrador»** → `POST /landed-costs` **201** → `DRAFT`, `isEstimate=false`,
   `estimateId=null`, `varianceMode=false`, `purchaseInvoiceId` = FCP directa, `projectId`, 1 gasto
   con el tipo propio, `accountId` = gasto, **conserva la traza** (`purchaseInvoiceId` = FCP de
   gasto, `purchaseInvoiceItemId` = su línea), `amountBase=realBase`; la UI navega a
   `/landed-costs/:id` y muestra el badge **«Borrador»**. **«Aplicar costeo»** (espera el `<button>`
   interno habilitado tras el preview; confirmación «Sí, aplicar») → `POST /landed-costs/:id/apply`
   **201**: **`APPLIED`**, `isEstimate=false`, `varianceMode=true`, `estimateId=<estimado>`,
   **`varianceTotal = varianceEsperada` (26,20)**, `expenseTotalBase=realBase` (226,20),
   `capitalizedTotal=200`, `cogsTotal=0`, identidad `capitalizedTotal + cogsTotal + varianceTotal =
   expenseTotalBase`, `transactionId>0`, `purchaseInvoiceId` = FCP directa, `projectId`.
4. **Pantalla y API del final**: banner **«Regularización aplicada»**; banner de variación visible;
   `landed-cost-variance-total` con `+26,20`; `landed-cost-replaces-estimate` = «Reemplaza al PDE
   estimado #<id>»; ya no está `pde-apply-estimate`. El estimado queda **`SETTLED`**, `isEstimate=true`,
   `settledByLandedCostId` = final, `settledById>0`, `settledAt` no nulo y **mismo `transactionId`**
   (no se toca su asiento). Detalle final: 1 asiento `POSTED`; **debe provisión 200**, **debe
   variación 26,20**, **haber gasto `realBase` 226,20**; **sin inventario**; cuadrado (D = C al
   céntimo). Stock/kardex/costo: `ALM-02` sigue **11**, `ALM-01` **1**, `avgCost` sigue ≈ **98,993939**
   y valorización **1.088,93** (la variación va a P&L; no revalúa). Provisiones: `estimates=0`,
   `pendingAmountBase=0`, `settledEstimates=1`, `settledVarianceBase=26,20`, `provisions=[]`,
   `settled[0]` con `finalLandedCostId`/`finalCode`, `estimateId`/`estimateCode`, `receiptId=null`,
   `purchaseInvoiceId`/`code` de la FCP directa, `projectId`, `varianceMode=true`,
   `estimatedBase=200`, `actualBase=226,20`, `differenceBase=varianceBase=26,20`, `settledAt`.
   Saldos: CxC **300**, `advanceAR` **100**, `netBalance` **200**; CxP **1.260**. Evidencia
   `RECORRIDO_M21_UI_FINAL` y `RECORRIDO_M21_UI`.
5. **F4 por UI y API**: `/reports/purchase-imports` (`purchase-import-title`), el selector
   `#pi-project` ofrece el proyecto, «Generar» dispara `GET /reports/purchase-imports-by-project?projectId=…`
   **200**: `pdeCount=1`, `varianceTotal=26,20`, `expenseTotalBase=226,20`, `capitalizedTotal=200`,
   `cogsTotal=0`; 1 proyecto y 1 PDE (el final: `APPLIED`, `varianceTotal=26,20`,
   `capitalizedTotal=200`, `cogsTotal=0`). Tarjeta `purchase-import-card-variance` = **`Bs +26,20`**;
   tabla `purchase-import-pdes-table` con 1 fila: código del final, origen `FCP-…` y variación
   `+26,20`.
6. **Clearing/provisiones por UI**: `/reports/landed-cost-clearing` (`clearing-report-title`),
   `GET /reports/landed-cost-provisions` **200**; fila `clearing-report-settled-row-<finalId>` visible
   con `finalCode`, `estimateCode` y `+26,20`; modo `clearing-report-settled-mode-<finalId>` =
   variación; `clearing-report-provisions-empty` visible (sin pendientes).

**Logs que emite el bloque** (para el triage y la evidencia): `RECORRIDO_M21_SERIE`,
`RECORRIDO_M21_MAESTROS`, `RECORRIDO_M21_UI_ESTIMADO`, `RECORRIDO_M21_UI_FINAL`, `RECORRIDO_M21_UI`.

### 2.2 Hallazgo: la serie `LANDED_COST` no existe en el from-zero (se crea por UI) — análogo a M20

- **M6 no la crea.** `TIPOS_USADOS`/`SERIES_DEF` de la spec from-zero enumeran **14** tipos
  (Pedido de venta `PED`, Entrega `DEL`, Factura de venta `FVE`, Nota de crédito `NCR`, Devolución
  de venta `DEV`, Pago recibido `RCB`, Pedido de compra `PDC`, Recepción `REC`, Factura de compra
  `FCP`, Pago efectuado `PAG`, Entrada `ENT`, Salida `SAL`, Traspaso `TRA`, Ajuste `AJU`); ninguno
  es **«Precio de entrega»** / `LANDED_COST`. El seed de un tenant vacío tampoco la trae.
- **El backend no cae a un generador clásico.** `LandedCostsService` pide el código con
  `documentSeries.nextDocumentCode(..., DocumentType.LANDED_COST, ...)`
  (`backend-erp/src/landed-costs/landed-costs.service.ts:1410` y `:1726`); `nextDocumentCode`
  documenta «Si el tipo no tiene series → 400 con mensaje accionable (no hay fallback clásico)» y
  lanza `BadRequestException` con el literal «Defina primero una serie de numeración para
  LANDED_COST (Administración → Series de numeración)…» (`document-series.service.ts:626-627`;
  `DocumentType.LANDED_COST` se rotula «Precio de entrega» en `document-series.constants.ts:403`).
- **Solución (sin producto): crear la serie por UI**, como M20 hizo con `SALE_CANCELLATION`: en
  `/document-series` → «Nueva serie» → tipo **«Precio de entrega»**, `code` **`PDE-2026`**
  (`PDE-<año>` del tenant), `name` «Precios de entrega 2026», prefijo **`PDE`**, número inicial 1,
  gestión 2026, por defecto. Es **idempotente** (si ya existiera una serie activa de
  `LANDED_COST`, no se crea y se usa su código) y se afirma que la serie activa esperada existe.
  Con ella los dos PDE del caso salen **`PDE-1`** (estimado) y **`PDE-2`** (final). Evidencia:
  `RECORRIDO_M21_SERIE`.
- **Precedente:** la misma clase de hueco que T1224 documentó para `SALE_CANCELLATION` en M20
  (`CAN-2026`); no se cambia el seed ni M6 en esta ronda: el alta es **por interfaz**, como la haría
  una persona.

### 2.3 Backend sin cambios; frontend sólo spec; on-prem y Railway

- **Backend:** T1226 **no toca `src/` de backend**. `backend-erp` queda en **`d1b3e5c5`** (sin
  commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba verde).
- **Frontend:** T1226 sólo toca **`e2e/recorrido-humano-desde-cero.spec.ts`** (+1 652/−13) y
  `CHANGELOG.md` (#149); **ningún `src/`** ni otro spec. El commit FE de T1226 y el commit raíz los
  hace el root; hashes en `3da895b9` / `6dffd46`.
- **On-prem.** Sin cambios de producto → **no se re-despliega**: queda en **b.50/b.51** (demo b.50
  632 s, TLS b.51 181 s; health 200; conteos idénticos; verificado en T1225). UAT `erp_uat2` no
  re-verificada por la redacción.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1226 no lo intenta ni lo
  trata como pendiente de esta ronda.

---

## 3. Resultados medidos

### 3.1 Run final (run 3; from-zero, 22 tests) — CERRADO: 22/22 PASS

**Run 3 (final)** (`%TEMP%\purchase-audit-fase2\t1226-fromzero-run3.log` / `.meta`; invocación
`playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --no-deps --workers=1
--reporter=line`; inicio **19:08:13**, fin **19:20:57** hora local; **12,73 min** de pared; `exit=0`;
**22 passed (12.7m)**; `erp_test` restaurada **`667e15ae5df7`** en **230 tablas**; tenant **380**
`humano-312183`, admin «Admin Recorrido» (sub **526**), sucursal **410**, almacén **423**; 3 líneas
`timeout exceeded`/`prisma:error` transitorias entre M2 y M3, sin efecto: 22/22 PASS).

| Medida (run 3 final) | Resultado | Evidencia |
|---|---|---|
| Run 3 (22 tests, `--project=chromium --no-deps --workers=1`) | **22/22 PASS**; **12,73 min** (19:08:13→19:20:57; `exit=0`); `erp_test` restaurada **`667e15ae5df7`** (230 tablas) | `t1226-fromzero-run3.log` / `.meta` |
| Tenant / contexto | id **380** · slug **`humano-312183`** · admin «Admin Recorrido» (sub **526**) · sucursal **410** · almacén **423** | `RECORRIDO_CONTEXTO` |
| M0–M20 (precedentes) | **21/21 PASS** | log run 3 |
| **M21 — serie** | `existiaAntes:false` → creada por UI **`PDE-2026`** (tipo «Precio de entrega», prefijo `PDE`, gestión 2026, por defecto); `activas:1` | `RECORRIDO_M21_SERIE` |
| **M21 — maestros / estado previo** | `ALM-01` **1** y `ALM-02` **1** (`ART-INV`, 1 u. de M9); cuentas M4: gasto `6.1.2.01.011`:128168, provisión `2.1.4.01.001`:128088, variación `6.1.2.01.013`:128170, inventario `1.1.3.01.001`:128027; proyecto **`IMP-T1226-ZBTMXC`**/129; tipo **`T1226-F-ZBTMXC`**/304; CxC 300; `advanceAR` 100; CxP 0 | `RECORRIDO_M21_MAESTROS` |
| **M21 — FCP directa de mercadería** | `FCP-3`/833, 10 × `ART-INV` a 100 = **1.000**, proyecto; `ALM-02` **1 → 11**; costo unitario **87**; kardex 11 / `avgCost` **80,812121** / valorización **888,93**; CxP **0 → 1.000** | `RECORRIDO_M21_MAESTROS` |
| **M21 — estimado 200 por UI** | **`PDE-1`/578**, asiento/`transactionId` **3444**: `APPLIED`, `isEstimate=true`, `varianceMode=true`, `estimateId=null`, `varianceTotal=0`, `expenseTotalBase=200`, `capitalizedTotal=200`, `cogsTotal=0`; 2 líneas Dr Inventario 200 / Cr Provisión 200; `avgCost` **18,933333 → 80,812121 → 98,993939**; valorización **888,93 → 1.088,93**; `ALM-02` 11; provisiones **1/200**; F4 `pdeCount=0` | `RECORRIDO_M21_UI_ESTIMADO` |
| **M21 — FCP de gasto real (API)** | `FCP-4`/834, línea de servicio `6.1.2.01.011` (ítem 871), **total 260**, `amount`/`amountBase` **226,20** (neto; `realAmount=realBase=226.2`), `varianceEsperada=26.2`; CxP **1.000 → 1.260** | `RECORRIDO_M21_UI` |
| **M21 — PDE final por UI** | **`PDE-2`/579**, asiento/`transactionId` **3446**: `APPLIED`, `isEstimate=false`, `varianceMode=true`, `estimateId=578`, **`varianceTotal=26,20`**, `expenseTotalBase=226,20`, `capitalizedTotal=200`, `cogsTotal=0`, 3 líneas Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; estimado **`SETTLED`**; `avgCost` sigue **98,993939** y valorización **1.088,93**; `ALM-02` 11; provisiones **0 pendientes**, `settledEstimates=1`, `settledVarianceBase=26,2`; CxC **300**, `advanceAR` **100**, CxP **1.260**; F4 `pdeCount=1`, `varianceTotal=26,2` | `RECORRIDO_M21_UI_FINAL`, `RECORRIDO_M21_UI` |

**Evidencia literal (líneas del run 3):**

- `RECORRIDO_M21_SERIE {"existiaAntes":false,"codigo":"PDE-2026","activas":1}`
- `RECORRIDO_M21_MAESTROS {"tenantSlug":"humano-312183","branchId":410,"proveedorId":660,"clienteId":659,"itemId":6330,"almacenPrincipalId":423,"almacenTransitoId":424,"cuentas":{"gasto":"6.1.2.01.011:128168","provision":"2.1.4.01.001:128088","variacion":"6.1.2.01.013:128170","inventario":"1.1.3.01.001:128027"},"projectId":129,"projectCode":"IMP-T1226-ZBTMXC","typeId":304,"typeCode":"T1226-F-ZBTMXC","goodsInvoiceId":833,"goodsInvoiceCode":"FCP-3","goodsTotal":1000,"goodsItemId":870,"costoUnitarioCompra":87,"stockPrincipalAntes":1,"stockTransitoAntes":1,"stockTransitoTrasCompra":11,"cxcAntes":300,"advanceAntes":100,"cxpAntes":0,"cxpTrasCompra":1000}`
- `RECORRIDO_M21_UI_ESTIMADO {"estimateId":578,"estimateCode":"PDE-1","estimateTransactionId":3444,"estado":"APPLIED","isEstimate":true,"varianceMode":true,"expenseTotalBase":200,"capitalizedTotal":200,"cogsTotal":0,"asientoId":3444,"debeInventario":200,"haberProvision":200,"lineas":2,"stockTransitoAntes":1,"stockTransito":11,"costoUnitarioCompra":87,"avgCostTransitoAntes":18.933333,"avgCostTrasCompra":80.812121,"valuedBalanceTrasCompra":888.93,"avgCostTrasEstimado":98.993939,"valuedBalance":1088.93,"provisionesPendientes":1,"provisionPendienteBase":200,"f4PdeCount":0}`
- `RECORRIDO_M21_UI_FINAL {"finalId":579,"finalCode":"PDE-2","estado":"APPLIED","isEstimate":false,"varianceMode":true,"estimateId":578,"varianceTotal":26.2,"expenseTotalBase":226.2,"capitalizedTotal":200,"cogsTotal":0,"asientoId":3446,"debeProvision":200,"debeVariacion":26.2,"haberGasto":226.2,"lineasFinal":3,"estimadoEstado":"SETTLED","avgCost":98.993939,"valuedBalance":1088.93,"provisionesPendientes":0,"settledEstimates":1,"settledVarianceBase":26.2,"f4PdeCount":1,"f4VarianceTotal":26.2,"cxc":300,"advanceAR":100,"cxp":1260}`
- `RECORRIDO_M21_UI {"projectId":129,"projectCode":"IMP-T1226-ZBTMXC","typeId":304,"typeCode":"T1226-F-ZBTMXC","expenseAccountId":128168,"accrualAccountId":128088,"varianceAccountId":128170,"inventoryAccountId":128027,"goodsInvoiceId":833,"goodsInvoiceCode":"FCP-3","goodsTotal":1000,"expenseInvoiceId":834,"expenseInvoiceCode":"FCP-4","expenseTotal":260,"expenseItemLineId":871,"realAmount":226.2,"realBase":226.2,"varianceEsperada":26.2,"estimateId":578,"estimateCode":"PDE-1","estimateTransactionId":3444,"finalId":579,"finalCode":"PDE-2","stockPrincipalAntes":1,"stockTransitoAntes":1,"stockTransitoTrasCompra":11,"stockTransitoTrasEstimado":11,"stockTransitoTrasFinal":11,"costoUnitarioCompra":87,"costoPromedioTrasEstimado":98.99393936363636,"cxcAntes":300,"advanceAntes":100,"cxpAntes":0,"cxpTrasCompra":1000,"cxpTrasGasto":1260,"cxpFinal":1260,"provisionesAntes":0,"provisionesPendientesEstimado":1,"provisionesPendientesFinal":0,"settledFinal":1}`

**Lectura.** El **run 3 (final) pasa los 22 tests** y cierra M21 por interfaz en el from-zero: la
serie `PDE-2026` se creó por UI (`existiaAntes:false`), la FCP directa de mercadería (`FCP-3`/833)
llevó `ALM-02` de **1 a 11** (`ALM-01` sigue 1) con `avgCost` **80,812121** y valorización
**888,93**, el estimado `PDE-1`/578 quedó `APPLIED`/`isEstimate` con asiento **3444** (Dr Inventario
200 / Cr Provisión 200), `avgCost` **98,993939** y valorización **1.088,93**, provisiones pendientes
200 y F4 `pdeCount=0`; la FCP de gasto real (`FCP-4`/834, total 260, neto 226,20) alimentó el PDE
final `PDE-2`/579 (`APPLIED`, `varianceMode`, `varianceTotal` **26,20**, capitalizado 200, COGS 0,
asiento **3446**: Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20), el estimado pasó a
**`SETTLED`**, las provisiones quedaron settled (0 pendientes, `settledVarianceBase` 26,2), el
`avgCost` y la valorización no cambiaron con la variación (98,993939 y 1.088,93), F4 devolvió
`pdeCount=1` y `varianceTotal=26,2`, el clearing mostró la fila settled y sin provisiones vigentes,
CxC 300 y `advanceAR` 100 quedaron intactos y la CxP terminó en 1.260. **Sin fallos de producto ni de
spec en el run final; run 1 y run 2 quedan como antecedentes con su triage (abajo).**

### 3.2 Antecedentes: run 1 (precondición de stock) y run 2 (aserción del neto de `project-expenses`); no producto

**Run 1 (antecedente, no final)** (`%TEMP%\purchase-audit-fase2\t1226-fromzero-run1.log` / `.meta`;
invocación `playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --no-deps
--workers=1 --reporter=line`; inicio **18:38:44**, fin **18:51:37** hora local; **12,89 min** de
pared; `exit=1`): **21 passed · 1 failed** (`1 failed`, `21 passed (12.9m)`); `erp_test` restaurada
**`8c08ef86b3a0`** en **230 tablas**; tenant **378** `humano-583171` (admin «Admin Recorrido», sub
**520**; sucursal **406**; almacén **419**). M0–M20: **21/21 PASS**. **Único fallo: M21**, en la
tercera comprobación del bloque, **antes** de emitir cualquier `RECORRIDO_M21*` y de entrar en la
UI:

```
e2e/recorrido-humano-desde-cero.spec.ts:7481
Error: ART-INV en ALM-02 debe estar en 0 antes de la importación
expect(received).toBe(expected) // Object.is equality
Expected: 0
Received: 1
```

`stockPrincipalAntes = 1` (M20) sí pasó; lo que falló fue `stockTransitoAntes`: el bloque M21
asumía `ALM-02 = 0`, pero **M9 deja 1 unidad de `ART-INV` en `ALM-02`** (traspaso de 1 desde el
principal: `stockBase2 + 1`, spec L1784-1798) y M10–M20 no la mueven. **Triage: fallo de
precondición del propio spec, no de producto.** De esa suposición (`ALM-02` vacío) derivaban
`0 → 10`, `avgCost 87 → 107` y valorización `870 → 1.070`; con 1 u. previa el costo medio de
`ALM-02` incorpora ese costo inicial y las expectativas cambian. Corrección (t1219-fromzero/root):
leer el estado real de partida de `ALM-02` (1 u., su `avgCost`/valorización) y calcular desde él
las expectativas, o vaciar `ALM-02` en un setup documentado; después relanzar. **No es defecto de
producto ni de la UI** (M21 no llegó a pulsar nada). **Incidente de entorno:** 8 líneas
`timeout exceeded when trying to connect`/`prisma:error` entre M2 y M3 (L2682-2716; un
`GET /setup/status → 500` transitorio); M2/M3 pasaron y no se repitió. El run final (run 3) está en §3.1; run 1 y run 2
no son el resultado final.

**Run 2 (antecedente, no final)** (`%TEMP%\purchase-audit-fase2\t1226-fromzero-run2.log` / `.meta`;
inicio **18:54:28**, fin **19:06:56** hora local; **12,46 min** de pared; `exit=1`): **21 passed · 1
failed** (`21 passed (12.4m)`); `erp_test` restaurada **`172a90b6e329`** en **230 tablas**; tenant
**379** `humano-494681` (admin «Admin Recorrido», sub **523**; sucursal **408**; almacén **421**).
M0–M20: **21/21 PASS**. **M21 llegó hasta la UI y afirmó el estimado**: emitió
`RECORRIDO_M21_SERIE` (`existiaAntes:false`, `PDE-2026`, `activas:1`), `RECORRIDO_M21_MAESTROS`
(proyecto `IMP-T1226-ZBBW8H`, tipo `T1226-F-ZBBW8H`, FCP de mercadería `FCP-3`/833, `ALM-02`
**1 → 11**, costo unitario 87, CxC 300, `advanceAR` 100, CxP 0 → 1.000) y
`RECORRIDO_M21_UI_ESTIMADO`: **`PDE-1`/578**, `transactionId`/asiento **3443**, `APPLIED`,
`isEstimate=true`, `varianceMode=true`, 200/200/0, Dr Inventario 200 / Cr Provisión 200 (2 líneas),
`avgCost` del kardex real **18,933333 → 80,812121 → 98,993939**, valorización **888,93 → 1.088,93**,
provisiones 1/200 y F4 `pdeCount=0`. Falló después, al leer `project-expenses` de la FCP de gasto
real, en `spec:8237`: `expect(realAmount).toBeCloseTo(REAL_EXPENSE_GROSS, 2)` → **Expected 260,
Received 226.2**. **Triage: fallo de aserción del propio spec, no de producto.**
`findProjectExpenses` (`backend-erp/src/landed-costs/landed-costs.service.ts:998-1002, 1042-1043`)
publica `amount = line.subtotal` (**neto**) y `amountBase = subtotal × tasa`; el bruto 260 es el
`total` de la FCP (ya afirmado con `storedGasto.total`). La spec T1225 sólo exigía
`realAmount > 0` (L878-881) y `realBase ≈ 226,20`; M21 añadió de más `realAmount ≈ 260`.
**Corrección (t1219-fromzero/root):** `realAmount ≈ 226,20` (o `= realBase`) y mantener
`storedGasto.total = 260`; actualizar también los comentarios/valores de ejemplo del spec a los
reales del from-zero (18,933333 → 80,812121 → 98,993939; 888,93 → 1.088,93). **Nota (no bloquea):** los
comentarios y algunos mensajes de aserción del spec aún citan valores de ejemplo
35,31/82,300909/905,31/100,482727/1.105,31; **no** son los producidos por el from-zero (el kardex
real da 18,933333 y ss.; las aserciones comparan contra la fórmula calculada y **pasaron**). Queda
como observación de limpieza para una próxima edición del spec; no se toca ahora que el run 3 está
verde y el root lo commitea. 5 líneas
`timeout exceeded`/`prisma:error` transitorias entre M2 y M3 (sin efecto). `RECORRIDO_M21_UI_FINAL`
y `RECORRIDO_M21_UI` aún no se emitieron (sí en run 3). El run final (run 3) está en §3.1.

### 3.3 Cobertura del bloque M21 (qué queda afirmado por interfaz)

| Afirmación | Cómo se mide |
|---|---|
| **Serie `LANDED_COST` ausente en from-zero → creada por UI** | `/document-series` → «Nueva serie» → «Precio de entrega», `PDE-2026`, `PDE`, gestión 2026, por defecto; idempotente; activa esperada; los PDE salen `PDE-1`/`PDE-2` (`RECORRIDO_M21_SERIE`) |
| **Maestros reales del from-zero y cuentas M4** | `Proveedor Recorrido`, `Cliente Recorrido`, `ART-INV`, `ALM-02` transitorio; cuentas `6.1.2.01.011` gasto / `2.1.4.01.001` provisión / `6.1.2.01.013` variación / `1.1.3.01.001` inventario (distintas, con sus tipos); matriz `ART-INV`/`ALM-02` → `1.1.3.01.001` |
| **Estado real de partida (corrección tras run 1)** | `ALM-02` con **1** u. de `ART-INV` (traspaso de M9; no 0); `avgCost` y valorización de partida leídos del kardex (`avgCost > 0`; esperado 18,933333), no fijados a mano; `ALM-01` 1; CxC 300; `advanceAR` 100; CxP 0 |
| **FCP directa de mercadería (API)** | `FCP-…` `OPEN`, `isReserve='N'`, sin recepción, proyecto; 10 × `ART-INV` a 100 = 1.000; stock `ALM-02` **1 → 11** y `ALM-01` sigue 1; asiento de compra con Inventario; costo unitario 87; kardex 11 / `avgCost` ponderado ≈ **80,812121** / valorización **888,93**; CxP 0 → 1.000 (`RECORRIDO_M21_MAESTROS`) |
| **Estimado manual y «Aplicar estimado» directo** | 1 `POST /landed-costs` 201 (`DRAFT`) + 1 `POST /landed-costs/:id/apply-estimate` 201; exactamente esos dos POST; `APPLIED`/`isEstimate`/`varianceMode`, `estimateId=null`, `varianceTotal=0`, `expenseTotalBase=200`, `capitalizedTotal=200`, `cogsTotal=0`; gasto con cuenta de **provisión** y snapshot de variación; sin traza; pantalla «Estimado devengado», badge «Estimado», URL `/landed-costs/:id` en la misma instancia (`RECORRIDO_M21_UI_ESTIMADO`) |
| **Asiento del estimado y su efecto en inventario** | 1 asiento `POSTED`: Dr Inventario 200 / Cr Provisión 200; sin gasto ni variación; `avgCost` ≈ 80,812121 → **98,993939**; valorización 888,93 → **1.088,93**; stock 11; `ALM-01` 1 |
| **Provisiones pendientes y F4 que excluye el estimado** | `estimates=1`, `pendingAmountBase=200`, `settledEstimates=0`, `settled=[]`, 1 provisión con `varianceMode=true`, `receiptId=null` y origen FCP directa; F4 `pdeCount=0`, `varianceTotal=0` |
| **FCP de gasto real (API)** | línea de servicio `6.1.2.01.011`, bruto 260 → base **226,20**; `project-expenses` con 1 sola candidata; `realBase`/`realAmount` leídos de API; `varianceEsperada = 26,20`; CxP 1.000 → **1.260** |
| **PDE final con gasto real por UI** | segunda copia → auto-carga «1 gasto(s) del proyecto» → tipo → «Guardar borrador» (`DRAFT`, traza a FCP de gasto) → «Aplicar costeo» → `APPLIED`, `isEstimate=false`, `varianceMode=true`, `estimateId=<estimado>`, `varianceTotal=26,20`, `expenseTotalBase=226,20`, `capitalizedTotal=200`, `cogsTotal=0`, identidad, `transactionId>0`; pantalla «Regularización aplicada» / `+26,20` / «Reemplaza al PDE estimado #<id>» |
| **Regularización en variación** | estimado `SETTLED` (mismo `transactionId`, `settledByLandedCostId=final`, `settledById>0`, `settledAt`); asiento único Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20, sin Inventario, cuadrado; `avgCost` sigue ≈ 98,993939 y valorización 1.088,93; stock 11 |
| **Provisiones settled** | `estimates=0`, `pendingAmountBase=0`, `settledEstimates=1`, `settledVarianceBase=26,20`, `provisions=[]`; `settled[0]` con final/estimado, `receiptId=null`, origen FCP directa, `varianceMode=true`, `estimatedBase=200`, `actualBase=226,20`, `differenceBase=varianceBase=26,20`, `settledAt` |
| **Saldos previos** | CxC 300 y `advanceAR` 100 intactos (`netBalance` 200); CxP 1.260; `ALM-01` sigue 1 |
| **F4 por UI + API** | `/reports/purchase-imports`: `pdeCount=1`, `varianceTotal=26,20`, `expenseTotalBase=226,20`, `capitalizedTotal=200`, `cogsTotal=0`, 1 proyecto y 1 PDE final; tarjeta «Variación P&L» `Bs +26,20`; fila con código, origen `FCP-…` y `+26,20` |
| **Clearing por UI** | `/reports/landed-cost-clearing`: fila `clearing-report-settled-row-<finalId>` con final, estimado y `+26,20`; modo variación; `clearing-report-provisions-empty` visible |

### 3.4 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1226 no toca backend) | conteo directo, 2026-12-22 |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **192 specs** (sin cambio de número: `recorrido-humano-desde-cero.spec.ts` es spec existente modificado) | conteo directo; `git status` FE |
| From-zero (`recorrido-humano-desde-cero.spec.ts`) | **21 → 22 tests** (+M21; 7 111 → 8 750 líneas; 267 310 → 338 146 B) | `git -C erp-frontend diff --numstat`; conteo directo |
| Specs tocados | **1** (`e2e/recorrido-humano-desde-cero.spec.ts`, +1 652/−13); ningún otro spec ni `src/` | `git -C erp-frontend status --short`; `git diff --numstat` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** → **30/30** (`figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=1768 instrumento=1768 esperado=1768) | `docs-t1226-agents-figures.log` |
| Planes actualizados | T1225, T1224, T1223, T1222, T1221 y T1220 («Actualización T1226»); este plan | este repo |
| `docs/plans/recorrido-humano-desde-cero.md` | lo edita `t1219-fromzero` (actualizado en T1226; la redacción no lo toca) | `git status` raíz |

### 3.5 Gates de la documentación T1226

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4358 ficheros (raíz 376 + backend-erp 1774 + erp-frontend 2208); R1 **0**; R2 **24**, las 24 cubiertas por declaración (0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas) | `docs-t1226-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **10 entradas**: plan T1226 (completo), fila T1226 de `AUDIT.md`, añadidos de CHANGELOG #149, añadidos del spec from-zero (+1 652/−13), añadidos de T1225/T1224/T1223/T1222/T1221/T1220 | `docs-t1226-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768** | `docs-t1226-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0`, `BE_EXIT=0`, `FE_EXIT=0`; sólo avisos LF→CRLF de git en docs y CHANGELOG) | `docs-t1226-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`) | `docs-t1226-typecheck-e2e.log` |

**Todos los gates de la redacción en verde** (encoding + R1/R2 + `audit:agents-figures` 30/30 + `git diff --check` + `typecheck:e2e`).

### 3.6 Gates del agente `t1219-fromzero` (FE; medidos por la redacción y reporte al root)

| Gate | Resultado |
|---|---|
| `npx prettier --check e2e/recorrido-humano-desde-cero.spec.ts` | **exit 0** — «All matched files use Prettier code style!» (medido por la redacción) |
| `npm run typecheck:e2e` | **exit 0**, 0 errores (§3.5) |
| `node scripts/audit-e2e-conditional.mjs` | **exit 0** — **58** hallazgos en `e2e/`: R1 **17** (15 de entorno/proyecto, 2 marcados, 0 sin justificar), R2 **41** (41 marcadas, 0 sin justificar); la guarda idempotente de la serie lleva `// conditional-ok:`; **57 → 58** (+1 marcado, 0 sin justificar) respecto de T1225 |
| `git diff --check` | **exit 0** (§3.5) |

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

> **Actualización T1227 (2026-12-22) — ver [`certificacion-integral-t1227.md`](certificacion-integral-t1227.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1227 cierra o mueve:
> **costos estimados capturados en la RECEPCIÓN por UI (T1216) — CERRADO en spec nuevo**:
> `e2e/purchase-import-estimate-reception-ui.spec.ts` (nuevo; 1 708 líneas, 68 063 B; **2 tests
> seriales**; tenant default seed; **Playwright 192 → 193 specs**); setup API de proyecto
> `IMP-T1227-*`, tipo `T1227-R-*` (gasto `6.1.2.01.012` + **clearing** `1.1.3.02.001` + provisión
> `2.1.4.01.001` + variación `6.1.2.01.013`; la cuenta `.012` para no alterar el ruteo que espera
> `purchase-import-estimate-ui`) y FCP real de gasto (bruto 260 → neto 226,20). **Por UI**: recepción
> manual (`/purchase-receipts/new?manual=1`: `PROV-00001`, `ALM-02`, `ART-00002` × 10 con `Precio
> Unit.` 100 capturado en la grilla, proyecto en
> «Otros datos», «Costos estimados de importación» con tipo propio/descripción/200) → «Crear
> Recepción» → `REC-…` `CLOSED` con `estimatedCosts`, **PDE estimado** `APPLIED`/`isEstimate`/
> `varianceMode` (gastos a provisión), asiento **Dr Inventario 200 / Cr Provisión 200**, provisiones
> pendientes (`estimates=1, receipts=1`), **F4 `pdeCount=0`**, `totalCost = costoCompra + 200`,
> `unitCost = totalCost / 10`, `avgCost` ponderado, stock +10, detalle sólo lectura; FCP real por
> clearing (T1212; su asiento debita clearing 226,20) → «Copiar a → Precio de Entrega» desde la
> recepción → auto-carga de 1 gasto (cuenta clearing precargada) → tipo → «Guardar borrador»
> (`DRAFT`) → «Aplicar costeo» → estimado **`SETTLED`**, **`varianceTotal` 26,20**, asiento único
> **Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20** (sin Inventario ni gasto), **neto 0**
> de provisión y clearing en nuestros documentos, recepción y stock intactos; **F4 sólo el final**
> (API+UI; `pdeCount=1`, `varianceTotal` 26,20, origen `REC-…`) y clearing UI (fila settled, modo
> variación, sin pendientes); antecedentes: run 1 — 5 passed · 2 failed · 1 did not run (precio de
> línea en el spec: `ROW_TOTAL` sin base; `ECONNRESET` de entorno en `purchase-import-fase2-ui`);
> run 2 — 5 passed · 2 failed · 1 did not run (almacén de la línea en el spec: la cabecera `ALM-02`
> no pisa una línea con almacén ya asignado; `clearing-report-provisions-empty` colateral del
> estimado pendiente); run 3 (final, 4 specs + `auth.setup`): **8/8 PASS** (471,5 s / 7,8 min;
> `EXIT=0`; `erp_test` restaurada `3faac274c4b7`, 230 tablas; tenant E2E 383 `e2e-comercial`; sin
> timeouts transitorios; `REC-1`/918 → `PDE-1`/578 `APPLIED` → `PDE-2`/579 `APPLIED`, `varianceTotal`
> 26,20, asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20, provisión y clearing
> netos 0, F4 `pdeCount=1`, clearing UI OK; T1227 2/2 + `purchase-import-estimate-ui` 2/2 +
> `purchase-import-fase2-ui` 1/1 + `purchase-import-frc-ui` 2/2);
> **sin cambios de producto**: BE `d1b3e5c5`; **on-prem b.50/b.51 sin re-despliegue** (verificado en
> T1225); **Railway sigue diferido**; hashes FE `50eadbf9`, raíz `898d6fc`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `898d6fc`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**. `e2e-spec` **197**; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. Límites: recepción **manual**
> (el scaffold FRC/OC está en `purchase-import-frc-ui`/`purchase-import-fase2-ui`), tipo y proyecto
> por API; el almacén de la línea manda (la cabecera no pisa una línea con almacén ya asignado); no
> captura en PO, ni modo estándar, ni rechazos 400, ni edición del tipo por UI.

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

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run final from-zero (22 tests) — CERRADO: 22/22 PASS.** Run 3 (`t1226-fromzero-run3.log` /
   `.meta`; invocación `playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium
   --no-deps --workers=1 --reporter=line`; 19:08:13→19:20:57; **12,73 min**; `exit=0`): **22/22
   PASS**; `erp_test` restaurada **`667e15ae5df7`** en 230 tablas; tenant **380** `humano-312183`;
   M21 `PDE-1`/578 → `SETTLED`, final `PDE-2`/579, `varianceTotal` 26,20, asiento 3446; `avgCost`
   18,933333 → 80,812121 → 98,993939; valorización 888,93 → 1.088,93. **Antecedentes:** run 1 (21
   passed · 1 failed: precondición de stock `ALM-02`, spec, no producto; 12,9 min; `exit=1`;
   `8c08ef86b3a0`) y run 2 (21 passed · 1 failed: aserción del neto de `project-expenses`, spec, no
   producto; 12,46 min; `exit=1`; `172a90b6e329`); detalle en §3.1/§3.2.
2. **Hashes y cierre — CERRADOS por root:** FE `3da895b9`; raíz `6dffd46`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `6dffd46`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**.
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue;
   verificado en T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos). UAT
   `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **M21 — límites de la cobertura T1226:** el recorrido cubre **modo variación desde FCP directa**
   en el from-zero, con **setup API** de proyecto/tipo (gasto + provisión + variación) y las dos
   FCPs. **No** cubre: configuración del **tipo de gasto por UI** (ni edición de plantilla/cuentas),
   captura de estimados en **FRC/PO** por UI, **recepción estimada**, **modo estándar** (sin
   `varianceAccountId`), rechazos 400 (política mixta, gasto trazado, tipo sin provisión) ni la
   anulación del PDE final (E2E backend). Tampoco cubre importación con **FRC/PO/recepción** en el
   from-zero: el caso es **FCP directa** en `ALM-02`.
6. **M20 (T1224) — límites:** cubre una factura de venta a crédito (OPEN) de hoy; no una cobrada o
   parcialmente cobrada, ni compra, ni fecha distinta de hoy.
7. **From-zero M19/M18:** siguen como en T1223/T1224 — faltan por UI: NC de factura ya cobrada, NC
   de reserva (FRV), devolución física, aplicación del saldo a favor; cierre de la gestión real 2026
   con saldos de resultados.
8. **Comisiones por UI:** siguen los límites de T1223 (anulación/reverso de `POSTED` desde la UI,
   `accrue`, tramos por UI); no se tocó en T1226.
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

**Hallazgos T1226 (a tener en cuenta al seguir):**

- **(a) El hueco era real y de parametrización del from-zero, no de producto:** M6 crea 14 series
  y ninguna es `LANDED_COST`; `nextDocumentCode(LANDED_COST)` no cae a un generador clásico y
  devuelve 400 con el mensaje accionable. Se resuelve igual que M20 con `SALE_CANCELLATION`: la
  serie se crea **por UI** (`PDE-2026`, prefijo `PDE`), idempotente; no se toca seed ni M6.
- **(b) La variación desde FCP directa también funciona en el from-zero** con cuentas del chart M4
  (`6.1.2.01.011` gasto, `2.1.4.01.001` provisión, `6.1.2.01.013` variación, `1.1.3.01.001`
  inventario) y el artículo `ART-INV` (nivel ITEM con matriz en `ALM-02` → `1.1.3.01.001`);
  `6.1.2.01.013` es una cuenta de gasto de M4 reutilizada como variación P&L vía el tipo.
- **(c) El inventario se capitaliza en el estimado, sobre el stock real de `ALM-02`:** `ALM-02`
  arranca con **1 u.** (M9) y la FCP de mercadería la lleva a **11**; el promedio ponderado pasa de
  ≈ **80,812121** a ≈ **98,993939** (se capitalizan 200 sobre 11 u.) y la valorización de **888,93**
  a **1.088,93**; la regularización en variación **no revalúa** (≈98,993939 y 1.088,93 se
  mantienen) y el asiento final no toca Inventario. `ALM-01` (1) y la cantidad de `ALM-02` (11) no
  cambian con el costeo; la cantidad entra al confirmar la FCP de mercadería.
- **(d) El estimado no cuenta en F4:** con el estimado `APPLIED`, F4 devuelve `pdeCount=0` y
  `varianceTotal=0`; sólo el PDE final `APPLIED` (no estimado) entra en F4 con variación 26,20.
- **(e) La auto-carga del gasto real** trae exactamente **1** gasto del proyecto al repetir «Copiar
  a → Precio de Entrega»; el borrador conserva la traza a la FCP de gasto; el estimado nace sin
  traza a factura real.
- **(f) El estimado conserva su asiento/`transactionId` al pasar a `SETTLED`;** la regularización es
  un asiento **único** del PDE final (Dr Provisión + Dr Variación / Cr Gasto real), sin tocar
  inventario ni el asiento del estimado.
- **(g) El from-zero no se rompe:** CxC 300 y `advanceAR` 100 intactos (`netBalance` 200); la CxP
  del proveedor sube por las dos FCP (0 → 1.000 → 1.260); `ALM-01` sigue con 1.
- **(h) Documental:** `AGENTS.md` y las declaraciones **no cambian** (`date-class-apariciones`
  1768; `audit:agents-figures` 30/30); Playwright sigue en **192 specs** (spec modificado, no
  nuevo); from-zero pasa de 21 a **22 tests**; este plan y CHANGELOG FE #149 son nuevos.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs del from-zero viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1226-fromzero-run1.log` / `.meta` | **Run 1 (antecedente, no final)**: **21 passed · 1 failed** (M21, precondición de stock `ALM-02` = 0 vs **1** real; fallo del spec, no de producto); 12,89 min; `exit=1`; `erp_test` restaurada `8c08ef86b3a0` (230 tablas); tenant 378 `humano-583171` (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1226-fromzero-run2.log` / `.meta` | **Run 2 (antecedente, no final)**: **21 passed · 1 failed** (M21 llegó al estimado `PDE-1`/578, asiento 3443, `avgCost` 18,933333 → 80,812121 → 98,993939, valorización 888,93 → 1.088,93; falló en `spec:8237` por exigir `project-expenses.amount = 260` siendo el **neto** 226,20; spec, no producto); 12,46 min; `exit=1`; `erp_test` restaurada `172a90b6e329` (230 tablas); tenant 379 `humano-494681` (§3.2) |
| `%TEMP%\purchase-audit-fase2\t1226-fromzero-run3.log` / `.meta` | **Run final (run 3; from-zero, 22 tests)**: **22/22 PASS** (12,73 min; `exit=0`; `22 passed (12.7m)`; `erp_test` restaurada `667e15ae5df7`, 230 tablas; tenant 380 `humano-312183`); M21: `PDE-1`/578 → `PDE-2`/579, `varianceTotal` 26,20, asiento 3446, `avgCost` 18,933333 → 80,812121 → 98,993939, valorización 888,93 → 1.088,93; `RECORRIDO_M21_*` (§3.1) |
| `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` (+1 652/−13; 8 750 líneas, 338 146 B, 22 tests) | Bloque M21 nuevo al final (tras M20): serie `LANDED_COST` por UI, setup API, estimado 200 → APPLIED, FCP de gasto real 260, PDE final → SETTLED/`varianceTotal` 26,20, F4 y clearing (§2.1) |
| `backend-erp/src/document-series/document-series.service.ts` (L549, L613-628) y `landed-costs.service.ts` (L1410, L1726) | Evidencia del hallazgo: `nextDocumentCode` sin fallback; `LANDED_COST` pide serie; 400 accionable (§2.2). **Sin cambios**: `d1b3e5c5` |
| `AUDIT.md` (fila T1226) y `erp-frontend/CHANGELOG.md` (#149) | Ledger y CHANGELOG de la ronda |
| `docs/plans/certificacion-integral-t1225.md`, T1224, T1223, T1222, T1221, T1220 | Planes actualizados con bloque «Actualización T1226» |
| `docs/plans/recorrido-humano-desde-cero.md` | lo edita `t1219-fromzero` (actualizado en T1226; la redacción sólo lo leyó) |
| `docs-t1226-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures`, `git diff --check`, `typecheck:e2e` |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1226-*` y
`%TEMP%\docs-t1226-*`; no hay `e2e-cert-retain.config.ts` en el árbol (los runs usan el arnés
normal); **no se commitea ningún temporal**.

---

## 6. Límites honestos

- **BE sin cambios; FE sólo spec + CHANGELOG:** T1226 añade el bloque M21 a
  `recorrido-humano-desde-cero.spec.ts` (+1 652 líneas) y **ninguna línea de producto**. `backend-erp`
  queda en `d1b3e5c5`; `erp-frontend` no toca `src/`. **On-prem** queda en **b.50/b.51** (sin
  re-despliegue; verificado en T1225); **Railway diferido**.
- **Cobertura nueva = modo variación desde FCP directa en el from-zero**, con setup API de proyecto,
  tipo (gasto+provisión+variación) y dos FCPs; **no** cubre configuración del tipo por UI, FRC/PO,
  recepción estimada, modo estándar, rechazos 400 ni anulación del PDE final (E2E backend).
- **Datos del caso propios de la corrida**: proyecto `IMP-T1226-<stamp>`, tipo `T1226-F-<stamp>`,
  FCP directa de mercadería (`FCP-…`), FCP de gasto real (`FCP-…`), estimado `PDE-1` y final
  `PDE-2`; importes: `ESTIMATE_AMOUNT=200`, `GOODS_QTY=10`, `GOODS_PRICE=100`,
  `REAL_EXPENSE_GROSS=260`; `realBase`/`varianceEsperada` se leen de la API (esperado: bruto 260 →
  base 226,20 → variación 26,20). `afterAll` no anula: el arnés de Playwright vuelca y restaura
  `erp_test`.
- **Serie `LANDED_COST` creada por UI** (no en el seed ni en M6): si una corrida futura ya la
  tuviera, el bloque es idempotente y usa la activa existente (`existiaAntes` en
  `RECORRIDO_M21_SERIE`).
- **Run final (run 3): 22/22 PASS** (12,73 min; `exit=0`; `erp_test` restaurada `667e15ae5df7`, 230
  tablas; tenant 380 `humano-312183`); §3.1. Los **runs 1 y 2** quedan como antecedentes con su
  triage en §3.2 (run 1: 21 passed · 1 failed, M21 falló en la precondición `ALM-02` = 0 vs 1 real
  de M9; 12,9 min; `erp_test` restaurada `8c08ef86b3a0`. Run 2: 21 passed · 1 failed, M21 llegó al
  estimado `PDE-1`/578 y falló en `spec:8237` por exigir `amount = 260` siendo el neto 226,20;
  12,46 min; `erp_test` restaurada `172a90b6e329`. Ambos: **spec, no producto**).
- **Karma / pre-push / suites completas:** no corridos por esta redacción (el run from-zero es
  Playwright; el pre-push y `ci:local` los corre el root). No hay cambio de `src/` que exija Karma
  nueva.
- **Huecos previos que siguen abiertos:** M21 con FRC/PO/recepción y configuración del tipo por
  UI; T05–T11 NA en from-zero; inmutabilidad criptográfica no existe; `erp_db` con drift (no es base
  de certificación); `audit:line-accounts` y `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios). `docs/plans/recorrido-humano-desde-cero.md` lo edita `t1219-fromzero` (no la redacción).
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1226-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_M21`~~ | **RESUELTO** en cabecera/§0/§3.1/§3.4/§3.5/§3.6/§4/§5/§6/§7 | **Run final (run 3) 22/22 PASS** (12,73 min; `22 passed (12.7m)`; `exit=0`; `erp_test` restaurada `667e15ae5df7`, 230 tablas; tenant 380 `humano-312183`): `PDE-1`/578 → SETTLED, `PDE-2`/579, `varianceTotal` 26,20, asiento 3446; `avgCost` 18,933333 → 80,812121 → 98,993939; valorización 888,93 → 1.088,93; `t1226-fromzero-run3.log`/`.meta`; run 1 y run 2 como antecedentes (§3.2) |
| `3da895b9` | cabecera, §2.3, §4, §7 | **Puesto**: commit de `erp-frontend` T1226 (bloque M21 + CHANGELOG #149; origin) |
| `6dffd46` | cabecera, §2.3, §4, §7 | **Puesto**: commit raíz T1226 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §2.3, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `6dffd46`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**. |
| `d1b3e5c5` | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222–T1226; origin = deploy) |
| on-prem b.50/b.51 | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: sin cambios de producto → sin re-despliegue (verificado en T1225: demo b.50 632 s, TLS b.51 181 s; health 200; conteos idénticos) |
| Placeholder de la redacción | este plan | `docs-t1226` (task-158): creó este plan, actualizó T1225/T1224/T1223/T1222/T1221/T1220, `AUDIT.md` y CHANGELOG FE #149; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** `docs-t1226` (task-158) creó este plan, añadió «Actualización T1226» en
T1225/T1224/T1223/T1222/T1221/T1220, la fila T1226 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y la entrada **#149** de `erp-frontend/CHANGELOG.md`; **no tocó** producto, tests ni
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. El **run final (run 3)** cerró M21 con
**22/22 PASS** (12,73 min; `667e15ae5df7`; tenant 380 `humano-312183`; detalle en §3.1). Cerrados por el root: FE `3da895b9`, raíz `6dffd46`, cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `6dffd46`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**.
