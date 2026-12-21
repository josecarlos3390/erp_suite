# Plan — Fase 3 del flujo de compras / importación: ciclo de vida post-costeo (T1206)

> **Estado:** implementada, testeada y documentada el **2026-12-20** (pedido del usuario: «vamos con
> lo recomendado», tras la Fase 2 / T1205b). **Backend HEAD final `296f2bbe`** (código `49692adc` + cierre de CHANGELOG #115 en `296f2bbe`; push verificado en origin y deploy) · **raíz `d93919f`**
> (commit de documentación; el cierre va en el commit siguiente) · **frontend sin cambios**.
> **Antecedentes:** [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md) (T1204) y
> [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) (T1205/T1205b; su §7.3
> —D11— queda resuelto aquí).
> **Continuación:** el límite **F4** (informe «Importación por proyecto») que esta fase dejó pendiente
> se implementó después en **T1207** — ver
> [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md).
> **F3.2** (origen Factura de Compra directa, almacén transitorio operativo y asiento preliminar)
> se implementó después en **T1209** — ver [`plan-importacion-f3.md`](plan-importacion-f3.md)
> §10–§14; **F3.3 (costeo por lote/serie) sigue pendiente**. Las guardas T1206 de esta fase se
> extendieron a la FCP de origen en T1209 (`LandedCost.purchaseInvoiceId`).
> **Evidencia:** `%TEMP%\purchase-audit-fase2\` (`be-lifecycle-e2e-spec-1/2/3.log`,
> `be-lifecycle-e2e-regression-1/2.log`, `be-lifecycle-gates-1.log`, `be-lifecycle-INFORME.md`).

---

## 0. Resumen para decidir (leer primero)

| Pedido / decisión | Qué quedó implementado | Evidencia |
|---|---|---|
| **Guardas de estado PDE ↔ Recepción / FRC / FCP / Devolución / NC** (D11, el pendiente que dejó la Fase 2) | Regla conservadora: **mientras haya un PDE `APPLIED` sobre una recepción no se cancela la recepción, ni las facturas vinculadas (gasto o mercadería), ni se crean/anulan devoluciones o NC que afecten ese flujo: primero se anula el PDE**. `apply` exige recepción `CLOSED`, facturas de gasto `OPEN`/`CLOSED` y sin devolución ni NC activas en el flujo. 400 con mensaje accionable y **nombre del PDE** | E2E lifecycle **9/9** (3 corridas); unit focales **155/155** |
| **Revisión de devoluciones, NC y pagos con PDE aplicado** | **Pagos (`outgoing-payments`) sin cambios y permitidos** sobre la FRC con PDE `APPLIED`: el mapa muestra `OUTGOING_PAYMENT` junto a `LANDED_COST`, el saldo baja y **costo/avg/asiento del PDE quedan intactos**; anular el pago también se permite. Devoluciones y NC quedan bloqueadas mientras el PDE siga aplicado (crear y anular). **Sin bugs de producción** en pagos, devoluciones ni NC | E2E lifecycle casos 1–3 y 9; `be-lifecycle-INFORME.md` |
| **¿Recálculo automático de devoluciones/NC ya existentes?** | **No se implementó.** La decisión acordada es la guarda conservadora: primero se anula el PDE y luego se opera el documento; el sistema no recalcula ni reescribe documentos históricos | §4, §7 |
| **Documentos históricos inconsistentes de UAT** (p. ej. `PDE-1 APPLIED` con `DVC-1`) | **No se tocaron.** Sin migración ni backfill; el smoke de UAT fue de solo lectura y el caso legado sigue igual | §4.4, §5.2 |

**Lo que NO se hizo:** recálculo automático de devoluciones/NC; migración de datos legados; cambios
de frontend (la UI ya muestra el 400 del backend); cambios de schema; UOM en multi; kardex con dos
líneas del mismo artículo; F3 (en la Fase 2, §7; **F3.2 se implementó después en T1209** y F3.3
sigue pendiente) y **F4** (informe «Importación por
proyecto»: **resuelto después en T1207**, ver
[`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md); su enganche con G2 sigue
pendiente).

---

## 1. Contexto y decisión

