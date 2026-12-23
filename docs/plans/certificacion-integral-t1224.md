# T1224 — Certificación integral: M20 anulación de factura de venta por interfaz (dentro del plazo; serie `SALE_CANCELLATION` creada por UI; 21 tests) y Playwright extra de regla de corrección, anulación con fecha contable, cierre de mes y retenciones sufridas (11/11 PASS); M21 importación no incluido (límite y propuesta); sin cambios de producto; on-prem `b.48/b.49` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1224` (task-154) ·
> **Estado: CERRADO por el root.** **Base:** raíz `d654dc1`; `backend-erp` `d1b3e5c5`;
> `erp-frontend` `4be538c9` (cierre T1223). **Hashes T1224:** BE `d1b3e5c5` (sin cambios) ·
> FE `055ff03a` · raíz `40d46a5`.
> **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**.
> **On-prem:** sin cambios de producto → queda en **b.48/b.49** (health 200, ya verificado en T1221;
> no se re-despliega). **Railway: diferido** por decisión del usuario.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1223.md`](certificacion-integral-t1223.md)
> §4: cierra por interfaz la **anulación de factura de venta dentro del plazo** (M20 en el from-zero,
> 20 → **21 tests**) y deja documentado el **límite de M21** (importación/landed-cost por UI en el
> from-zero: no incluido, con propuesta concreta). Además, T1224 corre —**sin tocar ninguno de esos
> specs ni una línea de producto**— una **corrida extra de Playwright** sobre cuatro specs de interfaz
> ya existentes: regla de corrección (ANULAR dentro del plazo vs Nota de Crédito fuera), anulación con
> fecha de contabilización, cierre de mes contable y retenciones sufridas (**11/11 PASS**). **Sin
> cambios de producto**: `backend-erp` sigue en `d1b3e5c5`, on-prem en **b.48/b.49** y **Railway
> diferido** por decisión del usuario.
>
> **Insumos leídos (2026-12-22):** diff de `erp-frontend` (`e2e/recorrido-humano-desde-cero.spec.ts`
> +899/−7; 6 219 → 7 111 líneas; 20 → 21 tests) y raíz (`docs/plans/recorrido-humano-desde-cero.md`,
> +130/−16; lo edita `t1219-fromzero`, **sólo lectura**); log y JSON
> `%TEMP%\purchase-audit-fase2\t1224-playwright-run1.log`/`.json`; log
> `%TEMP%\purchase-audit-fase2\t1224-fromzero-run2.log` (final; y su `.meta`) y
> `t1224-fromzero-run1.log`/`.meta` (antecedente); T1223/T1222/T1221/
> T1220; `AUDIT.md` (fila T1223); `erp-frontend/CHANGELOG.md` #146; `git status`/`git diff` de los
> tres repos. Las cifras salen de esos logs/diffs; lo no medido queda como placeholder o como límite.

> **Actualización T1226 (2026-12-22) — ver [`certificacion-integral-t1226.md`](certificacion-integral-t1226.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1226 cierra o mueve:
> **M21 importación/landed-cost por interfaz en el from-zero — CERRADO en el spec** (bloque M21 nuevo
> al final de `e2e/recorrido-humano-desde-cero.spec.ts`, **+1 652 líneas**; from-zero **21 → 22
> tests**; mismo tenant from-zero; la serie `LANDED_COST` no existía —M6 crea 14 series— y
> `nextDocumentCode` no tiene fallback, hallazgo análogo a M20: se crea **por UI** («Precio de
> entrega», `PDE-2026`, prefijo `PDE`, gestión 2026, por defecto, idempotente; `RECORRIDO_M21_SERIE`);
> setup **API** de proyecto `IMP-T1226-*`, tipo `T1226-F-*` (cuentas de gasto `6.1.2.01.011`,
> provisión `2.1.4.01.001` y variación `6.1.2.01.013`) y FCPs directas (mercadería 10 × `ART-INV` a
> 100 en `ALM-02`; gasto real 260 en `6.1.2.01.011`); **por UI**: estimado manual 200 → «Aplicar
> estimado» directo → `APPLIED`/`isEstimate`, Dr Inventario 200 / Cr Provisión 200, `avgCost` ≈ 80,812121 →
> 98,993939 (sobre 11 u.; valorización 888,93 → 1.088,93), provisiones y F4 excluye (`pdeCount=0`); segunda copia → auto-carga del gasto real → tipo →
> «Guardar borrador» → «Aplicar costeo» → estimado `SETTLED`, `varianceTotal` **26,20** (realBase
> **226,20**), capitalizado 200, COGS 0, asiento único Dr Provisión 200 + Dr Variación 26,20 / Cr
> Gasto 226,20; provisiones settled; F4 UI+API (+26,20, `pdeCount=1`); clearing UI (settled, modo
> variación); `ALM-02` 1 → 11 (1 u. de M9 + 10 × `ART-INV`), kardex 11, valorización 888,93 → 1.088,93 → 1.088,93, CxC 300 y
> `advanceAR` 100 intactos, CxP 0 → 1.000 → 1.260; **run 1 (antecedente): 21 passed · 1 failed** —precondición de stock `ALM-02` = 0 vs **1** real
> de M9 (spec, no producto), 12,9 min, `exit=1`, `erp_test` restaurada `8c08ef86b3a0`; **run 2
> (antecedente): 21 passed · 1 failed** —M21 llegó al estimado `PDE-1`/578 (asiento 3443;
> `avgCost` 18,933333 → 80,812121 → 98,993939; valorización 888,93 → 1.088,93) y falló por exigir
> `project-expenses.amount = 260` siendo el neto 226,20 (spec, no producto), 12,46 min, `exit=1`,
> `erp_test` restaurada `172a90b6e329`; **run final from-zero (run 3, 22 tests): 22/22 PASS** (12,73 min; `exit=0`; `erp_test` restaurada `667e15ae5df7`, 230 tablas; tenant 380 `humano-312183`; M21 `PDE-1`/578 `SETTLED` → `PDE-2`/579, `varianceTotal` 26,20, asiento 3446; `avgCost` 18,933333 → 80,812121 → 98,993939; valorización 888,93 → 1.088,93; F4 y clearing OK));
> **sin cambios de producto**: BE `d1b3e5c5`; **on-prem b.50/b.51 sin re-despliegue** (verificado en
> T1225); **Railway sigue diferido**; hashes FE `3da895b9`, raíz `6dffd46`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `6dffd46`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**. **Playwright 192 specs** (spec modificado, no
> nuevo); `e2e-spec` **197**; from-zero **22 tests**; `date-class-apariciones` **1768**;
> `audit:agents-figures` **30/30**.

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
> `f8170f10`, raíz `PENDIENTE_HASH_ROOT`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

---

## 0. Resumen ejecutivo

**T1224 cierra dos frentes de interfaz sin tocar una línea de producto.** (1) **From-zero M20 —
anulación de factura de venta por interfaz, dentro del plazo — CERRADO (run 2 final 21/21 PASS;
run 1: 18 passed · M20 FAIL por orden del spec · M18/M19 `did not run`, corregido)**: la anulación emite un
documento `CAN-…` y exige la serie de numeración **`SALE_CANCELLATION`**, que el from-zero (M6, 14
series) no tenía; se crea **por UI** (Series de numeración → Nueva serie: tipo «Anulación de venta»,
`CAN-2026`, prefijo `CAN`, gestión 2026, por defecto; idempotente; log `RECORRIDO_M20_SERIE`). Luego
una factura de **HOY** por UI (1 × ART-INV, crédito → `OPEN` 100 = 87 + 13, stock 1 → 0, CxC 300 →
400, `advanceAR` 100, asiento CxC 100 / ingreso 87 / IVA 13 / COGS 18,933333 + IT 3) se anula desde la
lista con «Anular factura» (no ofrece NC), motivo y fecha = hoy, `POST /sale-invoices/:id/cancel`
**201**; la factura queda **`CANCELLED`** sin saldos, el stock vuelve **0 → 1** (kardex = stock), la
CxC **400 → 300**, `advanceAR` sigue **100**, el asiento original queda `CANCELLED` y su reversa
`POSTED` `SALE_CANCELLATION` es **espejo exacto cuenta a cuenta, incluido el IT 3 %** (la anulación
SÍ revierte IT, a diferencia de la NC), con documento `CAN-…` y asiento espejo D = C = **138,31**;
sin NC ni pagos nuevos. (2) **Playwright extra — CERRADO: run 1 11/11 PASS** (10 tests + `auth.setup`;
**501,8 s de pared = 8,3 min**; `EXIT=0`; `erp_test` restaurada **`c4aa55bf15cd`** en 230 tablas; sin
fallos/timeouts/flaky): `annulment-correction-rule-ui` **6/6** (Σ14,2 s),
`annulment-posting-date-ui` **1/1** (3,9 s), `month-close-visual` **1/1** (4,1 s; corre en chromium,
sin comparación de screenshots: cierra, verifica y reabre el período), `withholding-suffered-report-ui`
**2/2** (Σ11,0 s). **Sin cambios de código** en esta corrida: no se creó ningún spec ni se tocó
producto. (3) **M21 (importación/landed-cost por UI en from-zero) — NO incluido**: no es acotado
(proyecto/OC/FRC/recepción/PDE + FCP de flete + tipos de costo con cuentas de provisión/variación/
plantilla; los specs `purchase-import-frc-ui` y `purchase-import-fase2-ui` se apoyan en el seed y en
scaffold por API); se declara **límite + propuesta concreta** (§2.3 y §4). (4) **Sin cambios de
producto** → BE queda **`d1b3e5c5`**; on-prem queda en **b.48/b.49** (no se re-despliega); **Railway
diferido**. (5) **Recuentos:** `test/*.e2e-spec.ts` **197** (sin cambios); from-zero **20 → 21
tests**; Playwright **191 specs** (sin spec nuevo); `date-class-apariciones` **1768**;
`audit:agents-figures` **30/30**.

| Frente T1224 | Movimiento | Estado |
|---|---|---|
| **From-zero M20**: anulación de factura de venta por UI ausente (T1223 §4) | Test 21.º (nuevo): serie `SALE_CANCELLATION` **por UI** (idempotente) → factura de HOY 1 × ART-INV a crédito → lista → «Anular factura» → motivo + fecha (hoy) → reversa total espejo (incluye IT 3 %); verificación API de factura, stock/kardex, CxC/anticipo, asientos, documento `CAN-…` | **CERRADO** — run 2 (final) **21/21 PASS** (11,83 min; tenant 373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`, 230 tablas): `FVE-10`/330 → `CAN-1`/68 + reversa 3435. Run 1: 18 passed · M20 FAIL por orden del spec · M18/M19 `did not run` (corregido) |
| **Playwright extra**: re-verificar por interfaz la regla de corrección, la fecha contable de anulación, el cierre de mes y las retenciones sufridas | Corrida de 4 specs existentes + `auth.setup` **sin tocar código**: `annulment-correction-rule-ui` (6), `annulment-posting-date-ui` (1), `month-close-visual` (1), `withholding-suffered-report-ui` (2) | **CERRADO** — run 1 **11/11 PASS** (501,8 s / 8,3 min; `EXIT=0`; `erp_test` restaurada `c4aa55bf15cd`, 230 tablas) |
| **M21**: importación/landed-cost por UI en from-zero | **No incluido**: no es acotado (maestros y cadena OC → FRC → recepción → PDE + FCP de flete + tipos de costo con cuentas); se declara límite y propuesta (spec propio sobre seed, o fase M21 con setup API + config UI) | **LÍMITE DECLARADO** (con propuesta) |
| **Recuentos / producto / despliegue** | from-zero **20 → 21 tests**; Playwright **191** specs; `e2e-spec` **197**; `date-class-apariciones` **1768**; `agents-figures` **30/30**; **sin cambios de producto**: BE `d1b3e5c5`, on-prem **b.48/b.49** sin re-despliegue, Railway diferido | **CERRADO** / **DIFERIDO** |

**En una frase:** T1224 prueba por interfaz la **anulación de factura de venta dentro del plazo**
(con la serie `SALE_CANCELLATION` creada por pantalla, reversa total espejo —IT incluido— y documento
`CAN-…`), deja la spec from-zero en **21 tests**, y re-verifica en verde cuatro specs de interfaz
(regla de corrección, fecha contable de anulación, cierre de mes y retenciones sufridas) con **11/11
PASS**; **sin cambios de producto**, con on-prem en b.48/b.49 y Railway diferido.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar los pendientes concretos que dejó T1223 (plan T1223 §4, «Qué sigue»):

1. **From-zero M20 — anulación de factura de venta por interfaz, dentro del plazo.** En el mismo
   tenant from-zero, emitir por pantalla una factura de **HOY** a crédito, anularla desde la lista
   con motivo y fecha de contabilización, y verificar por API factura, stock/kardex, CxC/anticipo,
   asientos (original y reversa), documento de cancelación y ausencia de NC/pagos nuevos. Encontrar
   y resolver por UI lo que el backend exige para anular (serie `SALE_CANCELLATION`).
2. **Playwright extra de interfaz.** Correr, sin modificar specs ni producto, los cuatro specs
   existentes que rodean la corrección de facturas y los reportes fiscales/de cierre:
   `annulment-correction-rule-ui` (regla ANULAR vs NC), `annulment-posting-date-ui` (motivo + fecha
   de contabilización), `month-close-visual` (cierre/verificación/reapertura de período) y
   `withholding-suffered-report-ui` (informe/cuadre/totales/PDF/Excel + menú), con `auth.setup`.
3. **M21 — importación/landed-cost por UI:** **no incluido** en esta ronda; declarar límite y
   propuesta concreta.
4. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; from-zero **20 → 21 tests**;
   Playwright **191 specs** (sin spec nuevo); actualizar `AUDIT.md`, CHANGELOG FE **#147**,
   T1223/T1222/T1221 (y T1220) con bloque «Actualización T1224»; `AGENTS.md`/declaraciones sólo si
   alguna cifra cambia (no cambia: `date-class-apariciones` 1768; `audit:agents-figures` 30/30).

**No es objetivo de T1224:** re-correr la unión E2E backend ni el Playwright funcional completo ni
el pre-push (lo hace el root); tocar `docs/plans/recorrido-humano-desde-cero.md` (lo edita
`t1219-fromzero`); re-desplegar on-prem (sin cambios de producto; queda b.48/b.49); reintentar
Railway (diferido por el usuario); implementar M21; commitear.

**Alcance real de la spec from-zero tras T1224:** UI en **M0–M7** (configuración), **M14** (venta
directa + cobro), **M15** (compra local directa), **M16** (POS: abrir caja → vender → cerrar caja),
**M17** (NC de venta con restock sobre factura pagada fuera de plazo), **M18** (cierre de gestión y
reapertura), **M19** (NC **parcial** con restock parcial sobre factura a crédito fuera de plazo) y
**M20** (anulación de factura de venta **dentro del plazo**); **M7b–M13 siguen siendo API** y
**M21 (importación/landed-cost) queda fuera** (límite declarado). M20 anula una factura **a crédito
(OPEN, sin cobrar) de hoy**; no cubre anular una factura cobrada o parcialmente cobrada (la UI manda
a anular primero el cobro) ni la compra.

---

## 2. Cambios T1224

### 2.1 Playwright extra: regla de corrección, fecha contable, cierre de mes y retenciones sufridas (sin cambios de código)

**No se modificó ningún archivo para esta corrida.** Se ejecutaron cuatro specs ya existentes en
`erp-frontend/e2e/` (más `auth.setup.ts`), con el árbol en `erp-frontend` `4be538c9` + el único
cambio pendiente de M20 en `recorrido-humano-desde-cero.spec.ts` (que no participa en esta corrida):

| Spec | Tests | Qué mide |
|---|---|---|
| `annulment-correction-rule-ui.spec.ts` | 6 | **Regla de corrección (venta y compra)**: dentro del plazo de anulación (RND 10-0016-17, `annulmentDeadlineEnabled`/`annulmentDeadlineDay=9`, ajustes guardados y restaurados) el menú ofrece **«Anular factura»** y **no** la nota de crédito; fuera del plazo (factura de hace 40 días) ofrece **«Nota de crédito…»** y no la anulación; con **cobro aplicado** el diálogo de anulación explica que se anula primero el cobro (con «Cerrar» / «Ir a cobros», sin botón de NC); la NC abierta sobre una factura dentro del plazo **avisa** («dentro del plazo de anulación», «ANULARLA», «revierte el IT») y enlaza a ver la factura y anularla, sin guardar |
| `annulment-posting-date-ui.spec.ts` | 1 | **Anulación con motivo y fecha de contabilización (T149)**: el diálogo pide la fecha de contabilización (con valor por defecto, no vacío) y el motivo con su etiqueta asociada; ambos **viajan en el cuerpo del POST**; la anulación se completa (factura `CANCELLED` con su reversa) |
| `month-close-visual.spec.ts` | 1 | **Cierre de mes contable en la GUI**: gestión aislada 2031 + asiento `POSTED` de prueba; la tabla muestra septiembre «Abierto» → cerrar período (botón candado + confirmación) → badge «Cerrado», fecha y quién, botón «Reabrir período»; por API período `LOCKED`/`isClosed`, `closing-report` cuadrado (`ecuacion.ok`) y POST en mes cerrado → **409**; reabrir deja el período abierto. Corre en **chromium** y **no** hace comparación de screenshots (verificación por DOM + API) |
| `withholding-suffered-report-ui.spec.ts` | 2 | **Informe y certificado de retenciones sufridas (ventas)**: dato real por API (factura + cobro con retención IT del seed), cuadre contra el mayor a centavo (cuenta/criterio leídos del informe y movimiento verificado aparte en `/accounts/:id/ledger`), pantalla con filtros, fila, totales, panel de cuadre en 0, descarga **PDF** y **Excel** con binario no vacío; informe vacío sin marcas rojas; limpieza verificada; y la **entrada de menú** abre la pantalla del informe |

La corrida se hizo con el arnés normal (base `erp_test`; el `webServer` hace `test:e2e:prepare` +
seed + arranque; `globalTeardown` restaura la base). No se añadieron specs ni se editaron los cuatro
specs; tampoco se cambió el plan from-zero. **El detalle de la ejecución está en §3.1.**

### 2.2 From-zero M20: anulación de factura de venta por interfaz, dentro del plazo (`erp-frontend`; sólo `recorrido-humano-desde-cero.spec.ts`)

Archivo único tocado: `e2e/recorrido-humano-desde-cero.spec.ts` (**+899/−7**; **6 219 → 7 111
líneas**; **20 → 21 tests**; ningún archivo de producto). Bloque nuevo (**test 21.º**, al final de
la spec, tras M19):
`test('M20 · anulación de factura de venta por interfaz: factura de hoy → «Anular factura» → reversa total', …)`.
La cabecera pasa a **T1219–T1224** y declara M20 y el límite de M21. Mismo tenant from-zero; la API
sólo **lee** catálogos/ids antes y **verifica** después: el alta de la serie, la factura y la
anulación son por interfaz (sin `apiSendTenant` para operar).

1. **Hallazgo que habilita el caso: serie `SALE_CANCELLATION`.** La anulación no es sólo un cambio
   de estado: emite un documento de cancelación **`CAN-…`** y exige una **serie de numeración de
   tipo `SALE_CANCELLATION`**. El from-zero sólo tiene las **14 series** que crea M6 y no incluye
   la de anulación de venta; sin ella el backend rechaza la anulación con «Defina primero una serie
   de numeración para SALE_CANCELLATION…». M20 la crea **por la pantalla de Series de numeración**
   (`/document-series` → «Nueva serie» → tipo **«Anulación de venta»**, `code` **`CAN-2026`**,
   `name` «Anulaciones de venta 2026», prefijo **`CAN`**, número inicial 1, gestión **2026**, por
   defecto → «Crear serie»; vuelve a la lista) de forma **idempotente**: consulta
   `/document-series?docType=SALE_CANCELLATION&active=true` antes y sólo crea si no existe; afirma
   que queda una serie activa con ese código. Evidencia: `RECORRIDO_M20_SERIE`
   (`{existiaAntes, codigo, activas}`). Es la única preparación de catálogo que el caso añade.
2. **Estado previo (sólo lecturas).** Tras M19: stock `ART-INV` **1**, CxC `Cliente Recorrido`
   **300**, `advanceAR` **100** (anticipo de M17), factura `FVE-9` `OPEN` con saldo 100; conteos de
   facturas, NC y pagos. El test afirma esos valores antes de empezar (por eso M20 depende de M19).
3. **Factura de HOY por UI.** `/sale-invoices/new?manual=1`, fecha de documento/contable/vencimiento
   = **hoy del tenant** (dentro del plazo), `Cliente Recorrido`, una línea de **`ART-INV` × 1** a
   100 → `POST /sale-invoices/manual` **201** capturado de la UI. Nace **`OPEN`** (a crédito, sin
   cobrar): total **100** (neto **87** + IVA **13**), `balanceDue` 100, sucursal/almacén del usuario,
   una línea con cantidad 1 a 100; stock **1 → 0**; CxC **300 → 400**; `advanceAR` **100** sin
   cambio. Asiento `SALE_INVOICE` **`POSTED`** y cuadrado: **debe** CxC 100, **COGS 18,933333** (que
   espeja el crédito `ASSET` de inventario; costo unitario **18,933333**) e **IT 3 % = 3** (gasto);
   **haber** ingreso 87, IVA 13, inventario 18,933333 e IT por pagar 3. El IT se identifica como las
   **dos** líneas del asiento que no son el núcleo CxC/ingreso/IVA/inventario/COGS. Evidencia:
   `RECORRIDO_M20_UI_FACTURA`.
4. **Anular por UI.** `/sale-invoices` → filtro por código → menú de la fila («más») → la factura
   de hoy **ofrece «Anular factura»** y **no** «Nota de crédito…» ni «Anular con nota de crédito» →
   clic → diálogo `app-confirm-dialog` que contiene «dentro del plazo de anulación» y «no se puede
   deshacer» → input de **motivo** (`Error de emisión: factura duplicada (recorrido T1224)`) y
   **fecha de contabilización** propuesta = **hoy** → «Sí, anular». La UI envía
   `POST /sale-invoices/:id/cancel` con `{reason, postingDate: hoy}`; respuesta **201**. Toast de
   éxito («anulada») y la fila de la lista pasa a **«Cancelada»**.
5. **Verificación por API (sólo lecturas).** Factura **`CANCELLED`** con `balanceDue`, `paidAmount`
   y `creditedAmount` **0**, `cancellationReason` con «T1224» y `cancelledAt` presente. Stock
   **0 → 1** y kardex (`summary.currentBalance`) = stock. CxC **400 → 300**; `advanceAR` **100** sin
   cambio; `netBalance` **200** (300 − 100). Asiento original **`CANCELLED`** con
   `reversalJournalEntryId`; reversa **`POSTED`**, `sourceDocumentType` **`SALE_CANCELLATION`**,
   `postingDate` = hoy, mismo número de líneas que la factura, cuadrado, y **espejo exacto cuenta a
   cuenta**: mismas cuentas y, por cada cuenta, debe de la reversa = haber original y haber de la
   reversa = debe original (se compara por cuenta agregada, no línea a línea); **incluye el IT
   3 %** (2 líneas: gasto y por pagar), a diferencia de la NC (que no revierte IT). Documento de
   cancelación (`GET /sale-invoices/:id/cancellation`): id, código **`CAN-…`**, motivo con
   «T1224», `postingDate` = hoy, `journalEntry.id` = id de la reversa, mismas líneas que la factura
   y totales **D = C = 138,31** (`totalDebit` = total haber original; `totalCredit` = total debe
   original). **Sin NC ni pagos nuevos:** conteo de NC sin cambio y ninguna NC ligada a la factura;
   conteo de pagos sin cambio; facturas +1. Evidencia: `RECORRIDO_M20_UI`.
6. **Ficha.** `/sale-invoices/:id?view=1` muestra la cabecera con el código, el aviso
   `.info-banner` **«Anulada por CAN-…»** con el código del documento y «No puede modificarse».
7. **Evidencia del run 2 (final, 21/21 PASS):** `RECORRIDO_M20_SERIE` (`existiaAntes: false`,
   `CAN-2026`, `activas: 1`), `RECORRIDO_M20_UI_FACTURA` (`FVE-10`/330, `OPEN` 100 = 87 + 13, COGS
   18,933333, IT 3, stock 1 → 0, CxC 300 → 400, `advanceAR` 100, asiento factura **3434**) y
   `RECORRIDO_M20_UI` (`CANCELLED`, reversa **3435** `POSTED` `SALE_CANCELLATION`, 7 ↔ 7 líneas,
   `CAN-1`/68, IT 2 líneas espejadas, NC 2 → 2, pagos 6 → 6, facturas 9 → 10). Tenant **373**
   `humano-187870`; `erp_test` restaurada `adbdec4b62ef` (230 tablas). Detalle en §3.2.

### 2.3 M21 — importación/landed-cost por UI en from-zero: NO incluido (límite y propuesta)

**No incluido en T1224.** No es un hueco acotado como M20: exige maestros y una cadena completa que
el tenant from-zero no tiene y que hoy sólo montan por API los specs de importación:

- **Maestros y configuración:** proyecto con código de importación, FCP de gasto confirmada con
  cuenta de flete, tipos de costo de importación con cuentas de **provisión**, **variación** y
  **plantilla** (T1216/T1217), además de la configuración contable del proyecto.
- **Cadena documental por UI:** OC con proyecto → FRC (factura de reserva final) → recepción
  multi desde la FRC → PDE (precio de entrega) con auto-carga de gastos del proyecto y mapa de
  trazabilidad. Los specs existentes `purchase-import-frc-ui.spec.ts` y
  `purchase-import-fase2-ui.spec.ts` se apoyan en el **seed** y crean buena parte del scaffold por
  API (OC/FRC, gastos del proyecto); no son un recorrido «desde cero».
- Meterlo en `recorrido-humano-desde-cero.spec.ts` (serial, 21 tests, ~12 min) habría exigido un
  setup de varios maestros y rutas no cubiertas por M0–M7 (proyecto de importación, tipos de costo)
  y habría alargado el spec sin que el alcance esté acotado.

**Propuesta concreta (para un próximo incremento, no ejecutada):**
1. **Spec Playwright propio sobre el tenant seed** (reutilizando lo que ya miden
   `purchase-import-frc-ui` / `purchase-import-fase2-ui`), añadiendo el tramo que falta por UI:
   configuración de **tipos de costo de importación** (cuentas de provisión/variación/plantilla) y
   el **PDE** (auto-carga de gastos del proyecto + mapa de trazabilidad), con montos y asientos
   comprobados. Es el camino más acotado y el que menos toca el from-zero.
2. **O una fase M21 dentro del from-zero** con **setup por API** de proyecto/OC/FRC/recepción y
   **configuración de tipos de costo por UI**, declarando los límites (lo que queda por API) y el
   coste en tiempo del spec. Decidirlo con el usuario antes de abrirla.

No se niega el valor del recorrido: se declara **fuera de alcance** de T1224 y se deja la propuesta,
sin forzar un caso pesado ni tocar `docs/plans/recorrido-humano-desde-cero.md` (lo edita
`t1219-fromzero`, que ya dejó anotado el mismo límite y la propuesta).

### 2.4 Sin cambios de producto; on-prem y Railway

- **Producto:** T1224 **no toca `src/` de backend ni de frontend**. `backend-erp` queda en
  **`d1b3e5c5`** (sin commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba
  verde). `erp-frontend` sólo modifica `e2e/recorrido-humano-desde-cero.spec.ts` + CHANGELOG #147.
- **Playwright extra:** los cuatro specs corrieron **sin cambios**; no se añadió ningún spec.
- **On-prem.** Sin cambios de producto → queda en **b.48/b.49** (demo b.48: 341 s, `SaleInvoice=1`;
  TLS b.49: 327 s, `SaleInvoice=2`), actualizado y verificado en T1221 (health 200 y conteos
  idénticos); **no se re-despliega** en T1224. UAT `erp_uat2` no re-verificada.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1224 no lo intenta ni lo
  trata como pendiente de esta ronda. Cuando se retome: `railway login`/panel → `/health` 200
  `prisma: up` → `/api-json` → logs → build → los dos espejos.

---

## 3. Resultados medidos

### 3.1 Playwright extra — CERRADO: run 1 11/11 PASS

**Run 1** (`%TEMP%\purchase-audit-fase2\t1224-playwright-run1.log` / `.json`): invocación
`playwright test e2e/annulment-correction-rule-ui.spec.ts e2e/annulment-posting-date-ui.spec.ts
e2e/month-close-visual.spec.ts e2e/withholding-suffered-report-ui.spec.ts --project=chromium
--workers=1 --reporter=line,json` (Node **24.21.0**; Playwright 1.61.1; `retries=0`; inicio
**15:40:25** hora local, fin **15:48:46**; **501,8 s de pared = 8,3 min**; `stats.duration`
**500,9 s**; `EXIT=0`; **11 passed (8.3m)**; `expected=11, skipped=0, unexpected=0, flaky=0`). El
arranque en frío (build/seed/apertura del backend + `ng serve`) ocupó la mayor parte: la ejecución
de tests suma **45,8 s**.

| Spec | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 12 539 ms |
| `annulment-correction-rule-ui.spec.ts` (sin cambios) | 6 | **6/6 PASS** | 2 544 · 2 064 · 2 267 · 1 858 · 2 340 · 3 130 ms (suma 14,2 s) |
| `annulment-posting-date-ui.spec.ts` (sin cambios) | 1 | **1/1 PASS** | 3 931 ms (3,9 s) |
| `month-close-visual.spec.ts` (sin cambios) | 1 | **1/1 PASS** | 4 118 ms (4,1 s) |
| `withholding-suffered-report-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 7 489 · 3 502 ms (suma 11,0 s) |

**Triage:** ningún fallo de producto ni de spec; sin reintentos (`retry=0`, `flaky=0`); **sin
incidentes de entorno** (0 `timeout exceeded`/`prisma:error`; a diferencia de T1220–T1223 no hubo
500 de `/setup/status`). No hay aviso de cleanup esperado ni 409 en este run. La base quedó
restaurada y verificada: **`erp_test` huella `c4aa55bf15cd` en 230 tablas**
(`[arnes] base localhost:5432/erp_test restaurada y verificada: huella identica (c4aa55bf15cd) en
230 tablas`).

**Lectura:** la **regla de corrección** queda afirmada por interfaz en los dos sentidos y en los dos
módulos (venta y compra): dentro del plazo, anular (y no NC); fuera del plazo, NC (y no anular); con
cobro aplicado, el diálogo explica que primero se anula el cobro; la NC ligada a una factura dentro
del plazo avisa y enlaza a anularla sin guardar. La **anulación con fecha de contabilización**
(T149) sigue pidiendo motivo y fecha y enviándolos en el POST. El **cierre de mes** cierra,
verifica (período bloqueado + POST 409) y reabre el período en la GUI. El **informe de retenciones
sufridas** lista, cuadra contra el mayor, totaliza y descarga PDF/Excel, y su entrada de menú abre la
pantalla. **Sin cambios de código en T1224.**

### 3.2 From-zero — CERRADO: run 2 (final) 21/21 PASS

**Run 2 (final)** (`%TEMP%\purchase-audit-fase2\t1224-fromzero-run2.log` / `.meta`; invocación
`playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --no-deps --workers=1`;
16:03:28→16:15:17; **11,83 min**; `exit=0`): **21/21 PASS** (0 failed / 0 did not run; «21 passed
(11.8m)»). Tenant **373** `humano-187870` (admin «Admin Recorrido», sub **505**; sucursal **396**;
almacén **409**); `erp_test` restaurada **`adbdec4b62ef`** en **230 tablas** (`pending:null`, 0
tenants `humano-%`, puertos 0). Sin incidentes de entorno (0 `timeout exceeded`/`prisma:error`; no
hubo 500 de `/setup/status`). Run 1 (antecedente) falló por **orden del spec**, no por producto, y
se corrigió antes de relanzar (abajo).

| Medida | Resultado | Evidencia |
|---|---|---|
| Run 2 (21 tests, `--project=chromium --no-deps --workers=1`) | **21/21 PASS**; **11,83 min** (16:03:28→16:15:17; `exit=0`); `erp_test` restaurada **`adbdec4b62ef`** (230 tablas) | `t1224-fromzero-run2.log`/`.meta` |
| Tenant / contexto | id **373** · slug **`humano-187870`** · admin «Admin Recorrido» (sub **505**) · `defaultBranchId` **396** · `defaultWarehouseId` **409** | `RECORRIDO_CONTEXTO` |
| M14 / M15 / M16 (precedentes) | M14 factura 326 `CLOSED` 100, pago 87 `POSTED`; M15 `FCP-2`/832 `CLOSED` 100, pago 38, stock 1 → 3; M16 terminal 17, sesión 16 `CLOSED` `difference` 0, `FVE-7`/327 100, pago 88 | `RECORRIDO_M14_UI`, `RECORRIDO_M15_UI`, `RECORRIDO_M16_UI` |
| M17 / M18 / M19 (precedentes) | M17 `FVE-8`/328 (2026-10-15) `CLOSED` 100, pago 89; NC `NCR-1`/61 `CLOSED` 100; anticipo 90; asiento NC **3429**; stock 2→1→2. M18 gestión **`CIERRE-2032-69IY`**/135, asiento de cierre **3430** → `CANCELLED`, reversa **3431** `POSTED` `REVERSAL` 2026-12-22 período 342. M19 `FVE-9`/329 `OPEN` 200 → `NCR-2`/62 `CLOSED` 100 con cantidad 1, `incomingPaymentId` 0, asiento NC **3433**; stock 2→0→1, CxC 400→300 | `RECORRIDO_M17_UI`, `RECORRIDO_M18_UI`, `RECORRIDO_M19_UI` |
| **M20 — serie** | `existiaAntes` **false** → creada por UI **`CAN-2026`** (tipo «Anulación de venta», prefijo `CAN`, gestión 2026, por defecto); `activas` **1** | `RECORRIDO_M20_SERIE` |
| **M20 — factura** | **`FVE-10`/330** (2026-12-22) `OPEN`, 1 × `ART-INV` a 100: total **100** = neto **87** + IVA **13**; COGS **18,933333**; **IT 3 % = 3**; stock **1 → 0**; CxC **300 → 400**; `advanceAR` **100 → 100**; asiento `SALE_INVOICE` **3434** `POSTED` | `RECORRIDO_M20_UI_FACTURA` |
| **M20 — anulación** | Factura **`CANCELLED`** (asiento 3434 `CANCELLED`), motivo «Error de emisión: factura duplicada (recorrido T1224)»; stock **0 → 1**; CxC **400 → 300**; `advanceAR` **100**; `netBalance` **200**; reversa **3435** `POSTED` `SALE_CANCELLATION` 2026-12-22, **7 ↔ 7 líneas** espejo exacto; IT factura 3 en `6.1.4.01.001` + `2.1.2.01.003`, **2 líneas espejadas** en la cancelación; documento **`CAN-1`** (id **68**) con fecha 2026-12-22; sin NC ni pagos nuevos: NC **2 → 2**, pagos **6 → 6**, facturas **9 → 10** | `RECORRIDO_M20_UI` |

