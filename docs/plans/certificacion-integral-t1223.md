# T1223 — Certificación integral: M19 NC parcial por interfaz (con restock parcial sobre factura a crédito; 20 tests) y Playwright de comisiones con borrado de borrador por UI (`commission-settlements-ui`, 4 tests); sin cambios de producto; on-prem `b.48/b.49` sin re-despliegue, Railway diferido

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1223` (task-151) ·
> **Estado: CERRADO por el root.** **Base:** raíz `d72f2bc`; `backend-erp` `d1b3e5c5`;
> `erp-frontend` `5c3656ea` (cierre T1222). **Hashes T1223:** BE `d1b3e5c5` (sin cambios) ·
> FE `4be538c9` · raíz `bb29955`.
> **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.
> **On-prem:** sin cambios de producto → queda en **b.48/b.49** (health 200, ya verificado en T1221;
> no se re-despliega). **Railway: diferido** por decisión del usuario.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1222.md`](certificacion-integral-t1222.md)
> §4: cierra los dos pendientes que T1222 dejó declarados — **M19 NC parcial por interfaz** en el
> from-zero (19 → **20 tests**) y el **borrado de un borrador de liquidación por UI** en el Playwright
> de comisiones (`e2e/commission-settlements-ui.spec.ts`, 3 → **4 tests**). **Sin cambios de
> producto**: sólo specs E2E y documentación. No rehace T1222 ni reescribe su historia. **Railway
> sigue diferido** por decisión del usuario.
>
> **Insumos leídos (2026-12-22):** diffs de `erp-frontend` (`e2e/commission-settlements-ui.spec.ts`
> +316/−28; `e2e/recorrido-humano-desde-cero.spec.ts` +795/−7) y raíz; log y JSON
> `%TEMP%\purchase-audit-fase2\t1223-commissions-run1.log`/`.json`; log
> `%TEMP%\purchase-audit-fase2\t1223-fromzero-run1.log`; T1222/T1221/T1220/T1219; `AUDIT.md` (fila
> T1222); `erp-frontend/CHANGELOG.md` #145; plan `docs/plans/recorrido-humano-desde-cero.md` (sólo
> lectura; lo edita `t1219-fromzero`); `git status`/`git diff` de los tres repos. Las cifras salen de
> esos logs/diffs; lo no medido queda como placeholder o como límite.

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

