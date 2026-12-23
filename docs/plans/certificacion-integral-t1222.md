# T1222 — Certificación integral: M17 NC/devolución de venta por interfaz (con restock y saldo a favor), M18 cierre y reapertura de gestión por interfaz, y Playwright de reporte/liquidación de comisiones (borrador y contabilización por UI)

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1222` (task-148) ·
> **Estado: CERRADO por el root.** **Base:** raíz `6b97d89`; `backend-erp` `d1b3e5c5`;
> `erp-frontend` `0b138dba` (cierre T1221). **Hashes T1222:** BE `d1b3e5c5` (sin cambios) ·
> FE `5c3656ea` · raíz `2e9d72b`.
> **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**.
> **On-prem:** sin cambios de producto → queda en **b.48/b.49** (health 200, ya verificado en T1221;
> no se re-despliega). **Railway: diferido** por decisión del usuario.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1221.md`](certificacion-integral-t1221.md)
> §4: cierra los pendientes que T1221 dejó declarados — **M17 NC/devolución de venta por interfaz**
> y **M18 cierre/reapertura de gestión por interfaz** en el from-zero (17 → **19 tests**), y
> **Playwright de comisiones con datos reales**: reporte en `/reports/commissions`, borrador y
> contabilización en `/commission-settlements` (nuevo `e2e/commission-settlements-ui.spec.ts`, 3 tests).
> **Sin cambios de producto**: sólo specs E2E y documentación. No rehace T1221 ni reescribe su
> historia. **Railway sigue diferido** por decisión del usuario.
>
> **Insumos leídos (2026-12-22):** diffs de `erp-frontend` (`e2e/recorrido-humano-desde-cero.spec.ts`
> +1330/−4; nuevo `e2e/commission-settlements-ui.spec.ts`, 741 líneas) y raíz; log y JSON
> `%TEMP%\purchase-audit-fase2\t1222-commissions-run1.log`/`.json`; logs
> `%TEMP%\purchase-audit-fase2\t1222-fromzero-run1.log` (17 passed · M17 FAIL de spec · M18 did not
> run) y `t1222-fromzero-run2.log` (19/19 PASS; con su `.meta`); `%TEMP%\t1222-preflight.sql`/
> `t1222-postcheck.sql`; T1221/T1220/T1219; `AUDIT.md` (fila T1221);
> `erp-frontend/CHANGELOG.md` #144; plan `docs/plans/recorrido-humano-desde-cero.md` (sólo lectura; lo
> edita `t1219-fromzero`); `git status`/`git diff` de los tres repos. Las cifras salen de esos
> logs/diffs; lo no medido queda como placeholder o como límite.

