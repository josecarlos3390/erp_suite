# Matriz de flujos — ventas y compras, simple y multi (consolidación)

> **Qué responde este documento.** «¿Soportamos todos los flujos?» — con la arista concreta que
> realiza cada paso (`endpoint`) y la opción de pantalla que la expone («Copiar a»), para **ventas y
> compras**, en su forma **simple** y en su forma **multi** (consolidando varios documentos).
>
> **Cómo se midió.** Los `endpoint` salen de los `*.controller.ts`; las opciones de «Copiar a» de los
> `*-form.component.html`. Es una lectura **exhaustiva del código**, no una impresión de pantalla. La
> columna **«Probado en UI»** dice qué se ejecutó de verdad, y solo eso se declara probado.
>
> **Flujo final-desde-reserva retirado (2026-12-16).** Las aristas «FRV → FVE»
> (`sale-invoices/from-reserve-invoice/:id`) y «FRC → FCP» (`purchase-invoices/from-reserve-invoice/:id`)
> ya no existen: la **FRV es la factura final** del circuito con entrega y la **FRC** la del circuito
> con recepción (no se emite una factura posterior). Los documentos legados de UAT2 creados por ese
> flujo siguen siendo legibles y cancelables y no duplican stock/asiento/libros; producción nace
> limpia. Los **FCP legados de compras** (derivados de una FRC) **no se muestran en el mapa**: T1205b
> los excluye y su página directa queda aislada. Se conservan las aristas logísticas `delivery-orders/from-reserve-invoice` y
> `purchase-receipts/from-reserve-invoice|multi`.
>
> **Cadena de importación corregida (Fase 1, T1204, 2026-12-20).** La FRC vinculada (OC / Recepción /
> Cotización) nace **`DRAFT`** y se **confirma desde su pantalla** (botón **Confirmar**, permiso
> `purchase-invoices:confirm`); un borrador no se anula ni se copia. La recepción nacida de FRC
> ofrece **«Copiar a → Precio de Entrega»**; la recepción exige FRC **emitida**, mueve los
> contadores de la OC y no se puede recibir dos veces la misma FRC; `from-multi-order` bloquea con
> una FRC de avance pendiente. La FRC desde recepción limpia **GRIR por el costo recibido** y
> reconoce **`PRICE_VARIANCE`** y **diferencia de cambio**; la recepción desde FRC a otra tasa
> acredita **ALLOCATION a la tasa histórica** y reconoce la diferencia de cambio; el PDE cuadra con
> TC ≠ 1, lleva proyecto/dimensiones y tiene anti-duplicado real. Detalle en
> [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md).
>
> **Fase 2 de importación (T1205 + T1205b, 2026-12-20): trazabilidad del PDE, auto-carga de gastos y
> endurecimiento.** El **Precio de Entrega es un nodo del mapa** (`LANDED_COST`): desde la OC se
> llega a Recepción → FRC → PDE y a la factura de gasto; los PDE existentes sin `DocumentLink` se
> alcanzan igual por vecinos dinámicos (FK), sin backfill. La **FRC es la factura final** (T865) y
> **FRC y FCP son alternativas: nunca se relacionan**. Un FCP histórico creado desde una FRC/recepción
> (p. ej. FCP-10 de UAT2, 2026-12-13) es un **artefacto sin asiento** que **no pertenece al flujo**:
> **T1205b lo EXCLUYE del mapa** (`getGraph`/`getFlow`/`getChain`; su página directa queda aislada,
> `legacyFromReserve:true` solo como dato API de diagnóstico); el frontend no tiene rótulo/chip
> «legado» (FCP «Factura de Compra», FRC «Factura de Reserva»); el **pago se hace sobre la FRC** y la
> migración `20261220030000_t1205b_remove_legacy_reserve_fcp_links` re-apunta los vínculos de pagos
> históricos a la FRC y borra los 12 `DocumentLink` inválidos de los 5 FCP legados (`legacy_links_left=0`).
> **Ninguna ruta vigente** crea hoy un FCP desde una FRC/recepción y el bypass de T865 por
> `/purchase-invoices/manual` quedó cerrado (400 accionable).
> El PDE **auto-carga** los gastos del **Proyecto** (= código de importación / REFERENCIA) desde
> facturas contabilizadas (checkbox default ON; criterio del tipo de gasto con fallback `ROW_TOTAL`).
> Se cierran además **D7** (TC histórico de la recepción), **D8** (anulación con stock vendido +
> reclasificación Inventario/COGS), el **IVA no computable** capitalizado en `cost`/kardex y los
> **defaults `isReserve`**. Detalle en
> [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md).
>
> **Fase 3 de importación (T1206, 2026-12-20): guardas de estado post-costeo.** Mientras haya un
> **PDE `APPLIED`** sobre una recepción no se anula la recepción, ni las facturas vinculadas (gasto o
> mercadería), ni se crean/anulan devoluciones o NC del flujo: **primero se anula el PDE**. `apply`
> exige recepción `CLOSED`, facturas de gasto `OPEN`/`CLOSED` y sin devolución/NC activas. **Los
> pagos sobre la FRC siguen permitidos** con PDE aplicado (mapa con `OUTGOING_PAYMENT` + `LANDED_COST`).
> Sin recálculo automático ni migración de legados. Detalle en
> [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md).
>
> **Fase 4 de importación (T1207, 2026-12-20): informe «Importación por proyecto».** Endpoint
> `GET /reports/purchase-imports-by-project` (`reports:view`; filtros `from?`, `to?`, `projectId?`,
> `branchId?`) y pantalla `/reports/purchase-imports` (card en Informes entre Compras y Rentabilidad;
> Generar sin autoload; CSV). Solo PDE `APPLIED` (`DRAFT`/`CANCELLED` se cuentan como ignorados);
> gastos, capitalizado, COGS, landed en existencia estimado y existencia valorizada por proyecto. La
> existencia valorizada es el stock actual del par artículo/almacén (puede solaparse entre proyectos;
> el resumen deduplica); **desde T1211 (F4 × G2)** publica además la **lectura** de las
> revalorizaciones **G2 `APPLIED` del período** (`revaluationDelta` informativa, **no** se suma a
> `inventoryValue`; `revaluations[]`; `notes` = 6), sin generar G2 ni asientos. Detalle en
> [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md).
>
> **F3 de importación (T1208–T1210, 2026-12-20/21): contabilidad visible, origen FCP, 2 vs 3 líneas
> y costeo por lote/serie.** T1208 (F3.1) agrega `accountingEntries[]` + panel «Asiento contable»,
> dims por línea de gasto y CSV de tipos; T1209 (F3.2) agrega la FCP directa como origen, el almacén
> transitorio operativo, el asiento preliminar estándar y la partición Inventario/COGS (2 vs 3
> líneas); **T1210 (F3.3)** reparte el PDE por **lote/serie** (`LandedCostTrackingAllocation`;
> `planLandedCostTracking`; fallback agregado; kardex y anulación por allocation; panel «Costeo por
> lote / serie»). Explicación contable (3 líneas vs SAP B1 2): `ACCOUNTING_ENTRIES_GUIDE.md` §7.c.
> Detalle: [`plan-importacion-f3.md`](plan-importacion-f3.md) §7.5–§7.7, §10–§18.
>
> **T1212 (2026-12-21): cuenta de tránsito/clearing configurable por tipo de gasto (opt-in).**
> `LandedCostType.clearingAccountId` (migración aditiva
> `20261221100000_t1212_landed_cost_clearing_account`; **1 migración nueva** en `erp_test` (total esperado **138** = 137 + 1; a verificar por el root al cierre): si el tipo
> está ACTIVO y tiene clearing (cuenta `ASSET`/`LIABILITY`, de detalle, distinta de la cuenta de
> gasto; sin ambigüedad entre tipos activos que comparten cuenta de gasto), la **FCP/FRC de una
> línea de servicio** debita **clearing**, el **PDE** acredita **clearing** al capitalizar y la
> **NC de servicio** usa clearing; el PDE/NC espejan el **débito POSTED real** de la FCP
> (histórico, tipo inactivo, clearing cambiado). Sin configurar (`null`) no cambia nada. **No
> implementada:** la provisión estimada; **límites:** ND de compra no rutea, devolución logística (no rutea), preview de NC en borrador (C8), CSV sin
> revalidar ambigüedad (C6), sin reporte de saldo de clearing (C7/E17). Detalle: §7.9;
> `plan-importacion-f3.md` §20; `ACCOUNTING_ENTRIES_GUIDE.md` §7.e.
>
> **T1213 (2026-12-21): parametrización contable P1 — apertura/cierre sin códigos fijos (E1/E2) y
> catálogo/cobertura de mapeos (E4).** `DEFAULT_MAPPINGS_BO` **91 → 96** filas (5 de
> `OPENING_BALANCE` / `YEAR_CLOSING`), **3 `EntryType`** nuevos (`INVENTORY_OPENING`,
> `RETAINED_EARNINGS`, `ACCUMULATED_LOSS`; 47 → **50**) y **2 `documentType`** (`OPENING_BALANCE`,
> `YEAR_CLOSING`; 20 documentos): **mapeo activo → fallback legado por código → 400 accionable**,
> sin cuentas nuevas ni migración. La pata del resultado de la apertura ya no se omite en silencio;
> el cierre exige utilidad siempre y pérdida si el resultado es negativo. `GET
> /account-mappings/document-entry-types` + `coverage` extendido (`documentos[]`, `maestros[]`; se
> conservan `items`/`porRol`) + tarjeta **«Cobertura de parametrización»** y placeholders creables
> en `/account-mappings` (General incorpora activos fijos, precio de entrega, extracto, comisiones,
> notas de débito, apertura y cierre). En T1213 **no** se implementan E3/E9 (los implementa
> **T1214**, párrafo siguiente) ni **E6–E8/E10–E17**; la provisión estimada y el reporte de saldo de
> clearing siguen pendientes. Detalle: §7.10; `plan-parametrizacion-contable.md`;
> `ACCOUNTING_ENTRIES_GUIDE.md` §7.f.
>
> **T1214 (2026-12-21, mismo cierre; solo backend): validación de cuentas en maestros y asientos
> manuales (E3/E9).** Validador central `account-usage-validation.util.ts` (existe en el tenant, de
> detalle, activa, no bloqueada y —si se declara— de la naturaleza esperada) aplicado al guardar
> **categorías de activo** (`ASSET`/`ASSET`/`EXPENSE|COST`; baja `INCOME`/`EXPENSE|COST`), **cuentas
> bancarias** (`ASSET|LIABILITY`), **tipos de retención** (`LIABILITY`/`ASSET`) y el
> **`contraAccountId`** del alta de activo (cualquier cuenta imputable); y a las líneas y
> contra-cuentas de `persistManualJournalEntry` (también DRAFT) y `POST/PATCH /journal-entries`
> (sin exigir naturaleza). **Cierra E3/E9**; **E13** (`tax-indicators` al guardar), **E6–E8,
> E10–E12, E14–E17**, la provisión y el reporte de clearing siguen pendientes. Sin schema, sin
> migración, sin cuentas ni permisos nuevos; sin FE. Detalle: §7.11;
> `plan-parametrizacion-contable.md` §7; `ACCOUNTING_ENTRIES_GUIDE.md` §7.g.
>
> **T1215 (2026-12-21; backend + frontend): informe de saldo de tránsito/clearing (C7/E17) y
> hardening P2 (E6–E8, E10–E16).** `GET /reports/landed-cost-clearing` (+ pantalla
> `/reports/landed-cost-clearing` y CSV): saldo inicial + débitos FCP/FRC − créditos PDE/NC/
> devolución = saldo final por cuenta de tránsito, con estado (`PENDIENTE`/`SOBREAPLICADO`/
> `CUADRADO`), desglose por fuente y movimientos con saldo corrido (cap 2000; resumen completo;
> filtrar por `postingDate`, sucursal, cuenta explícita y proyecto). **Hardening:** E6–E8
> (naturaleza/moneda de capturadas en ajuste de inventario, ensamblaje y G2; incompatible ⇒
> fallback, moneda ⇒ 400), E10–E14 (validador central en extracto, conciliación DRAFT, cobros/pagos
> a cuenta, indicador de impuesto al guardar y FX global), E15 (`ICE_EXPENSE` retirado: unión
> `EntryType` **51 → 50**; se corrige el conteo de T1213, que decía 50/47+3 y el real era 51/48+3) y
> E16 (docstrings). **Sin schema, sin migración, sin cuentas ni permisos nuevos**; **la provisión
> estimada sigue NO implementada** (decisión del usuario; diseño propuesto en
> `plan-parametrizacion-contable.md` §9). Detalle: §7.12; `ACCOUNTING_ENTRIES_GUIDE.md` §7.h;
> `guia-parametrizacion-cuentas.md` §2.9/§9/§10.

---

## 0. Los documentos y qué mueve cada uno

| Documento | Código | Mueve contabilidad | Mueve stock | Serie |
|---|---|---|---|---|
| Cotización de venta | `SALES_QUOTATION` | — | — | `COT-2026` |
| Pedido de venta | `SALES_ORDER` | — | — | `PED-2026` |
| **Factura de Venta** | `SALE_INVOICE` | **CxC + ingreso + IVA + IT** | **sí (salida)** | `FVE-2026` |
| **Factura de Reserva de Venta** | `SALE_RESERVE_INVOICE` | **CxC + ingreso + IVA + IT** | **no** | `FVR-2026` |
| Orden de Entrega | `DELIVERY_ORDER` | costo de venta | **sí (salida)** | `ENT-2026` |
| Pago Recibido | `INCOMING_PAYMENT` | caja / banco | — | `REC-2026` |

**La regla que ordena todo el resto**: la **FVE es la factura de la venta directa/sin entrega**:
mueve CxC/ingreso/IVA/IT **y** el inventario. La **FRV es la factura del circuito con entrega**:
reconoce CxC/ingreso/IVA/IT **sin mover stock** (lo saca la entrega) y **es la factura final** de ese
circuito — no se emite una FVE posterior. Por eso **el pago cuelga siempre de una FACTURA** (FVE o
FRV) y **nunca de la entrega**.

En compras el espejo es exacto: **FCP** (factura de compra) es la factura de la compra **directa sin
recepción** y mueve CxP **y** stock; **FPR** (factura de reserva de compra; **FRC** en el manual de
usuario) es la factura del circuito con **recepción** (`RCP`): mueve CxP/IVA/GRIR **sin mover stock**
(lo ingresa la recepción) y **es la factura final** de ese circuito. **FRC y FCP son alternativas y
nunca se relacionan.** Un **FCP creado desde una FRC o una recepción** (flujo retirado por T865 el
2026-12-16) es un **artefacto histórico sin asiento**: no pertenece al flujo, **T1205b lo excluye del
mapa** y su página directa queda aislada; el **cobro/pago se hace sobre la FRC**. La compra directa es
la **FCP (`isReserve='N'`)**; desde T1205 `from-quotation`, `from-multi-quotation` y `from-multi-order`
usan `N` por defecto y la FRC se pide de forma explícita (`isReserve:'Y'` o el wrapper de reserva).

---

## 1. Aristas de generación — verificadas en los controladores

Cada fila es una arista real: el documento destino **se genera desde** el origen.

### Ventas

| Desde | Hacia | Simple | Multi (consolidación) |
|---|---|---|---|
| Cotización | **Pedido** | `POST /sales-orders/from-multi-quotation` (con **un** origen) | igual, con **N** |
| Cotización | **Entrega** | `delivery-orders/from-quotation/:id` | `from-multi-quotation` |
| Cotización | **FRV** | `sale-reserve-invoices/from-quotation/:id` | `from-multi-quotation` |
| Cotización | **FVE** | `sale-invoices/from-quotation/:id` | `from-multi-quotation` |
| Pedido | **Entrega** | `delivery-orders/from-order/:id` | `from-multi-order` |
| Pedido | **FRV** | `sale-reserve-invoices/from-order/:id` | `from-multi-order` |
| Pedido | **FVE** | `sale-invoices/from-order/:id` | `from-multi-order` |
| **FRV** | **Entrega** | `delivery-orders/from-reserve-invoice/:id` | `from-multi-reserve-invoice` |
| **Entrega** | **FRV** | `sale-reserve-invoices/from-delivery/:id` | `from-multi-delivery` |
| FVE / FRV | **Pago** | `POST /incoming-payments` con la factura **asignada** en el cuerpo (sección «Facturas pendientes» del formulario) | — |
| FVE / FRV | **NC** | `POST /sales-credit-notes/from-invoice/:invoiceId` | — |
| FVE / FRV | **ND** | `POST /sales-debit-notes` con la factura referenciada en el cuerpo | — |

> Con **entrega**, la factura es la **FRV** (`sale-reserve-invoices/from-delivery`): la ruta
> `sale-invoices/from-delivery/:id` responde **400** desde **T865**. La arista `FRV → FVE`
> (`sale-invoices/from-reserve-invoice/:id`) se retiró (2026-12-16).

### Compras

| Desde | Hacia | Simple | Multi |
|---|---|---|---|
| Solicitud | **Orden de compra** | `purchase-orders/from-request…` | — |
| Cotización | **Orden de compra** | `purchase-orders/from-quotation…` | `from-multi-quotation` |
| Cotización | **Recepción** | `purchase-receipts/from-quotation…` | `from-multi-quotation` |
| Cotización | **FPR** | `purchase-reserve-invoices/from-quotation/:id` | — |
| Cotización | **FCP** | `purchase-invoices/from-quotation/:id` | `from-multi-quotation` |
| Orden | **Recepción** | `purchase-receipts/from-order/:id` | `from-multi-order` |
| Orden | **FPR** | `purchase-reserve-invoices/from-order/:id` | — |
| Orden | **FCP** | `purchase-invoices/from-order/:id` | `from-multi-order` |
| **FPR** | **Recepción** | `purchase-receipts/from-reserve-invoice/:id` | `from-multi-reserve-invoice` |
| **Recepción** | **FPR** | `purchase-reserve-invoices/from-receipt/:id` | — |
| **Recepción** | **Precio de Entrega** | `POST /landed-costs/from-receipt/:receiptId` (pantalla: **Copiar a → Precio de Entrega**; también en recepción nacida de FRC desde T1204) | — |
| **FCP directa** | **Precio de Entrega** | `POST /landed-costs/from-invoice/:invoiceId` (pantalla: **Copiar a → Precio de Entrega**; T1209; `isReserve='N'`, sin recepción, `OPEN`/`CLOSED`, con líneas inventariables; `GET /landed-costs/invoice/:invoiceId` para la copia) | — |
| **FCP** | **Pago** | `POST /outgoing-payments` con la factura **asignada** en el cuerpo | — |
| **FCP** | **NC** | `POST /purchase-credit-notes/from-invoice/:invoiceId` | — |
| **FCP** | **ND** | `POST /purchase-debit-notes` con la factura referenciada | — |

> Con **recepción**, la factura es la **FPR/FRC** (`purchase-reserve-invoices/from-receipt`): la ruta
> `purchase-invoices/from-receipt/:id` (y `/from-multi-receipt`) responde **400** desde **T865**; la
> arista `FPR → FCP` se retiró (2026-12-16). La compra **directa sin recepción** sigue yendo
> `Cotización/Orden → FCP` (`from-quotation`/`from-order`).
>
> **T1204 — guardas de la cadena OC (compras).** (1) La FRC creada desde OC/Recepción/Cotización
> nace `DRAFT`: hay que **Confirmar** (`POST /purchase-invoices/:id/confirm`) antes de recibirla;
> una FRC `DRAFT` responde 400 «no está emitida… confírmela antes de recibir la mercadería».
> (2) Una FRC `CANCELLED` tampoco se recibe (mismo 400). Si la OC tiene una **FRC de avance activa** (`isReserve='Y'`, `OPEN`/`CLOSED`, línea con
> `openQty > 0` y `purchaseReceiptItemId = null`), `from-multi-order` y `from-multi-reserve-invoice`
> responden 400 nombrando la FRC; una FRC nacida de recepción (con `purchaseReceiptItemId`) no
> bloquea. (3) Un **parcial** de FRC (p. ej. 4/10) deja la OC `PARTIAL` con `openQty = 6`; el resto
> se puede recibir desde la OC. (4) La recepción —manual o multi— normaliza `openQty` de la OC a
> `cantidad − max(recibido, facturado)` (nunca negativo) y mueve `receivedQty`/estado/progreso de
> la OC.

**Sobre el método de cada arista** (medido, para que no se confunda con un hueco): unas tienen
endpoint propio de origen (`from-order/:id`, `from-delivery/:id`, `from-receipt/:id`,
`from-invoice/:invoiceId`); otras son **solo multi** (`from-multi-quotation` para el pedido) y la
pantalla las llama **con un solo origen** cuando el usuario copia **un** documento; y el **pago** y la
**nota de débito** no llevan `from-*`: se crean con `POST` y **la factura va dentro del cuerpo**
(en el cobro, marcándola en «Facturas pendientes»). **Las tres formas realizan la misma arista**; lo
que cambia es el mecanismo, no la capacidad.

**Las aristas multi ya existían para los tres orígenes que el negocio consolida** (varias
cotizaciones, varios pedidos, varias entregas/recepciones) **y hasta para la reserva**. No hay que
inventar ninguna: están en el controlador.

---

## 2. La pantalla: qué ofrece «Copiar a» en cada documento

### Ventas

| Documento | «Copiar a» |
|---|---|
| **COT** | Pedido · Entrega · Fact. Reserva Cliente · Factura de Cliente |
| **PED** | Entrega · Fact. Reserva Cliente · Factura Cliente |
| **FVE** | Pago · Nota de Crédito · Nota de Débito |
| **FRV** | **Entrega** · Pago · Nota de Crédito · Nota de Débito |
| **ENT** | Fact. Reserva Cliente (si hay pendiente) · Devolución · Cancelar entrega; y la acción **Generar Factura** (emite la FRV) |

### Compras

| Documento | «Copiar a» |
|---|---|
| **SOL** (solicitud) | Orden de compra · Cerrar · Cancelar |
| **CCP** (cotización) | Orden de compra · Recepción de compra · Fact. Reserva Compra · Factura de compra (compra directa) |
| **OCP** (orden) | Recepción de compra · Fact. Reserva Compra · Factura de compra (compra directa) · Cerrar orden |
| **RCP** (recepción) | Factura de Compra (**deshabilitada**: use Fact. Reserva Compra) · **Precio de Entrega** (también si la recepción **nace de una FRC**, T1204) · Fact. Reserva Compra (deshabilitada si la recepción nace de FRC) · Devolución de Compra |
| **FCP** (factura) | **Precio de Entrega** (solo **FCP directa** confirmada `OPEN`/`CLOSED`, sin cambios pendientes y con líneas inventariables; no en FRC ni en FCP ligada a recepción; T1209) · Pago · Nota de Crédito · Nota de Débito · Cancelar factura |
| **FPR** (reserva) | **En borrador (`DRAFT`): Confirmar** (contabiliza y cierra) · Editar; ya emitida: **Recepción de Mercadería** · Pago · Nota de Crédito · Cancelar factura (el borrador no ofrece Anular ni Copiar a) |

**Tres ausencias que son correctas, no huecos:**
1. **La FVE no ofrece «Entrega»** — ya movió el stock.
2. **La ENT no ofrece «Factura de Cliente», solo «Fact. Reserva Cliente»** — el stock ya salió con la
   entrega; facturarla como FVE lo movería dos veces.
3. **La ENT no ofrece «Pago»** — el pago va contra la factura.

> **Nota (T865 y retiro 2026-12-16).** Con entrega/recepción la factura es la **F. Reserva**
> (FRV/FRC): «Factura de Compra» en la recepción se muestra deshabilitada y
> `sale-invoices/from-delivery` / `purchase-invoices/from-receipt` responden **400**. La factura final
> desde reserva no se emite.

---

## 3. Los flujos de venta, uno a uno

| # | Flujo | ¿Soportado? | Cómo |
|---|---|---|---|
| 1 | COT → PED → FVE → PAGO | **sí** | COT→PED · PED→FVE · FVE→Pago |
| 2 | COT → FVE → PAGO | **sí** | COT→Factura de Cliente · FVE→Pago |
| 3 | PED → FVE → PAGO | **sí** | PED→Factura Cliente · FVE→Pago |
| 4 | FVE → PAGO | **sí** | FVE manual → Pago |
| 5 | COT → PED → FRV → ENT → PAGO | **sí** | … FRV→Entrega; **el pago se hace en la FRV** |
| 6 | COT → PED → ENT → FRV → PAGO | **sí** | ENT→Fact. Reserva · FRV→Pago |
| 7 | COT → FRV → ENT → PAGO | **sí** | COT→Fact. Reserva · FRV→Entrega · FRV→Pago |
| 8 | COT → ENT → FRV → PAGO | **sí** | COT→Entrega · ENT→Fact. Reserva · FRV→Pago |
| 9 | PED → FRV → ENT → PAGO | **sí** | PED→Fact. Reserva · FRV→Entrega · FRV→Pago |
| 10 | PED → ENT → FRV → PAGO | **sí** | PED→Entrega · ENT→Fact. Reserva · FRV→Pago |
| 11 | **FRV → ENT → PAGO** | **sí** (desde T767) | el selector de entrega **se llena**; el vacío era consecuencia de la FRV que nacía `CLOSED` |
| 12 | ENT → FRV → PAGO | **sí** | ENT manual → Fact. Reserva · FRV→Pago |

## 4. Los flujos de compra (espejo)

| # | Flujo | ¿Soportado? |
|---|---|---|
| 1 | CCP → OCP → FCP → PAGO | **sí** |
| 2 | CCP → FCP → PAGO | **sí** |
| 3 | OCP → FCP → PAGO | **sí** |
| 4 | SOL → OCP → FCP → PAGO | **sí** |
| 5 | CCP → OCP → FPR → RCP → PAGO | **sí** |
| 6 | CCP → OCP → RCP → FPR → PAGO | **sí** (RCP→Fact. Reserva Compra) |
| 7 | CCP → FPR → RCP → PAGO | **sí** |
| 8 | CCP → RCP → FPR → PAGO | **sí** |
| 9 | OCP → FPR → RCP → PAGO | **sí** |
| 10 | OCP → RCP → FPR → PAGO | **sí** |
| 11 | FPR → RCP → PAGO | **sí** (FPR→Recepción de Mercadería) |
| 12 | RCP → FPR → PAGO | **sí** (RCP→Fact. Reserva Compra) |
| 13 | FCP directa (manual / OCP / CCP) → **Precio de Entrega** → PAGO | **sí** (T1209; la FCP directa confirmada con inventariables origina el PDE; el PDE no cambia la deuda) |

### 4.1 La cadena de importación paso a paso (Fase 1, T1204)

Notación: **OC** orden de compra · **FRC** Factura de Reserva de Compra (`isReserve='Y'`) · **RCP**
recepción · **FCP** Factura de Compra directa (`isReserve='N'`) · **PDE** Precio de Entrega.
Las dos cadenas de importación comparten la **OC** y el **PDE**, y se diferencian en el orden de la
FRC y la recepción:

| | **A — factura antes de la mercadería** | **B — mercadería antes de la factura** |
|---|---|---|
| Secuencia | OC → FRC (avance) → Recepción | OC → Recepción → FRC |
| Alta del paso 2 | `purchase-reserve-invoices/from-order/:id` (o multi) | `purchase-receipts/from-order/:id` (o multi) |
| Estado inicial | FRC **`DRAFT`** (sin asiento ni stock) | Recepción `CLOSED` (stock + asiento) |
| Confirmación | Botón **Confirmar** de la FRC (`POST /purchase-invoices/:id/confirm`) | La recepción se confirma al crearse; la FRC se confirma con el botón **Confirmar** |
| Asiento de la FRC | **Dr ALLOCATION `1.1.3.02.001` + Dr IVA / Cr CxP** (a la tasa de la FRC) | **Dr GRIR `2.1.4.02.001` (costo recibido) + Dr IVA / Cr CxP**; Δ → **`PRICE_VARIANCE`**; tasa distinta → **`EXCHANGE_GAIN`/`EXCHANGE_LOSS`** |
| Asiento de la Recepción | **Dr INVENTORY `1.1.3.01.001` / Cr ALLOCATION `1.1.3.02.001`** (costo de la FRC; a tasa distinta, ALLOCATION a la tasa histórica + FX) | **Dr INVENTORY `1.1.3.01.001` / Cr GRIR `2.1.4.02.001`** (a la tasa de la recepción) |
| Cuándo mueve stock | Recepción | Recepción |
| Contadores de la OC | La FRC de avance descuenta `openQty` al crearse; la recepción suma `receivedQty` y normaliza `openQty = cantidad − max(recibido, facturado)` | La recepción suma `receivedQty` y deja `openQty`; la FRC suma `invoicedQty` |
| Costo de la recepción | El de la FRC (precio editable en DRAFT) | El de la recepción (`PurchaseReceiptItem.cost`); la FRC lo **conserva** (`totalCost = costo unitario × cantidad facturada`) |
| Cierre | `ALLOCATION` netea 0 a la misma tasa; `GRIR` 0; `INVENTORY` = costo + PDE | `GRIR` 0 para lo facturado; `PRICE_VARIANCE` por la diferencia; `INVENTORY` = costo + PDE |

**Vínculos que deja cada paso** (columnas reales, no solo `DocumentLink`):

- FRC desde OC: `PurchaseInvoice.orderId`; la línea `PurchaseInvoiceItem.orderItemId`; la OC mueve
  `openQty` (y `invoicedQty`).
- Recepción desde FRC: `PurchaseReceipt.purchaseOrderId`, `PurchaseReceipt.projectId`; línea
  `PurchaseReceiptItem.orderItemId`, `baseDocType` (`PURCHASE_RESERVE_INVOICE` en la manual,
  `PURCHASE_INVOICE` en la multi) y `baseDocId`/`baseLineId` (FRC y línea); vínculo con la FRC
  (`purchaseReserveInvoiceId`/`purchaseReceiptId`).
- Recepción desde OC: `PurchaseReceipt.purchaseOrderId`; línea `orderItemId`; kardex con
  `purchaseOrderId`.
- FRC desde recepción: `PurchaseInvoice.purchaseReceiptId`; línea `purchaseReceiptItemId`,
  `orderId`/`orderItemId` heredados; `invoicedQty`.
- PDE: `LandedCost.purchaseReceiptId`; `LandedCostItem.purchaseReceiptItemId`; gastos con
  `purchaseInvoiceId`/`purchaseInvoiceItemId`/`purchaseInvoiceCode` (traza opcional).

**Precio y costo editables en DRAFT (T1204):** el precio de una FCP/FRC en `DRAFT` (u `OPEN` no
contabilizado) se edita; `cost`/`totalCost` se recalculan. En la **FRC desde recepción** el costo
unitario se conserva (viene de la recepción) y el precio facturado distinto va a `PRICE_VARIANCE`.
En la **FCP directa** y en la **FRC desde orden** el costo sigue al precio (GL = kardex = ALLOCATION).

**Proyecto y dimensiones (T1204):** la OC lleva `projectId` y `dimension1..5` por línea; FRC,
recepción y PDE lo heredan. El asiento de la **recepción** lleva el proyecto en **todas** las líneas
y las dims de la línea de recepción (solo sobreviven en cuentas de resultado; el inventario conserva
el proyecto). El asiento del **PDE** lleva proyecto en todas las líneas, dims del **gasto trazado**
en el crédito al gasto y dims de la **línea de recepción** en el Dr a COGS. El PDE resuelve su
`projectCode` del maestro (`Project.code`); un proyecto ajeno responde 400.

**T1208 (F3.1) — dimensiones por línea de gasto:** `GET /landed-costs/project-expenses` publica
`projectCode`/`dimension1..5` de la línea de factura; el formulario las captura/edita por gasto
(auto-cargadas heredan; manuales vacías; selector de centro de costo o texto; etiquetas del tenant);
el payload manda siempre las seis claves (`null` explícito si se deja vacío) y el backend
(`explicitOrInheritedText`) borra con `null`/`''` y solo hereda con `undefined` (antes `??`
re-heredaba). El asiento resultante conserva la regla T1204 (dims del gasto en el crédito; dims de
la línea de recepción en COGS; Inventario con proyecto y sin dims).

**T1209 (F3.2) — PDE desde Factura de Compra directa, almacén transitorio y asiento preliminar:**
el PDE admite **dos orígenes** (exactamente uno): recepción (`purchaseReceiptId`) o **FCP directa**
(`purchaseInvoiceId`: `isReserve='N'`, sin recepción, `OPEN`/`CLOSED`, con líneas inventariables;
no FRC ni FCP ligada a recepción ni FCP legada de FRC). `GET /landed-costs/invoice/:invoiceId` y
`POST /landed-costs/from-invoice/:invoiceId`; create/update/preview/apply/cancel con ambos
orígenes; el origen no se cambia ni se mezcla; `items[].warehouse` (heredado por línea, sin override
ni dropdown en el PDE). Al aplicar: `PurchaseInvoiceItem.unitCost/cost/totalCost` +
`PurchaseInvoice.totalCost`, `StockMovement` de compra, `Stock.avgCost` y kardex `LANDED_COST`
(`purchaseInvoiceId`) **solo del almacén de la línea**; **D7** tasa histórica de la FCP para
inventario vs tasa del PDE para el asiento; **D8** con reclasificación; guardas T1206 extendidas a
`LandedCost.purchaseInvoiceId`; mapa `LANDED_COST ↔ FCP` por FK
(`via.field='LandedCost.purchaseInvoiceId'`); F4 con `purchaseInvoiceId/purchaseInvoiceCode` y
columna/CSV **«Origen»**. **Asiento preliminar estándar:** `POST /journal-entries/preview`
(`documentType='LANDED_COST'`, 201): DRAFT → `simulated` sin `entryCode` ni escrituras; APPLIED →
`posted` con el `ASI-…` real; CANCELLED → `posted` de la **reversa real** (no de la reclasificación
D8). **2 vs 3 líneas:** `splitInventoryAndCogs` + `_groupJournalLines` → sin ventas 2 líneas
(Dr Inventario / Cr gasto); con parte vendida 3 (Dr Inventario + Dr COGS / Cr gasto); no es error ni
impuesto (NIC 2/IAS 2; UAT `ASI-000010`). **Almacén transitorio:** es un **almacén operativo**
elegido en la línea (no una cuenta contable ni *clearing*); el PDE solo revaloriza ese almacén y el
traspaso posterior conserva el costo (E2E: venta 5 u @ 80 intacta; transitorio 10 u @ 100 → 120;
traspaso TRA-1 → venta 15 u @ 106,666667, asiento 1 200/1 200). Detalle:
[`plan-importacion-f3.md`](plan-importacion-f3.md) §10–§14; contabilidad:
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.b T1209.

**T1210 (F3.3) — costeo por lote / serie del PDE:** cuando la línea de origen (recepción o FCP
directa) trae **lotes** (`trackingAssignments`/legado `batchId`) o **series** (`serialNumberId`), el
gasto se reparte por esos lotes/series con `planLandedCostTracking`
(`src/common/landed-cost-tracking.util.ts`; motor único de `apply`, `cancel` y preview):
prorrateo por cantidad (mayor residuo); **LOT** → `splitInventoryAndCogs` por lote +
`revalueAverageCost` **solo de ese lote** si `batchCostingEnabled` (con `onHand = 0` no recalcula;
con el flag `false` reparte igual sin tocar `avgCost`; los demás lotes del artículo/almacén **no se
tocan**); **SERIAL** → `AVAILABLE` a Inventario, `SOLD` a COGS, otro estado → fallback;
`purchaseCost = round6((purchaseCostBefore ?? unitCostBefore) + asignado)` en todas las series del
PDE; **fallback** del grupo entero (`itemId:warehouseId`) al split agregado +
`syncBatchCostsOnRevaluation` si `batchCostingEnabled`, **sin** allocations y con kardex único de
grupo. Grupo trazable: `inventory`/`cogs` = Σ de allocations, `Stock.avgCost = revalueAverageCost(
avgAntes, stockFísicoTotal, inventory)`, **sin** `syncBatchCostsOnRevaluation`; **kardex
`LANDED_COST` cantidad 0 por allocation** (lote o serie, `unitCost = costAfter`, `landedCostId`,
`purchaseInvoiceId`/`purchaseReceiptId`); asiento con las mismas cuentas/ejes (Dr Inventario + Dr
COGS / Cr gasto; `capitalizedTotal`/`cogsTotal` = Σ); `_groupJournalLines` fusiona por cuenta+ejes
—el número de líneas no crece con los lotes. **Cancel:** revierte por allocation (LOT:
`reverseInv = splitInventoryAndCogs(allocatedLot, recibidoLot, onHandNow).inventory` y `avgCost`
restaurado con clamp ≥0; SERIAL: `AVAILABLE`→Inv, `SOLD`/otro→COGS y `purchaseCost = costBefore`
snapshot; grupo: `Stock.avgCost` restaurado); **D8** por línea (`lineDelta = reverseCogsByLine −
allocatedToCogs`, dims de origen); kardex inverso por allocation; **las allocations no se borran**
(traza histórica visible en el PDE anulado). **API:** `GET /landed-costs/:id` →
`items[].trackingAllocations[]` (siempre array; `[]` sin traza) `{id, trackingType:'LOT'|'SERIAL',
batchId, batchCode, serialNumberId, serialNumberCode, quantity, allocatedAmount,
allocatedToInventory, allocatedToCogs, costBefore, costAfter}`; `findAll` sin cambio;
`LandedCostItem.batchId` si un único lote. **Migración aditiva**
`20261221010000_t1210_f3_3_landed_cost_tracking_allocations` (`LandedCostTrackingAllocation`; FK
cascade a PDE/línea; sin FK a Batch/Serial; **137 migraciones** en `erp_test`). **FE:** panel
**«Costeo por lote / serie»** en la pestaña **Detalle** (solo lectura;
`pde-tracking-allocations`, `pde-tracking-row`, `pde-tracking-kind`, `pde-tracking-code`,
`pde-tracking-cost-before/after`; columnas Ítem/línea, Lote/Serie, Cantidad, Asignado, Inventario,
COGS, Costo antes→después; visible solo si hay allocations). **Preview** DRAFT por lote/serie con
paridad 1:1 con `apply`. Detalle:
[`plan-importacion-f3.md`](plan-importacion-f3.md) §17–§18; contabilidad (3 líneas vs SAP B1 2 y
costeo por lote/serie): [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
**§7.c**; manual: [`07-compras.md`](../user-manual/07-compras.md) §9.5.

**Precio de Entrega desde la recepción (T1204):** disponible en «Copiar a» aunque la recepción haya
nacido de una FRC. «Cargar gastos del proyecto» ofrece solo líneas de **gasto** (excluye artículos
inventariables y facturas sin gasto) y cada gasto conserva su moneda y su `amountBase` (sin doble
conversión en USD); el anti-duplicado de la línea trazada es real en backend (`create`/`update`/
`apply`). El asiento del PDE cuadra con TC ≠ 1 y ≥ 2 líneas (mayor residuo), y `PurchaseReceipt.totalCost`
se sincroniza con la suma de sus líneas al aplicar y al anular.

**Trazabilidad del PDE (T1205):** el mapa incluye el nodo **`LANDED_COST`** (`Precio de Entrega`;
`total` = importe capitalizable en base `expenseTotalBase`, no el reparto) y las aristas
**Recepción→PDE «costea»** y **factura de gasto (FCP/FRC)→PDE «gasto»**; `getChain` del PDE responde
**200 con cadena mínima**. Los links nuevos `recepción→PDE` y `factura→PDE` se crean/sincronizan en
`create`/`update` y se **conservan al anular** (el PDE queda en el mapa como `CANCELLED`). Los PDE
existentes sin `DocumentLink` se alcanzan por **vecinos dinámicos por FK** (`LandedCost.purchaseReceiptId`,
`LandedCostExpense.purchaseInvoiceId`), sin backfill; los links viejos `PURCHASE_INVOICE→PURCHASE_RECEIPT`
de multi-FRC se canonizan al leer por `isReserve`. FRC se rotula «Factura de Reserva»; **FCP siempre
«Factura de Compra»** (sin etiqueta/chip «legado»). Panel del PDE: solo pestaña Trazabilidad + «Ver
mapa». **T1205b — el FCP legado se excluye:** un `PURCHASE_INVOICE` con líneas
`baseDocType='PURCHASE_RESERVE_INVOICE'` (p. ej. FCP-10/FCP-1) **no aparece** en `getGraph`, `getFlow`
ni `getChain` (FRC/OC/Recepción/PDE/pagos nunca lo alcanzan); su página directa queda aislada (`1 nodo
/ 0 aristas`; `legacyFromReserve:true` solo como dato API de diagnóstico). La migración
`20261220030000_t1205b_remove_legacy_reserve_fcp_links` re-apunta los pagos de FCP legados a su FRC
(PAG-1→FRC-1 link 196; PAG-4→FRC-2 link 197) y borra los 12 `DocumentLink` inválidos de los 5 FCP
legados (FRC→FCP, OC→FCP, FCP→PAG); no toca facturas ni pagos; `legacy_links_left=0` en UAT. Detalle:
[`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) §2.1/§2.11.

**Auto-carga de gastos por Proyecto (T1205):** al abrir un borrador de PDE desde una recepción con
proyecto (o al cambiar el proyecto en un documento nuevo), el formulario llama a
`GET /landed-costs/project-expenses?projectId=…` y agrega **sin abrir el picker** las líneas de gasto
de facturas **contabilizadas** (`OPEN`/`CLOSED`, no `DRAFT`/`CANCELLED`), no inventariables y no
aplicadas, con `accountId` de la línea o del asiento POSTED. Checkbox «Cargar automáticamente los
gastos del proyecto» (default ON); resumen con total en base; dedupe por `purchaseInvoiceItemId`;
criterio de reparto del `LandedCostType` por cuenta (fallback `ROW_TOTAL` = «Por valor de la línea»,
el *Row Total* de B1). Al cambiar de proyecto se quitan **solo** las auto-cargadas (las manuales y
las del picker se conservan); un PDE guardado **no** auto-carga; el picker manual sigue disponible y
no duplica. Detalle: [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) §2.2.

**D7 / D8 / IVA no computable / defaults / guard (T1205):**

- **D7 — TC de la recepción:** `apply` y `cancel` del PDE convierten el costo de la recepción con
  `PurchaseReceipt.exchangeRate` (su tasa histórica), no con la del PDE; el asiento del PDE sigue a la
  tasa del PDE. `preview` valora con la misma moneda/tasa que `create`.
- **D8 — anulación con stock vendido:** la reversa se reparte con la **existencia actual** vs lo
  recibido (`splitInventoryAndCogs` por artículo+almacén, prorrateado por línea); si difiere de la
  foto histórica, se emite en la misma transacción un asiento de **reclasificación** Dr Inventario / Cr
  COGS (o inverso) por Δ, con dims de la línea de recepción **solo en COGS** y proyecto en ambas.
  Ejemplo: 10@100 + PDE 400, vender 6, anular → avg 100, Inv 400, COGS 600, Flete 0.
- **IVA no computable (`entersPurchaseBooks=false`):** el IVA que el builder capitaliza en el débito
  de Inventario/ALLOCATION suma también a `cost`/`totalCost` (manual, orden, cotización, multi y
  PATCH) → **GL = kardex** (N07: 200,00 vs 175,30 fiscal). La FRC siempre entra al libro: no aplica.
- **Defaults `isReserve`:** `from-quotation`/`from-multi-quotation`/`from-multi-order` nacen **FCP
  (`N`)** si no se pide `isReserve:'Y'`; el wrapper de reserva inyecta `Y`.
- **Guard T865 en `/purchase-invoices/manual`:** una FCP directa con referencias a recepción/FRC
  (cabecera o línea, incluidos alias) → **400 accionable**; la **FRC manual** (`isReserve:'Y'`) sigue
  permitida con sus vínculos.
- **`sourceTransactionLineId`:** el asiento de compras recibe `id: line.id` (antes nacía con la traza
  nula); habilita la cuenta del gasto desde el asiento en `project-expenses`.

**Guardas de estado post-costeo (T1206):**

- **Regla:** con un PDE `APPLIED` sobre la recepción no se cancela la recepción, ni las facturas
  vinculadas (gasto o mercadería), ni se crean/anulan devoluciones o NC del flujo; **primero se anula
  el PDE** (restaura costo, kardex y asiento). Todas responden **400** nombrando el PDE y «Anule
  primero el Precio de Entrega.».
- **Mensajes:** recepción `cancel` → `No se puede cancelar la recepción porque tiene el Precio de
  Entrega {PDE} aplicado…`; factura `cancel` (FCP/FRC) → `No se puede anular la factura porque está
  vinculada al Precio de Entrega {PDE} aplicado…`; devolución `create`/`from-receipt`/`cancel` y NC
  `create`/`from-invoice`/`cancel` → `No se puede {crear/anular} la devolución de compra / la nota de
  crédito: el documento está vinculado al Precio de Entrega {PDE} aplicado…`. Con **pago activo**,
  en la anulación de factura gana el guardia previo de pagos (T411).
- **`apply`:** exige recepción **`CLOSED`** (ausente → «…la recepción vinculada ya no existe.»;
  `CANCELLED` → «…está anulada.»; otro estado → «…está en estado {STATUS}; solo se costea una recepción
  cerrada.»), gastos **`OPEN`/`CLOSED`** (ausente o en `DRAFT`/`CANCELLED` → 400), **sin devolución
  activa** sobre la recepción y **sin NC activa** en las facturas del flujo. La recepción se lee una
  vez y su `exchangeRate` alimenta D7. `cancel` del PDE exige recepción existente y `CLOSED`; no se
  bloquea por devoluciones/NC existentes (para poder regularizar).
- **Helper:** `src/common/landed-cost-lifecycle.util.ts` (solo lectura, `tenantId`,
  `LIFECYCLE_LINK_CAP=200`) reúne los vínculos por cabecera, líneas (`purchaseReceiptItemId`,
  `baseDocType/baseDocId`), `DocumentLink` en ambos sentidos y gastos del PDE.
- **Pagos:** `outgoing-payments` sin cambios; con PDE `APPLIED` el pago contra la FRC queda `POSTED`,
  baja el saldo, no toca `avgCost`/asiento y el grafo muestra `OUTGOING_PAYMENT` + `LANDED_COST`;
  anular el pago se permite. Sin recálculo automático de devoluciones/NC; los legados de UAT
  (`PDE-1 APPLIED` con `DVC-1`) no se tocan. Detalle y tabla completa de mensajes:
  [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md).

**Informe «Importación por proyecto» (T1207 / F4):**

- **Endpoint:** `GET /reports/purchase-imports-by-project` (`reports:view`): filtros `from?`, `to?`
  (días del tenant), `projectId?`, `branchId?`; respuesta `{filters, generatedAt, summary,
  projects[], notes[]}`. Solo suma PDE `APPLIED`; `DRAFT`/`CANCELLED` se cuentan en
  `draftsIgnored`/`cancelledIgnored` (mismo filtro) y no aparecen en `projects`.
- **Métricas:** gastos `expenseTotalBase`; capitalizado `capitalizedTotal`; COGS `cogsTotal`;
  **landed en existencia** = estimación por línea `allocatedToInventory × min(1, max(0,
  stockPhysical)/quantity)`; **existencia valorizada** = stock actual del par `(itemId, warehouseId)`
  × `avgCost` (el `summary` deduplica pares entre proyectos; la fila de proyecto puede solaparse).
  `expenseTotalBase = capitalizedTotal + cogsTotal` por PDE. **T1211 (lectura F4 × G2):**
  `summary.revaluationDelta`, `projects[].revaluationDelta`, `projects[].revaluations[]`
  (`PurchaseImportRevaluationRow`: `stockRevaluationId`, `code`, `date` tenant, `reason`,
  artículo/almacén, `quantityOnHand`, `deltaValue` con signo; orden `date asc, code asc, lineNum
  asc, id asc`) e `items[].revaluationDelta`: G2 **`APPLIED`** del período (`StockRevaluation.date`
  en `from/to`; `branchId` de la G2 si se filtra; sin filtro, todas), atribuidas **por par**
  (G2 no tiene proyecto; `projectId` no la filtra), `CANCELLED` excluidas; `notes` = 6.
  **`revaluationDelta` es informativa y no se suma a `inventoryValue`** ni altera
  `landedInInventory`/totales; puede ser negativa; un par compartido se repite en las filas de
  proyecto y el `summary` lo deduplica. **`inventoryValue` sigue siendo stock actual × `avgCost`
  actual** (incluye todas las G2 aplicadas hasta hoy, no solo las del rango) ⇒ no es
  `inventoryValue_antes + revaluationDelta`. **No hay generación automática de G2 desde el PDE.**
- **UI:** card **«Importación por Proyecto»** en Informes (entre Compras y Rentabilidad) →
  `/reports/purchase-imports`; filtros Desde/Hasta/Proyecto; **Generar** (sin autoload); resumen,
  tabla por proyecto con detalle seleccionable (PDEs, gastos, artículos/existencia), notas y aviso de
  ignorados; CSV `importacion-por-proyecto-AAAA-MM-DD.csv` (BOM, `;`, resumen + detalle + notas).
  **T1211:** tarjeta «Revalorizaciones G2 (período)» (`purchase-import-g2-card`, importe con signo),
  columna «Revaloriz. G2 (Bs)» en proyectos y artículos (`purchase-import-item-g2`), sección
  «Revalorizaciones G2 del período» en el detalle (`purchase-import-g2-title`/`-table`/`-row`/
  `-empty`/`-total`; Código G2, Fecha, Motivo, Artículo, Almacén, Cantidad, Ajuste con signo), notas
  del backend (6) y CSV con `revaluationDelta` + sección G2.
- **Pruebas:** backend unit 22/22, E2E 4/4 en el árbol final (`purchase-import-report.e2e-spec.ts`;
  `be-f4report-e2e-final-20261220-162028.log`, 78,8 s; antes `be-f4report-e2e-20261220-154546.log`,
  70,2 s, y la aislada previa `be-f4report-e2e-final-20261220-160721.log`, 66,2 s),
  Karma 16/16; Playwright F4 **2 passed** (`auth.setup` + 1 caso; 10,9 min). **T1211:** unit BE
  **28/28** (23 previos + 5 G2; `be-f4g2-unit-final.log`), E2E G2 **2/2 PASS** (suite 42,805 s /
  jest 44,232 s; `be-f4g2-e2e-g2-final.log`), regresión **4/4 PASS** (suite 47,671 s / jest 49,545 s;
  `be-f4g2-e2e-regresion-final.log`), Karma FE **21/21**
  (`fe-f4g2-karma-focal.log`); Playwright F3.3 **4 passed (7,9 min; exit 0; `pw-f33-run1.log`)**. Detalle:
  [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md).

**Contabilidad visible y CSV de tipos (T1208 / F3.1):**

- **Asiento visible:** el PDE **sí** genera asiento automático al aplicar (Dr Inventario + Dr COGS /
  Cr cuentas de gasto; el borrador no; al anular, original `CANCELLED` + espejo `REVERSAL` y
  reclasificación D8 si cambia la partición). `GET /landed-costs/:id` agrega `accountingEntries[]`
  (aplicación + reclasificación + reversas enlazadas por `reversalJournalEntryId`; importes
  `number`, fechas ISO, orden id asc/lineNum asc; `[]` en borrador); el formulario muestra el panel
  **«Asiento contable»** (borrador → aviso; aplicado → entradas/líneas/totales/notas; anulado →
  original Anulado + reversa/reclasificación; **«Ver asiento»** → `/journal-entries/:id` solo con
  `journal-entries:view`; sin permiso, código sin enlace; degradación con aviso). La pantalla del
  asiento muestra ahora el código `ASI-…` en la cabecera (`journal-entries-form`: `[docNumber]` +
  `entryCode`; fix del root fuera del write scope de fe-f3a). La captura SAP del usuario es un
  **asiento manual** de tránsito/clearing (Dr Almacén Transitorio / Cr Gastos de Importación), no el
  asiento automático del documento Landed Costs; SAP B1 perpetuo: Dr Inventario / Cr cuenta de
  asignación; no perpetuo: sin asiento. NIC 2/IAS 2: capitalizar y llevar a COGS lo vendido. **No
  había** cuenta de tránsito ni provisión estimada al cerrar T1208; **desde T1212** la cuenta de
  **tránsito/clearing** por tipo de gasto sí está implementada (§7.9); la **provisión estimada** sigue
  pendiente. Detalle:
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.b T1208.
- **CSV del maestro de tipos:** `GET /landed-cost-types/export` (`landed-costs:view`; BOM UTF-8, `;`,
  cabecera `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`, CRLF, todos los estados,
  hasta 5000) y `POST /landed-cost-types/import` (`landed-costs:create`; `{csv}` ≤ 200000; parser
  BOM/CRLF/`;` o `,`/comillas/alias; valida todo; atómico; upsert `(tenantId, code)` en una sentencia
  `INSERT … ON CONFLICT DO UPDATE` que conserva id/isSystem; ACTIVE/INACTIVE; cuentas
  bloqueadas/inactivas rechazadas; máx. 1000 filas; 400 `Fila N: …` hasta 8 + «y N más»;
  `{created, updated, total}`). FE: botones **Exportar CSV** / **Importar CSV** (solo con
  `landed-costs:create`), banner resumen/errores y recarga; `tipos-gasto-importacion.csv`.
- **Pruebas:** backend unit focal **50/50** (`landed-costs` 37/37 + CSV 13/13); E2E `landed-costs`
  **11/11** y `landed-cost-types-csv` **5/5**; FE Karma focal **81 SUCCESS** (form 58 + servicio 9 +
  tipos 14); `tsc`, lint, prettier, build AOT y `audit:ci` verdes; `date-class` 1731→1733
  apariciones / 1489→1491 ambiguos (0 hallazgos). **Playwright T1208 — 3 passed (11,6 min; exit 0;
  `pw-f3a-20261220-run4.log`; `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup`; `erp_test` restaurada
  con huella `8ca072b01bc3` en 227 tablas):** PDE-1 `IMP-F3-627737` → `ASI-000019` `POSTED` (2
  líneas, 261,00, «Cuadrado») y enlace `/journal-entries/1336` con chip visible; CSV export 4 filas,
  import creado y cuenta inexistente rechazada. **Suite completa/pre-push y push/UAT/on-premise:
  root cierra.** Detalle: [`plan-importacion-f3.md`](plan-importacion-f3.md).

**Límites vigentes de la cadena** (detalle en
[`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) §7): UOM en multi; kardex con
dos líneas del mismo artículo; legacy fallback de
cuenta sin backfill de `sourceTransactionLineId`; D8 con otras recepciones del mismo artículo (H6);
D7 en documentos aplicados antes del fix; la FRC no aplica IVA no computable; **F3.2 (origen Factura
  de Compra) quedó implementada en T1209 (§7.6), F3.1 en T1208 (§7.5) y F3.3 (lote/serie) en T1210
(§7.7)**; la **cuenta contable** de tránsito/clearing **se implementó en T1212 (§7.9)** y la
provisión estimada sigue no implementada (el «almacén transitorio» de T1209 es un almacén
operativo); el PDE no tiene
dropdown/override de almacén ni mueve stock entre almacenes; el preview de borrador usa la
  existencia actual y no valida las guardas del `apply`; el preview de anulado muestra la reversa (no
  la reclasificación D8); origen único e inmutable (FCP directa `OPEN`/`CLOSED` con inventariables);
  la **lectura de G2** en F4 quedó implementada en **T1211** (§7.8; el **informe** de F4 es de
  T1207, §7.4; sin generación automática de G2 desde el PDE); la **provisión estimada** es una
  **decisión contable pendiente del usuario, no implementada** (no un bug); la **cuenta de
  tránsito/clearing** se implementó en **T1212** (§7.9; opt-in; sin configurar, comportamiento
  actual); rojo preexistente
de `audit:money` FE en POS. Las guardas de estado PDE ↔ recepción/FRC/FCP/devolución/NC (D11) se
resolvieron en Fase 3/T1206 y se extendieron a la FCP directa de origen en T1209; no hay recálculo
automático de devoluciones/NC.

**Límites de F3.3 (T1210):** sin traza válida el grupo entero cae al **fallback** agregado (sin
allocations; el panel no aparece); **no hay backfill** de PDE históricos ni override manual del
  reparto; sin recálculo de devoluciones/NC; las allocations no se borran al anular (traza
  histórica); la cuenta de tránsito/clearing se implementó en **T1212** (§7.9); la provisión sigue
  **pendiente** (decisión contable, no implementada: §7.8); **G2:** lectura en F4 desde T1211 (§7.8), **sin generación automática** de G2
desde el PDE y **Playwright F3.3** agregado en T1211 (3 casos; **4 passed (7,9 min; exit 0)**, log
`pw-f33-run1.log`). Detalle:
[`plan-importacion-f3.md`](plan-importacion-f3.md) §17.12.

---

## 5. Multi: la consolidación

**Cómo se usa en pantalla**: el listado del documento origen tiene un **modo «Consolidar»**
(`consolidarMode` en cotizaciones y compras; «Consolidar»/«Cancelar selección» en pedidos) que
**habilita la selección de filas** (`[selectable]="consolidarMode"`); con varias marcadas se elige el
destino, y el destino recibe **N orígenes** en una sola operación.

**Qué significa**: la consolidación **no es un flujo distinto** — es la **misma arista con varios
orígenes**. El destino es un documento único que agrupa las líneas de todos.

**Aristas multi disponibles** (verificadas): ventas — `multi-quotation`, `multi-order`,
`multi-delivery`, `multi-reserve-invoice`; compras — `multi-quotation`, `multi-order`, `multi-receipt`,
`multi-reserve-invoice`.

**Y todas respetan la regla contable**: consolidar no cambia **qué mueve** el destino. Una FVE
consolidada sigue moviendo **CxC + ingreso + IVA + IT y el stock una vez**; una FRV consolidada mueve
**CxC + ingreso + IVA + IT sin stock**, y su consolidación **descuenta de las entregas** lo ya
facturado; con entrega, la FRV es la factura final (no hay FVE posterior).

**Guardas de la consolidación de compras (T1204):**

- `from-multi-reserve-invoice` no permite **dos recepciones sobre la misma FRC**: el pendiente es
  `min(cantidad − consumido, openQty de la línea de la FRC)` y se cuentan como consumo **ambos**
  `baseDocType` (`PURCHASE_INVOICE` de la ruta multi y `PURCHASE_RESERVE_INVOICE` de la manual).
  Una FRC nacida de recepción tiene `openQty = 0` y no se vuelve a recibir.
- `from-multi-order` y `from-multi-reserve-invoice` **bloquean** (400 nombrando la FRC) si alguna
  orden tiene una **FRC de avance activa** con cantidades pendientes por recibir; la recepción debe
  generarse desde la FRC. Una FRC nacida de recepción no bloquea.
- La recepción **manual** desde FRC (la de pantalla para una sola FRC) hereda el pedido (`orderItemId`,
  `purchaseOrderId`) y el proyecto, y mueve los contadores/estado de la OC igual que la multi.
- La **multi** desde FRC no vuelve a decrementar `openQty` (la FRC de avance ya lo descontó al
  crearse): normaliza `openQty = cantidad − max(recibido, facturado)` y refresca `lineStatus`.
- El **PDE** también admite varias recepciones consolidadas en una (o varias) facturas de gasto del
  proyecto, con la traza anti-duplicado por línea de factura.

---

## 6. Estado de verificación (lo que se probó y lo que no)

**Probado en la UI, de punta a punta** (con datos reales):

| Verificado | Evidencia |
|---|---|
| **FVE manual → pago aplicado → factura `CLOSED`** | `FVE-2`, pago `REC-1` por 1.695,00, saldo 0 |
| **Anulación de una factura con pago**: la acción se mantiene y **explica** (T766) | diálogo «No se puede anular… anulá el cobro o corregí con una nota de crédito» |
| **La UI ofrece la NC como camino** | menú «Anular con nota de crédito» |
| **Cadena canónica `PED → FRV → ENT`** | `PED-2` → `FVR-3` (OPEN) → `ENT-1` (CLOSED, `orderId 2`, `FVR-3.deliveryOrderId = 1`) |
| **Anular una reserva SIN pago CON entrega (caso 2)** | **400** «tiene 1 entrega(s) viva(s) (ENT-1)… Devuelva la entrega o corrija con una nota de crédito» — y el aviso se ve en pantalla |
| **Anular una reserva SIN pago y SIN entrega** | `FVR-1` → **CANCELLED** (201): se anula, como debe |
| **COMPRAS · anular una factura sin efectos** | `FCP-1` (factura de compra, sin pago ni recepción) → «Anular factura» → **201 → CANCELLED** |
| **COMPRAS · un pago aplicado bloquea** | cubierto por la suite compartida (`annulment-guard.util.spec.ts`, caso «en COMPRAS el PAGO bloquea y lo dice con su palabra») — la guarda es el **mismo motor** para venta y compra |
| **El bloqueo por entrega OFRECE la devolución (T770)** | `PED-3 → FVR-5 → ENT-3`: el 400 del bloqueo abre «La mercadería ya salió … Entrega: ENT-3. ¿Registramos la devolución?» con **[Cancelar] [Devolver la entrega]**, y el botón deja `/sales-returns/new?deliveryOrderId=3` |
| **Anular una reserva CON pago (caso 3)** | **400** «El documento FVR-4 tiene 1 cobro(s) aplicado(s) por 1695 Bs (REC-2): no se anula un documento con dinero aplicado. Anule primero el cobro… o corrija con una nota de crédito» — y **el aviso se ve** (toast a los 500 ms, medido) |
| **Devolución por ENTREGA, reserva SIN pago** | `ENT-1` → «Copiar a → Devolución» → **`DEV-1`**: `returnAnchor: DELIVERY`, `deliveryOrderId: 1`, 1.695,00, `CLOSED` |
| **Devolución por ENTREGA, reserva CON pago** | `ENT-2` (de `FVR-4`, pagada con `REC-2`) → **`DEV-2`**: `returnAnchor: DELIVERY`, `deliveryOrderId: 2`, 1.695,00, `CLOSED` |

**Verificado en el CÓDIGO (no ejecutado en pantalla)**: la tabla de aristas de §1 y los «Copiar a» de
§2 — es lectura exhaustiva de controladores y plantillas.

**Verificado con E2E de backend (T1204, 2026-12-20)**: la cadena completa OC → FRC → Recepción y OC →
Recepción → FRC (incluidos FRC parcial, descuento de línea/cabecera, precio editado en DRAFT, tasa
distinta, contadores de la OC, anti-duplicado del PDE y proyecto/dimensiones en los asientos) está
cubierta por `backend-erp/test/purchase-import-fase1.e2e-spec.ts`; la UI de «Confirmar» FRC y de
«Copiar a → Precio de Entrega» está cubierta por Karma (168/168) y por **Playwright UI** (corrida del
root, 2026-12-20): nuevo `e2e/purchase-import-frc-ui.spec.ts` **2/2** (Confirmar FRC DRAFT → CLOSED;
recepción de FRC → «Copiar a → Precio de Entrega» → `/landed-costs/new?receiptId=…`),
`purchase-reserve-invoice-from-order-ui` **1/1** y `landed-cost-ui` **2/2** tras corregir
`baseCurrencySymbol` (BOB→Bs) (ver `AUDIT.md` T1204).

**Verificado con E2E de backend (T1205 + T1205b, Fase 2 — 2026-12-20)**: `backend-erp/test/purchase-import-fase2.e2e-spec.ts`
**4/4** (re-corrido tras T1205b: `root-be-e2e-fase2-b.log`, con la migración aplicada en `erp_test`) —
(a) `project-expenses` solo OPEN/CLOSED, cuenta desde el asiento, sin inventariables; (b) cadena
OC→FRC→Recepción→PDE con links, grafos PO/PDE completos, sincronización en update y links conservados
al anular; (c) D7 con recepción USD 6,96 y PDE 7,25; (d) D8 con venta de 6 y reclasificación (avg 100,
Inv 400, COGS 600, Flete 0). Regresión **6 suites / 61 tests** y N07+T289c+T276 **14/14** (corridas
previas a T1205b). Frontend tras T1205b: Karma `document-flow` **34/34** (antes 35; se quitó el caso
de legado), `landed-costs-form` **45/45**, suite landed **59/59**. Unit `document-flow` **73/73** (5
suites; 6 casos T1205b). **Playwright (root, 2026-12-20):** Fase 2 **3/3** — `landed-cost-ui.spec.ts`
2/2 + `purchase-import-fase2-ui.spec.ts` 1/1 (nuevo; con `auth.setup` **4 passed**, 14.3m,
`root-pw-fase2-4.log`) — y regresión **4/4** — `document-flow-map-ui` 1/1 + `purchase-import-frc-ui`
2/2 + `purchase-reserve-invoice-from-order-ui` 1/1 (con setup **5 passed**, 8.1m,
`root-pw-regression-1.log`); `erp_test` restaurada con huella idéntica en ambas. Esas corridas son
**previas a T1205b** (specs sin documentos legados); tras T1205b **no se re-corrió Playwright** y la
corrección se validó por Karma 34/34, unit 73/73, E2E 4/4 y smoke UAT post-fix (PO 4 → 3/3;
`LANDED_COST/1` → 7/7; FRC-1 → 7/7; FCP-1 directo → 1/0).

**Verificado con E2E de backend (T1206, Fase 3 — 2026-12-20):** `backend-erp/test/purchase-import-lifecycle.e2e-spec.ts`
**9/9** en tres corridas (51.1 s, 45.1 s y 55.2 s finales; `be-lifecycle-e2e-spec-1/2/3.log`):
guardas de cancelación de recepción/FRC de mercadería/FCP de gasto y de creación de devolución/NC con
PDE `APPLIED` (400, 0 filas, grafo del PO completo); control positivo (anular el PDE restaura
stock/costo/asiento y luego devolución, FRC y recepción se operan); **pago contra la FRC con PDE
aplicado permitido** (`POSTED`, saldo 0, mapa con `OUTGOING_PAYMENT` + `LANDED_COST`, costo intacto;
anular el pago permitido; con pago activo la FRC no se anula); `apply` vs recepción `OPEN`/`CANCELLED`,
gasto `DRAFT`/`CANCELLED`, devolución activa y NC activa; anular devolución/NC con PDE `APPLIED`
fabricado (defensa en profundidad). Regresión **5 suites / 48 tests** (`landed-costs`,
`purchase-import-fase2`, `purchase-flow`, `f2-reserva-factura-final`, `returns-and-credit-notes`) +
**2 suites / 17 tests** (`purchase-import-fase1`, `batch-cost-revaluation`); unit focales **155/155**
(6 suites); sin migración/schema ni cambios de frontend; UAT con build T1206 y smoke de solo lectura
(`PDE-1` legado con `DVC-1` intacto). Detalle: `plan-compras-importacion-fase3.md` §5.

**Verificado con unit/E2E (T1208, F3.1 — 2026-12-20):** unit focal **50/50** (2 suites:
`landed-costs` 37/37 + `landed-cost-types` CSV 13/13); E2E `landed-costs` **11/11** (asiento visible
en el detalle: borrador `[]`; aplicado `POSTED` con cuentas, importes numéricos y dims; anulado →
original `CANCELLED` + reversa `POSTED` enlazada + reclasificación; dims del gasto trazado y `null`
explícito que borra la herencia) y E2E `landed-cost-types-csv` **5/5** (export BOM/cabecera/orden/
escapado; import upsert conservando id/isSystem; round-trip; CSV inválido 400 atómico; permisos
view/create). FE Karma focal **81 SUCCESS** (form 58, servicio 9, tipos 14); `tsc`, lint, prettier,
build AOT y `audit:ci` verdes. **Playwright T1208 — 3 passed (11,6 min; exit 0;
`pw-f3a-20261220-run4.log`):** `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup` (`erp_test` restaurada
con huella `8ca072b01bc3` en 227 tablas): borrador → dims → aplicar → `ASI-000019` `POSTED` y
enlace `/journal-entries/1336` con chip visible; export/import CSV (4 filas; `TIPO-F3-638598` creado)
y rechazo de cuenta `9.9.9.999`. **Suite completa/pre-push y push: root cierra.** Detalle:
[`plan-importacion-f3.md`](plan-importacion-f3.md) §5.

**Verificado con unit/E2E (T1209, F3.2 — 2026-12-20):** E2E
`test/purchase-import-invoice-origin.e2e-spec.ts` **4/4** (copia/preview/alta desde FCP directa;
rechaza FRC, FCP legada, DRAFT, CANCELLED, sin inventariables, línea ajena y orígenes mezclados;
aplicar en almacén transitorio con costos/kardex/asiento/guardas T1206/anulación; D7/D8 USD 6,50 vs
6,96) + `landed-costs` **11/11** + `purchase-import-report` **4/4** + `document-flow-graph` **4/4** + `document-flow-chain` **3/3** → **serie post-lote 5 suites / 26 tests PASS** (514,95 s; `be-f3b-e2e-serie-2-post-lote.log`; previa 3 suites / 19, `be-f3b-e2e-serie-1.log`); E2E `landed-cost-preview` **5/5** (DRAFT 2 y 3 líneas,
aplicado `posted` con paridad, anulado con D8 → reversa, FCP directa, 404/400/401;
`be-preview-e2e-2.log`); E2E `landed-cost-transit-warehouse` **1/1** (venta 5 u @ 80 intacta;
transitorio 10 u @ 100 → 120; asiento 200/200; traspaso TRA-1 → venta 15 u @ 106,666667; asiento
1 200/1 200; PDE/asiento/kardex sin cambios; `be-transit-e2e-2.log`); unit focal final **5 suites /
160 tests** (`be-f3b-unit-focal-final2.log`; previa 4/128); unit `accounting-engine` +
`journal-entries` **202/202** (`be-preview-unit-full.log`); build/typecheck OK. FE Karma focal
**4 specs / 165/165 SUCCESS** (`fe-f3b-karma-final2.log`), `tsc` app/spec 0, `ng lint` 0, prettier
OK, `ng build` AOT OK y `audit:ci` verde; **pre-push FE Karma 5.633 SUCCESS**, bundle 158,6 /
2.332,6 kB (`a2d34c98` origin; `root-fe-push-t1209-2.log`). **Playwright T1209: 2 passed (15,6 min;
exit 0; `pw-f3b-run3.log`; `erp_test` restaurada huella `5ea2b1a90f89`)**: FCP-1 → PDE-1 →
`ASI-000022`, DRAFT 2 líneas → posted, F4 origen FCP-1. **Pre-push backend: 419 suites / 5.742
tests PASS** (`5da446bc` origin = deploy; `root-be-push-t1209-4.log`; `lint:ci` con heap 8192 MB).
UAT: migración 136 y smoke de solo lectura (PDE-1 preview posted `ASI-000010`; `GET
/landed-costs/invoice/4` 200; FCP legada 400); on-prem demo **b.28** (:4300) y TLS **b.29** (:8443)
sanos con conteos idénticos. Detalle:
[`plan-importacion-f3.md`](plan-importacion-f3.md) §14.

**Verificado con unit/E2E (T1210, F3.3 — 2026-12-21; cierre del root verificado):** E2E `test/landed-cost-lot-serial.e2e-spec.ts` **7/7** (120,6 s; `be-f33-e2e-lot-serial.log`: LOT A/B 60/20 + 120/0, Stock 9 @120, asiento 180/20/200, kardex por lote, preview, cancel; lote viejo O intacto 50 y Stock 84,473684; D8 LOT 20/20; SERIAL 3@200 con 1 SOLD → `purchaseCost` 230, Inv 60/COGS 30, cancel `null`/200; D8 SERIAL 30/30; FCP directa con lote 110/kardex `purchaseInvoiceId`+`batchId`; fallback 200/0 con O 56,666667 y sin allocations) + regresiones `purchase-import-invoice-origin`, `landed-costs`, `landed-cost-preview`, `batch-cost-revaluation`, `batch-serial-flow` → **5 suites / 29 tests PASS** (211,2 s; `be-f33-e2e-regressions.log`); E2E `landed-cost-preview-tracking` **3/3** (LOT 180/20/200, SERIAL 60/30/90, fallback 200/0; `be-f33-preview-e2e-tracking.log`); unit `landed-cost-tracking.util.spec` **19/19**, `landed-costs.service.spec` **50/50**, `landed-cost-preview.util.spec` **7/7**, `accounting-engine.service.spec` **11/11** LANDED_COST; FE Karma focal **172/172 SUCCESS** (`fe-f33-karma-165.log`), `tsc`/eslint/prettier/`audit:ci`/`ng build` AOT verdes. **Cierre verificado (root):** pre-push backend **421 suites / 5.770 tests PASS** (136,37 s; `root-be-push-t1210-2.log`), pre-push FE **Karma 5.640 SUCCESS** y bundle 158,6 / 2.333,6 kB (`root-fe-push-t1210.log`); hashes backend **`380d5f64`** (origin = deploy) y frontend **`f24b7942`** (origin), raíz `948ba8c`; UAT migración 137 + smoke de lectura; on-prem demo **b.30** / TLS **b.31** sanos con conteos idénticos; **Playwright F3.3 no se corrió** (UI por Karma 172/172 + build AOT). Detalle: [`plan-importacion-f3.md`](plan-importacion-f3.md) §17.

**Los tres casos de anulación de la matriz están MEDIDOS** (factura con pago, reserva con entrega,
reserva con pago) y los tres **bloquean explicando el motivo**, con el aviso **visible en pantalla**.

**Corregido el 2026-11-14 (T768)**: **la devolución se aplica únicamente a las ENTREGAS.** La
mercadería sale con una `ENT` y vuelve con la devolución; la factura **no** es el documento logístico.
El backend tenga una rama `returnAnchor: 'INVOICE'` **no** convierte ese flujo en válido, y por eso
**no falta una entrada en la pantalla**: la única entrada correcta es la entrega, y es la que existe.
⇒ los «casos 4 y 5» de esta matriz (devolución a una factura de venta) **no son flujos del producto**:
se plantearon mal y se retiran.

---

## 7. Hallazgos de esta campaña

| # | Hallazgo | Estado |
|---|---|---|
| A | **La base mínima no trae NINGUNA serie de numeración**: 33 tipos de documento, **0 series**. Sin ellas **no se emite nada**, y los mensajes aparecen uno por uno conforme se intenta. Se crearon **las 33** por la UI (`FVE-2026`, `FVR-2026`, `ENT-2026`, `REC-2026`, `COT-2026`, `PED-2026`, `FCP-2026`, `RCP-2026`, …). | **medido y resuelto en esta sesión**; **pendiente**: que la instalación las traiga, o un asistente que las cree |
| B | **La serie `FVE-2026` se puede crear con rango 1** y nace agotada; el error aparece al emitir la **segunda** factura. | **medido**; ampliada. **Pendiente**: validar el rango al crear |
| C | **El pago va siempre contra la factura** (FVE o FRV), nunca contra la entrega. | **diseño correcto**, confirmado |
| D | **Tras generar la entrega desde la FRV, hay que volver a la FRV para cobrar**; la pantalla deja al usuario en la entrega. | **fricción medida**, sin arreglar |
| E | **El selector de entrega llegaba vacío** `copyToDelivery` → `deliveryPickerModal`) | **RESUELTO (T767)**: la FRV desde pedido nacía `CLOSED` y no aparecía en su propia lista |
| F | **FRV creada desde un pedido nace `CLOSED`** con saldo entero pendiente y líneas `OPEN` | **RESUELTO (T767)** |
| G | **El menú de fila de los listados es UNO compartido** (`aria-controls` genérico; `row-item` en el DOM = 2, no 4×n) y se re-vincula **al abrirlo** | **NO es defecto del producto**: el fallo era de la automatización, que pulsaba el ítem **viejo** que quedaba en el DOM tras un menú no abierto. **Regla para los recorridos**: abrir el menú, **comprobar que hay ítems visibles** y **verificar el documento que nombra el diálogo** antes de confirmar |
| I | **La devolución se aplica únicamente a las ENTREGAS** (el formulario solo lee `deliveryOrderId`; la factura no ofrece «Devolución») | **NO es un hueco: es diseño** (corregido en T768 el 2026-11-14). La rama `INVOICE` del backend existe pero **no es un flujo del producto** |
| D | **Tras generar la entrega, había que buscar la factura a mano para cobrar** | **RESUELTO (T772)**: el popup de éxito ofrece «Volver a la factura de reserva» y lleva a la FRV |
| K | **El formulario de devolución no decía QUÉ entrega devolvía** | **RESUELTO (T771)**: muestra «Devolución de la entrega ENT-3» bajo las pestañas |
| J-1 | **El selector de artículos de COMPRAS no distingue «no hay artículos comprables» de «no encontré nada»**: con `canBePurchased=false` en el único artículo, el panel queda **vacío sin decir por qué** | **medido**; es configuración del dato, pero la pantalla debería decirlo |
| J-2 | **La línea de una factura de compra nace a 0 si el artículo no tiene `cost`**, y el formulario **no avisa**: `FCP-1` se guardó con `total: 0` | **medido**; el dato manda, pero una factura de compra por 0 debería advertirse |
| J | **El formulario manual de devolución no guarda y no explica** (diálogo «¿Registrar devolución?» → confirmar → **sin POST, sin toast, sin error de campo**) | **medido**; callejón sin salida mudo, misma clase que T766 |
| H | **El diálogo de anulación del DETALLE no nombra el documento** («¿Cancelar Factura de Reserva?»), mientras el de la **lista** sí («¿Cancelar factura FVR-1?») | **medido**; mejora pendiente: una acción destructiva debe nombrar su objeto |