**Evidencia (líneas literales):**

- `RECORRIDO_M20_SERIE {"existiaAntes":false,"codigo":"CAN-2026","activas":1}`
- `RECORRIDO_M20_UI_FACTURA {"facturaId":330,"facturaCodigo":"FVE-10","fecha":"2026-12-22","facturaEstado":"OPEN","total":100,"subtotal":87,"iva":13,"costoFactura":35.31,"it":3,"stockAntes":1,"stockTrasFactura":0,"cxcAntes":300,"cxcTrasFactura":400,"advanceAntes":100,"advanceTrasFactura":100,"asientoFacturaId":3434}`
- `RECORRIDO_M20_UI {"facturaId":330,"facturaCodigo":"FVE-10","facturaEstadoTrasAnular":"CANCELLED","motivo":"Error de emisión: factura duplicada (recorrido T1224)","total":100,"stockAntes":1,"stockTrasFactura":0,"stockTrasAnulacion":1,"cxcAntes":300,"cxcTrasFactura":400,"cxcTrasAnulacion":300,"advanceAntes":100,"advanceTrasAnulacion":100,"netBalance":200,"asientoFacturaId":3434,"asientoFacturaEstado":"CANCELLED","reversaId":3435,"reversaEstado":"POSTED","reversaTipo":"SALE_CANCELLATION","reversaFecha":"2026-12-22","lineasFactura":7,"lineasReversa":7,"cancelacionId":68,"cancelacionCodigo":"CAN-1","cancelacionFecha":"2026-12-22","itFactura":3,"itCodigos":["6.1.4.01.001","2.1.2.01.003"],"itLineasEnCancelacion":2,"ncsAntes":2,"ncsDespues":2,"pagosAntes":6,"pagosDespues":6,"facturasAntes":9,"facturasDespues":10,"costoUnitario":35.31,"ingreso":87,"iva":13}`

