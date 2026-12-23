# T1225 — Certificación integral: Playwright de costos estimados y variación de importación (T1216/T1217) — nuevo `purchase-import-estimate-ui` (modo variación desde FCP directa; 2 tests), fix FE de la carrera «Aplicar estimado» sobre PDE nuevo y fix del helper `moneyText` de `purchase-import-report-ui`; re-verificación de landed-cost f3/f32/f33 e informe F4; BE sin cambios; on-prem `b.50/b.51` (fix FE), Railway diferido

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1225` (task-156) ·
> **Estado: CERRADO por el root.** **Base:** raíz `0d05314` (cierre T1224); `backend-erp` `d1b3e5c5`;
> `erp-frontend` `055ff03a` (cierre T1224). **Hashes T1225:** BE `d1b3e5c5` (sin cambios) ·
> FE `23e881d1` · raíz `2765601`.
> **Run final (run 4; 5 specs + `auth.setup` = 10 tests):** **10/10 PASS** (593,3 s / 9,9 min; `EXIT=0`; `erp_test` restaurada `bc82aba7d8ca`, 230 tablas; `purchase-import-estimate-ui` 2/2, `landed-cost-f3-ui` 2/2, `landed-cost-f32-ui` 1/1, `landed-cost-f33-ui` 3/3, `purchase-import-report-ui` 1/1 + `auth.setup`).
> **Cierre verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1225.log`), Karma focal `landed-costs-form` **87/87 SUCCESS** (82 s; `t1225-karma-landed-costs.log`), `ci:local` **13 pasos en verde** (`root-push-t1225.log`), Playwright **10/10** (5 specs + `auth.setup`; 593,3 s / 9,9 min; `purchase-import-estimate-ui` 2/2, `landed-cost-f3-ui` 2/2, `f32` 1/1, `f33` 3/3, `purchase-import-report-ui` 1/1; `erp_test` restaurada `bc82aba7d8ca`), **fix FE** `landed-costs-form.component.ts` (+29/−5; `persist({navigate:false})` + `Location.replaceState`; «Aplicar estimado» directo sobre PDE nuevo queda APPLIED en la misma pantalla; exactamente 2 POST), Karma +14, `moneyText` locale-aware (+13/−2), spec nuevo 2 tests; **on-prem actualizado T1225**: demo **b.50** (632 s; `SaleInvoice=1`; health 200) y TLS **b.51** (181 s; `SaleInvoice=2`; health 200), 2/2 healthy, conteos idénticos; antes b.48/b.49. **BE sin cambios** `d1b3e5c5` (origin=deploy; pre-push BE de T1221 ya verde); FE origin `23e881d1`, raíz `2765601`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **21 tests**.
>
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1224.md`](certificacion-integral-t1224.md)
> §4 (M21 importación/landed-cost por UI sigue **pendiente**): T1225 cierra el **hueco de UI de
> T1216/T1217** —los costos estimados de importación (`apply-estimate`, `isEstimate`) y la
> **variación P&L** (`varianceTotal`, `SETTLED`) sólo tenían cobertura E2E backend/Karma; **ningún
> spec Playwright trackeado usaba `estimateId`, `varianceTotal` ni `apply-estimate`**— con un spec
> nuevo, [`erp-frontend/e2e/purchase-import-estimate-ui.spec.ts`](../../erp-frontend/e2e/purchase-import-estimate-ui.spec.ts),
> que recorre por **interfaz** el **modo variación desde una FCP directa**: estimado manual por UI
> → «Aplicar estimado» → FCP de gasto real por API → PDE final por UI → «Aplicar costeo» →
> `SETTLED`/`varianceTotal`, asiento de variación, provisiones y F4 (informe de importación) y
> clearing por UI. En la **misma invocación** re-verifica cuatro specs de landed-cost/importación
> ya existentes (`landed-cost-f3-ui`, `landed-cost-f32-ui`, `landed-cost-f33-ui`,
> `purchase-import-report-ui`).
>
> **El recorrido destapó un defecto real de producto (FE) y una fragilidad de spec preexistente; ambos se corrigieron en T1225.**
> (1) **Fix FE de la carrera «Aplicar estimado» sobre un PDE nuevo**: el spec falló en su primera
> corrida porque pulsar «Aplicar estimado» sin guardar antes aplicaba en backend (POST 201) pero
> dejaba la pantalla en «Borrador» (la navegación de `persist()` creaba otra instancia que cargaba
> el DRAFT previo al POST). Se corrigió en `landed-costs-form.component.ts` (`persist({navigate:false})`
> + `Location.replaceState`), con aserción Karma nueva (`landed-costs-form.component.spec.ts`,
> **87/87 SUCCESS**). (2) **Fix de `moneyText` en `purchase-import-report-ui.spec.ts`**: la
> aserción exacta formateaba sin separador de miles («Bs 1093,00» vs UI «Bs 1.093,00») cuando el
> summary global de la invocación de 5 specs sumaba **1.093,00** (run 1/run 3, aún sin el PDE final;
> con el PDE final aplicado en el run 4 es **1.319,20**); ahora formatea con `toLocaleString('es-BO')`.
> **`backend-erp` no cambia (`d1b3e5c5`)**; el fix FE es producto →
> on-prem **b.50/b.51** (actualización T1225; root confirma health/logs); **Railway diferido** por decisión del usuario.

> **Insumos leídos (2026-12-22):** `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` nuevo
> (48 591 B, 1 231 líneas, 2 tests; nuevo en el commit FE T1225), los cuatro specs existentes de la
> corrida (`landed-cost-f3-ui` 1 094 líneas / 2 tests, `landed-cost-f32-ui` 1 505 / 1,
> `landed-cost-f33-ui` 1 707 / 3, `purchase-import-report-ui` 1 089 / 1), diff de FE (3 archivos:
> `landed-costs-form.component.ts` +29/−5, `landed-costs-form.component.spec.ts` +14/−0,
> `purchase-import-report-ui.spec.ts` +13/−2); logs y JSON
> `%TEMP%\purchase-audit-fase2\t1225-import-ui-run1/run2/run3/run4.log`/`.json`,
> `t1225-run1-errors.txt`, `t1225-run3-nonserver.txt`, `t1225-karma-landed-costs.log`;
> `docs/plans/certificacion-integral-t1224.md`,
> T1223, T1222 y T1218; `AUDIT.md` (fila T1224); `erp-frontend/CHANGELOG.md` #147; `git status` /
> `git diff` de los tres repos; `git grep` de `e2e/` (hueco de cobertura); backend
> `test/landed-cost-apply-estimate.e2e-spec.ts` (espejo del caso 1) y `test/landed-cost-estimates*.e2e-spec.ts`;
> `src/app/pages/landed-costs/landed-costs-form.component.{ts,html,spec.ts}` y
> `src/app/routes/purchases.routes.ts`. Las cifras salen de esos logs/diffs; lo no medido queda como
> placeholder o como límite.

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

---

## 0. Resumen ejecutivo

**T1225 cierra por interfaz el hueco de T1216/T1217 y, al hacerlo, encuentra y corrige un defecto
real de UI y una fragilidad de spec.** Hasta esta ronda, el **estimado devengado**
(`apply-estimate`), el **modo variación** (`varianceTotal`, `SETTLED`), la regularización por FCP y
el **F4 con variación P&L** sólo estaban afirmados por el **E2E backend**
(`landed-cost-apply-estimate`, `landed-cost-estimates`, `landed-cost-estimates-variance`,
`purchase-order-estimates`, `purchase-receipt-estimated-costs`) y por Karma del frontend; en
`erp-frontend/e2e` **no había ninguna referencia** a `apply-estimate`, `estimateId`, `varianceTotal`
ni «Variación P&L» (`git grep` → 0 en los 191 specs trackeados del arranque). T1225 añade **un spec
nuevo** (`purchase-import-estimate-ui.spec.ts`, 1 231 líneas, **2 tests seriales**) sobre el
**tenant default seed** con **scaffold API propio** (proyecto, tipo de gasto con
`accrualAccountId` + `varianceAccountId`, FCP directa confirmada) y recorre por **UI** el **modo
variación desde FCP directa**, espejo del caso 1 del E2E backend `landed-cost-apply-estimate`:

1. **Estimado manual → APPLIED (`isEstimate`)**: FCP directa → «Copiar a → Precio de Entrega» →
   «Detalle» → gasto estimado **manual** (tipo propio, importe **200**) → «Aplicar estimado»
   **directamente sobre el PDE nuevo** → `POST /landed-costs/:id/apply-estimate` **201**: PDE
   **`APPLIED`**, `isEstimate=true`, `varianceMode=true`, `estimateId=null`, `varianceTotal=0`,
   `capitalizedTotal=200`; cada gasto toma la **cuenta de provisión** del tipo
   (`accrualAccountId`) y el snapshot de variación; asiento único **Dr Inventario 200 / Cr
   Provisión 200** (sin gasto ni variación); provisiones pendiente **200** con origen FCP directa;
   **F4 lo excluye** (`pdeCount=0`). La pantalla queda en «Estimado devengado», badge «Estimado» y
   URL `/landed-costs/:id` **en la misma instancia** (sin recargar): es la aserción que cubre el
   **fix FE de la carrera**.
2. **Gasto real → PDE final → «Aplicar costeo»**: se crea por **API** una FCP de **gasto real** del
   proyecto (confirmada, línea de cuenta de gasto; importe real neto leído de
   `GET /landed-costs/project-expenses`) y se repite la copia a Precio de Entrega por UI: la
   **auto-carga** trae **1 gasto real**; se asigna el tipo, se guarda **«Guardar borrador»**
   (`POST /landed-costs` **201**, `DRAFT`) y se pulsa **«Aplicar costeo»** →
   `POST /landed-costs/:id/apply` **201**: el PDE final queda **`APPLIED`**, `isEstimate=false`,
   `varianceMode=true`, `estimateId=<estimado>`, `varianceTotal = real − 200`,
   `capitalizedTotal=200`, `cogsTotal=0`, `expenseTotalBase=real`; el estimado pasa a **`SETTLED`**
   con `settledAt`/`settledById`/`settledByLandedCostId`; asiento único **Dr Provisión 200 + Dr
   Variación Δ / Cr Gasto real** (sin inventario); provisiones **sin pendientes** y `settled[]`
   (estimado vs real); **F4 por UI y API** con tarjeta «Variación P&L» y columna del PDE; y
   **clearing por UI** con la fila regularizada y sin provisiones vigentes.

En la **misma invocación** (`--project=chromium --workers=1 --reporter=line,json`; 5 specs + `auth.setup`
= **10 tests**) se re-verifican los cuatro specs ya existentes de landed-cost/importación
(`landed-cost-f3-ui` 2, `landed-cost-f32-ui` 1, `landed-cost-f33-ui` 3, `purchase-import-report-ui` 1).
**Resultado del run final (run 4): 10/10 PASS** (593,3 s / 9,9 min; `EXIT=0`; `erp_test` restaurada `bc82aba7d8ca`, 230 tablas): pasan `purchase-import-estimate-ui` 2/2 (estimado APPLIED y PDE final en variación), `landed-cost-f3-ui` 2/2, `f32` 1/1, `f33` 3/3, `purchase-import-report-ui` 1/1 y `auth.setup`. Antecedentes: **run 1** (mismos 5 specs en una
invocación) **7 passed · 2 failed · 1 did not run** (11,1 min): pasaron `landed-cost-f3-ui` 2/2,
`f32` 1/1 y `f33` 3/3; fallaron el spec nuevo (defecto real de UI: pantalla en «Borrador» con backend
`APPLIED`) y `purchase-import-report-ui` (spec preexistente: `moneyText` sin separador de miles con
el summary global **1.093,00**); **run 2** (spec adaptado a «Guardar borrador → Aplicar estimado» +
report-ui aislado) **2 passed · 1 failed · 1 did not run** (8,2 min): falló el spec adaptado por un
paso de la propia adaptación (tras guardar, la pantalla abre en pestaña **Cabecera** y el test
buscaba las filas de **Detalle** sin reabrirla) y pasó `purchase-import-report-ui` aislado (summary
261 < 1.000); **run 3** (5 specs + setup = 10 tests; ya con el **fix FE** de la carrera, el spec de
vuelta al atajo directo y el helper `moneyText` corregido) **9 passed · 1 failed** (13,2 min):
pasaron `auth.setup`, `landed-cost-f3-ui` 2/2, `f32` 1/1, `f33` 3/3, **test 1 del spec nuevo** (el
fix FE queda afirmado) y `purchase-import-report-ui` (summary global **1.093,00** → el helper
corregido funciona); falló **test 2** por **timing del propio spec** (clicó «Aplicar costeo» sobre el
host `luna-button` —cuyo `toBeEnabled()` no ve el `disabled` del `<button>` interno— antes de que el
preview dejara `Diferencia Bs 0,00`; `apply()` no abre diálogo si el reparto no cuadra; no es
producto) y se corrigió esperando el `<button>` interno. Con esa espera se lanza el **run final
(run 4) combinado de los 5 specs**: **10/10 PASS** (593,3 s / 9,9 min; `EXIT=0`; `bc82aba7d8ca`).

| Frente T1225 | Movimiento | Estado |
|---|---|---|
| **Hueco de UI de T1216/T1217**: `apply-estimate`, `estimateId`, `varianceTotal` y «Variación P&L» sin Playwright | Spec **nuevo** `purchase-import-estimate-ui.spec.ts` (2 tests, serial; 1 231 líneas) sobre tenant default: setup API propio (proyecto, tipo con provisión+variación, FCP directa) → UI estimado manual + «Aplicar estimado» → APPLIED/isEstimate → FCP de gasto real por API → UI copia de nuevo + auto-carga 1 gasto + tipo + «Guardar borrador» + «Aplicar costeo» → SETTLED / `varianceTotal` / asiento de variación / provisiones settled / F4 por UI+API y clearing por UI | **CERRADO — run final (run 4) 10/10 PASS (9,9 min; `bc82aba7d8ca`)** |
| **Defecto real de UI (hallado por el spec)**: «Aplicar estimado» sobre un PDE **nuevo sin guardar** dejaba la pantalla en «Borrador» con el backend `APPLIED` | **Fix FE** (`landed-costs-form.component.ts` +29/−5): `persist({navigate:false})` cuando aplica un estimado sobre ruta sin id, aplica en la **misma instancia** y sincroniza la URL con `Location.replaceState`; Karma nuevo en `landed-costs-form.component.spec.ts` (+14) | **CORREGIDO — Karma `landed-costs-form` 87/87 SUCCESS**; lo cubre el test 1 del spec |
| **Defecto de spec preexistente**: `moneyText` de `purchase-import-report-ui` sin separador de miles; con el summary global de 5 specs (1.093,00) esperaba «Bs 1093,00» y la UI pinta «Bs 1.093,00» | **Fix de spec** (`purchase-import-report-ui.spec.ts` +13/−2): `moneyText` con `toLocaleString('es-BO', {minimumFractionDigits:2, maximumFractionDigits:2})` | **CORREGIDO**; el run final lo ejercita con el summary global de 1.093,00 |
| **Re-verificación landed-cost / informe F4** (4 specs existentes) | `landed-cost-f3-ui` (2), `landed-cost-f32-ui` (1), `landed-cost-f33-ui` (3), `purchase-import-report-ui` (1) en la misma invocación; sólo `purchase-import-report-ui` cambia (helper `moneyText`) | **run 1: f3/f32/f33 6/6 PASS**; **run 3: f3/f32/f33 6/6 + F4 con 1.093,00 PASS**; `purchase-import-report-ui` corregido → **run final (run 4): f3 2/2, f32 1/1, f33 3/3 y F4 1/1 PASS (summary global 1.319,20 con variación 26,20)** |
| **Recuentos / producto / despliegue** | Playwright **191 → 192 specs** (+`purchase-import-estimate-ui`); `e2e-spec` **197**; from-zero **21 tests** (sin cambios); `date-class-apariciones` **1768**; `agents-figures` **30/30**; **BE sin cambios**: `d1b3e5c5`; **FE con fix de producto**; on-prem **b.50/b.51** (actualización T1225; root confirma health/logs), Railway diferido | **CERRADO** / **DIFERIDO** |

**En una frase:** T1225 prueba por interfaz el **estimado de importación y su regularización en
variación** (estimado APPLIED → gasto real → final APPLIED con `SETTLED`/`varianceTotal` → F4 y
clearing), descubre y **corrige** la carrera de «Aplicar estimado» sobre PDE nuevo y la fragilidad
de `moneyText` del F4, re-verifica los specs de landed-cost/importación y deja **BE sin cambios**
(`d1b3e5c5`) con on-prem en **b.50/b.51** (actualización T1225; root confirma health/logs) y Railway diferido: **run final (run 4) 10/10 PASS**.

---

## 1. Objetivo y alcance

**Objetivo.** Cerrar el hueco concreto que dejó la certificación T1216/T1217 (y que T1224 §4 seguía
listando como pendiente dentro de M21): llevar a **Playwright de interfaz** el recorrido de
**costos estimados de importación y variación P&L** que ya existía en backend (`apply-estimate`,
`varianceTotal`, `SETTLED`, provisiones, F4) y en Karma. En concreto:

1. **Crear** `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` sobre el **tenant default
   seed**, con **scaffold API propio** (proyecto y tipo de gasto únicos con cuentas de provisión y
   variación; FCP directa de mercadería confirmada) y recorrer por **UI**: «Copiar a → Precio de
   Entrega», gasto estimado manual, «Aplicar estimado»; y después FCP de gasto real por API,
   segunda copia a Precio de Entrega con auto-carga, «Guardar borrador» y «Aplicar costeo».
   Verificar por **API** (y por pantalla) el estado, asientos, provisiones, `varianceTotal` y F4, y
   por **UI** el F4 y el clearing/provisiones.
2. **Re-verificar**, sin modificar (salvo el helper `moneyText` corregido), los cuatro specs
   existentes que rodean landed-cost y el informe F4: `landed-cost-f3-ui` (asiento
   visible/dimensiones/CSV), `landed-cost-f32-ui` (PDE desde FCP directa + asiento preliminar),
   `landed-cost-f33-ui` (costeo por lote/serie y sin traza) y `purchase-import-report-ui` (F4 por
   UI) — **en una sola invocación** con el spec nuevo.
3. **Triage y corrección de lo que aparezca:** el recorrido real destapó un **defecto de UI**
   (carrera de «Aplicar estimado» sobre PDE nuevo) que se corrige en producto FE con Karma; y una
   **fragilidad de spec** en `purchase-import-report-ui` (`moneyText` sin separador de miles) que se
   corrige en el helper. Ambos quedan documentados con su antes/después.
4. **Declarar límites:** el spec es **modo variación desde FCP directa sobre seed**; **no** es la
   importación/landed-cost **desde cero** (M21 del from-zero sigue pendiente), ni el modo
   **estándar** (sin `varianceAccountId`), ni la captura de estimados en **FRC/PO** por UI, ni la
   edición por UI del tipo de gasto (la configuración previa del tipo va por API).
5. **Recuento y ledger.** `test/*.e2e-spec.ts` sigue en **197**; Playwright **191 → 192 specs**
   (+1); from-zero **21 tests** sin cambios; `date-class-apariciones` **1768**; `audit:agents-figures`
   **30/30**; actualizar `AUDIT.md` (fila T1225), CHANGELOG FE **#148**,
   T1224/T1223/T1222/T1221/T1220 con bloque «Actualización T1225»; `AGENTS.md`/declaraciones sólo si
   alguna cifra cambia (no cambia).

**No es objetivo de T1225:** re-correr la unión E2E backend ni el Playwright funcional completo ni
el pre-push (lo hace el root); tocar `docs/plans/recorrido-humano-desde-cero.md` (no se toca: M21
sigue pendiente); implementar M21; re-desplegar on-prem desde la redacción (lo verifica el root;
con el fix FE queda b.50/b.51); reintentar Railway (diferido por el usuario); commitear (lo hace el
root).

**Alcance real de la spec nueva:** cubre **modo variación** sobre **FCP directa** en el tenant
default (no from-zero), con **setup API** de proyecto, tipo de gasto y FCP; **UI** para la copia a
PDE, el gasto estimado manual, «Aplicar estimado» (atajo directo sobre PDE nuevo, con el fix),
la auto-carga del gasto real, «Guardar borrador», «Aplicar costeo», el informe F4 y el
clearing/provisiones. **No** cubre: FRC/PO (captura de estimados por UI), edición de la
plantilla/cuentas del tipo por UI, modo estándar, rechazos 400 de política mixta/gasto
trazado/tipo sin provisión, ni anulación del PDE final (propios del E2E backend).

---

## 2. Cambios T1225

### 2.1 Nuevo `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` — modo variación desde FCP directa (2 tests)

**Archivo único nuevo:** `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` (**48 591 B**,
**1 231 líneas**, LF; **2 tests** en `test.describe.configure({ mode: 'serial' })`,
`test.setTimeout(300000)`, `storageState: 'e2e/.auth/user.json'`; nuevo en el commit FE de T1225,
árbol FE limpio). Cabecera `T1225 — Costos estimados de importación y
variación P&L en la interfaz (apply-estimate desde FCP directa → PDE final en modo variación)` y
`fixture-medido: ... T1216 T1217`; declara el **fix de la carrera** (§2.2) y los límites. Es el
**espejo UI del caso 1** del E2E backend `backend-erp/test/landed-cost-apply-estimate.e2e-spec.ts`
(«apply-estimate desde FCP directa (modo variación)»). Datos únicos por corrida
(`IMP-T1225-<stamp>`, `T1225-F-<stamp>`); `afterAll` sólo libera el contexto de request — los
documentos son propios de la corrida y el **arnés de Playwright restaura la base**. Nota de
versión: el run 4 se ejecutó con la revisión previa de la spec (48 707 B / 1 232 líneas); tras la
corrida se retiró una línea de cabecera y la versión final queda en 48 591 B / 1 231 líneas (los
anclajes de los tests pasan de 560/824 a 559/823; los tests son los mismos).

**Setup (API, `beforeAll`, tenant default; maestros por código, nunca por posición):**

- **Maestros del seed:** proveedor `PROV-00001`; almacenes `ALM-01` (venta/gasto) y `ALM-02`
  (transitorio de la mercadería); artículo `ART-00002` (inventariable); cuentas `6.1.2.01.011`
  (gasto), `2.1.4.01.001` (provisión, pasivo), `6.1.2.01.013` (variación P&L, gasto) y
  `1.1.3.01.001` (inventario) — se afirma que gasto, provisión y variación son **tres cuentas
  distintas**; `ensureItemWarehouseAccounts` para `ART-00002` en ambos almacenes.
- **Proyecto** `IMP-T1225-<stamp>` (`POST /projects`).
- **Tipo de gasto propio** `T1225-F-<stamp>` (`POST /landed-cost-types`) con `accountId` (gasto),
  **`accrualAccountId` (provisión)** y **`varianceAccountId` (variación)**,
  `defaultAllocationMethod: 'ROW_TOTAL'`. Es la **configuración previa por API** documentada: el
  seed no trae tipos con esas cuentas y la pantalla del maestro es opt-in.
- **FCP directa de mercadería** (`POST /purchase-invoices/manual` + `confirm`, `isReserve='N'`,
  `projectId` heredado, **10 u. de `ART-00002` a 100**, confirmada en `ALM-02` transitorio):
  `FCP-…` **`OPEN`**, sin recepción, con proyecto; `GET /landed-costs/invoice/:id` la da por
  elegible como origen del PDE (`existingLandedCosts: []`, 1 ítem en `ALM-02`). Es el origen del
  PDE y de su regularización (auto-settle por `purchaseInvoiceId`).

**Test 1 — `estimado manual desde FCP directa por UI: «Aplicar estimado» → APPLIED, Dr Inventario / Cr Provisión, provisiones y F4 lo excluye`:**

1. Desde la FCP: `app-document-copy-to-menu` → «Copiar a» → opción `copy-to-landed-cost` → espera
   `/landed-costs/new?invoiceId=<id>` y el encabezado «Nuevo Precio de Entrega». En el PDE:
   origen `pde-origin-invoice` = «Factura de Compra `FCP-…`», proyecto
   (`#lc-project .prj-selected-code` = `IMP-T1225-…`), ayuda `pde-estimate-help` con «Aplicar
   estimado» y botón `pde-apply-estimate` **deshabilitado** sin gastos.
2. Pestaña **«Detalle»**: sin FCP de gasto real aún, `.auto-load-summary` = «Sin gastos pendientes
   del proyecto». Se pulsa **«+ Agregar gasto»** (1 fila en
   `luna-data-table[tableKey="landed-costs-expenses"]`), se elige el **tipo propio** (propone la
   cuenta de gasto `6.1.2.01.011`), descripción `Flete estimado T1225 (manual)` e importe
   **`200`**; el botón «Aplicar estimado» pasa a habilitado.
3. **«Aplicar estimado» directo sobre el PDE nuevo** (sin «Guardar borrador» previo): se anotan
   los `POST` de la pantalla y se esperan `POST /landed-costs` **201** (borrador `DRAFT`,
   `isEstimate=false`, `varianceMode=false`, 1 gasto manual sin traza) y `POST
   /landed-costs/:id/apply-estimate` **201**; se afirma que hubo **exactamente** esos dos POST
   (`['/landed-costs', '/landed-costs/<id>/apply-estimate']`, sin doble POST ni guardado extra).
4. Respuesta del `apply-estimate`: **`APPLIED`**, `isEstimate=true`, `varianceMode=true`,
   `estimateId=null`, `varianceTotal=0`, `expenseTotalBase=200`, `capitalizedTotal=200`,
   `cogsTotal=0`, `purchaseInvoiceId` = FCP directa, `purchaseReceiptId` null, `projectId`,
   `transactionId>0`; 1 gasto con `expenseTypeId` = tipo propio, **`accountId` = provisión
   (`accrualAccountId`)**, snapshot `varianceAccountId`, `amountBase=200`, descripción, **sin
   traza** (`purchaseInvoiceId`/`purchaseInvoiceItemId` null); `estimateId` = id del borrador
   creado.
5. **Pantalla (cubre el fix FE)**: banner `landed-cost-status-banner` «Estimado devengado»; ya
   **no** hay `pde-apply-estimate`, ni banner de variación, ni `landed-cost-replaces-estimate`;
   **badge «Estimado»** (no «Borrador») y URL `/landed-costs/:id` **en la misma pantalla** (sin
   recarga).
6. **API (detalle + asiento)**: 1 asiento `POSTED`; **debe inventario 200**, **haber provisión
   200**, cuadrado; sin cuentas de gasto ni de variación. **Provisiones**
   (`GET /reports/landed-cost-provisions?projectId=…`): `estimates=1`, `receipts=0`,
   `pendingAmountBase=200`, `settledEstimates=0`; 1 provisión con `landedCostId`/`code` del
   estimado, `varianceMode=true`, `receiptId=null`, `purchaseInvoiceId`/`code` de la FCP directa,
   `projectId`, `totalBase=200`, 1 línea con `accrualAccountId`; `settled=[]`. **F4**
   (`GET /reports/purchase-imports-by-project?projectId=…`): **`pdeCount=0`**, `varianceTotal=0`
   (el estimado **no** cuenta como costeo aplicado).

**Test 2 — `PDE final con el gasto real por UI: «Aplicar costeo» regulariza en variación (estimado SETTLED, asiento único, F4 y provisiones)`:**

1. **FCP de gasto real por API** (`POST /purchase-invoices/manual` + `confirm`): 1 línea de cuenta
   de gasto (`acctCode` = `6.1.2.01.011`), importe bruto **`260`**, descripción `Flete real E2E
   T1225`, proyecto heredado, almacén `ALM-01`. `GET /landed-costs/project-expenses?projectId=…`
   devuelve **sólo** esa FCP candidata, con 1 línea: `amount`, `amountBase`, `accountId` = gasto,
   `projectCode`; la spec **lee de la API** `realBase`/`realAmount` (no los fija a mano) y calcula
   `varianceEsperada = round2(realBase − 200) > 0` (esperado: bruto 260 → base/neto **226,20** →
   variación **26,20**).
2. **Misma FCP directa → «Copiar a → Precio de Entrega»**; en «Detalle» el resumen de auto-carga
   dice «Se cargaron automáticamente 1 gasto(s) del proyecto»; la fila trae el código de la FCP de
   gasto y el importe igual a `realAmount`. Se asigna el **tipo propio** (la cuenta de gasto ya
   viene de la FCP real).
3. **«Guardar borrador»** → `POST /landed-costs` **201** → `DRAFT`, `isEstimate=false`,
   `estimateId=null`, `varianceMode=false`, `purchaseInvoiceId` = FCP directa, `projectId`, 1 gasto
   con el tipo propio, `accountId` = gasto, **conserva la traza** (`purchaseInvoiceId` = FCP de
   gasto, `purchaseInvoiceItemId` = su línea), `amountBase=realBase`; la UI navega a
   `/landed-costs/:id` y muestra el badge «Borrador».
4. **«Aplicar costeo»** → confirmación «Sí, aplicar» → `POST /landed-costs/:id/apply` **201**:
   **`APPLIED`**, `isEstimate=false`, `varianceMode=true`, `estimateId=<estimado>`,
   **`varianceTotal = varianceEsperada`**, `expenseTotalBase=realBase`, `capitalizedTotal=200`,
   `cogsTotal=0`, identidad `capitalizedTotal + cogsTotal + varianceTotal = expenseTotalBase`,
   `transactionId>0`, `purchaseInvoiceId` = FCP directa, `projectId`.
5. **Pantalla**: banner «Regularización aplicada», banner de variación visible,
   `landed-cost-variance-total` con signo `+Δ`, `landed-cost-replaces-estimate` = «Reemplaza al PDE
   estimado #<id>»; ya no está «Aplicar estimado».
6. **API (estado y asientos)**: el estimado queda **`SETTLED`**, `isEstimate=true`,
   `settledByLandedCostId` = final, `settledById>0`, `settledAt` no nulo y **mismo `transactionId`**
   (no se toca su asiento). Detalle final: 1 asiento `POSTED`; **debe provisión 200**, **debe
   variación Δ**, **haber gasto real `realBase`**; **sin inventario**; cuadrado.
7. **Provisiones**: `estimates=0`, `pendingAmountBase=0`, `settledEstimates=1`,
   `settledVarianceBase=Δ`; `provisions=[]`; `settled` con 1 fila (`finalLandedCostId`/`finalCode`,
   `estimateId`/`estimateCode`, `receiptId=null`, `purchaseInvoiceId`/`code` de la FCP directa,
   `projectId`, `varianceMode=true`; `estimatedBase=200`, `actualBase=realBase`,
   `differenceBase=varianceBase=Δ`, `settledAt`).
8. **F4 por UI y API**: `/reports/purchase-imports` (título `purchase-import-title`), el selector
   `#pi-project` ofrece el proyecto, «Generar» dispara `GET
   /reports/purchase-imports-by-project?projectId=…` **200**: `pdeCount=1`, `varianceTotal=Δ`,
   `expenseTotalBase=realBase`, `capitalizedTotal=200`, `cogsTotal=0`; 1 proyecto y 1 PDE (el
   final: `APPLIED`, `varianceTotal=Δ`, `capitalizedTotal=200`, `cogsTotal=0`). Tarjeta
   `purchase-import-card-variance` con `Bs +Δ`; tabla `purchase-import-pdes-table` con 1 fila:
   código del final, origen `FCP-…` y variación `+Δ`.
9. **Clearing/provisiones por UI**: `/reports/landed-cost-clearing` (título
   `clearing-report-title`), `GET /reports/landed-cost-provisions` **200**; fila
   `clearing-report-settled-row-<finalId>` visible con `finalCode`, `estimateCode` y `+Δ`; modo
   `clearing-report-settled-mode-<finalId>` = variación; y `clearing-report-provisions-empty`
   visible (sin pendientes).

### 2.2 Fix FE de producto — carrera de «Aplicar estimado» sobre un PDE nuevo (T1225)

**Defecto (medido en el run 1).** Pulsar **«Aplicar estimado» directamente sobre un PDE nuevo sin
guardar** —el atajo que sugiere la propia ayuda de la pantalla («agregue los gastos estimados a
mano … y pulse «Aplicar estimado»»)— aplicaba correctamente en backend (`POST
/landed-costs/:id/apply-estimate` **201**, `APPLIED`, `isEstimate=true`), pero la pantalla seguía
en **«Borrador»** con el botón «Aplicar estimado» aún visible 30 s después; recargar sí mostraba el
estado aplicado.

**Causa.** En `landed-costs-form.component.ts`, `applyEstimate()` guarda primero si el borrador no
existe o hay cambios (`needsSave`): `persist()` hace `POST /landed-costs` y, si es alta nueva,
**`router.navigate(['/landed-costs', saved.id], { replaceUrl: true })`** sin esperar. Como `new` y
`:id` son **rutas distintas** (`purchases.routes.ts:19-33`), la navegación **destruye la instancia**
y crea otra que en `ngOnInit` hace `load(id)` (un `GET /landed-costs/:id` que devuelve el **DRAFT**
anterior al POST `apply-estimate`). La instancia vieja, ya destruida, recibe el `201` aplicado y su
recarga se cancela con `takeUntilDestroyed`; la pantalla viva se queda con el DRAFT. La Karma del
camino FCP directa (`landed-costs-form.component.spec.ts:4003-4076`) no lo cazaba porque
**mockea** `svc.create`/`svc.getOne` y el router (la instancia no se re-crea).

**Fix (producto FE; `src/app/pages/landed-costs/landed-costs-form.component.ts`, +29/−5):**

- `persist(options: { navigate?: boolean } = {})`: en alta nueva navega sólo si `navigate ?? true`;
  expone el motivo en su JSDoc.
- `applyEstimate()`: detecta si la pantalla está en una ruta **sin id** (`rutaSinId`, vía
  `Location.path()`), llama **`persist({ navigate: false })`**, aplica el estimado sobre **la misma
  instancia**, actualiza `this.doc`/preview/toast y, si `rutaSinId`, sincroniza la URL con
  **`Location.replaceState('/landed-costs/<applied.id>')`** (sin transición de router) antes de
  `this.load(applied.id)`. Resultado: **un solo POST de alta y uno de apply-estimate**, misma
  instancia, badge «Estimado» y URL canónica `/landed-costs/:id`.
- Import de `Location` de `@angular/common` e inyección (`private location = inject(Location)`).
- **Karma** (`landed-costs-form.component.spec.ts`, +14): en el test del camino FCP directa
  (`T1217: FCP directa → gasto estimado manual → «Aplicar estimado» guarda el borrador y llama
  apply-estimate`) se inyecta `Location` y se añade la aserción T1225: `router.navigate` **no** se
  llama, `location.path()` = `/landed-costs/9`, `doc.status` `APPLIED`, `isEstimate` true,
  `hasChanges` false, además del `getOne`/badge «Estimado» que ya se afirmaban.
- **Verificación Karma (dirigida):** `t1225-karma-landed-costs.log` — spec
  `spec-app-pages-landed-costs-landed-costs-form.component.spec.js`: **87 of 87 SUCCESS**;
  `TOTAL: 87 SUCCESS`; `EXIT=0 DURATION_SEC=82.1` (build 51,8 s).

**Límite declarado:** el fix es de UI; no cambia contratos ni backend. El caso «Guardar borrador →
Aplicar estimado» (borrador ya persistido) sigue igual y lo cubre la Karma del componente
(`T1217: «Aplicar estimado» confirma, llama apply-estimate, recarga y deja el PDE en «Estimado»`);
el atajo directo lo cubre ahora el test 1 del spec nuevo.

### 2.3 Fix de spec preexistente — `moneyText` de `purchase-import-report-ui.spec.ts` (+13/−2)

**Defecto de spec (medido en el run 1, no de producto).** `purchase-import-report-ui` esperaba
`Bs 1093,00` y la UI pintaba `Bs 1.093,00`. Su helper `moneyText()` era
`value.toFixed(2).replace('.', ',')`, **sin separador de miles**, pese a que su propio comentario
dice «Formato de importes de la pantalla (`formatNumber` es-BO/es-ES, dos decimales)». La aserción
exacta de `expectSummaryCards` (L258-271) asumía «Importes pequeños (nuestro gasto < 1.000)», pero
se aplica al **summary global** del informe: al correr tras `landed-cost-f3-ui` (PDE-1, 261),
`landed-cost-f32-ui` (PDE-2, 261) y `landed-cost-f33-ui` (PDE-3 200, PDE-4 90, PDE-5 20) más el
proyecto propio del F4 (PDE-7, 261), el summary sin filtros es `projectCount:4, pdeCount:6,
expenseTotalBase:1093, capitalizedTotal:1043, cogsTotal:50, varianceTotal:0` (261+261+310+261 =
1.093) y la tarjeta pinta el separador de miles. El estimado APPLIED del caso T1225 **no** suma en
F4 (`pdeCount` no lo cuenta). `purchase-import-report-ui` corría aislado en su historia (total 261
< 1.000) y por eso no se había visto. Con el PDE final aplicado (run 4), el summary global pasa a
`projectCount:5, pdeCount:7, expenseTotalBase:1319.2, capitalizedTotal:1243, cogsTotal:50,
varianceTotal:26.2` (**1.319,20**), que es lo que el helper corregido formatea en el run final.

**Fix (spec; `e2e/purchase-import-report-ui.spec.ts`):** `moneyText(value)` pasa a
`value.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })` (locale
real del tenant, dos decimales y separador de miles), con comentario que explica el caso T1225. El
resto de aserciones (incluido `parseAmount` y el filtro por proyecto) no cambia. **No se toca
producto por este defecto.**

### 2.4 Re-verificación de los specs existentes de landed-cost e informe F4 (sin cambios salvo el helper)

Los cuatro specs ya existentes corren en la **misma invocación** que el nuevo; sólo
`purchase-import-report-ui.spec.ts` cambia (helper `moneyText`, §2.3) y **ninguno más**. Sus tests y
lo que miden:

| Spec | Tests | Qué mide |
|---|---|---|
| `landed-cost-f3-ui.spec.ts` | 2 | **F3.1 — asiento visible, dimensiones por gasto y CSV de tipos**: borrador → dimensiones del gasto → guardar → aplicar → asiento visible y enlace al asiento (`[F3.1]` …); exporta e importa el CSV del maestro de tipos de gasto y rechaza una cuenta inexistente |
| `landed-cost-f32-ui.spec.ts` | 1 | **F3.2 — PDE desde FCP directa + asiento preliminar**: FCP directa → «Copiar a → Precio de Entrega» (origen/almacén transitorio/gasto) → DRAFT con asiento preliminar simulado → aplicar → asiento posted → informe F4; paridad panel/API y línea del asiento con almacén `ALM-02` |
| `landed-cost-f33-ui.spec.ts` | 3 | **F3.3 — panel «Costeo por lote / serie» del PDE**: LOT (A parcialmente vendido; 2 filas, importes 60/20/120, costo 100 → 120), SERIAL (3 series, S3 vendida; Inv 60/COGS 30, costo — → 230) y sin traza (artículo NONE con `allocations []` → no muestra el panel y el resto sigue intacto) |
| `purchase-import-report-ui.spec.ts` | 1 | **F4 por UI**: menú → «Generar» → resumen, tabla, detalle, filtro por proyecto, filtro de fechas y notas del informe de importación; **helper `moneyText` corregido** para importes ≥ 1.000 con el summary global |

### 2.5 Backend sin cambios; FE con fix de producto; on-prem y Railway

- **Backend:** T1225 **no toca `src/` de backend**. `backend-erp` queda en **`d1b3e5c5`** (sin
  commits ni push del backend en esta ronda; su pre-push de T1221 ya estaba verde).
- **Frontend:** `erp-frontend` incluye **cambio de producto FE** acotado (fix de la carrera,
  §2.2), aserción Karma, el spec nuevo y el fix del helper `moneyText` del spec F4 (§2.3), además
  del CHANGELOG #148. `git -C erp-frontend diff --stat` contra `055ff03a`: 3 archivos modificados
  (+56/−7: `landed-costs-form.component.ts` +29/−5, `landed-costs-form.component.spec.ts` +14/−0,
  `purchase-import-report-ui.spec.ts` +13/−2) + 1 spec nuevo (1 231 líneas); los 5 ficheros van en
  el commit FE de T1225 (árbol FE limpio).
- **On-prem.** **Actualización T1225 a `b.50/b.51`** (tags bumpados; demo b.50 y TLS b.51; el root
  confirma health/logs — 2/2 healthy — y conteos). Antes **b.48/b.49** (verificado en T1221). UAT
  `erp_uat2` no re-verificada por la redacción.
- **Railway.** Sigue **diferido** por decisión del usuario: el backend productivo continúa **sin
  verificar** desde T1218 (404 con `x-railway-fallback`; CLI sin sesión). T1225 no lo intenta ni lo
  trata como pendiente de esta ronda. Cuando se retome: `railway login`/panel → `/health` 200
  `prisma: up` → `/api-json` → logs → build → los dos espejos.

---

## 3. Resultados medidos

### 3.1 Run final (run 4; 5 specs + `auth.setup`, 10 tests) — CERRADO: 10/10 PASS

**Run 4 (final)** (`%TEMP%\purchase-audit-fase2\t1225-import-ui-run4.log` / `.json`; invocación
`node node_modules\@playwright\test\cli.js test e2e/purchase-import-estimate-ui.spec.ts
e2e/landed-cost-f3-ui.spec.ts e2e/landed-cost-f32-ui.spec.ts e2e/landed-cost-f33-ui.spec.ts
e2e/purchase-import-report-ui.spec.ts --project=chromium --workers=1 --reporter=line,json`;
Node **24.21.0**; Playwright 1.61.1; `retries=0`; inicio **17:33:15**, fin **17:43:06** local;
**593,3 s = 9,9 min** de pared; `stats.duration` 591,4 s; `EXIT=0`; **10 passed (9.9m)**;
`expected=10, skipped=0, unexpected=0, flaky=0`; `erp_test` restaurada **`bc82aba7d8ca`** en
**230 tablas**; 0 `timeout exceeded`/`prisma:error`/HTTP 429; sin incidentes de entorno).

| Spec (run 4 final) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 14 202 ms |
| `landed-cost-f3-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 7 953 · 3 684 ms (Σ11,6 s) |
| `landed-cost-f32-ui.spec.ts` (sin cambios) | 1 | **1/1 PASS** | 8 690 ms |
| `landed-cost-f33-ui.spec.ts` (sin cambios) | 3 | **3/3 PASS** | 5 104 · 3 048 · 2 669 ms (Σ10,8 s) |
| `purchase-import-estimate-ui.spec.ts` (nuevo; 1 231 líneas finales; el run 4 ejecutó la revisión previa de 1 232 líneas, −1 línea de cabecera) | 2 | **2/2 PASS** | 4 660 · 6 973 ms (Σ11,6 s) |
| `purchase-import-report-ui.spec.ts` (helper `moneyText` corregido) | 1 | **1/1 PASS** | 3 364 ms |

**Lectura del run final.** Pasan los **dos** tests del spec nuevo: el test 1 recorre el atajo directo
«Aplicar estimado» sobre el PDE nuevo (fix FE: misma instancia, badge «Estimado», URL
`/landed-costs/:id`, un solo alta + un solo apply-estimate) y el test 2 completa la regularización en
variación (estimado `SETTLED`, `varianceTotal` = **26,20**, asiento único, provisiones settled, F4
con tarjeta «Variación P&L» y clearing por UI). `purchase-import-report-ui` pasa con el summary
**global** `projectCount:5, pdeCount:7, expenseTotalBase:1319.2, capitalizedTotal:1243, cogsTotal:50,
varianceTotal:26.2, landedInInventory:1223, inventoryValue:37383, draftsIgnored:1` (el helper
`moneyText` con locale es-BO formatea `1.319,20`); ese summary es, además, la comprobación cruzada
del PDE final del caso: sobre los 1.093,00 de los 4 specs previos aporta **+226,20** de gasto real,
**+200** capitalizado al inventario, **+26,20** de variación P&L y **0** COGS (6 → 7 PDE aplicados).
Evidencia literal de los specs de landed-cost/F4 (run 4): `[F3.1] UI PDE OK · proyecto=IMP-F3-679068
· PDE=PDE-1 · FCP=FCP-1 · recepción=REC-1 · gasto=261,00 · entry=ASI-000050 (id=3407)` (y CSV:
`TIPO-F3-688953` id 304; 4 filas; rechazo de cuenta inexistente 400); `[F3.2] UI OK ·
proyecto=IMP-F32-694457 · FCP=FCP-2 (directa, ALM-02) · gasto=FCP-3 (261,00) · PDE=PDE-2 (id=579) ·
ASI=ASI-000053 (id=3410)`; `[F3.3]` LOT (PDE-3/580, ASI-000061, 180/20/200), SERIAL (PDE-4/581,
ASI-000058, 60/30/90), NONE (PDE-5/582, ASI-000060, 20/20), consola limpia; `[F4] UI OK ·
proyecto=IMP-F4-732263 · PDE=PDE-8 · FCP=FCP-6 · recepción=REC-5 · gasto=261,00 · capitalizado=261,00
· COGS=0,00 · landed=261,00 · existencia=33.522,00 · borradores ignorados=1` (proyecto filtrado:
`projectCount:1, pdeCount:1, expenseTotalBase:261, capitalizedTotal:261, varianceTotal:0`).
`auth.setup`: tenant comercial E2E id **377**, terminal POS `T-E2E-01` id 17.

### 3.2 Antecedentes: run 1, run 2 y run 3 (triage)

**Run 1** (`%TEMP%\purchase-audit-fase2\t1225-import-ui-run1.log` / `.json`; invocación
`node node_modules\@playwright\test\cli.js test e2e/purchase-import-estimate-ui.spec.ts
e2e/landed-cost-f3-ui.spec.ts e2e/landed-cost-f32-ui.spec.ts e2e/landed-cost-f33-ui.spec.ts
e2e/purchase-import-report-ui.spec.ts --project=chromium --workers=1 --reporter=line,json`;
Node **24.21.0**; Playwright 1.61.1; inicio **16:50:42** local, fin **17:01:46**; **664,6 s = 11,1 min**
de pared; `stats.duration` 663,5 s; `EXIT=1`; **7 passed · 2 failed · 1 did not run**;
`expected=7, skipped=1, unexpected=2, flaky=0`; `erp_test` restaurada **`eebbd0d61676`** en
**230 tablas**).

| Spec (run 1) | Tests | Resultado | Duraciones |
|---|---|---|---|
| `auth.setup.ts` | 1 | **passed** | 11 565 ms |
| `landed-cost-f3-ui.spec.ts` (sin cambios) | 2 | **2/2 PASS** | 6 418 · 2 972 ms (Σ9,4 s) |
| `landed-cost-f32-ui.spec.ts` (sin cambios) | 1 | **1/1 PASS** | 7 747 ms |
| `landed-cost-f33-ui.spec.ts` (sin cambios) | 3 | **3/3 PASS** | 4 842 · 3 197 · 2 826 ms (Σ10,9 s) |
| `purchase-import-estimate-ui.spec.ts` (versión run 1: 1 154 líneas) | 2 | **1 failed** (L544, 34 129 ms) · **1 did not run** (serial) | — |
| `purchase-import-report-ui.spec.ts` (sin cambios) | 1 | **1 failed** (L697, 17 507 ms) | — |

**Fallo 1 (spec nuevo, versión run 1): defecto real de UI.** El `POST
/landed-costs/:id/apply-estimate` respondió **201** con `APPLIED`/`isEstimate`/`varianceMode` y
**todas** las aserciones de la respuesta pasaron (L631-659), pero a los 30 s la pantalla seguía en
**«Borrador»** (PDE-6; `error-context.md`: badge «Borrador», banner «Aplicar estimado», botones
«Aplicar estimado»/«Aplicar costeo», pestaña «Cabecera»): faltaba
`landed-cost-status-banner`. Triage: **carrera de UI** (§2.2) — `persist()` navegaba a
`/landed-costs/:id` sin esperar, la instancia nueva cargaba el DRAFT previo al `apply-estimate` y
la vieja (destruida) recibía el APPLIED. **No era defecto de la aserción**: el test recorre el
atajo que la ayuda de la pantalla documenta. Se autorizó y aplicó el **fix FE** (§2.2).

**Fallo 2 (`purchase-import-report-ui`, L697): defecto de spec preexistente.** Esperaba
`Bs 1093,00` y la UI pintó `Bs 1.093,00`; `moneyText` sin separador de miles contra un summary
global **1.093,00** = f3 (261) + f32 (261) + f33 (200+90+20) + F4 (261). El estimado APPLIED del
caso T1225 **no** suma (`pdeCount=6`, sin el estimado). No es defecto de producto: la UI formatea
correctamente. Se corrigió el helper (`moneyText` con locale es-BO, §2.3).

**Run 2** (`t1225-import-ui-run2.log` / `.json`; invocación con **sólo 2 specs**:
`e2e/purchase-import-estimate-ui.spec.ts e2e/purchase-import-report-ui.spec.ts --project=chromium
--workers=1 --reporter=line,json`; inicio **17:03:28**, fin **17:11:42**; **493,8 s = 8,2 min**;
`EXIT=1`; **2 passed · 1 failed · 1 did not run**; `erp_test` restaurada **`feb4135b1d59`** en
230 tablas). Antecedente **no final**: el spec nuevo se había adaptado a «Guardar borrador →
Aplicar estimado» (1 228 líneas) y falló en el `toHaveCount(1)` de las filas de gasto (L667), 20 s
y 0 filas; tras «Guardar borrador» la app navega a `/landed-costs/<id>` y la instancia nueva abre
en la pestaña **Cabecera** (`Detalle` sólo en el badge «1»), y el test buscaba las filas sin volver
a `abrirEtapa(page, 'Detalle')`: **fallo de la adaptación, no de producto**. `purchase-import-report-ui`
pasó en solitario (`projectCount:1, pdeCount:1, expenseTotalBase:261`, 261 < 1.000 → `moneyText`
sin miles coincidía). Con el fix FE autorizado (§2.2) se descartó la adaptación: el spec final
vuelve al atajo directo y afirma el fix; el helper del F4 queda corregido para que el run
combinado no dependa del total.

**Run 3** (`t1225-import-ui-run3.log` / `.json`; invocación de los **5 specs**:
`e2e/purchase-import-estimate-ui.spec.ts e2e/landed-cost-f3-ui.spec.ts e2e/landed-cost-f32-ui.spec.ts
e2e/landed-cost-f33-ui.spec.ts e2e/purchase-import-report-ui.spec.ts --project=chromium --workers=1
--reporter=line,json`; inicio **17:17:22**, fin **17:30:34**; **793,9 s = 13,2 min**; `EXIT=1`;
**9 passed · 1 failed**; `erp_test` restaurada **`f28c1921d1f0`** en 230 tablas). El spec ya tenía
el **fix FE** de la carrera y el atajo directo, el helper `moneyText` estaba corregido y `auth.setup`
+ `landed-cost-f3-ui` 2/2 + `f32` 1/1 + `f33` 3/3 + **test 1** del spec nuevo + `purchase-import-report-ui`
(summary global **1.093,00**) **pasaron**: el fix FE y el del helper quedaron afirmados. **Único
fallo: test 2** (`purchase-import-estimate-ui` L824) en `expect(confirmApply).toBeVisible()` (L997,
`app-confirm-dialog` «Sí, aplicar», 15 s). **Triage: timing del propio spec, no de producto.** El
test usaba `applyButton = page.locator('luna-button', {hasText:'Aplicar costeo'})` +
`toBeEnabled()` sobre el **host** custom, que no refleja el `[disabled]` del `<button>` interno, y
**clicó antes de que el reparto estuviera cuadrado**: justo tras «Guardar borrador» + navegación a
`/landed-costs/:id`, `load()` fija `preview = buildPreviewFromDoc(doc)` y el `refreshPreview()`
(debounce 250 ms) aún no había traído la `Diferencia Bs 0,00`; `apply()` hace
`if (!this.differenceIsZero) { toast.error('El reparto no cuadra con los gastos: revise los criterios
antes de aplicar'); return; }` y **no abre el diálogo**. Captura: PDE-7 «Borrador», total gastos
**226,20** Bs (bruto 260 × 0,87 = 226,20 → `varianceEsperada` = **26,20**, no 60), banner «Hay gastos
trazados… use «Aplicar costeo»», botón «Aplicar costeo» visible; sin diálogo. **Corrección del
spec:** esperar al **`<button>` interno** (`applyButton.locator('button')`) a que esté habilitado
—que equivale a esperar el preview cuadrado; mismo patrón que `landed-cost-f32-ui`, que espera
`Diferencia` = `Bs 0,00` antes de pulsar— y con eso se lanza el **run 4 final**.
`t1225-run3-nonserver.txt` recoge el recorte no-servidor del log.

### 3.3 Cobertura de la spec nueva (qué queda afirmado por interfaz)

| Afirmación | Cómo se mide | Evidencia |
|---|---|---|
| **Hueco previo real**: ningún Playwright usaba estimados/variación | `git grep -l -E 'apply-estimate\|varianceTotal\|estimateId' -- e2e` en `erp-frontend` (HEAD `055ff03a`, antes de T1225): **0 archivos**; sólo el nuevo spec de T1225 los usa | §1, §2.1 |
| **Atajo «Aplicar estimado» sobre PDE nuevo** (fix FE) | un `POST /landed-costs` 201 (DRAFT) + un `POST /landed-costs/:id/apply-estimate` 201; sin doble POST; pantalla «Estimado devengado», badge «Estimado» y URL `/landed-costs/:id` en la misma instancia | test 1 |
| **Estimado devengado** | «Copiar a → Precio de Entrega» → gasto manual 200 → «Aplicar estimado» → `APPLIED`/`isEstimate=true`/`varianceMode=true`/`varianceTotal=0`; gasto con cuenta de **provisión** y snapshot de variación | test 1 |
| **Asiento del estimado** | 1 asiento `POSTED`: Dr Inventario 200 / Cr Provisión 200; sin gasto ni variación | test 1 |
| **Provisiones pendientes y F4 que excluye el estimado** | `landed-cost-provisions?projectId`: `estimates=1`, `pendingAmountBase=200`, `settled=[]`; F4 `pdeCount=0`, `varianceTotal=0` | test 1 |
| **PDE final con gasto real por UI** | FCP de gasto real (API) → segunda copia a PDE → auto-carga 1 gasto → tipo → «Guardar borrador» (201 DRAFT con traza a la FCP de gasto) → «Aplicar costeo» (201) → `APPLIED`/`isEstimate=false`/`varianceMode=true`/`estimateId`/`varianceTotal=Δ`/`capitalizedTotal=200`/`cogsTotal=0` | test 2 |
| **Regularización en variación** | estimado `SETTLED` (mismo `transactionId`, `settledByLandedCostId=final`); asiento único Dr Provisión 200 + Dr Variación Δ / Cr Gasto real; sin inventario | test 2 |
| **Provisiones settled** | `estimates=0`, `pendingAmountBase=0`, `settledEstimates=1`, `settledVarianceBase=Δ`; `settled[]` con estimado vs real y `varianceMode=true` | test 2 |
| **F4 con variación P&L por UI + API** | informe `/reports/purchase-imports`: `pdeCount=1`, `varianceTotal=Δ`, `capitalizedTotal=200`, `cogsTotal=0`; tarjeta `purchase-import-card-variance` = `Bs +Δ`; fila del PDE con origen y `+Δ` | test 2 |
| **Clearing por UI** | `/reports/landed-cost-clearing`: fila `clearing-report-settled-row-<finalId>` con final, estimado y `+Δ`; modo variación; `clearing-report-provisions-empty` visible | test 2 |
| **Regresión de landed-cost/F4 existente** | 4 specs en la misma invocación: F3.1 (2), F3.2 (1), F3.3 (3), F4 report (1) | run 1 y run 3: f3/f32/f33 **6/6**; run 3: F4 con summary global **1.093,00** PASS; run final (run 4): 4 specs **7/7** (f3 2/2, f32 1/1, f33 3/3, F4 1/1 con summary global 1.319,20) PASS |

### 3.4 Recuento de suites y cobertura

| Medida | Resultado | Evidencia |
|---|---|---|
| `test/*.e2e-spec.ts` en `backend-erp` | **197** (sin cambios: T1225 no toca backend) | conteo directo, 2026-12-22 |
| Playwright (`erp-frontend/e2e/**/*.spec.ts`) | **191 → 192** (+`purchase-import-estimate-ui.spec.ts`, 2 tests) | conteo directo; `git status` FE |
| Specs Playwright tocados | **1 nuevo** (`purchase-import-estimate-ui.spec.ts`); **1 modificado** con fix de helper (`purchase-import-report-ui.spec.ts`); `landed-cost-f3-ui`, `f32`, `f33` y `auth.setup.ts` **sin cambios** | `git -C erp-frontend status --short`; `git diff --numstat` |
| From-zero | **21 tests** (sin cambios: T1225 no toca `recorrido-humano-desde-cero.spec.ts`) | `git status` FE |
| Karma (dirigida, `landed-costs-form.component.spec.ts`) | **87/87 SUCCESS** (`TOTAL: 87 SUCCESS`; `EXIT=0`; 82,1 s; build 51,8 s) | `t1225-karma-landed-costs.log` |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1225-agents-figures.log` |
| Planes actualizados | T1224, T1223, T1222, T1221 y T1220 («Actualización T1225»); este plan | este repo |

