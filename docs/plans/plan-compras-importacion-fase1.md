# Plan — Fase 1 de corrección del flujo de compras / importación (T1204)

> **Estado: Fase 1 IMPLEMENTADA en el árbol de trabajo (2026-12-20)** — precio y costo correctos en
> la cadena OC → FRC → Recepción y OC → Recepción → FRC, guardas de cantidades/estado de la OC,
> diferencia de precio y diferencia de cambio en FRC desde recepción, diferencia de cambio en la
> recepción desde FRC a tasa distinta, Precio de Entrega balanceado con TC ≠ 1, proyecto/dimensiones
> en los asientos de Recepción y Precio de Entrega, anti-duplicado real de gastos y filtro de líneas
> inventariables, y la UI que faltaba (Confirmar FRC en borrador; «Copiar a → Precio de Entrega»
> desde recepción nacida de FRC; gastos del proyecto sin doble conversión). Playwright UI lo ejecutó
> el root (nuevo spec 2/2; ver §7.4). El root cierra commits, ledger, figuras y push (los SHA se
> registran en `AUDIT.md`, no aquí).
> **Base de la auditoría:** backend `6768cf72`, frontend `9bd7f0d1`, raíz `6e19255` (2026-12-19,
> árboles limpios). La medición de esta Fase 1 es sobre el árbol de trabajo posterior.
> **Relacionado:** [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) (G1/PDE, estado tras
> T1204), [`matriz-flujos.md`](matriz-flujos.md) (flujos A/B, vínculos y contadores),
> [`07-compras.md`](../user-manual/07-compras.md) (procedimiento de usuario),
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) (asientos),
> [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) (flujos de compra),
> [`guia-dimensiones-automaticas.md`](../guides/guia-dimensiones-automaticas.md) (herencia de
> proyecto/dimensiones en PDE y recepción).
>
> **Origen — pedido del usuario (2026-12-19):** «validar el flujo de importación y el Precio de
> Entrega» (dos circuitos: **OC → FRC → Recepción** y **OC → Recepción → FRC**, más la compra local
> FCP directa y el Precio de Entrega encadenado). Tras la auditoría y las decisiones de producto
> propuestas, el usuario respondió: **«vamos con tu recomendación»** (2026-12-19). Este plan es la
> **Fase 1** (bloqueantes de importación / costo); la **Fase 2** queda listada en §8.

---

## 0. Resumen para decidir (leer primero)

**Lo que estaba roto y se midió (auditoría, 2026-12-19):** el flujo de importación no era usable para
costeo real — la FRC vinculada nacía en borrador y **no se podía confirmar desde la pantalla**; la
recepción nacida de FRC **no ofrecía Precio de Entrega**; los gastos del proyecto en USD se
**convertían dos veces** (300 Bs → 2 088 Bs); el asiento del PDE **no cuadraba** con TC ≠ 1 y ≥ 2
líneas; la FRC desde recepción dejaba **GRIR residual** y no reconocía **variación de precio** ni
**diferencia de cambio**; las recepciones desde FRC **no movían los contadores de la OC** (o los
movían dos veces) y una **segunda recepción multi** duplicaba stock; el PDE **no tenía anti-duplicado
real**, ofrecía la **mercancía de la FRC** como gasto y **perdía proyecto y dimensiones** en el
asiento; la edición de precio/costo en DRAFT dejaba **GL ≠ kardex**.

**Lo que quedó hecho (Fase 1):**