### 7.1 Cierre de los defectos de importación (T1204, Fase 1 — 2026-12-20)

| # | Defecto de la auditoría | Estado tras T1204 | Evidencia |
|---|---|---|---|
| P0-1 | FRC `DRAFT` sin botón Confirmar | **RESUELTO** (botón Confirmar con permiso; DRAFT editable; sin Anular/Copiar a) | `purchase-reserve-invoices-form.component.{ts,html}`; Karma 6 casos |
| P0-2 | Recepción de FRC sin «Copiar a → Precio de Entrega» | **RESUELTO** (`canCopyTo` = recepción `CLOSED`; PDE habilitado; FRC/FCP deshabilitadas con motivo) | `purchase-receipts-form.component.ts:519-608`; Karma matriz/DOM |
| P0-3 | Gastos del proyecto USD con doble conversión | **RESUELTO** (cada gasto en su moneda; `amountBase` real; totales en base) | Karma 7 casos USD; E2E PDE |
| P0-4 | Asiento del PDE desbalanceado con TC ≠ 1 | **RESUELTO** (mayor residuo + `debitLocal`/`creditLocal`) | unit PDE; E2E PDE |
| P0-5 | FRC desde recepción: GRIR residual y sin PV/FX | **RESUELTO** (GRIR por costo recibido; PV; FX; GRIR 0) | E2E B1/B2/B3/FX; unitarios |
| P0-5b | Costo obsoleto al editar DRAFT | **RESUELTO** (recálculo por origen; `totalCost` cabecera) | E2E A2/B3/C/C2 |
| P0-6 | Contadores de la OC y doble recepción | **RESUELTO** (herencia OC/proyecto; `openQty` canónico; 2.ª multi 400; guard multi-order; FRC emitida) | E2E A / Manual desde FRC / parcial / from-multi-order |
| M-1 | Doble capitalización del gasto | **RESUELTO** (anti-duplicado en create/update/apply/payload; 400) | E2E PDE pasos 10–13 |
| M-2 | Proyecto/dims ausentes en asientos de Recepción y PDE | **RESUELTO** (proyecto en todas las líneas; dims del gasto y de la recepción) | E2E A/B1/PDE |
| M-3 | Mercadería de la FRC ofrecida como gasto | **RESUELTO** (`findProjectExpenses` excluye inventariables y facturas sin gasto) | E2E PDE paso 3 |
| M-4 | `totalCost` de recepción obsoleto | **RESUELTO** (`syncReceiptTotalCost` tras apply/cancel) | E2E PDE pasos 7 y 14 |
| M-4 | Resto (anulación con stock vendido, TC PDE, kardex 2 líneas, IVA no computable, bypass T865, `isReserve`, UOM) | **RESUELTO en Fase 2 (T1205)** salvo lo indicado abajo: D8 anulación con stock vendido + reclasificación; D7 TC de recepción; IVA no computable capitalizado en kardex; bypass T865 `/manual` con 400; defaults `isReserve='N'`; UOM en multi **sigue pendiente** | §7.2; E2E Fase 2; N07/T276/T289c |