### 3.5 Gates de la documentación T1225

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4357 ficheros (raíz 375 + backend-erp 1774 + erp-frontend 2208; corrido con FE commiteado `23e881d1`: la spec nueva ya cuenta); R1 **0**; R2 **24**, las 24 cubiertas por declaración (0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas) | `docs-t1225-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **12 entradas**: plan T1225 (completo), fila T1225 de `AUDIT.md`, añadidos de CHANGELOG #148, spec nuevo (completo), añadidos de `purchase-import-report-ui.spec.ts`, `landed-costs-form.component.ts` y `.spec.ts`, y añadidos de T1224/T1223/T1222/T1221/T1220 | `docs-t1225-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768** (sin cambios) | `docs-t1225-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0`, `BE_EXIT=0`, `FE_EXIT=0`; sólo avisos LF→CRLF de git en docs y CHANGELOG) | `docs-t1225-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | **exit 0**, 0 errores (`tsc --noEmit -p tsconfig.e2e.json`) | `docs-t1225-typecheck-e2e.log` |

**Todos los gates de la redacción en verde** (encoding + R1/R2 + `audit:agents-figures` 30/30 + `git diff --check` + `typecheck:e2e`). Los del agente `t1221-playwright` (FE), en §3.6.

### 3.6 Gates del agente `t1221-playwright` (FE; según su reporte al root)

| Gate | Resultado |
|---|---|
| `prettier --check` (4 ficheros) | exit 0 |
| `npm run typecheck:e2e` | exit 0 |
| `eslint` (3 TS) | 0 |
| `audit:e2e-conditional` | 57 hallazgos, 0 nuevos |
| `npm run audit:ci` | **EXIT 0** (82,8 s) |
| fixtures | verde |
| `git diff --check` | 0 |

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

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Run final (run 4) combinado de los 5 specs — CERRADO: 10/10 PASS.** Una invocación
   (`node node_modules\@playwright\test\cli.js test e2e/purchase-import-estimate-ui.spec.ts
   e2e/landed-cost-f3-ui.spec.ts e2e/landed-cost-f32-ui.spec.ts e2e/landed-cost-f33-ui.spec.ts
   e2e/purchase-import-report-ui.spec.ts --project=chromium --workers=1 --reporter=line,json`;
   Node **24.21.0**; Playwright 1.61.1; inicio **17:33:15** local): **10/10 PASS** (593,3 s / 9,9 min; `EXIT=0`; `erp_test` restaurada `bc82aba7d8ca`, 230 tablas): `auth.setup` + `purchase-import-estimate-ui` 2/2 + `landed-cost-f3-ui` 2/2 + `f32` 1/1 + `f33` 3/3 + `purchase-import-report-ui` 1/1.
   Antecedentes: run 1 (5 specs) 7 passed · 2 failed · 1 did not run (11,1 min; `eebbd0d61676`);
   run 2 (spec adaptado + F4 aislado) 2 passed · 1 failed · 1 did not run (8,2 min;
   `feb4135b1d59`); run 3 (5 specs; fix FE y helper ya dentro) 9 passed · 1 failed (13,2 min;
   `f28c1921d1f0`; fallo de timing del test 2, corregido); ver §3.2.
2. **Fix FE de producto y fix del helper `moneyText` — HECHOS y medidos** (§2.2/§2.3): Karma
   `landed-costs-form` **87/87 SUCCESS**; `git diff --numstat` FE: +29/−5, +14/−0, +13/−2.
   La verificación final (Karma completa/pre-push, bundle, `ci:local`) la corre el root.
3. **Hashes y cierre — CERRADOS por root:** FE `23e881d1`; raíz `2765601`; cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1225.log`), Karma focal `landed-costs-form` **87/87 SUCCESS** (82 s; `t1225-karma-landed-costs.log`), `ci:local` **13 pasos en verde** (`root-push-t1225.log`), Playwright **10/10** (5 specs + `auth.setup`; 593,3 s / 9,9 min; `purchase-import-estimate-ui` 2/2, `landed-cost-f3-ui` 2/2, `f32` 1/1, `f33` 3/3, `purchase-import-report-ui` 1/1; `erp_test` restaurada `bc82aba7d8ca`), **fix FE** `landed-costs-form.component.ts` (+29/−5; `persist({navigate:false})` + `Location.replaceState`; «Aplicar estimado» directo sobre PDE nuevo queda APPLIED en la misma pantalla; exactamente 2 POST), Karma +14, `moneyText` locale-aware (+13/−2), spec nuevo 2 tests; **on-prem actualizado T1225**: demo **b.50** (632 s; `SaleInvoice=1`; health 200) y TLS **b.51** (181 s; `SaleInvoice=2`; health 200), 2/2 healthy, conteos idénticos; antes b.48/b.49. **BE sin cambios** `d1b3e5c5` (origin=deploy; pre-push BE de T1221 ya verde); FE origin `23e881d1`, raíz `2765601`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **21 tests**.
4. **On-prem — actualización T1225 HECHA:** **b.50/b.51** (demo b.50 632 s, `SaleInvoice=1`; TLS b.51 181 s, `SaleInvoice=2`; health 200; 2/2 healthy; conteos idénticos). Antes b.48/b.49 (verificado en T1221); UAT `erp_uat2` no re-verificada por la redacción.
5. **Railway — diferido** por decisión del usuario; no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