> **Actualización T1224 (2026-12-22) — ver [`certificacion-integral-t1224.md`](certificacion-integral-t1224.md).**
> La foto de arriba es el cierre de T1223 y **no se reescribe**. T1224 mueve: (a) **from-zero 20 →
> 21 tests**: **M20** anulación de factura de venta por UI dentro del plazo (serie
> `SALE_CANCELLATION` creada **por UI**, `CAN-2026`, porque el from-zero no la tenía; factura de HOY
> 1 × ART-INV a crédito → `OPEN` 100 = 87 + 13; lista → «Anular factura» (no ofrece NC) → motivo +
> fecha hoy → `POST /sale-invoices/:id/cancel` **201** → factura `CANCELLED` sin saldos; stock
> 0 → 1 y kardex = stock; CxC 400 → 300; `advanceAR` 100; asiento original `CANCELLED` + reversa
> `POSTED` `SALE_CANCELLATION` **espejo exacto cuenta a cuenta, IT 3 % incluido** (la anulación SÍ
> revierte IT, a diferencia de la NC); documento `CAN-…` con asiento espejo D = C = 138,31; sin NC
> ni pagos nuevos) — **CERRADO**: run 2 (final) **21/21 PASS** (11,83 min; `exit=0`; tenant 373
> `humano-187870`; `erp_test` restaurada `adbdec4b62ef`, 230 tablas; run 1: 18 passed · M20 FAIL por
> orden del spec · M18/M19 `did not run`, corregido); (b) **Playwright extra — CERRADO: run 1 11/11 PASS** (1
> `auth.setup` + 6 `annulment-correction-rule-ui` + 1 `annulment-posting-date-ui` + 1
> `month-close-visual` + 2 `withholding-suffered-report-ui`; 501,8 s / 8,3 min; `EXIT=0`; `erp_test`
> restaurada `c4aa55bf15cd`, 230 tablas; sin cambios de código); (c) **M21 (importación/landed-cost
> por UI en from-zero) NO incluido**: límite declarado y propuesta (spec propio sobre el seed, o fase
> M21 con setup API + config UI); (d) **sin cambios de producto**: BE queda `d1b3e5c5`; on-prem
> **b.48/b.49** sin re-despliegue; **Railway diferido**; hashes FE `055ff03a` · raíz
> `40d46a5`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**. `e2e-spec` **197**;
> Playwright **191** specs; from-zero **21 tests**; `date-class-apariciones` 1768;
> `audit:agents-figures` 30/30.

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
> hashes FE `20b8d1ca`, raíz `PENDIENTE_HASH_ROOT`; **cierre verificado (root):**
> pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**.; `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.

---

## 0. Resumen ejecutivo

**T1223 cierra dos huecos de interfaz que T1222 dejó abiertos, sin tocar una línea de producto.**
(1) **Playwright de comisiones — CERRADO**: `e2e/commission-settlements-ui.spec.ts` pasa de **3 a 4
tests** (serial; 240 s) y su setup se amplía (plan desde **ayer**, segunda factura de **ayer** para
que el segundo borrador no solape el `POSTED` de hoy). Se corre junto con
`commission-plans-ui.spec.ts` (5 tests) y `auth.setup`: **run 1 10/10 PASS** (0 failed / 0 skipped /
0 flaky; **423,5 s de pared = 7,0 min**; `stats.duration` 422,6 s; `EXIT=0`; `erp_test` restaurada
**`ee98c68b6a9c`**, 230 tablas). El test nuevo: **segundo borrador de ayer** (`ayer → ayer`) →
detalle `DRAFT` con su línea, período e importes → «Borrar borrador» **sin confirmación** →
`DELETE` **200** `{ok, code}` → el detalle se cierra y la fila sale del listado → `GET /:id`
**404** → el período queda **re-liquidable** (nuevo `DRAFT` por API, luego borrado); la liquidación
**`POSTED`** del caso anterior no ofrece anular/reversar/borrar en pantalla → **límite declarado**, y
su `DELETE` responde **409** (`La liquidación LIQ-000002 está POSTED: solo se borra un borrador…`),
el único 409 esperado del cleanup. (2) **From-zero M19 — NC parcial por interfaz — CERRADO**:
factura nueva por UI **`FVE-9`/329** (2026-10-15) de **2 × ART-INV** a crédito → `OPEN` total **200**
(neto 174 + IVA 26), stock **2 → 0**, CxC **200 → 400**, `advanceAR` **100**; «Copiar a → Nota de
Crédito» → **Cant. 2 → 1** → `NCR-2`/62 **`CLOSED`** total **100** (87 + 13) con restock parcial:
stock **0 → 1**, kardex = stock, factura `OPEN` con saldo **100** / acreditado **100** / pagado
**0**, CxC **400 → 300**, `advanceAR` **100** (sin anticipo), asiento NC **3430** cuadrado que
revierte ingreso **87**, IVA **13** y COGS **18,933333** y acredita **CxC 100**; **el IT 6 no se
revierte** (misma regla BO que M17). **Run 1 20/20 PASS** (11,35 min; `exit=0`; tenant 370
`humano-943686`; `erp_test` restaurada `34c56decd51f`, 230 tablas); incidente de entorno
`GET /setup/status → 500` a las 14:42:34 durante M0, sin impacto. (3) **Sin cambios de producto**
→ BE queda `d1b3e5c5`; on-prem queda en **b.48/b.49** (no se
re-despliega); **Railway diferido**. (4) **Recuentos:** `test/*.e2e-spec.ts` **197** (sin cambios);
from-zero **19 → 20 tests**; Playwright **191 specs** (spec modificado, no nuevo); `date-class-apariciones`
**1768**; `audit:agents-figures` **30/30**.

| Hueco que dejó T1222 | Movimiento T1223 | Estado |
|---|---|---|
| **Comisiones por UI**: el spec no probaba el borrado de un borrador (límite declarado en T1222) | `commission-settlements-ui` gana el test 4: segundo borrador de **ayer** con factura propia → «Borrar borrador» sin confirmación → DELETE 200, fila fuera, GET 404, período re-liquidable; el POSTED no ofrece anular/reversar/borrar (límite) y su DELETE → 409 | **CERRADO** — run 1 **10/10 PASS** (1 `auth.setup` + 5 `commission-plans-ui` + 4 `commission-settlements-ui`; 423,5 s / 7,0 min; `EXIT=0`; `erp_test` restaurada `ee98c68b6a9c`) |
| **From-zero M19**: NC parcial por UI ausente (M17 sólo acreditó total una factura pagada) | Test 20.º: factura nueva por UI **2 × ART-INV** a **crédito** (fecha 2026-10-15 fuera de plazo) → «Copiar a → Nota de Crédito» → **Cant. 2 → 1** → NC parcial con restock parcial; verificación API de NC, stock/kardex, factura, CxC/anticipo y asiento | **CERRADO** — run 1 **20/20 PASS** (11,35 min; exit 0; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`, 230 tablas): `FVE-9`/329 → `NCR-2`/62, asiento 3430 |
| **Recuentos**: from-zero 19 tests; Playwright 191 specs | from-zero **19 → 20 tests**; Playwright sigue **191** specs (spec modificado, no nuevo); `e2e-spec` backend sigue **197**; `date-class-apariciones` sigue **1768** | **CERRADO** |
| **Producto / despliegue**: T1222 no tocó producto | T1223 **tampoco toca producto**: BE queda `d1b3e5c5`; on-prem queda **b.48/b.49** (no se re-despliega); Railway diferido | **CERRADO** / **DIFERIDO** |

**En una frase:** T1223 completa por interfaz la **Nota de Crédito parcial** (cantidad editable en la
tabla de líneas de la NC sobre una factura a crédito: 2 → 1, restock parcial, CxC 400 → 300,
`advanceAR` intacto y asiento cuadrado que acredita CxC) y el **borrado de un borrador de
liquidación** por pantalla; la spec from-zero queda en **20 tests** y Playwright sigue con **191
specs** (el de comisiones pasa a 4 tests), **10/10 PASS** en comisiones y **20/20 PASS** en from-zero
(run 1 de cada uno), **sin cambios de producto**, con on-prem en b.48/b.49 y Railway diferido.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar los pendientes concretos que dejó T1222 (plan T1222 §4, «Qué sigue»):

1. **From-zero M19 — NC parcial por interfaz.** En el mismo tenant from-zero, sobre una factura a
   crédito (sin cobrar), acreditar **parcialmente** por pantalla: editar la **cantidad** de la línea
   de la NC (la tabla de líneas monta un input numérico en `Cant.` cuando el documento es editable),
   cambiar **2 → 1**, registrar y verificar por API NC, stock/kardex, factura, CxC/anticipo y
   asiento contable. M17 (T1222) había acreditado total una factura pagada; faltaba la parcial sobre
   saldo pendiente.
2. **Playwright de comisiones — borrado de borrador por UI.** Ampliar
   `e2e/commission-settlements-ui.spec.ts` con un segundo borrador (período de ayer, factura
   propia) que se borra desde el detalle con «Borrar borrador» (sin confirmación), y verificar
   DELETE 200, fila fuera, GET 404 y período re-liquidable; declarar como límite que una liquidación
   `POSTED` no ofrece anular/reversar/borrar en pantalla.
3. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; from-zero **19 → 20 tests**;
   Playwright **191 specs** (spec modificado, no nuevo); actualizar `AUDIT.md`, CHANGELOG FE **#146**,
   T1222/T1221/T1220/T1219 (bloques «Actualización T1223»); `AGENTS.md`/declaraciones sólo si alguna
   cifra cambia (no cambia: `date-class-apariciones` 1768; `audit:agents-figures` 30/30).

**No es objetivo de T1223:** re-correr la unión E2E backend ni el Playwright funcional completo ni el
pre-push (lo hace el root); tocar `docs/plans/recorrido-humano-desde-cero.md` (lo edita
`t1219-fromzero`); re-desplegar on-prem (sin cambios de producto; queda b.48/b.49); reintentar
Railway (diferido por el usuario); implementar Playwright de importación masiva; commitear.

**Alcance real de la spec from-zero tras T1223:** UI en **M0–M7** (configuración), **M14** (venta
directa + cobro), **M15** (compra local directa), **M16** (POS: abrir caja → vender → cerrar caja),
**M17** (NC total con restock sobre factura pagada fuera de plazo), **M18** (cierre de gestión y
reapertura) y **M19** (NC **parcial** con restock parcial sobre factura a crédito fuera de plazo);
**M7b–M13 siguen siendo API**. M19 acredita **1 de 2 unidades** de una factura **FVE manual a
crédito**; no cubre NC parcial de una factura ya cobrada, NC de reserva (FRV), devolución física
(devoluciones de venta), anulación de factura por UI ni aplicación del saldo a favor.

---

## 2. Cambios T1223

### 2.1 Playwright de comisiones: borrar borrador por UI (`erp-frontend`; sólo `commission-settlements-ui.spec.ts`)

Archivo tocado: `e2e/commission-settlements-ui.spec.ts` (**+316/−28**; **1 029 líneas**; de **3** a
**4 tests**; `test.describe.configure({ mode: 'serial' })`, `test.setTimeout(240000)`,
`storageState: e2e/.auth/user.json`). **Ningún archivo de producto ni de configuración.** La cabecera
pasa a **T1222–T1223** y el describe a `T1222–T1223 — Comisiones: reporte, liquidación y borrado
(UI)`.

- **Setup por API ampliado (tenant default).** El plan de tasa única **7,5 %** vigente desde **ayer**
  (antes, desde el primer día del mes) y **dos facturas manuales** de `ART-00002` × 1 a Bs 1.000
  atribuidas al mismo vendedor/empleado: la de **hoy** (reporte, borrador y contabilización) y la de
  **ayer** (base del segundo borrador que se borra por UI). La segunda factura se crea tras el
  empleado, verifica `salesPersonId`/`employeeId` y su línea base del motor para **ayer**
  (`/reports/commissions?from=ayer&to=ayer&pct=0`: 1 factura, `planIds` con el plan,
  `baseComisionable` = neto, `comision` = `roundMoney(neto × 7,5 / 100)`). La línea base de **hoy**
  sigue con `facturas=1` (ayer no entra en `from=hoy&to=hoy`).
- **Test 3 (contabilizar) — aserciones añadidas sin quitar ninguna.** Sobre la liquidación
  **`POSTED`** la pantalla **no** ofrece botones `/anular|reversar|borrar/i` (sólo los `DRAFT`
  tienen acciones) y `DELETE /commission-settlements/:id` del `POSTED` responde **409** con mensaje
  `/solo se borra un borrador/i`: es el mismo 409 esperado del cleanup.
- **Test 4 — nuevo: «borrar un borrador por UI: «Borrar borrador» sin confirmación, API 404 y fila
  fuera del listado».** Segundo borrador con el **mismo empleado y plan**, período **ayer → ayer**
  (no solapa el `POSTED` de hoy) y **su propia factura** de ayer: empleado por el selector modal
  (código), partner de comisiones precargado, período `ayer → ayer`, «Calcular borrador» →
  `POST /commission-settlements` **201** `DRAFT` (`base`/`commission`/`netAmount` iguales al motor,
  una línea con la factura de ayer, `journalEntryId` null; código distinto del `POSTED`). El detalle
  muestra `DRAFT`, la factura de ayer, la fecha y «Borrar borrador» (y **no** anular/reversar); la
  fila del listado se ve como **«Borrador»** con período, importes, partner y vendedor. Clic en
  «Borrar borrador» → `DELETE /commission-settlements/:id` **200** `{ok: true, code}` **sin diálogo
  de confirmación** (un borrador no tiene efecto contable; si hubiera diálogo, el `waitForResponse`
  moriría por timeout) → el detalle se cierra (`section.liq-detalle` count 0), la fila desaparece del
  listado recargado, la liquidación **`POSTED`** sigue como «Contabilizada»; `GET /:id` **404** y el
  listado API no trae el id borrado sí el `POSTED`. El período de ayer queda **libre**: se
  re-liquida por API (`POST` **201** `DRAFT` con igual base/comisión) y se borra también por API.
- **Datos y limpieza.** El borrador del caso 4 se borra **por UI** (no llega al `afterAll`); el
  `afterAll` tolerante solo intenta borrar `borradorId` si quedó de un fallo previo y anula **ambas**
  facturas con motivo (`E2E T1223 — limpieza de la factura del caso`). El único **409 esperado** del
  cleanup es el `DELETE` del `POSTED` (caso 3), registrado con
  `[E2E] cleanup esperado: la liquidación … quedó POSTED y no se borra (solo se borra un borrador):
  …`; el arnés restaura la DB.
- **Límites declarados en el spec.** La pantalla **no ofrece anular ni reversar** una liquidación
  `POSTED` (tras contabilizar solo quedan los datos y el asiento, sin acciones; el reverso contable
  no está expuesto en la UI, sí en el E2E backend); el devengo `accrue` no se toca (y una
  liquidación `POSTED` del período lo bloquearía: son alternativas).

### 2.2 From-zero M19: NC parcial con restock parcial sobre factura a crédito (`erp-frontend`; sólo `recorrido-humano-desde-cero.spec.ts`)

Archivo único tocado: `e2e/recorrido-humano-desde-cero.spec.ts` (**+795/−7**; de **19** a **20
tests**; 6 219 líneas; ningún archivo de producto). Test 20.º, en el mismo tenant from-zero; la API
sólo lee catálogos/ids antes y verifica después (el `POST` de la factura y el de la NC se capturan de
la propia UI, sin `apiSendTenant` para operar). El encabezado pasa a **T1219–T1223** e incorpora M19.

1. **Hallazgo que habilita el caso.** La tabla de líneas de la NC
   (`luna-document-lines-detail[tableKey="sales-credit-notes-form-detail"]`) monta la celda
   **`Cant.`** como **input numérico** cuando el documento es editable (`canEdit`); la NC precargada
   desde la factura trae la cantidad facturada (**2**) y se edita a **1**. El total en pantalla baja
   de **200 a 100** antes de registrar. (Sin cambiar producto: es el comportamiento del componente.)
2. **Estado previo (sólo lecturas).** Tras M17/M18: stock `ART-INV` **2**, CxC `Cliente Recorrido`
   **200**, `advanceAR` **100** (saldo a favor de M17), conteos de facturas y NC. El test afirma esos
   valores antes de empezar.
3. **Factura nueva por UI** (`/sale-invoices/new?manual=1`): fechas documento/contable/vencimiento
   = **2026-10-15** (día 15 de dos meses antes; fuera del plazo de anulación, período abierto),
   `Cliente Recorrido`, una línea de **`ART-INV` × 2** a precio 100 → **`POST /sale-invoices`**
   **201** capturado de la UI. Nace **`OPEN`** (a crédito, sin cobrar): total **200** (neto **174** +
   IVA **26**), `balanceDue` **200**, sucursal/almacén del usuario, cantidad 2; stock **2 → 0**; CxC
   **200 → 400**; `advanceAR` sin cambio (**100**). Asiento `SALE_INVOICE` **`POSTED`** y cuadrado:
   débito CxC **200**, **COGS 70,62** (2 × 18,933333) e **IT 3 % = 6** (gasto); crédito ingreso **174**,
   IVA **26**, inventario **70,62** e IT por pagar 6. El COGS se identifica como el débito
   `COST`/`EXPENSE` que **espeja el crédito `ASSET`** de inventario; el costo unitario se afirma en
   **18,933333**. Evidencia: `RECORRIDO_M19_UI_FACTURA`.
4. **Nota de Crédito parcial por UI**: factura en `/sale-invoices/:id?view=1` →
   `app-document-copy-to-menu` → «Copiar a → **Nota de Crédito**» →
   `/sales-credit-notes/new?invoiceId=…` (sin aviso de plazo: está fuera de plazo); motivo
   obligatorio `Devolución parcial de 1 unidad por garantía (recorrido T1223)`; etapa **Detalle**:
   la línea viene con **Cant. 2** → se edita a **1** → el total de pantalla baja a **100** (87 + 13);
   «Crear Nota de Crédito» → confirmación (`app-confirm-dialog`, «nota de crédito») → «Sí, registrar»;
   `POST /sales-credit-notes` capturado de la UI **201** con `items[0].quantity = 1` (se afirma que
   la UI envía la cantidad parcial editada, no la facturada). Evidencia:
   `RECORRIDO_M19_UI_PARCIAL`, `RECORRIDO_M19_UI`.
5. **Verificación (sólo lecturas).** NC **`CLOSED`**, ligada a la factura, total **100** = neto
   **87** + IVA **13**, una línea de `ART-INV` × **1**, motivo con «garantía»,
   `incomingPaymentId` **0** (sin anticipo); stock **0 → 1** (restock parcial) y **kardex = stock**;
   la factura sigue **`OPEN`** con `balanceDue` **100**, `creditedAmount` **100**, `paidAmount`
   **0**; CxC **400 → 300**; `advanceAR` **sin cambio (100)**; `netBalance` **200** (300 − 100);
   asiento **`SALES_CREDIT_NOTE` `POSTED`** y cuadrado: **debe ingreso 87, IVA 13 e inventario
   18,933333**; **acredita COGS 18,933333** y **CxC 100**; **no** hay pata de anticipo (el único crédito de
   100 va a la CxC de la factura). **Límite de negocio (mismo que M17, regla BO del builder): el IT
   3 % = 6 de la venta no se revierte**; queda como gasto / IT por pagar. Conteos de facturas y NC
   antes/después. Evidencia: `RECORRIDO_M19_UI`.
6. **Evidencia del run 1 (20/20 PASS; 11,35 min; `exit=0`; tenant 370 `humano-943686`).** Factura
   **`FVE-9`/329** `OPEN` de **200** (174 + 26), COGS **70,62**, costo unitario **18,933333**, stock
   **2 → 0**, CxC **200 → 400**, `advanceAR` **100 → 100**; NC **`NCR-2`/62** `CLOSED` de **100**
   (87 + 13) con cantidad **1** (enviada 1), `incomingPaymentId` 0, asiento **3430**; stock
   **0 → 1**, kardex = stock, factura `OPEN` con saldo **100** / acreditado **100** / pagado **0**,
   CxC **400 → 300**, `advanceAR` **100**, `netBalance` **200**; facturas **8 → 9**, NC **1 → 2**.
   Límite: el IT 3 % = 6 de la venta no se revierte (regla BO, igual que M17).

### 2.3 Sin cambios de producto; on-prem y Railway

- **Producto:** T1223 **no toca `src/` de backend ni de frontend**. `backend-erp` queda en
  **`d1b3e5c5`** (sin commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba
  verde). `erp-frontend` sólo modifica los dos specs E2E + CHANGELOG #146.
- **On-prem.** Sin cambios de producto → queda en **b.48/b.49** (demo b.48: 341 s, `SaleInvoice=1`;
  TLS b.49: 327 s, `SaleInvoice=2`), actualizado y verificado en T1221 (health 200 y conteos
  idénticos); **no se re-despliega** en T1223. UAT `erp_uat2` no re-verificada.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1223 no lo intenta ni lo
  trata como pendiente de esta ronda. Cuando se retome: `railway login`/panel → `/health` 200
  `prisma: up` → `/api-json` → logs → build → los dos espejos.

---

## 3. Resultados medidos

### 3.1 Playwright de comisiones — CERRADO: run 1 10/10 PASS

**Run 1** (`%TEMP%\purchase-audit-fase2\t1223-commissions-run1.log` / `.json`): invocación
`playwright test e2e/commission-settlements-ui.spec.ts e2e/commission-plans-ui.spec.ts
--project=chromium --workers=1 --reporter=line,json` (Node **24.21.0**; Playwright 1.61.1;
`retries=0`; inicio **14:28:36** hora local, fin 14:35:39; **423,5 s de pared = 7,06 min**;
`stats.duration` **422,6 s**; `EXIT=0`; **10 passed (7.0m)**; `expected=10, skipped=0,
unexpected=0, flaky=0`). El arranque en frío (build/seed/apertura del backend + `ng serve`) ocupó la
mayor parte: la ejecución de tests suma **34,4 s**.

| Spec | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 11 248 ms |
| `commission-plans-ui.spec.ts` (T1221, sin cambios) | 5 | **5/5 PASS** | 3 345 · 1 956 · 2 903 · 1 949 · 2 333 ms (suma 12,5 s) |
| `commission-settlements-ui.spec.ts` (T1222, ampliado T1223) | 4 | **4/4 PASS** | reporte 1 989 · borrador 2 956 · contabilizar 2 268 · **borrar borrador 2 417 ms** (suma 9,6 s) |

**Evidencia numérica del circuito:** se mantiene la de T1222 — factura de Bs 1.000 (IVA 13 %
incluido) → **neto 884,96**, comisión del 7,5 % **66,37** (`roundMoney(884,96 × 7,5 / 100)`); la
segunda factura (ayer) tiene la misma base y comisión; el borrador de ayer debe nacer **`DRAFT`** con
`base`/`commission`/`netAmount` iguales al motor; el primer borrador (hoy) pasa a **`POSTED`** con
asiento cuadrado (débito `6.1.2.01.015`; CxP `2.1.4.01.004` con partner `PROV-00001`). En este run
el `POSTED` quedó **`LIQ-000002`** (id **13**), como registra el aviso del cleanup; el código del
borrador de ayer no se imprime en el log (el spec afirma que es distinto del `POSTED` y que el
`DELETE` devuelve `{ok:true, code}` con ese mismo código).

**Triage:** ningún fallo de producto ni de spec; sin reintentos (`retry=0`, `flaky=0`); **sin
incidentes de entorno** (0 `timeout exceeded`/`prisma:error`; a diferencia de T1220–T1222 no hubo
500 de `/setup/status`).
- **Cleanup esperado:** el `afterAll` intentó borrar la liquidación ya contabilizada →
  `DELETE /commission-settlements/13 → 409` con el mensaje `La liquidación LIQ-000002 está POSTED:
  solo se borra un borrador. Un documento contabilizado se anula con su asiento de reverso.` El
  spec lo captura con `console.warn` (`[E2E] cleanup esperado: la liquidación LIQ-000002 quedó
  POSTED y no se borra (solo se borra un borrador)`); **no es fallo**: el test 4 también afirma ese
  409 directamente. El borrador de ayer se borró **por UI** (no llegó al `afterAll`) y las dos
  facturas se anularon con motivo (sin avisos de facturas en el log). El arnés restauró la DB.
- **Base:** `erp_test` restaurada y verificada con huella **`ee98c68b6a9c`** en **230 tablas**
  (`[arnes] base localhost:5432/erp_test restaurada y verificada: huella identica (ee98c68b6a9c) en
  230 tablas`).

**Lectura:** el borrado de un borrador por UI queda probado de punta a punta: es directo (sin
confirmación), el `DELETE` responde 200, la fila desaparece del listado y la API devuelve 404, y el
período de ayer se puede volver a liquidar. El `POSTED` no expone anular/reversar/borrar y su
`DELETE` sigue siendo 409: el reverso contable queda como límite de UI declarado (cubierto por el
E2E backend `commission-flows`).

### 3.2 From-zero — CERRADO: run 1 20/20 PASS

**Run 1 (final)** (`%TEMP%\purchase-audit-fase2\t1223-fromzero-run1.log` / `.meta`; 14:36:05→14:47:26;
**11,35 min**; `exit=0`): **20/20 PASS** (0 failed / 0 did not run; «20 passed (11.3m)»). Tenant
**370** `humano-943686` (admin «Admin Recorrido», sub **496**; sucursal **390**; almacén **403**);
`erp_test` restaurada **`34c56decd51f`** en **230 tablas**. Sin runs fallidos previos: run 1 es el
run final.

| Medida | Resultado | Evidencia |
|---|---|---|
| Run 1 (20 tests, `--project=chromium --no-deps --workers=1`) | **20/20 PASS**; **11,35 min** (14:36:05→14:47:26; `exit=0`); `erp_test` restaurada **`34c56decd51f`** (230 tablas) | `t1223-fromzero-run1.log`/`.meta` |
| Tenant / contexto | id **370** · slug **`humano-943686`** · admin «Admin Recorrido» (sub **496**) · `defaultBranchId` **390** · `defaultWarehouseId` **403** | `RECORRIDO_CONTEXTO` |
| M14 / M15 / M16 (precedentes) | M14 factura 326 `CLOSED` 100, pago 87 `POSTED`; M15 `FCP-2`/832 `CLOSED` 100, pago 38, stock 1 → 3; M16 terminal 17, sesión 16 `CLOSED` `difference` 0, `FVE-7`/327 100, pago 88 | `RECORRIDO_M14_UI`, `RECORRIDO_M15_UI`, `RECORRIDO_M16_UI` |
| M17 / M18 (precedentes) | M17 `FVE-8`/328 (2026-10-15) `CLOSED` 100, pago 89; NC `NCR-1`/61 `CLOSED` 100; anticipo 90; asiento NC **3426**; stock 2→1→2. M18 gestión **`CIERRE-2032-1TFS`**/135, asiento de cierre **3427** → `CANCELLED`, reversa **3428** `POSTED` `REVERSAL` 2026-12-22 período 342 | `RECORRIDO_M17_UI_FACTURA`, `RECORRIDO_M17_UI`, `RECORRIDO_M18_UI_CIERRE`, `RECORRIDO_M18_UI` |
| **M19 — factura** | **`FVE-9`/329** (2026-10-15) `OPEN` total **200** = neto **174** + IVA **26**, 2 × `ART-INV` a 100, `balanceDue` 200; **COGS 70,62** (unitario 18,933333); stock **2 → 0**; CxC **200 → 400**; `advanceAR` **100 → 100** | `RECORRIDO_M19_UI_FACTURA` |
| **M19 — NC parcial** | **`NCR-2`/62** `CLOSED` total **100** = neto **87** + IVA **13**, cantidad **1** (enviada **1**), `incomingPaymentId` **0**, motivo «Devolución parcial de 1 unidad por garantía (recorrido T1223)»; asiento NC **3430** `POSTED` y cuadrado (ingreso 87, IVA 13, COGS/inventario 18,933333; acredita CxC 100; sin anticipo) | `RECORRIDO_M19_UI_PARCIAL`, `RECORRIDO_M19_UI` |
| **M19 — efectos** | stock **0 → 1** (restock parcial) y kardex = stock; factura sigue **`OPEN`** con `balanceDue` **100**, `creditedAmount` **100**, `paidAmount` **0**; CxC **400 → 300**; `advanceAR` **100** (sin cambio); `netBalance` **200**; `ingresoNc` 87, `ivaNc` 13, `costoNc` 18,933333; facturas **8 → 9**; NC **1 → 2**; **IT 6 no revertido** | `RECORRIDO_M19_UI` |