La Fase 2 dejó declarado **D11**: no había guarda al anular la recepción o la FRC después de aplicar
el PDE, ni al anular el PDE si se anuló la recepción; `apply` podía costear una factura de gasto
`DRAFT` (sin asiento) o una recepción no cerrada. Tras la Fase 2/T1205b el usuario eligió **«lo
recomendado»**: guardas de estado y revisión de devoluciones, NC y pagos cuando hay un PDE aplicado.

**Decisión de producto (conservadora).**

1. Un PDE `APPLIED` **congela** su flujo: recepción, facturas vinculadas (de mercadería o de gasto) y
   devoluciones/NC que lo afecten no se crean ni se anulan hasta **anular el PDE** (que restaura
   costo, kardex y asiento).
2. `apply` solo procede sobre una **recepción `CLOSED`**, con sus **facturas de gasto
   contabilizadas** (`OPEN`/`CLOSED`) y **sin devolución ni NC activas** en el flujo.
3. **Los pagos sobre la FRC no se bloquean**: pagar/cobrar es un hecho de tesorería que no cambia el
   costeo. El mapa debe seguir mostrando ambos nodos.
4. **No hay recálculo automático** de devoluciones/NC existentes ni migración de casos legados.

El alcance es **solo backend**: el 400 viaja por el contrato de error existente y la UI ya lo muestra;
no se tocó `erp-frontend`.

---

## 2. Reglas de estado y mensajes exactos

**Regla única.** Mientras exista un PDE `APPLIED` en el flujo, la acción se rechaza con **400** y un
mensaje que **nombra el PDE** y dice qué hacer («Anule primero el Precio de Entrega.»). Todas las
guardas corren **dentro de la transacción** del servicio que actúa, sobre el estado fresco del
documento.

### 2.1 Cancelaciones y altas bloqueadas por un PDE aplicado

| Documento / acción | Guarda | Mensaje exacto (400) |
|---|---|---|
| Recepción `POST /purchase-receipts/:id/cancel` | `findAppliedLandedCostForReceipt`: PDE `APPLIED` de la recepción | `No se puede cancelar la recepción porque tiene el Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| Factura `POST /purchase-invoices/:id/cancel` (FCP o FRC unificadas) | `findAppliedLandedCostForInvoices`: la factura es **gasto** de un PDE `APPLIED` **o** está ligada a una recepción con PDE `APPLIED` (4 caminos, §3) | `No se puede anular la factura porque está vinculada al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| Devolución `POST /purchase-returns` | PDE `APPLIED` en alguna recepción o factura referenciada (cabecera `purchaseReceiptId` + líneas `baseDocType` `PURCHASE_RECEIPT` / `PURCHASE_INVOICE` / `PURCHASE_RESERVE_INVOICE`) | `No se puede crear la devolución de compra: el documento está vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| Devolución `POST /purchase-returns/from-receipt/:id` | PDE `APPLIED` de la recepción (tras validar que la recepción es `CLOSED`) | El mismo mensaje de **crear** devolución |
| Devolución `POST /purchase-returns/:id/cancel` | PDE `APPLIED` en las recepciones/facturas que referencia la devolución | `No se puede anular la devolución de compra: el documento está vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| NC `POST /purchase-credit-notes` (cabecera `purchaseInvoiceId`/`purchaseReserveInvoiceId` + líneas base) | `findAppliedLandedCostForInvoices` sobre las facturas referenciadas | `No se puede crear la nota de crédito: el documento está vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| NC `POST /purchase-credit-notes/from-invoice/:id` | PDE `APPLIED` de la factura origen | El mismo mensaje de **crear** NC |
| NC `POST /purchase-credit-notes/:id/cancel` | PDE `APPLIED` en las facturas de la NC (cabecera + líneas) | `No se puede anular la nota de crédito: el documento está vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |

**Orden con otras guardas.** En la anulación de factura, el guardia previo **T411**
(`assertNoLiveEffectsOnAnnulment`, antes de la transacción) corre antes que la guarda del PDE: si la
factura tiene **pago activo**, gana el mensaje de pagos («…tiene N pago(s) aplicado(s)… Anule primero
el pago…»); la guarda del PDE es el mensaje cuando no hay pago activo. En devoluciones/NC la guarda
T1206 está al inicio de la validación (antes de fecha/plazo y del alta), para que el mensaje
accionable sea el del PDE.