| # | Corrección | Evidencia principal |
|---|---|---|
| 1 | **FRC DRAFT** creada desde OC/Recepción/Cotización: botón **Confirmar** (permiso `purchase-invoices:confirm`), banner de borrador, sin «Anular/Copiar a» en borrador; el listado marca `DRAFT` y permite Editar | `purchase-reserve-invoices-form.component.{ts,html}`; `purchase-reserve-invoices.service.ts:447` |
| 2 | **Precio editable** en FCP/FRC DRAFT (y OPEN no contabilizado): `items[].price` se honra al crear desde la orden y en el `PATCH`; al editar se recalculan `cost`/`totalCost`/`totalCost` de cabecera | `purchase-invoices.service.ts:1853-1862, 5847, 5918-6010, 6097-6105` |
| 3 | **Costo coherente por origen**: FCP directa/FRC desde orden → costo capitalizable (`GL = kardex`); FRC desde recepción → **conserva el costo de la recepción** (`unitario × qty`) al crear (`createFromReceipt`) y al editar; el neto distinto va a `PRICE_VARIANCE` | `purchase-invoices.service.ts:2814-2830, 5920-5970` |
| 4 | **FRC desde recepción** (B): GRIR por **costo recibido prorrateado**; `PRICE_VARIANCE` por descuento/cantidad/precio (débito o crédito); **diferencia de cambio** por tasa recepción vs factura; GRIR 0 en base | `purchases.journal-builder.ts:252-388, 694-735`; E2E B1/B2/B3/FX |
| 5 | **Recepción desde FRC** (A): contadores de la OC (`receivedQty`, `openQty = quantity − max(recibido, facturado)`), herencia de `orderItemId`/`purchaseOrderId`/`projectId`, sin doble decremento; 2.ª multi rechazada; `from-multi-order` bloquea con FRC de avance; recepción exige FRC **emitida** (no DRAFT) | `purchase-receipts.service.ts:1596-1612, 1874, 2015-2046, 2382, 2569-2586, 4160-4182, 4412-4437, 5205-5218, 5254-5310, 5759-5780` |
| 6 | **FX flujo A** (recepción desde FRC a tasa distinta): INVENTORY a tasa de la recepción, ALLOCATION a la **tasa histórica de la FRC**, diferencia a `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (línea solo local); sin línea FX si la tasa es igual | `purchases.journal-builder.ts:844-1064`; `purchase-receipts.service.ts:2846-2918, 4994-5020, 5867-5869`; unitarios T1204 |
| 7 | **Precio de Entrega**: «Cargar gastos del proyecto» **excluye líneas inventariables** y facturas sin gasto; **anti-duplicado real** de línea trazada en `create`/`update`/`apply` (400; también dentro del payload; rechaza factura anulada y de otro proyecto); `projectCode` resuelto desde `projectId` y llevado al asiento (proyecto heredado a todas las líneas); dims del gasto trazado desde `PurchaseInvoiceItem` y del COGS desde `PurchaseReceiptItem`; asiento **balanceado con TC ≠ 1 y ≥ 2 líneas** (mayor residuo + `debitLocal`/`creditLocal`); `PurchaseReceipt.totalCost` sincronizado tras apply/cancel | `landed-costs.service.ts:321-333, 476-495, 623-685, 961-979, 1240-1315, 1449-1458, 1750-1845, 1916-1932, 1958-2079`; `landed-cost.journal-builder.ts:88-265`; `accounting-engine.service.ts:460-476, 523-532, 598-606` |
| 8 | **UI**: Confirmar FRC; recepción nacida de FRC con **«Copiar a → Precio de Entrega»** habilitado (FRC/FCP deshabilitadas con motivo); gastos del proyecto en **su moneda** con `amount`/`amountBase`/`currency` y totales en moneda base; columna Moneda y etiqueta del selector; resumen con `baseCurrencySymbol` (`BOB → Bs`, resto su código) | `purchase-receipts-form.component.ts:519-608`; `landed-costs-form.component.ts:454-508, 667-730, 866-892, 1015-1058, 1246-1257`; `landed-costs-form.component.html:195/:204/:331/:458` |
| 9 | **Mapeos** `EXCHANGE_GAIN` / `EXCHANGE_LOSS` / `EXCHANGE_DIFFERENCE` para `PURCHASE_INVOICE` y `PURCHASE_RECEIPT`: defaults + migración de backfill idempotente (respeta Ajustes heredados; solo si el plan tiene las cuentas 4.2.1.01.007 / 6.2.1.01.009) | `account-mappings.util.ts:118-170`; migración `20261220010000_t1204_exchange_mappings_purchase/migration.sql` |
| 10 | **Pruebas**: E2E nuevo de la cadena real (`test/purchase-import-fase1.e2e-spec.ts`), unitarios de builder/engine/PDE, Karma focalizada (168/168) y regresiones de compras | §7 |

**Lo que NO entra (Fase 2, §8):** anulación del PDE con stock vendido; TC recepción vs TC PDE al
aplicar/anular; kardex con dos líneas del mismo artículo (`unitCostAfter`); `entersPurchaseBooks=false`
IVA capitalizado vs kardex; bypass de T865 por `/purchase-invoices/manual` con línea de recepción;
defaults `isReserve` inconsistentes (cotización/multi-pedido); UOM en multi; facturas DRAFT como
candidatas en `project-expenses`; informe «Importación por proyecto» (F4) y origen Factura de Compra /
dims por línea (F3); el rojo preexistente de `audit:money` en POS (2 R1, ajeno).

> **Estado tras la Fase 2 (T1205, 2026-12-20):** la
> [`Fase 2`](plan-compras-importacion-fase2.md) resolvió la anulación con stock vendido (D8), el TC de
> la recepción (D7), el IVA no computable en `cost`/kardex, el bypass de T865 en `/manual`, los
> defaults `isReserve` y las facturas DRAFT en `project-expenses` (solo OPEN/CLOSED), y añadió el
> mapa de trazabilidad del PDE y la auto-carga de gastos por Proyecto. Siguen abiertos: UOM en multi,
> kardex con 2 líneas, guardas de estado PDE vs recepción/FRC/NC, F3, F4 y el rojo ajeno de
> `audit:money` FE. El detalle está en §8 (anotado por ítem).

---

## 1. Auditoría que lo originó (2026-12-19)

**Método:** tres lanes de lectura de código **read-only** (T1201/T1202/T1203) y una **sonda E2E real**
sobre `erp_test` con 5 casos (A–E), ejecutada con
`npm run test:e2e -- test/zz-purchase-import-audit.e2e-spec.ts` y retirada del repo. Informe
consolidado: `%TEMP%\purchase-audit\INFORME-VALIDACION-COMPRAS-IMPORTACION.md`.

**Evidencia de la auditoría** (en `%TEMP%\purchase-audit\`):

- `import-flow.md` — T1201: vínculos, contadores, proyecto, precio/costo, asientos y `PRICE_VARIANCE`
  de los flujos A/B; 12 hipótesis (E1–E10) con payloads.
- `landed-cost.md` — T1202: Precio de Entrega (origen, gastos del proyecto, reparto, costos,
  asientos, anti-duplicado); defectos D1–D12 y experimentos E1–E13.
- `local-and-coverage.md` — T1203: FCP local/directa, diferencias de precio y cobertura de pruebas.
- `probe1.log` (casos A–E) y `probe2.log` (D con dimensión y doble PDE) — medición real.
- `zz-purchase-import-audit.e2e-spec.ts` — sonda de 5 casos (pasa en la base auditada).

### 1.1 Defectos medidos (estado «antes»)

| ID | Defecto | Medición / evidencia (antes) |
|---|---|---|
| **P0-1** | La FRC creada desde OC/Recepción/Cotización nace `DRAFT` y **no se puede confirmar desde la pantalla** | El único camino que contabiliza es `POST /purchase-invoices/:id/confirm`; el formulario de FRC no tenía botón Confirmar ni método `confirm`; un DRAFT cargado quedaba `canEdit=false`; la recepción desde FRC DRAFT podía pasar por API sin tránsito debitado |
| **P0-2** | En la recepción nacida de FRC **desaparece todo «Copiar a»**, incluido **Precio de Entrega** | `canCopyTo = … && !esRecepcionDeFrc` (`purchase-receipts-form.component.ts:519-532`); el menú entero se pinta bajo `@if (canCopyTo)`; el backend sí lo permitía |
| **P0-3** | «Cargar gastos del proyecto» en moneda extranjera: **doble conversión** | Recepción USD TC 6,96 + gasto del proyecto BOB 300 → se mandaba `amount = amountBase = 300` con `currency = USD` y sin `amountBase` → backend `300 × 6,96 = 2 088`; la cuenta de gasto quedaba acreedora por 2 088 (cuando la factura debitó 300) e inventario inflado |
| **P0-4** | Asiento del PDE **desbalanceado** con TC ≠ 1 y ≥ 2 líneas → 500, rollback | 100 BOB @ 6,96 repartidos 50/50: débitos 7,18 + 7,18 = **14,36** contra crédito **14,37**; la simulación del lane daba ~50,7 % de casos aleatorios y ~21 % en muestra realista USD; cuando cuadraba, la base derivaba ±0,02 |
| **P0-5** | FRC desde recepción con neto ≠ costo recibido: **GRIR residual y sin `PRICE_VARIANCE`** (y FX residual) | Sonda E (`probe1.log`): recepción 10 × 100 → GRIR Cr 1 000; FRC desde recepción con descuento 10 % → neto 900, IVA 117, CxP 1 017; asiento Dr GRIR **900** + Dr IVA 117 / Cr CxP 1 017 ⇒ **GRIR Cr 100**, `PRICE_VARIANCE` 0. Causa: `fromReceipt` exigía `!isReserveDoc`. FX: con tasas distintas (6,96 → 7,25) quedaban 145 BOB residuales en GRIR (B) o ALLOCATION (A) |
| **P0-5b** | Editar precio/cantidad/descuento de una FCP/FRC DRAFT **no recalcula `cost`/`totalCost`** | El PATCH actualizaba `priceNet`/`lineSubtotal` y totales, pero no `cost`/`totalCost`: la recepción costeaba con el costo viejo (ALLOCATION residual) y el kardex/GL de la FCP directa quedaban desalineados (`GL ≠ kardex`). En la sonda: PATCH con `price:120` + descuento 10 % dejaba `price=100` (el precio se ignoraba en vinculados) |
| **P0-6** | Contadores de la OC y **doble recepción** | (a) Recepción **manual** desde FRC no escribía `orderItemId`/`purchaseOrderId`: OC con `receivedQty=0`, `receiptStatus=PENDING`; en parcial 4/10 se podían recibir 10 más (sobre-recepción). (b) Multi desde FRC de avance decrementaba `openQty` **dos veces** (creación de la FRC + recepción) → negativo, p. ej. `openQty = −4`. (c) 2.ª `from-multi-reserve-invoice` sobre la misma FRC pasaba la validación (se filtraba por `baseDocType='PURCHASE_RESERVE_INVOICE'` y la multi escribe `PURCHASE_INVOICE`) → duplicaba stock y ALLOCATION. (d) `from-multi-order` no aplicaba el guard de FRC de avance de `from-order` |
| **M-1** | **Doble capitalización** del gasto en PDE (medido) | `probe2.log`: tras aplicar PDE-1 (gasto 200) se creó un 2.º PDE con la misma línea (`purchaseInvoiceItemId`) → **201**; al aplicarlo: `receiptItem.cost` 100 → 120 → **140**, `totalCost` 1 000 → 1 200 → **1 400**, inventario GL 1 200 → **1 400**, crédito a Fletes 200 → **400**, avg 10,909 → **12,727**. Solo el frontend marcaba `alreadyApplied`; no había único ni validación backend |
| **M-2** | **Proyecto/dimensiones ausentes** en asientos de Recepción y PDE (medido) | Recepción (A y B): `projectId`/`projectCode` = null en todas las líneas, aunque la recepción tuviera `projectId=1` y la línea `projectCode`. PDE: cabecera con `projectId=1` pero `projectCode=null` (la UI solo manda `projectId`); asiento con proyecto/dims null. La FCP de flete con `dimension1='CC-AUD'` debitó 200 a Fletes con CC-AUD; el PDE acreditó los 200 con **dim1=null y project=null** ⇒ el centro de costo no neteaba |
| **M-3** | «Cargar gastos del proyecto» listaba la **FRC de mercadería** y podía doble-capitalizarla | `probe1`: `GET /landed-costs/project-expenses?projectId=` devolvía FRC-3 (mercadería, `ART-001`, `accountId=null`, `isInventoriable=true`) además de la FCP del flete; `findProjectExpenses` no filtraba inventariables; el front preseleccionaba toda línea con cuenta. Con la línea de mercadería con `acctCode` se capitalizaba otra vez el importe de la mercadería |
| **M-4** | Otros de costo medidos/confirmados por lectura | `PurchaseReceipt.totalCost` obsoleto tras el PDE (1 000 con líneas sumando 1 200); kardex con 2 líneas del mismo artículo deja `unitCostAfter` de la última (120 vs avg 113,333); anular PDE con stock vendido devuelve mal; TC recepción vs TC PDE; `entersPurchaseBooks=false` IVA capitalizado en GL pero no en kardex; bypass de T865 por `/purchase-invoices/manual` con línea de recepción; defaults `isReserve` inconsistentes; UOM en multi |

### 1.2 Huecos de cobertura que la sonda y la auditoría destaparon

No existía E2E de **OC → FRC → Recepción** (la única recepción desde FRC partía de una FRC manual),
ni de FRC con neto/tasa distinta al costo recibido ni de `PRICE_VARIANCE` en compras (grep: 0 en
tests); no había E2E de Precio de Entrega encadenado a FRC/OC, ni USD en el PDE con TC ≠ 1, ni doble
aplicación, ni `projectCode`/dims en asientos de recepción/PDE; no había prueba de UI del flujo de
importación (confirmar FRC; «Copiar a → Precio de Entrega» desde recepción de FRC).

---

## 2. Decisiones de producto aprobadas por el usuario

El usuario aprobó la recomendación completa el 2026-12-19 («vamos con tu recomendación»):

| Pregunta | Decisión cerrada | Cómo se implementó |
|---|---|---|
| Diferencia de precio FRC ↔ costo recibido | Va a **`PRICE_VARIANCE`** (no se ajusta el costo del inventario), consistente con la FCP desde recepción | `fromReceiptCost` cubre toda factura desde recepción (FCP y FRC inventariable); GRIR por costo recibido prorrateado; Δ = neto/gross facturado − GRIR → `PRICE_VARIANCE` (débito si el facturado es mayor; crédito si es menor) |
| ¿Editar el **precio** en DRAFT? | **Sí, en DRAFT** (y OPEN no contabilizado), con recálculo de `cost`/`totalCost` y variación | `items[].price` se honra en `createFromOrder` y en `update`; costo recalculado por origen (FCP/FRC desde orden → capitalizable; FRC desde recepción → costo de la recepción); `totalCost` de cabecera = Σ líneas |
| FRC vinculada: ¿nace `CLOSED` o se mantiene `DRAFT` con **Confirmar**? | Se mantiene **`DRAFT` con botón Confirmar** (conserva el control de borrador; las manuales siguen auto-emitiéndose) | Botón **Confirmar** con permiso `purchase-invoices:confirm`, banner de borrador, diálogo, recarga; DRAFT no ofrece Anular ni Copiar a |
| Precio de Entrega: ¿heredar dimensiones? | **Sí**: las del gasto trazado y las de la línea de recepción (COGS) al asiento; proyecto en todas las líneas | `persistExpenses` hereda de `PurchaseInvoiceItem` trazada; `apply` toma dims de `PurchaseReceiptItem` para el Dr a COGS; `createLandedCostJournalEntry` hereda `projectId`; el builder sanea dims en inventario |
| «Cargar gastos»: ¿solo FCP o también FRC de servicios? | **Mantener ambos** (FCP y FRC de servicios con cuenta), **excluyendo las líneas inventariables** | `findProjectExpenses` filtra `item.canBeInventoried !== true` y facturas sin líneas de gasto; el front ya no ofrece mercadería |

---

## 3. Matriz de flujos (después de la Fase 1)

Notación: **OC** = orden de compra (`PurchaseOrder`), **FRC** = Factura de Reserva de Compra
(`PurchaseInvoice` con `isReserve='Y'`), **RCP** = recepción (`PurchaseReceipt`), **FCP** = Factura de
Compra directa (`PurchaseInvoice` `isReserve='N'`), **PDE** = Precio de Entrega (`LandedCost`).
Las cuentas son las del plan por defecto; el importe de ejemplo es **10 uds × 100 BOB, IVA 13 %**
(salvo donde se indique USD).

### 3.1 Flujo A — OC → FRC (avance) → Recepción

| Paso | Documento / acción | Vínculos que escribe | Cantidades de la OC | Costo | Asiento (confirmación) | Proyecto / dimensiones |
|---|---|---|---|---|---|---|
| 1 | **OC** (manual, desde cotización o solicitud) | — | 10 pendientes | precio 100 | — | `projectId` en cabecera; `dimension1..5` por línea |
| 2 | **FRC** desde la OC: `POST /purchase-reserve-invoices/from-order/:id` | `orderId`, línea `orderItemId`; `purchaseReceiptId` queda null hasta recibir | **Descuenta `openQty` al crearse** (10 → 0), `invoicedQty` 10 | `price` de la OC o `items[].price` si viene; `cost = _capitalizedUnitCost`, `totalCost = cost × qty` (100 / 1 000) | Nace **`DRAFT`** (sin asiento ni stock). Al **Confirmar** (`POST /purchase-invoices/:id/confirm`, permiso `purchase-invoices:confirm`): **Dr ALLOCATION 1.1.3.02.001 1 000 + Dr IVA 1.1.6.01.001 130 / Cr CxP 2.1.1.01.001 1 130**. Si es USD, CxP M/E 2.1.1.01.002. **No mueve stock ni kardex** | Proyecto (`projectId` + `projectCode`) en **todas** las líneas; dims de la línea en cuentas de resultado |
| 3 | **Recepción** desde la FRC: `POST /purchase-receipts/from-multi-reserve-invoice` o `POST /purchase-receipts/manual` con `purchaseReserveInvoiceId` (pantalla: **Copiar a → Recepción de Mercadería** / manual desde FRC) | `orderItemId` de la línea, `purchaseOrderId` de la cabecera (heredados de la FRC/línea de OC), `purchaseReserveInvoiceId`, `projectId` de la FRC si el payload no lo trae; kardex con `purchaseOrderId` | `receivedQty` +qty; `openQty = quantity − max(receivedQty, invoicedQty)` (nunca negativo); `receiptStatus`/`invoiceStatus` y `lineStatus` refrescados | **Costo de la FRC** (`cost`/`totalCost` de la recepción): 100 → 10 × 100 = 1 000. Parcial 4/10: 400 | **Dr INVENTORY 1.1.3.01.001 1 000 / Cr ALLOCATION 1.1.3.02.001 1 000** (misma tasa: neteo exacto). Con tasa distinta ver §5.2 | Proyecto en todas las líneas; `projectCode` y `dimension1..5` de la línea de la recepción viajan al asiento (las dims solo sobreviven en cuentas de resultado; el inventario conserva el proyecto) |
| 4 | **PDE** desde la recepción: `POST /landed-costs/from-receipt/:id` (pantalla: **Copiar a → Precio de Entrega**, ahora visible en recepción nacida de FRC) | `purchaseReceiptId`; gastos con traza opcional a `PurchaseInvoiceItem`; `projectId` heredado | — | Reparte el gasto entre inventario (stock actual) y COGS (vendido); actualiza `cost`, `totalCost`, `Stock.avgCost`, kardex `LANDED_COST`; `PurchaseReceipt.totalCost` = Σ líneas | **Dr INVENTORY · Dr COGS / Cr cuenta de gasto** (por gasto); proyecto en todas las líneas; dims del gasto trazado en el crédito y de la línea de recepción en COGS; redondeo por mayor residuo | ver §5.6 |

**Antes (P0-6):** la recepción manual no movía la OC (`receivedQty=0`, `PENDING`), la multi dejaba
`openQty` negativo y la 2.ª multi duplicaba stock/ALLOCATION. **Ahora:** la OC queda `FULL/FULL` con
`receivedQty=10`, `invoicedQty=10`, `openQty=0`; la 2.ª recepción responde 400 con
`Pendiente: 0`/«cantidad excede pendiente»; la manual parcial 4/10 + 6/10 cierra la OC y la FRC
(`openQty` de la línea de la FRC a 0, `lineStatus=CLOSED`); una 3.ª recepción responde 400.

**Guardas de la cadena:** (a) recibir una FRC exige estado **`OPEN`/`CLOSED`** (un `DRAFT` o
`CANCELLED` responde 400 «… no está emitida (estado DRAFT/CANCELLED): confírmela antes de recibir la
mercadería.»); (b) si la OC
tiene una **FRC de avance activa** con cantidades pendientes por recibir (`isReserve='Y'`, estado
`OPEN`/`CLOSED`, línea con `openQty > 0` y `purchaseReceiptItemId = null`), `from-multi-order` y
`from-multi-reserve-invoice` bloquean con 400 nombrando la FRC («La(s) orden(es) ya tiene(n) una
Factura de Reserva activa (avance)… En el flujo PO→PRI→Receipt, la Recepción debe generarse desde la
Factura de Reserva.»); una FRC **nacida de recepción** (`purchaseReceiptItemId` seteado) no bloquea;
(c) si la FRC es parcial (4/10), la OC sigue `PARTIAL` con `openQty = 6` y el resto puede recibirse
desde la OC (`from-order`), porque la FRC ya no tiene pendiente de recibir.

### 3.2 Flujo B — OC → Recepción → FRC

| Paso | Documento / acción | Vínculos que escribe | Cantidades de la OC | Costo | Asiento (confirmación) | Proyecto / dimensiones |
|---|---|---|---|---|---|---|
| 1 | **OC** | — | 10 | precio 100 | — | `projectId` y dims por línea |
| 2 | **Recepción** desde la OC: `POST /purchase-receipts/from-order/:id` (o multi) | `orderItemId`, `purchaseOrderId`; kardex con `purchaseOrderId` | `receivedQty` 10; `openQty` 0; `receiptStatus=FULL` | `cost` 100; `totalCost` 1 000 | **Dr INVENTORY 1 000 / Cr GRIR 2.1.4.02.001 1 000**; proyecto en **todas** las líneas (antes null); dims de la línea de la recepción en cuentas de resultado (inventario las sanea) | Proyecto de cabecera heredado + `projectCode` y dims de la línea |
| 3 | **FRC** desde la recepción: `POST /purchase-reserve-invoices/from-receipt/:id` (**Copiar a → F. Reserva de Compra**) | `purchaseReceiptItemId` en la línea; `purchaseReceiptId` en cabecera; `orderId`/`orderItemId` heredados | `invoicedQty` += lo facturado; `invoiceStatus`; la FRC nace `DRAFT` con `openQty` de la línea = pendiente por facturar | **Conserva el costo de la recepción**, también al crear (`createFromReceipt`): `cost = PurchaseReceiptItem.cost` (o `unitCost`, o `totalCost÷quantity`); `totalCost = cost × qty facturada` (parcial 4/10 → 400; al editar cantidad 4→5 → 500). Editar precio/descuento **no mueve** `cost`/`totalCost` | Al **Confirmar**: **Dr GRIR = costo recibido prorrateado** por cantidad facturada (`totalCost × qty ÷ receipt.qty`), **Dr IVA** por el IVA de la factura, **Cr CxP** por el total; Δ = neto/gross − GRIR → **`PRICE_VARIANCE`** (débito si facturado > recibido; crédito si menor); diferencia de tasa → **`EXCHANGE_GAIN`/`EXCHANGE_LOSS`**; GRIR queda en 0 para lo facturado | Proyecto en todas las líneas; `projectCode`/dims de la línea de la FRC en cuentas de resultado (PV incluida) |
| 4 | **PDE** desde la recepción (el mismo de A; también aplica si nació de FRC) | `purchaseReceiptId` | — | — | igual que A | igual que A |

**Ejemplo B2 (descuento 10 % en línea, 10 × 100 BOB):** la FRC nace con `cost` 100 y `totalCost`
1 000; el PATCH con `discountPct: 10` deja `subtotal` 900, `tax` 117, `total` 1 017, y **conserva**
`cost` 100 / `totalCost` 1 000. Al confirmar: **Dr GRIR 1 000 + Dr IVA 117 / Cr CxP 1 017 / Cr
PRICE_VARIANCE 100**; GRIR 0; PV −100 (crédito); inventario sigue en 1 000. **Antes:** Dr GRIR 900 +
Dr IVA 117 / Cr CxP 1 017 ⇒ GRIR Cr 100 y PV 0 (sonda E).

**Ejemplo B3 (FRC parcial 4 de 10, luego PATCH a 5 y precio 120):** FRC DRAFT: `cost` 100,
`totalCost` 400; PATCH: `subtotal` 600, `cost` 100, `totalCost` 500. Confirmación: **Dr GRIR 500**
(1 000 × 5/10) **+ Dr PRICE_VARIANCE 100** (600 − 500) **+ Dr IVA 78 / Cr CxP 678**; GRIR queda
**Cr 500** por las 5 unidades aún **no facturadas** (se limpia cuando se facturen; no es un residual
de precio), PV +100 (débito), inventario 1 000.

### 3.3 Flujo local — FCP directa (sin recepción)

| Paso | Documento / acción | Costo | Asiento | Proyecto / dimensiones |
|---|---|---|---|---|
| 1 | **OC** (o cotización) → **FCP** con `isReserve='N'`: `POST /purchase-invoices/from-order/:id` (o manual) | Honra `items[].price` si viene (si no, precio de la OC/cotización); `cost = _capitalizedUnitCost`; `totalCost = cost × qty` (o bruto en modo cabecera); nace `DRAFT` | Nace `DRAFT`: sin asiento ni stock. Al **Confirmar**: **Dr INVENTORY** (= costo capitalizable) **+ Dr IVA / Cr CxP** (descuento de cabecera 87/13 cuando aplica); `OPEN`/`CLOSED` según pago | Proyecto en todas las líneas; dims de la línea en cuentas de resultado (inventario las sanea) |
| 2 | **PATCH** de la FCP DRAFT (o OPEN no contabilizado): `price`, `quantity`, `discountPct/Amt`, indicador | Recalcula `price`, `priceNet`, `lineSubtotal`, `cost`, `totalCost`; cabecera `totalCost = Σ líneas`. **GL = kardex**: Dr INVENTORY = `lineSubtotal` (+ descuento en modo cabecera) = `totalCost` = kardex (`unitCost × qty`) | Sin asiento nuevo | — |
| 3 | Kardex al confirmar | `StockMovement.unitCost = cost`; `Stock.avgCost` actualizado | — | — |

**Ejemplo C (10 × 100 → PATCH a 120):** `price` 120, `cost` 120, `totalCost` 1 200, `subtotal`
1 200, `tax` 156, `total` 1 356; confirmada: **Dr INVENTORY 1 200 + Dr IVA 156 / Cr CxP 1 356**;
kardex `unitCost` 120 × 10 = 1 200 = débito de inventario; proyecto en todas las líneas; OC
`receivedQty=10`, `invoicedQty=10`, `openQty=0`. **Antes:** el costo quedaba en 100 y el kardex
(valorado a 100) no coincidía con el asiento (1 200). **C2:** `createFromOrder` con `items[].price:
130` → `price` 130, `cost` 130, `totalCost` 1 300.

### 3.4 Flujo del Precio de Entrega (PDE) encadenado

```
OC → (FRC →) Recepción → [Copiar a → Precio de Entrega] → PDE DRAFT → [Cargar gastos del proyecto]
   → preview (reparto) → Guardar → Aplicar → costo/kardex/asiento → (Anular con motivo → reversa)