**Lectura:** M20 crea por UI la serie que faltaba (`CAN-2026`, tipo «Anulación de venta»),
emite por UI `FVE-10`/330 (hoy) por **100** a crédito (neto 87 + IVA 13; COGS 18,933333; IT 3) y la
anula desde la lista con motivo y fecha = hoy: la factura queda **`CANCELLED`** sin saldos, el stock
vuelve **1 → 0 → 1**, la CxC **300 → 400 → 300**, `advanceAR` sigue en **100** (netBalance 200) y el
asiento original **3434** queda `CANCELLED` con reversa **3435** `POSTED` `SALE_CANCELLATION` (7 ↔ 7
líneas, espejo exacto cuenta a cuenta, **IT 3 % revertido** en sus dos líneas); el documento
**`CAN-1`** (id 68) enlaza su asiento espejo (D = C = 138,31) y **no** nace ninguna NC ni pago
(NC 2 → 2, pagos 6 → 6, facturas 9 → 10). La ficha muestra «Anulada por CAN-1».

**Triage:** ningún fallo de producto ni de spec en el run 2; sin reintentos ni incidentes de
entorno.

**Run 1 (antecedente, no final — fallo de orden del spec, no de producto)**
(`t1224-fromzero-run1.log` / `.meta`; 15:50:55→16:03:11; **12,27 min**; `exit=1`): **18 passed ·
1 failed · 2 did not run**. El bloque M20 estaba declarado **entre M17 y M18** (línea 4951) con las
precondiciones de **después de M19**: la aserción `ART-INV debe quedar con 1 tras M19` recibió **2**
(estado tras M17: stock 2, CxC 200) y, en `serial`, **M18 y M19 quedaron `did not run`**. No es
defecto de producto ni de aserción de negocio: el orden de declaración no correspondía a la
dependencia de estado. **Corrección:** M20 se movió **al final, tras M19** (orden M17 → M18 → M19 →
M20; test 21.º), sin cambiar sus aserciones; se relanzó como run 2. `erp_test` restaurada
**`990b22dd5277`** en 230 tablas. El run 1 no es el resultado final ni se documenta como tal.