6. **M21 — importación/landed-cost desde cero (from-zero):** sigue **no incluido** (límite y
   propuesta de T1224 §2.3). T1225 **no** es M21: es variación desde FCP directa sobre el **tenant
   default seed** con setup API de proyecto/tipo/FCP. Decidir alcance con el usuario antes de abrir
   M21 en `recorrido-humano-desde-cero.spec.ts`.
7. **Estimados/variación — límites de la cobertura T1225:** la spec cubre **modo variación desde
   FCP directa**; **no** cubre la captura/edición de costos estimados en **FRC** ni en **PO** por
   UI (sólo tienen Karma y E2E backend), ni la edición por UI de **plantilla/cuentas** del tipo de
   gasto (el tipo con provisión/variación se configura por API), ni el **modo estándar** (sin
   `varianceAccountId`: estimado anulado y real a inventario), ni los rechazos 400 (política mixta,
   gasto trazado a factura real, tipo sin provisión), ni la anulación del PDE final en variación
   (E2E backend).
8. **Carrera de «Aplicar estimado» — fix FE:** cubierta por el test 1 del spec nuevo y por Karma
   del componente; límite: sólo aplica al atajo sobre PDE **nuevo** con ruta sin id (el camino con
   borrador ya guardado no navega); si en el futuro cambia el router o el flujo de persistencia,
   conservar el contrato «un alta, un apply-estimate, misma instancia, URL `/landed-costs/:id`».