### 2.2 `apply` del PDE — requisitos de estado

| Situación | Mensaje exacto (400) |
|---|---|
| Recepción vinculada ausente | `No se puede aplicar el Precio de Entrega: la recepción vinculada ya no existe.` |
| Recepción `CANCELLED` | `No se puede aplicar el Precio de Entrega: la recepción {REC} está anulada.` |
| Recepción no `CLOSED` (p. ej. `OPEN`) | `No se puede aplicar el Precio de Entrega: la recepción {REC} está en estado {STATUS}; solo se costea una recepción cerrada.` |
| Factura de gasto vinculada ausente | `No se puede aplicar el Precio de Entrega: la factura de gasto vinculada ya no existe.` |
| Factura de gasto en `DRAFT`, `CANCELLED` u otro estado no `OPEN`/`CLOSED` | `No se puede aplicar el Precio de Entrega: la factura de gasto {FACTURA} está en estado {STATUS}; solo se capitalizan facturas contabilizadas (OPEN/CLOSED).` |
| Devolución activa sobre la recepción | `No se puede aplicar el Precio de Entrega: existe la devolución de compra {DEV} activa sobre la recepción. Anule primero la devolución.` |
| NC activa en una factura del flujo (facturas ligadas a la recepción + facturas de gasto del PDE) | `No se puede aplicar el Precio de Entrega: existe la nota de crédito {NC} activa vinculada a una factura del flujo. Anule primero la nota de crédito.` |

La recepción se lee **una sola vez** en `apply`: la misma fila (`exchangeRate`) alimenta el TC
histórico de D7. Las comprobaciones de gasto, devolución y NC se suman a las validaciones previas
(estado del PDE, gastos/líneas no vacíos, anti-duplicado `assertExpenseTraceUnique`, proyecto).

### 2.3 `cancel` del PDE — requisitos de estado

| Situación | Mensaje exacto (400) |
|---|---|
| Recepción vinculada ausente | `No se puede anular el Precio de Entrega: la recepción vinculada ya no existe.` |
| Recepción no `CLOSED` (p. ej. `CANCELLED`) | `No se puede anular el Precio de Entrega: la recepción {REC} está en estado {STATUS}; no se puede restaurar su costo.` |

Anular el PDE **no se bloquea** por devoluciones/NC existentes: debe seguir siendo posible para
regularizar el flujo. D8 (stock vendido) y la reversa contable siguen como en T1205.

---

## 3. Helper y arquitectura

**Nuevo** `backend-erp/src/common/landed-cost-lifecycle.util.ts` (**438 líneas**; spec propio con
**21 tests**): helper **solo de lectura**, sin lógica de negocio ni escrituras, que reúne los vínculos
del ciclo de vida PDE ↔ Recepción / FRC / FCP / Devolución / NC. Recibe `tx: Prisma.TransactionClient`
y `tenantId` en toda consulta; las lecturas en lote llevan cota **`LIFECYCLE_LINK_CAP = 200`**
(`take`), y las que devuelven una referencia usan `findFirst` con `orderBy: { id: 'asc' }` para ser
deterministas.

Funciones exportadas:

- `findAppliedLandedCostForReceipt` / `findAppliedLandedCostForReceipts` — PDE `APPLIED` de una
  recepción o del primer lote de recepciones.
- `linkedReceiptIdsForInvoices` — recepciones ligadas a facturas por **cuatro caminos persistidos**:
  (a) `PurchaseInvoice.purchaseReceiptId`; (b) `PurchaseInvoiceItem.purchaseReceiptItemId` →
  `PurchaseReceiptItem.purchaseReceiptId`; (c) `DocumentLink` en ambos sentidos recepción ↔
  factura/FRC; (d) `PurchaseReceiptItem.baseDocType` factura/FRC y `baseDocId`.
- `findAppliedLandedCostForInvoices` — (1) alguna factura es **gasto** de un PDE `APPLIED`
  (`LandedCostExpense.purchaseInvoiceId`); (2) si no, alguna recepción ligada a las facturas tiene un
  PDE `APPLIED`.
- `linkedInvoiceIdsForReceipt` — inverso de los cuatro caminos (cabecera, `DocumentLink` en ambos
  sentidos, `PurchaseReceiptItem` con base factura/FRC, `PurchaseInvoiceItem.purchaseReceiptItemId`).
