# FLUJOS DE DOCUMENTOS — Ventas y Compras (mejores prácticas)

> **Última actualización:** 2026-12-19.
> Guía canónica de los flujos de documentos comerciales del ERP. Define cuándo
> usar entrega/recepción vs. factura directa, el movimiento de stock, la
> contabilidad y los documentos de ajuste (NC/ND/devolución).

---

## 1. Principio central: ¿quién mueve el stock?

El ERP distingue dos familias de facturas por el flag `isReserve`:

| Factura | `isReserve` | ¿Mueve stock? | Cuándo se usa |
|---------|-------------|---------------|---------------|
| **Factura de Reserva** (FRV venta / FRC compra) | `Y` | **NO** | Ya hubo (o habrá) una **Entrega/Recepción** que movió el stock. Solo registra contabilidad. |
| **Factura directa** (FV venta / FCP compra) | `N` | **SÍ** | No hay entrega/recepción: la factura es el documento de despacho y mueve el stock en un solo paso. |

Regla de oro:

> **El stock lo mueve un solo documento por mercancía:** o la entrega/recepción
> (flujo logístico), o la factura directa (flujo inmediato). Nunca ambos.

> **La factura de reserva es la factura final del flujo logístico** (FRV con entrega, FRC con
> recepción): no se emite una FV/FCP posterior. El flujo «factura final desde reserva» se retiró el
> 2026-12-16; los documentos legados que lo usaron siguen legibles y no duplican stock/asiento/libros,
> pero **no pertenecen al flujo**: **FRC y FCP son alternativas y nunca se relacionan**, el pago va
> sobre la **FRC** y **T1205b excluye los FCP legados del mapa** (su página directa queda aislada).

> **POS (Fase 0, incrementos 1.1 «caja completa», 1.2-a «post-venta financiera», 1.2-b «post-venta
> física y reembolsos» y 1.3-a «cobro con pago parcial, crédito/fiado y QR»).** El POS no agrega
> un flujo de facturación: emite **FVE directa** (flujo V2, mueve stock en la propia factura) o
> **FRV con entrega pendiente** (flujo V1/V3, no mueve stock; lo mueve la **Entrega** posterior).
> Usa los mismos motores de precio, impuesto, stock, contabilidad, libros y **cobros**. En
> **1.3-a**, la venta puede cobrarse **en parte** y dejar el resto **a crédito (fiado)**: el
> crédito **no es un cobro** ni un documento, deja la factura **OPEN** con saldo y el saldo vive en
> **CxC**; cada medio real (efectivo, tarjeta, transferencia, **QR** o abono del cliente) es un
> **cobro** aplicado con `PaymentReconciliation`; el **QR** es un cobro `PaymentMethod.QR` con
> **referencia** obligatoria, **sin integración bancaria** (conciliación manual) y con el **mapeo
> de Banco** (`INCOMING_PAYMENT / BANK`), sin cuenta QR propia; el **override** de crédito
> (`credit:override` + motivo + supervisor) queda en `AuditLog` `CREDIT_OVERRIDE` y no cambia el
> asiento. Ver «POS → cobro con pago parcial, crédito (fiado) y QR» en §2. Los **movimientos de
> caja** del POS (Ingreso, Egreso, Retiro, Entrega de turno y **Reembolso de abono** `REFUND`)
> **no son documentos comerciales del flujo**: no van a libros/IVA ni mueven stock, CxC o CxP;
> afectan el **arqueo** de la sesión. Los cuatro primeros, con contabilidad activa, generan un
> asiento de Caja contra la cuenta de contrapartida; el **Reembolso de abono** **no genera un
> segundo asiento**: enlaza el del reembolso del abono (`ADVANCE_REFUND`) y **no se anula desde
> caja**. La **NC parcial** del POS reutiliza la **NC** de este documento (sin documento ni asiento
> propios): en una FVE directa devuelve stock solo de las líneas con **`restock`** marcado
> (desmarcarlo acredita igual sin kardex); en una **FRV** no mueve stock. El **cambio** desde el
> POS es **asistido**: **NC + venta nueva** (FVE directa) cobrada con **Abono del cliente** y la
> diferencia por los medios del POS, no un documento nuevo. La **devolución física de una FRV**
> sigue siendo **Ventas → Devoluciones** (ancla `DELIVERY`), no la crea el POS. Ver
> [`plan-pos-estandar.md`](../plans/plan-pos-estandar.md) y manual cap. 13.
>
> **Venta en espera (Incremento 2.1 de Fase 2):** aparcar un carrito **no es un documento** ni un
> hecho contable (no crea factura, stock, caja, numeración ni asiento); la factura nace recién al
> retomar y **completar** la venta con el flujo normal. Ver «POS → venta en espera» en §2.
>
> **Pedido y cotización desde el POS (Incremento 2.2 de Fase 2):** el POS **sí** crea documentos,
> pero son los mismos **`SalesOrder`** y **`SalesQuotation`** de Ventas (misma numeración, sucursal
> y reglas), con origen POS (`posSessionId`/`posTerminalId`). Guardarlos **no crea factura, stock
> físico, caja ni asiento**; la **factura** nace recién al **convertir a venta** por el camino
> único `POST /pos` con `orderId`, y mueve stock y asiento **una sola vez**. Ver «POS → pedido y
> cotización» en §2.
>
> **Propina en el cobro (Incremento 2.3 de Fase 2):** la propina va **dentro de la factura del
> POS** (`tipAmount`/`tipPaymentMethod`) pero **se cobra aparte** y **no cambia el total fiscal**:
> la factura sigue siendo una **FVE** o **FRV** normal (V1/V2/V3) con su **asiento único** (dos
> líneas más: Dr Caja/Banco / Cr Ingresos). Los pagos siguen cubriendo exactamente el
> total de la factura; la propina no crea un cobro ni un documento. El ticket/PDF la muestra
> aparte; el arqueo/Corte X/Z y el reporte de caja la publican aparte (`tipsTotal`/`cashTips`/
> `tips`). **Anular** la revierte; la **NC no**. Ver «POS → propina en el cobro» en §2.
>
> **Impresión y cajón (Incremento 2.4 de Fase 2):** **no agregan un documento comercial ni un
> hecho contable.** El ticket, el Corte X y el Cierre Z se imprimen por **PDF/navegador** o por el
> **agente local ESC/POS** de rollo (58/80 mm) con los **mismos datos** del PDF; el **cajón** se
> abre por el agente (automático en cada cobro según la terminal o manual) y cada apertura
> **ordenada** se audita como `POS_DRAWER_OPEN` (`AuditLog`), que es trazabilidad y **no un
> asiento ni un movimiento de caja**. Nada de esto cambia importes, IVA, stock, arqueo ni
> asientos; si el agente falla, se abre el **PDF** y la venta no se bloquea. **Zebra/ZPL no** está
> implementado (por driver/PDF). Ver «POS → impresión y cajón» en §2.
>
> **Delivery (Incremento 2.6 de Fase 2):** el reparto **no es un documento comercial del ERP** ni
> genera **`SalesOrder`** ni **`DeliveryOrder`**: es un documento operativo del POS (`PosDelivery`)
> cuya **factura** es una **FVE directa** normal (V2) con los ítems + la **línea de servicio de
> envío** (`isDeliveryFee`). En **prepago**, la factura (y su stock, asiento y cobro) nace **al
> crear** el reparto; en **contra entrega (COD)** nace **al entregar** (al crear no hay factura,
> stock ni cobro; **sin reserva de stock**). **COD no entregado/cancelado** no tiene factura que
> revertir; **prepago no entregado/cancelado** anula la factura con supervisor. El **Comprobante de
> entrega** es un PDF de entrega/firma que **no reemplaza la factura**; la **propina al repartidor**
> es informativa (sin asiento ni arqueo). **No** hay cuentas ni `EntryType` nuevos ni entrega
> parcial. Ver «POS → delivery» en §2.
>
> **Cobro en moneda extranjera y caja por moneda (Incremento 2.7 de Fase 2):** la divisa es
> **medio de cobro**, no un documento nuevo: la **factura** sigue siendo una **FVE/FRV** normal en
> **moneda local** y el pago en divisa se registra como un **`IncomingPayment` en base Bs** por su
> equivalente (el detalle en divisa vive en `PosPayment`, que es tesorería/POS). Los movimientos en
> divisa y las filas de caja por moneda (`PosSessionCurrency`) **no son documentos comerciales**;
> la **anulación/NC** reembolsa en **moneda local** (la divisa permanece en caja). Ver «POS → pago
> en divisa» en §2.

---

## 2. VENTAS

### V1 — Flujo con entrega (despacho físico)

```
COT → PED → DEL (mueve stock ↓) → FRV (no mueve stock) → [NC / ND] + [Devolución]
```

- **Cuándo:** hay un despacho físico separado de la facturación (B2B, logística,
  transporte, envíos parciales, facturar después de despachar).
- **Stock:** la **Entrega (DEL)** descarga inventario (Dr COGS / Cr Inventario).
- **Factura:** la **FRV** solo registra contabilidad (Dr CxC / Cr Ventas, IVA
  débito 13% por dentro, IT 3%, descuento 87/13). No toca stock.
- **Parciales:** DEL parciales → FRV parciales. Cada FRV se limita a lo
  **pendiente de facturar** (`pendingInvoiceQty`) de la entrega.
- **Cierre:** la DEL queda con `returnStatus` (NONE/PARTIAL/FULL) e
  `invoiceStatus`; el PED se cierra cuando `deliveredQty = quantity`.

### V2 — Flujo directo (la factura es el despacho)

```
COT → PED → FV (mueve stock ↓) → [NC / ND] + [Devolución]
```

- **Cuándo:** venta inmediata (mostrador, retail, contado) donde el cliente se
  lleva la mercadería al facturar.
- **Stock:** la **FV directa** descarga inventario en un solo paso y **valida la
  disponibilidad** (no permite facturar más del stock disponible).
- **Servicios:** ítems no inventariables en la FV no descargan stock.

### V3 — Pre-factura (reserva antes de entregar)

```
COT → FRV (no mueve stock) → DEL (mueve stock ↓) → [NC / ND] + [Devolución]
```

- **Cuándo:** facturar por adelantado y despachar después (pedidos anticipados,
  crédito aprobado, "factura de reserva" estilo SAP B1).
- La FRV se crea desde la cotización (`isReserve=Y`) y la DEL posterior mueve el
  stock.

### Devolución y NC de venta (documentos independientes)

| Documento | Naturaleza | Qué revierte | Requisito |
|-----------|-----------|--------------|-----------|
| **Devolución** | Física / logística | La **Entrega**: el stock vuelve al almacén (Dr Inventario / Cr COGS) | Que exista entrega |
| **NC** | Financiera | La **factura**: CxC, ingreso, IVA débito, IT, descuento 87/13 | Que exista factura |
| **ND** | Financiera | Incrementa lo facturado (IT adicional) | Que exista factura |
| **Cancelación** | Legal | La **factura emitida** dentro del plazo de anulación (asiento de reversa + stock si lo movió + motivo) | Dentro del plazo RND 10-0016-17 |

- **Una NC NO requiere devolución** (ajuste financiero: descuento posterior,
  rebaja, anulación sin devolver mercadería). **Una devolución NO requiere NC**
  (entrega no facturada).
- **Van juntas** cuando el cliente devuelve físicamente mercadería que ya estaba
  facturada: Devolución (stock) + NC (financiero).
- En el flujo directo (V2), la devolución revierte el stock que movió la FV.
- **Desde el POS (Incrementos 1.2-a y 1.2-b):** la **NC parcial** (acción **Devolver /
  Acreditar**) reutiliza esta misma NC financiera; el POS no crea un documento de devolución ni un
  asiento propios. En una **FVE directa**, la NC devuelve stock solo de las líneas **inventariables**
  con la casilla **«Reingresar al stock»** marcada (`restock=true`, por defecto); si se desmarca
  (`restock=false`), **acredita igual** (importe, IVA, CxC y saldo a favor) pero **no mueve stock
  ni kardex**. En una **FRV** la NC **no mueve stock**; la **devolución física** de una FRV se
  registra en **Ventas → Devoluciones** (ancla entrega), no desde el POS. El **cambio** desde el
  POS es **asistido**: NC + **venta nueva** (FVE directa) con **Abono del cliente** y la diferencia
  por los medios del POS; no hay un documento de cambio ni una pantalla combinada. El POS ofrece
  **anular** (dentro del plazo) o **NC parcial** (fuera del plazo), con supervisor.

### Movimientos de caja del POS (no son documentos comerciales)

Los **movimientos de caja** (Ingreso, Egreso, Retiro, Entrega de turno y **Reembolso de abono**)
pertenecen a la **caja del turno**, no a la cadena comercial de documentos. No abren un flujo
nuevo ni sustituyen a un cobro, un pago, una NC o una devolución:

| Aspecto | Movimiento de caja |
|---|---|
| ¿Documento comercial? | **No**: no es venta ni compra, ni un cobro/pago |
| ¿Mueve stock / CxC / CxP? | **No** |
| ¿Genera IVA o entra a libros? | **No**; no entra a los libros de compras ni de ventas |
| ¿Dónde se refleja? | En el **arqueo** de la sesión (esperado) y en el **reporte de caja** |
| Contabilidad | Los cuatro tipos manuales: con contabilidad activa, asiento **Caja ↔ contrapartida** en la misma transacción, donde **Caja = mapeo `INCOMING_PAYMENT / CASH`** (el modal muestra la cuenta de Caja resuelta y la **contrapartida** es la que se elige; si falta mapeo/cuenta o falla el asiento, no se registra); con contabilidad inactiva, solo operativo, sin asiento. El **Reembolso de abono** (`REFUND`) **no genera asiento propio**: enlaza el `ADVANCE_REFUND` del reembolso (ver abajo) |
| Anulación | Solo con sesión abierta, motivo y supervisor; asiento espejo si contabilizó; conserva traza y deja de afectar el arqueo. **Salvo el `REFUND`**, que **no se anula desde caja** |
| Cierre | El **cierre/arqueo** (Corte X / Cierre Z) no genera asiento; los movimientos se listan y su efecto ya está en el esperado |

> **Reembolso de abono (`REFUND`).** Es un movimiento de caja, no un documento comercial: lo crea
> **Devolver abono** con destino **Caja (efectivo)** y **caja abierta** (no se elige en el
> formulario de movimiento). **Baja el esperado** y **no se anula desde caja** (el saldo a favor
> ya se devolvió al cliente). Su asiento es el del **reembolso del abono** (`ADVANCE_REFUND`):
> **Dr Anticipo de clientes / Cr Caja**; el movimiento **no genera un segundo asiento**, solo lo
> enlaza. Con destino **Transferencia (banco)** no hay movimiento de caja ni efecto en el arqueo;
> con contabilidad inactiva, el `REFUND` afecta igual el arqueo sin asiento.

> **Cuentas del POS: el POS no tiene plan de cuentas propio.** La **Caja** es el mapeo
> `INCOMING_PAYMENT / CASH` (una sola por empresa; no distingue terminal ni caja física), el
> **Banco/QR** es `INCOMING_PAYMENT / BANK`, la **CxC** del fiado es la del socio (o el mapeo
> `ACCOUNTS_RECEIVABLE`), y el ingreso/IVA/devoluciones salen del artículo y del indicador de
> impuesto. Si falta el mapeo de Caja, la contrapartida o el asiento, el movimiento **no se
> registra** (rollback). Detalle:
> [guía de parametrización de cuentas](guia-parametrizacion-cuentas.md) §3.