> **Actualización T1223 (2026-12-22) — ver [`certificacion-integral-t1223.md`](certificacion-integral-t1223.md).**
> La foto de arriba es el cierre de T1222 y **no se reescribe**. T1223 mueve: (a) **Playwright de
> comisiones — CERRADO**: `e2e/commission-settlements-ui.spec.ts` pasa a **4 tests** (3 → 4) con el
> **borrado de un borrador por UI** (segundo borrador de ayer con factura propia → «Borrar borrador»
> sin confirmación → DELETE 200, fila fuera, GET 404, período re-liquidable; el `POSTED` no ofrece
> anular/reversar/borrar —límite— y su DELETE da 409); run 1 **10/10 PASS** (1 `auth.setup` + 5
> `commission-plans-ui` + 4 `commission-settlements-ui`; 423,5 s / 7,0 min; `EXIT=0`; `erp_test`
> restaurada `ee98c68b6a9c`); (b) **from-zero 19 → 20 tests**: **M19** NC parcial por UI (factura
> nueva 2 × ART-INV a crédito, fecha 2026-10-15; «Copiar a → Nota de Crédito» → **Cant. 2 → 1** →
> NC 100 = 87 + 13; stock 2 → 0 → 1, kardex = stock; factura OPEN saldo/acreditado 100, pagado 0;
> CxC 400 → 300; `advanceAR` 100 intacto; asiento NC que acredita CxC 100 y revierte ingreso 87,
> IVA 13 y COGS 18,933333; IT 6 no revertido) — **CERRADO**: run 1 **20/20 PASS** (11,35 min; `exit=0`; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`): `FVE-9`/329 → `NCR-2`/62, asiento 3430; (c) **sin cambios de producto**: BE
> queda `d1b3e5c5`; on-prem **b.48/b.49** sin re-despliegue; **Railway diferido**; hashes FE
> `4be538c9` · raíz `bb29955`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.;
> `e2e-spec` **197**; from-zero **20 tests**; Playwright **191** specs (spec modificado, no nuevo);
> `date-class-apariciones` 1768; `audit:agents-figures` 30/30.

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
> La foto de arriba es el cierre de T1222 y **no se reescribe**. T1224 mueve: (a) **from-zero 20 →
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
> `53457073`, raíz `PENDIENTE_HASH_ROOT`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**.
> `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**; `date-class-apariciones`
> **1768**; `audit:agents-figures` **30/30**.

---

## 0. Resumen ejecutivo

**T1222 cierra los tres frentes que T1221 dejó abiertos, sin tocar una línea de producto.** (1)
**Playwright de comisiones — CERRADO**: nuevo `e2e/commission-settlements-ui.spec.ts` (**3 tests**)
contra datos reales del tenant default; se corre junto con `commission-plans-ui.spec.ts` (5 tests) y
`auth.setup`: **run 1 9/9 PASS** (0 failed / 0 skipped / 0 flaky; **574,3 s de pared** = 9,6 min,
`stats.duration` 572,4 s; `erp_test` restaurada `68fe2c6211de`, 230 tablas). El spec cubre: **el
reporte real** (`/reports/commissions`) con la comisión del plan **7,5 % del neto** (`roundMoney(neto ×
7,5 / 100)`; la tasa de consulta de la pantalla —5 %— no pisa la del plan) y totales de pantalla = API;
**crear la liquidación en borrador por UI** (total del motor, línea de la factura, listado); y
**contabilizar por UI** → `POSTED`, fila «Contabilizada», **asiento cuadrado** con débito a
`6.1.2.01.015` (Comisiones sobre Ventas) y **CxP al socio** (`PROV-00001` contra `2.1.4.01.004`).
Aviso de cleanup esperado: `DELETE /commission-settlements/13 → 409` (una liquidación POSTED no se
borra; el arnés restaura la DB). (2) **From-zero M17 — NC de venta por interfaz**: hallazgo —
`FVE-6` (M14) y `FVE-7` (M16), de hoy (en los runs: 326 y 327), están **dentro del plazo de anulación** (RND
10-0016-17) → la UI deshabilita «Copiar a → Nota de Crédito»; sin tocar ajustes, M17 emite **por la
interfaz** una factura nueva con fecha **2026-10-15** (fuera de plazo, período abierto), la **cobra**
por UI y la **acredita total** por UI (`?view=1` → «Copiar a → Nota de Crédito» → motivo → «Crear
Nota de Crédito» → «Sí, registrar»). Verifica NC `CLOSED` 100 (87 + 13), stock **2 → 1 → 2** con
restock, kardex = stock, factura `CLOSED` con `balanceDue` **−100**/`creditedAmount` 100, CxC 200
intacta + `advanceAR` 100 con `IncomingPayment` `isAdvance`/`CREDIT_NOTE`, y asiento
`SALES_CREDIT_NOTE` `POSTED`/cuadrado que revierte ingreso 87 e IVA 13, revierte COGS (18,933333)/reingresa
inventario y acredita **Anticipo Clientes 100**; **la NC no revierte el IT 3 % = 3** (regla BO del
builder: queda como gasto / IT por pagar). **CERRADO — run 2 19/19 PASS** (10,55 min; exit 0;
tenant 368 `humano-845549`; `FVE-8`/328, NC `NCR-1`/61, anticipo 90, asiento 3424; `erp_test`
restaurada `620c55a898d5`). (3) **From-zero M18 — cierre
de gestión y reapertura por interfaz**: gestión aislada **2032** creada por API setup + 11 períodos
cerrados por API; por UI: «Generar asiento de cierre» (confirmación → navega al asiento
`YEAR_CLOSING`), «Cerrar período» del último (confirmar → Cerrado/`LOCKED`), «Cerrar gestión» (modal
con selector del asiento de cierre → confirmar → badge Cerrada; `isClosed`/`closingEntryId`) y
«Reabrir gestión» con motivo + fecha = hoy (201; reversa `POSTED` `REVERSAL` en el período abierto
2026-12; cierre `CANCELLED`; valida `validate-date`). **CERRADO — run 2** (gestión
`CIERRE-2032-7C1V`/135; asiento 3425 `CIERRE-CIERRE-2032-7C1V`; cierre `CANCELLED`; reversa 3426
`POSTED` `REVERSAL` fecha 2026-12-22 período 342). (4) **Sin cambios de
producto** → BE queda `d1b3e5c5`; on-prem queda en **b.48/b.49** (no se re-despliega); **Railway
diferido**.

| Hueco que dejó T1221 | Movimiento T1222 | Estado |
|---|---|---|
| **Comisiones por UI**: sólo listado de liquidaciones; reporte real y crear borrador/contabilizar sólo E2E backend | Nuevo `e2e/commission-settlements-ui.spec.ts` (3 tests, serial): reporte real (7,5 % del neto + totales), borrador por UI (total del motor + línea + listado), contabilizar por UI (POSTED, «Contabilizada», asiento cuadrado con CxP al socio) | **CERRADO** — run 1 **9/9 PASS** (1 `auth.setup` + 5 `commission-plans-ui` + 3 `commission-settlements-ui`; 574,3 s / 9,6 min; exit 0; `erp_test` restaurada `68fe2c6211de`) |
| **From-zero M17**: NC/devolución de venta por UI ausente | Test 18.º: factura nueva por UI con fecha **2026-10-15** (fuera del plazo de anulación) → cobro por UI → NC total por UI con restock; verificación API de NC, stock/kardex, saldo a favor y asiento | **CERRADO** — run 2 **19/19 PASS** (10,55 min; exit 0; tenant 368 `humano-845549`; `FVE-8`/328, NC `NCR-1`/61; `erp_test` restaurada `620c55a898d5`, 230 tablas); run 1: M17 FAIL de aserción del spec (corregido) y M18 `did not run` (`6ebf4fc0bfed`) |
| **From-zero M18**: cierre de gestión/período por UI ausente | Test 19.º: gestión aislada **2032** (setup API: 12 períodos, 11 cerrados) → asiento de cierre, último período, cierre de gestión y reapertura por UI; verificación API de `isClosed`/`closingEntryId`/`YEAR_CLOSING`→`CANCELLED`/reversa `POSTED` | **CERRADO** — run 2 **19/19 PASS** (gestión `CIERRE-2032-7C1V`/135, asiento 3425 → `CANCELLED`, reversa 3426 `POSTED` `REVERSAL` en período 342; `periodosCerradosTrasReabrir` 12) |
| **Recuentos**: from-zero 17 tests; Playwright 190 specs | from-zero **19 tests**; Playwright **190 → 191** specs (+1: `commission-settlements-ui.spec.ts`); `e2e-spec` backend sigue **197**; `date-class-apariciones` sigue **1768** | **CERRADO** |
| **Producto / despliegue**: T1221 tocó backend y on-prem b.48/b.49 | T1222 **no toca producto**: BE queda `d1b3e5c5`; on-prem queda **b.48/b.49** (no se re-despliega); Railway diferido | **CERRADO** / **DIFERIDO** |

**En una frase:** T1222 lleva a la interfaz los dos huecos que quedaban del from-zero —**acreditar
una venta con Nota de Crédito y restock (M17)** y **cerrar y reabrir la gestión (M18)**— y hace que
las **comisiones** se recorran por pantalla de punta a punta: **reporte real al 7,5 % del neto,
borrador y contabilización con asiento cuadrado y CxP al socio**; la spec from-zero queda en **19
tests** y Playwright suma **1 spec** (`commission-settlements-ui`, 3 tests), **9/9 PASS** en el run 1,
**sin cambios de producto**, con on-prem en b.48/b.49 y Railway diferido.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar los pendientes concretos que dejó T1221 (plan T1221 §4, «Qué sigue»):

1. **From-zero M17 — NC/devolución de venta por interfaz.** En el mismo tenant from-zero, acreditar
   total una factura de venta pagada por pantalla, con motivo y restock, y verificar por API NC,
   stock/kardex, factura, CxC/saldo a favor y asiento contable. Hallazgo previo: las facturas de hoy
   están dentro del plazo de anulación, así que la UI deshabilita la NC y manda a anular; M17 emite
   una factura nueva con fecha fuera de plazo (día 15 de dos meses antes; período abierto), la cobra
   y la acredita.
2. **From-zero M18 — cierre de gestión y reapertura por interfaz.** Sobre una gestión aislada
   (año libre **2032**, creada por API setup para no tocar la gestión real 2026), generar el asiento
   de cierre, cerrar el último período, cerrar la gestión y reabrirla con motivo + fecha de hoy; por
   API sólo se prepara el escenario y se verifica.
3. **Playwright de comisiones con datos reales.** Nuevo `e2e/commission-settlements-ui.spec.ts`:
   reporte `/reports/commissions` con la comisión del plan (7,5 % del neto) y totales; borrador en
   `/commission-settlements` con total del motor, línea de la factura y listado; contabilización por
   UI → POSTED, fila «Contabilizada» y asiento cuadrado con CxP al socio.
4. **Recuento y ledger.** `e2e-spec` backend sigue en **197**; from-zero **17 → 19 tests**;
   Playwright **190 → 191** specs; actualizar `AUDIT.md`, CHANGELOG FE **#145**, T1221/T1220/T1219
   (bloques «Actualización T1222»); `AGENTS.md`/declaraciones sólo si alguna cifra cambia (no
   cambia: `date-class-apariciones` 1768; `audit:agents-figures` 30/30).

**No es objetivo de T1222:** re-correr la unión E2E backend ni el Playwright funcional completo ni el
pre-push (lo hace el root); tocar `docs/plans/recorrido-humano-desde-cero.md` (lo edita
`t1219-fromzero`); re-desplegar on-prem (sin cambios de producto; queda b.48/b.49); reintentar
Railway (diferido por el usuario); implementar Playwright de importación masiva; commitear.

**Alcance real de la spec from-zero tras T1222:** UI en **M0–M7** (configuración), **M14** (venta
directa + cobro), **M15** (compra local directa), **M16** (POS: abrir caja → vender → cerrar caja),
**M17** (NC total con restock sobre factura pagada fuera de plazo) y **M18** (cierre de gestión y
reapertura); **M7b–M13 siguen siendo API**. M17 acredita una factura **FVE manual pagada**, total,
con restock; no cubre NC parcial, NC de reserva (FRV), devolución física (devoluciones de venta) ni
anulación de factura por UI. M18 usa una gestión aislada sin actividad (sólo el asiento de cierre y
su reversa); no recorre el cierre de la gestión real 2026 ni el asiento de cierre con saldos de
resultados.

---

## 2. Cambios T1222

### 2.1 Playwright de comisiones: reporte real, borrador y contabilización (`erp-frontend`; sólo spec nuevo)

Archivo nuevo: `e2e/commission-settlements-ui.spec.ts` (**741 líneas; 3 tests**, `test.describe.configure({
mode: 'serial' })`, `test.setTimeout(240000)`, `storageState: e2e/.auth/user.json`). **Ningún archivo
de producto ni de configuración.** Reutiliza `fixtures/authenticated-test`, `ApiClient`,
`resolveSeedContext` (maestros por código: `ART-00002`, `PROV-00001`) y `tenantToday()`. No toca
`commission-plans-ui.spec.ts` ni `vendedor1`/datos del seed: todo se aísla por corrida.

- **Setup por API (tenant default).** (i) Usuario vendedor propio `e2e-comi-<stamp>` (rol `USER`,
  sucursal y almacén del seed); (ii) **empleado** con `userId` = ese vendedor y `commissionPartnerId`
  = el proveedor del seed (`PROV-00001`), creado **antes** de la factura para que ésta herede
  `employeeId` (el backend lo resuelve del `salesPersonId`); (iii) **plan de tasa única 7,5 %**
  vigente desde el primer día del mes en curso y sin fin (resuelve el empleado del vendedor al
  crearse); (iv) **factura de venta manual** de hoy, `ART-00002` × 1 a Bs 1.000 (IVA 13 % incluido),
  atribuida al vendedor: el **neto sale del documento**, no de una constante; (v) línea base del
  **motor** por API: `GET /reports/commissions?from=hoy&to=hoy&pct=0` → 1 factura, 0 NC,
  `planIds` contiene el plan, `tasaAplicada` 7,5, `baseComisionable` = neto y `comision` =
  `roundMoney(neto × 7,5 / 100)` (el `pct=0` de consulta no pisa la tasa del plan).
- **Test 1 — el reporte de comisiones** (`/reports/commissions`): se filtra el período al día de la
  factura y se pulsa «Calcular»; la fila del vendedor muestra empleado, base comisionable, **`7,5 %
  · plan <id>`**, la comisión calculada y el conteo de facturas; los **totales de la pantalla**
  coinciden con `resumenTotales` del API. La tasa de consulta de la pantalla (5 %) no pisa la del
  plan.
- **Test 2 — crear la liquidación en borrador por UI** (`/commission-settlements`): el empleado se
  elige en el **selector modal** por su código único; al elegirlo se precarga su **partner de
  comisiones** (el proveedor del seed); período `hoy → hoy` → «Calcular borrador» →
  `POST /commission-settlements` **201** con un **`DRAFT`** cuyos `base`/`commission`/`netAmount`
  salen del **motor** (el mismo reporte) y con **una línea por la factura**. Se verifica por API y
  por pantalla: el detalle se abre al calcular el borrador y muestra el código del empleado, la
  línea de la factura, el estado crudo `DRAFT` (el listado lo rotula **«Borrador»**), el partner y
  el botón «Contabilizar» habilitado; el listado muestra código, vendedor, período, importes,
  partner y estado. La liquidación creada por el run fue **`LIQ-000001`** (id **13**).
- **Test 3 — contabilizar por UI**: se abre el borrador desde el listado («Abrir …») y se pulsa
  «Contabilizar» → `POST /commission-settlements/:id/contabilizar` → **POSTED** con
  `journalEntryId`; el detalle muestra `POSTED` y el asiento, la fila del listado pasa a
  **«Contabilizada»** y el botón «Contabilizar» ya no está. Por API se verifica el asiento:
  `referenceNo` = código de la liquidación, **2 líneas cuadradas**, débito a **`6.1.2.01.015`**
  (Comisiones sobre Ventas) y **CxP con el socio** (`partnerId` = `PROV-00001`) contra
  **`2.1.4.01.004`** por el importe de la comisión. **Preflight**: `erp_test` trae esa cuenta con
  `requiresPartner=true`, la gestión abierta y los mapeos `COMMISSION_ACCRUAL`; por eso el flujo es
  acotado.
- **Datos y limpieza.** `afterAll` tolerante: si el flujo falló antes de contabilizar, borra el
  borrador (`DELETE /commission-settlements/:id`, sólo los `DRAFT` se borran) y anula la factura
  del caso con motivo; si la liquidación ya está `POSTED`, el `DELETE` responde **409** y se ignora
  (el arnés de Playwright restaura la DB). **Límite declarado en el spec**: no se prueba el borrado
  de un borrador por UI ni la anulación/reverso de una liquidación `POSTED` (los cubre el E2E
  backend `commission-flows`); el devengo `accrue` no se toca (y una liquidación `POSTED` del
  período lo bloquearía: son alternativas).
- **Evidencia numérica del run 1.** La factura de Bs 1.000 (IVA 13 % incluido) da un **neto de
  884,96** y una comisión del 7,5 % de **66,37** (`roundMoney(884,96 × 7,5 / 100)`). El reporte
  pinta base **884,96** y comisión **66,37**; el borrador `LIQ-000001` (id 13) nace **`DRAFT`**; al
  contabilizar, el asiento queda **66,37 = 66,37** (débito `6.1.2.01.015`, Comisiones sobre Ventas;
  CxP `2.1.4.01.004` con `partnerId` = `PROV-00001`).

### 2.2 From-zero M17: NC de venta por interfaz (`erp-frontend`; sólo `recorrido-humano-desde-cero.spec.ts`)

Archivo único tocado: `e2e/recorrido-humano-desde-cero.spec.ts` (**+1330/−4**; de **17** a **19
tests**; ningún archivo de producto). Test 18.º, en el mismo tenant from-zero; la API sólo lee
catálogos/ids antes y verifica después (el `POST` de factura, el del pago y el de la NC se capturan
de la propia UI, sin `apiSendTenant` para operar).

1. **Hallazgo que fija el escenario.** Al cierre de M16 el tenant tiene `FVE-6` y `FVE-7` (en los
   runs: 326 y 327), ambas de **hoy**: están **dentro del plazo de anulación** (RND 10-0016-17, hasta el día 9
   del mes siguiente). Con ese estado la UI **deshabilita «Copiar a → Nota de Crédito»** y remite a
   anular; no se toca ningún ajuste ni se fuerza la pantalla. M17 emite una **factura nueva por UI
   con fecha fuera del plazo**: día 15 de dos meses antes (con hoy 2026-12-22 → **2026-10-15**; el
   plazo venció el 2026-11-09), en período abierto.
2. **Factura por UI** (`/sale-invoices/new?manual=1`): fecha del documento, contable y vencimiento
   = **2026-10-15**; cliente `Cliente Recorrido` (selector de socios por nombre), una línea de
   `ART-INV` × 1 (precio 100 del maestro) → se captura `POST /sale-invoices` (**201**). Nace
   **`OPEN`**, total **100** = neto **87** + IVA **13**; stock `ART-INV` **2 → 1**; CxC del cliente
   **200 → 300**; asiento `SALE_INVOICE` **`POSTED`** y cuadrado: débito CxC 100, **COGS = costo de
   la venta (18,933333)** e **IT gasto 3** (`6.1.4.01.001`, 3 %); crédito ingreso 87, IVA 13, inventario
   18,933333 e **IT por pagar 3**. Las cuentas se **derivan del propio asiento** y del tipo de cuenta del
   plan (no se codifican); el **COGS** se identifica como el débito `COST`/`EXPENSE` que **espeja el
   crédito al inventario** (no como «el primer gasto»: la venta también debita IT).
3. **Cobro por UI** (`/incoming-payments/new?invoiceId=…`): «Crear Pago» → «Sí, registrar»; se
   captura el `POST /incoming-payments` y el pago queda **`POSTED`**; la factura pasa a **`CLOSED`**
   (pagada 100, saldo 0); la CxC vuelve a **200** y `advanceAR` sigue en **0**; asiento
   `INCOMING_PAYMENT` `POSTED`.
4. **Nota de Crédito por UI**: factura en `/sale-invoices/:id?view=1` → `app-document-copy-to-menu`
   → «Copiar a → **Nota de Crédito**» → `/sales-credit-notes/new?invoiceId=…`; **no** aparece el
   aviso que manda a anular (la factura está fuera del plazo); motivo obligatorio (`Devolución total
   por garantía (recorrido T1222)`); «Crear Nota de Crédito» → diálogo → «Sí, registrar»; se captura
   el `POST /sales-credit-notes` de la pantalla.
5. **Verificación (sólo lecturas)**: NC **`CLOSED`** total **100** (neto **87** + IVA **13**),
   líneas y vínculo con la factura; stock **1 → 2** por **restock** y kardex = stock; la factura
   sigue **`CLOSED`** con `paidAmount` 100, `creditedAmount` **100** y `balanceDue` **−100** (saldo
   a favor del cliente, T266); la **CxC 200 se mantiene** y `advanceAR` **0 → 100** con su
   `IncomingPayment` `isAdvance` + `paymentMethod CREDIT_NOTE` **`POSTED`** y sucursal heredada
   (`netBalance` 100); asiento **`SALES_CREDIT_NOTE`** `POSTED` y cuadrado que **revierte ingreso 87
   e IVA 13**, **reingresa inventario / revierte COGS** por el coste de la venta (**18,933333**) y
   **acredita Anticipo Clientes 100** (no CxC); conteos de facturas y NC antes/después. **Límite
   de negocio:** la NC **no revierte el IT** de la venta (regla BO documentada en el builder): el
   **IT gasto 3** y el **IT por pagar 3** de la factura histórica quedan como estaban. Evidencia:
   `RECORRIDO_M17_UI_FACTURA` y `RECORRIDO_M17_UI`.

### 2.3 From-zero M18: cierre de gestión y reapertura por interfaz (`erp-frontend`; sólo `recorrido-humano-desde-cero.spec.ts`)

Test 19.º (nuevo; patrón de `fiscal-year-close-reopen-ui.spec.ts` y `month-close-visual.spec.ts`).
La gestión real **2026** no se toca: el cierre se hace sobre una **gestión aislada** creada por API
como **setup**.

1. **Setup por API.** Se elige un año libre (máximo de **2032** y `añoHoy + 1`; sufijo único), se crea
   la gestión (`CIERRE-2032-<sufijo>`) con sus **12 períodos** y se **cierran por API los 11
   primeros**, de modo que el **último** (el que cubre el asiento de cierre) quede **Abierto**. Se
   verifica que el asiento de cierre exige abierto el período que cubre el cierre.
2. **Generar el asiento de cierre por UI** (`/fiscal-years/:id`): botón «Generar asiento de cierre»
   → confirmación («Generar cierre») → `POST /fiscal-years/:id/generate-closing-entry` **201**; la
   app **navega al asiento** (`/journal-entries/:id`). Se verifica por API: `POSTED`, tipo
   **`YEAR_CLOSING`**, de la gestión aislada, fecha **`2032-12-31`**, con líneas y **cuadrado al
   centavo**.
3. **Cerrar el último período por UI** (vuelta a `/fiscal-years/:id`): fila del último período
   (`Abierto`) → botón candado «Cerrar período» (`dispatchEvent('click')`, porque el `<select>` de
   la celda se superpone al hit-testing; patrón medido en `month-close-visual.spec.ts`) → confirmar
   «Cerrar» → fila **«Cerrado»**; por API `isClosed` true y estado **`LOCKED`**.
4. **Cerrar la gestión por UI**: `close-year-btn` → modal `.close-year-modal` (advierte que no se
   deshace sin reabrir) → selector `closing-entry-select` con el asiento `YEAR_CLOSING` recién
   generado (se elige por id) → `close-year-confirm` → confirmación final «Cerrar gestión» →
   `POST /fiscal-years/:id/close-year` OK → badge **«Cerrada»**, aparece «Reabrir gestión»; por API
   `isClosed` true, `closingEntryId` = asiento de cierre y el asiento sigue `POSTED`. Evidencia:
   `RECORRIDO_M18_UI_CIERRE`.
5. **Reabrir la gestión por UI**: `reopen-year-btn` → confirmación con **motivo** y **fecha de la
   reversa** = **hoy**; la UI envía `{reason, postingDate: hoy}` → `POST /fiscal-years/:id/reopen`
   **201** con `isClosed: false` y `closingReversed: true`; badge **«Abierta»** y ya no se ofrece
   «Reabrir gestión». Verificación por API: el asiento de cierre queda **`CANCELLED`** y apunta a su
   reversa; la reversa es **`POSTED`** tipo **`REVERSAL`**, cuadrada, con fecha y **período de hoy**
   (el período abierto **2026-12** de la gestión real, no en la aislada cuyos 12 períodos quedaron
   cerrados); `validate-date?date=hoy` devuelve el período abierto. Evidencia: `RECORRIDO_M18_UI`.

### 2.4 Sin cambios de producto; on-prem y Railway

- **Producto:** T1222 **no toca `src/` de backend ni de frontend**. `backend-erp` queda en
  **`d1b3e5c5`** (sin commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba
  verde). `erp-frontend` sólo suma specs E2E + CHANGELOG #145.
- **On-prem.** Sin cambios de producto → queda en **b.48/b.49** (demo b.48: 341 s, `SaleInvoice=1`;
  TLS b.49: 327 s, `SaleInvoice=2`), actualizado y verificado en T1221 (health 200 y conteos
  idénticos); **no se re-despliega** en T1222. UAT `erp_uat2` no re-verificada.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1222 no lo intenta ni lo
  trata como pendiente de esta ronda. Cuando se retome: `railway login`/panel → `/health` 200
  `prisma: up` → `/api-json` → logs → build → los dos espejos.

---

## 3. Resultados medidos

### 3.1 Playwright de comisiones — CERRADO: run 1 9/9 PASS

**Run 1** (`%TEMP%\purchase-audit-fase2\t1222-commissions-run1.log` / `.json`): invocación
`playwright test e2e/commission-settlements-ui.spec.ts e2e/commission-plans-ui.spec.ts
--project=chromium --workers=1 --reporter=line,json` (Node **24.21.0**; Playwright 1.61.1;
`retries=0`; inicio **13:21:18** hora local, fin 13:30:51; **574,3 s de pared = 9,57 min**;
`stats.duration` **572,4 s**; `EXIT=0`; **9 passed (9.5m)**; `expected=9, skipped=0, unexpected=0,
flaky=0`). El arranque en frío (build/seed/apertura del backend + `ng serve`) ocupó la mayor parte:
el primer test (`authenticate`) arranca a las 13:29:40; la ejecución de tests suma **35,1 s**.

| Spec | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 12 188 ms |
| `commission-plans-ui.spec.ts` (T1221, sin cambios) | 5 | **5/5 PASS** | 4 496 · 2 591 · 3 748 · 1 987 · 2 239 ms (suma 15,1 s) |
| `commission-settlements-ui.spec.ts` (nuevo T1222) | 3 | **3/3 PASS** | reporte 2 766 · borrador 2 737 · contabilizar 2 385 ms (suma 7,9 s) |

**Evidencia numérica del circuito:** base comisionable **884,96**, comisión **66,37** (7,5 %);
borrador **`DRAFT`** (`LIQ-000001`, id 13); contabilizado **`POSTED`** con asiento **66,37 = 66,37**
(débito `6.1.2.01.015`; CxP `2.1.4.01.004` con partner `PROV-00001`).

**Triage:** ningún fallo de producto ni de spec; sin reintentos (`retry=0`, `flaky=0`).
- **Incidente de entorno:** a las **13:29:50**, durante `auth.setup`, el backend registró
  `GET /setup/status → 500: timeout exceeded when trying to connect` (pool de Prisma) con dos
  `prisma:error timeout exceeded`; `auth.setup` siguió y pasó, y los 8 tests siguientes pasaron sin
  reintentos. Es el timeout de conexión de entorno ya declarado en T1220/T1221, no una aserción de
  producto.
- **Cleanup esperado:** `afterAll` intentó borrar el borrador ya contabilizado →
  `DELETE /commission-settlements/13 → 409` con el mensaje `La liquidación LIQ-000001 está POSTED:
  solo se borra un borrador. Un documento contabilizado se anula con su asiento de reverso.` El
  spec lo captura con `console.warn` (`[E2E] no se pudo borrar el borrador del caso`); **no es
  fallo**: una liquidación `POSTED` no se borra y el arnés restaura la DB.
- **Base:** `erp_test` restaurada y verificada con huella **`68fe2c6211de`** en **230 tablas**
  (`[arnes] … la base de TEST quedo como estaba`). El preflight (`%TEMP%\t1222-preflight.sql`)
  comprobó `2.1.4.01.004`/`6.1.2.01.015` con `requiresPartner`, empleados/planes/liquidaciones/
  facturas y gestión abierta; postcheck (`t1222-postcheck.sql`) sin residuos del caso.

**Lectura:** el reporte real pinta la comisión del **plan** (7,5 % del neto), no la tasa de consulta;
el borrador por UI coincide con el motor (base, comisión y neto) y con su línea de factura; y
contabilizar por UI deja la liquidación **POSTED** con asiento de 2 líneas cuadrado y **CxP al
socio**. Es el circuito económico completo de comisiones por pantalla que T1221 declaró como límite.

### 3.2 From-zero — CERRADO: run 2 19/19 PASS (run 1: 17 passed · M17 FAIL de spec · M18 did not run)

**Run 2 (final)** (`%TEMP%\purchase-audit-fase2\t1222-fromzero-run2.log`/`.meta`; 13:44:57→13:55:30;
**10,55 min**; `exit=0`): **19/19 PASS** (0 failed / 0 did not run). Tenant **368**
`humano-845549` (admin «Admin Recorrido», sub **490**; sucursal **386**; almacén **399**);
`erp_test` restaurada **`620c55a898d5`** (230 tablas; `pending:null`, 0 tenants `humano-%`, puertos
libres).

| Medida | Resultado | Evidencia |
|---|---|---|
| Run 2 (19 tests, `--project=chromium --no-deps --workers=1`) | **19/19 PASS**; **10,55 min** (13:44:57→13:55:30; `exit=0`); `erp_test` restaurada **`620c55a898d5`** (230 tablas) | `t1222-fromzero-run2.log`/`.meta` |
| Tenant / contexto | id **368** · slug **`humano-845549`** · admin «Admin Recorrido» (sub **490**) · `defaultBranchId` **386** · `defaultWarehouseId` **399** | `RECORRIDO_CONTEXTO` |
| M14 / M15 / M16 (precedentes) | `FVE-6`/326; `FCP-2`/832; `FVE-7`/327 (sesión 16, pago 88) | `RECORRIDO_M14_UI`, `RECORRIDO_M15_UI`, `RECORRIDO_M16_UI` |
| M17 — factura / cobro / NC | **`FVE-8`/328** (2026-10-15) `CLOSED` total 100; pago 89 `POSTED`; NC **`NCR-1`/61** `CLOSED` 100 (87 + 13); COGS 18,933333; stock **2 → 1 → 2**; CxC 200 → 300 → 200 (tras NC 200); `advanceAR` **100** (`netBalance` 100); anticipo 90 `POSTED` `CREDIT_NOTE` (saldo 100); asiento NC 3424 | `RECORRIDO_M17_UI_FACTURA`, `RECORRIDO_M17_UI` |
| M18 — cierre / reapertura | gestión **`CIERRE-2032-7C1V`** (id 135), 12 períodos, último **354** «Diciembre 2032»; asiento de cierre **3425** `CIERRE-CIERRE-2032-7C1V` `YEAR_CLOSING` `POSTED`; cerrada: `isClosed` true, `closingEntryId` 3425; reabierta: cierre `CANCELLED`, reversa **3426** `POSTED` `REVERSAL` `2026-12-22`, período **342**; `periodosCerradosTrasReabrir` 12 | `RECORRIDO_M18_UI_CIERRE`, `RECORRIDO_M18_UI` |

**Evidencia (líneas literales):**

- `RECORRIDO_M17_UI_FACTURA {"facturaId":328,"facturaCodigo":"FVE-8","fechaFactura":"2026-10-15","facturaEstado":"CLOSED","total":100,"pagoId":89,"pagoEstado":"POSTED","costoFactura":35.31,"ingreso":87,"iva":13,"stockAntes":2,"stockTrasFactura":1,"cxcAntes":200,"cxcTrasFactura":300,"cxcTrasPago":200}`
- `RECORRIDO_M17_UI {"facturaId":328,"facturaCodigo":"FVE-8","fechaFactura":"2026-10-15","ncId":61,"ncCodigo":"NCR-1","ncEstado":"CLOSED","ncTotal":100,"ncSubtotal":87,"ncIva":13,"ncRazon":"Devolución total por garantía (recorrido T1222)","facturaEstadoTrasNc":"CLOSED","facturaSaldo":-100,"facturaAcreditado":100,"anticipoId":90,"anticipoEstado":"POSTED","anticipoMetodo":"CREDIT_NOTE","anticipoTotal":100,"anticipoSaldo":100,"cxcAntes":200,"cxcTrasNc":200,"advanceAR":100,"netBalance":100,"stockAntes":2,"stockTrasFactura":1,"stockTrasNc":2,"ingreso":87,"iva":13,"costoFactura":35.31,"asientoNcId":3424,"facturasAntes":7,"facturasDespues":8,"ncsAntes":0,"ncsDespues":1}`
- `RECORRIDO_M18_UI_CIERRE {"fyId":135,"fyCodigo":"CIERRE-2032-7C1V","anioCierre":2032,"periodos":12,"ultimoPeriodoId":354,"ultimoPeriodoNombre":"Diciembre 2032","asientoCierreId":3425,"asientoCierreCodigo":"CIERRE-CIERRE-2032-7C1V","asientoCierreEstado":"POSTED","fyCerrada":true,"closingEntryId":3425}`
- `RECORRIDO_M18_UI {"fyId":135,"fyCodigo":"CIERRE-2032-7C1V","anioCierre":2032,"periodos":12,"ultimoPeriodoId":354,"ultimoPeriodoNombre":"Diciembre 2032","asientoCierreId":3425,"asientoCierreCodigo":"CIERRE-CIERRE-2032-7C1V","asientoCierreEstadoTrasReabrir":"CANCELLED","reversaId":3426,"reversaEstado":"POSTED","reversaTipo":"REVERSAL","reversaFecha":"2026-12-22","periodoReversaId":342,"fyCerradaEstado":true,"fyCerradaClosingEntryId":3425,"fyReabiertaEstado":false,"periodosCerradosTrasReabrir":12}`

**Lectura:** M17 emite por UI `FVE-8` (2026-10-15) por 100 (neto 87 + IVA 13; COGS 18,933333; IT 3),
la cobra (pago 89) y la acredita con `NCR-1` (100): el stock vuelve **2 → 1 → 2**, la factura
queda `CLOSED` con saldo **−100** y acreditado 100, la CxC sigue en **200** y `advanceAR` sube a
**100** con el anticipo 90 `CREDIT_NOTE`, y el asiento `SALES_CREDIT_NOTE` (3424) queda cuadrado
revirtiendo ingreso/IVA/COGS y acreditando Anticipo Clientes. **La NC no revierte el IT 3 % = 3**
(regla BO): quedan IT gasto 3 e IT por pagar 3. M18 cierra la gestión `CIERRE-2032-7C1V` (asiento
de cierre 3425 `YEAR_CLOSING`, último período 354 → `LOCKED`, `isClosed` true) y la reabre: el
cierre pasa a `CANCELLED`, la reversa 3426 queda `POSTED` `REVERSAL` con fecha **2026-12-22** en el
período **342** (2026-12) y la gestión vuelve a `isClosed=false`.

**Run 1** (`%TEMP%\purchase-audit-fase2\t1222-fromzero-run1.log`; 13:31:32→13:43:47;
**12,25 min**; `exit=1`): **17 passed · 1 failed · 1 did not run** (serial). Tenant **367**
`humano-145130` (admin sub 487, sucursal 384, almacén 397); M14 `FVE-6`/326, M15 `FCP-2`/832, M16
`FVE-7`/327 (sesión 16, pago 88); `erp_test` restaurada **`6ebf4fc0bfed`** (230 tablas).

- **M17 — FAIL de aserción del spec, no de producto.** Falló en la factura, antes de la NC:
  `el inventario se acredita por el mismo costo que el COGS` (línea 4441): `Expected: 3 · Received:
  35.31`. La venta debita **IT 3 % = 3** (`6.1.4.01.001`, gasto) además del COGS; el spec tomaba
  **el primer débito de gasto** como costo y comparaba el crédito a inventario (18,933333) contra 3.
  **Fix en el spec:** COGS = débito `COST`/`EXPENSE` que **espeja el crédito `ASSET` de
  inventario**; IVA por `LIABILITY` de importe 13. Sin cambios en `src/`. M18 no llegó a correr
  (`did not run`, `serial`). **Run 2 (final): 19/19 PASS** en 10,55 min.
- **Hallazgo de negocio (límite real).** La NC **no revierte el IT** de la venta (regla BO
  documentada en el builder): el **IT 3** de la factura histórica queda como gasto / IT por pagar.
- **Incidente de entorno (run 2).** `GET /setup/status → 500: timeout exceeded when trying to
  connect` a las 13:50:57 (durante M2) con `prisma:error timeout exceeded`; los 19 tests pasaron.
  Mismo timeout de entorno de run 1 / T1220-T1221; no es aserción de producto.

### 3.3 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1222 no toca backend) | conteo directo 3 repos, 2026-12-22 |
| From-zero | **17 → 19 tests** (+ M17 NC por UI, + M18 cierre/reapertura de gestión por UI); run 2 **19/19 PASS** (10,55 min; exit 0; tenant 368 `humano-845549`; `erp_test` restaurada `620c55a898d5`); run 1: 17 passed · M17 FAIL de spec · M18 did not run | diff spec (`+1330/−4`); `t1222-fromzero-run2.log` |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **190 → 191** (+ `commission-settlements-ui.spec.ts`, 3 tests); run 1 **9/9 PASS** (574,3 s / 9,6 min; `erp_test` restaurada `68fe2c6211de`) | conteo directo; `t1222-commissions-run1.json` |
| Specs Playwright tocados | `commission-settlements-ui.spec.ts` **nuevo**; `commission-plans-ui.spec.ts` **sin cambios** (se re-corre en el mismo run) | `git -C erp-frontend status` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios: no hay código de producto nuevo) → **30/30** | `docs-t1222-agents-figures.log` |
| Planes actualizados | T1221, T1220 y T1219 («Actualización T1222»); este plan | este repo |

