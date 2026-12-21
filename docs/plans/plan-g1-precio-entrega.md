# Plan — G1 «Precio de Entrega» (Landed Cost / costeo de importación)

> **Estado:** **F1 (backend) y F2 (frontend) IMPLEMENTADAS Y VERIFICADAS (2026-09-17)**.
> **Fase 1 de importación (T1204) aplicada el 2026-12-20**: corrige los bloqueantes del PDE en la
> cadena OC → FRC → Recepción / OC → Recepción → FRC (gastos USD sin doble conversión; asiento
> balanceado con TC ≠ 1 y ≥ 2 líneas; proyecto/dimensiones; anti-duplicado real; filtro de líneas
> inventariables; `PurchaseReceipt.totalCost`). Ver **§13**.
> **Fase 2 de importación (T1205 + T1205b) aplicada el 2026-12-20**: trazabilidad del PDE en el mapa
> (`LANDED_COST`, vecinos dinámicos por FK), auto-carga de gastos del Proyecto al abrir el borrador,
> D7 (TC histórico de la recepción), D8 (anulación con stock vendido + reclasificación), IVA no
> computable capitalizado en `cost`/kardex, defaults `isReserve='N'` y guard T865 en
> `/purchase-invoices/manual`. **T1205b (corrección del usuario):** FRC y FCP son alternativas; el
> FCP legado derivado de una FRC **se excluye del mapa** (página directa aislada) y la migración
> `20261220030000_t1205b_remove_legacy_reserve_fcp_links` re-apunta sus pagos a la FRC y borra los
> links inválidos. Ver **§13.5** y
> [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md).
> **Fase 3 de importación (T1206) aplicada el 2026-12-20**: guardas de estado del ciclo de vida
> post-costeo (PDE `APPLIED` congela recepción, facturas vinculadas, devoluciones y NC; pagos sobre
> la FRC permitidos; sin recálculo automático ni migración de legados). Ver **§13.6** y
> [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md).
> **Fase 4 de importación (T1207) aplicada el 2026-12-20**: informe **«Importación por proyecto»**
> (`GET /reports/purchase-imports-by-project`, pantalla `/reports/purchase-imports`, CSV) — resuelve
> el **informe** de F4 con sus límites declarados; **el enganche con G2 sigue pendiente** al cierre de
> T1207. Ver **§13.7** y [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md).
> **F3.1 de importación (T1208) aplicada el 2026-12-20**: contabilidad **visible** del PDE
> (`accountingEntries` + panel «Asiento contable»), **dimensiones por línea de gasto** y
> **export/import CSV** del maestro de tipos. Ver **§13.8** y
> [`plan-importacion-f3.md`](plan-importacion-f3.md).
> **F3.2 de importación (T1209) aplicada el 2026-12-20**: PDE con **origen Factura de Compra
> directa (FCP)**, **almacén transitorio operativo** (el de la línea; no una cuenta contable),
> **asiento preliminar estándar** (`POST /journal-entries/preview`) y la partición **2 vs 3
> líneas** validada (NIC 2). Migración aditiva
> `20261220050000_t1209_f3_2_landed_cost_invoice_origin`. Ver **§13.9** y
> [`plan-importacion-f3.md`](plan-importacion-f3.md) §10–§14.
> **F3.3 de importación (T1210) aplicada el 2026-12-21**: costeo por **lote / serie** del PDE
> (`LandedCostTrackingAllocation`; migración aditiva
> `20261221010000_t1210_f3_3_landed_cost_tracking_allocations`; `planLandedCostTracking`; fallback
> agregado; kardex y anulación por allocation; panel «Costeo por lote / serie») y explicación
> contable ampliada **3 líneas vs SAP B1 2**. Ver **§13.10** y
> [`plan-importacion-f3.md`](plan-importacion-f3.md) §17–§18; contabilidad:
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.c. **Cierre verificado (root):** pre-push backend 421 suites / 5.770 tests; Karma 5.640; UAT/on-prem b.30/b.31; Playwright F3.3 no se corrió (UI por Karma 172 + build AOT); hashes en §13.10 y `AUDIT.md` T1210.
> **T1211 (2026-12-21) — lectura F4 × G2 y Playwright F3.3:** el informe «Importación por proyecto»
> incorpora la **lectura** de las revalorizaciones **G2 `APPLIED` del período** (`revaluationDelta`,
> `revaluations[]`, tarjeta/columna/sección/CSV y `notes` = 6; ver **§13.11** y
> [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) §9); `revaluationDelta` es
> **informativa** y no se suma a `inventoryValue`. **Playwright F3.3:** spec
> `e2e/landed-cost-f33-ui.spec.ts` (LOT, SERIAL y control NONE) — **4 passed (7,9 min; exit 0;
> `pw-f33-run1.log`; `auth.setup` + 3 casos)**; el «no se corrió» de T1210 queda actualizado.
> **Backend
> `47fb44a5`** · **frontend `2fbcbef5`** · **raíz `c9e19e4`**.
> **T1212 (2026-12-21) — cuenta de tránsito/clearing configurable por tipo de gasto (opt-in):**
> `LandedCostType.clearingAccountId` (migración aditiva
> `20261221100000_t1212_landed_cost_clearing_account`; **1 migración nueva** en `erp_test` (total esperado **138** = 137 + 1; a verificar por el root al cierre) + API/UI
> del maestro + ruteo **FCP/FRC de servicio → Dr clearing**, **PDE → Cr clearing**, **NC de
> servicio → clearing** (la devolución es logística); el PDE/NC espejan el **débito POSTED real**; preview = apply;
> reversa espeja. **Sin `clearingAccountId` (`null`, default) no cambia nada.** **Backend
> `1c543b0f`** · **frontend `d4a6fabf`** · **raíz `9c46e60`**; cierre
> verificado (root): pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin) (§13.12). La **provisión estimada** sigue **no
> implementada** (decisión contable pendiente del usuario, no un bug; §13.12).
> **Origen:** `docs/plans/plan-gaps-deuda-2026-09.md` §G1 (prioridad ALTA) y petición del usuario:
> el documento se relaciona con la **Recepción de Mercadería** («Copiar a → Precio de Entrega»),
> **consolida los gastos adicionales de importación** (normalmente facturas de compra de gastos) y
> los **aplica al costo del producto**, agrupados por **Proyecto** (código de importación).
> **Referencia funcional:** SAP Business One (Landed Costs + Expense Codes), adaptado a este ERP.
> **Plan de la Fase 1 de importación:** [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md).

---

## 1. Qué es (y qué no es)

**Es** el documento que **capitaliza** los gastos de una importación en el costo de las mercancías
recibidas. Convierte gastos que hoy quedan como gasto del período (flete, seguro, aduana, despacho,
agente) en **costo del inventario** (y en **costo de ventas** de lo que ya se vendió), que es lo que
exige el costeo de importación.

**No es**:

- un documento de stock (no mueve cantidades);
- una factura de compra (los gastos **ya** están registrados en sus facturas; este documento los
  **aplica** al inventario, no los vuelve a registrar);
- un documento contable suelto: nace de una **Recepción** y su encabezado se agrupa por
  **Proyecto** (el «código de importación»).

## 2. Flujo de usuario (extremo a extremo)

1. **Pedido de compra** de importación con `projectId` = código de importación.
2. **Recepción de mercadería** (mismo proyecto). Nace el inventario al costo de compra.
3. Se registran los **gastos** como **Facturas de Compra** con el **mismo proyecto** (flete,
   seguro, aduana, despacho…), con su línea de cuenta de gasto (`acctCode`) o su artículo de
   servicio.
4. Desde la recepción: **Copiar a → Precio de Entrega**. Se crea el documento en **BORRADOR** con
   las líneas del artículo de la recepción (cantidad, peso y volumen para repartir) y el encabezado
   heredado (proyecto, proveedor, almacén, sucursal, moneda, fecha).
5. En el documento: **«Cargar gastos del proyecto»** trae las líneas de gasto de las facturas de
   ese proyecto (importe de la línea y su **importe en moneda base**, que es el que se contabilizó),
   evitando las que ya están aplicadas en otro Precio de Entrega. También se pueden **agregar líneas
   manuales** (un gasto aún sin factura).
   **Desde T1205** la carga es **automática**: al abrir el borrador desde la recepción con proyecto
   (o al cambiarlo en un documento nuevo) el formulario trae los gastos del proyecto ya
   contabilizados sin abrir el picker (checkbox «Cargar automáticamente los gastos del proyecto»,
   default ON; resumen con total en base). El picker manual sigue disponible.
6. Cada **línea de gasto** lleva: **tipo de gasto** (maestro, con cuenta y criterio por defecto),
   **cuenta de gasto**, importe, y **criterio de reparto**: `IGUAL` / `CANTIDAD` / `PESO` /
   `VOLUMEN` / `VALOR` (SAP B1: *Equally / Quantity / Weight / Volume / Row Total*).
7. La pantalla muestra el **reparto por línea** (base, importe asignado, costo antes → después)
   antes de aplicar.
8. **Aplicar** (una sola transacción): actualiza el costo de las líneas de la recepción, el
   `avgCost` del artículo+almacén, deja el rastro en el kardex y **contabiliza** el asiento.
9. **Anular**: reversa el asiento y devuelve el costo, con motivo obligatorio.