- `findActivePurchaseReturnForReceipt` / `findActivePurchaseReturnsForReceipts` — devolución activa
  (`status != CANCELLED`) por cabecera `purchaseReceiptId` o líneas `PURCHASE_RECEIPT`.
- `findActivePurchaseReturnsForInvoices` — devolución activa cuyas líneas apuntan a facturas.
- `findActiveCreditNoteForInvoices` — NC activa por cabecera (`purchaseInvoiceId` /
  `purchaseReserveInvoiceId`) o líneas base factura/FRC.
- `findActiveCreditNotesForReceipt` — resuelve las facturas ligadas a la recepción y consulta.
- `collectLandedCostDocumentRefs(lines, purchaseReceiptId?)` — separa ids de recepción y de factura
  de un conjunto de líneas; lo usan las guardas de devoluciones y NC.

**Dónde viven las guardas** (cada servicio conserva sus mensajes):

- `landed-costs.service.ts`: `apply` (recepción/gastos/devolución/NC y reutiliza la fila para D7);
  `cancel` (recepción existente y `CLOSED`).
- `purchase-receipts.service.ts`: `cancel` (PDE `APPLIED`).
- `purchase-invoices.service.ts`: `cancel` (FCP/FRC: gasto del PDE o recepción ligada).
- `purchase-returns.service.ts`: guarda común `assertNoAppliedLandedCostForReturn` en `create`,
  `createFromReceipt` y `cancel`.
- `purchase-credit-notes.service.ts`: guarda común `assertNoAppliedLandedCostForCreditNote` en
  `create`, `createFromInvoice` y `cancel`.

**Sin cambios** en `outgoing-payments`, schema Prisma, migraciones ni frontend. El único ajuste
colateral de declaraciones es el **re-anclaje** de `backend-erp/scripts/derived-invariants.declarations.json`
(citas de `landed-costs` desplazadas por las líneas nuevas; el gate queda en **82/0**).

---

## 4. Revisión de devoluciones, NC y pagos con PDE aplicado

### 4.1 Pagos (`outgoing-payments`) — permitidos, sin cambios

No se tocó el servicio de pagos. El E2E lo verifica con el PDE ya `APPLIED`:

- `POST /api/outgoing-payments` contra la FRC (`purchaseReserveInvoiceId`, normalizado a
  `purchaseInvoiceId` de la línea) → **201 `POSTED`**; la FRC queda con `balanceDue = 0`
  (`paidAmount = total`).
- `Stock.avgCost = 125` e Inventario `1250` **no cambian**; el asiento del PDE sigue `POSTED` y el
  PDE sigue `APPLIED`.
- El grafo `GET /document-flow/PURCHASE_RESERVE_INVOICE/:id/graph` incluye
  **`OUTGOING_PAYMENT:{id}`** y **`LANDED_COST:{id}`** (además de FRC, Recepción y OC), con aristas
  pago↔FRC, FRC↔Recepción y Recepción↔PDE.
- **Anular el pago con PDE aplicado → 201 `CANCELLED`**: la FRC vuelve a `balanceDue = total`; avg
  125, PDE `APPLIED` y asiento `POSTED` intactos.
- Con PDE aplicado **y pago activo**, anular la FRC devuelve 400 **por la guarda previa T411 de
  pagos** (`Anule primero el pago…`); anulado el pago, la FRC sigue bloqueada por el PDE (400 del
  PDE) hasta anular el PDE.

### 4.2 Devoluciones de compra — guarda conservadora, sin recálculo

- Con PDE `APPLIED`: crear devolución (manual o desde recepción) y anular una devolución existente
  del flujo responden **400** con el mensaje de §2.1 y **no dejan filas ni revierten stock**.
- Antes de aplicar: una devolución activa sobre la recepción **bloquea `apply`**; anulada la
  devolución, `apply` procede (E2E: devolución parcial 4/10 → 400; anulada → `APPLIED`, avg 125).
- Anular el PDE restaura stock/costo/asiento y **luego** la devolución vuelve a operarse (control
  positivo E2E: crear devolución 4 u → `CLOSED`, anular → stock 10).
