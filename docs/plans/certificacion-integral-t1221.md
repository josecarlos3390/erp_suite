# T1221 — Certificación integral: M16 POS por interfaz en el from-zero (17 tests), Playwright de comisiones y CRUD por UI, y residuales de vigencia y limpieza

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1221` (task-145) ·
> **Estado: CERRADO por el root.** **Base:** raíz `c0905f8`; `backend-erp` `b88547ac`;
> `erp-frontend` `9edaa707` (cierre T1220). **Hashes T1221:** BE `d1b3e5c5` · FE `0b138dba` · raíz `911d417`.
> **Cierre verificado (root):** pre-push BE **440 suites / 6.168 tests PASS** (268,45 s; `root-be-push-t1221.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1221.log`), `ci:local` **13 pasos en verde** (`root-push-t1221.log`), **on-prem demo b.48** (341 s; `SaleInvoice=1`) y **TLS b.49** (327 s; `SaleInvoice=2`) con health 200 y conteos idénticos, M16 **17/17** (10,9 min; tenant 365 `humano-992102`; `FVE-7`/327 CLOSED; stock 3→2; sesión 16 CLOSED `difference` 0), Playwright **22/22** (5 specs; 10,6 min; `commission-plans-ui` 5/5 + CRUD UI + landed-cost + NC UI), residuales E2E **18/18** (85,3 s; WHT 10/10 + discount 8/8), BE origin=deploy `d1b3e5c5`, FE origin `0b138dba`, raíz `911d417`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).
> **On-prem:** actualizado y verificado — demo **b.48** (341 s; `SaleInvoice=1`) y TLS **b.49** (327 s; `SaleInvoice=2`), health 200 y conteos idénticos; UAT `erp_uat2` no re-verificada.
> **Cierres de esta ronda:** **M16: CERRADO** — run 1 **17/17 PASS** (10,9 min; exit 0; tenant 365
> `humano-992102`; `erp_test` restaurada `82058bd5d066`). **Residuales E2E: CERRADO** — 2 suites /
> **18 tests PASS** (85,3 s). **Playwright: CERRADO** — run 3 **22/22 PASS** (10,6 min; `erp_test`
> restaurada `2983d4ae834a`).
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1220.md`](certificacion-integral-t1220.md)
> §4: cierra los pendientes que T1220 dejó declarados — **M16 POS por interfaz** en el tenant from-zero
> (abrir caja → vender → cerrar caja), **Playwright de comisiones** (nuevo `commission-plans-ui.spec.ts`)
> y la corrida de los **specs UI de CRUD** (retenciones, grupos de descuento, landed-cost, NC pendiente),
> y **residuales de producto** de descuentos/retenciones (`dateFrom <= dateTo` → 400;
> `cleanupAllTestData` borra `PartnerWithholdingTax`). **No rehace** T1220 ni reescribe su historia.
> **Railway sigue diferido** por decisión del usuario.
>
> **Insumos leídos (2026-12-22):** diffs de `backend-erp` y `erp-frontend`; logs `%TEMP%\t1221-residual-*`
> (unit, auditorías, typecheck, prettier, eslint, prepare); `%TEMP%\purchase-audit-fase2\t1221-playwright-*`
> (run1 `.log`/`.json`, run2, run3); plan `docs/plans/recorrido-humano-desde-cero.md` (sólo lectura; lo
> edita `t1219-fromzero`); `git status`/`git diff` de los tres repos. Las cifras salen de esos logs/diffs;
> lo no medido queda como placeholder o como límite.

> **Actualización T1222 (2026-12-22) — ver [`certificacion-integral-t1222.md`](certificacion-integral-t1222.md).**
> La foto de arriba es el cierre de T1221 y **no se reescribe**. T1222 mueve: (a) **Playwright de
> comisiones con datos reales — CERRADO**: nuevo `e2e/commission-settlements-ui.spec.ts` (3 tests:
> reporte real al **7,5 % del neto** y totales; borrador por UI con total del motor y línea de
> factura; contabilizar por UI → **POSTED**, «Contabilizada» y asiento cuadrado con **CxP al
> socio**); run 1 **9/9 PASS** (1 `auth.setup` + 5 `commission-plans-ui` + 3
> `commission-settlements-ui`; 574,3 s / 9,6 min; `EXIT=0`; `erp_test` restaurada `68fe2c6211de`);
> el aviso `DELETE /commission-settlements/13 → 409` es esperado; (b) **from-zero 17 → 19 tests**:
> **M17** (NC total de venta por UI con restock y saldo a favor; factura nueva fuera del plazo
> 2026-10-15) y **M18** (cierre de gestión y reapertura por UI sobre gestión aislada 2032) —
> run 2 **19/19 PASS** (10,55 min; exit 0; tenant 368 `humano-845549`; `erp_test` restaurada
> `620c55a898d5`; run 1: 17 passed · M17 FAIL de spec · M18 `did not run`); (c) **sin cambios de
> producto**: BE queda `d1b3e5c5`; on-prem queda
> **b.48/b.49** (no se re-despliega); **Railway diferido**; hashes FE `5c3656ea` · raíz
> `2e9d72b`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**. `e2e-spec` sigue **197**; Playwright **190 →
> 191** specs; `date-class-apariciones` 1768; `audit:agents-figures` 30/30.