**Evidencia (líneas literales):**

- `RECORRIDO_M19_UI_FACTURA {"facturaId":329,"facturaCodigo":"FVE-9","fechaFactura":"2026-10-15","facturaEstado":"OPEN","total":200,"subtotal":174,"iva":26,"cantidad":2,"costoFactura":70.62,"costoUnitario":35.31,"stockAntes":2,"stockTrasFactura":0,"cxcAntes":200,"cxcTrasFactura":400,"advanceAntes":100,"advanceTrasFactura":100}`
- `RECORRIDO_M19_UI_PARCIAL {"cantidadPrecargada":2,"cantidadEditada":1,"totalPantallaTrasEditar":"Total 100,00 Bs."}`
- `RECORRIDO_M19_UI {"facturaId":329,"facturaCodigo":"FVE-9","fechaFactura":"2026-10-15","facturaTotal":200,"facturaCantidad":2,"ncId":62,"ncCodigo":"NCR-2","ncEstado":"CLOSED","ncTotal":100,"ncSubtotal":87,"ncIva":13,"ncCantidad":1,"ncCantidadEnviada":1,"ncRazon":"Devolución parcial de 1 unidad por garantía (recorrido T1223)","ncIncomingPaymentId":0,"facturaEstadoTrasNc":"OPEN","facturaSaldo":100,"facturaAcreditado":100,"facturaPagado":0,"cxcAntes":200,"cxcTrasFactura":400,"cxcTrasNc":300,"advanceAntes":100,"advanceTrasFactura":100,"advanceTrasNc":100,"netBalance":200,"stockAntes":2,"stockTrasFactura":0,"stockTrasNc":1,"ingresoNc":87,"ivaNc":13,"costoNc":35.31,"costoFactura":70.62,"costoUnitario":35.31,"asientoNcId":3430,"facturasAntes":8,"facturasDespues":9,"ncsAntes":1,"ncsDespues":2}`