- **No se recalcula** una devolución existente al aplicar/anular el PDE: el flujo normal impide
  crear la devolución con PDE aplicado y `apply` impide aplicarlo con una devolución activa.

### 4.3 Notas de crédito de compra — igual criterio

- Con PDE `APPLIED`: crear NC (desde factura de mercadería o de gasto, o manual que referencie una
  factura del flujo) y anular una NC existente responden **400** y **no crean ni acreditan nada**.
- Antes de aplicar: una NC activa sobre la factura de gasto del flujo **bloquea `apply`** (E2E: NC
  `CLOSED`, `creditedAmount > 0` → 400; anulada → `APPLIED`, avg 125).
- No se recalcula la NC ni el `creditedAmount` al aplicar/anular el PDE.

### 4.4 Casos legados de UAT y decisión sobre recálculo

La UAT conserva documentos históricos inconsistentes con la regla nueva (p. ej. **`PDE-1 APPLIED`
con `DVC-1`**). **No se tocaron**: no hay migración ni backfill; el smoke posterior al build T1206
fue de **solo lectura** sobre `erp_uat2` y el caso legado sigue igual. Para regularizarlo, el camino
es operativo: anular el PDE (con motivo), corregir la devolución/NC y volver a aplicar si
corresponde. Una eventual limpieza automática de legados queda fuera de esta fase y requiere
decisión del usuario.

---

## 5. Pruebas y mediciones

### 5.1 E2E backend (un solo lane E2E; `erp_test` restaurada)

| Corrida | Suites / tests | Tiempo | Log |
|---|---|---|---|
| **Lifecycle T1206** — `test/purchase-import-lifecycle.e2e-spec.ts` (nuevo; 9 casos) | **9/9 PASS** — 1.ª corrida | 51.1 s | `be-lifecycle-e2e-spec-1.log` |
| idem (post-prettier) | **9/9 PASS** | 45.1 s | `be-lifecycle-e2e-spec-2.log` |
| idem (final, nodo PDE `CANCELLED` en el grafo) | **9/9 PASS** | 55.2 s | `be-lifecycle-e2e-spec-3.log` |
| **Regresión 1**: `landed-costs`, `purchase-import-fase2`, `purchase-flow`, `f2-reserva-factura-final`, `returns-and-credit-notes` | **5 suites / 48 tests PASS** | 374.6 s | `be-lifecycle-e2e-regression-1.log` |
| **Regresión 2**: `purchase-import-fase1`, `batch-cost-revaluation` | **2 suites / 17 tests PASS** | 129.2 s | `be-lifecycle-e2e-regression-2.log` |

Los 9 casos del spec nuevo: (1) PDE `APPLIED`: bloquea anular recepción, FRC de mercadería y FCP de
gasto, crear devolución/NC (0 filas), grafo del PO completo; (2) control positivo: anular el PDE
restaura y luego devolución, FRC y recepción vuelven a operarse; (3) pagos con PDE aplicado
(permitidos, `POSTED`, saldo 0, mapa con ambos nodos, costo intacto; anular pago permitido; con pago
activo la FRC no se anula); (4) `apply` vs recepción `OPEN`; (5) `apply` vs recepción `CANCELLED`
con PDE `DRAFT`; (6) `apply` vs gasto `DRAFT` y luego `CANCELLED`; (7) `apply` vs devolución activa;
(8) `apply` vs NC activa; (9) estado legado fabricado: anular devolución/NC con PDE `APPLIED`
responde 400 y no revierte nada.

**Nota de entorno:** las corridas 2 y 3 emiten el aviso de Jest `A worker process has failed to exit
gracefully…`; `Tests: 9 passed`, `EXITCODE=0` (teardown del entorno ts-jest/Nest, no bloqueante; no
apareció en la 1.ª corrida ni en las regresiones). En el caso 4, el estado `OPEN` de la recepción se
fabrica por Prisma (todas las altas por API autoconfirman, T1204): cubre la guarda defensiva.

### 5.2 Unitarios, estáticos y ambiente

- **Unitarios focales (6 suites, `--runInBand`): 155/155 PASS** — `landed-cost-lifecycle.util` **21**,
  `landed-costs` **31**, `purchase-receipts` **7**, `purchase-invoices` **35**,
  `purchase-returns` **19**, `purchase-credit-notes` **42**.