> **Actualización T1223 (2026-12-22) — ver [`certificacion-integral-t1223.md`](certificacion-integral-t1223.md).**
> La foto de arriba es el cierre de T1221 y **no se reescribe**. T1223 mueve: (a) **Playwright de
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
> La foto de arriba es el cierre de T1221 y **no se reescribe**. T1224 mueve: (a) **from-zero 20 →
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
> T1225); **Railway sigue diferido**; hashes FE `50eadbf9`, raíz `PENDIENTE_HASH_ROOT`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**. `e2e-spec` **197**; from-zero **22 tests**;
> `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. Límites: recepción **manual**
> (el scaffold FRC/OC está en `purchase-import-frc-ui`/`purchase-import-fase2-ui`), tipo y proyecto
> por API; el almacén de la línea manda (la cabecera no pisa una línea con almacén ya asignado); no
> captura en PO, ni modo estándar, ni rechazos 400, ni edición del tipo por UI.

---

## 0. Resumen ejecutivo

**T1221 ataca los cuatro frentes que T1220 dejó abiertos: la última operación del from-zero que seguía
siendo sólo API (POS), el Playwright de comisiones, la verificación por UI de los CRUD que T1220 cubrió
en backend, y dos residuales de producto.** (1) **Residuales backend — CERRADOS en código y unit**:
`discount-groups` valida la vigencia sobre el **estado resultante** (`assertVigenciaCoherente`, en
`upsert` y `bulkUpsert`): `dateTo` anterior a `dateFrom` → **400** con mensaje
`La vigencia no puede terminar antes de empezar: "dateTo" debe ser igual o posterior a "dateFrom".`; el
mismo día es válido y un extremo abierto (`null`) también; `cleanupAllTestData` borra
`PartnerWithholdingTax` por tenant antes de partners/tipos de retención, y la suite WHT ya **no** lo
suplementa (deja la asignación viva a propósito para demostrar que la limpieza la borra); `PUT
/discount-groups/:grupo` sin `discountPct` sigue guardando **0 %** (semántica de reemplazo del upsert),
con unit que lo fija y **límite declarado** (no se cambia el contrato). Unit: descuentos **25/25**
(2 suites, 10,167 s) y WHT **50/50** (3 suites, 8,75 s) → **5 suites / 75 tests PASS**; 13 auditorías
estáticas exit 0, `typecheck:all` exit 0 (381,3 s), eslint 0, prettier OK. **E2E de las dos suites —
CERRADO**: **2 suites / 18 tests PASS** en **85,3 s** (WHT **10/10**, 53,568 s; discount **8/8**,
30,088 s; Jest 84,019 s; `erp_test` antes/después `tenants=1`, `test_tenants=0`, `pwt_total=0`,
`max_tenant_id=1`; 0 residuales). (2) **Playwright de comisiones + CRUD UI — CERRADO**: nuevo
`e2e/commission-plans-ui.spec.ts` (**5 tests**; alta de plan 7,5 % con vigencia futura única, edición
sólo de notas con instantes idénticos y PATCH parcial `{notes}` por API, ida y vuelta tasa única ↔
tramos, listado de liquidaciones como límite declarado, baja lógica desde la fila). Run 1: **3 passed /
1 failed / 2 skipped** en **741,34 s** (12,36 min); el único fallo fue **de spec** (asumía `.plan-tiers`
visible antes de añadir filas), corregido a esperar «+ Añadir tramo» y a comprobar que `pct` desaparece.
Run 2 se abortó a propósito al cruzarse la coordinación de `erp_test` con `t1221-residual` (sin tests;
sólo prepare). **Run 3 (final): 22/22 PASS** (21 tests + `auth.setup`) en **637,3 s de pared**
(`stats.duration` 634,0 s; 10,6 min; arranque en frío) en una sola invocación con `commission-plans-ui`
+ `withholding-taxes-crud-ui` + `discount-groups-ui` + `landed-cost-ui` + `credit-note-return-pending-ui`
(`workers=1`, chromium, reporter line+json): **5/5, 6/6, 3/3, 2/2 y 5/5 PASS**; `erp_test` restaurada
**`2983d4ae834a`** (230 tablas); ningún fallo de producto. (3) **From-zero M16 — POS por interfaz**: la spec pasa a **17 tests**;
`/pos` → Abrir caja (terminal `Caja Recorrido` de M13) → `Cliente Recorrido` (`CLI-0001`) → `ART-INV`
(`ART-00001`) → Agregar → carrito → Cobrar → Finalizar Venta → Completar Venta → «Sí, factura directa»
→ éxito → **cerrar caja por UI** en `/pos-sessions` (`Efectivo contado` = esperado 100); verificación por
API (factura POS `CLOSED` total 100, stock `ART-INV` **3 → 2**, cobro `POSTED` con `branchId`, asiento
`POSTED` y cuadrado, CxC sin cambio, kardex = stock, sesión `CLOSED` con `closingBalance` 100 y
`difference` 0, sin sesiones `OPEN`). **Run 1: 17/17 PASS** en **10,9 min** (12:06:31→12:17:26;
exit 0; sin runs fallidos previos; tenant **365** `humano-992102`, admin 481, sucursal **380**,
almacén 393; `erp_test` restaurada **`82058bd5d066`**, 230 tablas): terminal `Caja Recorrido` (id 17)
ya asignada (sin PATCH), sesión **16**, factura POS **`FVE-7`** (id 327) `CLOSED` total 100, cobro
**88** `POSTED` `branchId` 380, stock **3 → 2**, asiento `SALE_INVOICE` `POSTED` y cuadrado, CxC sin
cambio, sesión `CLOSED` `closingBalance` 100 `difference` 0, kardex = stock, 0 sesiones `OPEN`; sin
hallazgo de producto nuevo (M0 no necesitó el guard del 500 transitorio). (4) **On-prem:** T1221 **sí** toca producto (validación de vigencia en backend) → el root actualizó y verificó: demo **b.48** (341 s; `SaleInvoice=1`) y TLS **b.49** (327 s; `SaleInvoice=2`), health 200 y conteos idénticos. (5) **Railway: diferido** por decisión del usuario; no se reintenta.

| Hueco que dejó T1220 | Movimiento T1221 | Estado |
|---|---|---|
| **M16 POS por UI** pendiente (M13 vendió POS por API; M14/M15 por UI) | Test 17.º en `recorrido-humano-desde-cero.spec.ts`: abrir caja → cliente → `ART-INV` → Cobrar/Finalizar/Completar → «Sí, factura directa» → cerrar caja por `/pos-sessions`; verificación API completa; sin `apiSendTenant` para operar | **CERRADO** — run 1 **17/17 PASS** (10,9 min; exit 0; tenant 365 `humano-992102`; `erp_test` restaurada `82058bd5d066`) |
| **Playwright de comisiones** (sólo E2E backend 6/6) | Nuevo `e2e/commission-plans-ui.spec.ts` (5 tests, serial): alta, edición parcial de notas, tasa única ↔ tramos, liquidaciones (listado; límite), baja lógica | **CERRADO** — run3 **5/5 PASS** (22/22 global; 10,6 min); run1 3 PASS / 1 FAIL de spec corregido / 2 skip |
| **Playwright de CRUD UI** (retenciones/grupos sin UI; landed/NC pendientes de re-corrida) | Corrida de `withholding-taxes-crud-ui`, `discount-groups-ui`, `landed-cost-ui`, `credit-note-return-pending-ui` junto con comisiones | **CERRADO** — run3: **6/6**, **3/3**, **2/2**, **5/5 PASS**; sin fallos |
| **Descuentos:** `dateFrom > dateTo` se persistía y «no aplicaba nunca»; sin caso | `assertVigenciaCoherente` en `upsert`/`bulkUpsert` (estado resultante) → **400**; mismo día y extremo abierto válidos; +6 unit y caso E2E (PUT, bulk, rollback de lote mixto) | **CERRADO** — unit 25/25 + E2E `discount-groups-crud` **8/8** (30,088 s) |
| **Limpieza:** `cleanupAllTestData` no borraba `PartnerWithholdingTax`; WHT lo suplementaba en `afterAll` | `partnerWithholdingTax.deleteMany({tenantId})` antes de `partnerCurrency`/`partner`; WHT quita el suplemento y deja una asignación viva a propósito | **CERRADO** — unit 50/50 + E2E `withholding-taxes-crud` **10/10** (53,568 s) |
| **`PUT /discount-groups/:grupo` sin `discountPct` = 0 %** | Documentado como límite (semántica de reemplazo; la UI siempre envía pct); unit nuevo que lo fija | **Límite declarado** (no se cambia) |
| **`AGENTS.md`:** `date-class-apariciones` 1764 (instrumento 1768) | `assertVigenciaCoherente` suma **+4** apariciones (`data.dateFrom`/`data.dateTo`); manual y declaración a **1768**; nota T1221 | **CERRADO**; `audit:agents-figures` 30/30 al cierre |
| **On-prem** b.46/b.47 → **b.48/b.49** | Actualizado y verificado por root: demo **b.48** (341 s; `SaleInvoice=1`), TLS **b.49** (327 s; `SaleInvoice=2`); health 200; conteos idénticos | **CERRADO** |
| **Railway** (diferido desde T1218) | diferido por decisión del usuario; no se reintenta | **DIFERIDO** |

**En una frase:** T1221 lleva el **POS completo (abrir caja → vender → cerrar caja) a la interfaz** en
el tenant from-zero (**17/17 PASS**; 10,9 min), estrena el **Playwright de comisiones** (run 3
**22/22 PASS**) y corre los **CRUD por UI**, y deja el backend validando la **vigencia invertida**
de descuentos (E2E **18/18 PASS**) y limpiando las asignaciones de retención en
`cleanupAllTestData`; quedan como límites el `PUT` sin `discountPct` (0 %), las liquidaciones de
comisión (sólo listado), el POS directo al contado y Railway diferido.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar los pendientes concretos que dejó T1220 (plan T1220 §4, «Qué sigue»):

1. **From-zero M16 — POS por interfaz.** En el mismo tenant from-zero, operar por pantalla la venta
   POS completa y el cierre de caja: reutilizar la terminal `Caja Recorrido` de M13, abrir caja en
   `/pos`, vender `ART-INV` al `Cliente Recorrido`, cobrar en efectivo, y cerrar la caja en
   `/pos-sessions` con el efectivo contado = esperado (100); verificar después por API factura, stock,
   cobro, asiento, CxC, kardex y sesión. Sin escrituras API para operar (sólo lectura/verificación y
   setup idempotente de la asignación de la terminal si faltara).
2. **Playwright de comisiones.** Nuevo spec de UI sobre `/commission-plans` que cubra alta, edición
   parcial sólo de notas (regresión T1220: instantes de vigencia y tasa intactos; PATCH `{notes}` por
   API), cambio a tramos y vuelta a tasa única (tasa resultante 4, no `null`), listado de
   liquidaciones (límite declarado) y baja lógica desde la fila.
3. **Playwright de CRUD por UI.** Correr los specs existentes `withholding-taxes-crud-ui`,
   `discount-groups-ui`, `landed-cost-ui` y `credit-note-return-pending-ui` y reportar PASS/FAIL y
   duración por spec, con triage de cualquier fallo (sin tocar producto).
4. **Residuales de descuentos/retenciones.** (a) Validar `dateFrom <= dateTo` → **400** en `upsert` y
   `bulkUpsert` sobre el estado resultante, con casos unit y E2E (mismo día válido, extremo abierto
   válido, invertida no crea ni pisa, lote mixto revierte); (b) `cleanupAllTestData` borra
   `PartnerWithholdingTax` antes de partners/tipos y la suite WHT deja de suplementarlo; (c) dejar
   documentado el `PUT` sin `discountPct` = 0 % como límite y fijarlo con unit.
5. **Recuento y ledger.** `e2e-spec` sigue en **197**; from-zero **16 → 17 tests**; nuevo spec
   Playwright; actualizar `AUDIT.md`, CHANGELOGs, T1220/T1219 (y T1218 si aplica) y las cifras de
   `AGENTS.md` que el gate exija (`date-class-apariciones` 1764 → **1768**).

**No es objetivo de T1221:** re-correr la unión E2E backend ni el Playwright funcional completo ni el
pre-push (lo hace el root); tocar `docs/plans/recorrido-humano-desde-cero.md` (lo edita
`t1219-fromzero`); implementar Playwright de importación/NC/landed-cost nuevos; verificar Railway
(diferido por el usuario); actualizar on-prem ni UAT (lo mide el root); commitear.

**Alcance real de la spec from-zero tras T1221:** UI en **M0–M7** (configuración), **M14** (venta
directa + cobro), **M15** (compra local directa: FCP manual → confirmar → pago) y **M16** (POS: abrir
caja → vender → cerrar caja); **M7b–M13 siguen siendo API**. M16 cubre la venta POS **directa al
contado** (efectivo, un `ART-INV` × 1 a 100) con apertura y cierre de caja por UI; no cubre por UI
crédito/QR, pago parcial, multi-moneda, propina, delivery, lealtad, contingencia offline ni POS con
lote/serie (eso lo ejercita M13 por API).

---

## 2. Cambios T1221

### 2.1 Residuales de descuentos y retenciones (`backend-erp`; 5 ficheros, +384/−25)

Archivos: `src/discount-groups/discount-groups.service.ts` (+23),
`src/discount-groups/discount-groups.service.spec.ts` (+170), `test/test-utils.ts` (+7),
`test/discount-groups-crud.e2e-spec.ts` (+180), `test/withholding-taxes-crud.e2e-spec.ts` (+5/−24).
**Sin migración ni cambio de contrato fuera de la validación nueva.**

- **Vigencia coherente (`assertVigenciaCoherente(desde, hasta)`).** Helper privado en
  `discount-groups.service.ts`:
  `if (desde && hasta && desde.getTime() > hasta.getTime()) throw new BadRequestException('La vigencia no puede terminar antes de empezar: "dateTo" debe ser igual o posterior a "dateFrom".')`.
  Se llama **después** de armar `data` (fechas ya resueltas a día del tenant con `tenantDayOrNull`)
  en `upsert` **y** dentro de la transacción de `bulkUpsert`, es decir sobre el **estado resultante**
  que se va a escribir. El `upsert` es de reemplazo: reescribe ambos extremos, y el que no viene queda
  en `null` (abierto); por eso no se compara contra la fila vieja (una fecha que el payload limpia no
  puede bloquear el alta). `dateFrom == dateTo` es válido (un día, inclusivo en ambos extremos). Una
  invertida responde **400** antes de crear o actualizar; en bulk, la excepción revierte la transacción
  completa (lote mixto: la fila válida anterior tampoco queda escrita).
- **`PUT /discount-groups/:grupo` sin `discountPct` = 0 % (límite declarado, no se cambia).** El
  `upsert` de reemplazo guarda `discountPct = 0` cuando el payload no lo trae: **0 es un porcentaje
  válido** y no se conserva el de la fila anterior. La UI siempre envía `discountPct`; cambiarlo por
  «conservar el anterior» sería un cambio de contrato y no hay regla de producto que lo pida. Se
  documenta en el código (comentario junto a `data`) y se fija con un unit nuevo (`PUT sin
  discountPct: … guarda 0 % (0 es válido) y no conserva el porcentaje anterior`).
- **`cleanupAllTestData` borra `PartnerWithholdingTax` por tenant (`test/test-utils.ts`).** Antes de
  `partnerCurrency.deleteMany`/`partner.deleteMany` y de los tipos de retención:
  `await prisma.partnerWithholdingTax.deleteMany({ where: { tenantId } });`. La tabla tiene FK sin
  cascada contra `Partner` y `WithholdingTaxType`: sin borrarla, el `partner.deleteMany` (o el
  `withholdingTaxType.deleteMany` posterior) revienta; la suite WHT lo suplementaba en su `afterAll`
  y una asignación viva dejada por cualquier otra suite hacía fallar la limpieza estándar.
- **`test/withholding-taxes-crud.e2e-spec.ts` sin suplemento local.** El `afterAll` vuelve a ser
  `cleanupAllTestData(prisma, data.tenant.id)` + `cleanupAllTestData(prisma, data2.tenant.id)`; se
  quita el `partnerWithholdingTax.deleteMany` manual del `afterAll` y el que había al final del caso
  «asignado a un socio»: **la asignación se deja viva a propósito** para que el `afterAll` demuestre
  que `cleanupAllTestData` la borra antes que el socio y que el tipo (si no, `partner.deleteMany`
  fallaría por `PartnerWithholdingTax_partnerId_fkey`). Mismos **10 tests**.
- **Unit nuevos (+7 en `discount-groups.service.spec.ts`).** (i) `PUT` sin `discountPct` → guarda 0 %;
  (ii) `upsert` invertida → 400 sin crear ni actualizar; (iii) `upsert` sobre existente invertida →
  400 y no pisa la fila; (iv) mismo día (`dateFrom == dateTo`) válido; (v) sólo `dateFrom` o sólo
  `dateTo` deja el otro extremo abierto; (vi) `bulkUpsert` invertida → 400 sin crear ni actualizar;
  (vii) `bulkUpsert` mismo día y rango abierto por un lado válidos. Descuentos queda en **25 tests**.
- **E2E `discount-groups-crud.e2e-spec.ts` (7 → 8 tests).** Test nuevo «vigencia: solo un extremo
  deja el otro abierto; `dateFrom == dateTo` es válido; invertirla → 400 en PUT y bulk sin crear ni
  pisar la fila»: PUT sólo `dateFrom` → `dateTo` null; PUT con `discountId` y sólo `dateTo` → `dateFrom`
  null; mismo día 200; PUT invertida → 400 con el mensaje, fila y conteo intactos; bulk mismo día 201;
  bulk invertido → 400 sin tocar la fila. Se añade la vigencia invertida a la tabla de validaciones
  PUT y a la de bulk inválido, y un **lote mixto** (fila válida primero + invertida) → 400 y
  **rollback** de ambas (conteo 0 en los dos grupos).
- **Sin cambios en** `discount-groups.controller.ts`, DTOs, `prisma/schema.prisma` ni otros módulos.
  El `PUT` sin `discountPct` no se modificó (límite declarado).

### 2.2 Playwright de comisiones y corrida de CRUD por UI (`erp-frontend`; sólo spec nuevo)

Archivo nuevo: `e2e/commission-plans-ui.spec.ts` (**596 líneas; 5 tests**, `test.describe.configure({
mode: 'serial' })`, `test.setTimeout(240000)`, `storageState: e2e/.auth/user.json`). **Ningún archivo
de producto ni de configuración.** Reutiliza `fixtures/authenticated-test`, `ApiClient` y
`helpers/tenant-date`; el vendedor se resuelve **por username** (`vendedor1`, Carlos Vargas), nunca por
posición. La vigencia se elige en `beforeAll` entre 24 ventanas futuras (`+900` días o más) que no
pisan ningún plan existente del vendedor ni repiten su fecha de inicio (el índice único incluye los
planes dados de baja). `afterAll` da de baja el plan por API sólo si el test falló antes de la baja
por UI (baja lógica idempotente).

1. **Alta desde la pantalla** (`/commission-plans` → «Nuevo Plan»): vendedor por selector modal,
   `validFrom`/`validTo` futuros, tasa **7.5 %**, notas propias, modo «tasa única» → «Crear plan» →
   `POST /commission-plans` **201**; se verifica por API (vendedor, pct 7,5, notas, `ACTIVE`, `tiers:
   []`, `validFrom`/`validTo` como instantes, días del tenant correctos) y en el listado (vendedor,
   vigencia, «7.5 %», «Vigente»). Test 1 del run1: **PASS** (3 179 ms).
2. **Editar sólo las notas** (`/commission-plans/:id/edit`): el formulario precarga `validFrom`,
   `validTo` y `pct` (día del **tenant**, D-10); se cambia sólo la nota y «Guardar cambios» →
   `PATCH /commission-plans/:id` **200**; se exige que `validFrom`/`validTo` conserven **el mismo
   instante** (ni se corrió un día ni cambió el inicio), `pct` siga en 7,5 y el vendedor no cambie; al
   volver al listado y por API, lo mismo. Además, por API, un **PATCH parcial `{notes}`** (el que
   respondía 400 en T1219) → 200 con vigencia y tasa intactas. Test 2 del run1: **PASS** (2 231 ms).
3. **Tasa única → tramos → tasa única** en el mismo formulario: al pasar a tramos, `pct` queda `null`
   y se crean dos tramos (`0` → 5 %, `1000` → 8 %); la vigencia y las notas no se mueven; al volver a
   tasa única se captura **4** y el payload manda `tiers: []`; la tasa resultante es **4**, no `null`
   (regresión T1220: antes `{pct, tiers: []}` pasaba la guarda y guardaba `pct = null`); la fila
   muestra «4 %» y ya no «Tramos»; API confirma `pct` 4, `tiers: []`, vigencia y notas. Run1: **FAIL
   de spec** — ver §3.2 (asumía `.plan-tiers` visible antes de añadir filas); corregido a esperar el
   botón «+ Añadir tramo» y a comprobar que `luna-input[formcontrolname="pct"]` ya no está (sin
   esperar visibilidad antes de tener filas).
4. **Liquidaciones** (`/commission-settlements`): sólo lectura — `GET /commission-settlements` **200**
   con `data` array y `total` numérico, encabezados y formulario de alta visibles (selector de
   empleado, `#liq-from`, `#liq-to`, «Calcular borrador», tabla). Crear un borrador exige empleado
   con `userId` + documentos de venta con `employeeId` + partner de comisiones, y contabilizar mueve
   asiento: **límite declarado** (lo cubren los E2E backend de comisiones).