### 7.2 Cierre de la Fase 2 (T1205 — 2026-12-20)

| # | Tema | Estado tras T1205 | Evidencia |
|---|---|---|---|
| T-1 | Mapa sin nodo del PDE; PDE existentes sin links; FRC/FCP sin distinguir | **RESUELTO**: nodo `LANDED_COST`, vecinos dinámicos por FK (sin backfill), canonización por `isReserve`, aristas «costea»/«gasto», panel PDE solo Trazabilidad. **T1205b (corrección del usuario)**: FRC y FCP son alternativas; el FCP legado se **excluye** de `getGraph`/`getFlow`/`getChain` (página directa aislada; `legacyFromReserve:true` solo diagnóstico); sin etiqueta/chip «legado»; migración `20261220030000_t1205b_remove_legacy_reserve_fcp_links` (pagos re-apuntados a la FRC; 12 links inválidos eliminados; `legacy_links_left=0`) | E2E Fase 2 (b) 4/4 tras T1205b; unit `document-flow` 73/73; Karma 34/34; smoke UAT §5.5 |
| T-2 | Gastos del proyecto a mano; `project-expenses` ofrecía `DRAFT` y líneas sin cuenta | **RESUELTO**: auto-carga (checkbox default ON) solo OPEN/CLOSED, cuenta de línea o asiento POSTED (con fallback legacy `(factura, artículo)` único), `id: line.id` en el asiento; PATCH de la bandera fiscal, sincronización de links y picker manual | E2E Fase 2 (a); Karma form 45/45; suite landed 59/59 |
| T-3 | D7 — TC del PDE al aplicar/anular el costo de la recepción | **RESUELTO**: tasa histórica `PurchaseReceipt.exchangeRate`; asiento del PDE con su tasa; `preview` alineado | E2E Fase 2 (c); unit `landed-costs` 20/20 |
| T-4 | D8 — anular PDE con stock vendido dejaba avg/GL negativos | **RESUELTO**: reversa por existencia actual + asiento de reclasificación Inv↔COGS (dims solo COGS); links conservados | E2E Fase 2 (d); unit `landed-costs` 20/20 |
| T-5 | IVA no computable capitalizado en GL pero no en kardex (N07) | **RESUELTO**: `cost`/`totalCost` = base + IVA no computable (200,00 en N07; 175,30 fiscal de control); manual/orden/cotización/multi/PATCH | E2E N07; unit `purchase-invoices` 34/34 |
| T-6 | Defaults `isReserve` inconsistentes | **RESUELTO**: `from-quotation`/`from-multi-quotation`/`from-multi-order` → `N`; FRC explícita o wrapper | E2E T276 |
| T-7 | Bypass de T865 por `/purchase-invoices/manual` | **RESUELTO**: 400 accionable con referencia a recepción/FRC (cabecera/línea/alias); FRC manual permitida | E2E T276/T289c |
| T-8 | UOM en multi | **PENDIENTE** (declarado; Fase 2 no lo tocó) | `plan-compras-importacion-fase2.md` §7 |
| T-9 | Guardas de estado PDE vs recepción/FRC/FCP/devolución/NC; kardex 2 líneas; F3/F4; legacy sin backfill; D8 con otras recepciones (H6); D7 pre-fix | **Guardas de estado RESUELTAS en Fase 3 (T1206)**; **informe F4 RESUELTO en Fase 4 (T1207, §7.4)**; **lectura F4 × G2 RESUELTA en T1211 (§7.8**; sin generación automática de G2); el resto sigue **PENDIENTE / límite declarado** | `plan-compras-importacion-fase3.md`; `plan-compras-importacion-fase4.md` §9; `plan-compras-importacion-fase2.md` §7 |