### 3.4 Gates de documentación T1222

| Gate | Resultado | Evidencia |
|---|---|---|
| Gates de `t1222-commissions` (spec nuevo) | `typecheck:e2e` **exit 0**; `prettier` del spec **exit 0**; `audit:e2e-conditional` **exit 0** — 56 hallazgos **preexistentes** (R1 17 —2 marcados, 0 sin justificar—, R2 39 marcadas), **0 nuevos**; se eliminó un guard `if (plan.employeeId != null)` afirmando incondicional; `git diff --check` **exit 0** | informe de `t1222-commissions` (root) |
| `npm run audit:encoding:check` | **VERDE** — 4353 ficheros (raíz 372 + backend-erp 1774 + erp-frontend 2207); R1 **0**; R2 **24**, las 24 cubiertas por declaración (0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas). Corrido tras el commit FE `5c3656ea` (que ya trackea `commission-settlements-ui.spec.ts`; erp-frontend 2206 → 2207) y antes del commit raíz: el plan T1222 **untracked** lo cubre la fila siguiente | `docs-t1222-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **9 entradas**: plan T1222 nuevo, `commission-settlements-ui.spec.ts` nuevo, fila T1222 de `AUDIT.md`, añadidos de `CHANGELOG.md` #145, spec from-zero (+1330), bloques T1221/T1220/T1219 y añadidos del plan from-zero (de `t1219-fromzero`) | `docs-t1222-encoding-untracked.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 hallazgos=0`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768** (sin cambios: no hay código de producto nuevo) | `docs-t1222-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0`, `BE_EXIT=0`, `FE_EXIT=0`; sólo avisos LF→CRLF de git) | `docs-t1222-diff-check.log` |
| `npm run typecheck:e2e` (frontend, redacción) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`; Node 24.21.0) | `docs-t1222-typecheck-e2e.log` |
| `prettier --check` de los dos specs tocados | **exit 0** — «All matched files use Prettier code style!» (`e2e/recorrido-humano-desde-cero.spec.ts`, `e2e/commission-settlements-ui.spec.ts`) | `docs-t1222-prettier.log` |