5. **Baja lógica desde la fila**: `/commission-plans` → fila del plan → «Inactivar» → diálogo «Dar de
   baja» → `DELETE /commission-plans/:id` **200** con `status: 'INACTIVE'`; la fila sigue en el
   listado como «De baja» y la API confirma `INACTIVE` con vigencia y notas intactas.

**Corrida de specs existentes de CRUD UI** (sin tocar producto): `withholding-taxes-crud-ui.spec.ts`,
`discount-groups-ui.spec.ts`, `landed-cost-ui.spec.ts`, `credit-note-return-pending-ui.spec.ts`,
junto con `commission-plans-ui.spec.ts`, en **una sola invocación** (`--project=chromium`,
`--workers=1`, reporter line+json; log `%TEMP%\purchase-audit-fase2\t1221-playwright-ui-run3.log`).
El resultado por spec, con duraciones y triage, va en §3.2: run 3 **22/22 PASS** en 10,6 min.

### 2.3 From-zero M16: POS por interfaz (`erp-frontend`; sólo `recorrido-humano-desde-cero.spec.ts`)

Archivo único tocado: `e2e/recorrido-humano-desde-cero.spec.ts` (**+569/−4**; de 16 a **17 tests**;
ningún archivo de producto). Cabecera actualizada al alcance T1219–T1221 (M14–M16 por interfaz; la API
sólo lee catálogos/ids antes, hace el setup imprescindible y verifica después). Import nuevo
`dataRows` de `./helpers/luna-table`.