### 7.3 Cierre de la Fase 3 (T1206 — 2026-12-20)

| # | Tema | Estado tras T1206 | Evidencia |
|---|---|---|---|
| F3-1 | D11 — sin guardas al anular recepción/FRC/NC después de aplicar el PDE; `apply` podía costear gasto `DRAFT` o recepción no `CLOSED` | **RESUELTO**: PDE `APPLIED` congela recepción, facturas vinculadas (gasto/mercadería), devoluciones y NC; `apply` exige recepción `CLOSED`, gastos `OPEN`/`CLOSED`, sin devolución/NC activas; mensajes 400 accionables con el código del PDE | E2E lifecycle 9/9; unit focales 155/155 |
| F3-2 | ¿Pagos bloqueados con PDE aplicado? | **NO**: pagos sobre la FRC permitidos y anulables; mapa con `OUTGOING_PAYMENT` + `LANDED_COST`; costo/avg/asiento intactos; sin cambios en `outgoing-payments` | E2E lifecycle caso 3 |
| F3-3 | ¿Recálculo automático de devoluciones/NC o limpieza de legados? | **NO se implementó** (decisión conservadora): primero se anula el PDE; `PDE-1 APPLIED` con `DVC-1` en UAT queda intacto | `plan-compras-importacion-fase3.md` §4.4/§7 |
| F3-4 | UOM en multi; kardex 2 líneas; F3; legacy sin backfill; D8 con otras recepciones (H6); D7 pre-fix | **F3.1/F3.2/F3.3 y la lectura F4 × G2 RESUELTAS** (§7.5–§7.8); el resto **PENDIENTE / límite declarado** (siguen como en Fase 2) | `plan-compras-importacion-fase2.md` §7; `plan-compras-importacion-fase3.md` §7 |
| F3-5 | F4 — informe «Importación por proyecto» | **RESUELTO en Fase 4 (T1207)**: ver §7.4 | `plan-compras-importacion-fase4.md` |

### 7.4 Cierre de la Fase 4 (T1207 — 2026-12-20)

| # | Tema | Estado tras T1207 | Evidencia |
|---|---|---|---|
| F4-1 | Informe de importación por proyecto (F4 del plan G1) | **RESUELTO**: `GET /reports/purchase-imports-by-project` (`reports:view`) + pantalla `/reports/purchase-imports` + CSV; agrupa por proyecto, solo `APPLIED`, con gastos, capitalizado, COGS, landed en existencia estimado, existencia valorizada y `notes` | E2E 4/4 (árbol final `be-f4report-e2e-final-20261220-162028.log`); unit 22/22; Karma 16/16; Playwright 2 passed (`auth.setup` + 1 caso) |
| F4-2 | DRAFT/CANCELLED | **NO suman**: se cuentan en `draftsIgnored`/`cancelledIgnored` con el mismo filtro; la UI avisa | E2E caso 2; Karma |
| F4-3 | Existencia valorizada: ¿atribuible al proyecto? | **NO**: es el stock actual del par (puede solaparse entre proyectos; el `summary` deduplica); el landed en existencia es una estimación. **G2:** lectura informativa desde T1211 (§7.8), no se suma a `inventoryValue`; `inventoryValue` ya refleja las G2 en `avgCost` | E2E caso 1; E2E G2 2/2; `notes`; `plan-compras-importacion-fase4.md` §6, §9 |
| F4-4 | F3; lectura de G2; UOM en multi; kardex 2 líneas; legacy sin backfill; D8/D7 pre-fix | **F4 × G2 (lectura) RESUELTO en T1211 (§7.8**; **sin generación automática de G2**); **F3.1/F3.2/F3.3 RESUELTAS** (§7.5–§7.7); el resto **PENDIENTE / límite declarado** | `plan-compras-importacion-fase4.md` §6, §9; `plan-compras-importacion-fase2.md` §7 |

### 7.5 Cierre de la F3.1 (T1208 — 2026-12-20)

| # | Tema | Estado tras T1208 | Evidencia |
|---|---|---|---|
| F3.1-1 | «¿El PDE no genera asiento como SAP B1?» | **Sí lo genera** desde T1204 (Dr Inventario + Dr COGS / Cr cuentas de gasto al aplicar; el borrador no; anular revierte con reversa + reclasificación D8). **T1208 agrega la visibilidad**: `accountingEntries[]` en `GET /landed-costs/:id` + panel «Asiento contable» + «Ver asiento» (con `journal-entries:view`); la pantalla del asiento muestra ahora el código `ASI-…` (fix del root). Evidencia UAT `erp_uat2` PDE-1 → **ASI-000010**. La captura SAP es un asiento manual de tránsito/clearing; **no hay** cuenta de tránsito/provisión estimada | Unit `landed-costs` 37/37; E2E `landed-costs` 11/11; Karma form 58/58; `ACCOUNTING_ENTRIES_GUIDE.md` §7.b T1208 |
| F3.1-2 | Dimensiones contables por línea de gasto | **RESUELTO**: captura/edición por fila; auto-cargadas heredan y manuales nacen vacías; `null` explícito borra la herencia y solo `undefined` hereda (`explicitOrInheritedText`); el asiento ya llevaba dims por gasto | Unit 2 casos nuevos; E2E caso nuevo; Karma 13 casos nuevos |
| F3.1-3 | Import/export CSV del maestro de tipos | **RESUELTO**: `GET /landed-cost-types/export` (`view`) y `POST /landed-cost-types/import` (`create`; atómico; upsert por `(tenantId, code)`; máx. 1000 filas; 400 con fila y motivo); FE Tipos de Gasto con Exportar/Importar CSV y banners | Unit CSV 13/13; E2E CSV 5/5; Karma tipos 14/14 |
| F3.1-4 | F3.2 (origen Factura de Compra), F3.3 (lote/serie), tránsito/provisión, enganche G2, UOM en multi, kardex 2 líneas, legacy sin backfill, D8/D7 pre-fix | **F3.2 RESUELTO en T1209 (§7.6)**, **F3.3 RESUELTO en T1210 (§7.7)** y **lectura F4 × G2 RESUELTA en T1211 (§7.8)**; **tránsito/clearing/provisión = decisión contable pendiente, no implementada**; el resto **PENDIENTE / límite declarado** | `plan-importacion-f3.md` §15 y §17.12; `plan-compras-importacion-fase2.md` §7; `plan-compras-importacion-fase4.md` §9 |

### 7.6 Cierre de la F3.2 (T1209 — 2026-12-20)