**Lectura:** M19 emite por UI `FVE-9`/329 (2026-10-15) por **200** a crédito (neto 174 + IVA 26;
COGS 70,62; IT 6), la deja **`OPEN`** y acredita **1 de sus 2 unidades** con `NCR-2`/62 por
**100** (87 + 13): el stock vuelve **2 → 0 → 1**, la factura queda `OPEN` con saldo **100** y
acreditado **100**, la CxC baja **400 → 300**, `advanceAR` sigue en **100** (sin anticipo) y el
asiento NC **3430** queda cuadrado revirtiendo ingreso, IVA y COGS y acreditando CxC. **La NC no
revierte el IT 3 % = 6** (regla BO del builder, igual que M17): queda como gasto / IT por pagar.

**Triage:** ningún fallo de producto ni de spec; sin reintentos ni runs fallidos.
- **Incidente de entorno (M0):** a las **14:42:34**, en el primer tramo de M0, el backend registró
  `prisma:error timeout exceeded when trying to connect` (9 líneas) y
  `GET /setup/status → 500: timeout exceeded when trying to connect`; M0 y los 19 tests siguientes
  pasaron sin reintentos (`20 passed (11.3m)`). Es el mismo timeout de conexión de entorno ya
  declarado en T1220–T1222, no una aserción de producto. En este run el spec no registró
  `RECORRIDO_SETUP_STATUS_500_TRANSITORIO` (el `console` no llegó a capturar el error como
  transitorio); la evidencia es el log del webServer.