**M16 — POS por interfaz (test 17.º, nuevo).** En el mismo tenant from-zero, sin `apiSendTenant` para
operar; la API sólo lee catálogos/ids antes, hace el setup idempotente de la terminal y verifica
después:

1. **Contexto y setup idempotente.** Reutiliza la terminal **`Caja Recorrido`** que creó y cerró M13
   y el `ART-INV` (stock 3 tras M15, precio 100). Comprueba que la terminal está activa, que está
   asignada al admin (`/pos-terminals/mine`; si faltara, `PATCH /pos-terminals/:id {userIds:[admin]}`
   — `conditional-ok`) y que no hay sesión `OPEN` en la terminal antes de empezar. Verifica que el
   stock de `ART-INV` es **3** y lee la CxC del `Cliente Recorrido` (`CLI-0001`) antes de operar.
2. **Abrir caja** en `/pos`: selector de terminal (`Caja Recorrido`), «Abrir caja» → modal → «Abrir»
   → badge «Caja abierta»; la sesión nace `OPEN` en el backend y se captura su id (`RECORRIDO_M16_UI_TERMINAL`).
3. **Vender**: selector de cliente → buscar por código `CLI-0001` → elegir `Cliente Recorrido`;
   buscar `ART-00001` en «Buscar producto o código» → Enter → tarjeta `.product-card` → modal
   `app-pos-product-modal` → «Agregar»; FAB del carrito con 1 artículo → «Cobrar» → modal «Finalizar
   Venta» → «Completar Venta» → confirmación **«Sí, factura directa»**; se captura el `POST /pos` de
   la propia UI (201, id, total 100, cobro con `incomingPaymentId`); diálogo «¡Venta Exitosa!» →
   «Nueva Venta» y la caja sigue abierta (`RECORRIDO_M16_UI_VENTA`).
4. **Verificación (sólo lecturas)**: factura POS `CLOSED`, total 100, `partnerId` del cliente,
   `branchId` de la sucursal, una línea `ART-INV` × 1 a 100; stock **3 → 2**; cobro `POSTED`,
   `branchId` de la sucursal (no NULL), del cliente, total 100; asiento `SALE_INVOICE` **`POSTED`** y
   cuadrado; CxC del cliente **sin cambio** (contado); sesión **`OPEN`** con `totalSales` 100,
   `expectedBalance` 100 y la factura ligada.
5. **Cerrar caja por UI** en `/pos-sessions`: encabezado «Sesiones de Caja», fila `Abierta` de
   `Caja Recorrido` → «Cerrar caja» → modal con «Efectivo contado» = esperado (100) → `PATCH
   /pos-sessions/:id/close` **200** → toast «Sesión cerrada».
6. **Verificación final**: sesión **`CLOSED`** con `totalSales` 100, `expectedBalance` 100,
   `closingBalance` 100 y `difference` **0**, factura ligada a la sesión cerrada; kardex de `ART-INV`
   = stock (2); ninguna sesión `OPEN` en la terminal (`RECORRIDO_M16_UI`).

**Run:** run 1 **17/17 PASS** (10,9 min; exit 0; tenant 365 `humano-992102`; `erp_test` restaurada
`82058bd5d066`) — ver §3.3.

### 2.4 On-prem y Railway

- **On-prem.** T1221 **sí** toca producto: la validación de vigencia de `discount-groups` cambia el
  comportamiento de la API (una vigencia invertida pasa de 200 a **400**). El root actualizó a
  **b.48/b.49** (demo y TLS) y verificó: demo **b.48** (341 s; `SaleInvoice=1`), TLS **b.49** (327 s;
  `SaleInvoice=2`), health 200 y conteos idénticos antes/después.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1221 no lo intenta ni lo
  trata como pendiente de esta ronda. Cuando se retome: `railway login`/panel → `/health` 200
  `prisma: up` → `/api-json` → logs → build → los dos espejos.

---

## 3. Resultados medidos

### 3.1 Residuales de descuentos/retenciones — CERRADO: unit + E2E

| Medida | Resultado | Evidencia |
|---|---|---|
| Unit descuentos (`discount-groups.service.spec.ts` + `discount-groups.controller.spec.ts`) | **2 suites / 25 tests PASS**; 10,167 s (incluye los +7 nuevos: PUT sin pct = 0 %, 6 de vigencia) | `%TEMP%\t1221-residual-unit-discounts.log` |
| Unit WHT (`withholding-tax-movement-checker.spec`, `withholding-taxes.service.spec`, `withholding-reports.service.spec`) | **3 suites / 50 tests PASS**; 8,75 s | `%TEMP%\t1221-residual-unit-wht.log` |
| `npm run typecheck:all` | **exit 0**; 381,3 s | `%TEMP%\t1221-residual-typecheck.exit`, `t1221-residual-typecheck.log` |
| `eslint` focal | **exit 0**; 61,3 s; 0 errores/avisos | `%TEMP%\t1221-residual-eslint.log` |
| `prettier --check` | OK («All matched files use Prettier code style!») | `%TEMP%\t1221-residual-prettier-check.log` |
| `git diff --check` (backend) | exit 0 (sólo avisos LF→CRLF de git) | `%TEMP%\t1221-residual-diff-check.log` |
| Auditorías estáticas (13) | **todas exit 0**: `non-null` 15,5 s (1093), `explicit-any` 9,9 s (1), `spec-clock` 6,0 s (0), `suppressions` 3,4 s, `collection-caps` 58,6 s (0), `fixtures` 4,3 s (0), `money` 8,4 s (0), `derived-invariants` 10,2 s (86/86/86/81; cita rota 0), `single-engine` 15,4 s (5 conceptos / 0), `day-helpers` 9,8 s (0), `date-class` 7,7 s (**1768** apariciones, 0 hallazgos, 1525 ambiguos), `census:bulk` 17,2 s (282 sitios / 0 movibles), `census:inmemory` 15,2 s (0 movibles) | `%TEMP%\t1221-residual-audits-summary.log`, `t1221-residual-audit-*.log`, `t1221-residual-census-*.log` |
| `test:e2e:prepare` | exit 0; **14,5 s**; «already in sync» (140 migraciones); corrida final (antes hubo un no-op de 30,6 s a las 11:47) | `%TEMP%\t1221-residual-e2e-prepare.log` |
| E2E `withholding-taxes-crud.e2e-spec.ts` (10 tests) + `discount-groups-crud.e2e-spec.ts` (8 tests) | **2 suites / 18 tests PASS**; **exit 0**; **85,3 s**; Jest **84,019 s**; WHT **10/10** (53,568 s), discount **8/8** (30,088 s); sin re-corrida | `%TEMP%\t1221-residual-e2e.log`, `t1221-residual-e2e.exit` (`E2E_EXIT=0 DURACION=85.3s`), `t1221-residual-e2e-before.txt`/`-after.txt` |
| `erp_test` antes/después | `tenants=1→1`, `test_tenants=0→0`, `pwt_total=0→0`, `pwt_orphan_tenant=0`, `max_tenant_id=1→1`, `otras_sesiones=0`; 0 residuales | `%TEMP%\t1221-residual-e2e-before.txt`, `-after.txt` |