| # | Tema | Estado tras T1209 | Evidencia |
|---|---|---|---|
| F3.2-1 | Origen Factura de Compra directa en el PDE | **RESUELTO**: `LandedCost.purchaseInvoiceId` + `LandedCostItem.purchaseInvoiceItemId`; `GET /landed-costs/invoice/:id`, `POST /landed-costs/from-invoice/:id`; ambos orígenes en create/update/preview/apply/cancel; elegibilidad FCP directa; origen inmutable; tasa histórica FCP vs tasa PDE (D7); D8; guardas T1206 extendidas; mapa `LANDED_COST ↔ FCP`; F4 con `purchaseInvoiceId/purchaseInvoiceCode`; FE «Copiar a → Precio de Entrega», origen FCP y almacén por línea | E2E `purchase-import-invoice-origin` 4/4; serie 19/19; unit focal 128/128; Karma 165/165 |
| F3.2-2 | Almacén transitorio: ¿cuenta contable o almacén operativo? | **ACLARADO E IMPLEMENTADO**: es un **almacén operativo** elegido en la línea de la recepción/FCP; el PDE lo hereda por línea (sin dropdown ni override), revaloriza solo ese almacén y el traspaso posterior conserva el costo. **No es una cuenta contable**; la **cuenta de tránsito/clearing** por tipo de gasto se implementó en **T1212 (§7.9)**; la **provisión** sigue pendiente | E2E `landed-cost-transit-warehouse` 1/1; `plan-importacion-f3.md` §13 y §20 |
| F3.2-3 | Asiento preliminar estándar del PDE | **RESUELTO**: botón compartido «Asiento Preliminar» (`documentType='LANDED_COST'`); `POST /journal-entries/preview` → 201; DRAFT `simulated` sin escribir; APPLIED `posted` con el `ASI-…` real; CANCELLED `posted` de la reversa real (no de la reclasificación D8); panel «Asiento contable» se mantiene | E2E `landed-cost-preview` 5/5; unit 202/202; Karma focal |
| F3.2-4 | ¿Por qué 2 vs 3 líneas en el asiento del PDE? | **VALIDADO Y DOCUMENTADO**: `splitInventoryAndCogs` + `_groupJournalLines`; sin ventas 2 líneas (Dr Inventario / Cr gasto); con parte vendida 3 (Dr Inventario + Dr COGS / Cr gasto); no es error ni impuesto (NIC 2/IAS 2); evidencia UAT `ASI-000010` | `ACCOUNTING_ENTRIES_GUIDE.md` §7.b T1209; `plan-importacion-f3.md` §12; E2E preview caso 2 (160/40/200) |
| F3.2-5 | F3.3 (lote/serie), cuenta de tránsito/provisión, G2, dropdown/override de almacén, UOM en multi, kardex 2 líneas, legacy sin backfill, D8/D7 pre-fix | **F3.3 RESUELTO en T1210 (§7.7)**; **lectura F4 × G2 RESUELTA en T1211 (§7.8)**; **tránsito/clearing RESUELTO en T1212 (§7.9; opt-in)**; **provisión = decisión contable pendiente, no implementada**; el resto **PENDIENTE / límite declarado** | `plan-importacion-f3.md` §15, §17.12, §19 y §20; `plan-compras-importacion-fase2.md` §7; `plan-compras-importacion-fase4.md` §9–§10 |

### 7.7 Cierre de la F3.3 (T1210 — 2026-12-21)

| # | Tema | Estado tras T1210 | Evidencia |
|---|---|---|---|
| F3.3-1 | Costeo por **lote** | **RESUELTO**: `planLandedCostTracking` reparte por lote; `splitInventoryAndCogs` por lote; `StockBatch.avgCost = revalueAverageCost(avgAntes, onHand, invLot)` **solo del lote** si `batchCostingEnabled` y `onHand > 0` (con flag `false` reparte igual sin tocar `avgCost`; con `onHand = 0` no recalcula); los demás lotes no se tocan; fallback del grupo al split agregado + `syncBatchCostsOnRevaluation` si `batchCostingEnabled` | E2E `landed-cost-lot-serial` caso (a) A 60/20 + B 120/0, Stock 9 @120; caso (b) lote O sigue en 50, Stock 84,473684; caso (g) fallback O→56,666667 |
| F3.3-2 | Costeo por **serie** | **RESUELTO**: `AVAILABLE`→Inventario, `SOLD`→COGS, otro estado → fallback; `purchaseCost = round6((purchaseCostBefore ?? unitCostBefore) + asignado)` en todas las series del PDE | E2E caso (d) 3 series @200, 1 SOLD, gasto 90 → `purchaseCost` 230 en las 3, Inv 60/COGS 30, cancel `null`/Stock 200 |
| F3.3-3 | Kardex, asiento y cancel/D8 | **RESUELTO**: kardex `LANDED_COST` cantidad 0 **por allocation** (lote o serie, `unitCost = costAfter`, `landedCostId`, `purchaseInvoiceId`/`purchaseReceiptId`); asiento con mismas cuentas/ejes (`capitalizedTotal`/`cogsTotal` = Σ); cancel revierte por allocation (LOT `reverseInv = splitInventoryAndCogs(allocatedLot, recibidoLot, onHandNow).inventory`; SERIAL `AVAILABLE`→Inv, `SOLD`/otro→COGS; `purchaseCost = costBefore` snapshot); D8 por línea (`lineDelta = reverseCogsByLine − allocatedToCogs`, dims de origen); allocations **no se borran** | E2E casos (a), (c) D8 LOT 20/20, (e) D8 SERIAL 30/30, (f) FCP directa 110/kardex `purchaseInvoiceId`+`batchId` |
| F3.3-4 | API y UI de la traza | **RESUELTO**: `GET /landed-costs/:id` → `items[].trackingAllocations[]` (siempre array; `[]` sin traza) `{id, trackingType:'LOT'|'SERIAL', batchId, batchCode, serialNumberId, serialNumberCode, quantity, allocatedAmount, allocatedToInventory, allocatedToCogs, costBefore, costAfter}`; `findAll` sin cambio; `LandedCostItem.batchId` si un único lote; panel **«Costeo por lote / serie»** en Detalle (solo lectura; `pde-tracking-allocations`, `pde-tracking-row`, `pde-tracking-kind`, `pde-tracking-code`, `pde-tracking-cost-before/after`; visible solo si hay allocations) | Unit helper 19/19, service 50/50, preview 7/7, engine 11/11; E2E `landed-cost-preview-tracking` 3/3; Karma focal 172/172 (7 nuevos) |
| F3.3-5 | Migración y límites | **RESUELTO** con límites declarados: migración aditiva `20261221010000_t1210_f3_3_landed_cost_tracking_allocations` (`LandedCostTrackingAllocation`; FK cascade a PDE/línea; sin FK a Batch/Serial; **137 migraciones** en `erp_test`); **sin backfill** de PDE históricos, **sin override manual**, sin recálculo de devoluciones/NC; en T1210 no había cuenta de tránsito/clearing ni provisión (**la de tránsito/clearing se implementó en T1212**, §7.9; **la provisión sigue pendiente**, §7.8); **lectura G2 en F4 y Playwright F3.3 en T1211** (§7.8) | `plan-importacion-f3.md` §17.2, §17.12, §19 y §20 |

### 7.8 Cierre de T1211 (2026-12-21) — lectura F4 × G2, Playwright F3.3 y decisión contable pendiente

| # | Tema | Estado tras T1211 | Evidencia |
|---|---|---|---|
| T1211-1 | Lectura de revalorizaciones G2 en «Importación por proyecto» | **RESUELTO (solo lectura)**: `GET /reports/purchase-imports-by-project` agrega `summary.revaluationDelta`, `projects[].revaluationDelta`, `projects[].revaluations[]` (`PurchaseImportRevaluationRow`; orden `date asc, code asc, lineNum asc, id asc`) e `items[].revaluationDelta`; G2 **`APPLIED`** del período (`StockRevaluation.date` en `from/to`; `branchId` de la G2 si se filtra; sin filtro, todas), atribuidas **por par** (G2 no tiene proyecto; `projectId` no la filtra); `CANCELLED` fuera; `notes` = 6 (la 4.ª ya no dice «No incluye enganche con G2»); una consulta sin N+1 y sin `take` (declarada `collection-caps-ok`); **informativa, no se suma a `inventoryValue`** ni altera landed/COGS/totales; `inventoryValue` sigue siendo stock actual × `avgCost` actual (todas las G2 aplicadas hasta hoy) ⇒ no es `inventoryValue_antes + revaluationDelta`; pares compartidos se repiten en filas de proyecto y el `summary` deduplica. **Sin generación automática de G2, sin migración/schema ni cambios contables** | Unit BE **28/28** (`be-f4g2-unit-final.log`); E2E G2 **2/2 PASS** (suite 42,805 s; jest 44,232 s; `be-f4g2-e2e-g2-final.log`); regresión **4/4 PASS** (suite 47,671 s; jest 49,545 s; `be-f4g2-e2e-regresion-final.log`); FE Karma **21/21** (`fe-f4g2-karma-focal.log`); `ng build` AOT OK (61,851 s); `plan-compras-importacion-fase4.md` §9 |
| T1211-2 | UI y CSV de G2 | **RESUELTO**: tarjeta «Revalorizaciones G2 (período)» (`purchase-import-g2-card`; importe con signo `+`/`-`/`0,00`), columna «Revaloriz. G2 (Bs)» en proyectos y artículos (`purchase-import-item-g2`), sección «Revalorizaciones G2 del período» en el detalle (`purchase-import-g2-title`/`-table`/`-row`/`-empty`/`-total`; Código G2, Fecha, Motivo, Artículo, Almacén, Cantidad, Ajuste con signo), notas del backend (6) y CSV con `revaluationDelta` (resumen/TOTAL/proyectos/artículos) + sección G2 y tercera línea de advertencia | Karma FE **21/21** (`fe-f4g2-karma-focal.log`); `07-compras.md` §10.3; guía contable §7.d.4 |
| T1211-3 | Playwright F3.3 (panel «Costeo por lote / serie») | **SPEC NUEVO**: `erp-frontend/e2e/landed-cost-f33-ui.spec.ts` — **3 casos chromium** en la pestaña **Detalle**: **LOT** (A 4 u/B 6 u @100, 1 u de A vendida; gasto 200 → A 3 u @120 Inv 60/COGS 20, B 6 u @120 Inv 120; asiento 180/20/200; borrador sin panel; aplicado con 2 filas `LOT`, costo 100→120), **SERIAL** (3 series @200 con S3 vendida; gasto 90 → `purchaseCost` 230; Inv 60/COGS 30; 3 filas `SERIAL`, costo —→230) y control negativo **NONE** (2 u @50, gasto 20; `trackingAllocations=[]`; sin panel ni encabezado; asiento Dr Inv 20 / Cr gasto 20); `data-testid` `pde-tracking-allocations`/`-row`/`-kind`/`-code`/`-cost-before`/`-after` y contraste con `GET /landed-costs/:id`. **Resultado: 4 passed (7,9 min; exit 0; `pw-f33-run1.log`; `auth.setup` + 3 casos; `erp_test` huella `e32ebda2004d` en 228 tablas)** | `pw-f33-run1.log`; `plan-importacion-f3.md` §19.1; `AUDIT.md` T1211 |
| T1211-4 | Decisión contable pendiente: tránsito/clearing o provisión estimada | **AL CERRAR T1211: NO IMPLEMENTADA — decisión contable pendiente del usuario, no un bug** (clearing exigiría FCP Dr clearing / PDE Cr clearing; provisión exigiría estimación al recibo y ajuste; el circuito actual era válido y el almacén transitorio es operativo). **Actualizado en T1212 (§7.9):** el **clearing** quedó **implementado** (opt-in por tipo de gasto); la **provisión estimada sigue pendiente** (decisión del usuario, no un bug) | Guía contable **§7.d.6** y **§7.e**; `plan-importacion-f3.md` §19.3 y §20; `plan-g1-precio-entrega.md` §13.11–§13.12 |
| T1211-5 | Cierre del root y hashes | **VERIFICADO:** pre-push BE **421 suites / 5.775 tests PASS** (141,11 s; `root-be-push-t1211.log`); pre-push FE **Karma 5.644 SUCCESS**, bundle **158,6 / 2.334,5 kB** (`root-fe-push-t1211.log`); UAT `erp_uat2` sin migración nueva + smoke del informe (`summary.revaluationDelta=0`, `revaluations=[]`, `notes=6`, totales PDE intactos); on-prem demo **b.32** / TLS **b.33** sanos con conteos idénticos; `ci:local` **13 pasos en verde**. Hashes: backend **`47fb44a5`** (impl. `94019f10`; origin = deploy), frontend **`2fbcbef5`** (impl. `fcf7af29`; origin), raíz `c9e19e4`. | `AUDIT.md` T1211 |

### 7.9 Cierre de T1212 (2026-12-21) — cuenta de tránsito/clearing configurable por tipo de gasto

| # | Tema | Estado tras T1212 | Evidencia |
|---|---|---|---|
| T1212-1 | Decisión y alcance | **IMPLEMENTADO (opt-in)**: `LandedCostType.clearingAccountId` opcional por tipo de gasto (modelo SAP B1 *Landed Costs Allocation Account* / D365 *Clearing account per cost type*). La **FCP/FRC de una línea de servicio** debita **clearing**; el **PDE** acredita **clearing** (Dr Inventario + Dr COGS / Cr clearing); la **NC de servicio** usa clearing. Sin `clearingAccountId` (`null`, default) el comportamiento actual. **Provisión estimada: NO implementada** (sigue pendiente, decisión del usuario, no un bug) | `ACCOUNTING_ENTRIES_GUIDE.md` **§7.e**; `plan-importacion-f3.md` **§20** |
| T1212-2 | Schema y migración | **RESUELTO**: `LandedCostType.clearingAccountId Int?` + `clearingAccount Account?` (`ON DELETE SET NULL`, `ON UPDATE CASCADE`) + inversa en `Account` + índice `(tenantId, clearingAccountId)`; migración aditiva e idempotente `20261221100000_t1212_landed_cost_clearing_account`; **sin default/seed/backfill**; **1 migración nueva** en `erp_test`; total esperado **138** (137 + 1), a verificar por el root al cierre | `prisma/schema.prisma`; migración; `plan-importacion-f3.md` §20.2 |
| T1212-3 | Motor de ruteo y modelo contable | **RESUELTO**: helper único `src/common/landed-cost-clearing.util.ts` (`loadLandedCostClearingLookup` —una consulta por documento; solo ACTIVE rutea; `clearingAccountIds` incluye INACTIVE; ambiguo = no rutea—, `resolveLandedCostClearingRoute`/`resolvePurchaseLineAccountId` —solo servicio—, `loadPostedPurchaseLineDebits`, `postedDebitRoutedToClearing`, `loadInvoiceClearingDebitsByItem`, `assertLandedCostClearingAccountUsable`). FCP/FRC de servicio → **Dr clearing**; PDE → **Cr clearing**; NC de servicio sin retorno → **Cr clearing** (sin `acctCode`: espeja el débito POSTED de la FCP origen, **C1**); devolución de compra: logística (`financialReversal=false`) → **no rutea**; la rama financiera del builder (no usada por el servicio) rutea a clearing por `acctCode`/determinación, sin fallback por asiento si no hay `acctCode`; **ND de compra no rutea**; **mercadería no rutea**; **C8:** preview de NC en borrador sin fallback por débito POSTED. **Histórico (C2):** PDE/NC leen la cuenta realmente debitada por la FCP POSTED (FCP histórica en gasto → PDE en gasto; tipo INACTIVE/clearing cambiado → débito real). Preview = apply (`expense.accountId` persistido); reversa espeja | `plan-importacion-f3.md` §20.3/§20.6; `ACCOUNTING_ENTRIES_GUIDE.md` §7.e.2 |
| T1212-4 | API maestro, validaciones y CSV | **RESUELTO**: `GET` list/findOne con `clearingAccountId` + `clearingAccount {id, code, name}`; `POST/PATCH` `clearingAccountId?: number | null` (`null` limpia; ausente no toca); **400**: distinta de `accountId`, existe/tenant/activa/no bloqueada/de detalle, naturaleza **ASSET/LIABILITY** (**C3/E5**), ambigüedad entre dos tipos ACTIVE con la misma cuenta de gasto y clearing distinto (o uno sin clearing). **CSV** sin cabecera nueva: conserva el clearing en el upsert; nuevos `null`; **no revalida ambigüedad (C6)** | `plan-importacion-f3.md` §20.4; `guia-parametrizacion-cuentas.md` §2.5 |
| T1212-5 | UI `/landed-cost-types` | **RESUELTO**: campo **«Cuenta de tránsito / clearing (opcional)»** (`landed-cost-type-clearing-account`), selector de cuentas, placeholder «Sin cuenta de tránsito (comportamiento actual)», «Quitar selección» → `null`, validación cruzada **misma cuenta** (`sameAsExpenseAccount`, bloquea guardar, `[error]`), reevaluación al cambiar `accountId`, payload siempre con la clave (`number`/`null`), ayuda (`landed-cost-type-clearing-hint`: FCP→clearing→PDE y NC/devoluciones); columna **«Cuenta de tránsito / clearing»** en el listado (`código — nombre` o «—») y banner actualizado | Karma focal **24/24 SUCCESS** (9 form + 15 listado; `fe-clearing-karma.log`); `plan-importacion-f3.md` §20.5; `07-compras.md` §9.6 |
| T1212-6 | F4 / project-expenses / anulación | **RESUELTO con límites**: F4 publica en `expenses[]` la cuenta **realmente acreditada** (clearing) para las líneas con clearing; `project-expenses` con `accountSource: 'JOURNAL'`; contrato, `notes` (6) e importes sin cambios. Preview = apply; reversa espeja clearing; anular FCP/NC con PDE aplicado sigue bloqueado. **C5 resuelto** (la FCP final de FRC hereda el débito de la línea de FRC por `baseLineId`). **Límites:** sin reporte de saldo de clearing (**C7/E17**), **devolución logística** no rutea (la rama financiera del builder no tiene fallback por asiento si no hay `acctCode`), **preview de NC en borrador** (C8), **ND no rutea**, CSV (C6), un clearing por tipo, sin provisión estimada, E1–E4/E6–E15 abiertos | `plan-compras-importacion-fase4.md` §10; `guia-parametrizacion-cuentas.md` §10 |
| T1212-7 | Evidencia, cierre y hashes | **Backend (árbol de trabajo; logs `%TEMP%\purchase-audit-fase2\be-clearing-*`):** unit **5 suites / 313 tests PASS** (`be-clearing-unit-final.log`): `landed-cost-clearing.util.spec.ts` (22 casos; incluye C5 por `baseLineId`), `purchases.journal-builder.spec.ts` (FCP/NC/devolución), `landed-cost-types.service.spec.ts` (maestro, validaciones, ambigüedad, CSV), `landed-costs.service.spec.ts` (8 casos T1212 de create/from-invoice) y `accounting-engine.service.spec.ts`. **E2E nuevo** `test/landed-cost-clearing.e2e-spec.ts` **8/8 PASS** (suite 116,164 s; `be-clearing-e2e-new-3.log`): contrato del maestro (GET/POST/PATCH/null), validaciones 400 (misma cuenta, inexistente/bloqueada/inactiva/agrupadora/naturaleza), ambigüedad entre tipos ACTIVE, FCP de gasto → Dr clearing · PDE DRAFT/APPLIED → Cr clearing · clearing neto 0 · cuenta de gasto sin movimiento · anular revierte (la reversa debita clearing), NC → Cr clearing, control sin clearing (Dr gasto/Cr gasto), histórico (FCP previa en gasto → PDE en gasto) y cambio posterior (quitar clearing/borrar tipo → el PDE acredita el débito real). **Regresiones E2E en serie:** **7 suites / 38 tests PASS** (508,764 s; `be-clearing-e2e-reg1.log`: `landed-cost-lot-serial` 7/7, `purchase-import-invoice-origin` 4/4, `purchase-import-report` 4/4, `landed-cost-types-csv` 5/5, `purchase-import-report-g2` 2/2, `landed-costs` 11/11, `landed-cost-preview` 5/5), y **3 suites / 30 tests PASS** (219,108 s; `be-clearing-e2e-reg2.log`: `purchase-flow`, `returns-and-credit-notes`, `service-credit-note-purchase`). **Gates BE:** `npm run build` **EXIT 0** (logs `be-clearing-gates-*`); `typecheck:all` **EXIT 0**; `lint:ci` **EXIT 0** y `eslint` focal **EXIT 0** (`be-clearing-gates-lint.log`); `audit:collection-caps` 0 (`produccionSinCota=0`, `visible=0`, `lookup=0`, `agregado=0`), `census:bulk` 282 sitios / 0 movibles, `census:inmemory` 107 → 109 sitios / 0 movibles, `audit:money` 0, `audit:non-null` 1093, `audit:explicit-any` 1, `audit:suppressions` 0 (`conRegla=35`), `audit:spec-clock` 0, `audit:branch-required` 0, `audit:single-engine` 0, `audit:fixtures` 0; `audit:derived-invariants` **VERDE** tras re-anclar `totalAllocated`/`totalExpenses` en `scripts/derived-invariants.declarations.json` (líneas 2053/2051; fichero restaurado a UTF-8, diff de 2 líneas) y re-ejecutado (OK — sin regresiones, diana=82 sinDeclarar=0). `prettier --check` de los 13 TS tocados **EXIT 0** (log `be-clearing-gates-*`; `schema.prisma` no lo formatea prettier).. · **cierre (root):** pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin); hashes backend **`1c543b0f`**, frontend **`d4a6fabf`**, raíz **`9c46e60`** | `AUDIT.md` **T1212**; `%TEMP%\purchase-audit-fase2\*clearing*` |

### 7.10 Cierre de T1213 (2026-12-21) — apertura/cierre paramétricos (E1/E2) y catálogo/cobertura de mapeos (E4)

