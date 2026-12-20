# Plan — Fase 2 del flujo de compras / importación (T1205)

> **Estado:** **implementada, testeada y documentada el 2026-12-20** (pedido del usuario del
> 2026-12-20, continuación de la Fase 1 / T1204), con la **corrección T1205b** pedida por el usuario
> (FRC y FCP son alternativas; el FCP legado se excluye del mapa).
> **Hashes:** backend HEAD final `f5d30d73` (código `2bca6f23`: Fase 2 `aeaf68c1` + T1205b
> `badb41d6` + ajuste de sucursal `2bca6f23`; CHANGELOG #114 en `f5d30d73`) · frontend HEAD final
> `d594c948` (código `d9397759`: Fase 2 `abc6d67b` + T1205b `d9397759`; CHANGELOG #130 en
> `d594c948`) · raíz `2fd8de9` (commit de documentación raíz; cierre operativo: UAT :3000 con build
> Fase 2 + T1205b y migración T1205b aplicada; on-prem demo b.20 y TLS b.21 sanos con la migración
> T1205b aplicada y 0 links legados; bases de la
> Fase 1: backend `eecc6b7f`, frontend `a4da864c`, raíz `abf06cd`).
> **Plan de la Fase 1:** [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md)
> (T1204; su §8 lista lo que quedó pendiente y esta fase resuelve en parte).
> **Continuación:** [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md)
> (T1206, 2026-12-20: guardas de estado del ciclo de vida post-costeo; resuelve **D11** de §7).
> **Fase 4:** [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md)
> (T1207, 2026-12-20: informe «Importación por proyecto»; resuelve el informe de F4 de §7 y deja
> declarado que el enganche con G2 sigue pendiente).
> **Referencia funcional:** SAP Business One — *Landed Costs + Expense Codes* (capturas del usuario:
> mapa Solicitud → Pedido → Factura reserva → Entrada mercancías → Precio de entrega + Pagos; PDE con
> costos fijos, imputación, importe, factor, referencia = código de importación).
> **Evidencia:** `%TEMP%\purchase-audit-fase2\` (`be-landed-INFORME-FASE2.md`, `fe-resumen.md`,
> `fe-trazabilidad-resumen.md`, `INFORME-task-70.md` y logs de unit/E2E/Karma).

---

## 0. Resumen para decidir (leer primero)

| Pedido del usuario (2026-12-20) | Qué quedó implementado | Evidencia |
|---|---|---|
| «No veo el mapa de trazabilidad del Precio de Entrega desde la OC» | El **PDE es un nodo del mapa** (`LANDED_COST`, total = `expenseTotalBase`) y el grafo se completa **sin backfill** con vecinos por FK (recepción ↔ PDE ↔ facturas de gasto). Desde la OC se llega a Recepción → FRC → PDE y a la factura de gasto; desde el PDE se ve toda la cadena hacia atrás. Panel **Trazabilidad** en el PDE («Ver mapa»; sin pestañas Flujo/Historial). Links nuevos recepción→PDE y factura→PDE creados/sincronizados y **conservados al anular** | E2E Fase 2 (b); unitarios `document-flow` 73/73; Karma `document-flow` 34/34 |
| «¿Por qué una FRC se relaciona con otra FCP?» | **Son alternativas y nunca se relacionan.** FCP-10 (id 14) es un **artefacto histórico** de la UAT (creado el 2026-12-13, antes de T865): una FCP derivada de una FRC, `isReserve N`, `CLOSED`, **sin asiento**. La FRC es la factura final desde T865 (2026-12-16) y el **cobro/pago se hace sobre la FRC**, no sobre una FCP normal. **T1205b** (rechazo del usuario al primer tratamiento «legado»): el backend **excluye** los FCP legados de `getGraph`/`getFlow`/`getChain` (no aparecen en el mapa; su página directa queda aislada, `legacyFromReserve:true` solo como dato API de diagnóstico); el frontend **no tiene** rótulo/chip/alto extra/arista «legado» (FCP = «Factura de Compra», FRC = «Factura de Reserva»); la migración `20261220030000_t1205b_remove_legacy_reserve_fcp_links` re-apunta los pagos a la FRC y borra los 12 `DocumentLink` inválidos (`legacy_links_left=0`). El **bypass manual** de T865 sigue cerrado con 400 accionable | §1.2, §2.11; unit `document-flow` 73/73; Karma 34/34; E2E T276/T289c; smoke UAT §5.5 |
| «Que los gastos de importación de facturas con el Proyecto (código de importación / REFERENCIA) se carguen automáticamente en el PDE sin agregar líneas a mano» | El borrador del PDE **auto-carga** los gastos del **Proyecto** desde `GET /landed-costs/project-expenses` (solo facturas contabilizadas OPEN/CLOSED, no inventariables, no aplicadas, con cuenta de línea o del asiento POSTED). Checkbox **«Cargar automáticamente los gastos del proyecto»** (default ON), resumen con total en base, dedupe, criterio del tipo de gasto (fallback `ROW_TOTAL` = «Por valor de la línea»), picker manual intacto; el PDE guardado no auto-carga | E2E Fase 2 (a); Karma landed form 45/45; suite landed 59/59; §2.2 |
| «Flujos sólidos» / deuda declarada de la Fase 1 | **D7** (TC histórico de la recepción al aplicar/anular el PDE), **D8** (anulación con stock vendido: reversa proporcional + asiento de reclasificación), **IVA no computable** capitalizado en `cost`/`totalCost`/kardex/`avgCost` (GL = kardex), **defaults `isReserve`** (`N` en cotización/multi; la FRC es explícita), **guard T865** en `/purchase-invoices/manual`, **`sourceTransactionLineId`** en las líneas del asiento, link multi-FRC→Recepción corregido | E2E Fase 2 (c)(d); N07/T276/T289c 14/14; §2.3–§2.9 |

**Lo que NO se hizo (declarado, §7):** UOM en multi; kardex con dos líneas del mismo artículo;
guardas de estado PDE vs recepción/FRC/NC (**resueltas en Fase 3 / T1206**, ver
[`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md)); F3 (origen FCP, lotes, dims por línea) y **F4**
(informe «Importación por proyecto», **resuelto en Fase 4 / T1207**:
[`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md); el enganche con G2 sigue
pendiente); backfill de `sourceTransactionLineId` (fallback legacy por
(factura, artículo) único); D8 con otras recepciones del mismo artículo aplicadas después (H6); D7 en
documentos ya aplicados antes del fix; la FRC no aplica IVA no computable; el bypass de T865 se cerró
en `/manual` (revisar si queda otra puerta).

---

## 1. Pedido y contexto

### 1.1 Lo que mostró el usuario (SAP B1)

Dos capturas de SAP Business One fijaron el objetivo funcional:

1. **Mapa de flujo**: Solicitud → Pedido → Factura de reserva → Entrada de mercancías → **Precio de
   entrega** (+ Pagos), con flechas azules/amarillas para documentos generados y relaciones.
2. **Precio de entrega con costos fijos**: tipo de gasto, **Imputación por** (Valor monetario /
   Volumen), importe, factor, incluir aranceles y **REFERENCIA = código de importación** (`IMP-…`).

**Equivalencia en este ERP**: el **Proyecto** es el código de importación (la «REFERENCIA»); los
gastos salen de las **facturas de compra/FRC de servicios contabilizadas del proyecto**; el criterio
de reparto viene del **tipo de gasto** (`LandedCostType.defaultAllocationMethod`) con fallback
`ROW_TOTAL` («Por valor de la línea», el *Row Total* de B1); se añade el **resumen de auto-carga** y
el **panel/mapa de trazabilidad**.

### 1.2 La evidencia UAT: FCP-10 es legado (no un flujo vigente)

Antes de tocar nada se midió el caso que el usuario señaló:

| Documento | Id | Dato medido |
|---|---|---|
| **FCP-10** | 14 | creado el **2026-12-13 01:43:56**, `isReserve = N`, `CLOSED`, **sin asiento** (legado de UAT2) |
| **FRC-4** | 13 | la factura de reserva de la UAT (factura final del circuito con recepción) |
| **REC-4** | 4 | la recepción de la que nace la FRC |
| **PDC-4** | 4 | el Precio de Entrega de la UAT asociado a la cadena |
| **DocumentLinks 35–39** | — | entre ellos: **38** = FRC 13 → FCP 14; **36** = REC 4 → FRC 13; **37** = PO 4 → FRC 13; **39** = PO 4 → FCP 14 |

**Explicación.** El flujo «factura final desde reserva» (**FRC → FCP**) existía cuando se creó
FCP-10 (2026-12-13). **T865** (implementado el **2026-12-16**) lo retiró: con recepción, la factura es
la **FRC** y la cadena termina en ella; la ruta `purchase-invoices/from-reserve-invoice/:id` ya no
existe y `from-receipt`/`from-multi-receipt` responden 400. **Hoy no hay ruta vigente que cree un FCP
desde una FRC o una recepción.** **FRC y FCP son alternativas: nunca se encadenan.** Los FCP
históricos derivados de una FRC son un **artefacto** del flujo retirado: **no tienen asiento** y no
pertenecen al flujo; el **cobro/pago se hace sobre la FRC**, no sobre una FCP normal.

**Corrección T1205b — el usuario rechazó mostrar el legado.** El primer T1205 los *mostraba* rotulados
«Factura de Compra (legado)» con chip y arista «factura final (legado)»; el usuario lo rechazó: una
FRC y una FCP son alternativas, nunca se relacionan. Ahora el backend **excluye** los FCP legados de
`getGraph`, `getFlow` y `getChain` (nodos y aristas: FRC/OC/Recepción/PDE/pagos nunca los alcanzan);
su **página directa queda aislada** (solo su nodo, `legacyFromReserve: true` únicamente como dato API
de diagnóstico); el frontend **no tiene** rótulo/chip/alto extra/arista «legado» (FCP siempre
«Factura de Compra», FRC «Factura de Reserva»). La migración
**`20261220030000_t1205b_remove_legacy_reserve_fcp_links`** re-apunta los vínculos de **pagos** que
apuntaban a un FCP legado hacia su FRC (PAG-1 → FRC-1, link id **196**; PAG-4 → FRC-2, link id
**197**) y elimina los **12 `DocumentLink` inválidos** de los **5 FCP legados** (FRC→FCP, OC→FCP,
FCP→PAG); no toca facturas ni pagos; `legacy_links_left = 0` en UAT. Detalle en §2.11.

**El bypass que quedaba y se cerró (T1205).** `/purchase-invoices/manual` aceptaba una FCP directa
(`isReserve` ausente o `N`) con `purchaseReceiptId`/`purchaseReceiptItemId` o referencias a una FRC
(`purchaseInvoiceId`, alias `purchaseReserveInvoiceId`): posteaba GRIR/IVA/CxP sobre una recepción ya
recibida sin mover stock y podía duplicar deuda/IVA. Ahora responde **400 accionable** (§2.7); la
**FRC manual** (`isReserve: 'Y'`) sigue permitida con sus vínculos.

### 1.3 Alcance de esta fase

- **Dentro**: trazabilidad del PDE (backend + frontend), auto-carga de gastos del proyecto (backend +
  frontend), D7, D8, IVA no computable, defaults `isReserve`, guard T865 manual, `sourceTransactionLineId`,
  link multi-FRC→Recepción, **T1205b** (exclusión de los FCP legados del mapa + migración de limpieza
  de vínculos y re-apuntado de pagos a la FRC), pruebas y documentación.
- **Fuera** (F3/F4 y límites de §7): origen Factura de Compra para el PDE, costeo por lote/serie,
  dimensiones por línea de gasto, informe «Importación por proyecto» (**implementado después en Fase 4
  / T1207**: ver [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md)), UOM en
  multi, guardas de estado (resueltas en Fase 3 / T1206), kardex con dos líneas del mismo artículo,
  D8 con otras recepciones (H6), D7 en documentos ya aplicados, IVA no computable en FRC.

---

## 2. Lo implementado

### 2.1 Trazabilidad y mapa del Precio de Entrega

#### 2.1.1 Backend — `src/document-flow/document-flow.service.ts`

| Pieza | Contrato / comportamiento |
|---|---|
| **Nodo `LANDED_COST`** | `resolveNode` (`document-flow.service.ts:2031-2056`): `{ type:'LANDED_COST', id, code (PDE-…), status: DRAFT/APPLIED/CANCELLED, date, total: Number(expenseTotalBase ?? expenseTotal ?? 0), partner? }`. `total` es el **importe capitalizable en moneda base** (`expenseTotalBase`), **no** `capitalizedTotal`/`cogsTotal` (ésos son el reparto). Query con `supplier`, `purchaseReceipt{id,code}` y `expenses{purchaseInvoiceId}`. `findRawDocument('LANDED_COST')` = `landedCost.findFirst({ where:{id,tenantId} })`. Se publica en `getFlow`, `getGraph` (`key='LANDED_COST:<id>'`) y `getChain`. |
| **`legacyFromReserve`** | `DocumentFlowNode.legacyFromReserve?: boolean` (`:69`). **Solo `true`** en un `PURCHASE_INVOICE` con líneas `baseDocType='PURCHASE_RESERVE_INVOICE'` (FCP legado derivado de FRC). **T1205b:** es solo un **dato API de diagnóstico** de su página directa; el documento queda **excluido** de `getGraph`/`getFlow`/`getChain`. Ausente en FCP normal; nunca en FRC. |
| **FCP legado (T1205b)** | `isLegacyPurchaseInvoice` / `legacyPurchaseInvoiceIds` + `excludeLegacyPurchaseInvoiceLinks`: un `PURCHASE_INVOICE` con líneas `baseDocType='PURCHASE_RESERVE_INVOICE'` **no pertenece al flujo**. Se **excluye** de `getGraph` (nodos/aristas y cola BFS; si es el documento actual, el grafo se limita a su nodo: 1 nodo / 0 aristas), de `getFlow` (si es el actual, `upstream:[]`/`downstream:[]`; nunca se devuelve como vecino) y de `getChain` (si es el actual, cadena mínima aislada con nota; `walkLinks`/`collectPurchaseChain`/`invoiceLines` y los vecinos FK del PDE lo filtran). FRC/OC/Recepción/PDE/pagos **nunca** lo alcanzan. `resolveNode` sigue devolviendo el nodo (con `legacyFromReserve:true`) para la página directa. |
| **FRC vs FCP** | `resolveNode('PURCHASE_INVOICE')` y `findRawDocument('PURCHASE_INVOICE')` filtran `isReserve:'N'` (`:1958-1964`, `:2304-2307`): el id de una FRC pedido como FCP **no resuelve** (`getFlow` → 404). `PURCHASE_RESERVE_INVOICE` sigue exigiendo `isReserve:'Y'` y cae al legado `purchaseReserveInvoice` si no existe en `PurchaseInvoice`. |
| **Canonización de links viejos** | `purchaseInvoiceLinkTypes` (`:2370`) + `canonicalizePurchaseInvoiceLinks` (`:2388`): para tipos de factura de compra, `getFlow`/`getGraph` consultan ambos tipos y reescriben el tipo de cada extremo según la **fila** `PurchaseInvoice.isReserve` (`Y` → `PURCHASE_RESERVE_INVOICE`, `N` → `PURCHASE_INVOICE`), en una sola query acotada (`take:200`). Un `DocumentLink` viejo `PURCHASE_INVOICE → PURCHASE_RECEIPT` (multi-recepción desde FRC) se resuelve como **FRC**, sin perder ni rotular mal el vínculo. Si la fila no existe se conserva el tipo del link. |
| **Vecinos dinámicos por FK** | `landedCostFamilyNeighbors` (`:2447-2594`), para **PDE existentes sin `DocumentLink`** (sin backfill; la migración T1205b es solo de links de FCP legados y pagos): `LANDED_COST` → arriba: la recepción (`LandedCost.purchaseReceiptId`) y cada `LandedCostExpense.purchaseInvoiceId` distinto → `PURCHASE_RESERVE_INVOICE` si `isReserve='Y'`, `PURCHASE_INVOICE` si `'N'`; `PURCHASE_RECEIPT` → abajo: los `LandedCost` con `purchaseReceiptId=id`; `PURCHASE_INVOICE`/`PURCHASE_RESERVE_INVOICE` → abajo: los `LandedCost` con `expenses.some = {tenantId, purchaseInvoiceId:id}` (se verifica antes que la fila exista con el `isReserve` del tipo). **T1205b:** un FCP legado derivado de FRC **no se enlaza** como factura de gasto (`legacyPurchaseInvoiceIds` lo descarta). Todo con `tenantId` y `take:50`/`take:200`; se suman a producción y se deduplican por `type:id` (y las aristas contra `DocumentLink` con `pushFlowEdge`). |
| **`getChain('LANDED_COST')`** | Decisión **200 con cadena mínima** (`:678-716`), no 400: `side:'NONE'`, un único nodo actual (`stage:'OTHER'`, `stageLabel:'Otro'`, `cancelled: status==='CANCELLED'`), `quantities:{}`, `quantitiesSource:[]`, `gaps:[]` y una nota que remite al mapa (`getFlow`/`getGraph`). No recorre `DocumentLink` ni cantidades. `flowSideOf('LANDED_COST')='NONE'` y `flowStageOf('LANDED_COST')='OTHER'` fijados en `document-flow-chain.util.spec.ts`. |

#### 2.1.2 Backend — `src/landed-costs/landed-costs.service.ts` y `purchase-receipts`

- **`create`** (`:567`): tras persistir, `linkDocuments(recepción → LANDED_COST)` y
  `syncExpenseInvoiceLinks` para cada factura de gasto persistida (tipo según `PurchaseInvoice.isReserve`;
  deduplicada por factura).
- **`update`** (`:743`): guarda los links de facturas previos (`invoiceLinksOfLandedCost`) y tras persistir
  **sincroniza** (`syncExpenseInvoiceLinks`): borra con `removeDocumentLink` los que ya no corresponden y
  crea los actuales (`linkDocuments` es idempotente). El link con la recepción se conserva/re-asegura.
- **`cancel`**: **conserva** los links; el PDE anulado sigue en el mapa con `status: 'CANCELLED'`.
- **`persistExpenses`**: `purchaseInvoiceId` se **deriva del `PurchaseInvoiceItem` trazado** si el payload
  no lo trae (es el que usan el vínculo y el vecino dinámico).
- **`purchase-receipts.service.ts`** (`~:5652-5663`): el link de la **multi-recepción desde FRC** pasa de
  `PURCHASE_INVOICE` a **`PURCHASE_RESERVE_INVOICE`** (como el camino manual): la FRC vive en
  `PurchaseInvoice` con `isReserve='Y'` pero su tipo documental es de reserva.

#### 2.1.3 Frontend — `shared/document-flow/*`, `models/document-flow.model.ts`, `source-document-routes.ts`

| Pieza | Comportamiento |
|---|---|
| **`LANDED_COST`** | `DocType` incluye `'LANDED_COST'`; ruta `/landed-costs/:id`; etiqueta **«Precio de Entrega»**, icono `coins`; `DOC_TYPE_AUDIT_ENTITY.LANDED_COST = 'LandedCost'`; `SOURCE_DOCUMENT_ROUTE_MAP.LANDED_COST = '/landed-costs'` y label «Precio de Entrega» en las rutas de asiento. |
| **FRC** | `PURCHASE_RESERVE_INVOICE` se rotula **«Factura de Reserva»** (antes «Fac. Reserva Compra»). |
| **FCP legado (T1205b)** | Eliminados el rótulo «Factura de Compra (legado)», el chip «Legado: la FRC era la final», el tooltip, el alto extra (`LEGACY_EXTRA`/`rowHeights`) y la arista «factura final (legado)». **FCP se rotula siempre «Factura de Compra»** (también si el API envía `legacyFromReserve: true`); `legacyFromReserve?` queda solo como dato opcional del API en el tipo (`document-flow.service.ts`, `document-flow.model.ts`), sin consumidores en componentes. |
| **Aristas** | Destino `LANDED_COST` desde `PURCHASE_RECEIPT` → **«costea»**; desde `PURCHASE_INVOICE`/`PURCHASE_RESERVE_INVOICE` → **«gasto»**; el resto conserva sus rótulos (`anula`, `devuelve`, `cobra`, `entrega`, `recibe`, `factura`, `genera`). Un par FRC→FCP caería en el rótulo genérico «factura», pero el backend ya no lo devuelve (T1205b). |
| **Estados PDE** | `APPLIED` → **Aplicado**; `DRAFT` → **Borrador**; `CANCELLED` → **Anulado** (en panel y mapa); el resto no cambia. |
| **Panel** | Para `LANDED_COST` solo está disponible la pestaña **Trazabilidad**; el template oculta **Flujo** e **Historial**; `toggle`/`selectTab`/`loadChain`/`retryChain` tienen guardas para no llamar `getChain` en una pestaña no aplicable. «Ver mapa» abre `flowMap.open('LANDED_COST', id)` → `getGraph`. |
| **Panel en el PDE** | `landed-costs-form.component.html`: `<app-document-flow-panel [type]="'LANDED_COST'" [id]="docId">` cuando hay `docId` y `doc` (después de guardar); en el alta desde recepción (`docId` null) no aparece. |

### 2.2 Auto-carga de gastos por Proyecto (código de importación)

**Backend — `findProjectExpenses(projectId, tenantId)`** (`landed-costs.service.ts:303-535`):

- `where`: `status: { in: ['OPEN','CLOSED'] }` y `cancelledAt: null` → **excluye `DRAFT` y `CANCELLED`**
  (una factura en borrador no tiene asiento y no es un gasto real que se pueda capitalizar). Se mantiene
  el filtro de no inventariables (`item.canBeInventoried !== true`), `alreadyApplied`, importe/moneda.
- **Cuenta**: `accountId = line.acctCode ?? cuenta del asiento POSTED ?? null`, con
  `accountSource: 'LINE' | 'JOURNAL' | null` en la respuesta. Una sola consulta de `journalEntry`
  (POSTED, `sourceDocumentType in (PURCHASE_INVOICE, PURCHASE_RESERVE_INVOICE)`,
  `sourceDocumentId in facturas del proyecto`) con las líneas de débito (`debit > 0`) atribuidas a las
  líneas del proyecto por `sourceTransactionLineId` o huérfanas con `itemId`; `orderBy lineNum asc` y
  `take` acotado. **El débito principal (menor `lineNum`) es la cuenta de gasto**; IVA y variación de
  precio se excluyen (no llevan `sourceTransactionLineId` y la variación va después).
- **Fallback legacy** (facturas contabilizadas antes de que el builder recibiera `id: line.id`):
  `sourceTransactionLineId = null`; se empareja el débito principal por `(factura, artículo)` **solo si
  es único** (se excluye `Diferencia de precio` por descripción). Si es ambiguo o el asiento agrupó
  varias líneas, queda `accountId: null` (no seleccionable). **Sin backfill.**
- **`sourceTransactionLineId`** — en `purchase-invoices.service.ts` (`~:4995`) el `items.map` que va a
  `createPurchaseInvoiceJournalEntry` ahora pasa `id: line.id` (y unitario). Antes todas las
  `JournalEntryLine` de compras nacían con la traza nula. Cambio de lane `be-purchase2`.

**Frontend — `landed-costs-form.component.{ts,html,scss}`**:

- `autoLoadProjectExpenses = true` (**default ON**); `autoLoadedProjectId`, `autoAddedExpenseItemIds`
  (`Set`), `autoLoadLoading`, `autoLoadSummary`, `autoLoadError`, `suppressAutoLoad`, `autoLoadSeq`.
- **Disparadores**: al abrir el borrador desde la recepción con proyecto (`loadReceiptCopy`, una vez
  hidratado el documento) y al **cambiar el proyecto** en un documento nuevo (`headerForm.projectId`
  valueChanges → `onProjectChanged`). No auto-carga en modo lectura/ver, ni al abrir un **PDE guardado**
  (`load(id)`), ni por cambios de `expensesArray`; tras `persist()` de un documento nuevo pasa a
  editándose y ya no auto-carga.
- **Qué agrega**: recorre `allProjectLines()`, omite `accountId == null` o `alreadyApplied != null`, y
  omite si el `purchaseInvoiceItemId` ya está en `expensesArray`; cada línea se arma con
  `buildProjectExpenseGroup` (misma forma que el picker: `lineNum`, `accountId`, `description`,
  `amount`, `currency`, `amountBase`, `allocationMethod`, `purchaseInvoiceId`, `purchaseInvoiceItemId`,
  `purchaseInvoiceCode`); conserva orden factura → línea. **BOB/USD**: `amount` en la moneda del gasto,
  `currency` y `amountBase` real de la factura (nunca 2 088 por doble conversión).
- **Criterio de reparto**: `projectLineAllocationMethod(line)` toma el `defaultAllocationMethod` del
  `LandedCostType` cuya `accountId` coincide con la cuenta de la línea; sin match → **`ROW_TOTAL`**
  («Por valor de la línea», valor monetario de SAP). Si `getTypes` llega después de la auto-carga,
  `applyExpenseTypesToAutoAddedRows()` aplica el criterio a las filas auto-cargadas que siguen en
  `ROW_TOTAL` y cuyo control sigue `pristine` (no pisa filas manuales ni un criterio distinto).
- **Ciclo de vida**: cambiar de proyecto quita **solo** las filas de `autoAddedExpenseItemIds` (conserva
  manuales y las del picker), renumera, limpia el set y auto-carga el proyecto nuevo si el toggle está
  ON; proyecto → `null` o toggle OFF limpia resumen/error/loading sin llamar al API; toggles OFF **no
  borra** filas ya cargadas; volver a ON con el mismo proyecto es idempotente; respuestas tardías se
  descartan por `autoLoadSeq`; quitar una fila auto-cargada la saca del set y limpia el resumen (no se
  re-agrega sola; el picker sí permite re-agregarla).
- **Resumen y estados**: `Se cargaron automáticamente N gasto(s) del proyecto por Bs X` (o
  `Sin gastos pendientes del proyecto` si `added === 0`; sin toast en ese caso) y toast
  `N gasto(s) del proyecto cargados automáticamente` cuando agrega. Error legible inline
  (`No se pudieron cargar automáticamente los gastos del proyecto: …`), `role="status"`/`role="alert"`,
  spinner «Cargando gastos del proyecto...»; el borrador sigue usable.
- **UI**: checkbox `luna-checkbox` `#lc-auto-load`, label **«Cargar automáticamente los gastos del
  proyecto»**, ayuda «Trae las facturas de gasto del proyecto ya contabilizadas y aún no capitalizadas
  (FCP y FRC de servicios). Puede quitar líneas o añadir más con el botón.»; deshabilitado si no es
  editable. Resumen/error/loading dentro de la sección «Gastos de la importación».
- **Picker manual**: sigue disponible («Cargar gastos del proyecto», «+ Agregar gasto»). Las líneas ya
  presentes se muestran checked pero **deshabilitadas** con «Ya está en este documento»; no duplica
  (`purchaseInvoiceItemId`). Las filas agregadas por el picker se tratan como manuales (no se borran al
  cambiar de proyecto).
- **PDE guardado**: no auto-carga al abrir; conserva sus gastos; el picker manual sigue disponible. Si
  el usuario enciende explícitamente el toggle en un borrador guardado, sí trae faltantes del proyecto.

### 2.3 D7 — TC histórico de la recepción (no el TC del PDE)

- **`apply`** (`landed-costs.service.ts:1202-1250`): `receiptRate = PurchaseReceipt.exchangeRate` (no
  `doc.exchangeRate`). `unitCostBefore = round6(toBaseCurrency(receiptItem.unitCost ?? cost,
  receiptRate))`; `unitCostAfterDoc = round6(toDocumentCurrency(unitCostAfter, receiptRate))`;
  recepción (`unitCost`/`cost`/`totalCost`) y `StockMovement.unitCost` en base con esa tasa. **El asiento
  del PDE sigue con `doc.exchangeRate`** (su propia fecha/moneda).
- **`cancel`** (`:1612`, `:1660-1710`): `receiptRate` para `backDoc = toDocumentCurrency(unitCostBefore,
  receiptRate)`, `PurchaseReceiptItem` y `StockMovement.unitCost = unitCostBefore` base.
- **`buildCostLines`** (`:2180-2203`): `unitCostBefore` del borrador ya se guarda en base con la tasa de
  la recepción. **`preview`** (`:1003+`): resuelve moneda/tasa como `create` (`resolveCopyDocumentDate`
  + `resolveCopyCurrency`, ignora `dto.exchangeRate`); el reparto sigue sobre `baseValue` en moneda
  documento.
- **E2E (c)**: recepción USD a 6,96 y PDE a 7,25: el costo de inventario usa la tasa de la recepción, el
  asiento del PDE usa la suya, y `cancel` restaura exacto.

### 2.4 D8 — anulación del PDE con stock vendido (reversa proporcional + reclasificación)

`cancel` (`:1574-1870`) + `createLandedCostCancellationReclassEntry` (`:1935-2150`):

- Agrupa por `itemId + warehouseId`: `qtyReceived = Σ item.quantity`, `groupAllocatedTotal = Σ
  item.allocatedAmount`. `splitInventoryAndCogs(groupAllocated, qtyReceived, onHand actual)` →
  `reverseInvGroup` / `reverseCogsGroup`; `proratePartByLine` por línea → `reverseInv` / `reverseCogs`
  (se valida que las partes por línea sumen exactamente la del grupo; si no, error).
- `Stock.avgCost = clamp0((currentAvg×onHand − reverseInvGroup)/onHand)` (6 dec.); lotes con
  `batchCostingEnabled` con `syncBatchCostsOnRevaluation` (signo inverso).
- `PurchaseReceiptItem` restaurado (D7) y `StockMovement` de la recepción a `unitCostBefore` base;
  `syncReceiptTotalCost` deja `PurchaseReceipt.totalCost = Σ items`.
- **Reversa**: `reverseJournalEntry(tx,'LANDED_COST',doc.id,tenantId,reason,userId,postingDate,
  journalEntryId = doc.transactionId ?? undefined)`. Se pasa el **id del asiento original** porque la
  reclasificación comparte `(LANDED_COST, doc.id)` y `doc.transactionId` sigue siendo el original.
- **Reclasificación** si `Δ = Σ(reverseCogsLine − allocatedToCogsLine) ≠ 0`:
  - `Δ > 0` → **Dr INVENTORY / Cr COGS**; `Δ < 0` → **Dr COGS / Cr INVENTORY** (por |Δ|), por
    línea/grupo, con cuentas resueltas vía `det.resolveAccount(... 'INVENTORY'|'COGS',
    {documentType:'LANDED_COST', itemId, warehouseId})`.
  - Se emite con `accountingEngine.persistManualJournalEntry(tx, tenantId, {code:`RECL-${doc.code}`,
    date/postingDate = fecha del asiento de reversa, currency, exchangeRate, branchId, notes, id},
    lines, userId, 'LANDED_COST')` **en la misma transacción** → pasa por `_persist` (genera el código
    por la secuencia canónica `generateCode`, valida período y cuadre). No se tocó el engine.
  - Líneas en moneda documento, con `debitLocalPreset`/`creditLocalPreset` = Δ base exacto; **COGS con
    proyecto + dimensiones de la línea de recepción** (como el Dr COGS original) y **Inventario con
    proyecto y sin dimensiones**; `sourceDocumentType='LANDED_COST'` (NO `REVERSAL`), con
    `sourceTransactionType:'LANDED_COST'` y `sourceTransactionId: doc.id`.
  - Guarda: si `settings.accountingEnabled === false` o `reverseJournalEntry` devuelve null (sin asiento
    original) no se emite reclasificación. El espejo `REVERSAL` se sigue encontrando por
    `reversalJournalEntryId`; consultar el asiento del PDE debe usar `doc.transactionId` o filtrar
    `status='POSTED'`.
- **Ejemplo E2E (d)**: 10 u @ 100 + PDE 400 → avg 140; venta 6 → Inv 560 / COGS 840 / Flete −400;
  anular → reversa espejo (Cr Inv 400) + reclasificación **Dr Inv 240 / Cr COGS 240** → avg **100**,
  Inv **400**, COGS **600**, Flete **0**; `transactionId` original intacto; `StockMovement` recepción
  **100**; recepción 100/1000. No se usó un bloqueo 400: la reversa correcta quedó implementada y
  cubierta.

### 2.5 IVA no computable (`entersPurchaseBooks = false`): GL = kardex

- Con `entersPurchaseBooks = false`, el builder debita `grossAmount + IVA` (`nonComputableTax`) a
  INVENTORY/ALLOCATION; el **costo capitalizable de la línea** ahora suma ese mismo IVA:
  `_capitalizedUnitCost(...)` (`purchase-invoices.service.ts:1003`) y `_capitalizedTotalCost(...)`
  (`:1028`) → `cost`/`totalCost` = **200** (base 175,30 + IVA no computable 24,70) en N-07, en vez de
  175,30 fiscal. Aplica a **manual** (`create`), **desde orden/cotización**, **multi**
  (`from-multi-quotation`/`from-multi-order`), **PATCH** de DRAFT (incluido cambiar solo la bandera
  fiscal: recalcula el costo de las líneas que no vienen de recepción en `updateMany` agrupado por
  `{cost,totalCost}`, y actualiza `PurchaseInvoice.totalCost`), y en la conversión a factura
  (`createFromReceipt`/...) donde el builder capitaliza. La **FRC** no aplica IVA no computable (entra
  siempre al libro; la bandera efectiva del PATCH es `true` para `isReserve='Y'`).
- N-07: glosa `200` vs `175,30` fiscal; el test fiscal de control sigue en `175,30`.

### 2.6 Defaults `isReserve` — la compra directa es `N` salvo pedido explícito

- `from-quotation`, `from-multi-quotation` y `from-multi-order`: `const isReserve = payload.isReserve ??
  IS_DIRECT` (antes `?? IS_RESERVE`). Sin bandera nace **FCP directa (`N`)**; la **FRC** se pide de forma
  explícita (`isReserve: 'Y'`) o la inyecta el wrapper `/purchase-reserve-invoices`. `from-order` simple
  ya era `N`. La matriz de flujos refleja este contrato.
- E2E T276: cotización/multi sin bandera ⇒ FCP (N); con `isReserve:'Y'` o wrapper ⇒ FRC (Y).

### 2.7 Guard T865 en `/purchase-invoices/manual`

- En `createManual` (`purchase-invoices.service.ts:3277`; guard en `:3380+`): si la compra es directa
  (`(isReserve ?? IS_DIRECT) !== 'Y'`) y trae referencias a recepción o FRC —cabecera
  (`purchaseReceiptId`, `purchaseInvoiceId`, `purchaseReserveInvoiceId`) o línea
  (`purchaseReceiptItemId`, `purchaseInvoiceItemId`, `purchaseReserveInvoiceItemId`,
  `baseDocType='PURCHASE_RECEIPT'|'PURCHASE_RESERVE_INVOICE'`)— responde **400**:
  `La factura de compra directa no puede referenciar una recepción/FRC; use la Factura de Reserva de Compra como factura final del circuito (T865).`
- El DTO `CreatePurchaseInvoiceManualDto` declara `purchaseInvoiceId`/`purchaseReserveInvoiceId` (y
  alias de línea) para que el guard dé el 400 accionable en vez del genérico de
  `forbidNonWhitelisted`.
- **La FRC manual (`isReserve:'Y'`) sigue permitida** con su recepción/FRC (cabecera y línea), y sus
  columnas/vínculos se persisten (T276/T289c reescritos).
- **Ojo**: este guard cierra la puerta `/manual`; las rutas dedicadas ya respondían 400 desde T865. Si
  apareciera otra puerta de alta directa con referencias, debe tener la misma guarda (§7).

### 2.8 `sourceTransactionLineId` — traza por línea del asiento de compras

- `purchase-invoices.service.ts` (`~:4995`): el `items.map` a `createPurchaseInvoiceJournalEntry` pasa
  `id: line.id`. Con eso, `JournalEntryLine.sourceTransactionLineId` queda con el id de la línea y
  `findProjectExpenses` puede resolver la cuenta del gasto desde el asiento. Cubierto por unitario
  «traza por línea — el asiento recibe el `id` de la línea» en `purchase-invoices.service.spec.ts`.

### 2.9 Link multi-FRC → Recepción

- `purchase-receipts.service.ts` (`~:5652-5663`): el `DocumentLink` de la recepción multi desde FRC usa
  `PURCHASE_RESERVE_INVOICE` (antes `PURCHASE_INVOICE`), igual que la recepción manual. Los links viejos
  se canonizan al leer por `isReserve` (§2.1.1).

### 2.10 `preview` alineado con `create` (D12)

- `preview` usa la misma moneda/tasa que persistirá `create` (`resolveCopyDocumentDate` +
  `resolveCopyCurrency`, ignora `dto.exchangeRate`); el reparto no cambia. E2E (c): un gasto manual USD
  sin `amountBase` se previsualiza con la tasa del PDE (7,25 → 725), no con la del payload/recepción.

### 2.11 T1205b — FRC y FCP son alternativas; el FCP legado se excluye del mapa

**Regla funcional (usuario, 2026-12-20).** Una **FRC** (factura de reserva de compra, `isReserve='Y'`,
circuito con recepción) y una **FCP** (factura de compra directa, `isReserve='N'`) son **alternativas:
nunca se relacionan**. Los FCP históricos derivados de una FRC (p. ej. FCP-10/FCP-1 de UAT2, creados
antes de T865) son un **artefacto** del flujo retirado: **no tienen asiento**, no pertenecen al flujo y
**el cobro/pago se hace sobre la FRC**, no sobre una FCP normal. El primer tratamiento de T1205 los
mostraba como «legado» con chip y arista; el usuario lo rechazó y esta es la corrección.

- **Backend (`document-flow.service.ts`):** `isLegacyPurchaseInvoice`/`legacyPurchaseInvoiceIds`
  detectan un `PURCHASE_INVOICE` con líneas `baseDocType='PURCHASE_RESERVE_INVOICE'`;
  `excludeLegacyPurchaseInvoiceLinks` los retira de `getGraph` y `getFlow` (aristas y cola BFS; nunca
  se enlazan ni por `DocumentLink` ni por los vecinos FK del PDE); `getChain` los excluye de
  `walkLinks`/`collectPurchaseChain`/`invoiceLines`. Si el documento **actual** es un FCP legado, su
  **página directa queda aislada**: `getGraph` → **1 nodo / 0 aristas**, `getFlow` → `upstream:[]` /
  `downstream:[]`, `getChain` → cadena mínima con nota; `legacyFromReserve: true` se conserva **solo
  como dato API de diagnóstico**. FRC, OC, Recepción, PDE y pagos **nunca** lo alcanzan.
- **Frontend (`shared/document-flow/*`, `models/document-flow.model.ts`):** sin rótulo «Factura de
  Compra (legado)», sin chip, sin tooltip, sin alto extra y sin arista «factura final (legado)»; FCP
  siempre «Factura de Compra», FRC «Factura de Reserva», Recepción→PDE «costea», gasto→PDE «gasto».
  `legacyFromReserve?` queda solo en el tipo como dato opcional del API.
- **Migración (datos, sin cambio de schema):**
  `prisma/migrations/20261220030000_t1205b_remove_legacy_reserve_fcp_links/migration.sql` — idempotente.
  Re-apunta los vínculos de **pagos** (`OUTGOING_PAYMENT`/`INCOMING_PAYMENT`) que apuntaban a un FCP
  legado hacia su **FRC**: **PAG-1 → FRC-1** (link id **196**), **PAG-4 → FRC-2** (link id **197**), y
  elimina los **12 `DocumentLink` inválidos** de los **5 FCP legados** (FRC→FCP, OC→FCP, FCP→PAG). **No
  toca facturas ni pagos**; `legacy_links_left = 0` en UAT.
- **UAT:** repo con **135** directorios de migración; `erp_uat2` con **135 aplicadas** (+1 fila
  `rolled_back_at` histórica = **136 filas** en `_prisma_migrations`; última
  `20261220030000_t1205b_remove_legacy_reserve_fcp_links`). `erp_test`: la aplica
  `test:e2e:prepare` (1 migración registrada en la re-corrida E2E). On-prem **b.20/b.21** y `erp_test`
  quedan en curso/al cierre (root agrega estado/hashes en el commit de cierre).
- **Pruebas:** `document-flow` unit **73/73** (5 suites; 6 casos T1205b nuevos, 1 caso T1205 de
  «legado visible» reemplazado → +5), Karma `document-flow` **34/34** (se quitó 1 caso de legado),
  E2E `purchase-import-fase2.e2e-spec.ts` **4/4** re-corrido con la migración en `erp_test`
  (`root-be-e2e-fase2-b.log`), smoke UAT post-fix (§5.5), `tsc`/ESLint/Prettier OK.

---

## 3. Contratos y mensajes

### 3.1 `document-flow` (`GET /document-flow/:type/:id`, `.../flow`, `.../graph`, `.../chain`)

- Nodo `LANDED_COST` (arriba en §2.1.1); `total` = `expenseTotalBase` (base), no el reparto.
- `legacyFromReserve` solo `true` y solo en un `PURCHASE_INVOICE` con líneas
  `baseDocType='PURCHASE_RESERVE_INVOICE'` (FCP legado): es **dato API de diagnóstico** de su página
  directa; el documento queda **excluido** de `getGraph`/`getFlow`/`getChain`.
- `getGraph('PURCHASE_INVOICE', idLegado)` → **1 nodo / 0 aristas**; `getFlow` → `{current,
  upstream:[], downstream:[]}`; `getChain` → cadena mínima aislada con nota. Un FCP legado **nunca**
  aparece como vecino de FRC, OC, Recepción, PDE ni pagos.
- `getFlow`/`getGraph` del PDE incluyen recepción y facturas de gasto **aunque no existan links**
  (vecinos por FK); `getFlow`/`getGraph` desde la OC alcanzan la cadena completa (sin FCP legados).
- `getGraph` de un documento inexistente o de tipo equivocado conserva el comportamiento previo
  (`assertTenantOwnership` → 401); `getFlow`/`getChain` responden 404.

### 3.2 `GET /landed-costs/project-expenses?projectId=…`

- Solo facturas `OPEN`/`CLOSED` no anuladas del proyecto; solo líneas no inventariables; `alreadyApplied`
  para las ya capitalizadas en un PDE activo; `accountId` / `accountSource` (`'LINE' | 'JOURNAL' | null`);
  `amount` en moneda del gasto con `amountBase` en base. Sin cuenta resuelta → no seleccionable en la UI.

### 3.3 Errores/mensajes nuevos o cambiados

| Situación | Respuesta / texto |
|---|---|
| FCP directa manual con referencia a recepción/FRC | **400** `La factura de compra directa no puede referenciar una recepción/FRC; use la Factura de Reserva de Compra como factura final del circuito (T865).` |
| PDE anulado | sigue en el mapa como `CANCELLED` («Anulado»); links conservados |
| Línea de gasto sin cuenta ni débito en el asiento | `accountId: null` / `accountSource: null`; la auto-carga la omite (no es seleccionable) |
| Auto-carga falla | inline `No se pudieron cargar automáticamente los gastos del proyecto: <mensaje>`; el borrador sigue usable |
| Auto-carga sin gastos | `Sin gastos pendientes del proyecto` (sin toast) |
| Auto-carga con gastos | `Se cargaron automáticamente N gasto(s) del proyecto por Bs X` + toast |
| Asiento de reclasificación (D8) | pasa por `persistManualJournalEntry` / `_persist` (valida período y cuadre; código de secuencia canónica) |
| FCP legado derivado de FRC (p. ej. FCP-10/FCP-1) | **excluido** de `getGraph`/`getFlow`/`getChain`; su página directa queda aislada (`1 nodo / 0 aristas`; `legacyFromReserve:true` solo como dato API de diagnóstico). FRC y FCP son alternativas; el pago va sobre la FRC |

---

## 4. Archivos tocados (mapa de la Fase 2)

### 4.1 Backend (`backend-erp`)

| Fichero | Cambio |
|---|---|
| `src/document-flow/document-flow.service.ts` | Nodo `LANDED_COST`, `legacyFromReserve` (dato de diagnóstico), filtro `isReserve='N'` en FCP, canonización de links, vecinos dinámicos por FK, `getChain` mínimo, `take` acotados; **T1205b**: `isLegacyPurchaseInvoice`/`legacyPurchaseInvoiceIds`/`excludeLegacyPurchaseInvoiceLinks` excluyen el FCP legado de `getGraph`/`getFlow`/`getChain` (página directa aislada). |
| `src/document-flow/document-flow.service.spec.ts` | 18 casos T1205 + 6 T1205b (se reemplazó 1 de T1205) → `document-flow` **73/73** (5 suites). |
| `src/document-flow/document-flow-chain.util.spec.ts` | `LANDED_COST` → side NONE / stage OTHER. |
| `src/landed-costs/landed-costs.service.ts` | `findProjectExpenses` (OPEN/CLOSED + cuenta del asiento + fallback legacy), links create/update/cancel, D7, D8 + reclasificación, `preview` alineado, `purchaseInvoiceId` derivado. |
| `src/landed-costs/landed-costs.service.spec.ts` | 7 casos nuevos (Fase 2) → 20/20. |
| `src/purchase-invoices/purchase-invoices.service.ts` | `id: line.id` en el asiento; IVA no computable en `cost`/`totalCost` (manual/orden/cotización/multi/PATCH); defaults `isReserve='N'`; guard T865 en `/manual`; alias de DTO. |
| `src/purchase-invoices/dto/create-purchase-invoice.dto.ts` | `purchaseInvoiceId?`, `purchaseReserveInvoiceId?` en el DTO manual (para el 400 accionable). |
| `src/purchase-invoices/purchase-invoices.service.spec.ts` | 5 casos nuevos T1205 (traza por línea, IVA no computable no fiscal/fiscal, guard T865, FRC manual) → 34/34 con controller. |
| `src/purchase-receipts/purchase-receipts.service.ts` | link multi-FRC→Recepción con `PURCHASE_RESERVE_INVOICE`. |
| `prisma/migrations/20261220030000_t1205b_remove_legacy_reserve_fcp_links/migration.sql` | **NUEVO (T1205b)**: migración de **datos** (sin cambio de schema, idempotente): re-apunta los vínculos de pagos de FCP legados a su FRC (PAG-1→FRC-1 link 196; PAG-4→FRC-2 link 197) y borra los 12 `DocumentLink` inválidos de los 5 FCP legados; no toca facturas ni pagos. |
| `test/purchase-import-fase2.e2e-spec.ts` | **NUEVO**: 4 casos (a)–(d). |
| `test/n07-compra-no-fiscal-descuento.e2e-spec.ts` | N07: no fiscal `cost`/`totalCost` 200; fiscal de control 175,30. |
| `test/t276-purchase-invoice-link.e2e-spec.ts` | T865/alias/default `isReserve`/FRC manual (reescrito). |
| `test/t289c-manual-invoice-receipt-header.e2e-spec.ts` | T865 cabecera/alias/FRC manual/controles (reescrito). |
| `scripts/derived-invariants.declarations.json` | re-ancla citas `totalAllocated`/`totalExpenses` por el corrimiento de líneas de `landed-costs.service.ts`. |

**Migración T1205b (de datos, sin cambio de schema).** T1205 no tocó el schema; **T1205b agrega
`20261220030000_t1205b_remove_legacy_reserve_fcp_links`** (idempotente): no cambia columnas ni
modelos, solo `DocumentLink` (re-apunta pagos a la FRC y borra los 12 links inválidos de los 5 FCP
legados). Repo: **135** directorios de migración; en UAT **135 aplicadas** (+1 fila `rolled_back_at`
histórica = **136 filas** en `_prisma_migrations`, última `20261220030000_t1205b_…`). `prisma generate`
no cambia nada. Detalle en §2.11 y §6.

### 4.2 Frontend (`erp-frontend`)

| Fichero | Cambio |
|---|---|
| `src/app/pages/landed-costs/landed-costs-form.component.{ts,html,scss}` | Auto-carga (checkbox, auto-prefill, resumen/error/loading, cambio de proyecto, criterio por tipo, picker sin duplicar) y panel de trazabilidad `LANDED_COST`. |
| `src/app/pages/landed-costs/landed-costs-form.component.spec.ts` | 15 casos nuevos de auto-carga + panel/alta; mocks por defecto de `projectExpenses`. |
| `src/app/shared/document-flow/document-flow.service.ts` | `LANDED_COST` (DocType, ruta, label/icono), FRC «Factura de Reserva», estados PDE; **T1205b**: sin rama de rótulo legado (FCP siempre «Factura de Compra»), `legacyFromReserve` solo como dato de tipo. |
| `src/app/models/document-flow.model.ts` | `DocType` + `LANDED_COST`, `legacyFromReserve?` (T1205b: solo dato opcional del API, comentario neutro). |
| `src/app/shared/document-flow/document-audit-map.ts` | `LANDED_COST: 'LandedCost'`. |
| `src/app/shared/source-document-routes.ts` | `LANDED_COST: '/landed-costs'` + «Precio de Entrega». |
| `src/app/shared/document-flow/document-flow-panel.component.ts` | PDE solo Trazabilidad (oculta Flujo/Historial), guardas `getChain`, estados PDE. |
| `src/app/shared/document-flow/document-flow-map.component.ts` | Aristas «costea»/«gasto», estados PDE; **T1205b**: eliminados el chip/tooltip/alto extra/arista «factura final (legado)» y el layout extra (`NODE_H = 96`). |
| `...service.spec.ts`, `...map.component.spec.ts`, `...panel.component.spec.ts` | casos T1205 y T1205b (LANDED_COST, FRC/FCP alternativas, aristas, panel); Karma `shared/document-flow` **34/34** (se quitó 1 caso de legado). |
| `e2e/landed-cost-ui.spec.ts` | actualizado para la auto-carga (T1205) y la confirmación previa de la factura de gasto. |
| `e2e/purchase-import-fase2-ui.spec.ts` | **NUEVO** (root): recorrido OC → FRC → Recepción → PDE con auto-gastos y mapa. |

**`src/app/models/landed-cost.model.ts` no necesitó cambios.**

---

## 5. Pruebas y mediciones

Logs en `%TEMP%\purchase-audit-fase2\`.

### 5.1 Backend

| Comprobación | Resultado | Log / evidencia |
|---|---|---|
| `src/landed-costs/landed-costs.service.spec.ts` | **20/20 PASS** (13 previos + 7 Fase 2) | verificado en el árbol final: `20 passed, 20 total` (`Tests:` de Jest); `be-landed-unit-1.log` (17 con los 4 primeros nuevos) |
| `src/document-flow` (5 suites) | **73/73 PASS** tras T1205b (antes 68: +6 casos T1205b − 1 caso T1205 reemplazado = +5) | `jest-t1205b-3.log`, `root-be-docflow-b-jest-3.log`; previo `jest-docflow-4.log` (68/68) |
| `src/purchase-invoices` (service + controller) | **34/34 PASS** | `unit-final.log`, `unit-6.log` |
| Suite unitaria completa del backend (`root`, 2026-12-20) | **416 suites / 5 617 tests PASS** — corrida **previa a T1205b**; tras T1205b los unitarios de `document-flow` son 73/73 (+5) (no se re-corrió la suite completa) | `root-be-unit-full.log` |
| `tsc --noEmit -p tsconfig.spec.json` (árbol final) | **0 errores** | informes de lane |
| ESLint `--max-warnings=0` de los ficheros tocados; Prettier; `git diff --check` | **OK** | informes de lane |
| E2E `test/purchase-import-fase2.e2e-spec.ts`: (a)(b)(c)(d) | **4/4 PASS** (46,9 s) en la corrida previa **y 4/4 PASS en la re-corrida tras T1205b**, con la migración aplicada en `erp_test` (1 migración registrada) | `be-landed-e2e-fase2-full-2.log` (previo), `root-be-e2e-fase2-b.log` (post-T1205b) |
| Regresión E2E: `purchase-import-fase1`, `landed-costs`, `purchase-flow`, `f2-reserva-factura-final`, `document-copy-purchases`, `n07-compra-no-fiscal-descuento` | **6 suites / 61 tests PASS** (356,9 s) — corrida **previa a T1205b**; sin re-corrida informada tras T1205b al cierre de esta doc | `be-landed-e2e-regression-2.log` |
| E2E `n07` + `t289c` + `t276` | **3 suites / 14 tests PASS** — corrida previa a T1205b | `e2e-purchase2-3suites.log` |
| `landed-costs.e2e-spec.ts` aislado (regresión intermedia) | 10/10 PASS — corrida previa a T1205b | `be-landed-e2e-reg-landed-1.log` |

E2E corridos en serie, un solo lane con E2E a la vez (coordinado con `be-docflow2` y `be-purchase2`).
Tras T1205b se re-corrió `purchase-import-fase2.e2e-spec.ts` (**4/4**); la regresión amplia de 6
suites / 61 tests no se re-corrió en la ventana de cierre.

**Casos E2E (Fase 2)**: (a) `project-expenses`: excluye DRAFT, incluye OPEN/CLOSED, excluye
inventariables y resuelve la cuenta de la línea de servicio desde el asiento; (b) cadena
OC→FRC→Recepción→PDE: links correctos, grafos PO y PDE completos, sincronización en update y links
conservados al anular; (c) D7: recepción USD a 6,96 y PDE a 7,25 — el costo de inventario usa la tasa
de la recepción, el asiento del PDE la suya, y cancel restaura exacto; (d) D8: PDE 400 sobre 10 u @100
y venta de 6 → anular devuelve avg 100 y deja Inventory 400 / COGS 600 / gasto 0 con reclasificación.

### 5.2 Frontend

| Comprobación | Resultado | Log |
|---|---|---|
| Karma `shared/document-flow/*.spec.ts` | **34/34 SUCCESS** tras T1205b (antes 35; se quitó el caso de legado) | `fe-trace-b-karma.log`; previo `fe-karma.log` (35/35) |
| Karma `landed-costs-form.component.spec.ts` | **45/45 SUCCESS** (sin cambios en `pages/landed-costs/*` por T1205b) | `fe-karma-landed-form-final.log` |
| Karma `pages/landed-costs/*.spec.ts` (form + listado + servicio) | **59/59 SUCCESS** | `fe-karma-landed-suite-3.log` |
| `tsc --noEmit -p tsconfig.app.json` y `tsconfig.spec.json` | **0 errores** (también tras T1205b) | `fe-tsc-app-4.log`, `fe-tsc-spec-3.log`; `fe-trace-b-tsc-app.log`, `fe-trace-b-tsc-spec.log` |
| ESLint (4 ficheros), Prettier (`--check`) | **OK** (también tras T1205b) | `fe-eslint-final.log`, `fe-prettier-check-final.log`; `fe-trace-b-eslint.log`, `fe-trace-b-prettier-check.log` |
| `audit:copy`, `audit:a11y`, `audit:checkbox-binding`, `audit:density`, `audit:heights`, `important`, `ng-deep`, `ui-fields`, `tokens`, `fixtures` | **0 hallazgos nuevos** (también tras T1205b: `fe-trace-b-audit-copy`, `-a11y`, `-density`) | `fe-audit-*-final.log` |
| `audit:money` FE | rojo **ajeno** y preexistente (2 R1 en POS, fuera de landed-costs) | `fe-audit-money-1.log` |

### 5.3 Playwright (root) — 3/3 casos de Fase 2 + 4/4 de regresión (corrida previa a T1205b)

Root añadió `e2e/purchase-import-fase2-ui.spec.ts` (un caso serial: OC → FRC confirmada → recepción
multi → PDE por UI con auto-gastos del proyecto + panel/mapa con OC, Recepción, FRC, PDE y factura de
gasto; FRC rotulada «Factura de Reserva»; arista Recepción→PDE «costea») y actualizó
`e2e/landed-cost-ui.spec.ts` (§2: los gastos se cargan solos, sin abrir el picker; la factura de gasto
se confirma antes de ser candidata).

- **Corrida Fase 2 — `root-pw-fase2-4.log`: `4 passed (14.3m)`** = `auth.setup` +
  `landed-cost-ui.spec.ts` **2/2** + `purchase-import-fase2-ui.spec.ts` **1/1** (nuevo) →
  **3/3 casos de Fase 2**. Cubre: auto-carga de gasto del proyecto al abrir el PDE desde la recepción
  (resumen «Se cargaron automáticamente 1 gasto(s)…», sin modal, monto/descripción), guardar, panel de
  trazabilidad del PDE (solo Trazabilidad; sin Flujo/Historial), **Ver Mapa** con
  PDE/Recepción/FRC/OC/factura de gasto, y desde la OC el mapa alcanza el PDE; grafo API con aristas
  Recepción→PDE y FCP gasto→PDE. Base `erp_test` restaurada con huella idéntica (`166f3094e386`, 227
  tablas).
- **Regresión — `root-pw-regression-1.log`: `5 passed (8.1m)`** = `auth.setup` +
  `document-flow-map-ui.spec.ts` **1/1** + `purchase-import-frc-ui.spec.ts` **2/2** +
  `purchase-reserve-invoice-from-order-ui.spec.ts` **1/1** → **4/4 casos de regresión** (T1204 y
  mapa). Base `erp_test` restaurada con huella idéntica (`074a306c302c`, 227 tablas).

Ambos logs en `%TEMP%\purchase-audit-fase2\`; con el setup incluido son 4 y 5 `passed`
respectivamente. **Alcance temporal:** estas corridas son sobre los commits iniciales
(`aeaf68c1`/`abc6d67b`), **antes de T1205b**. Los specs no usan documentos legados; **tras T1205b no
se re-corrió Playwright** (decisión de tiempo): la corrección T1205b se validó con Karma `document-flow`
34/34, unit `document-flow` 73/73, E2E Fase 2 4/4 y smoke UAT post-fix (§5.5).

### 5.4 Gates de raíz

| Gate | Resultado |
|---|---|
| `npm run audit:encoding:check` | **VERDE** tras esta documentación (0 hallazgos sin declarar, 0 declaraciones huérfanas) |
| `npm run audit:agents-figures` | **VERDE** tras actualizar `date-class-apariciones` 1718 → **1725** (T1205) → **1727** (T1205b; +2 por la exclusión del FCP legado en `document-flow`), medido con `npm run audit:date-class:check` en `backend-erp`, en `AGENTS.md` y en `scripts/audit-agents-figures.declarations.json` |
| `git diff --check` | **OK** en los tres repos |

### 5.5 Smoke UAT en vivo DESPUÉS de T1205b (2026-12-20 ~09:30; API :3000 con build nuevo, `erp_uat2`)

- `GET /document-flow/PURCHASE_ORDER/4/graph` → **3 nodos / 3 aristas**: **PDC-4**, **FRC-4**,
  **REC-4**; **ya no aparece FCP-10** (FCP legado excluido).
- `GET /document-flow/LANDED_COST/1/graph` → **7 nodos / 7 aristas**: **PDE-1**, **REC-1**,
  **PDC-1**, **FRC-1**, **DVC-1**, **COC-1**, **PAG-1**; **ya no aparece FCP-1** y **PAG-1 ahora cuelga
  de FRC-1** (pago re-apuntado a la FRC). Sigue habiendo **0 `DocumentLink` de tipo `LANDED_COST` en
  UAT** (`links_pde=0`): la trazabilidad del PDE sale de los **vecinos dinámicos por FK** (la
  migración T1205b solo borra links de FCP legados y re-apunta pagos).
- `GET /document-flow/PURCHASE_RESERVE_INVOICE/1/graph` → **7 nodos / 7 aristas**: **FRC-1**,
  **PDC-1**, **PAG-1**, **REC-1**, **COC-1**, **DVC-1**, **PDE-1**; sin FCP-1.
- `GET /document-flow/PURCHASE_INVOICE/2/graph` (FCP-1 legado directo) → **1 nodo / 0 aristas**, sin
  relación con FRC/OC/pago; `legacyFromReserve: true` solo como dato API de diagnóstico. **FRC-1 y
  FCP-1 ya no se relacionan.**
- `GET /landed-costs/project-expenses?projectId=1` → **200 con 0** filas (no hay facturas de gasto del
  proyecto 1 en UAT).
- **UAT con la migración de datos T1205b:** **135** migraciones del repo aplicadas (la tabla
  `_prisma_migrations` tiene **136** filas por 1 `rolled_back_at` histórico; la última aplicada es
  `20261220030000_t1205b_remove_legacy_reserve_fcp_links`). `legacy_links_left = 0`; links nuevos
  **196** (`OUTGOING_PAYMENT` 2 → `PURCHASE_RESERVE_INVOICE` 1 = PAG-1 → FRC-1) y **197**
  (`OUTGOING_PAYMENT` 5 → `PURCHASE_RESERVE_INVOICE` 5 = PAG-4 → FRC-2); facturas y pagos intactos.
- **Antes del fix (~09:00, 134 migraciones):** PO 4 daba **4 nodos / 5 aristas** con FCP-10 y
  `LANDED_COST/1` **8 / 9** con FCP-1; ése era el artefacto que T1205b elimina.

---

## 6. Operación

- **Migración: T1205b agrega una migración de DATOS** (sin cambio de schema):
  `prisma/migrations/20261220030000_t1205b_remove_legacy_reserve_fcp_links/migration.sql`,
  idempotente. Re-apunta los vínculos de **pagos** de FCP legados a su FRC y borra los 12
  `DocumentLink` inválidos de los 5 FCP legados; no toca facturas ni pagos. Requiere
  `prisma migrate deploy` (en `erp_uat2` ya está aplicada: **135** migraciones); `prisma generate` no
  cambia nada. El despliegue es build + reinicio del backend y build del frontend.
- **PDE existentes** (creados antes de T1205, sin `DocumentLink`): los cubren los **vecinos dinámicos
  por FK**; no hace falta backfill. Los links viejos `PURCHASE_INVOICE → PURCHASE_RECEIPT` de
  multi-FRC se canonizan al leer.
- **FCP legados** (p. ej. FCP-10/FCP-1 de UAT): **no se muestran en el mapa** — T1205b los excluye de
  `getGraph`/`getFlow`/`getChain`; su página directa queda **aislada** (solo su nodo,
  `legacyFromReserve: true` como dato API de diagnóstico). Siguen legibles/cancelables y no se borran;
  el **cobro/pago va sobre la FRC** y la migración re-apunta los vínculos de pagos históricos a ella.
- **UAT / on-prem**: llevar el build nuevo del backend y del frontend (reconstruir `dist`/bundle; el
  código fuente correcto no prueba que lo que corre sea ese código) y aplicar la migración T1205b. En
  `erp_uat2` ya está aplicada y verificada (`legacy_links_left = 0`); `erp_test` la aplica
  `test:e2e:prepare` (1 migración registrada). On-prem **b.20/b.21** en curso/al cierre: el estado y
  los hashes los agrega root en el commit de cierre. Verificar en UAT el mapa (PO 4 → 3 nodos/3
  aristas; `LANDED_COST/1` → 7/7; FRC-1 → 7/7; FCP-1 directo → 1 nodo/0 aristas) y la auto-carga con
  una factura de gasto **confirmada** del proyecto.
- **Orden de despliegue**: backend primero (la auto-carga asume `findProjectExpenses` con
  `OPEN`/`CLOSED` y `accountId`/`accountSource`; con el backend viejo vería DRAFT y omitiría líneas sin
  cuenta), luego frontend. Playwright/regresión de UI a cargo de root.
- **Rollback**: revertir los commits de backend/frontend (`2bca6f23`/`d9397759`, `badb41d6` y los de
  T1205 `aeaf68c1`/`abc6d67b`); el rollback de la migración T1205b no restaura los links inválidos de FCP
  legados (eran basura de trazabilidad; no afectan facturas, pagos ni asientos) pero conviene
  respaldar `DocumentLink` antes de aplicarla en producción. Los `DocumentLink` nuevos creados por
  T1205 (recepción→PDE, factura→PDE) son filas adicionales idempotentes; el mapa anterior las
  ignoraba.

---

## 7. Límites honestos y pendientes

> **Actualización T1206 (Fase 3, 2026-12-20):** el ítem 3 (**D11**, guardas de estado) quedó
> **RESUELTO** en [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md). El resto
> de los ítems sigue vigente; los números de §5 son los medidos en la Fase 2 y no se reescriben.

1. **UOM en multi** (`from-multi-reserve-invoice`/`from-multi-order` no convierten
   `resolveQty`/`resolveUnitCost`; D9 de `import-flow.md`).
2. **Kardex con dos líneas del mismo artículo** (`unitCostAfter` con `StockMovement.updateMany` deja el
   de la última línea: 120 vs avg 113,333; D10).
3. **Guardas de estado entre PDE y recepción/FRC/FCP/devolución/NC** (D11): **RESUELTO en Fase 3
   (T1206, backend `49692adc`)**. Regla conservadora: con un PDE `APPLIED` no se anula la recepción,
   ni las facturas vinculadas (gasto o mercadería), ni se crean/anulan devoluciones o NC del flujo;
   primero se anula el PDE. `apply` exige recepción `CLOSED`, facturas de gasto `OPEN`/`CLOSED` y sin
   devolución/NC activas. **Pagos sobre la FRC siguen permitidos** con PDE aplicado (y el mapa los
   muestra). Sin recálculo automático ni migración de legados. Detalle, mensajes exactos, pruebas y
   límites en [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md).
4. **F3 (P1)** — origen **Factura de Compra** para el PDE, costeo por **lote/serie**, **dimensiones
   por línea de gasto**, import/export del maestro de tipos: **sin hacer**.
5. **F4 (P2)** — informe **«Importación por proyecto»** (gastos vs capitalizado vs COGS vs existencia
   valorizada) → **RESUELTO en Fase 4 / T1207** (2026-12-20: backend
   `GET /reports/purchase-imports-by-project`, pantalla `/reports/purchase-imports` y CSV; ver
   [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md)). El **enganche con G2**
   (revalorización) **sigue pendiente** y el informe lo declara en `notes`.
6. **Legacy fallback de cuenta** (desde el asiento): facturas contabilizadas antes del fix de
   `id: line.id` no tienen `sourceTransactionLineId`. Se empareja el débito principal por
   `(factura, artículo)` **solo si es único**; si el asiento agrupó varias líneas o hay dos débitos del
   mismo artículo, no se adivina → `accountId: null` (no seleccionable). **No hay backfill** de
   `sourceTransactionLineId`.
7. **D8 con otras recepciones del mismo artículo** (H6): la partición sigue la existencia actual vs lo
   recibido del PDE; si después del `apply` entraron otras recepciones del mismo artículo, el `avgCost`
   resultante puede diferir del costo puro. No cubierto por E2E.
8. **D7 en documentos ya aplicados antes del fix**: su `unitCostBefore` guardado se convirtió con la
   tasa del PDE; al anular se restaura el valor guardado (no se recalcula). Documentos nuevos quedan
   exactos.
9. **FRC no aplica IVA no computable**: la FRC siempre entra al libro (`entersPurchaseBooks` efectivo
   `true`); la capitalización del IVA no computable aplica a la FCP directa (manual/orden/cotización/
   multi/PATCH).
10. **Guard T865** se cerró en `/purchase-invoices/manual` (cabecera y línea, con alias) y las rutas
    dedicadas ya respondían 400; si aparece otra puerta de alta directa con referencias a recepción/FRC
    debe llevar la misma guarda. No se auditó exhaustivamente el resto de endpoints en esta fase.
11. **Trazabilidad**: la canonización de links consulta hasta 200 facturas por lote; en un grafo enorme
    (>200 ids de factura en un mismo lote) un link sobrante conservaría su tipo original. `getGraph`
    sobre un documento inexistente o de tipo equivocado conserva el 401 previo (`getFlow`/`getChain`
    404). El respaldo legado `PurchaseReserveInvoice` (tabla vieja) convive con ids de
    `PurchaseInvoice`; los vecinos DOWN de FRC verifican primero la fila unificada.
12. **UI del PDE**: la pestaña «Historial» se oculta para PDE (aunque el backend ya escriba
    `AuditLog` CREATE/UPDATE de `LandedCost`); queda lista para reactivarse.
13. **Auto-carga**: el resumen y el criterio del tipo de gasto dependen de que `getTypes` responda; si
    llega tarde se sincronizan las filas auto-cargadas que sigan en `ROW_TOTAL` y `pristine` (no pisa
    manuales). No hay auto-carga por cambios en `expensesArray` ni en PDE guardados (salvo encender el
    toggle explícitamente). El resumen usa `baseCurrencySymbol` (`Bs` para BOB).
14. **`audit:money` FE** sigue rojo por 2 R1 preexistentes en POS (ajeno a T1205).
15. **Playwright**: Fase 2 **3/3** (`landed-cost-ui` 2/2 + `purchase-import-fase2-ui` 1/1; con setup
    **4 passed**, 14.3m) y regresión **4/4** (`document-flow-map-ui` 1/1 + `purchase-import-frc-ui`
    2/2 + `purchase-reserve-invoice-from-order-ui` 1/1; con setup **5 passed**, 8.1m), con `erp_test`
    restaurada (huellas idénticas). Esas corridas son **previas a T1205b** (`aeaf68c1`/`abc6d67b`); los
    specs no usan documentos legados y **tras T1205b no se re-corrió Playwright** (decisión de tiempo):
    la corrección se validó con Karma 34/34, unit 73/73, E2E 4/4 y smoke UAT post-fix. §5.3/§5.5.
16. **Smoke UAT en vivo post-T1205b (2026-12-20 ~09:30; API :3000 con build nuevo, `erp_uat2`)**:
    PO 4 → **3 nodos / 3 aristas** (PDC-4, FRC-4, REC-4; FCP-10 fuera); `LANDED_COST/1` → **7 / 7**
    (PDE-1, REC-1, PDC-1, FRC-1, DVC-1, COC-1, PAG-1; FCP-1 fuera; **PAG-1 cuelga de FRC-1**);
    `PURCHASE_RESERVE_INVOICE/1` → **7 / 7** (sin FCP-1); `PURCHASE_INVOICE/2` (FCP-1 legado directo)
    → **1 nodo / 0 aristas**, aislado (`legacyFromReserve:true` solo diagnóstico); FRC-1 y FCP-1 ya no
    se relacionan. **135** migraciones aplicadas en UAT (**136** filas por 1 rolled-back histórico;
    última `20261220030000_t1205b_remove_legacy_reserve_fcp_links`); `legacy_links_left=0`. §5.5.

---

## 8. Criterios de aceptación (verificables)

1. **Mapa**: `GET /document-flow/graph/PURCHASE_ORDER/:id` desde una cadena OC → FRC → Recepción → PDE
   incluye el nodo `LANDED_COST` y la factura de gasto, con aristas Recepción→PDE «costea» y
   gasto→PDE «gasto»; sin `DocumentLink` el PDE existente se alcanza igual por FK. ✅ E2E (b) + unit
   `document-flow` 73/73 + Karma document-flow 34/34.
2. **FRC vs FCP (T1205b)**: son **alternativas** y nunca se relacionan. Un FCP legado derivado de
   FRC (`isReserve='N'` con líneas `baseDocType='PURCHASE_RESERVE_INVOICE'`) queda **excluido** de
   `getGraph`/`getFlow`/`getChain` (FRC/OC/Recepción/PDE/pagos nunca lo alcanzan); su página directa
   queda aislada: `getGraph` **1 nodo / 0 aristas**, `getFlow` solo el actual, `getChain` mínima;
   `legacyFromReserve:true` es solo dato API de diagnóstico. La UI rotula siempre FCP «Factura de
   Compra» y FRC «Factura de Reserva» (sin chip/etiqueta «legado»). El id de una FRC pedido como
   `PURCHASE_INVOICE` no resuelve. ✅ unit `document-flow` 73/73 (6 casos T1205b); Karma 34/34; smoke
   UAT §5.5.
3. **Auto-carga**: borrador nuevo desde recepción con proyecto trae solo gastos contabilizados no
   aplicados; toggle OFF no llama; cambiar proyecto quita solo auto-cargadas y conserva manuales;
   PDE guardado no auto-carga; picker no duplica. ✅ E2E (a) + Karma 45/45 y 59/59.
4. **D7**: recepción USD 6,96 / PDE 7,25 → costo de inventario a 6,96, asiento del PDE a 7,25, cancel
   restaura exacto. ✅ E2E (c) + unit `landed-costs` 20/20.
5. **D8**: 10@100 + PDE 400, vender 6, anular → avg 100, Inv 400, COGS 600, Flete 0 con reclasificación
   Dr Inv 240 / Cr COGS 240. ✅ E2E (d) + unit.
6. **IVA no computable**: N07 no fiscal `cost`/`totalCost` 200,00; fiscal de control 175,30. ✅ E2E N07
   + unit `purchase-invoices` 34/34.
7. **Guard T865 manual**: FCP directa con referencias a recepción/FRC → 400 accionable (sin crear
   factura ni tocar la recepción); FRC manual permitida. ✅ E2E T276/T289c (14/14 con N07).
8. **Defaults `isReserve`**: cotización/multi sin bandera ⇒ FCP (`N`); con `isReserve:'Y'` o wrapper ⇒
   FRC (`Y`). ✅ E2E T276.
9. **Sin regresiones**: `purchase-import-fase1`, `landed-costs`, `purchase-flow`, `f2`, `document-copy-purchases`,
   `n07` (61 tests) en verde — corrida previa a T1205b; tras T1205b se re-corrió E2E Fase 2 **4/4**.
   ✅ §5.1.
10. **Docs/gates**: `audit:encoding:check` verde; `audit:agents-figures` verde con `date-class-apariciones`
    = 1727 (T1205b); `git diff --check` OK. ✅ §5.4.
11. **UI (Playwright)**: auto-carga sin modal, panel/mapa del PDE desde la OC y regresión de UI →
    **3/3** Fase 2 + **4/4** regresión (corrida **previa a T1205b**; tras T1205b no se re-corrió: la
    corrección se valida por Karma 34/34, unit 73/73, E2E 4/4 y smoke UAT). ✅ §5.3.
12. **T1205b — migración y smoke**: migración
    `20261220030000_t1205b_remove_legacy_reserve_fcp_links` idempotente, sin cambio de schema; UAT:
    **135** aplicadas (136 filas por 1 rolled-back), `legacy_links_left=0`, pagos re-apuntados
    (PAG-1→FRC-1 link 196; PAG-4→FRC-2 link 197), 12 links inválidos de 5 FCP legados eliminados;
    smoke post-fix PO 4 **3/3**, PDE-1 **7/7**, FRC-1 **7/7**, FCP-1 directo **1/0**. ✅ §2.11, §5.5.

---

## 9. Referencias

- Fase 1: [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md) (T1204).
- Fase 3 (T1206): [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md).
- Mapa de flujos: [`matriz-flujos.md`](matriz-flujos.md) (§4.1, §7.1).
- Plan G1: [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) (§13.5).
- Manual: [`07-compras.md`](../user-manual/07-compras.md) (§6.4, §9, §12).
- Asientos: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) (§7.b).
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §3 C1–C4.
- Dimensiones: [`guia-dimensiones-automaticas.md`](../guides/guia-dimensiones-automaticas.md) §9.6.
- Informes de lane: `%TEMP%\purchase-audit-fase2\be-landed-INFORME-FASE2.md`,
  `fe-resumen.md`, `fe-trazabilidad-resumen.md`, `INFORME-task-70.md`, `fe-trace-b-resumen.md` (T1205b).
- Logs T1205b: `jest-t1205b-3.log`, `root-be-docflow-b-jest-3.log`, `fe-trace-b-karma.log`,
  `fe-trace-b-tsc-app.log`, `fe-trace-b-tsc-spec.log`, `fe-trace-b-eslint.log`,
  `fe-trace-b-prettier-check.log`, `root-be-e2e-fase2-b.log`, `uat-migrate-t1205b-2.log`.
- Ledger: `AUDIT.md` **T1205** (+ corrección **T1205b**) y CHANGELOGs backend **#114** / frontend
  **#130** (con bloque T1205b).