**Lectura del cambio de vigencia:** antes, `dateFrom: '2026-12-10', dateTo: '2026-12-09'` se
persistía (200) y el descuento simplemente no aplicaba nunca; ahora responde **400** en PUT y en bulk,
sin crear fila ni pisar la existente, y el lote mixto revierte completo. El mismo día es una vigencia
de un día válida (inclusivo en ambos extremos); un extremo ausente queda abierto (`null`). El
`cleanupAllTestData` borra `PartnerWithholdingTax` antes de partners/tipos: la suite WHT deja una
asignación viva al terminar el caso y el `afterAll` la elimina sin workaround.

### 3.2 Playwright: comisiones (nuevo) + CRUD por UI — CERRADO: run 3 22/22 PASS

**Run 1 — sólo `commission-plans-ui.spec.ts`** (`%TEMP%\purchase-audit-fase2\t1221-playwright-commission-run1.log`/`.json`;
inicio 11:32:37 hora local; **duración 741 343 ms = 12,36 min**; reporter JSON):

| Test | Resultado | Duración | Nota |
|---|---|---|---|
| `authenticate` (fixture) | passed | 12 776 ms | login del storageState |
| crear un plan de tasa única desde la pantalla y verlo en el listado | **passed** | 3 179 ms | API + listado |
| editar SÓLO las notas conserva vigencia y tasa; el PATCH parcial `{notes}` no corre `validTo` | **passed** | 2 231 ms | instantes idénticos; PATCH parcial por API |
| cambiar a tramos y volver a tasa única: la tasa resultante y la vigencia quedan correctas | **failed (spec)** | 16 934 ms | `expect(locator('.plan-tiers')).toBeVisible()`: el contenedor está `hidden` si aún no hay filas; corregido en el spec |
| la pantalla de liquidaciones carga y lista (crear borrador/contabilizar: límite declarado) | skipped | 0 ms | `serial`: no corre tras el fallo |
| dar de baja el plan desde la fila: baja lógica y fila como «De baja» | skipped | 0 ms | `serial`: no corre tras el fallo |

Totales run1: **3 passed · 1 failed · 2 skipped** (`expected=3, skipped=2, unexpected=1, flaky=0`).
**Triage:** el fallo es **de spec, no de producto**: en la pantalla, `modo=tramos` sin filas todavía no
muestra `.plan-tiers` (contenedor vacío/oculto); lo que existe es el botón «+ Añadir tramo» y la
ausencia del campo `pct`. El spec se corrigió para esperar el botón y comprobar que `pct` ya no está,
y recién después añadir dos filas. Sin cambios en `src/`.

**Run 2 — abortado a propósito** (`t1221-playwright-ui-run2.log`, 2 736 B): se cruzó un aviso de que
`t1221-residual` usaba `erp_test`; no llegó a ejecutar tests (el log sólo muestra el arnés
`test:e2e:prepare` y la carga del esquema Prisma) y no tocó datos. Se relanzó como run 3; **sin
resultado de producto que reportar**.

**Run 3 — corrida final en una sola invocación** (`t1221-playwright-ui-run3.log`/`.json`; inicio
11:50:01; `--project=chromium --workers=1`; Node 24.21.0; reporter line+json): **22/22 PASS** (21
tests + `auth.setup`), **0 failed / 0 skipped**; **637,3 s de pared** (`stats.duration` 634,0 s;
10,6 min; arranque en frío); `erp_test` restaurada huella **`2983d4ae834a`** (230 tablas).

| Spec | Tests | Resultado | Suma duraciones |
|---|---|---|---|
| `commission-plans-ui.spec.ts` (nuevo) | 5 | **5/5 PASS** | 14,2 s (3,4 + 2,6 + 3,6 + 2,0 + 2,6) |
| `withholding-taxes-crud-ui.spec.ts` | 6 | **6/6 PASS** | 13,8 s |
| `discount-groups-ui.spec.ts` | 3 | **3/3 PASS** | 13,5 s |
| `landed-cost-ui.spec.ts` | 2 | **2/2 PASS** | 9,5 s |
| `credit-note-return-pending-ui.spec.ts` | 5 | **5/5 PASS** | 17,2 s |
| `auth.setup.ts` | 1 | passed | 11,3 s |

**Triage:** ningún fallo de producto; no se tocó producto ni specs existentes. El único fallo de la
ronda fue el de spec del run 1 (`.plan-tiers`), ya corregido y en verde en el run 3 (test «cambiar a
tramos y volver a tasa única» 3,6 s). El `audit:e2e-conditional` sigue en exit 0 con sus 56 hallazgos
preexistentes (R1 17 —2 marcados, 0 sin justificar—, R2 39 marcadas); el spec nuevo no añade.

### 3.3 From-zero M16 (POS por interfaz) — CERRADO

| Medida | Resultado | Evidencia |
|---|---|---|
| Run 1 (17 tests, `--project=chromium --no-deps --workers=1`) | **17/17 PASS**; **10,9 min** (12:06:31→12:17:26, `durationMin=10.92`); **exit 0**; sin runs fallidos previos; `erp_test` restaurada **`82058bd5d066`** (huella idéntica, 230 tablas; `pending:null`; 0 tenants `humano-%`; puertos libres) | `%TEMP%\purchase-audit-fase2\t1221-fromzero-run1.log` (494.504 B), `.meta` |
| Tenant / contexto | id **365** · slug **`humano-992102`** · admin «Admin Recorrido» (sub **481**) · `defaultBranchId` **380** · `defaultWarehouseId` **393** | `RECORRIDO_CONTEXTO` |
| Terminal / sesión | `Caja Recorrido` (id **17**) ya asignada al admin (`asignada:true`; **sin PATCH** de setup), sesión **16** `OPEN` → `CLOSED` | `RECORRIDO_M16_UI_TERMINAL`, `RECORRIDO_M16_UI` |
| Venta POS | factura **`FVE-7`** (id **327**) `CLOSED`, total **100**; cobro **88** `POSTED` `branchId` **380** | `RECORRIDO_M16_UI_VENTA`, `RECORRIDO_M16_UI` |
| Stock / arqueo | `ART-INV` **3 → 2**; sesión `totalSales` 100, `expectedBalance` 100, `closingBalance` 100, `difference` **0**; kardex = stock; 0 sesiones `OPEN` | `RECORRIDO_M16_UI` |

**Evidencia (líneas literales):**

- `RECORRIDO_M16_UI_TERMINAL {"terminalId":17,"terminalNombre":"Caja Recorrido","adminId":481,"asignada":true,"sesionId":16}`
- `RECORRIDO_M16_UI_VENTA {"ventaId":327,"code":"FVE-7","total":100,"incomingPaymentId":88,"sesionId":16}`
- `RECORRIDO_M16_UI {"terminalId":17,"terminalNombre":"Caja Recorrido","sesionId":16,"ventaId":327,"ventaEstado":"CLOSED","total":100,"pagoId":88,"pagoEstado":"POSTED","pagoSucursal":380,"sesionEstado":"CLOSED","totalSales":100,"esperado":100,"contado":100,"diferencia":0,"stockAntes":3,"stockTrasVenta":2}`
- Cierre del log: `[arnes] base localhost:5432/erp_test restaurada y verificada: huella identica (82058bd5d066) en 230 tablas`; `17 passed (10.9m)`.