| # | Tema | Estado tras T1213 | Evidencia |
|---|---|---|---|
| T1213-1 | Decisión y alcance | **IMPLEMENTADO**: E1/E2/E4 resueltos; en T1213 **no** se implementan E3/E9 (los implementa **T1214**, §7.11) ni **E6–E8/E10–E17**; provisión estimada y reporte de saldo de clearing pendientes. Sin schema, sin migración, sin cuentas ni permisos nuevos. `DEFAULT_MAPPINGS_BO` **91 → 96** (5 filas), `EntryType` **47 → 50** (3), 2 `documentType` nuevos, **20 documentos**, 41 entry types con fila | `plan-parametrizacion-contable.md`; `ACCOUNTING_ENTRIES_GUIDE.md` §7.f; `guia-parametrizacion-cuentas.md` §2.6–2.7 |
| T1213-2 | E1/E2 — resolución y modelo contable | **RESUELTO**: `src/common/parametric-account.util.ts` (`resolveParametricAccount`, `parametricLegacyCode`, `PARAMETRIC_LEGACY_CODES`): mapeo activo (cuenta `EQUITY` validada; inválida → 400, no cae al legado) → fallback legado `3.1.4.01.001`/`3.1.3.02.001/002` → 400 accionable (fila, código, «Configuración → Mapeos contables»). **E1** `createOpeningJournalEntry`: Dr Inventario / Cr `OPENING_BALANCE / INVENTORY_OPENING`; sin cuenta 400 (antes 409) y sin kardex ni asiento. **E2 apertura**: >0 Cr `RETAINED_EARNINGS`; <0 Dr `ACCUMULATED_LOSS` (si no, fallback `RETAINED_EARNINGS`); 0 sin pata; sin cuenta ≠0 → 400 (ya no omite la pata ni «no balancea»). **E2 cierre**: `YEAR_CLOSING / RETAINED_EARNINGS` siempre (también con resultado 0); `ACCUMULATED_LOSS` si pérdida; resto intacto | E2E `opening-closing-parametric.e2e-spec.ts`; unit `parametric-account.util.spec.ts`, `accounting-engine.service.spec.ts`, `fiscal-years.service.spec.ts`; `ACCOUNTING_ENTRIES_GUIDE.md` §7.f.2–7.f.3 |
| T1213-3 | E4 — catálogo y cobertura | **RESUELTO**: `document-entry-types.util.ts` derivado de `DEFAULT_MAPPINGS_BO` (no copia): etiquetas, `mappingOnly`, `defaultAccountCode`, `legacyFallbackCode`, `resolvedBy`; `GET /account-mappings/document-entry-types` → `{ documents[] }`. `GET /account-mappings/coverage` conserva `items`/`porRol` y suma `documentos[]` (7 estados), `resumenDocumentos` (`faltan` solo `mappingOnly` en FALTA/INACTIVO/INVALIDO), `faltantesDocumentos[]`, `maestros[]` (7 grupos activos, `count` + `take: 10`, nota y ejemplos; `conClearing`, `conReceivable`) y `resumenMaestros` | unit `document-entry-types.util.spec.ts`, `account-mappings-coverage.spec.ts`, `account-mappings.service.spec.ts`, controller spec; `guia-parametrizacion-cuentas.md` §2.7/§9 |
| T1213-4 | FE `/account-mappings` | **RESUELTO**: consume el catálogo (etiquetas backend preferidas); Ventas + `SALES_DEBIT_NOTE`; Compras + `PURCHASE_DEBIT_NOTE`; **General** con `FIXED_ASSET`, `LANDED_COST`, `BANK_STATEMENT`, `COMMISSION_ACCRUAL`, `OPENING_BALANCE`, `YEAR_CLOSING` + todo documento del catálogo fuera de Ventas/Compras/Inventario + mapeos viejos; **placeholders creables**; tarjeta **«Cobertura de parametrización»** solo lectura (`account-mappings-coverage`, `-count-total/-mapeados/-legado/-faltan/-requiere-mapeo`, `-missing-docs`, `-missing-<DOC>-<ROL>`, `-master-<clave>`, `-masters-summary`), en llamada aparte (no bloquea; `account-mappings-coverage-loading`; fallo/backend viejo → se oculta sin toast); refresco al crear | Karma focal FE; `account-mappings.component.spec.ts`; `account-mappings.service.spec.ts`; `03-contabilidad-e-impuestos.md` §2.4–2.5 |
| T1213-5 | Límites | **E3/E9 — resueltos en T1214 (§7.11)**; **E6–E8/E10–E17** (incluida E13), provisión estimada y reporte de saldo de clearing pendientes; cobertura solo lectura (artículos con almacén por defecto, solo activos, socios genéricos, ejemplos máx. 10); tenants existentes sin backfill (legado); un mapeo activo inválido no cae al legado; fallback de pérdida a `RETAINED_EARNINGS` | `guia-parametrizacion-cuentas.md` §10; `ACCOUNTING_ENTRIES_GUIDE.md` §7.f.6 |
| T1213-6 | Evidencia, cierre y hashes | **Medido en árbol (2026-12-21):** BE unit `parametric-account.util` 16/16, `fiscal-years.service` 45/45 (33+12), `accounting-engine.service` 174/174 (4 nuevos), cobertura/defaults/chart 33/33, cobertura E4 4 suites / 50/50; E2E `opening-closing-parametric` **15/15** (154,589 s); regresiones E2E **2 suites / 13/13** (96,695 s); smoke `erp_test`: 20 docs / 96 roles / `mappingOnly` 47 / 91 MAPEADO + 5 LEGADO + 0 FALTAN / maestros 29-28-1. FE: Karma focal **30/30**, `audit:ci` + `ng build` AOT verdes, bundle **158,6 / 2.338,3 kB** (techos 163 / 2.345; sin subir techo). **Cierre verificado (root):** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). Hashes backend **`c87ec3c2`**, frontend **`6acfd629`**, raíz **`437afde`** | `AUDIT.md` **T1213**; CHANGELOG BE **#122** / FE **#137**; `%TEMP%\purchase-audit-fase2\docs-t1213-*`, `be-opening-*`, `be-coverage-*`, `fe-mappings-*` |

### 7.11 Cierre de T1214 (2026-12-21, mismo cierre; solo backend) — validación de cuentas en maestros y asientos manuales (E3/E9)