```

1. **Origen:** la **Recepción** (`PDE.purchaseReceiptId`). Funciona igual si la recepción nació de
   una FRC (flujo A) — ese era el hueco P0-2 — o de una OC/FRC (flujo B).
2. **Cabecera:** hereda proyecto, proveedor, almacén, sucursal, moneda, fecha; `projectId` de la
   recepción si el payload no lo manda; **`projectCode` se resuelve del maestro del tenant**
   (`Project.code`) y se persiste (antes quedaba null desde la UI).
3. **Gastos:**
   - **«Cargar gastos del proyecto»** (`GET /landed-costs/project-expenses?projectId=`): solo
     **líneas de gasto** de facturas del proyecto no anuladas (FCP y FRC de servicios con cuenta),
     **excluye** artículos inventariables (`item.canBeInventoried === true`) y facturas que se quedan
     sin líneas de gasto. Cada línea trae `currency`, `amount` (en su moneda) y `amountBase` (lo que
     la factura debitó), e `alreadyApplied` con el PDE activo si ya se capitalizó.
   - **Gastos manuales:** se capturan en la moneda del documento; sin `amountBase` explícito.
   - **Trazabilidad:** `purchaseInvoiceId` / `purchaseInvoiceItemId` / `purchaseInvoiceCode`
     opcionales. Los gastos trazados heredan de la línea de factura el `projectCode` y
     `dimension1..5` si el payload no los trae; el `projectCode` por defecto es el del PDE.
4. **Reparto:** 5 criterios (`EQUAL`, `QUANTITY`, `WEIGHT`, `VOLUME`, `ROW_TOTAL`); el residuo cae
   en la línea de mayor base; **partición inventoriable / COGS** por existencia al aplicar.
5. **Asiento (al aplicar):** `Dr INVENTORY` (parte en stock) + `Dr COGS` (parte vendida) / `Cr` cuenta
   de gasto por cada línea de gasto. El crédito al gasto lleva `projectCode` y las dims del gasto
   trazado; el Dr a COGS lleva las dims de la línea de recepción; el Dr a inventario conserva el
   proyecto y **no** dims. **Proyecto en todas las líneas** (heredado por el motor).
6. **Reembolso de traza / anti-duplicado:** una misma línea de factura (`purchaseInvoiceItemId`) no
   puede estar en dos PDE activos (no `CANCELLED`); se valida en `create`, `update` y `apply`, y
   también dentro del mismo payload. Rechaza factura anulada y factura de otro proyecto.
7. **Cierre:** `apply` actualiza ítems de recepción, `Stock.avgCost`, kardex `LANDED_COST`, asiento y
   **`PurchaseReceipt.totalCost` = Σ `PurchaseReceiptItem.totalCost`**; `cancel` revierte el asiento
   y el costo y vuelve a sincronizar `totalCost`.

---

## 4. Matriz de asientos — antes / después

Cuentas del plan por defecto (Bolivia, BO): **INVENTORY `1.1.3.01.001`** (Inventario General),
**ALLOCATION `1.1.3.02.001`** (Mercaderías en Tránsito General), **GRIR `2.1.4.02.001`** (GRIR —
Mercancías Recibidas), **PRICE_VARIANCE** por la matriz del ítem (`priceVarianceAccountId`; si no hay,
mapeo `PURCHASE_INVOICE / PRICE_VARIANCE` = **`5.1.2.01.002`** «Diferencia de Precio en Compras»),
**EXCHANGE_GAIN `4.2.1.01.007`** (Diferencia de Cambio, ingreso) y **EXCHANGE_LOSS `6.2.1.01.009`**
(Diferencia de Cambio Deudor, gasto), **IVA `1.1.6.01.001`**, **CxP M/N `2.1.1.01.001`** y
**CxP M/E `2.1.1.01.002`**.
> Nota de fixture: el `test-utils` del backend asigna al ítem de prueba `priceVarianceAccountId =
> 5.1.2.01.004` (Mermas y Desperdicios); por eso el E2E de esta fase afirma `5.1.2.01.004` en los
> casos de `PRICE_VARIANCE`. El asiento es el mismo; cambia la cuenta resuelta para ese ítem.

### 4.1 FRC de avance (sin recepción) — flujo A

| Caso | Antes | Después | Evidencia |
|---|---|---|---|
| 10 × 100 BOB, IVA 13 %, proyecto | Dr ALLOCATION 1 000 + Dr IVA 130 / Cr CxP 1 130; proyecto en todas las líneas | **Igual** (sin cambio contable); ahora la FRC se puede **confirmar desde la pantalla** y el precio se edita en DRAFT | E2E A; `purchases.journal-builder.ts` (sin `purchaseReceiptItemId` → `entryType=ALLOCATION`); FE Confirmar |
| FRC desde OC con precio 100 → 120 antes de confirmar | PATCH ignoraba el precio en vinculados; `cost/totalCost` quedaban en 100/1 000 | Dr ALLOCATION **1 200** + Dr IVA 156 / Cr CxP **1 356**; `cost` 120, `totalCost` 1 200; recepción posterior costea 120 y ALLOCATION netea 0 | E2E A2 |
| FRC desde recepción (sin recepción asociada: `purchaseReceiptItemId` null) | ALLOCATION por el neto | ALLOCATION por el neto; sin PV ni FX | E2E "FRC sin recepción" (unit `purchases.journal-builder.spec.ts`) |

### 4.2 Recepción desde FRC — flujo A

| Caso | Antes | Después | Evidencia |
|---|---|---|---|
| Misma tasa (BOB), 10 × 100, proyecto | Dr INVENTORY 1 000 / Cr ALLOCATION 1 000; **proyecto null** en todas las líneas | Dr INVENTORY 1 000 / Cr ALLOCATION 1 000; **proyecto (id + código) en todas las líneas**; dims de la línea solo en cuentas de resultado | E2E A; B1 (recepción) |
| Misma tasa, parcial 4/10 | — | Dr INVENTORY 400 / Cr ALLOCATION 400; OC `receivedQty=4`, `openQty` canónico | E2E "Manual desde FRC" |
| **Tasa FRC 6,96 → recepción 7,25** (500 USD) | Dr INV 3 625 / Cr ALLOCATION **3 480** (a tasa de la recepción) ⇒ **ALLOCATION Cr 145 residual**; sin línea FX | **Dr INVENTORY 3 625** (a tasa recepción) **/ Cr ALLOCATION 3 480** (a tasa histórica de la FRC, `creditLocal`) **/ Cr EXCHANGE_GAIN 145** (línea con `debit=0`, `credit=0`, `creditLocal=145`); documento y base cuadran. **E2E FX-A (1 000 USD):** Dr INV **7 250** / Cr ALLOC **6 960** / Cr ganancia **290**; ALLOCATION 0 en base; cuadrado en 7 250 | `purchases.journal-builder.ts:904-1062`; unit `purchases.journal-builder.spec.ts` L387-590 y `accounting-engine.service.spec.ts` (FX flujo A); E2E FX-A |
| **Tasa FRC 7,25 → recepción 6,96** (500 USD) | Dr INV 3 480 / Cr ALLOCATION 3 625 ⇒ pérdida residual en ALLOCATION | Dr INVENTORY 3 480 / Cr ALLOCATION 3 625 / **Dr EXCHANGE_LOSS 145** (solo `debitLocal`) | ídem, caso inverso |
| 2 líneas de 1,01 USD (6,96 → 7,25) | Redondeo por el total (2,02 × 7,25 = 14,65) o sin FX | Base **por línea**: 7,32 + 7,32 = **14,64** (no 14,65); ALLOCATION 7,03 + 7,03 = 14,06; **ganancia 0,58** | unit "2 líneas de 1,01 USD" |
| Misma tasa (6,96 → 6,96) o sin `reserveExchangeRate` | Asiento actual (ALLOCATION a tasa de la recepción) | **Idéntico**: sin línea FX ni presets; ALLOCATION = base de la recepción | unit "misma tasa" / "sin reserveExchangeRate" |
| Recepción normal sin FRC (GRIR) | — | No cambia aunque la línea traiga `reserveExchangeRate` | unit "recepción normal (sin FRC, GRIR)" |

### 4.3 Recepción desde OC (GRIR) — flujo B

| Caso | Antes | Después | Evidencia |
|---|---|---|---|
| 10 × 100 BOB, proyecto | Dr INVENTORY 1 000 / Cr GRIR 1 000; **proyecto y dims null** en el asiento | Dr INVENTORY 1 000 / Cr GRIR 1 000; **proyecto en todas las líneas**; dims de la recepción en cuentas de resultado (el inventario las sanea) | E2E B1; PDE (Dr COGS con `CC-REC`) |
| USD a 6,96 (10 × 100 USD) | Base en Bs; sin proyecto | INV `debitLocal` **6 960** / GRIR `creditLocal` **6 960**; proyecto en todas las líneas | E2E FX (recepción previa a la FRC) |

### 4.4 FRC desde recepción — flujo B

| Caso | Antes | Después | Evidencia |
|---|---|---|---|
| Importes iguales (10 × 100) | Dr GRIR 1 000 + Dr IVA 130 / Cr CxP 1 130; GRIR 0; PV 0; proyecto en todas | **Igual** en importes; GRIR 0, PV 0, ALLOCATION 0, INVENTORY 1 000; proyecto en todas | E2E B1 |
| **Descuento de línea 10 %** (neto 900, IVA 117) | Dr GRIR **900** + Dr IVA 117 / Cr CxP 1 017 ⇒ **GRIR Cr 100**, PV 0 | **Dr GRIR 1 000** + Dr IVA 117 / Cr CxP 1 017 / **Cr PRICE_VARIANCE 100**; GRIR 0; PV −100; inventario 1 000 | E2E B2; sonda E |
| **Descuento de cabecera 10 %** (BO 87/13) | GRIR por el neto; descuento en su cuenta (87/13) | **GRIR por el bruto recibido (1 000)**, descuento de cabecera en su cuenta; PV 0; la base cuadra | unit `purchases.journal-builder.spec.ts` "modo cabecera 10 %" + engine |
| **Parcial 4 → 5 de 10, precio 120** (neto 600) | Sin PV; GRIR por el neto | Dr GRIR **500** (1 000 × 5/10) + **Dr PRICE_VARIANCE 100** + Dr IVA 78 / Cr CxP 678; GRIR Cr 500 por las 5 no facturadas; PV +100; inventario 1 000 | E2E B3 |
| **Precio menor que el costo recibido** (p. ej. cabecera 10 % con bruto 900 < recibido 1 000) | — | PV **Crédito** 100; descuento 90; el descuento no se infla con el PV; la base cuadra | unit "cabecera 10 % con precio menor" |
| **Tasa recepción 6,96 → FRC 7,10** (1 000 USD + IVA 130) | Dr GRIR 1 000 a tasa FRC + IVA / CxP; **GRIR residual 140 BOB en base**; sin FX | Dr GRIR **1 000 USD / `debitLocal` 6 960**; Dr IVA **`debitLocal` 923**; Cr CxP M/E **1 130 USD / `creditLocal` 8 023**; **Dr EXCHANGE_LOSS 140** (solo `debitLocal`); GRIR 0 en documento y base; PV 0; INV base 6 960; base D=C **8 023** | E2E FX; unit "TC distinto" |
| **Tasa a la inversa 7,25 → 6,96** (500 USD) | — | Ganancia de cambio 145 en `creditLocal`; base cuadra | unit "TC distinto a la inversa" |
| **Tasa distinta + cabecera 10 %** (6,96 → 7,25) | — | El plug de cambio usa el **bruto** (290) y la base cuadra exacta (**8 098,25**); PV no se infla | unit "cabecera 10 % Y TC distinto" + engine |
| **Cuenta de cambio no configurada en el documento** | Error 400 `No se pudo recuperar la cuenta de EXCHANGE…` | Cae a la cuenta de cambio del **artículo** (`exchangeDiffAccountId`, vía `EXCHANGE_DIFFERENCE`); si ninguna línea la tiene, propaga el 400 del documento | unit "cuenta de diferencia de cambio…" |
| **FRC sin recepción** | ALLOCATION | ALLOCATION; sin PV ni FX | unit "FRC sin recepción" |

### 4.5 FCP directa — flujo local

| Caso | Antes | Después | Evidencia |
|---|---|---|---|
| DRAFT 100 → PATCH 120 → confirmar | Dr INVENTORY **1 000** (lineSubtotal nuevo) con kardex a **100** ⇒ GL ≠ kardex | Dr INVENTORY **1 200** + Dr IVA 156 / Cr CxP 1 356; kardex 120 × 10 = 1 200; proyecto en todas las líneas; OC al día | E2E C |
| `createFromOrder` con `items[].price = 130` | Ignoraba `line.price` (usaba el de la OC: 100) | `price` 130, `cost` 130, `totalCost` 1 300, `subtotal` 1 300 | E2E C2 |
| FCP desde recepción con IVA no computable (`entersPurchaseBooks=false`) | IVA capitalizado en INVENTORY pero no en el kardex (GL > kardex) | **Sigue igual en kardex** (límite Fase 2); en el builder el IVA se capitaliza en GRIR (1 117) y el PV sale del costo recibido (Cr 100) | unit "FCP con IVA no computable"; límite §8 |

### 4.6 Precio de Entrega — PDE

| Caso | Antes | Después | Evidencia |
|---|---|---|---|
| **Proyecto y dims** (PDE de la recepción con proyecto 1; gasto FCP 200 con `dimension1=CC-AUD`; línea de recepción con `CC-REC`) | Cabecera `projectId=1`, `projectCode=null`; asiento: proyecto null y dims null en todas las líneas; crédito a Fletes con dim null | `projectCode` resuelto del maestro; **proyecto en todas las líneas**; crédito al gasto 200 con **`CC-AUD`**; Dr COGS 100 con **`CC-REC`**; Dr INVENTORY 100 con `dim1=null` y proyecto | E2E PDE; `landed-costs.service.ts:1236-1318`; `landed-cost.journal-builder.ts`; `accounting-engine.service.ts:460-476` |
| **Redondeo TC 6,96 — 100 BOB en 2 líneas 50/50** | Débitos 7,18 + 7,18 = **14,36** vs crédito 14,37 → **500 «Asiento desbalanceado»**, rollback | Débitos **7,19 + 7,18 = 14,37** (mayor residuo; empate por orden); base exacta 50 + 50 = 100 (`debitLocal`/`creditLocal`); documento y base cuadran | unit `landed-cost.journal-builder.spec.ts`; `landed-cost.journal-builder.ts:181-225` |
| **TC 6,90 — 100 BOB en 2 líneas** | 7,25 + 7,25 = 14,50 vs 14,49 | **7,25 + 7,24 = 14,49**; base 100 | unit |
| **TC 6,96 — 100 BOB en 3 líneas (54,37 / 24,58 / 21,05)** | 7,81 + 3,53 + 3,03 = 14,37 vs 14,37… (caso real de deriva ±0,02 en base) | **7,81 + 3,53 + 3,03 = 14,37**; base exacta por línea; **no round(total × tasa)** | unit |
| **TC 6,90 — 3 líneas (50,61 / 39,36 / 10,03)** | 7,34 + 5,70 + 1,44 = 14,48 vs 14,49 | **7,34 + 5,70 + 1,45 = 14,49** | unit |
| Inventario + COGS con TC 6,96 | Reparto por línea con deriva | El reparto por mayor residuo cruza **todas** las filas de débito (inventario + COGS) y cada base es la suya | unit "inventario + COGS" |
| Varios gastos | — | El total de créditos es Σ `toDocument(amountBase)` y los débitos lo igualan | unit "varios gastos" |
| Documento en moneda base (BOB, TC 1) | Igual | Mismos importes; base exacta | unit "documento en moneda base" |
| **Doble aplicación** (misma línea de factura en dos PDE) | 201 y **doble capitalización**: cost 120 → 140, totalCost 1 200 → 1 400, Fletes 400, avg 12,727 | **400** en `create`, `update` y `apply` nombrando factura/línea y PDE que la aplicó; también 400 si la línea se repite en el payload; se ignoran PDE `CANCELLED` y el propio documento | E2E PDE (pasos 10–13); `landed-costs.service.ts:1958-2126` |
| **`project-expenses`** | Devolvía la FRC de mercadería (ART-001) y la FCP de flete | Devuelve **solo** la FCP de gasto (línea de servicio/cuenta); excluye `canBeInventoried=true` y facturas sin gasto; marca `alreadyApplied` con el PDE que la aplicó | E2E PDE (pasos 3 y 9); `landed-costs.service.ts:321-333` |
| **`PurchaseReceipt.totalCost` tras PDE** | 1 000 con líneas sumando 1 200 | **1 200** tras apply; **1 000** tras cancelar; siempre Σ `PurchaseReceiptItem.totalCost` | E2E PDE (pasos 7 y 14); `syncReceiptTotalCost` |
| **Proyecto ajeno** | — | 400: `El proyecto {id} no existe en la empresa: no se puede asociar al Precio de Entrega.` (create/update); la traza de factura de otro proyecto: 400 «… de otro proyecto (proyecto X); el Precio de Entrega es del proyecto Y.» | `landed-costs.service.ts:1916-1932, 2062-2068` |

### 4.7 Mapeos contables nuevos (diferencia de cambio de compras)

| Documento | `entryType` | Cuenta por defecto | Para qué |
|---|---|---|---|
| `PURCHASE_INVOICE` | `EXCHANGE_GAIN` | `4.2.1.01.007` | FRC/FC desde recepción con tasa factura < tasa recepción (ganancia en crédito local) |
| `PURCHASE_INVOICE` | `EXCHANGE_LOSS` | `6.2.1.01.009` | Tasa factura > tasa recepción (pérdida en débito local) |
| `PURCHASE_INVOICE` | `EXCHANGE_DIFFERENCE` | `4.2.1.01.007` | Respaldo histórico de ganancia |
| `PURCHASE_RECEIPT` | `EXCHANGE_GAIN` | `4.2.1.01.007` | Recepción desde FRC con tasa recepción > tasa histórica de la FRC (ganancia) |
| `PURCHASE_RECEIPT` | `EXCHANGE_LOSS` | `6.2.1.01.009` | Recepción desde FRC con tasa recepción < tasa histórica de la FRC (pérdida) |
| `PURCHASE_RECEIPT` | `EXCHANGE_DIFFERENCE` | `4.2.1.01.007` | Respaldo histórico de ganancia |

**Orden de resolución** (`_resolvePurchaseExchangeDifferenceAccount`,
`purchases.journal-builder.ts:747-845`): (1) el motor de siempre `resolveExchangeDifferenceAccount`
(mapeo del signo del documento → claves legacy de Ajustes `exchangeRateGainAccountId`/
`exchangeRateLossAccountId` → mapeo histórico `EXCHANGE_DIFFERENCE`); (2) si el documento **no tiene
ninguna cuenta** configurada (tenant anterior a los defaults) → `EXCHANGE_DIFFERENCE` **por línea**
con el contexto del artículo (`exchangeDiffAccountId`), probando primero las líneas que nacen de una
recepción; (3) si aun así no hay cuenta, se propaga el 400 del documento (no se tapa un error de una
cuenta que sí existe: inactiva, agrupadora, de otra naturaleza).

**Defaults** en `account-mappings.util.ts:118-170` (se siembran para tenants nuevos) y **migración**
`backend-erp/prisma/migrations/20261220010000_t1204_exchange_mappings_purchase/migration.sql`:

1. Respeta la cuenta ya elegida por el tenant en los Ajustes heredados (`SystemSettings` →
   `exchangeRateGainAccountId` / `exchangeRateLossAccountId`, los mismos valores que usaron los
   pagos) y crea `EXCHANGE_GAIN` / `EXCHANGE_LOSS` para `PURCHASE_INVOICE` y `PURCHASE_RECEIPT`.
2. Para tenants sin ese ajuste, crea `EXCHANGE_GAIN`, `EXCHANGE_LOSS` y `EXCHANGE_DIFFERENCE` solo si
   el plan del tenant contiene los códigos `4.2.1.01.007` y `6.2.1.01.009`.
3. **Idempotente**: `ON CONFLICT (tenantId, documentType, entryType) DO NOTHING` y `NOT EXISTS`; no
   pisa filas existentes. Es aditiva y solo toca `AccountMapping`.

**Estado de aplicación (2026-12-20):** `erp_test` ya está en **134** migraciones (la nueva se aplicó
para las corridas); `erp_uat2` **aplicada** por root para la UAT (**134**; 48 mapeos en 8 tenants;
backup previo `%TEMP%\backup-erp-uat2-pre-t1204.sql`, SHA-256 `D8014D86…B5C8B35C`); `erp_db` se deja
intacta. On-prem: demo **b.16** (:4300) y TLS **b.17** (:8443) actualizados con `update.sh`, **134**
migraciones y **6** mapeos nuevos en cada stack, ambos `healthy`. La
migración es **necesaria** para tenants cuyo plan ya tiene 4.2.1.01.007 / 6.2.1.01.009: sin ella una
FRC desde recepción con diferencia de cambio responde `No se pudo recuperar la cuenta de
EXCHANGE_DIFFERENCE del documento` (medido en `e2e-resto-1.log` con `erp_test` en 133).

---

## 5. Contratos (API, UI y mensajes)

### 5.1 FRC en borrador → Confirmar

- **Alta:** las FRC vinculadas (desde OC, recepción o cotización) nacen `DRAFT` (T890); las manuales
  se auto-confirman (`CLOSED`).
- **Backend:** `POST /purchase-invoices/:id/confirm` es el único camino que contabiliza; exige
  `purchase-invoices:confirm` (no `purchase-reserve-invoices:*`) y la regla de aprobación del tipo si
  está activa. Deja la FRC `CLOSED` (o `OPEN` según el caso de FCP).
- **UI (`purchase-reserve-invoices-form.component`):**
  - `canEdit` = `!viewMode && (isDraft || status === 'OPEN' || status === 'DRAFT')`;
    `isDraftDocument` = `status === 'DRAFT'` (`:696-713`).
  - Cabecera: `statusLabel='Borrador'` y `editable=true` en `DRAFT` (`html:57-58`); banner de
    borrador (`html:163-179`) que explica cómo confirmar o que falta el permiso
    `purchase-invoices:confirm`; ya no se pinta el banner de «cerrada».
  - `canConfirmPermission` = `auth.can('purchase-invoices:confirm')`; `canConfirm` = `invoiceId &&
    status === 'DRAFT' && permiso` (`:719-734`); botón primario **Confirmar** en la banda de
    acciones (`html:1395-1412`), visible también en modo lectura (`view=1`), deshabilitado si
    `isSaving || hasChanges` (tooltip «Guarda los cambios del borrador antes de confirmar…»).
  - `confirmInvoice()` (`:2818-2862`): si hay cambios pendientes avisa y no llama; pide confirmación
    (`ConfirmDialogService`); llama `service.confirm(id)` → `POST /purchase-invoices/:id/confirm`
    con `{}` (`purchase-reserve-invoices.service.ts:447`); toast «Factura de reserva confirmada»;
    recarga el documento (`load`); si falla muestra el mensaje del backend y **no** recarga ni cierra.
  - En `DRAFT`: **sin** «Anular factura» (`canCancel=false`), **sin** «Copiar a» (`canCopyTo=false`),
    sin «Generar pago»; `canGeneratePayment`, `canCopyToPayment`, `canCopyToCreditNote` excluyen
    DRAFT. En el listado: etiqueta «Borrador» (warning), «Editar» disponible y `canAnnulRow` /
    `canCreditNoteRow` excluyen DRAFT.

### 5.2 Edición de precio/costo (DRAFT u OPEN no contabilizado)

- **`createFromOrder`:** `sourcePrice = line.price ?? oi.price`; con `line.price` manda el del
  payload también en `calcLineWithIndicator`, `price` persistido y `cost` (`purchase-invoices.service.ts:1853-1862, 1915, 1941`).
- **`update`:** acepta `DRAFT` u `OPEN` (`findOrFailOpen`), pero las claves contables de un documento
  ya contabilizado están bloqueadas por `assertEditableSiNoEstaContabilizado` (T718). El precio del
  payload manda (`:5847`).
- **Cálculo de costo al editar (`:5918-6010`):**
  - Línea **con `purchaseReceiptItemId`** (FRC desde recepción): conserva `PurchaseReceiptItem.cost`
    (o lo deriva de `totalCost ÷ quantity` si falta); `totalCost = round(cost × qty)` (parcial 4/10 →
    400; cantidad 5 → 500). Editar precio/descuento/cantidad **no** cambia el costo unitario de la
    recepción; el neto distinto va a `PRICE_VARIANCE` en el asiento.
  - Resto (FCP directa o FRC desde orden): `cost = _capitalizedUnitCost(subtotal, discountTotal,
    qty, discountMode)`; `totalCost = subtotal + discountTotal` en modo cabecera, `subtotal` en modo
    línea (redondeo a 6 decimales). Así `Dr INVENTORY/ALLOCATION = totalCost = kardex`.
- **Creación de la FRC desde recepción (`createFromReceipt`, `:2814-2830`):** el mismo criterio:
  `cost = PurchaseReceiptItem.cost` (o `unitCost`, o `totalCost ÷ quantity`) y
  `totalCost = cost × qty facturada`; si un PDE ya ajustó el costo de la recepción antes de emitir
  la FRC, la FRC nace con el costo ajustado y el neto distinto va a `PRICE_VARIANCE`. (Sin landed
  cost el importe es idéntico al anterior; `discount-propagation` sigue verde.)
- **Cabecera:** `totalCost = computeConditionalTotal(updatedItems, 'totalCost')` (`:6097-6105`);
   antes el borrador conservaba el costo viejo hasta confirmar. `price` se persiste en la línea
  (`:5973`).
- **Límite:** el costo de la FRC desde recepción se fija en la recepción; el precio editable es el
  **precio facturado** de la FRC (va a CxP/IVA), no el costo de inventario.

### 5.3 Guardas de la cadena OC y de la recepción

| Guarda | Dónde | Respuesta |
|---|---|---|
| Recibir FRC exige emitida (`OPEN`/`CLOSED`) | `createManual` (FRC de origen) y `createFromMultiReserveInvoice`; también la multi sobre FRC nacida de recepción (`openQty = 0`) | 400: `La Factura de Reserva de Compra {código} no está emitida (estado DRAFT o CANCELLED): confírmela antes de recibir la mercadería.`; o `Cantidad excede pendiente…` si no queda pendiente |
| 2.ª recepción sobre la misma FRC | `from-multi-reserve-invoice`: pendiente = `min(quantity − consumido, openQty de la línea)` (se suman `baseDocType` `PURCHASE_INVOICE` y `PURCHASE_RESERVE_INVOICE`); la manual ya lo impedía (R24) | 400: `Cantidad excede pendiente para "{ítem}". Pendiente: 0` |
| Multi con FRC de avance activa | `from-multi-order` (pre-consulta) y `createFromMultiOrder` (tx) | 400: `La(s) orden(es) ya tiene(n) una Factura de Reserva activa (avance) con cantidades pendientes por recibir: FRC-… (OC …). En el flujo PO→PRI→Receipt, la Recepción debe generarse desde la Factura de Reserva.` |
| `openQty` de la OC sin negativos | `confirmWithinTx`: `openQty = max(0, quantity − max(receivedQty, invoicedQty))`; `refreshLineStatus` | `openQty ≥ 0`; `lineStatus`/`receiptStatus`/`invoiceStatus` coherentes |
| Recepción manual desde FRC hereda OC | `createManual`: `orderItemId` de la línea de la FRC; `purchaseOrderId` = `FRC.orderId` o el de la línea de OC; `confirmWithinTx(..., inheritedPurchaseOrderId == null)`; `projectId` de la FRC si el payload no lo trae | La OC mueve contadores/estado y el kardex registra `purchaseOrderId` (deja de tratarse como manual) |
| `from-multi-order`/`from-multi-reserve-invoice` con FRC de avance | ver arriba; una FRC nacida de recepción (`purchaseReceiptItemId` seteado) **no** bloquea | 400 que nombra la FRC |

### 5.4 Precio de Entrega — gastos, duplicados, proyecto, dimensiones, moneda

- **`GET /landed-costs/project-expenses?projectId=`** — solo líneas de gasto: excluye
  `item.canBeInventoried === true` y facturas sin líneas de gasto; conserva FCP y FRC de servicios
  con cuenta. Cada línea: `purchaseInvoiceId`, `code`, `date`, `status`, `supplier`, `currency`,
  `exchangeRate`, `subtotal`, `lines[]` con `purchaseInvoiceItemId`, `accountId`, `isInventoriable`,
  `alreadyApplied` (`{ id, code, status }` del PDE activo) y los importes `amount`/`amountBase`.
- **Gastos — moneda e importe base (P0-3):** cada gasto se muestra/edita en **su moneda**
  (`currency` de la factura; la del documento si es manual). El payload manda `amount`, `currency` y
  `amountBase` **solo** si viene de una factura del proyecto; el backend usa `amountBase` tal cual
  (`resolveAmountBase`). El total del pie y el resumen se muestran en **moneda base** (lo que se
  reparte y capitaliza, igual que el preview). Si el usuario edita el importe de un gasto del
  proyecto, `amountBase` se recalcula con la tasa implícita de la factura (`baseRate = amountBase /
  amount`). **Ejemplo:** recepción USD TC 6,96 + gasto del proyecto BOB 300 → fila `300 BOB`,
  `amountBase 300`, total 300, payload con `amountBase: 300` (nunca 2 088). Gasto manual USD 100 →
  sin `amountBase`, total 696 (una sola conversión). Factura de gasto USD con TC propio (7,10) →
  manda su `amountBase` (710), no el TC del documento.
- **Anti-duplicado (`assertExpenseTraceUnique`, `landed-costs.service.ts:1958-2079`):**
  - Se valida en `create` (from-receipt), `update` (si vienen gastos) y `apply` (re-valida lo
    persistido, cubre documentos anteriores).
  - Rechaza: (a) la misma `purchaseInvoiceItemId` repetida **en el mismo payload**; (b) la línea ya
    presente en otro PDE **no `CANCELLED`** (`excludeLandedCostId` en update/apply); (c) línea de
    factura inexistente o de otro tenant; (d) factura `CANCELLED` o con `cancelledAt`; (e) factura
    de **otro proyecto** (`invoice.projectId != null && != PDE.projectId`); (f) línea de gasto con
    proyecto distinto al del PDE.
  - Mensajes (400): `La línea de factura {id} aparece dos veces en los gastos del Precio de Entrega
    (líneas X y Y): cada línea de gasto se capitaliza una sola vez.`; `La línea de gasto {n}
    ({factura} · línea {k} ({ítem})) ya fue aplicada en el Precio de Entrega {PDE} (APPLIED). No se
    puede capitalizar dos veces el mismo gasto: anule ese Precio de Entrega o use otra línea de
    gasto.`; `La línea de gasto {n} viene de la factura {…}, que está anulada: no se puede
    capitalizar.`; `La línea de gasto {n} viene de la factura {…}, de otro proyecto (proyecto X); el
    Precio de Entrega es del proyecto Y.`
- **Proyecto:** `resolveProjectCode(tx, tenantId, projectId)` → `Project.code`; si el proyecto no
  existe en la empresa → 400 `El proyecto {id} no existe en la empresa: no se puede asociar al Precio
  de Entrega.`. `create`/`update` resuelven `projectCode` cuando viene `projectId` (o faltaba el
  código); un `projectCode` explícito manda; sin proyecto queda `null`. `apply` usa el persistido o
  lo resuelve del maestro. `projectId` de cabecera viaja a `createLandedCostJournalEntry`, que lo
  hereda a las líneas sin proyecto (`accounting-engine.service.ts:460-476, 598-606`).
- **Dimensiones:** `persistExpenses` hereda `projectCode` y `dimension1..5` de la
  `PurchaseInvoiceItem` trazada si el payload no los trae; por defecto el `projectCode` del PDE.
  `apply` pasa a cada línea de costo las dims de la **línea de recepción** (`PurchaseReceiptItem`,
  la de la primera línea del grupo) para el Dr a COGS, y `projectCode` de la recepción o del PDE.
  El crédito al gasto conserva las dims de la línea de gasto (trazada o capturada). El builder sanea
  las dims en cuentas de activo: el Dr a inventario queda sin dims y con proyecto.
- **Asiento balanceado con TC ≠ 1 (`landed-cost.journal-builder.ts:88-265`):** los débitos (inventario
  y COGS) se reparten en moneda del documento por **mayor residuo** (Hamilton) contra el total de
  créditos `Σ toDocument(amountBase)`; empate por orden de emisión; cada débito lleva su base exacta
  en `debitLocal`, cada crédito la suya en `creditLocal`. Sin créditos se conserva la conversión por
  fila para que el motor siga rechazando un asiento que nació mal.
- **`PurchaseReceipt.totalCost`:** `syncReceiptTotalCost` tras `apply` y tras `cancel` (suma de
  `PurchaseReceiptItem.totalCost`, redondeo a 6 decimales).

### 5.5 Errores típicos nuevos (para el manual §12)

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| «La Factura de Reserva de Compra FRC-… no está emitida (estado DRAFT): confírmela antes de recibir la mercadería.» | Se intentó recibir una FRC en borrador (API o «Copiar a» antes de confirmar) | Abra la FRC y pulse **Confirmar**; luego reciba |
| «Cantidad excede pendiente para "…". Pendiente: 0» | Segunda recepción sobre la misma FRC, o cantidad mayor a la pendiente | Reciba solo lo pendiente; si ya se recibió todo, no hay más que recibir |
| «La(s) orden(es) ya tiene(n) una Factura de Reserva activa (avance) con cantidades pendientes por recibir: …» | Se intentó recibir directo de la OC (multi) cuando hay una FRC de avance pendiente | Genere la recepción desde la **FRC**, no desde la OC |
| «La línea de gasto N (FC-… · línea K) ya fue aplicada en el Precio de Entrega PDE-… (APPLIED). No se puede capitalizar dos veces el mismo gasto…» | Se intentó cargar/aplicar dos veces la misma línea de factura de gasto | Use otra línea de gasto o anule el PDE que la aplicó |
| «La línea de factura N aparece dos veces en los gastos del Precio de Entrega (líneas X y Y)…» | La misma línea se cargó dos veces en el mismo documento | Quite la línea duplicada |
| «La línea de gasto N viene de la factura …, de otro proyecto (proyecto X); el Precio de Entrega es del proyecto Y.» | La factura de gasto es de otro proyecto | Use una factura del mismo proyecto o cambie el proyecto del PDE |
| «El proyecto N no existe en la empresa: no se puede asociar al Precio de Entrega.» | `projectId` ajeno o eliminado | Elija un proyecto activo de la empresa |
| «La línea de gasto N viene de la factura …, que está anulada: no se puede capitalizar.» | La factura de gasto está anulada | Use una factura vigente |
| En el selector «Cargar gastos del proyecto» ya no aparece la mercadería | Es lo esperado: se excluyen líneas inventariables | Cargue solo fletes/servicios/aduana con cuenta de gasto |
| «Guarda los cambios del borrador antes de confirmar la factura.» | Se pulsó Confirmar con cambios sin guardar en la FRC DRAFT | Guarde cambios y vuelva a Confirmar |
| No aparece el botón **Confirmar** en una FRC en borrador | Falta el permiso `purchase-invoices:confirm` (el banner lo indica) | Pida el permiso; el backend también lo exige |
| El PDE en USD muestra los totales en Bs | El pie/resumen se expresan en **moneda base** (lo que se reparte/capitaliza); cada gasto se ve en su moneda | Es lo esperado; verifique la columna **Moneda** de cada gasto |
| «No se pudo recuperar la cuenta de EXCHANGE…» | El documento y el artículo no tienen cuenta de diferencia de cambio | Configure el mapeo `PURCHASE_INVOICE`/`PURCHASE_RECEIPT` `EXCHANGE_GAIN`/`EXCHANGE_LOSS` o la cuenta de cambio del artículo; la migración T1204 los crea si el plan tiene 4.2.1.01.007 / 6.2.1.01.009 |

---

## 6. Archivos tocados (mapa de la Fase 1)

### 6.1 Backend (`backend-erp`, sin commits)

| Archivo | Cambio |
|---|---|
| `src/common/accounting/purchases.journal-builder.ts` | FRC desde recepción: `fromReceiptCost`, GRIR por costo recibido, PV, FX (factura y recepción); `priceVarianceCredits` para el descuento de cabecera; fallback de cuenta de cambio por artículo; FX flujo A con `reserveExchangeRate`, `debitLocal`/`creditLocal` y línea solo local |
| `src/common/accounting-engine.service.ts` | `createPurchaseReceiptJournalEntry` y `createLandedCostJournalEntry` aceptan `projectId` y heredan proyecto/código a las líneas sin proyecto (`_inheritProjectToJournalLines`); tipo de línea de recepción con `id` y `reserveExchangeRate` |
| `src/common/accounting/landed-cost.journal-builder.ts` | Reparto por mayor residuo en moneda documento; `debitLocal`/`creditLocal` exactos; crédito con su base |
| `src/common/account-mappings.util.ts` | Defaults `EXCHANGE_GAIN`/`EXCHANGE_LOSS`/`EXCHANGE_DIFFERENCE` para `PURCHASE_INVOICE` y `PURCHASE_RECEIPT` |
| `src/purchase-invoices/purchase-invoices.service.ts` | `createFromOrder` honra `items[].price`; `update` honra precio y recalcula `cost`/`totalCost`/`totalCost` de cabecera; FRC desde recepción conserva el costo de la recepción **al crear (`createFromReceipt`) y al editar** (`cost` unitario de la recepción, `totalCost = unitario × qty`) |
| `src/purchase-receipts/purchase-receipts.service.ts` | Proyecto/dims al asiento en todas las rutas; guard FRC emitida; herencia OC/proyecto en manual desde FRC; `openQty` canónico; doble multi bloqueada; guards de FRC de avance; FX-A (`reserveExchangeRate` por `baseDocId`) |
| `src/landed-costs/landed-costs.service.ts` | Filtro `findProjectExpenses`; `projectCode` desde `Project`; anti-duplicado en create/update/apply; dims de gasto trazado y de recepción; `projectId`/dims/projectCode al asiento; `syncReceiptTotalCost` |
| `prisma/migrations/20261220010000_t1204_exchange_mappings_purchase/migration.sql` | Backfill idempotente de mapeos de cambio de compras (nueva, aditiva) |
| `test/purchase-import-fase1.e2e-spec.ts` | E2E nuevo de la cadena (13 casos, ver §7) |
| `src/common/accounting/purchases.journal-builder.spec.ts` (nuevo), `src/common/accounting/landed-cost.journal-builder.spec.ts`, `src/common/accounting-engine.service.spec.ts`, `src/landed-costs/landed-costs.service.spec.ts` (+162: 4 casos de anti-duplicado/filtro/proyecto) | Unitarios nuevos (ver §7) |
| `scripts/bulk-writes-baseline.json` | Baseline de `census:bulk` 282→283 sitios (movibles 0): los 3 `update` por fila nuevos ya existían como clase; el alta de un sitio se congela aquí (la cifra de `AGENTS.md`/figuras la ajusta root) |

### 6.2 Frontend (`erp-frontend`, sin commits)

| Archivo | Cambio |
|---|---|
| `src/app/pages/purchase-reserve-invoices/purchase-reserve-invoices-form.component.{ts,html}` | Confirmar FRC DRAFT (permiso, banner, diálogo, recarga, errores); `canEdit`/`isDraftDocument`; DRAFT sin Anular/Copiar a/Pago |
| `.../purchase-reserve-invoices.service.ts` | `confirm(id)` → `POST /purchase-invoices/:id/confirm`; estado `DRAFT` en el tipo |
| `.../purchase-reserve-invoices.component.{ts,html}` | Listado: etiqueta/color `DRAFT`, «Editar» para DRAFT, sin Anular/NC en DRAFT |
| `src/app/models/purchase-reserve-invoice.model.ts` | `PurchaseReserveInvoiceStatus` incluye `DRAFT` |
| `src/app/pages/purchase-receipts/purchase-receipts-form.component.{ts,html}` | `canCopyTo` = recepción CLOSED (sin `!esRecepcionDeFrc`); PDE habilitado en recepción de FRC; FRC/FCP deshabilitadas con tooltip/hint propios |
| `src/app/pages/landed-costs/landed-costs-form.component.{ts,html}` | Gastos en su moneda (`currency`/`amountBase`/`baseRate`); totales y pie en moneda base; columna Moneda; etiqueta del selector; edición recalcula `amountBase`; payload con `amountBase` solo para trazas |
| `src/app/models/landed-cost.model.ts` | Documenta `amount`/`amountBase`/`currency` de `LandedCostExpensePayload` |
| Specs: `purchase-reserve-invoices-form.component.spec.ts`, `purchase-reserve-invoices.service.spec.ts`, `purchase-reserve-invoices.component.spec.ts`, `purchase-receipts-form.component.spec.ts`, `landed-costs-form.component.spec.ts` | Casos nuevos de Confirmar, matriz «Copiar a», gastos USD (ver §7) |
| `e2e/purchase-import-frc-ui.spec.ts` (**nuevo**, lane root) | Playwright UI (2 casos): Confirmar FRC DRAFT → CLOSED; recepción de FRC → «Copiar a → Precio de Entrega» → `/landed-costs/new?receiptId=…` (ver §7.4) |
| `landed-costs-form.component.ts` / `.html` (ajuste del lane root) | Getter `baseCurrencySymbol` (`BOB → Bs`, otras monedas su código) en el resumen (Asignado a la mercadería / Diferencia); `html:195/:204` |

---

## 7. Pruebas y mediciones

### 7.1 Backend — E2E nuevo `test/purchase-import-fase1.e2e-spec.ts`

Casos (sobre `erp_test`, cadena real por API):

| Caso | Qué fija |
|---|---|
| **A** | OC → FRC DRAFT → Confirmar → Recepción multi: FRC sin stock; ALLOCATION 1 000 + IVA 130 / CxP 1 130; proyecto en todas las líneas; recepción a costo FRC (100/1 000), INV 1 000 / ALLOC 1 000, proyecto en las 2 líneas; OC FULL/FULL, `openQty` 0; 2.ª multi 400; saldos ALLOC 0, GRIR 0, INV 1 000, PV 0 |
| **A2** | FRC desde OC: PATCH precio 100→120 ⇒ `cost` 120, `totalCost` 1 200, subtotal 1 200, IVA 156, total 1 356; confirmar: ALLOC 1 200 + IVA 156 / CxP 1 356; recepción cuesta 120, ALLOC 0, INV 1 200; kardex 120 |
| **B1** | OC → Recepción → FRC iguales: recepción INV/GRIR con proyecto; FRC Dr GRIR 1 000 + IVA 130 / CxP 1 130; GRIR 0, PV 0, INV 1 000, ALLOC 0; OC FULL/FULL |
| **B2** | FRC desde recepción con descuento de línea 10 % en DRAFT: subtotal 900, IVA 117, total 1 017; `cost` 100 / `totalCost` 1 000 intactos; asiento Dr GRIR 1 000 + Dr IVA 117 / Cr CxP 1 017 / Cr PV 100; GRIR 0; PV −100; INV 1 000; cuadrado |
| **B3** | FRC parcial desde recepción (4 de 10): `cost` 100, `totalCost` 400; PATCH cantidad 5 y precio 120: subtotal 600, `cost` 100, `totalCost` 500; confirmar: GRIR 500 + PV 100 + IVA 78 / CxP 678; PV 100; INV 1 000; (GRIR Cr 500 = 5 unidades aún no facturadas) |
| **C** | FCP directa DRAFT 100 → PATCH 120 → confirmar: Dr INVENTORY 1 200 = kardex 120 × 10; proyecto en todas las líneas; OC 10/10/0 |
| **C2** | `createFromOrder` honra `items[].price` 130: price 130, cost 130, totalCost 1 300, subtotal 1 300 |
| **Manual desde FRC** | Hereda OC/proyecto; parcial 4/10: `receivedQty` 4, `invoicedQty` 10, `openQty` 0 (canónico; antes −4), OC PARTIAL/FULL; segundo parcial 6/10 cierra OC y FRC (`openQty` 0, `lineStatus=CLOSED`); 3.ª recepción 400 |
| **Manual desde FRC parcial** | FRC 4/10: `receivedQty` 4, `invoicedQty` 4, `openQty` 6, OC PARTIAL/PARTIAL; el resto (6) se recibe directo de la OC; OC `receivedQty` 10, `invoicedQty` 4, `openQty` 0, receipt FULL / invoice PARTIAL |
| **from-multi-order con FRC de avance** | 400 «Factura de Reserva activa» que nombra la FRC; no crea recepción |
| **Precio de Entrega** | Proyecto/código y dims en el asiento; filtro de `project-expenses`; `totalCost` de recepción; anti-duplicado en create/update/apply y en payload; cancel restaura |
| **FX (flujo B)** | Recepción USD 6,96 → FRC 7,10: GRIR 1 000 USD / `debitLocal` 6 960; IVA `debitLocal` 923; CxP M/E 1 130 USD / `creditLocal` 8 023; pérdida de cambio 140; GRIR 0 en documento y base; PV 0; INV base 6 960; base 8 023; proyecto en todas las líneas |
| **FX-A (flujo A)** | Recepción desde FRC con tasa distinta (1 000 USD): Dr INVENTORY 1 000 USD / `debitLocal` 7 250; Cr ALLOCATION 1 000 USD / `creditLocal` 6 960; Cr EXCHANGE_GAIN 290 (solo `creditLocal`); ALLOCATION 0 en base; base 7 250 = 7 250; proyecto en las 3 líneas; OC 10/10/0 |

**Resultado de la corrida (árbol final, 2026-12-20):** **PASS — 12 suites / 108 tests** en dos
corridas posteriores al último ajuste de código (`createFromReceipt`, 02:03):
`e2e-final-2.log` **6 suites / 89 tests** (`purchase-import-fase1` **13/13**,
`purchase-flow`, `landed-costs`, `f2-reserva-factura-final`, `document-copy-purchases`,
`discount-propagation`) y `e2e-final-3.log` **6 suites / 19 tests** (`purchase-foreign-currency`,
`t276`, `t289c`, `n07`, `t277a-receipt-invoicedqty-frc`, `frc-tracking-inheritance`). La corrida
previa `e2e-final-1.log` dio **9 suites / 73 tests** (incluida `purchase-import-fase1` 13/13;
válida para el árbol de 01:45-01:48) y `e2e-extra-1.log` **3 suites / 35**. En `e2e-fase1-4.log`
(12/13) solo falló FX-A por una tasa duplicada del arnés (corregido con `upsert`); FX-A pasó aislado
(`e2e-fase1-fxa.log`, 1/1). B3 se corrigió en el arnés (el GRIR de una FRC parcial es Cr 500 por las
5 unidades no facturadas, no 0). El `exit 1` del wrapper de PowerShell es el aviso de Prisma en
stderr; el veredicto es el resumen de Jest.

### 7.2 Backend — unitarios nuevos

- `src/common/accounting/purchases.journal-builder.spec.ts` (**nuevo**, 18 `it`): FRC desde recepción
  con descuento de línea/cabecera, cantidad parcial, TC distinto (ambos signos) y combinado, importes
  iguales (R28-B/f2), FRC sin recepción, IVA no computable, fallback de cuenta de cambio por
  artículo, y FX flujo A (6,96→7,25 / inverso / 2 líneas de 1,01 USD / misma tasa / sin
  `reserveExchangeRate` / recepción normal).
- `src/common/accounting/landed-cost.journal-builder.spec.ts` (+7): major residue TC 6,96 y 6,90 con
  2 y 3 líneas, inventario + COGS, varios gastos, moneda base.
- `src/common/accounting-engine.service.spec.ts` (159 tests en total, con los nuevos de T1204): FRC
  desde recepción (descuento línea/cabecera, parcial, TC distinto, cabecera + TC), importes iguales,
  IVA no computable, herencia T1005 de proyecto, FX flujo A en la fachada (5 casos, `:4751`) y PDE
  con TC ≠ 1.
- `src/landed-costs/landed-costs.service.spec.ts` (+162 líneas, **4 casos nuevos**, 13 en total):
  anti-duplicado del gasto trazado (create/update/apply/payload), filtro de inventariables,
  `projectCode`/dims y `totalCost` de recepción.
- **Ejecución:** `src/common/accounting` + `accounting-engine.service.spec.ts` → **14 suites / 259
  tests passed**; focalizados `purchases.journal-builder.spec.ts` (18) + `landed-cost.journal-builder.spec.ts`
  (9) + `accounting-engine.service.spec.ts` (159) → **3 suites / 186 tests passed** en 5,88 s
  (`unit-journal-engine.log`; el exit 1 del wrapper de PS es el aviso `ts-jest` por stderr).
  **Suite completa del backend (`unit-full.log`):** **416 suites / 5 586 tests passed** (149,274 s;
  incluye los 4 unitarios nuevos de `landed-costs`). **Corrida propia sobre el árbol final**
  (`unit-final-2.log`, tras el ajuste de `createFromReceipt`): los 6 specs de servicios +
  contabilidad → **6 suites / 232 tests passed** (11,496 s; antes del ajuste daban 228).
  `tsc` spec/tools exit 0; eslint 0/0; `audit:money` del builder 0; `audit:non-null` 1095 sin subir.

### 7.3 Backend — regresiones dirigidas (logs en `%TEMP%\purchase-audit-fase1\`)

- **Corrida final del árbol (posterior al último cambio de código):**
  `e2e-final-2.log` **6 suites / 89 tests**, 258,335 s — `purchase-import-fase1` **13/13**,
  `purchase-flow` **17/17**, `landed-costs` **10/10**, `f2-reserva-factura-final` **5/5**,
  `document-copy-purchases` **14/14**, `discount-propagation` (30);
  `e2e-final-3.log` **6 suites / 19 tests**, 193,311 s — `purchase-foreign-currency` **5/5**,
  `t276` **3/3**, `t289c` **4/4**, `n07` **2/2**, `t277a-receipt-invoicedqty-frc`, `frc-tracking-inheritance`.
  Total: **12 suites / 108 tests passed**.
- **Corrida previa `e2e-final-1.log`** (árbol de 01:45-01:48): 9 suites, **73/73** tests, 335,785 s —
  `purchase-import-fase1` 13, `purchase-flow` 17, `landed-costs` 10, `f2` 5,
  `document-copy-purchases` 14, `purchase-foreign-currency` 5, `t276` 3, `t289c` 4, `n07` 2.
- `e2e-prioritarios-1.log` (corrida previa): `purchase-flow` 17/17, `f2` 5/5, `landed-costs` 10/10
  (32/32).
- `e2e-resto-1.log` (corrida previa): 27/28; el único fallo fue `document-copy-purchases` porque
  `erp_test` aún estaba en 133 migraciones y faltaban los mapeos nuevos (`No se pudo recuperar la
  cuenta de EXCHANGE_DIFFERENCE del documento`). Aplicada la migración (134), `document-copy-purchases`
  pasó **14/14** en `e2e-doc-copy-y-fase1-2.log` y en la corrida final.
- `e2e-extra-1.log` (corrida previa): `t277a-receipt-invoicedqty-frc`, `frc-tracking-inheritance` y
  `discount-propagation` → **3 suites / 35 tests passed** (123,678 s).

### 7.4 Frontend

- **Karma focalizada** (`fe-karma.log`): **TOTAL: 168 SUCCESS**, `KARMA_EXIT=0` — spec del formulario
  FRC (6 casos nuevos con template real: DRAFT editable + botón; DRAFT en lectura; clic → servicio +
  toast + recarga + CLOSED + botón desaparece; CLOSED sin botón; sin permiso sin botón + motivo;
  error con mensaje del backend sin recarga y sigue DRAFT), servicio FRC (`confirm` → POST
  `/purchase-invoices/42/confirm` con `{}`), listado FRC, mapper, formulario de recepción (matriz
  «Copiar a» de recepción nacida de FRC: `canCopyTo` true, PDE true, FRC/FCP false, devolución true;
  navegación PDE → `/landed-costs/new?receiptId=1`; recepción normal conserva la matriz; anulada
  bloquea todo; DOM real del menú) y formulario de Precio de Entrega (7 casos USD: 300 BOB con TC
  6,96 → `amount 300/BOB`, `amountBase 300`, total 300, payload/preview con `amountBase: 300` y
  nunca 2 088; gasto manual USD 100 → sin `amountBase`, total 696; gasto de factura USD con TC 7,10
  → `amountBase` 710; editar 100→200 recalcula 710→1 420; BOB manual y de proyecto sin cambios).
- `fe-tsc-app.log`: `TSC_APP_EXIT=0`; `fe-tsc-spec.log`: `TSC_SPEC_EXIT=0`; `fe-eslint.log`:
  `ESLINT_EXIT=0` (16 ficheros); `fe-prettier-check.log`: OK; `fe-audit-copy.log`: 0 hallazgos;
  `fe-audit-a11y.log`: 0 hallazgos.
- **`fe-audit-money.log`: ROJO ajeno** al lane — 2 hallazgos R1 en `pos/pos.component.ts:2933` y
  `pos/components/pos-product-modal.component.ts:630` (prexistentes, no modificados; baseline 0). No
  hay hallazgos en los ficheros tocados.
- **Playwright UI (corrida del root, 2026-12-20):**
  - **Nuevo spec `erp-frontend/e2e/purchase-import-frc-ui.spec.ts` (2 casos, `pw-import-ui-2.log`):**
    **2/2 PASS** — **P0-1:** FRC en borrador → botón **Confirmar** + diálogo «Sí, confirmar» →
    `POST /purchase-invoices/:id/confirm` → estado **CLOSED** y el botón Confirmar desaparece;
    **P0-2:** recepción multi desde FRC → «Copiar a» visible, **Precio de Entrega** habilitado y el
    clic navega a `/landed-costs/new?receiptId={id}`; FRC y FCP **deshabilitadas**
    (`aria-disabled=true`).
  - En la misma corrida `e2e/purchase-reserve-invoice-from-order-ui.spec.ts` → **1/1 PASS**.
  - `e2e/landed-cost-ui.spec.ts` falló **1 caso** (corrida `pw-import-ui-2.log`: **4 passed / 1
    failed**) por un cambio cosmético del resumen: el `{{ baseCurrency }}` mostraba «BOB 261,00»
    donde la UI/prueba esperaban «Bs 261,00». **Corregido por el lane root** con el getter
    `baseCurrencySymbol` (`landed-costs-form.component.ts:463-465`: `BOB → Bs`, otras monedas su
    código) usado en `landed-costs-form.component.html:195` (Asignado a la mercadería) y `:204`
    (Diferencia); `tsc app` 0 y Karma landed-costs spec **28/28** OK. Re-ejecución
    `pw-landed-ui-3.log`: **2/2 PASS**.
  - **Resultado final:** nuevo spec **2/2** + reserve-from-order **1/1** + landed-cost-ui **2/2**.

### 7.5 Estado de verificación al cierre de la documentación

| Comprobación | Resultado | Log / evidencia |
|---|---|---|
| E2E `purchase-import-fase1` | **13/13** en el árbol final (`e2e-final-2.log`: 6 suites / 89 tests; con `e2e-final-3.log` 6/19 → **12 suites / 108 tests**); la corrida previa `e2e-final-1.log` dio 9/73 | `e2e-final-2.log`, `e2e-final-3.log`; FX-A aislado `e2e-fase1-fxa.log` 1/1 |
| Unitarios backend (builder/engine/PDE) | **3 suites / 186 passed** focalizados (engine 159, purchases 18, landed 9); `src/common/accounting` + engine **14 suites / 259 passed**; servicios + contabilidad **6 suites / 232 passed** en el árbol final (`unit-final-2.log`; 228 antes del ajuste); **suite completa 416 suites / 5 586 tests** (`unit-full.log`) | `unit-journal-engine.log`, `unit-1.log`, `unit-final-2.log`, `unit-full.log` |
| Regresiones backend (ver §7.3) | **`e2e-final-2.log` 6 suites / 89 + `e2e-final-3.log` 6 suites / 19 = 12 suites / 108 tests** (incluye `purchase-import-fase1` 13, `purchase-flow` 17, `landed-costs` 10, `f2` 5, `document-copy-purchases` 14, `discount-propagation` 30, `purchase-foreign-currency` 5, `t276` 3, `t289c` 4, `n07` 2, `t277a` 1, `frc-tracking-inheritance` 4) | `e2e-final-2.log`, `e2e-final-3.log` |
| Karma focalizada FE | 168/168 | `fe-karma.log` |
| `tsc` app/spec, eslint, prettier, copy, a11y (FE) | verdes | `fe-*.log` |
| `audit:money` FE | rojo ajeno (2 R1 en POS) | `fe-audit-money.log` |
| Playwright UI | nuevo spec `purchase-import-frc-ui.spec.ts` **2/2** (P0-1 Confirmar FRC DRAFT → CLOSED; P0-2 recepción de FRC → «Copiar a → Precio de Entrega» → `/landed-costs/new?receiptId=…`); `purchase-reserve-invoice-from-order-ui` **1/1**; `landed-cost-ui` **2/2** tras corregir `baseCurrencySymbol` (BOB→Bs); corrida `pw-import-ui-2.log` 4 passed/1 failed cosmético → `pw-landed-ui-3.log` 2/2 | `pw-import-ui-2.log`, `pw-landed-ui-3.log` |
| `audit:encoding:check` (raíz) | verde al cierre de esta documentación | `npm run audit:encoding:check` |

---

## 8. Límites y Fase 2 pendiente (lo que NO corrigió la Fase 1)

La Fase 1 cierra los bloqueantes medidos de importación/costo. Quedan **declarados** (no se tocaron).
**Estado tras la Fase 2 (T1205, 2026-12-20):** el plan
[`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) resolvió los puntos 1–6 y 9
(anotados abajo con «→ **Resuelto en Fase 2**»); siguen abiertos 7 (UOM en multi), 8 (guardas de
estado), 10 (F4), 11 (F3), 12 (rojo ajeno de `audit:money` FE), 13 (edición fuera de DRAFT/OPEN) y 14
(precio editable en FRC desde recepción, por diseño). Se conserva el texto original de la Fase 1.