9. **Anulación de factura por UI — límites de M20** (T1224): cubre una factura de venta a crédito
   (OPEN) de hoy; no factura cobrada/parcialmente cobrada, ni compra, ni fecha distinta de hoy.
10. **From-zero M19/M18:** siguen como en T1223/T1224 — faltan por UI: NC de factura ya cobrada,
    NC de reserva (FRV), devolución física, aplicación del saldo a favor; cierre de la gestión real
    2026 con saldos de resultados.
11. **Comisiones por UI:** siguen los límites de T1223 (anulación/reverso de `POSTED` desde la UI,
    `accrue`, tramos por UI); no se tocó en T1225.
12. **Importación masiva por UI** sigue sin Playwright dedicado nuevo; el backend HTTP quedó en
    T1220 (`bulk-import` 20/20).
13. **`PUT /discount-groups/:grupo` sin `discountPct` = 0 %** (límite declarado de T1221): sigue
    igual; si producto quiere «conservar el anterior», es un cambio de contrato.
14. **Retenciones, IUE/RC-IVA/IT e importación (T05–T11) en el tenant from-zero** (siguen NA).
15. **Suite backend completa (197 `e2e-spec`)** y Playwright funcional completo: no corridos por
    esta redacción. Capturas durables y aserción global de consola; inmutabilidad criptográfica;
    `erp_db` con `prisma migrate status` en el checklist.