- `tsc --noEmit -p tsconfig.spec.json` → 0 errores; ESLint `--max-warnings=0` y Prettier → OK.
- Auditorías focalizadas verdes: `audit:money`, `audit:collection-caps`, `audit:non-null` (**1095**),
  `audit:branch-required`, `audit:derived-invariants` (**82/0**, con re-anclaje de citas),
  `audit:single-engine`, `audit:spec-clock`, `audit:explicit-any`, `audit:fixtures` (**277/505**),
  `audit:suppressions`.
- **UAT:** build T1206 reconstruido y API `:3000` reiniciada (pid 9848, `/health` 200) sobre
  `erp_uat2`. **Sin migración/schema nuevo**; no se modificaron datos UAT (smoke de solo lectura);
  `PDE-1 APPLIED` legado con `DVC-1` sigue igual.
- **Cierre verificado:** suite unitaria completa **417 suites / 5.669 tests** verde en pre-push
  (`root-be-push-t1206-2.log`); push de `296f2bbe` (código `49692adc`) verificado en origin y deploy; UAT `/health` 200
  (pid 9848) con smoke de solo lectura (PO-4 3/3, PDE-1 7/7, FRC-1 7/7; `PDE-1` y `DVC-1` intactos);
  on-premise demo **b.22** (:4300) y TLS **b.23** (:8443) sanos, con conteos de datos idénticos.
- **Sin Playwright ni Karma nuevos:** no hubo cambios de frontend.

---

## 6. Operación (qué cambia para el usuario)

1. **Sin migración ni cambio de esquema**: el despliegue es solo backend; no hay backfill ni tarea
   de datos. La UI no cambia (ya muestra el mensaje 400 del backend).
2. **Para anular una recepción o una factura, o para crear/anular una devolución o NC de un flujo
   con PDE aplicado: primero anule el Precio de Entrega** (con motivo). Eso revierte costo, kardex y
   asiento; después la operación procede con normalidad. Si corresponde, vuelva a aplicar el PDE.
3. **Para aplicar un PDE**, verifique: recepción **Cerrada** (`CLOSED`); facturas de gasto
   **Abierta/Cerrada** (confirme el borrador); sin devoluciones ni NC activas (anúlelas primero).
   Si el mensaje nombra una factura/recepción/devolución/NC, corríjala y reintente.
4. **Pagos sobre la FRC**: siguen permitidos con el PDE aplicado y se ven en el mapa junto al PDE;
   anular el pago también se permite. Para anular la FRC con pago activo primero anule el pago
   (T411) y, si hay PDE aplicado, también el PDE.
5. **PDE-1 con DVC-1 en UAT**: documento legado, no se migra ni se recalcula; se regulariza
   operativamente si el usuario lo decide.

---

## 7. Límites honestos y lo que sigue

1. **No hay recálculo automático** de devoluciones/NC existentes ni de documentos legados
   (`PDE-1 APPLIED` + `DVC-1` en UAT): la guarda impide entrar en ese estado por el flujo normal;
   los legados se resuelven anulando el PDE y corrigiendo.
2. **Recepción `OPEN` no es alcanzable por API** (todas las altas autoconfirman desde T1204): la
   guarda de `apply` para `OPEN` es defensiva; el E2E fabrica el estado por Prisma.
3. **Anular devolución/NC con PDE `APPLIED` es defensa en profundidad**: por el flujo normal es
   inalcanzable (`apply` exige que no haya devolución/NC activas y crear está bloqueado); el E2E lo
   prueba fabricando `APPLIED` por Prisma sobre un PDE `DRAFT` con devolución/NC reales previas.
4. **Orden de guardas en anulación de factura**: con **pago activo** y PDE aplicado, el mensaje es el
   de pagos (T411 corre antes); el mensaje del PDE se exige sin pagos activos. Ambos bloquean.
5. **`apply` consulta devoluciones activas sobre la recepción** (cabecera o líneas
   `PURCHASE_RECEIPT`) y **NC activas de las facturas del flujo** (facturas ligadas + gastos);
   devoluciones que solo referencien facturas no bloquean `apply` por sí mismas.