1. **Anulación del PDE con stock vendido** (D8 de `landed-cost.md`): anular devuelve el capitalizado
   sobre la existencia actual; con 9 de 10 vendidas el avg queda en 0 y GL −35; con 6 vendidas, avg
   77,5 y GL 310 (lo correcto sería 100/400). Reversa por el importe aplicado, no por la partición
   histórica. → **Resuelto en Fase 2 (T1205)**: reversa proporcional a la existencia actual + asiento
   de reclasificación Inventario↔COGS (avg 100, Inv 400, COGS 600, Flete 0 en el caso 6/10).
2. **TC de la recepción vs TC del PDE al aplicar/anular** (D7): `apply` convierte el costo de la
   recepción con el TC del PDE; si difiere, el kardex y `Stock.avgCost` quedan con otro TC y al
   anular no restauran igual. La Fase 1 no toca el TC del PDE. → **Resuelto en Fase 2 (T1205)**: la
   recepción se convierte con su tasa histórica (`PurchaseReceipt.exchangeRate`); el asiento del PDE
   sigue a la suya.
3. **Kardex con dos líneas del mismo artículo** (D10): `StockMovement.updateMany` deja
   `unitCostAfter` de la última línea (120 vs avg 113,333). → **sigue abierto** (no se tocó en Fase 2).