**P2 — cuando se retome:**

16. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
17. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda; backfill de los 49 cobros históricos
    con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1225 (a tener en cuenta al seguir):**

- **(a) El hueco era real y de cobertura, no de producto:** `git grep` de `apply-estimate`,
  `estimateId` y `varianceTotal` en `erp-frontend/e2e` (HEAD `055ff03a`) daba **0 archivos**; la
  lógica ya estaba en backend y en Karma.
- **(b) Defecto real de UI — carrera de «Aplicar estimado» sobre PDE nuevo (corregido):** la
  ayuda de la pantalla y la Karma del camino FCP directa prometen aplicar sin guardar antes; en el
  navegador real, `persist()` navegaba a `/landed-costs/:id` (ruta distinta de `new`), la instancia
  nueva cargaba el DRAFT previo al `apply-estimate` y la vista quedaba en «Borrador» con el backend
  APPLIED. Corregido con `persist({navigate:false})` + `Location.replaceState`; Karma del
  componente no lo cazaba porque mockea router/servicio. Lección: un mock de router puede esconder
  una carrera de instancias; el Playwright real la vio.
- **(c) Fragilidad de spec — `moneyText` sin separador de miles (corregido):** las aserciones de
  texto exacto sobre un summary **global** dependían de que el total fuera < 1.000; con la
  invocación de 5 specs el total es 1.093,00. Ahora `moneyText` usa `toLocaleString('es-BO')`.
  Quien agregue más specs que dejen PDE aplicados en la misma corrida ya no rompe el F4.