**Todos los gates de la redacción en verde** (encoding + R1/R2 + `audit:agents-figures` 30/30 + `git diff --check` + `typecheck:e2e` + prettier); los de `t1222-commissions` y `t1219-fromzero` (`typecheck:e2e`, `prettier`, `audit:e2e-conditional`, `diff --check`, `encoding`) también.

---

## 4. Qué sigue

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
> `53457073`, raíz `PENDIENTE_HASH_ROOT`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1228.log`), `ci:local` **13 pasos en verde** (`root-push-t1228.log`), Playwright **10/10** (4 specs + `auth.setup`; 609,4 s / 10,1 min; `landed-cost-types-estimate-ui` 3/3, `landed-cost-ui` 2/2, `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2; `erp_test` restaurada `e45a9a12805a`), **nuevo spec** tipo de gasto por UI (gasto `.012`, clearing `.001`, provisión `.001`, variación `.013→.014`, plantilla `FIXED 125,50 → PERCENT_VALUE 2,5`, validación cruzada; `T1228-UI-ZIKFL1`/304) usado en estimado (`PDE-1`/578 APPLIED; Dr Inv 200/Cr Provisión 200; provisión `.001`; snapshot `.014`; provisiones 1/200; F4 0) y regularización (`FCP-2`/832 neto 226,20→clearing; `PDE-2`/579 variance 26,20; `PDE-1` SETTLED; Dr Provisión 200 + Dr Variación 26,20 `.014` / Cr Clearing 226,20; nets 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `53457073`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **194** specs; from-zero **22 tests**.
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
> Los puntos de abajo son la foto al cierre de T1222 y **no se reescriben**. T1224 cierra o mueve:
> **from-zero M20 anulación de factura de venta por UI — CERRADO** (run 2 final **21/21 PASS**,
> 11,83 min; tenant 373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`; run 1: 18 passed ·
> M20 FAIL por orden · M18/M19 `did not run`; corregido; spec **21 tests**; serie
> `SALE_CANCELLATION` por UI; reversa total espejo con IT incluido; documento `CAN-…`); **Playwright
> extra — CERRADO** (run 1 **11/11 PASS**, 501,8 s / 8,3 min; `erp_test` restaurada `c4aa55bf15cd`);
> **M21 importación — NO incluido** (límite y propuesta); **sin cambios de producto** (BE
> `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `055ff03a`, raíz `40d46a5`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**.

> **Actualización T1223 (2026-12-22) — ver [`certificacion-integral-t1223.md`](certificacion-integral-t1223.md).**
> Los puntos de abajo son la foto al cierre de T1222 y **no se reescriben**. T1223 cierra o mueve:
> **Playwright de comisiones — CERRADO** (el spec pasa a 4 tests con el borrado de borrador por UI;
> run 1 **10/10 PASS**, 423,5 s / 7,0 min; `erp_test` restaurada `ee98c68b6a9c`); **from-zero M19
> NC parcial por UI — CERRADO** (run 1 **20/20 PASS**, 11,35 min; `exit=0`; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`; `FVE-9`/329 → `NCR-2`/62, asiento 3430; spec **20 tests**); **sin cambios de producto** (BE
> `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `4be538c9`, raíz `bb29955`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **From-zero M17/M18 — CERRADO.** Run 2 (final): **19/19 PASS** en **10,55 min**
   (13:44:57→13:55:30; `exit=0`; tenant **368** `humano-845549`, admin 490, sucursal 386, almacén
   399; `erp_test` restaurada **`620c55a898d5`**, 230 tablas). M17: `FVE-8`/328 (2026-10-15), pago
   89, NC **`NCR-1`/61** `CLOSED` 100 (87 + 13), stock **2 → 1 → 2**, `balanceDue` −100 /
   `creditedAmount` 100, CxC 200 intacta + `advanceAR` 100 (anticipo 90 `CREDIT_NOTE`), asiento NC
   **3424**; **la NC no revierte el IT 3** (regla BO: IT gasto 3 + IT por pagar 3). M18: gestión
   **`CIERRE-2032-7C1V`/135**, asiento cierre **3425** `CIERRE-CIERRE-2032-7C1V` `POSTED` →
   `CANCELLED`, reversa **3426** `POSTED` `REVERSAL` 2026-12-22 período 342; `isClosed` true →
   false. Run 1 (12,25 min; tenant 367 `humano-145130`; `erp_test` restaurada `6ebf4fc0bfed`): 17
   passed · M17 FAIL de aserción del spec (corregido) · M18 `did not run` (serial).
2. **Playwright de comisiones — CERRADO.** Run 1 **9/9 PASS** (1 `auth.setup` + 5
   `commission-plans-ui` + 3 `commission-settlements-ui`; 574,3 s / 9,6 min; `EXIT=0`; `erp_test`
   restaurada `68fe2c6211de`, 230 tablas): reporte real 7,5 % del neto + totales, borrador por UI,
   contabilizar por UI (POSTED, «Contabilizada», asiento cuadrado con CxP al socio); aviso esperado
   `DELETE /commission-settlements/13 → 409`; incidente de entorno `GET /setup/status → 500
   timeout` durante `auth.setup` sin impacto.
3. **Hashes y cierre — CERRADOS por root:** FE **`5c3656ea`**, raíz `2e9d72b`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**.
4. **On-prem — sin cambios.** Queda en **b.48/b.49** (341 s / 327 s; health 200; conteos idénticos;
   verificado en T1221); T1222 no toca producto y no se re-despliega.
5. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

6. **From-zero M17:** cubre NC **total** de una factura **FVE manual pagada**, con restock, y el
   saldo a favor resultante (`advanceAR` 100, `IncomingPayment` `isAdvance`/`CREDIT_NOTE`). Faltan
   por UI: NC **parcial** (líneas/cantidades), NC de **FRV/reserva** (sin movimiento de stock),
   **devolución física** (devoluciones de venta), **anulación** de factura por UI y **aplicación**
   del saldo a favor a una venta posterior. **La NC no revierte el IT** de la venta (regla BO del
   builder): el IT 3 % de la factura histórica queda como gasto / IT por pagar; si producto quisiera
   revertirlo, sería un cambio de regla contable.
7. **From-zero M18:** cubre el cierre/reapertura de una gestión **aislada sin actividad** (asiento
   de cierre sólo con la comprobación de cierre y su reversa). Faltan: cierre de la gestión real
   **2026** con saldos de resultados, asiento de cierre con P&L, cierre de gestión con actividad y
   validaciones de período con movimientos.
8. **Comisiones por UI:** el spec nuevo cubre reporte real, borrador y contabilizar (y deja como
   límites el borrado del borrador por UI y la anulación/reverso de una liquidación `POSTED`, que
   siguen en E2E backend `commission-flows`); no cubre el devengo `accrue` ni la liquidación en
   tramos por UI (los tramos se cubren en `commission-plans-ui`).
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

**Hallazgos T1222 (a tener en cuenta al seguir):**

- **(a) Facturas de hoy dentro del plazo de anulación → UI deshabilita NC:** `FVE-6` y `FVE-7` (de
  hoy; run 2: 326 y 327) están dentro del plazo RND 10-0016-17; la UI manda a **anular**. Para
  acreditar por UI, M17 emite una factura nueva con fecha **2026-10-15** (fuera de plazo, período
  abierto). Es el comportamiento correcto, no un defecto; no se cambió producto.
- **(b) La NC no revierte el IT de la venta (regla BO documentada en el builder):** la venta
  debita **IT 3 % = 3** (`6.1.4.01.001`) además de COGS; la `SALES_CREDIT_NOTE` revierte ingreso
  (87), IVA (13) y COGS (18,933333), reingresa inventario y acredita Anticipo Clientes (100), pero
  **deja el IT 3 como gasto / IT por pagar**. Es el único importe de la factura que la NC no
  revierte; no se cambió producto.
- **(c) Run 1 de from-zero — M17 FAIL de aserción del spec, no de producto:** `Expected: 3 ·
  Received: 35.31` en «el inventario se acredita por el mismo costo que el COGS»; el spec tomaba el
  primer débito de gasto (IT 3) como COGS. Corregido a COGS = débito `COST`/`EXPENSE` que espeja el
  crédito `ASSET` de inventario; IVA por `LIABILITY` de importe 13. M18 `did not run` (serial);
  `erp_test` restaurada `6ebf4fc0bfed`. Run 2 final: **19/19 PASS** (10,55 min; `620c55a898d5`).
- **(d) Playwright run 1 — sin fallos:** 9/9 PASS, 0 reintentos, 0 flaky; el `DELETE … → 409` del
  `afterAll` es el comportamiento esperado (POSTED no se borra) y el arnés restauró `erp_test`.
- **(e) Timeout de entorno:** `GET /setup/status → 500: timeout exceeded when trying to connect`
  a las 13:29:50 durante `auth.setup`; el login y los 8 tests siguientes pasaron. Ya declarado en
  T1220/T1221; no es aserción de producto.
- **(f) M18 — período de la reversa:** la gestión aislada **2032** queda con sus 12 períodos
  cerrados; la reversa se fecha **hoy** y cae en el período abierto **2026-12** de la **gestión
  real**, que queda intacta (por eso la reversa es `REVERSAL` en 2026-12 y no en 2032).
- **(g) Documental:** `AGENTS.md` y la declaración **no cambian** (`date-class-apariciones` 1768;
  `audit:agents-figures` 30/30); no hay código de producto nuevo.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright y from-zero viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1222-commissions-run1.log` / `.json` | Playwright comisiones: **9/9 PASS** (1 `auth.setup` + 5 `commission-plans-ui` + 3 `commission-settlements-ui`); 574,3 s de pared; `stats.duration` 572,4 s; `EXIT=0`; `erp_test` restaurada `68fe2c6211de` (230 tablas); aviso esperado `DELETE /commission-settlements/13 → 409`; timeout de entorno `GET /setup/status → 500` (13:29:50) |
| `%TEMP%\t1222-preflight.sql` / `t1222-postcheck.sql` | Preflight de comisiones: `2.1.4.01.004` y `6.1.2.01.015` con `requiresPartner`/activas; conteos de empleados/planes/liquidaciones/facturas/asientos `COM-%`/gestión abierta; postcheck sin residuos `e2e-comi-%` |
| `%TEMP%\purchase-audit-fase2\t1222-fromzero-run2.log` / `.meta` | Run 2 (final): **19/19 PASS**; 10,55 min (13:44:57→13:55:30); `exit=0`; tenant 368 `humano-845549`; M17 `FVE-8`/328 + `NCR-1`/61 + anticipo 90 + asiento 3424; M18 `CIERRE-2032-7C1V`/135 + cierre 3425 + reversa 3426; `erp_test` restaurada `620c55a898d5` (230 tablas) |
| `%TEMP%\purchase-audit-fase2\t1222-fromzero-run1.log` / `.meta` | Run 1: **17 passed · M17 FAIL de aserción del spec · M18 did not run**; 12,25 min (13:31:32→13:43:47; `exit=1`); tenant 367 `humano-145130`; `erp_test` restaurada `6ebf4fc0bfed` (230 tablas) |
| `docs/plans/recorrido-humano-desde-cero.md` | Lo actualiza `t1219-fromzero` (M17/M18, 19 tests, hallazgo IT, 0 `PENDIENTE_*`); `docs-t1222` **no** lo toca |
| `docs-t1222-encoding.log`, `docs-t1222-encoding-untracked.log`, `docs-t1222-agents-figures.log`, `docs-t1222-diff-check.log`, `docs-t1222-typecheck-e2e.log`, `docs-t1222-prettier.log` | Gates de la redacción: **todos VERDES** — encoding (4352 ficheros; R1 0; R2 24 cubiertas; 9 declaraciones), R1/R2 añadido/new (9 entradas; 0/0/0), `audit:agents-figures` 30/30 (`date-class-apariciones` 1768=1768=1768), `git diff --check` exit 0 en 3 repos, `typecheck:e2e` exit 0 y prettier OK (§3.4) |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1222-*`; capturas de M17/M18 en
`erp-frontend/test-results/recorrido-humano/` (Playwright limpia `test-results/` al cerrar; la
evidencia persistente es el log `RECORRIDO_*`). `e2e-cert-retain.config.ts` (untracked) sigue siendo
la config temporal de runs retenidos; **no se commitea**.

---

## 6. Límites honestos

- **Sin cambios de producto:** T1222 sólo suma dos tests a `e2e/recorrido-humano-desde-cero.spec.ts`,
  el nuevo `e2e/commission-settlements-ui.spec.ts` y documentación. `backend-erp` queda en
  `d1b3e5c5`; no hay migración, ni cambio de contrato, ni de UI.
- **M17 es NC total de una factura FVE manual pagada, con restock**, emitida con fecha fuera de
  plazo: no cubre NC parcial, NC de reserva (FRV), devolución física, anulación de factura por UI ni
  aplicación del saldo a favor. La factura de hoy (`FVE-6`, `FVE-7`) queda como estaba: la UI
  deshabilita NC porque está dentro del plazo de anulación (RND 10-0016-17) y remite a anular.
  **La NC no revierte el IT de la venta** (regla BO del builder): el IT 3 % = 3 de la factura
  histórica queda como gasto / IT por pagar; no es un olvido del spec ni un defecto de T1222.
- **Run 1 de from-zero falló de spec (no de producto):** M17 comparaba el crédito a inventario
  contra el primer débito de gasto (IT 3) en vez de contra el COGS (18,933333); corregido a COGS =
  débito `COST`/`EXPENSE` que espeja el crédito `ASSET` de inventario, e IVA por `LIABILITY` de
  importe 13. M18 no corrió (`did not run`, serial); `erp_test` restaurada `6ebf4fc0bfed`. Run 2
  final: **19/19 PASS** (10,55 min; `erp_test` restaurada `620c55a898d5`); sin fallos.
- **M18 usa una gestión aislada (2032) sin actividad**, con 11 de sus 12 períodos cerrados por API;
  el asiento de cierre es `YEAR_CLOSING` (comprobación de cierre, cuadrado) y la reversa se fecha
  hoy en el período abierto 2026-12 de la gestión real. No recorre el cierre de la gestión real con
  saldos de resultados ni la actividad de la gestión aislada.
- **Playwright de comisiones:** cubre datos reales del tenant default (usuario/empleado/plan/factura
  propios por corrida) con plan de **tasa única 7,5 %**; no cubre tramos por UI, devengo `accrue`,
  borrado de borrador por UI ni anulación/reverso de una liquidación `POSTED` (límites declarados,
  cubiertos por el E2E backend `commission-flows`). El aviso `DELETE … → 409` del `afterAll` es
  esperado y el arnés restaura la DB.
- **From-zero sigue sin ser «todo por interfaz»**: UI en **M0–M7 + M14 + M15 + M16 + M17 + M18**;
  **M7b–M13 por API**. La traza inicial de lote/serie se crea por API.
- **On-prem:** sin cambios de producto → queda en **b.48/b.49** (341 s / 327 s; health 200; conteos
  idénticos; verificado en T1221); UAT `erp_uat2` no re-verificada.
- **No se corrieron** la suite backend completa (197 `e2e-spec`) ni el Playwright funcional completo
  ni el pre-push; los verifica el root (ver cierre). El timeout de conexión `GET /setup/status → 500`
  de las 13:29:50 (run de comisiones) y 13:50:57 (from-zero run 2) es entorno, no aserción de
  producto.
- **Railway diferido** por decisión del usuario: el backend productivo sigue **sin verificar** desde
  T1218 (404 fallback, CLI sin sesión).
- **Huecos previos que siguen abiertos:** T05–T11 NA en from-zero; inmutabilidad criptográfica no
  existe; `erp_db` con drift (no es base de certificación); `audit:line-accounts` y
  `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios: no hay código de producto nuevo). `docs/plans/recorrido-humano-desde-cero.md`
  lo actualizó `t1219-fromzero` (M17/M18); `docs-t1222` no lo tocó.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1222-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_PLAYWRIGHT_FINAL`~~ | **RESUELTO** en §0/§2.1/§3.1/§4/§5/§6 | Run 1 **9/9 PASS** (1 `auth.setup` + `commission-plans-ui` 5/5 + `commission-settlements-ui` 3/3; 574,3 s / 9,6 min; `EXIT=0`; `erp_test` restaurada `68fe2c6211de`, 230 tablas); `t1222-commissions-run1.log`/`.json` |
| ~~`PENDIENTE_FROMZERO`~~ | **RESUELTO** en §0/§2.2/§2.3/§3.2/§4/§5/§6 | Run 2 (final) **19/19 PASS** (10,55 min; 13:44:57→13:55:30; `exit=0`; tenant 368 `humano-845549`; `erp_test` restaurada `620c55a898d5`, 230 tablas): M17 `FVE-8`/328 + `NCR-1`/61 + anticipo 90 + asiento 3424; M18 `CIERRE-2032-7C1V`/135 + cierre 3425 → `CANCELLED` + reversa 3426 `POSTED` `REVERSAL` período 342. Run 1: 17 passed · M17 FAIL de aserción del spec (corregido) · M18 `did not run` (12,25 min; `6ebf4fc0bfed`); `t1222-fromzero-run2.log`/`.meta` |
| ~~`PENDIENTE_HASH_FE`~~ | **RESUELTO**: cabecera/§4/§7 | **`5c3656ea`** — commit de `erp-frontend` T1222 (`test(e2e): T1222 — M17 NC/devolución por UI, M18 cierre/reapertura de gestión por UI y Playwright de liquidaciones/reporte de comisiones`; 3 ficheros, +2246/−4: `e2e/recorrido-humano-desde-cero.spec.ts` +1330/−4, `e2e/commission-settlements-ui.spec.ts` 741, `CHANGELOG.md` +175; árbol FE limpio) |
| `2e9d72b` | cabecera, §4, §7 | **Puesto**: SHA del commit raíz T1222 (commit D + cierre) |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**. |
| ~~`PENDIENTE_GATE`~~ | **RESUELTO** en §3.4/§5 | Gates de la redacción **todos VERDES**: encoding **VERDE** (4353 ficheros; R1 0; R2 24 cubiertas; R3 20 en 7; 9 declaraciones); R1/R2 añadido/new **0/0/0** en 9 entradas; `audit:agents-figures` **30/30** (`date-class-apariciones` 1768=1768=1768); `git diff --check` exit 0 en 3 repos; `typecheck:e2e` exit 0; prettier OK; `docs-t1222-*` |
| `d1b3e5c5` | cabecera, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222; origin = deploy) |
| on-prem b.48/b.49 | cabecera, §0, §2.4, §4, §6, §7 | **Puesto**: sin cambios de producto → queda b.48/b.49 (341 s / 327 s; health 200; conteos idénticos; verificado en T1221); no se re-despliega |
| Placeholder de la redacción | este plan | `docs-t1222` (task-148): creó este plan, actualizó T1221/T1220/T1219, `AUDIT.md`, CHANGELOG FE #145; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** resultados de M17/M18, Playwright y gates **escritos y verificados**
(run 2 from-zero **19/19 PASS**; run 1 de comisiones **9/9 PASS**; todos los gates de §3.4 verdes);
FE commiteado en **`5c3656ea`**. Cerrados por el root: raíz `2e9d72b` y cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**.
`PENDIENTE_FROMZERO`, `PENDIENTE_PLAYWRIGHT_FINAL`, `PENDIENTE_HASH_FE` y `PENDIENTE_GATE` están
resueltos en §0/§3/§4/§5/§6/§7 y en `AUDIT.md`/CHANGELOG. **Sin commit.**