4. **`entersPurchaseBooks=false`** (N07/H8): el IVA se capitaliza en el débito de GRIR/INVENTORY,
   pero `cost`/kardex no lo incluyen → GL > kardex. El builder ya capitaliza el IVA en GRIR y calcula
   el PV desde el costo recibido; el kardex sigue sin IVA. → **Resuelto en Fase 2 (T1205)**: el IVA no
   computable suma a `cost`/`totalCost` (GL = kardex; N07 200,00 vs 175,30 fiscal) en
   manual/orden/cotización/multi/PATCH; la FRC no aplica.
5. **Bypass de T865 por `/purchase-invoices/manual`** con `purchaseReceiptItemId`/`purchaseReceiptId`
   e `isReserve='N'`: sigue aceptado; no mueve stock pero postea GRIR/IVA/CxP y puede duplicar
   CxP/IVA/sobre-facturar. Endpoints dedicados (`from-receipt`, `from-multi-receipt`) sí responden
   400. → **Resuelto en Fase 2 (T1205)**: `/manual` responde 400 accionable cuando la compra directa
   referencia recepción/FRC (cabecera, línea o alias); la FRC manual (`isReserve:'Y'`) sigue permitida.
6. **Defaults `isReserve` inconsistentes**: `from-quotation`, `from-multi-quotation` y
   `from-multi-order` por defecto `Y` (FRC); `from-order` simple `N` (FCP); el formulario genérico
   no envía `isReserve`. La matriz de flujos documenta el comportamiento real. → **Resuelto en Fase 2
   (T1205)**: los tres nacen `N` (FCP directa); la FRC se pide explícita o por el wrapper.