- **(d) La configuración previa del tipo de gasto va por API:** el seed no trae tipos con
  `accrualAccountId`/`varianceAccountId` y la pantalla del maestro es opt-in; la spec crea
  `T1225-F-<stamp>` por `POST /landed-cost-types`. Quien replique el recorrido necesita un tipo con
  provisión y variación antes de estimar.
- **(e) El estimado no cuenta en F4:** con el estimado `APPLIED`, F4 devuelve `pdeCount=0` y
  `varianceTotal=0`; sólo el PDE final `APPLIED` (no estimado) entra en F4 con variación.
- **(f) La auto-carga del gasto real:** al repetir «Copiar a → Precio de Entrega» sobre la misma
  FCP directa, la auto-carga trae **1 gasto** del proyecto desde `project-expenses`; el borrador
  conserva la traza a la FCP de gasto (no así el estimado, que nace sin traza a factura real).
- **(g) El estimado conserva su asiento/`transactionId` al pasar a `SETTLED`:** la regularización
  es un asiento **único** del PDE final (Dr Provisión + Dr Variación / Cr Gasto real), sin tocar
  inventario ni el asiento del estimado.
- **(h) Documental:** `AGENTS.md` y la declaración **no cambian** (`date-class-apariciones` 1768;
  `audit:agents-figures` 30/30); Playwright pasa de 191 a **192 specs** sólo por el spec nuevo.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de Playwright viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1225-import-ui-run4.log` / `.json` / `t1225-run4-nonserver.txt` | **Run final (run 4)**: **10/10 PASS** (5 specs + `auth.setup` = 10 tests); 593,3 s (9,9 min); `EXIT=0`; `erp_test` restaurada `bc82aba7d8ca` (230 tablas); `[F4] GET sin filtros`: `projectCount:5, pdeCount:7, expenseTotalBase:1319.2, capitalizedTotal:1243, cogsTotal:50, varianceTotal:26.2` (el PDE final suma 226,20 / 200 / 26,20) |
| `%TEMP%\purchase-audit-fase2\t1225-import-ui-run3.log` / `.json` / `t1225-run3-nonserver.txt` | **Run 3 (antecedente)**: 9 passed · 1 failed; 793,9 s (13,2 min); `EXIT=1`; `erp_test` restaurada `f28c1921d1f0` (230 tablas). Pasaron auth.setup, f3 2/2, f32 1/1, f33 3/3, test 1 (fix FE) y F4 (1.093,00 con `moneyText` corregido); falló test 2 por timing del spec (clicó «Aplicar costeo» antes de que el preview dejara Diferencia 0,00) |
| `%TEMP%\purchase-audit-fase2\t1225-import-ui-run1.log` / `.json` / `t1225-run1-errors.txt` | **Run 1 (antecedente)**: 7 passed · 2 failed · 1 did not run; 664,6 s (11,1 min); `EXIT=1`; `erp_test` restaurada `eebbd0d61676` (230 tablas). Fallos: spec nuevo (carrera UI; PDE-6 en Borrador 30 s tras el 201) y `purchase-import-report-ui` (`moneyText` sin miles: «1093,00» vs «1.093,00») |
| `%TEMP%\purchase-audit-fase2\t1225-import-ui-run2.log` / `.json` | **Run 2 (antecedente)**: 2 passed · 1 failed · 1 did not run; 493,8 s (8,2 min); `EXIT=1`; `erp_test` restaurada `feb4135b1d59` (230 tablas). Spec adaptado a «Guardar borrador → Aplicar estimado» falló en L667 (0 filas; tras guardar, la pantalla abre en «Cabecera» sin reabrir «Detalle»); F4 aislado pasó (261) |
| `%TEMP%\purchase-audit-fase2\t1225-karma-landed-costs.log` | Karma dirigida de `landed-costs-form.component.spec.ts`: **87/87 SUCCESS** (`TOTAL: 87 SUCCESS`; `EXIT=0`; 82,1 s; build 51,8 s) |
| `erp-frontend/test-results/purchase-import-estimate-u-70cde-…/` y `…u-7eb07-…/` | Capturas y `error-context.md` de los fallos de run 1 (pantalla en «Borrador» tras el `apply-estimate` 201), run 2 («Cabecera» seleccionada tras «Guardar borrador») y run 3 (PDE-7 «Borrador», total gastos 226,20, sin diálogo tras el clic prematuro) |
| `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` | Spec nuevo (48 591 B, 1 231 líneas, 2 tests seriales; commit FE T1225): modo variación desde FCP directa por UI (§2.1) |
| `erp-frontend/src/app/pages/landed-costs/landed-costs-form.component.ts` (+29/−5) y `.spec.ts` (+14/−0) | Fix FE de la carrera «Aplicar estimado» sobre PDE nuevo y aserción Karma (§2.2) |
| `erp-frontend/e2e/purchase-import-report-ui.spec.ts` (+13/−2) | Fix del helper `moneyText` (locale es-BO con miles) (§2.3) |
| `erp-frontend/e2e/landed-cost-f3-ui.spec.ts`, `landed-cost-f32-ui.spec.ts`, `landed-cost-f33-ui.spec.ts` | Los 3 specs existentes re-verificados sin cambios (§2.4) |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1225; M21 (importación/landed-cost desde cero) sigue pendiente y fuera de esta ronda |
| `docs-t1225-*` | Gates de la redacción (§3.5): encoding, R1/R2 añadido/new, `audit:agents-figures` 30/30, `git diff --check`, `typecheck:e2e` |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1225-*` y los artefactos de
`erp-frontend/test-results/` (capturas/`error-context.md` de los fallos de run 1, run 2 y run 3);
no hay `e2e-cert-retain.config.ts` en el árbol (los runs usaron el arnés normal); **no se commitea
ningún temporal**.

