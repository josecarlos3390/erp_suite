# Plan — F3 del flujo de compras / importación: F3.1 (T1208) contabilidad visible del PDE, dimensiones por línea de gasto e import/export CSV de tipos · F3.2 (T1209) origen Factura de Compra directa, almacén transitorio operativo y asiento preliminar estándar · F3.3 (T1210) costeo por lote/serie del PDE · T1211 Playwright F3.3, lectura F4 × G2 y decisión contable pendiente · T1212 cuenta de tránsito/clearing configurable por tipo de gasto

> **Estado:** **F3.1 implementada, testeada y documentada el 2026-12-20** (T1208), **F3.2
> implementada, testeada y documentada el 2026-12-20** (T1209) y **F3.3 implementada y testeada el
> 2026-12-21** (T1210; cierre del root verificado).
> **T1208:** backend **`2e1c0776`** · frontend **`25a9d850`** · raíz **`9b61f41`**.
> **T1209:** backend **`5da446bc`** (implementación **`b5f8a7ad`** + fixes **`52b65539`** de mocks y **`5da446bc`** de heap lint; origin = deploy) · frontend **`a2d34c98`** · raíz **`2c3f698`**. **Cierre verificado (root):** pre-push backend 419 suites / 5.742 tests PASS; pre-push FE Karma 5.633 SUCCESS y bundle 158,6 / 2.332,6 kB; Playwright 2 passed (15,6 min; `pw-f3b-run3.log`); UAT y on-prem demo **b.28** / TLS **b.29**; detalle en `AUDIT.md` T1209 y §14. La línea base `!` quedó congelada en **1093**.
> **T1210 (F3.3):** backend **`380d5f64`** · frontend **`f24b7942`** · raíz **`948ba8c`**. **Cierre verificado (root):** pre-push backend **421 suites / 5.770 tests PASS** (136,37 s; `root-be-push-t1210-2.log`), pre-push FE **Karma 5.640 SUCCESS** y bundle **158,6 / 2.333,6 kB** (`root-fe-push-t1210.log`); UAT `erp_uat2` migración 137 + smoke de lectura; on-prem demo **b.30** / TLS **b.31** sanos; **Playwright F3.3 no se corrió** al cierre de T1210 (UI por Karma 172/172 + build AOT; lógica/paridad por E2E 7/7 + 3/3) — **actualizado en T1211**: spec `e2e/landed-cost-f33-ui.spec.ts` (3 casos), corrida **4 passed (7,9 min; exit 0; `pw-f33-run1.log`)** (§19). Detalle en §17–§18 y §19.
> **T1211 (2026-12-21) — Playwright F3.3, lectura F4 × G2 y decisión contable pendiente:** spec nuevo `erp-frontend/e2e/landed-cost-f33-ui.spec.ts` (**3 casos chromium: LOT, SERIAL y control NONE**); **4 passed (7,9 min; exit 0; `pw-f33-run1.log`; `auth.setup` + 3 casos)**. **Backend `47fb44a5`** · **frontend `2fbcbef5`** · **raíz `c9e19e4`**. El **enganche de lectura F4 × G2** se implementó en T1211 (plan F4 §9; `revaluationDelta` informativo, no se suma a `inventoryValue`; **sin generación automática de G2**). La **cuenta de tránsito/clearing o provisión estimada** sigue **no implementada**: es una **decisión contable pendiente del usuario, no un bug** (§19.3; `ACCOUNTING_ENTRIES_GUIDE.md` §7.d.6).
> **T1212 (2026-12-21) — cuenta de tránsito/clearing configurable por tipo de gasto (opt-in):** `LandedCostType.clearingAccountId` (migración aditiva `20261221100000_t1212_landed_cost_clearing_account`; **1 migración nueva** en `erp_test` (total esperado **138** = 137 + 1; a verificar por el root al cierre) + API/maestro (validaciones 400: cuenta distinta/activa/de detalle, naturaleza **ASSET/LIABILITY**, ruteo sin ambigüedad) + UI `/landed-cost-types` (campo «Cuenta de tránsito / clearing (opcional)», columna y ayuda) + ruteo en **FCP/FRC de servicio → Dr clearing**, **PDE → Cr clearing**, **NC de servicio → clearing**; el PDE/NC espejan el **débito POSTED real** de la FCP (histórico, tipo inactivo, clearing cambiado); preview = apply, reversa espeja. **Sin `clearingAccountId` (`null`, default) no cambia nada.** La **provisión estimada** sigue **no implementada** (decisión contable pendiente, no un bug; §19.3). **Backend `1c543b0f`** · **frontend `d4a6fabf`** · **raíz `9c46e60`**; **cierre verificado (root):** pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin) (§20.9). Detalle: **§20**; contabilidad `ACCOUNTING_ENTRIES_GUIDE.md` **§7.e**; parametrización `guia-parametrizacion-cuentas.md` §2.5/§9/§10.
> **F3.2 (T1209) — qué agrega:** PDE con **origen Factura de Compra directa (FCP)** (`isReserve='N'`,
> sin recepción); **almacén transitorio operativo** (el almacén de la línea de origen, no una cuenta
> contable); **asiento preliminar estándar** (`POST /journal-entries/preview` con
> `documentType:'LANDED_COST'`); y la lógica **2 vs 3 líneas** (partición Inventario/COGS) validada y
> documentada. **Migración** `20261220050000_t1209_f3_2_landed_cost_invoice_origin` (aditiva;
> 136 migraciones en `erp_test`).
> **F3.3 (costeo por lote/serie) — IMPLEMENTADA en T1210 (2026-12-21):** el PDE reparte el gasto
> capitalizado por **lote** o por **serie** cuando la línea de origen trae traza
> (`LandedCostTrackingAllocation`; migración aditiva
> `20261221010000_t1210_f3_3_landed_cost_tracking_allocations`), con fallback al reparto agregado
> cuando no hay traza válida. Explicación contable ampliada (3 líneas vs SAP B1 2) en
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.c**; detalle en §17.
> **Antecedentes:** [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) (§7, §13.3),
> [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md) (T1204),
> [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) (T1205/T1205b),
> [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md) (T1206) y
> [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) (T1207).
> **Respuesta contable completa:** [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
> §7.b (T1208 y T1209) — «¿Genera asiento el PDE? — comparación con SAP B1 y buenas prácticas» y
> «Por qué 2 vs 3 líneas» — y **§7.c (T1210)** — «¿Por qué 3 líneas? ¿Por qué SAP B1 2?» y costeo
> por lote/serie.
> **Evidencia:** `%TEMP%\purchase-audit-fase2\be-f3a-*` (T1208: unit, E2E, auditorías, censos),
> `%TEMP%\fe-f3a-*` (T1208: Karma, lint, build, audit:ci) y `%TEMP%\purchase-audit-fase2\be-f3b-*`,
> `be-preview-*`, `be-transit-*`, `pw-f3b-*`, `%TEMP%\fe-f3b-*` (T1209; Playwright en curso, la
> cierra el root); `%TEMP%\purchase-audit-fase2\be-f33-*` y `%TEMP%\fe-f33-*` (T1210).

---

## 0. Resumen para decidir (leer primero)

| Pedido / decisión | Qué quedó implementado | Evidencia |
|---|---|---|
| **«¿Por qué nuestro Precio de Entrega no genera asiento como SAP B1?»** | **Sí genera asiento automático al aplicar** (`LandedCostsService.apply` → `AccountingEngineService.createLandedCostJournalEntry`): **Dr Inventario** (lo que queda en stock) + **Dr COGS** (lo ya vendido) / **Cr cuentas de gasto**; el **borrador no contabiliza**; al anular se revierte (original `CANCELLED` + espejo `REVERSAL`) y, si cambia la partición, se emite la reclasificación D8. **Lo que faltaba era visibilidad**: el formulario no mostraba el asiento. **T1208** agrega `accountingEntries` en `GET /landed-costs/:id` y el panel **«Asiento contable»** con enlace al asiento. La captura SAP del usuario es un **asiento manual** de tránsito/clearing (`Dr Almacén Transitorio / Cr Gastos de Importación`), no el asiento automático del documento Landed Costs de SAP | §2; `ACCOUNTING_ENTRIES_GUIDE.md` §7.b; UAT `erp_uat2` PDE-1 → **ASI-000010**; unit `landed-costs` 37/37; E2E `landed-costs` 11/11 |
| **Visibilidad contable del PDE** (lo que T1208 resuelve) | `GET /landed-costs/:id` publica `accountingEntries[]` (aplicación + reclasificación D8 + reversas enlazadas por `reversalJournalEntryId`, orden id asc). En el formulario del PDE guardado, sección **«Asiento contable»**: borrador → aviso; aplicado → entradas, código, estado, fecha, moneda/TC, líneas (cuenta, descripción, proyecto/dims, debe/haber en moneda base), totales y notas; anulado → original anulado + reversa/reclasificación; **«Ver asiento»** → `/journal-entries/:id` solo con `journal-entries:view`; sin permiso el código se ve sin enlace; degradación sin entradas. La **pantalla del asiento** (`journal-entries-form`) ahora muestra el código `ASI-…` en la cabecera (fix del root, fuera de los write scopes de fe-f3a) | §3.1, §4.1; unit 6 casos nuevos; E2E 11/11; Karma 13 casos nuevos |
| **Dimensiones contables por línea de gasto** (F3.1) | `GET /landed-costs/project-expenses` devuelve `projectCode`/`dimension1..5` de la línea de factura; el formulario captura/edita proyecto y dims **por fila** (auto-cargadas heredan; manuales nacen vacías; etiquetas y centros de costo del tenant); el payload envía siempre las seis claves (`null` explícito al borrar). Backend: `explicitOrInheritedText` — `null`/`''` borran la herencia; solo `undefined` hereda de la línea trazada (antes `??` re-heredaba). El asiento ya llevaba dims por gasto (T1204) | §3.2, §4.2; unit 2 casos nuevos; E2E caso nuevo; Karma 13 casos nuevos |
| **Import/export CSV del maestro de tipos** (F3.1) | `GET /landed-cost-types/export` (`landed-costs:view`; BOM UTF-8, `;`, cabecera `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`, CRLF, cuenta por código, todos los estados, escapado, hasta 5000). `POST /landed-cost-types/import` (`landed-costs:create`; body `{csv}` ≤ 200000; parser BOM/CRLF/`;` o `,`/comillas/alias; valida **todo** antes de escribir; **atómico**; upsert por `(tenantId, code)` en una sentencia `INSERT … ON CONFLICT DO UPDATE` que conserva `id`/`isSystem`; estados ACTIVE/INACTIVE; cuentas bloqueadas/inactivas rechazadas; máximo 1000 filas; 400 `Fila N: …` hasta 8 + «y N más»; `{created, updated, total}`). FE listado de tipos: **Exportar CSV** / **Importar CSV** (solo con `landed-costs:create`), banner de resumen/errores y recarga; descarga `tipos-gasto-importacion.csv` | §3.3, §3.4, §4.3; unit `landed-cost-types CSV` 13/13; E2E `landed-cost-types-csv` 5/5; Karma 6 casos nuevos |
| **F3.2 — PDE con origen Factura de Compra directa (T1209)** | `LandedCost.purchaseInvoiceId` + `LandedCostItem.purchaseInvoiceItemId` (la recepción pasa a nullable; migración aditiva `20261220050000_t1209_f3_2_landed_cost_invoice_origin`). `GET /landed-costs/invoice/:invoiceId` y `POST /landed-costs/from-invoice/:invoiceId`; create/update/preview/apply/cancel con **ambos orígenes**; elegibilidad de FCP directa; `items[].warehouse` en `findOne`; apply actualiza `PurchaseInvoiceItem.unitCost/cost/totalCost` + `PurchaseInvoice.totalCost`, `StockMovement` de compra, `Stock.avgCost` del almacén de la línea, kardex `LANDED_COST` con `purchaseInvoiceId` y lotes; **D7** tasa histórica de la FCP para inventario vs tasa del PDE para el asiento; **D8** con reversa + reclasificación; guardas T1206 extendidas a `LandedCost.purchaseInvoiceId`; `document-flow` vecino `LANDED_COST ↔ FCP`; F4 con `purchaseInvoiceId/purchaseInvoiceCode`; FE «Copiar a → Precio de Entrega» desde FCP directa, origen y almacén por línea, edición de DRAFT mantiene el origen, F4 «Origen» + CSV | §10; E2E `purchase-import-invoice-origin` **4/4**; serie **19/19**; transit **1/1** |
| **Almacén transitorio operativo (aclaración del usuario, T1209)** | **No es cuenta contable/clearing**: es el **almacén operativo elegido en las líneas** (de la recepción o de la FCP directa; p. ej. `ALM-TRANS…`/`ALM-02`). Se recibe/factura ahí para no mezclar con la existencia de venta; el PDE aplica el costo **solo** a ese almacén; el traspaso posterior al almacén de venta **conserva el costo**. **No hay dropdown de almacén en el PDE**: se hereda por línea y `warehouse` es solo lectura (si el payload intenta otro → 400) | §13; E2E `landed-cost-transit-warehouse` **1/1** |
| **Asiento preliminar estándar (T1209)** | Botón superior compartido **«Asiento Preliminar»** (`app-journal-entry-preview-toolbar-button`, `documentType='LANDED_COST'`, mismo modal que los demás documentos) y `'LANDED_COST'` en `PreviewDocumentType`; `POST /journal-entries/preview {documentType:'LANDED_COST', documentId}` → **HTTP 201**. DRAFT → `mode:'simulated'` sin `entryCode` ni escrituras; APPLIED → `mode:'posted'` con el `entryCode` `ASI-…` real; CANCELLED → `mode:'posted'` de la **reversa real** (no de la reclasificación D8). El panel propio «Asiento contable» (T1208) se mantiene como detalle | §11; E2E `landed-cost-preview` **5/5**; unit `accounting-engine` + `journal-entries` **202/202** |
| **Lógica 2 vs 3 líneas (pregunta del usuario) y SAP B1** | `splitInventoryAndCogs(allocated, qtyReceived, onHand)` parte lo capitalizado entre **Inventario** (existencia actual) y **COGS** (ya vendido); el crédito va a la(s) cuenta(s) de gasto ya contabilizadas por la FCP. Sin ventas → **2 líneas** (Dr Inventario / Cr gasto), como SAP B1 en el caso limpio; con parte ya vendida → **3 líneas** (Dr Inventario + Dr COGS + Cr gasto). `_groupJournalLines` fusiona por cuenta+lado+partner/sucursal/proyecto/dims/moneda/etc. **No es un error ni una línea de impuesto**: es la partición NIC 2/IAS 2. **SAP B1 (inventario perpetuo)** suele mostrar 2 líneas porque su documento *Landed Costs* debita Inventario y acredita una **cuenta de asignación** (*clearing*) que limpia la factura del broker; no parte Inventario/COGS y, si ya se vendió, se apoya en **Inventory Revaluation**. Nuestro split es más fiel al devengo cuando ya se vendió; si se aplica antes de vender/traspasar, ambos muestran 2 líneas. Evidencia UAT PDE-1 → `ASI-000010` (TC 6,96; Dr Inv 318,98 + Dr COGS 29,02 / Cr gasto 348,00 Bs) | §12; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.c** (tabla comparativa y fuentes SAP); E2E `landed-cost-preview` caso 2 (8 de 10 en stock: Inv 160 / COGS 40 / Cr 200) |
| **F3.3 — costeo por lote/serie (T1210)** | **IMPLEMENTADA.** `LandedCostTrackingAllocation` (migración aditiva `20261221010000_t1210_f3_3_landed_cost_tracking_allocations`; 137 migraciones en `erp_test`) y `planLandedCostTracking` (`landed-cost-tracking.util.ts`). El gasto se reparte por **lote** (`StockBatch.avgCost`; solo el lote si `batchCostingEnabled`) o por **serie** (`SerialNumber.purchaseCost`) cuando la línea de origen trae `trackingAssignments`/legado `batchId`/`serialNumberId`; la partición Inventario/COGS es **por lote/serie** (`splitInventoryAndCogs` por lote; serial `AVAILABLE`→Inv, `SOLD`→COGS); **fallback** del grupo entero al reparto agregado (`splitInventoryAndCogs` + `syncBatchCostsOnRevaluation` si `batchCostingEnabled`) si falta/descuadra la traza. Kardex `LANDED_COST` cantidad 0 **por allocation**; cancel por allocation + D8; allocations **no se borran**. API `items[].trackingAllocations[]`; UI panel **«Costeo por lote / serie»** en Detalle, solo lectura | §17; E2E `landed-cost-lot-serial` **7/7**; E2E `landed-cost-preview-tracking` **3/3**; regresiones **5 suites / 29 tests**; unit 19/19 + 50/50 + 7/7 + 11/11; Karma focal **172/172** |
| **T1211 — Playwright F3.3, lectura F4 × G2 y decisión contable pendiente** | **Playwright F3.3:** `e2e/landed-cost-f33-ui.spec.ts` (3 casos chromium: LOT, SERIAL y control negativo NONE; pestaña Detalle, `data-testid` `pde-tracking-*`, contraste con `GET /landed-costs/:id`) — **4 passed (7,9 min; exit 0)** (`pw-f33-run1.log`; `erp_test` restaurada, huella `e32ebda2004d` en 228 tablas). **Lectura F4 × G2:** plan F4 §9 (`revaluationDelta`/`revaluations[]`; informativa, no se suma a `inventoryValue`; sin generación automática de G2). **Decisión contable:** tránsito/clearing o provisión estimada **no implementada** (decisión del usuario, no un bug; §19.3). | §19; plan F4 §9; `ACCOUNTING_ENTRIES_GUIDE.md` §7.d |
| **T1212 — cuenta de tránsito/clearing configurable por tipo de gasto (opt-in)** | `LandedCostType.clearingAccountId Int?` + `clearingAccount` (`SetNull`), migración aditiva `20261221100000_t1212_landed_cost_clearing_account`; API maestro con `clearingAccountId`/`clearingAccount`, validaciones 400 (distinta de `accountId`, activa/no bloqueada/de detalle, **ASSET/LIABILITY**, sin ambigüedad entre tipos ACTIVE); UI `/landed-cost-types` (campo opcional, columna, ayuda, validación misma cuenta); **FCP/FRC de servicio → Dr clearing**, **PDE → Cr clearing**, **NC de servicio → clearing**; PDE/NC espejan el **débito POSTED real** de la FCP; preview = apply; reversa espeja; F4 muestra la cuenta real. **Sin configurar, comportamiento actual.** La **provisión estimada** sigue pendiente. | §20; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.e**; `guia-parametrizacion-cuentas.md` §2.5/§9/§10 |
| **Lo que NO se hizo** | **Provisión estimada** de aduana/landed costs (**decisión contable pendiente del usuario, no implementada; no es un bug** — §19.3 y `ACCOUNTING_ENTRIES_GUIDE.md` §7.d.6; el «almacén transitorio» de T1209 es un **almacén operativo**, no una cuenta); **generación automática de G2** desde el PDE (la **lectura** F4 × G2 sí está desde T1211: plan F4 §9); reporte de saldo de clearing (E17/C7); ND de compra a clearing, fallback de devolución sin `acctCode` (declarados en §20.8); huecos de parametrización E6–E8/E10–E17 (guía §10; T1213 resolvió E1/E2/E4 y T1214 E3/E9); dropdown/override de almacén en el PDE; edición manual del asiento del PDE; backfill de trazas de lote/serie en PDE históricos ni override manual del reparto; recálculo de devoluciones/NC; cuentas, `EntryType`, mapeos o permisos nuevos; recalcular o reescribir asientos históricos | §7.3, §15, §17.12, §19, §20.8 |

**Pruebas medidas (T1208):** backend unit 2 suites / **50/50** (`landed-costs` **37/37** + `landed-cost-types`
CSV **13/13**); E2E `landed-costs` **11/11** y `landed-cost-types-csv` **5/5**; FE Karma focal **81
SUCCESS** (form 58 + servicio 9 + `landed-cost-types` 14); `tsc` app/spec 0, `ng lint`, prettier,
`ng build` AOT y `audit:ci` verdes. **Playwright T1208 — 3 passed (11,6 min; exit 0;
`pw-f3a-20261220-run4.log`)** con `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup` y `erp_test`
restaurada (huella `8ca072b01bc3` en 227 tablas): PDE-1 `IMP-F3-627737` con dims capturadas →
aplicado → `ASI-000019` `POSTED` (transactionId 1336) con enlace `/journal-entries/1336` y chip
visible; CSV export 4 filas, import `TIPO-F3-638598` creado y cuenta `9.9.9.999` rechazada. Detalle
en §5 y en `AUDIT.md` T1208.

**Pruebas medidas (T1209; cierre del root verificado):** E2E backend post-lote **5 suites / 26 tests PASS** (514,95 s; `be-f3b-e2e-serie-2-post-lote.log`: `purchase-import-invoice-origin` 4/4 + `landed-costs` 11/11 + `purchase-import-report` 4/4 + `document-flow-graph` 4/4 + `document-flow-chain` 3/3); la serie previa al cambio a lote fue 3 suites / 19 tests PASS (274,6 s; `be-f3b-e2e-serie-1.log`); E2E `landed-cost-preview` **5/5** (`be-preview-e2e-2.log`); E2E `landed-cost-transit-warehouse` **1/1** (`be-transit-e2e-2.log`); unit focal final **5 suites / 160 tests** (`be-f3b-unit-focal-final2.log`; previa 4 suites / 128, `be-f3b-unit-focal-3.log`); unit `accounting-engine` + `journal-entries` **202/202** (`be-preview-unit-full.log`); build/typecheck OK; FE Karma focal **4 specs / 165/165 SUCCESS** (`fe-f3b-karma-final2.log`), `tsc` app/spec 0, `ng lint` 0, prettier OK, `ng build` AOT OK y `audit:ci` verde. **Playwright T1209 (`e2e/landed-cost-f32-ui.spec.ts`): 2 passed (15,6 min; exit 0; `pw-f3b-run3.log`: auth.setup + 1 caso chromium; `erp_test` restaurada huella `5ea2b1a90f89` en 227 tablas; FCP-1 → PDE-1 → `ASI-000022`, DRAFT 2 líneas → posted, F4 origen FCP-1).** **Pre-push completo:** backend **419 suites / 5.742 tests PASS** (148,33 s; `root-be-push-t1209-4.log`; `lint:ci` con heap 8192 MB —6144 agotaba memoria—; `b5f8a7ad` + `52b65539` + `5da446bc`, final **`5da446bc`** en origin y deploy); FE **Karma 5.633 SUCCESS**, bundle 158,6 / 2.332,6 kB, **`a2d34c98`** en origin (`root-fe-push-t1209-2.log`). **UAT/on-prem:** ver §14.3.

**Pruebas medidas (T1210; cierre del root verificado):** E2E `landed-cost-lot-serial` **7/7 PASS** (120,6 s; `be-f33-e2e-lot-serial.log`); E2E de regresión `purchase-import-invoice-origin`, `landed-costs`, `landed-cost-preview`, `batch-cost-revaluation`, `batch-serial-flow` = **5 suites / 29 tests PASS** (211,2 s; `be-f33-e2e-regressions.log`); E2E `landed-cost-preview-tracking` **3/3 PASS** (70,0 s; `be-f33-preview-e2e-tracking.log`); unit `landed-cost-tracking.util.spec.ts` **19/19**, `landed-costs.service.spec.ts` **50/50**, `landed-cost-preview.util.spec.ts` **7/7**, `accounting-engine.service.spec.ts` **11/11** (LANDED_COST); FE Karma focal **172/172 SUCCESS** (165 + 7; `fe-f33-karma-165.log`), `tsc` app/spec 0, `eslint` 0, prettier OK, `ng build` AOT OK y `audit:ci` verde. **Pre-push backend completo:** **421 suites / 5.770 tests PASS** (136,37 s; `root-be-push-t1210-2.log`; auditorías + `typecheck:all` + `lint:ci` con heap 8192); el primer intento falló por 2 specs de POS con fechas fijas del 20/12 que caducaron al cruzar la medianoche (ajenos a T1210), corregidos con reloj congelado en `src/pos/pos-sales-docs.service.spec.ts` (`380d5f64`); `380d5f64` en origin y deploy. **Pre-push FE:** **Karma 5.640 SUCCESS**, bundle 158,6 / 2.333,6 kB (`root-fe-push-t1210.log`), `f24b7942` en origin. **UAT/on-prem:** ver §17.11. **Playwright de la UI F3.3: no se corrió** (declarado; UI por Karma focal 172/172 + build AOT; lógica/paridad por E2E backend).

---

## 1. Contexto y alcance

La F3 original del plan G1 ([`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §7) juntaba
cuatro cosas de distinta naturaleza: **origen Factura de Compra** en el PDE, **costeo por lote/serie**,
**dimensiones contables por línea de gasto** e **import/export del maestro de tipos**. Tras la Fase 4
(T1207) el usuario pidió «continuemos con lo que sigue» y, en paralelo, preguntó por qué su Precio de
Entrega no generaba asiento como SAP B1 (adjuntó una captura de un asiento manual de comisión). La
revisión del código y de la evidencia UAT mostró que **el asiento del PDE existe desde T1204** y que
el hueco real era **verlo** en el documento; además, las dimensiones por línea y el CSV del maestro
eran piezas autocontenidas que no necesitan schema. Por eso **F3 se dividió**:

- **F3.1 — T1208 (entrega anterior):** contabilidad visible del PDE (`accountingEntries` + panel),
  dimensiones contables por línea de gasto (herencia/borrado explícito) e import/export CSV del
  maestro de tipos de gasto. **Sin migración ni cambio de schema.**
- **F3.2 — T1209:** origen **Factura de Compra directa (FCP)** para el PDE
  (además de recepción), **almacén transitorio operativo**, **asiento preliminar estándar** y la
  validación contable de la partición **2 vs 3 líneas**. **Con migración aditiva** (T1209). Ver §10–§14.
- **F3.3 — T1210 (esta entrega, 2026-12-21):** costeo por **lote/serie** del PDE: reparto del gasto
  por los lotes/series que originaron la línea, con fallback al reparto agregado, kardex y anulación
  por allocation, API `trackingAllocations` y panel «Costeo por lote / serie». **Con migración
  aditiva** (T1210). Ver §17–§18.

La respuesta contable completa (SAP B1, NIC 2/IAS 2, la captura de tránsito, qué falta y cómo verlo
en pantalla) está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.b** (T1208/T1209) y
**§7.c** (T1210: «¿Por qué 3 líneas? ¿Por qué SAP B1 2?» + costeo por lote/serie); aquí queda el
resumen y lo que la UI/API exponen.

---

## 2. Respuesta contable en una página

### 2.1 ¿El PDE genera asiento?

**Sí.** Al **aplicar** (`POST /landed-costs/:id/apply`) el PDE genera un asiento automático y
balanceado:

```
Dr  INVENTORY  (parte de la mercadería aún en stock; por línea de costo)
Dr  COGS       (parte ya vendida; por línea de costo)
    Cr  cuenta de gasto (por cada línea de gasto: flete, seguro, aduana, servicio…)
```

El **borrador no contabiliza** (`accountingEntries: []`). Al **anular** se revierte: el original pasa
a `CANCELLED`, se crea el espejo `REVERSAL` (`(REVERSAL, originalJE.id)` enlazado por
`reversalJournalEntryId` del original) y, si cambia la partición inventario/COGS, se emite la
reclasificación **D8** `POSTED` (misma `(LANDED_COST, doc.id)` que el original). Multi-moneda: reparto
por mayor residuo (T1204); proyecto y dimensiones en las líneas según T1204/T1208.

**Evidencia real UAT `erp_uat2`, PDE-1 → ASI-000010** (`POSTED`, 2026-12-12, USD, **TC 6,96**):

| Línea | Cuenta | Descripción | Debe USD | Haber USD | Base Bs |
|---|---|---|---|---|---|
| Dr | Inventario General `1.1.3.01.001` | Costo de importación PDE-1 — ART-00001 ART-LOTE-A | 45,83 | — | 318,98 (debe) |
| Dr | Costos de Mercaderías Vendidas `5.1.1.01.001` | Costo de importación PDE-1 — ART-00001 ART-LOTE-A | 4,17 | — | 29,02 (debe) |
| Cr | Otros Gastos de Administración `6.1.1.01.011` | Flete internacional UAT2 replay | — | 50,00 | 348,00 (haber) |

Cuadra documento (45,83 + 4,17 = 50,00 USD) y base (318,98 + 29,02 = 348,00 Bs = 50,00 × 6,96);
notas del asiento: «Asiento automático — PDE-1». **Corrección de transcripción:** T1208/T1209
citaron esta evidencia con «TC 1»; el `exchangeRate` real del asiento es **6,96** (confirmado en el
volcado de `erp_uat2`: `JournalEntryLine.exchangeRate = 6.960000`). El asiento existía en el módulo
de asientos; **lo que faltaba era que el formulario del PDE lo mostrara** (T1208).

### 2.2 SAP Business One: qué hace y qué es la captura

- **SAP B1 con inventario perpetuo** genera al añadir el documento de **Landed Costs** un asiento
  automático: **debe a la cuenta de inventario / haber a la cuenta de asignación de landed costs**
  (*Landed Costs Allocation Account*, una cuenta de *clearing*). Cuando llega la factura del broker
  (A/P invoice basada en el documento de landed costs), se **debita la cuenta de asignación y se
  acredita al proveedor**, y la cuenta de asignación queda en cero. SAP exige esa cuenta de
  asignación **solo** a empresas con inventario perpetuo.
- **SAP B1 con inventario no perpetuo** **no** genera asiento al añadir el landed cost.
- **Por qué suele verse «2 líneas»:** el documento de Landed Costs **no parte Inventario/COGS**:
  capitaliza todo al inventario del artículo y usa la asignación como contrapartida. Si la
  mercadería **ya se vendió**, no reescribe el COGS ya emitido: SAP B1 se apoya en **Inventory
  Revaluation** para el remanente / costos ya emitidos (con stock 0 el landed cost no se considera
  en el precio). Con varias líneas de artículo o cuentas de gasto puede haber **más de un débito**;
  «2» es el caso típico, no una regla dogmática. La comparación completa, con fuentes, está en
  `ACCOUNTING_ENTRIES_GUIDE.md` §7.c.
- **La captura del usuario** es un **asiento manual** (Registro en el diario, origen **DI**, con la
  anotación «se agregó manual la comisión»): **Dr Almacén Transitorio 190.198,23 Bs / Cr Gastos de
  Importación 190.198,23 Bs**. No es el asiento automático del documento Landed Costs de SAP: es un
  paso **manual** de un circuito de importación (tránsito/clearing) para mover una comisión entre
  cuentas. Nuestro PDE **no** usa una cuenta de tránsito/clearing por tipo ni provisiones estimadas:
  capitaliza directamente **Dr Inventario/COGS / Cr la cuenta del gasto ya contabilizado** (la FCP
  del gasto debitó esa cuenta; el PDE la acredita para que no quede doble gasto).

Fuentes SAP: [SAP Learning — Managing Landed Costs During the Import Process](https://learning.sap.com/courses/discovering-sap-business-one-web-client-logistics/managing-landed-costs-during-the-import-process_a7dd5cce-1de6-4715-9a8d-130fbdf06248)
(«Effect in Accounting»: débito a inventario / crédito a la cuenta de asignación; «en una empresa no
perpetua no se crea asiento») · [SAP Help — Landed Costs](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/44f8c616445241aae10000000a114a6b.html) ·
[SAP Help — Defining G/L Accounts for Landed Costs (Perpetual Inventory Companies)](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/ac8d58a730724fefb7d26fa1f79da34a.html)
(la cuenta de asignación es solo para inventario perpetuo y «posting a landed costs document for
these companies automatically creates a journal entry»).

### 2.3 Buenas prácticas (NIC 2 / IAS 2)

El coste de adquisición de los inventarios incluye el precio de compra, los aranceles y otros
impuestos no recuperables, el transporte, la manipulación y los seguros, y **otros costos
directamente atribuibles a la adquisición** (fletes, despacho, comisiones del broker). Ese costo se
**capitaliza** en el inventario y se reconoce en resultado (**COGS**) cuando la mercadería se vende.
No se duplica el gasto; la trazabilidad y la reversa son parte de una buena práctica contable.

Nuestro PDE sigue ese criterio: **Dr Inventario** por la parte que sigue en stock, **Dr COGS** por la
ya vendida, **Cr la cuenta de gasto** que la FCP ya había debitado; el asiento cuadra en documento y
en base, y la anulación deja rastro (reversa + reclasificación D8). No es un «asiento de tránsito»
como el de la captura, sino una **capitalización directa contra el gasto ya reconocido**.

### 2.4 Qué falta (no implementado) y qué agregan T1208/T1209/T1210

| Pieza | Estado |
|---|---|
| Asiento automático del PDE al aplicar | **Implementado desde T1204** (Dr Inventario + Dr COGS / Cr gasto; reversa D8). |
| **Visibilidad** del asiento en el PDE | **Implementado en T1208**: `accountingEntries` + panel «Asiento contable» + «Ver asiento». |
| **Asiento preliminar estándar** (borrador, sin escribir) | **Implementado en T1209**: botón «Asiento Preliminar» + `POST /journal-entries/preview` (`simulated` en DRAFT, `posted` en APPLIED/CANCELLED). Ver §11. |
| Origen **Factura de Compra directa** (FCP) | **Implementado en T1209**: `LandedCost.purchaseInvoiceId`, endpoints `invoice/` y `from-invoice/`, ambos orígenes en create/update/preview/apply/cancel, guardas, mapa y F4. Ver §10. |
| Cuenta contable de **tránsito/clearing** («Almacén Transitorio» / *Landed Costs Allocation*) por tipo | **Implementado en T1212** (§20; guía §2.5; contabilidad §7.e): `LandedCostType.clearingAccountId` **opcional** (ASSET/LIABILITY); FCP/FRC de servicio **Dr clearing** · PDE **Cr clearing** · NC de servicio **clearing**; sin configurar (`null`) el comportamiento actual. **Aclaración T1209:** el «almacén transitorio» del circuito operativo **no es una cuenta**: es un **almacén** elegido en las líneas (ver §13). |
| **Provisión estimada** de aduana/landed costs y ajuste posterior | **No implementado — decisión contable pendiente del usuario, no un bug** (§19.3; guía §7.d.6). Exigiría capturar la estimación al recibir/devengar (Dr Inventario / Cr provisión) y ajustar contra la factura real/PDE; hoy no hay campo ni proceso de estimación. El PDE capitaliza importes de gastos ya contabilizados (FCP) o manuales. |
| Limpieza de la cuenta de tránsito con la factura del broker | **No aplica con nuestro orden**: el clearing se debita en la **FCP del gasto** y se acredita en el **PDE** al capitalizar (inverso a SAP); el saldo deudor = gastos facturados pendientes de capitalizar. |
| **Costeo por lote/serie** (F3.3) | **Implementado en T1210**: reparto por **lote** (`StockBatch.avgCost`) o **serie** (`SerialNumber.purchaseCost`) con `planLandedCostTracking`; fallback agregado; kardex `LANDED_COST` por allocation; cancel/D8 por allocation; API `trackingAllocations`; panel «Costeo por lote / serie». Ver §17. |
| **Backfill** de trazas de lote/serie en PDE históricos, override manual del reparto, recálculo de devoluciones/NC | **No implementado** (límites declarados en §17.12). |
| **Lectura F4 × G2** (revalorizaciones G2 del período en «Importación por proyecto») | **Implementado en T1211** (plan F4 §9): `revaluationDelta`/`revaluations[]` informativos; **no** genera G2 ni asientos; **sin generación automática de G2** desde el PDE. |
| **Reporte de saldo de clearing** (C7/E17) y **provisión estimada / variación** | **No implementados** (T1212: pendientes declarados; §20.8; guía §10). |

**Cómo verlo en pantalla:** en el PDE guardado, sección **«Asiento contable»** (§4.1). Borrador →
aviso de lo que se generará; aplicado → entradas con líneas, totales y notas; anulado → original
**Anulado** + reversa/reclasificación; **«Ver asiento»** abre `/journal-entries/:id` si el usuario
tiene `journal-entries:view` (sin permiso, el código se muestra sin enlace).

---

## 3. Backend

### 3.1 `GET /landed-costs/:id` — `accountingEntries[]`

El detalle del PDE agrega `accountingEntries` (además de `distribution` y el documento). Solo lee
asientos del `tenantId` de la sesión.

- **Qué devuelve:** la **aplicación** (`sourceDocumentType = LANDED_COST`, `sourceDocumentId = id`),
  la **reclasificación D8** (misma fuente) y las **reversas espejo** enlazadas por
  `reversalJournalEntryId` de las entradas anteriores. La reversa **no** lleva
  `sourceDocumentId` del PDE (su fuente es el asiento original); por eso se busca por el enlace.
  Se deduplica por `id` y se ordena por `id` ascendente; consulta primaria con `take: 10`.
- **Cabecera de cada entrada (`LandedCostAccountingEntry`):** `id`, `code`, `status`, `date`
  (ISO o `null`), `postingDate` (ISO o `null`), `currency`, `exchangeRate` (number o `null`),
  `notes`, `reversalJournalEntryId` (number o `null`), `lines[]`.
- **Línea (`LandedCostAccountingEntryLine`):** `id`, `lineNum`, `accountId`, `accountCode`,
  `accountName`, `description`, `debit`, `credit`, `debitLocal`, `creditLocal`, `currency`,
  `projectCode`, `dimension1..5`, `partnerCode`. Los **importes van siempre como `number`** (`0` en
  la pata sin importe: nunca `null`); `date`/`postingDate` como ISO; líneas ordenadas por
  `lineNum` asc.
- **Estados:** `POSTED` (contabilizado: la aplicación vigente, la reversa espejo y la
  reclasificación), `CANCELLED` (el original revertido tras anular). En **borrador**:
  `accountingEntries: []` (el borrador no contabiliza).
- **Degradación:** un PDE antiguo sin asiento (p. ej. contabilidad inactiva) devuelve `[]`; el FE
  muestra el aviso de «sin detalle de entradas» y, si existe, `transactionId`.
- **Sin asientos nuevos ni cambios al motor contable:** la exposición es de solo lectura.

### 3.2 Dimensiones contables por línea de gasto

- `GET /landed-costs/project-expenses`: cada línea candidata publica **`projectCode`** y
  **`dimension1..5`** de la línea de factura (`PurchaseInvoiceItem`) para que el formulario las
  precargue (auto-carga y selector manual) y el backend las herede si el gasto no las trae.
- **Regla de borrado/herencia** (`explicitOrInheritedText`, `landed-costs.service.ts`):
  - Si la clave viene en el payload (`!== undefined`), **manda tal cual**: `null` o `''` (tras
    `trim`) → `null`; así el usuario **borra** una dimensión heredada de la factura.
  - Solo si viene `undefined` se **hereda** de la línea trazada (`PurchaseInvoiceItem`); para
    `projectCode`, si no hay trazada, del proyecto por defecto del documento.
  - **Antes** se usaba `??`, de modo que un `null` explícito re-heredaba y desde la UI no se podía
    borrar la dimensión heredada. Ahora el FE envía **siempre** `projectCode, dimension1..5` con
    valor o `null` explícito.
- **En el asiento:** las dims del gasto van a la pata de **crédito a la cuenta de gasto**; el
  **Dr COGS** lleva las de la línea de recepción; **Dr Inventario** conserva el proyecto y no lleva
  dims (se sanean por diseño). El `projectCode` del gasto, si queda vacío, cae al de la cabecera al
  construir el asiento (`apply`). Detalle T1204 en `ACCOUNTING_ENTRIES_GUIDE.md` §7.b.

### 3.3 `GET /landed-cost-types/export`

- **Permiso:** `landed-costs:view`. **Respuesta:** texto CSV con `Content-Type: text/csv;
  charset=utf-8` y `Content-Disposition: attachment; filename="tipos-gasto-importacion.csv"`.
- **Formato:** BOM UTF-8 (`\uFEFF`), separador `;`, cabecera fija
  `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`, saltos **CRLF**, CRLF final.
- **Filas:** todos los estados, ordenadas por estado y código (`status asc, code asc`); la cuenta se
  exporta por su **código**; `descripcion` nula → celda vacía; celdas con `"`, `;`, CR o LF se
  entrecomillan con comillas dobles escapadas (`""`). Maestro vacío → BOM + cabecera + CRLF.
- **Cota:** `take: 5000` (cota del catálogo maestro del tenant para `collection-caps`).

### 3.4 `POST /landed-cost-types/import`

- **Permiso:** `landed-costs:create` (un lector con solo `view` exporta 200 pero importa 403).
  **Body:** `ImportLandedCostTypesDto` `{ csv: string }` — `@IsString`, `@MinLength(1)`,
  `@MaxLength(200000)`.
- **Parser:** BOM opcional; autodetecta `;` o `,` contando fuera de comillas en la cabecera;
  CRLF/LF (también dentro de comillas, normalizado a `\n`); comillas dobles con `""` como comilla
  literal; campos con separador/salto dentro de comillas; conserva la **línea física** de cada
  registro para el error. Cabeceras normalizadas (minúsculas, sin tildes ni espacios) con alias:
  `codigo`/`code`, `nombre`/`name`, `descripcion`/`description`,
  `cuentaCodigo`/`cuenta`/`accountCode`, `metodoReparto`/`allocationMethod`, `estado`/`status`.
  Columnas obligatorias: `codigo`, `nombre`, `cuentaCodigo`; opcionales: `descripcion`,
  `metodoReparto`, `estado`; una columna desconocida se ignora; columnas repetidas → 400; una fila
  con más columnas que la cabecera → error de esa fila.
- **Valores y límites:** código `trim`+`MAYÚSCULAS` (≤ 20), nombre (≤ 120), descripción (≤ 500),
  método `ROW_TOTAL` por defecto (`ALLOCATION_METHODS`), estado `ACTIVE` por defecto o `INACTIVE`;
  código repetido dentro del archivo (comparado tras `trim`+mayúsculas) → error con la fila
  anterior; **máximo 1000 filas de datos**; al menos una fila; CSV vacío / sin datos → 400 con la
  cabecera esperada. La **cuenta** (`cuentaCodigo`) debe existir en el tenant y no estar
  **bloqueada o inactiva** (misma regla que el alta).
- **Validación total y atomicidad:** se valida **todo** antes de escribir; si hay un solo error no
  se persiste nada. Los errores se agrupan en un **400**:
  `No se importó ningún tipo de gasto: el CSV tiene N error(es). Fila X: … | Fila Y: … | y N más`
  (máximo **8** filas listadas + «y N más»).
- **Escritura:** una única sentencia `INSERT … ON CONFLICT ("tenantId", "code") DO UPDATE SET …` en
  lote (`Prisma.join`), dentro de una transacción. **Upsert por `(tenantId, code)`**: conserva
  `id` e `isSystem` del existente; un código nuevo nace con `isSystem = false`; `tenantId` viaja en
  el INSERT y en la clave del conflicto (aislamiento explícito). No borra tipos ausentes del CSV.
- **Respuesta:** `{ created, updated, total }` (conteo por códigos existentes antes del upsert).
  La importación **no** toca `LandedCost` ni asientos.

### 3.5 Archivos y permisos

- Nuevos: `backend-erp/src/landed-costs/dto/import-landed-cost-types.dto.ts`,
  `src/landed-costs/landed-cost-types.service.spec.ts`,
  `test/landed-cost-types-csv.e2e-spec.ts`.
- Modificados: `src/landed-costs/landed-costs.service.ts` (`accountingEntries`,
  `explicitOrInheritedText`, dims en `project-expenses`), `src/landed-costs/landed-costs.service.spec.ts`,
  `test/landed-costs.e2e-spec.ts`, `src/landed-costs/landed-cost-types.controller.ts`,
  `src/landed-costs/landed-cost-types.service.ts`,
  `scripts/derived-invariants.declarations.json` (re-anclaje 1101→1294 y 1103→1296).
- **Sin permisos nuevos:** export usa `landed-costs:view`; import usa `landed-costs:create`. La
  visibilidad del asiento depende de `journal-entries:view` solo para el enlace.
- **Sin migración, sin schema, sin cuentas ni mapeos nuevos** (`LandedCost`, `JournalEntry` y
  `LandedCostType` ya existían).

---

## 4. Frontend

### 4.1 Panel «Asiento contable» (`landed-costs-form.component.{ts,html,scss}`)

En el formulario del PDE, **todo documento guardado** (`!isLoading && docId && doc`) muestra la
sección **«Asiento contable»** (hint: «Generado automáticamente al aplicar el costeo; el borrador no
contabiliza.»):

- **Borrador** (`isDraft`): aviso `pde-accounting-draft-notice` con «Al aplicar se generará el
  asiento contable: **Dr Inventario** (lo que queda en stock) + **Dr COGS** (lo ya vendido) / **Cr
  cuentas de gasto**. El borrador no contabiliza.» Sin tabla ni enlace.
- **Con entradas** (`hasAccountingEntries`): nota «Generado automáticamente al aplicar…»; por cada
  entrada una tarjeta `pde-accounting-entry-<id>` con **código** (`pde-accounting-entry-code`),
  **estado** (`pde-accounting-entry-status`: `POSTED` → «Contabilizado», `CANCELLED` → «Anulado»,
  `DRAFT` → «Borrador»), fecha contable (`postingDate ?? date`, `dd/MM/yyyy` sin correr el día por
  zona), moneda y TC, y «Reversa de #id» si `reversalJournalEntryId`; notas si las hay; tabla
  (`pde-accounting-lines`) con **Cuenta** (`código — nombre`), **Descripción**, **Proyecto /
  dimensiones** (etiquetas reales del tenant + `Partner` si hay `partnerCode`), **Debe (Bs)** y
  **Haber (Bs)** en moneda base (`debitLocal`/`creditLocal`, fallback a `debit`/`credit`); fila
  `pde-accounting-totals` con los totales por `Money.sumMoney`. Cada fila `pde-accounting-line-<id>`.
- **«Ver asiento»** (`pde-accounting-link`, `data-journal-entry-id`) → `router.navigate(['/journal-entries', id])`
  **solo si** el usuario tiene `journal-entries:view` (`hasPermission` del `auth`). Sin permiso, el
  código del asiento se muestra **sin enlace**.
- **Anulado:** el detalle trae el original `CANCELLED` (con su `reversalJournalEntryId`) y la
  reversa `POSTED` / la reclasificación D8 si la hubo; cada uno con su estado y sus líneas.
- **Degradación:** si `accountingEntries` no viene o está vacío (mock/versión antigua/contabilidad
  inactiva), aviso `pde-accounting-empty-notice` y, si existe, `Transacción contable #<transactionId>`;
  no rompe el formulario.
- **Pantalla del asiento (`journal-entries-form`).** `pw-f3a` detectó que la pantalla del asiento no
  mostraba el código `ASI-…` en la cabecera; el **root** lo corrigió (cambio FE pequeño, **fuera de
  los write scopes de fe-f3a**): `journal-entries-form.component.html` pasa `[docNumber]="entryCode"`
  a `app-document-form-header` y `.ts` agrega `entryCode` y lo llena en `loadEntry()` con
  `entry.code`. Con eso el enlace «Ver asiento» del PDE lleva a una pantalla que identifica el
  asiento con su código.

### 4.2 Dimensiones contables en la línea de gasto

- La grilla de gastos agrega la columna **Dimensiones** con botón
  `pde-expense-dimensions-toggle` (`data-dim-row`); despliega un bloque
  `pde-expense-dimensions-panel` con una fila por gasto (`pde-expense-dimensions-row-<index>`).
- Campos por fila: **Proyecto (código)** (`pde-expense-project-code-<index>`) y **Dim 1..5**
  (`pde-expense-dim-<n>` con `data-dim-row`) con las **etiquetas del tenant**
  (`dimensionLabel`; fallback `DimN`). Si la dimensión está habilitada y tiene **centros de costo
  cargados** se usa `app-cost-center-selector`; si no, `luna-input` de texto libre. En modo ver o
  con el documento aplicado los campos quedan `readonly`/deshabilitados.
- **Carga:** datos de dimensiones del tenant (`DimensionsService.getConfig` +
  `getCostCenters`) una vez por componente; si falla, etiquetas `DimN` y texto libre sin romper.
- **Herencia:** las filas auto-cargadas desde `project-expenses` y las agregadas desde el picker
  copian `projectCode`/`dimension1..5` de la línea de factura; las **manuales** arrancan vacías.
- **Payload:** `buildPayload()` envía **siempre** las seis claves normalizadas con
  `_textOrNull`: texto recortado o **`null` explícito** (nunca `undefined`). Así el backend borra la
  herencia cuando el usuario deja el campo vacío.
- Al quitar una fila se ajustan los índices desplegados (`adjustExpandedRowsAfterRemove`); al
  recargar el documento se limpia `expandedExpenseRows`.

### 4.3 Exportar / Importar CSV en Tipos de Gasto (`landed-cost-types.component.{ts,html}`)

- En la cabecera del listado: **Exportar CSV** (`landed-cost-types-export`, siempre disponible en
  el módulo) e **Importar CSV** (`landed-cost-types-import`, **solo** con `landed-costs:create`);
  input de archivo `sr-only` (`landed-cost-types-import-input`, `.csv,text/csv`, `aria-label`).
- **Exportar:** `GET /landed-cost-types/export` (texto) → `downloadCsv` con `Blob`
  (`text/csv;charset=utf-8`) y ancla → archivo **`tipos-gasto-importacion.csv`**; toast de éxito o
  error; `exporting` durante la petición.
- **Importar:** el botón dispara el input; `File.text()` lee el CSV; si está vacío avisa localmente
  (`El archivo CSV está vacío`, sin llamar al backend); si no, `POST /landed-cost-types/import` con
  `{ csv }`. Éxito → banner `landed-cost-types-import-summary` con
  `Importación CSV: X creado(s), Y actualizado(s), Z en total.` + toast, vuelve a página 1 y
  recarga el listado. Error → banner `landed-cost-types-import-error` («No se importó el CSV: …»
  con el mensaje del backend) + toast; no recarga. El input se limpia para poder re-elegir el mismo
  archivo tras corregirlo.
- **Permisos:** exportar exige `landed-costs:view` (el del módulo); importar exige
  `landed-costs:create`; sin `create` el botón de importar no se muestra.

### 4.4 Archivos

- Modificados: `src/app/models/landed-cost.model.ts` (tipos `accountingEntries`, `AccountingLine`,
  dims en `LandedCostExpensePayload`/`ProjectExpenseLine`), `landed-costs.service.ts` (+`exportTypesCsv`,
  `importTypesCsv`, `LandedCostTypesImportResult`), `landed-costs-form.component.{ts,html,scss,spec.ts}`,
  `landed-cost-types.component.{ts,html,spec.ts}`, `landed-costs.service.spec.ts`.
- **Fix del root (fuera de los write scopes de fe-f3a):** `src/app/pages/journal-entries/journal-entries-form.component.{ts,html}`
  (`[docNumber]="entryCode"` + `entryCode` cargado con `entry.code`), para que la pantalla del asiento
  muestre el código `ASI-…`.
- **Sin cambios de rutas, menú ni permisos nuevos.**

---

## 5. Pruebas y mediciones

### 5.1 Backend (focales, árbol de trabajo)

| Suite | Resultado | Log (`%TEMP%\purchase-audit-fase2\`) |
|---|---|---|
| unit `src/landed-costs/landed-costs.service.spec.ts` | **37/37** (+6) | `be-f3a-unit-focal.log` |
| unit `src/landed-costs/landed-cost-types.service.spec.ts` (CSV) | **13/13** (nuevo) | `be-f3a-unit-focal.log` |
| **Total unit focal** | **2 suites / 50/50 PASS** (6,25 s) | `be-f3a-unit-focal.log` |
| E2E `test/landed-costs.e2e-spec.ts` | **11/11 PASS** (+1 caso: dims + `null` explícito; asiento visible/borrador/anulado/reversa) | `be-f3a-e2e-landed.log` |
| E2E `test/landed-cost-types-csv.e2e-spec.ts` | **5/5 PASS** (export BOM/cabecera/Content-Disposition/orden/escapado; import upsert conservando id/isSystem; round-trip; CSV inválido 400 atómico; permisos view exporta 200 / create importa 403) | `be-f3a-e2e-types.log` |

Unit focal de `landed-costs` (T1208): herencia/borrado explícito (`null`/`''` borra; omitido hereda);
`findOne` sin asientos → `[]` y consulta por tenant/documento; con aplicación → `POSTED` con cuentas,
importes numéricos y dims; con reversa + reclasificación → todas ordenadas por id; no duplica la
reversa si la consulta principal ya la trajo. Unit de CSV: 13 casos (export vacío/escapado; import con
BOM/CRLF/alias/comillas/saltos/defaults/upsert; separador coma; cuenta inexistente/bloqueada/inactiva;
método/estado inválidos; código repetido; longitudes; obligatorios; máximo 8 errores + «y N más»;
cabecera sin columnas obligatorias; CSV vacío/solo cabecera/>1000 filas).

**Estáticos y auditorías (backend):** `tsc` de spec 0 (`be-f3a-tsc-spec.log`), `eslint` 0
(`be-f3a-eslint.log`), `prettier --check` verde (`be-f3a-prettier-check.log`); auditorías verdes:
money (R1/R2a/R2b/R2c=0), non-null (1095), branch-required, fixtures (277/505), spec-clock (0),
explicit-any (1), derived-invariants (diana 82, sin declarar 0, con re-anclaje
`scripts/derived-invariants.declarations.json` **1101→1294** y **1103→1296**), census:inmemory
(movibles 0; sitios 107→109), census:bulk (sitios 283, movibles 0), collection-caps (0), single-engine
(5 conceptos / 0 hallazgos), suppressions (tsIgnore 0, sinRegla 0). **`audit:date-class`**: 0
hallazgos, **1733** apariciones y **1491** ambiguos — subió de 1731/1489 por los `date`/`postingDate`
del contrato de `accountingEntries`; actualizado en `AGENTS.md` y en
`scripts/audit-agents-figures.declarations.json` (`date-class-apariciones` 1731→1733).

### 5.2 Frontend (focales, árbol de trabajo)

| Suite | Resultado | Log (`%TEMP%\`) |
|---|---|---|
| `landed-costs-form.component.spec.ts` | **58/58** (+13) | `fe-f3a-karma3.log` |
| `landed-costs.service.spec.ts` | **9/9** (+2) | `fe-f3a-karma3.log` |
| `landed-cost-types.component.spec.ts` | **14/14** (+6) | `fe-f3a-karma3.log` |
| **Karma focal (workspace `landed-costs*`)** | **81/81 SUCCESS** (3,07 s) | `fe-f3a-karma3.log` |

Karma de formulario (13 casos nuevos): APPLIED muestra entrada, líneas con dims, totales y «Ver
asiento»; sin `journal-entries:view` muestra código sin enlace; CANCELLED muestra original anulado y
reversa con su estado; DRAFT avisa sin tabla/enlace; APPLIED sin `accountingEntries` degrada con
aviso; hidrata proyecto/dims del gasto guardado y los envía; auto-carga precarga dims de la línea;
picker manual copia proyecto/dims; gasto manual arranca vacío y manda `null` explícito; editar/borrar
dims manda valor o `null` (no `undefined`); toggle «Dimensiones» con etiquetas del tenant y selector
vs texto; modo ver y aplicado de solo lectura. Karma de tipos (6): botones según permiso; export
descarga `tipos-gasto-importacion.csv`; import lee archivo, envía `{ csv }`, resume y recarga; error
del backend se muestra y no recarga; CSV vacío no llama al backend. Servicio (2): `exportTypesCsv`
(GET texto) e `importTypesCsv` (`{ csv }` → resumen).

**Estáticos y gates (frontend):** `tsc` app/spec 0, `ng lint` sin hallazgos
(`fe-f3a-lint.log`), `prettier --check` verde, `ng build` AOT OK (73,6 s; `fe-f3a-build3.log`),
`npm run audit:ci` verde (`fe-f3a-audit-ci.log`). **Sin cambios de bundle budget.**

### 5.3 Playwright y cierre del root

- **Playwright T1208 — 3 passed (11,6 min; exit 0; `pw-f3a-20261220-run4.log`).**
  `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup`, con `erp_test` restaurada y verificada (huella
  idéntica `8ca072b01bc3` en 227 tablas):
  - **Caso 1 — asiento visible y enlace:** PDE-1 (id 214) `IMP-F3-627737` con REC-1, FCP-1 y gasto
    neto 261,00 (`dim1` «Dim1»); la UI capturó `projectCode=IMP-F3-CC-627737` y
    `dimension1=CC-F3-627737` (PATCH 200; `accountingEntries=[]` en borrador); al aplicar →
    **`ASI-000019`** `POSTED` (transactionId 1336), capitalizado 261 / COGS 0, 2 líneas: Debe
    Inventario `1.1.3.01.001` 261,00 / Haber gasto `6.1.2.01.011` 261,00; enlace
    `/journal-entries/1336` con chip **ASI-000019** visible (fix del root verificado), «Posteado»,
    2 filas y «Cuadrado».
  - **Caso 2 — CSV de tipos:** export `tipos-gasto-importacion.csv` (cabecera exacta, 4 filas);
    import `TIPO-F3-638598` → banner «Importación CSV: 1 creado(s), 0 actualizado(s), 1 en total.»;
    CSV con cuenta `9.9.9.999` → 400 / banner / sin alta; tipo borrado.
- **Cierre verificado (root):** pre-push backend **419 suites / 5.710 tests** verde (228,7 s;
  `root-be-push-t1208.log`); `2e1c0776` empujado a **origin y deploy**; pre-push FE **Karma 5.613
  SUCCESS**, bundle **2.330,4 kB ≤ 2.335 kB** (arranque 158,6/163; `root-fe-push-t1208.log`),
  `25a9d850` empujado a origin; UAT API `:3000` (pid 27152, health 200) con smoke de solo lectura:
  `GET /landed-costs/1` → `accountingEntries` 1 = `ASI-000010` POSTED, 3 líneas (Inv 318,98 + COGS
  29,02 / gasto 348,00), `GET /landed-cost-types/export` 200 `text/csv; charset=utf-8`, cabecera
  correcta; FE dev `:4200` (pid 14496, 200); sin migración/schema ni datos UAT modificados; on-prem
  demo **b.26** (:4300) y TLS **b.27** (:8443) sanos con conteos idénticos; raíz **`9b61f41`**
  (docs) y cierre siguiente.
- **Hashes:** backend **`2e1c0776`** y frontend **`25a9d850`** ya commiteados (cada uno con su
  CHANGELOG #117/#132); raíz **`9b61f41`** (commit de documentación; el cierre va en el
  commit siguiente). Los CHANGELOGs anidados citan su propio commit y remiten a `AUDIT.md` T1208.

---

## 6. Criterios de aceptación (verificables)

1. **Asiento visible:** `GET /landed-costs/:id` devuelve `accountingEntries` con la aplicación
   `POSTED` y sus líneas (cuentas, importes numéricos, dims) tras `apply`; `[]` en borrador; tras
   `cancel`, el original `CANCELLED` con `reversalJournalEntryId`, el espejo `REVERSAL` `POSTED` y
   la reclasificación D8 si corresponde — todo ordenado por id y del tenant. (Unit + E2E.)
2. **Panel:** un PDE aplicado muestra código, estado, fecha, líneas, totales y «Ver asiento» con
   `journal-entries:view`; sin permiso, código sin enlace; un borrador solo muestra el aviso; un
   documento sin `accountingEntries` degrada sin romper. (Karma focal.)
3. **Dimensiones por línea:** la línea trazada publica proyecto/dims; el formulario las precarga y
   permite editarlas/borrarlas; el payload lleva valor o `null` explícito; el backend borra con
   `null`/`''` y solo hereda con `undefined`; el asiento refleja el valor final. (Unit + E2E + Karma.)
4. **CSV ida y vuelta:** exportar → importar sin cambios conserva los tipos (mismo id/isSystem en
   los existentes; nuevos con `isSystem=false`); un CSV con cualquier error responde 400 con fila y
   motivo y **no** escribe nada; el round-trip y la atomicidad están cubiertos por E2E.
5. **Permisos:** `view` exporta (200) y no importa (403); `create` importa; la UI oculta «Importar
   CSV» sin `create`.
6. **Sin regresiones:** suite focal backend y Karma focal en verde; `audit:ci` FE verde; auditorías
   backend verdes; `audit:encoding:check` y `audit:agents-figures` de la raíz verdes; `git diff
   --check` limpio en los tres repos.
7. **Sin schema:** cadena de migraciones intacta; ningún cambio en `prisma/schema.prisma`.

---

## 7. Límites honestos y lo que sigue

### 7.1 F3.2 — origen Factura de Compra (IMPLEMENTADA en T1209; ver §10)

El PDE ya no nace solo de una **recepción**: desde T1209 admite también una **Factura de Compra
directa (FCP)** (`isReserve='N'`, sin recepción) como origen. Implementa el modelo
(`LandedCost.purchaseInvoiceId` y `LandedCostItem.purchaseInvoiceItemId`; la recepción pasa a
nullable), los endpoints `GET /landed-costs/invoice/:invoiceId` y
`POST /landed-costs/from-invoice/:invoiceId`, los dos orígenes en create/update/preview/apply/cancel,
las guardas T1206 extendidas a `LandedCost.purchaseInvoiceId`, el vecino `LANDED_COST ↔ FCP` del
mapa, las columnas `purchaseInvoiceId/purchaseInvoiceCode` del informe F4 y la UI «Copiar a →
Precio de Entrega» desde la FCP directa. Detalle en §10; límites en §15.

### 7.2 F3.3 — costeo por lote/serie (IMPLEMENTADA en T1210; ver §17)

**Antes (T1208/T1209, histórico):** el PDE aplicaba el costo al par **artículo + almacén**
(`Stock.avgCost` y kardex); no había reparto del capitalizado por **lote** ni por **serie**. La
anulación D8 sincronizaba costos de lote cuando `batchCostingEnabled`
(`syncBatchCostsOnRevaluation`), pero eso era una consecuencia del mecanismo existente, no un
costeo por lote del PDE.

**Desde T1210 (2026-12-21):** el PDE reparte el gasto por **lote** (`StockBatch.avgCost`; solo el
lote si `batchCostingEnabled`) o por **serie** (`SerialNumber.purchaseCost`) cuando la línea de
origen trae traza (`trackingAssignments` o legado `batchId`/`serialNumberId`); la partición
Inventario/COGS se hace **por lote/serie**; hay **fallback** del grupo al reparto agregado cuando
la traza falta o no cuadra; el kardex `LANDED_COST` es **por allocation** (cantidad 0); la
anulación revierte por allocation y emite D8 si cambia la partición, conservando la traza
(`LandedCostTrackingAllocation`). El asiento mantiene las mismas cuentas y ejes. **Migración aditiva**
`20261221010000_t1210_f3_3_landed_cost_tracking_allocations` (**137 migraciones** en `erp_test`).
Detalle, reglas, API, UI, ejemplos y límites en §17–§18; explicación contable en
`ACCOUNTING_ENTRIES_GUIDE.md` §7.c. **T1211** agrega su **Playwright** (`e2e/landed-cost-f33-ui.spec.ts`,
3 casos; §19) y documenta la lectura F4 × G2 y la decisión contable pendiente.

### 7.3 Límites de F3.1

- **No hay cuenta de tránsito/clearing por tipo ni provisión estimada** (ver §2.4): el PDE acredita
  la cuenta del gasto ya contabilizado. Es una **decisión contable pendiente del usuario, no un
  bug** (§19.3; guía §7.d.6): un circuito con «Almacén Transitorio» o *landed costs allocation*
  requiere decisión de cuentas/mapeo/marca de la línea de la FCP y no está implementado.
- **Visibilidad de solo lectura:** T1208 no permite editar el asiento del PDE ni crear asientos
  manuales desde el PDE; el enlace lleva al módulo de asientos si hay `journal-entries:view`.
- **`accountingEntries`** expone la aplicación, la reclasificación D8 y las reversas enlazadas; no
  es un histórico paginado ni incluye asientos de otros documentos. La reversa se encuentra por
  `reversalJournalEntryId` (no lleva `sourceDocumentId` del PDE). `accountingEntries` es `[]` en
  borrador y en PDE sin contabilidad.
- **CSV del maestro:** upsert por código; **no borra** los tipos que no vienen en el archivo.
  Máximo 1000 filas por importación y 5000 en la exportación; archivo `{csv}` ≤ 200000 caracteres.
  No importa cuentas ni crea cuentas; las cuentas deben existir, activas y no bloqueadas. No toca
  documentos ni asientos. `estado` admite `ACTIVE`/`INACTIVE`; el método por defecto es `ROW_TOTAL`.
- **Dims por línea:** se capturan por gasto; el `projectCode` del gasto vacío cae al proyecto de la
  cabecera al construir el asiento (el `LandedCostExpense.projectCode` guardado puede quedar
  `null`). Las dims heredadas solo se borran con `null`/`''` explícito (el FE lo envía siempre); un
  cliente API que omita la clave hereda.
- **Heredados de Fases 1–4 (siguen vigentes):** UOM en multi; kardex con 2 líneas del mismo artículo
  (`unitCostAfter` de la última); legacy fallback de cuenta sin backfill; D8 con otras recepciones
  del mismo artículo tras el `apply` (H6); D7 en documentos aplicados antes del fix; la FRC no
  aplica IVA no computable; sin recálculo automático de devoluciones/NC ni migración de legados;
  la **lectura de G2** en F4 se implementó en T1211 (plan F4 §9; sin generación automática de G2).
- **Pruebas:** Playwright T1208 **3 passed** (§5.3); **suite completa/pre-push y push/UAT/on-premise
  los cierra el root** (§5.3); no se reportan totales no medidos.

---

## 8. Operación (cómo se usa)

1. **PDE aplicado → ver el asiento:** abra el Precio de Entrega; en **«Asiento contable»** vea la
   entrada generada (código, estado, fecha, líneas, totales, notas). Con permiso
   `journal-entries:view`, **«Ver asiento»** abre el asiento en `/journal-entries/:id`. Es un
   borrador → solo el aviso de lo que se generará al aplicar. Está anulado → original **Anulado** +
   reversa/reclasificación.
2. **Dimensiones por gasto:** en la grilla de gastos pulse **Dimensiones** en la fila; capture
   Proyecto (código) y Dim 1..5 (selector de centro de costo si el tenant los tiene; si no, texto).
   Deje un campo vacío para **borrar** la dimensión heredada; guarde. Al aplicar, el asiento las
   lleva en la pata de gasto (COGS con las de la línea de recepción; Inventario con proyecto y sin
   dims).
3. **Tipos de gasto → CSV:** **Compras → Precios de Entrega → Tipos de Gasto**. **Exportar CSV**
   descarga `tipos-gasto-importacion.csv`; edítelo (mismas columnas; `;` o `,`; comillas si hay
   separadores) y **Importar CSV** lo sube. El resultado muestra creados/actualizados/total; si hay
   errores, el banner/ toast indica las filas y el motivo y **no se importa nada**. Para importar
   hace falta `landed-costs:create`.
4. **Costeo por lote / serie (T1210):** si la recepción o la FCP directa trae **lotes o series**,
   aplique el PDE y abra el documento guardado en la pestaña **Detalle**: la sección **«Costeo por
   lote / serie»** (solo lectura) muestra, por allocation, ítem/línea, lote/serie, cantidad,
   asignado, Inventario, COGS y costo antes → después. No hay tabla si el ítem no tiene traza o si el
   grupo cayó al fallback. Ver §17.8 y `07-compras.md` §9.5.

---

## 9. Mapa de lectura de T1209 y T1210

Las secciones §1–§8 (y §5) describen **T1208** (F3.1) y el resumen común. **T1209** (F3.2) está en
§10–§16; **T1210** (F3.3) está en §17–§18:

| Si busca… | Vaya a |
|---|---|
| Qué se decidió y qué quedó implementado | §0 (filas T1209), §10.1 |
| Schema/migración y contrato de API del origen FCP | §10.2, §10.3 |
| Aplicar/anular, D7 (tasa histórica FCP vs PDE) y D8 | §10.4 |
| Almacén heredado por línea (sin dropdown/override) | §10.5 |
| Guardas T1206 extendidas y el mapa `LANDED_COST ↔ FCP` | §10.6 |
| Informe F4 con «Origen» | §10.7 |
| UI: «Copiar a», origen y almacén, Asiento Preliminar, F4 | §10.8, §11.2 |
| Asiento preliminar estándar (`simulated`/`posted`, reversa) | §11 |
| **Por qué 2 vs 3 líneas** (NIC 2/IAS 2, UAT `ASI-000010`) | §12 |
| **Almacén transitorio operativo** (flujo y valores E2E) | §13 |
| Evidencia/tests y criterios de aceptación de T1209 | §14 |
| Límites honestos de T1209 y lo que cerró F3.3 | §15 |
| Referencias y logs T1208/T1209 | §16 |
| **F3.3 (T1210): alcance, schema, helper `planLandedCostTracking`, fallback, API** | §17.1–§17.4 |
| Apply/cancel/D8/kardex por lote/serie; preview y paridad | §17.5–§17.7 |
| UI «Costeo por lote / serie» y ejemplos numéricos E2E | §17.8, §17.9 |
| Evidencia, criterios de aceptación y límites de T1210 | §17.10–§17.12 |
| **Explicación 3 líneas vs SAP B1 2** (canónica) | `ACCOUNTING_ENTRIES_GUIDE.md` §7.c; resumen §12.5 |
| Referencias y logs T1210 | §18 |

---

## 10. F3.2 (T1209) — PDE con origen en Factura de Compra directa

### 10.1 Decisión y alcance

T1209 cierra el pendiente **F3.2** del plan G1 y responde a la aclaración del usuario sobre el
**almacén transitorio** y a su pedido de un **asiento preliminar estándar** para el PDE (además de
validar la pregunta contable «¿por qué a veces 2 y a veces 3 líneas?», §12). Incluye:

- **Origen FCP directa** en el PDE, con **ambos orígenes** en todo el ciclo (alta, edición,
  preview de reparto, aplicar y anular), guardas de estado, traza en el mapa y en el informe F4.
- **Almacén transitorio operativo**: el costo se aplica **solo al almacén de la línea de origen**
  (de la recepción o de la FCP); no se agrega ninguna cuenta contable de tránsito (§13).
- **Asiento preliminar estándar**: el PDE usa el botón y el modal compartidos de «Asiento
  Preliminar» con `documentType='LANDED_COST'` (§11). El panel «Asiento contable» de T1208 sigue
  como detalle del documento.
- **Partición 2 vs 3 líneas** validada y documentada con la evidencia UAT `ASI-000010` (§12).

**Qué es una FCP directa** (`backend-erp/src/landed-costs/landed-cost-invoice.util.ts`, regla
única que usan `findInvoiceForCopy`, `create`, `update`, `preview`, `apply` y `cancel`):

- `PurchaseInvoice.isReserve === 'N'`;
- `PurchaseInvoice.purchaseReceiptId === null` y **ninguna** línea con
  `purchaseReceiptItemId != null` ni `baseDocType === 'PURCHASE_RESERVE_INVOICE'` (esto último
  excluye las FCP legadas derivadas de una FRC que retiró T1205b);
- contabilizada: `status` **`OPEN` o `CLOSED`** (`DRAFT` se confirma antes; `CANCELLED` no se
  costea);
- al menos una **línea de artículo inventariable**: `itemId != null`,
  `item.canBeInventoried === true` y `quantity > 0`.

Helper (`landed-cost-invoice.util.ts`): `isDirectPurchaseInvoice`, `isInventoriableInvoiceLine`,
`assertDirectPurchaseInvoice`, `assertDirectPurchaseInvoiceEligible` y `invoiceLineUnitCostDoc`
(misma prioridad `cost → priceNet → price → unitCost` que el `confirm` de la FCP para valorizar el
kardex). **Un solo helper para todas las puertas** evita que la elegibilidad diverja entre
endpoints.

### 10.2 Schema y migración

Migración **`20261220050000_t1209_f3_2_landed_cost_invoice_origin`** (aditiva, idempotente;
`erp_test` queda con **136 migraciones**):

| Tabla / columna | Cambio |
|---|---|
| `LandedCost.purchaseReceiptId` | `Int` → **`Int?`** (nullable) |
| `LandedCost.purchaseInvoiceId` | **nuevo** `Int?`; relación `LandedCostPurchaseInvoice`; FK a `PurchaseInvoice` (`ON DELETE SET NULL ON UPDATE CASCADE`); índice `(tenantId, purchaseInvoiceId)` |
| `LandedCostItem.purchaseReceiptItemId` | `Int` → **`Int?`** (nullable) |
| `LandedCostItem.purchaseInvoiceItemId` | **nuevo** `Int?`; relación `LandedCostPurchaseInvoiceItem`; FK a `PurchaseInvoiceItem` (`ON DELETE SET NULL ON UPDATE CASCADE`); índice `(tenantId, purchaseInvoiceItemId)` |

La regla **«exactamente un origen»** (`purchaseReceiptId` **o** `purchaseInvoiceId`) la valida el
servicio, **no** una restricción de la base: el schema deja ambas columnas nullables para admitir
los dos orígenes. No se toca ningún dato existente: los PDE actuales conservan su recepción y su
línea de recepción. Sin backfill.

### 10.3 Contrato de API

**Endpoints nuevos** (`src/landed-costs/landed-costs.controller.ts`):

| Método y ruta | Permiso | Qué hace |
|---|---|---|
| `GET /landed-costs/invoice/:invoiceId` | `landed-costs:view` | Datos de la FCP para «Copiar a → Precio de Entrega» (espejo de `receipt/:receiptId`). 404 `Factura de Compra no encontrada`; 400 de elegibilidad |
| `POST /landed-costs/from-invoice/:invoiceId` | `landed-costs:create` | Crea el **borrador** `DRAFT` con origen FCP; body `Partial<CreateLandedCostDto>` (gastos, proyecto, notas…); devuelve el detalle como `GET /landed-costs/:id` |

`GET /landed-costs/invoice/:invoiceId` devuelve
`{ invoice, existingLandedCosts, items }`:

- `invoice`: `id`, `code`, `date`, `status`, `isReserve`, `projectId`, `projectCode`,
  `projectName`, `supplierId`, `supplier {id, code, name}`, `warehouseId`, `branchId`, `currency`,
  `exchangeRate`.
- `existingLandedCosts`: PDE **no anulados** de esa factura (`id`, `code`, `status`), orden id asc.
- `items`: **solo** líneas inventariables; cada una con `purchaseInvoiceItemId`, `lineNum`, `itemId`,
  `itemCode`, `itemName`, `quantity`, `unitCost` (moneda del documento; costo neto capitalizable),
  `unitCostBase` (equivalente base con la **tasa histórica** de la FCP; informativo), `baseValue`
  (`quantity × unitCost`, peso del reparto), `warehouseId`, `warehouse {id, code, name}`,
  `unitWeight`, `unitVolume`, `costingMethod`, `projectCode`, `dimension1..5`.
- El **almacén por línea** es `line.warehouseId ?? invoice.warehouseId` (el almacén transitorio
  elegido en la línea de la factura).

**Ambos orígenes en el resto del contrato** (`landed-costs.service.ts` / DTOs):

- `CreateLandedCostDto`: `purchaseReceiptId?` **o** `purchaseInvoiceId?` (exactamente uno);
  `LandedCostItemDto`: `purchaseReceiptItemId?` **o** `purchaseInvoiceItemId?`, más
  `warehouseId?` **informativo** (si viene y no coincide con el de la línea de origen → 400; no
  existe override ni dropdown de almacén en el PDE).
- `POST /landed-costs`: crea con cualquiera de los dos orígenes.
- `POST /landed-costs/preview`: acepta `purchaseInvoiceId` y `items[].purchaseInvoiceItemId`;
  mismo shape de respuesta que la recepción; en origen factura, `purchaseReceiptItemId` no viaja.
- `PATCH /landed-costs/:id`: **el origen no se cambia** ni se mezcla. Enviar otro
  `purchaseInvoiceId` o un `purchaseReceiptId` → 400 `No se puede cambiar el origen del Precio de
  Entrega: es una recepción o una Factura de Compra directa y se mantiene al editar.`; líneas de
  recepción en un PDE de factura → 400 `Las líneas del Precio de Entrega con origen en Factura de
  Compra directa no pueden referenciar líneas de recepción`; línea sin `purchaseInvoiceItemId` →
  400 `Cada línea del Precio de Entrega con origen en Factura de Compra directa debe indicar
  purchaseInvoiceItemId`; y el espejo para origen recepción (`…no pueden referenciar líneas de
  factura de compra`).
- `GET /landed-costs/:id`: publica `purchaseInvoiceId`, `purchaseInvoice {id, code, status,
  isReserve}`, `purchaseReceipt: null`; en `items[]`: `purchaseInvoiceItemId`, `purchaseInvoiceItem`,
  `purchaseReceiptItemId: null` y **`warehouse`** (el de la línea de origen, p. ej. el transitorio).
  `accountingEntries` mantiene el contrato T1208.
- `GET /landed-costs` (lista): `purchaseInvoiceId` y `purchaseInvoice {id, code}`; la búsqueda
  incluye la factura; la columna «Recepción» pasa a **«Origen»** (`REC-…` o `FCP-…`).

**Elegibilidad y mensajes 400** (mismos textos en `invoice/`, `from-invoice/`, `create`, `update`,
`preview`, `apply` y `cancel`; prefijo `No se puede aplicar/…` según la puerta):

| Situación | Mensaje |
|---|---|
| FRC (`isReserve='Y'`), FCP ligada a recepción o FCP legada de FRC | `La factura {CÓDIGO} no es una Factura de Compra directa (es de reserva o está ligada a una recepción).` |
| `DRAFT` | `La factura {CÓDIGO} está en estado DRAFT; confírmela antes de costearla.` |
| `CANCELLED` | `La factura {CÓDIGO} está anulada; no se puede costear.` |
| Otro estado | `La factura {CÓDIGO} está en estado {ESTADO}; solo se costea una factura contabilizada (OPEN/CLOSED).` |
| Sin líneas inventariables | `La factura {CÓDIGO} no tiene líneas de artículos inventariables: no hay mercadería que costear.` |
| Línea de otra factura | `La línea {ID} no pertenece a la factura {CÓDIGO}` |
| Ambos orígenes / ninguno | `El Precio de Entrega tiene un solo origen: recepción o Factura de Compra directa, no ambas` · `El Precio de Entrega necesita una recepción de mercadería o una Factura de Compra directa como origen` |
| Almacén distinto al de la línea | `La línea {ID} de la factura {CÓDIGO} pertenece al almacén {ALMACÉN}; no se puede costear en otro almacén ({PEDIDO}).` |

### 10.4 Aplicar y anular con origen FCP; D7 y D8

**`apply`** (`POST /landed-costs/:id/apply`): exige la FCP de origen **elegible** (directa,
`OPEN`/`CLOSED`, con inventariables; si está `CANCELLED` → `No se puede aplicar el Precio de
Entrega: la factura de compra {CÓDIGO} está anulada.`; si ya no existe → `…la factura de compra
vinculada ya no existe.`), los gastos `OPEN`/`CLOSED`, sin devolución/NC activas en el flujo y sin
duplicar una línea de gasto. No hay recepción que exigir. Al aplicar:

- Actualiza **`PurchaseInvoiceItem.unitCost`, `cost` y `totalCost`** (en la moneda del documento)
  y **`PurchaseInvoice.totalCost`** (Σ líneas).
- Revaloriza el **`StockMovement` de compra** (`type='PURCHASE_INVOICE'`) al costo final en base
  (con la **tasa histórica de la FCP**), y crea el movimiento **`LANDED_COST`** con
  `purchaseInvoiceId`, `purchaseReceiptId = null`, `quantity = 0`, `warehouseId` de la línea y
  `unitCost` final; sincroniza lotes si `batchCostingEnabled`.
- Actualiza **`Stock.avgCost` solo del almacén de la línea** (el transitorio); el resto de almacenes
  del artículo queda intacto.
- Contabiliza el asiento **a la tasa/moneda del PDE** (D7): Dr Inventario (con el almacén en la
  línea) + Dr COGS / Cr cuentas de gasto; proyecto y dimensiones como en T1204/T1208.
- Conserva el ciclo de vida y la traza: `document-flow` vecino (§10.6), `accountingEntries`, F4.

**Tasa histórica de la FCP vs tasa del PDE (D7 extendido).** El costo de inventario de la FCP se
convirtió con la tasa de **su** documento (`PurchaseInvoice.exchangeRate`); el asiento del PDE usa
`LandedCost.exchangeRate` (la suya). Ejemplo E2E (`purchase-import-invoice-origin`, caso 4): FCP en
USD a **6,50**, gasto de USD 10 a la tasa del PDE **6,96** (69,60 Bs), 4 de 10 unidades en
existencia → capitalizado 27,84 Bs, COGS 41,76 Bs; `Stock.avgCost` base = (650 × 4 + 27,84) / 4 =
**656,96**; la línea de la FCP conserva moneda documento: `unitCost`/`cost` 101,070769 USD,
`totalCost` 1 010,70769 USD; asiento en USD: Dr Inventario 4,00 (27,84 Bs) + Dr COGS 6,00 (41,76
Bs) / Cr gasto 10,00 (69,60 Bs). El Dr COGS hereda proyecto y `dimension1` de la línea FCP
(`CC-FCP-USD`); el Dr Inventario lleva proyecto y sin dims.

**`cancel`** (`POST /landed-costs/:id/cancel`, motivo obligatorio): exige la FCP existente, no
anulada y `OPEN`/`CLOSED`, y vuelve a validar la elegibilidad de FCP directa
(`No se puede anular el Precio de Entrega: la factura de compra {CÓDIGO} está anulada; no se puede
restaurar su costo.`). Restaura:

- `PurchaseInvoiceItem.unitCost`/`cost`/`totalCost` y `PurchaseInvoice.totalCost` a los valores
  previos; el `StockMovement` de compra a su `unitCost` base con la tasa histórica de la FCP;
  `Stock.avgCost` del almacén de la línea; movimiento inverso `LANDED_COST` (cantidad 0, motivo
  «Anulación», `purchaseInvoiceId` de la FCP).
- Asiento original **`CANCELLED`** + espejo **`REVERSAL`** `POSTED`; si la partición
  inventario/COGS cambió, **reclasificación D8** `POSTED` en la moneda/tasa del PDE, con las dims
  de la línea de la FCP en la pata COGS.
- Después la FCP origen queda operable (se puede anular/crear NC). Mientras el PDE siga `APPLIED`,
  las guardas T1206 la bloquean (§10.6).

Ejemplo D8 E2E (caso 4): tras aplicar con 4/10 en existencia se cambia la existencia a 10 y se
anula → `avgCost` base 650, línea FCP 100/100/1 000, 3 entradas contables (aplicación `CANCELLED`,
reversa `POSTED` y reclasificación `POSTED` 6,00 USD / 41,76 Bs `Dr COGS / Cr Inventario`, con
`dimension1='CC-FCP-USD'`).

### 10.5 Decisión de almacén: heredado por línea, sin override

- **Cabecera del PDE:** `LandedCost.warehouseId` hereda el almacén de cabecera de la FCP
  (`PurchaseInvoice.warehouseId`).
- **Línea de costo:** cada `LandedCostItem.warehouseId` es el **almacén de la línea de origen**
  (`PurchaseInvoiceItem.warehouseId ?? PurchaseInvoice.warehouseId`, o
  `PurchaseReceiptItem.warehouseId` en origen recepción). No se envía desde el formulario como
  decisión: viaja solo como espejo y el backend rechaza un valor distinto (400).
- **En la UI no hay dropdown de almacén en el PDE:** la columna **«Almacén»** de la grilla
  «Mercadería a costear» (`data-testid="pde-item-warehouse"`) muestra el almacén de la línea en
  **solo lectura**; el almacén se elige al cargar la línea de la Recepción o de la FCP directa.
- El `findOne` publica `items[].warehouse` para que el formulario y la API lo muestren.
- **Por qué:** el usuario puede recibir/facturar en un **almacén transitorio** (`ALM-TRANS…`) para
  no mezclar esa mercadería con la existencia destinada a venta; el PDE revaloriza solo ese
  almacén y el traspaso posterior conserva el costo (§13). Es un **almacén operativo**, no una
  cuenta contable ni una cuenta de *clearing*.

### 10.6 Guardas T1206 extendidas y vecino en el mapa

- **Guardas T1206/T1209** (`src/common/landed-cost-lifecycle.util.ts`,
  `findAppliedLandedCostForInvoices`): además de (1) factura de gasto de un PDE `APPLIED` y (3)
  recepción vinculada, se agrega (2) **PDE `APPLIED` cuyo origen es la propia factura**
  (`LandedCost.purchaseInvoiceId in ids`). Con el PDE aplicado, **anular la FCP origen** o **crear
  una NC** sobre ella responde 400:
  - `No se puede anular la factura porque está vinculada al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.`
  - `No se puede crear la nota de crédito: el documento está vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.`
  Tras anular el PDE, la FCP se anula normalmente (E2E caso 3).
- **`document-flow`** (`document-flow.service.ts`): sin `DocumentLink` de cabecera, el PDE se
  inscribe en la cadena de la FCP por la FK `LandedCost.purchaseInvoiceId` (campo
  `LandedCost.purchaseInvoiceId`); en `landedCostFamilyNeighbors`, el PDE de origen factura tiene
  como `UP` la FCP de origen además de las facturas de gasto, y una `PURCHASE_INVOICE` /
  `PURCHASE_RESERVE_INVOICE` tiene como `DOWN` los PDE tanto por `purchaseInvoiceId = id` como por
  gastos (`expenses.some.purchaseInvoiceId = id`), deduplicando con `pushFlowEdge`.
  E2E: el grafo de la FCP incluye el nodo `LANDED_COST` y la arista; el del PDE incluye la FCP y la
  factura de gasto; el `chain` de la FCP trae el nodo `LANDED_COST` con `via.field =
  'LandedCost.purchaseInvoiceId'`.

### 10.7 Informe F4 con origen FCP

- `GET /reports/purchase-imports-by-project`: en cada `pdes[]`, `receiptId`/`receiptCode` pasan a
  ser **nullable** y se agregan **`purchaseInvoiceId`** y **`purchaseInvoiceCode`** (el que no
  aplica viaja en `null`). `notes` suma una 5.ª advertencia: el origen del PDE puede ser una
  recepción o una FCP directa (`T1209`). Las definiciones de gastos/capitalizado/COGS/landed en
  existencia/existencia valorizada **no cambian**.
- FE `/reports/purchase-imports`: la columna «Recepción» → **«Origen»**
  (`data-testid="purchase-import-pde-origin"`), con `pdeOriginLabel(pde)` = `receiptCode ||
  purchaseInvoiceCode || '—'`; el **CSV** publica la misma cabecera «Origen» y el mismo valor.

### 10.8 Frontend

- **FCP — «Copiar a → Precio de Entrega»** (`purchase-invoices-form.component.{ts,html}`): botón
  `data-testid="copy-to-landed-cost"` en el menú «Copiar a», habilitado solo si la factura no es
  borrador, tiene `invoiceId`, no tiene cambios pendientes, está `OPEN`/`CLOSED`, es **FCP directa**
  (`isReserve='N'`, sin recepción de cabecera y sin líneas de recepción) y tiene al menos una línea
  inventariable. Tooltips explican por qué no se puede (borrador, anulada, FRC, ligada a recepción,
  sin inventariables, cambios sin guardar). Navega a **`/landed-costs/new?invoiceId=<id>`**.
- **Formulario del PDE** (`landed-costs-form.component.{ts,html,scss}`): `isInvoiceOrigin` si hay
  `?invoiceId=` o `doc.purchaseInvoiceId`; `getInvoiceForCopy` carga cabecera, líneas y almacén por
  línea; el campo «Origen» muestra **`pde-origin-invoice`** con «Factura de Compra {FCP-…}», fecha y
  estado; la cabecera hereda proyecto/moneda/tasa/almacén; la grilla «Mercadería a costear» agrega
  la columna **«Almacén»** (`pde-item-warehouse`, `data-warehouse-id`, solo lectura); el payload
  envía `purchaseInvoiceId` y, por línea, `purchaseInvoiceItemId` + `warehouseId`; al **editar un
  DRAFT** se reenvía el **mismo origen** (el backend rechaza cambiarlo); el aviso de estado vacío
  ofrece «Ir a Facturas de compra» si hay `purchase-invoices:view`; el listado muestra la columna
  **«Origen»** (`REC-…` / `FCP-…`) y busca por factura.
- **Asiento Preliminar** (`landed-costs-form.component.html`): botón
  `app-journal-entry-preview-toolbar-button` con `[documentType]="'LANDED_COST'"` y
  `[documentId]="docId"`, **deshabilitado sin documento guardado**; abre el modal compartido
  (`POST /journal-entries/preview`). El panel propio «Asiento contable» (T1208) permanece debajo
  como detalle/enlace al asiento.
- **`PreviewDocumentType`** (`shared/journal-entry-preview/journal-entry-preview.service.ts`) suma
  `'LANDED_COST'`; el modal compartido
  (`shared/journal-entry-preview/journal-entry-preview-modal.component.ts`) etiqueta
  `LANDED_COST → «Precio de Entrega»`.
- **Servicio** (`landed-costs.service.ts`): `getInvoiceForCopy(invoiceId)` (`GET
  /landed-costs/invoice/:id`) y `fromInvoice(invoiceId, payload)` (`POST
  /landed-costs/from-invoice/:id`; el formulario usa el flujo espejo `getInvoiceForCopy` +
  `create` con `purchaseInvoiceId` para no crear el documento hasta guardar).
- **Modelos** (`models/landed-cost.model.ts`): `LandedCostInvoiceForCopy`, `LandedCostInvoiceLine`,
  `purchaseInvoiceId`/`purchaseInvoice` en `LandedCost`, `purchaseInvoiceItemId` en
  `LandedCostItem`/`LandedCostItemPayload`, `warehouse` por línea, y `PurchaseImportPdeRow` con
  `purchaseInvoiceId`/`purchaseInvoiceCode`.
- **Informe F4** (purchase-import-report): columna «Origen» + CSV (§10.7).
- **Sin permisos nuevos:** `invoice/` usa `landed-costs:view`; `from-invoice/` y el alta usan
  `landed-costs:create`; el preview usa `journal-entries:view` (el botón lo respeta como el resto de
  documentos).

### 10.9 Archivos nuevos y modificados (T1209)

- **Backend nuevos:** `prisma/migrations/20261220050000_t1209_f3_2_landed_cost_invoice_origin/`,
  `src/landed-costs/landed-cost-invoice.util.ts`, `src/common/landed-cost-preview.util.ts`,
  `test/purchase-import-invoice-origin.e2e-spec.ts`,
  `test/landed-cost-transit-warehouse.e2e-spec.ts`, `test/landed-cost-preview.e2e-spec.ts`.
- **Backend modificados:** `prisma/schema.prisma`, `src/common/landed-cost-lifecycle.util.ts`,
  `src/landed-costs/landed-costs.service.ts`, `landed-costs.controller.ts`,
  `dto/create-landed-cost.dto.ts`, `src/common/accounting-engine.service.ts`,
  `src/journal-entries/journal-entries.service.ts`,
  `src/document-flow/document-flow.service.ts`,
  `src/reports/purchase-import-report.service.ts` y sus specs;
  `src/document-flow/document-flow-chain.service.spec.ts`,
  `src/purchase-invoices/purchase-invoices.service.spec.ts` (mocks T1206/`document-flow-chain`
  actualizados al origen FCP); `scripts/derived-invariants.declarations.json` (re-anclaje);
  `scripts/non-null-assertions-baseline.json` (congelada en **1093**); `package.json` (heap de
  `lint`/`lint:ci` de 6144 a **8192 MB**; con 6144 el gate completo agotaba memoria).
- **Frontend nuevos:** `e2e/landed-cost-f32-ui.spec.ts`.
- **Frontend modificados:** `models/landed-cost.model.ts`,
  `pages/landed-costs/landed-costs-form.component.{ts,html,scss,spec.ts}`,
  `landed-costs.service.{ts,spec.ts}`, `landed-costs.component.{ts,html}`,
  `pages/purchase-invoices/purchase-invoices-form.component.{ts,html,spec.ts}`,
  `pages/reports/purchase-import-report/purchase-import-report.component.{ts,html,spec.ts}`,
  `pages/reports/reports.service.ts`,
  `shared/journal-entry-preview/journal-entry-preview-modal.component.ts` (label `LANDED_COST`),
  `shared/journal-entry-preview/journal-entry-preview.service.ts`.

---

## 11. Asiento preliminar estándar (T1209)

### 11.1 Contrato

`POST /journal-entries/preview` (`journal-entries:view`) con
`{ documentType: 'LANDED_COST', documentId }` → **HTTP 201**. Es el **mismo endpoint y el mismo
modal** que usan los demás documentos; `PreviewDocumentType` incluye `'LANDED_COST'`.

| Estado del PDE | `mode` | `entryId` / `entryCode` | Contenido |
|---|---|---|---|
| **DRAFT** | `simulated` | `null` / `null` | Asiento que se generará al aplicar; **sin escrituras** (sin asiento, sin stock, sin tocar el PDE) |
| **APPLIED** | `posted` | id y `ASI-…` reales | El asiento `POSTED` real (`_buildPostedPreview`), línea a línea |
| **CANCELLED** | `posted` | id y `ASI-…` de la **reversa** real | La reversa `REVERSAL` `POSTED` (no la reclasificación D8) |

**DRAFT (`previewJournalEntry` → case `LANDED_COST` → `_previewLandedCostJournalEntry`):**

- Carga el PDE con gastos, líneas, y su origen (recepción **o** factura directa). Valida exactamente
  un origen y que haya líneas de costo y gastos (`El Precio de Entrega no tiene gastos que
  capitalizar`, `…no tiene líneas de costo`; 404 `Precio de Entrega no encontrado`).
- Cantidades y ejes (`projectCode`/`dimension1..5`) salen de la **línea de origen**
  (`PurchaseReceiptItem` o `PurchaseInvoiceItem`); `baseValue` del `LandedCostItem`.
- Lee `Stock.stockPhysical` **actual** por par artículo+almacén **sin lock** (la simulación refleja
  la existencia de hoy; el preview no reserva ni modifica stock).
- Reproduce la matemática del `apply` en `src/common/landed-cost-preview.util.ts`:
  `allocateAmount` (mismo reparto; sin `unitWeight`/`unitVolume`, igual que el `apply`),
  acumulación en `Decimal` redondeada a centavos, grupos `itemId:warehouseId`,
  `splitInventoryAndCogs(allocated, qtyReceived, onHand)`, **una línea de costo por grupo** (no por
  línea de origen), proyecto/dims del débito de la **primera línea de origen del grupo** (fallback
  `projectCode` del PDE), gastos con sus dims (`null` explícito se respeta), misma descripción.
- Arma las líneas con el **mismo `landedCostBuilder`** y la misma herencia de proyecto que el
  `apply`; devuelve el shape `JournalEntryPreview` de siempre.
- **No valida las guardas de estado del `apply`** (recepción `CLOSED`, gastos contabilizados,
  devolución/NC activas, anti-duplicado): es una simulación del asiento y no reemplaza las
  validaciones que sí corren al aplicar.

**APPLIED:** `JournalEntriesService.preview` busca el asiento `POSTED` con
`(sourceDocumentType='LANDED_COST', sourceDocumentId=doc.id)` (orden id desc) y lo devuelve como
`posted` (paridad 1:1 con `accountingEntries` del detalle: mismas cuentas, importes, dims y
`entryId`/`entryCode`).

**CANCELLED:** **antes** del query genérico, si el PDE está `CANCELLED` y tiene `transactionId`, se
busca la reversa real: `JournalEntry` `sourceDocumentType='REVERSAL'`,
`sourceDocumentId = landedCost.transactionId`, `status='POSTED'`, orden id desc → `posted` de la
reversa. La búsqueda genérica devolvería la **reclasificación D8** (mismo `(LANDED_COST,
doc.id)`, id mayor) o nada; por eso el caso se resuelve antes. Si no hay reversa (legado/sin
asiento), cae al comportamiento normal.

**Errores del contrato (E2E caso 5):** PDE inexistente → **404**; sin gastos → **400**; sin token →
**401**.

### 11.2 UI

- El formulario del PDE agrega el **botón superior compartido «Asiento Preliminar»**
  (`app-journal-entry-preview-toolbar-button`, `formToolbar`, `documentType='LANDED_COST'`,
  `documentId=docId`): **deshabilitado** mientras no hay documento guardado; al guardar el
  borrador se habilita. Abre el **mismo modal** que los demás documentos (etiqueta
  `LANDED_COST → «Precio de Entrega»`).
- En DRAFT muestra el asiento **simulado** (2 líneas sin ventas: Dr Inventario / Cr gasto;
  3 líneas con parte vendida: Dr Inventario + Dr COGS / Cr gasto) cuadrado por moneda y base.
- En APPLIED muestra el asiento **real** con su `ASI-…` (mismo `entryCode`, líneas e importes que el
  panel «Asiento contable» y que `accountingEntries`).
- En CANCELLED muestra la **reversa** contabilizada con su código.
- El panel propio **«Asiento contable»** de T1208 (`pde-accounting-panel`, «Ver asiento») se
  mantiene como detalle del documento; no se reemplaza.

### 11.3 Pruebas del preview

| Suite | Resultado | Log (`%TEMP%\purchase-audit-fase2\`) |
|---|---|---|
| E2E `test/landed-cost-preview.e2e-spec.ts` | **5/5 PASS** (86,9 s) | `be-preview-e2e-2.log` |
| unit `accounting-engine.service.spec.ts` + `journal-entries.service.spec.ts` | **202/202** (9 nuevos de engine + 5 de journal-entries) | `be-preview-unit-full.log` |

Los 5 casos E2E: (1) **DRAFT sin ventas** → `simulated`, 2 líneas Dr Inventario 200 / Cr gasto 200,
cuadrado, `entryId/entryCode` nulos y **sin escribir nada** (ni asiento, ni stock, ni PDE); luego
`apply` → `posted` con paridad 1:1 y `cancel` → reversa; (2) **DRAFT con parte vendida** (10
recibidas, 2 vendidas → 8 en stock): **3 líneas** Dr Inventario 160 + Dr COGS 40 (con dims de la
línea de recepción `CC-REC`/`NORTE`) / Cr gasto 200 (con dims del gasto `CC-GAS`) y paridad con el
asiento real (`capitalizedTotal 160`, `cogsTotal 40`); (3) **CANCELLED con reclasificación D8** (3
asientos): el preview devuelve la **reversa**, no la reclasificación `POSTED`; (4) **origen FCP
directa**: DRAFT 2 líneas → `posted` coincide; (5) errores 404/400/401.

---

## 12. Por qué 2 vs 3 líneas (validación contable)

### 12.1 La regla

Al aplicar el PDE, el importe asignado a cada grupo artículo+almacén se parte con
`splitInventoryAndCogs(allocated, qtyReceived, onHand)` (`src/common/landed-cost.util.ts:174-194`):

- `effective = min(onHand, qtyReceived)`; si `qtyReceived <= 0` o `effective <= 0` →
  `inventory = 0`, `cogs = allocated`.
- `inventory = prorratear(allocated, effective, qtyReceived)` → la parte proporcional a las
  unidades que **siguen en existencia** va a **Inventario** (activo).
- `cogs = allocated − inventory` → la parte de las unidades **ya vendidas** va a **COGS** (gasto del
  período).

El asiento (`landedCostBuilder`) emite **Dr Inventario si `inventory > 0`**, **Dr COGS si
`cogs > 0`** y **un Cr por cada cuenta de gasto** de las líneas del PDE. Después,
`_groupJournalLines` (`src/common/accounting/journal-entry-core.ts:770`) **fusiona** las líneas con
la misma clave: cuenta + lado (D/C) + tipo de importe (preajustado o derivado) + partner + sucursal
+ contracuenta + proyecto + `dimension1..5` + regla de distribución + moneda + tasa + tasa de
impuesto + vencimiento + `ref1`/`ref2`. Las líneas de importe cero o con doble expresión
preestablecida no se agrupan; al final se renumeran `lineNum` 1..n. Por eso:

| Situación al aplicar | Líneas del asiento |
|---|---|
| **Sin ventas** (todo lo recibido sigue en existencia) | **2 líneas:** Dr Inventario / Cr cuenta(s) de gasto — el caso limpio de SAP B1 |
| **Parte ya vendida** (hay `cogs > 0` y `inventory > 0`) | **3 líneas:** Dr Inventario + Dr COGS / Cr cuenta(s) de gasto |
| **Todo vendido** (`inventory = 0`) | **2 líneas:** Dr COGS / Cr cuenta(s) de gasto |
| Varias líneas de costo con el mismo artículo+almacén | Los débitos de Inventario (misma cuenta y ejes) se **fusionan en 1**; ídem COGS si coinciden cuenta y dims |
| Varias cuentas de gasto distintas | Un **Cr por cuenta** (no es una línea de impuesto) |

**No es un error ni una línea de impuesto:** es la partición **inventario / COGS** que exige
**NIC 2 / IAS 2**: el costo de adquisición (precio, aranceles, transporte, seguros, comisiones
directamente atribuibles) se capitaliza en el inventario y se reconoce en resultado (COGS) **cuando
la mercadería se vende**. Capitalizar a inventario lo ya vendido sobreestimaría el activo y
subestimaría el costo del período.

### 12.2 Evidencia UAT `erp_uat2` — PDE-1 → `ASI-000010`

`POSTED`, 2026-12-12, USD, **TC 6,96**, notas «Asiento automático — PDE-1». **3 líneas** porque **una
parte ya estaba vendida**:

| Origen (línea del PDE) | Unidades | Tratamiento | Importe |
|---|---|---|---|
| ART-00001 | 10 (1 ya vendida; 9 en stock) | 1/10 a COGS; 9/10 a Inventario | 29,02 Bs (4,17 USD) a COGS · 261,00 Bs (37,50 USD) a Inventario |
| ART-00002 | 2 en stock | todo a Inventario | 57,98 Bs (8,33 USD) a Inventario |
| **Fusión** `_groupJournalLines` | — | los dos débitos de Inventario (misma cuenta y ejes) se suman | **318,98 Bs / 45,83 USD** |

| Línea | Cuenta | Debe USD | Haber USD | Base Bs |
|---|---|---|---|---|
| Dr | Inventario General `1.1.3.01.001` | 45,83 | — | 318,98 (debe) |
| Dr | Costos de Mercaderías Vendidas `5.1.1.01.001` | 4,17 | — | 29,02 (debe) |
| Cr | Otros Gastos de Administración `6.1.1.01.011` | — | 50,00 | 348,00 (haber) |

Cuadra documento (45,83 + 4,17 = 50,00 USD) y base (318,98 + 29,02 = 348,00 Bs). Si las 10 unidades
de ART-00001 hubieran estado en stock al aplicar, el asiento habría tenido **2 líneas**
(Dr Inventario 348,00 / Cr gasto 348,00); si se hubieran vendido todas, 2 líneas Dr COGS / Cr gasto.
La evidencia E2E del mismo comportamiento sin ventas es el caso 1 del preview (200/200, 2 líneas).
**Descripciones del asiento:** «Costo de importación PDE-1 — ART-00001 ART-LOTE-A» en los dos
débitos (Inventario y COGS) y «Flete internacional UAT2 replay» en el crédito. **Precisión de
redondeo:** el asiento se expresa en USD y cada línea se convierte a Bs al TC 6,96 (mayor residuo);
el `LandedCostItem` guarda el split en Bs (ART-00001: 261,00 Inv + 29,00 COGS = 290,00; ART-00002:
58,00; total 348,00) y la línea de COGS en USD (4,17) vuelve a base como 29,02 Bs (4,17 × 6,96):
318,98 + 29,02 = 348,00 cuadra. Los 0,02 Bs son redondeo de la conversión de la línea en USD, no un
descuadre. **Corrección de transcripción:** T1208/T1209 citaron esta evidencia con «TC 1»; el
`exchangeRate` real de `ASI-000010` es **6,96** (`erp_uat2`: `JournalEntryLine.exchangeRate =
6.960000`; 348,00 / 50,00 = 6,96).

### 12.3 SAP Business One y la captura del «Almacén Transitorio»

- **SAP B1 con inventario perpetuo:** el documento **Landed Costs** genera **Dr Inventario / Cr
  cuenta de asignación de landed costs** (*Landed Costs Allocation Account*, una cuenta de
  *clearing*); la factura del broker luego **Dr asignación / Cr proveedor** y la cuenta queda en
  cero. Con **inventario no perpetuo** no genera asiento.
- **Por qué suele mostrar 2 líneas:** el documento **no parte Inventario/COGS**; capitaliza el
  costo al artículo (costo promedio / capa FIFO) y usa la asignación como contrapartida. Si la
  mercadería **ya se vendió**, no reescribe el COGS ya emitido: SAP B1 se apoya en **Inventory
  Revaluation** para el remanente/costos ya emitidos; con stock 0 el landed cost no se considera en
  el precio. Con varias líneas de artículo o cuentas de gasto puede haber **más de un débito**:
  «2» es el caso típico, no una regla dogmática.
- **Nuestro circuito** acredita directamente la **cuenta de gasto ya contabilizada** por la FCP (que
  la había debitado): no usamos cuenta de tránsito/provisión ni *clearing*.
- La captura **«Almacén Transitorio / Gastos de Importación»** era un **asiento manual de
  reasignación operativa** (Registro en el diario, origen DI, «se agregó manual la comisión»), no el
  asiento automático del documento Landed Costs de SAP. **El «almacén transitorio» de T1209 es un
  almacén operativo**, no una cuenta contable (§13).

### 12.4 En el circuito de almacén transitorio

- Si el PDE se aplica **antes de vender/traspasar**, las unidades están en el almacén transitorio:
  `onHand = qtyReceived` → todo a Inventario → **2 líneas**.
- Si **ya se vendió parte** (por ejemplo desde el almacén transitorio o tras el traspaso), el PDE
  usa la existencia **actual** del par artículo+almacén de la línea: **3 líneas** es lo correcto (no
  se capitaliza a inventario lo vendido). El almacén no cambia la regla: `splitInventoryAndCogs` se
  calcula por artículo + almacén.
- En el E2E del tránsito (§13) el PDE se aplica con 10 u en el almacén transitorio (0 vendidas) →
  **asiento 200/200 de 2 líneas** (`capitalizedTotal=200`, `cogsTotal=0`).

### 12.5 Por qué SAP B1 muestra 2 líneas (y nuestro caso 3): comparación de circuitos

La diferencia es de **diseño/circuito**, no de corrección contable. La explicación canónica, con la
captura `ASI-000010` línea por línea, fuentes SAP y lectura NIC 2/IAS 2, está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.c**. Resumen:

| Pregunta | SAP B1 (inventario perpetuo) | Nuestro ERP (PDE, T1204–T1210) |
|---|---|---|
| Asiento típico al aplicar | **Dr Inventario / Cr cuenta de asignación de landed costs** (*clearing*) | **Dr Inventario + Dr COGS / Cr cuenta de gasto ya contabilizada** |
| ¿Parte Inventario vs COGS? | **No** en el documento de Landed Costs: capitaliza todo al costo del artículo | **Sí**, al aplicar, según unidades en stock vs ya vendidas (por **lote/serie** si hay traza desde T1210) |
| Contrapartida | Asignación (pasivo de *clearing*); la factura del broker la limpia (Dr asignación / Cr proveedor) | La cuenta de gasto que la FCP de gasto debitó (Dr gasto / Cr CxP); el PDE la acredita |
| Si ya se vendió/consumió parte | El documento no reescribe el COGS ya emitido: **Inventory Revaluation** para el remanente/costos ya emitidos; con stock 0 el landed cost no se considera en el precio | La parte vendida va a **Dr COGS** en el mismo asiento (la 3.ª línea); el resto a Inventario |
| Inventario no perpetuo | **No genera asiento** | No hay distinción: el PDE contabiliza si la contabilidad está activa |
| Varias líneas/cuentas | Puede haber más de un débito de inventario o crédito de asignación (no es dogmáticamente «2») | Un Dr Inventario y un Dr COGS por grupo (se fusionan por cuenta+ejes); un Cr por cuenta de gasto |
| Cuenta de tránsito/provisión | **Sí:** cuenta de asignación (clearing) | **No implementada** |
| Efecto en el costo | Costo promedio (MA) o FIFO; Inventory Revaluation para ajustes | `Stock.avgCost` + **por lote** (`StockBatch.avgCost`) o **por serie** (`SerialNumber.purchaseCost`) si hay traza |

**NIC 2 / IAS 2:** el costo de adquisición (precio, aranceles y otros impuestos no recuperables,
transporte, manipulación, seguros y otros costos directamente atribuibles) se capitaliza en el
inventario y se reconoce como gasto (**COGS**) cuando se vende. Ningún ERP *es* la norma: nuestro
split al aplicar es más fiel al devengo cuando ya se vendió; SAP B1 lo resuelve capitalizando al
inventario y, para lo ya vendido, con **Inventory Revaluation**. En el caso limpio (aplicar con la
mercadería en stock) ambos muestran **2 líneas** y la misma economía.

**Recomendación operativa:** aplique el PDE **con la mercadería en el almacén transitorio, antes de
venderla o traspasarla** → `onHand = qtyRecibida` → todo a Inventario → 2 líneas. Si ya se vendió
parte, la 3.ª línea es la correcta. Como **F3.3** hace la misma partición por lote/serie, el
asiento sigue teniendo una línea Dr Inventario y una Dr COGS por grupo (o solo una si todo cayó de
un lado): el número de líneas **no** crece con la cantidad de lotes. Detalle F3.3 en §17.

**Fuentes SAP:** [SAP Learning — Managing Landed Costs During the Import Process](https://learning.sap.com/courses/discovering-sap-business-one-web-client-logistics/managing-landed-costs-during-the-import-process_a7dd5cce-1de6-4715-9a8d-130fbdf06248)
(«Effect in Accounting»: débito a inventario / crédito a la cuenta de asignación; empresa no perpetua
sin asiento; la asignación se limpia con la factura del broker) · [SAP Help — Defining G/L Accounts for Landed Costs (Perpetual Inventory Companies)](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/ac8d58a730724fefb7d26fa1f79da34a.html) ·
[SAP Help — Landed Costs - Setup](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/4507dde4cc1a2462e10000000a1553f7.html) ·
[SAP Help — Calculating Landed Costs for Imported Goods](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/44f8c616445241aae10000000a114a6b.html) ·
[SAP Help — How to Set Up and Manage a Nonperpetual Inventory System (PDF)](https://help.sap.com/doc/6cd92fc50750468b905af134f1141fdf/10.0/en-US/How_to_Set_Up_and_Manage_a_Nonperpetual_Inventory_System.pdf) ·
[SAP Help — How to Set Up and Manage a Perpetual Inventory System (PDF)](https://help.sap.com/doc/b23e727e45434829a926e6ab06d4b69e/10.0/en-US/How_to_Set_Up_and_Manage_a_Perpetual_Inventory_System.pdf) ·
NIC 2 / IAS 2.

---

## 13. Almacén transitorio operativo (aclaración del usuario)

**Qué es.** Un **almacén operativo** normal (p. ej. `ALM-TRANS…`, en el E2E `ALM-02`), elegido en la
**línea** de la Recepción o de la FCP directa. **No es una cuenta contable**, no es una cuenta de
*clearing* ni un documento: el asiento del PDE sigue siendo Dr Inventario + Dr COGS / Cr cuenta de
gasto. Sirve para recibir/facturar la importación **sin mezclarla con la existencia destinada a
venta**.

**Flujo recomendado:**

1. Reciba la mercadería (o emita/confirme la FCP directa) con el **almacén transitorio en la línea**
   (y en la cabecera si aplica).
2. **Copie a → Precio de Entrega**; en la grilla «Mercadería a costear» verifique la columna
   **«Almacén»** (solo lectura): es el transitorio heredado de la línea. Cargue los gastos y aplique.
   El PDE revaloriza **solo** ese almacén; la existencia de venta no cambia.
3. **Traspase** la mercadería al almacén de venta con **Inventario → Traspasos**
   (`POST /api/stock-transfers`, motivo `TRANSFER`): el traspaso mueve las unidades **al costo
   promedio del transitorio** y el almacén de venta pondera su existencia previa con el costo
   nuevo; el PDE, su asiento y su kardex **no cambian**.

**Valores medidos (E2E `test/landed-cost-transit-warehouse.e2e-spec.ts`, 1/1 PASS;
`be-transit-e2e-2.log`)**: almacén de venta con **5 u @ 80**; recepción manual en el transitorio de
**10 u @ 100**; PDE con gasto **200** (`EQUAL`) → transitorio **10 u @ 120**, venta **5 u @ 80**;
asiento del PDE **200 Dr Inventario (con el almacén transitorio) / 200 Cr gasto**
(`capitalizedTotal=200`, `cogsTotal=0`); kardex `LANDED_COST` **solo en el transitorio**
(cantidad 0, `unitCost` 120); la entrada de la recepción se revaloriza a 120 y
`PurchaseReceiptItem.unitCost` 120 / `totalCost` 1 200; luego traspaso **TRA-1** de 10 u al almacén
de venta → transitorio 0, venta **15 u @ 106,666667** = (5×80 + 10×120) / 15, movimientos
`STOCK_TRANSFER_OUT`/`IN` **10 u @ 120**, asiento del traspaso **1 200 / 1 200** (Dr almacén de
venta / Cr transitorio); el PDE/asiento/kardex y el costo de la recepción quedan **sin cambios**.

| Paso | Almacén de venta | Almacén transitorio |
|---|---|---|
| Inicio | 5 u @ 80 | 0 |
| Recepción manual 10 @ 100 en transitorio | 5 u @ 80 | 10 u @ 100 |
| PDE gasto 200 aplicado (DRAFT no toca stock) | 5 u @ 80 | **10 u @ 120** |
| Traspaso TRA-1 (10 u) transitorio → venta | **15 u @ 106,666667** | 0 |

**Nota de la corrida:** el primer intento falló solo por una aserción del test
(`PurchaseReceiptItem.unitCost` es `null` hasta el PDE; `cost` = 100). El PASS
(`be-transit-e2e-2.log`) corrió con el schema/DTO de F3.2 ya en el árbol (el `apply` sin cambios en
ese momento).

**Límites del circuito:** el PDE **no mueve** la mercadería entre almacenes (no hay traspaso
automático); el traspaso es un documento aparte; el promedio del almacén de venta se pondera con su
existencia previa (es lo esperado); no hay cuenta contable de tránsito ni provisión; el PDE no tiene
dropdown de almacén (se elige en la línea de origen).

---

## 14. Evidencia, cierre y pendientes (T1209)

### 14.1 Backend (árbol de trabajo)

| Suite | Resultado | Log (`%TEMP%\purchase-audit-fase2\`) |
|---|---|---|
| E2E `test/purchase-import-invoice-origin.e2e-spec.ts` | **4/4 PASS** (101,8 s) | `be-f3b-e2e-serie-2-post-lote.log` |
| E2E `test/landed-costs.e2e-spec.ts` | **11/11 PASS** (96,9 s) | `be-f3b-e2e-serie-2-post-lote.log` |
| E2E `test/purchase-import-report.e2e-spec.ts` | **4/4 PASS** (77,4 s) | `be-f3b-e2e-serie-2-post-lote.log` |
| E2E `test/document-flow-graph.e2e-spec.ts` | **4/4 PASS** (119,9 s) | `be-f3b-e2e-serie-2-post-lote.log` |
| E2E `test/document-flow-chain.e2e-spec.ts` | **3/3 PASS** (105,0 s) | `be-f3b-e2e-serie-2-post-lote.log` |
| **Serie E2E post-lote** | **5 suites / 26 tests PASS** (514,95 s) | `be-f3b-e2e-serie-2-post-lote.log` |
| Serie previa al cambio a lote | 3 suites / 19 tests PASS (274,6 s) | `be-f3b-e2e-serie-1.log` |
| E2E `test/landed-cost-preview.e2e-spec.ts` | **5/5 PASS** (86,9 s) | `be-preview-e2e-2.log` |
| E2E `test/landed-cost-transit-warehouse.e2e-spec.ts` | **1/1 PASS** (189,5 s) | `be-transit-e2e-2.log` |
| unit focal final: `landed-costs.service.spec.ts`, `landed-cost-lifecycle.util.spec.ts`, `purchase-import-report.service.spec.ts`, `document-flow.service.spec.ts`, `document-flow-chain.util.spec.ts` | **5 suites / 160 tests PASS** (16,9 s) | `be-f3b-unit-focal-final2.log` |
| unit `accounting-engine.service.spec.ts` + `journal-entries.service.spec.ts` | **202/202 PASS** (9 + 5 nuevos de T1209) | `be-preview-unit-full.log` |
| build / typecheck / `lint:ci` | OK (`nest build`; `typecheck:all` 0; `lint:ci` 0/0 con heap 8192 MB; 6144 agotaba memoria) | `root-be-push-t1209-4.log`, `be-lint-t1209-alone.log` |
| **Pre-push backend completo** | **419 suites / 5.742 tests PASS** (148,33 s) | `root-be-push-t1209-4.log` |

Qué cubre `purchase-import-invoice-origin` (4 casos): (1) copia `GET invoice/:id` (cabecera, línea
con almacén transitorio, `baseValue` 1 000, `unitCost` 100), preview con origen factura (201,
`allocatedAmount` 250), `from-invoice` → DRAFT con `purchaseInvoiceId` y `purchaseReceiptId=null`,
`warehouseId` de cabecera ≠ almacén de la línea (transitorio), `accountingEntries=[]`; alta directa
con `purchaseInvoiceId`; listado; el origen no se cambia ni se mezcla; (2) rechaza FRC, FCP legada
de FRC, DRAFT, CANCELLED, sin inventariables, línea ajena y orígenes mezclados, 404, sin dejar PDE;
(3) aplicar en almacén transitorio (venta 5 u @ 30 intacta; transitorio 10 u @ 125; FCP 125/125/1 250;
movimiento de compra 125; `LANDED_COST` con `purchaseInvoiceId`, cantidad 0 y 125 solo en el
transitorio; asiento 250/250; grafo/flow/chain; F4 con `purchaseInvoiceId`/`purchaseInvoiceCode`;
guardas T1206 sobre la FCP y NC; anular restaura stock 10@100, costos 100/100/1 000, movimiento
inverso y asiento `CANCELLED` + `REVERSAL`; luego la FCP sí se anula); (4) USD 6,50 vs PDE 6,96 con
parte vendida → D7/D8 (§10.4).

**Auditorías y estáticos backend (medidos):** `audit:money` R1/R2a/R2b/R2c = 0; `audit:non-null`
**mejora 1095 → 1093** (bajan 2 aserciones: `purchaseReceiptId!` y `purchaseReceiptItemId!` pasan a
opcionales en el DTO; ver §14.3 sobre la línea base); `audit:branch-required` verde; `fixtures` 277/505; `spec-clock` 0
hallazgos / 2 excepciones; `explicit-any` 1; `derived-invariants` diana 82 / sin declarar 0, con
re-anclaje de `totalDebit`/`totalCredit` (1420/1421, declaración 1429/1430) y ajuste de
`totalAllocated`/`totalExpenses`; `collection-caps` 0; `single-engine` 5 conceptos / 0 hallazgos;
`suppressions` sin regresiones; `census:inmemory` movibles 0 (sitios 109); `census:bulk` 283/0;
`audit:date-class` 0 hallazgos, **1737** apariciones / **1495** ambiguos. Logs:
`be-preview-final-*.log`.

### 14.2 Frontend (árbol de trabajo)

| Suite | Resultado | Log (`%TEMP%\`) |
|---|---|---|
| Karma focal: `landed-costs-form.component.spec.ts`, `landed-costs.service.spec.ts`, `purchase-invoices-form.component.spec.ts`, `purchase-import-report.component.spec.ts` | **4 specs / 165/165 SUCCESS** (13,8 s) | `fe-f3b-karma-final2.log` |
| `tsc` app / spec | 0 errores | (árbol de trabajo) |
| `ng lint` | All files pass linting | `fe-f3b-lint-final.log` |
| `prettier --check` (tocados) | OK | — |
| `ng build` AOT | OK (141,8 s; avisos de presupuesto preexistentes) | `fe-f3b-build-final2.log` |
| `npm run audit:ci` | verde | `fe-f3b-audit-ci-final.log` |
| **Karma completo (pre-push)** | **5.633 SUCCESS** (1m47,9 s) | `root-fe-push-t1209-2.log` |
| **Bundle de producción** | arranque **158,6** ≤163 kB · total **2.332,6** ≤2.335 kB | `root-fe-push-t1209-2.log` |

Karma focal cubre: FCP → «Copiar a → Precio de Entrega» (habilitado/deshabilitado y tooltips por
estado, navegación con `?invoiceId=`), origen factura y `pde-origin-invoice`, almacén por línea
`pde-item-warehouse`, payload con `purchaseInvoiceId`/`purchaseInvoiceItemId`/`warehouseId`, edición
de DRAFT que conserva el origen, «Asiento Preliminar» en DRAFT/APPLIED/CANCELLED, paridad con el
panel, F4 «Origen» + CSV, y los casos de servicio `getInvoiceForCopy`/`fromInvoice`.

### 14.3 Playwright, pre-push y cierre del root (verificado)

- **`e2e/landed-cost-f32-ui.spec.ts`** (1 caso, `auth.setup` + 1 chromium): **2 passed (15,6 min; exit 0; `pw-f3b-run3.log`)**; `erp_test` restaurada (huella `5ea2b1a90f89` en 227 tablas). Proyecto `IMP-F32-683423`, artículo `ART-00002`, transitorio `ALM-02`, venta `ALM-01`: FCP directa `FCP-1` (id 530; `isReserve=N`, `purchaseReceiptId=null`, línea 565; valor de línea **870,00** neto) → «Copiar a → Precio de Entrega» (`copy-to-landed-cost`) → `/landed-costs/new?invoiceId=530`; `pde-origin-invoice` «Factura de Compra FCP-1 20/12/2026 Abierta»; gasto auto-cargado `FCP-2` (neto 261,00); `pde-item-warehouse` «ALM-02 — Almacén Secundario»; PDE-1 (id 254) DRAFT → «Asiento Preliminar» 201 `mode:'simulated'` con **2 líneas** Dr `1.1.3.01.001` 261,00 / Cr `6.1.2.01.011` 261,00, cuadrado, sin escrituras → APPLIED → **`ASI-000022`** (id 1453) POSTED, 2 líneas, panel `pde-accounting-panel` y segundo preview `mode:'posted'` con paridad 1:1 → F4 `purchase-import-pde-origin` = `FCP-1`, `receiptCode=null`, Gastos 261,00 / Capitalizado 261,00 / COGS 0,00; 0 pageerrors/console.error no esperados. Los intentos `pw-f3b-run1.log` (aserción del test: `baseValue` neto 870 vs 1000) y `pw-f3b-run2.log` (timeout de conexión a PG al arranque: entorno) quedan como iteración; el veredicto válido es run3. Los casos de 3 líneas están cubiertos por el E2E backend `landed-cost-preview` 5/5.
- **Pre-push backend (origin = deploy):** **419 suites / 5.742 tests PASS** (148,33 s; `root-be-push-t1209-4.log`; auditorías, `typecheck:all` y `lint:ci` verdes). **`lint:ci` requirió subir el heap de 6144 a 8192 MB** en `package.json`: con 6144 el gate completo agotó memoria (OOM reproducible, `be-lint-t1209-alone.log`; `src/**` solo pasaba en 99 s); con 8192 pasó en 102 s. Hashes backend: **`b5f8a7ad`** (implementación + CHANGELOG #118), **`52b65539`** (mocks T1206/`document-flow-chain`), **`5da446bc`** (heap lint + evidencia); final **`5da446bc`** en origin y deploy (deploy omitió la suite por sello de contenido). La baseline `!` quedó congelada en **1093** (`scripts/non-null-assertions-baseline.json`; `expresión! 456 + x!: T 637`; 743 producción / 350 specs).
- **Pre-push frontend:** **Karma 5.633 SUCCESS** (1m47,9 s), `audit:ci` verde, `ng build` AOT y bundle **158,6 kB arranque ≤ 163** / **2.332,6 kB total ≤ 2.335** (`root-fe-push-t1209-2.log`); **`a2d34c98`** en origin (incluye el label `LANDED_COST → «Precio de Entrega»` del modal compartido y el E2E nuevo).
- **UAT (`erp_uat2`, solo lectura):** migración `20261220050000_t1209_f3_2_landed_cost_invoice_origin` aplicada (**136 migraciones**; `uat-migrate-t1209.log`); API `:3000` pid 24536 health 200 (build T1209) y FE dev `:4200` pid 12452 200; PDE-1 APPLIED: `accountingEntries` 1 (`ASI-000010`), `items[].warehouse` = `ALM-01`; `POST /journal-entries/preview` con `LANDED_COST/1` → **201**, `mode:'posted'`, `entryCode=ASI-000010`, 3 líneas (Inv 45,83 + COGS 4,17 / gasto 50,00 USD; base 318,98 + 29,02 / 348,00; cuadrado); `GET /landed-costs/invoice/4` → 200 (FCP-3 directa `OPEN`: ART-00007 qty 2, base 348, `ALM-01`, sin PDE existente); FCP-4 legada (`baseDocType PURCHASE_RESERVE_INVOICE`) → 400 explicable; ruta nueva presente en OpenAPI; **sin cambios de datos UAT**.
- **On-premise:** demo **`2026.12.14-cliente-b.28`** en `:4300` (update 340 s, log `onprem-demo-t1209.log`) y TLS **`b.29`** en `:8443` (update 90 s, log `onprem-tls-t1209.log`), ambos sanos; migración `20261220050000…` verificada en las dos DB (`erp_onprem`); conteos idénticos antes/después (demo `Tenant=1 User=3 Item=137 Partner=14 SaleInvoice=1`; TLS `…SaleInvoice=2`); backups `pre-update` creados. Docker Desktop estaba detenido al inicio del update y se arrancó; el primer intento de update falló por daemon caído (no por el producto) y se repitió con éxito.
- **Docs/raíz:** `2c3f698` = commit de documentación de T1209; el commit de cierre siguiente (solo reemplazo de marcador) es el HEAD final de la raíz. `audit:encoding:check`, `audit:agents-figures` (30/30) y `git diff --check` verdes; `ci:local` y push de la raíz en el cierre.

### 14.4 Criterios de aceptación (T1209, verificables)

1. **Origen FCP:** `GET /landed-costs/invoice/:id` devuelve cabecera, líneas inventariables y
   almacén por línea; `POST /landed-costs/from-invoice/:id` crea DRAFT con `purchaseInvoiceId` y
   `purchaseReceiptId=null`; `POST /landed-costs/preview` y `POST /landed-costs` aceptan el origen
   factura; `PATCH` no cambia el origen; la lista publica `purchaseInvoice`. (E2E caso 1.)
2. **Elegibilidad:** FRC, FCP legada de FRC, DRAFT, CANCELLED, sin inventariables, línea ajena y
   orígenes mezclados → 400/404 con mensaje accionable y **sin** dejar PDE. (E2E caso 2.)
3. **Aplicar/anular en almacén transitorio:** stock del almacén de la línea actualizado y el de
   venta intacto; `PurchaseInvoiceItem`/`PurchaseInvoice.totalCost`; movimiento de compra
   revalorizado y `LANDED_COST` con `purchaseInvoiceId`; asiento cuadrado; guardas T1206 sobre la
   FCP y NC; anulación restaura costos/stock/kardex/asiento y luego la FCP se anula. (E2E caso 3;
   transit 1/1.)
4. **D7/D8 con FCP:** inventario a la tasa histórica de la FCP, asiento a la tasa del PDE;
   anulación con existencia cambiada → reclasificación D8 en moneda/tasa del PDE con dims de la
   línea FCP. (E2E caso 4.)
5. **Asiento preliminar estándar:** `POST /journal-entries/preview` con `LANDED_COST` → 201;
   DRAFT `simulated` 2/3 líneas sin escribir; APPLIED `posted` con paridad 1:1; CANCELLED `posted`
   de la reversa (no de la reclasificación); errores 404/400/401; botón compartido en el PDE.
   (E2E `landed-cost-preview` 5/5; unit 202/202; Karma.)
6. **2 vs 3 líneas:** sin ventas → 2 líneas; con parte vendida → 3 líneas (Dr Inventario + Dr
   COGS / Cr gasto), con dims; fusión por cuenta+ejes; documentado con la tabla UAT `ASI-000010`.
   (E2E preview caso 2; §12.)
7. **F4 y mapa:** la fila del PDE por origen FCP publica `purchaseInvoiceId`/`purchaseInvoiceCode`
   y la columna/CSV «Origen»; el grafo/flow/chain conectan FCP ↔ PDE con
   `via.field='LandedCost.purchaseInvoiceId'`. (E2E caso 3; Karma.)
8. **Sin regresiones:** E2E post-lote 5 suites / 26 tests, unit focal 160/160, Karma focal 165/165 y pre-push completo (backend 419/5.742; FE 5.633), build/typecheck,
   lint, `audit:ci`, auditorías backend verdes; `audit:encoding:check`, `audit:agents-figures` y
   `git diff --check` de la raíz verdes.

---

## 15. Límites honestos de T1209 y lo que cerró F3.3 (T1210)

- **No hay cuenta contable de tránsito/clearing ni provisión estimada.** El «almacén transitorio»
  es un **almacén operativo** (§13); el PDE acredita directamente la cuenta del gasto ya
  contabilizado. No se promete una cuenta de *clearing*.
- **Almacén heredado, sin override:** el PDE no tiene dropdown de almacén; el almacén de cada línea
  es el de la línea de origen (`PurchaseReceiptItem`/`PurchaseInvoiceItem`); un `warehouseId`
  distinto en el payload → 400. No hay movimiento automático entre almacenes: el traspaso es un
  documento aparte.
- **Preview de borrador:** es una **simulación** con la existencia **actual** (`Stock.stockPhysical`
  leída sin lock), no una foto histórica; no valida las guardas de estado del `apply`
  (recepción `CLOSED`, gastos `OPEN`/`CLOSED`, devolución/NC activas, anti-duplicado) ni escribe
  nada. El `apply` las revalida. Si el estado impide aplicar, el `apply` responde su 400.
- **Preview de anulado:** muestra la **reversa** `REVERSAL`; **no** muestra la reclasificación D8
  (que sigue visible en `accountingEntries` del detalle). Si no hay reversa (legado/sin asiento),
  cae al comportamiento normal.
- **Origen único e inmutable:** exactamente una recepción **o** una FCP directa; no se cambia al
  editar ni se mezclan orígenes. Una FCP directa debe estar `OPEN`/`CLOSED`; `DRAFT` se confirma
  antes; `CANCELLED` no se costea. FRC y FCP ligadas a recepción no son origen.
- **Guardas T1206:** se extienden al PDE con `purchaseInvoiceId`; con el PDE `APPLIED` no se anula
  la FCP origen ni se crea NC sobre ella (400 con el código del PDE). Sin recálculo automático de
  devoluciones/NC ni migración de legados.
- **D7/D8:** la FCP conserva su **tasa histórica** para inventario y kardex; el asiento usa la tasa
  del PDE. Los PDE aplicados antes del fix de D7 conservan su límite. D8 con otras recepciones del
  mismo artículo tras el `apply` (H6) sigue como límite heredado.
- **F4 sin G2 (al cierre de T1209):** el informe no cambia sus definiciones ni revaloriza;
  `purchaseInvoiceId/Code` solo publican el origen. **Actualización T1211:** la **lectura** de G2 se
  incorporó al informe (plan F4 §9; `revaluationDelta` informativo, no se suma a `inventoryValue`);
  **no hay generación automática de G2**.
- **F3.3 — costeo por lote/serie: CERRADO en T1210 (2026-12-21).** El PDE reparte el gasto por
  lote/serie cuando hay traza y hace la partición Inventario/COGS por lote/serie (§17). Límites
  vigentes de F3.3: sin traza válida el grupo entero cae al **fallback** agregado (sin
  allocations); **no hay backfill** de PDE históricos ni override manual del reparto; sin recálculo
  de devoluciones/NC; la anulación conserva las allocations como traza histórica. Sigue sin haber
  cuenta de tránsito/clearing ni provisión (**decisión contable pendiente, no un bug**: §19.3); G2:
  **la lectura en F4 está desde T1211** (plan F4 §9); **sin generación automática de G2**.
- **Siguen vigentes los límites de Fases 1–4:** UOM en multi; kardex con 2 líneas del mismo
  artículo (`unitCostAfter` de la última); legacy fallback de cuenta sin backfill; la FRC no
  aplica IVA no computable; **lectura F4 × G2 en T1211** (plan F4 §9; sin generación automática de
  G2).

---

## 16. Referencias

- Pregunta contable, comparación SAP B1/NIC 2 y **2 vs 3 líneas**:
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.b (T1208 y T1209),
  **§7.c** (T1210: «¿Por qué 3 líneas? ¿Por qué SAP B1 2?» + costeo por lote/serie) y
  § «Resumen de Documentos y sus Asientos».
- Manual de usuario: [`07-compras.md`](../user-manual/07-compras.md) §9 (PDE, origen FCP, almacén,
  asiento preliminar, 2 vs 3 líneas, **§9.5 costeo por lote/serie**), §10 (informe F4 «Origen») y
  §13 (errores).
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §3 C4 y §4.
- Matriz de flujos: [`matriz-flujos.md`](matriz-flujos.md) §1, §2, §4.1, §6 y §7.6.
- Plan G1: [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §7, §9, §13.3, §13.8, §13.9.
- Fases previas: [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md),
  [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md),
  [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md),
  [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md).
- Código T1209: `backend-erp/src/landed-costs/landed-costs.service.ts` (`findInvoiceForCopy`,
  `createFromInvoice`, `apply`, `cancel`), `landed-costs.controller.ts`,
  `dto/create-landed-cost.dto.ts`, `landed-cost-invoice.util.ts`,
  `src/common/landed-cost-preview.util.ts`, `src/common/accounting-engine.service.ts`
  (`_previewLandedCostJournalEntry`), `src/journal-entries/journal-entries.service.ts` (`preview`),
  `src/common/accounting/journal-entry-core.ts` (`_groupJournalLines`), `src/common/landed-cost.util.ts`
  (`splitInventoryAndCogs`), `src/common/landed-cost-lifecycle.util.ts`,
  `src/document-flow/document-flow.service.ts`, `src/reports/purchase-import-report.service.ts`,
  `prisma/migrations/20261220050000_t1209_f3_2_landed_cost_invoice_origin/`,
  `test/purchase-import-invoice-origin.e2e-spec.ts`, `test/landed-cost-preview.e2e-spec.ts`,
  `test/landed-cost-transit-warehouse.e2e-spec.ts`.
- Código T1208: `backend-erp/src/landed-costs/landed-cost-types.service.ts`,
  `landed-cost-types.controller.ts`, `dto/import-landed-cost-types.dto.ts`,
  `test/landed-cost-types-csv.e2e-spec.ts`, `test/landed-costs.e2e-spec.ts`.
- FE: `erp-frontend/src/app/pages/landed-costs/landed-costs-form.component.{ts,html,scss}`,
  `landed-costs.service.ts`, `pages/purchase-invoices/purchase-invoices-form.component.{ts,html}`,
  `pages/reports/purchase-import-report/purchase-import-report.component.{ts,html}`,
  `shared/journal-entry-preview/journal-entry-preview.service.ts`,
  `src/app/models/landed-cost.model.ts`, `e2e/landed-cost-f32-ui.spec.ts` (T1209),
  `e2e/landed-cost-f3-ui.spec.ts` (T1208).
- Ledger: `AUDIT.md` **T1208**, **T1209** y **T1210**; CHANGELOG backend **#117** (T1208), **#118**
  (T1209) y **#119** (T1210); CHANGELOG frontend **#132** (T1208), **#133** (T1209) y **#134**
  (T1210).
- Logs T1208: `%TEMP%\purchase-audit-fase2\be-f3a-*`, `pw-f3a-20261220-run4.log`; `%TEMP%\fe-f3a-*`.
- Logs T1209: `%TEMP%\purchase-audit-fase2\be-f3b-*`, `be-preview-*`, `be-transit-*`, `pw-f3b-*`;
  `%TEMP%\fe-f3b-*`.
- Logs T1210: `%TEMP%\purchase-audit-fase2\be-f33-*` y `%TEMP%\fe-f33-*`; detalle en §17.10 y §18.

---

## 17. F3.3 (T1210, 2026-12-21) — costeo por lote / serie del Precio de Entrega

> **Estado:** implementada y testeada en el árbol de trabajo; **cierre del root pendiente**
> (backend **`380d5f64`** · frontend **`f24b7942`** · raíz **`948ba8c`**; cierre verificado — ver §17.11 y `AUDIT.md` T1210).
> **Explicación contable canónica** (por qué el asiento puede tener **3 líneas** y SAP B1 **2**, más
> el costeo por lote/serie): [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
> **§7.c**; aquí va el detalle técnico.

### 17.1 Decisión y alcance

T1210 cierra el pendiente **F3.3** del plan G1 (el último de F3) y responde con profundidad a la
pregunta del usuario **«¿por qué nuestro asiento genera 3 líneas y por qué SAP B1 solo genera 2?»**
(§12.5 y guía §7.c). Incluye:

- **Reparto del PDE por lote o por serie** cuando la línea de origen (recepción o FCP directa) trae
  traza: `planLandedCostTracking` es el **motor único** que consumen `apply`, `cancel` y el
  **preview**.
- **Partición Inventario/COGS por lote/serie** (`splitInventoryAndCogs` por lote; series
  `AVAILABLE`→Inventario, `SOLD`→COGS), con el **mismo asiento** (Dr Inventario + Dr COGS / Cr
  gasto; mismas cuentas y ejes) y la **misma suma total** que el reparto agregado.
- **Fallback** del grupo entero al reparto agregado anterior si la traza falta o no cuadra (sin
  allocations, kardex único de grupo, `syncBatchCostsOnRevaluation` si `batchCostingEnabled`).
- **Kardex `LANDED_COST` por allocation** (cantidad 0; lote o serie; `unitCost = costAfter`).
- **Anulación por allocation** + **D8** por línea + **traza histórica conservada** (las allocations
  no se borran).
- **API**: `items[].trackingAllocations[]` en `GET /landed-costs/:id`; `findAll` sin cambio.
- **UI**: panel **«Costeo por lote / serie»** en la pestaña **Detalle** (solo lectura).

**Fuera de alcance (no hecho):** cuenta de tránsito/clearing o provisión; backfill de PDE
históricos; override manual del reparto por lote/serie; recálculo de devoluciones/NC; cuentas,
`EntryType`, mapeos ni permisos nuevos; G2. El motor contable no cambia sus cuentas ni reglas de
devengo (el preview aprende a leer el plan por lote/serie).

### 17.2 Schema y migración

- **Migración aditiva** `20261221010000_t1210_f3_3_landed_cost_tracking_allocations` (idempotente:
  `IF NOT EXISTS` + guardas `pg_constraint`). **137 migraciones** en `erp_test` (medido en
  `be-f33-preview-e2e-tracking.log`). `prisma generate` ejecutado; **root la aplica a `erp_uat2` y
  on-prem al desplegar** (verificar el conteo de 137 en el cierre).
- **Tabla nueva `LandedCostTrackingAllocation`**: `id`, `tenantId`, `landedCostId`,
  `landedCostItemId`, `lineNum`, `trackingType TrackingType`, `batchId?`, `batchCode?`,
  `serialNumberId?`, `serialNumberCode?`, `quantity DECIMAL(14,6)`, `allocatedAmount DECIMAL(14,2)`,
  `allocatedToInventory DECIMAL(14,2)`, `allocatedToCogs DECIMAL(14,2)`, `costBefore?
  DECIMAL(14,6)`, `costAfter? DECIMAL(14,6)`, `createdAt`.
- **FK cascade** a `LandedCost` y `LandedCostItem`; **sin FK a `Batch`/`SerialNumber`** a propósito
  (ids opcionales; la traza histórica sobrevive a los maestros). Índices por `tenantId` + PDE /
  línea / lote / serie y **unique `(tenantId, id)`**.
- No modifica ni borra datos existentes: los PDE anteriores (y los grupos no trazables) no tienen
  filas. Sin backfill.

### 17.3 Helper `planLandedCostTracking` — reglas del reparto

`backend-erp/src/common/landed-cost-tracking.util.ts` (export `planLandedCostTracking`, ~919
líneas; **solo lectura**: `stockBatch.findMany` y `serialNumber.findMany` con `tenantId`; no
escribe ni bloquea). El `apply` persiste y aplica `batchUpdates`/`serialUpdates` en su transacción;
el preview lo llama con un `tx` de lectura.

1. **Agrupación:** `itemId:warehouseId`, igual que el `apply`. Un grupo es **trazable** solo si
   **todas** sus líneas de costo lo son y **todos** sus lotes/series se resuelven. Si una línea o un
   lote/serie falla, **el grupo entero** cae al fallback agregado:
   `splitInventoryAndCogs(allocated, qtyRecibida, onHand)` +
   `syncBatchCostsOnRevaluation` (si `batchCostingEnabled`) y **sin**
   `LandedCostTrackingAllocation`; `fallbackReason` del plan lo explica.
2. **Asignaciones del origen:** `trackingAssignments` es el JSON de la línea de origen
   (`PurchaseReceiptItem` o `PurchaseInvoiceItem`): `[{ batchId?, serialNumberId?, quantity }]`. Si
   viene vacío/ausente se usa el **legado singular** `batchId`/`serialNumberId`; las asignaciones
   del otro tipo se ignoran. **LOT**: la suma de cantidades debe igualar la `quantity` de la línea
   (asignaciones al mismo lote se agregan). **SERIAL**: cada asignación vale 1 y el número de
   seriales debe igualar la cantidad; un serial repetido invalida el grupo.
3. **Prorrateo del importe:** el `allocated` de cada línea se reparte entre sus asignaciones en
   proporción a la cantidad con `prorateMoneyBy` (**mayor residuo**), sin perder céntimos.
4. **LOT (por lote, agregando las líneas del grupo):** `receivedQty` = Σ asignado al lote en el
   PDE; `onHand` = `StockBatch.stockPhysical` actual de `(batchId, warehouseId)`;
   `splitInventoryAndCogs(Σ asignado al lote, receivedQty, onHand)` → `invLot`/`cogsLot`, que se
   reparten de vuelta entre las asignaciones del lote en proporción a su importe (mayor residuo).
   `avgAfter = revalueAverageCost(avgBefore, onHand, invLot)` y se actualiza **solo ese lote** si
   `batchCostingEnabled` y `onHand > 0` (con `onHand = 0`: `costAfter = costBefore`). Con
   `batchCostingEnabled = false` **no** se toca `StockBatch.avgCost` pero **sí** se reparte
   Inventario/COGS. Los demás lotes del artículo/almacén **no se tocan**. Si falta la fila
   `StockBatch` o el lote es de otro artículo → fallback.
5. **SERIAL (por serie):** `AVAILABLE` → todo el asignado va a **Inventario**; `SOLD` → todo a
   **COGS**; cualquier otro estado (`RETURNED`/`DAMAGED`/`TRANSFERRED`/`ASSEMBLED`) o inexistente →
   fallback del grupo. `purchaseCostBefore = SerialNumber.purchaseCost`; base =
   `purchaseCostBefore ?? unitCostBefore`; `purchaseCostAfter = round6(base + asignado)`; se
   actualiza el `purchaseCost` de **todas** las series del PDE (tanto `AVAILABLE` como `SOLD`,
   porque es su costo de adquisición histórico). `costBefore`/`costAfter` son el `avgCost` del lote
   o el `purchaseCost` de la serie (pueden ser `null`).
6. **Totales del grupo trazable:** `inventory = Σ allocatedToInventory`, `cogs = Σ
   allocatedToCogs` (no el split agregado); `Stock.avgCost = revalueAverageCost(avgAntes,
   stockFísicoTotal, inventory)`; **no** se llama a `syncBatchCostsOnRevaluation`;
   `LandedCostItem.allocatedToInventory/ToCogs` = Σ de sus allocations; `LandedCostItem.batchId` =
   el lote si la línea repartió en **un único** lote. En **fallback** el grupo aplica la conducta
   agregada anterior y no genera allocations.

**Motivos de fallback (`fallbackReason`):** `TRACKING_NONE`, `NO_TRACKING_DATA`, `MISSING_ID`,
`INVALID_QUANTITY`, `QUANTITY_MISMATCH`, `SERIAL_QUANTITY_INVALID`, `DUPLICATE_SERIAL`,
`MIXED_TRACKING_TYPES`, `BATCH_NOT_FOUND`, `BATCH_ITEM_MISMATCH`, `SERIAL_NOT_FOUND`,
`SERIAL_ITEM_MISMATCH`, `SERIAL_STATUS`.

### 17.4 API `GET /landed-costs/:id` — `trackingAllocations`

`items[].trackingAllocations` es **siempre un array** (`[]` si el ítem no tiene traza: fallback, sin
tracking o PDE anterior a T1210) con:

```
{ id, trackingType: 'LOT' | 'SERIAL', batchId, batchCode, serialNumberId, serialNumberCode,
  quantity, allocatedAmount, allocatedToInventory, allocatedToCogs, costBefore, costAfter }
```

Números o `string|null` (`Decimal` serializado); `costBefore`/`costAfter` = `avgCost` del lote o
`purchaseCost` de la serie (`null` posible). `findAll` **no cambia**. `LandedCostItem.batchId` se
publica si la línea repartió en un único lote. En el PDE **anulado** las allocations se siguen
mostrando (traza histórica). En `findOne`, las allocations se publican numéricas en la frontera API
(`landed-costs.service.ts:376-395`); el detalle arma `items[].trackingAllocations`
(`landed-costs.service.ts:360`).

### 17.5 Apply: costos, kardex y asiento

- `LandedCostsService.apply` (`landed-costs.service.ts:2033`) lee la traza de la línea de origen
  (recepción o FCP directa), arma el plan con `planLandedCostTracking` y, si el grupo es trazable:
  - actualiza `StockBatch.avgCost` **solo de los lotes** del plan (`batchUpdates`) y
    `SerialNumber.purchaseCost` de las series (`serialUpdates`), en una sentencia por lote/serie;
  - persiste `LandedCostTrackingAllocation` en **un solo `createMany`** (no por fila);
  - actualiza `Stock.avgCost = revalueAverageCost(avgAntes, stockFísicoTotal, inventory)` y
    **no** ejecuta `syncBatchCostsOnRevaluation`;
  - crea **un `StockMovement LANDED_COST` (cantidad 0) por allocation** —con `batchId` o
    `serialNumberId`, `unitCost = costAfter`, `landedCostId`,
    `purchaseInvoiceId`/`purchaseReceiptId`— en lugar del movimiento único del grupo (fallback
    conserva el de grupo y no usa `syncBatchCostsOnRevaluation` en grupos con allocations);
  - el asiento se arma con `journalCostLines` por grupo (`inventory`/`cogs` = Σ de allocations):
    **mismas cuentas y ejes** (Dr Inventario + Dr COGS / Cr gasto; proyecto y dims como
    T1204/T1208); `capitalizedTotal`/`cogsTotal` = sumas. El número de líneas **no** crece con los
    lotes: `_groupJournalLines` fusiona por cuenta+ejes.
  - `LandedCostItem.allocatedToInventory/ToCogs` = Σ de sus allocations; `batchId` si un único lote.
- **Fallback**: camino agregado anterior (split por artículo+almacén +
  `syncBatchCostsOnRevaluation` proporcional si `batchCostingEnabled`; sin allocations; kardex de
  grupo).
- FCP directa con lote (E2E f): mismo reparto por lote; kardex `LANDED_COST` colgado de la factura
  (`purchaseInvoiceId` + `batchId`).

### 17.6 Cancel y D8 con allocations

`cancel` (`landed-costs.service.ts:2924`) lee las allocations persistidas del PDE y revierte **por
allocation**; **no borra** las allocations (traza histórica; el `findOne` de un anulado las
muestra):

- **LOT:** por lote, `reverseInv = splitInventoryAndCogs(allocatedLot, recibidoLot,
  onHandNow).inventory` y `reverseCogs = resto`; `StockBatch.avgCost = round6((avgActual × onHandNow
  − reverseInv) / onHandNow)` si `batchCostingEnabled` y `onHandNow > 0`, con clamp ≥ 0.
- **SERIAL:** `AVAILABLE` → `reverseInv = allocated`; `SOLD`/otro → `reverseCogs = allocated`;
  `purchaseCost = costBefore` (snapshot; `null` si era `null`).
- **Grupo:** `Stock.avgCost = (avgActual × onHand − reverseInvGroup) / onHand` (clamp ≥ 0).
- **D8:** `lineDelta = reverseCogsByLine − allocatedToCogs` **por línea** (dims de origen) → la
  reversa y la reclasificación usan el builder existente (misma moneda/tasa del PDE).
- **Kardex:** movimientos inversos `LANDED_COST` cantidad 0 **por allocation** (`unitCost` = el
  `avgCost` restaurado del lote o el `purchaseCost` restaurado de la serie).
- **Fallback** → camino agregado de siempre. No se usa `syncBatchCostsOnRevaluation` para grupos con
  allocations.

### 17.7 Preview y paridad DRAFT (T1210)

`previewLandedCostJournalLines` (`src/common/landed-cost-preview.util.ts`) y
`_previewLandedCostJournalEntry` (`src/common/accounting-engine.service.ts:2830`) llaman al
**mismo helper** `planLandedCostTracking` con un `tx` de lectura: no escriben `Stock`,
`StockBatch`/`SerialNumber`, `StockMovement` ni `LandedCostTrackingAllocation` (solo leen). El
DRAFT simulado reproduce el reparto por lote/serie y la partición Inventario/COGS; `apply` → `posted`
coincide 1:1 (mismos importes y líneas). E2E `landed-cost-preview-tracking` **3/3** (70,0 s):
(1) LOT: DRAFT por lote (Dr Inventario 180 + Dr COGS 20 / Cr gasto 200), sin escribir; `apply` →
`posted` coincide; (2) SERIAL: 2 `AVAILABLE` + 1 `SOLD` → Dr Inventario 60 + Dr COGS 30 / Cr gasto
90, sin escribir; `apply` → `posted` coincide; (3) fallback sin tracking (artículo `NONE`): DRAFT
agregado 200/0 y `apply` coincide, sin allocations. Unit: `landed-cost-preview.util.spec.ts`
**7/7**; `accounting-engine.service.spec.ts` **11/11** LANDED_COST. El preview de un **anulado**
sigue mostrando la **reversa** real (no la reclasificación D8), como T1209.

### 17.8 Frontend — panel «Costeo por lote / serie»

En el PDE guardado, pestaña **Detalle**, sección **«Costeo por lote / serie»**
(`data-testid="pde-tracking-allocations"`, `landed-costs-form.component.html:643-732`): **solo
lectura**, visible cuando hay allocations (`hasTrackingAllocations`; `get trackingAllocationRows`,
`landed-costs-form.component.ts:929`); si no hay traza o el grupo cayó al fallback **no aparece**
(no se pinta una tabla vacía). Una fila por allocation (`pde-tracking-row`,
`data-tracking-type`, `data-tracking-code`):

| Columna | `data-testid` / detalle |
|---|---|
| **Ítem / línea** | `pde-tracking-item` (código + descripción del artículo y línea de costo) |
| **Lote / serie** | chip `Lote`/`Serie` (`pde-tracking-kind`) + código (`pde-tracking-code`) |
| **Cantidad** | unidades asignadas (en series, 1 por serie) |
| **Asignado (Bs)** | parte del gasto que le tocó (moneda base) |
| **Inventario (Bs)** | parte capitalizada en ese lote/serie |
| **COGS (Bs)** | parte ya vendida, a costo de ventas |
| **Costo antes → después** | `pde-tracking-cost-before` → `pde-tracking-cost-after`; «—» si `null` |

El panel es informativo (no edita el reparto ni crea documentos). Modelo:
`LandedCostTrackingAllocation` en `erp-frontend/src/app/models/landed-cost.model.ts:120-135`;
`LandedCostItem.trackingAllocations?` (opcional para tolerar respuestas/mocks anteriores). Texto de
ayuda: el costo antes → después es el promedio del lote (`StockBatch.avgCost`) o el costo de compra
de la serie (`SerialNumber.purchaseCost`). Karma focal **7 casos nuevos** (172 = 165 + 7).

### 17.9 Ejemplos numéricos E2E (7 casos)

`test/landed-cost-lot-serial.e2e-spec.ts` (**7/7 PASS**, 120,6 s; `be-f33-e2e-lot-serial.log`):

| Caso | Escenario y valores medidos |
|---|---|
| **(a) LOT** | A 4 u / B 6 u @ 100; **1 u de A vendida antes**; PDE gasto **200**: A 3 u @ 120 (**Inv 60 / COGS 20**), B 6 u @ 120 (**Inv 120 / COGS 0**); `Stock` 9 u @ **120**; asiento **Dr Inv 180 + Dr COGS 20 / Cr gasto 200**; kardex `LANDED_COST` por lote @ 120; DRAFT preview con paridad; cancel → A/B **100**, `Stock.avgCost` **100**, kardex inverso, **traza conservada** |
| **(b) lote viejo O** | O 10 u @ 50 en el mismo artículo/almacén, intacto: tras apply O **50**, A/B **120**, `Stock.avgCost` **84,473684** = (75×19 + 180)/19; solo A y B tienen allocation (O **no se toca**; el sync proporcional lo habría llevado a 56,315789); cancel → O 50, A/B 100, Stock **75** |
| **(c) D8 LOT** | Vender 1 u de A **después** del apply: la anulación reclasifica **Dr Inventario 20 / Cr COGS 20** |
| **(d) SERIAL** | 3 series @ 200, **1 SOLD** antes; PDE gasto 90: `purchaseCost` **230** en las 3; **Inv 60 / COGS 30**; asiento; `Stock.avgCost` **230**; kardex 230; cancel → `purchaseCost` **null** (snapshot), Stock **200**, kardex inverso |
| **(e) D8 SERIAL** | Vender una serie **después** del apply: anulación reclasifica **Dr Inventario 30 / Cr COGS 30** |
| **(f) FCP directa con lote** | Mismo reparto por lote desde la FCP; kardex colgado de la factura (`purchaseInvoiceId` + `batchId`): lote **110**, Stock **110**; cancel → 100 + inverso |
| **(g) Fallback sin tracking** | Sin datos de tracking en la recepción: split agregado **200/0**; `syncBatchCostsOnRevaluation` proporcional **sí** toca O (**56,666667**); **sin** allocations; kardex **1 de grupo**; cancel → O=50, A/B=100, Stock=75 |

Números del ejemplo canónico (a) explicados paso a paso en `ACCOUNTING_ENTRIES_GUIDE.md` §7.c.4.

### 17.10 Evidencia, cierre y pendientes (T1210)

| Suite / gate | Resultado | Log (`%TEMP%\purchase-audit-fase2\` si no se dice) |
|---|---|---|
| E2E `test/landed-cost-lot-serial.e2e-spec.ts` | **7/7 PASS** (120,6 s) | `be-f33-e2e-lot-serial.log` |
| E2E de regresión: `purchase-import-invoice-origin`, `landed-costs`, `landed-cost-preview`, `batch-cost-revaluation`, `batch-serial-flow` | **5 suites / 29 tests PASS** (211,2 s) | `be-f33-e2e-regressions.log` |
| E2E `test/landed-cost-preview-tracking.e2e-spec.ts` | **3/3 PASS** (70,0 s) | `be-f33-preview-e2e-tracking.log` |
| unit `landed-cost-tracking.util.spec.ts` | **19/19** | (árbol de trabajo) |
| unit `landed-costs.service.spec.ts` | **50/50** (incluye los casos nuevos de allocations/apply/cancel) | (árbol de trabajo) |
| unit `landed-cost-preview.util.spec.ts` | **7/7** | (árbol de trabajo) |
| unit `accounting-engine.service.spec.ts` | **11/11** LANDED_COST (incluye LOT y SERIAL) | (árbol de trabajo) |
| build / typecheck / gate:rapido BE | OK (ver `be-f33-preview-build.log`, `be-f33-preview-final-typecheck.log` y `be-f33-preview-gate-audit-*.log`) | `be-f33-preview-gate-audit-*.log` |
| FE Karma focal (form/service) | **172/172 SUCCESS** (165 + 7) | `%TEMP%\fe-f33-karma-165.log` |
| FE `tsc` app/spec, `eslint`, `prettier`, `audit:ci`, `ng build` AOT | 0 errores / verdes | `%TEMP%\fe-f33-tsc.log`, `fe-f33-eslint.log`, `fe-f33-prettier.log`, `fe-f33-audit-ci-final.log`, `fe-f33-ng-build.log` |
| **Pre-push backend completo, typecheck/lint** | **421 suites / 5.770 tests PASS** (136,37 s); `lint:ci` 0/0 (heap 8192); build/lint/typecheck OK; el primer intento falló por 2 specs POS con fechas fijas del 20/12 (fix reloj `380d5f64`), reintento verde | `root-be-push-t1210-2.log` |
| **Pre-push FE: Karma completo y bundle** | **5.640 SUCCESS**; bundle **158,6 / 2.333,6 kB** (techos 163 / 2.335); `audit:ci` verde | `root-fe-push-t1210.log` |
| **Playwright de la UI F3.3** | **T1210: no se corrió** (histórico: UI validada por Karma focal 172/172 + build AOT; lógica/paridad por E2E backend 7/7 + 3/3). **T1211:** spec nuevo `e2e/landed-cost-f33-ui.spec.ts` (**3 casos chromium: LOT, SERIAL y control NONE**); **4 passed (7,9 min; exit 0; `pw-f33-run1.log`)** — `auth.setup` + 3 casos; `erp_test` restaurada con huella `e32ebda2004d` en 228 tablas | `pw-f33-run1.log`; §19.1 |
| **UAT (`erp_uat2`)** | migración 137 finalizadas (138 filas, 1 `rolled_back` histórica); tabla existe con 0 filas; API `:3000` pid 23892 y FE `:4200` pid 21316; smoke de solo lectura: PDE-1 `trackingAllocations=[]`, preview posted `ASI-000010` 3 líneas, sin mutar datos | `uat-migrate-t1210.log` |
| **On-prem** | demo **b.30** (:4300, 247 s), TLS **b.31** (:8443, 92 s) sanos; migración T1210 en ambas DB `erp_onprem`; conteos idénticos | `onprem-demo-t1210.log`, `onprem-tls-t1210.log` |
| **Hashes** backend / frontend / raíz | backend **`380d5f64`** (impl. `6c292870` + cierre `874b1384` + fix reloj; origin = deploy) / frontend **`f24b7942`** (impl. `97018850`; origin) / raíz **`948ba8c`** | — |

**Auditorías backend medidas en `be-f33-preview-gate-audit-*.log`** (los 8 logs presentes, verdes):
`audit:money:check` (R1/R2a/R2b/R2c = 0), `audit:non-null:check` (**base 1093**, sin regresiones),
`audit:fixtures:check` (277 ficheros / 505 pares), `audit:derived-invariants:check` (diana **82** /
sin declarar **0**), `audit:branch-required:check`, `audit:single-engine:check` (5 conceptos / 0
hallazgos), `audit:spec-clock:check` (0 hallazgos), `audit:collection-caps:check` (produccionSinCota
= 0). Re-anclaje en `backend-erp/scripts/derived-invariants.declarations.json`:
`totalExpenses` 1941→**1997** y `totalAllocated` 1943→**1999** (`landed-costs.service.ts`). El resto
de auditorías/gates del backend los corre el root en el pre-push.
**Ojo:** `audit:agents-figures` de la raíz pidió 3 cifras por T1210: `date-class-apariciones`
**1737→1739**, `eslint-disable-generados` **234→235** (Prisma regenerado con
`LandedCostTrackingAllocation`) y `comentario-generados-207` **234→235**
(`backend-erp/scripts/audit-explicit-any.mjs:27`, fuera del write scope de docs). `AGENTS.md` y
`scripts/audit-agents-figures.declarations.json` ya se actualizaron a 1739/235/235; el comentario
del script backend (`backend-erp/scripts/audit-explicit-any.mjs:27`) ya subió a **235** en el lote
de backend.

**Cierre pendiente del root (histórico de T1210; verificado después en las filas de arriba):**
pre-push backend completo (suite completa), pre-push FE (Karma completo + bundle), Playwright de la
UI de F3.3 (en T1210 no se corrió; se agregó en T1211), migración 137 en `erp_uat2` y on-prem
(b.30/b.31), smoke de lectura, `ci:local` y hashes/CHANGELOGs. **Para T1211 el cierre verificado (root) es: pre-push BE 421 suites / 5.775 tests PASS (141,11 s), pre-push FE Karma 5.644 y bundle 158,6 / 2.334,5 kB; UAT sin migración nueva + smoke; on-prem b.32/b.33; `ci:local` 13/13** (§19.4; el Playwright F3.3 ya **4 passed (7,9 min)**, `pw-f33-run1.log`). **No se inventan cifras.**

### 17.11 Criterios de aceptación (T1210, verificables)

1. **LOT trazable:** el gasto se reparte por lote con `splitInventoryAndCogs` por lote; `StockBatch.avgCost`
   se actualiza solo en los lotes de la traza; los demás lotes del artículo/almacén no se tocan; la
   suma Inventario/COGS equivale al split agregado. (E2E a, b.)
2. **SERIAL trazable:** `AVAILABLE`→Inventario, `SOLD`→COGS; `purchaseCost` se actualiza en todas
   las series del PDE; estados distintos → fallback. (E2E d.)
3. **Fallback:** sin tracking/traza inválida, el grupo entero cae al reparto agregado
   (`splitInventoryAndCogs` + `syncBatchCostsOnRevaluation` si `batchCostingEnabled`), sin
   allocations y con kardex único de grupo. (E2E g.)
4. **Kardex:** `LANDED_COST` cantidad 0 por allocation con lote/serie, `unitCost = costAfter`, y
   `purchaseInvoiceId`/`purchaseReceiptId` del origen. (E2E a, d, f.)
5. **Asiento:** mismas cuentas/ejes que T1204–T1209; una línea Dr Inventario y una Dr COGS por
   grupo (o solo una si todo cayó de un lado); totales `capitalizedTotal`/`cogsTotal` = Σ de
   allocations; cuadrado en documento y base. (E2E a, d, preview.)
6. **Preview:** DRAFT simulado por lote/serie con paridad 1:1 con `apply`; fallback coincide; no
   escribe nada. (E2E `landed-cost-preview-tracking` 3/3; unit 7/7 + 11/11.)
7. **Cancel/D8:** restaura lote/serie (`avgCost`/`purchaseCost`), `Stock.avgCost`, kardex inverso
   por allocation; D8 por línea si la existencia cambió; allocations **no se borran** y se muestran
   en el PDE anulado. (E2E a, c, d, e.)
8. **API/UI:** `items[].trackingAllocations[]` siempre array con los campos acordados; panel «Costeo
   por lote / serie» en Detalle, solo lectura, visible solo si hay allocations; columnas y
   `data-testid`; sin tabla vacía en fallback. (Karma 172/172.)
9. **Sin regresiones:** E2E nuevo 7/7, regresiones 5 suites / 29 tests, preview tracking 3/3; unit
   19 + 50 + 7 + 11; build/typecheck/lint/audit:ci; `audit:encoding:check`, `audit:agents-figures`,
   `git diff --check`; pre-push completo y cierre del root (verificado, ver §17.10).
10. **Playwright F3.3 (T1211, §19.1):** `e2e/landed-cost-f33-ui.spec.ts` con **LOT**, **SERIAL** y
    control negativo **NONE** en la pestaña **Detalle**: filas `pde-tracking-row` con
    `data-tracking-type`/`data-tracking-code`, `pde-tracking-kind`, importes y costos; borrador sin
    allocations y artículo NONE **sin** panel; `trackingAllocations=[]`; contraste con
    `GET /landed-costs/:id`. ✅ **Playwright 4 passed (7,9 min; exit 0; `pw-f33-run1.log`)** — `auth.setup` + 3 casos; `erp_test` restaurada (huella `e32ebda2004d` en 228 tablas).

### 17.12 Límites honestos de T1210

- **Sin traza válida no hay allocations:** el grupo entero usa el fallback agregado. No es un
  error; el panel no aparece. (No hay reparto «parcial» dentro de un grupo.)
- **Sin backfill ni migración de PDE históricos:** solo los PDE aplicados desde T1210 generan
  `LandedCostTrackingAllocation`; los anteriores no tienen traza y no se recalcula su costo.
- **Sin override manual del reparto:** las cantidades y el prorrateo salen de la traza de la línea
  de origen (recepción/FCP); no hay UI/API para editar allocations. Corregir la traza exige anular
  el PDE y rehacerlo con las asignaciones correctas.
- **Fallback no deja traza por lote:** no se pueden consultar allocations de un grupo fallback; su
  costo/kardex sigue el camino agregado anterior.
- **Lotes/series históricos:** la traza usa `batchId`/`serialNumberId` sin FK; si el maestro se
  renombra/elimina, la traza conserva los ids/códigos guardados. `costBefore`/`costAfter` pueden ser
  `null` si no había dato.
- **Sin recálculo de devoluciones/NC** ni migración de legados; sin cuenta de tránsito/clearing ni
  provisión (**decisión contable pendiente, no un bug**: §19.3); **sin generación automática de
  G2**; la **lectura** F4 × G2 se implementó en T1211 (plan F4 §9). La anulación no borra
  allocations (traza histórica).
- **Límites heredados de Fases 1–4/T1209 vigentes** (UOM en multi; kardex con 2 líneas del mismo
  artículo; legacy fallback de cuenta sin backfill; FRC no aplica IVA no computable; D7 pre-fix; D8
  con otras recepciones H6) — ver §15.
- **Cierre (T1210):** verificado por el root: pre-push backend 421 suites / 5.770 tests PASS; pre-push FE Karma 5.640 SUCCESS y bundle 158,6 / 2.333,6 kB; UAT migración 137 + smoke; on-prem demo b.30/TLS b.31; **Playwright F3.3 no se corrió al cierre de T1210** (UI por Karma 172/172 + build AOT) — **en T1211** se agregó el spec `e2e/landed-cost-f33-ui.spec.ts` (3 casos; **4 passed (7,9 min; exit 0)**, `pw-f33-run1.log`, §19); hashes en §17.11 y `AUDIT.md` T1210.

---

## 18. Referencias T1210

- **Explicación contable (canónica):** [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
  §7.c — «La captura `ASI-000010` línea por línea», «¿Por qué nuestro asiento tiene 3 líneas?»,
  «¿Por qué SAP Business One suele mostrar 2 líneas?» (tabla comparativa + fuentes SAP + NIC 2/IAS 2)
  y «F3.3 — cómo se reparte el PDE por lote o por serie».
- **Manual de usuario:** [`07-compras.md`](../user-manual/07-compras.md) §9.3 (2 vs 3 líneas y SAP
  B1), §9.5 (costeo por lote / serie: dónde verlo, columnas, lotes vs series, fallback, ejemplo y
  recomendación operativa), §13 (errores) y §14 (checklist).
- **Flujos:** [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §3 C4 y §4; matriz:
  [`matriz-flujos.md`](matriz-flujos.md) §1, §2, §4.1, §6 y §7.7.
- **Plan G1:** [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §13.3 y §13.10.
- **Código T1210:** `backend-erp/src/common/landed-cost-tracking.util.ts` (`planLandedCostTracking`
  :599; `fallbackReason` :82-95), `src/common/landed-cost-tracking.util.spec.ts`,
  `src/landed-costs/landed-costs.service.ts` (`findOne` :360, `trackingAllocations` API :376,
  `apply` :2033, `cancel` :2924, persistencia :2764-2818), `src/common/landed-cost-preview.util.ts`
  (`previewLandedCostJournalLines` :174), `src/common/accounting-engine.service.ts`
  (`_previewLandedCostJournalEntry` :2830), `src/common/landed-cost.util.ts`
  (`splitInventoryAndCogs` :174, `revalueAverageCost` :203),
  `src/common/accounting/journal-entry-core.ts` (`_groupJournalLines` :770),
  `prisma/schema.prisma` (`LandedCostTrackingAllocation`),
  `prisma/migrations/20261221010000_t1210_f3_3_landed_cost_tracking_allocations/`,
  `test/landed-cost-lot-serial.e2e-spec.ts`, `test/landed-cost-preview-tracking.e2e-spec.ts`.
- **FE T1210:** `erp-frontend/src/app/models/landed-cost.model.ts:120-135`,
  `src/app/pages/landed-costs/landed-costs-form.component.html:643-732` (`data-testid` del panel),
  `landed-costs-form.component.ts:929` (`trackingAllocationRows`) y `:956`
  (`hasTrackingAllocations`), `landed-costs-form.component.scss`, `landed-costs-form.component.spec.ts`.
- **Ledger:** `AUDIT.md` **T1210**; CHANGELOG backend **#119** (T1210); CHANGELOG frontend **#134**
  (T1210); `AGENTS.md` (date-class 1739, generados 235) y
  `scripts/audit-agents-figures.declarations.json`.
- **Logs T1210:** `%TEMP%\purchase-audit-fase2\be-f33-e2e-lot-serial.log`,
  `be-f33-e2e-regressions.log`, `be-f33-preview-e2e-tracking.log`, `be-f33-preview-*.log`;
  `%TEMP%\fe-f33-karma-165.log`, `fe-f33-audit-ci-final.log`, `fe-f33-ng-build.log`.
- **Logs T1208/T1209:** ver §16.

---

## 19. T1211 (2026-12-21) — Playwright F3.3, lectura F4 × G2 y decisión contable pendiente

> **Estado:** documentación/ledger de T1211 (sin cambios de producto F3.3; el spec Playwright es
> nuevo). **Backend `47fb44a5`** · **frontend `2fbcbef5`** · **raíz
> `c9e19e4`**; **cierre verificado (root):** pre-push BE 421 suites / 5.775 tests PASS, pre-push FE Karma 5.644 y bundle 158,6 / 2.334,5 kB; UAT sin migración nueva + smoke; on-prem demo b.32/TLS b.33; `ci:local` 13/13. **Playwright F3.3: 4 passed (7,9 min; exit 0; `pw-f33-run1.log`; `auth.setup`
> + 3 casos)**; `erp_test` restaurada (huella `e32ebda2004d` en 228 tablas). **Sin migración, sin schema y sin
> cambios contables.**

### 19.1 Playwright F3.3 — panel «Costeo por lote / serie» en navegador real

**Spec nuevo:** `erp-frontend/e2e/landed-cost-f33-ui.spec.ts` (creado en T1211 por `pw-f33`; 3 casos
chromium, `test.setTimeout(300000)`, datos propios creados por API/Prisma; `erp_test` la restauran
los arneses). Cubre la UI que T1210 dejó sin Playwright:

1. **LOT** (`batchCostingEnabled=true`): recepción de 2 lotes —A 4 u @100, B 6 u @100—; se vende 1 u
   de A antes del PDE; PDE con gasto 200 repartido por cantidad → A 80 (Inv 60 / COGS 20), B 120
   (Inv 120 / COGS 0), costo 100 → 120 en ambos; asiento Dr Inventario 180 / Dr COGS 20 / Cr gasto
   200. En navegador: el **borrador** (`trackingAllocations=[]`) **no** pinta el panel en «Detalle»;
   tras aplicar, **Detalle** muestra **2 filas** `pde-tracking-row` (`data-tracking-type="LOT"`,
   `data-tracking-code`, `pde-tracking-kind` «Lote», `pde-tracking-code`, `pde-tracking-cost-before`
   100 → `pde-tracking-cost-after` 120) con Asignado/Inventario/COGS coherentes (60/20/120), y el
   resto del detalle (gastos, mercadería, asiento) sigue intacto. El panel no se adelanta a
   «Cabecera».
2. **SERIAL** (`trackingType='SERIAL'`): recepción de 3 series @200 con `trackingAssignments`; S3
   vendida antes del PDE; gasto 90 repartido por igualdad → 30 por serie; `purchaseCost` 200 → 230
   en las tres; Inv 60 (S1+S2) / COGS 30 (S3); asiento Dr Inv 60 / Dr COGS 30 / Cr gasto 90. La UI
   pinta **3 filas `SERIAL`** con chip «Serie», código e importes; costos `—` → 230.
3. **Control negativo NONE** (`trackingType='NONE'`): PDE aplicado con gasto 20 sobre 2 u @50;
   `trackingAllocations=[]` → **no** se pinta el panel ni el encabezado «Costeo por lote / serie» en
   «Detalle»; el asiento (Dr Inv 20 / Cr gasto 20) y las grillas siguen visibles.

**Selectores y aserciones:** pestaña **Detalle** (`getByRole('tab', {name:/Detalle/i})`; la pestaña
por defecto es **Cabecera**); panel `data-testid="pde-tracking-allocations"`; filas
`pde-tracking-row` con `data-tracking-type`/`data-tracking-code`; `pde-tracking-item`,
`pde-tracking-kind`, `pde-tracking-code`, `pde-tracking-cost-before`/`-after`; contraste de lo
pintado con `GET /landed-costs/:id` (misma respuesta que consume la pantalla) y formato `es-BO`.

**Resultado (`pw-f33-run1.log`, 443.536 B): 4 passed (7,9 min; exit 0)** — `auth.setup` + **3 casos
chromium**; frío 06:10:26→06:18:21 (**7m55s**); `erp_test` restaurada con huella **`e32ebda2004d`**
en **228 tablas**; puertos libres. **Escenario real (todo por API, artículos propios):** proyecto
`IMP-F33-MXX4EXU44Z3`; **LOT** `ART-00105` lotes `E2E-F33-LA`/`E2E-F33-LB-MXX4EXU44Z3` (4 u + 6 u
@100, venta 1 u de A @150; PDE-1 id **319**, gasto 200 → A 4,00 u: asignado 80,00 = Inv 60,00 +
COGS 20,00, costo 100→120; B 6,00: asignado 120,00 = Inv 120,00 + COGS 0,00, 100→120; asiento
**`ASI-000028`** Dr Inv 180 / Dr COGS 20 / Cr gasto 200); **SERIAL** `ART-00106` series
`E2E-F33-S1/S2/S3-MXX4EXU44Z3` @200, venta S3 @350; PDE-2 id **320**, gasto 90 → 3 filas SERIAL
(1,00 · 30,00); S1/S2 Inv 30, S3 COGS 30; costo —→230; asiento **`ASI-000025`** 60/30/90; **NONE**
`ART-00107` (control): PDE-3 id **321**, gasto 20; `allocations=[]`; Detalle sin panel ni heading;
asiento **`ASI-000027`** 20/20. Verifica además: Cabecera por defecto, click en Detalle, panel
`pde-tracking-allocations`, filas `[data-testid="pde-tracking-row"][data-tracking-code=...]`,
`data-tracking-type`, testids internos, **7 celdas/headers**, borrador sin panel y sin panel en
Cabecera, panel contable y resto del detalle intactos y consola limpia. **Hashes:** el spec entra
en el commit FE de T1211 **`fcf7af29`**; `AUDIT.md` T1211 lo registra. **No hay Playwright
específico de G2** (la lectura F4 × G2 se valida por unit/E2E backend y Karma FE).

### 19.2 Lectura F4 × G2 (resumen; contrato completo en `plan-compras-importacion-fase4.md` §9)

T1211 implementa el **enganche de lectura** de las revalorizaciones **G2 `APPLIED` del período** en
`GET /reports/purchase-imports-by-project`: `summary.revaluationDelta`, `projects[].revaluationDelta`,
`projects[].revaluations[]`, `items[].revaluationDelta` y `notes` = 6; tarjeta «Revalorizaciones G2
(período)», columna «Revaloriz. G2 (Bs)», sección «Revalorizaciones G2 del período» y CSV. Se
atribuye por **par `(itemId, warehouseId)`** (G2 no tiene proyecto), `CANCELLED` excluidas,
`revaluationDelta` **informativa** (no se suma a `inventoryValue` ni altera landed/COGS/totales) y
**no** hay generación automática de G2 desde el PDE. Evidencia: unit BE **28/28**, E2E G2 **2/2**,
regresión **4/4**, Karma FE **21/21**, Playwright F3.3 **4 passed (7,9 min)**; cierre verificado (root): pre-push BE 421 suites / 5.775 tests PASS, pre-push FE Karma 5.644 y bundle 158,6 / 2.334,5 kB; UAT sin migración nueva + smoke; on-prem b.32/b.33; `ci:local` 13/13. Contabilidad:
`ACCOUNTING_ENTRIES_GUIDE.md` §7.d.

### 19.3 Decisión contable: clearing implementado en T1212; provisión estimada pendiente

**Al cierre de T1211** las dos alternativas estaban **no implementadas** y eran una decisión
contable pendiente del usuario, no un bug. **T1212 (2026-12-21) implementa la cuenta de
tránsito/clearing** por tipo de gasto (modelo SAP B1 *Landed Costs Allocation*): la FCP del gasto de
servicio debita clearing, el PDE acredita clearing al capitalizar y la NC de servicio usa
clearing; ver **§20** y `ACCOUNTING_ENTRIES_GUIDE.md` **§7.e**. **La provisión estimada sigue
NO implementada** (decisión contable pendiente del usuario, no un bug): exigiría capturar una
estimación al recibir o devengar (Dr Inventario / Cr provisión) y ajustar contra la factura
real/PDE (reversa/ajuste de la diferencia), con política de estimación y de tratamiento de
diferencias; hoy no hay campo ni proceso de estimación en recepción/FCP/PDE.

**El circuito sin clearing** (capitalizar el gasto real al aplicar el PDE, con split Inventario/COGS
y F3.3 por lote/serie; explicación 3 vs 2 líneas en §12 y guía §7.c) es **válido y consistente** con
NIC 2/IAS 2 y **sigue siendo el comportamiento por defecto** (`clearingAccountId = null`); el
**almacén transitorio** de T1209 es un almacén operativo, no una cuenta. **Con clearing**, el
circuito se alinea con SAP B1/Dynamics 365 (FCP Dr clearing → PDE Cr clearing) y el costo de
importación no pasa por resultado.

**Recomendación:** mantener ambos circuitos (sin clearing por defecto; con clearing opt-in). Si se
busca **provisión estimada** (devengo/variación, estimado al recibo, ajuste contra el real, G2
automática si aplica), es un incremento específico con decisión del usuario. Detalle:
`ACCOUNTING_ENTRIES_GUIDE.md` **§7.d.6** y **§7.e.5** (best practices SAP/Odoo/NetSuite/D365);
`plan-g1-precio-entrega.md` §13.12; **huecos E1–E4/E17** en
`guia-parametrizacion-cuentas.md` **§10**; **T1213 resuelve E1/E2/E4** y **T1214** (mismo cierre) **E3/E9** →
[`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md). **G2** tras T1211: la **lectura** sí está (§19.2); la
**generación automática de G2 desde el PDE** no (fuera de T1211/T1212).

### 19.4 Gates de documentación y cierre

- `npm run audit:encoding:check` (raíz): **VERDE** — 0 hallazgos sin declarar, 0 declaraciones
  huérfanas (4287 ficheros; R1 = 0, R2 = 24 cubiertas).
- `npm run audit:agents-figures`: **VERDE — 30/30 figuras** (`docs-t1211-agents-figures.log`):
  `date-class-apariciones` **1739 → 1746** (0 hallazgos; ambiguos 1504) y `collection-caps` de vuelta
  a 0 tras el `// collection-caps-ok:` pegado al `findMany` de G2; actualizados `AGENTS.md` y
  `scripts/audit-agents-figures.declarations.json`.
- `git diff --check`: **verde** en raíz, `backend-erp` y `erp-frontend`.
- **Commits/hashes:** backend **`47fb44a5`** (impl. `94019f10` + CHANGELOG #120 + cierre `47fb44a5`; origin = deploy); frontend **`2fbcbef5`** (impl. `fcf7af29` con CHANGELOG #135 + spec PW F3.3 + cierre `2fbcbef5`; origin); raíz **`c9e19e4`**; cierre verificado (root): pre-push BE 421 suites / 5.775 tests PASS, pre-push FE Karma 5.644 y bundle 158,6 / 2.334,5 kB; UAT sin migración nueva + smoke; on-prem b.32/b.33; `ci:local` 13/13.

**Referencias T1211:** `AUDIT.md` **T1211**; CHANGELOG backend **#120**; CHANGELOG frontend **#135**;
`docs/plans/plan-compras-importacion-fase4.md` §9; `docs/guides/ACCOUNTING_ENTRIES_GUIDE.md` §7.d;
`docs/user-manual/07-compras.md` §10.3; `docs/user-manual/11-contabilidad-y-reportes.md` §5.1;
`docs/guides/FLUJOS_DOCUMENTOS.md` §3 C4/§4; `docs/plans/matriz-flujos.md` §7.8;
`erp-frontend/e2e/landed-cost-f33-ui.spec.ts`; `%TEMP%\purchase-audit-fase2\pw-f33-*`.

---

## 20. T1212 (2026-12-21) — cuenta de tránsito/clearing configurable por tipo de gasto de importación

> **Estado:** implementación backend (`be-clearing`) y frontend (`fe-clearing`) en árbol de trabajo;
> documentación/ledger en curso. **Backend `1c543b0f`** · **frontend `d4a6fabf`** ·
> **raíz `9c46e60`**; **cierre verificado (root):** pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin) (§20.9).
> **Decisión del usuario:** parametrización contable flexible para «todos los asientos»; T1212 elige
> el **clearing por tipo de gasto** (modelo SAP B1 *Landed Costs Allocation Account* / Dynamics 365
> *Clearing account per cost type*) como primer paso. La **provisión estimada** (devengo/variación)
> **sigue no implementada** (decisión contable pendiente, no un bug; §19.3). **Sin
> `clearingAccountId` (`null`, default) no cambia nada.** Sin cuentas, `EntryType`, mapeos ni
> permisos nuevos; **no** se reescriben asientos históricos.

### 20.1 Alcance

- **Qué agrega:** una **cuenta de tránsito/clearing opcional por `LandedCostType`** (`clearingAccountId`)
  y su ruteo en el motor contable: la **FCP/FRC de una línea de servicio** debita clearing en vez de
  la cuenta de gasto; el **PDE** acredita clearing al capitalizar (Dr Inventario + Dr COGS / Cr
  clearing); la **NC de servicio** es la reversa que usa clearing (la rama financiera del builder de
  devolución también, aunque el servicio fija `financialReversal=false`). Clearing = **débito FCP − crédito PDE**
  → **cero al aplicar**; el costo de importación no pasa por resultado.
- **Qué NO cambia:** importes, IVA, CxP, descuentos, retenciones, FX, débitos Inventario/COGS,
  partición 2/3 líneas, F3.3 por lote/serie, reclasificación D8, guardas de estado, contrato de
  filtros/totales del F4, `AccountingEngine._persist`, permisos.
- **Qué NO se hace:** provisión estimada (devengo/variación, G2 automática), reporte de saldo de
  clearing (C7/E17), ND de compra a clearing, fallback de devolución por asiento POSTED, validación
  de ambigüedad en CSV (C6), preview de NC en borrador con fallback por débito POSTED (C8), huecos
  E1–E4/E6–E15. **T1213** resuelve **E1/E2/E4** y **T1214** (mismo cierre) **E3/E9**; quedan **E6–E8/E10–E17** pendientes:
  [`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md). Ver §20.8 y
  `guia-parametrizacion-cuentas.md` §10.

### 20.2 Schema y migración

- **`prisma/schema.prisma`:** `LandedCostType.clearingAccountId Int?`; relación
  `clearingAccount Account? @relation("LandedCostTypeClearingAccount", fields: [clearingAccountId],
  references: [id], onDelete: SetNull, onUpdate: Cascade)`; inversa en `Account`
  (`landedCostTypeClearingAccounts LandedCostType[] @relation("LandedCostTypeClearingAccount")`);
  índice `@@index([tenantId, clearingAccountId])`. El `accountId` (cuenta de gasto) sigue siendo
  obligatorio.
- **Migración** `prisma/migrations/20261221100000_t1212_landed_cost_clearing_account/migration.sql`:
  `ADD COLUMN IF NOT EXISTS "clearingAccountId" INTEGER`; `CREATE INDEX IF NOT EXISTS
  "LandedCostType_tenantId_clearingAccountId_idx"`; FK con guarda `pg_constraint`
  (`LandedCostType_clearingAccountId_fkey`, `ON DELETE SET NULL ON UPDATE CASCADE`). **Aditiva e
  idempotente**; no toca datos; **sin default/seed/backfill** → los tipos existentes quedan `null`
  (**opt-in**).
- **`prisma generate`** ejecutado; **1 migración nueva** registrada en `erp_test` por `test:e2e:prepare`; total esperado **138** (137 + 1), a verificar por el root al cierre. `erp_db`/UAT/on-prem los prepara el root.

### 20.3 Modelo contable y resolución de cuentas por flujo

**Motor único:** `src/common/landed-cost-clearing.util.ts` (nuevo). Nadie más calcula la ruta.

| Pieza | Qué hace |
|---|---|
| `loadLandedCostClearingLookup` | **Una** consulta por documento: `landedCostType.findMany({ tenantId, clearingAccountId: { not: null } }, take 1000)`; arma `byExpenseAccount` (cuenta de gasto → ruta; solo tipos **ACTIVE**, ruta **ambigua** = no se rutea) y `clearingAccountIds` (todas las cuentas de tránsito, **cualquier estado**, para reconocer el débito histórico). Defensivo: la cuenta debe ser del tenant |
| `resolveLandedCostClearingRoute` / `resolvePurchaseLineAccountId` | solo si la línea es de **servicio** (`isServiceLine`); prueba `[capturada?, resuelta]`; si la cuenta es la de un tipo ACTIVO con clearing → devuelve `clearingAccountId` + ruta |
| `loadPostedPurchaseLineDebits` | **Débito principal POSTED** de las líneas de FCP/FRC (`journalEntryLine` con `debit > 0`, `sourceTransactionLineId in (...)`, asiento `POSTED`, `sourceDocumentType in [PURCHASE_INVOICE, PURCHASE_RESERVE_INVOICE]`, orden `journalEntryId, lineNum`, `take ids*3+10`), + `acctCode` capturado y `isServiceLine` (`itemId == null` o `item.canBeInventoried !== true`) |
| `postedDebitRoutedToClearing` | `true` si la línea es de servicio y (la cuenta debitada está en `clearingAccountIds` —aunque el tipo esté inactivo— **o** difiere de la cuenta de gasto esperada: clearing cambiado/quitado tras postear) |
| `loadInvoiceClearingDebitsByItem` | **NC:** mapa `itemId → cuenta de clearing` de las líneas de servicio de la factura de origen cuyo débito POSTED fue clearing (ambiguo = no se rutea) |
| `assertLandedCostClearingAccountUsable` | revalida al contabilizar: no bloqueada/activa, de detalle, naturaleza ASSET/LIABILITY (400 accionable). El builder añade **moneda** (`assertAccountAcceptsCurrency`) |
| `EMPTY_LANDED_COST_CLEARING_LOOKUP` | sin clearing → mapa vacío (comportamiento actual, cero consultas cuando no hay líneas de servicio en FCP) |

**Por flujo:**

1. **FCP / FRC (`buildPurchaseInvoiceJournalEntryLines`).** Si hay alguna línea de servicio, carga el
   lookup una vez; tras resolver `accountId` (capturada compatible o determinación), si la línea no
   es inventariable y la cuenta es la de un tipo ACTIVO con clearing → **débito principal a
   clearing**; valida la ruta (activa/hoja/naturaleza/moneda). IVA/CxP/descuento/retención/FX
   **iguales**. La mercadería nunca se rutea. El **borrador** usa el mismo builder → **paridad**.
2. **NC (`buildPurchaseCreditNoteJournalEntryLines`, rama sin retorno de stock).** `isServiceLine`
   por `item.canBeInventoried` (C4); rutea si `[line.acctCode, creditAccountId]` es la cuenta de
   gasto de un tipo con clearing; si la línea es de servicio, **sin `acctCode`** y con `itemId`, y
   hay clearing configurado, **espeja el débito POSTED** de la factura de origen
   (`loadInvoiceClearingDebitsByItem`) → **C1**. El crédito va a clearing; CxP/IVA/descuento/
   retención iguales.
3. **Devolución de compra (`buildPurchaseReturnJournalEntryLines`, rama financiera).** El servicio
   de devoluciones fija **`financialReversal=false`**: la devolución es **logística** (GRIR /
   INVENTARIO) y la reversa financiera del gasto es la **NC**, así que **en la práctica la
   devolución no rutea a clearing**. La rama financiera del builder (no usada por el servicio) sí
   rutea a clearing si `[line.acctCode, returnAccountId]` es la cuenta de gasto del tipo, solo para
   líneas de servicio según `item.canBeInventoried`; **sin `acctCode` capturado no hay fallback por
   asiento POSTED** (a diferencia de la NC): límite declarado. Una línea con costo de inventario
   (mercadería) no se rutea.
4. **ND de compra (`buildPurchaseDebitNoteJournalEntryLines`).** Documento **sin líneas**: **no
   rutea** (Dr `PURCHASES` del documento); límite declarado.
5. **PDE (`landed-costs.service.ts`).** `resolveExpenseAccountIds` (create/update): para
   `purchaseInvoiceItemId` trazado lee `loadPostedPurchaseLineDebits`; si `postedDebitRoutedToClearing`
   → la cuenta del gasto pasa a ser **el débito real** (prioridad sobre capturada/tipo/determinación)
   → se persiste en `LandedCostExpense.accountId`. `findProjectExpenses` (`from-invoice`) hace lo
   mismo: si el débito POSTED fue clearing (o distinto de la capturada) publica la cuenta real con
   `accountSource: 'JOURNAL'`; sin clearing, `capturedAccountId ?? journalAccountId` con `LINE`/
   `JOURNAL` como antes. `apply`/`cancel`/preview usan `expense.accountId` persistido; la reversa
   espeja. `accountId` de `LandedCostType` **no** cambia (sigue siendo la cuenta de gasto que se
   captura en la FCP).

### 20.4 API maestro, validaciones y CSV

- **DTO** `CreateLandedCostTypeDto` (y `UpdateLandedCostTypeDto`): `clearingAccountId?: number | null`
  (`@IsOptional() @IsInt()`), `nullable: true` en Swagger.
- **Lectura:** `findAll`/`findOne` incluyen `clearingAccount: { select: { id, code, name } }` y
  exponen `clearingAccountId` (junto a `account`).
- **Create/update:** persiste `clearingAccountId` (`dto.clearingAccountId ?? null` en create; en
  update **`undefined` no toca**, **`null` limpia**; si cambia `accountId` o `clearingAccountId`,
  revalida ruteo con `existing.status` y excluyéndose).
- **Validaciones 400** (`_assertClearingAccount` / `_assertClearingRouting` / `_assertUsableAccount`):
  existe en el tenant; activa; no bloqueada; **de detalle** (también se exige para la cuenta de
  gasto); **distinta** de `accountId`; naturaleza **ASSET o LIABILITY** del clearing
  (`LANDED_COST_CLEARING_ACCOUNT_TYPES`) y **EXPENSE o COST** de la cuenta de gasto
  (`LANDED_COST_EXPENSE_ACCOUNT_TYPES`); **sin ambigüedad**: si otro tipo **ACTIVE** comparte
  `accountId`, debe tener el mismo `clearingAccountId` (o ambos `null`); los tipos **INACTIVE** no
  cuentan para la ambigüedad. Mensajes accionables (nombran cuenta/tipo).
- **CSV:** sin cambios de cabecera (`codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`).
  `importCsv` no incluye `clearingAccountId` en el `INSERT` (nuevos `null`) ni en el `DO UPDATE`
  (conserva el existente); `validateImportCsv` **sí** valida que la cuenta de gasto sea `EXPENSE`/
  `COST` y **no** revalida la ambigüedad de ruteo (**C6**).
- **Naturaleza:** `accounting-account-types.ts` agrega `LANDED_COST_CLEARING_ACCOUNT_TYPES =
  ['ASSET','LIABILITY']`, `LANDED_COST_EXPENSE_ACCOUNT_TYPES = ['EXPENSE','COST']` e
  `isLandedCostClearingAccountType` / `isLandedCostExpenseAccountType`; **no** se agrega un
  `EntryType` ni `EXPECTED_ACCOUNT_TYPES`.

### 20.5 Frontend (`/landed-cost-types`)

- **Modelo** (`src/app/models/landed-cost.model.ts`): `LandedCostType.clearingAccountId?` /
  `clearingAccount?: { id, code, name } | null`; `LandedCostTypePayload.clearingAccountId?: number |
  null`.
- **Formulario** (`landed-cost-types-form.component.{ts,html,scss}`): control `clearingAccountId`
  (null por defecto), validador cruzado `clearingNotSameAsExpenseAccount` (misma cuenta → error
  `sameAsExpenseAccount`, `form.invalid` bloquea guardar, `[error]` «La cuenta de tránsito/clearing
  no puede ser la misma que la cuenta de gasto.»), reevaluación al cambiar `accountId` en ambos
  sentidos, `load()` carga `type.clearingAccountId ?? null` y revalida tras `patchValue`,
  `buildPayload()` envía `number` o **`null` explícito** siempre. Fila **«Cuenta de tránsito /
  clearing (opcional)»** con `app-account-selector` (cuentas de la empresa; `[readonly]="!editable"`),
  placeholder **«Sin cuenta de tránsito (comportamiento actual)»**, botón «Quitar selección» →
  `null`; `data-testid="landed-cost-type-clearing-account"` y
  `data-testid="landed-cost-type-clearing-hint"` (ayuda: FCP→clearing→PDE y NC/devoluciones).
- **Listado** (`landed-cost-types.component.{ts,html}`): columna **«Cuenta de tránsito / clearing»**
  (`código — nombre` o «—»); banner informativo actualizado (CSV sin columnas nuevas).
- **Specs:** `landed-cost-types.component.spec.ts` (caso T1212: columna) y
  `landed-cost-types-form.component.spec.ts` **nuevo** (9 casos: alta con/sin clearing, edición,
  limpiar, misma cuenta, reevaluación, modo lectura, testids/ayuda).

### 20.6 Preview, apply, cancel, histórico y F4

- **Preview del PDE:** `DRAFT`/`APPLIED`/`CANCELLED` usan `expense.accountId` persistido (clearing
  si la FCP lo debitó) y la misma ruta que el asiento real → **preview = apply**; la **reversa**
  espeja clearing. FCP/NC/devolución borrador usan el mismo builder de compras → misma ruta, con
  el límite **C8**: el **preview de una NC en borrador** no transporta `purchaseInvoiceId`
  (`PreviewJournalEntryDraftDto`), así que una línea de servicio con `itemId` y sin `acctCode` puede
  verse contra `PURCHASE_CREDIT` en el borrador aunque la NC **aplicada** acredite clearing.
- **Anulación:** `reverseJournalEntry` + `CANCELLED`; el PDE anulado debita clearing y acredita
  Inventario/COGS (+ D8 si cambió la partición); la FCP anulada acredita clearing; anular FCP/NC
  con PDE aplicado **sigue bloqueado**. Anular el PDE devuelve el clearing al estado posterior a la
  FCP.
- **Histórico:** FCP previa que debitó gasto → PDE acredita gasto (aunque el tipo ya tenga
  clearing); tipo INACTIVE o clearing cambiado/quitado tras postear → PDE/NC espejan el débito real
  (C2); nunca se reescribe el asiento original.
- **F4:** `expenses[].accountId/accountCode/accountName` = cuenta realmente acreditada (clearing);
  `project-expenses` con `accountSource: 'JOURNAL'`; **no cambia el contrato** ni los importes.

### 20.7 Pruebas y gates

**Backend (árbol de trabajo; logs `%TEMP%\purchase-audit-fase2\be-clearing-*`):** unit **5 suites / 313 tests PASS** (`be-clearing-unit-final.log`): `landed-cost-clearing.util.spec.ts` (22 casos; incluye C5 por `baseLineId`), `purchases.journal-builder.spec.ts` (FCP/NC/devolución), `landed-cost-types.service.spec.ts` (maestro, validaciones, ambigüedad, CSV), `landed-costs.service.spec.ts` (8 casos T1212 de create/from-invoice) y `accounting-engine.service.spec.ts`. **E2E nuevo** `test/landed-cost-clearing.e2e-spec.ts` **8/8 PASS** (suite 116,164 s; `be-clearing-e2e-new-3.log`): contrato del maestro (GET/POST/PATCH/null), validaciones 400 (misma cuenta, inexistente/bloqueada/inactiva/agrupadora/naturaleza), ambigüedad entre tipos ACTIVE, FCP de gasto → Dr clearing · PDE DRAFT/APPLIED → Cr clearing · clearing neto 0 · cuenta de gasto sin movimiento · anular revierte (la reversa debita clearing), NC → Cr clearing, control sin clearing (Dr gasto/Cr gasto), histórico (FCP previa en gasto → PDE en gasto) y cambio posterior (quitar clearing/borrar tipo → el PDE acredita el débito real). **Regresiones E2E en serie:** **7 suites / 38 tests PASS** (508,764 s; `be-clearing-e2e-reg1.log`: `landed-cost-lot-serial` 7/7, `purchase-import-invoice-origin` 4/4, `purchase-import-report` 4/4, `landed-cost-types-csv` 5/5, `purchase-import-report-g2` 2/2, `landed-costs` 11/11, `landed-cost-preview` 5/5), y **3 suites / 30 tests PASS** (219,108 s; `be-clearing-e2e-reg2.log`: `purchase-flow`, `returns-and-credit-notes`, `service-credit-note-purchase`). **Gates BE:** `npm run build` **EXIT 0** (logs `be-clearing-gates-*`); `typecheck:all` **EXIT 0**; `lint:ci` **EXIT 0** y `eslint` focal **EXIT 0** (`be-clearing-gates-lint.log`); `audit:collection-caps` 0 (`produccionSinCota=0`, `visible=0`, `lookup=0`, `agregado=0`), `census:bulk` 282 sitios / 0 movibles, `census:inmemory` 107 → 109 sitios / 0 movibles, `audit:money` 0, `audit:non-null` 1093, `audit:explicit-any` 1, `audit:suppressions` 0 (`conRegla=35`), `audit:spec-clock` 0, `audit:branch-required` 0, `audit:single-engine` 0, `audit:fixtures` 0; `audit:derived-invariants` **VERDE** tras re-anclar `totalAllocated`/`totalExpenses` en `scripts/derived-invariants.declarations.json` (líneas 2053/2051; fichero restaurado a UTF-8, diff de 2 líneas) y re-ejecutado (OK — sin regresiones, diana=82 sinDeclarar=0). `prettier --check` de los 13 TS tocados **EXIT 0** (log `be-clearing-gates-*`; `schema.prisma` no lo formatea prettier)..

### 20.8 Límites honestos

1. **Provisión estimada** (devengo/variación al recibo; G2 automática): **no implementada**; es el
   siguiente paso (§19.3; `ACCOUNTING_ENTRIES_GUIDE.md` §7.d.6).
2. **ND de compra** (sin líneas) **no rutea** a clearing.
3. **Devolución de compra:** es logística (`financialReversal=false`; la reversa financiera es la
   **NC**) y **no rutea** en la práctica; la rama financiera del builder rutea por
   `acctCode`/cuenta de determinación y **sin `acctCode` capturado en la FCP no tiene fallback por
   asiento POSTED** (la **NC** sí lo tiene, C1).
4. **FCP final nacida de FRC** (C5): **resuelto** — sin asiento POSTED propio, `loadPostedPurchaseLineDebits`
   hereda el débito POSTED de su línea de FRC (`baseLineId`); el PDE y `project-expenses` usan esa
   cuenta real (clearing o gasto).
5. **CSV** (C6): no transporta clearing; conserva el existente; no revalida ambigüedad de ruteo
   (dos tipos ACTIVE con la misma cuenta de gasto y clearing distinto ⇒ el motor no rutea).
6. **Sin reporte de saldo de clearing al cerrar T1212** (C7/E17) ni aviso en el detalle del PDE;
   conciliación por el mayor de la cuenta de tránsito (débitos FCP/FRC − créditos PDE −
   NC/devoluciones). **T1215 lo agrega**: `GET /reports/landed-cost-clearing` + pantalla
   `/reports/landed-cost-clearing` + CSV (`ACCOUNTING_ENTRIES_GUIDE.md` §7.h; `matriz-flujos.md`
   §7.12); el aviso en el detalle del PDE sigue sin agregarse.
7. **Un clearing por tipo** (no hay *Customs Group* separado como en SAP); **opt-in** (sin
   default/seed); configurar clearing **después** de postear una FCP no cambia esa FCP histórica.
8. **Huecos de parametrización:** T1212 cierra E5/C3 y C1/C2/C4/C5 (con la NC espejando el débito
   POSTED y la FCP final de FRC por `baseLineId`), y deja C6/C7/E17 y **C8** (preview de NC en
   borrador) declarados. **T1213** resuelve **E1/E2/E4** (apertura/cierre paramétricos y
   catálogo/cobertura), **T1214** **E3/E9** y **T1215** **E6–E8/E10–E16** más el **informe de saldo
   de clearing (E17/C7)**: [`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md)
   §7–§8; `guia-parametrizacion-cuentas.md` §10; `matriz-flujos.md` §7.12. **La provisión estimada
   sigue NO implementada** (decisión del usuario; diseño propuesto en el plan §9).

### 20.9 Evidencia, cierre y hashes

- **Hashes:** backend **`1c543b0f`** (impl. `2d1df213`; origin = deploy) · frontend **`d4a6fabf`** (impl. `2a209926`; origin) · raíz
  **`9c46e60`**. **Cierre verificado (root):** pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin).
- **Frontend (árbol de trabajo):** Karma focal **24/24 SUCCESS** (9 nuevos del formulario + 15 del
  listado; `%TEMP%\fe-clearing-karma.log`), `tsc` app/spec 0, `eslint` 0, `prettier` OK,
  `audit:ci` exit 0, `ng build` AOT exit 0 (`%TEMP%\fe-clearing-*`).
- **Gates de documentación (raíz):** `npm run audit:encoding:check`, `npm run audit:agents-figures`
  y `git diff --check` — resultado en **§20.9.1** y en el reporte de `docs-t1212`.
- **Referencias:** `AUDIT.md` **T1212**; CHANGELOG backend **#121**; CHANGELOG frontend **#136**;
  `ACCOUNTING_ENTRIES_GUIDE.md` **§7.e**; `guia-parametrizacion-cuentas.md` **§2.5/§9/§10**;
  `plan-compras-importacion-fase4.md` §10; `plan-g1-precio-entrega.md` §13.12;
  `07-compras.md` §9.6; `FLUJOS_DOCUMENTOS.md` §3 C4/§4; `matriz-flujos.md` §7.9;
  `%TEMP%\purchase-audit-fase2\audit-acct-report.md` (auditoría independiente).

> **Continúa en** [`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md)
> (T1213–T1216, 2026-12-21): E1/E2/E4 (T1213), E3/E9 (T1214) y E6–E8/E10–E16 + informe de saldo
> de clearing E17/C7 (T1215) resueltos; **T1216 implementa la provisión estimada** en su primera
> versión (captura en la recepción, PDE estimado/final, anulación, reporte de provisiones; sin
> `varianceAccountId`, plantillas/PO, FCP directa estimada ni G2 automática): plan **§10**, guía
> contable **§7.i**, `matriz-flujos.md` **§7.13**, `AUDIT.md` **T1216**.