7. **UOM en multi** (`from-multi-reserve-invoice`/`from-multi-order` no convierten
   `resolveQty`/`resolveUnitCost`; D9 de `import-flow.md`). → **sigue abierto**.
8. **Guardas de estado entre PDE y recepción/FRC/NC** (D11): no hay guarda al anular la recepción o
   la FRC después de aplicar el PDE, ni al anular el PDE si se anuló la recepción; `apply` de una
   FRC/FCP DRAFT también podía costear un documento sin asiento (D9 de `landed-cost.md`).
   → **sigue abierto**.
9. **Facturas `DRAFT` como candidatas** en `project-expenses` (D9 de `landed-cost.md`): se excluyen
   anuladas, pero no se filtra por `OPEN/CLOSED`; el anti-duplicado sí rechaza anuladas y de otro
   proyecto. → **Resuelto en Fase 2 (T1205)**: solo `OPEN`/`CLOSED`, no anuladas; cuenta de la línea o
   del asiento POSTED.
10. **F4 (P2) — informe «Importación por proyecto»** (gastos vs capitalizado vs COGS vs existencia
    valorizada) y enganche con G2, sin empezar (ver `plan-g1-precio-entrega.md`). → **sigue abierto**.
11. **F3 (P1) — origen Factura de Compra** en el PDE, costeo por lote/serie, **dimensiones por línea
    de gasto** (hoy se heredan de la línea trazada/de recepción y se capturan; no hay matriz por
    línea), import/export del maestro de tipos. El plan G1 los declara vigentes. → **sigue abierto**.