### 3.3 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1224 no toca backend) | conteo directo 3 repos, 2026-12-22 |
| From-zero | **20 → 21 tests** (+ M20 anulación de factura de venta por UI); run 2 (final) **21/21 PASS** (11,83 min; tenant 373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`, 230 tablas); run 1: 18 passed · M20 FAIL por orden · M18/M19 `did not run` | diff spec (`+899/−7`, 7 111 líneas); `t1224-fromzero-run2.log`/`.meta`; `t1224-fromzero-run1.log` |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **191** (sin cambios: no se creó spec; M20 es un test más del spec from-zero y la corrida extra re-corre 4 specs existentes) | conteo directo; `t1224-playwright-run1.json` |
| Specs Playwright tocados | `recorrido-humano-desde-cero.spec.ts` **modificado** (20 → 21 tests); los 4 specs de la corrida extra, **sin cambios**; `auth.setup.ts` sin cambios | `git -C erp-frontend diff --numstat` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios: no hay código de producto nuevo) → **30/30** | `docs-t1224-agents-figures.log` |
| Planes actualizados | T1223, T1222, T1221 y T1220 («Actualización T1224»); este plan | este repo |

### 3.4 Gates de la documentación T1224

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4355 ficheros (raíz 374 + backend-erp 1774 + erp-frontend 2207); R1 **0**; R2 **24**, las 24 cubiertas por declaración (0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas). Corrido antes del commit raíz: el plan T1224 **untracked** lo cubre la fila siguiente | `docs-t1224-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **9 entradas**: plan T1224 nuevo (completo), fila T1224 de `AUDIT.md`, añadidos de `CHANGELOG.md` #147, añadidos de `recorrido-humano-desde-cero.spec.ts` (+899), añadidos de T1223/T1222/T1221/T1220 y añadidos del plan from-zero (de `t1219-fromzero`) | `docs-t1224-encoding-untracked.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 hallazgos=0`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768** (sin cambios: no hay código de producto nuevo) | `docs-t1224-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0`, `BE_EXIT=0`, `FE_EXIT=0`; sólo avisos LF→CRLF de git) | `docs-t1224-diff-check.log` |
| `npm run typecheck:e2e` (frontend, redacción) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`; Node v24.14.0) | `docs-t1224-typecheck-e2e.log` |
| `npx prettier --check e2e/recorrido-humano-desde-cero.spec.ts` | **exit 0** — «All matched files use Prettier code style!» | `docs-t1224-prettier.log` |
| `node scripts/audit-e2e-conditional.mjs` (frontend) | **exit 0** — **57** hallazgos en `e2e/` · R1 **17** (15 de entorno/proyecto, 2 marcados, 0 sin justificar) · R2 **40** (40 marcadas, 0 sin justificar); 1 guarda nueva en M20 (`if (!serieCancelacionExistia)`) marcada con `// conditional-ok:` (L6332), 0 sin justificar | `docs-t1224-e2e-conditional.log` |

**Todos los gates de la redacción en verde** (encoding + R1/R2 + `audit:agents-figures` 30/30 +
`git diff --check` + `typecheck:e2e` + prettier + `audit:e2e-conditional`). Los de `t1219-fromzero`
(spec y plan from-zero) coinciden: `typecheck:e2e` 0, prettier OK, `audit:e2e-conditional` 57 (0 sin
justificar), `git diff --check` 0, `audit:encoding` VERDE.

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
> `f8170f10`, raíz `PENDIENTE_HASH_ROOT`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1230.log`), `ci:local` **13 pasos en verde** (`root-push-t1230.log`), Playwright **7/7** (3 specs + `auth.setup`; 531,6 s / 8,8 min; `purchase-import-estimate-suggested-annul-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `ce5494734899`), **nuevo spec** recepción manual con «Agregar costos sugeridos» (`T1230-FIJO` FIXED 125,50 + `T1230-PCT` 2,5 % = 21,75 → 147,25; `REC-2`/919 CLOSED; `PDE-3`/580 APPLIED; Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0; `totalCost` 1.017,25; stock 10 @ 101,725) y **anulación del estimado por UI** («Anular» + motivo → `PDE-3` CANCELLED; asiento #3423 CANCELLED + reversa #3424 POSTED Dr Provisión 147,25/Cr Inventario 147,25; recepción CLOSED `totalCost` 870/`unitCost` 87; stock 10 @ 87; provisiones 0; F4 0; badge «Estimado anulado»), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `f8170f10`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **196** specs; from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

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

> **Actualización T1226 (2026-12-22) — ver [`certificacion-integral-t1226.md`](certificacion-integral-t1226.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1226 cierra o mueve:
> **M21 importación/landed-cost por interfaz en el from-zero — CERRADO en el spec** (bloque M21 nuevo
> al final de `e2e/recorrido-humano-desde-cero.spec.ts`, **+1 652 líneas**; from-zero **21 → 22
> tests**; mismo tenant from-zero; la serie `LANDED_COST` no existía —M6 crea 14 series— y
> `nextDocumentCode` no tiene fallback, hallazgo análogo a M20: se crea **por UI** («Precio de
> entrega», `PDE-2026`, prefijo `PDE`, gestión 2026, por defecto, idempotente; `RECORRIDO_M21_SERIE`);
> setup **API** de proyecto `IMP-T1226-*`, tipo `T1226-F-*` (cuentas de gasto `6.1.2.01.011`,
> provisión `2.1.4.01.001` y variación `6.1.2.01.013`) y FCPs directas (mercadería 10 × `ART-INV` a
> 100 en `ALM-02`; gasto real 260 en `6.1.2.01.011`); **por UI**: estimado manual 200 → «Aplicar
> estimado» directo → `APPLIED`/`isEstimate`, Dr Inventario 200 / Cr Provisión 200, `avgCost` ≈ 80,812121 →
> 98,993939 (sobre 11 u.; valorización 888,93 → 1.088,93), provisiones y F4 excluye (`pdeCount=0`); segunda copia → auto-carga del gasto real → tipo →
> «Guardar borrador» → «Aplicar costeo» → estimado `SETTLED`, `varianceTotal` **26,20** (realBase
> **226,20**), capitalizado 200, COGS 0, asiento único Dr Provisión 200 + Dr Variación 26,20 / Cr
> Gasto 226,20; provisiones settled; F4 UI+API (+26,20, `pdeCount=1`); clearing UI (settled, modo
> variación); `ALM-02` 1 → 11 (1 u. de M9 + 10 × `ART-INV`), kardex 11, valorización 888,93 → 1.088,93 → 1.088,93, CxC 300 y
> `advanceAR` 100 intactos, CxP 0 → 1.000 → 1.260; **run 1 (antecedente): 21 passed · 1 failed** —precondición de stock `ALM-02` = 0 vs **1** real
> de M9 (spec, no producto), 12,9 min, `exit=1`, `erp_test` restaurada `8c08ef86b3a0`; **run 2
> (antecedente): 21 passed · 1 failed** —M21 llegó al estimado `PDE-1`/578 (asiento 3443;
> `avgCost` 18,933333 → 80,812121 → 98,993939; valorización 888,93 → 1.088,93) y falló por exigir
> `project-expenses.amount = 260` siendo el neto 226,20 (spec, no producto), 12,46 min, `exit=1`,
> `erp_test` restaurada `172a90b6e329`; **run final from-zero (run 3, 22 tests): 22/22 PASS** (12,73 min; `exit=0`; `erp_test` restaurada `667e15ae5df7`, 230 tablas; tenant 380 `humano-312183`; M21 `PDE-1`/578 `SETTLED` → `PDE-2`/579, `varianceTotal` 26,20, asiento 3446; `avgCost` 18,933333 → 80,812121 → 98,993939; valorización 888,93 → 1.088,93; F4 y clearing OK));
> **sin cambios de producto**: BE `d1b3e5c5`; **on-prem b.50/b.51 sin re-despliegue** (verificado en
> T1225); **Railway sigue diferido**; hashes FE `3da895b9`, raíz `6dffd46`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `6dffd46`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**. **Playwright 192 specs** (spec modificado, no
> nuevo); `e2e-spec` **197**; from-zero **22 tests**; `date-class-apariciones` **1768**;
> `audit:agents-figures` **30/30**.

> **Actualización T1225 (2026-12-22) — ver [`certificacion-integral-t1225.md`](certificacion-integral-t1225.md).**
> Los puntos de abajo son la foto del cierre anterior y **no se reescriben**. T1225 cierra o mueve:
> **hueco de UI de T1216/T1217 — CERRADO** (spec nuevo `purchase-import-estimate-ui.spec.ts`,
> 2 tests seriales, modo variación desde FCP directa: estimado manual → «Aplicar estimado» →
> APPLIED/isEstimate → FCP de gasto real por API → PDE final por UI → «Aplicar costeo» →
> SETTLED/`varianceTotal`/asiento de variación/provisiones settled/F4 por UI+API y clearing por
> UI; **run final (run 4) combinado de los 5 specs: 10/10 PASS (593,3 s / 9,9 min; `EXIT=0`; `erp_test` restaurada `bc82aba7d8ca`, 230 tablas)**); **defecto real de UI hallado y
> corregido** («Aplicar estimado» sobre PDE nuevo dejaba la pantalla en «Borrador» con el backend
> APPLIED; fix FE `persist({navigate:false})` + `Location.replaceState`; Karma `landed-costs-form`
> **87/87 SUCCESS**); **defecto de spec preexistente corregido** (`moneyText` de
> `purchase-import-report-ui` sin separador de miles; con 5 specs el summary global sumaba 1.093,00
> (1.319,20 con el PDE final en el run 4); ahora `toLocaleString('es-BO')`); **Playwright 191 → 192 specs**; `e2e-spec` **197**; from-zero
> **21 tests**; **BE sin cambios** (`d1b3e5c5`); **FE con fix de producto**; **on-prem b.50/b.51**
> (actualización T1225: demo b.50 632 s / TLS b.51 181 s; health 200; conteos idénticos); **Railway sigue diferido**; hashes FE `23e881d1`, raíz
> `2765601`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1225.log`), Karma focal `landed-costs-form` **87/87 SUCCESS** (82 s; `t1225-karma-landed-costs.log`), `ci:local` **13 pasos en verde** (`root-push-t1225.log`), Playwright **10/10** (5 specs + `auth.setup`; 593,3 s / 9,9 min; `purchase-import-estimate-ui` 2/2, `landed-cost-f3-ui` 2/2, `f32` 1/1, `f33` 3/3, `purchase-import-report-ui` 1/1; `erp_test` restaurada `bc82aba7d8ca`), **fix FE** `landed-costs-form.component.ts` (+29/−5; `persist({navigate:false})` + `Location.replaceState`; «Aplicar estimado» directo sobre PDE nuevo queda APPLIED en la misma pantalla; exactamente 2 POST), Karma +14, `moneyText` locale-aware (+13/−2), spec nuevo 2 tests; **on-prem actualizado T1225**: demo **b.50** (632 s; `SaleInvoice=1`; health 200) y TLS **b.51** (181 s; `SaleInvoice=2`; health 200), 2/2 healthy, conteos idénticos; antes b.48/b.49. **BE sin cambios** `d1b3e5c5` (origin=deploy; pre-push BE de T1221 ya verde); FE origin `23e881d1`, raíz `2765601`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **21 tests**.

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Playwright extra — CERRADO.** Run 1 **11/11 PASS** (1 `auth.setup` 12 539 ms +
   `annulment-correction-rule-ui` **6/6** 14,2 s + `annulment-posting-date-ui` **1/1** 3,9 s +
   `month-close-visual` **1/1** 4,1 s + `withholding-suffered-report-ui` **2/2** 11,0 s; 501,8 s /
   8,3 min; `EXIT=0`; `erp_test` restaurada `c4aa55bf15cd`, 230 tablas; sin fallos/timeouts/flaky;
   sin cambios de código).
2. **From-zero M20 — CERRADO.** Run 2 (final) **21/21 PASS** en **11,83 min**
   (16:03:28→16:15:17; `exit=0`; tenant **373** `humano-187870`, admin 505, sucursal 396, almacén
   409; `erp_test` restaurada **`adbdec4b62ef`**, 230 tablas): serie `SALE_CANCELLATION` creada por
   UI (`CAN-2026`, `existiaAntes:false`, `activas:1`); `FVE-10`/330 (hoy) `OPEN` 100 (87 + 13),
   COGS 18,933333, IT 3, stock 1 → 0, CxC 300 → 400, `advanceAR` 100, asiento **3434**; anulación por UI
   → `CANCELLED` sin saldos, stock 0 → 1, CxC 400 → 300, `advanceAR` 100, `netBalance` 200, asiento
   3434 `CANCELLED`, reversa **3435** `POSTED` `SALE_CANCELLATION` 7 ↔ 7 espejo exacto (IT en 2
   líneas: `6.1.4.01.001` / `2.1.2.01.003`), documento **`CAN-1`**/68; NC 2 → 2, pagos 6 → 6,
   facturas 9 → 10. **Run 1 (antecedente):** 18 passed · M20 FAIL por orden del spec (entre M17 y
   M18 con precondiciones de tras M19: esperado 1, recibido 2) · M18/M19 `did not run`; 12,27 min;
   `exit=1`; `erp_test` restaurada `990b22dd5277`; corregido moviendo M20 al final.
3. **Hashes y cierre — CERRADOS por root:** FE `055ff03a`; raíz `40d46a5`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**.
4. **On-prem — sin cambios.** Queda en **b.48/b.49** (341 s / 327 s; health 200; conteos idénticos;
   verificado en T1221); T1224 no toca producto y no se re-despliega.
5. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

6. **M21 — importación/landed-cost por UI en from-zero:** **no incluido** en T1224; propuesta en
   §2.3 (spec propio sobre el seed con configuración de tipos de costo + PDE; o fase M21 con setup
   API + config UI, con límites declarados). Decidir alcance con el usuario antes de abrirla.
7. **Anulación de factura por UI — límites de M20:** cubre una factura de venta **a crédito (OPEN,
   sin cobrar) de hoy**, con la serie `SALE_CANCELLATION` creada por UI; **no** cubre anular una
   factura cobrada o parcialmente cobrada (la UI manda a anular primero el cobro) ni la compra
   (la regla de corrección de compra sí está en `annulment-correction-rule-ui`), ni la anulación
   con fecha distinta de hoy (el caso usa la fecha propuesta; la fecha elegida se cubre en
   `annulment-posting-date-ui`). El **IT sí se revierte** en la anulación (espejo exacto), a
   diferencia de la NC (M17/M19), que no lo revierte.
8. **From-zero M19/M18:** siguen como en T1223 — M19 cubre NC parcial de una factura a crédito; M18
   una gestión aislada 2032. Faltan por UI: NC de factura ya cobrada, NC de reserva (FRV),
   devolución física, aplicación del saldo a favor; cierre de la gestión real 2026 con saldos de
   resultados.
9. **Comisiones por UI:** siguen los límites de T1223 (anulación/reverso de `POSTED` desde la UI,
   `accrue`, tramos por UI); no se tocó en T1224.
10. **Importación masiva por UI** sigue sin Playwright dedicado nuevo; el backend HTTP quedó en
    T1220 (`bulk-import` 20/20).
11. **`PUT /discount-groups/:grupo` sin `discountPct` = 0 %** (límite declarado de T1221): sigue
    igual; si producto quiere «conservar el anterior», es un cambio de contrato.
12. **Retenciones, IUE/RC-IVA/IT e importación (T05–T11) en el tenant from-zero** (siguen NA).
13. **Suite backend completa (197 `e2e-spec`)** y Playwright funcional completo: no corridos por
    esta redacción. Capturas durables y aserción global de consola; inmutabilidad criptográfica;
    `erp_db` con `prisma migrate status` en el checklist.

**P2 — cuando se retome:**

14. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
15. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1224 (a tener en cuenta al seguir):**

- **(a) La anulación exige la serie `SALE_CANCELLATION` y emite documento `CAN-…`:** el from-zero
  no la tenía (M6 crea 14 series para los tipos que usa); el backend responde «Defina primero una
  serie de numeración para SALE_CANCELLATION…». M20 la crea por UI (idempotente). Quien replique el
  recorrido en un tenant nuevo debe crear la serie «Anulación de venta» antes de anular.
- **(b) La anulación SÍ revierte el IT 3 %:** la reversa `SALE_CANCELLATION` es espejo exacto cuenta
  a cuenta del asiento de la factura (incluye las 2 líneas del IT: gasto y por pagar; D = C =
  138,31). Es la diferencia de negocio con la NC (M17/M19), que no revierte el IT (regla BO del
  builder). La reversa hereda el tipo de documento `SALE_CANCELLATION` y la fecha de
  contabilización elegida (hoy), y el asiento original queda `CANCELLED`.
- **(c) Dentro del plazo, la UI no ofrece NC:** el menú de la factura de hoy sólo muestra «Anular
  factura» (no «Nota de crédito…» ni «Anular con nota de crédito»); la NC ligada a una factura
  dentro del plazo avisa y enlaza a anularla (`annulment-correction-rule-ui`,
  `RECORRIDO_M20_UI`). Con cobro aplicado el diálogo explica que primero se anula el cobro.
- **(d) La anulación no crea NC ni pagos/anticipos:** `ncs` y `pagos` sin cambio; `advanceAR`
  sigue en 100 (el anticipo de M17); el crédito de la CxC se revierte (400 → 300).
- **(e) M21 no incluido:** ver §2.3; no es un defecto de producto sino un límite de alcance y coste
  (maestros de importación + cadena OC → FRC → recepción → PDE, con los specs actuales apoyados en
  el seed y en scaffold por API).
- **(f) Documental:** `AGENTS.md` y la declaración **no cambian** (`date-class-apariciones` 1768;
  `audit:agents-figures` 30/30); no hay código de producto nuevo.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright y from-zero viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1224-playwright-run1.log` / `.json` | Playwright extra: **11/11 PASS** (1 `auth.setup` + 6 `annulment-correction-rule-ui` + 1 `annulment-posting-date-ui` + 1 `month-close-visual` + 2 `withholding-suffered-report-ui`); 501,8 s de pared (8,3 min); `stats.duration` 500,9 s; `EXIT=0`; `erp_test` restaurada `c4aa55bf15cd` (230 tablas); sin incidentes de entorno |
| `%TEMP%\purchase-audit-fase2\t1224-fromzero-run1.log` / `.meta` | **Antecedente (no final)**: 18 passed · M20 FAIL por orden del spec (declarado entre M17 y M18 con precondiciones de tras M19: `ART-INV debe quedar con 1 tras M19`, esperado 1, recibido 2) · M18/M19 `did not run`; 12,27 min; `exit=1`; `erp_test` restaurada `990b22dd5277` (230 tablas) |
| `%TEMP%\purchase-audit-fase2\t1224-fromzero-run2.log` / `.meta` | Run 2 (final): **21/21 PASS**; 11,83 min (16:03:28→16:15:17); `exit=0`; tenant 373 `humano-187870` (admin 505, sucursal 396, almacén 409); `FVE-10`/330 `OPEN` 100 → `CAN-1`/68 + reversa 3435; `erp_test` restaurada `adbdec4b62ef` (230 tablas); sin incidentes |
| `docs/plans/recorrido-humano-desde-cero.md` | Lo actualiza `t1219-fromzero` (M20, 21 tests, límite y propuesta M21, evidencia); `docs-t1224` **no** lo toca |
| `docs-t1224-encoding.log`, `docs-t1224-encoding-untracked.log`, `docs-t1224-agents-figures.log`, `docs-t1224-diff-check.log`, `docs-t1224-typecheck-e2e.log`, `docs-t1224-prettier.log`, `docs-t1224-e2e-conditional.log`, `docs-t1224-r1r2.cjs` | Gates de la redacción: **todos VERDES** — encoding (4355 ficheros; R1 0; R2 24 cubiertas; 9 declaraciones), R1/R2 añadido/new (9 entradas; 0/0/0), `audit:agents-figures` 30/30 (`date-class-apariciones` 1768=1768=1768), `git diff --check` exit 0 en 3 repos, `typecheck:e2e` exit 0, prettier exit 0, `audit:e2e-conditional` exit 0 (57; 0 sin justificar) (§3.4) |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1224-*`; capturas de M20 en
`erp-frontend/test-results/recorrido-humano/` (Playwright limpia `test-results/` al cerrar; la
evidencia persistente es el log `RECORRIDO_*`). `e2e-cert-retain.config.ts` (untracked) sigue siendo
la config temporal de runs retenidos; **no se commitea**.

---

## 6. Límites honestos

- **Sin cambios de producto:** T1224 sólo modifica `e2e/recorrido-humano-desde-cero.spec.ts` y
  documentación. `backend-erp` queda en `d1b3e5c5`; no hay migración, ni cambio de contrato, ni de
  UI. La corrida extra de Playwright no tocó ningún spec.
- **M20 es la anulación de una factura de venta a crédito (OPEN, sin cobrar) de hoy**, con la serie
  `SALE_CANCELLATION` creada por UI: no cubre anular una factura cobrada o parcialmente cobrada (la
  UI manda a anular primero el cobro), ni una factura de compra, ni una fecha de contabilización
  distinta de la propuesta (hoy); la fecha elegida se cubre en `annulment-posting-date-ui`. **La
  anulación sí revierte el IT** (espejo exacto), a diferencia de la NC.
- **Playwright extra:** re-verifica 4 specs existentes el día del árbol `4be538c9` + M20; no añade
  cobertura nueva ni toca producto. `month-close-visual` corre en **chromium sin comparación de
  screenshots** (verifica DOM + API: cerrar, `closing-report`, 409 y reabrir). `withholding-suffered-report-ui`
  crea su dato por API (factura + cobro con retención IT) y lo limpia verificando la limpieza, como
  el spec ya hacía.
- **M21 (importación/landed-cost por UI en from-zero) NO incluido** (límite declarado y propuesta en
  §2.3): requiere proyecto/OC/FRC/recepción/PDE + FCP de flete + tipos de costo con cuentas de
  provisión/variación/plantilla; los specs actuales se apoyan en el seed y en scaffold por API.
- **From-zero sigue sin ser «todo por interfaz»**: UI en **M0–M7 + M14 + M15 + M16 + M17 + M18 +
  M19 + M20**; **M7b–M13 por API**; **M21 fuera**.
- **From-zero run 2 (final):** **21/21 PASS** en **11,83 min** (16:03:28→16:15:17; `exit=0`; tenant
  373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`, 230 tablas); sin incidentes de
  entorno. **Run 1 (antecedente):** 18 passed · M20 FAIL por orden del spec (entre M17 y M18 con
  precondiciones de tras M19: esperado stock 1, recibido 2) · M18/M19 `did not run`; 12,27 min;
  `exit=1`; `erp_test` restaurada `990b22dd5277`; no es defecto de producto y se corrigió moviendo
  M20 al final.
- **On-prem:** sin cambios de producto → queda en **b.48/b.49** (341 s / 327 s; health 200; conteos
  idénticos; verificado en T1221); UAT `erp_uat2` no re-verificada.
- **No se corrieron** la suite backend completa (197 `e2e-spec`) ni el Playwright funcional completo
  ni el pre-push; los verifica el root (ver cierre).
- **Railway diferido** por decisión del usuario: el backend productivo sigue **sin verificar** desde
  T1218 (404 fallback, CLI sin sesión).
- **Huecos previos que siguen abiertos:** T05–T11 NA en from-zero; inmutabilidad criptográfica no
  existe; `erp_db` con drift (no es base de certificación); `audit:line-accounts` y
  `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios: no hay código de producto nuevo). `docs/plans/recorrido-humano-desde-cero.md`
  lo actualizó `t1219-fromzero` (M20 y límite M21); `docs-t1224` no lo tocó.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1224-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_PLAYWRIGHT_FINAL`~~ | **RESUELTO** en §0/§2.1/§3.1/§4/§5/§6 | Run 1 **11/11 PASS** (1 `auth.setup` + `annulment-correction-rule-ui` 6/6 + `annulment-posting-date-ui` 1/1 + `month-close-visual` 1/1 + `withholding-suffered-report-ui` 2/2; 501,8 s / 8,3 min; `EXIT=0`; `erp_test` restaurada `c4aa55bf15cd`, 230 tablas); `t1224-playwright-run1.log`/`.json` |
| ~~`PENDIENTE_M20`~~ | **RESUELTO** en §0/§2.2/§3.2/§3.3/§4/§5/§6/§7 | Run 2 (final) **21/21 PASS** en **11,83 min** (16:03:28→16:15:17; `exit=0`; tenant 373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`, 230 tablas): `FVE-10`/330 `OPEN` 100 (87 + 13), COGS 18,933333, IT 3, stock 1→0; anulación → `CANCELLED`, stock 0→1, CxC 400→300, `advanceAR` 100, `netBalance` 200; asiento 3434 `CANCELLED` + reversa **3435** `POSTED` `SALE_CANCELLATION` 7↔7 espejo exacto (IT 2 líneas), `CAN-1`/68; NC 2→2, pagos 6→6, facturas 9→10. Run 1 queda como antecedente (18 passed · M20 FAIL por orden del spec · M18/M19 `did not run`; 12,27 min; `exit=1`; `erp_test` restaurada `990b22dd5277`); `t1224-fromzero-run2.log`/`.meta` (run 1: `t1224-fromzero-run1.log`/`.meta`) |
| `055ff03a` | cabecera, §4, §7 | **Puesto**: commit de `erp-frontend` T1224 (M20 en from-zero 21 tests + CHANGELOG #147; origin) |
| `40d46a5` | cabecera, §4, §7 | **Puesto**: SHA del commit raíz T1224 (commit D + cierre) |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**. |
| `d1b3e5c5` | cabecera, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222–T1224; origin = deploy) |
| on-prem b.48/b.49 | cabecera, §0, §2.4, §4, §6, §7 | **Puesto**: sin cambios de producto → queda b.48/b.49 (341 s / 327 s; health 200; conteos idénticos; verificado en T1221); no se re-despliega |
| Placeholder de la redacción | este plan | `docs-t1224` (task-154): creó este plan, actualizó T1223/T1222/T1221/T1220, `AUDIT.md`, CHANGELOG FE #147; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** `docs-t1224` (task-154) creó este plan, añadió «Actualización T1224» en
T1223/T1222/T1221/T1220, la fila T1224 de `AUDIT.md` (2 celdas, CRLF preservado, pipes escapados) y
la entrada **#147** de `erp-frontend/CHANGELOG.md`; resultados de M20, Playwright extra y gates
**escritos y verificados** (§3.4). **No tocó** producto, tests ni
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. `PENDIENTE_PLAYWRIGHT_FINAL` y
`PENDIENTE_M20` quedan **resueltos** con los datos de arriba (§0/§2/§3/§4/§5/§6/§7, `AUDIT.md` y
CHANGELOG). Cerrados por el root: FE `055ff03a`, raíz `40d46a5` y cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**.