---

## 6. Límites honestos

- **BE sin cambios; FE con un fix de producto acotado:** T1225 añade el spec nuevo, corrige en
  `landed-costs-form.component.ts` la carrera de «Aplicar estimado» sobre PDE nuevo (+ Karma), y
  corrige el helper `moneyText` de `purchase-import-report-ui`. `backend-erp` queda en
  `d1b3e5c5`; no hay migración ni cambio de contrato backend. **On-prem**: actualización T1225 a **b.50/b.51**
  (root confirma health/logs 2/2 healthy); antes b.48/b.49.
- **Cobertura nueva = modo variación desde FCP directa sobre el tenant default seed**, con setup
  API propio de proyecto, tipo de gasto (provisión+variación) y FCP directa; **no** es importación
  /landed-cost **desde cero** (M21 sigue pendiente) ni el modo **estándar** (sin
  `varianceAccountId`), ni la captura de estimados en **FRC/PO** por UI, ni la edición por UI del
  tipo/plantilla, ni rechazos 400 de política mixta/gasto trazado/tipo sin provisión, ni la
  anulación del PDE final (E2E backend).
- **Spec nueva y arnés:** los datos del caso (proyecto, tipo, FCP directa, FCP de gasto real,
  estimado y PDE final) son propios de la corrida; `afterAll` no anula (el arnés de Playwright
  vuelca y restaura `erp_test`). Importes: `ESTIMATE_AMOUNT=200`, `GOODS_QTY=10`,
  `GOODS_PRICE=100`, `REAL_EXPENSE_GROSS=260`; `realBase`/`varianceEsperada` se leen de la API (no
  se fijan a mano en las aserciones; esperado: bruto 260 → base 226,20 → variación 26,20).