Ver [cap. 13 §4 — Movimientos de caja](../user-manual/13-pos.md#4-movimientos-de-caja) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §12.

### Anulación de facturas (vs. nota de crédito)

| Situación | Documento |
|-----------|-----------|
| Factura **OPEN** (no emitida / sin asiento) | **Cancelación** directa, motivo opcional |
| Factura **CLOSED** dentro del plazo legal | **Cancelación** con **motivo obligatorio** (RND 10-0016-17 Art. 38) |
| Factura **CLOSED** fuera del plazo | **Nota de crédito** (la cancelación se rechaza con 400 y referencia a la norma) |
| Factura con NC vinculada | **Solo NC** (la cancelación se rechaza: "ya tiene una nota de crédito vinculada") |

- **Plazo legal (RND 10-0016-17 Art. 38, mod. RND 102100000021):** la factura
  emitida puede anularse hasta el **día 9 del mes siguiente** a su emisión
  (fin del día, según la zona horaria del tenant). Fuera de ese plazo corresponde
  nota de crédito.
- **Motivo obligatorio** para facturas emitidas (emitido por error, duplicada,
  etc.); se persiste en `cancellationReason` y se muestra en el mapa de relaciones.
- **Efectos de la cancelación:** asiento de reversa (la factura queda CANCELLED con
  `reversalJournalEntryId`), devolución del stock si la factura lo movió, y reapertura
  del pedido origen. En el grafo de trazabilidad aparece el nodo **Cancelación**
  (fecha, motivo y usuario). Implementado (2026-08-15).

### POS → NC parcial (FVE/FRV), plazo y saldo a favor

| Paso | FVE directa (la factura movió stock) | FRV con entrega pendiente (el stock lo movió la entrega) |
|---|---|---|
| Factura activa | El POS ofrece **Devolver / Acreditar**: líneas y cantidades; **vendido − acreditado = disponible** | Igual |
| Regla de plazo | **Dentro** del plazo de anulación (día 9 del mes siguiente por defecto, configurable con `annulmentDeadlineEnabled` / `annulmentDeadlineDay`) → **Anular**; **fuera** → **NC** (tope `creditNoteMaxDays`, 180 días por defecto, `0` = sin límite) | Igual |
| Documento | **Sales Credit Note** (NC parcial) con el motor existente; **sin asiento ni documento propios del POS** | Igual |
| Stock | La NC revierte el stock de las líneas **inventariables** acreditadas **con «Reingresar al stock» marcado** (kardex al costo); **desmarcado** (`restock=false`), acredita igual sin mover inventario/kardex | **No mueve stock**: la mercadería salió por la entrega; la devolución física es aparte (**Ventas → Devoluciones**, ancla entrega) |
| Servicios / no inventariables | No mueven stock | No mueven stock |
| CxC / IVA / ingreso | Acredita CxC, ingreso e IVA débito según el motor de NC; no entra a libros de compras | Igual |
| Factura cobrada | Si la NC **supera la deuda pendiente**, lo que excede queda como **abono/saldo a favor** (`IncomingPayment` método «Nota de crédito» / `CREDIT_NOTE`, `isAdvance`): reembolsable con **Devolver abono** o aplicable como **Abono del cliente**; la deuda pendiente solo se reduce | Igual |
| Factura impaga | La NC solo reduce la deuda | Igual |

**Cambio asistido (NC + venta nueva).** El POS no emite un documento de cambio ni netea la
diferencia en una pantalla: cuando la NC genera **saldo a favor**, el resultado ofrece
**«Iniciar cambio (nueva venta)»**. El POS deja seleccionado al **cliente de la factura** y listo
el carrito para los reemplazos; el cajero hace una **venta nueva** (**FVE directa**) y la cobra
con **Abono del cliente** (aplica el saldo a favor) y, si la venta cuesta más, la **diferencia**
con los medios del POS; si sobra saldo, **Devolver abono**. Son **dos documentos** (NC + FVE)
enlazados por el cliente y el abono, no un flujo nuevo. Si no hay saldo a favor (factura
**impaga** o NC que solo cubrió la deuda), el cambio se hace como venta nueva normal. La
**devolución física** del reemplazo no se gestiona aquí: en una FRV va por **Ventas →
Devoluciones**.

- **Un hecho, un instrumento:** mientras la factura está **dentro** del plazo de anulación la
  corrección es **anular**; **fuera**, la **NC**. El POS no ofrece una operación que el backend vaya
  a rechazar: el modal explica antes por qué no se puede acreditar. Una factura **anulada** no
  admite ninguna de las dos (el modal queda bloqueado con el motivo, aunque su fecha caiga dentro
  de la ventana de anulación).
- **Límites declarados (1.2-b):** la **devolución física de una FRV** no se crea desde el POS (va
  por **Ventas → Devoluciones**); no hay **reembolso en tarjeta** desde el POS (solo Caja
  (efectivo) o Transferencia); el **cambio** es asistido (sin pantalla combinada de diferencia ni
  venta automática); no se anula una NC desde el POS (Ventas → Notas de Crédito); el `REFUND`
  **no se anula desde caja**; sin caja abierta no hay devolución de efectivo desde el POS; los
  reembolsos por transferencia no afectan el arqueo; las devoluciones/cambios de servicios no
  mueven stock.

Ver [cap. 13 §7 — Facturas y reservas](../user-manual/13-pos.md#7-facturas-y-reservas-ver-imprimir-repetir-anular-y-nc)
y [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §2.

### POS → cobro con pago parcial, crédito (fiado) y QR (Incremento 1.3-a)

La venta del POS sigue siendo **FVE directa** o **FRV con entrega pendiente** (V1/V2/V3); lo que
cambia es **cómo se cobra**. El POS no agrega un documento de venta ni un asiento propios:

| Pieza | Documento | Efecto |
|---|---|---|
| **Venta** | FVE directa o FRV (Sale Invoice) | Asiento de venta normal: **Dr CxC (total) / Cr Ventas + IVA**; si hay crédito, la factura nace **OPEN** con `paidAmount` y `balanceDue` |
| **Pagado** (efectivo, tarjeta, transferencia, **QR**) | **Incoming Payment** (uno por medio) + `PaymentReconciliation` | **Dr Caja/Banco (mapeo) / Cr CxC** |
| **Pagado** con **abono del cliente** | Aplica un anticipo existente (no crea cobro nuevo) | **Dr Anticipo de clientes / Cr CxC** |
| **Crédito (fiado)** | **No es documento**: es el saldo de la factura | **No crea cobro ni asiento**: queda en **CxC**; el socio refleja lo facturado y lo cobrado |
| **QR** | Incoming Payment con `PaymentMethod.QR` y `referenceNo` (obligatorio; se guarda **recortado**) | **Dr Banco** (mapeo `INCOMING_PAYMENT / BANK`) / Cr CxC; **sin integración bancaria**: conciliación manual con el extracto |
| **Override** (política `block` + exceso de cupo) | Autorización de supervisor con `pos:supervisor` + `credit:override` + **motivo**; un vendedor con solo `credit:override` (sin `pos:supervisor`) recibe **403** | `AuditLog` **`CREDIT_OVERRIDE`**; **no cambia el asiento** |
| **Saldo pendiente** | Factura **OPEN** con `balanceDue` | Se cobra después en **Tesorería → Pagos Recibidos** (cobro normal, cap. 10 §2): **Dr Caja/Banco / Cr CxC**; no se cobra desde el POS en 1.3-a |

- **Consumidor final, cliente inactivo o bloqueado:** no accede a crédito. La venta al consumidor
  final (incluida la **venta menor** Art. 16) no lleva parte a crédito; el POS no ofrece la opción
  y el backend la rechaza. A un cliente inactivo/bloqueado no se le vende a crédito.
- **Cupo y política:** el POS muestra el panel **Cupo del cliente** (**Cupo, Consumido, Disponible,
  Política** y **A crédito**) con
  `GET /credit/partners/:partnerId` (la **misma fórmula** de `CreditService`; no hay una segunda
  aritmética). La política del tenant es `SystemSettings.creditPolicyMode`: **`off`** (sin control;
  el POS no inventa un cupo), **`warn`** (avisa y permite) y **`block`** (bloquea si se excede; con
  `credit:override`, supervisor y **motivo** se autoriza la excepción). Si el cliente no tiene
  cupo o la política está `off`, el POS lo advierte y permite.
- **Arqueo de caja:** solo el **efectivo** cobrado entra al esperado; **QR**, transferencia,
  tarjeta, abono y **crédito** no tocan el cajón. El **reporte de caja** muestra **QR** en **Por
  método**; el **crédito no es un método de cobro** y no aparece como método (sí en las ventas
  totales y en CxC). Ver [cap. 13 §8 y §10](../user-manual/13-pos.md#10-reporte-de-caja).
- **IVA y libros:** no cambian por el método de pago ni por el crédito: la factura registra el
  total y su IVA como cualquier venta.

**Límites declarados (1.3-a):** sin integración bancaria ni conciliación automática del QR (solo
referencia y conciliación manual); sin cuenta contable QR propia (mapeo de Banco); el crédito no es
un método de cobro ni genera asiento; no se genera un anticipo nuevo desde el POS; no hay
financiación en cuotas desde el POS (los términos de pago son los de la factura/ERP); la política
`warn` no bloquea; `off` no evalúa el cupo; sin E2E UI nuevo. El **alta rápida de cliente**, el
**tope de descuento manual** y el **precio manual autorizado** son del inciso siguiente (**1.3-b**).

Ver [cap. 13 §5 — Vender](../user-manual/13-pos.md#5-vender) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §13.

### POS → cliente nuevo, descuento manual con tope y precio manual autorizado (Incremento 1.3-b)

La venta del POS sigue siendo **FVE directa** o **FRV con entrega pendiente** (V1/V2/V3) y el
**mismo** documento comercial. Lo que cambia es **quién es el cliente** (se puede crear el mínimo
desde el POS) y **cómo se arma el importe de la línea** (descuento manual con tope o precio manual
autorizado). El POS no agrega un documento ni un asiento propios:

| Pieza | Documento | Efecto |
|---|---|---|
| **Cliente nuevo** («+ Nuevo cliente») | **Partner** en el maestro de socios (`POST /pos/customers` con `pos:create`) | Crea el socio con nombre/razón social, NIT/documento, teléfono y email (solo esos datos), tipo cliente, cuentas **CxC/anticipo por defecto**, condición de pago Contado e indicador de impuesto por defecto; **sin asiento propio** ni documento comercial. Duplicado por NIT/documento → **409** y no crea. No edita el maestro ni captura cupo/cuentas/condiciones. `AuditLog` `CREATE`/`Partner` |
| **Descuento manual de línea** (`%` o monto, `discountPct`/`discountAmt`) | **Sale Invoice** (la misma venta) | Se aplica con el motor de línea: baja la base, el IVA se calcula sobre el neto y el total baja; el asiento de la venta es el de siempre por el total descontado. El **automático** del motor de precios (grupos, acuerdos, listas) **no cuenta** contra el tope y el POS no lo envía como manual |
| **Descuento manual sobre el tope** (`posLineDiscountMaxPct`, tope por empresa, 0 por defecto) | **Sale Invoice** (la misma venta) | Exige autorización de un supervisor con `pos:supervisor` + `discounts:authorize`; el **motivo** es opcional. Un vendedor con solo `discounts:authorize` (p. ej. `USER` con la matriz legacy) **no autoriza** (403) y debe pedir supervisor. Sin autorización, la venta no se registra (403); el cajero no puede autorizar. La autorización **no cambia el asiento**; queda en `AuditLog` (`discountOverrides`: línea, `%` manual, tope, motivo y autorizador) |
| **Precio manual autorizado** (`priceOverride` + `priceOverrideReason` + `price`) | **Sale Invoice** (la misma venta) | Solo con un **autorizador supervisor**: `pos:supervisor` + `sales:price-override` (o admin `*:*`) y **motivo obligatorio**; el precio debe ser > 0. Un vendedor con solo `sales:price-override` **no autoriza** (403); el checkout pide credenciales salvo que el usuario tenga ambos. Sin `priceOverride` el `price` se ignora y manda el motor; sin permiso → 403; sin motivo → 400. El **precio autorizado** se usa en la línea, subtotal, IVA, total y **asiento de venta**; el **kardex/COGS** de la FVE directa sigue al costo promedio (la cantidad no cambia); el **descuento automático** de esa línea deja de aplicarse (un descuento manual capturado sí se calcula sobre el autorizado); la traza `precioOrigen → precioAplicado`, motivo y autorizador queda en `AuditLog` (`priceOverrides`), **sin columnas nuevas** en la factura; el ticket muestra el precio autorizado |
| **Mismo supervisor para varias excepciones** | — | Un solo `supervisor` autoriza crédito (`credit:override`), descuento (`discounts:authorize`) y precio (`sales:price-override`) en la misma venta; el backend valida las credenciales una vez y exige `pos:supervisor` + cada permiso; si falta uno → **403 nombrando `pos:supervisor` y el permiso**. Toda excepción exige un autorizador **supervisor** (`pos:supervisor` + permiso; `*:*` pasa); el vendedor sin `pos:supervisor` no autoriza |

- **Autorización atada al valor:** cambiar el descuento manual (o la cantidad/precio que cambie el
  `%` de un descuento por monto) invalida la autorización de descuento; cambiar el cliente invalida
  cupo, excepción de crédito, autorización de descuento y los precios manuales; volver a editar un
  precio manual exige de nuevo el motivo y, si el usuario no tiene el permiso, las credenciales del
  supervisor (el POS prellena las ya capturadas en la venta).
- **Gestión de socios:** el alta rápida reutiliza el maestro y sus validaciones (código, cuentas
  por defecto, bloqueo/vigencia); el POS no edita la ficha ni crea cupos. El socio nuevo es un
  socio normal para el resto del ERP.
- **Límites declarados (1.3-b):** tope de descuento **por tenant** (no por cajero individual); solo
  descuento **manual de línea** (no hay descuento manual de cabecera nuevo en el POS y el
  automático no se toca); la traza del precio manual va en `AuditLog` (sin columnas nuevas en la
  factura); el alta rápida solo captura nombre/NIT/teléfono/email (sin cupo/cuentas/tipo/
  condiciones); el POS no edita el maestro; sin migración de esquema; sin E2E UI nuevo; lo de
  1.2-b/1.3-a sigue vigente (FRV física, tarjeta, conciliación manual del QR, etc.).

Ver [cap. 13 §5 — Vender](../user-manual/13-pos.md#5-vender),
[cap. 13 §12 — Roles](../user-manual/13-pos.md#12-roles-cajero-pos_supervisor-y-administrador) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §14.

### POS → terminal con almacén/serie/formato y reporte de caja (Incremento 1.4; cierre de Fase 1)

El terminal deja de ser solo «código + sucursal»: puede fijar **almacén**, **serie de facturación**
y **formato de impresión** (opcionales). El POS **no agrega un documento ni un asiento**: sigue
emitiendo la misma **FVE directa** o **FRV con entrega pendiente** (V1/V2/V3) y la misma **NC**. Lo
que cambia es **dónde nace** el documento (sucursal del terminal, siempre), **con qué almacén**
descarga el stock, **con qué serie** se numera y **en qué formato** sale el PDF.

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Terminal con almacén** (`PosTerminal.warehouseId`) | Configuración del terminal (sin documento) | El POS usa ese almacén y lo bloquea; el backend rechaza la venta con otro almacén. Afecta el **kardex/stock** de la venta; **no** cambia la sucursal del documento ni el asiento. Si el terminal no lo define, rige el almacén del usuario/seleccionado (Fase 0) |
| **Terminal con serie** (`documentSeriesId`, `SALE_INVOICE`) | Configuración del terminal; la **misma Sale Invoice** | Las facturas POS se numeran con la serie del terminal si está definida (el motor valida vigencia/tipo/sucursal); si no, con el motor de series. La **venta menor** (Art. 16) conserva `POS-` y **no** usa la serie del terminal; los documentos históricos no se renumeran |
| **Terminal con formato** (`printFormat` `ROLLO`/`CARTA`/`null`) | Presentación del PDF | Formato del **ticket** y del **Corte X / Cierre Z** (o rollo por defecto). No cambia importes, arqueo, asiento ni libros |
| **Reporte de caja** (`GET /pos/reports/cash`) | Consulta de lectura (sin documento) | Filtros **Sucursal**, **Estado de sesión** (`OPEN`/`CLOSED`) y **Producto** además de Desde/Hasta, Terminal y Cajero; CSV/PDF con los filtros. No genera asiento ni cambia las fórmulas: mismas exclusiones (anuladas y consolidadas), movimientos `POSTED`, `CLOSED` con esperado persistido y contado/diferencia solo de `CLOSED`. Con **Producto**, las ventas/cobros se acotan a las facturas que contienen el artículo, pero **esperado/contado/diferencia** son de la sesión completa (§10.3 del cap. 13) |

- **Precedencia:** sucursal = la del terminal (obligatoria; el documento nace ahí); **almacén** = el
  del terminal si está definido, si no el del usuario/seleccionado; **serie** = la del terminal si
  está definida, si no el motor de series (la venta menor conserva `POS-`); **formato** = el del
  terminal si está definido, si no rollo. Sin configuración = comportamiento de la Fase 0.
- **Validaciones en servidor:** almacén o serie de otra sucursal, serie inactiva o de otro tipo, o
  cambio de sucursal con configuración incompatible → error que nombra el campo/sucursal; la venta
  con otro almacén que el del terminal se rechaza.
- **Límites declarados (1.4):** el reporte no tiene filtro dedicado por **método de pago** ni
  **drill-down/reimpresión** desde el reporte; su exportación es **PDF/CSV** (el Corte X / Cierre
  Z de la sesión puede salir por el **agente local ESC/POS** desde 2.4, ver «POS → impresión y
  cajón» en §2). El
  **Incremento 1.4 cierra la Fase 1**; la **Fase 2 está en curso** con los **Incrementos 2.1
  «venta en espera»** (no es un documento; ver «POS → venta en espera» en §2) y **2.2 «pedido y
  cotización»** (documentos de Ventas; ver «POS → pedido y cotización» en §2), **2.3 «propina en
  el cobro»**, **2.4 «impresión y cajón»** (no son documentos: ver «POS → impresión y cajón» en
  §2), **2.5 «lealtad, cupones y regalos»** (viven dentro de la factura del POS; ver «POS →
  lealtad, cupones y regalos» en §2) y **2.6 «delivery»** (vive en el POS; su factura es una FVE
  directa con envío; ver «POS → delivery» en §2) y **2.7 «cobro en moneda extranjera y caja por
  moneda»** (la divisa es medio de cobro; la factura sigue en moneda local; ver «POS → pago en
  divisa» en §2) y **2.9 «offline / contingencia»** (el comprobante `CONT-…` no es factura; la
  factura POS nace al sincronizar; ver «POS → comprobante de contingencia → sincronización →
  factura POS» en §2) implementados.
  Siguen fuera
  los límites de 1.2-b/1.3 (FRV física desde el POS, reembolso en tarjeta, cambio asistido, etc.)
  y lo que falta de Fase 2 (**2.8 QR bancario**, e-facturación, **2.10 verticales**); de
  multi-moneda queda **2.7-b** (facturación, CxC, revaluación y NC en moneda extranjera).

Ver [cap. 13 §2 — Terminales POS](../user-manual/13-pos.md#2-terminales-pos),
[cap. 13 §10 — Reporte de caja](../user-manual/13-pos.md#10-reporte-de-caja) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §15.

---

### POS → venta en espera: aparcar, retomar y descartar (Incremento 2.1 de Fase 2)

El POS puede **aparcar** el carrito actual (cliente + líneas) y **retomarlo** después, o
**descartarlo**. Aparcar **no es un documento ni un hecho contable**: es un **borrador de carrito**
guardado en la terminal, del cajero que lo aparcó. La factura nace recién al **retomar** y
**completar** la venta con el flujo normal del POS (`POST /pos`).

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Aparcar** (`POST /pos/parked-sales`) | Venta en espera (sin factura) | Guarda cliente, líneas, total estimado, nota, terminal, cajero y vencimiento (`posParkedSaleTtlMinutes`). **No** crea factura, cobro, movimiento de caja, stock/kardex, numeración ni asiento; **no reserva stock**. Deja `AuditLog` (trazabilidad) |
| **Listar** (`GET /pos/parked-sales`) | Consulta de lectura | Solo las **ACTIVE** no vencidas del ámbito: las propias de la terminal actual; un **supervisor** (`pos:supervisor`/`*:*`) puede ver las de otros cajeros de la **misma terminal** («Ver de otros cajeros»). No se ven desde otra terminal |
| **Retomar** (`POST /pos/parked-sales/:id/resume`) | Consume la venta en espera (no es documento) | Reconstruye el carrito (cliente, líneas, descuentos manuales/automáticos y precio manual con su motivo). Es **atómico**: no se retoma dos veces. Si no se completa la venta, el carrito queda en el POS y se puede volver a aparcar. No genera asiento |
| **Descartar** (`DELETE /pos/parked-sales/:id`) | Baja lógica de la venta en espera | La marca **DISCARDED** (historia). **No es anulación fiscal** ni mueve stock/caja; requiere `pos:create` (no `pos:cancel`). Deja `AuditLog` |
| **Completar la venta retomada** (`POST /pos`) | **FVE directa** (V2) o **FRV** (V1/V3), como cualquier venta POS | Recién aquí nace la factura: stock/kardex (FVE), numeración/serie, caja/cobros, asiento, IVA, CxC si hay crédito y reporte. Precios, stock, cupo y series se **revalidan**; la autorización de supervisor no se guarda y se pide de nuevo al cobrar |
| **Vencimiento (TTL)** | `expiresAt` | Al vencer desaparece de la lista y no se puede retomar; sin cron, se resuelve al listar/retomar/descartar. Las vencidas, descartadas y retomadas quedan como historia (sin purga en 2.1) |

- **Caja y cierre:** cerrar caja **no borra** las ventas en espera ni las suma al arqueo, al
  esperado, a las ventas del día ni al reporte de caja; al completar la venta retomada se registra
  como cualquier venta del POS. Aparcar exige caja abierta en la terminal; retomar y descartar no
  la exigen en el backend.
- **Contabilidad:** aparcar, retomar y descartar **no generan asiento**; la venta retomada sigue
  el flujo normal (§1). El `AuditLog` de la venta en espera es trazabilidad, no asiento; **sin
  vínculo** factura↔venta en espera.
- **Límites declarados (2.1):** no reserva stock; no se retoma dos veces; sin edición de la venta
  en espera (se retoma y se modifica en el carrito); la autorización de supervisor no se guarda;
  sin purga automática; pertenece a una terminal y a un cajero (salvo supervisor de la terminal);
  sin polling en tiempo real ni compresión de carrito; TTL por empresa.

Ver [cap. 13 §5.10 — Venta en espera](../user-manual/13-pos.md#510-venta-en-espera-aparcar-retomar-y-descartar),
[cap. 10 §5](../user-manual/10-tesoreria.md#5-caja-y-pos) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §16.

---

### POS → pedido y cotización: guardar y convertir (Incremento 2.2 de Fase 2)

El POS puede tomar en el mostrador un **pedido** o una **cotización** y convertirlos después en
venta. **No se agrega un documento nuevo**: son los mismos **`SalesOrder`** y **`SalesQuotation`**
de Ventas, con su numeración, sucursal y reglas. El **origen POS** queda en
`posSessionId`/`posTerminalId` (la sesión y la terminal donde nacieron) y `createdById` = cajero;
el POS los lista por su terminal y en **Ventas** se ven como cualquier pedido/cotización.

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Guardar pedido** (`POST /pos/orders`) | `SalesOrder` (`SALES_ORDER`) con origen POS | Numeración y sucursal del motor; `posSessionId`/`posTerminalId`, `createdById` = cajero; almacén efectivo de la terminal/usuario; `notes` (nota del cajero) y `customerRef` opcionales. **No** crea factura, cobro, movimiento de caja, kardex, serie de factura ni asiento; el pedido **compromete existencia** (`stockCommitted`, como todo pedido de Ventas: baja el disponible mientras está abierto y se libera al entregarlo o facturarlo como venta directa y al cerrarlo o cancelarlo; en una FRV sigue comprometido hasta la entrega). Deja `AuditLog` |
| **Guardar cotización** (`POST /pos/quotations`) | `SalesQuotation` (`SALES_QUOTATION`) con origen POS | Igual que el pedido y, además, `validUntil` (vencimiento opcional, informativo) y **`stockQuoted`** (regla de Ventas: referencial, no bloquea stock). **No** factura ni genera asiento |
| **Lista «Pedidos y cotizaciones»** (`GET /pos/sales-docs`) | Consulta de lectura | Solo documentos **originados en el POS** (`posSessionId != null`) de la **terminal activa**; pedidos y cotizaciones mezclados por fecha; `limit` 20 por defecto (máx. 50). No muta nada |
| **Cotización → pedido** (`POST /pos/quotations/:id/to-order`) | Un `SalesOrder` con **todas** las líneas; `quotationId` = la cotización | Reutiliza el motor de conversión de Ventas (valida precios, impuestos y las reglas del pedido); **todo-o-nada**; actualiza el estado de la cotización como Ventas y recalcula `stockQuoted`; el pedido nuevo nace con el origen POS actual. **Sin asiento** ni stock físico |
| **Pedido → venta** (cargar el pedido al carrito y cobrar con `POST /pos` con `orderId`) | **FVE directa** (V2) o **FRV** (V1/V3), como cualquier venta POS | La factura enlaza **`orderId`** en la cabecera y **`orderItemId`** (+ `baseDocType`/`baseDocId`/`baseLineId`) en las líneas; el pedido actualiza su progreso (`invoiceStatus`, `deliveredQty`/`invoicedQty`, `openQty` y estado). Stock y asiento se mueven **una sola vez** (la factura); el pedido no genera un segundo asiento |
| **Cotización → venta** (atajo de la lista) | `to-order` y luego carga del pedido al carrito | Se cobra como cualquier pedido; el asiento es el de la factura |
| **Imprimir** (`GET /pos/sales-docs/:type/:id/pdf`) | PDF de **pedido** o **cotización** | Reutiliza el generador de PDF de Ventas; solo lectura; no crea asiento |

- **Trazabilidad:** la factura nace por el **camino único** `POST /pos` con `orderId`; las líneas
  llevan `orderItemId` y el mapa de documentos enlaza **pedido → factura**. La conversión
  **cotización → pedido** enlaza por `quotationId`. La venta normal y el flujo retirado de
  reserva-final no cambian.
- **Stock y asiento (sin doble efecto):** guardar pedido/cotización no mueve stock físico ni crea
  asiento; el pedido **compromete existencia** (`stockCommitted`, como todo pedido de Ventas) y la
  cotización solo actualiza `stockQuoted` (referencial); la factura mueve el kardex y el asiento
  una sola vez. La cotización **vencida** se puede convertir (el motor re-precio como en Ventas).
- **Límites (2.2):** sin cobro/anticipo en el pedido ni en la cotización (el cobro es al convertir
  a venta); sin editar el pedido desde el POS (se edita en Ventas o se ajusta en el carrito al
  convertirlo); sin conversión parcial desde el POS; vencimiento informativo; lista acotada a la
  terminal activa y a documentos recientes; sin impresión ESC/POS (PDF); sin cambios de RBAC de
  Ventas.
- **Anulación/cancelación:** siguen las reglas del documento en Ventas; la anulación del pedido o
  de la cotización no genera asiento (no lo generó su creación).

Ver [cap. 13 §5.11 — Pedidos y cotizaciones desde el POS](../user-manual/13-pos.md#511-pedidos-y-cotizaciones-desde-el-pos),
[cap. 06 §3 — Cotizaciones](../user-manual/06-ventas.md#3-cotizaciones),
[cap. 06 §4 — Pedidos de venta](../user-manual/06-ventas.md#4-pedidos-de-venta) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §17.

---

### POS → propina en el cobro (Incremento 2.3 de Fase 2)

La propina es un **importe único** (`tipAmount`) que el cliente deja al personal **sobre el total
de la venta**, con su **forma de pago** propia (`tipPaymentMethod`: **Efectivo**, **Tarjeta**,
**Transferencia** o **QR**). **No agrega un documento comercial ni un cobro**: va **dentro de la
factura del POS** y **se cobra aparte** del total de la factura. La factura sigue siendo una
**FVE directa** (V2) con su numeración, su stock y su asiento único; la **FRV con entrega
pendiente** (V1/V3) **no admite propina** (el checkout la deshabilita y el backend la rechaza).

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Bloque Propina del checkout** | `tipAmount` y `tipPaymentMethod` (sin documento propio) | El cajero escribe el monto o usa **5 % / 10 % / 15 % / Sin propina** (sobre el **Total venta**); elige **Efectivo** (por defecto), **Tarjeta**, **Transferencia** o **QR**; ve **Total venta / Propina / Total a pagar**. La propina **no** cambia **Pagado**, **A crédito**, **Restante** ni el vuelto |
| **Factura del POS** (FVE directa; la FRV no admite propina) | `SaleInvoice` normal + `tipAmount`/`tipPaymentMethod` | El **total de la factura**, `paidAmount`, `balanceDue`, la **CxC**, el **IVA** y el **IT** **no** incluyen la propina. Los pagos reales + el crédito siguen cubriendo exactamente el total de la factura. La propina no crea `IncomingPayment`, `PaymentReconciliation` ni `DocumentLink` |
| **Asiento de la factura** | Las de **siempre** + **dos líneas** de propina | **Dr Caja** (`INCOMING_PAYMENT / CASH`, efectivo) o **Dr Banco** (`INCOMING_PAYMENT / BANK`, tarjeta, transferencia y QR) según la forma de pago / **Cr Ingresos por Ventas** (`SALES_REVENUE`) por `tipAmount`, con descripción `Factura Venta <código> — Propina`. Débitos = créditos = `total + tipAmount`; **sin** CxC, IVA, ICE, IT ni COGS |
| **Ticket / PDF** (carta y rollo) | PDF de la factura/FRV | Con propina > 0 muestra **«Propina:»** y **«Total a pagar:»** (`total + propina`) **aparte** del total fiscal; con propina 0 se ve igual que antes. El ticket del POS es el PDF de la factura en el formato del terminal |
| **Arqueo y Corte X / Cierre Z** | `tipsTotal` (Σ de facturas activas), `cashTips` (Σ en efectivo) | El **efectivo esperado** incluye la propina en **efectivo** (`cashTips`); la de tarjeta, transferencia o **QR** no toca el cajón. El desglose por método incluye la propina en su método; **Ventas totales** sigue **sin** propina. El **PDF** del X/Z muestra **Propinas:** y **Propinas en efectivo:** y la columna **Propinas** del desglose; en pantalla no hay fila/columna «Propinas» aparte (el esperado y el **Monto** ya la incluyen) |
| **Reporte de caja** (`GET /pos/reports/cash`) | `totals.tips`, `byCashier.tips`, `byMethod[].tips`, `cashSales` | La propina se publica aparte y en **Por método** en la **API**, el **CSV** y el **PDF**; **Efectivo** incluye la propina en efectivo; **Ventas totales**/`salesTotal` **sin** propina. El **CSV** y el **PDF** muestran **Propinas**; en pantalla no hay fila/columna «Propinas» aparte (el **Efectivo**, el **Esperado** y el **Monto** ya la incluyen) |
| **Anular** la factura (con supervisor, dentro del plazo) | `SALE_INVOICE` → `CANCELLED` + asiento espejo | Revierte el asiento **completo** (líneas de propina incluidas) y los cobros aplicados; la factura deja de contar en el arqueo y en el reporte (también la propina en efectivo) |
| **Nota de Crédito** (parcial o total, POS o Ventas) | `SalesCreditNote` (§2) | Acredita venta, IVA y CxC, pero **no revierte la propina**: la propina sigue en la factura, en el arqueo y en el reporte. Regla: la propina corresponde al servicio ya prestado |

- **Cuándo no se admite:** la propina **no** se admite en ventas a **crédito** (algún pago
  `credit`), en **facturas de reserva** (`isReserve = 'Y'`) ni en **ventas menores**
  (`isMinorSale`). El checkout deshabilita el bloque con el motivo («La propina no se admite en
  ventas a crédito.» / «…en facturas de reserva.» / «…en ventas menores.») y el backend responde
  **400** con el mismo literal; la venta no se registra.
- **Sin tope, motivo ni propina por ítem**, **sin** propina fuera del POS (**Ventas**) y **sin**
  propina en pedidos ni cotizaciones (no cobran; se registra al convertirlos a venta).
- **Sin cuenta, `EntryType` ni mapeo nuevos** y **sin ajuste ni interruptor por empresa**: la
  propina está siempre disponible en el checkout del POS.
- **Sin reparto:** la propina es ingreso de la empresa y no se reparte entre el personal en 2.3.
- **Sin documento ni movimiento de caja de propina:** se revierte con la **anulación** de la
  factura; no hay una vía propia de reembolso.
- **Ventas (módulo):** la factura de Ventas no captura propina; su asiento no cambia.

Ver [cap. 13 §5.12 — Propina en el checkout](../user-manual/13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2),
[cap. 10 §5.5 — Propina en la caja](../user-manual/10-tesoreria.md#55-propina-en-la-caja-arqueo-corte-xz-y-reporte-de-caja),
[cap. 06 §7 — Facturas de venta](../user-manual/06-ventas.md#7-facturas-de-venta) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §18.

---

### POS → impresión y cajón (Incremento 2.4 de Fase 2)

La **impresión y el cajón** **no agregan un documento comercial ni un flujo de facturación**:
imprimen el ticket, el Corte X, el Cierre Z y la prueba con los **mismos datos** del PDF y abren
el cajón. La venta sigue siendo una **FVE directa** (V2) o una **FRV con entrega pendiente**
(V1/V3) con su stock y su asiento únicos; el Corte X/Z y la prueba **no son documentos**.

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Terminal: impresión y cajón** (`printTransport`, `printerName`, `drawerPrinterName`, `printAgentUrl`, `paperWidth`, `printCopies`, `drawerEnabled`, `drawerOnEverySale`, `printFormat`) | Configuración de `PosTerminal` | No crea documentos ni asientos; decide el **transporte** (`BROWSER` PDF/driver o `AGENT` ESC/POS de rollo 58/80), el **formato** (rollo/carta/media carta) y si hay **cajón**. `BROWSER` por defecto; sin cajón no hay apertura |
| **Ticket** (`POST /pos/print-jobs {kind:'ticket'}`) | Mismo contenido del PDF de la factura/FRV | Sale por **ESC/POS** (agente) o **PDF** (navegador); **no** crea factura, cobro, stock, movimiento de caja ni asiento. Con propina la muestra aparte, como el PDF |
| **Corte X / Cierre Z** (`kind:'corte-x'` / `'cierre-z'`) | Mismos datos del reporte de sesión PDF (`getSessionReport`) | Solo salida (agente o PDF); **no** cierra ni reabre la caja, no cambia arqueo ni asiento. El Corte X exige sesión `OPEN`; el Cierre Z, `CLOSED` (y cuenta una impresión por orden); la reimpresión conserva sello y contador |
| **Prueba de impresión** (`kind:'test'`) | Ticket de prueba de la terminal | Sin documento ni efecto contable; usa la configuración guardada de la terminal |
| **Cajón** (`POST /pos/drawer/open` → agente `/drawer`) | `AuditLog` **`POS_DRAWER_OPEN`**, `CREATE`, `entityId: invoiceId ?? 0`, `changes.after: {terminalId, terminalCode, sessionId, source, invoiceId, printerName, drawerPrinterName}` y `changes.reason` **«Apertura de cajón por cobro»** / **«Apertura manual de cajón»** | **No es un documento, ni un movimiento de caja, ni un asiento.** Se audita la apertura **ordenada**; el éxito físico del pulso lo reporta el agente al navegador y no se audita aparte. **No** cambia el arqueo ni el esperado |
| **Fallback** (agente/impresora fallan) | PDF equivalente + aviso **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** | La venta ya registrada **no se bloquea**; el cajón fallido tampoco bloquea la venta (aviso **«No se pudo abrir el cajón: <motivo>»**) |
| **Zebra/ZPL** | No implementado | Una Zebra que solo hable **ZPL** se imprime por **`BROWSER`** (driver/PDF rollo); el pulso ESC/POS no abre un cajón colgado de una Zebra ZPL |

- **Sin cambios de importes, IVA, stock, arqueo ni asientos:** imprimir o abrir el cajón no altera
  la factura, el cobro, el kardex ni la contabilidad. La configuración de la terminal es
  **aditiva** (campos nuevos y `MEDIA_CARTA`); sin tocar documentos históricos.
- **Sin auto-impresión del ticket** al cobrar: el ticket se imprime con el botón; el **cajón** sí
  se abre en cada cobro si `drawerEnabled && drawerOnEverySale`.
- **Sin hardware en el repo:** las pruebas del agente son con `--dry-run` (`.bin`); el spool real
  no se probó sin hardware.

Ver [cap. 13 §5.13 — Impresión y cajón](../user-manual/13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2),
[cap. 10 §5.6 — Impresión y cajón](../user-manual/10-tesoreria.md#56-impresión-y-cajón-corte-xz-y-auditoría-de-aperturas),
[guía del agente de impresión](guia-agente-impresion-pos.md) y
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md).

---

### POS → lealtad, cupones y regalos (Incremento 2.5 de Fase 2)

La **lealtad, los cupones y los regalos** **no agregan un documento comercial ni un flujo de
facturación**: viven **dentro de la factura del POS**, que sigue siendo una **FVE directa**
(V2) normal. No hay lealtad en **facturas de reserva** (FRV), **ventas menores**, **pedidos**,
**cotizaciones** ni **venta en espera**; el POS bloquea aparcar con lealtad
(`Quita el cupón, los puntos y los regalos antes de aparcar la venta.`).

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Configuración del programa** (`PosLoyaltyConfig`, 1 fila/empresa) y **cupones** (`PosCoupon`) | Configuración y maestro; `GET`/`PATCH /pos/loyalty/config`, `GET`/`POST`/`PATCH`/`DELETE /pos/loyalty/coupons` | **No** generan asiento, factura, stock ni caja. Sin fila o con `enabled = false`, el programa está **apagado** y el POS se ve igual que antes. Auditoría `POS_LOYALTY_CONFIG` y `POS_COUPON`; un cupón con canjes **no se elimina** (409): se desactiva |
| **Vista previa** (`POST /pos/loyalty/preview`) | Cálculo sin escritura | Devuelve descuento de cupón/puntos, regalo, topes y `totalAfter`; **no** crea documentos ni movimientos; mismos errores/literales que la venta |
| **Venta POS con lealtad** (`POST /pos` con `couponCode`, `loyaltyPointsRedeemed`, `gifts`) | La **misma** `SaleInvoice` (FVE directa) con campos nuevos: `posCouponId`, `posCouponCode`, `posCouponDiscountAmount`, `posPointsRedeemed`, `posPointsDiscountAmount`, `posPointsEarned` | **Cupón y puntos** = descuento comercial: bajan el total (`total = base − cupón − puntos` exacto), el ingreso y el IVA/IT (base descontada); **no** son cobro ni movimiento de caja. **Regalo** = línea a precio 0 (`isGift`, `giftReason`, `giftSource` `COUPON`/`MANUAL`): mueve **stock/kardex al costo promedio** y su costo va a **COGS/gasto**; no cambia el total. La factura conserva su asiento único (neto) y su stock; **sin cuentas ni `EntryType` nuevos** |
| **Movimientos de puntos** (`PosLoyaltyMovement`: `ACCRUAL`, `REDEMPTION`, `REVERSAL`, `EXPIRY`) | Movimientos de lealtad; el saldo es su **suma** (puede ser **negativo** tras una reversión de puntos ya gastados) | **No** son un documento comercial ni generan asiento; `ACCRUAL` nace al vender (cliente identificado), `EXPIRY` se materializa de forma perezosa (FIFO) al leer/canjear/vender (el punto vence cuando `expiresAt < hoy`; el día `expiresAt` es el último de uso; `pointsExpiringSoon` = próximos 30 días). Clave idempotente `reversalKey` (`EXP:<id>`, `CANCEL:<factura>:ACCRUAL`/`:REDEEM`, `NC:<NC>:ACCRUAL`/`:REDEEM`) |
| **Redención de cupón** (`PosCouponRedemption`, `ACTIVE`/`REVERSED`) | Uso del cupón en la factura | Un cupón **por venta**; los usos (`usedCount`/`remainingUses`) se **derivan** de las redenciones `ACTIVE` (no hay columna contador). La anulación o la **NC total** la pasan a `REVERSED` y el cupón **vuelve a estar disponible**; la **NC parcial** no lo libera hasta `ratio = 1` |
| **Anulación / NC** de la factura | El motor existente revierte asiento, stock y COGS (incluidas las líneas de regalo); la lealtad revierte en sus movimientos | **Anulación** y **NC total**: `REVERSAL` −`posPointsEarned` (todo), `REVERSAL` +`posPointsRedeemed` (todo), cupón liberado. **NC parcial**: `ratio = min(1, Σ NC no anuladas / total)`; `floor(puntos × ratio)`, solo el **delta**; **sin** asiento de lealtad. El saldo puede quedar **negativo** si el cliente ya gastó los puntos. Auditoría `POS_LOYALTY_REVERSAL` (`CREATE`) |
| **Reporte de lealtad** (`GET /pos/loyalty/report?from=&to=`) | Consulta de lectura; **no** es un documento | Facturas **no anuladas** del rango (por defecto hoy; `to` inclusivo; rango invertido → `El rango de fechas es inválido: "<from>" es posterior a "<to>"`): `invoicesWithLoyalty`, `pointsEarned`, `pointsRedeemed`, `couponsUsed`, `couponDiscount`, `pointsDiscount`, `giftsQty` (Σ cantidades de regalo), `giftsCost` (Σ `totalCost` de líneas de regalo) y `byCoupon` (sobre redenciones `ACTIVE`, por usos desc y código asc). **No** es el Reporte de caja ni mueve el arqueo |
| **Regalo manual** (`POST /pos`, `gifts[]`) | Línea de la factura + `AuditLog` `POS_LOYALTY_MANUAL_GIFT` | Exige `allowManualGift`; con `manualGiftRequiresSupervisor = true` (default) pide supervisor con `pos:supervisor` (403 si falta); motivo `1..120`; cantidad `1..maxGiftQtyPerLine`. **No** es un permiso nuevo |
| **Caja y tesorería** | Sin documento ni movimiento de caja | La lealtad **no es caja**: el canje es un descuento, no un cobro; el efectivo esperado, el arqueo y el **Reporte de caja no cambian**; el cobro se registra por los medios de siempre sobre el **total ya descontado** |

- **Sin cambios de importes fuera de la base descontada:** el IVA/IT, el total y el asiento salen del
  motor único sobre la base ya descontada; el **descuento manual** sigue con su tope y su
  autorización (cupón y puntos **no** cuentan contra ese tope).
- **Sin documento, asiento ni `EntryType` nuevos:** la factura es la de siempre con campos nuevos;
  la reversión de lealtad no genera asiento; los regalos van al COGS/inventario existentes.
- **Límites:** sin pasarela externa ni app de fidelidad; sin ajuste manual de puntos; sin puntos
  por producto/campaña; sin cupones por producto/categoría; sin historial de movimientos por
  cliente en la UI; sin lealtad en pedidos, cotizaciones, ventas menores, reservas ni venta en
  espera.

Ver [cap. 13 §5.14 — Lealtad, cupones y regalos](../user-manual/13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2),
[guía de lealtad, cupones y regalos](guia-lealtad-cupones-pos.md),
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §20 y
[cap. 10 §5.7 — Lealtad, cupones y regalos: no son caja](../user-manual/10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja).

---

### POS → delivery (Incremento 2.6 de Fase 2)

El **delivery** **no agrega un documento comercial del ERP**: el reparto (`PosDelivery`) **vive en
el POS** y **no genera `SalesOrder` ni `DeliveryOrder`** (tampoco entrega parcial ni reserva de
stock). La **factura del reparto** es una **FVE directa** normal (V2: mueve stock y contabiliza en
la propia factura), con los **ítems inventariables** + la **línea de servicio de envío**
(`SaleInvoiceItem.isDeliveryFee = true`; precio = tarifa de la zona, cantidad 1, sin descuento, sin
stock, con el indicador de IVA del artículo de envío). El **envío** es **ingreso por servicio** con
su IVA; la factura aparece en **Ventas → Facturas de Venta** como cualquier venta POS.

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Configuración** (`PosDeliveryConfig`), **zonas** (`PosDeliveryZone`) y **repartidores** (`PosCourier`) | Configuración y maestros del POS (`/pos/delivery/config`, `/pos/delivery/zones`, `/pos/delivery/couriers`) | **No** generan asiento, factura, stock ni caja. Sin fila o con `enabled = false`, el POS **no muestra** el modo Delivery. Auditoría `POS_DELIVERY_CONFIG`; eliminar una zona/repartidor con repartos → **409** (desactivar) |
| **Reparto** (`PosDelivery`) | Documento operativo del POS: `DEL-000001`, estado `PENDING`/`PREPARING`/`ON_THE_WAY`/`DELIVERED`/`NOT_DELIVERED`/`CANCELLED`, política `PREPAID`/`COD`, ítems (snapshot), zona, repartidor, tarifa, propina informativa | **No** es un documento comercial ni genera asiento por sí mismo. **Prepago:** la factura (y su stock, asiento y cobro) nace **al crear**. **COD:** al crear solo hay **estimación** (sin factura, stock, asiento ni cobro); la factura nace **al entregar**, con el **total recalculado** en la **sesión abierta** y el cobro correspondiente. **Sin reserva de stock** en COD |
| **Estados** (`PENDING → PREPARING → ON_THE_WAY → DELIVERED / NOT_DELIVERED`; `CANCELLED` desde `PENDING` o `PREPARING`) | Transiciones estrictas con auditoría `POS_DELIVERY` (`CREATE`/`UPDATE`) | `ON_THE_WAY` exige repartidor si `requireCourier`; `NOT_DELIVERED` y `CANCELLED` son terminales y no se reabren; `attempts` cuenta el intento fallido; no se salta `PREPARING` |
| **No entregado / cancelado COD** | Sin factura, stock ni cobro | **Nada que revertir**, **sin asiento**; el reparto queda `NOT_DELIVERED`/`CANCELLED` |
| **No entregado / cancelado prepago** | Se **anula la factura** con el flujo de anulación del POS (supervisor con `pos:supervisor` + `sale-invoices:cancel`) | Revierte **pagos, stock/kardex, asiento y lealtad** (asiento espejo completo, incluida la línea de envío) y saca la factura `CANCELLED` del arqueo. **No es una NC**; si la anulación falla, el reparto **no** cambia de estado |
| **Comprobante de entrega** (`GET /pos/deliveries/:id/receipt`) | PDF de entrega/firma (carta/rollo/media-carta) | **No** es un documento comercial ni reemplaza la factura; **no** genera asiento, stock ni caja. Con `saleInvoiceId` referencia la factura |
| **Propina al repartidor** (`courierTipAmount`) | Informativa, en el reparto | **No** integra total, pagos, factura, asiento ni arqueo; no hay cuenta ni `EntryType` nuevos. **No confundir** con la propina del cajero (2.3), que va dentro de la factura POS |
| **Reporte de delivery** (`GET /pos/delivery/report?from=&to=`) | Consulta de lectura, **por reparto** | Totales (`deliveries`, `pending`, `preparing`, `onTheWay`, `delivered`, `notDelivered`, `cancelled`, `salesTotal`, `deliveryFees`, `courierTips`), `byCourier` y `byZone`; `salesTotal`/`deliveryFees`/`courierTips` solo de los **`DELIVERED`**; `byCourier`/`byZone` incluyen los **no cancelados**. **No** es el Reporte de caja ni genera asiento |
| **Caja y tesorería** | Cobro POS de la factura | **Prepago:** el cobro entra en la **sesión de creación**. **COD:** el cobro entra **al entregar**, en la sesión abierta; el repartidor **rinde el efectivo** a caja (supuesto operativo declarado). La propina al repartidor queda **fuera del arqueo**; no hay `corte X/Z` de delivery |

- **Sin cuentas ni `EntryType` nuevos:** el envío es **ingreso por servicio** con el IVA de su
  artículo; los ítems mueven stock/kardex y COGS como cualquier FVE directa; la propina al
  repartidor no tiene asiento.
- **No confundir con Ventas:** el reparto no crea pedido ni entrega del ERP; su factura es la venta
  POS normal y, si el cliente devuelve un reparto **entregado**, la corrección es la anulación o NC
  de esa factura (como cualquier factura).
- **Límites:** reparto propio (sin integración automática con apps/TMS/rutas/notificaciones),
  direcciones como texto, solo artículos inventariables simples, sin lealtad canjeable (sí
  acumulación automática), sin propina del cajero, sin entregas parciales ni reapertura, sin
  `corte X/Z` propio. La ampliación **2.6-b** (siguiente sección) agrega, **apagadas por defecto**:
  propina real al repartidor (efectivo directo al entregar), reserva de stock en COD, tarifa por
  distancia y canal externo / apps con comisión informativa; con los interruptores apagados, rige
  este límite.

Ver [cap. 13 §5.15 — Delivery](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2),
[guía de delivery](guia-delivery-pos.md),
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §21 y
[cap. 10 §5.8 — Delivery: cobro contra entrega, prepago y arqueo](../user-manual/10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).

---

### POS → delivery avanzado (Incremento 2.6-b de Fase 2)

El **Incremento 2.6-b** amplía el **reparto del POS** con cuatro funciones **opcionales y apagadas
por defecto**: **propina real al repartidor** (`courierTipReal`), **reserva de stock en repartos
COD** (`reserveStockOnCod`), **tarifa por distancia** (`distanceFeeEnabled`, `distanceBaseKm`,
`distanceFeePerKm`) y **canal externo / apps** con comisión informativa
(`externalChannelsEnabled`, `appCommissionPct`). **No agrega un documento comercial nuevo** ni
cuentas: la factura del reparto sigue siendo la **misma FVE directa POS** (ítems inventariables +
línea de servicio de envío `isDeliveryFee`, en moneda local); el reparto (`PosDelivery`) se
enriquece con campos aditivos y, con la reserva COD, con una tabla de reserva de stock.

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Reparto** (`PosDelivery`) con campos 2.6-b | `courierTipStatus` (`INFO`/`PENDING`/`PAID`/`VOID`), `courierTipPaidAt`, `distanceKm`, `distanceSurcharge`, `channel` (`POS`/`APP`), `externalApp`, `externalOrderRef`, `commissionAmount`; con la reserva, `PosDeliveryStockReservation` (`ACTIVE`/`CONSUMED`/`RELEASED`) | El reparto **no es un documento de Ventas** ni genera `SalesOrder`/`DeliveryOrder`; su factura sigue siendo la **SaleInvoice POS normal** (ítems + envío), con su asiento y stock/kardex de 2.6 |
| **Factura del reparto** (FVE directa POS: ítems + línea de envío) | Igual que 2.6; con **tarifa por distancia**, `deliveryFee` = tarifa de la zona **+ `distanceSurcharge`**; con **canal APP**, `channel`/`externalApp`/`externalOrderRef` son de gestión y `commissionAmount` es informativa | **Dr CxC / Cr Ventas + IVA** y **Dr COGS / Cr Inventario**; **prepago** al crear, **COD** al entregar; anulación prepago revierte el asiento; COD no entregado/cancelado sin asiento. El **envío** (incluido el recargo por distancia) es ingreso por servicio con el IVA del artículo de envío; sin cuentas ni `EntryType` nuevos |
| **Propina real al repartidor** (`courierTipReal = true`) | `courierTipAmount > 0`: al crear `PENDING`; al **Entregar** `PAID` + `courierTipPaidAt`; al **No entregado/Cancelar** (si `PENDING`) `VOID`; `INFO` si está apagada o la propina es 0 | **No integra** `total`, `payments`, factura, IVA, asiento ni arqueo: la cobra el **repartidor en efectivo al entregar**; `PAID` no se revierte. El reporte agrega `courierTipsPaid`/`courierTipsPending` |
| **Reserva de stock en COD** (`reserveStockOnCod = true`) | `PosDeliveryStockReservation` `ACTIVE` por artículo/almacén al crear un COD; `CONSUMED` al entregar (la factura mueve el stock físico); `RELEASED` al anular/no entregar | **No es un documento ni un asiento**: baja el `stockAvailable` (el POS y el delivery lo respetan); al entregar la factura mueve kardex/COGS como en 2.6; al liberar, el disponible vuelve. Prepago no reserva; sin doble reserva |
| **Tarifa por distancia** (`distanceFeeEnabled = true`) | `distanceKm` obligatoria (`> 0`, `<= 9999`, 2 decimales); `distanceSurcharge = free ? 0 : round2(max(0, km − distanceBaseKm) × distanceFeePerKm)`; `deliveryFee = free ? 0 : round2(feeZona + distanceSurcharge)` | El recargo forma parte del **envío** facturado (línea de servicio con su IVA); se guarda `distanceKm`/`distanceSurcharge`; el re-precio del COD al entregar usa la distancia guardada y la zona/config vigentes (si cambia el total, los pagos deben ajustarse) |
| **Canal externo / apps** (`externalChannelsEnabled = true`) | `channel = APP`, `externalApp` (1..60), `externalOrderRef` (opcional, <= 60), `appCommissionPct` (0..100); `commissionAmount = round2((subtotal + tax) × appCommissionPct / 100)` al crear | **Registro manual, sin integración automática** con la app; la **comisión es informativa**: no integra total, pagos, factura, asiento ni arqueo ni suma a `salesTotal`; se publica en el comprobante, el detalle y el reporte (`byChannel`, `commissionAmount`); snapshot al entregar |
| **Configuración** (`PosDeliveryConfig`: `courierTipReal`, `reserveStockOnCod`, `distanceFeeEnabled`, `distanceBaseKm`, `distanceFeePerKm`, `externalChannelsEnabled`, `appCommissionPct`) | `PATCH /pos/delivery/config` (`pos:edit`) | **No** genera factura, stock ni asiento; deja `POS_DELIVERY_CONFIG` (`UPDATE`, `before`/`after`; sin cambios no audita). Defaults apagados: con los interruptores en `false` el delivery es el de 2.6 |
| **Comprobante / reporte** | Salidas de lectura del reparto y del rango | El comprobante muestra `Distancia: <km> km`, `Recargo por distancia (incluido en envío): Bs X`, `Canal` (`Mostrador`/`App externa`), `App externa`, `Ref. pedido externo`, `Comisión app (informativa): Bs X` y la fila de propina (`Propina al repartidor (cobrada en efectivo por el repartidor): Bs X` / `Propina al repartidor (a cobrar en efectivo al entregar): Bs X` / `Propina al repartidor (anulada): Bs X` / `Propina al repartidor: Bs X`) con `Estado de la propina`; el reporte agrega `courierTipsPaid`, `courierTipsPending`, `commissionAmount` y `byChannel[]` con `{ channel, deliveries, delivered, salesTotal, commissionAmount }` (no cancelados; sumas de `DELIVERED`). **No** generan asiento |

- **Sin cuentas ni `EntryType` nuevos:** la factura del reparto es la de 2.6; la propina real, la
  reserva y la comisión **no contabilizan**; la distancia es parte del envío (ingreso por servicio
  con su IVA).
- **Sin documento nuevo:** el reparto sigue viviendo en el POS; no hay `SalesOrder` ni
  `DeliveryOrder` del ERP; un reparto = una factura; sin entregas parciales ni reapertura.
- **Límites:** propina real **solo efectivo directo** al repartidor (sin tarjeta/transferencia ni
  liquidación; `PAID` no se revierte); reserva de stock **solo COD** (no prepago; no es asiento ni
  caja; si el físico no alcanza al entregar, la entrega falla y la reserva se restaura `ACTIVE`); distancia
  la escribe el **cajero** (sin mapa ni geolocalización; envío gratis ⇒ 0); comisión **informativa**
  y canal APP **manual sin integración** (sin API, webhooks ni importación); sin permisos ni roles
  nuevos; con los interruptores apagados, idéntico a 2.6.

Ver [cap. 13 §5.19 — Delivery avanzado](../user-manual/13-pos.md#519-delivery-avanzado-incremento-26-b-de-fase-2),
[guía de delivery](guia-delivery-pos.md) §21–§27,
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §25 y
[cap. 10 §5.12 — Delivery avanzado: propina real, reserva de stock y arqueo](../user-manual/10-tesoreria.md).

---
### POS → pago en divisa (Incremento 2.7 de Fase 2)

El **cobro en moneda extranjera** **no agrega un documento comercial del ERP**: la **factura**
sigue siendo una **FVE/FRV normal en moneda local** (`SaleInvoice.currency = local`,
`exchangeRate = 1`), con los mismos ítems, precios, impuestos, lealtad y asiento **en Bs**. La
**divisa es el medio de cobro**: cada pago no-crédito/no-abono se registra como un
**`IncomingPayment` en base Bs** por su **equivalente** (`baseAmount`), y el detalle de la divisa
(moneda, importe, tasa congelada, recibido y vuelto) vive en el **`PosPayment`** del POS. La caja
se lleva **por moneda** (`PosSessionCurrency`, `currencyBalances`), sin que ello cree un documento
ni un asiento en divisa.

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Factura** (`SaleInvoice`) cobrada en divisa | **FVE o FRV** normal en **moneda local** (`currency = local`, `exchangeRate = 1`) | **No cambia** por cobrarse en divisa: total, IVA/IT, CxC, lealtad, propina y asiento siguen en **Bs**. La factura **no** se emite en divisa en 2.7; la **factura en moneda extranjera** es el **Incremento 2.7-b** (siguiente sección) |
| **Pago en divisa** (`IncomingPayment` + `PosPayment`) | `IncomingPayment` en base Bs por `baseAmount` + detalle `PosPayment` (moneda, importe, tasa, base, recibido, vuelto, `changeCurrency`, `changeAmount`) | El `IncomingPayment` es el cobro de siempre (**Dr Caja/Banco / Cr CxC**) por el **equivalente en Bs**; el `PosPayment` es **tesorería/POS** (no un asiento en divisa). El pago entra al arqueo por moneda: efectivo según recibido/vuelto; no-efectivo al desglose por método; Σ `baseAmount` = total en Bs |
| **Vuelto** (`changePolicy` `LOCAL` / `PAYMENT`) | `LOCAL` (default): vuelto en **Bs** (`changeAmount = changeBaseAmount`); `PAYMENT`: vuelto en la **divisa** (`changeAmount = cashReceived − amount`), en caja queda lo aplicado | `LOCAL`: entra la divisa completa y sale Bs; `PAYMENT`: la divisa neta que queda es lo aplicado. No es un documento ni un asiento aparte: lo controla el arqueo |
| **Fondo, esperado y conteo por moneda** (`PosSessionCurrency`, `currencyBalances`) | Por sesión y divisa: `openingBalance`, `expectedBalance`, `closingBalance`, `difference`; la sesión publica `currencyBalances` (local incluida) y `expectedTotalBase`/`totalDifferenceBase` | **No** son documentos comerciales ni asientos; `PosSession.expectedBalance`/`difference` siguen en **Bs** y las divisas se publican aparte. La valorización en Bs es **informativa** (tasa del día); **sin revaluación de caja** |
| **Movimiento de caja en divisa** (`PosCashMovement` con `currency`) | Movimiento con moneda, `exchangeRate` y `baseAmount = round(amount × tasa, 2)` | Asiento **en Bs** por `baseAmount` (mismo builder, `INCOMING_PAYMENT / CASH`, sin cuentas nuevas); suma en **su** moneda en el esperado por moneda; el `REFUND` de `Devolver abono` sigue en local |
| **Anulación total** de una factura cobrada en divisa | Reversa de factura + `IncomingPayment` en Bs + fila `PosPayment` `isRefund = true` en **local** por cada pago original | Revierte la factura, el cobro base, el stock/kardex, el asiento y la lealtad; **el efectivo en divisa permanece en caja** y el reembolso se paga en **Bs** (el valor total neto vuelve al de la apertura). **No** es una NC |
| **NC parcial / devolución** | NC de Ventas (§2) que acredita venta/IVA/CxC y genera un **abono**; el reembolso en efectivo es el movimiento `REFUND` local de `Devolver abono` | El reembolso es en **moneda local** por el importe base; la divisa permanece en caja. **Nunca** se reembolsa en divisa; el reembolso por transferencia no mueve caja |
| **Configuración de monedas** (`PosCurrencyConfig`) y tasas (`ExchangeRate`) | Configuración y tasas del ERP (`/pos/currency/config`, `/exchange-rates`) | **No** generan asiento, factura, stock ni caja. La **tasa** la carga el responsable (`exchange-rates:create`/`edit`); el POS la lee y la congela en el pago. Sin fila o con `enabled = false`, el POS queda solo en moneda local. Auditoría `POS_CURRENCY_CONFIG` |
| **X/Z, ticket, PDF y reporte** | Salidas de lectura de la sesión/factura | X/Z con bloques **«Saldos por moneda»** y **«Tasas aplicadas»** solo si hay divisas; ticket/PDF con los pagos en divisa (moneda, tasa, vuelto); Reporte de caja con `byCurrency` y bloque **«POR MONEDA»** en CSV/PDF solo si hay divisas. Sin divisa, salida **idéntica** a 2.6. **No** generan asiento |

- **Sin cuentas ni `EntryType` nuevos:** el asiento es el de la factura, el del `IncomingPayment`
  en Bs, el del movimiento en Bs y los de anulación/NC; no hay cuenta en divisa, revaluación de
  caja ni asiento automático por diferencia de caja.
- **No confundir con Ventas:** la factura cobrada en divisa es la **misma** venta POS en moneda
  local; no hay `SalesOrder`/`DeliveryOrder` ni documento en divisa.
- **Límites de 2.7:** sin crédito ni abono en divisa en el flujo local, delivery y propina en
  local, sin reembolso en divisa (en 2.7 el efectivo extranjero permanece en caja y se reembolsa en
  Bs), sin cambio de tasa por compra/venta, sin conversión de precios, sin QR dinámico (2.8); la
  **facturación en moneda extranjera** (factura en la divisa, CxC ME, revaluación, NC/reembolso en
  la divisa) es el **Incremento 2.7-b** (siguiente sección); la **contingencia offline (2.9)** es
  otro incremento (ver «POS → comprobante de contingencia → sincronización → factura POS» en §2).
  La valorización al arqueo es informativa y no se contabiliza.

Ver [cap. 13 §5.16 — Cobro en moneda extranjera y caja por moneda](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2),
[guía de cobro multi-moneda](guia-multimoneda-pos.md),
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §22 y
[cap. 10 §5.9 — Cobro en divisa y caja por moneda](../user-manual/10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).

---

### POS → factura en moneda extranjera (Incremento 2.7-b de Fase 2)

La **facturación en moneda extranjera** **sí cambia la moneda de la factura**, pero **no agrega un
documento comercial nuevo**: la factura del POS en divisa es la **misma `SaleInvoice`** (FVE directa
POS normal, `isReserve = 'N'`, con numeración y serie de siempre) con **`currency = divisa`**,
**`exchangeRate = tasa`** congelada, **importes e IVA en la divisa** y **columnas base en Bs**
(`*InBaseCurrency`, por `buildDocumentHeaderData`). El asiento se arma en **Bs (base)** con los
motores existentes; la **CxC en moneda extranjera** es el saldo en la divisa y se revalúa con el
módulo existente de Tesorería. Se activa por empresa (`foreignInvoicing`, apagado por defecto) y
**solo** aplica a la **venta en línea con artículos simples** (sin lealtad, propina, delivery,
reserva, pedido, kit, lote/serie, UDF ni precio/descuento manual).

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Factura en divisa** (`SaleInvoice`) | **FVE directa POS normal** con `currency = divisa`, `exchangeRate = tasa`; `subtotal`, `tax`, `total` y precios en la **divisa**; `subtotalInBaseCurrency`, `taxInBaseCurrency`, `totalInBaseCurrency`, `totalDiscountInBaseCurrency` en **Bs**; `paidAmount`/`balanceDue`/`status` en la divisa | Aparece en **Ventas → Facturas de Venta** con su moneda y su tasa; **no** crea un documento en divisa distinto ni `SalesOrder`/`DeliveryOrder`. El IVA se calcula en la divisa con el indicador de la línea local; el asiento es en **Bs (base)** (**Dr CxC / Cr Ventas + IVA**; **Dr COGS / Cr Inventario** si es FVE directa). La CxC en moneda extranjera es el `balanceDue` en la divisa |
| **Pago en la divisa** (`IncomingPayment` + `PosPayment`) | `IncomingPayment` con `currency = divisa`, `exchangeRate = tasa`, `total` en la divisa + detalle `PosPayment` (moneda, importe, tasa, base, recibido, vuelto en la divisa, `changeCurrency = divisa`) | Cada pago real es un cobro de siempre (**Dr Caja/Banco / Cr CxC**) por su **equivalente base** (`round(aplicado × tasa, 2)`). El `PosPayment` es **tesorería/POS** (no un asiento en divisa). El efectivo con vuelto en USD deja en caja lo aplicado; el vuelto en USD no es asiento. **Todos los pagos en la divisa** de la factura; sin pagos en Bs ni en otra divisa, sin vuelto en Bs, sin `advance` |
| **Pago a crédito en la divisa** | Pago `credit` en la divisa (uno solo, cliente identificado, `foreignInvoiceCredit = true`); **no** genera `IncomingPayment` ni `PosPayment` | Deja **CxC en moneda extranjera**: `balanceDue` en la divisa, `status` `OPEN`/`PARTIAL`, `paidAmount` en la divisa. El **cupo** se mide en **Bs** (`totalInBaseCurrency`, `CreditService`); la excepción con supervisor (`pos:supervisor` + `credit:override`) audita `CREDIT_OVERRIDE` y no cambia el asiento. No es caja |
| **Anulación total en divisa** | Reversa de factura + `IncomingPayment` en la divisa + fila `PosPayment` `isRefund = true` **en la divisa** por cada pago original (importe aplicado, tasa congelada, `baseAmount` original) | Revierte factura, cobro, stock/kardex, asiento y CxC con los motores existentes; **el reembolso es en la divisa** y **baja el esperado de la divisa** (efectivo, en USD). **No** hay reembolso en Bs. **No** es una NC |
| **NC total o parcial en divisa** | **Sales Credit Note** (§2) en la **divisa de la factura** (motor de copia: importes en divisa y base a la **tasa de la NC**); si supera la deuda, **abono** `IncomingPayment` `CREDIT_NOTE` `isAdvance` en la divisa | Acredita Devolución sobre Ventas + IVA Débito Fiscal contra CxC (deuda cubierta) y/o Anticipo de clientes (reembolsable), en **Bs (base)**; revierte stock/COGS si `restock`. El **abono** queda en la divisa; el **reembolso en efectivo** (`REFUND` en la divisa) **baja el esperado de la divisa**. Si la factura estaba a crédito, reduce la CxC en USD y no genera abono |
| **Reembolso del abono en la divisa** | `PosCashMovement` `REFUND` con `currency = divisa` del anticipo, `exchangeRate` y `baseAmount = round(amount × tasa, 2)` | Enlaza el asiento `ADVANCE_REFUND` (**Dr Anticipo de clientes / Cr Caja**) sin segundo asiento; baja el esperado de la divisa. **No** se reembolsa en Bs una factura en divisa |
| **Revaluación de la CxC ME** | Asiento manual de Tesorería: `POST /exchange-rate-adjustments/preview` / `/revaluate`; `sourceDocumentType = EXCHANGE_RATE_REVALUATION` | Toma las cuentas monetarias de balance con saldo en la **moneda del sistema** (USD) de asientos POSTED y valoriza a la tasa de la fecha; **Dr CxC / Cr `EXCHANGE_GAIN`** (ganancia) o **Dr `EXCHANGE_LOSS` / Cr CxC** (pérdida), en Bs. **No** toca las CxC en Bs ni la caja. Sin cuentas, `EntryType` ni mapeos nuevos; permiso `fiscal-years:edit` |
| **Caja por moneda** (`PosSessionCurrency`, `currencyBalances`) | Por sesión y divisa: apertura, esperado, contado, diferencia; `paymentBreakdown`/`byCurrency` con la divisa | **No** son documentos ni asientos. El esperado de la divisa = apertura + recibido − vuelto + reembolsos + movimientos **en la divisa**; el esperado local no cambia por efectivo en divisa; `totalSales` suma el **equivalente base** (`totalInBaseCurrency`). Una factura a crédito no suma efectivo (es CxC ME) |
| **Configuración** (`PosCurrencyConfig`: `foreignInvoicing`, `foreignInvoiceCurrencies`, `foreignInvoiceCredit`) | Configuración y tasas del ERP (`/pos/currency/config`, `/exchange-rates`) | **No** generan factura, stock, caja ni asiento. La configuración deja `POS_CURRENCY_CONFIG` (`UPDATE` con los campos nuevos; sin cambios no audita); la tasa la carga el responsable (`exchange-rates:create`/`edit`). Apagada por defecto: sin `foreignInvoicing` la factura sigue en moneda local |
| **Ticket, PDF, post-venta, X/Z y reporte** | Salidas de lectura de la factura/sesión | El ticket y el PDF muestran `Moneda: USD`, `TOTAL` en la divisa y `Total en BOB:` con el equivalente base; el post-venta y `GET /sale-invoices/:id` publican la moneda, la tasa, `totalInBaseCurrency`, `balanceDue` y `payments[]` en la divisa; la NC y el reembolso se muestran en la divisa. **No** generan asiento |

- **Sin cuentas ni `EntryType` nuevos:** el asiento es el de la factura (en **Bs (base)**), el del
  `IncomingPayment` en la divisa, el de la NC/anulación y el manual de revaluación; no hay cuenta en
  USD, ni revaluación de caja, ni asiento automático por diferencia de caja.
- **Una sola moneda por factura:** pagos, CxC, NC y reembolso en la **divisa**; sin pagos ni vuelto
  en Bs; sin `advance` ni propina; sin lealtad, delivery, reserva ni pedido.
- **No confundir con Ventas:** la factura en divisa es una **venta POS normal** con
  `currency = divisa`; no hay un documento nuevo ni una cuenta nueva. La **CxC ME** se revalúa con
  el módulo existente de Tesorería.
- **Límites:** solo venta en línea con artículos simples (sin kit, lote/serie, UDF ni precio o
  descuento manual; los descuentos automáticos sí aplican); precios locales convertidos por unidad
  (sin listas en divisa; el redondeo puede diferir céntimos); crédito en divisa solo con
  `foreignInvoiceCredit` y cliente identificado (cupo en Bs); revaluación manual por Tesorería (no
  de caja); la **contingencia offline (2.9)** no factura en divisa; sin QR dinámico (2.8).
  No aplica a delivery, pedidos ni reservas.

Ver [cap. 13 §5.18 — Facturación en moneda extranjera](../user-manual/13-pos.md#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2),
[guía de moneda extranjera](guia-multimoneda-pos.md) §19–§30,
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §24 y
[cap. 10 §5.11 — Facturación en moneda extranjera: CxC ME, revaluación, caja USD y cierre](../user-manual/10-tesoreria.md).

---

### POS → comprobante de contingencia → sincronización → factura POS (Incremento 2.9 de Fase 2)

La **contingencia offline** **no agrega un documento comercial nuevo**: permite vender **sin red**
desde un POS ya cargado y dejar la venta en una **cola local** del navegador con un **comprobante
de contingencia** `CONT-…` que **no es factura**. Al volver la conexión, la venta se **sincroniza**
y el backend emite la **factura POS estándar** (FVE directa, misma serie y numeración correlativa,
mismo motor `createInvoice`), con su stock/kardex, cobro, asiento y auditoría. La
**`PosOfflineSale`** mapea `offlineCode`/`clientUuid` → factura y sesión; el **descarte** con
supervisor no crea factura. **No hay asientos offline** ni cuentas, `EntryType`, mapeos o migración
contable nuevos.

| Pieza | Documento / dato | Efecto |
|---|---|---|
| **Venta offline en la cola local** | Venta declarada en `localStorage` (`pos.offline.v1.<tenantId>.<terminalId>.queue`), con `offlineCode` `CONT-…`, `clientUuid`, snapshot de líneas/totales/pago, `soldAt`, sesión y cajero | **No** es factura ni documento: no crea `SaleInvoice`, no mueve stock/kardex, no registra cobro, no consume serie ni genera asiento. Solo existe en el navegador de la terminal |
| **Comprobante de contingencia** (`CONT-…`) | HTML autocontenido **no fiscal** (`COMPROBANTE DE CONTINGENCIA — no es factura`; `Documento no fiscal · pendiente de facturación`; `Este comprobante no es una factura fiscal.`) | Constancia de la venta y del pago para el cliente; se imprime o guarda como PDF localmente. **No** es un documento de Ventas ni de la serie de facturas; **no** entra a los libros de IVA/ventas ni se asienta |
| **Sincronización** (`POST /pos/offline/sync`, lotes 1..50) | `results[]` por venta (`SYNCED` / `CONFLICT` / `ERROR`) + `summary`; los conflictos **no abortan el lote**; reenvío **idempotente** por `clientUuid` (`SYNCED` `idempotent: true`, misma factura) | `SYNCED`: emite la factura POS y, **en la misma transacción**, crea `PosOfflineSale` `SYNCED` y audita **`POS_OFFLINE_SYNC`** (`CREATE`). `CONFLICT`: no emite; la venta queda en la cola con su código (se resuelve o se descarta). `ERROR`/red: queda `PENDING` y se reintenta |
| **Factura** (`SaleInvoice`) | **FVE directa POS normal** (`isReserve = false`) a nombre del **cliente de contingencia**, en la **sesión destino** (`posSessionId = targetSessionId`), con `items` del snapshot (o con `priceOverride` si se aceptó) y un **pago único** | La serie y numeración **correlativas de siempre** (sin huecos ni duplicados); IVA/IT del indicador del artículo (p. ej. 13 %); stock/kardex y COGS con el motor único; aparece en **Ventas → Facturas de Venta** como cualquier venta POS. El `CONT-…` **no** consume número |
| **Cobro único** (`IncomingPayment` + `PosPayment`) | Efectivo `{method:'cash', amount: total, cashReceived}` (vuelto = `round2(cashReceived − total)`) o tarjeta/transferencia `{method, amount: total, reference?}` | Un `IncomingPayment` por el **total** (Dr Caja en efectivo; Dr Banco en tarjeta/transferencia; Cr CxC). El efectivo suma al **esperado** de la sesión destino por el total; tarjeta/transferencia no tocan el cajón y van al desglose por método. **Sin pagos mixtos, crédito, abono, QR, propina ni delivery** |
| **Conflicto de precio/tasa aceptado** (`PRICE_CHANGED` / `TAX_CHANGED`) | Supervisor con `pos:supervisor` + `sales:price-override`; `acceptSnapshotPrice: true`; factura con `priceOverride = true`, `priceOverrideReason = 'Contingencia <offlineCode>: precio del snapshot'` y `taxIndicatorId` declarado | La factura se emite al **precio/tasa del snapshot**; el asiento sale de esos importes (no hay asiento por la diferencia con el vigente). `POS_OFFLINE_SYNC` con `acceptedSnapshotPrice: true` y `authorizedById`; traza `priceOverrides`. Si el indicador del snapshot ya no está activo, solo se descarta |
| **Reasignación de caja** (`SESSION_CLOSED`) | Supervisor con `pos:supervisor`; `sessionId` = caja abierta destino, `reassignSession: true`, `supervisor` | La factura, el stock, el cobro y el asiento se registran en la **sesión destino**; la **sesión cerrada original no se reabre** ni cambia su arqueo. `PosOfflineSale.sessionId` = destino; `POS_OFFLINE_SYNC` con `reassignedSession: true`, `authorizedById` y motivo (`Reasignación de sesión de caja (<id>)`) |
| **Descarte** (`DISCARDED`) | `POST /pos/offline/sales/discard` con supervisor (`pos:supervisor`), **motivo** (1..200), `clientUuid`, `offlineCode` y `snapshot?` | Crea/actualiza `PosOfflineSale` **`DISCARDED`** (sin factura, `syncedAt: null`, `invoiceId: null`, `reason`, `authorizedById`, `payload`) + `AuditLog` **`POS_OFFLINE_DISCARD`** (`CREATE`). **No** hay factura, stock, caja ni asiento. Reenviar da `CONFLICT DISCARDED`; si ya estaba `SYNCED` → **409**. El descarte se valida y audita en el servidor (no es borrado local a ciegas) |
| **Configuración** (`PosOfflineConfig`), catálogo, cola local, secuencia `CONT-…` | `GET/PATCH /pos/offline/config`, `GET /pos/offline/bootstrap`, `GET /pos/offline/sales`; `localStorage` por tenant/terminal | **No** generan factura, stock, caja ni asiento. La configuración deja `POS_OFFLINE_CONFIG` (`UPDATE` con `before`/`after`; sin cambios no audita). El **catálogo** (artículos simples, hasta 500) y la **cola** son estado del navegador; la secuencia `CONT-…` es local (máx. 9999/día). Las ventas de contingencia del servidor (`PosOfflineSale`) se consultan en `/pos-offline`, no son documentos de Ventas |
| **Anulación / NC** | Solo **online** y **después** de sincronizar, sobre la **factura ya emitida** (flujos de siempre, con supervisor) | La anulación revierte factura, cobro, stock/kardex, asiento y lo que corresponda; la NC reutiliza el motor de NC y su abono. Una venta en la cola se sincroniza o se descarta; una descartada no tiene factura que anular |
| **X/Z, ticket, reporte** | Salidas de lectura de la sesión/factura | Las ventas **sincronizadas** se ven como ventas POS normales en la **sesión destino** (efectivo al esperado y al método); el X/Z no tiene bloque «contingencia». Las ventas en cola o descartadas **no** aparecen en el reporte. El comprobante `CONT-…` no es el ticket de la factura |

- **Sin cuentas ni `EntryType` nuevos:** el asiento es el de la **factura** (Dr CxC / Cr Ventas +
  IVA, y Dr COGS / Cr Inventario si hay inventariables) y el del **cobro** `IncomingPayment` (Dr
  Caja/Banco / Cr CxC); el descarte no genera asiento. El **comprobante de contingencia no es
  documento fiscal**.
- **Numeración:** el `CONT-…` (`CONT-<terminal>-<YYYYMMDD>-<seq 4>`) es un código **local y no
  fiscal**; la numeración legal es la de la **factura**, correlativa y sin huecos/duplicados al
  sincronizar. Un descarte no consume número.
- **Cliente de contingencia:** todas las ventas offline se emiten a un **único cliente de
  contingencia** por empresa (`partnerId` CLIENT/BOTH activo); no hay cliente identificado,
  lealtad, crédito/abono, CxC, cupo ni cupones en contingencia.
- **No confundir con Ventas ni con la venta en espera:** la contingencia **no** es un documento de
  Ventas ni un carrito aparcado: es una **venta declarada en el navegador** que se convierte en
  **factura POS** al sincronizarse. El `CONT-…` no reemplaza a la factura; la venta en espera no
  tiene numeración ni factura hasta completarse.
- **Límites:** solo **pestaña POS ya cargada** (sin PWA/service worker); catálogo cacheado de
  artículos simples (hasta 500, `truncated`); moneda local; un solo pago; sin lealtad, crédito,
  abono, QR, propina, delivery, descuentos ni precio manual; **stock no reservado** offline (puede
  haber sobreventa; `STOCK_INSUFFICIENT` al sincronizar; sin stock negativo); **caja**: la venta
  pertenece a la sesión abierta cacheada, el esperado **solo sube al sincronizar**, **no se cierra
  caja con pendientes** (bloqueo en el POS de este navegador) y si se cierra desde otra
  pantalla/terminal → `SESSION_CLOSED` (reasignar o descartar); **sin asientos offline**; sin
  anulación/NC offline; cola y catálogo en claro en `localStorage` (sin cifrado en reposo, sin
  datos de tarjeta ni credenciales de supervisor persistidas); sin QR dinámico (2.8) ni verticales
  (2.10); la **facturación en moneda extranjera (2.7-b)** está implementada pero **fuera de la
  contingencia**: offline se factura solo en moneda local.

Ver [cap. 13 §5.17 — Contingencia offline](../user-manual/13-pos.md#517-contingencia-offline-incremento-29-de-fase-2),
[guía de contingencia offline](guia-offline-pos.md),
[guía del cajero §4.14](../guides/guia-cajero-pos.md#414-vender-sin-conexión-contingencia),
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §23 y
[cap. 10 §5.10 — Contingencia offline: caja, arqueo y cierre](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).

---

## 3. COMPRAS

### C1 — Flujo con recepción (GRIR)

```
PREQ → PCOT → PO → REC (mueve stock ↑ + GRIR) → FRC (no mueve stock, liquida GRIR) → [NC] + [Devolución]
```

- **Cuándo:** la mercadería llega al almacén antes de recibir la factura del
  proveedor (compras a crédito estándar).
- **Stock:** la **Recepción (REC)** capitaliza inventario y genera el asiento
  **Inventario ↔ GRIR** (cuenta por liquidar).
- **Factura:** la **FRC** (reserva, `isReserve=Y`) no mueve stock y **liquida el
  GRIR** ↔ CxP (IVA crédito, retenciones RC-IVA/IUE/IT, descuento 87/13).
- **Devolución de compra** sobre una REC aún no facturada **cierra el GRIR**
  (devuelve mercadería antes de que llegue la factura).

**T1204 (2026-12-20) — FRC desde recepción (flujo B):**

- La FRC creada desde la recepción nace **`DRAFT`**: se contabiliza recién al pulsar **Confirmar**
  (permiso `purchase-invoices:confirm`, `POST /purchase-invoices/:id/confirm`).
- **GRIR se limpia por el costo recibido** (`PurchaseReceiptItem.totalCost` prorrateado por la
  cantidad facturada), no por el neto facturado. La diferencia va a **`PRICE_VARIANCE`**: débito si
  la factura supera lo recibido (precio mayor / más cantidad), crédito si es menor (descuento de
  línea / precio menor). Con descuento de **cabecera** (BO 87/13) GRIR va por el bruto recibido, el
  descuento a su cuenta y no hay PV.
- **Diferencia de cambio:** si la tasa de la recepción y la de la FRC difieren (fechas distintas), la
  diferencia entre la base histórica de GRIR/PV (tasa recepción) y CxP/IVA (tasa FRC) se reconoce en
  **`EXCHANGE_GAIN`/`EXCHANGE_LOSS`**; GRIR queda en 0 en documento y base.
- **Parcial:** si la FRC factura menos cantidad que la recibida (4 de 10), el GRIR que queda
  corresponde a las unidades **no facturadas** y se limpia cuando se facturen. `cost` de la línea =
  costo unitario de la recepción; `totalCost` = `cost × cantidad facturada` (no el total de la
  recepción).
- **Editar precio/descuento en DRAFT:** el costo de inventario **no se mueve**; la diferencia va a
  `PRICE_VARIANCE`. `cost`/`totalCost`/`totalCost` de cabecera se recalculan al guardar.
- **Proyecto/dimensiones:** la FRC (y su asiento) llevan el proyecto en todas las líneas y las dims
  de la línea en cuentas de resultado; el asiento de la **recepción** también lleva proyecto en todas
  las líneas (antes salía sin proyecto ni dims).
- **Contadores:** la recepción suma `receivedQty` y deja `openQty`; la FRC suma `invoicedQty`.
  Ejemplo E2E: OC 10 × 100 → recepción → FRC: OC `FULL/FULL`, `openQty` 0; FRC con descuento 10 % ⇒
  Dr GRIR 1 000 + Dr IVA 117 / Cr CxP 1 017 / Cr PV 100, GRIR 0, PV −100, INV 1 000.

### C2 — Flujo directo (sin recepción)

```
PREQ → PCOT → PO → FCP (mueve stock ↑) → [NC] + [Devolución]
```

- **Cuándo:** la factura del proveedor llega junto con la mercadería (compra de
  contado / mostrador) — no hay GRIR, la FCP capitaliza inventario directo.
- **T1204:** la FCP vinculada nace **`DRAFT`** y su **precio es editable** en el borrador (también
  `items[].price` al crear desde la orden). Al guardar se recalculan `cost`/`totalCost`/`totalCost` de
  cabecera, de modo que **Dr INVENTORY = kardex = `totalCost`** (antes el kardex quedaba al costo
  viejo y el asiento al neto nuevo). Ejemplo E2E: 10 × 100 → PATCH 120 → confirmar: Dr INV 1 200 +
  Dr IVA 156 / Cr CxP 1 356; kardex `unitCost` 120 × 10 = 1 200.

### C3 — Flujo de importación A: OC → FRC (avance) → Recepción

```
PO → FRC (DRAFT → Confirmar; Dr ALLOCATION + IVA / Cr CxP; no mueve stock)
   → REC (Dr INVENTORY / Cr ALLOCATION, al costo de la FRC) → [PDE] → PAGO
```

- **Cuándo:** la factura del proveedor (FRC) llega **antes** que la mercadería.
- **FRC:** nace `DRAFT`; al **Confirmar** debita **Mercaderías en Tránsito** (`ALLOCATION
  1.1.3.02.001`) + IVA y acredita CxP. No mueve stock. Si es en USD, CxP **M/E** (`2.1.1.01.002`).
- **Recepción desde la FRC** (multi o manual): acredita **ALLOCATION** por el costo de la FRC (no
  GRIR) y debita INVENTORY; hereda de la FRC la orden, el proyecto y las líneas (`orderItemId`,
  `purchaseOrderId`). La OC mueve `receivedQty`/`openQty`/estado; `openQty = cantidad −
  max(recibido, facturado)` (nunca negativo).
- **Guardas:** una FRC `DRAFT` o `CANCELLED` no se puede recibir; la **misma FRC no se recibe dos veces**; con una
  **FRC de avance pendiente** de recibir, `from-multi-order` y la multi de FRC se bloquean (400 que
  nombra la FRC); una FRC nacida de recepción no bloquea.
- **Tasa distinta (FX-A):** INVENTORY a la tasa de la recepción; ALLOCATION a la **tasa histórica de
  la FRC**; diferencia → `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (línea solo local). A la misma tasa, el
  tránsito netea a 0. Ejemplo (unitario): FRC 6,96 → recepción 7,25, 500 USD: Dr INV 3 625 / Cr
  ALLOCATION 3 480 / Cr FX ganancia 145.
- **Precio editable en la FRC DRAFT:** si la factura del proveedor difiere de la OC, el precio (y el
  costo de la FRC/recepción) sigue el precio editado: ALLOCATION se debita por el nuevo costo y la
  recepción lo netea. Ejemplo E2E A2: 100 → 120: ALLOC 1 200 + IVA 156 / CxP 1 356; recepción a 120.
- **Precio de Entrega:** está disponible desde la recepción aunque haya nacido de FRC (**Copiar a →
  Precio de Entrega**); ver C4.

### C4 — Precio de Entrega (PDE) encadenado

```
(REC (A o B) | FCP directa: isReserve='N', sin recepción) → [Copiar a → Precio de Entrega]
   → PDE DRAFT → auto-carga de gastos del Proyecto → preview/reparto → Guardar
   → Asiento Preliminar (simulado → posted) → Aplicar → costo/kardex/asiento → [Anular con motivo]
   → mapa: OC → Recepción → FRC → PDE (origen REC)  ·  FCP directa ↔ PDE (+ factura de gasto)
```

- **Origen (T1204/T1209):** la **Recepción** (`PDE.purchaseReceiptId`, flujo A o B) **o** una
  **Factura de Compra directa** (`PDE.purchaseInvoiceId`, T1209: `isReserve='N'`, sin recepción,
  `OPEN`/`CLOSED`, con líneas inventariables). Exactamente uno; el origen no se cambia al editar ni
  se mezclan líneas. Hereda proyecto, proveedor, almacén, moneda y fecha; `projectCode` se resuelve
  del maestro (`Project.code`). El **almacén es el de la línea de origen** (p. ej. un almacén
  transitorio operativo, no una cuenta contable): se hereda por línea y el PDE lo muestra en solo
  lectura (`items[].warehouse`; sin dropdown/override).
- **Gastos (auto-carga T1205):** al abrir el borrador desde la recepción con proyecto (o al cambiar
  el proyecto en un documento nuevo), el formulario llama a `project-expenses` y **agrega solas** las
  líneas de gasto de facturas del proyecto **contabilizadas** (`OPEN`/`CLOSED`, no `DRAFT`/
  `CANCELLED`; FCP y FRC de servicios con cuenta), no aplicadas y no inventariables; la cuenta sale
  de la línea o del asiento POSTED (fallback legacy `(factura, artículo)` único). Checkbox «Cargar
  automáticamente los gastos del proyecto» (default ON), resumen con total en base, dedupe por
  `purchaseInvoiceItemId`; el criterio de reparto es el del `LandedCostType` por cuenta y, sin match,
  `ROW_TOTAL` («Por valor de la línea»). Al cambiar de proyecto se quitan solo las auto-cargadas
  (manuales y picker se conservan); un PDE guardado **no** auto-carga y el picker manual sigue
  disponible sin duplicar. **Excluye artículos inventariables** (no se capitaliza dos veces la
  mercadería) y facturas sin gasto. Cada gasto se muestra/edita en **su moneda** con su `amountBase`
  real: recepción USD TC 6,96 + gasto BOB 300 ⇒ **300 Bs** (antes 2 088 por doble conversión); gasto
  manual USD 100 ⇒ 696 Bs (una sola conversión). El pie/resumen va en moneda base.
- **Reparto y asiento:** 5 criterios (IGUAL/CANTIDAD/PESO/VOLUMEN/VALOR); partición inventario/COGS
  por existencia —**por lote/serie si hay traza desde T1210** (`trackingAssignments`/legado
  `batchId`/`serialNumberId`; fallback agregado si la traza falta o no cuadra)—; **Dr INVENTORY +
  Dr COGS / Cr cuenta de gasto**; proyecto en todas las líneas; dims del **gasto trazado** en el
  crédito (p. ej. `CC-AUD`) y de la **línea de recepción** en el Dr a COGS (`CC-REC`); inventario
  con proyecto y sin dims. El asiento sigue teniendo una línea Dr Inventario y una Dr COGS por
  grupo (o solo una si todo cayó de un lado); no crece con la cantidad de lotes.
- **TC ≠ 1 y ≥ 2 líneas:** reparto en moneda del documento por **mayor residuo** con
  `debitLocal`/`creditLocal` exactos: 100 Bs @ 6,96 en 2 líneas 50/50 ⇒ **7,19 + 7,18 = 14,37**
  (antes 14,36 vs 14,37 ⇒ 500 «Asiento desbalanceado»); base 50 + 50 = 100.
- **Anti-duplicado:** una línea de factura de gasto no puede estar en dos PDE activos: 400 en
  `create`/`update`/`apply` y dentro del payload; rechaza factura anulada y de otro proyecto.
- **Cierre:** al aplicar se actualiza el costo de la recepción (`cost`/`totalCost` por línea),
  `Stock.avgCost`, kardex `LANDED_COST`, **`PurchaseReceipt.totalCost` = Σ líneas** y el asiento; al
  anular se revierte todo y `totalCost` vuelve a la suma de las líneas.
- **Trazabilidad (T1205):** el PDE es el nodo `LANDED_COST` del mapa («Precio de Entrega»; `total` =
  `expenseTotalBase`, no el reparto). Aristas: **Recepción→PDE «costea»** y **factura de gasto
  (FCP/FRC)→PDE «gasto»**; `getChain` del PDE = 200 con cadena mínima. Los links nuevos
  recepción→PDE y factura→PDE se crean/sincronizan en `create`/`update` y se **conservan al anular**
  (el PDE anulado sigue en el mapa como `CANCELLED`). Los PDE existentes sin `DocumentLink` se
  alcanzan por **vecinos dinámicos por FK** (sin backfill); los links viejos
  `PURCHASE_INVOICE→PURCHASE_RECEIPT` de multi-FRC se canonizan al leer por `isReserve`. La **FRC** se
  rotula «Factura de Reserva» y la **FCP** siempre «Factura de Compra». Panel del PDE: solo pestaña
  Trazabilidad + «Ver mapa». Detalle:
  [`plan-compras-importacion-fase2.md`](../plans/plan-compras-importacion-fase2.md) §2.1.
- **T1205b — FRC y FCP son alternativas; el FCP legado se excluye del mapa:** un `PURCHASE_INVOICE`
  con líneas `baseDocType='PURCHASE_RESERVE_INVOICE'` (FCP histórico derivado de una FRC, sin asiento)
  **no aparece** en `getGraph`, `getFlow` ni `getChain` (FRC/OC/Recepción/PDE/pagos nunca lo
  alcanzan); su página directa queda aislada (`1 nodo / 0 aristas`; `legacyFromReserve:true` solo como
  dato API de diagnóstico). La UI no tiene rótulo/chip/alto extra/arista «legado». La migración
  `20261220030000_t1205b_remove_legacy_reserve_fcp_links` (datos, sin cambio de schema, idempotente)
  re-apunta los pagos de FCP legados a su FRC (PAG-1→FRC-1 link 196; PAG-4→FRC-2 link 197) y borra
  los 12 `DocumentLink` inválidos de los 5 FCP legados; no toca facturas ni pagos; `legacy_links_left=0`
  en UAT (135 migraciones aplicadas; 136 filas `_prisma_migrations` por 1 rolled-back histórico).
- **D7 — TC de la recepción (T1205):** `apply`/`cancel` convierten el costo de la recepción con
  `PurchaseReceipt.exchangeRate` (su tasa histórica), no con la del PDE; el asiento del PDE sigue con
  la suya. `preview` alinea moneda/tasa con `create`.
- **D8 — anular con stock vendido (T1205):** la reversa se parte con la **existencia actual** vs lo
  recibido (`splitInventoryAndCogs` por artículo+almacén, prorrateo por línea); si difiere de la
  histórica se emite, en la misma transacción, un asiento de **reclasificación** Dr Inventario / Cr
  COGS (o inverso) por Δ, con dims de la línea de recepción **solo en COGS** y proyecto en ambas.
  Ejemplo: 10@100 + PDE 400, vender 6, anular → avg 100, Inv 400, COGS 600, Flete 0.
- **Guardas de estado post-costeo (T1206):** mientras el PDE esté **`APPLIED`**, su flujo queda
  congelado: **no se anula la recepción**, ni las **facturas vinculadas** (de mercadería o de gasto),
  ni se **crean/anulan devoluciones o NC** que lo afecten; todas responden **400** nombrando el PDE y
  «Anule primero el Precio de Entrega.» (en la anulación de factura con **pago activo**, el guardia
  previo T411 de pagos gana con su mensaje). **`apply` exige** recepción **`CLOSED`**, facturas de
  gasto **`OPEN`/`CLOSED`** y **sin devolución ni NC activas** en el flujo (la recepción se lee una
  vez y su `exchangeRate` alimenta D7); `cancel` del PDE exige recepción existente y `CLOSED` (no se
  bloquea por devoluciones/NC existentes, para poder regularizar). **Los pagos sobre la FRC siguen
  permitidos** con PDE `APPLIED` (el mapa muestra `OUTGOING_PAYMENT` + `LANDED_COST`; costo/avg y
  asiento intactos; anular el pago también se permite). Helper solo de lectura
  `src/common/landed-cost-lifecycle.util.ts` (`tenantId`, `LIFECYCLE_LINK_CAP=200`): vínculos por
  cabecera, líneas, `DocumentLink` en ambos sentidos y gastos del PDE. **No hay recálculo automático**
  de devoluciones/NC ni migración de legados (`PDE-1 APPLIED` con `DVC-1` en UAT queda intacto).
  Sin schema/migración ni cambios FE. Detalle y tabla de mensajes:
  [`plan-compras-importacion-fase3.md`](../plans/plan-compras-importacion-fase3.md).
- **Informe «Importación por proyecto» (T1207 / F4, 2026-12-20):** lectura agregada de los PDE
  **`APPLIED`** por proyecto / código de importación — `GET /reports/purchase-imports-by-project`
  (`reports:view`; filtros `from?`, `to?`, `projectId?`, `branchId?`) y pantalla
  `/reports/purchase-imports` (card en Informes entre Compras y Rentabilidad; Generar sin autoload;
  CSV): gastos (`expenseTotalBase`), capitalizado (`capitalizedTotal`), COGS (`cogsTotal`), **landed
  en existencia** estimado (`allocatedToInventory × min(1, max(0, stockPhysical)/quantity)` por
  línea) y **existencia valorizada** (`stockPhysical × avgCost` del par actual; el `summary`
  deduplica pares entre proyectos). `DRAFT`/`CANCELLED` no suman: se cuentan en
  `draftsIgnored`/`cancelledIgnored` con el mismo filtro; el `postingDate` se publica con
  `postingDay` (medianoche UTC exacta = día escrito; otro instante = zona del tenant). **No genera
  asientos y no revaloriza**; al cierre de T1207 **no incluía G2** — **desde T1211 (F4 × G2)**
  publica la **lectura** de las revalorizaciones **G2 `APPLIED` del período** (`revaluationDelta` en
  summary/proyecto/artículo, `revaluations[]` con `PurchaseImportRevaluationRow`: `stockRevaluationId`,
  `code`, `date` tenant, `reason`, artículo/almacén, `quantityOnHand`, `deltaValue` con signo;
  `notes` = 6), tarjeta/columna/sección/CSV, **sin generar G2 ni asientos**; `revaluationDelta` es
  **informativa** y no se suma a `inventoryValue`, se atribuye **por par** (G2 no tiene proyecto) y
  las `CANCELLED` quedan fuera. La existencia valorizada es el stock actual del par y puede
  solaparse entre proyectos; `inventoryValue` ya refleja las G2 en `avgCost` (todas las aplicadas
  hasta hoy; no es `inventoryValue_antes + revaluationDelta`). Detalle:
  [`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md).
- **Contabilidad visible y dimensiones por línea (T1208 / F3.1, 2026-12-20):** el PDE **sí** genera
  asiento automático al aplicar (Dr Inventario + Dr COGS / Cr cuentas de gasto; el borrador no); el
  detalle `GET /landed-costs/:id` agrega **`accountingEntries[]`** (aplicación + reclasificación D8 +
  reversas enlazadas por `reversalJournalEntryId`; importes `number`, fechas ISO, orden id
  asc/lineNum asc; `[]` en borrador) y el formulario muestra el panel **«Asiento contable»**
  (borrador → aviso; aplicado → entradas, líneas, totales, notas; anulado → original Anulado +
  reversa/reclasificación; **«Ver asiento»** → `/journal-entries/:id` solo con
  `journal-entries:view`, sin permiso código sin enlace; degradación con aviso). **La pantalla del
  asiento ahora muestra el código `ASI-…` en la cabecera** (`journal-entries-form`: `[docNumber]` +
  `entryCode`; fix del root fuera del write scope de fe-f3a). **Dimensiones por línea de gasto:**
  `project-expenses` publica `projectCode`/`dimension1..5` de la línea; el FE las captura/edita por
  fila (auto-cargadas heredan; manuales vacías; centro de costo o texto; etiquetas del tenant); el
  payload manda siempre las seis claves con `null` explícito al borrar; el backend
  (`explicitOrInheritedText`) borra con `null`/`''` y solo hereda con `undefined`; el asiento ya
  llevaba dims por gasto. **CSV del maestro de tipos:** `GET /landed-cost-types/export`
  (`landed-costs:view`; BOM, `;`, cabecera `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`,
  todos los estados, hasta 5000) y `POST /landed-cost-types/import` (`landed-costs:create`; atómico;
  upsert `(tenantId, code)` que conserva id/isSystem; máx. 1000 filas; cuentas activas/no bloqueadas;
  400 `Fila N` hasta 8 + «y N más»; `{created, updated, total}`); botones **Exportar CSV** /
  **Importar CSV** en Tipos de Gasto (`tipos-gasto-importacion.csv`). **Sin migración/schema, sin
  asientos nuevos, sin cuentas ni permisos nuevos.** La **cuenta contable** de tránsito/clearing y
  la provisión estimada **no** están implementadas; **F3.2 se implementó en T1209** y **F3.3
  (lote/serie) en T1210** (viñetas siguientes).
  Detalle: [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md); comparación SAP B1/NIC 2 en
  [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §7.b T1208.
- **Origen Factura de Compra directa, almacén transitorio y asiento preliminar (T1209 / F3.2,
  2026-12-20):** el PDE admite también como origen una **FCP directa** (`isReserve='N'`, sin
  recepción, `OPEN`/`CLOSED`, con líneas inventariables) — `LandedCost.purchaseInvoiceId` +
  `LandedCostItem.purchaseInvoiceItemId` (migración aditiva
  `20261220050000_t1209_f3_2_landed_cost_invoice_origin`; la recepción pasa a nullable).
  `GET /landed-costs/invoice/:invoiceId` (`landed-costs:view`) y
  `POST /landed-costs/from-invoice/:invoiceId` (`landed-costs:create`); create/update/preview/apply/
  cancel con ambos orígenes; FRC, FCP legada de FRC, DRAFT, CANCELLED, sin inventariables, línea
  ajena y orígenes mezclados → 400. `apply` actualiza `PurchaseInvoiceItem.unitCost/cost/totalCost`
  y `PurchaseInvoice.totalCost`, revaloriza el movimiento de compra y actualiza `Stock.avgCost` y el
  kardex `LANDED_COST` (`purchaseInvoiceId`) **solo del almacén de la línea**; **D7** tasa histórica
  de la FCP para inventario vs tasa del PDE para el asiento; **D8** con reclasificación en
  moneda/tasa del PDE y dims de la línea FCP; guardas T1206 extendidas a `LandedCost.purchaseInvoiceId`
  (con PDE `APPLIED`, anular la FCP origen / NC → 400 con el código del PDE); vecino del mapa
  `LANDED_COST ↔ FCP` por la FK (`via.field='LandedCost.purchaseInvoiceId'`); F4 con
  `purchaseInvoiceId/purchaseInvoiceCode` y columna/CSV **«Origen»**. **Asiento preliminar estándar:**
  botón compartido «Asiento Preliminar» (`app-journal-entry-preview-toolbar-button`,
  `documentType='LANDED_COST'`) y `POST /journal-entries/preview` → **201**: DRAFT →
  `mode:'simulated'` sin `entryCode` ni escrituras; APPLIED → `mode:'posted'` con el `ASI-…` real;
  CANCELLED → `mode:'posted'` de la **reversa real** (no de la reclasificación D8). El panel «Asiento
  contable» de T1208 queda como detalle. **2 vs 3 líneas:** `splitInventoryAndCogs` manda a
  Inventario la parte en existencia y a COGS la ya vendida; `_groupJournalLines` fusiona por
  cuenta+lado+ejes. Sin ventas → 2 líneas (Dr Inventario / Cr gasto); con parte vendida → 3 (Dr
  Inventario + Dr COGS / Cr gasto); no es error ni línea de impuesto (NIC 2/IAS 2; UAT
  `ASI-000010`). **Almacén transitorio ≠ cuenta contable:** es el almacén operativo elegido en la
  línea (recepción o FCP); el PDE solo revaloriza ese almacén y el traspaso posterior conserva el
  costo (E2E: venta 5 u @ 80 intacta; transitorio 10 u @ 100 → 120; traspaso TRA-1 → venta 15 u @
  106,666667, asiento 1 200/1 200). **Sin cuenta de tránsito/clearing, sin provisión, sin dropdown
  de almacén.** Detalle:
  [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §10–§14; contabilidad:
  [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §7.b T1209.
- **Costeo por lote / serie (T1210 / F3.3, 2026-12-21):** el PDE reparte el gasto capitalizado
  entre los **lotes** (`StockBatch.avgCost`) o **series** (`SerialNumber.purchaseCost`) que
  originaron la línea de origen (recepción o FCP directa), con
  `planLandedCostTracking` (`landed-cost-tracking.util.ts`): prorrateo por cantidad (mayor residuo);
  **LOT** → `splitInventoryAndCogs` por lote + `revalueAverageCost` solo de ese lote si
  `batchCostingEnabled` (con `onHand = 0` no recalcula; con el flag `false` reparte igual sin tocar
  `avgCost`); **SERIAL** → `AVAILABLE` a Inventario, `SOLD` a COGS, otro estado → fallback, y
  `purchaseCost` actualizado en todas las series del PDE (`purchaseCostBefore ?? unitCostBefore +
  asignado`); **fallback** del grupo entero al split agregado + `syncBatchCostsOnRevaluation` si
  `batchCostingEnabled`, **sin** allocations y con kardex único de grupo. Grupo trazable:
  `inventory`/`cogs` = Σ de allocations, `Stock.avgCost = revalueAverageCost(avgAntes,
  stockFísicoTotal, inventory)`, **sin** `syncBatchCostsOnRevaluation`; **kardex `LANDED_COST`
  cantidad 0 por allocation** (lote o serie, `unitCost = costAfter`, `landedCostId`,
  `purchaseInvoiceId`/`purchaseReceiptId`) en lugar del movimiento único de grupo. **Asiento:**
  mismas cuentas y ejes (Dr Inventario + Dr COGS / Cr gasto), `capitalizedTotal`/`cogsTotal` = Σ;
  `_groupJournalLines` fusiona por cuenta+ejes. **Cancel:** revierte por allocation (LOT:
  `reverseInv = splitInventoryAndCogs(allocatedLot, recibidoLot, onHandNow).inventory`;
  `StockBatch.avgCost` restaurado con clamp ≥0; SERIAL: `AVAILABLE`→Inv, `SOLD`/otro→COGS y
  `purchaseCost = costBefore` snapshot); grupo: `Stock.avgCost` restaurado; **D8** por línea
  (`lineDelta = reverseCogsByLine − allocatedToCogs`); kardex inverso por allocation; **las
  allocations no se borran** (traza histórica visible en el PDE anulado). **API:** `GET
  /landed-costs/:id` → `items[].trackingAllocations[]` (siempre array; `[]` sin traza) `{id,
  trackingType:'LOT'|'SERIAL', batchId, batchCode, serialNumberId, serialNumberCode, quantity,
  allocatedAmount, allocatedToInventory, allocatedToCogs, costBefore, costAfter}`; `findAll` sin
  cambios; `LandedCostItem.batchId` si un único lote. **Migración aditiva**
  `20261221010000_t1210_f3_3_landed_cost_tracking_allocations` (`LandedCostTrackingAllocation`;
  FKs cascade a PDE/línea; sin FK a Batch/Serial; **137 migraciones** en `erp_test`). **FE:** panel
  **«Costeo por lote / serie»** en la pestaña **Detalle** del PDE (solo lectura;
  `pde-tracking-allocations`, `pde-tracking-row`, `pde-tracking-kind`, `pde-tracking-code`,
  `pde-tracking-cost-before/after`); columnas Ítem/línea, Lote/Serie, Cantidad, Asignado,
  Inventario, COGS, Costo antes→después; visible solo si hay allocations. **Preview:** DRAFT
  simulado por lote/serie con paridad 1:1 con `apply` (`landed-cost-preview-tracking` 3/3). **Sin
  cuentas, `EntryType`, mapeos ni permisos nuevos; sin backfill ni override manual; sin recálculo
  de devoluciones/NC.** Detalle:
  [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §17–§18; contabilidad (3 líneas vs
  SAP B1 2 y costeo por lote/serie): [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md)
  **§7.c**.
- **Cuenta de tránsito/clearing por tipo de gasto (T1212, 2026-12-21):** `LandedCostType.clearingAccountId`
  **opcional** (migración aditiva `20261221100000_t1212_landed_cost_clearing_account`; `clearingAccount`
  `ON DELETE SET NULL`; índice `(tenantId, clearingAccountId)`; **1 migración nueva** en `erp_test` (total esperado **138** = 137 + 1; a verificar por el root al cierre);
  sin default/seed → **opt-in**). Si el tipo está **ACTIVE** y tiene clearing (**ASSET/LIABILITY**,
  de detalle, activa, distinta de la cuenta de gasto; sin ambigüedad entre tipos activos que
  comparten cuenta de gasto): la **FCP/FRC de una línea de servicio** cuya cuenta de gasto es la del
  tipo debita **clearing** (no gasto; IVA/CxP/descuento/retención/FX iguales); el **PDE** acredita
  **clearing** al capitalizar (Dr Inventario + Dr COGS / Cr clearing; mismas 2/3 líneas, F3.3 y D8
  intactos); la **NC de servicio** (sin retorno de stock) acredita clearing y, si la línea de la FCP
  no capturó `acctCode`, **espeja el débito POSTED** de la factura de origen; la **devolución de
  compra** es logística (`financialReversal=false`; la reversa financiera es la NC) y **no rutea**;
  la rama financiera del builder (no usada por el servicio) acredita clearing por
  `acctCode`/determinación, sin fallback por asiento POSTED si no hay `acctCode`. **No rutean:** la
  **ND de compra** (sin líneas), la mercadería y la FCP de un tipo
  inactivo/sin clearing. **Histórico:** el PDE/NC leen la **cuenta realmente debitada por el asiento
  POSTED** de la FCP trazada (`purchaseInvoiceItemId`): FCP histórica en gasto → PDE en gasto; tipo
  inactivo o clearing cambiado/quitado tras postear → se espeja el débito real (C2). **Preview =
  apply** (`expense.accountId` persistido); la reversa espeja clearing; anular FCP/NC con PDE
  aplicado sigue bloqueado. **API:** `GET` list/findOne con `clearingAccountId` + `clearingAccount
  {id, code, name}`; `POST/PATCH` con `clearingAccountId?: number | null` (`null` limpia; ausente no
  toca); validaciones 400 (misma cuenta, no activa/no hoja/naturaleza, ambigüedad); CSV sin cabecera
  nueva (conserva el clearing en el upsert; nuevos `null`; no revalida ambigüedad). **FE:** campo
  «Cuenta de tránsito / clearing (opcional)» (`landed-cost-type-clearing-account`, placeholder «Sin
  cuenta de tránsito (comportamiento actual)», «Quitar selección» → `null`, validación misma cuenta),
  columna «Cuenta de tránsito / clearing», ayuda; `data-testid` `landed-cost-type-clearing-hint`.
  **F4:** `expenses[].accountId/accountCode/accountName` muestra la cuenta **realmente acreditada**
  (clearing); `project-expenses` con `accountSource: 'JOURNAL'`; contrato e importes sin cambios.
  **Sin cuentas, `EntryType`, mapeos ni permisos nuevos; sin provisión estimada; sin reporte de
  saldo de clearing (C7/E17); la devolución es logística y no rutea (la rama financiera del builder
  no tiene fallback por asiento si no hay `acctCode`); preview de NC en borrador sin fallback por
  débito POSTED (C8); FRC final resuelta por `baseLineId` (C5).** Detalle:
  [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) **§20**; contabilidad:
  [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.e**.
- **Costos estimados de importación / provisión (T1216, 2026-12-21):** si el tipo de gasto tiene
  `accrualAccountId` (LIABILITY opt-in; migración `20261221180000_t1216_estimated_landed_costs`), la
  **Recepción de Compra** acepta `estimatedCosts[]` en su alta (tipo ACTIVE con provisión,
  descripción?, importe > 0 en moneda del documento, método opcional; máx. 50). Al **confirmar** la
  recepción, en la MISMA tx del stock y de su asiento, se crea y aplica un **PDE estimado**
  (`isEstimate=true`, `status=APPLIED`; Dr Inventario + Dr COGS / **Cr Provisión**; valorización
  estimada; `totalCost` de la recepción con el estimado); `GET :id` devuelve `estimatedCosts[]` en
  solo lectura. Al **aplicar el PDE final** (`isEstimate=false`) de la misma recepción, el apply
  **anula primero el estimado vigente** (misma tx; motivo `Reemplazado por el PDE final <CODE>`;
  `CANCELLED`) y deja **`estimateId`** en el final; luego aplica el real (Dr Inventario + Dr COGS /
  Cr clearing o gasto) ⇒ provisión 0, clearing 0, Inventario/COGS reales (real mayor o menor; la
  diferencia no va a resultado, sin `varianceAccountId`). El estimado se **anula** manualmente con
  `POST /landed-costs/:id/cancel` (motivo obligatorio; revierte devengo y valoración); anular la
  recepción con el estimado `APPLIED` sigue bloqueado (`findAppliedLandedCostForReceipt`). Sin
  `estimatedCosts` (recepción sin estimado, FCP directa T1209, PDE manual) el flujo actual queda
  intacto. **Reporte:** `GET /reports/landed-cost-provisions` + sección **«Provisiones de costos
  estimados»** en `/reports/landed-cost-clearing`; **F4** excluye `isEstimate=true`; UI: estado
  **«Estimado»** en PDE (lista/detalle, acción Anular, aviso «Reemplaza al PDE estimado #…»),
  sección en la recepción y campo/columna en tipos. Detalle:
  [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.i**; plan
  [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10**; manual
  [`07-compras.md`](../user-manual/07-compras.md) **§9.7**.
- **Cierre de la provisión estimada — variación P&L, plantillas, PO y FCP directa (T1217, 2026-12-21):**
  completa el alcance aprobado T1216+T1217. **Variación P&L opcional por tipo**:
  `LandedCostType.varianceAccountId` (EXPENSE/COST, activa, de detalle, no bloqueada, distinta de
  gasto/clearing/provisión; migración `20261221210000_t1217_estimate_completion`);
  `LandedCostExpense.varianceAccountId` snapshot; `LandedCost.varianceMode`/`varianceTotal`; enum
  `LandedCostStatus` suma `SETTLED`. **Política homogénea** (`resolveEstimateVariancePolicy`): todos
  los tipos con variación → modo variación; ninguno → modo estándar T1216; mezcla → **400** literal.
  En **modo variación** el PDE final **no anula** el estimado: lo deja **`SETTLED`**
  (`settledAt/settledById/settledByLandedCostId`), el **inventario/COGS queda al estimado** (copia la
  foto valorizada de sus líneas; **no** toca Stock/kardex/recepción/FCP ni crea allocations) y emite
  **un asiento único** (`buildLandedCostVarianceJournalEntryLines`, `LANDED_COST`, `doc.id` del
  final): **Dr Provisión** (Σ estimado por cuenta) + **Dr Variación** si real > estimado / **Cr
  Variación** si real < estimado, por cuenta snapshot / **Cr cuentas reales** del final; cuadre
  `ΣProv + Σdelta+ = Σactual + Σ|delta−|`; `capitalizedTotal`/`cogsTotal` = los del estimado,
  `expenseTotalBase` = real, `varianceTotal = actualBase − estimateBase` (puede ser negativo),
  `estimateId`, `status=APPLIED`. El final solo puede traer **tipos ya estimados** (los ausentes =
  real 0; tipo nuevo o línea sin tipo → 400). **Anular el final en modo variación** revierte solo su
  asiento y devuelve el estimado `SETTLED` a `APPLIED` (sin tocar stock/recepción/factura ni D8);
  **anular un estimado `SETTLED` → 400** («…ya fue regularizado por el PDE final <FINAL>; anule
  primero el PDE final.»). **Plantillas** (`estimateDefaultMode` `NONE`/`FIXED`/`PERCENT_VALUE` +
  `estimateDefaultValue`): solo precarga («Agregar costos sugeridos» en recepción y PO; `FIXED` en
  moneda del documento; `PERCENT_VALUE` = % × subtotal de mercadería redondeado a centavos; no
  contabiliza ni duplica tipos; el backend no calcula plantillas; CSV maestro sin plantilla).
  **Pedido de Compra:** `PurchaseOrderEstimatedCost` + `estimatedCosts` en
  `CreatePurchaseOrderFromQuotation` (y from-draft), `Manual`, `MultiQuotation`, `Update` (cota 50;
  tipo ACTIVE con `accrualAccountId`; `amountBase` a la tasa del PO; `lineNum`/método por default):
  **no contabiliza ni valoriza stock**; `findOne`/`getDraft` lo devuelven; el PATCH reemplaza el
  juego; **copia a recepción** en `createFromOrder`/`createFromMultiOrder` solo si el payload **no
  trae `estimatedCosts`** (array explícito, incluido `[]`, manda): misma moneda → mismo `amount`;
  distinta → `amountBase` del PO convertido con la tasa de la recepción; la UI hidrata el draft como
  líneas editables; **no** se copia en `from-multi-quotation`/`from-multi-reserve-invoice`. **PDE
  estimado manual:** `POST /landed-costs/:id/apply-estimate` (`landed-costs:edit`) sobre un **DRAFT**
  con origen recepción xor **FCP directa**, gastos e ítems, cada gasto con tipo ACTIVE con provisión
  y **sin traza a factura real** (`purchaseInvoiceId`/`purchaseInvoiceItemId`), sin otro estimado
  `APPLIED` del origen; fuerza `accountId=accrualAccountId`, snapshot `varianceAccountId`, `isEstimate=true`,
  `varianceMode`, y llama a `applyWithinTx` en la misma tx (Dr Inv/COGS · Cr Provisión). **Auto-settle
  generalizado** en `applyWithinTx`: busca el estimado APPLIED por **misma recepción o misma FCP
  directa**; si `varianceMode` → regularización; si no → lo cancela y sigue el apply real. **Reporte
  de provisiones:** `GET /reports/landed-cost-provisions` amplía `summary` con `settledEstimates`/
  `settledVarianceBase`, `provisions[]` con `varianceMode` y origen FCP directa
  (`purchaseInvoiceId/Code/Date`), y `settled[]` (PDE finales APPLIED con `estimateId`, estándar y
  variación; `estimatedBase`, `actualBase`, `differenceBase`, `varianceBase`, `varianceMode`,
  `settledAt`, filtros de fecha/sucursal/proyecto sobre el final y tipo en estimado o final); la
  pantalla suma filtros **Tipo de gasto/Proyecto**, tarjetas de regularizados/variación, sección
  **«Estimado vs real (regularizados)»** y **CSV propio** `provisiones-costos-importacion-<from>-<to>.csv`
  (el CSV del clearing queda intacto). **F4:** `varianceTotal` por PDE/proyecto/resumen, tarjeta,
  columna y CSV; identidad **`expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`**;
  sigue excluyendo `isEstimate=true` (también `SETTLED`). **UI:** tipos (cuenta de variación +
  plantilla), recepción (sugeridos + hidratación desde PO/multi-pedido), PO (sección
  `po-estimated-*`), PDE (botón **«Aplicar estimado»** `pde-apply-estimate`, chip «Estimado
  regularizado» sin Anular, banner/aviso y total de variación con signo, columna «Variación P&L
  (Bs)»). **Sin cuentas, `EntryType`, mapeos ni permisos nuevos**; `erp_db`/`erp_test` en **140**;
  UAT/on-prem/pre-push/`ci:local`: cierre verificado por root; hashes `ab6ab8d8`/`027954c6`/`PENDIENTE_HASH_ROOT`.
  Detalle: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.j**; plan
  [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10.11**; manual
  [`07-compras.md`](../user-manual/07-compras.md) **§9.7**; matriz §7.14.
- **IVA no computable (T1205):** con `entersPurchaseBooks=false` el IVA que el builder debita a
  INVENTORY/ALLOCATION suma a `cost`/`totalCost` (manual/orden/cotización/multi/PATCH) ⇒ **GL =
  kardex** (N07: 200,00 vs 175,30 fiscal). La FRC no aplica.
- **Límites vigentes tras T1210 (F3.3):** UOM en multi; kardex con 2 líneas del mismo artículo;
  **F3.3 (lote/serie) implementada en T1210** con límites: sin traza válida el grupo cae al
  fallback agregado, sin backfill de PDE históricos ni override manual del reparto, sin recálculo
  de devoluciones/NC, allocations no borradas; la **lectura de G2** en F4 quedó implementada en
  **T1211** (el **informe** de F4 es de T1207; sin generación automática de G2 desde el PDE);
  la **cuenta de tránsito/clearing por tipo de gasto** quedó **implementada en T1212** (opt-in;
  §3 C4); la **provisión estimada** se implementó en su primera versión en **T1216** y quedó
  **completa en su alcance aprobado en T1217** (captura en la recepción, PDE estimado/final,
  anulación y reporte de provisiones; y ahora **variación P&L** con modo homogéneo/`SETTLED`,
  **plantillas**, **Pedido de Compra** con copia a la recepción, **`apply-estimate`** desde FCP
  directa, **reporte** con filtros UI/CSV/historial y **F4 con variación**; ver el bullet anterior;
  límites vigentes: política mixta no permitida, IVA/tributos estimados no, G2 automática manual,
  CSV maestro sin cuentas/plantilla, un solo estimado por origen, sin Playwright nuevo; §7.j.10;
  el «almacén transitorio» de T1209 es un almacén operativo, no una cuenta); **el informe de saldo
  de clearing es T1215**
  (§7.h);
  siguen como límites del clearing la ND de compra (no rutea), la devolución (logística; no rutea),
  el CSV (C6) y el preview de NC en borrador (C8); la FRC
  final se resuelve por `baseLineId` (C5);
  el PDE no tiene
  dropdown/override de almacén ni mueve stock entre almacenes (el traspaso es un documento aparte);
  el preview de borrador usa la existencia **actual** y no valida las guardas del `apply`; el
  preview de anulado muestra la reversa, no la reclasificación D8; origen único e inmutable (FCP
  directa `OPEN`/`CLOSED` con inventariables; FRC y FCP ligadas a recepción no son origen); la FCP
  origen queda bloqueada mientras el PDE esté `APPLIED` (T1206 extendido); legacy
  fallback de cuenta sin backfill; D8 con otras recepciones del mismo artículo (H6); D7 en documentos
  aplicados antes del fix; la FRC no aplica IVA no computable. Las guardas de estado PDE ↔
  recepción/FRC/FCP/devolución/NC (D11) quedaron implementadas en T1206; **no hay recálculo
  automático** de devoluciones/NC ni migración de legados. Detalle:
  [`plan-compras-importacion-fase2.md`](../plans/plan-compras-importacion-fase2.md) §7,
  [`plan-compras-importacion-fase3.md`](../plans/plan-compras-importacion-fase3.md) §7 y
  [`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md) §6 y
  [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §15 y §17.12.

### NC y Devolución de compra

- **NC compra** = financiera: revierte la FRC/FCP. Según **Ley 843 Art. 7** la NC
  de compra **ADICIONA al débito fiscal** del comprador.
- **Devolución compra** = física: la mercadería vuelve al proveedor (revierte
  stock / GRIR).
- **Con PDE aplicado (T1206):** no se crea ni anula una NC o devolución que afecte el flujo del PDE
  (400 con el código del PDE); primero se anula el Precio de Entrega. Tampoco se anula la recepción
  ni las facturas vinculadas. Los **pagos sobre la FRC** no se bloquean. Una devolución o NC activa
  **antes** de aplicar impide `apply` hasta anularla.

---

## 4. Reglas transversales (mejores prácticas)

1. **Un solo documento mueve el stock por mercancía** (entrega/recepción o
   factura directa, nunca ambos).
2. **Factura ≤ entregado/recepcionado** en flujo logístico (limitada por
   `pendingInvoiceQty`).
3. **Factura directa valida stock disponible** (no facturar sin inventario,
   salvo configuración `allowSellWithoutInvoice`).
4. **NC ≤ saldo facturado**; **devolución ≤ entregado − ya devuelto**
   (`returnStatus`).
5. **La devolución libera cantidades del pedido** (PO/SO se reabren — DT.43).
6. **GRIR = 0 al cierre del flujo C1** (la FRC liquida lo **recibido** por el costo de la
   recepción; en una FRC **parcial** queda el GRIR de lo aún no facturado y se limpia al
   facturarlo; la devolución cierra lo pendiente). En un flujo con FRC y **tasa distinta**
   la diferencia de cambio va a resultado (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`), no a GRIR.
7. **Formulario 200 / Libros**: el IVA se calcula sobre la base neta (Ley 843
   Art. 8 inc. a: descuento de la misma factura en la base).
8. **Dimensiones automáticas (2026-12-19)**: al **vender en el POS** y al **confirmar** una
   factura de venta o de compra, las reglas de **Configuración de Dimensiones → Automatización**
   completan **Proyecto** y **Dimensiones 1..5**; la **NC de venta** hereda de la línea de la
   factura origen `projectCode`, `dimension1..5` y la norma de reparto. Lo capturado o rellenado
   antes por «Relleno automático» **prevalece** (no se pisa). En el asiento las dimensiones van
   **solo en cuentas de resultado** y el proyecto en **todas**; la factura de compra **ahora sí**
   los mapea (en una compra de artículo inventariable la línea va a INVENTARIO y las dims se
   sanitizan: solo viaja el proyecto; las dims se ven en compras de servicio/gasto). Si un objetivo es obligatorio y falta, el alta/confirmación responde 400 y no deja
   documento ni asiento. El **borrador** de compra no se autodimensiona; el **offline** del POS
   resuelve al **sincronizar**; `createFromMultiDelivery` con `isReserve='N'` no confirma y no
   pasa por las reglas. Detalle en
   [`guia-dimensiones-automaticas.md`](guia-dimensiones-automaticas.md).
   **T1204 (2026-12-20):** además, el asiento de la **Recepción** lleva el proyecto de cabecera en
   todas las líneas y las dims de la línea de recepción (saneadas en inventario); el asiento del
   **Precio de Entrega** lleva proyecto en todas las líneas, dims del **gasto trazado** en el crédito
   al gasto y dims de la **línea de recepción** en el Dr a COGS. No son reglas de automatización:
   son herencia de lo que ya traen la OC/FRC/recepción y el gasto trazado (ver §3 C4).
   **T1205 (2026-12-20):** la **reclasificación por anulación del PDE** (D8) lleva las dims de la
   línea de recepción **solo en la pata de COGS** y proyecto en ambas; las cuentas del PDE no cambian
   de mapeo. El PDE anulado conserva sus vínculos en el mapa (§3 C4).
   **T1206 (2026-12-20):** sin cambios contables: las guardas de estado solo agregan rechazos 400
   (no asientos nuevos); anular el PDE sigue revirtiendo costo/kardex/asiento y D8 la reclasificación.
   Pagar la FRC con PDE aplicado no altera el asiento del PDE (§3 C4).
   **T1208 (2026-12-20):** las dimensiones por **línea de gasto** del PDE se capturan/editan por fila
   y se borran con `null`/`''` explícito (solo `undefined` hereda); el asiento ya las llevaba por
   gasto desde T1204. El PDE expone además su asiento (`accountingEntries` + panel «Asiento
   contable»), sin cambios de cuentas ni de reglas de automatización (§3 C4).
   **T1209 (2026-12-20):** el PDE puede nacer de una **FCP directa** (`LandedCost.purchaseInvoiceId`)
   además de una recepción; el costo se aplica al **almacén de la línea** (operativo, p. ej.
   transitorio; no es cuenta contable) y el asiento del PDE sigue igual (Dr Inventario + Dr COGS /
   Cr gasto; el «almacén transitorio» no crea cuenta ni *clearing*). El **asiento preliminar**
   (`POST /journal-entries/preview`, `simulated` en borrador, `posted` en aplicado/anulado) **no
   crea asientos nuevos** ni cambia cuentas; la **2 vs 3 líneas** es la partición NIC 2
   Inventario/COGS de siempre. Con PDE `APPLIED`, la FCP origen queda bloqueada (T1206 extendido).
   Sin cambios de mapeos ni de reglas de automatización (§3 C4).
   **T1210 (2026-12-21):** el PDE hace la partición Inventario/COGS **por lote/serie** cuando la
   línea de origen trae traza (`LandedCostTrackingAllocation`; `StockBatch.avgCost` solo de los
   lotes de la traza; `SerialNumber.purchaseCost`; fallback agregado si no hay traza válida); el
   kardex `LANDED_COST` va por allocation (cantidad 0) y la anulación revierte por allocation,
   conserva la traza y emite D8 por línea si la existencia cambió. **Mismas cuentas y reglas de
   automatización**: Dr Inventario + Dr COGS / Cr gasto; el número de líneas no crece con los lotes
   (§3 C4). Sin cuenta de tránsito/clearing ni provisión.
   **T1211 (2026-12-21):** sin cambios contables: el informe **«Importación por proyecto»** suma la
   **lectura** de las revalorizaciones **G2 `APPLIED` del período** por par (`revaluationDelta`
   informativa, **no** se suma a `inventoryValue`; `revaluations[]`; `notes` = 6; tarjeta/columna/
   sección/CSV; atribución por par, `CANCELLED` fuera; **no genera G2 ni asientos**; sin generación
   automática de G2 desde el PDE) y la **decisión contable pendiente** de tránsito/clearing o
   provisión estimada seguía **no implementada** al cerrar T1211 (no es un bug; guía contable §7.d.6);
   **T1212 implementa el clearing** (opt-in por tipo de gasto) y **la provisión sigue pendiente**. El **Playwright
   F3.3** (`e2e/landed-cost-f33-ui.spec.ts`, 3 casos: LOT, SERIAL, control NONE) se agrega en T1211;
   **4 passed (7,9 min; exit 0; `pw-f33-run1.log`; `auth.setup` + 3 casos)** (`plan-importacion-f3.md` §19). Sin migración/schema.
   **T1212 (2026-12-21):** la **cuenta de tránsito/clearing opcional por tipo de gasto**
   (`LandedCostType.clearingAccountId`) rutea la **FCP/FRC de servicio** a **Dr clearing**, el
   **PDE** a **Cr clearing** y la **NC de servicio** a clearing; el PDE/NC espejan el
   **débito POSTED real** de la FCP (histórico, tipo inactivo, clearing cambiado); sin configurar
   (`null`) el circuito actual. Migración aditiva
   `20261221100000_t1212_landed_cost_clearing_account`; **1 migración nueva** en `erp_test` (total esperado **138** = 137 + 1; a verificar por el root al cierre). El
   **informe F4** muestra la cuenta realmente acreditada (clearing) en `expenses[]`; `notes` = 6 y
   los importes no cambian. **La provisión estimada sigue no implementada**; los huecos
   E6–E8/E10–E15 de parametrización siguen abiertos (`guia-parametrizacion-cuentas.md` §10) — **T1213
   resolvió E1/E2/E4** (apertura/cierre paramétricos y catálogo/cobertura; ver el item T1213 de
   abajo y `ACCOUNTING_ENTRIES_GUIDE.md` §7.f) y **T1214 resolvió E3/E9** (validación de cuentas de
   maestros y asientos; item T1214 y §7.g). Detalle:
   `plan-importacion-f3.md` §20; `ACCOUNTING_ENTRIES_GUIDE.md` §7.e.

---

## 5. Decisiones pendientes de validación (afinar)

- [x] **Anulación de facturas emitidas (2026-08-15)**: dentro del plazo legal (día 9 del mes siguiente a la emisión, RND 10-0016-17 Art. 38) la factura CLOSED se puede **cancelar** con motivo obligatorio; fuera del plazo corresponde **nota de crédito**. La cancelación crea asiento de reversa, devuelve el stock y agrega el nodo **Cancelación** al mapa de relaciones. Validado contra la normativa SIN. Implementado en backend + frontend.
- [x] **FRV desde entrega**: la devolución **libera** lo facturable — al crear la FRV desde la entrega (y la FRC desde la recepción) se resta lo ya devuelto: `pendiente = entregado − devuelto − facturado` (helper `sumReturnedQtyByBaseLine`). Implementado (2026-08-15).
- [x] **Devolución sobre mercadería facturada**: permitida — el límite es `entregado − ya devuelto` (antes se bloqueaba al exceder lo no facturado). El crédito financiero lo da la NC (documentos independientes). Implementado (2026-08-15).
- [x] **MODELO A (decisión 2026-08-15)**: la **devolución es SIEMPRE logística** (Dr Inventario / Cr COGS) y la **NC revierte lo financiero** (CxC, ingresos, IVA, IT). Se eliminó la reversa financiera condicional de la devolución de venta (`financialReversal` siempre false) — sin riesgo de doble reversa. **Vínculo NC↔DEV**: la devolución expone `creditNoteRequired` cuando la mercadería devuelta ya estaba facturada y el formulario avisa "emite una nota de crédito". Implementado.
- [x] **Post-venta financiera del POS (Incremento 1.2-a, 2026-12-16)**: la **NC parcial** desde el POS reutiliza la NC financiera; **anular** dentro del plazo de anulación y **NC** fuera de él; en FVE directa la NC devuelve al stock las líneas inventariables y en FRV no mueve stock; el saldo a favor es un abono del cliente.
- [x] **Post-venta física y reembolsos del POS (Incremento 1.2-b)**: la NC parcial de una **FVE directa** devuelve stock por línea solo si **«Reingresar al stock»** está marcado (`restock`, por defecto `true`); `restock=false` acredita igual sin inventario/kardex. En una **FRV** la NC no mueve stock y la devolución física sigue en **Ventas → Devoluciones**. **Devolver abono en efectivo** desde el POS con caja abierta se registra como movimiento de caja **Reembolso de abono** (`REFUND`) que **baja el esperado**, enlaza el asiento `ADVANCE_REFUND` (sin segundo asiento) y **no se anula desde caja**; por transferencia no afecta el arqueo. El **cambio** es **asistido** (NC + venta nueva con Abono del cliente y diferencia); no se implementan reembolso en tarjeta ni pantalla combinada de cambio.
- [x] **Cobro con pago parcial, crédito (fiado) y QR del POS (Incremento 1.3-a)**: la venta puede cobrarse en parte y dejar el resto **a crédito**, que **no es un cobro** sino el saldo en **CxC** de la factura (**OPEN** con `balanceDue`); los pagos reales son **Incoming Payment** aplicados con `PaymentReconciliation` (Dr Caja/Banco / Cr CxC). El **QR** es un cobro `PaymentMethod.QR` con **referencia** obligatoria y **mapeo de Banco** (`INCOMING_PAYMENT / BANK`), **sin integración bancaria** (conciliación manual). El **cupo** se lee de `GET /credit/partners/:partnerId` (misma fórmula de `CreditService`) y la **política** `off`/`warn`/`block` es la del tenant; el exceso con `block` se autoriza con `pos:supervisor` + `credit:override` + **motivo** y queda `AuditLog` **`CREDIT_OVERRIDE`** (no cambia el asiento). El **arqueo** sigue sumando solo efectivo; el reporte de caja muestra QR en **Por método**. Sin alta rápida, tope de descuento ni precio manual (1.3-b).
- [x] **Cliente y descuentos del POS (Incremento 1.3-b)**: **alta rápida de cliente** con `POST /pos/customers` (`pos:create`, sin `partners:create`) que crea el socio mínimo en el maestro y lo deja seleccionado; **descuento manual de línea** con tope por empresa (`posLineDiscountMaxPct`, default 0): sobre el tope exige supervisor con `pos:supervisor` + `discounts:authorize` (motivo opcional), el automático no cuenta y la autorización no cambia el asiento; **precio manual autorizado** (`priceOverride` + motivo + `sales:price-override`, 403/400) que se usa en línea, total, IVA y asiento de venta (el kardex/COGS sigue al costo promedio), con traza en `AuditLog` (`priceOverrides`/`discountOverrides`, sin columnas nuevas) y un mismo supervisor para las tres excepciones.
- [x] **Pedido y cotización desde el POS (Incremento 2.2, 2026-12-17)**: el POS crea **`SalesOrder`** y **`SalesQuotation`** por los motores de Ventas (misma numeración, sucursal y reglas), con origen POS (`posSessionId`/`posTerminalId`) y `createdById` = cajero; **no** generan factura, stock físico, caja ni asiento (la cotización mantiene `stockQuoted` referencial). La **cotización → pedido** reutiliza el motor de conversión de Ventas (todo-o-nada, actualiza el estado y `stockQuoted`); el **pedido → venta** carga el pedido al carrito y factura por el camino único `POST /pos` con `orderId`/`orderItemId`, con el asiento único de venta. Sin cobro/anticipo en el pedido ni en la cotización; vencimiento informativo; lista del POS por terminal; sin permisos nuevos (`pos:create`/`pos:view`) ni cambios de RBAC de Ventas. Ver «POS → pedido y cotización» en §2 y `ACCOUNTING_ENTRIES_GUIDE.md` §17.
- [x] **Propina en el cobro del POS (Incremento 2.3, 2026-12-18)**: la propina es un **importe único** (`tipAmount`) con forma de pago propia (`cash`/`card`/`transfer`/`qr`, por defecto efectivo) que va **dentro de la factura POS** pero **se cobra aparte** del total fiscal: no cambia `total`, `paidAmount`, `balanceDue`, CxC, IVA ni los libros; no crea cobro ni documento. El asiento de la factura suma **dos líneas** (Dr Caja/Banco según el medio / Cr `SALES_REVENUE`). El ticket/PDF la muestra aparte (**Propina** / **Total a pagar**); el arqueo/Corte X/Z publica `tipsTotal`/`cashTips` y el **esperado** incluye la propina en efectivo; el reporte de caja publica `totals.tips` y la incluye en **Por método** y **Por cajero**. **Anular** la revierte; la **NC no**. Prohibida en ventas a crédito, facturas de reserva y ventas menores. Sin reparto entre el personal, sin tope/motivo, sin ajuste por empresa, sin cuenta/mapeo nuevos y sin cambios de permisos (`pos:create`). Ver «POS → propina en el cobro» en §2 y `ACCOUNTING_ENTRIES_GUIDE.md` §18.
- [x] **Lealtad, cupones y regalos del POS (Incremento 2.5, 2026-12-18)**: programa **parametrizable por empresa** (`PosLoyaltyConfig`, apagado por defecto) con módulos de **puntos** (acumulación `TOTAL`/`SUBTOTAL`, `FLOOR`/`ROUND`, mínimo, vigencia y crédito; canje con valor del punto, mínimo, paso y tope `%`; saldo = suma de movimientos), **cupones** (monto/porcentaje/regalo, vigencia, usos totales y por cliente, acumulable con puntos; un cupón por venta; usos derivados de redenciones `ACTIVE`) y **regalos** (manuales con supervisor si la configuración lo exige, o de cupón) como líneas a **precio 0** con stock/kardex al costo y COGS/gasto. Cupón y puntos son **descuentos comerciales** (menor ingreso/IVA; no son caja ni cobro); la acumulación **no genera asiento**. **Anular/NC** revierten la lealtad (NC parcial proporcional; el cupón se libera con `ratio = 1`); `AuditLog` `POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT` y `POS_LOYALTY_REVERSAL`. Sin permisos ni roles nuevos; sin lealtad en pedidos, cotizaciones, ventas menores, reservas ni venta en espera. Ver «POS → lealtad, cupones y regalos» en §2, `ACCOUNTING_ENTRIES_GUIDE.md` §20 y [guía de lealtad, cupones y regalos](guia-lealtad-cupones-pos.md).
- [x] **Delivery del POS (Incremento 2.6, 2026-12-18)**: el reparto (`PosDelivery`) **vive en el POS** y no genera `SalesOrder`/`DeliveryOrder`; su **factura** es una **FVE directa** normal con los ítems inventariables + la **línea de servicio de envío** (`isDeliveryFee`, precio = tarifa de la zona, indicador del artículo de envío) → **envío = ingreso por servicio** con su IVA. **Prepago** = factura, stock, asiento y cobro **al crear**; **COD** = factura, stock, asiento y cobro **al entregar** (al crear solo estimación; **sin reserva de stock**; total recalculado al entregar). **COD no entregado/cancelado** = sin asiento; **prepago no entregado/cancelado** = anulación de la factura con supervisor (`pos:supervisor` + `sale-invoices:cancel`), revierte pagos/stock/asiento/lealtad y sale del arqueo. **Propina al repartidor informativa** (sin total, pagos, factura, asiento ni arqueo); **Comprobante de entrega** (PDF de entrega/firma que no reemplaza la factura) y **reporte de delivery** (por reparto, no es el Reporte de caja). Sin cuentas ni `EntryType` nuevos, sin `corte X/Z` de delivery y sin permisos nuevos. Ver «POS → delivery» en §2, `ACCOUNTING_ENTRIES_GUIDE.md` §21 y [guía de delivery](guia-delivery-pos.md).
- [x] **Cobro en moneda extranjera y caja por moneda del POS (Incremento 2.7, 2026-12-19)**: la **divisa es medio de cobro**; la **factura sigue en moneda local** (`SaleInvoice.currency = local`, `exchangeRate = 1`) y **no** se emite en divisa (**2.7-b**). Cada pago en divisa es un **`IncomingPayment` en base Bs** por su equivalente (`baseAmount`) y el detalle (moneda, importe, tasa congelada, recibido y vuelto) vive en **`PosPayment`** (tesorería/POS, no asiento en divisa). La caja se lleva **por moneda** (`PosSessionCurrency`, `currencyBalances`, `expectedTotalBase`, `totalDifferenceBase`), con **tolerancia a sesiones abiertas al migrar** (fallback legacy de efectivo local). Los **movimientos en divisa** se asientan en Bs por `baseAmount`; la **anulación total** revierte en Bs y crea filas `isRefund` en local (la divisa permanece en caja); la **NC** reembolsa con el `REFUND` local. **Sin revaluación de caja**, **sin asiento por diferencia de caja**, sin cuentas ni `EntryType` nuevos; sin crédito/abono en divisa; delivery y propina en local; sin reembolso en divisa; X/Z, ticket, PDF y reporte con bloques por moneda solo si hay divisas (sin divisa, idénticos a 2.6). Sin permisos ni roles nuevos (`exchange-rates:create`/`edit`/`view` para el **responsable de tasas**). Ver «POS → pago en divisa» en §2, `ACCOUNTING_ENTRIES_GUIDE.md` §22 y [guía de cobro multi-moneda](guia-multimoneda-pos.md).
- [x] **Delivery avanzado del POS (Incremento 2.6-b, 2026-12-19)**: cuatro funciones **opcionales y apagadas por defecto** en `PosDeliveryConfig`: **propina real al repartidor** (`courierTipReal`: efectivo directo al entregar; `PENDING` → `PAID`/`VOID`; fuera de total, pagos, factura, asiento y arqueo), **reserva de stock en COD** (`reserveStockOnCod`: `PosDeliveryStockReservation` `ACTIVE` → `CONSUMED`/`RELEASED`; baja `stockAvailable`; no es asiento ni caja), **tarifa por distancia** (`distanceFeeEnabled`/`distanceBaseKm`/`distanceFeePerKm`: `deliveryFee = zona + max(0, km − base) × Bs/km`; envío gratis ⇒ 0; re-precio al entregar con la distancia guardada) y **canal externo / apps** (`externalChannelsEnabled`/`appCommissionPct`: `channel = APP`, `externalApp`, `externalOrderRef` y comisión informativa; registro manual, sin integración automática). La factura del reparto sigue siendo la FVE directa POS de 2.6; sin cuentas, `EntryType`, mapeos ni migración contable nuevos; sin permisos ni roles nuevos; con los interruptores en `false`, idéntico a 2.6. Ver «POS → delivery avanzado» en §2, `ACCOUNTING_ENTRIES_GUIDE.md` §25 y [guía de delivery](guia-delivery-pos.md) §21–§27.
- [x] **Facturación en moneda extranjera del POS (Incremento 2.7-b, 2026-12-19)**: con `foreignInvoicing = true` (apagado por defecto) el POS emite la **factura en una divisa habilitada** (`SaleInvoice.currency = divisa`, `exchangeRate = tasa` congelada), con importes e IVA en la divisa y columnas base en Bs (`buildDocumentHeaderData`); el precio local se convierte por unidad (`precioUnitDivisa = round2((brutoLocal / quantity) / tasa)` + `calcLineWithIndicator` en la divisa). Los pagos son **solo en la divisa** (efectivo con vuelto en USD, tarjeta, transferencia, QR, mixto en USD); el **crédito en divisa** (`foreignInvoiceCredit`, cliente identificado, un solo pago) deja `balanceDue` en la divisa y **CxC en moneda extranjera** con el cupo medido en Bs (`totalInBaseCurrency`); la **anulación total** revierte en Bs y crea `isRefund` en la divisa; la **NC** se emite en la divisa (motor de copia, tasa de la fecha de la NC) con abono en la divisa y `REFUND` en la divisa; la **CxC ME** se revalúa con el módulo existente (`exchange-rate-adjustments`, `EXCHANGE_RATE_REVALUATION` contra `EXCHANGE_GAIN`/`EXCHANGE_LOSS`, `fiscal-years:edit`); la caja lleva el saldo por moneda (`totalSales` suma el equivalente base). Solo venta en línea con artículos simples (sin lealtad, propina, delivery, reserva, pedido, kit, lote/serie, UDF ni precio/descuento manual; los descuentos automáticos sí aplican); sin listas de precios en divisa; sin cuentas, `EntryType`, mapeos ni migración contable nuevos; sin reembolso en Bs; offline no factura en divisa. Sin permisos ni roles nuevos. Ver «POS → factura en moneda extranjera» en §2, `ACCOUNTING_ENTRIES_GUIDE.md` §24 y [guía de moneda extranjera](guia-multimoneda-pos.md).
- [x] **Flujo de compras/importación — Fase 1 (T1204, 2026-12-20)**: se corrigen los bloqueantes medidos en la auditoría de la cadena OC → FRC → Recepción (A) y OC → Recepción → FRC (B), FCP directa y Precio de Entrega: FRC `DRAFT` con botón **Confirmar** (permiso `purchase-invoices:confirm`); precio editable en DRAFT/OPEN no contabilizado con recálculo de `cost`/`totalCost`/`totalCost` de cabecera (FCP = kardex; FRC desde recepción conserva el costo de la recepción); FRC desde recepción con GRIR por **costo recibido**, **`PRICE_VARIANCE`** y **diferencia de cambio** (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`, mapeos nuevos + migración `20261220010000_t1204_exchange_mappings_purchase`); recepción desde FRC a tasa distinta con ALLOCATION a la tasa histórica + FX; guardas de la cadena OC (`openQty` canónico, herencia de orden/proyecto en la recepción manual, 2.ª multi rechazada, `from-multi-order` bloqueado con FRC de avance, FRC emitida); PDE con «Cargar gastos» sin inventariables, anti-duplicado real en `create`/`update`/`apply`, `projectCode` del maestro, proyecto/dims en el asiento, reparto por mayor residuo con TC ≠ 1 y `PurchaseReceipt.totalCost` sincronizado; UI de «Copiar a → Precio de Entrega» en recepción nacida de FRC y gastos del proyecto en su moneda sin doble conversión. Pruebas: E2E nuevo `test/purchase-import-fase1.e2e-spec.ts`, unitarios de builder/engine/PDE, Karma 168/168. **Límites (Fase 2)**: anulación PDE con stock vendido, TC recepción vs TC PDE, kardex con 2 líneas del mismo artículo, `entersPurchaseBooks=false` vs kardex, bypass T865 por manual, defaults `isReserve`, UOM en multi, facturas DRAFT en `project-expenses`, F4 (informe de importación por proyecto) y F3 (origen FCP/dims por línea). Ver [`plan-compras-importacion-fase1.md`](../plans/plan-compras-importacion-fase1.md).
- [x] **Flujo de compras/importación — Fase 2 (T1205, 2026-12-20)**: trazabilidad del Precio de Entrega en el mapa (`LANDED_COST`; vecinos dinámicos por FK para PDE existentes sin backfill; links recepción→PDE y factura→PDE sincronizados y conservados al anular; canonización por `isReserve`; FRC «Factura de Reserva»; **T1205b:** FRC y FCP son alternativas, FCP legado **excluido** del mapa —sin etiqueta/chip; página directa aislada, `legacyFromReserve` solo diagnóstico— y aristas «costea»/«gasto»; panel PDE solo Trazabilidad + «Ver mapa»; `getChain` mínimo 200; **migración T1205b** `20261220030000_t1205b_remove_legacy_reserve_fcp_links` que re-apunta pagos a la FRC y borra 12 links inválidos, `legacy_links_left=0`); **auto-carga** de gastos del Proyecto en borradores nuevos (checkbox default ON; solo facturas OPEN/CLOSED, no inventariables, no aplicadas; cuenta de línea o del asiento POSTED con `id: line.id` → `sourceTransactionLineId`; fallback legacy `(factura, artículo)` único; resumen; dedupe; criterio del tipo de gasto con fallback `ROW_TOTAL` = «Por valor de la línea»; cambio de proyecto quita solo auto-cargadas; PDE guardado no auto-carga; picker manual sin duplicar); **D7** (TC histórico de la recepción al aplicar/anular; `preview` alineado); **D8** (anulación con stock vendido: reversa proporcional a la existencia actual + asiento de reclasificación Inventario↔COGS con dims solo en COGS; ejemplo avg 100 / Inv 400 / COGS 600 / Flete 0); **IVA no computable** (`entersPurchaseBooks=false`) capitalizado en `cost`/`totalCost`/kardex/`avgCost` (GL = kardex; N07 200,00 vs 175,30 fiscal; manual/orden/cotización/multi/PATCH; la FRC no aplica); **defaults `isReserve='N'`** en `from-quotation`/`from-multi-quotation`/`from-multi-order` (FRC explícita o wrapper); **guard T865** en `/purchase-invoices/manual` (400 accionable con referencias a recepción/FRC; FRC manual permitida); link multi-FRC→Recepción con `PURCHASE_RESERVE_INVOICE`. Pruebas: E2E `test/purchase-import-fase2.e2e-spec.ts` 4/4; regresión 6 suites/61; N07+T289c+T276 14/14; unit `landed-costs` 20/20, `document-flow` 73/73 tras T1205b, `purchase-invoices` 34/34; Karma `document-flow` 34/34 tras T1205b, form 45/45, suite landed 59/59; E2E Fase 2 4/4 re-corrido tras T1205b (migración aplicada en `erp_test`). **Límites**: UOM en multi; kardex con 2 líneas del mismo artículo; guardas de estado PDE vs recepción/FRC/NC; F3/F4; legacy fallback sin backfill; D8 con otras recepciones (H6); D7 pre-fix; la FRC no aplica IVA no computable; Playwright (root) Fase 2 **3/3** + regresión **4/4** (`root-pw-fase2-4.log` / `root-pw-regression-1.log`; corrida previa a T1205b — tras T1205b no se re-corrió: la corrección se validó por unit 73/73, Karma 34/34, E2E 4/4 y smoke UAT post-fix). Ver [`plan-compras-importacion-fase2.md`](../plans/plan-compras-importacion-fase2.md).
- [x] **Flujo de compras/importación — F3.1 (T1208, 2026-12-20)**: **contabilidad visible del PDE**, **dimensiones contables por línea de gasto** e **import/export CSV del maestro de tipos**. Backend: `GET /landed-costs/:id` agrega `accountingEntries[]` (aplicación + reclasificación D8 + reversas por `reversalJournalEntryId`; cabecera `id/code/status/date/postingDate/currency/exchangeRate/notes/reversalJournalEntryId`, líneas con cuenta, descripción, importes `number`, `debitLocal/creditLocal`, proyecto/dims y socio; orden id asc/lineNum asc; `[]` en borrador); `project-expenses` publica `projectCode/dimension1..5` y `persistExpenses` usa `explicitOrInheritedText` (`null`/`''` borra; `undefined` hereda); `GET /landed-cost-types/export` (`landed-costs:view`; BOM UTF-8, `;`, cabecera `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`, CRLF, todos los estados, cuenta por código, escapado, hasta 5000) y `POST /landed-cost-types/import` (`landed-costs:create`; `{csv}` ≤ 200000; parser BOM/CRLF/`;` o `,`/comillas/alias; valida todo; atómico; upsert `(tenantId, code)` en una sentencia `INSERT … ON CONFLICT DO UPDATE` que conserva id/isSystem; ACTIVE/INACTIVE; cuentas bloqueadas/inactivas rechazadas; máx. 1000 filas; 400 `Fila N: …` hasta 8 + «y N más»; `{created, updated, total}`). Frontend: panel **«Asiento contable»** en el PDE (borrador/aplicado/anulado/permiso `journal-entries:view`; «Ver asiento» → `/journal-entries/:id`; la pantalla del asiento muestra ahora el código `ASI-…` en la cabecera —fix del root fuera del write scope de fe-f3a—); **Dimensiones** desplegables por fila (auto-cargadas heredan; manuales vacías; selector de centro de costo o texto; payload siempre con `null` explícito al borrar; solo lectura en ver/aplicado); botones **Exportar CSV** / **Importar CSV** (solo con `landed-costs:create`), banner resumen/errores y recarga, descarga `tipos-gasto-importacion.csv`. **Sin migración/schema, sin asientos nuevos, sin cuentas ni permisos nuevos.** Pruebas: backend unit focal **50/50** (`landed-costs` 37/37 + CSV 13/13), E2E `landed-costs` **11/11**, E2E `landed-cost-types-csv` **5/5**; FE Karma focal **81 SUCCESS** (form 58 + servicio 9 + tipos 14); `tsc`, `lint`, prettier, build AOT y `audit:ci` verdes; `audit:date-class` 1731→1733 apariciones / 1489→1491 ambiguos (0 hallazgos; `AGENTS.md` + declarations). **Playwright T1208 — 3 passed (11,6 min; exit 0; `pw-f3a-20261220-run4.log`, `erp_test` restaurada con huella `8ca072b01bc3` en 227 tablas):** `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup`; PDE-1 `IMP-F3-627737` → dims capturadas (`projectCode=IMP-F3-CC-627737`, `dimension1=CC-F3-627737`), aplicado → `ASI-000019` `POSTED` (transactionId 1336; 2 líneas, 261,00, «Cuadrado») y enlace `/journal-entries/1336` con chip **ASI-000019** visible; CSV export 4 filas, import `TIPO-F3-638598` creado, cuenta `9.9.9.999` rechazada. **Backend `2e1c0776`, frontend `25a9d850`; raíz `9b61f41`. Cierre verificado:** pre-push backend **419 suites / 5.710 tests** verde; pre-push FE **Karma 5.613 SUCCESS** y bundle 2.330,4 ≤ 2.335 kB; `2e1c0776` en origin+deploy y `25a9d850` en origin; UAT `:3000` pid 27152 (health 200; `accountingEntries` de PDE-1 = `ASI-000010` POSTED) y FE dev `:4200` pid 14496; on-prem demo **b.26** y TLS **b.27** sanos. ** **Sigue pendiente:** F3.2 (origen Factura de Compra), F3.3 (lote/serie), cuenta de tránsito/clearing y provisión estimada, enganche con G2. Ver [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) y `ACCOUNTING_ENTRIES_GUIDE.md` §7.b T1208.
- [x] **Flujo de compras/importación — F3.2 (T1209, 2026-12-20)**: **PDE con origen Factura de Compra directa** (`isReserve='N'`, sin recepción, `OPEN`/`CLOSED`, con líneas inventariables), **almacén transitorio operativo** (el de la línea; no cuenta contable), **asiento preliminar estándar** (`POST /journal-entries/preview` con `documentType='LANDED_COST'` → 201: `simulated` en DRAFT sin escrituras, `posted` con el `ASI-…` real en APPLIED, reversa real en CANCELLED) y **2 vs 3 líneas** = partición Inventario/COGS (NIC 2). Migración aditiva `20261220050000_t1209_f3_2_landed_cost_invoice_origin` (`LandedCost.purchaseInvoiceId`, `LandedCostItem.purchaseInvoiceItemId`, recepción nullable). Backend: `GET /landed-costs/invoice/:invoiceId`, `POST /landed-costs/from-invoice/:invoiceId`, ambos orígenes en create/update/preview/apply/cancel; apply actualiza `PurchaseInvoiceItem.unitCost/cost/totalCost` + `PurchaseInvoice.totalCost`, movimiento de compra, `Stock.avgCost` y kardex `LANDED_COST` del almacén de la línea; D7 tasa histórica de la FCP vs tasa del PDE del asiento; D8 con reclasificación; guardas T1206 extendidas a `LandedCost.purchaseInvoiceId`; mapa `LANDED_COST ↔ FCP` por FK; F4 con `purchaseInvoiceId/purchaseInvoiceCode` y Origen en tabla/CSV. Frontend: «Copiar a → Precio de Entrega» desde FCP directa (`copy-to-landed-cost`), `pde-origin-invoice`, almacén por línea `pde-item-warehouse` (solo lectura, sin dropdown/override), botón «Asiento Preliminar» compartido (`LANDED_COST`), F4 «Origen» (`purchase-import-pde-origin`) y CSV. Pruebas: E2E `purchase-import-invoice-origin` 4/4, serie 3 suites/19, `landed-cost-preview` 5/5, `landed-cost-transit-warehouse` 1/1; unit focal 128/128 y 202/202; Karma focal 165/165; Playwright `e2e/landed-cost-f32-ui.spec.ts` y cierre pre-push/UAT/on-prem **pendientes del root**. Detalle: [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §10–§14; contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §7.b T1209.
- [x] **Flujo de compras/importación — F3.3 (T1210, 2026-12-21)**: **costeo por lote / serie del Precio de Entrega**. Backend: `planLandedCostTracking` (`src/common/landed-cost-tracking.util.ts`) como motor único (apply/cancel/preview); reparto por lote (`splitInventoryAndCogs` por lote; `StockBatch.avgCost` solo del lote con `batchCostingEnabled`; `onHand = 0` no recalcula; flag `false` reparte sin tocar `avgCost`) o por serie (`AVAILABLE`→Inventario, `SOLD`→COGS, otro estado → fallback; `purchaseCost = round6((purchaseCostBefore ?? unitCostBefore) + asignado)` en todas las series); fallback del grupo entero a `splitInventoryAndCogs` agregado + `syncBatchCostsOnRevaluation` si `batchCostingEnabled`, sin allocations y con kardex de grupo. Grupo trazable: `inventory`/`cogs` = Σ de allocations; `Stock.avgCost = revalueAverageCost(avgAntes, stockFísicoTotal, inventory)`; **sin** `syncBatchCostsOnRevaluation`; kardex `LANDED_COST` cantidad 0 por allocation (batchId o serialNumberId, `unitCost = costAfter`, `landedCostId`, `purchaseInvoiceId`/`purchaseReceiptId`); asiento con las mismas cuentas y ejes (`capitalizedTotal`/`cogsTotal` = Σ). Cancel: revierte por allocation (LOT: `reverseInv = splitInventoryAndCogs(allocatedLot, recibidoLot, onHandNow).inventory`, `StockBatch.avgCost` restaurado con clamp ≥0; SERIAL: `AVAILABLE`→Inv, `SOLD`/otro→COGS, `purchaseCost = costBefore` snapshot; grupo: `Stock.avgCost` restaurado); D8 por línea (`lineDelta = reverseCogsByLine − allocatedToCogs`, dims de origen); kardex inverso por allocation; **allocations no se borran** (traza visible en el PDE anulado). API: `items[].trackingAllocations[]` en `GET /landed-costs/:id` (siempre array; `{id, trackingType:'LOT'|'SERIAL', batchId, batchCode, serialNumberId, serialNumberCode, quantity, allocatedAmount, allocatedToInventory, allocatedToCogs, costBefore, costAfter}`; `[]` sin traza; `findAll` sin cambio; `LandedCostItem.batchId` si un único lote). Migración aditiva `20261221010000_t1210_f3_3_landed_cost_tracking_allocations` (`LandedCostTrackingAllocation`; FK cascade a PDE/línea; sin FK a Batch/Serial; **137 migraciones** en `erp_test`). FE: panel **«Costeo por lote / serie»** en la pestaña **Detalle** (solo lectura; `pde-tracking-allocations`, `pde-tracking-row`, `pde-tracking-kind`, `pde-tracking-code`, `pde-tracking-cost-before/after`; columnas Ítem/línea, Lote/Serie, Cantidad, Asignado, Inventario, COGS, Costo antes→después; visible solo si hay allocations). Preview DRAFT por lote/serie con paridad 1:1 con `apply`. Pruebas: E2E `landed-cost-lot-serial` 7/7; regresiones 5 suites / 29 tests; E2E `landed-cost-preview-tracking` 3/3; unit 19/19 + 50/50 + 7/7 + 11/11; Karma focal 172/172; `tsc`/eslint/prettier/audit:ci/`ng build` AOT verdes. **Pre-push completo, UAT/on-prem y hashes: verificado en `AUDIT.md` T1210** (el Playwright F3.3 se agregó en T1211 — **4 passed (7,9 min)**, §19). Detalle: [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §17–§18; contabilidad (3 líneas vs SAP B1 2): [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.c**; manual: [`07-compras.md`](../user-manual/07-compras.md) §9.5.
- [x] **Flujo de compras/importación — T1211 (2026-12-21)**: **lectura F4 × G2** en «Importación por proyecto» (`revaluationDelta` en summary/proyecto/artículo y filas `revaluations[]`; G2 `APPLIED` del período/sucursal atribuidas por par; `CANCELLED` fuera; `notes` = 6; tarjeta/columna/sección/CSV; **informativa, no se suma a `inventoryValue`**, que sigue siendo stock actual × `avgCost` actual; **sin generación automática de G2**, sin migración/schema ni cambios contables), **Playwright F3.3** (`e2e/landed-cost-f33-ui.spec.ts`, 3 casos chromium: LOT, SERIAL y control NONE; **4 passed (7,9 min; exit 0)**, log `pw-f33-run1.log`; `erp_test` huella `e32ebda2004d` en 228 tablas) y **decisión contable pendiente** de tránsito/clearing o provisión estimada **no implementada** (decisión del usuario, no un bug; guía contable §7.d.6). Detalle: [`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md) §9, [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §19 y `AUDIT.md` **T1211**.
- [x] **Flujo de compras/importación — T1212 (2026-12-21)**: **cuenta de tránsito/clearing configurable por tipo de gasto de importación (opt-in)**. `LandedCostType.clearingAccountId Int?` + `clearingAccount` (`ON DELETE SET NULL`) + índice `(tenantId, clearingAccountId)`; migración aditiva e idempotente `20261221100000_t1212_landed_cost_clearing_account` (**1 migración nueva** en `erp_test` (total esperado **138** = 137 + 1; a verificar por el root al cierre); sin default, seed ni backfill). Motor único `src/common/landed-cost-clearing.util.ts`: `loadLandedCostClearingLookup` (una consulta por documento; solo tipos ACTIVE rutean; `clearingAccountIds` incluye INACTIVE para reconocer el débito histórico; ambiguo = no rutea), `resolveLandedCostClearingRoute`/`resolvePurchaseLineAccountId` (solo líneas de **servicio**), `loadPostedPurchaseLineDebits` (débito principal POSTED de la línea de FCP/FRC + `acctCode` + `isServiceLine`), `postedDebitRoutedToClearing`, `loadInvoiceClearingDebitsByItem` (NC), `assertLandedCostClearingAccountUsable`. **Ruteo:** FCP/FRC de servicio → **Dr clearing** (IVA/CxP/descuento/retención/FX iguales); PDE → **Dr Inventario + Dr COGS / Cr clearing** (2/3 líneas, F3.3 y D8 intactos); NC de servicio sin retorno → **Cr clearing** (sin `acctCode`: espeja el débito POSTED de la FCP de origen, C1); devolución de compra: logística (`financialReversal=false`; la reversa financiera es la NC) → **no rutea**; la rama financiera del builder (no usada por el servicio) rutea por `acctCode`/determinación, sin fallback por asiento si no hay `acctCode` (límite); ND de compra (sin líneas) **no rutea**; mercadería **no rutea**. **Histórico (C2):** PDE/NC leen la cuenta realmente debitada por la FCP POSTED; FCP histórica en gasto → PDE en gasto; tipo INACTIVE o clearing cambiado/quitado tras postear → se espeja el débito real. **API maestro:** `GET` con `clearingAccountId` + `clearingAccount {id, code, name}`; `POST/PATCH` `clearingAccountId?: number | null` (`null` limpia; ausente no toca); **400**: distinta de `accountId`, existe/tenant/activa/no bloqueada/de detalle, naturaleza **ASSET/LIABILITY** (C3/E5), ambigüedad entre tipos ACTIVE con la misma cuenta de gasto y clearing distinto. **CSV** sin cabecera nueva (conserva el clearing; nuevos `null`; no revalida ambigüedad: C6). **FE:** campo «Cuenta de tránsito / clearing (opcional)» (`landed-cost-type-clearing-account`, placeholder «Sin cuenta de tránsito (comportamiento actual)», «Quitar selección» → `null`, validación misma cuenta `sameAsExpenseAccount`, ayuda `landed-cost-type-clearing-hint`), columna «Cuenta de tránsito / clearing» en el listado y banner actualizado. **F4/project-expenses:** `expenses[].accountId/accountCode/accountName` = cuenta realmente acreditada (clearing); `accountSource: 'JOURNAL'`; contrato e importes sin cambios. **Preview = apply** (`expense.accountId` persistido); reversa espeja clearing; guardas de anulación FCP/NC con PDE aplicado siguen. **Sin cuentas, `EntryType`, mapeos ni permisos nuevos; sin provisión estimada; sin reporte de saldo de clearing (C7/E17); devolución logística (no rutea); preview de NC en borrador sin fallback por débito POSTED (C8); FRC final resuelta por `baseLineId` (C5).** Evidencia y hashes: `AUDIT.md` **T1212**; detalle: [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §20, `ACCOUNTING_ENTRIES_GUIDE.md` §7.e, `guia-parametrizacion-cuentas.md` §2.5/§9/§10.
- [x] **Parametrización contable P1 — apertura/cierre sin códigos fijos y catálogo/cobertura de mapeos (T1213, 2026-12-21)**: **E1/E2/E4 de la auditoría T1212 pasan a resueltos**; en T1213 **no** se implementan **E3/E9** (los implementa **T1214**, item siguiente) ni **E6–E8/E10–E17** (siguen pendientes); la **provisión estimada** y el **reporte de saldo de clearing** también siguen pendientes. **Sin schema, sin migración, sin cuentas ni permisos nuevos**: 5 filas nuevas en `DEFAULT_MAPPINGS_BO` (91 → **96**; 20 documentos; 41 entry types con fila) y 3 `EntryType` nuevos (47 → **50**: `INVENTORY_OPENING`, `RETAINED_EARNINGS`, `ACCUMULATED_LOSS`), con `EXPECTED_ACCOUNT_TYPES = ['EQUITY']` y 2 `documentType` nuevos (`OPENING_BALANCE`, `YEAR_CLOSING`). **Resolución única** `src/common/parametric-account.util.ts`: **mapeo activo manda** (cuenta del tenant, activa, no bloqueada, de detalle, `EQUITY`; si el mapeo activo apunta a una cuenta inválida → **400 accionable**, no cae al legado) → si no hay fila activa (ausente o inactiva), **fallback legado** por código (`3.1.4.01.001`, `3.1.3.02.001/002`) validado con las mismas reglas → si tampoco, **400 accionable** que nombra la fila, el código legado y «Configuración → Mapeos contables». **E1** (`createOpeningJournalEntry`, `POST /api/opening-balances`): Dr Inventario (jerarquía del artículo, sin cambios) / Cr mapeada de `OPENING_BALANCE / INVENTORY_OPENING`; sin cuenta → 400 (antes 409) y sin kardex ni asiento. **E2 apertura** (`generateOpeningEntry`): resultado > 0 → Cr `OPENING_BALANCE / RETAINED_EARNINGS`; < 0 → Dr `OPENING_BALANCE / ACCUMULATED_LOSS` si se resuelve (mapeo o legado `002`) y, si no, **fallback** a `RETAINED_EARNINGS` debitada; 0 sin pata; resultado ≠ 0 sin cuenta → **400** (se eliminó la omisión silenciosa que terminaba en «no balancea»). **E2 cierre** (`generateClosingEntry`): exige **siempre** `YEAR_CLOSING / RETAINED_EARNINGS` (también con resultado 0: comprobación D2); con pérdida exige `YEAR_CLOSING / ACCUMULATED_LOSS`; resto del cierre (período, idempotencia, T149/T121) intacto. **E4**: `src/account-mappings/document-entry-types.util.ts` (**NUEVO**) deriva de `DEFAULT_MAPPINGS_BO` el catálogo (`DOCUMENT_TYPE_LABELS`, `ENTRY_TYPE_LABELS`, `mappingOnly`, `defaultAccountCode`, `legacyFallbackCode`, `resolvedBy`) → `GET /account-mappings/document-entry-types` (`{ documents[] }`). `GET /account-mappings/coverage` **extendido sin romper `items`/`porRol`**: `documentos[]` con estados `MAPEADO/LEGADO/FALTA/INACTIVO/INVALIDO/RESUELTO_POR_MAESTRO/OPCIONAL`, `resumenDocumentos` (`faltan` solo `mappingOnly` en `FALTA`/`INACTIVO`/`INVALIDO`), `faltantesDocumentos[]`, `maestros[]` (7 grupos: cuentas bancarias, categorías de activo, tipos de retención, tipos de gasto de importación con `conClearing`, indicadores de impuesto gravados, socios con cuentas genéricas, recursos de producción; solo activos, `count` + `take: 10`, `nota` y ejemplos) y `resumenMaestros`. **FE `/account-mappings`**: consume el catálogo (etiquetas backend preferidas), Ventas suma `SALES_DEBIT_NOTE`, Compras `PURCHASE_DEBIT_NOTE`, **General** reúne `FIXED_ASSET`, `LANDED_COST`, `BANK_STATEMENT`, `COMMISSION_ACCRUAL`, `OPENING_BALANCE`, `YEAR_CLOSING` + todo documento del catálogo fuera de Ventas/Compras/Inventario + mapeos viejos fuera de catálogo; **placeholders creables** para todos los roles; tarjeta **«Cobertura de parametrización»** solo lectura (`account-mappings-coverage`, `-count-total/-mapeados/-legado/-faltan/-requiere-mapeo`, `-missing-docs`, `-missing-<DOC>-<ROL>`, `-master-<clave>`, `-masters-summary`), en llamada aparte (no bloquea; `account-mappings-coverage-loading`; si falla o backend viejo, se oculta sin toast); tras crear un mapeo refresca la cobertura. **Tenants existentes**: sin las 5 filas usan el legado (cobertura `LEGADO`); las reciben con `ensure-defaults`/Generar maestros base (solo faltantes), `restore-defaults` (destructivo) o creándolas en General. **Límites:** E3/E9 los implementa T1214 (no T1213); la cobertura los **muestra** pero no los corrige; E6–E15/E17 y provisión/reporte de clearing siguen pendientes; cobertura solo lectura (almacén por defecto en artículos, solo activos, socios genéricos sin variantes M/N–M/E, ejemplos máx. 10). Detalle: `plan-parametrizacion-contable.md`; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.f**; guía de parametrización **§2.6/§2.7/§9/§10**; manuales 03 §2.4–2.5 y 11 §2.4/§3/§6; CHANGELOG backend **#122** y frontend **#137**.
- [x] **Parametrización contable P1 — validación de cuentas en maestros y asientos manuales (T1214, 2026-12-21, mismo cierre; solo backend)**: **E3/E9 de la auditoría T1212 pasan a resueltos**. **Validador central** `src/common/account-usage-validation.util.ts` (**NUEVO**; `accountUsageProblem`, `assertUsableAccountingAccount`, `assertUsableAccountingAccounts` en lote con una sola consulta; opciones `contexto`, `expectedTypes`, `requireLeaf`, `allowInactive`, `allowBlocked`): la cuenta debe existir en el tenant, ser de detalle, estar activa, no bloqueada y —si se declara— de la naturaleza esperada; **no valida moneda ni `requiresPartner`**; mocks con booleanos `undefined` = válidos. **Maestros:** `asset-categories` (`create`/`update`; `assetAccountId`→`ASSET`, `accumulatedDepreciationAccountId`→`ASSET` [contra-activo], `depreciationExpenseAccountId`→`EXPENSE|COST`, `disposalGainAccountId`→`INCOME`, `disposalLossAccountId`→`EXPENSE|COST`; en edición solo campos presentes; obligatorias `null`→400; opcionales `null` limpia), `banks` (`createAccount`/`updateAccount`; `accountId` no-null → `ASSET|LIABILITY`, se admite LIABILITY por línea de crédito/sobregiro; `null`/`undefined` no valida), `withholding-taxes` (`create`/`update`; `accountId`→`LIABILITY`, `receivableAccountId`→`ASSET`; defaults de mapeo intactos), `fixed-assets.create` (`dto.contraAccountId` no-null → solo usabilidad, **sin restringir naturaleza**: CxP/banco/aporte; valida antes de la transacción). **Asientos:** `persistManualJournalEntry` valida en lote todas las líneas y contra-cuentas (también DRAFT; sin `expectedTypes`; mensaje «El asiento manual <código>, línea N» / «(contra-cuenta)»); `POST/PATCH /journal-entries` hace lo mismo porque el API de asientos manuales no pasa por el motor (principal · contra-cuenta, para nombrar la línea donde se escribió la cuenta). Un extracto bancario con cuenta inactiva → **400** y sigue en DRAFT. **Sin schema, sin migración, sin cuentas ni permisos nuevos; sin FE.** **Límites:** moneda y `requiresPartner` fuera; **E13** (`tax-indicators` al guardar), **E6–E8, E10–E12, E14–E17** y provisión/reporte de clearing siguen pendientes; sin backfill de maestros existentes; `ensureDefaultForTenant` no revalida; mapeos siguen con aviso T803. Detalle: `plan-parametrizacion-contable.md` **§7**; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.g**; guía **§2.8/§10**; manual 03 §2.6; `AUDIT.md` **T1214**; CHANGELOG backend **#123**.
- [x] **Parametrización contable — informe de saldo de tránsito/clearing (C7/E17) y hardening P2 (E6–E8, E10–E16) (T1215, 2026-12-21; backend + frontend)**: **E17/C7 y E6–E8/E10–E16 pasan a resueltos**. **Informe** `GET /reports/landed-cost-clearing` (controller `reports`; JWT + `reports:view`): filtros opcionales `from`/`to` (días del tenant `AAAA-MM-DD`, **por `journalEntry.postingDate`**, no por la fecha del documento), `branchId` (`journalEntry.branchId`), `clearingAccountId` (fuerza una cuenta histórica), `projectId` (`line.projectId`); todos delimitan el alcance completo (saldo inicial + período + movimientos + `sourceTotals`). Cuentas candidatas = `LandedCostType.clearingAccountId` de **todos los estados** (o `clearingAccountId` explícito validado del tenant); sin candidatas → 200 con `accounts: []` y notas. Solo líneas de **asientos reportables** (`POSTED`, sin `REVERSAL`/`SALE_CANCELLATION`/`PURCHASE_CANCELLATION`; manuales incluidas); `openingBalance` = Σ(débito−crédito) antes de `from`, `periodDebit`/`periodCredit` del rango, `closingBalance = opening + débitos − créditos`; estado por signo `PENDIENTE` (>0) / `SOBREAPLICADO` (<0) / `CUADRADO`; clasificación `FCP`/`FRC`/`PDE`/`NC`/`DEVOLUCION`/`OTRO` por lado y `sourceDocumentType` (cruces → `other*`); `sourceDocumentCode` resuelto en lote; `movements` con saldo corrido por cuenta, orden `postingDate, journalEntryId, lineNum`, **cap 2000** (`summary.truncated`; `summary.movements` y `movementCount` = total real); `notes` 7 fijas + dinámicas. **Pantalla** `/reports/landed-cost-clearing` (tarjeta hub `report-card-landed-cost-clearing`, ruta lazy, `LandedCostClearingReportComponent`): filtros Desde/Hasta/Sucursal, resumen (saldo inicial, débitos FCP/FRC, créditos PDE/NC/devolución, saldo final pendiente, sobre-aplicación), tabla de cuentas con tipos y estados (con texto), movimientos con saldo corrido, empty state con CTA a `/landed-cost-types`, notas y **CSV** cliente `saldos-clearing-<desde>-<hasta>.csv` (4 bloques: resumen, cuentas con desglose por fuente, movimientos, notas). **Hardening:** E6 ajuste de inventario (capturada INCREASE `INVENTORY_OFFSET`, DECREASE `INVENTORY_OFFSET_EXIT`; incompatible ⇒ fallback; moneda ⇒ 400), E7 ensamblaje (`INVENTORY` ASSET + moneda de la orden), E8 G2 (`INCREASE` INCOME / `DECREASE` EXPENSE|COST + moneda; `EXPECTED_ACCOUNT_TYPES` declara ambos roles; la línea guarda la cuenta efectiva), E10 extracto (capturadas validadas; al postear banco `ASSET|LIABILITY`, contrapartidas libres, ITF `EXPENSE` con `findMappingAccountId` activo; el extracto sigue en DRAFT), E11 conciliación (cuentas validadas antes de persistir, también DRAFT; naturaleza libre), E12 cobros/pagos a cuenta (`accountId` legacy y `accountLines` con el validador central en alta y edición; naturaleza libre), E13 indicador de impuesto al guardar (ventas `LIABILITY`/`TAX_OUTPUT`, compras `ASSET`/`TAX_INPUT ?? ASSET`; `null` limpia; exentos sin cuentas no se validan), E14 FX global (ganancia INCOME, pérdida EXPENSE|COST, histórico `EXCHANGE_DIFFERENCE` INCOME|EXPENSE; precedencia y fallback sin cambios; origen en el contexto), E15 `ICE_EXPENSE` retirado de la unión `EntryType` (51 → 50), `EXPECTED_ACCOUNT_TYPES` (35 → 34) y `ENTRY_TYPE_LABELS` (el ICE sigue con `ICE_PAYABLE`), E16 docstrings de `resolveExpenseAccountIds` (mapeo exacto `LANDED_COST/PURCHASES`, sin respaldo genérico desde T248) y `accounting-settings.util.ts` (mapeo del signo → Ajustes → histórico). **Sin schema, sin migración, sin cuentas ni permisos nuevos** (`erp_test` 138); **la provisión estimada sigue NO implementada** (diseño propuesto en `plan-parametrizacion-contable.md` §9; decisión del usuario). **Límites:** C6/C8, ND de compra y devolución logística no rutean a clearing, G2 automática, estándar/moving-average; informe sin selector de cuenta/proyecto en UI, moneda base y cap 2000 en la lista. Detalle: `plan-parametrizacion-contable.md` **§8–§9**; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.h**; `guia-parametrizacion-cuentas.md` **§2.9/§10**; manual 03 §2.7; manual 11 §5.7; `AUDIT.md` **T1215**.
- [x] **Provisión estimada de costos de importación (T1216, 2026-12-21; backend + frontend):** **primera versión aprobada** de la provisión estimada. Se captura el **costo estimado en la Recepción de Compra (FRC)** antes de confirmar (`estimatedCosts[]`: `expenseTypeId` ACTIVE con `accrualAccountId`, `description?`, `amount > 0` en moneda del documento, `allocationMethod?`; máx. 50; persistido en `PurchaseReceiptEstimatedCost` con `amountBase` a la tasa de la recepción; `GET :id` lo devuelve, el PATCH no lo envía, sólo lectura en recepción guardada). **Al confirmar**, en la MISMA transacción del stock y del asiento de recepción, se crea y aplica un **PDE estimado** (`LandedCost.isEstimate=true`, `status=APPLIED`; `expenseTypeId` del tipo, `accountId = accrualAccountId`; asiento **Dr Inventario + Dr COGS / Cr Provisión**; valorización estimada; `PurchaseReceipt.totalCost` con el estimado; un solo estimado vigente por recepción; rollback total si falla; 400 atómico si el tipo no existe/está inactivo/no tiene cuenta de provisión, importe ≤ 0 o método inválido). La **cuenta de provisión** es **opt-in por tipo**: `LandedCostType.accrualAccountId` (LIABILITY activa, de detalle, no bloqueada, **distinta** de `accountId` y `clearingAccountId`; `null` = sin estimados; sin default/seed/backfill; el CSV no la transporta; validación 400 accionable en `POST/PATCH /landed-cost-types`; `GET` publica `accrualAccountId` + `accrualAccount {id, code, name}`). El **PDE final** (real, `isEstimate=false`, misma recepción) al **aplicar** **anula primero el estimado vigente** en la misma tx (motivo `Reemplazado por el PDE final <CODE>`; estimado `CANCELLED`), escribe **`estimateId`** en el final (el borrador nace `null`) y luego aplica el real **Dr Inventario + Dr COGS / Cr clearing o cuenta de gasto** ⇒ provisión 0, clearing 0, Inventario/COGS al costo real (real mayor o menor; sin `varianceAccountId`, la diferencia no va a resultado); si el apply final falla, rollback total (el estimado sigue `APPLIED`). **Anular el estimado**: `POST /landed-costs/:id/cancel` (motivo obligatorio; revierte devengo y valoración, queda `CANCELLED`, sale del reporte); anular la recepción con el estimado `APPLIED` sigue bloqueado (`findAppliedLandedCostForReceipt`). **Recepción sin `estimatedCosts`, FCP directa (T1209) y PDE manual: flujo actual intacto.** **Reporte** `GET /reports/landed-cost-provisions` (controller `reports`, `reports:view`; filtros `from`/`to` por `LandedCost.postingDate` día tenant, `branchId`, `expenseTypeId` [acota universo y líneas], `projectId`; `{filters, generatedAt, summary{estimates, receipts, pendingAmountBase}, byType[], provisions[], notes[]}`; vacío 200 con nota «No hay provisiones de costos estimados pendientes en el filtro.»; lectura completa sin `take`, `pendingAmountBase` = Σ `amountBase` de líneas publicadas, diana `derived-invariants` **86**; la cuenta publicada es la real que acreditó el asiento, `expense.accountId`); **sección «Provisiones de costos estimados»** en `/reports/landed-cost-clearing` con los mismos filtros `from`/`to`/`branch`, tarjetas `clearing-report-provisions-count`/`-total`, tabla `-provisions-table` (filas `clearing-report-provision-row-<landedCostId>`: PDE estimado, Recepción, Fecha, Proyecto, Tipo(s), Importe base, Cuenta de provisión), vacío `-provisions-empty`, notas `-provisions-notes`, estados/carga/reintento propios (`-provisions-loading`, `-error`, `-retry`); sin CSV de provisiones. **F4** excluye los estimados (`isEstimate:false` en el `baseWhere` común; no suman como aplicados ni como ignorados). **UI:** tipos de gasto (campo «Cuenta de provisión de costos estimados (opcional)» `landed-cost-type-accrual-account`, solo cuentas `LIABILITY` activas; ayuda `-accrual-hint`; columna en el listado); recepción (sección «Costos estimados de importación» `receipt-estimated-costs`, testids `-add`, `-row-<i>`, `-type-<i>`, `-description-<i>`, `-amount-<i>`, `-method-<i>`, `-remove-<i>`, `-total`, `-readonly`, `-empty`, `-config-link`); PDE (chip/estado **«Estimado»** / «Estimado anulado» aunque `status=APPLIED`, banner «Estimado devengado: Dr Inventario / Cr Provisión…», acción **Anular** con motivo por el flujo existente y aviso `landed-cost-replaces-estimate` «Reemplaza al PDE estimado #<id>»). **Schema/migración:** `20261221180000_t1216_estimated_landed_costs` (aditiva/idempotente; `LandedCostType.accrualAccountId`, `LandedCost.isEstimate`/`estimateId`, tabla `PurchaseReceiptEstimatedCost`; `erp_db` y `erp_test` en **139**; UAT/on-prem pendientes root). **Sin cuentas, `EntryType`, mapeos ni permisos nuevos.** **Límites:** sin variación a cuenta P&L (`varianceAccountId`), sin plantillas/PO, sin FCP directa estimada, sin IVA estimado, sin G2 automática; el estimado se captura solo en la recepción al crearla. Evidencia: E2E receipt **8/8** (`be-t1216-receipt-e2e-2.log`; 1.ª corrida 7/7 —230,689 s— ampliada con from-order/from-multi-order) y core **7/7** (`be-t1216-core-e2e-2.log`), regresión focal **2 suites / 15** (`be-t1216-core-regression-1.log`), unit receipt **25/25** y focal core (tipos 32, provisiones 5, PDE 54, F4 28, clearing 9); FE Karma focal (tipos 33, estimated 15, receipt 64, related 17, landed-costs 99, reports 120), `ng build` AOT OK, bundle **158,6 / 2350,5 kB** (techos 163 / **2360**, root subió el techo con razón en `scripts/audit-bundle-budget.mjs`); pre-push/UAT/on-prem/`ci:local` y hashes: pre-push BE **433 suites / 6.085 tests PASS** (145,94 s; `root-be-push-t1216.log`; 21 auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.725 SUCCESS** (3m06 s; `root-fe-push-t1216.log`) + bundle **158,6 / 2.350,5 kB** (techos **163 / 2360**; `audit:bundle:check` verde; 453 ficheros JS) + `audit:ci` y `smoke:routes` verdes; UAT `erp_uat2` con migración **139** aplicada y smoke de lectura: `GET /landed-cost-types` total=0 (sin tipos), `GET /reports/landed-cost-provisions` 200 vacío (estimates=0, receipts=0, pendingAmountBase=0; 5 notas), `from` inválida → 400, sin token → 401, clearing vacío (3 notas), catálogo 20/96; API :3000 pid 25116 y FE :4200 pid 24316 sanos; sin mutar datos; on-prem demo **b.40** (:4300, 472 s; `SaleInvoice=1`; migración **139/139**; 3 tipos con `accrualAccountId=null`; provisiones 200 vacío 5 notas; clearing vacío; catálogo 20/96; cobertura 91/5/0; F4 `notes=6`/`projects=0`; health 200) y TLS **b.41** (:8443, 569 s; `SaleInvoice=2`; migración 139/139; health 200 y cabeceras TLS; sin smoke autenticado: credenciales default no válidas), `ci:local` **13 pasos en verde** (ver `root-push-t1216.log`); BE `3da0da2a` (impl. `1627c23f`; origin = deploy), FE `a4f5fb30` (impl. `6fe282a9`; origin); BE `3da0da2a` (impl. `1627c23f`), FE `a4f5fb30` (impl. `6fe282a9`), raíz `c49b0fb`. Detalle: [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10**, [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.i**, [`07-compras.md`](../user-manual/07-compras.md) **§9.7**, [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) **§5.7**; CHANGELOG backend **#125** y frontend **#139**; `AUDIT.md` **T1216**.
- [x] **Cierre de la provisión estimada: variación P&L, plantillas, Pedido de Compra, FCP directa, reporte completo y F4 con variación (T1217, 2026-12-21; backend + frontend):** completa el alcance aprobado T1216+T1217. **Variación P&L opcional por tipo** (`varianceAccountId`, EXPENSE/COST, distinta de gasto/clearing/provisión; snapshot por gasto; modo homogéneo: todos → modo variación, ninguno → estándar T1216, mezcla → 400). En **modo variación** el PDE final deja el estimado **`SETTLED`** (con `settledAt/settledById/settledByLandedCostId`), el inventario/COGS al estimado y emite **un asiento único** Dr Provisión + Dr/Cr Variación / Cr cuentas reales (`varianceTotal = actualBase − estimateBase`); anular el final revierte solo ese asiento y devuelve el estimado a `APPLIED`; anular un `SETTLED` → 400; en modo estándar nada cambia (anula + aplica real). **Plantillas** por tipo (`estimateDefaultMode`/`Value`: `NONE`/`FIXED`/`PERCENT_VALUE`; solo precarga con «Agregar costos sugeridos» en recepción y PO; sin cálculo backend). **Pedido de Compra**: `PurchaseOrderEstimatedCost`/`estimatedCosts` en alta/edición (manual, draft/cotización, multi-cotización, PATCH), sin contabilizar ni mover stock; copia como borrador editable a la recepción en `createFromOrder`/`createFromMultiOrder` si el payload no trae `estimatedCosts` (misma moneda → mismo importe; distinta → por `amountBase` y tasa de la recepción; no en multi-cotización ni reserva). **`POST /landed-costs/:id/apply-estimate`**: aplica un DRAFT de recepción o **FCP directa** como estimado (gastos manuales, tipo ACTIVE con provisión, sin traza a factura real; Dr Inv/COGS · Cr Provisión; `isEstimate=true`, snapshot de variación); auto-settle generalizado por recepción **o** FCP directa. **Reporte:** filtros UI `expenseTypeId`/`projectId`, origen FCP directa, `varianceMode`, `settled[]` (historial estimado vs real, estándar y variación), `settledEstimates`/`settledVarianceBase`, sección «Estimado vs real (regularizados)», **CSV propio** `provisiones-costos-importacion-<from>-<to>.csv` (el del clearing intacto). **F4:** `varianceTotal` por PDE/proyecto/resumen + tarjeta/columna/CSV; identidad `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`; estimados (`isEstimate=true`, también `SETTLED`) fuera. **Migración** `20261221210000_t1217_estimate_completion` (`erp_db`/`erp_test` **140**; UAT/on-prem pendientes root); **sin cuentas, `EntryType`, mapeos ni permisos nuevos**. Evidencia en árbol: E2E core variance **6/6**, apply-estimate **5/5**, estimates **7/7**, PO **10/10**, receipt T1216 **8/8**, purchase-flow + document-copy **31/31**; unit core **7 suites / 160** y PO nuevos **3 suites / 28**; Karma FE config+receipt **124**, PO **54**, PDE **113/113**, F4 **24/24**, reporte **40** y `reports/**` **137**; `build`/AOT OK; bundle **158,6 / 2361,8 kB** (techos 163 / **2375**); `audit:agents-figures` **30/30**. Pre-push/UAT/on-prem/`ci:local`: pre-push BE **438 suites / 6.141 tests PASS** (174,43 s; `root-be-push-t1217.log`; 21 auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** (2m54 s; `root-fe-push-t1217.log`) + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `audit:bundle:check` verde; 453 ficheros JS) + `audit:ci` y `smoke:routes` verdes (AOT build OK); UAT `erp_uat2` con migración **140 finalizadas / 141 filas** (1 `rolled_back` histórica) y smoke de lectura: `GET /landed-cost-types` total=0, `GET /reports/landed-cost-provisions` 200 con summary `{estimates:0,receipts:0,pendingAmountBase:0,settledEstimates:0,settledVarianceBase:0}`, `settled=[]`, 6 notas; `from` inválida → 400, sin token → 401, `POST /landed-costs/999999/apply-estimate` → 404 con token (ruta viva) y 403 sin token; F4 con `varianceTotal=0` y 1 proyecto; API :3000 pid 27100 y FE :4200 pid 6068 sanos; sin mutar datos; on-prem demo **b.42** (:4300, 629 s; `SaleInvoice=1`; migración **140/140**; 3 tipos con `varianceAccountId=null`/`estimateDefaultMode=NONE`; provisiones 200 con summary ampliado, `settled=[]`, 6 notas; F4 `varianceTotal=0`, 0 proyectos, 7 notas; `apply-estimate` 404; health 200; columnas/tabla verificadas) y TLS **b.43** (:8443, 97 s; `SaleInvoice=2`; migración 140/140; health 200 y cabeceras TLS; sin smoke autenticado: credenciales default no válidas), `ci:local` **13 pasos en verde** (ver `root-push-t1217.log`); BE `ab6ab8d8` (impl. `4ac71371`; origin = deploy), FE `027954c6` (impl. `db2021e2`; origin); nota: `format:check:touched` en FE solo marca el `CHANGELOG.md` histórico (no corre en pre-push; entradas T1217 formateadas) y `audit:copiar-a:check` sigue rojo preexistente en `sales-orders.service.ts:2749` (fuera del pre-push; archivo sin diff).. Detalle: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.j**, plan [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10.11**, [`07-compras.md`](../user-manual/07-compras.md) **§9.7**, [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) **§5.7**; CHANGELOG backend **#126** y frontend **#140**; `AUDIT.md` **T1217**; hashes `ab6ab8d8`/`027954c6`/`PENDIENTE_HASH_ROOT`.
- [ ] **Regla de negocio para elegir V1 vs V2 / C1 vs C2**: ¿configurable por tipo de venta (mostrador → directa, crédito/logística → con entrega) o decisión del usuario al facturar? Recomendado: decisión del usuario con defaults inteligentes.
- [x] **Contingencia offline del POS (Incremento 2.9, 2026-12-19)**: un POS ya abierto puede vender **sin red** desde la pestaña cargada, con **catálogo cacheado** (artículos simples, hasta 500), **cliente de contingencia**, **moneda local** y **un solo pago** (efectivo con vuelto, tarjeta o transferencia). La venta queda en una **cola local** (`localStorage`, por tenant/terminal) con un **comprobante de contingencia** `CONT-…` (**no es factura ni documento de Ventas**; numeración local `CONT-<terminal>-<YYYYMMDD>-<seq4>`, máx. 9999/día) y `clientUuid` (idempotencia). Al **sincronizar** (`POST /pos/offline/sync`, lotes 1..50), el backend emite la **FVE directa POS normal** por el mismo motor (`createInvoice`) a nombre del cliente de contingencia, en la sesión destino, con su **stock/kardex, cobro `IncomingPayment`, asiento y auditoría**, y crea `PosOfflineSale` `SYNCED` + `POS_OFFLINE_SYNC` **en la misma transacción**; reenviar es idempotente (`SYNCED` `idempotent: true`). Los **conflictos** no abortan el lote y se resuelven por venta: `PRICE_CHANGED`/`TAX_CHANGED` → **aceptar el snapshot** con supervisor (`pos:supervisor` + `sales:price-override`; factura al precio/tasa declarados con `priceOverride`) o descartar; `STOCK_INSUFFICIENT` → reponer/ajustar stock y reintentar o descartar; `SESSION_CLOSED` → **reasignar a la caja abierta** con supervisor (`pos:supervisor`) o descartar; `ITEM_UNAVAILABLE`, `LIMIT_EXCEEDED`, `EXPIRED`, `TOTALS_MISMATCH`, `PAYMENT_MISMATCH`, `INVALID_SOLD_AT`, `INVALID_OFFLINE_CODE`, `OFFLINE_CODE_DUPLICATED`, `DISCARDED` → descartar con supervisor; `ERROR`/red → `PENDING` y reintento. El **descarte** (`POST /pos/offline/sales/discard`, supervisor + motivo 1..200) deja `PosOfflineSale` `DISCARDED` + `POS_OFFLINE_DISCARD` y **no** crea factura/stock/caja/asiento; si ya estaba `SYNCED` → 409. **Caja:** la venta pertenece a la sesión abierta cacheada; offline no se mueve caja; el esperado **solo sube al sincronizar**; **no se cierra caja con pendientes** (bloqueo en el POS de este navegador); si se cierra desde otra pantalla/terminal → `SESSION_CLOSED` (reasignar/descartar). **Stock:** no se reserva offline (sobreventa posible; sin stock negativo). **Sin PWA/service worker** (recargar sin red deja el POS sin cargar), **sin asientos offline**, sin cuentas/`EntryType`/mapeos nuevos, sin anulación/NC offline (solo online sobre la factura sincronizada), sin lealtad/crédito/abono/QR/propina/delivery/descuentos/precio manual ni divisa, sin cifrado en reposo (sin datos de tarjeta ni credenciales de supervisor persistidas). Sin permisos ni roles nuevos (`pos:view`/`pos:edit`/`pos:create`; supervisor `pos:supervisor` + `sales:price-override`; auditorías `POS_OFFLINE_CONFIG`/`POS_OFFLINE_SYNC`/`POS_OFFLINE_DISCARD`). Ver «POS → comprobante de contingencia → sincronización → factura POS» en §2, `ACCOUNTING_ENTRIES_GUIDE.md` §23 y [guía de contingencia offline](guia-offline-pos.md).
- [ ] **Estado de trazabilidad**: unificar el mapa visual por flujo (qué documentos quedan OPEN/PARTIAL/CLOSED en cada eslabón).
- [ ] **Verificar cuenta de IVA en NC de venta**: el builder revierte contra "IVA — Crédito Fiscal" (decisión documentada en `sales.journal-builder`); validar si debe ser "IVA — Débito Fiscal" para el balance de la deuda tributaria.