- **Hallazgo/límite de negocio:** la NC parcial **no revierte el IT**. La factura de 2 × ART-INV
  debita IT 3 % = **6** además del COGS 70,62; la NC de 1 unidad revierte ingreso 87, IVA 13 y COGS
  18,933333, reingresa inventario y acredita CxC 100, pero deja el IT 6 como gasto / IT por pagar.
- **Hallazgo de UI:** la celda **`Cant.`** del Detalle de la NC es un **input numérico editable**
  (`canEdit`); precarga 2 y al bajarla a 1 el total de pantalla pasa de «200,00» a «Total 100,00
  Bs.». Es el comportamiento que habilita la NC parcial por interfaz; no se cambió producto.

### 3.3 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1223 no toca backend) | conteo directo 3 repos, 2026-12-22 |
| From-zero | **19 → 20 tests** (+ M19 NC parcial por UI); run 1 **20/20 PASS** (11,35 min; exit 0; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`, 230 tablas) | diff spec (`+795/−7`); `t1223-fromzero-run1.log`/`.meta` |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **191** (sin cambios: `commission-settlements-ui.spec.ts` se modifica, no es spec nuevo); run 1 **10/10 PASS** (423,5 s / 7,0 min; `erp_test` restaurada `ee98c68b6a9c`) | conteo directo; `t1223-commissions-run1.json` |
| Specs Playwright tocados | `commission-settlements-ui.spec.ts` **modificado** (3 → 4 tests); `commission-plans-ui.spec.ts` **sin cambios** (se re-corre en el mismo run); `recorrido-humano-desde-cero.spec.ts` **modificado** (19 → 20 tests) | `git -C erp-frontend diff --numstat` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios: no hay código de producto nuevo) → **30/30** | `docs-t1223-agents-figures.log` |
| Planes actualizados | T1222, T1221, T1220 y T1219 («Actualización T1223»); este plan | este repo |

### 3.4 Gates de la documentación T1223

| Gate | Resultado | Evidencia |
|---|---|---|
| Gates de `t1221-playwright` (spec de comisiones, final) | `typecheck:e2e` **exit 0**; `prettier --check e2e/commission-settlements-ui.spec.ts` **exit 0**; `audit:e2e-conditional` **exit 0** — 56 hallazgos **preexistentes** (R1 17 —15 de entorno/proyecto, 2 marcados, 0 sin justificar—, R2 39 marcadas), **0 nuevos**; 0 marcadores `// conditional-ok:` añadidos; `git diff --check` **exit 0** | informe de `t1221-playwright` (root) |
| Gates de `t1219-fromzero` (spec from-zero, final) | `typecheck:e2e` **exit 0**; `prettier --check e2e/recorrido-humano-desde-cero.spec.ts` **exit 0**; `audit:e2e-conditional` **exit 0** (56: R1 17 —15 entorno/proyecto, 2 marcados, 0 sin justificar—, R2 39 marcadas); `git diff --check` raíz y FE **0**; `audit:encoding:check` **VERDE** (0 sin declarar, 0 huérfanas) | informe de `t1219-fromzero` (root) |
| `npm run audit:encoding:check` | **VERDE** — 4354 ficheros (raíz 373 + backend-erp 1774 + erp-frontend 2207); R1 **0**; R2 **24**, las 24 cubiertas por declaración (0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas). Corrido antes del commit raíz: el plan T1223 **untracked** lo cubre la fila siguiente | `docs-t1223-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **10 entradas**: plan T1223 nuevo (completo), fila T1223 de `AUDIT.md`, añadidos de `CHANGELOG.md` #146, añadidos de `commission-settlements-ui.spec.ts` (+316), añadidos de `recorrido-humano-desde-cero.spec.ts` (+795), añadidos de T1222/T1221/T1220/T1219 y añadidos del plan from-zero (de `t1219-fromzero`) | `docs-t1223-encoding-untracked.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 hallazgos=0`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768** (sin cambios: no hay código de producto nuevo) | `docs-t1223-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0`, `BE_EXIT=0`, `FE_EXIT=0`; sólo avisos LF→CRLF de git) | `docs-t1223-diff-check.log` |
| `npm run typecheck:e2e` (frontend, redacción) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`; Node v24.14.0) | `docs-t1223-typecheck-e2e.log` |