- **Run final (run 4):** **10/10 PASS** (593,3 s / 9,9 min; `EXIT=0`; `erp_test` restaurada `bc82aba7d8ca`, 230 tablas); run 1 (7 passed · 2 failed · 1 did not run;
  11,1 min; `eebbd0d61676`), run 2 (2 passed · 1 failed · 1 did not run; 8,2 min; `feb4135b1d59`) y
  run 3 (9 passed · 1 failed; 13,2 min; `f28c1921d1f0`) quedan como antecedentes con su triage
  (§3.2): defecto real de UI (corregido) + defecto de spec preexistente (corregido) en run 1; fallo
  de la adaptación del spec en run 2 (no de producto); fallo de timing del test 2 en run 3 (spec,
  corregido: esperar el `<button>` interno / Diferencia 0,00 antes de pulsar). Ninguno de los runs
  1–3 es el resultado final.
- **Karma:** la dirigida del componente (`landed-costs-form.component.spec.ts`) dio **87/87
  SUCCESS**; la Karma completa (5.802) y el pre-push los corre el root.
- **On-prem:** actualización T1225 a **b.50/b.51** (root confirma health/logs 2/2 healthy). UAT
  `erp_uat2` no re-verificada.
- **No se corrieron** la suite backend completa (197 `e2e-spec`) ni el Playwright funcional completo
  ni el pre-push; los verifica el root (ver cierre).
- **Railway diferido** por decisión del usuario: el backend productivo sigue **sin verificar** desde
  T1218 (404 fallback, CLI sin sesión).
- **Huecos previos que siguen abiertos:** M21 (importación/landed-cost desde cero por UI); T05–T11
  NA en from-zero; inmutabilidad criptográfica no existe; `erp_db` con drift (no es base de
  certificación); `audit:line-accounts` y `audit:copiar-a:check` siguen como estaban.
- **`AGENTS.md`:** `audit:agents-figures` queda **VERDE 30/30** con `date-class-apariciones` en
  **1768** (sin cambios). `docs/plans/recorrido-humano-desde-cero.md` no se toca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas, pre-push. Los `docs-t1225-*` son de la redacción, no sustituyen al cierre del
  root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~`PENDIENTE_IMPORT_UI`~~ | **RESUELTO** en cabecera/§0/§3.1/§3.3/§3.5/§4/§5/§6/§7 | **Run final (run 4) 10/10 PASS** (593,3 s / 9,9 min; `EXIT=0`; `erp_test` restaurada `bc82aba7d8ca`, 230 tablas; por spec: `purchase-import-estimate-ui` 2/2 [4 660 · 6 973 ms], `landed-cost-f3-ui` 2/2 [7 953 · 3 684 ms], `landed-cost-f32-ui` 1/1 [8 690 ms], `landed-cost-f33-ui` 3/3 [5 104 · 3 048 · 2 669 ms], `purchase-import-report-ui` 1/1 [3 364 ms] + `auth.setup` [14 202 ms]); `t1225-import-ui-run4.log`/`.json` |
| `23e881d1` | cabecera, §4, §7 | **Puesto**: commit de `erp-frontend` T1225 (spec nuevo + fix FE + fix `moneyText` + Karma + CHANGELOG #148; origin) |
| `2765601` | cabecera, §4, §7 | **Puesto**: SHA del commit raíz T1225 (commit D + cierre) |
| cierre verificado (root) | cabecera, §4, §7 | **Puesto**: pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1225.log`), Karma focal `landed-costs-form` **87/87 SUCCESS** (82 s; `t1225-karma-landed-costs.log`), `ci:local` **13 pasos en verde** (`root-push-t1225.log`), Playwright **10/10** (5 specs + `auth.setup`; 593,3 s / 9,9 min; `purchase-import-estimate-ui` 2/2, `landed-cost-f3-ui` 2/2, `f32` 1/1, `f33` 3/3, `purchase-import-report-ui` 1/1; `erp_test` restaurada `bc82aba7d8ca`), **fix FE** `landed-costs-form.component.ts` (+29/−5; `persist({navigate:false})` + `Location.replaceState`; «Aplicar estimado» directo sobre PDE nuevo queda APPLIED en la misma pantalla; exactamente 2 POST), Karma +14, `moneyText` locale-aware (+13/−2), spec nuevo 2 tests; **on-prem actualizado T1225**: demo **b.50** (632 s; `SaleInvoice=1`; health 200) y TLS **b.51** (181 s; `SaleInvoice=2`; health 200), 2/2 healthy, conteos idénticos; antes b.48/b.49. **BE sin cambios** `d1b3e5c5` (origin=deploy; pre-push BE de T1221 ya verde); FE origin `23e881d1`, raíz `2765601`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **21 tests**. |
| `d1b3e5c5` | cabecera, §2.5, §4, §6, §7 | **Puesto**: commit de `backend-erp` T1221 (sin cambios en T1222–T1225; origin = deploy) |
| on-prem b.50/b.51 | cabecera, §0, §2.5, §4, §6, §7 | **Puesto**: actualización T1225 a b.50/b.51 HECHA (demo b.50 632 s, `SaleInvoice=1`; TLS b.51 181 s, `SaleInvoice=2`; health 200; 2/2 healthy; conteos idénticos); antes b.48/b.49 (verificado en T1221) |
| Placeholder de la redacción | este plan | `docs-t1225` (task-156): creó este plan, actualizó T1224/T1223/T1222/T1221/T1220, `AUDIT.md` y CHANGELOG FE #148; no tocó producto, tests ni el plan from-zero; **no commiteó** |

**Cierre de la redacción:** `docs-t1225` (task-156) creó este plan, añadió «Actualización T1225» en
T1224/T1223/T1222/T1221/T1220, la fila T1225 de `AUDIT.md` (2 celdas, CRLF preservado, pipes
escapados) y la entrada **#148** de `erp-frontend/CHANGELOG.md`; con los resultados del run final y
los gates de la redacción **escritos y verificados** (§3.5). **No tocó** producto ni tests (el fix
FE y el helper `moneyText` son de `t1221-playwright`) ni
`docs/plans/recorrido-humano-desde-cero.md` ni commiteó. `PENDIENTE_IMPORT_UI` queda **resuelto** con el run 4 final (**10/10 PASS**, 9,9 min; `bc82aba7d8ca`);
Cerrados por el root: FE `23e881d1`, raíz `2765601`, cierre verificado (root): pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,7 kB** (techos **163 / 2375**; `root-fe-push-t1225.log`), Karma focal `landed-costs-form` **87/87 SUCCESS** (82 s; `t1225-karma-landed-costs.log`), `ci:local` **13 pasos en verde** (`root-push-t1225.log`), Playwright **10/10** (5 specs + `auth.setup`; 593,3 s / 9,9 min; `purchase-import-estimate-ui` 2/2, `landed-cost-f3-ui` 2/2, `f32` 1/1, `f33` 3/3, `purchase-import-report-ui` 1/1; `erp_test` restaurada `bc82aba7d8ca`), **fix FE** `landed-costs-form.component.ts` (+29/−5; `persist({navigate:false})` + `Location.replaceState`; «Aplicar estimado» directo sobre PDE nuevo queda APPLIED en la misma pantalla; exactamente 2 POST), Karma +14, `moneyText` locale-aware (+13/−2), spec nuevo 2 tests; **on-prem actualizado T1225**: demo **b.50** (632 s; `SaleInvoice=1`; health 200) y TLS **b.51** (181 s; `SaleInvoice=2`; health 200), 2/2 healthy, conteos idénticos; antes b.48/b.49. **BE sin cambios** `d1b3e5c5` (origin=deploy; pre-push BE de T1221 ya verde); FE origin `23e881d1`, raíz `2765601`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **192** specs; from-zero **21 tests**. On-prem **b.50/b.51** actualizado (demo 632 s; TLS 181 s; health 200; conteos idénticos).