**Lectura:** la terminal de M13 ya estaba asignada al admin (T495), así que **no** se usó el PATCH
condicional; la sesión 16 nace `OPEN`, la factura POS `FVE-7` (327) se cobra en efectivo (total 100;
cobro 88 `POSTED` con `branchId` 380), el stock de `ART-INV` baja **3 → 2**, el asiento `SALE_INVOICE`
queda `POSTED` y cuadrado y la CxC no se mueve; el cierre por `/pos-sessions` con «Efectivo contado»
= 100 deja la sesión `CLOSED` con `closingBalance` 100 y `difference` **0**, kardex = stock y ninguna
sesión `OPEN`. **Sin hallazgo de producto nuevo en M16**; M0 no necesitó el guard del 500 transitorio
(el log del webServer registró `timeout exceeded` de Prisma sin impacto en las aserciones — entorno).
El plan `docs/plans/recorrido-humano-desde-cero.md` lo actualiza `t1219-fromzero` (M16, 17 tests,
alcance UI **M0–M7 + M14 + M15 + M16**).

### 3.4 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin suites nuevas: se ampliaron `discount-groups-crud` a 8 tests y se ajustó `withholding-taxes-crud`, 10 tests) | conteo directo 2026-12-22 |
| Tests E2E backend tocados | `discount-groups-crud`: 7 → **8** (+1 vigencia); `withholding-taxes-crud`: **10** (igual, sin suplemento local) | diff + logs |
| From-zero | **16 → 17 tests** (+ M16 POS por UI); run 1 **17/17 PASS** (10,9 min; exit 0; tenant 365 `humano-992102`; `erp_test` restaurada `82058bd5d066`) | diff spec; `t1221-fromzero-run1.log` |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **189 → 190** (+ `commission-plans-ui.spec.ts`, 5 tests); run 3 **22/22 PASS** (21 tests + `auth.setup`; 10,6 min) | conteo directo 2026-12-22; `t1221-playwright-ui-run3.json` |
| Unitarios nuevos/ampliados | +7 en `discount-groups.service.spec.ts`; WHT queda en 50 tests | `t1221-residual-unit-*.log` |
| Planes actualizados | T1220, T1219 y T1218 («Actualización T1221»); este plan | este repo |