12. **Rojo preexistente de `audit:money` FE** (2 R1 en POS, ajeno a T1204): no se tocó; su corrección
    es de otro frente. → **sigue igual** (también ajeno a T1205).
13. **Edición de precio fuera de DRAFT/OPEN no contabilizado:** una factura ya contabilizada no se
    edita por esta vía (T718); la corrección es NC/anulación. → **sigue igual**.
14. **Precio editable en FRC desde recepción** no cambia el costo de inventario (por diseño): el
    costo lo fijó la recepción; el precio de la factura va a CxP/IVA y la diferencia a
    `PRICE_VARIANCE`. → **sigue igual** (es diseño).

---

## 9. Criterios de aceptación (verificables)

1. **Flujo A:** OC → FRC confirma desde la pantalla → recepción (multi o manual) cuesta lo que la FRC,
   ALLOCATION netea 0 (a la misma tasa), la OC queda FULL/FULL con `openQty` 0 y la 2.ª recepción es
   400. ✅ E2E A / Manual desde FRC.
2. **Flujo B:** recepción → FRC con descuento/cantidad/precio distinto deja GRIR 0 en lo facturado,
   `PRICE_VARIANCE` por la diferencia y la diferencia de tasa en `EXCHANGE_GAIN`/`EXCHANGE_LOSS`; el
   inventario no se mueve. ✅ E2E B1/B2/B3/FX.