**Trazabilidad (T1205 + T1205b).** El PDE es un nodo del **mapa de flujo** (`LANDED_COST`, «Precio de
Entrega»): desde la OC se llega a Recepción → FRC → PDE y a la factura de gasto; el panel del PDE
muestra la pestaña **Trazabilidad** y **Ver mapa**. Los PDE existentes sin `DocumentLink` se
alcanzan igual por **vecinos dinámicos por FK** (sin backfill). **T1205b:** FRC y FCP son alternativas
y nunca se relacionan; los FCP históricos derivados de una FRC **no aparecen** en el mapa (se excluyen
de `getGraph`/`getFlow`/`getChain`; su página directa queda aislada, `legacyFromReserve:true` solo como
dato API de diagnóstico) y el pago va sobre la **FRC**. Detalle en
[`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) §2.1/§2.11.

## 3. Decisiones de diseño (y por qué)

| Tema | Decisión | Por qué |
|---|---|---|
| Origen del documento | **Recepción** (`PURCHASE_RECEIPT`) | El usuario lo pidió así y es lo correcto: el inventario ya existe a un costo conocido. (P1: permitir también Factura de Compra como origen, como SAP B1.) |
| Agrupación | **Proyecto** (`projectId`) en cabecera y en la búsqueda de gastos | Es el «código de importación» del usuario; el ERP ya tiene `Project` y las recepciones/facturas ya lo llevan. |
| Gastos | **Líneas propias** del documento, con **traza opcional** a `PurchaseInvoiceItem` | Permite consolidar varias facturas **y** gastos manuales; la traza evita aplicar dos veces la misma línea de factura. El esquema tiene un **índice** no único (`@@index([tenantId, purchaseInvoiceItemId])`); la unicidad la garantiza la validación de backend de **T1204** (`assertExpenseTraceUnique` en `create`/`update`/`apply`, también dentro del payload y excluyendo PDE anulados), igual que la idempotencia de la integración SAP. |
| Criterios de reparto | Los **5 de SAP B1**, por **línea de gasto** (no por línea de costo) | Es como funciona B1 (cada gasto se reparte con su criterio sobre todas las líneas). `PESO`/`VOLUMEN` usan `Item.purchaseWeight`/`purchaseVolume` (con `weight`/`volume` como respaldo), que ya existen en el maestro. |
| Reparto exacto | El residuo del redondeo va a la línea de **mayor base** y la suma de asignaciones **igualará al céntimo** el importe del gasto | Regla del dinero del proyecto (§8.4 `BACKEND_GUIDE`): nada de céntimos perdidos; se prueba con números. |
| Tipo de cambio | Se usa el **importe en moneda base de la línea de factura** (el que se contabilizó) para los gastos con traza; el **TC del documento** para las líneas manuales. Cada gasto se muestra/edita en **su moneda** y viaja con `amount` + `currency` + `amountBase` (solo si viene de factura) | Capitalizar exactamente lo que se contabilizó como gasto; evita diferencias artificiales y la **doble conversión** en USD (T1204: 300 Bs ya no se convierten a 2 088). El pie y el resumen se expresan en **moneda base** (lo que se reparte/capitaliza). |
| Contabilización | `Dr INVENTORY` + `Dr COGS` (parte ya vendida) `/ Cr cuenta de gasto`; el reparto en moneda del documento se hace por **mayor residuo** contra el total de créditos y cada fila lleva su base exacta (`debitLocal`/`creditLocal`) | Mueve el gasto ya registrado al inventario/COGS. Con **TC ≠ 1 y ≥ 2 líneas** el asiento cuadra siempre en documento y base (T1204; antes fallaba con «Asiento desbalanceado»). `INVENTORY` se determina con la **misma jerarquía** que la recepción (`AccountDeterminationService`). |
| Mercadería ya vendida | El importe asignado se parte entre **INVENTORY** (lo que queda en stock) y **COGS** (lo ya consumido) según la existencia al aplicar | Es el tratamiento correcto: el flete de las unidades vendidas es costo de ventas. Alternativa más simple: **bloquear** la aplicación si no está todo en stock (§11.2). |
| Estado | `DRAFT` → `APPLIED` → `CANCELLED` | El reparto se revisa antes de capitalizar; aplicar es irreversible salvo anulación. |
| Código | `PDE-000001` (`DocumentSeries` con `docType = LANDED_COST`) | Coherente con el resto de documentos; el usuario puede renombrar la serie. |
| Costo actualizado | `Stock.avgCost` (promedio ponderado sobre la existencia actual) + `PurchaseReceiptItem.unitCost/cost/totalCost` + `StockMovement` del movimiento origen + **`PurchaseReceipt.totalCost` = Σ líneas** (T1204, tras apply y cancel) | El documento de recepción pasa a mostrar su **costo final** (como B1) y el kardex/cabecera quedan consistentes. |

## 4. Modelo de datos (Prisma)

**Nuevas tablas**

- `LandedCost` (cabecera): `tenantId`, `code`, `status`, `date`, `postingDate`, `projectId?`,
  `purchaseReceiptId` (origen), `supplierId?`, `warehouseId`, `branchId?`, `currency`,
  `exchangeRate`, `expenseTotal`, `expenseTotalBase`, `capitalizedTotal`, `cogsTotal`, `notes`,
  `transactionId?` (asiento), `documentSeriesId?`, `customFields`, auditoría
  (`createdById/At`, `updatedById/At`, `appliedById/At`, `cancelledById/At/Reason`).
  `@@unique([tenantId, code])`, `@@unique([tenantId, id])`, índices por `projectId`, `status`, `date`.
- `LandedCostExpense` (líneas de gasto): `lineNum`, `expenseTypeId?`, `accountId`,
  `description`, `amount`, `amountBase`, `currency`, `allocationMethod`,
  `purchaseInvoiceId?`, `purchaseInvoiceItemId?`, `projectCode?`, `dimension1..5?`,
  `taxIndicatorId?`, `taxAmount?`. `@@unique([tenantId, purchaseInvoiceItemId])`.
- `LandedCostItem` (líneas de costo): `lineNum`, `purchaseReceiptItemId`, `itemId`, `itemCode`,
  `warehouseId`, `quantity`, `baseValue` (la base del criterio), `allocatedAmount`,
  `allocatedToInventory`, `allocatedToCogs`, `unitCostBefore`, `unitCostIncrease`,
  `unitCostAfter`, `avgCostBefore`, `avgCostAfter`, `batchId?`.
- `LandedCostType` (maestro estilo *Expense Code*): `code`, `name`, `accountId`,
  `defaultAllocationMethod`, `status`, `isSystem`.

**Enums nuevos**: `LandedCostStatus` (`DRAFT|APPLIED|CANCELLED`), `AllocationMethod`
(`EQUAL|QUANTITY|WEIGHT|VOLUME|ROW_TOTAL`), `DocumentType.LANDED_COST`,
`JournalSourceType.LANDED_COST`, `StockMovementType.LANDED_COST`.

**Migración**: procedimiento de drift de `BACKEND_GUIDE` §4 (idempotente, `migrate diff` desde la BD
viva + `migrate resolve --applied` + `prisma generate` con el backend parado), porque la BD de
desarrollo arrastra drift.

## 5. Backend

Módulo `src/landed-costs/` (+ `src/landed-cost-types/` para el maestro):

| Endpoint | Qué hace |
|---|---|
| `GET /landed-costs` | listado paginado (búsqueda por código, proyecto, proveedor; filtro por estado) |
| `GET /landed-costs/:id` | documento con gastos, costos y trazas |
| `POST /landed-costs` | alta manual (cabecera + líneas) |
| `PATCH /landed-costs/:id` | edición (solo `DRAFT`) |
| `POST /landed-costs/from-receipt/:receiptId` | **Copiar a** desde la recepción |
| `GET /landed-costs/project-expenses?projectId=` | líneas de gasto candidatas del proyecto (facturas no anuladas, sin aplicar) |
| `POST /landed-costs/:id/apply` | aplica (costo + kardex + asiento); idempotente por estado |
| `POST /landed-costs/:id/cancel` | anula con motivo (reversa del asiento y del costo) |
| `GET/POST/PATCH/DELETE /landed-cost-types` | maestro de tipos de gasto |

**Contabilidad**: builder nuevo `inventory.journal-builder.ts#buildLandedCostJournalEntry` (o
`purchases`) + método en la fachada `AccountingEngineService` + `case` en el preview. Asiento:
`Dr INVENTORY` (por línea de costo, cuenta por jerarquía ítem/almacén) y `Dr COGS` (la parte ya
vendida, si se aprueba §11.2-a) contra `Cr` la cuenta de gasto de cada línea; doble expresión
monetaria (`debitLocal/…/creditSystem`) y validación de partida doble como el resto.

**Costos**: utilidad nueva `src/common/landed-cost.util.ts` (pura y testeable) con el reparto por
criterio + el redondeo exacto y el cálculo del nuevo `avgCost`; la persistencia usa `upsertStock`.

**Integración**: el flujo Recepción → Precio de Entrega se registra en
`docs/reference/matriz-flujos-documentos.md` y, si su detector lo requiere, en
`scripts/audit-flows.mjs`; `scripts/flow-sweep.mjs` gana un escenario
(`--only=importacion`) que opera contra la API real y comprueba costo, kardex y asiento.

## 6. Frontend

- **Listado** `/landed-costs` (patrón Luna List): código, fecha, proyecto, recepción, proveedor,
  total gastos, capitalizado, estado, acciones (ver/editar/aplicar/anular).
- **Formulario** `/landed-costs/new` y `/:id` (patrón Luna Form + `app-document-form-header` +
  `app-document-action-bar`) con dos pestañas de líneas:
  - **Gastos**: tipo de gasto, cuenta, descripción, importe, moneda, criterio, origen
    (factura nº / manual), botón **«Cargar gastos del proyecto»** y **«Agregar gasto»**.
  - **Costos**: artículo, cantidad, base del criterio, **importe asignado** (calculado, solo
    lectura en edición), costo unitario antes/después. Totalizadores: total gastos, total
    asignado, diferencia (debe ser 0).
- **«Copiar a → Precio de Entrega»** en el formulario de **Recepción de Compra** (entrada nueva del
  `app-document-copy-to-menu`, habilitada cuando la recepción está guardada y no anulada), que
  navega a `/landed-costs/new?receiptId=<id>`.
- **Maestro** de tipos de gasto en `/landed-cost-types` (Administración → Tipos de Gasto de
  Importación), con su CRUD y su entrada de menú.
- Ruta con `permissionGuard` (`landed-costs:view|create|edit|delete`) + `dirtyCheckGuard`, modelos
  y servicio tipados (sin `any`), Karma de los componentes y E2E de UI del flujo completo.

## 7. Fases

- **F1 — Backend núcleo**: schema + migración, maestro de tipos, módulo (CRUD, from-receipt,
  project-expenses, allocate, apply, cancel), motor contable, utilidad de reparto, kardex/costos,
  permisos, tests unitarios + E2E de backend, matriz de flujos y barrida operativa.
- **F2 — Frontend**: listado, formulario, menú «Copiar a» en la recepción, maestro de tipos,
  rutas/menú/permisos, Karma y E2E de UI (alta → cargar gastos → aplicar → verificar costo y
  asiento → anular).
- **F3.1 (P1) — IMPLEMENTADA en T1208 (2026-12-20):** contabilidad visible del PDE
  (`accountingEntries` + panel «Asiento contable»), dimensiones contables por **línea de gasto** e
  import/export CSV del maestro de tipos. Ver §13.8 y
  [`plan-importacion-f3.md`](plan-importacion-f3.md).
- **F3.2 (P1) — IMPLEMENTADA en T1209 (2026-12-20):** origen **Factura de Compra directa** (además
  de recepción), almacén transitorio operativo, asiento preliminar estándar y 2 vs 3 líneas. Ver
  §13.9 y [`plan-importacion-f3.md`](plan-importacion-f3.md) §10–§14.
- **F3.3 (P1) — IMPLEMENTADA en T1210 (2026-12-21); Playwright en T1211:** costeo por **lote/serie**
  (`planLandedCostTracking`, `LandedCostTrackingAllocation`; §13.10). El **Playwright de la UI F3.3**
  se agregó en T1211 (`e2e/landed-cost-f33-ui.spec.ts`, 3 casos; **4 passed (7,9 min)**; `pw-f33-run1.log`).
- **F4 (P2) — informe IMPLEMENTADO en T1207 (2026-12-20); enganche de lectura con G2 en T1211
  (2026-12-21):** el informe **«Importación por proyecto»** está entregado (backend + frontend + CSV;
  ver §13.7 y [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md)). T1211 suma
  la **lectura** de G2 (`revaluationDelta`/`revaluations[]`; §13.11 y plan F4 §9): es informativa y no
  revaloriza; **no hay generación automática de G2 desde el PDE**.