6. **Siguen pendientes de Fase 2 (no se tocaron):** UOM en multi; kardex con dos líneas del mismo
   artículo; **F3.3 (lotes/serie)** — **F3.1** (visibilidad
   contable del PDE, dimensiones por línea de gasto, import/export CSV de tipos) quedó implementada
   después en **T1208** y **F3.2** (origen Factura de Compra directa, almacén transitorio operativo
   y asiento preliminar estándar) en **T1209**, ver
   [`plan-importacion-f3.md`](plan-importacion-f3.md) §10–§14; **F4 (`informe «Importación por proyecto»`) → RESUELTO en Fase 4 / T1207** (informe
   implementado; ver [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md); el
   **enganche con G2** sigue pendiente); legacy
   fallback de cuenta sin backfill; D8 con otras recepciones del mismo artículo tras el `apply` (H6);
   D7 en documentos aplicados antes del fix; la FRC no aplica IVA no computable; T865 cerrado en
   `/manual` (revisar otra puerta de alta directa).
7. **Cierre operativo del root:** total de suite completa/pre-push (backend), push a origin/deploy,
   on-premise b.22/b.23 y hash del commit raíz quedan fuera de esta entrega de documentación y se
   anotan en el ledger al cerrarse.

---

## 8. Criterios de aceptación (verificables)

1. Con PDE `APPLIED`: anular recepción → **400** con el nombre del PDE; la recepción sigue `CLOSED`
   y el PDE `APPLIED`. ✅ E2E caso 1.
2. Con PDE `APPLIED`: anular la FRC de mercadería y la FCP/FRC de gasto → **400** y siguen activas.
   ✅ E2E caso 1.
3. Con PDE `APPLIED`: crear devolución (manual y `from-receipt`) y NC (desde factura y manual) →
   **400** y **0 filas** nuevas. ✅ E2E caso 1.
4. Anular el PDE restaura stock/costo/asiento y luego devolución, FRC y recepción se operan.
   ✅ E2E caso 2.
5. Pagos sobre la FRC con PDE `APPLIED`: **201 `POSTED`**, saldo 0, avg/asiento intactos, grafo con
   `OUTGOING_PAYMENT` + `LANDED_COST`; anular el pago permitido; con pago activo la FRC no se anula.
   ✅ E2E caso 3.
6. `apply` rechaza recepción `OPEN`/`CANCELLED`, gasto `DRAFT`/`CANCELLED`, devolución activa y NC
   activa; el PDE sigue `DRAFT`, sin asiento y con el costo intacto. ✅ E2E casos 4–8.
7. Anular devolución/NC con PDE `APPLIED` (estado legado fabricado) → **400** sin revertir.
   ✅ E2E caso 9.
8. Sin regresiones: lifecycle **9/9**; regresión **5/48 + 2/17**; unit focales **155/155**; sin
   migración/schema ni cambios FE. ✅ §5.
9. Documentación: este plan; Fase 2 §7 actualizada; matriz, manual, flujos y guía contable;
   `AUDIT.md` T1206 y `CHANGELOG.md` backend #115; `audit:encoding:check`,
   `audit:agents-figures` y `git diff --check` verdes. ✅ (gates de raíz al cierre).

---

## 9. Referencias

- Fase 1: [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md) (T1204).
- Fase 2: [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) (T1205/T1205b; §7
  ítem 3, D11, actualizado a resuelto).
- Fase 4: [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) (T1207; resuelve
  el límite F4 —informe «Importación por proyecto»— y deja declarado el enganche con G2).
- Plan G1: [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) (§13.5–§13.6).
- Matriz de flujos: [`matriz-flujos.md`](matriz-flujos.md) (§4.1, §6, §7.3).
- Manual: [`07-compras.md`](../user-manual/07-compras.md) (§8–§12).
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §3 C4.
- Asientos: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) (§7.b; T1206 no
  cambia asientos).
- Código: `backend-erp/src/common/landed-cost-lifecycle.util.ts`;
  `backend-erp/test/purchase-import-lifecycle.e2e-spec.ts`.
- Ledger: `AUDIT.md` **T1206**; CHANGELOG backend **#115**.
- Informe y logs del lane E2E: `%TEMP%\purchase-audit-fase2\be-lifecycle-INFORME.md` y
  `be-lifecycle-e2e-*.log`, `be-lifecycle-gates-1.log`.