### 3.5 Gates de documentación T1221

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4350 ficheros (raíz + backend-erp 1774 + erp-frontend 2205); R1 **0**; R2 **24**, las 24 cubiertas por declaración (0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas) | `docs-t1221-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en 15 entradas: plan T1221 nuevo, `commission-plans-ui.spec.ts` nuevo y líneas añadidas de AGENTS, AUDIT (fila T1221), T1218/T1219/T1220, CHANGELOG BE #130, CHANGELOG FE #144, 5 ficheros BE y spec from-zero | `docs-t1221-encoding-untracked.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 hallazgos=0`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; antes de la corrección: **29/30**, único rojo `date-class-apariciones` (ancla 1764, instrumento 1768); corregidos manual + declaración | `docs-t1221-agents-figures.log` (previo: `t1221-residual-agents-figures.log`) |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (sólo avisos LF→CRLF de git) | `docs-t1221-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`) | `docs-t1221-typecheck-e2e.log` |

**Cifras de `AGENTS.md` (antes → después).** `date-class-apariciones` pasó de **1764** (T1220) a
**1768** medido con el instrumento tras T1221: **+4** por `data.dateFrom`/`data.dateTo` en
`assertVigenciaCoherente` (`upsert` y `bulkUpsert`). La fotografía intermedia (11:44) fue roja: el
manual y la declaración decían 1764 y el instrumento medía 1768 (`audit:agents-figures` **29/30**,
único rojo). Se actualizaron en el mismo empujón: `AGENTS.md` (la cifra `hoy **1768**` y la nota
T1221) y `scripts/audit-agents-figures.declarations.json` (`valorEsperado` 1764 → **1768**, nota con
el movimiento). Hallazgos de `audit:date-class:check` siguen en **0**, ambiguos **1525**. Al cierre
(corrido tras el run M16), `audit:agents-figures` queda **30/30 VERDE** (`docs-t1221-agents-figures.log`:
`RESUMEN: figuras=30 verdes=30 rojas=0 no_medidas=0 hallazgos=0`, `date-class-apariciones`
ancla=1768 / instrumento=1768 / esperado=1768).

---

## 4. Qué sigue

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
> T1225); **Railway sigue diferido**; hashes FE `50eadbf9`, raíz `PENDIENTE_HASH_ROOT`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1227.log`), `ci:local` **13 pasos en verde** (`root-push-t1227.log`), Playwright **8/8** (4 specs + `auth.setup`; 471,5 s / 7,8 min; `purchase-import-estimate-reception-ui` 2/2, `purchase-import-estimate-ui` 2/2, `purchase-import-fase2-ui` 1/1, `purchase-import-frc-ui` 2/2; `erp_test` restaurada `3faac274c4b7`), **nuevo spec** recepción manual por UI con estimados 200 → `REC-1`/918 CLOSED → `PDE-1`/578 APPLIED (Dr Inv 200/Cr Provisión 200; provisiones 1/200; F4 `pdeCount=0`; costoCompra 870, totalCost 1.070, avgCost 107; stock ALM-02 0→10) → FCP real `FCP-1`/831 (neto 226,20 → clearing) → `PDE-2`/579 APPLIED (`varianceTotal` 26,20; `PDE-1` SETTLED; asiento Dr Provisión 200 + Dr Variación 26,20 / Cr Clearing 226,20; provisión y clearing netos 0; F4 `pdeCount=1`; clearing UI), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `50eadbf9`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **193** specs; from-zero **22 tests**. `e2e-spec` **197**; from-zero **22 tests**;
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
> Los puntos de abajo son la foto al cierre de T1221 y **no se reescriben**. T1224 cierra o mueve:
> **from-zero M20 anulación de factura de venta por UI — CERRADO** (run 2 final **21/21 PASS**,
> 11,83 min; tenant 373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`; run 1: 18 passed ·
> M20 FAIL por orden · M18/M19 `did not run`; corregido; spec **21 tests**; serie
> `SALE_CANCELLATION` por UI; reversa total espejo con IT incluido; documento `CAN-…`); **Playwright
> extra — CERRADO** (run 1 **11/11 PASS**, 501,8 s / 8,3 min; `erp_test` restaurada `c4aa55bf15cd`);
> **M21 importación — NO incluido** (límite y propuesta); **sin cambios de producto** (BE
> `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `055ff03a`, raíz `40d46a5`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**.

> **Actualización T1223 (2026-12-22) — ver [`certificacion-integral-t1223.md`](certificacion-integral-t1223.md).**
> Los puntos de abajo son la foto al cierre de T1221 y **no se reescriben**. T1223 cierra o mueve:
> **Playwright de comisiones — CERRADO** (el spec pasa a 4 tests con el borrado de borrador por UI;
> run 1 **10/10 PASS**, 423,5 s / 7,0 min; `erp_test` restaurada `ee98c68b6a9c`); **from-zero M19
> NC parcial por UI — CERRADO** (run 1 **20/20 PASS**, 11,35 min; `exit=0`; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`; `FVE-9`/329 → `NCR-2`/62, asiento 3430; spec **20 tests**); **sin cambios de producto** (BE
> `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `4be538c9`, raíz `bb29955`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.

> **Actualización T1222 (2026-12-22) — ver [`certificacion-integral-t1222.md`](certificacion-integral-t1222.md).**
> Los puntos de abajo son la foto al cierre de T1221 y **no se reescriben**. T1222 cierra o mueve:
> **Playwright de comisiones con datos reales — CERRADO** (nuevo `commission-settlements-ui`, 3
> tests; run 1 **9/9 PASS**, 574,3 s / 9,6 min; `commission-plans-ui` 5/5 +
> `commission-settlements-ui` 3/3 + `auth.setup`; `erp_test` restaurada `68fe2c6211de`); **from-zero
> M17/M18 por UI — CERRADO** (run 2 **19/19 PASS**, 10,55 min; exit 0; tenant 368 `humano-845549`;
> `erp_test` restaurada `620c55a898d5`; run 1: 17 passed · M17 FAIL de spec · M18 `did not run`;
> spec **19 tests**); **sin cambios de producto**
> (BE `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `5c3656ea`, raíz `2e9d72b`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**.

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Residual E2E — CERRADO.** **2 suites / 18 tests PASS** en **85,3 s** (exit 0): WHT **10/10**
   (53,568 s) + `discount-groups-crud` **8/8** (30,088 s); prepare 14,5 s; `erp_test` intacta
   (`tenants=1`, `test_tenants=0`, `pwt_total=0`, `max_tenant_id=1`); sin re-corrida.
2. **Playwright run 3 — CERRADO.** **22/22 PASS** (21 tests + `auth.setup`; 0 failed / 0 skipped;
   637,3 s de pared; 10,6 min; `erp_test` restaurada `2983d4ae834a`): `commission-plans-ui` **5/5**
   (14,2 s), `withholding-taxes-crud-ui` **6/6** (13,8 s), `discount-groups-ui` **3/3** (13,5 s),
   `landed-cost-ui` **2/2** (9,5 s), `credit-note-return-pending-ui` **5/5** (17,2 s). Run 1: 3 PASS /
   1 FAIL de spec corregido / 2 skipped; run 2 abortado a propósito (sin tests). Sin fallos de
   producto; no se tocó producto ni specs existentes.
3. **From-zero M16 — CERRADO.** Run 1 **17/17 PASS** en **10,9 min** (12:06:31→12:17:26; exit 0; sin
   runs fallidos previos); tenant **365** `humano-992102` (admin 481, sucursal 380, almacén 393);
   `erp_test` restaurada **`82058bd5d066`** (230 tablas); `FVE-7`/327 `CLOSED` total 100, cobro 88
   `POSTED` `branchId` 380, stock 3 → 2, sesión 16 `OPEN` → `CLOSED` (`closingBalance` 100,
   `difference` 0), kardex = stock, 0 sesiones `OPEN`; sin hallazgo de producto nuevo.
4. **On-prem — CERRADO.** Demo **b.48** (341 s; `SaleInvoice=1`) y TLS **b.49** (327 s; `SaleInvoice=2`), health 200 y conteos idénticos.
5. **Hashes y cierre — CERRADOS por root:** BE `d1b3e5c5`, FE `0b138dba`, raíz `911d417`; **cierre verificado (root):** pre-push BE **440 suites / 6.168 tests PASS** (268,45 s; `root-be-push-t1221.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1221.log`), `ci:local` **13 pasos en verde** (`root-push-t1221.log`), **on-prem demo b.48** (341 s; `SaleInvoice=1`) y **TLS b.49** (327 s; `SaleInvoice=2`) con health 200 y conteos idénticos, M16 **17/17** (10,9 min; tenant 365 `humano-992102`; `FVE-7`/327 CLOSED; stock 3→2; sesión 16 CLOSED `difference` 0), Playwright **22/22** (5 specs; 10,6 min; `commission-plans-ui` 5/5 + CRUD UI + landed-cost + NC UI), residuales E2E **18/18** (85,3 s; WHT 10/10 + discount 8/8), BE origin=deploy `d1b3e5c5`, FE origin `0b138dba`, raíz `911d417`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).
6. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

7. **POS por UI restante:** M16 cubre venta **directa al contado** (efectivo) con apertura y cierre de
   caja; faltan por UI crédito/QR, pago parcial, multi-moneda, propina, delivery, lealtad,
   contingencia offline y POS con lote/serie (M13 lo hace por API). La venta POS con documento
   distinto de factura directa no se recorre por UI.
8. **Comisiones por UI:** el spec cubre planes (alta/edición/tramos/baja) y **sólo listado** de
   liquidaciones; crear borrador y contabilizar siguen siendo E2E backend. No hay Playwright del
   reporte de comisiones.
9. **Importación masiva por UI**, **NC/devoluciones por UI** y **landed-cost** siguen sin Playwright
   dedicado nuevo; en T1221 sólo se re-corren los specs existentes `landed-cost-ui` y
   `credit-note-return-pending-ui`.
10. **`PUT /discount-groups/:grupo` sin `discountPct` = 0 %** (límite declarado): si producto quiere
    «conservar el anterior», es un cambio de contrato; hoy la UI siempre envía pct.
11. **Retenciones, IUE/RC-IVA/IT e importación (T05–T11) en el tenant from-zero** (siguen NA).
12. **Suite backend completa (197 `e2e-spec`)** y Playwright funcional completo: no corridos por esta
    redacción. Capturas durables y aserción global de consola; inmutabilidad criptográfica; `erp_db`
    con `prisma migrate status` en el checklist.

**P2 — cuando se retome:**

13. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
14. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1221 (a tener en cuenta al seguir):**

- **(a) Playwright run1 — fallo de spec, no de producto:** `.plan-tiers` no es visible antes de tener
  filas; el spec asumía lo contrario. Corregido a esperar «+ Añadir tramo» y a comprobar la ausencia
  de `pct`. Sin cambio de producto.
- **(b) Residuales — cerrados en código/unit:** vigencia invertida → 400 sin persistir (PUT y bulk,
  rollback del lote mixto); `cleanupAllTestData` borra `PartnerWithholdingTax` antes de partners/tipos
  (la suite WHT ya no lo suplementa). E2E de las dos suites en verde (**18/18 PASS**; 85,3 s).
- **(c) `GET /api/items/:id/effective-price` / Prisma:** T1220 tuvo un timeout de conexión de entorno
  en la corrida combinada; conviene declararlo si reaparece en la corrida de T1221 (no es aserción de
  producto).
- **(d) Documental:** `AGENTS.md` y la declaración quedaron en 1764 tras T1220; T1221 sumó +4
  (`assertVigenciaCoherente`) → 1768. Corregido; `audit:agents-figures` 30/30 al cierre.
- **(e) On-prem:** T1221 cambia comportamiento de API (400 en vigencia invertida): el bump a
  b.48/b.49 y su medición son de esta ronda.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright y from-zero viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\t1221-residual-unit-discounts.log` | Unit descuentos: **2 suites / 25 tests PASS** (10,167 s) |
| `%TEMP%\t1221-residual-unit-wht.log` | Unit WHT: **3 suites / 50 tests PASS** (8,75 s) |
| `%TEMP%\t1221-residual-typecheck.log` / `.exit` | `typecheck:all` exit 0 (381,3 s) |
| `%TEMP%\t1221-residual-eslint.log` | eslint focal exit 0 (61,3 s) |
| `%TEMP%\t1221-residual-prettier-check.log` | prettier OK |
| `%TEMP%\t1221-residual-audits-summary.log`, `t1221-residual-audit-*.log`, `t1221-residual-census-*.log` | 13 auditorías estáticas exit 0 (incluye `date-class` 1768) |
| `%TEMP%\t1221-residual-diff-check.log`, `t1221-residual-e2e-prepare.log` | `git diff --check` exit 0; prepare no-op exit 0 (30,6 s) |
| `%TEMP%\t1221-residual-e2e.log`, `.exit`, `-before.txt`/`-after.txt` | E2E `withholding-taxes-crud` + `discount-groups-crud`: **18/18 PASS** (2 suites; 85,3 s; Jest 84,019 s; exit 0); DB `tenants=1`, `pwt_total=0`, 0 residuales |
| `%TEMP%\t1221-residual-agents-figures.log` / `.exit` | `audit:agents-figures` **29/30** antes de corregir `date-class-apariciones` (ancla 1764, instrumento 1768); exit 1 |
| `%TEMP%\purchase-audit-fase2\t1221-playwright-commission-run1.log` / `.json` | Run 1 de comisiones: **3 passed / 1 failed (spec) / 2 skipped**; 741 343 ms; fallo `.plan-tiers` en línea 388 del spec |
| `%TEMP%\purchase-audit-fase2\t1221-playwright-ui-run2.log` | Run 2: 2 736 B, sólo arranque/prepare; sin tests |
| `%TEMP%\purchase-audit-fase2\t1221-playwright-ui-run3.log` / `.json` | Run 3: **22/22 PASS** (21 tests + `auth.setup`; 637,3 s; `stats.duration` 634,0 s); 5/5 + 6/6 + 3/3 + 2/2 + 5/5; `erp_test` restaurada `2983d4ae834a` |
| `%TEMP%\purchase-audit-fase2\t1221-fromzero-run1.log` / `.meta` | From-zero 17 tests con M16: **17/17 PASS** (10,9 min; exit 0; tenant 365 `humano-992102`; `FVE-7`/327, cobro 88, sesión 16 `CLOSED` 100/100/0, stock 3 → 2; `erp_test` restaurada `82058bd5d066`) |
| `docs/plans/recorrido-humano-desde-cero.md` | Lo actualiza `t1219-fromzero` (M16, 17 tests); `docs-t1221` **no** lo toca |
| `docs-t1221-encoding.log`, `docs-t1221-encoding-untracked.log`, `docs-t1221-agents-figures.log`, `docs-t1221-diff-check.log`, `docs-t1221-typecheck-e2e.log` | Gates de la redacción: **todos VERDES** — encoding, R1/R2, `audit:agents-figures` 30/30, `git diff --check`, `typecheck:e2e` (§3.5) |

**Fuera del repo / temporales:** `%TEMP%\t1221-residual-*`, `%TEMP%\purchase-audit-fase2\t1221-*`;
capturas de M16 en `erp-frontend/test-results/recorrido-humano/` (Playwright limpia `test-results/` al
cerrar; la evidencia persistente es el log `RECORRIDO_*`). `e2e-cert-retain.config.ts` (untracked)
sigue siendo la config temporal de runs retenidos; **no se commitea**.

---

## 6. Límites honestos

- **M16 es POS directo al contado** (efectivo; `ART-INV` × 1 a 100), con apertura y cierre de caja por
  UI: no cubre crédito/QR, pago parcial, multi-moneda, propina, delivery, lealtad, contingencia
  offline ni POS con lote/serie (eso lo ejercita M13 por API). El setup de la terminal es por API
  **sólo** si la asignación al admin faltara (idempotente); en el run **no** se usó (la terminal 17
  ya estaba asignada). Run 1: **17/17 PASS** (10,9 min; exit 0; `erp_test` restaurada
  `82058bd5d066`; tenant 365 `humano-992102`).
- **From-zero sigue sin ser «todo por interfaz»**: UI en **M0–M7 + M14 + M15 + M16**; **M7b–M13 por
  API**. La traza inicial de lote/serie se crea por API.
- **Playwright de comisiones** cubre planes (alta, edición parcial de notas, tasa única ↔ tramos,
  baja lógica) y **sólo listado** de liquidaciones; crear borrador/contabilizar son E2E backend. El
  run 1 falló por una suposición de spec (`.plan-tiers` visible antes de añadir filas), no por
  producto; corregido. Run 2 se abortó a propósito (sin tests). El run 3 es la medición válida:
  **22/22 PASS** (10,6 min; `erp_test` restaurada `2983d4ae834a`).
- **CRUD por UI**: T1221 re-corre specs existentes (`withholding-taxes-crud-ui`, `discount-groups-ui`,
  `landed-cost-ui`, `credit-note-return-pending-ui`); no crea Playwright nuevos de CRUD. Si alguno
  falla, se documenta sin tocar producto.
- **Residuales:** `assertVigenciaCoherente` valida el **estado resultante** del upsert de reemplazo
  (no contra la fila vieja): un payload que omite un extremo lo deja abierto y no hay rango invertido.
  El `PUT` sin `discountPct` sigue guardando **0 %** (límite declarado; 0 es válido). El E2E de las
  dos suites quedó **2 suites / 18 tests PASS** (85,3 s; WHT 10/10 + discount 8/8) con `erp_test`
  intacta (`tenants=1`, `pwt_total=0`, `max_tenant_id=1`).
- **On-prem:** actualizado y verificado — demo **b.48** (341 s; `SaleInvoice=1`) y TLS **b.49**
  (327 s; `SaleInvoice=2`), health 200 y conteos idénticos. UAT `erp_uat2` no re-verificada.
- **No se corrieron** la suite backend completa (197 `e2e-spec`) ni el Playwright funcional completo
  ni el pre-push; los verifica el root (ver cierre). T1220 ya había declarado el timeout Prisma de
  entorno en `effective-price` en una corrida combinada; si reaparece, es entorno, no aserción.
- **Railway diferido** por decisión del usuario: el backend productivo sigue **sin verificar** desde
  T1218 (404 fallback, CLI sin sesión).
- **Huecos previos que siguen abiertos:** T05–T11 NA en from-zero; inmutabilidad criptográfica no
  existe; `erp_db` con drift (no es base de certificación); `audit:line-accounts` y
  `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (manual = declaración = instrumento; antes 1764, con un rojo intermedio 29/30 al medir
  1768). `docs/plans/recorrido-humano-desde-cero.md` lo actualizó `t1219-fromzero` (M16); `docs-t1221`
  no lo tocó.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`, suites
  completas, pre-push. Los `docs-t1221-*` son de la redacción, no sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_M16`~~ | **RESUELTO** en §0/§2.3/§3.3/§4/§5/§6 | Run 1 **17/17 PASS** (10,9 min; exit 0; tenant 365 `humano-992102`; `erp_test` restaurada `82058bd5d066`): `FVE-7`/327 `CLOSED` total 100, cobro 88 `POSTED` `branchId` 380, stock 3 → 2, sesión 16 `CLOSED` `closingBalance` 100 `difference` 0, kardex = stock, 0 `OPEN`; `t1221-fromzero-run1.log`/`.meta` |
| ~~`PENDIENTE_PLAYWRIGHT`~~ | **RESUELTO** en §0/§3.2/§4/§5/§6 | Run 3 **22/22 PASS** (21 tests + `auth.setup`; 0 failed / 0 skipped; 637,3 s / 10,6 min; `erp_test` restaurada `2983d4ae834a`): 5/5 + 6/6 + 3/3 + 2/2 + 5/5; run1 3 PASS / 1 FAIL de spec / 2 skipped (corregido); run2 abortado a propósito (sin tests); `t1221-playwright-ui-run3.log`/`.json` |
| ~~`PENDIENTE_RESIDUAL_E2E`~~ | **RESUELTO** en §0/§3.1/§4/§5/§6 | **2 suites / 18 tests PASS** en **85,3 s** (exit 0): `withholding-taxes-crud` **10/10** (53,568 s) + `discount-groups-crud` **8/8** (30,088 s); prepare 14,5 s; `erp_test` intacta (`tenants=1`, `pwt_total=0`, 0 residuales); `%TEMP%\t1221-residual-e2e.log` |
| `d1b3e5c5` | cabecera, §7 | **Puesto**: commit de `backend-erp` T1221 (vigencia invertida → 400, limpieza `PartnerWithholdingTax`, unit/E2E + CHANGELOG #130; origin = deploy) |
| `0b138dba` | cabecera, §7 | **Puesto**: commit de `erp-frontend` T1221 (M16 POS UI + `commission-plans-ui.spec.ts` + CHANGELOG #144; origin) |
| `911d417` | cabecera, §7 | **Puesto**: SHA del commit raíz T1221 (commit D + cierre) |
| on-prem b.48/b.49 | cabecera, §0, §2.4, §4, §6, §7 | **Puesto**: demo **b.48** (341 s; `SaleInvoice=1`) y TLS **b.49** (327 s; `SaleInvoice=2`); health 200; conteos idénticos; UAT no re-verificada |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push BE **440 suites / 6.168 tests PASS** (268,45 s; `root-be-push-t1221.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1221.log`), `ci:local` **13 pasos en verde** (`root-push-t1221.log`), **on-prem demo b.48** (341 s; `SaleInvoice=1`) y **TLS b.49** (327 s; `SaleInvoice=2`) con health 200 y conteos idénticos, M16 **17/17** (10,9 min; tenant 365 `humano-992102`; `FVE-7`/327 CLOSED; stock 3→2; sesión 16 CLOSED `difference` 0), Playwright **22/22** (5 specs; 10,6 min; `commission-plans-ui` 5/5 + CRUD UI + landed-cost + NC UI), residuales E2E **18/18** (85,3 s; WHT 10/10 + discount 8/8), BE origin=deploy `d1b3e5c5`, FE origin `0b138dba`, raíz `911d417`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217). |
| ~~`PENDIENTE_GATE_*`~~ | **RESUELTO** en §3.5/§5 | `audit:encoding:check` **VERDE** (4350 ficheros; R1 0; R2 24 cubiertas; 0 huérfanas); R1/R2 añadido/new **0/0/0**; `audit:agents-figures` **VERDE 30/30** (`date-class-apariciones` 1768=1768=1768); `git diff --check` exit 0 en 3 repos; `typecheck:e2e` exit 0; logs `docs-t1221-*` |
| Placeholder de la redacción | este plan | `docs-t1221` (task-145): creó este plan, actualizó T1220/T1219/T1218, `AUDIT.md`, CHANGELOGs, `AGENTS.md` y la declaración; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** pendiente de los resultados de §4 (M16, Playwright run 3, E2E residual,
on-prem, hashes y cierre del root). Cuando lleguen, se sustituyen los placeholders, se corre
`audit:agents-figures` (30/30), encoding, R1/R2, `git diff --check` y `typecheck:e2e`, y se actualiza
la fila T1221 de `AUDIT.md` con los hashes y el cierre. **Sin commit.**