- **Parametrización contable — IMPLEMENTADA en T1212 (2026-12-21):** **cuenta de tránsito/clearing
  opcional por tipo de gasto** (`LandedCostType.clearingAccountId`; §13.12 y
  [`plan-importacion-f3.md`](plan-importacion-f3.md) §20; [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
  §7.e). Modelo SAP B1/D365 (FCP Dr clearing · PDE Cr clearing · NC clearing); opt-in,
  sin configurar el comportamiento actual. La **provisión estimada** sigue pendiente.

## 8. Criterios de aceptación (medibles)

1. **Reparto exacto**: con 2 líneas y 3 gastos, para **cada** criterio, la suma de asignaciones
   iguala el importe del gasto al céntimo (el residuo cae en la línea de mayor base); un caso con
   bases 0 en todas las líneas responde `400` accionable (no `500`).
2. **Contabilidad**: el asiento cuadra (`Σ debe = Σ haber`) y `Dr INVENTORY + Dr COGS = Cr gasto`;
   con el flag de contabilidad apagado (tenant comercial) el documento se aplica **sin** asiento,
   como el resto de documentos.
3. **Costo**: `avgCost` nuevo = `(avgCost × existencia + capitalizado) / existencia` (probado con
   números); la recepción muestra el costo final en sus líneas; el kardex expone el movimiento
   `LANDED_COST`.
4. **Reversa**: anular deja el asiento original `CANCELLED` + espejo `REVERSAL`, devuelve el
   `avgCost` anterior y es idempotente (segunda anulación → `400`).
5. **Idempotencia/traza**: la misma línea de factura no se puede aplicar dos veces; re-aplicar un
   documento aplicado responde `400`.
6. **Aislamiento**: todo filtrado por `tenantId` (probado con dos tenants).
7. **UI**: E2E que recorre recepción → Copiar a → cargar gastos → aplicar → verifica costo y
   asiento → anula, con aserciones incondicionales (patrón T141).

## 9. Riesgos y límites declarados (a priori)

- **`costingMethod` distinto de `AVERAGE`**: el cálculo del §3 asume costo promedio. Para FIFO/otro
  método se bloquea con mensaje accionable (P1: capas).
- **Lotes/series**: el reparto por lote queda para F3; en P0 el costo se aplica al artículo+almacén.
- **Documento ya facturado**: el costo de la recepción puede diferir del de la factura; el
  Precio de Entrega no reajusta la factura (eso es una nota de ajuste, fuera de alcance).
- **Dimensiones contables** en las líneas de gasto: P0 copia el proyecto; las 5 dimensiones por
  línea son F3.

> **Actualización T1204 (2026-12-20):** el proyecto ya llega al asiento (todas las líneas), el gasto
> trazado hereda `projectCode`/`dimension1..5` de su línea de factura, el Dr a COGS lleva las
> dimensiones de la línea de recepción y el crédito al gasto las del gasto trazado. Las
> dimensiones **por línea de gasto** (matriz propia del PDE) siguen declaradas como F3.
>
> **Actualización T1208 (2026-12-20):** las dimensiones **por línea de gasto** quedan
> implementadas (captura/edición por fila; `null` explícito borra la herencia; solo `undefined`
> hereda). El costeo por **lote/serie** sigue pendiente (F3.3) y el origen **Factura de Compra**
> también (F3.2).
>
> **Actualización T1209 (2026-12-20):** el origen **Factura de Compra directa** (F3.2) queda
> implementado (PDE con `purchaseInvoiceId`; almacén heredado por línea; asiento preliminar
> estándar; 2 vs 3 líneas = partición Inventario/COGS; sin cuenta de tránsito/clearing —el «almacén
> transitorio» es operativo—). El costeo por **lote/serie** sigue pendiente (F3.3).
>
> **Actualización T1211 (2026-12-21):** F3.3 (lote/serie) quedó implementada en T1210 y su
> **Playwright** se agregó en T1211 (`e2e/landed-cost-f33-ui.spec.ts`; corrida
> **4 passed (7,9 min; `pw-f33-run1.log`)**). El **enganche de lectura F4 × G2** está implementado (§13.11;
> `revaluationDelta` informativo, no se suma a `inventoryValue`). La **cuenta de tránsito/clearing o
> provisión estimada** sigue **no implementada**: es una **decisión contable pendiente** (no un bug;
> §13.11).
>
> **Actualización T1212 (2026-12-21):** la **cuenta de tránsito/clearing opcional por tipo de gasto**
> queda implementada (§13.12; plan F3 §20; contabilidad §7.e): FCP/FRC de servicio **Dr clearing**,
> PDE **Cr clearing**, NC de servicio **clearing**; sin configurar (`null`) el
> comportamiento actual. La **provisión estimada** (devengo/variación) sigue **pendiente** (decisión
> del usuario, no un bug). **T1213 (2026-12-21)** resuelve **E1/E2/E4** (apertura/cierre
> paramétricos y catálogo/cobertura): [`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md).
> **E3/E9** los resuelve **T1214** en el mismo cierre; siguen abiertos **E6–E8/E10–E17** (`guia-parametrizacion-cuentas.md` §10).

## 10. Estado del arte en el ERP (lo que ya existe y se reutiliza)

`Project` y `projectId` en recepciones/facturas/asientos · `Item.purchaseWeight`/`purchaseVolume` ·
`Stock.avgCost` + `StockMovement.unitCost` · `AccountDeterminationService` (jerarquía ítem/almacén) ·
`AccountingEngineService` con doble expresión y validación de partida doble · `DocumentSeries` por
`docType` + `CODE_SEQUENCES` · `app-document-copy-to-menu` (menú «Copiar a» estandarizado) ·
`luna-document-lines` (estándar de líneas) · gates de dinero (`audit:money`), flujos
(`audit:flows`) y barrida operativa (`flow-sweep.mjs`).

## 11. Decisiones que necesito antes de codificar

**Aprobadas por el usuario el 2026-09-17** (todas las recomendaciones):

1. **Gastos**: «Cargar gastos del proyecto» desde las facturas **+** líneas manuales.
2. **Mercadería ya vendida**: partir el importe entre **INVENTORY y COGS**.
3. **Maestro de tipos de gasto**: **sí** (3 tipos en el seed: FLETE, SEGURO, ADUANA).
4. **Alcance P0**: solo Recepción como origen + costo promedio.
5. **Nombre**: «Precio de Entrega», ruta `/landed-costs`, serie `PDE-000001`.

## 12. Estado de implementación (2026-09-17)

**F1 — Backend: COMPLETADA y verificada.**

| Pieza | Evidencia |
|---|---|
| Esquema + migraciones | 4 tablas (`LandedCost`, `LandedCostExpense`, `LandedCostItem`, `LandedCostType`), `LANDED_COST` en `DocumentType`/`JournalSourceType`/`StockMovementType`, enlace del kardex en `StockMovement`; migraciones idempotentes aplicadas y `migrate diff` sin diferencias (salvo el drift conocido de `_manual_migrations`) |
| Matemática del reparto | `src/common/landed-cost.util.ts` + **24 unitarios** (incluye barrido de 200 importes aleatorios: Σ asignado == importe exacto) |
| Motor contable | `landed-cost.journal-builder.ts` + `AccountingEngineService.createLandedCostJournalEntry` (+ reversa por `reverseJournalEntry`) |
| Módulo | `src/landed-costs/` (documento + maestro de tipos), 9 endpoints, permisos `landed-costs:*`, numeración por serie `PDE` |
| Semilla | 3 tipos de gasto (FLETE/SEGURO/ADUANA) + la serie `PDE` en el catálogo canónico (`DEFAULT_DOCUMENT_SERIES`, ahora 27 tipos) |
| E2E | `test/landed-costs.e2e-spec.ts`: **7 passed** (copia desde recepción, gastos del proyecto con traza anti-duplicado, reparto exacto + costo promedio + kardex + asiento cuadrado, partición inventario/COGS, anulación con reversa, guardas de estado, aislamiento por tenant) |
| Gates backend | `build` 0, `lint` 0, `tsc` proyecto y specs 0, `jest` **170 suites / 1951 tests** |

**Bug real cazado por el E2E**: el criterio «por valor» (`ROW_TOTAL`) multiplicaba la base por la cantidad **dos veces** (se le pasaba el valor de línea como si fuera unitario), así que repartía 160/40 en lugar de 133,33/66,67 — el asiento seguía cuadrando, y solo una aserción numérica lo detecta. Corregido en la utilidad (ahora recibe `lineValue` ya multiplicado) y cubierto por los 24 unitarios + el E2E.

**Límite declarado**: el documento exige una **cuenta de gasto** por línea, así que requiere contabilidad habilitada en el tenant (un tenant solo comercial no puede usar el módulo; su perfil no contabiliza la capitalización).

**F2 — Frontend: COMPLETADA y verificada (2026-09-17).**

| Pieza | Evidencia |
|---|---|
| Listado | `pages/landed-costs/landed-costs.component.*`: patrón Luna List (`h1`, info-banner, buscador + filtro por estado, `luna-data-table` con moneda/badge, paginación server-side, menú de fila con Editar/Aplicar/Anular y ojo de ver) |
| Formulario | `landed-costs-form.component.*`: nace de la recepción, **proyecto (código de importación)** heredado y editable, carga de **gastos del proyecto** en modal (preselecciona lo aplicable, marca lo ya aplicado y lo que no tiene cuenta), gastos manuales, **criterio por gasto**, previsualización **calculada por el backend** (`POST /landed-costs/preview`), resumen gastos/asignado/diferencia, guardar borrador / aplicar (con confirmación) / anular (con motivo) |
| Maestro de tipos | `pages/landed-cost-types/*`: listado + formulario (código, nombre, cuenta de gasto, criterio por defecto, descripción), con `canDelete` e inactivación por el backend |
| Entrada en la recepción | «Copiar a → **Precio de Entrega**» en `purchase-receipts-form` (acción `coins`, bloqueada con motivo si la recepción está anulada) |
| Rutas / menú / permisos | `/landed-costs` y `/landed-cost-types` (+ `new`, `:id`) con `permissionGuard(['landed-costs:view'])` y `dirtyCheckGuard`; entrada **Compras → Precios de Entrega**; `landed-costs` en el catálogo `PERMISSION_MODULES` |
| Karma | **1670 / 1670** (20 tests nuevos: contrato del servicio, listado y formulario —incluye la preselección de gastos, el volcado del reparto del backend y la guarda de «sin gastos no se guarda»—) |
| Gates estáticos | `lint`, `build`, `typecheck:e2e`, `format`, `a11y`, `copy`, `important`, `ng-deep`, `pos-scope`, `density:ci` (incluida la calidad de bloques de densidad) y `audit:e2e-conditional` en **0** |
| E2E de UI | `e2e/landed-cost-ui.spec.ts`: **3 passed** (recepción → «Copiar a» → cargar gastos del proyecto → reparto → guardar → aplicar → costo y asiento verificados → listado → anular con motivo, y el maestro de tipos por pantalla), con aserciones **incondicionales** |

**Dos defectos reales que cazó el E2E de UI** (ninguno visible para las pruebas de backend, que crean sus documentos por API y limpian los suyos):

1. **El seed (y la limpieza global) no borraba los Precios de Entrega**: `LandedCost.purchaseReceipt` y `LandedCostItem.purchaseReceiptItem` son FK **Restrict**, así que en cuanto existía un documento el borrado de recepciones reventaba con `P2003` y **el seed entero fallaba** — es decir, la instalación y el gate quedaban rotos para cualquiera que hubiera usado el módulo. Corregido en los **tres** sitios que hacen el borrado global (`prisma/seed.ts`, `scripts/clean-documents.js`, `cleanupDocuments` de `test/test-utils.ts`). Ver `AUDIT.md` T143.
2. **El reparto guardado es una foto**: al abrir un borrador, la pantalla muestra el reparto persistido (que en un borrador es «todo sin asignar») hasta que llega la respuesta del `preview`, así que el botón «Aplicar» está deshabilitado unos cientos de milisegundos. El E2E ahora **espera al reparto calculado** (diferencia `0,00`) antes de pulsar, que es la precondición real del botón.

**Declarado (no tocado)**: el listado pinta la moneda con `Intl` y el boliviano no trae decimales por defecto en CLDR, así que el mismo importe se ve `261` en el listado y `261,00` en el formulario — es del formateador compartido de `luna-data-table` (afecta a todos los listados) y no de G1.

**F3 (P1) y F4 (P2)**: pendientes, sin empezar **al 2026-09-17** (origen Factura de Compra, costeo por lote/serie, dimensiones por línea de gasto, informe «Importación por proyecto»). **Estado actual:** **F3.1 quedó implementada en T1208** (§13.8: contabilidad visible, dims por línea, CSV de tipos); **F3.2 (origen Factura de Compra directa, almacén transitorio operativo, asiento preliminar estándar y 2 vs 3 líneas) quedó implementada en T1209** (§13.9); **F3.3 (lote/serie) quedó implementada en T1210** (§13.10) y su **Playwright** se agregó en T1211 (§13.11); el **informe de F4 quedó implementado en T1207** (§13.7) y su **enganche de lectura con G2 en T1211** (§13.11; no hay generación automática de G2).

---

## 13. Estado tras la Fase 1 de importación (T1204, 2026-12-20)

La auditoría del flujo de compras/importación (`%TEMP%\purchase-audit\INFORME-VALIDACION-COMPRAS-IMPORTACION.md`,
`landed-cost.md`) midió defectos del PDE que impedían usarlo en importaciones reales. La **Fase 1**
(plan [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md)) los corrigió.
**Estado vigente:** Fase 3 (T1206) en §13.6; Fase 4 (T1207) en §13.7; **F3.1 (T1208) en §13.8**;
**F3.2 (T1209) en §13.9**; **F3.3 (lote/serie) en §13.10**.

### 13.1 Lo que quedó corregido

| Tema | Antes (medido) | Después (T1204) | Evidencia |
|---|---|---|---|
| **Recepción nacida de FRC → PDE** | «Copiar a» desaparecía (`canCopyTo = … && !esRecepcionDeFrc`): sin entrada de UI al PDE | Menú visible; **Precio de Entrega** habilitado en recepción `CLOSED` nacida de FRC; FRC y FCP deshabilitadas con motivo | `purchase-receipts-form.component.ts:519-608`; E2E PDE; Karma |
| **Gastos USD** | «Cargar gastos» mandaba `amount = amountBase` con moneda del documento y sin `amountBase` → 300 Bs → **2 088 Bs** | Cada gasto en **su moneda** (`amount` + `currency`) con su `amountBase` real; totales en **moneda base**; 300 Bs → **300 Bs**; gasto manual USD 100 → 696 Bs (una conversión); TC de factura manda su `amountBase`; resumen con `baseCurrencySymbol` (`BOB → Bs`, otras monedas su código; `landed-costs-form.component.ts:463-465`) | `landed-costs-form.component.ts:454-508, 667-730, 866-892, 1015-1058`; Karma 7 casos USD; Playwright `landed-cost-ui` 2/2 |
| **Asiento TC ≠ 1 y ≥ 2 líneas** | 100 Bs @ 6,96 en 2 líneas: 7,18 + 7,18 = 14,36 vs 14,37 → **500 «Asiento desbalanceado»**, rollback | Reparto por **mayor residuo** (Hamilton) contra el total de créditos; **7,19 + 7,18 = 14,37**; base exacta 50 + 50 = 100; a 6,90: 7,25 + 7,24 = 14,49; débitos y créditos con `debitLocal`/`creditLocal` | `landed-cost.journal-builder.ts:88-265`; 7 unitarios nuevos |
| **Proyecto** | Cabecera `projectId` con `projectCode=null` (la UI solo manda `projectId`); asiento sin proyecto | `projectCode` resuelto de `Project.code` (validado del tenant); `projectId`/`projectCode` en **todas** las líneas del asiento; proyecto ajeno → 400 | `landed-costs.service.ts:476-495, 623-650, 961-979, 1289, 1916-1932`; `accounting-engine.service.ts:460-476, 598-606`; E2E PDE |
| **Dimensiones** | Gasto trazado con `CC-AUD` debitado en la FCP; PDE acreditaba con `dim1=null`; sin dims del COGS | Gasto trazado hereda `projectCode` + `dimension1..5` de `PurchaseInvoiceItem`; crédito al gasto con `CC-AUD`; **Dr COGS** con las dims de la línea de recepción (`CC-REC`); Dr inventario con proyecto y **sin** dims (saneado) | `landed-costs.service.ts:1750-1845, 1236-1318`; E2E PDE |
| **Doble capitalización** | 2.º PDE con la misma línea: 201; `cost` 120 → 140, `totalCost` 1 200 → 1 400, Fletes 400, avg 12,727 | **400** en `create`, `update` y `apply` (y dentro del payload) nombrando factura/línea y PDE que la aplicó; ignora PDE `CANCELLED` y el propio documento; rechaza factura anulada y de otro proyecto | `landed-costs.service.ts:1958-2126`; E2E PDE pasos 10–13 |
| **Filtro de gastos** | `project-expenses` devolvía la FRC de mercadería (ART-001 inventariable) y el front la preseleccionaba | Solo líneas de **gasto**: excluye `item.canBeInventoried === true` y facturas sin líneas de gasto; conserva FCP y FRC de servicios; `alreadyApplied` con el PDE activo | `landed-costs.service.ts:321-333`; E2E PDE pasos 3 y 9 |
| **`PurchaseReceipt.totalCost`** | 1 000 con líneas sumando 1 200 tras aplicar | Sincronizado = Σ `PurchaseReceiptItem.totalCost` tras **apply** (1 200) y **cancel** (1 000) | `syncReceiptTotalCost`; E2E PDE pasos 7 y 14 |

### 13.2 Lo que seguía vigente como límite tras la Fase 1 (resuelto en Fase 2 se marca)

> Estado tras la **Fase 2 (T1205, 2026-12-20)**: ver §13.5. Se conserva el diagnóstico de la Fase 1.

- **Anulación del PDE con stock vendido** (D8): reversa por el importe aplicado y devolución sobre la
  existencia actual; no restaura la partición histórica inventario/COGS. → **RESUELTO en Fase 2**:
  reversa proporcional a la existencia actual + asiento de reclasificación Inventario↔COGS (§13.5).
- **TC de la recepción vs TC del PDE** (D7): `apply` convierte el costo de la recepción con el TC del
  PDE; si difiere, kardex/`avgCost` quedan con otro TC y al anular no restauran igual. → **RESUELTO en
  Fase 2**: tasa histórica `PurchaseReceipt.exchangeRate` al aplicar/anular (§13.5).
- **Kardex con 2 líneas del mismo artículo** (D10): `unitCostAfter` de la última línea. → **sigue
  vigente** (no se tocó).
- **`entersPurchaseBooks=false`** (N07/H8): IVA capitalizado en GL pero no en kardex/`cost`. →
  **RESUELTO en Fase 2**: el IVA no computable suma a `cost`/`totalCost` (GL = kardex; N07 200,00) en
  manual/orden/cotización/multi/PATCH; la FRC no aplica (§13.5).
- **Guardas de estado** entre PDE y recepción/FRC/NC (D11). → **RESUELTO en Fase 3 (T1206,
  2026-12-20)**: PDE `APPLIED` congela recepción, facturas vinculadas (gasto/mercadería),
  devoluciones y NC; `apply` exige recepción `CLOSED`, gastos `OPEN`/`CLOSED` y sin devolución/NC
  activas; pagos sobre la FRC permitidos. Ver §13.6 y
  [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md).
- **Facturas `DRAFT` como candidatas** en `project-expenses` (D9): el anti-duplicado sí rechaza
  anuladas y de otro proyecto. → **RESUELTO en Fase 2**: `findProjectExpenses` solo `OPEN`/`CLOSED`
  (excluye `DRAFT`/`CANCELLED`) y resuelve la cuenta desde el asiento POSTED.
- **Informe de importación por proyecto (F4):** el `totalCost` de la recepción ya se sincroniza y
  los gastos del proyecto se listan sin inventariables, pero el desglose gastos vs capitalizado vs
  COGS vs existencia valorizada sigue sin informe propio. → **RESUELTO en Fase 4 (T1207)**:
  informe **«Importación por proyecto»** (gastos, capitalizado, COGS, landed en existencia estimado y
  existencia valorizada, por proyecto), endpoint `GET /reports/purchase-imports-by-project` y
  pantalla `/reports/purchase-imports`; ver §13.7. El **enganche con G2** sigue pendiente al cierre
  de T1207; su **lectura** se implementó en **T1211** (§13.11).

### 13.3 F3 (F3.1 implementada en T1208; F3.2 implementada en T1209; F3.3 implementada en T1210) y F4 (informe implementado en T1207; lectura G2 en T1211)

- **F3.1 (P1) — IMPLEMENTADA en T1208 (2026-12-20):** contabilidad visible del PDE
  (`accountingEntries` + panel «Asiento contable»), dimensiones por **línea de gasto** (matriz
  propia; herencia/borrado explícito) e import/export CSV del maestro de tipos. Ver §13.8 y
  [`plan-importacion-f3.md`](plan-importacion-f3.md).
- **F3.2 (P1) — IMPLEMENTADA en T1209 (2026-12-20):** origen **Factura de Compra directa** en el
  PDE, almacén transitorio operativo, asiento preliminar estándar y 2 vs 3 líneas. Ver §13.9 y
  [`plan-importacion-f3.md`](plan-importacion-f3.md) §10–§14.
- **F3.3 (P1) — IMPLEMENTADA en T1210 (2026-12-21):** costeo por **lote/serie** del PDE
  (`planLandedCostTracking`; `LandedCostTrackingAllocation`; `StockBatch.avgCost` solo del lote y
  `SerialNumber.purchaseCost`; fallback agregado si no hay traza válida; kardex y anulación por
  allocation; panel «Costeo por lote / serie»). Ver §13.10 y
  [`plan-importacion-f3.md`](plan-importacion-f3.md) §17. **Límites vigentes:** sin traza válida el
  grupo cae al fallback; sin backfill de PDE históricos ni override manual; sin recálculo de
  devoluciones/NC; **sin cuenta de tránsito/clearing ni provisión** (decisión contable pendiente, no
  un bug: §13.11); **no hay generación automática de G2** desde el PDE; la **lectura** de G2 en F4 se
  implementó en T1211 (§13.11). **Playwright F3.3:** spec `e2e/landed-cost-f33-ui.spec.ts` agregado en
  T1211 (LOT, SERIAL y control NONE); **4 passed (7,9 min; exit 0; `pw-f33-run1.log`)**.
  **T1212:** la **cuenta de tránsito/clearing** ya está implementada (§13.12); la **provisión
  estimada** sigue pendiente.
- **F4 (P2):** **informe «Importación por proyecto»** (gastos vs capitalizado vs COGS vs existencia
  valorizada) → **IMPLEMENTADO en T1207 (2026-12-20)**: ver §13.7 y
  [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md). El **enganche de lectura
  con G2** quedó implementado en **T1211** (§13.11; plan F4 §9): `revaluationDelta`/`revaluations[]`,
  tarjeta, columna, sección, CSV y `notes` = 6. `revaluationDelta` es **informativa** (no se suma a
  `inventoryValue`), se atribuye por par y **no** es generación de G2 ni imputación por proyecto; las
  `notes` ya **no** dicen «No incluye enganche con G2».

### 13.4 Pruebas del PDE tras T1204

- E2E `backend-erp/test/purchase-import-fase1.e2e-spec.ts` — caso «Precio de Entrega» (proyecto,
  dims, filtro, `totalCost`, anti-duplicado en create/update/apply, cancelación) y caso FX del
  flujo B.
- Unitarios `landed-cost.journal-builder.spec.ts` (+7), `accounting-engine.service.spec.ts`
  (`createLandedCostJournalEntry` con TC 6,96/6,90 y proyecto).
- Karma `landed-costs-form.component.spec.ts` (7 casos USD), `purchase-receipts-form.component.spec.ts`
  (matriz «Copiar a» de recepción de FRC).

### 13.5 Estado tras la Fase 2 de importación (T1205 + T1205b, 2026-12-20)

Plan y detalle: [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md). T1205 no
tocó el schema; **T1205b agrega una migración de datos** (sin cambio de schema):
`20261220030000_t1205b_remove_legacy_reserve_fcp_links` (re-apunta pagos de FCP legados a la FRC y
borra los 12 `DocumentLink` inválidos de los 5 FCP legados; UAT: **135** migraciones aplicadas, 136
filas `_prisma_migrations` por 1 rolled-back histórico; `legacy_links_left=0`).

| Tema | Antes (medido) | Después (T1205 + T1205b) | Evidencia |
|---|---|---|---|
| **Mapa del PDE** | El PDE no aparecía en el mapa; los PDE existentes sin `DocumentLink` quedaban fuera; la FRC y el FCP legado se confundían | Nodo `LANDED_COST` (`total = expenseTotalBase`); vecinos dinámicos por FK (recepción↔PDE↔facturas de gasto) **sin backfill**; links nuevos recepción→PDE y factura→PDE sincronizados y conservados al anular; FRC «Factura de Reserva», FCP «Factura de Compra», aristas «costea»/«gasto»; panel PDE: solo Trazabilidad + «Ver mapa». **T1205b:** FRC y FCP son alternativas; el FCP legado derivado de una FRC **se excluye** de `getGraph`/`getFlow`/`getChain` (página directa aislada, `legacyFromReserve:true` solo diagnóstico); sin etiqueta/chip ni arista «legado» | E2E Fase 2 (b) 4/4 tras T1205b; unit `document-flow` 73/73; Karma 34/34; smoke UAT post-fix: PO 4 → 3/3, `LANDED_COST/1` → 7/7, FRC-1 → 7/7, FCP-1 directo → 1/0 |
| **Auto-carga de gastos** | «Cargar gastos» a mano; `project-expenses` ofrecía `DRAFT` y líneas sin cuenta | Borrador nuevo con proyecto: auto-carga de gastos **contabilizados** (OPEN/CLOSED), no inventariables, no aplicados, con cuenta de línea o del asiento POSTED (fallback legacy `(factura, artículo)` único); checkbox default ON; resumen/toast; dedupe; criterio del tipo de gasto por cuenta (fallback `ROW_TOTAL` = «Por valor de la línea»); al cambiar proyecto se quitan solo auto-cargadas; PDE guardado no auto-carga; picker sin duplicar | E2E Fase 2 (a); Karma form 45/45; suite landed 59/59 |
| **D7 — TC de recepción** | `apply`/`cancel` convertían el costo de la recepción con el TC del PDE | Se usa `PurchaseReceipt.exchangeRate`; el asiento del PDE sigue a su tasa; `preview` alinea moneda/tasa con `create` | E2E Fase 2 (c); unit `landed-costs` 20/20 |
| **D8 — anulación con stock vendido** | Reversa por el importe aplicado sobre la existencia actual: avg y GL negativos (con 9 de 10 vendidas avg 0 y GL −35) | Reversa proporcional a la existencia actual y lo recibido (`splitInventoryAndCogs` por artículo+almacén, prorrateo por línea) + asiento de **reclasificación** Dr Inv/Cr COGS (o inverso) en la misma tx, dims de la línea de recepción **solo en COGS** y proyecto en ambas; ejemplo 10@100 + 400, vender 6, anular → avg 100, Inv 400, COGS 600, Flete 0; links conservados | E2E Fase 2 (d); unit `landed-costs` 20/20 |
| **IVA no computable** | N07: GL 200 vs kardex 175,30 (IVA en el débito pero no en `cost`) | `cost`/`totalCost` = base + IVA no computable (200,00 en N07; fiscal de control 175,30) en manual/orden/cotización/multi/PATCH (también al cambiar solo la bandera en DRAFT); la FRC no aplica | E2E N07; unit `purchase-invoices` 34/34 |
| **Defaults `isReserve`** | `from-quotation`/`from-multi-quotation`/`from-multi-order` nacían `Y` (FRC) sin pedirlo | Nacen **FCP (`N`)**; la FRC es explícita (`isReserve:'Y'`) o el wrapper de reserva | E2E T276 |
| **Guard T865 `/manual`** | FCP directa con referencias a recepción/FRC pasaba y posteaba GRIR/IVA/CxP | **400 accionable** (cabecera/línea/alias); FRC manual (`isReserve:'Y'`) permitida | E2E T276/T289c |
| **Traza del asiento** | `JournalEntryLine.sourceTransactionLineId` nula en compras | `id: line.id` en `items.map` del asiento → traza por línea y cuenta del gasto desde el asiento | unit `purchase-invoices` 34/34; E2E (a) |
| **Link multi-FRC→Recepción** | `PURCHASE_INVOICE` (la FRC no llegaba al mapa) | `PURCHASE_RESERVE_INVOICE`; los viejos se canonizan al leer | E2E Fase 2 (b); unit `document-flow` |

**Sigue vigente como límite** (detalle en `plan-compras-importacion-fase2.md` §7): UOM en multi; kardex
con 2 líneas del mismo artículo; **F3.2 (origen FCP) y F3.3 (lotes/serie)** — F3.1 (visibilidad
contable, dims por línea, CSV de tipos) quedó implementada en T1208, §13.8; F3.2 se implementó
después en T1209, §13.9 — y el enganche con G2
de F4 (el **informe** de F4 quedó implementado en T1207, §13.7; su **lectura** en T1211, §13.11);
legacy fallback de cuenta sin backfill;
D8 con otras recepciones del mismo artículo tras el `apply` (H6); D7 en documentos aplicados antes
del fix; la FRC no aplica IVA no computable; el bypass de T865 se cerró en `/manual`.

**Pruebas de la Fase 2/T1205b**: E2E `backend-erp/test/purchase-import-fase2.e2e-spec.ts` **4/4**
(re-corrido tras T1205b con la migración en `erp_test`, `root-be-e2e-fase2-b.log`); regresión **6
suites / 61 tests** y N07+T289c+T276 **14/14** (corridas previas a T1205b); unitarios `landed-costs`
**20/20**, `document-flow` **73/73** tras T1205b, `purchase-invoices` **34/34**; Karma `document-flow`
**34/34** tras T1205b (antes 35; se quitó el caso de legado), form **45/45**, suite landed **59/59**.
**Playwright (root, 2026-12-20):** Fase 2 **3/3** (`landed-cost-ui` 2/2 + `purchase-import-fase2-ui`
1/1 nuevo; con `auth.setup` **4 passed**, 14.3m, `root-pw-fase2-4.log`) y regresión **4/4**
(`document-flow-map-ui` 1/1 + `purchase-import-frc-ui` 2/2 + `purchase-reserve-invoice-from-order-ui`
1/1; con setup **5 passed**, 8.1m, `root-pw-regression-1.log`), `erp_test` restaurada con huella
idéntica. Esas corridas son **previas a T1205b**; tras T1205b **no se re-corrió Playwright**: la
corrección se validó con Karma 34/34, unit 73/73, E2E 4/4 y smoke UAT post-fix.

### 13.6 Estado tras la Fase 3 de importación (T1206, 2026-12-20)

Plan y detalle: [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md) (backend
`49692adc`; raíz `d93919f`). Resuelve el límite **D11** de §13.2:

- **Regla conservadora:** con un PDE `APPLIED` sobre una recepción no se cancela la recepción, ni las
  facturas vinculadas (gasto o mercadería), ni se crean/anulan devoluciones o NC del flujo: **primero
  se anula el PDE**. `apply` exige recepción `CLOSED`, facturas de gasto `OPEN`/`CLOSED` y sin
  devolución/NC activas; los rechazos son **400** y nombran el PDE.
- **Pagos:** siguen permitidos sobre la FRC con PDE aplicado (y anulables); el mapa muestra
  `OUTGOING_PAYMENT` + `LANDED_COST`; costo/avg/asiento del PDE intactos. Sin cambios en
  `outgoing-payments`.
- **Sin recálculo automático** de devoluciones/NC ni migración de legados (`PDE-1 APPLIED` con `DVC-1`
  en UAT queda intacto). Sin schema/migración ni cambios FE. Helper solo de lectura
  `src/common/landed-cost-lifecycle.util.ts`.
- **Pruebas:** E2E `purchase-import-lifecycle` **9/9** (tres corridas); regresión **5 suites/48 tests +
  2 suites/17 tests**; unit focales **155/155** (6 suites). Suite completa/pre-push, push y on-premise
  b.22/b.23: cierre del root.
- **Sigue vigente:** UOM en multi; kardex con 2 líneas del mismo artículo; **F3.3 (lotes/serie)**
  (**cerrada en T1210**, §13.10) (F3.2 se implementó después en T1209, §13.9) — F3.1 quedó implementada en T1208 (dims por línea y CSV de
  tipos; §13.8) — y el enganche con G2 de F4 (el **informe** de F4 quedó implementado
  en T1207, §13.7; su **lectura** en T1211, §13.11); legacy fallback de cuenta sin backfill; D8 con otras recepciones del mismo
  artículo tras el `apply` (H6); D7 en documentos aplicados antes del fix; la FRC no aplica IVA no
  computable.

### 13.7 Estado tras la Fase 4 de importación (T1207, 2026-12-20) — informe «Importación por proyecto»

Plan y detalle: [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) (backend
`baac6a6f`; frontend `45094039`; raíz `9c875f3`). **Resuelve el
informe de F4**; el **enganche con G2** seguía pendiente al cierre de T1207 — su **lectura** se
implementó en **T1211** (§13.11: `revaluationDelta`/`revaluations[]`; no es generación de G2).
**Sin migración, sin cambio de schema y sin asientos nuevos.**

- **Backend:** `GET /reports/purchase-imports-by-project` (`reports:view`; filtros `from?`, `to?`,
  `projectId?`, `branchId?`; respuesta `{filters, generatedAt, summary, projects[], notes[]}`).
  **Solo PDE `APPLIED`**: `DRAFT`/`CANCELLED` se cuentan en `draftsIgnored`/`cancelledIgnored` y no
  suman. `summary`: `projectCount`, `pdeCount`, `expenseTotalBase`, `capitalizedTotal`, `cogsTotal`,
  `landedInInventory`, `inventoryValue`, `revaluationDelta` (T1211), `draftsIgnored`,
  `cancelledIgnored`. Por proyecto:
  `projectId`/`projectCode`/`projectName`, `pdeCount`, `pdeCodes`, totales, `landedInInventory`,
  `inventoryValue`, `revaluationDelta` y `revaluations[]` (T1211), `items[]` (con
  `revaluationDelta`) y `pdes[]` (con `expenses[]`: cuenta, tipo, factura, reparto, importe base).
  Fechas del tenant (`from`/`to` como días `AAAA-MM-DD`); `date`/`postingDate` date-only; el
  `postingDate` usa `postingDay` (medianoche UTC exacta = día escrito; otro instante = zona del
  tenant); importes en moneda base. **T1211:** `revaluations[]` = G2 `APPLIED` del período/sucursal
  atribuidas por par (`stockRevaluationId`, `code`, `date` tenant, `reason`, artículo/almacén,
  `quantityOnHand`, `deltaValue` con signo; orden `date asc, code asc, lineNum asc, id asc`);
  `notes` = 6.
- **Definiciones publicadas (y en `notes`):** gastos = `expenseTotalBase`; capitalizado =
  `capitalizedTotal`; COGS = `cogsTotal`; **landed en existencia** = estimación por línea de costo
  `allocatedToInventory × min(1, max(0, stockPhysical) / quantity)` (redondeada por línea; 0 si
  `quantity <= 0`); **existencia valorizada** = `Stock.stockPhysical × Stock.avgCost` de los pares
  únicos `(itemId, warehouseId)` del proyecto (stock actual: puede solaparse entre proyectos; el
  `summary.inventoryValue` **deduplica** los pares). `expenseTotalBase = capitalizedTotal + cogsTotal`
  por PDE. **G2 (T1211):** `revaluationDelta` = Σ `deltaValue` de las G2 `APPLIED` del período
  filtrado por par (atribución por par; puede solaparse entre proyectos y el `summary` deduplica);
  **informativa**, no se suma a `inventoryValue` ni altera `landedInInventory`/totales; puede ser
  negativa; `inventoryValue` sigue siendo stock actual × `avgCost` actual (incluye todas las G2
  aplicadas hasta hoy, no solo las del rango) ⇒ no es `inventoryValue_antes + revaluationDelta`.
  **No hay generación automática de G2** ni imputación exacta por proyecto.
- **Frontend:** card **«Importación por Proyecto»** en **Informes** (entre Compras y Rentabilidad) →
  `/reports/purchase-imports`; filtros Desde/Hasta/Proyecto; **Generar** (no autoload); **Exportar
  CSV** `importacion-por-proyecto-AAAA-MM-DD.csv` (BOM, `;`, resumen + detalle del proyecto
  seleccionado + notas); tarjetas de resumen; tabla por proyecto con detalle seleccionable (PDEs,
  gastos, artículos/existencia); notas; aviso de borradores/anulados ignorados; estados
  loading/empty/error; todo en base «Bs» y formato es-BO. **T1211:** tarjeta «Revalorizaciones G2
  (período)» (`purchase-import-g2-card`), columna «Revaloriz. G2 (Bs)» en proyectos y artículos,
  sección «Revalorizaciones G2 del período» en el detalle (`purchase-import-g2-row`/`-empty`/`-total`;
  Código G2, Fecha, Motivo, Artículo, Almacén, Cantidad, Ajuste con signo), notas del backend y CSV
  con `revaluationDelta` + sección G2.
- **Presupuesto de bundle y E2E:** `audit:bundle:check` medía **2325,8 kB** sobre el techo 2325
  (base `d594c948`: 2318,1 → **+7,7 kB**; arranque 158,6/163 sin cambio) ⇒ se **subió el techo
  2325 → 2335 kB** con la razón en `scripts/audit-bundle-budget.mjs` y en el cuerpo del commit: es
  **producto**, no una dependencia nueva; no se recorta la feature (precedente de las subidas
  anteriores del script; ~9 kB de margen). El E2E Playwright lleva **4 `conditional-ok`** (nombre de
  cuenta ×2, almacén y total exacto en BD limpia; código, importe y factura se afirman siempre).
- **Pruebas:** backend unit `purchase-import-report.service.spec.ts` **22/22** (incluye el test 22 de
  `postingDate`/`postingDay`; `be-f4report-unit-final-20261220-1615.log`); E2E
  `purchase-import-report.e2e-spec.ts` **4/4 PASS** en el árbol final (**78,8 s**;
  `be-f4report-e2e-final-20261220-162028.log`; antes 70,2 s en `be-f4report-e2e-20261220-154546.log`
  y 66,2 s en la aislada previa `be-f4report-e2e-final-20261220-160721.log`);
  FE Karma focal **16/16** (`fe-f4-karma-3.log`), `tsc` app/spec 0, `ng build`, `ng lint` y
  `audit:ci` verdes. **Playwright F4** (`e2e/purchase-import-report-ui.spec.ts`, lane `pw-f4report`):
  **2 passed** (`auth.setup` + 1 caso; 10,9 min; `pw-f4report-ui-1.log`; `erp_test` restaurada con
  huella idéntica `326586f3efef`). La re-corrida E2E de las 15:55 falló por colisión con
  Playwright sobre `erp_test` (regla 1 de `AGENTS.md`), no por el producto. El commit FE (`45094039`)
  incluye el manifiesto `e2e/smoke-routes.manifest.json` actualizado a **332 pantallas** (no es
  cambio funcional), los 4 `conditional-ok` y el ajuste de techo de bundle 2325 → 2335 kB.
- **Cerró después:** **F3.3 (costeo por lote/serie)** en **T1210** (§13.10); F3.2 en T1209 (§13.9); F3.1
  (contabilidad visible, dims por línea, import/export CSV) quedó implementada en T1208 (§13.8);
  **T1211** cierra la **lectura F4 × G2** y el **Playwright F3.3** (§13.11). Siguen como límites
  heredados de Fases 2–3 (UOM en multi; kardex con 2 líneas del mismo artículo; D8 con otras
  recepciones del mismo artículo tras el `apply`; D7 en documentos aplicados antes del fix; legacy
  fallback de cuenta sin backfill; la FRC no aplica IVA no computable) y como **decisión contable
  pendiente** la cuenta de tránsito/clearing o provisión estimada (§13.11).

### 13.8 Estado tras la F3.1 de importación (T1208, 2026-12-20) — contabilidad visible del PDE, dimensiones por línea de gasto y CSV de tipos

Plan y detalle: [`plan-importacion-f3.md`](plan-importacion-f3.md) (backend
`2e1c0776`; frontend `25a9d850`; raíz `9b61f41`). **F3 queda
partida:** F3.1 implementada; **F3.2 (origen Factura de Compra) se implementó después en T1209**
(§13.9); **F3.3 (costeo por lote/serie) se implementó después en T1210** (§13.10). **Sin migración, sin cambio de schema,
sin cuentas ni motores nuevos.**

- **Respuesta contable:** el PDE **sí** genera asiento automático al aplicar (Dr Inventario + Dr
  COGS / Cr cuentas de gasto); el borrador no; al anular, original `CANCELLED` + espejo `REVERSAL` y
  reclasificación D8 si cambia la partición. Evidencia UAT `erp_uat2` PDE-1 → **ASI-000010**
  (Dr Inventario 45,83 USD / Dr COGS 4,17 / Cr gasto 50,00; base 318,98 + 29,02 = 348,00). La captura
  SAP del usuario es un **asiento manual** de tránsito/clearing (Dr Almacén Transitorio 190.198,23 /
  Cr Gastos de Importación 190.198,23), no el asiento automático del documento Landed Costs. SAP B1
  perpetuo: Dr Inventario / Cr cuenta de asignación; no perpetuo: sin asiento. NIC 2/IAS 2:
  capitalizar los costos de adquisición y llevar a COGS lo vendido. **Al cierre de T1208** no había
  cuenta de tránsito ni provisión; **desde T1212** el clearing es configurable (§13.12) y la
  **provisión** sigue pendiente. Comparación completa:
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.b T1208.
- **Visibilidad:** `GET /landed-costs/:id` agrega `accountingEntries[]` (aplicación + reclasificación
  D8 + reversas enlazadas por `reversalJournalEntryId`; importes siempre `number`, fechas ISO,
  orden id asc/lineNum asc; `[]` en borrador). Panel **«Asiento contable»** del PDE (borrador →
  aviso; aplicado → entradas/líneas/totales; anulado → original Anulado + reversa/reclasificación;
  «Ver asiento» → `/journal-entries/:id` solo con `journal-entries:view`; sin permiso, código sin
  enlace; degradación sin entradas).
- **Dimensiones por línea:** `project-expenses` publica `projectCode`/`dimension1..5`; el FE
  captura/edita por fila (auto-cargadas heredan; manuales vacías; selector de centro de costo si hay
  centros o texto); el payload manda siempre las seis claves con `null` explícito al borrar; el
  backend (`explicitOrInheritedText`) respeta `null`/`''` como borrado y solo hereda si la clave
  viene `undefined` (antes `??` re-heredaba). El asiento ya llevaba dims por gasto (T1204).
- **CSV de tipos:** `GET /landed-cost-types/export` (`view`; BOM UTF-8, `;`, cabecera
  `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`, CRLF, todos los estados, hasta 5000)
  y `POST /landed-cost-types/import` (`create`; body `{csv}` ≤ 200000; parser BOM/CRLF/`;` o `,`/
  comillas/alias; valida todo; atómico; upsert por `(tenantId, code)` en una sentencia `INSERT …
  ON CONFLICT DO UPDATE` que conserva `id`/`isSystem`; ACTIVE/INACTIVE; cuentas bloqueadas/inactivas
  rechazadas; máximo 1000 filas; 400 `Fila N: …` hasta 8 + «y N más»; `{created, updated, total}`).
  FE: botones **Exportar CSV** / **Importar CSV** (solo con `create`), banner resumen/errores,
  descarga `tipos-gasto-importacion.csv`.
- **Pruebas:** backend unit focal **50/50** (2 suites: `landed-costs` **37/37** + CSV **13/13**);
  E2E `landed-costs` **11/11** y `landed-cost-types-csv` **5/5**; FE Karma focal **81 SUCCESS** (form
  58 + servicio 9 + tipos 14); `tsc` app/spec, `ng lint`, prettier, `ng build` AOT y `audit:ci`
  verdes; auditorías backend verdes (derived-invariants con re-anclaje 1101→1294 y 1103→1296;
  `date-class` 1731→1733 apariciones / 1489→1491 ambiguos, 0 hallazgos, actualizado en `AGENTS.md` y
  `scripts/audit-agents-figures.declarations.json`). **Playwright T1208 — 3 passed (11,6 min; exit 0;
  `pw-f3a-20261220-run4.log`):** `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup`, `erp_test`
  restaurada con huella `8ca072b01bc3` en 227 tablas; PDE-1 `IMP-F3-627737` → dims capturadas (PATCH
  200; `accountingEntries=[]` en borrador) → aplicado → `ASI-000019` `POSTED` (transactionId 1336),
  2 líneas / 261,00 / «Cuadrado», enlace `/journal-entries/1336` con chip visible; CSV export 4
  filas, import `TIPO-F3-638598` creado y cuenta `9.9.9.999` rechazada. **Suite completa/pre-push,
  push/UAT/on-premise: root cierra.** Logs: `%TEMP%\purchase-audit-fase2\be-f3a-*`,
  `%TEMP%\purchase-audit-fase2\pw-f3a-20261220-run4.log`; `%TEMP%\fe-f3a-*`.
- **Sigue vigente:** la **provisión estimada** (decisión contable pendiente, **no implementada**;
  §13.11 y guía §7.d.6); la **cuenta de tránsito/clearing** quedó **implementada en T1212** (§13.12);
  y los límites heredados de Fases 2–3
  (UOM en multi; kardex con 2 líneas del mismo artículo; D8 con otras recepciones; D7 pre-fix; legacy
  fallback de cuenta sin backfill; la FRC no aplica IVA no computable). Límites de F3.1:
  [`plan-importacion-f3.md`](plan-importacion-f3.md) §7. **F3.3 (lote/serie) cerró en T1210**
  (§13.10); **F3.2** quedó implementada en T1209 (§13.9); la **lectura de G2 en F4** se implementó en
  T1211 (§13.11; sin generación automática de G2).

### 13.9 Estado tras la F3.2 de importación (T1209, 2026-12-20) — origen Factura de Compra directa, almacén transitorio operativo, asiento preliminar estándar y 2 vs 3 líneas

Plan y detalle: [`plan-importacion-f3.md`](plan-importacion-f3.md) §10–§14. **Backend `5da446bc`** (impl. `b5f8a7ad`, fixes `52b65539` y `5da446bc`; origin = deploy) · **frontend `a2d34c98`** · **raíz `2c3f698`** (cierre verificado en `AUDIT.md` T1209). **Migración aditiva** `20261220050000_t1209_f3_2_landed_cost_invoice_origin`
(`LandedCost.purchaseInvoiceId`, `LandedCostItem.purchaseInvoiceItemId`; recepción nullable;
136 migraciones en `erp_test`). **Sin cuentas, `EntryType`, mapeos ni permisos nuevos**; el motor
contable no cambia (mismo Dr Inventario + Dr COGS / Cr gasto; D8 al anular).

- **Origen FCP directa:** FCP `isReserve='N'`, sin recepción, `OPEN`/`CLOSED`, con líneas
  inventariables. `GET /landed-costs/invoice/:invoiceId` y
  `POST /landed-costs/from-invoice/:invoiceId`; ambos orígenes en create/update/preview/apply/cancel;
  origen inmutable y sin mezcla. `apply` actualiza `PurchaseInvoiceItem.unitCost/cost/totalCost` +
  `PurchaseInvoice.totalCost`, el movimiento de compra, `Stock.avgCost` y el kardex `LANDED_COST`
  (`purchaseInvoiceId`) **solo del almacén de la línea**; **D7** tasa histórica de la FCP para
  inventario vs tasa del PDE para el asiento; **D8** con reclasificación en moneda/tasa del PDE;
  guardas T1206 extendidas a `LandedCost.purchaseInvoiceId`; mapa `LANDED_COST ↔ FCP` por FK; F4 con
  `purchaseInvoiceId/purchaseInvoiceCode` y «Origen» en tabla/CSV.
- **Almacén transitorio operativo (aclaración del usuario):** es un **almacén** (p. ej. `ALM-02`),
  **no** una cuenta contable/*clearing*: se elige en la línea de la recepción o de la FCP; el PDE lo
  hereda por línea (sin dropdown ni override), revaloriza **solo ese almacén** y el traspaso
  posterior conserva el costo. E2E: venta 5 u @ 80 intacta; transitorio 10 u @ 100 → PDE 200 →
  **10 u @ 120**, asiento 200/200 (2 líneas); traspaso TRA-1 → venta **15 u @ 106,666667**, asiento
  1 200/1 200; PDE/asiento/kardex sin cambios. No hay cuenta de tránsito/clearing ni provisión.
- **Asiento preliminar estándar:** botón compartido «Asiento Preliminar»
  (`app-journal-entry-preview-toolbar-button`, `documentType='LANDED_COST'`) y
  `POST /journal-entries/preview` → **201**: DRAFT → `mode:'simulated'` sin `entryCode` ni
  escrituras; APPLIED → `mode:'posted'` con el `ASI-…` real; CANCELLED → `mode:'posted'` de la
  **reversa real** (no de la reclasificación D8). El panel «Asiento contable» de T1208 se mantiene.
- **2 vs 3 líneas:** `splitInventoryAndCogs` manda a Inventario la parte en existencia y a COGS la
  vendida; `_groupJournalLines` fusiona por cuenta+lado+ejes. Sin ventas → **2 líneas** (Dr
  Inventario / Cr gasto); con parte vendida → **3 líneas** (Dr Inventario + Dr COGS / Cr gasto); no
  es error ni línea de impuesto (NIC 2/IAS 2; SAP B1 perpetuo usa clearing, el nuestro acredita el
  gasto ya contabilizado). Evidencia UAT `erp_uat2` PDE-1 → **`ASI-000010`** (Inv 45,83 USD / COGS
  4,17 / Cr gasto 50,00).
- **Pruebas y cierre:** E2E post-lote **5 suites / 26 tests** (`purchase-import-invoice-origin` 4/4, `landed-costs` 11/11, `purchase-import-report` 4/4, `document-flow-graph` 4/4, `document-flow-chain` 3/3; `be-f3b-e2e-serie-2-post-lote.log`); E2E `landed-cost-preview` **5/5**; E2E `landed-cost-transit-warehouse` **1/1**; unit focal final **5 suites / 160**; unit `accounting-engine` + `journal-entries` **202/202**; FE Karma focal 4 specs / **165/165**; **pre-push backend 419 suites / 5.742 tests PASS** (`5da446bc` origin = deploy; `lint:ci` con heap 8192 MB), **pre-push FE Karma 5.633 SUCCESS** y bundle 158,6 / 2.332,6 kB (`a2d34c98` origin); **Playwright 2 passed (15,6 min; `pw-f3b-run3.log`)**; UAT migración 136 + smoke (PDE-1 preview posted `ASI-000010` 3 líneas; `GET /landed-costs/invoice/4` 200; FCP legada 400); on-prem demo **b.28** y TLS **b.29** sanos con conteos idénticos. Detalle en `AUDIT.md` T1209 y `plan-importacion-f3.md` §14.
- **Cerró en T1210:** **F3.3 (costeo por lote/serie)** — ver §13.10. **Sigue vigente:** la cuenta
  contable de tránsito/clearing y la provisión estimada (**decisión contable pendiente, no
  implementada**; §13.11 y guía §7.d.6), y los límites heredados (UOM en multi; kardex con 2 líneas
  del mismo artículo; D8 con otras recepciones; D7 pre-fix; legacy fallback de cuenta sin backfill; la
  FRC no aplica IVA no computable). Límites de F3.2: [`plan-importacion-f3.md`](plan-importacion-f3.md) §15.
  **T1211** agrega la lectura F4 × G2 y el Playwright F3.3 (§13.11); **no hay generación automática
  de G2**.

### 13.10 Estado tras la F3.3 de importación (T1210, 2026-12-21) — costeo por lote/serie del PDE y explicación 3 líneas vs SAP B1 2

Plan y detalle: [`plan-importacion-f3.md`](plan-importacion-f3.md) §17–§18. **Backend `380d5f64`** · **frontend `f24b7942`** · **raíz `948ba8c`** (hashes completos y cierre en `AUDIT.md` T1210). **Migración aditiva** `20261221010000_t1210_f3_3_landed_cost_tracking_allocations`
(`LandedCostTrackingAllocation`: id, tenantId, landedCostId, landedCostItemId, lineNum,
trackingType, batchId/batchCode, serialNumberId/serialNumberCode, quantity, allocatedAmount,
allocatedToInventory, allocatedToCogs, costBefore, costAfter, createdAt; FKs cascade a PDE/línea;
sin FK a Batch/Serial; **137 migraciones** en `erp_test`). **Sin cuentas, `EntryType`, mapeos ni
permisos nuevos**; el asiento conserva sus cuentas y ejes.

- **Motor único `planLandedCostTracking`** (`landed-cost-tracking.util.ts`; solo lectura): agrupa por
  `itemId:warehouseId`; el grupo es trazable solo si **todas** sus líneas lo son y todos sus
  lotes/series se resuelven; si no, **fallback del grupo entero** al reparto agregado
  (`splitInventoryAndCogs` + `syncBatchCostsOnRevaluation` si `batchCostingEnabled`), sin
  allocations. Asignaciones: `trackingAssignments` (`[{batchId?, serialNumberId?, quantity}]`) o
  legado `batchId`/`serialNumberId`; prorrateo del importe por cantidad con mayor residuo.
  **LOT:** `splitInventoryAndCogs(asignadoLote, recibidoLote, StockBatch.stockPhysical)` →
  `invLot`/`cogsLot`; `avgAfter = revalueAverageCost(avgBefore, onHand, invLot)` y se actualiza
  **solo ese lote** si `batchCostingEnabled` y `onHand > 0` (con flag `false` reparte igual sin
  tocar `avgCost`). **SERIAL:** `AVAILABLE`→Inventario, `SOLD`→COGS, otro estado → fallback;
  `purchaseCostAfter = round6((purchaseCostBefore ?? unitCostBefore) + asignado)` en todas las
  series del PDE. Grupo trazable: `inventory`/`cogs` = Σ allocations; `Stock.avgCost =
  revalueAverageCost(avgAntes, stockFísicoTotal, inventory)`; **no** `syncBatchCostsOnRevaluation`;
  `LandedCostItem.batchId` si un único lote.
- **Kardex y asiento:** un `StockMovement LANDED_COST` cantidad 0 **por allocation** (batchId o
  serialNumberId, `unitCost = costAfter`, `landedCostId`, `purchaseInvoiceId`/`purchaseReceiptId`)
  en lugar del movimiento de grupo; asiento con las mismas cuentas/ejes (Dr Inventario + Dr COGS /
  Cr gasto) y `capitalizedTotal`/`cogsTotal` = Σ; `_groupJournalLines` fusiona por cuenta+ejes, así
  que el número de líneas no crece con los lotes. **Preview** DRAFT con el mismo plan y paridad 1:1
  con `apply`.
- **Cancel/D8:** revierte por allocation (LOT: `reverseInv = splitInventoryAndCogs(allocatedLot,
  recibidoLot, onHandNow).inventory`, `StockBatch.avgCost` restaurado con clamp ≥0; SERIAL:
  `AVAILABLE`→Inv, `SOLD`/otro→COGS, `purchaseCost = costBefore` snapshot; grupo: `Stock.avgCost`
  restaurado); **D8** `lineDelta = reverseCogsByLine − allocatedToCogs` por línea; kardex inverso
  por allocation; **las allocations no se borran** (traza histórica visible en el PDE anulado).
- **API/UI:** `GET /landed-costs/:id` → `items[].trackingAllocations[]` (siempre array; `[]` sin
  traza) `{id, trackingType, batchId, batchCode, serialNumberId, serialNumberCode, quantity,
  allocatedAmount, allocatedToInventory, allocatedToCogs, costBefore, costAfter}`; `findAll` sin
  cambio. Panel **«Costeo por lote / serie»** en la pestaña **Detalle** (solo lectura;
  `pde-tracking-allocations`, filas `pde-tracking-row`, `pde-tracking-kind`, `pde-tracking-code`,
  `pde-tracking-cost-before/after`; columnas Ítem/línea, Lote/Serie, Cantidad, Asignado,
  Inventario, COGS, Costo antes→después); visible solo si hay allocations.
- **Explicación contable (pedido del usuario):** `ACCOUNTING_ENTRIES_GUIDE.md` **§7.c** y
  §12.5 de [`plan-importacion-f3.md`](plan-importacion-f3.md): el asiento de 3 líneas de
  `ASI-000010` (TC **6,96**) es la partición NIC 2 Inventario/COGS (ART-00001 con 1 de 10 vendida →
  37,50 USD Inv / 4,17 USD COGS; ART-00002 → 8,33 USD Inv; fusión → 45,83 USD / 318,98 Bs Inv;
  COGS 29,02 Bs; Cr gasto 348,00 Bs); SAP B1 perpetuo muestra 2 líneas porque debita Inventario y
  acredita la **cuenta de asignación** (*clearing*), sin partir COGS, y si ya se vendió se apoya en
  **Inventory Revaluation**; **aplicar antes de vender/traspasar** → 2 líneas en ambos.
- **Pruebas:** E2E `landed-cost-lot-serial` **7/7** (120,6 s); regresiones **5 suites / 29 tests**
  (211,2 s); E2E `landed-cost-preview-tracking` **3/3** (70,0 s); unit helper **19/19**,
  `landed-costs.service.spec` **50/50**, preview util **7/7**, engine `LANDED_COST` **11/11**; FE
  Karma focal **172/172 SUCCESS** (165 + 7); `tsc`/eslint/prettier/`audit:ci`/`ng build` AOT
  verdes. **Pre-push completo:** backend 421 suites / 5.770 tests; FE Karma 5.640 SUCCESS y bundle 158,6 / 2.333,6 kB. **UAT:** migración 137 + smoke (PDE-1 `trackingAllocations=[]`, preview posted `ASI-000010`). **On-prem:** demo b.30 y TLS b.31 sanos con conteos idénticos. **Playwright F3.3 no se corrió** (UI por Karma 172/172 + build AOT).
- **Límites de F3.3:** sin traza válida no hay allocations (fallback del grupo entero); sin
  backfill de PDE históricos ni override manual del reparto; sin recálculo de devoluciones/NC;
  allocations no borradas; sin cuenta de tránsito/clearing ni provisión (**decisión contable
  pendiente**, no un bug; §13.11); **sin generación automática de G2**; la **lectura** de G2 en F4 y
  el **Playwright F3.3** se agregaron en T1211 (§13.11; **4 passed (7,9 min; exit 0)**, log
  `pw-f33-run1.log`). Detalle:
  [`plan-importacion-f3.md`](plan-importacion-f3.md) §17.12.

### 13.11 Estado tras T1211 (2026-12-21) — lectura F4 × G2, Playwright F3.3 y decisión contable pendiente

Plan y detalle: [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) **§9** y
[`plan-importacion-f3.md`](plan-importacion-f3.md) **§19**; contabilidad:
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.d**. **Backend
`47fb44a5`** · **frontend `2fbcbef5`** · **raíz `c9e19e4`**; **cierre verificado (root):** pre-push BE 421 suites / 5.775 tests PASS (141,11 s), pre-push FE Karma 5.644 y bundle 158,6 / 2.334,5 kB; UAT sin migración nueva + smoke (`revaluationDelta` 0, `revaluations` [], `notes` 6, totales PDE intactos); on-prem demo b.32/TLS b.33; `ci:local` 13/13. **Playwright
F3.3: 4 passed (7,9 min; exit 0; `pw-f33-run1.log`)**. **Sin migración, sin cambio de schema y sin
cambios contables.**

- **F4 × G2 — enganche de LECTURA (no generación de G2).** `GET /reports/purchase-imports-by-project`
  agrega `summary.revaluationDelta` (Σ por par único, dedupe como `inventoryValue`),
  `projects[].revaluationDelta`, `projects[].revaluations[]` (`PurchaseImportRevaluationRow[]`;
  `date` `AAAA-MM-DD` tenant, orden `date asc, code asc, lineNum asc, id asc`, `[]` si no hay),
  `projects[].items[].revaluationDelta` y una **sexta nota** en `notes` (la 4.ª ya no dice «No
  incluye enganche con G2»). Se leen las **`StockRevaluation` `APPLIED`** cuyo `StockRevaluation.date`
  cae en el rango `from/to` (días tenant) y, si se filtra `branchId`, de esa sucursal (sin filtro,
  todas); `CANCELLED` excluidas; atribución **por par `(itemId, warehouseId)`** porque G2 no tiene
  proyecto (`projectId` no filtra G2); una consulta `stockRevaluationItem.findMany` sin N+1 y sin
  `take` (declarada `// collection-caps-ok:`), sin consulta si no hay pares. **`revaluationDelta` es
  informativa y NO se suma a `inventoryValue`** (que sigue siendo `stockPhysical × avgCost` actual,
  ya refleja G2 y todas las revalorizaciones aplicadas hasta hoy), ni altera `landedInInventory`,
  `expenseTotalBase`, `capitalizedTotal` ni `cogsTotal`; puede ser negativa; los pares compartidos se
  repiten en filas de proyecto y el resumen los deduplica. **No es revalorización, no genera asientos
  y no es una conciliación histórica**; **no hay generación automática de G2 desde el PDE**.
- **UI/CSV:** tarjeta **«Revalorizaciones G2 (período)»** (`purchase-import-g2-card`, importe con
  signo: `+`, `-`, `0,00`), columna **«Revaloriz. G2 (Bs)»** en proyectos y artículos
  (`purchase-import-item-g2`), sección **«Revalorizaciones G2 del período»** en el detalle
  (`purchase-import-g2-title`/`-table`/`-row`/`-empty`/`-total`; Código G2, Fecha, Motivo, Artículo,
  Almacén, Cantidad, Ajuste con signo), notas del backend (6) y CSV con `revaluationDelta` en
  resumen/TOTAL/proyectos/artículos + sección G2 y tercera línea de advertencia.
- **Pruebas (árbol de trabajo; finales):** unit BE **28/28** (23 previos + 5 G2; 4,962 s;
  `be-f4g2-unit-final.log`); E2E nuevo `purchase-import-report-g2.e2e-spec.ts` **2/2 PASS** (suite
  42,805 s; jest 44,232 s; `be-f4g2-e2e-g2-final.log`); regresión
  `purchase-import-report.e2e-spec.ts` **4/4 PASS** (suite 47,671 s; jest 49,545 s;
  `be-f4g2-e2e-regresion-final.log`); Karma FE **21/21 SUCCESS**
  (`%TEMP%\fe-f4g2-karma-focal.log`); `tsc`/eslint/prettier/`audit:ci` FE y `ng build` AOT OK
  (61,851 s); `nest build`/`typecheck:all`/`lint:ci` BE OK (0/0, 158 s). Detalle en plan F4 §4.5/§9.5.
- **Playwright F3.3 (T1211):** spec nuevo `erp-frontend/e2e/landed-cost-f33-ui.spec.ts` con **3
  casos** chromium en la pestaña **Detalle**: **LOT** (A 4 u/B 6 u @100, 1 u de A vendida; gasto 200
  → A 3 u @120 Inv 60/COGS 20, B 6 u @120 Inv 120; asiento 180/20/200; borrador sin panel; aplicado
  con 2 filas `LOT` y costo 100→120), **SERIAL** (3 series @200 con S3 vendida; gasto 90 → costo 230;
  Inv 60/COGS 30; 3 filas `SERIAL`, costo —→230) y control negativo **NONE** (2 u @50, gasto 20;
  `trackingAllocations=[]`; sin panel ni encabezado «Costeo por lote / serie»; asiento Dr Inv 20 / Cr
  gasto 20). **Resultado (`pw-f33-run1.log`): 4 passed (7,9 min; exit 0)** — `auth.setup` + 3 casos;
  `erp_test` restaurada con huella `e32ebda2004d` en 228 tablas; puertos libres; proyecto
  `IMP-F33-MXX4EXU44Z3`, LOT `ART-00105` (asiento `ASI-000028` 180/20/200), SERIAL `ART-00106`
  (`ASI-000025` 60/30/90) y NONE `ART-00107` (`ASI-000027` 20/20). El spec entra en el commit FE de
  T1211 **`fcf7af29`**. Es el Playwright que T1210 dejó declarado como «no se corrió».
- **Decisión contable — estado tras T1212 (2026-12-21):** (1) **clearing estilo SAP B1** quedó
  **implementado en T1212** (§13.12; plan F3 §20; contabilidad §7.e): `LandedCostType.clearingAccountId`
  opcional (ASSET/LIABILITY); FCP/FRC de servicio **Dr clearing**, PDE **Cr clearing**, NC de
  servicio **clearing** (la devolución es logística y no rutea); sin configurar (`null`) el comportamiento actual. (2) **provisión
  estimada** sigue **no implementada** (decisión del usuario, no un bug): exigiría capturar la
  estimación al recibir/devengar (Dr Inventario / Cr provisión) y ajustar contra la factura
  real/PDE (reversa/ajuste), con política de estimación y diferencias; hoy no hay campo ni proceso.
  (3) El **circuito sin clearing** (capitalizar el gasto real al aplicar el PDE, split
  Inventario/COGS y F3.3 lote/serie; explicación 3 vs 2 líneas) es **válido y consistente** y sigue
  siendo el default; el «almacén transitorio» es operativo, no cuenta. Detalle:
  `ACCOUNTING_ENTRIES_GUIDE.md` **§7.d.6** y **§7.e.5**; `plan-importacion-f3.md` **§19.3** y **§20**.

### 13.12 Estado tras T1212 (2026-12-21) — cuenta de tránsito/clearing configurable por tipo de gasto

Plan y detalle: [`plan-importacion-f3.md`](plan-importacion-f3.md) **§20**; contabilidad:
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.e**; parametrización:
[`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) **§2.5/§9/§10**;
manual: [`07-compras.md`](../user-manual/07-compras.md) §9.6. **Backend `1c543b0f`** ·
**frontend `d4a6fabf`** · **raíz `9c46e60`**; **cierre verificado (root):**
pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin).

- **Decisión y alcance.** T1212 implementa la **cuenta de tránsito/clearing** por tipo de gasto
  (modelo SAP B1 *Landed Costs Allocation Account*; D365 *Clearing account per cost type*) como
  primer paso de parametrización contable. **Opt-in**: `LandedCostType.clearingAccountId` nace `null`;
  sin configurar, todo queda como antes (FCP Dr gasto · PDE Cr gasto). **No** implementa provisión
  estimada (devengo/variación), G2 automática, reporte de saldo de clearing (C7/E17) ni los huecos
  E1–E4/E6–E15 de parametrización (T1212 no los toca; **T1213 resuelve E1/E2/E4**, **T1214**
  **E3/E9** y **T1215** **E6–E8/E10–E16** + el **informe de saldo de clearing E17/C7**:
  [`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md) §7–§8;
  `matriz-flujos.md` §7.12). La **provisión estimada sigue NO implementada** (decisión del usuario;
  diseño propuesto en el plan §9).
- **Schema/migración.** `LandedCostType.clearingAccountId Int?` + `clearingAccount Account?`
  (`ON DELETE SET NULL`), inversa en `Account`, índice `(tenantId, clearingAccountId)`; migración
  aditiva e idempotente `20261221100000_t1212_landed_cost_clearing_account`; **sin default, seed ni
  backfill**; **1 migración nueva** en `erp_test` (total esperado **138** = 137 + 1; a verificar por el root al cierre). Sin
  cuentas, `EntryType`, mapeos ni permisos nuevos.
- **Modelo contable.** Motor único `src/common/landed-cost-clearing.util.ts`. Con clearing en un tipo
  **ACTIVE**: (a) **FCP/FRC de servicio** cuya cuenta de gasto (capturada o determinada) es la del
  tipo → **Dr clearing** (IVA/CxP/descuento/retención/FX iguales; importe igual); (b) **PDE** →
  **Dr Inventario + Dr COGS / Cr clearing** (mismas 2/3 líneas, F3.3 y D8 intactos); (c) **NC de
  servicio** sin retorno de stock → **Cr clearing** (si la línea no capturó `acctCode`, espeja el
  **débito POSTED** de la FCP de origen: C1); (d) **devolución de compra**: el servicio fija
  `financialReversal=false` (es logística; la reversa financiera es la **NC**) → **no rutea** en la
  práctica; la rama financiera del builder (no usada por el servicio) rutea por
  `acctCode`/determinación y no tiene fallback por asiento POSTED si no hay `acctCode`; (e) **ND de
  compra** (sin líneas) **no rutea**; (f) **mercadería**
  nunca se rutea. El cleaning queda **cero** tras aplicar: débito FCP − crédito PDE.
- **Histórico/config.** El PDE y la NC leen la **cuenta realmente debitada por el asiento POSTED** de
  la línea trazada (`purchaseInvoiceItemId`), no la configuración actual: FCP histórica que debitó
  gasto → PDE acredita gasto; tipo inactivo o clearing cambiado/quitado tras postear → PDE/NC
  espejan el débito real (C2); ambigüedad (CSV/legado) → no rutea.
- **API/maestro.** `GET list/findOne` con `clearingAccountId` + `clearingAccount {id, code, name}`;
  `POST/PATCH` con `clearingAccountId?: number | null` (`null` limpia; ausente no toca). Validaciones
  400: existe/tenant/activa/no bloqueada/de detalle; **distinta de `accountId`**; naturaleza
  **ASSET/LIABILITY** del clearing y **EXPENSE/COST** de la cuenta de gasto (C3/E5); dos tipos ACTIVE
  con la misma cuenta de gasto y clearing distinto (o uno sin clearing) → 400. CSV: sin cabecera
  nueva; conserva el clearing en el upsert; nuevos `null`; **sí** valida EXPENSE/COST de la cuenta
  de gasto; **no revalida ambigüedad** (C6).
- **UI.** `/landed-cost-types`: campo **«Cuenta de tránsito / clearing (opcional)»**
  (`data-testid="landed-cost-type-clearing-account"`, placeholder «Sin cuenta de tránsito
  (comportamiento actual)», «Quitar selección» → `null`, ayuda `landed-cost-type-clearing-hint`),
  validación cruzada **misma cuenta** (`sameAsExpenseAccount`, bloquea guardar), payload siempre con
  la clave (`number`/`null`); columna **«Cuenta de tránsito / clearing»** en el listado y banner
  actualizado.
- **Preview/cancel/F4.** Preview DRAFT/APPLIED/CANCELLED usa `expense.accountId` persistido →
  **preview = apply**; reversa espeja (PDE anulado debita clearing; FCP anulada acredita clearing);
  guardas de anulación FCP/NC con PDE aplicado siguen. F4 muestra la cuenta realmente acreditada
  (clearing) en `expenses[].accountId/accountCode/accountName`; `project-expenses` con
  `accountSource: 'JOURNAL'`; contrato e importes sin cambios. **C8:** el preview de una NC en
  borrador no transporta `purchaseInvoiceId` → no aplica el fallback por débito POSTED de una línea
  de servicio con `itemId` y sin `acctCode` (la NC aplicada sí).
- **Pruebas/gates.** **Backend (árbol de trabajo; logs `%TEMP%\purchase-audit-fase2\be-clearing-*`):** unit **5 suites / 313 tests PASS** (`be-clearing-unit-final.log`): `landed-cost-clearing.util.spec.ts` (22 casos; incluye C5 por `baseLineId`), `purchases.journal-builder.spec.ts` (FCP/NC/devolución), `landed-cost-types.service.spec.ts` (maestro, validaciones, ambigüedad, CSV), `landed-costs.service.spec.ts` (8 casos T1212 de create/from-invoice) y `accounting-engine.service.spec.ts`. **E2E nuevo** `test/landed-cost-clearing.e2e-spec.ts` **8/8 PASS** (suite 116,164 s; `be-clearing-e2e-new-3.log`): contrato del maestro (GET/POST/PATCH/null), validaciones 400 (misma cuenta, inexistente/bloqueada/inactiva/agrupadora/naturaleza), ambigüedad entre tipos ACTIVE, FCP de gasto → Dr clearing · PDE DRAFT/APPLIED → Cr clearing · clearing neto 0 · cuenta de gasto sin movimiento · anular revierte (la reversa debita clearing), NC → Cr clearing, control sin clearing (Dr gasto/Cr gasto), histórico (FCP previa en gasto → PDE en gasto) y cambio posterior (quitar clearing/borrar tipo → el PDE acredita el débito real). **Regresiones E2E en serie:** **7 suites / 38 tests PASS** (508,764 s; `be-clearing-e2e-reg1.log`: `landed-cost-lot-serial` 7/7, `purchase-import-invoice-origin` 4/4, `purchase-import-report` 4/4, `landed-cost-types-csv` 5/5, `purchase-import-report-g2` 2/2, `landed-costs` 11/11, `landed-cost-preview` 5/5), y **3 suites / 30 tests PASS** (219,108 s; `be-clearing-e2e-reg2.log`: `purchase-flow`, `returns-and-credit-notes`, `service-credit-note-purchase`). **Gates BE:** `npm run build` **EXIT 0** (logs `be-clearing-gates-*`); `typecheck:all` **EXIT 0**; `lint:ci` **EXIT 0** y `eslint` focal **EXIT 0** (`be-clearing-gates-lint.log`); `audit:collection-caps` 0 (`produccionSinCota=0`, `visible=0`, `lookup=0`, `agregado=0`), `census:bulk` 282 sitios / 0 movibles, `census:inmemory` 107 → 109 sitios / 0 movibles, `audit:money` 0, `audit:non-null` 1093, `audit:explicit-any` 1, `audit:suppressions` 0 (`conRegla=35`), `audit:spec-clock` 0, `audit:branch-required` 0, `audit:single-engine` 0, `audit:fixtures` 0; `audit:derived-invariants` **VERDE** tras re-anclar `totalAllocated`/`totalExpenses` en `scripts/derived-invariants.declarations.json` (líneas 2053/2051; fichero restaurado a UTF-8, diff de 2 líneas) y re-ejecutado (OK — sin regresiones, diana=82 sinDeclarar=0). `prettier --check` de los 13 TS tocados **EXIT 0** (log `be-clearing-gates-*`; `schema.prisma` no lo formatea prettier).. **FE:** Karma focal **24/24 SUCCESS** (9 form + 15 listado),
  `tsc`/eslint/prettier/`audit:ci`/`ng build` AOT verdes (`%TEMP%\fe-clearing-*`). **Cierre (root):** pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin).
- **Límites.** Provisión estimada pendiente; ND compra no rutea; devolución no rutea (logística;
  la rama financiera del builder no tiene fallback por asiento si no hay `acctCode`); preview de NC
  en borrador sin fallback por débito POSTED (C8); CSV no revalida ambigüedad (C6); FRC final
  resuelta por `baseLineId` (C5);
  sin reporte de clearing al cerrar T1212 (C7/E17) — **T1215 lo agrega** (`GET
  /reports/landed-cost-clearing` + `/reports/landed-cost-clearing` + CSV; `ACCOUNTING_ENTRIES_GUIDE.md`
  §7.h); un clearing por tipo (sin *Customs Group*); opt-in; no se
  reescriben históricos. Detalle y estado E1–E17/C1–C7: `guia-parametrizacion-cuentas.md` §10;
  **T1213** (E1/E2/E4), **T1214** (E3/E9) y **T1215** (E6–E8/E10–E16 + informe):
  [`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md) §7–§8.

> **Continúa en** [`plan-parametrizacion-contable.md`](plan-parametrizacion-contable.md)
> (T1213–T1216, 2026-12-21): E1/E2/E4 (T1213), E3/E9 (T1214) y E6–E8/E10–E16 + informe de saldo
> de clearing E17/C7 (T1215) resueltos; **T1216 implementa la provisión estimada** en su primera
> versión (captura en la recepción, PDE estimado/final, anulación, reporte de provisiones; sin
> `varianceAccountId`, plantillas/PO, FCP directa estimada ni G2 automática): plan **§10**, guía
> contable **§7.i**, `matriz-flujos.md` **§7.13**, `AUDIT.md` **T1216**.