| # | Tema | Estado tras T1214 | Evidencia |
|---|---|---|---|
| T1214-1 | Decisión y alcance | **IMPLEMENTADO (solo backend, CHANGELOG #123; sin FE)**: **E3/E9 resueltos**; **E13** (`tax-indicators` al guardar), **E6–E8, E10–E12, E14–E17**, provisión estimada y reporte de saldo de clearing **siguen pendientes**. **Sin schema, sin migración, sin cuentas ni permisos nuevos** (`erp_test` sigue en **138**) | `plan-parametrizacion-contable.md` **§7**; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.g**; `guia-parametrizacion-cuentas.md` **§2.8/§10** |
| T1214-2 | Validador central | **RESUELTO**: `src/common/account-usage-validation.util.ts` (**NUEVO**; `accountUsageProblem`, `assertUsableAccountingAccount`, `assertUsableAccountingAccounts` en lote con una consulta `findMany` por `in:`, dedupe y primera aparición): existe en el tenant, de detalle, activa, no bloqueada y —si se declara `expectedTypes`— de la naturaleza esperada. Opciones `contexto`, `expectedTypes`, `requireLeaf`, `allowInactive`, `allowBlocked`. **No valida moneda ni `requiresPartner`**; mocks con booleanos `undefined` = válidos. 400 accionable con maestro/campo o asiento/línea y motivo | `account-usage-validation.util.spec.ts` (19); `ACCOUNTING_ENTRIES_GUIDE.md` §7.g.2 |
| T1214-3 | Maestros (E3) | **RESUELTO**: `asset-categories` (`assetAccountId`→`ASSET`, `accumulatedDepreciationAccountId`→`ASSET`, `depreciationExpenseAccountId`→`EXPENSE\|COST`, `disposalGainAccountId`→`INCOME`, `disposalLossAccountId`→`EXPENSE\|COST`; edición solo campos presentes; obligatorias `null`→400; opcionales `null` limpia), `banks` (`createAccount`/`updateAccount`: `accountId` no-null → `ASSET\|LIABILITY`; `null`/`undefined` no valida), `withholding-taxes` (`accountId`→`LIABILITY`, `receivableAccountId`→`ASSET`; defaults intactos), `fixed-assets.create` (`dto.contraAccountId` no-null → solo usabilidad, **sin restringir naturaleza**; antes de la transacción) | unit focal: `account-usage-validation.util.spec.ts` 19 + `asset-categories.service.spec.ts` 20 (2 suites / 39), `banks.service.spec.ts` 22, `withholding-taxes.service.spec.ts` 21, `fixed-assets.service.spec.ts` 13; `guia-parametrizacion-cuentas.md` §2.8 |
| T1214-4 | Asientos (E9) | **RESUELTO**: `persistManualJournalEntry` valida en lote todas las líneas (`accountId`) y contra-cuentas no-null, **también DRAFT**, sin `expectedTypes`; mensaje «El asiento manual <código>, línea N» / «(contra-cuenta)». `POST/PATCH /journal-entries` valida igual (el API de asientos manuales no pasa por el motor), con cuentas principales primero y contra-cuentas después (nombra la línea donde se escribió la cuenta). Un extracto bancario con cuenta inactiva → **400** y sigue en `DRAFT` | unit: `accounting-engine.service.spec.ts` 181 (incluye 7 T1214), `journal-entries.service.spec.ts` 42; E2E `test/account-master-validation.e2e-spec.ts` **11/11 PASS** (62,88 s; `be-validations-e2e-new-2.log`); **regresiones E2E 7 suites / 21/21 PASS** (396,862 s; `be-validations-e2e-reg-1.log`) |
| T1214-5 | Límites | **Moneda y `requiresPartner`** fuera del validador (la moneda sigue en `validateAccountCurrencies`/determinación); **E13** no entra; **E6–E8, E10–E12, E14–E17**, provisión y reporte de clearing siguen pendientes; sin backfill de maestros existentes (se valida al crear/editar y al postear); `ensureDefaultForTenant` no revalida; mapeos con aviso T803; naturalezas conservadoras (`banks` admite `LIABILITY`; `contraAccountId` y asientos manuales sin restricción de naturaleza); sin schema/migración/cuentas/permisos/FE | `ACCOUNTING_ENTRIES_GUIDE.md` §7.g.6; `guia-parametrizacion-cuentas.md` §10 |
| T1214-6 | Evidencia, cierre y hashes | **Medido (2026-12-21):** unit focal validator 19 + asset-categories 20 (2 suites / 39), banks 22, withholding 21, fixed-assets 13, journal-entries 42 (34 + 8 T1214), accounting-engine 181 (174 + 7 T1214); callers del motor 237 en 8 suites; E2E `account-master-validation` **11/11** (62,88 s); regresiones E2E **7 suites / 21/21** (396,862 s). **Gates BE (verdes):** `build` 0; `typecheck:all` 0; `lint:ci` 0/0; `money` 0; `non-null` 0; `explicit-any` 0; `collection-caps` 0; `census:inmemory` 0 movibles (107→109); `census:bulk` 0 movibles; `spec-clock` 0; `branch-required` 0; `single-engine` 0; `fixtures` 0; `suppressions` 0; `derived-invariants` VERDE (diana 83, `sinDeclarar` 0). **Cierre verificado (root):** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). Hashes backend **`c87ec3c2`** (#122 T1213 + #123 T1214), frontend **`6acfd629`** (#137), raíz **`437afde`** | `AUDIT.md` **T1214**; CHANGELOG backend **#123**; `%TEMP%\purchase-audit-fase2\be-validations-*` |

### 7.12 Cierre de T1215 (2026-12-21; backend + frontend) — informe de saldo de tránsito/clearing (C7/E17) y hardening P2 (E6–E8, E10–E16)

| # | Tema | Estado tras T1215 | Evidencia |
|---|---|---|---|
| T1215-1 | Decisión y alcance | **IMPLEMENTADO**: **C7/E17** (informe de saldo de clearing, backend + pantalla + CSV) y **E6–E8/E10–E16** (hardening P2). **Provisión estimada: NO implementada** (decisión pendiente del usuario; diseño propuesto en `plan-parametrizacion-contable.md` **§9**). **Sin schema, sin migración, sin cuentas ni permisos nuevos** (`erp_test` sigue en **138**); unión `EntryType` **51 → 50** (retiro de `ICE_EXPENSE`; se corrige el conteo de T1213: era 48 → 51, no 47 → 50), `EXPECTED_ACCOUNT_TYPES` 35 → 34, `DEFAULT_MAPPINGS_BO` 96 filas sin cambios. Backend CHANGELOG **#124**; frontend **#138** (solo el informe; E6–E16 sin FE) | `plan-parametrizacion-contable.md` **§8–§9**; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.h**; `guia-parametrizacion-cuentas.md` **§2.9/§9/§10** |
| T1215-2 | Informe de clearing — backend (C7/E17) | **RESUELTO**: `GET /reports/landed-cost-clearing` (controller `reports`, JWT + `reports:view`); DTO `LandedCostClearingReportFiltersDto` con `from`/`to` (días tenant `@IsTenantDay`, filtran por **`journalEntry.postingDate`**), `branchId` (`journalEntry.branchId`), `clearingAccountId` (cuenta explícita validada del tenant; 400 si no existe), `projectId` (`line.projectId`); todos acotan saldo inicial + período + movimientos + `sourceTotals`. Cuentas candidatas = `LandedCostType.clearingAccountId` de **todos los estados**; sin candidatas → **200** con `accounts: []`, `movements: []` y `notes` propias (no 404). Solo líneas de **asientos reportables** (`reportableJournalEntryWhere()`: `POSTED`, sin `REVERSAL`/`SALE_CANCELLATION`/`PURCHASE_CANCELLATION`; incluye manuales con `sourceDocumentType=null`). `openingBalance` = Σ(débito−crédito) de reportables con `postingDate < from` (0 sin `from`); `periodDebit`/`periodCredit` del rango; `closingBalance = opening + débitos − créditos` (Decimal, 2 decimales en la frontera). Estado por signo: `PENDIENTE` (>0), `SOBREAPLICADO` (<0), `CUADRADO` (≈0). Clasificación por lado y `sourceDocumentType`: débitos `PURCHASE_INVOICE`→`fcpDebit`/`FCP`, `PURCHASE_RESERVE_INVOICE`→`frcDebit`/`FRC`, resto→`otherDebit`/`OTRO`; créditos `LANDED_COST`→`pdeCredit`/`PDE`, `PURCHASE_CREDIT_NOTE`→`ncCredit`/`NC`, `PURCHASE_RETURN`→`returnCredit`/`DEVOLUCION`, resto→`otherCredit`/`OTRO` (cruces → `other*`; identidades `periodDebit = fcp+frc+other`, `periodCredit = pde+nc+return+other`). `sourceDocumentCode` en lote: `PurchaseInvoice`, `PurchaseReserveInvoice`, `LandedCost`, `PurchaseCreditNote`, `PurchaseReturn`; otros → `null`. `movements[]` con `date` (día tenant de `postingDate`), `entryCode`, `sourceDocumentType/Id/Code`, `description`, `lineNum`, `debit`, `credit`, `balance` (saldo corrido por cuenta desde su `openingBalance`), `category`, `accountId`, `branchId`, `projectId`, `projectCode`; orden `postingDate asc, journalEntryId asc, lineNum asc` (desempate `id asc`); **cap `MOVEMENTS_LIMIT = 2000`** (`summary.truncated`; `summary.movements` y `accounts[].movementCount` = total real; agregados por `groupBy`). `summary` con `accounts`, `openingBalance`, `periodDebit`, `periodCredit`, `closingBalance`, `pendingBalance` (Σ closing>0), `overAppliedBalance` (Σ \|closing<0\|), `pendingAccounts`/`balancedAccounts`/`overAppliedAccounts`, `movements`, `truncated`. `notes`: 7 fijas + dinámicas (truncado; tope `CLEARING_TYPES_LIMIT=5000`; cuenta explícita sin tipos); vacío con 3 notas propias. **400**: `from`/`to` inválidos o día inexistente (`@IsTenantDay`), enteros <1 del DTO, `clearingAccountId` ajeno/inexistente («La cuenta de tránsito/clearing solicitada (clearingAccountId=…) no existe en este tenant.»). **Solo lectura**, no crea asientos | `src/reports/landed-cost-clearing-report.service.ts` (+ `.spec.ts`), `src/reports/dto/landed-cost-clearing-report.dto.ts`, `src/reports/reports.controller.ts` (`@Get('landed-cost-clearing')`), `src/reports/reports.module.ts`; `test/landed-cost-clearing-report.e2e-spec.ts`; unit **9/9 PASS** (9,513 s; `be-clearing-report-unit-4.log`); E2E **6/6 PASS** (suite 86,891 s; jest 90,716 s; `be-clearing-report-e2e-4.log`); regresiones E2E **2 suites / 12** (226,979 s; `be-clearing-report-e2e-regression-1.log`); `derived-invariants` VERDE con `pendingBalance`/`pendingAccounts` declarados (diana 85, `sinDeclarar=0`); `build`/`typecheck:all`/auditorías verdes (`branch-required` tras `branchId: entry.branchId`) |
| T1215-3 | Informe de clearing — pantalla y CSV | **RESUELTO**: tarjeta en el hub **Informes → Reportes** `report-card-landed-cost-clearing` («Saldos de tránsito / clearing» / «Costos de importación pendientes de capitalizar», icono `sync`) y ruta lazy `/reports/landed-cost-clearing` (`LandedCostClearingReportComponent`, standalone, `OnPush`); `ReportsService.getLandedCostClearingReport(filters)` (`GET <api>/reports/landed-cost-clearing`; solo filtros definidos/no vacíos). H1 `clearing-report-title`; ayuda `clearing-report-help`; filtros **Desde** (`-from`), **Hasta** (`-to`), **Sucursal** (`-branch`, «Todas las sucursales»), **Consultar/Actualizar** (`-run`), **Limpiar** (`-clear`), **Exportar CSV** (`-export-csv`); carga al iniciar sin filtros (todo el histórico); `from > to` → toast «La fecha desde no puede ser posterior a la hasta» y no consulta; sin selector de cuenta/proyecto en la UI. Resumen: tarjetas `-card-opening`, `-card-debit`, `-card-credit`, `-card-closing` (= `pendingBalance`), meta `-summary-meta` (`-counts` [Cuentas/Pendientes/Cuadradas/Sobre-aplicadas/Sobre-aplicación a revisar: también `overAppliedAccounts`/`overAppliedBalance`], `-movement-count`, `-net-balance`, `-generated-at`) y aviso `-truncated`. Tabla de cuentas `-accounts-table` (filas `-account-row-<accountId>`): Código, Cuenta, Tipos de gasto (con «(inactivo)» o «—»), Saldo inicial, Débitos (subtexto FCP/FRC/Otros), Créditos (subtexto PDE/NC/Devolución/Otros), Saldo final, Estado (badge con texto: **Pendiente**/**Cuadrado**/**Sobre-aplicado**; `-status-<accountId>`) y Movimientos (sin pie de totales: los totales del período están en el resumen y el CSV). Tabla de movimientos `-movements-table` (filas `-movement-row-<journalEntryId>-<lineNum>`): Fecha contable, Asiento, Documento (chip de categoría + código o tipo + subtexto tipo `#id`), Descripción, Cuenta, Proyecto, Débito, Crédito, Saldo corrido; vacío `-movements-empty`. Estados: `-loading`, `-error` + `-retry`, vacío `-empty` con CTA `-config-cta` («Configurar cuenta de tránsito/clearing») → `/landed-cost-types`; notas `-notes`. **CSV** cliente (`downloadCsv`, BOM UTF-8, `;`; `saldos-clearing-<from\|inicio>-<to\|hoy>.csv`): 3 líneas de cabecera + bloques Cuentas (con desglose por fuente), Movimientos y Notas (sin bloque Resumen); habilitado solo con informe y cuentas. Sin cambio de sidebar ni de permisos | `src/app/pages/reports/landed-cost-clearing-report/` (`.ts/.html/.scss/.spec.ts`), `reports.routes.ts`, `reports-menu.component.ts` (+ `.spec.ts`), `reports.service.ts`; Karma focal `src/app/pages/reports/**/*.spec.ts` **111/111 SUCCESS** (17 nuevos del informe: 14 componente + 3 servicio; 3 del hub; `%TEMP%\fe-clearing-report-karma.log`), `tsc`/`eslint`/`prettier`/`audit:ci` verdes, `ng build` AOT OK; bundle **158,6 / 2344,9 kB** (techos 163 / 2345; sin subir techo; chunk nuevo 6,64 kB gz) |
| T1215-4 | Hardening A (E6/E7/E8/E15/E16) | **RESUELTO**: **E6** `inventory.journal-builder.ts:394-406` — capturada del ajuste contra `INVENTORY_OFFSET` (INCREASE: COST/EXPENSE/INCOME/EQUITY) o `INVENTORY_OFFSET_EXIT` (DECREASE: COST/EXPENSE); moneda `adjustment.currency`; incompatible ⇒ fallback; moneda ⇒ 400. **E7** `inventory.journal-builder.ts:54-81, 710-745` — `kitAcctCode`/`component.acctCode` contra `INVENTORY` (ASSET) y moneda `order.currency`; incompatible ⇒ fallback; moneda ⇒ **400 (implementada)**. **E8** `accounting-account-types.ts:74-75`, `stock-revaluation.journal-builder.ts:71-104, 139-166`, `stock-revaluations.service.ts:387-420, 748-772` — `STOCK_REVALUATION_INCREASE` INCOME / `STOCK_REVALUATION_DECREASE` EXPENSE\|COST (nuevos en `EXPECTED_ACCOUNT_TYPES`); capturada + moneda `doc.currency`; incompatible ⇒ fallback; moneda ⇒ 400; la línea guarda la cuenta efectiva y la otra pata va `null`. **E15** `ICE_EXPENSE` retirado de `accounting-entry-types.ts`, `accounting-account-types.ts` y `document-entry-types.util.ts` (etiqueta muerta); `ICE_PAYABLE` (LIABILITY) sigue; sin mapeo/migración; unión `EntryType` **51 → 50**, `EXPECTED_ACCOUNT_TYPES` 35 → 34. **E16** docstrings: `landed-costs.service.ts:4300-4312` (mapeo exacto `LANDED_COST/PURCHASES`, sin respaldo genérico desde T248) y `accounting-settings.util.ts:5-33` (mapeo del signo → Ajustes legacy → histórico); sin cambio de comportamiento | unit nuevos `src/common/accounting/inventory.journal-builder.spec.ts`, `src/common/accounting/stock-revaluation.journal-builder.spec.ts`; `src/stock-revaluations/stock-revaluations.service.spec.ts`; `src/common/accounting-account-types.spec.ts`; unit focal **5 suites / 64 tests PASS** (11,538 s; `be-hardening1-unit-focused-2.log`) + contabilidad **13 suites / 135** (14,99 s; `be-hardening1-unit-accounting-all-1.log`); `build`/`typecheck:all`/auditorías verdes; E2E focal **5 suites / 56 tests PASS** (402,199 s; `be-hardening1-e2e-focal-1.log`) |
| T1215-5 | Hardening B (E10–E14) | **RESUELTO**: **E10** `bank-statements.service.ts:46, 54, 265-279, 377-390, 489-565` — cuentas capturadas validadas al crear/editar el extracto; al postear: banco `ASSET\|LIABILITY`, contrapartidas libres, ITF `EXPENSE` con `findMappingAccountId` (mapeo activo); sin mapeo activo → 400 «Línea N: cargo ITF sin cuenta asignada. No hay un mapeo activo BANK_STATEMENT / FINANCIAL_TRANSACTION_TAX con cuenta contable. Configúrelo en Configuración → Mapeos contables o asigne la cuenta en la línea.»; el extracto queda en `DRAFT`. **E11** `bank-reconciliation.service.ts:1348-1365` — `assertUsableAccountingAccounts` antes de persistir, también DRAFT; contexto «La línea N del ajuste de conciliación #<id> (campo accountId)»; naturaleza libre. **E12** `incoming-payments.service.ts:1354, 1467, 1970, 2428` y `outgoing-payments.service.ts:1408, 1489, 1997, 2427` — `accountId` legacy y `accountLines` con el validador central (tenant/hoja/activa/no bloqueada; naturaleza libre) en alta y edición (también rama de solo cabecera); contextos «El cobro/pago a cuenta (campo accountId)», «La línea N del cobro/pago a cuenta (campo accountId)», «El cobro/pago a cuenta #<id> (campo accountId)». **E13** `tax-indicators.service.ts:51-54, 106-120, 261-270, 316-335` — `salesAccountId` → `TAX_OUTPUT` (LIABILITY), `purchaseAccountId` → `TAX_INPUT ?? ['ASSET']` (ASSET); create valida cuentas efectivas (DTO o precargadas del mapeo), update las presentes no-null; `null` limpia sin validar; exentos sin cuentas no se validan; update sin cuentas no revalida; contexto «El indicador de impuesto «CÓDIGO» (campo …)». **E14** `exchange-difference-accounts.util.ts:38-41, 130-180` — valida las cuentas resueltas (mapeo del signo → Ajustes legacy → histórico → `null`, sin cambiar precedencia): ganancia `EXCHANGE_GAIN` → INCOME; pérdida `EXCHANGE_LOSS` → EXPENSE\|COST; histórico `EXCHANGE_DIFFERENCE` → INCOME\|EXPENSE; contexto con el origen; dedupe por cuenta+expectativa. **Límites:** moneda fuera del validador central en E10–E14; E13 con fallback ASSET y sin backfill; E10–E12 sin backfill de documentos | unit/specs focales de los dominios + E2E focales (`bank-statements`, `bank-reconciliation`, `incoming/outgoing-payments`, `tax-indicators`, `exchange-rate-adjustments`); unit focal **6 suites / 229 tests PASS** (12,784 s; `be-hardening2-unit-focal-2.log`: bank-statements 44, bank-reconciliation 53, tax-indicators 29, exchange-rate-adjustments 28, incoming-payments 36, outgoing-payments 39) y módulos **17 suites / 313** (21,072 s; `be-hardening2-unit-modules-full-1.log`); `build`/`typecheck:all`/`lint:ci` 0/0 + `exchange-difference-accounts.util.spec.ts` 10/10 (8,219 s; `be-hardening2-unit-fxutil-1.log`); E2E focal **6 suites / 42 tests PASS** (471,069 s; `be-hardening2-e2e-focal-1.log`: exchange-rate-adjustments, bank-reconciliation, bank-statements, incoming-payments, exchange-rate-remediation, tax-indicator-resolution) |
| T1215-6 | Límites | **Provisión estimada: NO implementada** (decisión del usuario; diseño en `plan-parametrizacion-contable.md` §9). Siguen como límites declarados: C6 (CSV no revalida ambigüedad), C8 (preview NC en borrador), ND de compra no rutea, devolución logística no rutea, G2 automática, estándar/moving-average. Informe: solo descubre cuentas configuradas (si se quitó el clearing de todos → `clearingAccountId`), cap 2000 solo en la lista, moneda base, sin selector de cuenta/proyecto en UI ni enlace al asiento, sin aviso nuevo en el detalle del PDE. E6–E8: naturaleza incompatible ⇒ fallback; moneda ⇒ 400. E13: sin `TAX_INPUT` declarado (fallback ASSET), exentos sin cuentas no se validan, sin backfill | `ACCOUNTING_ENTRIES_GUIDE.md` §7.h.7; `guia-parametrizacion-cuentas.md` §10 |
| T1215-7 | Evidencia, cierre y hashes | **Medido en árbol (2026-12-21):** backend informe: unit **9/9** (9,513 s), E2E **6/6** (86,891 s), regresiones **2 suites / 12** (226,979 s), derived diana 85; hardening A: **5 suites / 64** + contabilidad **13 / 135**; hardening B: **6 suites / 229** + módulos **17 / 313**; gates verdes (incl. `branch-required` tras `branchId: entry.branchId`); E2E focal hardening A **5 suites / 56** y B **6 suites / 42**. Frontend: Karma **111/111**, bundle **158,6 / 2344,9 kB** (techos 163 / 2345; sin subir techo). **Cierre verificado (root):** pre-push BE **431 suites / 6.059 tests PASS** (165,65 s; `root-be-push-t1215.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.685 SUCCESS** y bundle **158,6 / 2.344,9 kB** (techos 163 / 2345; `root-fe-push-t1215.log`; sin subir techo; `smoke:routes` y `smoke:routes:ids` verdes); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: `GET /reports/landed-cost-clearing` 200 vacío (0 cuentas/0 movimientos, 3 notas; UAT no tiene tipos de gasto de importación), `from` inválido → 400 y `clearingAccountId` ajeno → 400, catálogo 20/96, cobertura 89 MAPEADO + 5 LEGADO + 2 FALTAN; API :3000 pid 18120 y FE :4200 pid 28120 sanos; sin mutar datos; on-prem demo **b.38** (:4300, 557 s; `SaleInvoice=1`; migración 138/138; informe 200 vacío con 3 notas, catálogo 20/96, cobertura 91 MAPEADO + 5 LEGADO + 0 FALTAN, F4 `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.39** (:8443, 192 s; `SaleInvoice=2`; migración 138/138; health 200; sin smoke autenticado: credenciales por defecto no válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1215.log`); BE `52c8a886` (impl. `30ebcf3f`; origin = deploy), FE `68174e43` (impl. `8d75addd`; origin). Hashes backend **`52c8a886`** (#124), frontend **`68174e43`** (#138), raíz **`8d3d7fc`** | `AUDIT.md` **T1215**; CHANGELOG backend **#124** y frontend **#138**; `%TEMP%\purchase-audit-fase2\*t1215*`, `be-clearing-report-*`, `be-hardening1-*`, `be-hardening2-*`, `%TEMP%\fe-clearing-report-*` |

### 7.13 Cierre de T1216 (2026-12-21; backend + frontend) — provisión estimada de costos de importación: captura en la FRC, PDE estimado/final, anulación y reporte de provisiones

| # | Tema | Estado tras T1216 | Evidencia |
|---|---|---|---|
| T1216-1 | Decisión y alcance | **IMPLEMENTADO (primera versión aprobada, 2026-12-21)**: la propuesta de T1215 (§9 del plan) se aprueba y se implementa como **provisión estimada de costos de importación**: captura del estimado en la **Recepción de Compra (FRC)** antes de confirmar (`estimatedCosts`), **devengo atómico** al confirmar (PDE estimado `isEstimate=true`/`status=APPLIED`, asiento **Dr Inventario/COGS · Cr Provisión**), **PDE final** que anula el estimado y aplica el costo real (`estimateId`), **anulación manual** del estimado por el endpoint existente y **reporte de provisiones** (`GET /reports/landed-cost-provisions` + sección en `/reports/landed-cost-clearing`). **Sin `varianceAccountId`** (diferencia real−estimado vía Inventario/COGS), **sin plantillas/PO**, **sin FCP directa estimada**, **sin IVA estimado**, **sin G2 automática**. **Sin cuentas fijas, `EntryType`, mapeos ni permisos nuevos** (`accrualAccountId` opt-in por tipo); migración aditiva `20261221180000_t1216_estimated_landed_costs` (`erp_db` y `erp_test` en **139**; UAT/on-prem pendientes root). Backend CHANGELOG **#125**; frontend **#139** | `plan-parametrizacion-contable.md` **§9–§10**; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.i**; `guia-parametrizacion-cuentas.md` **§2.10/§9/§10**; `07-compras.md` **§9.7** |
| T1216-2 | Schema y migración | **RESUELTO**: `LandedCostType.accrualAccountId Int?` (+ relación `accrualAccount` `ON DELETE SET NULL`, índice `(tenantId, accrualAccountId)`); `LandedCost.isEstimate Boolean @default(false)` + `estimateId Int?` + índice `(tenantId, isEstimate, status)`; modelo `PurchaseReceiptEstimatedCost` (`tenantId`, `purchaseReceiptId` Cascade, `lineNum`, `expenseTypeId` Restrict, `description?`, `amount Decimal(14,2)`, `amountBase Decimal(14,2)`, `currency VarChar(3)`, `exchangeRate Decimal(18,6)` default 1, `allocationMethod` default `ROW_TOTAL`, `createdAt`; índices `(tenantId, purchaseReceiptId)`, `(tenantId, expenseTypeId)`; inversas en `PurchaseReceipt.estimatedCosts`/`LandedCostType.estimatedReceiptCosts`). Migración **`20261221180000_t1216_estimated_landed_costs`** aditiva e idempotente (`IF NOT EXISTS` + guardas `pg_constraint`), **sin datos iniciales/default/seed/backfill**. Aplicada a `erp_db` y `erp_test` (**139**); UAT `erp_uat2`/on-prem pendientes root | `prisma/schema.prisma`; `prisma/migrations/20261221180000_t1216_estimated_landed_costs/migration.sql`; `t1216-migrate-diff.sql` |
| T1216-3 | Configuración: cuenta de provisión por tipo (`accrualAccountId`) | **RESUELTO**: `POST/PATCH /landed-cost-types` aceptan `accrualAccountId?: number \| null` (`number` = cuenta; `null` limpia; ausente no toca); `GET/findOne/create/update` publican `accrualAccountId` + `accrualAccount {id, code, name}`. Validación **400 accionable** (`_assertAccrualAccount`/`_assertClearingAccount`): existe en el tenant, **activa**, **no bloqueada**, **de detalle**, naturaleza **`LIABILITY`**, **distinta** de `accountId` y de `clearingAccountId` (se revalidan las relaciones cruzadas si cambia cualquiera). Mensajes: «La cuenta de provisión de costos estimados no puede ser la misma que la cuenta de gasto / de tránsito/clearing del tipo…», «…debe ser una cuenta de pasivo (LIABILITY)…», y los de cuenta no usable con contexto «de provisión de costos estimados». `null` = opt-out (sin default/seed/backfill). **CSV** sin columna nueva: conserva la provisión existente y los códigos nuevos nacen `null`; no revalida ambigüedad (C6). **UI** `/landed-cost-types`: campo «Cuenta de provisión de costos estimados (opcional)» (`landed-cost-type-accrual-account`, selector solo `LIABILITY` activas, placeholder «Sin cuenta de provisión (no disponible para costos estimados)», ayuda `landed-cost-type-accrual-hint`, validación cruzada `sameAsExpenseAccount`/`sameAsClearingAccount`, payload siempre con la clave) y columna en el listado | `src/landed-costs/dto/create-landed-cost-type.dto.ts`; `src/landed-costs/landed-cost-types.service.ts`; `landed-cost-types-form.component.*`; `landed-cost-types.component.*`; Karma `landed-cost-types` **33/33** |
| T1216-4 | Captura en la recepción (FRC) y devengo atómico | **RESUELTO**: `SapPurchaseHeaderCreateFieldsDto` (los 5 endpoints de alta: manual, from-order, from-multi-order, from-multi-quotation, from-multi-reserve-invoice) acepta `estimatedCosts[]` (`lineNum?`, `expenseTypeId`, `description?` ≤500, `amount` > 0 mín. 0.01 en moneda del documento, `allocationMethod?`; `@ArrayMaxSize(50)`). `resolveReceiptEstimatedCosts`/`normalizeReceiptEstimatedCosts`/`persistReceiptEstimatedCosts` (`purchase-receipt-estimated-costs.helper.ts`): valida **antes** de crear efectos (tipo existente del tenant, ACTIVE, con `accrualAccountId`; importe > 0; método válido; ≤50; `amountBase = roundMoney(toBaseCurrency(amount, rate))`; `currency`/`exchangeRate` de la recepción) y persiste con `createMany`; 400 exacto si falta cuenta: «El tipo de gasto <code> — <name> no tiene cuenta de provisión de costos estimados configurada; configúrela en Tipos de gasto de importación o quite el costo estimado.». **Atómico**: un 400 o un fallo del devengo revierte todo (sin recepción, stock, asiento, PDE ni línea). `confirmWithinTx` (tras CLOSED y el asiento de recepción) llama a `LandedCostsService.createAndApplyEstimateFromReceipt(tx, {receiptId, tenantId, userId})` en la **misma tx**; los caminos que nacen CLOSED lo llaman en su tx. El método lee las filas, revalida tipo/cuenta dentro de la tx (defensa), exige recepción no anulada con líneas y almacén, `branchId` con `resolveDocumentBranchId`, **un solo estimado vigente por recepción**, crea el `LandedCost` (`isEstimate=true`, `status=DRAFT`, serie LANDED_COST, `date`/`postingDate` de la recepción, `purchaseReceiptId`, `purchaseInvoiceId=null`, `supplierId`, `warehouseId`, `branchId`, `currency`, `exchangeRate`), gastos con `expense.accountId = accrualAccountId`, ítems con `buildCostLines`/`purchaseReceiptItemId`, `linkDocuments` + `AuditLog CREATE` y aplica con `applyWithinTx` en la misma tx → **`APPLIED`**, asiento **Dr Inventario + Dr COGS / Cr Provisión**, stock/kardex/`totalCost` con el estimado. `GET :id` devuelve `estimatedCosts[]` orden `lineNum,id` con `expenseType {id, code, name, accrualAccountId}`; el PATCH no lo acepta/envía | `src/purchase-receipts/dto/purchase-receipt-estimated-cost.dto.ts`; `purchase-receipt-estimated-costs.helper.ts` (+ `.spec.ts`); `purchase-receipts.service.ts` (`:304-354`, `:2471-2490`, `:3002`, `:5155`, `:6019`, `:6774`); `landed-costs.service.ts:1107-1378`; `purchase-receipts.module.ts`; E2E `purchase-receipt-estimated-costs` **8/8** (suite 92,111 s; jest 94,822 s; `be-t1216-receipt-e2e-2.log`; 1.ª corrida 7/7 —230,689 s— ampliada con from-order/from-multi-order); unit receipt **3 suites / 25** |
| T1216-5 | PDE final, `estimateId`, anulación y F4 | **RESUELTO**: `apply()`/`cancel()` conservan firma y envuelven `applyWithinTx`/`cancelWithinTx` (que usan solo el `tx` recibido y `lockDocument(tx,'lc',id)`). En `applyWithinTx`, si `!doc.isEstimate && purchaseReceiptId != null`, **antes de leer la recepción/costo de entrada**: busca el estimado vigente (`isEstimate=true, status=APPLIED`, `id desc`); si existe y es otro, `cancelWithinTx(tx, estimate.id, userId, tenantId, 'Reemplazado por el PDE final ' + doc.code, formatTenantDateOnly(doc.postingDate ?? doc.date, tz))` → estimado `CANCELLED`, revierte devengo/valoración; actualiza `estimateId = estimate.id` en el final; luego sigue el apply real (Dr Inv + Dr COGS / Cr clearing o gasto). Rollback total si falla (el estimado sigue APPLIED); `estimateId` se escribe recién al aplicar (borrador `null`). Anulación manual: `POST /landed-costs/:id/cancel` con motivo obligatorio sobre el estimado `APPLIED` → revierte asiento/valoración, `CANCELLED`. Guardas existentes intactas: anular recepción con estimado APPLIED sigue bloqueado (`findAppliedLandedCostForReceipt`). **F4**: `isEstimate:false` en el `baseWhere` común (`purchase-import-report.service.ts:388-395`) → estimados fuera de aplicados e ignorados; nota 1 actualizada | `landed-costs.service.ts:2389-2464, 3319-3355`; `purchase-import-report.service.ts`; E2E `landed-cost-estimates` **7/7** (suite 124,062 s; jest 125,351 s; `be-t1216-core-e2e-2.log`); regresión focal `landed-costs` + `purchase-import-report` **2 suites / 15** (`be-t1216-core-regression-1.log`) |
| T1216-6 | Reporte de provisiones y pantalla | **RESUELTO**: `GET /reports/landed-cost-provisions` (controller `reports`; JWT + `reports:view`; solo lectura). DTO `LandedCostProvisionsReportFiltersDto`: `from?`/`to?` (`@IsTenantDay`, días del tenant, vacío = sin filtro; filtran por **`LandedCost.postingDate`** con `tenantDateRange`), `branchId?`, `expenseTypeId?` (acota el universo a estimados con línea de ese tipo y limita las líneas publicadas), `projectId?`; enteros ≥1 → 400. Universo `LandedCost {tenantId, isEstimate:true, status:APPLIED}` + filtros; **lectura completa sin `take`** (`collection-caps-ok`; sin paginación); anulados/reemplazados y PDE reales fuera. Respuesta `{filters{from,to,branchId,expenseTypeId,projectId}, generatedAt, summary{estimates,receipts,pendingAmountBase}, byType[], provisions[], notes[]}`; `pendingAmountBase` = Σ `amountBase` de líneas publicadas (diana `derived-invariants` **86**, `sinDeclarar=0`); `byType` por tipo con cuenta de provisión y `estimates` distintos; `provisions[]` con `landedCostId, code, date, postingDate, receiptId/Code/Date, projectId/Code, branchId, supplierId/Name, currency, exchangeRate, totalBase, lines[]` (`expenseTypeId/Code/Name, description, amount, amountBase, allocationMethod, accrualAccountId/Code/Name` — cuenta **real que acreditó el asiento** `expense.accountId`, no la configuración actual); orden `postingDate desc, code desc, id desc`, líneas `lineNum asc, id asc`; 4 notas fijas + nota de vacío «No hay provisiones de costos estimados pendientes en el filtro.»; vacío 200 con listas vacías y resumen 0. **Pantalla** en `/reports/landed-cost-clearing` (sin ruta nueva), mismos filtros `from`/`to`/`branch`: sección `clearing-report-provisions` («Provisiones de costos estimados»), carga/error/reintento propios (`-provisions-loading`, `-error`, `-retry`), tarjetas `-provisions-count` («PDE estimados vigentes») y `-provisions-total` («Total pendiente (Bs)»), tabla `-provisions-table` (filas `clearing-report-provision-row-<landedCostId>`: PDE estimado, Recepción, Fecha, Proyecto, Tipo(s) de gasto, Importe base (Bs), Cuenta de provisión), vacío `-provisions-empty`, notas `-provisions-notes`; sin `expenseTypeId`/`projectId` en UI; sin CSV de provisiones | `src/reports/landed-cost-provisions-report.service.ts` (+ `.spec.ts`), `src/reports/dto/landed-cost-provisions-report.dto.ts`, `reports.controller.ts:430-446`, `reports.module.ts`; `scripts/derived-invariants.declarations.json` (`pendingAmountBase`), baseline diana **86**; FE `landed-cost-clearing-report.component.*`, `reports.service.ts`; Karma reports **120/120** |
| T1216-7 | UI de recepción y PDE | **RESUELTO**: recepción `purchase-receipts-form` con sección «Costos estimados de importación» (`receipt-estimated-costs`, ayuda `-hint`, filas `-row-<i>`, tipo `-type-<i>` [solo tipos ACTIVE con `accrualAccountId`, precarga método del tipo], descripción `-description-<i>`, importe `-amount-<i>`, método `-method-<i>`, quitar `-remove-<i>`, agregar `-add`, total `-total`, vacío `-empty` + `-config-link` → `/landed-cost-types`, solo lectura `-readonly`); los 5 caminos de creación envían la misma forma (`buildEstimatedCostsPayload`), el PATCH no; validaciones de fila (tipo obligatorio, importe > 0, descripción ≤ 500). PDE `landed-costs`: estado/chip **«Estimado»** (o «Estimado anulado») aunque `status=APPLIED`; banner «Estimado devengado: Dr Inventario / Cr Provisión. Se regulariza al aplicar el PDE final con los costos reales…»; acción **Anular** con motivo obligatorio y confirmación/toast propios; aviso `landed-cost-replaces-estimate` «Reemplaza al PDE estimado #<id>» cuando el final tiene `estimateId`; el estimado APPLIED no es editable. Fix AOT `TS2739`: se reemplazó `[formControl]="row.get(...)"` por `estimatedControl(i, campo)` tipado | `purchase-receipts-form.component.*`, `purchase-receipts-form-estimated-costs.spec.ts`, `landed-costs.component.*`, `landed-costs-form.component.*`, `models/landed-cost.model.ts`, `models/purchase-receipt.model.ts`; Karma: types **33/33**, estimated **15/15**, receipt **64/64**, related **17/17**, landed-costs **99/99**, reports **120/120**; `ng build` AOT OK (139,260 s; `root-fe-build-t1216.log`); bundle ARRANQUE 158,6 / TOTAL **2350,5 kB** (techos 163 / **2360**, subido por root en `scripts/audit-bundle-budget.mjs` con razón: T1216 +5,6 kB vs 2344,9 de T1215, sin dependencia nueva, arranque sin cambio; `root-fe-bundle-t1216.log`) |
| T1216-8 | Límites | **Sin variación a cuenta P&L** (no hay `varianceAccountId`; la diferencia real−estimado va vía Inventario/COGS), **sin plantillas/PO**, **sin FCP directa estimada**, **sin IVA/tributos estimados**, **sin G2 automática**; el estimado se captura **solo en la recepción** al crearla (una guardada es solo lectura; PATCH no lo envía); un solo estimado vigente por recepción; no se re-valida la cuenta de provisión al postear el asiento más allá del builder (la historia manda: `expense.accountId`); **si el `postingDate` del PDE final cae en período cerrado, el apply final falla (409) y todo hace rollback (el estimado sigue `APPLIED`)**; el reporte no pagina, no tiene `expenseTypeId`/`projectId` en UI ni CSV propio; F4 no tiene vista «estimado vs real»; CSV del maestro no transporta `accrualAccountId` y no revalida ambigüedad (C6); siguen C6/C8, ND de compra, devolución logística, G2 automática y estándar/moving-average; UAT/on-prem/pre-push/`ci:local`: ver cierre root y `AUDIT.md` **T1216** | `ACCOUNTING_ENTRIES_GUIDE.md` §7.i.9; `plan-parametrizacion-contable.md` §10.10; `guia-parametrizacion-cuentas.md` §10 |
| T1216-9 | Evidencia, cierre y hashes | **Medido en árbol (2026-12-21):** BE recepción unit **3 suites / 25** (21,579 s; `be-t1216-receipt-unit.log`), E2E receipt **8/8** (suite 92,111 s; jest 94,822 s; `be-t1216-receipt-e2e-2.log`; 1.ª corrida 7/7 —230,689 s— ampliada con from-order/from-multi-order), auditorías verdes (`money`, `non-null` 1093, `explicit-any` 1, `collection-caps` 0, `census:inmemory` 109→0 movibles, `census:bulk` 282/0, `branch-required`, `derived-invariants` diana 86, `spec-clock`, `single-engine`, `fixtures`, `suppressions`, `date-class` 0, `day-helpers`, `tenant-isolation`), `build`/`typecheck:all`/`lint:ci` 0; core unit focal (tipos **32/32**, provisiones **5/5**, PDE **54/54**, F4 **28/28**, clearing **9/9**), E2E core **7/7** (suite 124,062 s; jest 125,351 s; `be-t1216-core-e2e-2.log`; 1.ª corrida 4/7 con 3 fallos de test/fixture corregidos, no de producto), regresión focal **2 suites / 15** (184,593 s; `be-t1216-core-regression-1.log`), `derived-invariants` diana **86** (`pendingAmountBase`; `totalAllocated`/`totalExpenses` re-ancladas a `landed-costs.service.ts:2341/2343`); FE Karma focal (tipos **33/33**, estimated **15/15**, receipt **64/64**, related **17/17**, landed-costs **99/99**, reports **120/120**), `tsc` 0, `eslint` 0/0, prettier OK, `audit:ci` verde, `ng build` AOT OK (139,260 s), bundle **158,6 / 2350,5 kB** (techos 163 / **2360**; root subió el techo con razón); migración en `erp_db` y `erp_test` (**139**). **Cierre root (verificado):** pre-push BE **433 suites / 6.085 tests PASS** (145,94 s; `root-be-push-t1216.log`; 21 auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.725 SUCCESS** (3m06 s; `root-fe-push-t1216.log`) + bundle **158,6 / 2.350,5 kB** (techos **163 / 2360**; `audit:bundle:check` verde; 453 ficheros JS) + `audit:ci` y `smoke:routes` verdes; UAT `erp_uat2` con migración **139** aplicada y smoke de lectura: `GET /landed-cost-types` total=0 (sin tipos), `GET /reports/landed-cost-provisions` 200 vacío (estimates=0, receipts=0, pendingAmountBase=0; 5 notas), `from` inválida → 400, sin token → 401, clearing vacío (3 notas), catálogo 20/96; API :3000 pid 25116 y FE :4200 pid 24316 sanos; sin mutar datos; on-prem demo **b.40** (:4300, 472 s; `SaleInvoice=1`; migración **139/139**; 3 tipos con `accrualAccountId=null`; provisiones 200 vacío 5 notas; clearing vacío; catálogo 20/96; cobertura 91/5/0; F4 `notes=6`/`projects=0`; health 200) y TLS **b.41** (:8443, 569 s; `SaleInvoice=2`; migración 139/139; health 200 y cabeceras TLS; sin smoke autenticado: credenciales default no válidas), `ci:local` **13 pasos en verde** (ver `root-push-t1216.log`); BE `3da0da2a` (impl. `1627c23f`; origin = deploy), FE `a4f5fb30` (impl. `6fe282a9`; origin). **Hashes:** backend **`3da0da2a`** (impl. `1627c23f`; #125), frontend **`a4f5fb30`** (impl. `6fe282a9`; #139), raíz **`c49b0fb`** | `AUDIT.md` **T1216**; CHANGELOG backend **#125** y frontend **#139**; `%TEMP%\purchase-audit-fase2\be-t1216-*`, `fe-t1216-*`, `root-fe-*t1216*` |

### 7.14 Cierre de T1217 (2026-12-21; backend + frontend) — variación P&L, plantillas, Pedido de Compra, `apply-estimate`, reporte con historial/CSV y F4 con variación

| # | Tema | Estado tras T1217 | Evidencia |
|---|---|---|---|
| T1217-1 | Decisión y alcance | **IMPLEMENTADO — la provisión estimada queda COMPLETA en su alcance aprobado T1216+T1217**: variación P&L opcional por tipo (`varianceAccountId`, modo homogéneo, estimado `SETTLED`, asiento único de regularización, reversión al anular el final, 400 al anular `SETTLED`), plantillas por tipo (`estimateDefaultMode`/`estimateDefaultValue`, solo precarga), costos estimados en el Pedido de Compra (planificación + copia a recepción), `POST /landed-costs/:id/apply-estimate` (PDE estimado manual desde DRAFT de recepción o FCP directa), reporte con filtros UI `expenseTypeId`/`projectId`, origen FCP directa, `varianceMode`, `settled[]` (historial estimado vs real) y CSV propio, y F4 con `varianceTotal` e identidad `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`. **Sin cuentas, `EntryType`, mapeos ni permisos nuevos**; migración aditiva `20261221210000_t1217_estimate_completion` (`erp_db`/`erp_test` **140**; UAT/on-prem pendientes root). Backend CHANGELOG **#126**; frontend **#140**; hashes `ab6ab8d8`/`027954c6`/`PENDIENTE_HASH_ROOT`; cierre verificado por root (ver `AUDIT.md` **T1217**) | `plan-parametrizacion-contable.md` **§10.11**; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.j**; `guia-parametrizacion-cuentas.md` **§2.11/§9/§10**; manuales 03 §2.8, 07 §9.7/§10, 11 §5.7 |
| T1217-2 | Schema y migración | **RESUELTO**: `LandedCostStatus` + `SETTLED`; `LandedCostType.varianceAccountId Int?` (+ `varianceAccount` `ON DELETE SET NULL`, índice `(tenantId, varianceAccountId)`), `estimateDefaultMode String @default("NONE") @db.VarChar(20)`, `estimateDefaultValue Decimal? @db.Decimal(14,4)`; `LandedCost.varianceMode Boolean @default(false)`, `varianceTotal Decimal(14,2) @default(0)`, `settledAt DateTime?`, `settledById Int?`, `settledByLandedCostId Int?`, índice `(tenantId, estimateId)`; `LandedCostExpense.varianceAccountId Int?` (snapshot); `PurchaseOrderEstimatedCost` (`tenantId`, `purchaseOrderId` Cascade, `lineNum`, `expenseTypeId` Restrict, `description?`, `amount Decimal(14,2)`, `amountBase Decimal(14,2)`, `currency VarChar(3)`, `exchangeRate Decimal(18,6)` default 1, `allocationMethod` default `ROW_TOTAL`, `createdAt`; índices `(tenantId, purchaseOrderId)` y `(tenantId, expenseTypeId)`; inversas `PurchaseOrder.estimatedCosts`, `LandedCostType.purchaseOrderEstimatedCosts`, `Account.landedCostTypeVarianceAccounts`). Migración **`20261221210000_t1217_estimate_completion`** aditiva e idempotente, **sin datos iniciales/default/seed/backfill**. `src/generated` **236 → 237** | `prisma/schema.prisma`; `prisma/migrations/20261221210000_t1217_estimate_completion/migration.sql` |
| T1217-3 | Variación P&L: configuración y política homogénea | **RESUELTO**: `POST/PATCH /landed-cost-types` aceptan `varianceAccountId?: number \| null` (`null` limpia; ausente en PATCH no toca) y `GET`/respuestas publican `varianceAccountId` + `varianceAccount {id, code, name}`. Validación **400 accionable** (`_assertVarianceAccount`): existe en el tenant, activa, no bloqueada, de detalle, naturaleza **`EXPENSE` o `COST`**, distinta de `accountId`, `clearingAccountId` y `accrualAccountId` (revalidación cruzada si cambia cualquiera). Mensajes «La cuenta de variación P&L no puede ser la misma que la cuenta de gasto / de tránsito/clearing / de provisión de costos estimados del tipo: …», «…debe ser de resultado de gasto o costo (EXPENSE o COST)…». **Política homogénea** (`resolveEstimateVariancePolicy`): todos los tipos del estimado con `varianceAccountId` → `varianceMode=true`; ninguno → `false` (T1216); mezcla → **400** «Los tipos de un costo estimado deben usar la misma política de variación: todos con cuenta de variación P&L o todos sin ella. Tipos con variación: <codes>; sin variación: <codes>.». Snapshot `LandedCostExpense.varianceAccountId`. **UI**: campo «Cuenta de variación P&L (opcional)» (`landed-cost-type-variance-account`, solo EXPENSE/COST activas, placeholder «Sin cuenta de variación (modo estándar)», ayuda `landed-cost-type-variance-hint`, validaciones cruzadas y columna «Cuenta de variación P&L») | `landed-costs/dto/create-landed-cost-type.dto.ts`; `landed-costs/landed-cost-types.service.ts`; `landed-cost-variance.util.ts`; `landed-cost-types-form.component.*`; Karma types form **25** + list **18** (`fe-t1217-config-karma.log`) |
| T1217-4 | Modo variación: asiento único, `SETTLED`, cancelaciones y F4 | **RESUELTO**: en `applyWithinTx` (final `!isEstimate`), si el estimado del mismo origen (recepción o FCP directa) tiene `varianceMode=true` → `settleEstimateVarianceWithinTx`: el estimado **no se anula** (queda `SETTLED`, `settledAt/settledById/settledByLandedCostId`; sin tocar su asiento/totales), **no** toca Stock/avgCost/StockMovement/Recepción/FCP ni crea allocations; copia la foto valorizada del estimado a las líneas del final; emite **un asiento único** (`buildLandedCostVarianceJournalEntryLines`): **Dr Provisión** (Σ estimateBase por cuenta) + **Dr Variación** (delta > 0) / **Cr Variación** (delta < 0), por cuenta snapshot / **Cr cuentas reales** del final; cuadre `ΣProv + Σdelta+ = Σactual + Σ\|delta−\|`; final `expenseTotalBase` real, `capitalizedTotal`/`cogsTotal` del estimado, `varianceTotal = actualBaseTotal − estimateBaseTotal`, `varianceMode=true`, `estimateId`, `status=APPLIED`, `transactionId`. Final solo con **tipos ya estimados** (ausentes = real 0; línea sin tipo o tipo nuevo → 400 «En modo variación, el PDE final solo puede regularizar tipos ya estimados; faltan tipos o hay tipos nuevos: …»). **Anular el final en modo variación** (`cancelWithinTx`): `reverseJournalEntry` del final, devuelve el estimado `SETTLED` a `APPLIED` (limpia `settled*`), final `CANCELLED`, sin tocar stock/factura ni D8. **Anular un estimado `SETTLED`** → **400** «El Precio de Entrega estimado <CODE> ya fue regularizado por el PDE final <FINAL>; anule primero el PDE final.». **F4**: `isEstimate:false` sigue excluyendo estimados (también `SETTLED`); ver T1217-9 | `landed-costs.service.ts` (`settleEstimateVarianceWithinTx`, `copyEstimateAllocationToFinalItems`, `cancelWithinTx`); `common/accounting/landed-cost.journal-builder.ts` (`buildLandedCostVarianceJournalEntryLines`); E2E `landed-cost-estimates-variance` **6/6** (`be-t1217-core-e2e-2.log`, 105,761 s) |
| T1217-5 | Plantillas por tipo | **RESUELTO**: `estimateDefaultMode` (`NONE`/`FIXED`/`PERCENT_VALUE`, default `NONE`) + `estimateDefaultValue` (`number \| null`). `normalizeEstimateTemplate`: `NONE` → `null`; `FIXED` → > 0 y ≤ 9.999.999.999,99; `PERCENT_VALUE` → > 0, ≤ 100 y ≤ 4 decimales; `undefined` en PATCH conserva; pasar a `NONE` limpia. Mensajes 400 («…«Importe fijo» requiere un valor mayor a 0…», «…«% del valor de la mercadería» requiere un porcentaje…», «…hasta 9.999.999.999,99.», «…hasta 100.», «…admite hasta 4 decimales.»). **Solo precarga**: la UI ofrece «Agregar costos sugeridos» en recepción (`receipt-estimated-suggest`) y PO (`po-estimated-suggest`), una línea por tipo ACTIVE con provisión y plantilla ≠ `NONE` que no esté ya; `FIXED` = valor en moneda del documento; `PERCENT_VALUE` = `round((valor/100) × subtotal de mercadería, 2)`; descripción = nombre del tipo; método = default del tipo; editable/borrable; si no hay subtotal > 0 se omiten los porcentuales con aviso; el backend no calcula plantillas. **CSV maestro** sin plantilla/variación. UI: `landed-cost-type-estimate-mode`, `landed-cost-type-estimate-value`, `landed-cost-type-estimate-hint`, resumen en listado | `landed-cost-estimate-template.util.ts`; `landed-cost-types.service.ts`; `purchase-receipts-form.component.ts`; `purchase-orders-form.component.ts`; Karma `purchase-receipts-form-estimated-costs` (27) y `purchase-orders-form-estimated-costs` (22) |
| T1217-6 | Pedido de Compra y copia PO→recepción | **RESUELTO**: `estimatedCosts?: PurchaseOrderEstimatedCostDto[]` en `CreatePurchaseOrderFromQuotationDto` (hereda `from-draft`), `CreatePurchaseOrderManualDto`, `CreatePurchaseOrderFromMultiQuotationDto`, `UpdatePurchaseOrderDto`; shape `{lineNum?, expenseTypeId, description? (≤ 500), amount (> 0, moneda del documento), allocationMethod?}`; cota **50**; tipo ACTIVE con `accrualAccountId` (400 accionable si falta); `amountBase = roundMoney(toBaseCurrency(amount, exchangeRate ?? 1))`; `allocationMethod` default del tipo; `lineNum` por índice. Persistencia: `createMany` en create (manual/draft/multi), `replace` en update solo si `estimatedCosts !== undefined` (`[]` limpia; `undefined` conserva); `findOne` y `getDraft` devuelven `estimatedCosts` con `expenseType {id, code, name, accrualAccountId}`; `findAll` no. **No contabiliza ni valoriza stock** (sin PDE/kardex/asiento). **Copia**: `GET /purchase-orders/:id/draft` y `POST /purchase-receipts/draft/multi-order` la exponen; en `createFromOrder`/`createFromMultiOrder`, si `dto.estimatedCosts === undefined` se copian (misma moneda → mismo `amount`; distinta → `amountBase` del PO convertido con la tasa de la recepción; `lineNum` renumerado; se conservan método/descripción); si es array (incluido `[]`) manda lo enviado; **no** se copia en `from-multi-quotation`/`from-multi-reserve-invoice`; la UI hidrata el draft como líneas editables (omite con aviso tipos no elegibles o importes ≤ 0; espera al catálogo). UI PO: sección «Costos estimados de importación» (`po-estimated-costs`, `-hint`, `-row-<i>`, `-type-<i>`, `-description-<i>`, `-amount-<i>`, `-method-<i>`, `-remove-<i>`, `-add`, `-suggest`, `-suggest-hint`, `-total`, `-empty`, `-config-link`, `-readonly`) y payload en todos los caminos + PATCH editable | `purchase-order-estimated-costs.helper.ts`; `purchase-order-estimated-cost.dto.ts`; `purchase-receipt-estimated-costs-copy.helper.ts`; `purchase-orders.service.ts`; `purchase-receipts.service.ts`; E2E `purchase-order-estimates` **10/10** (`be-t1217-po-e2e-2.log`), regresión receipt **8/8**, purchase-flow+copy **2 suites / 31**; unit nuevos **3 suites / 28**; Karma PO **54** (`fe-t1217-po-karma-purchase-orders-2.log`) |
| T1217-7 | `apply-estimate` manual y auto-settle | **RESUELTO**: `POST /landed-costs/:id/apply-estimate` (`@RequirePermission('landed-costs','edit')`; `landedCosts.applyEstimate(id, userId, tenantId)` → `applyEstimateWithinTx`). Valida: DRAFT no estimado; origen recepción xor FCP directa; gastos e ítems no vacíos; sin otro estimado `APPLIED` del mismo origen; cada gasto con `expenseTypeId` de tipo ACTIVE del tenant con `accrualAccountId` y **sin traza a factura real** (`purchaseInvoiceId`/`purchaseInvoiceItemId` → 400); política homogénea; cuentas revalidadas en la tx. Fuerza `accountId=accrualAccountId`, snapshot `varianceAccountId`, `isEstimate=true`, `varianceMode`, `estimateId=null`, `varianceTotal=0`, `settled*=null` y llama `applyWithinTx` en la misma tx (Dr Inv/COGS · Cr Provisión; `APPLIED`). **Auto-settle** en `applyWithinTx` para el final: busca estimado APPLIED por **misma recepción** o **misma FCP directa**; si `varianceMode` → regularización; si no → `cancelWithinTx` (motivo `Reemplazado por el PDE final <CODE>`) y sigue el apply real (FCP directa actualiza ítems/costos de la factura). UI PDE: botón «Aplicar estimado» (`pde-apply-estimate`, confirmación, deshabilitado sin gastos o en vuelo, «Aplicando estimado...»), ayuda `pde-estimate-help` (FCP directa: Copiar a → Precio de Entrega, gastos estimados manuales, no «Cargar gastos del proyecto»); aviso si hay gastos trazados | `landed-costs.controller.ts` (`@Post(':id/apply-estimate')`); `landed-costs.service.ts` (`applyEstimate`, `applyEstimateWithinTx`, auto-settle); E2E `landed-cost-apply-estimate` **5/5** (`be-t1217-core-e2e-3.log`, 77,192 s); Karma PDE `landed-costs/**` **113/113** |
| T1217-8 | Reporte de provisiones: filtros UI, origen FCP, CSV e historial | **RESUELTO**: `GET /reports/landed-cost-provisions` mantiene filtros `from`/`to`/`branchId`/`expenseTypeId`/`projectId` y los aplica a **ambas partes** (pendientes: estimado; `settled[]`: final; en `settled[]` el tipo incluye finales cuyo estimado o final tenga una línea del tipo). `summary` suma **`settledEstimates`** (= `settled.length`) y **`settledVarianceBase`** (= Σ `varianceBase`); `provisions[]` suma **`varianceMode`** y origen FCP directa (`purchaseInvoiceId/Code/Date`; recepción null); `settled[]` (PDE finales APPLIED con `estimateId`, estándar y variación) con `finalLandedCostId`, `finalCode`, `finalDate`, `finalPostingDate`, `estimateId`, `estimateCode`, `receiptId/Code/Date`, `purchaseInvoiceId/Code`, `projectId/Code`, `branchId`, `supplierId/Name`, `currency`, `exchangeRate`, `estimatedBase`, `actualBase`, `differenceBase`, `varianceBase`, `varianceMode`, `settledAt` (= `estimate.settledAt ?? final.appliedAt`), orden `final.postingDate desc, final.code desc, id desc`; `notes` 5 fijas + vacío; **lectura completa sin paginación** en ambas consultas. UI `/reports/landed-cost-clearing`: filtros `clearing-report-expense-type` / `clearing-report-project` (+ catálogos y aviso no bloqueante `clearing-report-catalog-warning`), pendientes con Origen y badge «Modo variación» (`clearing-report-provision-variance-<id>`), tarjetas `clearing-report-settled-count` / `-settled-variance-total`, sección `clearing-report-settled` con tabla `-settled-table` y filas `-settled-row-<finalId>`, badge de modo `-settled-mode-<id>`, vacío `-settled-empty`, y **CSV propio** `clearing-report-provisions-export-csv` → `provisiones-costos-importacion-<from>-<to>.csv` (BOM, `;`, CRLF; bloques pendientes y regularizados) sin tocar el CSV del clearing | `reports/landed-cost-provisions-report.service.ts`; `reports/dto/landed-cost-provisions-report.dto.ts`; `landed-cost-clearing-report.component.*`; `provisions-csv.util.ts`; `reports.service.ts`; Karma reporte componente+util **40**, `reports/**` **137** |
| T1217-9 | F4 con variación y UI de tipos/recepción/PO/PDE | **RESUELTO**: `purchase-import-report.service.ts` agrega `varianceTotal` en `pdes[]`, proyectos y `summary`; `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal` (notas actualizadas); los PDE normales = 0; el final en modo variación lleva cap/cogs del estimado + `varianceTotal`. UI F4: tarjeta `purchase-import-card-variance` («Variación P&L (regularización)» con signo), columna «Variación P&L (Bs)» en proyectos y PDE (`purchase-import-pde-variance`), CSV con variación y nota de identidad; sigue excluyendo `isEstimate=true` (también `SETTLED`). UI tipos: cuenta de variación + plantilla (ver T1217-3/5). Recepción: sugeridos + hidratación desde draft de PO/multi-pedido. PO: sección `po-estimated-*` (ver T1217-6). PDE: botón «Aplicar estimado» (T1217-7), `SETTLED` → «Estimado regularizado» (sin Anular), banner `landed-cost-variance-banner` con total `landed-cost-variance-total` y resumen `pde-variance-summary`, columna «Variación P&L (Bs)» en lista, aviso `landed-cost-replaces-estimate` distingue regularizado de anulado, Anular del final en modo variación con mensaje propio (el estimado vuelve a «Estimado») | `purchase-import-report.service.ts`; `purchase-import-report.component.*`; `landed-costs.component.*`; `landed-costs-form.component.*`; Karma PDE **113/113**, F4 **24/24**; `ng build` AOT OK; bundle **158,6 / 2361,8 kB** (techos 163 / **2375**) (`root-fe-bundle-t1217.log`) |
| T1217-10 | Límites vigentes | **Política mixta no permitida** (400); **sin IVA/tributos estimados** ni diferencia de cambio estimada; **G2 automática: no** (en modo variación el inventario/COGS queda al estimado y la diferencia va a resultado; si se requiere ajustar existencia, G2 manual); **un solo estimado vigente por origen** (recepción o FCP directa); captura en recepción solo al crear (guardada = solo lectura), PO editable en `OPEN`, copia PO→recepción solo desde pedidos single/multi y solo si no se envía `estimatedCosts` (no multi-cotización/reserva); PO no contabiliza ni reserva stock; backend no calcula plantillas; **CSV maestro** sin cuentas ni plantilla (conserva lo existente; C6); **reporte** sin paginación, moneda base, sin detalle por línea del final ni enlace al asiento; **F4** sin vista «estimado vs real»; **sin Playwright nuevo** de T1217; período cerrado del final → 409 y rollback total; **UAT/on-prem/pre-push/`ci:local`: cierre verificado por root (ver `AUDIT.md` **T1217**)**; siguen C6, C8, ND de compra, devolución logística, G2 automática, estándar/moving-average | `ACCOUNTING_ENTRIES_GUIDE.md` §7.j.10; `plan-parametrizacion-contable.md` §10.10; `guia-parametrizacion-cuentas.md` §10/§2.11 |
| T1217-11 | Evidencia, cierre y hashes | **Medido en árbol (2026-12-21):** BE core E2E variance **6/6** (105,761 s; `be-t1217-core-e2e-2.log`), apply-estimate **5/5** (77,192 s; `be-t1217-core-e2e-3.log`), regresión estimates **7/7** (54,377 s; `be-t1217-core-e2e-4.log`); unit core **7 suites / 160** (`be-t1217-core-unit-final.log`) y suite unitaria completa **438 suites / 6.141** (`be-t1217-core-unit-full.log`); BE PO E2E **10/10** (102,164 s; `be-t1217-po-e2e-2.log`), receipt T1216 **8/8**, purchase-flow + copy **2 suites / 31**; unit nuevos **3 suites / 28**; gates BE verdes (`money` 0, `non-null` 1093, `explicit-any` 1, `collection-caps` 0, `census:bulk` 282/0, `census:inmemory` 0 movibles [sitios 107 → 109], `branch-required`, `derived-invariants` diana 86, `single-engine`, `fixtures`, `suppressions`, `spec-clock`, `date-class` 0, `day-helpers`, `tenant-isolation`), `build`/`typecheck:all`/`lint:ci` 0 y `gate:rapido` 7/7. **Preexistente y fuera de T1217:** `audit:copiar-a:check` falla en `src/sales-orders/sales-orders.service.ts:2749` (archivo sin diff; no está en el pre-push; no se tocó). FE Karma: config+receipt **124**, PO **54**, PDE **113/113**, F4 **24/24**, reporte **40**, `reports/**` **137**; `tsc` 0, `eslint` 0/0, `audit:ci` verde, `format:check:touched` OK 33, `ng build` AOT OK; bundle **158,6 / 2361,8 kB** (techos 163 / **2375**; `root-fe-bundle-t1217.log`). Migración `20261221210000_t1217_estimate_completion` en `erp_db` y `erp_test` (**140**); UAT `erp_uat2`/on-prem b.42-b.43, pre-push BE/FE y `ci:local`: **cierre verificado por root (ver `AUDIT.md` **T1217**)**. `audit:agents-figures` **30/30** (`date-class` 1754 → **1765**; `generados` 236 → **237**; comentario `audit-explicit-any.mjs:27` actualizado con autorización de lead). **Hashes:** BE `ab6ab8d8` (impl. `4ac71371`; CHANGELOG #126), FE `027954c6` (impl. `db2021e2`; #140), raíz `PENDIENTE_HASH_ROOT` | `AUDIT.md` **T1217**; CHANGELOG backend **#126** y frontend **#140**; `%TEMP%\purchase-audit-fase2\be-t1217-*`, `fe-t1217-*`, `root-fe-*t1217*` |