3. **Local:** FCP directa con precio editado en DRAFT tiene Dr INVENTORY = kardex = `totalCost`;
   `createFromOrder` honra `items[].price`. ✅ E2E C/C2.
4. **PDE:** el asiento cuadra con TC ≠ 1 y ≥ 2 líneas; proyecto en todas las líneas; dims del gasto
   trazado en el crédito y de la recepción en COGS; doble gasto 400; `project-expenses` sin
   inventariables; `totalCost` de recepción = Σ líneas tras apply/cancel. ✅ E2E PDE + unitarios.
5. **UI:** Confirmar FRC DRAFT (con permiso, banner, error); recepción nacida de FRC con «Copiar a →
   Precio de Entrega»; gastos del proyecto en USD sin doble conversión. ✅ Karma **168/168**;
   Playwright UI **nuevo spec 2/2 + reserve-from-order 1/1 + landed-cost-ui 2/2** (ver §7.4 y §7.5).
6. **Sin regresiones:** `purchase-flow`, `f2`, `landed-costs`, `document-copy-purchases`,
   `purchase-foreign-currency`, `t276`, `t289c`, `n07` en verde. ✅ §7.3.
7. **Codificación:** `npm run audit:encoding:check` verde tras la documentación.

---

## 10. Referencias

- Informe de auditoría: `%TEMP%\purchase-audit\INFORME-VALIDACION-COMPRAS-IMPORTACION.md` (y los tres
  informes de lane `import-flow.md`, `landed-cost.md`, `local-and-coverage.md`).
- Evidencia de esta fase: `%TEMP%\purchase-audit-fase1\` (logs E2E, Karma, tsc, eslint, prettier,
  `fe-resumen.md`) y `%TEMP%\purchase-audit-fase1\e2e-fase1-*.log`.
- Plan G1: [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md).
- Fase 2: [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) (T1205).
- Matriz de flujos: [`matriz-flujos.md`](matriz-flujos.md).
- Manual de compras: [`07-compras.md`](../user-manual/07-compras.md).
- Asientos: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §5, §6, §6.b, §7.b.
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §3.
- Dimensiones: [`guia-dimensiones-automaticas.md`](../guides/guia-dimensiones-automaticas.md) §9.3, §9.6.
- Ledger: `AUDIT.md` **T1204** y **T1205**; CHANGELOGs backend **#113** y **#114**, frontend **#129**
  y **#130**.
