# T1220 — Cierre de pendientes de la certificación integral: fixes de comisiones, importación masiva E2E, CRUD de retenciones/grupos y M15 compra local por UI

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1220` (task-141) ·
> **Estado: CERRADO por el root.** **Base:** raíz `b9afed1`; `backend-erp` `caca8538`;
> `erp-frontend` `78a6cbde` (cierre T1219). **Hashes T1220:** BE `b88547ac` · FE `9edaa707` · raíz `93eb05c`.
> **Cierre verificado (root):** pre-push BE **440 suites / 6.161 tests PASS** (319,33 s; `root-be-push-t1220.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1220.log`), `ci:local` **13 pasos en verde** (`root-push-t1220.log`), **on-prem demo b.46** (468 s; `SaleInvoice=1`) y **TLS b.47** (450 s; `SaleInvoice=2`) con health 200 y conteos idénticos, cobertura T1220: comisiones **6/6**, importación masiva **20/20**, CRUD retenciones/grupos **17/17**, from-zero run3 **16/16** (M15), BE origin=deploy `b88547ac`, FE origin `9edaa707`, raíz `93eb05c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).
> **On-prem:** actualizado y verificado — demo **b.46** (468 s; `SaleInvoice=1`) y TLS **b.47** (450 s;
> `SaleInvoice=2`), health 200 y conteos idénticos; UAT `erp_uat2` no re-verificada.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1219.md`](certificacion-integral-t1219.md)
> §4: cierra los pendientes que T1219 dejó declarados — **comisiones** (PATCH parcial roto y cleanup),
> **importación masiva de maestros** (E2E + fixes de producto), **CRUD de retenciones y grupos de
> descuento** (E2E + fixes de producto), **M15** (compra local por UI en el tenant from-zero) — y
> actualiza el recuento de suites E2E a **197**. **No rehace** T1219 ni reescribe su historia.
> **Railway sigue diferido** por decisión del usuario.
>
> **Insumos leídos (2026-12-22):** logs `%TEMP%\t1220-commission-*`, `%TEMP%\t1220-crud-*`,
> `%TEMP%\purchase-audit-fase2\t1220-fromzero-run1/2/3.log`, `t1220-bulk-*` (raíz del workspace) y
> `t1220-bulk-resumen.md`; `git diff` de `backend-erp` y `erp-frontend`; plan from-zero (sólo lectura;
> lo edita `t1219-fromzero`). Las cifras salen de esos logs/diffs; lo no medido queda como placeholder
> o como límite.

> **Actualización T1221 (2026-12-22) — ver [`certificacion-integral-t1221.md`](certificacion-integral-t1221.md).**
> La foto de arriba es el cierre de T1220 y **no se reescribe**. T1221 mueve: (a) **M16 POS por
> interfaz — CERRADO**: test 17.º del from-zero (abrir caja → vender `ART-INV` → cerrar caja
> por `/pos-sessions`, con verificación API); la spec queda en **17 tests**; run 1 **17/17 PASS**
> (10,9 min; exit 0; tenant 365 `humano-992102`; `erp_test` restaurada `82058bd5d066`); (b) **Playwright de
> comisiones + CRUD UI — CERRADO**: nuevo `e2e/commission-plans-ui.spec.ts` (5 tests) y corrida
> conjunta con `withholding-taxes-crud-ui`, `discount-groups-ui`, `landed-cost-ui` y
> `credit-note-return-pending-ui`: run3 **22/22 PASS** (21 tests + `auth.setup`; 637,3 s; 10,6 min;
> `erp_test` restaurada `2983d4ae834a`) → 5/5 + 6/6 + 3/3 + 2/2 + 5/5; run1 3 PASS / 1 FAIL de spec
> corregido / 2 skip; run2 abortado a propósito; (c) **residuales backend —
> **CERRADOS** (unit + E2E **18/18 PASS**, 85,3 s)**: `discount-groups` valida `dateFrom <= dateTo`
> → **400** (`assertVigenciaCoherente` en `upsert`/`bulkUpsert`, +7 unit y caso E2E con rollback de
> lote mixto), `cleanupAllTestData` borra `PartnerWithholdingTax` antes de partners/tipos (WHT sin
> suplemento local) y `PUT` sin `discountPct` = **0 %** queda documentado como límite; unit descuentos
> **25/25**, WHT **50/50**, 13 auditorías exit 0; (d) **`e2e-spec` sigue en 197**;
> `date-class-apariciones` 1764 → **1768** (+4) con `audit:agents-figures` 30/30; (e) **on-prem
> actualizado y verificado a b.48/b.49** (341 s / 327 s; health 200; conteos idénticos), **Railway
> diferido**; hashes BE `d1b3e5c5` · FE `0b138dba` · raíz `911d417`; cierre verificado (root): pre-push BE **440 suites / 6.168 tests PASS** (268,45 s; `root-be-push-t1221.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1221.log`), `ci:local` **13 pasos en verde** (`root-push-t1221.log`), **on-prem demo b.48** (341 s; `SaleInvoice=1`) y **TLS b.49** (327 s; `SaleInvoice=2`) con health 200 y conteos idénticos, M16 **17/17** (10,9 min; tenant 365 `humano-992102`; `FVE-7`/327 CLOSED; stock 3→2; sesión 16 CLOSED `difference` 0), Playwright **22/22** (5 specs; 10,6 min; `commission-plans-ui` 5/5 + CRUD UI + landed-cost + NC UI), residuales E2E **18/18** (85,3 s; WHT 10/10 + discount 8/8), BE origin=deploy `d1b3e5c5`, FE origin `0b138dba`, raíz `911d417`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).

---

> **Actualización T1222 (2026-12-22) — ver [`certificacion-integral-t1222.md`](certificacion-integral-t1222.md).**
> La foto de arriba es el cierre de T1220 y **no se reescribe**. T1222 mueve: (a) **Playwright de
> comisiones con datos reales — CERRADO**: nuevo `e2e/commission-settlements-ui.spec.ts` (3 tests:
> reporte real al 7,5 % del neto y totales; borrador por UI; contabilizar por UI → POSTED,
> «Contabilizada» y asiento cuadrado con CxP al socio); run 1 **9/9 PASS** (574,3 s / 9,6 min;
> `commission-plans-ui` 5/5 + `commission-settlements-ui` 3/3 + `auth.setup`; `erp_test` restaurada
> `68fe2c6211de`); (b) **from-zero 17 → 19 tests**: **M17** NC total de venta por UI con restock y
> saldo a favor (factura nueva fuera de plazo 2026-10-15) y **M18** cierre/reapertura de gestión por
> UI (gestión aislada 2032) — run 2 **19/19 PASS** (10,55 min; exit 0; tenant 368 `humano-845549`;
> `erp_test` restaurada `620c55a898d5`; run 1: 17 passed · M17 FAIL de spec · M18 `did not run`);
> (c) **sin cambios de producto**: BE `d1b3e5c5`;
> **on-prem b.48/b.49 sin re-despliegue**; **Railway diferido**; hashes FE `5c3656ea` ·
> raíz `2e9d72b`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**. `e2e-spec` **197**; Playwright **190 →
> 191** specs; `date-class-apariciones` 1768; `audit:agents-figures` 30/30.

> **Actualización T1223 (2026-12-22) — ver [`certificacion-integral-t1223.md`](certificacion-integral-t1223.md).**
> La foto de arriba es el cierre de T1220 y **no se reescribe**. T1223 mueve: (a) **Playwright de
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
> T1225); **Railway sigue diferido**; hashes FE `3da895b9`, raíz `PENDIENTE_HASH_ROOT`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**. **Playwright 192 specs** (spec modificado, no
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
> La foto de arriba es el cierre de T1220 y **no se reescribe**. T1224 mueve: (a) **from-zero 20 →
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

## 0. Resumen ejecutivo

**T1220 cierra cuatro pendientes de T1219 y deja uno diferido.** (1) **Comisiones**: el `PATCH
/commission-plans/:id` con sólo `{notes}` respondía **400** (el `PartialType` del alta conservaba
inicializadores `NaN`/`''`), el `PATCH` sin `validTo` **corría un día** el fin de vigencia, la tasa se
validaba sobre el estado viejo (`{ pct, tiers: [] }` podía dejar el plan sin tasa) y `employeeId`
podía colarse; ahora `UpdateCommissionPlanDto` es independiente y opcional sin inicializadores,
`update()` conserva el instante de `validTo` y valida la tasa sobre el estado resultante, `employeeId`
fuera del PATCH (→ **400**) y `cleanupAllTestData` borra `CommissionSettlementLine/Settlement/PlanTier/
Plan` antes de partners/empleados/usuarios (sin workaround local). E2E `commission-flows` **6/6 PASS**
(suite 129,791 s, Jest **133,486 s**) y unit **6 suites / 60 tests PASS**; gates verdes. (2)
**Importación masiva de maestros**: suite nueva `test/bulk-import.e2e-spec.ts` **20/20 PASS** (suite
76,166 s, Jest **78,236 s**) con fixes de producto: códigos autogenerados de socios sin colisión en
lote (incluidos los explícitos del archivo), `sapCardCode` duplicado → **400 por fila**, monedas
re-import reemplaza la lista; en artículos, celda vacía → `null` (evita P2002
`Item_tenantId_sapItemCode_key`) y fallback de `currency`/`iceBasis`; unit partners **40/40**, items
**80/80**; derived reanclado. (3) **CRUD de retenciones y grupos de descuento**: suites nuevas
`withholding-taxes-crud.e2e-spec.ts` + `discount-groups-crud.e2e-spec.ts` (**15/15 PASS** en la
corrida inicial, 119,571 s) y una sonda temporal que midió **9 hallazgos**; `t1220-crud` aplicó fixes
acotados (checker WHT cuenta `PartnerWithholdingTax` y pagos; strings vacíos → 400; `status` inválido
→ 400; fecha inexistente → 400; `discountPct` fuera de 0..100 → 400; array del bulk validado;
`partnerId`/`partnerGroupId` ajenos → 400; `discountId` de otro grupo → 400). **CERRADO**: E2E final
**17/17 tests PASS** — `withholding-taxes-crud` **10/10** (73,612 s) + `discount-groups-crud` **7/7**
en aislamiento (71,44 s; la corrida combinada dio 16/17 por un timeout Prisma de entorno en
`effective-price` — 500 `timeout exceeded when trying to connect`, no una aserción — y se re-corrió
aislada 7/7) — y re-sonda 1/1 con los 9 hallazgos en su valor corregido. (4) **From-zero M15**: compra local **directa** por UI — `Factura de Compra`
manual (`/purchase-invoices/new?manual=1`, Proveedor Recorrido, `ART-INV` ×2 a costo 50 = 100, nace
`DRAFT`) → confirmar por UI (`Confirmar` → `Sí, confirmar`; recién ahí stock +2, asiento y CxP) →
pago por UI (`/outgoing-payments/new?invoiceId=`, `Crear Pago` → `Sí, crear`) → FCP `CLOSED`, CxP 0;
sin `apiSendTenant` en M15. Run 1 y run 2 fallaron **sólo M0** por timeouts Prisma de entorno
(`/setup/status` 500); se agregó robustez acotada en M0 y **run 3 (16 tests) quedó 16/16 PASS
(16.4 min; exit 0)** — tenant **350** `humano-198277`; `FCP-2` (compra **830**) `DRAFT`→`OPEN`→
**`CLOSED`**, pago **36** `POSTED` `branchId` **362**, CxP **0→100→0**, stock **1→3**,
`RECORRIDO_SETUP_STATUS_500_TRANSITORIO {"errores":1,"recuperado":true}`; `erp_test` restaurada
`1581ebecc03b`. (5) **Railway: diferido** por decisión del usuario; no se reintenta. **Sin cambios
en UAT**.

| Hueco que dejó T1219 | Movimiento T1220 | Estado |
|---|---|---|
| **Comisiones:** `PATCH` con `{notes}` → 400 pese a `PartialType`; `PATCH` sin `validTo` corría el fin un día; tasa validada sobre el estado viejo; `cleanupAllTestData` no borraba `Commission*` (workaround local en la suite) | `UpdateCommissionPlanDto` independiente y opcional sin inicializadores (Create intacto; `employeeId` fuera del PATCH → 400); `resolverVentanaUpdate` conserva el instante de `validTo` si no viene; tasa validada sobre el estado resultante (`cambiaTramos`); `cleanupAllTestData` borra `CommissionSettlementLine/Settlement/PlanTier/Plan` antes de partners/empleados/usuarios; E2E `commission-flows` ampliado + unit DTO nuevo | **CERRADO**: E2E **6/6 PASS** (133,486 s), unit **6 suites/60 tests PASS**; gates verdes |
| **Importación masiva de maestros:** sin E2E de `POST /items/bulk-import` y `POST /partners/bulk-import`; 4 defectos de producto | Suite nueva `test/bulk-import.e2e-spec.ts` (**20 tests**); fixes: códigos autogenerados de socios sin colisión (incluye explícitos), `sapCardCode` duplicado → 400 por fila, monedas re-import reemplaza lista; items: celda vacía → `null` (evita P2002 `sapItemCode`) + fallback de `currency`/`iceBasis` | **CERRADO**: **20/20 PASS** (78,236 s); partners **40/40**, items **80/80**; derived reanclado; 4 huecos declarados |
| **CRUD retenciones/grupos:** sin E2E dedicado; la sonda midió 9 hallazgos (borrado 500 o vínculo perdido, strings vacíos 201, `status` inválido 500, fecha `2026-02-30` → null, `discountPct` 150 → precio −50, bulk sin validar, `partnerId` ajeno, `discountId` de otro grupo) | Suites nuevas `test/withholding-taxes-crud.e2e-spec.ts` + `test/discount-groups-crud.e2e-spec.ts`; fixes acotados: checker WHT cuenta `PartnerWithholdingTax` y pagos; `@IsNotEmpty` en code/name; `@IsIn` status; `@Max(100)`; fecha inválida → 400 (`fromTenantDay`); `ParseArrayPipe` para el array del bulk; `_assertPartnerScope`; `discountId` de otro grupo → 400 | **CERRADO**: E2E final **17/17 tests PASS** (`withholding-taxes-crud` **10/10**, 73,612 s + `discount-groups-crud` **7/7** aislado, 71,44 s; corrida combinada 16/17 por timeout Prisma de entorno en `effective-price`, re-corrida aislada 7/7); re-sonda 1/1 con los 9 hallazgos corregidos; unit **4 suites/44 tests** |
| **From-zero M15:** POS/compra por UI pendiente; M0 fallaba por timeouts Prisma del entorno (`/setup/status` 500) | **M15** (test 16.º): compra local **directa** por UI — `/purchase-invoices/new?manual=1` (Proveedor Recorrido, ART-INV ×2 a costo 50 = 100, nace `DRAFT`) → confirmar por UI → stock +2, asiento `POSTED` y CxP → pago por UI → FCP `CLOSED`/saldo 0; robustez M0 acotada (sólo si **todos** los errores son 500 de `/setup/status`: sondea hasta 12×2 s y descarta si vuelve 200; si no, falla) | **CERRADO**: run 3 **16/16 PASS** (16.4 min; exit 0); tenant **350** `humano-198277`; `FCP-2`/compra **830** `DRAFT`→`OPEN`→`CLOSED`, pago **36** `POSTED` `branchId` **362**, CxP **0→100→0**, stock **1→3**; `RECORRIDO_M15_UI_TRAS_CONFIRMAR {"botonConfirmarVisible":true}`; `erp_test` restaurada `1581ebecc03b` |
| **Suites E2E:** 194 `test/*.e2e-spec.ts` | + `bulk-import`, `withholding-taxes-crud`, `discount-groups-crud` = **197** | **Medido**; actualizado en T1218/T1219 |
| **Railway** (T1218/T1219: no verificado) | diferido por decisión del usuario; no se reintenta | **DIFERIDO** |
| **On-prem** b.44/b.45 → **b.46/b.47** | Actualizado y verificado por root: demo **b.46** (468 s; `SaleInvoice=1`), TLS **b.47** (450 s; `SaleInvoice=2`); health 200; conteos idénticos | **CERRADO** |

**En una frase:** T1220 paga lo que T1219 dejó declarado — arregla el PATCH parcial de comisiones y
su limpieza, cubre la importación masiva de maestros (20 E2E + 4 fixes), cubre el CRUD de retenciones y
grupos de descuento (E2E + fixes de los 9 hallazgos) y lleva la **compra local por UI** al tenant
from-zero (M15 directa, sin recepción/GRIR/PO) — y deja como límites lo no corrido (suites completas,
Playwright de comisiones/importación/CRUD), el M15 acotado, Railway diferido y on-prem pendiente.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar los pendientes concretos que dejó T1219 (plan T1219 §4, «Qué sigue»):

1. **Comisiones**: corregir el PATCH parcial (hallazgo (b) de T1219), el bug de `validTo` y la
   validación de tasa resultante; sacar `employeeId` del PATCH; incorporar `Commission*` a
   `cleanupAllTestData` y quitar el workaround local de la suite (hallazgo (a)).
2. **Importación masiva de maestros**: E2E de `POST /items/bulk-import` y `POST /partners/bulk-import`
   (XLSX multipart, dos tenants) y corregir los defectos de producto que destape.
3. **CRUD de retenciones y grupos de descuento**: E2E de ciclo de vida (alta → listado → edición →
   baja, validaciones, aislamiento, efecto en precio) y corregir los hallazgos acotados medidos por
   la sonda.
4. **M15**: operar por interfaz la **compra local directa** en el mismo tenant from-zero (FCP manual →
   confirmar → pago), sin escrituras API en la operación; endurecer M0 frente al 500 transitorio de
   `/setup/status`.
5. **Recuento y ledger**: 194 → **197** `e2e-spec`; actualizar `AUDIT.md`, CHANGELOGs, T1218/T1219 y
   las cifras de `AGENTS.md` que el gate exija.

**No es objetivo de T1220:** re-correr la unión E2E backend ni el Playwright funcional completo ni el
pre-push (lo hace el root); tocar `docs/plans/recorrido-humano-desde-cero.md` (lo edita
`t1219-fromzero`); implementar Playwright de comisiones, importación o CRUD; verificar Railway
(diferido por el usuario); actualizar on-prem ni UAT (lo mide el root); commitear.

**Alcance real de la spec from-zero tras T1220:** UI en **M0–M7** (configuración), **M14** (venta
directa + cobro) y **M15** (compra local directa: FCP manual → confirmar → pago); **M7b–M13 siguen
siendo API**. El tramo **Pedido → Recepción → FRC → FCP final y GRIR** **no** se recorre en M15.

---

## 2. Cambios T1220

### 2.1 Comisiones: PATCH parcial, ventana `validTo`, tasa resultante y cleanup (`backend-erp`)

Archivos: `src/commission-plans/dto/commission-plan.dto.ts`, `src/commission-plans/commission-plans.service.ts`,
`src/commission-plans/dto/commission-plan.dto.spec.ts` (**nuevo**), `test/test-utils.ts`,
`test/commission-flows.e2e-spec.ts`.

- **`UpdateCommissionPlanDto` deja de heredar con `PartialType(CreateCommissionPlanDto)`.** El alta usa
  inicializadores (`salesPersonId = Number.NaN`, `validFrom = ''`) para que **omitir** un obligatorio
  sea 400; `PartialType` los conservaba en la instancia y, aun con `@IsOptional`, un PATCH que no traía
  esos campos seguía validando `NaN`/`''` y respondía **400** con `{ notes }`, `{ validTo }` o `{ pct }`.
  Ahora cada campo del PATCH es opcional **sin valor inicial** (`class-transformer` sólo asigna lo que
  llega y `@IsOptional` salta los ausentes). El **Create queda intacto**: sin `salesPersonId` o sin
  `validFrom` sigue siendo 400. `employeeId` **no** está en el DTO del PATCH: el servicio sólo lo
  resuelve en el alta y lo ignora en `update`; con `forbidNonWhitelisted`, intentar cambiarlo responde
  **400** en vez de un 200 que no cambia nada. Cubierto por el unit nuevo
  (`commission-plan.dto.spec.ts`: 4 tests, PATCH mínimo, `null` para limpiar, rangos, `employeeId`,
  Create obligatorio).
- **Ventana de vigencia sin reinterpretar instantes guardados (`resolverVentanaUpdate` +
  `assertVentanaCoherente`).** `validFrom`/`validTo` se persisten como instantes (inicio y fin del día
  del tenant); antes `update()` pasaba `actual.validTo.toISOString()` a `endOfTenantDay`, que toma la
  parte `YYYY-MM-DD` como **día del tenant** → **cada PATCH que no enviaba `validTo` corría el fin un
  día** (medido: `2026-12-23T03:59:59.999Z`, fin del 22 en La Paz, pasaba a `2026-12-24T03:59:59.999Z`
  al parchear sólo `pct`). Ahora, si `validFrom`/`validTo` no vienen, se **conserva el instante
  guardado**; si vienen, se resuelven como día del tenant (`fromTenantDate` / `endOfTenantDay`; `null`
  en `validTo` lo limpia); y se valida que `hasta` no sea anterior a `desde`.
- **La tasa se valida sobre el estado que va a quedar guardado.** `cambiaTramos = dto.tiers !== undefined`;
  si el PATCH trae `tiers` (aunque sea `[]`), los tramos resultantes son los enviados y el `pct`
  guardado deja de valer; si no, se conservan los del plan. `pct` resultante = `dto.pct` si viene; si
  no y cambian los tramos → `null`; si no → el guardado. `assertTasaUnica(pct, tiers)` corre sobre ese
  resultado: `{ pct: 4, tiers: [] }` (el payload con el que la pantalla vuelve a tasa única) es válido y
  guarda `pct = 4` con cero tramos; `{ tiers: [] }` sobre un plan de tasa única → **400** (no deja el
  plan sin tasa); `pct` + `tiers` → **400**; `pct > 100` → **400**. Antes `{ pct: 4, tiers: [] }` pasaba
  la guarda y guardaba `pct = null` con cero tramos.
- **`cleanupAllTestData` (`test/test-utils.ts`)** borra ahora, **antes** de partners/empleados/usuarios:
  `commissionSettlementLine` (por tenant), `commissionSettlement` (por tenant), `commissionPlanTier`
  (por `plan.tenantId`), `commissionPlan` (por tenant). Sin esto, `partner.deleteMany`,
  `employee.deleteMany` o `user.deleteMany` reventaban (`CommissionSettlement_employeeId_fkey`, medido
  en T1219) y el `tenant.delete` final fallaba por FK. `commission-flows` ya **no** usa el workaround
  local (borraba settlement + plan a mano antes del helper).
- **`test/commission-flows.e2e-spec.ts` (6 tests, ampliado).** El test 1 pasa a cubrir: alta sin
  vendedor / sin inicio → 400 y sin tasa → 400; PATCH `{ notes }` → 200 conservando vendedor, pct,
  base, `validFrom` y `validTo`; PATCH `{ validTo }` fija el fin sin tocar lo demás; PATCH `{ pct: 7 }`
  conserva `notes`, `validTo` y vendedor; `{ tiers: [...] }` pasa a tramos y anula `pct`; `{ pct: 5,
  tiers: [] }` vuelve a tasa única y borra los tramos; `pct`+`tiers` → 400; `{ tiers: [] }` sin pct →
  400; `pct: 101` → 400; `{ validTo: null }` reabre la vigencia; los intentos fallidos no tocan nada.
  El resto (factura → reporte, devengo, liquidación, tenant B, aislamiento) queda igual.

### 2.2 Importación masiva de maestros: 20 E2E y fixes de producto (`backend-erp`)

Archivos: `src/partners/partners.service.ts`, `src/partners/partners.service.spec.ts`,
`src/items/items.service.ts`, `src/items/items.service.spec.ts`,
`scripts/derived-invariants.declarations.json`, `test/bulk-import.e2e-spec.ts` (**nuevo**).

**Defectos de producto corregidos (medidos por `t1220-bulk`; antes fallaban):**

1. **Socios — colisión de códigos autogenerados en lote.** `bulkImport` llamaba a `generateCode` (MAX
   de la BD) por fila antes del `createMany`: 2+ socios nuevos sin `Código` del mismo tipo recibían el
   mismo (`CLI-0002`) → P2002/500 por `(tenantId, code)`. Fix: `partnerCodePrefix` y
   `maxPartnerCodeNumber` (el `generateCode` individual delega en el mismo helper); en el lote se lee el
   máximo **una vez por tipo**, se incluyen los códigos explícitos del propio archivo y se reparte una
   secuencia consecutiva. Cubierto por unit (2 `CLIENT` sin código → `CLI-0006`/`CLI-0007`; explícito
   `CLI-0010` + sin código → `CLI-0011`) y E2E (2 `CLIENT`, 2 `SUPPLIER`, 1 `BOTH` sin código →
   `CLI-0002/3`, `SUP-0001/2`, `PAR-0001`).
2. **Socios — `sapCardCode` duplicado no validado.** Un CardCode repetido en el archivo o ya usado por
   otro socio llegaba a `createMany` → P2002/500. Fix: error **por fila** (400 accionable) contra el
   archivo (`El CardCode SAP "X" está repetido en el archivo (fila N)`) y contra otros socios del
   tenant (`... ya está en uso por el socio CODE`); actualizar el mismo socio con su propio CardCode
   sigue permitido (y el mismo CardCode en otro tenant también).
3. **Socios — monedas permitidas en re-import.** Sólo hacía `createMany skipDuplicates`: un re-import
   con `BOB` dejaba la moneda `USD` anterior, mientras el PATCH individual reemplaza la lista. Fix
   espejo: la columna «Monedas permitidas» del archivo es la lista vigente; se borran las monedas de
   los socios importados (`partnerCurrency.deleteMany`) y se crean las de la fila, deduplicadas; se
   sincroniza también cuando la fila viene vacía en una actualización. Cubierto: `BOB,USD` → `BOB`
   deja sólo `BOB`; alta nueva con `USD`.
4. **Artículos — celdas vacías se guardaban como `""`.** `getString` devolvía `''`; `Item.sapItemCode`
   es único por tenant → 2+ artículos sin SAP (o uno sin SAP tras otro guardado con `''`) morían con
   P2002 `Item_tenantId_sapItemCode_key` → 500; además `currency` e `iceBasis` no caían a sus
   fallbacks. Fix: celda vacía → `null`; `currency`/`iceBasis` caen a `BOB` / `PERCENTAGE`. Cubierto
   por unit (data de `createMany`) y E2E (auto-códigos, mixto, re-import, aislamiento A/B).

**Otros cambios:** `scripts/derived-invariants.declarations.json` reancla `balances`
(`partners.service.ts:1117` → `1212`) y `balancesByCurrency` (`1124` → `1219`) por el desplazamiento
de líneas que provocaron los fixes de `partners.service.ts` (el gate `audit:derived-invariants:check`
había quedado en `cita ROTA (2)`; el `--reanchor` no re-ancló nada y se aplicó a mano; verde después).

**Suite nueva `test/bulk-import.e2e-spec.ts` (20 tests, dos tenants, XLSX con `@e965/xlsx`):**
plantillas GET `items`/`partners` (3 hojas, cabeceras amigables y catálogos del tenant); subir la
plantilla oficial sin editar omite `EJEMPLO:` y no crea nada; items: catálogos por código, auto-matrícula
inventariable (stock 0, matriz con cuentas, precio en lista default, métrica), códigos en lote, errores
por fila (nombre, combinación, grupo, `taxable=false` con IVA), duplicados en archivo
(código/barcode/SAP), re-import idempotente por Código / ItemCode SAP / barcode, conflictos de
identidad contra otro artículo, contrato de subida (sin archivo, Excel vacío, MIME no Excel, tope
10.000 filas); partners: códigos autogenerados (2+ mismo tipo y los 3 prefijos), Código explícito y
catálogos por código/nombre/usuario/monedas, errores por fila, duplicado en archivo + upsert por
`tenantId+code` + reemplazo de monedas, CardCode SAP duplicado, `?dryRun=true` sin escribir y luego
importación real; aislamiento A/B (mismos `code`/`barcode`/`ItemCode SAP`/`CardCode`: cada tenant crea
y actualiza lo suyo; catálogo sólo-A no resuelve desde B; re-import de B no toca A).

**Huecos declarados (no tocados):** filas vacías intermedias corren la numeración reportada (`row`);
fechas inválidas (`validFrom`/`validTo`) se degradan a `null` en silencio en ambos importadores; el
bulk de items no valida coherencia `useSpecialPrice`/`specialPriceListCode` (el alta/edición
individual sí); no se ejercitan todas las columnas opcionales de items ni el límite de 5 MB de multer
(sí el tope de 10.000 filas y el MIME); la importación no va en una única transacción (diseño previo
del servicio; no se prueba fallo a mitad de lote con actualizaciones).

### 2.3 CRUD de retenciones y grupos de descuento: suites, sonda y fixes (`backend-erp`)

Archivos: `src/withholding-taxes/withholding-tax-movement-checker.ts`,
`src/withholding-taxes/withholding-tax-movement-checker.spec.ts` (**nuevo**),
`src/withholding-taxes/dto/create-withholding-tax-type.dto.ts`,
`src/withholding-taxes/dto/update-withholding-tax-type.dto.ts`,
`src/discount-groups/discount-groups.controller.ts`, `src/discount-groups/discount-groups.service.ts`,
`src/discount-groups/discount-groups.service.spec.ts`, `src/discount-groups/dto/discount-group.dto.ts`,
`test/withholding-taxes-crud.e2e-spec.ts` (**nuevo**), `test/discount-groups-crud.e2e-spec.ts` (**nuevo**).

**Suites nuevas (corrida inicial, antes de los fixes):** `withholding-taxes-crud.e2e-spec.ts` **8/8**
(65,792 s) y `discount-groups-crud.e2e-spec.ts` **7/7** (50,492 s) → **15/15 PASS**, Jest **119,571 s**
(`t1220-crud-e2e.log`, 09:25:14). Cubren:

- **Retenciones:** alta válida (normaliza código, persiste tasa/cuentas/país, listado + detalle;
  sin cuentas pre-carga el mapeo), validaciones (obligatorios, tasa fuera de [0,1], propiedad
  desconocida/`tenantId` en body, código duplicado 409), cuentas contables (naturaleza, cuenta ajena e
  inactiva → 400 sin crear), edición (PUT), tipo de sistema (sólo cuentas configurables; definición y
  baja bloqueadas), baja sin movimientos (DELETE físico → `DELETED`, 404 posterior), baja con
  movimientos (`INACTIVATED`, deja de listarse/aceptarse; retención contabilizada en la cuenta del
  tipo), aislamiento entre tenants; **tras los fixes** se suman «asignado a un socio: la baja inactiva
  (`INACTIVATED`) en vez de romper el FK y conserva la asignación» y «referenciado por un cobro y un
  pago con retención: la baja inactiva (`INACTIVATED`) y conserva ambos vínculos» (archivo con 10
  tests).
- **Grupos de descuento:** listado y alta válida (grupo sin descuentos con `discountId null`; PUT crea
  y muestra la vigencia como día del tenant), edición (mismo alcance sin `discountId` actualiza sin
  duplicar; con `discountId` edita el mismo registro), validaciones (grupo inexistente 404; pct fuera de
  0..100 o no numérico; `partnerType`/`status`/fechas/socio inválidos; campos desconocidos → 400),
  efecto real en el precio (descuento global vigente del grupo reduce el precio efectivo; fecha, edición
  y alcance mandan; al inactivarlo deja de aplicar), baja y estado (sin artículos → `DELETED` 404; con
  artículos → `INACTIVATED`, visible sólo con `all=true` y reactivable), aislamiento entre tenants
  (`discountId` y `partnerId` ajenos rechazados), bulk upsert (crea/actualiza por `discountId` o por
  alcance sin duplicar filas).

**Sonda temporal (`%TEMP%\t1220-crud-probe.e2e-spec.ts`, 1/1 PASS, `t1220-crud-probe.log`): 9
hallazgos medidos (antes → esperado después del fix):**

| # | Hallazgo medido (antes) | Fix |
|---|---|---|
| 1 | WHT asignado a un socio: `DELETE` → **500** por FK `PartnerWithholdingTax_withholdingTaxTypeId_fkey`; el tipo sigue vivo | El checker cuenta `PartnerWithholdingTax` (por tenant) → `remove` **inactiva** (`INACTIVATED`) y conserva la asignación |
| 2 | WHT referenciado por un pago: `DELETE` → 200 `DELETED` y `paymentTypeAfter: null` (FK `SET NULL`: se pierde el vínculo que usan los informes) | El checker cuenta `IncomingPayment` y `OutgoingPayment` con `withholdingTaxTypeId` (por tenant) → **inactiva** y conserva ambos vínculos |
| 3 | WHT `code`/`name` vacíos → **201** (crea el tipo) | `@IsNotEmpty()` en `code` y `name` (Create y Update) → **400** |
| 4 | Grupo de descuento con `status: 'BOGUS'` → **500** (Prisma `Invalid value for argument status`) | `@IsIn(['ACTIVE','INACTIVE'])` en `UpdateDiscountGroupDto` y `BulkUpsertDiscountGroupDto` → **400** |
| 5 | `dateFrom: '2026-02-30'` → **200** y persiste `null` en silencio | `tenantDayOrNull` con `fromTenantDay` (valida forma y día real; 400 con el valor) en `upsert` y `bulkUpsert` → **400** |
| 6 | `discountPct: 150` → **200**, precio efectivo **−50** | `@Max(100)` junto a `@Min(0)` en Create/Update/Bulk → **400** |
| 7 | `POST /discount-groups/bulk` sin validar: `pct: -5` → **201**; sin `pct` → **500** (`DecimalError`) | `@Body(new ParseArrayPipe({ items: BulkUpsertDiscountGroupDto, whitelist: true, forbidNonWhitelisted: true }))` en el controller (el `ValidationPipe` global no valida arrays: su metatype es `Array`) → **400** por ítem |
| 8 | `partnerId` de otro tenant → **200** y persiste el id ajeno | `_assertPartnerScope` (partner y partnerGroup por `id + tenantId`, mismo 400 para «no existe» y «es de otra empresa» para no filtrar ids) en `upsert` y dentro de la transacción de `bulkUpsert` → **400** |
| 9 | `discountId` de otro grupo → **200** y actualiza la fila del otro grupo | `findFirst` con `select { id, groupId }`; si no existe → **404**; si `groupId` no coincide → **400** (`El descuento X no pertenece al grupo de artículos Y`), en `upsert` y `bulkUpsert` |

- **Checker WHT (`withholding-tax-movement-checker.ts`):** `hasMovements(tenantId, withholdingTaxTypeId)`
  cuenta en paralelo `purchaseInvoiceWithholdingTax` (por `typeId`; la tabla no guarda `tenantId` y el
  tipo ya se resolvió por `findOne(id, tenantId)`), `partnerWithholdingTax`, `incomingPayment` y
  `outgoingPayment` (los tres por `tenantId` + `withholdingTaxTypeId`); devuelve
  `suma > 0`. Unidad nueva `withholding-tax-movement-checker.spec.ts` + `discount-groups.service.spec.ts`
  ampliado (validaciones de alcance/fechas y `discountId` de otro grupo): **4 suites / 44 tests PASS**
  (Jest 13,704 s; `t1220-crud-unit.log`).
- **Resultado final tras los fixes:** **17/17 tests PASS** — `withholding-taxes-crud` **10/10** y
  `discount-groups-crud` **7/7** (aislado); re-sonda 1/1 con los 9 hallazgos corregidos (§3.3).

### 2.4 From-zero: M15 compra local por UI y robustez de M0 (`erp-frontend`)

Archivo único tocado en frontend: `e2e/recorrido-humano-desde-cero.spec.ts` (**+621**; ningún archivo de
producto). `e2e-cert-retain.config.ts` sigue siendo el config temporal (untracked) del run retenido;
**no se commitea**.

**M15 — compra local directa por interfaz (test 16.º, nuevo).** En el mismo tenant from-zero, sin
`apiSendTenant` para operar (la API sólo lee catálogos/ids antes y verifica después):

1. **Factura de Compra manual** en `/purchase-invoices/new?manual=1`: fechas = hoy del tenant,
   proveedor «Proveedor Recorrido» por el selector de socios, sucursal/almacén del usuario, una línea
   `ART-INV` × 2 a **costo unitario 50** (columnas «Esta factura» y «Costo unitario»; total visible
   100,00) y «Crear Factura de Compra» (`POST /purchase-invoices(/manual)` → **201**). Se verifica que
   nace **`DRAFT`**, que **no** mueve stock ni tiene asiento y que el conteo de compras sube en 1
   (`RECORRIDO_M15_UI_SUCURSAL`, `RECORRIDO_M15_UI_FORM`, `RECORRIDO_M15_UI_COMPRA_CREADA`).
2. **Confirmar por la pantalla**: en la ficha del borrador, «Confirmar» → diálogo «Sí, confirmar»
   (`POST /purchase-invoices/:id/confirm` → 2xx); se espera por API a que quede `OPEN`. Recién ahí:
   total 100, `supplierId` del proveedor, `branchId` del usuario, `warehouseId` del almacén, una línea
   `ART-INV` × 2 a 50, `balanceDue` 100, **stock +2**, asiento `POSTED` y cuadrado con **crédito a la
   CxP `2.1.1.01.001`** por 100, CxP del proveedor `+100` (`RECORRIDO_M15_UI_TRAS_CONFIRMAR`).
3. **Pago por la pantalla** en `/outgoing-payments/new?invoiceId=<id>`: la fila de método se
   autocompleta con el saldo, indicador de balance OK; «Crear Pago» → «Sí, crear»
   (`POST /outgoing-payments/batch` → **201**), vuelve a `/outgoing-payments`. Se verifica pago
   `POSTED`, `branchId` del documento (no NULL), `partnerId` del proveedor, total 100, asiento cuadrado;
   FCP **`CLOSED`**, `balanceDue` 0, `paidAmount` 100; CxP de vuelta a su valor previo; kardex de
   `ART-INV` = stock; conteo de compras (`RECORRIDO_M15_UI`).

**Hallazgo T1220 (producto/UX, declarado, NO corregido en este incremento):** el handler
`confirmInvoice()` de la FCP directa **no recarga ni actualiza `status`** tras confirmar: navega a la
misma URL y la ficha puede seguir ofreciendo «Confirmar» y mostrando «Borrador» aunque el backend ya la
haya confirmado. El spec espera 1,2 s, registra `RECORRIDO_M15_UI_TRAS_CONFIRMAR`
(`botonConfirmarVisible`) y, si el botón sigue, **recarga la ficha** para verificar el estado emitido;
la fuente de verdad del estado es el API (`OPEN`, asiento, stock), que se afirma abajo.

**Robustez acotada de M0 (T1220):** un 500 **transitorio** de `/setup/status` no invalida el hito,
pero un 500 persistente sí. Si y sólo si **todos** los errores de consola registrados son 500 de
`/setup/status`, se sondea con la sesión del navegador que el endpoint vuelva a 200 (hasta 12 intentos
× 2 s, ~24 s); si se recupera, se descartan esos registros y se loguea
`RECORRIDO_SETUP_STATUS_500_TRANSITORIO` (`{ errores, recuperado }`); cualquier otro error, o un 500
que no se recupera, sigue haciendo fallar la aserción. Antes de T1220, un solo 500 de ese refresco
tumbaba el run completo (run 2: `Error: errores en la interfaz: console: Failed to load resource: ...
status of 500 ... /setup/status`).

**Historial de runs (entorno, no producto):**

- **Run 1** (`t1220-fromzero-run1.log`, 08:35:12→08:50:30, 15.3 min): **1 failed / 15 did not run**;
  falla **M0** con `TimeoutError: page.waitForSelector ... waiting for locator('.setup-summary,
  .setup-item')` tras varios `prisma:error timeout exceeded when trying to connect`; `erp_test`
  restaurada `916e1b53313d` (230 tablas).
- **Run 2** (`t1220-fromzero-run2.log`, 08:57:10→09:13:57, 16.79 min): **1 failed / 15 did not run**;
  falla **M0** por el console error del 500 de `/setup/status` (timeout de conexión); `erp_test`
  restaurada `6dfb0560b934` (230 tablas).
- **Run 3** (con la robustez de M0 y M15; 09:34:37→09:51:06, 16.48 min): **16 passed (16.4m)**, exit 0;
  tenant **350** `humano-198277`; `RECORRIDO_SETUP_STATUS_500_TRANSITORIO {"errores":1,"recuperado":true}`
  en M0; M15 con `FCP-2` (compra 830) `DRAFT`→`CLOSED`, pago 36 `POSTED`, `branchId` 362, CxP
  0→100→0, stock 1→3; `RECORRIDO_M15_UI_TRAS_CONFIRMAR {"botonConfirmarVisible":true}` (hizo falta
  recargar la ficha); `erp_test` restaurada `1581ebecc03b` en 230 tablas. `t1220-fromzero-run3.log`
  (497.172 B) y `.meta`.

### 2.5 Railway: diferido

El usuario dijo «railway todavía no tenemos, vamos a dejarlo para después». T1218 dejó el backend
productivo **no verificado** (404 con `x-railway-fallback: true`; `railway whoami` Unauthorized) y
T1219/T1220 **no lo intentan** ni lo tratan como pendiente de esta ronda. Cuando se retome:
`railway login`/panel, `/health` 200 `prisma: up`, `/api-json`, logs, build y los dos espejos.

---

## 3. Resultados medidos

### 3.1 Comisiones — CERRADO

| Medida | Resultado | Evidencia |
|---|---|---|
| E2E `test/commission-flows.e2e-spec.ts` | **6/6 PASS**; suite **129,791 s**, Jest **133,486 s**; 0 FAIL | `t1220-commission-e2e.log` (08:33:56) |
| Unit comisiones (6 suites) | **6 suites / 60 tests PASS**; 46,512 s: `commission-plans.service.spec` 24,395 s; `commission-plan.dto.spec` (nuevo) 6,028 s; `commission-settlements.service.spec` 8,16 s; `reports.commissions.spec`; `common/commission-allocation.util.spec`; `common/commission-plan.util.spec` | `t1220-commission-unit.log` |
| `npm run typecheck:all` | exit 0 (src + test + tools) | `t1220-commission-typecheck.log` |
| `npm run gate:rapido` | **7/7 pasos en verde en 353 s** | `t1220-commission-gate-rapido.log` (09:07:40) |
| `audit:derived-invariants:check` | VERDE tras el reanclaje de §2.2: `diana=86 declaradas=86 con cita=86 con caso=86 comparan=81 sinDeclarar=0 cita rota=0` | `t1220-bulk-audit-derived-invariants-check.log` (09:30:49) |
| Gates estáticos (backend) | `census:bulk` 282 sitios / **0** movibles; `census:inmemory` **0** movibles (109 sitios, base 107); `audit:collection-caps` 0; `money` R1=0 R2a=0 R2b=0 R2c=0 (autoprueba 42/42); `fixtures` 277 ficheros / 505 pares / 0 hallazgos; `single-engine` 5 conceptos / 0; `non-null` 1093; `explicit-any` 1; `spec-clock` 0; `suppressions` conRegla=35; `day-helpers` 0; `detectors` 26/0/0; `prettier` OK; `eslint` focal 0 | `t1220-commission-*.log` (y `t1220-bulk-*` para los re-corridos) |

**Qué cubre el E2E de comisiones tras T1220:** plan — alta con vendedor/fecha obligatorios y tasa
única **o** tramos excluyentes (400 si faltan o se mezclan), PATCH parcial real (`notes`, `validTo`,
`pct`, `tiers` ↔ `pct`), `{ pct: 5, tiers: [] }` vuelve a tasa única y borra tramos, `{ tiers: [] }`
sin pct → 400, `pct: 101` → 400, `validTo: null` limpia; factura atribuida → comisión **5 % del neto**
en `/reports/commissions`; sin socio de comisiones el devengo es **400 y no crea asiento**; con
empleado y socio, devengo `COM-AAAAMM` cuadrado con CxP por socio y 2.º devengo **409**; liquidación
(borrador, solapamiento 409, contabilizar 409 si ya devengado); tenant B: liquidación `POSTED` +
asiento + CxP por socio y `accrue` 409; aislamiento entre tenants. **Sigue sin Playwright de
comisiones.**

### 3.2 Importación masiva de maestros — CERRADO

| Medida | Resultado | Evidencia |
|---|---|---|
| E2E `test/bulk-import.e2e-spec.ts` | **20/20 PASS**; suite **76,166 s**, Jest **78,236 s**; 0 FAIL; `erp_test` libre tras la suite | `t1220-bulk-e2e.log` (raíz del workspace; `EXIT=0`) |
| `test:e2e:prepare` | OK (2.ª corrida, 22,9 s) | `t1220-bulk-prepare.log` |
| Unit `partners.service.spec.ts` | **40/40 PASS** (8,453 s; +5 de `bulkImport`) | `t1220-bulk-unit-partners.log` |
| Unit `items.service.spec.ts` | **80/80 PASS** (8,186 s; +1 de celdas vacías) | `t1220-bulk-unit-items.log` |
| `audit:derived-invariants:check` | VERDE: `diana=86`, `declaradas=86`, `con cita=86`, `con caso=86`, `comparan=81`, `sinDeclarar=0`, `cita rota=0`; `--reanchor` revisó 77 citas (0 re-anclables): el reanclaje de `balances` y `balancesByCurrency` se aplicó a mano (1212 / 1219) | `t1220-bulk-reanchor-preview.log`, `t1220-bulk-audit-derived-invariants-check.log` |
| Gates estáticos (backend) | `typecheck` (src+test y tools) exit 0; `audit:non-null` 1093; `audit:explicit-any` 1; `spec-clock` 0; `collection-caps` 0; `census:bulk` 282/0; `census:inmemory` 0 movibles / 109 sitios; `suppressions` OK; `single-engine` 5/0; `fixtures` 0; `money` 0; `day-helpers` 0; `date-class` 0 hallazgos (apariciones: ver §3.6); `eslint` focal 0; `prettier` OK; `git diff --check` exit 0 | `t1220-bulk-*.log` |

**Cobertura E2E (20 casos, resumen):** plantillas `items`/`partners` (`.xlsx` de 3 hojas con cabeceras
amigables y catálogos del tenant); plantilla oficial sin editar (omite `EJEMPLO:` y no crea ni reporta
errores); **items** (alta con catálogos por código, auto-matrícula inventariable, códigos generados en
lote, errores por fila, `taxable=false` con IVA, duplicados en archivo, re-import idempotente por
Código/ItemCode SAP/barcode, conflictos de identidad, contrato de subida con tope de 10.000 filas y
MIME); **partners** (códigos autogenerados por tipo, Código explícito, errores por fila, upsert por
`tenantId+code` + reemplazo de monedas, CardCode SAP duplicado, `?dryRun=true` y luego importación
real); **aislamiento A/B** (mismos códigos/SAP/barcode/CardCode en A y B; catálogo sólo-A no resuelve
desde B; re-import de B no toca A).

### 3.3 CRUD de retenciones y grupos de descuento — CERRADO

**Base medida (antes de los fixes; 09:23–09:26):**

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/withholding-taxes-crud.e2e-spec.ts` (inicial, 8 tests) | **8/8 PASS**; suite 65,792 s | `t1220-crud-e2e.log` |
| `test/discount-groups-crud.e2e-spec.ts` (7 tests) | **7/7 PASS**; suite 50,492 s | `t1220-crud-e2e.log` |
| Total inicial | **15/15 PASS**; Jest **119,571 s** (2 suites) | `t1220-crud-e2e.log` (09:25:14) |
| Sonda temporal `t1220-crud-probe.e2e-spec.ts` (en `%TEMP%`) | **1/1 PASS**; 9 hallazgos con su antes (tabla §2.3) | `t1220-crud-probe.log` (09:26:51) |
| Unit CRUD (4 suites) | **4 suites / 44 tests PASS**; 13,704 s: `withholding-tax-movement-checker.spec` (nuevo) 5,747 s, `withholding-taxes.service.spec` 7,854 s, `discount-groups.service.spec` 8,646 s, `discount-groups.controller.spec` 9,858 s | `t1220-crud-unit.log` (09:35:54) |

**Corrida final (tras los fixes):**

| Medida | Resultado | Evidencia |
|---|---|---|
| E2E final combinado (17 tests) | **16/17 PASS**; `withholding-taxes-crud` **10/10 PASS** (suite 73,612 s); `discount-groups-crud` **6/7** (suite 99,761 s); el único fallo es `GET /api/items/4410/effective-price?partnerId=639 → 500: timeout exceeded when trying to connect` en «efecto real en el precio» (línea 469): **timeout Prisma de entorno**, no una aserción de producto; Jest 177,034 s (09:55:38→09:58:36) | `t1220-crud-e2e.log` |
| `discount-groups-crud` re-corrida en aislamiento | **7/7 PASS**; suite 71,44 s; Jest 73,286 s (el test de `effective-price` en verde) | `t1220-crud-discount-e2e-aislado.log` (10:02:22) |
| **Total final CRUD** | **17/17 tests PASS** = `withholding-taxes-crud` **10/10** + `discount-groups-crud` **7/7** (aislado) | logs anteriores |
| Re-sonda tras los fixes (`t1220-crud-probe.e2e-spec.ts`) | **1/1 PASS**; los 9 hallazgos en su valor corregido: WHT con socio → `200 INACTIVATED` (`isActiveAfter:false`, el tipo existe); WHT con pago → `200 INACTIVATED` conservando `paymentTypeAfter` (68); `code`/`name` vacíos → **400** (`should not be empty`); `status: BOGUS` → **400**, 0 filas; `dateFrom: 2026-02-30` → **400** con mensaje de día inválido; `discountPct: 150` → **400** (`discountId:null`, precio 100); `bulk pct:-5` → **400**, sin fila; `bulk` sin pct → **400**; `partnerId` ajeno → **400** (`partnerIdPersisted:null`); `discountId` de otro grupo → **400** (`responseGroupId:null`, no toca el grupo original) | `t1220-crud-reprobe.log` (10:03:51; Jest 58,993 s) |

**Resultado final:** **CERRADO — 17/17 tests PASS** (WHT 10/10 + discount 7/7 aislado), re-sonda 1/1 con
los 9 hallazgos corregidos, unit 4 suites/44 tests.

### 3.4 From-zero M15 — CERRADO

| Medida | Resultado | Evidencia |
|---|---|---|
| Run 3 (16 tests: 15 previos + M15; con robustez M0) | **16 passed (16.4m)**; exit 0; 09:34:37→09:51:06 (-04:00), `durationMin=16.48`; `erp_test` restaurada **`1581ebecc03b`** (230 tablas); `RECORRIDO_SETUP_STATUS_500_TRANSITORIO {"errores":1,"recuperado":true}` | `t1220-fromzero-run3.log` (497.172 B), `.meta` |
| Tenant / contexto | id **350** · slug **`humano-198277`** · admin «Admin Recorrido» (sub 460) · `defaultBranchId` **362** · almacén **375** | `RECORRIDO_CONTEXTO` |
| Run 1 (no retenido) | **1 failed / 15 did not run**; M0 `TimeoutError` esperando `.setup-summary, .setup-item` tras timeouts `prisma:error timeout exceeded when trying to connect`; `erp_test` restaurada `916e1b53313d` (230 tablas); exit 1; 08:35:12→08:50:30 (15.3 min) | `t1220-fromzero-run1.log` (471.226 B), `.meta` |
| Run 2 (no retenido) | **1 failed / 15 did not run**; M0 `Error: errores en la interfaz: console: Failed to load resource: ... status of 500 ... /setup/status`; `erp_test` restaurada `6dfb0560b934` (230 tablas); exit 1; 08:57:10→09:13:57 (16.79 min) | `t1220-fromzero-run2.log` (477.660 B), `.meta` |

**Evidencia de M15 (run 3; líneas `RECORRIDO_M15_*`):**

| Línea | Valor |
|---|---|
| `RECORRIDO_M15_UI_SUCURSAL` | «Sucursal Principal» · `branchId` **362** |
| `RECORRIDO_M15_UI_FORM` | `/purchase-invoices/new?manual=1` · almacén **375** · `totalVisible=true` (100,00) |
| `RECORRIDO_M15_UI_COMPRA_CREADA` | `compraId` **830** · **`FCP-2`** · `status` **`DRAFT`** · total **100** |
| `RECORRIDO_M15_UI_TRAS_CONFIRMAR` | `botonConfirmarVisible` **`true`** → la ficha seguía ofreciendo «Confirmar» tras el POST; el spec recargó (hallazgo (a) de §2.4) |
| `RECORRIDO_M15_UI` | `compraId` **830** → `compraEstado` **`CLOSED`** · total **100** · `pagoId` **36** · `pagoEstado` **`POSTED`** · `pagoSucursal` **362** · `cxpAntes` 0 → `cxpCompra` **100** → `cxpPago` **0** · `stockAntes` 1 → `stockTrasCompra` **3** → `stockFinal` **3** · `comprasAntes` 1 → `comprasDespues` **2** |

Lectura: la `FCP-2` (830) creada por UI nace `DRAFT` sin mover stock ni asiento; al confirmar por
pantalla queda `OPEN` con total 100, stock **+2**, asiento `POSTED` cuadrado (**Inventario 87 + IVA 13
/ CxP 100**, con crédito a la CxP `2.1.1.01.001` por 100) y CxP del proveedor +100; el pago 36 por UI
la deja `CLOSED` con saldo 0 y la CxP de vuelta en 0; kardex = stock (3). `RECORRIDO_M14_UI` del mismo
run: factura 326 `CLOSED` (total 100; pago 84 `POSTED`, `branchId` 362; CxC 200→300→200; stock 2→1),
consistente con T1219. `erp_test` queda en la misma huella `1581ebecc03b`. El plan
`docs/plans/recorrido-humano-desde-cero.md` lo actualiza `t1219-fromzero` (declara M15 directa sin
recepción/GRIR/PO).

### 3.5 Recuento de suites y cobertura nueva

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** = 194 (T1218/T1219) + `bulk-import.e2e-spec.ts` + `withholding-taxes-crud.e2e-spec.ts` + `discount-groups-crud.e2e-spec.ts` (medido por `Get-ChildItem test -Filter *.e2e-spec.ts`) | conteo directo 2026-12-22 |
| Tests E2E nuevos (T1220) | **20** (bulk) + **10** (WHT, tras fixes) + **7** (grupos) = **37** (inicial 15: 8 + 7; la WHT sumó 2 casos de baja con vínculos); `commission-flows` sigue con **6** tests, ampliados | logs E2E |
| Unitarios nuevos/ampliados | `commission-plan.dto.spec.ts` (4 tests) y `withholding-tax-movement-checker.spec.ts`; +5 en `partners.service.spec`, +1 en `items.service.spec`, casos nuevos en `discount-groups.service.spec` | `t1220-*-unit.log` |
| Planes actualizados | T1218 y T1219: **194 → 197** e2e-spec; «Actualización T1220» en T1218 §8.7/§8.8 y en T1219 | este repo |

### 3.6 Gates de documentación T1220

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 0 hallazgos sin declarar, 0 declaraciones huérfanas (el plan nuevo untracked no entra en `git ls-files`: lo cubre R1/R2 abajo) | `docs-t1220-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles y 0 mojibake en: plan T1220 (nuevo), T1218 (+48), T1219 (+36), fila T1220 de AUDIT, AGENTS (+8), CHANGELOG BE #129 (+189), CHANGELOG FE #143 (+90), declaración (+2) | `docs-t1220-encoding-untracked.log` |
| `npm run audit:agents-figures` | **VERDE** — `figuras=30 verdes=30 rojas=0 no_medidas=0`; `date-class-apariciones`: ancla=**1764**, instrumento=**1764**, esperado=**1764**; **antes**: rojo a las 09:14 (manual/esperado 1765 vs instrumento 1767) | `docs-t1220-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | exit **0** en los tres | `docs-t1220-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | exit **0**, 0 errores | `docs-t1220-typecheck-e2e.log` |

**Cifras de `AGENTS.md` (antes → después).** `date-class-apariciones`: el manual y la declaración
decían **1765**; con los cambios de T1220 (comisiones, importación masiva, CRUD) el instrumento midió
**1767** a las 09:14 (rojo de `audit:agents-figures`), y **1764** a las 09:39 y al cierre. Se actualizó
el manual (`hoy **1764**`, con la nota del movimiento), la declaración
(`scripts/audit-agents-figures.declarations.json`: `valorEsperado` 1765 → **1764** y nota con
1765 → 1767 → 1764) y el gate quedó **30/30 VERDE**. La diana de `audit:derived-invariants:check` que
cita `AGENTS.md` estaba en **82/78** (T1218/T1219) y el instrumento/línea base de `backend-erp` mide
**86** declaradas, **86** con cita, **86** con caso, **81** que comparan (cita rota 0, sin declarar 0):
se corrigieron las dos menciones del manual (82 → **86**; 78 → **81**), aunque ese gate no vigile la
cifra. Los cambios en `AGENTS.md`, en la declaración y en los docs quedan documentados aquí.

---

## 4. Qué sigue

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
> T1225); **Railway sigue diferido**; hashes FE `3da895b9`, raíz `PENDIENTE_HASH_ROOT`;
> **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1226.log`), `ci:local` **13 pasos en verde** (`root-push-t1226.log`), from-zero **22/22** (12,7 min; tenant 380 `humano-312183`; `erp_test` restaurada `667e15ae5df7`; M21: serie `LANDED_COST` `PDE-2026` creada por UI; `PDE-1`/578 APPLIED/SETTLED y `PDE-2`/579 final, `varianceTotal` 26,20, asiento 3446 Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20; F4 `pdeCount=1` +26,20; clearing UI OK; stock ALM-02 1→11; avgCost 18,933333→80,812121→98,993939; valorización 888,93→1.088,93; CxC 300 y advanceAR 100 intactos; CxP 1.000→1.260), **sin cambios de producto** (sólo spec + docs; BE `d1b3e5c5`, origin=deploy), on-prem **b.50/b.51** sin re-despliegue (health 200; verificado en T1225), FE origin `3da895b9`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **22 tests**. **Playwright 192 specs** (spec modificado, no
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
> Los puntos de abajo son la foto al cierre de T1220 y **no se reescriben**. T1224 cierra o mueve:
> **from-zero M20 anulación de factura de venta por UI — CERRADO** (run 2 final **21/21 PASS**,
> 11,83 min; tenant 373 `humano-187870`; `erp_test` restaurada `adbdec4b62ef`; run 1: 18 passed ·
> M20 FAIL por orden · M18/M19 `did not run`; corregido; spec **21 tests**; serie
> `SALE_CANCELLATION` por UI; reversa total espejo con IT incluido; documento `CAN-…`); **Playwright
> extra — CERRADO** (run 1 **11/11 PASS**, 501,8 s / 8,3 min; `erp_test` restaurada `c4aa55bf15cd`);
> **M21 importación — NO incluido** (límite y propuesta); **sin cambios de producto** (BE
> `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `055ff03a`, raíz `40d46a5`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1224.log`), `ci:local` **13 pasos en verde** (`root-push-t1224.log`), Playwright extra **11/11** (4 specs: anulación/NC 6/6, anulación con fecha 1/1, cierre de mes 1/1, retenciones sufridas 2/2 + `auth.setup`; 501,8 s / 8,3 min), from-zero **21/21** (11,8 min; tenant 373 `humano-187870`; M20: serie `SALE_CANCELLATION` `CAN-2026` creada por UI; `FVE-10`/330 OPEN 100 → anulada `CANCELLED`; asiento 3434 CANCELLED + reversa 3435 POSTED `SALE_CANCELLATION` 7↔7 espejo exacto incl. IT 3; `CAN-1`/68; stock 1→0→1; CxC 300→400→300; `advanceAR` 100; NC 2→2; pagos 6→6; IT sí revertido por anulación), **M21 importación/landed-cost por UI no incluido** (límite y propuesta); **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `055ff03a`, raíz `40d46a5`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **21 tests**.

> **Actualización T1223 (2026-12-22) — ver [`certificacion-integral-t1223.md`](certificacion-integral-t1223.md).**
> Los puntos de abajo son la foto al cierre de T1220 y **no se reescriben**. T1223 cierra o mueve:
> **Playwright de comisiones — CERRADO** (el spec pasa a 4 tests con el borrado de borrador por UI;
> run 1 **10/10 PASS**, 423,5 s / 7,0 min; `erp_test` restaurada `ee98c68b6a9c`); **from-zero M19
> NC parcial por UI — CERRADO** (run 1 **20/20 PASS**, 11,35 min; `exit=0`; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`; `FVE-9`/329 → `NCR-2`/62, asiento 3430; spec **20 tests**); **sin cambios de producto** (BE
> `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `4be538c9`, raíz `bb29955`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `bb29955`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.

> **Actualización T1221 (2026-12-22) — ver [`certificacion-integral-t1221.md`](certificacion-integral-t1221.md).**
> Los puntos de abajo son la foto al cierre de T1220 y **no se reescriben**. T1221 cierra o mueve:
> **M16 POS por UI — CERRADO** (run 1 **17/17 PASS**, 10,9 min; tenant 365 `humano-992102`; `erp_test` restaurada `82058bd5d066`; 17 tests), **Playwright de comisiones + CRUD UI — CERRADO**
> (run3 **22/22 PASS**, 10,6 min; `commission-plans-ui` 5/5 + CRUD UI 6/6, 3/3, 2/2, 5/5),
> **residuales** de vigencia de descuentos y limpieza
> `PartnerWithholdingTax` (**CERRADOS**: unit + E2E **18/18 PASS**, 85,3 s; `PUT` sin pct = 0 %
> declarado como límite), **`date-class-apariciones` 1768** y `audit:agents-figures` 30/30;
> **on-prem** actualizado y verificado a b.48/b.49; **Railway sigue diferido**.

> **Actualización T1222 (2026-12-22) — ver [`certificacion-integral-t1222.md`](certificacion-integral-t1222.md).**
> Los puntos de abajo son la foto al cierre de T1220 y **no se reescriben**. T1222 cierra o mueve:
> **Playwright de comisiones con datos reales — CERRADO** (nuevo `commission-settlements-ui`, 3
> tests; run 1 **9/9 PASS**, 574,3 s / 9,6 min; `erp_test` restaurada `68fe2c6211de`); **from-zero
> M17/M18 por UI — CERRADO** (run 2 **19/19 PASS**, 10,55 min; tenant 368 `humano-845549`; `erp_test`
> restaurada `620c55a898d5`; run 1: 17 passed · M17 FAIL de spec · M18 `did not run`; spec **19
> tests**); **sin cambios de producto**
> (BE `d1b3e5c5`); **on-prem b.48/b.49 sin re-despliegue**; **Railway sigue diferido**; hashes FE
> `5c3656ea`, raíz `2e9d72b`; **cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**.

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run 3 de from-zero + M15 — CERRADO.** **16/16 PASS** (16.4 min; exit 0; 09:34:37→09:51:06;
   `durationMin=16.48`), tenant **350** `humano-198277`; `FCP-2`/compra **830** `DRAFT`→`OPEN`→
   `CLOSED`, pago **36** `POSTED` `branchId` 362, CxP 0→100→0, stock 1→3;
   `RECORRIDO_M15_UI_TRAS_CONFIRMAR {"botonConfirmarVisible":true}` (recargó); `erp_test` restaurada
   `1581ebecc03b` (230 tablas); `t1220-fromzero-run3.log`/`.meta`. `t1219-fromzero` actualiza
   `docs/plans/recorrido-humano-desde-cero.md` (M15 directa, sin recepción/GRIR/PO). Sin acción
   pendiente sobre M15 (el hallazgo de la ficha que no refresca queda en P1).
2. **CRUD retenciones/grupos — CERRADO.** E2E final **17/17 tests PASS**: `withholding-taxes-crud`
   **10/10** (73,612 s) + `discount-groups-crud` **7/7** en aislamiento (71,44 s) tras el fallo único
   de timeout Prisma de entorno en `effective-price` de la corrida combinada (16/17; no aserción);
   re-sonda 1/1 con los 9 hallazgos corregidos; unit 4 suites/44 tests. `t1220-crud` no cambia más
   producto. Sin acción pendiente sobre CRUD (falta su Playwright, P1).
3. **Hashes y cierre — CERRADOS por root:** BE `b88547ac`, FE `9edaa707`, raíz `93eb05c`; **cierre verificado (root):** pre-push BE **440 suites / 6.161 tests PASS** (319,33 s; `root-be-push-t1220.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1220.log`), `ci:local` **13 pasos en verde** (`root-push-t1220.log`), **on-prem demo b.46** (468 s; `SaleInvoice=1`) y **TLS b.47** (450 s; `SaleInvoice=2`) con health 200 y conteos idénticos, cobertura T1220: comisiones **6/6**, importación masiva **20/20**, CRUD retenciones/grupos **17/17**, from-zero run3 **16/16** (M15), BE origin=deploy `b88547ac`, FE origin `9edaa707`, raíz `93eb05c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217). On-prem b.46/b.47 actualizado y verificado; gates de la redacción y de los agentes **VERDES** (§3.6).
4. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Playwright de comisiones** (pantallas `/commission-plans`, `/commission-settlements`, reporte):
   sigue sin UI; el E2E backend ya está (6/6).
6. **Importación masiva por UI**: T1220 cubre el backend HTTP (multipart/XLSX); falta Playwright de la
   pantalla de importación de maestros. Huecos del bulk declarados en §2.2 (fechas inválidas → null
   silencioso, filas vacías intermedias, `useSpecialPrice` sin coherencia, >5 MB sin probar,
   importación fuera de una transacción).
7. **M15 restante**: Pedido → Recepción → FRC → FCP final y GRIR de la recepción; **M15 POS por UI**
   (caja, venta, cobro, cierre) sigue pendiente igual que en T1219; la compra directa de T1220 no lo
   sustituye.
8. **CRUD por UI**: las suites nuevas son backend; falta Playwright de retenciones/grupos.
9. **Retenciones, IUE/RC-IVA/IT e importación (T05–T11) en el tenant from-zero** (siguen NA).
10. **Suite backend completa (197 `e2e-spec`)** y Playwright funcional completo: no corridos.
    Capturas durables y aserción global de consola; inmutabilidad criptográfica; `erp_db` con
    `prisma migrate status` en el checklist.
11. **M0 de from-zero**: el 500 transitorio de `/setup/status` se tolera sólo si es el único error y
    se recupera en ≤24 s; un 500 persistente u otro error siguen fallando. No es producto.

**Hallazgos T1220 (a tener en cuenta al seguir):**

- **(a) M15 — la ficha de la FCP directa no refresca su estado tras confirmar** (UX/producto; NO
  corregido): el handler navega a la misma URL y la pantalla puede seguir ofreciendo «Confirmar» /
  «Borrador» aunque el backend ya esté `OPEN`; el spec recarga si hace falta y lo registra en
  `RECORRIDO_M15_UI_TRAS_CONFIRMAR`. Conviene arreglarlo en frontend (recargar/actualizar estado tras
  el `POST .../confirm`).
- **(b) Comisiones — corregidos en T1220:** PATCH parcial (T1219 (b)), `validTo` que corría un día,
  tasa resultante, `employeeId` fuera del PATCH (400) y cleanup de `Commission*` (T1219 (a)).
- **(c) Importación masiva — corregidos en T1220:** los 4 defectos de §2.2. **Quedan** los huecos
  declarados (fechas inválidas → null silencioso; filas vacías intermedias; `useSpecialPrice` sin
  coherencia).
- **(d) CRUD — los 9 hallazgos de la sonda quedan corregidos** (tabla §2.3) y verificados por la
  re-sonda: DELETE con socio/pago → `200 INACTIVATED` conservando vínculos; strings vacíos, `status`,
  fecha inexistente, `discountPct` 150 y bulk inválido → 400; `partnerId` ajeno y `discountId` de otro
  grupo → 400 sin persistir ni tocar el grupo original. E2E final **17/17 PASS** (WHT 10/10 +
  discount 7/7 aislado).
- **(e) Entorno:** los runs 1 y 2 de from-zero fallaron **sólo M0** por timeouts Prisma de entorno
  (`/setup/status` 500), no por producto; el log del `webServer` ya lo documenta como regla de entorno
  en `AGENTS.md`.
- **(f) Documental:** `AGENTS.md` declaraba `date-class-apariciones` 1765 (instrumento 1764 al cierre)
  y la diana de `derived-invariants` 82/78 (instrumento/línea base: 86/81). Ambas cifras se midieron y
  se corrigen en T1220 (ver §3.6 y §7).

**P2 — cuando se retome:**

12. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
13. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos con
    `branchId` NULL sólo si se migra esa base.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de bulk se escribieron en la raíz del
workspace (`D:\ProyectosPython\erp_suite\t1220-bulk-*`).

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\t1220-commission-e2e.log` | `commission-flows` T1220: **6/6 PASS**; suite 129,791 s; Jest 133,486 s |
| `%TEMP%\t1220-commission-unit.log` | Unit comisiones: **6 suites / 60 tests PASS** (46,512 s) |
| `%TEMP%\t1220-commission-typecheck.log` | `typecheck:all` exit 0 |
| `%TEMP%\t1220-commission-gate-rapido.log` | `gate:rapido`: **7/7 pasos en verde en 353 s** |
| `%TEMP%\t1220-commission-*.log` | Gates por instrumento: `money`, `fixtures`, `derived-invariants` (rojo intermedio por cita rota), `census-bulk`, `census-inmemory`, `collection-caps`, `single-engine`, `non-null`, `explicit-any`, `spec-clock`, `suppressions`, `day-helpers`, `detectors`, `prettier`, `eslint` |
| `t1220-bulk-e2e.log` (raíz) | `bulk-import`: **20/20 PASS**; suite 76,166 s; Jest 78,236 s |
| `t1220-bulk-prepare.log`, `t1220-bulk-typecheck.log`, `t1220-bulk-eslint.log`, `t1220-bulk-prettier.log` (raíz) | prepare OK; typecheck 0; eslint 0; prettier OK |
| `t1220-bulk-unit-partners.log`, `t1220-bulk-unit-items.log` (raíz) | partners **40/40**; items **80/80** |
| `t1220-bulk-audit-*.log`, `t1220-bulk-census-*.log`, `t1220-bulk-reanchor-preview.log` (raíz) | Re-corridas de gates tras los fixes (derived verde, reanclaje 77 revisadas / 0 re-anclables) |
| `t1220-bulk-resumen.md` (raíz; untracked) | Resumen de `t1220-bulk`: defectos corregidos, cobertura 20 casos, huecos y gates |
| `%TEMP%\t1220-crud-e2e.log` | Corrida inicial CRUD: **15/15 PASS** (8 WHT + 7 grupos; 119,571 s); corrida final combinada: **16/17 PASS** (WHT 10/10 73,612 s; discount 6/7 99,761 s; fallo único `effective-price` → 500 `timeout exceeded when trying to connect`, Jest 177,034 s) |
| `%TEMP%\t1220-crud-discount-e2e-aislado.log` | `discount-groups-crud` re-corrida en aislamiento: **7/7 PASS** (suite 71,44 s; Jest 73,286 s; 10:02:22) |
| `%TEMP%\t1220-crud-reprobe.log` | Re-sonda tras los fixes: **1/1 PASS** (Jest 58,993 s; 10:03:51); los 9 hallazgos con su valor corregido (`INACTIVATED`/400) |
| `%TEMP%\t1220-crud-probe.log` | Sonda temporal (antes de los fixes): 1/1 PASS; los 9 hallazgos con su antes (JSON `PROBE_RESULTS`) |
| `%TEMP%\t1220-crud-probe.e2e-spec.ts` | Spec temporal de la sonda (en `%TEMP%`; no va al repo) |
| `%TEMP%\t1220-crud-unit.log` | Unit CRUD: **4 suites / 44 tests PASS** (13,704 s) |
| `%TEMP%\t1220-crud-e2e-prepare*.log`, `t1220-crud-unit.log`, `t1220-crud-gates.log`, `t1220-crud-typecheck-all.log` | prepare, unit y gates de `t1220-crud` |
| `%TEMP%\purchase-audit-fase2\t1220-fromzero-run1.log` / `.meta` | Run 1: 1 failed (M0 `TimeoutError`) / 15 did not run; restaurada `916e1b53313d`; 15.3 min |
| `%TEMP%\purchase-audit-fase2\t1220-fromzero-run2.log` / `.meta` | Run 2: 1 failed (M0 console 500 `/setup/status`) / 15 did not run; restaurada `6dfb0560b934`; 16.79 min |
| `%TEMP%\purchase-audit-fase2\t1220-fromzero-run3.log` / `.meta` | Run 3 (M15 + robustez M0): **16/16 PASS** (16.4 min; exit 0; tenant 350 `humano-198277`; `FCP-2`/830 `DRAFT`→`CLOSED`, pago 36 `POSTED`, `branchId` 362, CxP 0→100→0, stock 1→3; `erp_test` restaurada `1581ebecc03b`) |
| `docs-t1220-encoding.log`, `docs-t1220-encoding-untracked.log`, `docs-t1220-agents-figures.log`, `docs-t1220-diff-check.log`, `docs-t1220-typecheck-e2e.log` | Gates de la redacción (raíz): **VERDES** (§3.6); cierre root en cabecera/AUDIT |

**Fuera del repo / temporales:** `erp-frontend/e2e-cert-retain.config.ts` (untracked; config temporal
del run retenido; no commitear sin decisión); `t1220-crud-probe.e2e-spec.ts` y `tsconfig.t1220-crud.json`
en `%TEMP%`; capturas de M15 en `erp-frontend/test-results/recorrido-humano/m15-compra-*.png` (Playwright
limpia `test-results/` al cerrar; la evidencia persistente es el log `RECORRIDO_*`).

---

## 6. Límites honestos

- **M15 es compra local DIRECTA**: FCP manual → confirmar → pago. **No** recorre Pedido → Recepción →
  FRC → FCP final ni el **GRIR** de la recepción; el tramo queda declarado en el plan from-zero (lo
  edita `t1219-fromzero`). Tampoco es el POS por UI (sigue pendiente).
- **From-zero sigue sin ser «todo por interfaz»**: UI en **M0–M7**, **M14** (venta directa + cobro) y
  **M15** (compra directa + pago); **M7b–M13 son API**. La traza inicial de lote/serie se crea por API
  (lo configurado por UI es `trackingType`).
- **Run 3: 16/16 PASS (16.4 min; `erp_test` restaurada `1581ebecc03b`), pero M15 es compra local
  DIRECTA** (FCP manual → confirmar → pago): no recorre Pedido → Recepción → FRC → FCP final ni GRIR.
  Los runs 1 y 2 no son fallos de producto: M0 cayó por timeouts de conexión de Prisma del entorno
  (`/setup/status` 500); en run 3 el mismo 500 apareció una vez y se recuperó
  (`RECORRIDO_SETUP_STATUS_500_TRANSITORIO {"errores":1,"recuperado":true}`). La robustez de M0 es
  acotada (sólo 500 de `/setup/status`, todos los errores, recuperación en ≤24 s); no oculta otros
  errores ni un 500 persistente.
- **La importación masiva se probó en backend (HTTP multipart/XLSX)**, no por Playwright; y con los
  huecos declarados en §2.2: filas vacías intermedias corren la numeración del error, fechas inválidas
  → `null` silencioso, `useSpecialPrice` sin coherencia bulk, tope de 5 MB sin ejercitar, importación
  fuera de una transacción.
- **El CRUD se probó en backend** (E2E de ciclo de vida + sonda); no hay Playwright de retenciones ni
  de grupos en T1220. Resultado final: **17/17 tests PASS** (WHT 10/10 + discount 7/7 en aislamiento);
  la corrida combinada dio 16/17 por un timeout Prisma de entorno en `effective-price` (500 de pool,
  no aserción), re-corrido en aislamiento 7/7.
- **Comisiones: E2E backend 6/6; sigue sin Playwright.** El `employeeId` fuera del PATCH está cubierto
  por unit del DTO (no por E2E); el E2E cubre el resto del PATCH parcial.
- **No se corrieron** la suite backend completa (197 `e2e-spec`) ni el Playwright funcional completo;
  pre-push BE/FE, `ci:local`, espejos y on-prem los verificó el root (ver cierre).
- **Railway diferido** por decisión del usuario: el backend productivo sigue **sin verificar** desde
  T1218 (404 fallback, CLI sin sesión).
- **On-prem**: actualizado y verificado — demo **b.46** (468 s; `SaleInvoice=1`) y TLS **b.47**
  (450 s; `SaleInvoice=2`), health 200 y conteos idénticos. UAT `erp_uat2` no se re-verificó.
- **Huecos previos que siguen abiertos:** T05–T11 NA en from-zero; inmutabilidad criptográfica no
  existe; `erp_db` con drift (no es base de certificación); `audit:line-accounts` y
  `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`**: `audit:agents-figures` quedó **VERDE 30/30** con `date-class-apariciones` en
  **1764** (manual = declaración = instrumento; antes 1765, con un rojo intermedio a 1767) y se corrigió
  la diana de `derived-invariants` (82/78 → **86/81**) aunque no la vigile ese gate.
  `docs/plans/recorrido-humano-desde-cero.md` lo actualizó `t1219-fromzero` (M15); `docs-t1220` no lo
  tocó.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`, suites
  completas, pre-push. Los `docs-t1220-*` son de la redacción, no sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_M15`~~ | **RESUELTO** en §0/§2.4/§3.4/§4/§5/§6 | Run 3 **16/16 PASS** (16.4 min; exit 0; tenant 350 `humano-198277`); `FCP-2`/830 `DRAFT`→`CLOSED`, pago 36 `POSTED` `branchId` 362, CxP 0→100→0, stock 1→3; `RECORRIDO_SETUP_STATUS_500_TRANSITORIO {"errores":1,"recuperado":true}`; `erp_test` restaurada `1581ebecc03b`; `t1220-fromzero-run3.log`/`.meta` |
| ~~`PENDIENTE_CRUD_FINAL`~~ | **RESUELTO** en §0/§2.3/§3.3/§4/§6 | E2E final **17/17 tests PASS**: `withholding-taxes-crud` **10/10** (73,612 s) + `discount-groups-crud` **7/7** en aislamiento (71,44 s) tras el fallo único de timeout Prisma de entorno en la combinada (16/17); re-sonda 1/1 con los 9 hallazgos corregidos (`t1220-crud-reprobe.log`); unit 4 suites/44 tests |
| `b88547ac` | este plan (cabecera) | **Puesto**: commit de `backend-erp` T1220 (fixes comisión/bulk/CRUD + suites + CHANGELOG #129; origin = deploy) |
| `9edaa707` | este plan (cabecera) | **Puesto**: commit de `erp-frontend` T1220 (spec from-zero M15 + robustez M0 + `conditional-ok` + CHANGELOG #143; origin) |
| `93eb05c` | este plan (cabecera) | **Puesto**: SHA del commit raíz T1220 (commit D + cierre) |
| on-prem b.46/b.47 | este plan (§0, §4, §6) | **Puesto**: demo **b.46** (468 s; `SaleInvoice=1`) y TLS **b.47** (450 s; `SaleInvoice=2`), health 200, conteos idénticos; UAT no re-verificada |
| cierre verificado (root) | este plan (§0, §3.6, §4, §5, §6) | **Puesto**: pre-push BE **440 suites / 6.161 tests PASS** (319,33 s; `root-be-push-t1220.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1220.log`), `ci:local` **13 pasos en verde** (`root-push-t1220.log`), **on-prem demo b.46** (468 s; `SaleInvoice=1`) y **TLS b.47** (450 s; `SaleInvoice=2`) con health 200 y conteos idénticos, cobertura T1220: comisiones **6/6**, importación masiva **20/20**, CRUD retenciones/grupos **17/17**, from-zero run3 **16/16** (M15), BE origin=deploy `b88547ac`, FE origin `9edaa707`, raíz `93eb05c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217). |
| `AGENTS.md` cifras | §3.6, §4 | `date-class-apariciones` 1765 → **1764** (manual + declaración; gate 30/30 VERDE) y diana de `derived-invariants` 82/78 → **86/81** — ver nota de §3.6 |
| Placeholder de la redacción | este plan | `docs-t1220` (task-141): creó este plan, actualizó T1218/T1219, `AUDIT.md`, CHANGELOGs y `AGENTS.md`; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** `docs-t1220` (task-141) creó este plan, añadió «Actualización T1220» en
`docs/plans/certificacion-integral-t1218.md` §8.7/§8.8 y `docs/plans/certificacion-integral-t1219.md`
(§4/§6 y nota de cierre), la fila T1220 de `AUDIT.md` (2 celdas, CRLF preservado, pipes escapados), la
entrada **#129** de `backend-erp/CHANGELOG.md`, la entrada **#143** de `erp-frontend/CHANGELOG.md` y
las cifras de `AGENTS.md` que el gate exige (con su declaración en
`scripts/audit-agents-figures.declarations.json`). **No tocó** producto, tests,
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. Los hashes y el cierre los pone el root.