**Todos los gates de la redacción en verde** (encoding + R1/R2 + `audit:agents-figures` 30/30 + `git diff --check` + `typecheck:e2e`); los de `t1221-playwright` y `t1219-fromzero` (`typecheck:e2e`, `prettier`, `audit:e2e-conditional`, `diff --check`, `encoding`) también.

---

## 4. Qué sigue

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
> hashes FE `20b8d1ca`, raíz `PENDIENTE_HASH_ROOT`; **cierre verificado (root):**
> pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1229.log`), `ci:local` **13 pasos en verde** (`root-push-t1229.log`), Playwright **9/9** (4 specs + `auth.setup`; 429,5 s / 7,1 min; `purchase-order-estimated-costs-ui` 2/2, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `c72530115390`), **nuevo spec** OC manual por UI con «Agregar costos sugeridos» (`T1229-FIJO` FIXED 125,50 + `T1229-PCT` 2,5 % = 21,75 → 147,25; `PO-1`/482) → recepción from-order 10/10 (`REC-3`/920, `totalCost` 1.017,25) → `PDE-6`/583 APPLIED (Dr Inv 147,25/Cr Provisión 147,25; provisiones 1/147,25; F4 0) → **OC `CLOSED` automáticamente** al recibirse completa (sin «Confirmar»; confirmación por UI fuera de cobertura, hallazgo no defecto), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `20b8d1ca`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**.; `e2e-spec` **197**; Playwright **195** specs; from-zero **22 tests**;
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

> **Actualización T1224 (2026-12-22) — ver [`certificacion-integral-t1224.md`](certificacion-integral-t1224.md).**
> Los puntos de abajo son la foto al cierre de T1223 y **no se reescriben**. T1224 cierra o mueve:
> **from-zero M20 anulación de factura de venta por UI — CERRADO** (run 2 final **21/21 PASS**,
> 11,83 min; tenant 373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`; run 1: 18 passed ·
> M20 FAIL por orden · M18/M19 `did not run`; corregido; spec **21 tests**; serie
> `SALE_CANCELLATION` por UI; reversa total espejo con IT incluido; documento `CAN-…`); **Playwright
> extra — CERRADO** (run 1 **11/11 PASS**, 501,8 s / 8,3 min; `erp_test` restaurada `c4aa55bf15cd`);
> **M21 importación — NO incluido** (límite y propuesta); **sin cambios de producto** (BE
> `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `055ff03a`, raíz `40d46a5`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**.

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **From-zero M19 — CERRADO.** Run 1 (final) **20/20 PASS** en **11,35 min**
   (14:36:05→14:47:26; `exit=0`; tenant **370** `humano-943686`, admin 496, sucursal 390, almacén
   403; `erp_test` restaurada **`34c56decd51f`**, 230 tablas): `FVE-9`/329 (2026-10-15) `OPEN` 200
   (174 + 26), COGS 70,62, stock 2→0; NC **`NCR-2`/62** `CLOSED` 100 (87 + 13), cantidad 1,
   `incomingPaymentId` 0, asiento **3430**; stock 2→0→1, kardex = stock; factura `OPEN` saldo 100 /
   acreditado 100 / pagado 0; CxC 400→300; `advanceAR` 100 (sin anticipo); asiento NC cuadrado
   (revierte ingreso 87, IVA 13 y COGS 18,933333; acredita CxC 100); **IT 6 no revertido** (regla BO,
   igual que M17). Incidente de entorno: `GET /setup/status → 500` (timeout de conexión) a las
   14:42:34 durante M0, sin impacto.
2. **Playwright de comisiones — CERRADO.** Run 1 **10/10 PASS** (1 `auth.setup` + 5
   `commission-plans-ui` + 4 `commission-settlements-ui`; 423,5 s / 7,0 min; `EXIT=0`; `erp_test`
   restaurada `ee98c68b6a9c`, 230 tablas): reporte real 7,5 % del neto + totales, borrador por UI,
   contabilizar por UI (POSTED, «Contabilizada», asiento cuadrado con CxP al socio) y **borrar
   borrador por UI** (segundo borrador de ayer, DELETE 200 sin confirmación, fila fuera, GET 404,
   período re-liquidable); aviso esperado `DELETE /commission-settlements/13 → 409` (`LIQ-000002`);
   sin incidentes de entorno. La UI no ofrece anular/reversar el `POSTED` (límite declarado).
3. **Hashes y cierre — CERRADOS por root:** FE `4be538c9`; raíz `bb29955`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.
4. **On-prem — sin cambios.** Queda en **b.48/b.49** (341 s / 327 s; health 200; conteos idénticos;
   verificado en T1221); T1223 no toca producto y no se re-despliega.
5. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

6. **From-zero M19:** cubre NC **parcial** (1 de 2 unidades) de una factura **FVE manual a
   crédito**, con **restock parcial** y sin anticipo. Faltan por UI: NC parcial de una factura ya
   cobrada (donde el excedente genera saldo a favor), NC de **FRV/reserva** (sin movimiento de
   stock), **devolución física** (devoluciones de venta), **anulación** de factura por UI y
   **aplicación** del saldo a favor a una venta posterior. **La NC no revierte el IT** de la venta
   (regla BO del builder): el IT 3 % = 6 de la factura histórica queda como gasto / IT por pagar; si
   producto quisiera revertirlo, sería un cambio de regla contable.
7. **From-zero M18:** sigue cubriendo una gestión **aislada sin actividad** (asiento de cierre y su
   reversa); faltan el cierre de la gestión real **2026** con saldos de resultados, el asiento de
   cierre con P&L y las validaciones de período con movimientos.
8. **Comisiones por UI:** el spec cubre reporte real, borrador, contabilizar y **borrar borrador**;
   quedan como límites declarados la **anulación/reverso de una liquidación `POSTED` desde la UI**
   (el reverso contable no está expuesto en pantalla; sí en el E2E backend `commission-flows`), el
   devengo `accrue` y la liquidación en tramos por UI (los tramos se cubren en
   `commission-plans-ui`). El borrado de borrador no pide confirmación (decisión de UI: un borrador
   no tiene efecto contable).
9. **Importación masiva por UI** sigue sin Playwright dedicado nuevo; el backend HTTP quedó en
   T1220 (`bulk-import` 20/20) y el Playwright pendiente sigue en P1.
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

**Hallazgos T1223 (a tener en cuenta al seguir):**

- **(a) La cantidad de la línea de la NC es editable en la UI:** la tabla de líneas de la NC
  (`luna-document-lines-detail`, celda `Cant.`) monta un input numérico cuando el documento es
  editable (`canEdit`); la NC precargada trae la cantidad facturada y se puede bajar (2 → 1) con el
  total recalculado en pantalla. Es lo que habilita la NC parcial por interfaz; no se cambió
  producto.
- **(b) La NC parcial no revierte el IT de la venta (misma regla BO que M17):** la factura de 2 ×
  ART-INV (200) debita IT 3 % = 6 además del COGS 70,62; la `SALES_CREDIT_NOTE` de 1 unidad revierte
  ingreso 87, IVA 13 y COGS 18,933333, reingresa inventario 18,933333 y **acredita CxC 100** (no anticipo),
  pero **deja el IT 6 como gasto / IT por pagar**. No es un olvido del spec ni un defecto de T1223.
- **(c) Con deuda pendiente la NC parcial NO genera anticipo:** la factura queda `OPEN` con saldo
  100 y `incomingPaymentId` 0; el crédito de 100 va a la CxC (400 → 300) y `advanceAR` sigue en
  100 (el anticipo de M17). Sólo cuando la factura está pagada (M17) el excedente va a Anticipo
  Clientes.
- **(d) El `POSTED` no se borra ni se revierte desde la UI:** la pantalla sólo borra borradores; el
  `DELETE` de un `POSTED` responde **409** (`solo se borra un borrador…`), comportamiento correcto y
  afirmado por el spec; el reverso contable no está expuesto en la pantalla (límite declarado,
  cubierto por el E2E backend).
- **(e) Borrar borrador no pide confirmación:** el botón «Borrar borrador» llama directo al
  `DELETE`; es una decisión de UI coherente con que un borrador no tiene efecto contable. El
  `afterAll` no lo toca cuando el flujo pasa (se borra por UI), y las dos facturas se anulan con
  motivo.
- **(f) Documental:** `AGENTS.md` y la declaración **no cambian** (`date-class-apariciones` 1768;
  `audit:agents-figures` 30/30); no hay código de producto nuevo.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright y from-zero viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1223-commissions-run1.log` / `.json` | Playwright comisiones: **10/10 PASS** (1 `auth.setup` + 5 `commission-plans-ui` + 4 `commission-settlements-ui`); 423,5 s de pared; `stats.duration` 422,6 s; `EXIT=0`; `erp_test` restaurada `ee98c68b6a9c` (230 tablas); aviso esperado `DELETE /commission-settlements/13 → 409` (`LIQ-000002`); sin incidentes de entorno |
| `%TEMP%\purchase-audit-fase2\t1223-fromzero-run1.log` / `.meta` | Run 1 (final): **20/20 PASS**; 11,35 min (14:36:05→14:47:26); `exit=0`; tenant 370 `humano-943686` (admin 496, sucursal 390, almacén 403); `FVE-9`/329 `OPEN` 200 + `NCR-2`/62 `CLOSED` 100 + asiento NC 3430; `erp_test` restaurada `34c56decd51f` (230 tablas); incidente de entorno `GET /setup/status → 500` (timeout de conexión) a las 14:42:34 durante M0, sin impacto |
| `docs/plans/recorrido-humano-desde-cero.md` | Lo actualiza `t1219-fromzero` (M19, 20 tests, hallazgo `Cant.`); `docs-t1223` **no** lo toca |
| `docs-t1223-encoding.log`, `docs-t1223-encoding-untracked.log`, `docs-t1223-agents-figures.log`, `docs-t1223-diff-check.log`, `docs-t1223-typecheck-e2e.log` | Gates de la redacción: **todos VERDES** — encoding (4354 ficheros; R1 0; R2 24 cubiertas; 9 declaraciones), R1/R2 añadido/new (10 entradas; 0/0/0), `audit:agents-figures` 30/30 (`date-class-apariciones` 1768=1768=1768), `git diff --check` exit 0 en 3 repos, `typecheck:e2e` exit 0 (§3.4) |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1223-*`; capturas de M19 en
`erp-frontend/test-results/recorrido-humano/` (Playwright limpia `test-results/` al cerrar; la
evidencia persistente es el log `RECORRIDO_*`). `e2e-cert-retain.config.ts` (untracked) sigue siendo
la config temporal de runs retenidos; **no se commitea**.

---

## 6. Límites honestos

- **Sin cambios de producto:** T1223 sólo modifica dos specs E2E
  (`commission-settlements-ui.spec.ts` y `recorrido-humano-desde-cero.spec.ts`) y documentación.
  `backend-erp` queda en `d1b3e5c5`; no hay migración, ni cambio de contrato, ni de UI.
- **M19 es NC parcial de 1 de 2 unidades sobre una factura FVE manual a crédito**, emitida con fecha
  fuera de plazo: no cubre NC parcial de una factura ya cobrada, NC de reserva (FRV), devolución
  física, anulación de factura por UI ni aplicación del saldo a favor. **La NC no revierte el IT de
  la venta** (regla BO del builder): el IT 3 % = 6 de la factura histórica queda como gasto / IT por
  pagar.
- **Playwright de comisiones:** cubre datos reales del tenant default (usuario/empleado/plan/facturas
  propios por corrida) con plan de **tasa única 7,5 %**; no cubre tramos por UI, devengo `accrue`
  ni anulación/reverso de una liquidación `POSTED` desde la UI (límite declarado; el reverso está en
  el E2E backend `commission-flows`). El aviso `DELETE … → 409` del `afterAll` es esperado y el
  arnés restaura la DB. El borrado de borrador no pide confirmación (decisión de UI).
- **From-zero sigue sin ser «todo por interfaz»**: UI en **M0–M7 + M14 + M15 + M16 + M17 + M18 +
  M19**; **M7b–M13 por API**. La traza inicial de lote/serie se crea por API.
- **Run 1 de from-zero sin fallos:** **20/20 PASS** en **11,35 min** (14:36:05→14:47:26; `exit=0`;
  tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`); **no hubo runs fallidos
  previos**. El único incidente fue de entorno: `GET /setup/status → 500: timeout exceeded when
  trying to connect` a las 14:42:34 durante M0 (10 ocurrencias de timeout en el log del webServer),
  y M0 y los 19 tests siguientes pasaron igual; mismo timeout de T1220–T1222, no es aserción de
  producto.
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
  lo actualizó `t1219-fromzero` (M19); `docs-t1223` no lo tocó.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1223-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_PLAYWRIGHT_FINAL`~~ | **RESUELTO** en §0/§2.1/§3.1/§4/§5/§6 | Run 1 **10/10 PASS** (1 `auth.setup` + `commission-plans-ui` 5/5 + `commission-settlements-ui` 4/4; 423,5 s / 7,0 min; `EXIT=0`; `erp_test` restaurada `ee98c68b6a9c`, 230 tablas); `t1223-commissions-run1.log`/`.json` |
| ~~`PENDIENTE_M19`~~ | **RESUELTO** en §0/§2.2/§3.2/§4/§5/§6 | Run 1 (final) **20/20 PASS** (11,35 min; 14:36:05→14:47:26; `exit=0`; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`, 230 tablas): `FVE-9`/329 `OPEN` 200 (174 + 26) → `NCR-2`/62 `CLOSED` 100 (87 + 13) con cantidad 1; stock 2→0→1; CxC 400→300; `advanceAR` 100; asiento NC **3430**; IT 6 no revertido. Incidente de entorno `GET /setup/status → 500` (14:42:34, M0) sin impacto; `t1223-fromzero-run1.log`/`.meta` |
| `4be538c9` | cabecera, §4, §7 | **Puesto**: commit de `erp-frontend` T1223 (`commission-settlements-ui` 4/4 + from-zero M19 20/20 + CHANGELOG #146; origin) |
| `bb29955` | cabecera, §4, §7 | **Puesto**: SHA del commit raíz T1223 (commit D + cierre) |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**. |
| `d1b3e5c5` | cabecera, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222/T1223; origin = deploy) |
| on-prem b.48/b.49 | cabecera, §0, §2.3, §4, §6, §7 | **Puesto**: sin cambios de producto → queda b.48/b.49 (341 s / 327 s; health 200; conteos idénticos; verificado en T1221); no se re-despliega |
| Placeholder de la redacción | este plan | `docs-t1223` (task-151): creó este plan, actualizó T1222/T1221/T1220/T1219, `AUDIT.md`, CHANGELOG FE #146; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** `docs-t1223` (task-151) creó este plan, añadió «Actualización T1223» en
T1222/T1221/T1220/T1219, la fila T1223 de `AUDIT.md` (2 celdas, CRLF preservado, pipes escapados) y
la entrada **#146** de `erp-frontend/CHANGELOG.md`; resultados de M19, Playwright y gates **escritos
y verificados** (§3.4: encoding, R1/R2, `audit:agents-figures` 30/30, diff y `typecheck:e2e` en
verde). **No tocó** producto, tests ni `docs/plans/recorrido-humano-desde-cero.md` ni commiteó.
Cerrados por el root: FE `4be538c9`, raíz `bb29955` y cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.
`PENDIENTE_PLAYWRIGHT_FINAL` y `PENDIENTE_M19` están resueltos en §0/§3/§4/§5/§6/§7 y en
`AUDIT.md`/CHANGELOG. **Sin commit.**
