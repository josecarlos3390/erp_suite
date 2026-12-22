# Guía de Asientos Contables por Documento

> **Referencia:** Estructura de asientos basada en SAP Business One  
> **Versión:** 1.0  
> **Fecha:** 2026-07-17

---

## 📋 Índice

1. [Principios Fundamentales](#principios-fundamentales)
2. [Documentos de Venta](#documentos-de-venta)
3. [Documentos de Compra](#documentos-de-compra)
4. [Documentos de Stock](#documentos-de-stock)
5. [Documentos de Pago/Cobro](#documentos-de-pagocobro)
6. [Validaciones y Reglas](#validaciones-y-reglas)

> **Movimientos de caja del POS (Incremento 1.1 del POS, 2026-12-16):** asiento **Caja ↔ cuenta
> de contrapartida**, sin IVA ni libros; ver **§12** al final de *Documentos de Pago/Cobro*.
>
> **Nota de crédito parcial desde el POS (Incremento 1.2-a del POS, 2026-12-16):** reutiliza el
> **motor y el asiento de la Nota de Crédito de Venta** (§2): mismo tratamiento de IVA, CxC e
> ingreso; **el POS no tiene un asiento propio** para la post-venta. En una **FVE directa** la NC
> devuelve al inventario las líneas inventariables acreditadas (kardex al costo, Dr Inventario /
> Cr COGS); en una **FRV** **no** mueve stock (la mercadería salió por la entrega). La parte de la
> NC que **excede la deuda pendiente** queda como **saldo a favor** (abono / «Anticipo
> Clientes»). Ver §2 y
> [cap. 13 §7](../user-manual/13-pos.md#7-facturas-y-reservas-ver-imprimir-repetir-anular-y-nc).
>
> **Post-venta física y reembolsos (Incremento 1.2-b del POS):** en una **FVE directa**, la NC
> con **`restock=false`** por línea **acredita igual** el importe y el IVA (y conserva el asiento
> financiero de la NC: ventas, IVA, CxC/Anticipo), pero **no mueve inventario ni kardex** de esa
> línea (sin las líneas de Inventario/COGS); los servicios y artículos no inventariables, y toda
> **FRV**, no mueven stock. El **Reembolso de abono en efectivo** del POS (`REFUND`) **no genera un
> segundo asiento**: enlaza el asiento del reembolso del abono (motor de `incoming-payments`,
> `ADVANCE_REFUND`: **Dr Anticipo de clientes / Cr Caja** o **Cr Banco** si es transferencia) y
> **baja el arqueo**; con contabilidad inactiva, el movimiento afecta igual el arqueo, sin
> asiento. La **devolución física de una FRV** se registra en **Ventas → Devoluciones** (Sales
> Return: su asiento y kardex propios, §4) y no la crea el POS. Ver §2, §4 y §12.
>
> **Cobro con pago parcial, crédito (fiado) y QR (Incremento 1.3-a del POS):** el POS **no tiene
> un asiento propio**. La venta es una **Sale Invoice** normal (§1), con el mismo asiento
> (**Dr CxC por el total / Cr Ventas + IVA**) y **sin cambios de IVA ni de libros** por el método
> de pago; cada medio cobrado (efectivo, tarjeta, transferencia, **QR** o abono del cliente) es un
> **Incoming Payment** (§10) aplicado con `PaymentReconciliation`, con **Dr Caja/Banco / Cr CxC**.
> El **crédito (fiado)** deja la factura **OPEN** con `balanceDue` y **no genera cobro ni asiento
> aparte**: es el saldo que permanece en **CxC** y en la cuenta del socio. **QR** usa
> `PaymentMethod.QR` y la cuenta del **mapeo de Banco** (`INCOMING_PAYMENT / BANK`), la misma de la
> transferencia: **no hay cuenta QR propia** en 1.3-a. El **override** de crédito
> (`credit:override` + motivo) solo deja `AuditLog` **`CREDIT_OVERRIDE`**: no cambia el asiento.
> Ver **§13**.
>
> **Descuento manual y precio manual autorizado (Incremento 1.3-b del POS):** el POS **no agrega un
> asiento propio**: la venta sigue siendo una **Sale Invoice** normal (§1). El **precio manual
> autorizado** (`priceOverride`) es el precio de la línea: de ahí salen subtotal, IVA, total y el
> asiento de venta; el **COGS y el kardex** de la FVE directa siguen al **costo promedio** (no al
> precio de venta). El **descuento manual de línea** reduce la base y el IVA
> se calcula sobre el neto (modo línea: el descuento no se desglosa en `SALES_DISCOUNT`). La
> **autorización** del supervisor no cambia el asiento; la traza (precio original → autorizado,
> descuento manual, tope, motivo y autorizador) vive en `AuditLog`. El **alta rápida de cliente**
> (`POST /pos/customers`) crea un `Partner` con cuentas CxC/anticipo por defecto y **no genera
> asiento propio**. Ver **§14**.
>
> **Terminal con almacén, serie y formato y Reporte de caja (Incremento 1.4 del POS, cierre de
> Fase 1):** la configuración del terminal **no cambia el asiento ni los libros**; solo decide el
> **almacén del kardex** de la venta y la **numeración de la serie configurada** (de tipo
> `SALE_INVOICE`; la **venta menor** conserva `POS-`). El **Reporte de caja** con sus filtros
> (Sucursal, Estado de sesión, Producto, etc.) **no genera asiento** ni cambia las fórmulas de
> ventas/esperado/desglose. Ver **§15**.
>
> **Habilitadores previos a Fase 2 del POS (mapeos explícitos y autorización solo por
> supervisor):** **no cambian los asientos**. La **Caja** del POS ya era —y sigue siendo— el mapeo
> **`INCOMING_PAYMENT / CASH`**; lo nuevo es que el **modal de movimiento la muestra** (resuelta
> por el backend con el mismo motor que el asiento) y que la **contrapartida** es la única cuenta
> que se elige ahí. La **autorización de excepciones** —crédito sobre cupo, descuento manual sobre
> el tope y precio manual— exige ahora un **autorizador supervisor** (`pos:supervisor` + el
> permiso específico; `*:*` pasa): **sigue sin cambiar el asiento**, solo deja traza en
> `AuditLog`. El POS **no tiene plan de cuentas propio** y la Caja es **una sola por empresa** (no
> por terminal/caja física). Ver **§12**, **§14** y **§15**.
>
> **Venta en espera del POS (Incremento 2.1 de Fase 2):** **aparcar**, **retomar** y **descartar**
> un carrito **no generan asiento** ni tocan stock, caja, numeración o libros: la venta en espera
> es un **borrador de carrito** del POS, no un documento. La venta **retomada** se contabiliza
> recién al **completarla** con el flujo normal (`POST /pos`): es una **Sale Invoice** normal (§1)
> —o **Sales Credit Note** (§2) en la post-venta— con las reglas de descuento, precio, crédito y
> QR ya documentadas (§13 y §14). El `AuditLog` de la venta en espera (alta, retomada/descartada)
> es **trazabilidad**, no un asiento; **no hay vínculo** entre la factura emitida y la venta en
> espera (la factura no tiene columnas ni referencia al carrito aparcado). Ver **§16**.
>
> **Pedido y cotización desde el POS (Incremento 2.2 de Fase 2):** guardar un **pedido** o una
> **cotización** desde el POS **no genera asiento** ni toca caja, stock físico ni numeración de
> factura: son un **`SalesOrder`** y un **`SalesQuotation`** normales, como los de Ventas. La
> **cotización** mantiene **`stockQuoted`** (regla existente de Ventas: referencial, no bloquea
> stock y se recalcula al cerrar/cancelar o al convertirse). La **factura** que nace recién al
> **convertir a venta** en el POS (`POST /pos` con `orderId`) es una **Sale Invoice** normal (§1)
> —**FVE directa** o **FRV** según el tipo elegido— con el **asiento único de venta**; el pedido
> origen solo se enlaza (`orderId`/`orderItemId`) y actualiza su progreso, sin un segundo asiento.
> Ver **§17**.
>
> **Propina en el cobro (Incremento 2.3 de Fase 2):** la propina es **ingreso** y agrega **dos
> líneas al mismo asiento de la factura** —**débito** a la cuenta de cobro del medio (**Caja**
> para efectivo; **Banco** para tarjeta, transferencia y QR) y **crédito** a **ingresos por
> ventas** (`SALES_REVENUE`)— por
> `tipAmount`, con descripción `Factura Venta <código> — Propina`. **No** toca CxC, IVA, ICE, IT
> ni COGS; **no** integra la base de IVA ni el total de la venta; **no** crea cuenta, `EntryType` ni
> mapeo nuevo. La **anulación** revierte el asiento completo (propina incluida); la **NC no
> revierte** la propina. Ver **§18**.
>
> **Impresión y cajón (Incremento 2.4 de Fase 2):** **no generan asiento ni cambian importes.**
> Imprimir el ticket, el Corte X, el Cierre Z o la prueba (por **PDF/navegador** o por el
> **agente local ESC/POS**) es solo la **salida** de los mismos datos; **abrir el cajón**
> (automático o manual) deja **`AuditLog` `POS_DRAWER_OPEN`** (trazabilidad de la apertura
> ordenada, no un asiento ni un movimiento de caja) y no toca el arqueo ni el esperado. Sin
> cuenta, `EntryType`, mapeo ni migración contable nueva. Ver **§19**.
>
> **Lealtad, cupones y regalos (Incremento 2.5 de Fase 2):** **cupón y puntos = menor ingreso y
> menor IVA** (descuento comercial; asiento **neto** de la factura, sin cuenta ni `EntryType`
> nuevos); **regalo = línea a precio 0 con stock/kardex al costo y COGS/gasto** con el motor
> existente; **la acumulación no genera asiento**; **anulación y NC revierten** (la NC parcial,
> proporcional). Sin cuentas, `EntryType`, mapeo ni migración contable nueva; la lealtad **no** es
> caja ni cobro. Ver **§20**.
>
> **Delivery (Incremento 2.6 de Fase 2):** el reparto del POS **no** tiene asiento propio: su
> **factura** es una **FVE directa** normal (`SaleInvoice` con la línea de **servicio de envío**
> `isDeliveryFee`), con **envío = ingreso por servicio** y el **IVA del artículo configurado**.
> **Prepago = asiento al crear**; **COD = asiento al entregar** (al crear solo hay estimación, sin
> reserva de stock); **no entregado/cancelado COD = sin asiento**; **anulación prepago = reversa**
> del asiento (flujo de anulación del POS con supervisor); **propina al repartidor = informativa,
> sin asiento**; sin cuentas, `EntryType`, mapeos ni migración contable nuevos. Ver **§21**.
>
> **Cobro en moneda extranjera y caja por moneda (Incremento 2.7 de Fase 2):** la divisa es
> **medio de cobro**; la **factura, los totales, el IVA/IT, la CxC y el asiento siguen en moneda
> local/base**. Cada pago en divisa es un **`IncomingPayment` en Bs** por su **equivalente base**
> (`baseAmount`), con su asiento **Dr Caja/Banco / Cr CxC**; el **detalle en divisa** (`PosPayment`:
> moneda, importe, tasa congelada, recibido y vuelto) es de **tesorería/POS, no un asiento en
> divisa**. Los **movimientos de caja en divisa** se asientan en **Bs** por `baseAmount`; la
> **anulación total** revierte factura/cobro en Bs y crea filas `isRefund` en **local** (la divisa
> permanece en caja); la **NC** sigue generando un abono y su reembolso es el movimiento `REFUND`
> local. **Sin revaluación de caja** (la valorización al arqueo es informativa a la tasa del día),
> **sin asiento automático por diferencia de caja** y **sin cuentas, `EntryType`, mapeos ni
> migración contable nuevos**. Ver **§22**.
>
> **Facturación en moneda extranjera (Incremento 2.7-b de Fase 2):** la **factura es en la
> divisa** (`SaleInvoice.currency = divisa`, `exchangeRate = tasa`), con importes e IVA en la
> divisa y las **columnas base en Bs** (`buildDocumentHeaderData`); el **asiento se arma en Bs
> (base)** con los motores existentes (**Dr CxC base / Cr Ventas + IVA base**; **Dr COGS / Cr
> Inventario** en base); cada cobro real es un **`IncomingPayment` en la divisa** (Dr Caja/Banco /
> Cr CxC por su equivalente base); el **crédito** deja la **CxC en moneda extranjera** (sin cobro ni
> asiento) y se **revalúa** con el módulo existente de Tesorería (`EXCHANGE_RATE_REVALUATION`
> contra `EXCHANGE_GAIN`/`EXCHANGE_LOSS`); la **anulación** revierte en Bs y crea `isRefund`
> en la divisa; la **NC** se emite en la divisa y su abono/`REFUND` también. **Sin cuentas,
> `EntryType`, mapeos ni migración contable nuevos**; sin revaluación de caja. Ver **§24**.
>
> **Delivery avanzado (Incremento 2.6-b de Fase 2):** **no agrega asiento, cuenta, `EntryType`,
> mapeo ni migración contable nuevos**: la factura del reparto sigue siendo la misma FVE directa POS
> (ítems + línea de **servicio de envío**) de 2.6. La **propina real al repartidor**
> (`courierTipReal`) **no contabiliza** (la cobra el repartidor en efectivo al entregar; no integra
> total, pagos, factura, IVA, asiento ni arqueo); la **reserva de stock COD**
> (`reserveStockOnCod`) **no es un asiento** (compromiso de disponible en
> `PosDeliveryStockReservation`, no de inventario contable; el COGS/kardex se mueve con la factura);
> la **comisión de la app** (`externalChannelsEnabled`/`appCommissionPct`) es **informativa** y no
> contabiliza; la **tarifa por distancia** (`distanceFeeEnabled`) es parte del **envío** (ingreso
> por servicio con el IVA del artículo de envío, dentro de la factura de 2.6). Sin cuentas ni
> `EntryType` nuevos; sin asiento por diferencia de caja. Ver **§25**.

> **Dimensiones automáticas (2026-12-19):** las reglas de **Configuración de Dimensiones →
> Automatización** completan **Proyecto** y **Dimensiones 1..5** al crear la **venta POS**, al
> **confirmar** una **factura de venta** o una **factura de compra**, y la **NC de venta** hereda
> de la línea de la factura origen `projectCode` y `dimension1..5`. En el asiento: las
> **dimensiones** (`dimension1..5`) se escriben **solo en las cuentas de resultado** (ingreso,
> costo, gasto) —el motor limpia las analíticas en las demás—; el **proyecto**
> (`projectId`/`projectCode`) va en **todas** las líneas. **La factura de compra ahora sí lleva**
> al mayor `dimension1..5` (en las líneas de resultado: **servicio/gasto**) y
> `projectCode`/`projectId` (en todas): antes contabilizaba sin dims ni proyecto;
> `createPurchaseInvoiceJournalEntry` hereda el `projectId` de la cabecera como en venta. En una
> compra de **artículo inventariable** la línea va a **INVENTARIO** (activo) y las dimensiones se
> sanitizan por diseño: al asiento solo viaja el **proyecto** (la dimensión sí queda en la línea de
> la factura). El **asiento de la NC de venta** mapea `projectCode` y
> `dimension1..5` (además de la norma de reparto), no solo `distributionRuleId`, y su `projectId`
> de cabecera (copiado de la factura origen) viaja al motor y se hereda a todas sus líneas.
> **Sin cuentas,
> `EntryType`, mapeos ni migración contable nuevos**; no cambia IVA/IT, libros ni caja. Ver
> [guía de dimensiones automáticas](guia-dimensiones-automaticas.md) y
> [plan](../plans/plan-dimensiones-automaticas.md).
>
> **Contingencia offline (Incremento 2.9 de Fase 2):** **no hay asientos offline**: la venta en la
> cola local y el **comprobante de contingencia** (`CONT-…`) **no son documentos fiscales ni
> contables**. Al **sincronizar**, el backend emite la **FVE directa POS normal** por el mismo
> motor (`createInvoice`) a nombre del **cliente de contingencia**, con su **cobro
> `IncomingPayment`** (Caja o Banco), **stock/kardex** y **asiento de venta**, y crea
> `PosOfflineSale` `SYNCED` + `AuditLog` **`POS_OFFLINE_SYNC`** en la **misma transacción**. La
> **aceptación del snapshot** con supervisor (`PRICE_CHANGED`/`TAX_CHANGED`) emite al precio/tasa
> declarados (`priceOverride`); la **reasignación** asienta en la sesión destino; el **descarte**
> no genera asiento (solo `POS_OFFLINE_DISCARD`). La **numeración legal** es la de la factura
> (correlativa, sin huecos); el `CONT-…` es local. **Sin cuentas, `EntryType`, mapeos ni migración
> contable nuevos**, sin anulación/NC offline y sin asiento por diferencia de caja. Ver **§23**.

> **Flujo de compras/importación — Fase 1 (T1204, 2026-12-20):** correcciones de asiento en la
> cadena **OC → FRC → Recepción** (A) y **OC → Recepción → FRC** (B) y en el **Precio de Entrega**.
> (1) La **FRC desde recepción** limpia **GRIR por el costo recibido** (prorrateado por la cantidad
> facturada), no por el neto facturado; la diferencia va a **`PRICE_VARIANCE`** (débito si la factura
> supera lo recibido, crédito si es menor) y la diferencia de tasa entre recepción y FRC a
> **`EXCHANGE_GAIN`/`EXCHANGE_LOSS`**; GRIR queda en 0 en documento y base para lo facturado.
> (2) La **recepción desde FRC a tasa distinta** debita INVENTORY a la tasa de la recepción, acredita
> **ALLOCATION** a la **tasa histórica de la FRC** y reconoce la diferencia en
> `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (línea con `debit=0`/`credit=0` y solo importe local).
> (3) Los asientos de **Recepción** y **Precio de Entrega** llevan el **proyecto en todas las
> líneas** y las **dimensiones** en las cuentas de resultado (el inventario conserva el proyecto).
> (4) El asiento del **PDE** se reparte en moneda del documento por **mayor residuo** con
> `debitLocal`/`creditLocal` exactos: cuadra con TC ≠ 1 y ≥ 2 líneas. Ver **§5**, **§6.b** y **§7.b**.
> **Mapeos nuevos** (defaults + migración aditiva `20261220010000_t1204_exchange_mappings_purchase`):
> `EXCHANGE_GAIN` (`4.2.1.01.007`), `EXCHANGE_LOSS` (`6.2.1.01.009`) y `EXCHANGE_DIFFERENCE`
> (`4.2.1.01.007`) para `PURCHASE_INVOICE` y `PURCHASE_RECEIPT`.

> **Flujo de compras/importación — Fase 2 (T1205, 2026-12-20):** (1) **D7:** al aplicar o anular un
> Precio de Entrega, el costo de la **recepción** se convierte con su **tasa histórica**
> (`PurchaseReceipt.exchangeRate`); el asiento del PDE sigue a la tasa del PDE. (2) **D8:** anular
> un PDE con stock vendido revierte el capitalizado proporcional a la **existencia actual** y, si
> difiere de la partición histórica, emite un **asiento de reclasificación** Inventario↔COGS por la
> diferencia (misma transacción; dimensiones solo en la pata de COGS). (3) **IVA no computable**
> (`entersPurchaseBooks=false`): el IVA que capitaliza el builder suma a `cost`/`totalCost` (GL =
> kardex; N07 200,00 vs 175,30 fiscal). (4) La traza por línea del asiento de compras
> (`JournalEntryLine.sourceTransactionLineId`) recibe `id: line.id`. Las cuentas del PDE y su
> reclasificación no cambian de mapeo. Ver **§7.b** y
> [`plan-compras-importacion-fase2.md`](../plans/plan-compras-importacion-fase2.md).

> **Flujo de compras/importación — F3.3 (T1210, 2026-12-21):** el PDE reparte el gasto
> capitalizado por **lote** (`StockBatch.avgCost`, solo si `batchCostingEnabled`) o por **serie**
> (`SerialNumber.purchaseCost`) cuando la línea de origen trae traza; si no hay traza válida, el
> grupo cae al reparto agregado de siempre (`splitInventoryAndCogs` + `syncBatchCostsOnRevaluation`),
> sin `LandedCostTrackingAllocation`. El asiento conserva las mismas cuentas y ejes
> (**Dr Inventario + Dr COGS / Cr gasto**) y hace la partición Inventario/COGS **por lote/serie**;
> la anulación revierte por allocation y mantiene la traza. La explicación completa de **por qué
> nuestro asiento muestra 3 líneas y SAP B1 2** está en **§7.c**. Ver
> [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §17.

> **Parametrización contable P1 (T1213, 2026-12-21):** **apertura de saldos, apertura de
> ejercicio y cierre sin códigos fijos** (E1/E2) y **catálogo + cobertura de mapeos** (E4). Los
> ÚLTIMOS códigos fijos del motor (`3.1.4.01.001` y `3.1.3.02.001/002`) pasan a **5 filas de
> `AccountMapping`** (`OPENING_BALANCE`/`YEAR_CLOSING` × `INVENTORY_OPENING`/`RETAINED_EARNINGS`/
> `ACCUMULATED_LOSS`) con **fallback legado** por esos códigos y **400 accionable** si no hay
> cuenta; la pata del resultado de la apertura ya **no se omite en silencio**. `GET
> /account-mappings/document-entry-types` publica todos los documentos y roles esperados y
> `GET /account-mappings/coverage` suma `documentos[]` y `maestros[]` (conserva `items`/`porRol`);
> `/account-mappings` estrena la tarjeta **«Cobertura de parametrización»** y placeholders creables
> para todos los documentos. **Sin schema, sin migración, sin cuentas ni permisos nuevos**; en
> T1213 **no** se implementan **E3/E9** (los implementa **T1214**, §7.g) ni **E6–E8/E10–E17**; la
> **provisión estimada** y el **reporte de saldo de clearing** siguen pendientes. Detalle: **§7.f**;
> guía de parametrización **§2.6/§2.7/§9/§10**; plan
> [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md).
> **Actualizado en T1215 (§7.h):** E6–E8/E10–E17 y el informe de saldo de clearing quedaron
> resueltos; la provisión estimada sigue **NO implementada**.

> **Parametrización contable P1 — T1214 (E3/E9, 2026-12-21, mismo cierre; solo backend):**
> **validación central de cuentas** (`account-usage-validation.util.ts`): existe en el tenant, de
> detalle, activa, no bloqueada y —cuando el uso lo pide— de la naturaleza esperada. Se aplica al
> guardar **categorías de activo** (`ASSET`/`ASSET`/`EXPENSE|COST`; baja `INCOME`/`EXPENSE|COST`),
> **cuentas bancarias** (`ASSET|LIABILITY`), **tipos de retención** (`LIABILITY`/`ASSET`) y el
> **`contraAccountId`** del alta de activo (cualquier cuenta imputable); y a los **asientos**:
> `persistManualJournalEntry` (todas las líneas y contra-cuentas, también DRAFT, sin exigir
> naturaleza) y `POST/PATCH /journal-entries`. **400 accionable** con maestro/campo o asiento/línea.
> **Cierra E3/E9**; **no** toca E13 (`tax-indicators` al guardar), E6–E8, E10–E12, E14–E17,
> provisión ni reporte de saldo de clearing. **Sin schema, sin migración, sin cuentas ni permisos
> nuevos; sin cambios de frontend.** Detalle: **§7.g**; guía de parametrización **§2.8/§10**;
> CHANGELOG backend **#123**; `AUDIT.md` **T1214**. **Actualizado en T1215 (§7.h):** E13 y
> E6–E8/E10–E17 resueltos; el informe de clearing implementado; la provisión sigue **NO
> implementada**.

> **Provisión estimada de costos de importación — T1216 (2026-12-21):** se implementa la **primera
> versión aprobada** del devengo de costos estimados: captura del estimado en la **Recepción de
> Compra (FRC)** antes de confirmar (`estimatedCosts`), devengo **atómico** al confirmar con un
> **PDE estimado** (`isEstimate=true`, `status=APPLIED`; asiento **Dr Inventario/COGS · Cr
> Provisión**), **PDE final** que anula el estimado y aplica el costo real (`estimateId`; provisión
> y clearing netos 0; Inventario/COGS reales), **anulación manual** del estimado por el endpoint
> existente, y **reporte de provisiones** (`GET /reports/landed-cost-provisions` + sección en la
> pantalla de clearing). Cuenta nueva **opt-in por tipo**: `LandedCostType.accrualAccountId`
> (LIABILITY; `null` = sin estimados). **Sin `varianceAccountId`** (la diferencia real−estimado se
> resuelve vía Inventario/COGS), sin plantillas/PO, sin FCP directa estimada ni G2 automática.
> **Schema aditivo** con migración `20261221180000_t1216_estimated_landed_costs` (`erp_test` en
> **139**); sin cuentas fijas, `EntryType`, mapeos ni permisos nuevos. Detalle: **§7.i**; guía de
> parametrización **§2.10**; plan [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md)
> **§10**; CHANGELOG backend **#125** y frontend **#139**; `AUDIT.md` **T1216**.

> **Provisión estimada — cierre de alcance T1217 (2026-12-21): variación P&L, plantillas, Pedido de
> Compra, `apply-estimate`, reporte con historial/CSV y F4 con variación.** **T1217** completa la
> provisión estimada en su alcance aprobado. **(1) Variación P&L opcional por tipo**
> (`LandedCostType.varianceAccountId`, EXPENSE/COST, distinta de gasto/clearing/provisión): si
> **todos** los tipos del estimado la tienen, el PDE final **regulariza** en **modo variación** —un
> **asiento único** Dr Provisión + Dr/Cr Variación P&L / Cr cuentas reales, el inventario/COGS queda
> al **estimado** y el estimado pasa a **`SETTLED`**—; si ninguno la tiene, rige el modo estándar
> T1216; la **política mixta** se rechaza con 400. Anular el final revierte solo su asiento y
> devuelve el estimado a `APPLIED`; anular un estimado `SETTLED` → 400. **(2) Plantillas por tipo**
> (`estimateDefaultMode` `NONE`/`FIXED`/`PERCENT_VALUE`, `estimateDefaultValue`): solo **precarga**
> («Agregar costos sugeridos» en recepción y PO; no contabiliza). **(3) Pedido de Compra:** costos
> estimados planificados (`PurchaseOrderEstimatedCost`, no contabiliza ni valoriza stock) que se
> copian como borrador editable a la recepción del pedido. **(4) `POST /landed-costs/:id/apply-estimate`:**
> PDE estimado manual desde un DRAFT de recepción **o FCP directa** (gastos manuales sin traza a
> factura real; Dr Inventario/COGS · Cr Provisión). **(5) Reporte de provisiones:** filtros UI
> `expenseTypeId`/`projectId`, origen FCP directa, `varianceMode`, `settled[]` (historial estimado vs
> real), `settledEstimates`/`settledVarianceBase` y **CSV propio**. **(6) F4:** `varianceTotal` e
> identidad `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`. **Sin cuentas,
> `EntryType`, mapeos ni permisos nuevos**; migración aditiva
> `20261221210000_t1217_estimate_completion` (`erp_db` y `erp_test` en **140**; UAT/on-prem
> pendientes root). Detalle: **§7.j**; guía de parametrización **§2.10–§2.11**; plan
> [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10.11**;
> CHANGELOG backend **#126** y frontend **#140**; `AUDIT.md` **T1217**. Hashes/cierre root:
> `ab6ab8d8` (BE; impl. `4ac71371`), `027954c6` (FE; impl. `db2021e2`), `PENDIENTE_HASH_ROOT` (raíz); cierre verificado (ver `AUDIT.md` **T1217**).
>
> **Actualizado en T1217:** la provisión estimada queda **completa en su alcance aprobado
> T1216+T1217**; los límites que T1217 resolvió (sin variación P&L, sin plantillas/PO, sin FCP
> directa estimada, reporte sin filtros UI/CSV/historial, F4 sin variación) se retiraron y los
> vigentes están en **§7.j.10** y en el plan §10.10.

---

> **¿Dónde se carga cada cuenta?** Esta guía dice **cómo** se arma el asiento. Para
> **qué cuenta va en cada campo** (artículo, socio o mapeo) use
> [`guia-parametrizacion-cuentas.md`](guia-parametrizacion-cuentas.md).

## 🎯 Principios Fundamentales

### **Regla de Oro:**
```
Todo documento que afecta el inventario, las cuentas de mayor
o los terceros (partners) DEBE generar un asiento contable.
```

### **Momento de Generación:**
- **Al confirmar** el documento (no al guardar como borrador)
- El asiento debe ser **reversible** si se cancela el documento

### **Estructura de un Asiento:**
```
Asiento balanceado: Suma(Débitos) = Suma(Créditos)

Cada línea incluye:
- Número de línea
- Cuenta contable (accountId)
- Débito o Crédito (nunca ambos)
- Descripción
- Referencia al documento origen
- Dimensiones (proyecto, sucursal, etc.)
```

---

## 📦 Documentos de Venta

### **1. SALE INVOICE (Factura de Venta)**

**Momento:** Al confirmar la factura

> **Alcance.** La **FV** normal es la factura de la venta **directa o sin entrega**: mueve
> inventario en la propia factura (líneas COGS/INVENTORY de abajo). En el circuito **con
> entrega** la factura es la **FRV** (reserva), que no mueve inventario; ver «FRV vs FV».

```
┌─────────────────────────────────────────────────────────────────┐
│  FACTURA DE VENTA: FV-001 | Cliente: ABC Corp | Total: $1,150    │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Líneas del documento:                                           │
│  - Item 001: Laptops x 10 @ $100 = $1,000                       │
│  - IVA 13%: $130                                                  │
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  CxC (ACCOUNTS_RECEIVABLE)           $1,150           │
│    Descripción: "Factura Venta FV-001 — Cliente: ABC Corp"       │
│    Partner: ABC Corp                                             │
│    Referencia: SALE_INVOICE #FV-001                              │
│                                                                   │
│  Línea 2:                                                        │
│    Crédito:  Ingresos por Venta (SALES_REVENUE)    $1,000         │
│    Descripción: "Ingreso — FV-001"                               │
│    Partner: ABC Corp                                             │
│    Item: Laptops                                                  │
│    Referencia: SALE_INVOICE #FV-001, línea 1                    │
│                                                                   │
│  Línea 3:                                                        │
│    Crédito:  IVA Débito Fiscal (TAX_OUTPUT)          $130           │
│    Descripción: "IVA Débito Fiscal — FV-001"                     │
│    Referencia: SALE_INVOICE #FV-001                              │
│    Tax Indicator: IVA 13%                                        │
│                                                                   │
│  TOTALES: Débitos: $1,150 = Créditos: $1,150 ✅                   │
└─────────────────────────────────────────────────────────────────┘
```

**Lógica de Determinación de Cuentas:**
- `CxC`: `partner.receivableAccountId` → AccountMapping fallback
- `Ingresos`: `accountMapping` con `entryType = 'SALES_REVENUE'`
- `IVA`: `taxIndicator.salesAccountId` → AccountMapping fallback

**Costo de Ventas (si se afecta inventario):**
```
Si el artículo es INVENTARIED y no es RESERVA:

Línea 4:
  Débito:  COGS (Costo de Ventas)             $600
  Descripción: "Costo de Ventas — FV-001"
  Item: Laptops
  Warehouse: Almacén Central
  Referencia: SALE_INVOICE #FV-001, línea 1

Línea 5:
  Crédito: Inventario                        $600
  Descripción: "Salida Inventario — FV-001"
  Item: Laptops
  Warehouse: Almacén Central
  Referencia: SALE_INVOICE #FV-001, línea 1
```

**Venta POS con pago parcial y crédito (fiado) — Incremento 1.3-a del POS.** La venta a crédito
**no tiene un asiento distinto**: es la misma **SALE INVOICE** de arriba, con **Dr CxC por el
total / Cr Ventas + IVA**, aunque el cliente pague solo una parte y el resto quede a crédito.
La factura nace **OPEN** con `paidAmount` = lo efectivamente cobrado y `balanceDue` = la parte a
crédito; el **crédito no genera un cobro ni un asiento aparte**. Cada pago real (efectivo,
tarjeta, transferencia, **QR** o abono del cliente) se registra como un **Incoming Payment** (§10)
aplicado a la factura, con su asiento **Dr Caja/Banco / Cr CxC**; el abono del cliente aplica un
anticipo existente contra la CxC. La diferencia que queda en CxC es el saldo pendiente de la
factura y el saldo del socio. El IVA, la base imponible y los libros **no cambian** porque la
venta sea parcial o a crédito. La parte cobrada y la parte fiada no cambian el asiento de la venta:
el total del documento se reconoce íntegro en la venta. El detalle consolidado (con ejemplo y
override) está en **§13**.

**Venta POS con propina — Incremento 2.3 de Fase 2.** Cuando la factura del POS lleva propina
(`tipAmount > 0`), el asiento de la factura **suma dos líneas** por ese importe: **débito** a la
cuenta de cobro del medio de la propina (**Caja** para efectivo; **Banco** para tarjeta,
transferencia y **QR**) y **crédito** a **ingresos por ventas**
(`SALES_REVENUE`), con descripción **`Factura Venta <código> — Propina`**. La parte de la venta
sigue siendo el **Dr CxC / Cr Ventas + IVA** de arriba; la propina **no** cambia `total`, CxC, IVA,
ICE, IT ni COGS y **no** es base de IVA. El asiento sigue cuadrado: débitos = créditos = `total +
tipAmount`. La **anulación** revierte el asiento completo (propina incluida) y la **NC no**
revierte la propina. El detalle y el ejemplo están en **§18**.

---

### **2. SALES CREDIT NOTE (Nota de Crédito de Venta)**

**Momento:** Al confirmar la nota de crédito

```
┌─────────────────────────────────────────────────────────────────┐
│  NOTA DE CRÉDITO: NC-001 | Cliente: ABC Corp | Total: $230     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Referencia: Factura FV-001 (devolución parcial 20%)            │
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Devolución sobre Ventas (SALES_CREDIT)  $200         │
│    Descripción: "Reversa Ingreso — NC-001"                       │
│    Partner: ABC Corp                                             │
│    Referencia: SALES_CREDIT_NOTE #NC-001, ref: FV-001           │
│                                                                   │
│  Línea 2:                                                        │
│    Débito:  IVA — Débito Fiscal (TAX_OUTPUT)          $26           │
│    Descripción: "Reversa IVA Débito Fiscal — NC-001"             │
│    Referencia: SALES_CREDIT_NOTE #NC-001, ref: FV-001           │
│                                                                   │
│  Línea 3:                                                        │
│    Crédito:  CxC (ACCOUNTS_RECEIVABLE)             $226           │
│    Descripción: "Nota de Crédito Venta NC-001 — CxC"            │
│    Partner: ABC Corp                                             │
│    Referencia: SALES_CREDIT_NOTE #NC-001                         │
│                                                                   │
│  TOTALES: Débitos: $226 = Créditos: $226 ✅                      │
└─────────────────────────────────────────────────────────────────┘
```

**Si incluye reversa de costo (artículo inventariable):**
```
Línea 4:
  Débito:  Inventario                        $120
  Descripción: "Re-ingreso Inventario — NC-001"

Línea 5:
  Crédito:  COGS                               $120
  Descripción: "Reversa COGS — NC-001"
```

> **Dimensiones y proyecto en la NC de venta (2026-12-19).** La NC creada **desde una factura**
> (`createFromInvoice`) **hereda** de la línea origen `projectCode` y `dimension1..5` (además de la
> norma de reparto); si la línea del DTO de la NC trae un valor, prevalece. El `projectId` de
> cabecera ya se copiaba y **ahora viaja también al motor**, que lo hereda a todas las líneas del
> asiento. El asiento de la NC **mapea** `projectCode` y `dimension1..5`, así que una NC de una
> factura/POS autodimensionada conserva el eje: las dimensiones en las cuentas de resultado y el
> proyecto en todas las líneas. Una factura origen anterior a v1 (sin dims) no las aporta. Ver
> [guía de dimensiones automáticas](guia-dimensiones-automaticas.md).

> ⚠️ **Convención Bolivia (countryCode BO) — NC de venta (2026-08-23) — SUPERADA el 2026-12-10 (T1117):**
> HISTÓRICO: la NC de venta **debilita IVA — Crédito Fiscal** (`TAX_INPUT`, `1.1.6.01.001`)
> en lugar de IVA — Débito Fiscal, y el ingreso revertido va contra
> **"Devolución sobre Ventas"** (`6.2.1.01.006`, cuenta de **gasto** tipo 6) en
> lugar de la cuenta de ingreso contra-rectora (`4.1.1.01.004`). El efecto
> económico es idéntico (Art. 8 inc. b Ley 843: la NC resta del impuesto la
> alícuota sobre el monto devuelto); el cambio es **solo de cuenta**, para
> separar en el mayor el **débito fiscal que acumulan las ventas** del
> **crédito fiscal que acumulan las notas de crédito de ventas**. Configuración:
> `AccountMapping` BO `SALES_CREDIT_NOTE/TAX_INPUT → 1.1.6.01.001`,
> `SALES_CREDIT_NOTE/SALES_CREDIT → 6.2.1.01.006`, `salesCreditAccountId` de los
> maestros → `6.2.1.01.006`, y flag de localización `salesReversalTaxInput`
> (BO = true). **Tenants existentes:** `npm run migrate:sales-credit-bo`
> (script idempotente `backend-erp/scripts/migrate-sales-credit-bo.js`) alinea
> mappings y maestros de los tenants con `countryCode = BO`; los tenants nuevos
> ya nacen con esta configuración. Tenants de otros países NO se tocan (la NC
> de venta revierte contra IVA — Débito Fiscal, forma clásica).
>
> **CONVENCIÓN VIGENTE desde el 2026-12-10 (T1117, `aee6d2be`):** la NC de venta
> (y la devolución de venta) **debitan IVA — Débito Fiscal (`TAX_OUTPUT`)** y
> **no tocan** IVA — Crédito Fiscal; la NC de compra acredita IVA — Crédito
> Fiscal (`TAX_INPUT`). Regla: **cada reversa va contra la cuenta que movió el
> documento** y el **neto fiscal no cambia**. Se eliminó el flag
> `salesReversalTaxInput`; el motor ya no pide las filas cruzadas
> (`SALES_CREDIT_NOTE/TAX_INPUT`, `PURCHASE_CREDIT_NOTE/TAX_OUTPUT`), que se
> conservan solo para no romper tenants legados. El libro IVA publica
> `débito = ventas − NC venta` y `crédito = compras − NC compra`, y la
> declaración se calcula desde el GL en base (`cuadraGl`). Medido en UAT F3:
> casillas movidas 78,84; verificado por E2E `sale-credit-note-iva`.

> ⚠️ **Factura de RESERVA (FRV) vs factura NORMAL (FV) — quién mueve inventario**
> (espejo del caso de compras, verificado 2026-08-13):
>
> | Documento | Mueve inventario | Acompaña a | NC / reversa |
> |---|---|---|---|
> | **FRV** (Factura de Reserva de Venta, `isReserve='Y'`) | ❌ **NO** — la mercadería ya salió por la entrega; la FRV reconoce `CxC / Ingreso / IVA Débito / IT` (`Dr CxC / Cr Ingresos / Cr IVA Débito`) y **es la factura final** del circuito con entrega | **SIEMPRE una entrega** | La NC/Devolución no revierte stock por la factura; el COGS lo revierte la **Devolución de Venta** (documento logístico) |
> | **FV** (Factura de Venta normal, `isReserve='N'`) | ✅ **SÍ** — descarga inventario (COGS / INVENTORY) en la propia factura | Venta **sin entrega** (factura directa) | La **NC de venta** revierte el stock si `returnsStock` (Dr INVENTORY / Cr COGS) |
>
> **Regla operativa:** la factura de **reserva** acompaña SIEMPRE al documento logístico
> (recepción en compras, entrega en ventas) y **no mueve inventario por sí sola** — el
> movimiento de stock lo hace el documento logístico. La factura **normal** mueve
> inventario directamente (descarga/ingresa stock). Por eso el circuito de ventas con
> entrega debe usar la **FRV**, y el circuito de compras con recepción debe usar la
> **FRC** — mezclar factura normal con documento logístico rompe el balance de inventario
> (doble descarga) y deja GRIR con residual.
>
> **La «factura final desde reserva» ya no se emite (flujo retirado el 2026-12-16).** La
> **FRV es la factura final** del circuito con entrega (la misma factura de reserva; no se
> emite una FVE posterior) y la **FRC es la factura final** del circuito con recepción (no
> se emite una FCP posterior). Los endpoints `sale-invoices/from-reserve-invoice/:id` y
> `purchase-invoices/from-reserve-invoice/:id` (y la rama `?reserveInvoiceId=`) se
> retiraron. Los documentos **legados** de UAT2 creados por ese flujo siguen siendo
> legibles y cancelables y **no duplican stock, asiento ni libros** (el backend conserva
> `notFinalFromReserve` y las ramas de lectura del legado), pero **no tienen asiento** y **no
> pertenecen al flujo**: **FRC y FCP son alternativas y nunca se relacionan**, y el pago va sobre la
> **FRC**. Desde **T1205b** el mapa **excluye** esos FCP históricos (no muestra su cadena; la página
> directa del FCP queda aislada) y la migración `20261220030000_t1205b_remove_legacy_reserve_fcp_links`
> re-apunta sus vínculos de pagos a la FRC y borra los `DocumentLink` inválidos. Producción nace
> limpia.

> **POS (Fase 0, incrementos 1.1, 1.2-a, 1.2-b y 1.3-a).** El POS no tiene un asiento propio
> distinto del de ventas, cobros y notas de crédito: emite **FVE directa** (factura normal, mueve
> stock) o **FRV con entrega pendiente** (factura de reserva; el stock lo mueve la entrega) y
> registra cada medio de pago como **pago entrante** aplicado a la factura, con las reglas de esta
> guía. Los **movimientos de caja** (ingreso/egreso/retiro/entrega de turno) se contabilizan con el
> mismo `AccountingEngine` (§12); el **Reembolso de abono** (`REFUND`) **no tiene asiento propio**:
> enlaza el `ADVANCE_REFUND` del reembolso (§12). La **NC parcial** (acción **Devolver /
> Acreditar**) reutiliza la NC de venta de §2, sin asiento propio del POS, y en una FVE directa
> solo mueve stock de las líneas con **`restock`** marcado (`restock=false` acredita igual sin
> inventario/kardex). La **devolución física de una FRV** se registra en **Ventas → Devoluciones**
> (`Sales Return`, §4), no en el POS. En **1.3-a**, el **pago parcial** y el **crédito (fiado)**
> dejan la factura **OPEN** con saldo en CxC: la venta es la **Sale Invoice** normal (§1) y el
> crédito **no genera cobro ni asiento**; cada pago real (incluido **QR**) es un **Incoming
> Payment** (§10) con su asiento Dr Caja/Banco / Cr CxC. El **QR** usa `PaymentMethod.QR` y el
> **mapeo de Banco** (`INCOMING_PAYMENT / BANK`), sin cuenta QR propia ni integración bancaria
> (conciliación manual). El **override** de crédito deja `AuditLog` `CREDIT_OVERRIDE` y no cambia
> el asiento (§13). En **1.3-b**, el **alta rápida de cliente** (crea el socio en el maestro, sin
> asiento propio), el **descuento manual de línea con tope** y el **precio manual autorizado** se
> documentan en §14: la venta sigue siendo la Sale Invoice normal y la autorización no cambia el
> asiento (la traza va a `AuditLog`). Siguen planificados el reembolso en tarjeta y la pantalla
> combinada de cambio; ver [`plan-pos-estandar.md`](../plans/plan-pos-estandar.md).

> ⚠️ **NC sobre factura YA COBRADA (abono / saldo a favor) — split CxC + Anticipo (2026-08-18):**
> cuando la NC de venta supera la deuda pendiente de la factura (`debtCovered =
> min(total NC, balanceDue)`), la parte reembolsable NO sobre-acredita la CxC: el
> asiento acredita **CxC por la deuda cubierta** y **Anticipo Clientes**
> (`ADVANCE_RECEIVABLE`, 2.1.5.01.001) por el reembolsable. La NC genera un **abono**
> (pago entrante `isAdvance`) por ese reembolsable; al **aplicarlo** a otra factura
> (`/incoming-payments/reconcile`) se postea el asiento `ADVANCE_APPLICATION`:
> **Dr Anticipo Clientes / Cr CxC** (el favor del cliente extingue su deuda). El saldo
> del socio: `totalCreditedAR = debtCovered` (la NC manual sin factura acredita el
> total) y `advanceAR = +refundable` al crear el abono, `−amount` al aplicarlo. El
> Form 200/libros no cambian: la NC total sigue contando completa (Art. 8 inc. b).

> **POS — NC parcial desde el POS (Incremento 1.2-a, 2026-12-16).** La acción **Devolver /
> Acreditar** del POS crea una **Nota de Crédito de Venta** (Sales Credit Note) por las líneas y
> cantidades elegidas: es la **misma NC** de esta sección, con su **mismo asiento** (Dr Devolución
> sobre Ventas / Dr IVA — Débito Fiscal / Cr CxC por la deuda cubierta / Cr Anticipo Clientes por
> lo reembolsable) y el **mismo tratamiento de IVA** (débito fiscal, no crédito fiscal). **No hay
> un asiento propio del POS** ni un documento nuevo: el POS orquesta el motor de NC. En una **FVE
> directa** la NC revierte el stock de las líneas inventariables acreditadas **con `restock`
> marcado** (Dr Inventario / Cr COGS; kardex al costo); con **`restock=false`** en una línea, la
> NC **acredita igual** el importe y el IVA (asiento financiero de la NC) pero **no mueve
> inventario ni kardex** de esa línea (sin Inventario/COGS). En una **FRV** **no** mueve stock
> (la salida fue la entrega; la devolución física es un
> documento logístico aparte, **Ventas → Devoluciones**, `Sales Return` §4, que no crea el POS).
> Los servicios y artículos no inventariables no mueven stock. La NC **no entra a los libros de
> compras**; entra al libro de ventas/IVA como cualquier NC. Si la NC **supera la deuda
> pendiente**, lo que excede genera el **abono** descrito arriba; la NC por la deuda pendiente
> solo reduce la CxC. Ver [cap. 13 §7](../user-manual/13-pos.md#7-facturas-y-reservas-ver-imprimir-repetir-anular-y-nc).

---

### **3. DELIVERY ORDER (Remito de Entrega)**

**Momento:** Al confirmar el remito

**Se usa SOLO si NO hay factura generada (entrega sin facturar)**

```
┌─────────────────────────────────────────────────────────────────┐
│  REMITO DE ENTREGA: REM-001 | Cliente: ABC Corp               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ASIENTO CONTABLE (solo si no hay factura):                     │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Por cada línea de item (costo):                                 │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  COGS                                $600            │
│    Descripción: "Costo de Ventas — REM-001"                     │
│    Item: Laptops                                                  │
│    Quantity: 10                                                  │
│    Warehouse: Almacén Central                                    │
│    Referencia: DELIVERY_ORDER #REM-001, línea 1                  │
│                                                                   │
│  Línea 2:                                                        │
│    Crédito:  Inventario                          $600            │
│    Descripción: "Salida Inventario — REM-001"                   │
│    Item: Laptops                                                  │
│    Quantity: 10                                                  │
│    Warehouse: Almacén Central                                    │
│    Referencia: DELIVERY_ORDER #REM-001, línea 1                  │
│                                                                   │
│  TOTALES: Débitos: $600 = Créditos: $600 ✅                      │
└─────────────────────────────────────────────────────────────────┘
```

**NOTA:** Si luego se factura la misma entrega, la factura NO genera asiento de inventario (solo CxC e Ingresos).

---

### **4. SALES RETURN (Devolución de Venta)**

**Momento:** Al confirmar la devolución

```
┌─────────────────────────────────────────────────────────────────┐
│  DEVOLUCIÓN DE VENTA: DEV-001 | Cliente: ABC Corp             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Ingreso por Venta (SALES_RETURN)     $500           │
│    Descripción: "Reversa Ingreso — DEV-001"                      │
│    Partner: ABC Corp                                             │
│    Item: Laptops (5 unidades devueltas)                           │
│    Referencia: SALES_RETURN #DEV-001                            │
│                                                                   │
│  Línea 2:                                                        │
│    Débito:  IVA — Crédito Fiscal (TAX_INPUT)         $65           │
│    Descripción: "Reversa IVA Crédito Fiscal — DEV-001"            │
│    Referencia: SALES_RETURN #DEV-001                            │
│                                                                   │
│  Línea 3:                                                        │
│    Débito:  Inventario (re-ingreso)                $300           │
│    Descripción: "Re-ingreso Inventario — DEV-001"                │
│    Item: Laptops                                                  │
│    Quantity: 5                                                   │
│    Referencia: SALES_RETURN #DEV-001                            │
│                                                                   │
│  Línea 4:                                                        │
│    Crédito:  CxC (ACCOUNTS_RECEIVABLE)             $865           │
│    Descripción: "Devolución Venta DEV-001 — CxC"                │
│    Partner: ABC Corp                                             │
│    Referencia: SALES_RETURN #DEV-001                            │
│                                                                   │
│  Línea 5:                                                        │
│    Crédito:  COGS (reversa)                      $300           │
│    Descripción: "Reversa COGS — DEV-001"                         │
│    Item: Laptops                                                  │
│    Referencia: SALES_RETURN #DEV-001                            │
│                                                                   │
│  TOTALES: Débitos: $1,230 = Créditos: $1,230 ✅                   │
└─────────────────────────────────────────────────────────────────┘
```

> ⚠️ **Convención Bolivia (countryCode BO) — Devolución de venta (2026-08-23):**
> igual que la NC de venta, la devolución con reversa financiera revierte el
> IVA contra **IVA — Crédito Fiscal** (`TAX_INPUT`, `1.1.6.01.001`) en lugar de
> IVA — Débito Fiscal (`AccountMapping` BO `SALES_RETURN/TAX_INPUT →
> 1.1.6.01.001`; misma separación débito ventas / crédito reversas). La cuenta
> de ingreso revertido (`SALES_RETURN`) se determina por el maestro del
> artículo (`returnAccountId`); fuera de Bolivia la reversa va contra IVA
> Débito (forma clásica).

---

## 📥 Documentos de Compra

### **5. PURCHASE RECEIPT (Entrada de Mercadería)** ⭐ **CRÍTICO**

**Momento:** Al confirmar la recepción

```
┌─────────────────────────────────────────────────────────────────┐
│  ENTRADA DE MERCADERÍA: EM-001 | Proveedor: XYZ Ltda          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Ítems recibidos: 10 Laptops @ $100 costo c/u                    │
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Inventario (INVENTORY)               $1,000           │
│    Descripción: "Entrada Inventario — EM-001"                   │
│    Item: Laptops                                                  │
│    Quantity: 10                                                  │
│    Warehouse: Almacén Central                                    │
│    Referencia: PURCHASE_RECEIPT #EM-001, línea 1                │
│                                                                   │
│  Línea 2:                                                        │
│    Crédito:  GRIR / Dotación (GRIR)                 $1,000           │
│    Descripción: "GRIR — EM-001"                                  │
│    Item: Laptops                                                  │
│    Warehouse: Almacén Central                                    │
│    Referencia: PURCHASE_RECEIPT #EM-001, línea 1                │
│                                                                   │
│  TOTALES: Débitos: $1,000 = Créditos: $1,000 ✅                   │
└─────────────────────────────────────────────────────────────────┘
```

**Lógica:** Separar recepción física de la factura fiscal

> **Display del documento (2026-08-13):** la recepción es un documento **logístico**
> (solo maneja costo): el asiento capitaliza inventario al costo (`line.totalCost`) y
> **no genera deuda ni IVA** — el IVA/CxP viven en la factura (FRC/FPI). Por eso el
> bloque de totales muestra solo **"Costo total"** (+ peso si > 0) y NO Subtotal/IVA/Total
> financiero (mismo criterio que SAP B1 GRPO / Odoo / NetSuite). Se aplica igual a las
> **Devoluciones** (compra/venta) y la **Entrega de venta** (COGS al costo): `showPrimaryTotals=false`
> en `document-totals-section`. Fix visual puro — el asiento no cambia.

**Cuando llega la factura de compra, el GRIR se revierte:**
```
Línea 1:
  Débito:  GRIR / Dotación (GRIR)           $1,000
  Descripción: "Reversa GRIR — Factura FC-001"
  Referencia: PURCHASE_INVOICE #FC-001, ref: EM-001

Línea 2:
  Crédito:  CxP (ACCOUNTS_PAYABLE)          $1,000
  Descripción: "Factura Compra FC-001 — CxP"
  Partner: XYZ Ltda
  Referencia: PURCHASE_INVOICE #FC-001
```

**Recepción con proyecto y dimensiones (T1204, 2026-12-20).** El asiento de la recepción lleva el
**proyecto de la cabecera** (`projectId`) en **todas** las líneas —el motor lo hereda a las que no lo
traigan (`_inheritProjectToJournalLines`)— y el `projectCode`/`dimension1..5` de la **línea de la
recepción**. Las dimensiones solo sobreviven en cuentas de resultado (el motor las sanea en
inventario/GRIR/ALLOCATION); el proyecto queda en todas. **Antes** los callers omitían
`projectCode`, `dimension1..5` y `projectId`: el asiento de la recepción salía **sin proyecto ni
direcciones**. Ejemplo (E2E B1, 10 × 100 BOB, proyecto `IMP-F1-…`): Dr INVENTORY 1 000 / Cr GRIR
1 000, **las 2 líneas con `projectId` + `projectCode`**.

**Recepción desde FRC (flujo A) — ALLOCATION y diferencia de cambio (T1204).** Cuando la recepción
nace de una FRC (`fromReserveInvoice = true`), la contrapartida del inventario no es GRIR sino
**ALLOCATION `1.1.3.02.001`** (*Mercaderías en Tránsito*), que la FRC debitó al confirmarse:

| Caso | Asiento |
|---|---|
| Misma tasa (BOB o USD igual) | **Dr INVENTORY 1.000 / Cr ALLOCATION 1.000** por el costo de la FRC (`totalCost`); proyecto en todas las líneas; dims de la línea de recepción solo en resultado (el inventario las sanea). `StockMovement.unitCost = cost` de la FRC. |
| **FRC 6,96 → recepción 7,25** (500 USD) | **Dr INVENTORY 3.625** (500 × 7,25; `debitLocal`) **/ Cr ALLOCATION 3.480** (500 × 6,96; `creditLocal`, la tasa histórica que debitó la FRC) **/ Cr EXCHANGE_GAIN 145** (línea con `debit=0`, `credit=0`, `creditLocal=145`). Documento y base cuadran. |
| **FRC 7,25 → recepción 6,96** (500 USD) | **Dr INVENTORY 3.480 / Cr ALLOCATION 3.625 / Dr EXCHANGE_LOSS 145** (solo `debitLocal`). |
| **Dos líneas de 1,01 USD** (6,96 → 7,25) | Base **por línea**: INVENTORY 7,32 + 7,32 = **14,64** (no `round(2,02 × 7,25) = 14,65`); ALLOCATION 7,03 + 7,03 = 14,06; **ganancia 0,58**. La base de cada línea del documento es exacta; no se redondea el total. |
| Misma tasa o sin `reserveExchangeRate` | Sin línea FX ni presets: el asiento es el de siempre (ALLOCATION a la tasa de la recepción). |

> **E2E FX-A (1 000 USD, 10 × 100):** FRC a 6,96 (ALLOCATION `debitLocal` 6 960) → recepción a 7,25:
> **Dr INVENTORY 1 000 USD / `debitLocal` 7 250 / Cr ALLOCATION 1 000 USD / `creditLocal` 6 960 / Cr
> EXCHANGE_GAIN 290** (solo `creditLocal`); ALLOCATION netea **0** en documento y base; el asiento
> cuadra en base 7 250; proyecto/código en las tres líneas; OC 10/10 con `openQty` 0.

> **Antes (P0-05/FX):** con tasas distintas la recepción acreditaba ALLOCATION a **su** tasa y dejaba
> un residual permanente en ALLOCATION (145 BOB en el ejemplo) sin línea de cambio. Ahora el tránsito
> netea en **base** y la diferencia es resultado (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`).
>
> **Cuenta de cambio:** `EXCHANGE_GAIN` = mapeo `PURCHASE_RECEIPT / EXCHANGE_GAIN` (default
> `4.2.1.01.007`) y `EXCHANGE_LOSS` = `PURCHASE_RECEIPT / EXCHANGE_LOSS` (default `6.2.1.01.009`); si
> el documento no tiene mapeo, cae a `EXCHANGE_DIFFERENCE` **por línea** con la cuenta del artículo
> (`exchangeDiffAccountId`); si no hay ninguna, el 400 del documento se propaga.

**IVA no computable y costo capitalizable (T1205).** En una **FCP directa** con
`entersPurchaseBooks = false`, el builder debita el **bruto + IVA no computable** a
INVENTORY/ALLOCATION. Desde T1205 el `cost`/`totalCost` de la línea suma ese mismo IVA
(`_capitalizedUnitCost`/`_capitalizedTotalCost` en `purchase-invoices.service.ts`), de modo que
**GL = kardex = `Stock.avgCost`**: caso N-07, base 175,30 + IVA 24,70 ⇒ costo **200,00** (antes el
kardex quedaba en 175,30 y el mayor debitaba 200). Aplica a manual, desde orden/cotización, multi y
PATCH de borrador (incluido cambiar solo la bandera fiscal de un DRAFT, que recalcula el costo de las
líneas que no vienen de recepción). **La FRC no aplica IVA no computable**: siempre entra al libro.

---

### **6. PURCHASE INVOICE (Factura de Compra)**

**Momento:** Al confirmar la factura

> **Alcance.** En el circuito **con recepción**, la factura que registra este asiento
> (GRIR → CxP) es la **FRC** (reserva), que **es la factura final**. La **FCP** normal
> corresponde a la compra **directa sin recepción** y capitaliza inventario directamente
> (ver el bloque «FRC vs FCP» más abajo).

```
┌─────────────────────────────────────────────────────────────────┐
│  FACTURA DE COMPRA: FC-001 | Proveedor: XYZ Ltda | $1,130     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Ítems facturados: 10 Laptops @ $100 = $1,000                   │
│  IVA 13%: $130                                                    │
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Caso 1: Artículo INVENTARIED                                    │
│  ──────────────────────────────────────────────────────────────   │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  GRIR (reversa recepción)             $1,000           │
│    Descripción: "GRIR — FC-001"                                   │
│    Referencia: PURCHASE_INVOICE #FC-001, ref: EM-001             │
│                                                                   │
│  Línea 2:                                                        │
│    Débito:  IVA Crédito Fiscal (TAX_INPUT)           $130           │
│    Descripción: "IVA Crédito Fiscal — FC-001"                    │
│    Tax Indicator: IVA 13%                                        │
│    Referencia: PURCHASE_INVOICE #FC-001                         │
│                                                                   │
│  Línea 3:                                                        │
│    Crédito:  CxP (ACCOUNTS_PAYABLE)                $1,130         │
│    Descripción: "Factura Compra FC-001 — CxP"                   │
│    Partner: XYZ Ltda                                             │
│    Referencia: PURCHASE_INVOICE #FC-001                         │
│                                                                   │
│  TOTALES: Débitos: $1,130 = Créditos: $1,130 ✅                   │
│                                                                   │
│  Caso 2: Artículo NO INVENTARIED (servicio/gasto)               │
│  ──────────────────────────────────────────────────────────────   │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Cuenta de Gasto (PURCHASES)             $1,000       │
│    Descripción: "Compra — FC-001"                                │
│    Item: Servicios                                                │
│    Referencia: PURCHASE_INVOICE #FC-001, línea 1                │
│                                                                   │
│  Línea 2:                                                        │
│    Débito:  IVA Crédito Fiscal (TAX_INPUT)            $130       │
│    Descripción: "IVA Crédito Fiscal — FC-001"                    │
│    Referencia: PURCHASE_INVOICE #FC-001                         │
│                                                                   │
│  Línea 3:                                                        │
│    Crédito:  CxP (ACCOUNTS_PAYABLE)                $1,130       │
│    Descripción: "Factura Compra FC-001 — CxP"                   │
│    Partner: XYZ Ltda                                             │
│    Referencia: PURCHASE_INVOICE #FC-001                         │
│                                                                   │
│  TOTALES: Débitos: $1,130 = Créditos: $1,130 ✅                   │
└─────────────────────────────────────────────────────────────────┘
```

> **Dimensiones y proyecto en el asiento de compra (2026-12-19).** Al confirmar la factura (FRC o
> FCP) las reglas de **Automatización** (`PURCHASE_INVOICE`) completan `projectCode` y
> `dimension1..5` de las líneas y el `projectId` de cabecera. El asiento **mapea** ahora
> `dimension1..5` de cada línea en las cuentas de **resultado** (servicio/gasto) y
> `projectCode`/`projectId` en **todas** sus líneas; la línea de IVA y la de CxP/GRIR llevan el
> proyecto pero **no** dimensiones. Antes de v1 la factura de compra contabilizaba sin dims ni
> proyecto. **En una compra de artículo inventariable** la contrapartida es **INVENTARIO**
> (activo) o GRIR (pasivo): esas líneas conservan el proyecto pero **no** dimensiones (el motor
> las sanitiza por diseño); para ver `dimension1..5` en el asiento de compra la línea debe ser de
> **servicio/gasto**. El E2E de dimensiones mide la compra con un ítem no inventariable por esa
> razón. El **borrador** no se autodimensiona: se resuelve al confirmar; lo capturado o
> rellenado antes no se pisa. El detalle está en la
> [guía de dimensiones automáticas](guia-dimensiones-automaticas.md).

**Factura con descuento de cabecera (BOLIVIA_SIN, IVA por dentro):** cuando el descuento
está en la **misma factura**, el crédito fiscal se calcula sobre el **neto facturado**
(Ley 843, Art. 8, inc. a: "sobre el monto de las compras... que se los hubiesen
facturado"). El 13% del IVA del descuento queda **absorbido en el crédito fiscal neto**
(no hay línea separada). **Costeo NETO (NIC 2):** el descuento de cabecera se **prorratea
al costo de las líneas** (costo = priceNet × ratio) — el inventario se valora neto del
descuento (234.90/ud en el ejemplo) y el asiento NO registra "Descuentos" como ingreso
(el descuento queda embebido en el costo). El mecanismo del Art. 7 último párr.
(adicionar al débito) aplica SOLO a ajustes posteriores (NC de compra). Ejemplo real
(FRC-000107, bruto 1,500, descuento 10% = 150):

```
Dr  GRIR — Mercancías Recibidas             1,174.50   (costo neto: 5 × 234.90)
Dr  IVA — Crédito Fiscal                      175.50   (13% del neto facturado 1,350)
Cr  CxP Proveedores M/N                     1,350.00   (bruto − descuento)
    Totales: 1,350 / 1,350 ✅   →  crédito fiscal neto: 175.50, costo unitario: 234.90
```

> 🌎 **Alcance — Solo Bolivia (countryCode `BO`):** el tratamiento del IVA del descuento
> (desglose 87/13, crédito/débito fiscal neto sobre el facturado, mecanismos del Art. 7
> último párr. y Art. 8 de la **Ley 843**) aplica **únicamente** para la localización
> Bolivia, alineado al SIN. Está **gated por perfil de localización**:
> `splitPurchaseDiscountBaseTax`/`splitSaleDiscountBaseTax` son `true` solo para `BO`
> (`localization.profiles.ts`) e `isBoliviaSIN` exige el perfil BO — un tenant PE/XX con
> indicador BOLIVIA_SIN **no** desglosa 87/13 ni adiciona al débito. El **costeo neto**
> del descuento al costo (**NIC 2**, costo de adquisición neto de descuentos comerciales)
> es norma internacional y aplica en todos los países.

> ⚠️ **Factura de RESERVA (FRC) vs factura NORMAL (FCP) — quién mueve inventario**
> (verificado en circuito 2026-08-13, item 24 de `AUDIT.md`):
>
> | Documento | Mueve inventario | Acompaña a | NC / reversa |
> |---|---|---|---|
> | **FRC** (Factura de Reserva de Compra, `isReserve='Y'`) | ❌ **NO** — la mercadería ya entró por la recepción (solo cierra GRIR con `Dr GRIR / Dr IVA / Cr CxP`) y **es la factura final** del circuito con recepción | **SIEMPRE una recepción** (`from-receipt`) | La NC **NO** revierte stock (`returnsStock=false`): **reabre GRIR** (`Cr GRIR`) para que la **Devolución de Compra** posterior lo cierre (`Dr GRIR / Cr INVENTORY`) |
> | **FCP** (Factura de Compra normal, `isReserve='N'`) | ✅ **SÍ** — capitaliza/descarga inventario directamente | Compra **sin recepción** (factura directa) | La NC **SÍ** revierte stock (`returnsStock=true`): **descarga inventario** (`Cr INVENTORY`) |
>
> **Regla operativa:** en el circuito con recepción (`cotización → PO → recepción → FRC → NC → devolución`)
> la factura **debe ser la FRC de reserva**. Si se usa una FCP normal cuando hay recepción, la NC
> descarga inventario Y la devolución lo vuelve a descargar → **inventario doblemente descargado y
> GRIR con residual**. El circuito verificado cuadra solo con la FRC de reserva:
> GRIR = 0, INVENTORY = 704.70 (3 uds × 234.90), CxP = 810, stock físico = 3, avgCost = 234.90.
> La **FRC es la factura final** del circuito con recepción: no se emite una FCP posterior. La FCP
> normal queda para la compra **directa sin recepción**; la FCP desde una recepción está
> deshabilitada (T865).
>
> **La «factura final desde reserva» ya no se emite (flujo retirado el 2026-12-16).** Los
> documentos legados de UAT2 creados por ese flujo (p. ej. `FCP-10`, `FCP-1` y `FCP-4` desde su FRC)
> siguen siendo legibles y cancelables y **no duplican stock, asiento ni libros** (se conservan
> `notFinalFromReserve` y las ramas de legado), pero **no tienen asiento** y **no pertenecen al
> flujo**: **FRC y FCP son alternativas y nunca se relacionan**; el **cobro/pago va sobre la FRC**.
> Producción nace limpia.
>
> **T1205b (2026-12-20, corrección del usuario al primer T1205):** el mapa **ya no muestra** el FCP
> histórico ni lo rotula «legado»: el backend lo **excluye** de `getGraph`/`getFlow`/`getChain`
> (FRC/OC/Recepción/PDE/pagos nunca lo alcanzan) y su página directa queda aislada (`1 nodo / 0
> aristas`; `legacyFromReserve: true` solo como dato API de diagnóstico). La migración
> `20261220030000_t1205b_remove_legacy_reserve_fcp_links` (datos, sin cambio de schema, idempotente)
> re-apunta los pagos históricos de FCP legados a su FRC (PAG-1→FRC-1 link 196; PAG-4→FRC-2 link 197)
> y borra los 12 `DocumentLink` inválidos de los 5 FCP legados (FRC→FCP, OC→FCP, FCP→PAG); no toca
> facturas ni pagos; `legacy_links_left=0` en UAT. La compra directa manual que referencia una
> recepción/FRC responde **400** (guard T865 en `/purchase-invoices/manual`); la FRC manual
> (`isReserve='Y'`) sigue permitida. La FRC es la factura final del circuito con recepción.

---

### **6.b FLUJO DE IMPORTACIÓN — FRC desde recepción (B), diferencia de precio y de cambio (T1204)**

**Momento:** al confirmar la **FRC que nace de una recepción** (`isReserve='Y'` y línea con
`purchaseReceiptItemId`). La FRC es la factura final del circuito B: la recepción ya acreditó
**GRIR** por el costo recibido y la FRC lo limpia por ese mismo costo, no por el neto facturado.

**Regla (builder `purchases.journal-builder.ts`, `fromReceiptCost`):**

1. **GRIR (o ALLOCATION si es avance):** se debita por el **costo recibido** prorrateado por la
   cantidad facturada: `GRIR = round(PurchaseReceiptItem.totalCost × cantidad facturada ÷ cantidad
   recibida)` (para líneas **inventariables**; las de servicio siguen a `PURCHASES` por el neto).
2. **`PRICE_VARIANCE`:** `Δ = (neto/gross facturado) − GRIR`. Si `Δ > 0` (la factura supera lo
   recibido: precio mayor o más cantidad) → **débito**; si `Δ < 0` (descuento de línea o precio
   menor) → **crédito**. Se valúa a la **tasa de la recepción** (igual que GRIR). Cuenta: matriz del
   ítem (`priceVarianceAccountId`); si no hay, mapeo `PURCHASE_INVOICE / PRICE_VARIANCE`
   (`5.1.2.01.002` por defecto). En el fixture E2E el ítem apunta a `5.1.2.01.004`.
3. **Diferencia de cambio:** `ΔFX = (gross + IVA no computable) × (tasa factura − tasa recepción)`,
   acumulada por línea. `ΔFX > 0` → **pérdida** (`EXCHANGE_LOSS`, débito local); `ΔFX < 0` →
   **ganancia** (`EXCHANGE_GAIN`, crédito local). La línea de cambio lleva `debit = 0`, `credit = 0`
   y **solo** `debitLocal`/`creditLocal` preestablecidos (el motor los respeta). GRIR y PV se valúan
   a la tasa de la recepción; IVA, CxP y descuento de cabecera a la tasa de la factura.
4. **Descuento de cabecera (modo `header`, BO 87/13):** GRIR se debita por el **bruto recibido**; el
   descuento de cabecera va a su cuenta (87/13) y **no** genera PV (`grossAmount = GRIR`). Si además
   la tasa difiere, el plug de cambio usa el **bruto** (no el neto) para que la base cuadre.
5. **Proyecto y dimensiones:** proyecto en **todas** las líneas (el motor lo hereda; incluye PV y
   FX); `projectCode`/`dimension1..5` de la línea de la FRC en las cuentas de resultado (PV incluida).

**Casos medidos (10 × 100 BOB, IVA 13 %, salvo indicación):**

| Caso | Antes | Después (T1204) |
|---|---|---|
| Importes iguales | Dr GRIR 1 000 + Dr IVA 130 / Cr CxP 1 130; GRIR 0; PV 0 | **Igual**; GRIR 0, PV 0, INV 1 000; proyecto en todas las líneas |
| **Descuento de línea 10 %** (neto 900, IVA 117) | Dr GRIR **900** + Dr IVA 117 / Cr CxP 1 017 ⇒ **GRIR Cr 100**, PV 0 | **Dr GRIR 1 000 + Dr IVA 117 / Cr CxP 1 017 / Cr PRICE_VARIANCE 100**; GRIR 0; PV −100 (crédito); INV 1 000; débitos = créditos = 1 117 |
| **Descuento de cabecera 10 %** (BO 87/13) | GRIR por el neto; descuento 87/13 | **Dr GRIR por el bruto recibido (1 000)**; descuento de cabecera en su cuenta (87 + IVA 13); **sin PV**; base cuadra |
| **Parcial 4 → 5 de 10, precio 120** (neto 600) | Sin PV; GRIR por el neto | **Dr GRIR 500** (1 000 × 5/10) **+ Dr PRICE_VARIANCE 100** + Dr IVA 78 / Cr CxP 678; **GRIR Cr 500** por las 5 unidades aún no facturadas; PV +100 (débito); INV 1 000 |
| **Precio menor que lo recibido** (cabecera 10 %, bruto 900 < recibido 1 000) | — | PV **crédito** 100; descuento 90; el descuento no se infla con el PV; la base cuadra |
| **Tasa recepción 6,96 → FRC 7,10** (1 000 USD, IVA 130) | GRIR a tasa FRC; **GRIR residual 140 BOB en base**; sin FX | Dr GRIR **1 000 USD / `debitLocal` 6 960**; Dr IVA **`debitLocal` 923**; Cr CxP M/E **1 130 USD / `creditLocal` 8 023**; **Dr EXCHANGE_LOSS 140** (`debitLocal`); GRIR 0 en documento y base; PV 0; INV base 6 960; **base D = C = 8 023**; documento D = C = 1 130 |
| **Tasa a la inversa 7,25 → 6,96** (500 USD) | — | **Cr EXCHANGE_GAIN 145** (`creditLocal`); la base cuadra |
| **Tasa distinta + cabecera 10 %** (6,96 → 7,25) | — | El plug de cambio usa el **bruto** (290); base exacta **8 098,25**; PV no se infla |
| **Cuenta de cambio sin configurar en el documento** | 400 `No se pudo recuperar la cuenta de EXCHANGE…` | Cae a `EXCHANGE_DIFFERENCE` **por línea** con la cuenta del artículo (`exchangeDiffAccountId`); si ninguna línea la tiene, propaga el 400 |
| **FRC sin recepción** (avance) | Dr ALLOCATION + IVA / CxP | **Igual**; no genera PV ni FX |

> **Antes (sonda E, `probe1.log`):** el mismo caso de descuento 10 % dejaba **GRIR Cr 100** y
> `PRICE_VARIANCE` en 0; con tasas distintas quedaban **145 BOB residuales en GRIR** (o en
> ALLOCATION en el flujo A). La causa era que `fromReceipt` exigía `!isReserveDoc`; ahora
> `fromReceiptCost = fromReceipt && (!isReserveDoc || isInventoried)` cubre también la FRC.
>
> **Asiento de la FRC en USD:** la CxP de una compra en moneda extranjera va a la variante **M/E**
> (`2.1.1.01.002`), no a la M/N (`2.1.1.01.001`). El E2E FX lo afirma.

#### Cuentas de diferencia de cambio de compras

Defaults nuevos (`account-mappings.util.ts`) y migración aditiva
`20261220010000_t1204_exchange_mappings_purchase` (idempotente; respeta los Ajustes heredados
`exchangeRateGainAccountId`/`exchangeRateLossAccountId` y solo crea los defaults si el plan del
tenant tiene las cuentas):

| Documento | `entryType` | Cuenta por defecto | Uso |
|---|---|---|---|
| `PURCHASE_INVOICE` | `EXCHANGE_GAIN` | `4.2.1.01.007` | FRC/FC desde recepción: tasa factura < tasa recepción ⇒ ganancia (crédito local) |
| `PURCHASE_INVOICE` | `EXCHANGE_LOSS` | `6.2.1.01.009` | Tasa factura > tasa recepción ⇒ pérdida (débito local) |
| `PURCHASE_INVOICE` | `EXCHANGE_DIFFERENCE` | `4.2.1.01.007` | Respaldo histórico de ganancia |
| `PURCHASE_RECEIPT` | `EXCHANGE_GAIN` | `4.2.1.01.007` | Recepción desde FRC: tasa recepción > tasa histórica ⇒ ganancia |
| `PURCHASE_RECEIPT` | `EXCHANGE_LOSS` | `6.2.1.01.009` | Tasa recepción < tasa histórica ⇒ pérdida |
| `PURCHASE_RECEIPT` | `EXCHANGE_DIFFERENCE` | `4.2.1.01.007` | Respaldo histórico de ganancia |

**Orden de resolución:** (1) `resolveExchangeDifferenceAccount` (mapeo del signo → claves legacy de
Ajustes → mapeo histórico `EXCHANGE_DIFFERENCE`); (2) si el documento no tiene ninguna cuenta, la
cuenta de cambio del **artículo** (`EXCHANGE_DIFFERENCE` por línea, primero las líneas que nacen de
recepción en una factura); (3) si no hay, se propaga el 400 del documento (un error de una cuenta
que sí existe —inactiva, agrupadora, de otra naturaleza— no se tapa).

---

### **7. PURCHASE CREDIT NOTE (Nota de Crédito de Compra)**

**Momento:** Al confirmar la nota de crédito

> **⛳ Criterio normativo (IVA Bolivia):** la NC de compra es una **devolución/descuento
> obtenido** en un período **posterior** a la factura: el comprador **ADICIONA al débito
> fiscal** la alícuota sobre el importe de la NC — **Ley 843, Art. 7, último párrafo**:
> "Al impuesto así obtenido se le adicionará el que resulte de aplicar la alícuota
> establecida a las devoluciones efectuadas, rescisiones, descuentos, bonificaciones o
> rebajas **obtenidas** que, respecto del precio neto de las compras efectuadas, hubiese
> logrado el responsable en dicho período". NO reduce el crédito ya computado en la factura.
> Reglamento: **D.S. 21530, Art. 7** (aplica a operaciones que dieron lugar al cómputo del
> crédito fiscal, Art. 8 de la Ley). Reglamentación NCD: **RA 05-0043-99** (devolución
> total/parcial; el comprador sujeto pasivo admite devoluciones parciales sin devolver la
> factura original).

La NC de compra es el **ajuste posterior** del asiento de la factura: reabre el GRIR por el
costo **neto** (el descuento de cabecera ya está embebido en el costo — costeo neto NIC 2)
y **adiciona al débito fiscal** el 13% del importe de la NC (Art. 7 último párr.). NO
revierte la cuenta de Descuentos (no existe línea de descuento en la factura neta). Aplica
**total o parcial** (los montos se prorratean por la cantidad devuelta); el tratamiento de
cuentas es idéntico.

> 🌎 **Alcance — Solo Bolivia (countryCode `BO`):** el mecanismo del **Art. 7 último párr.**
> (la NC de compra **adiciona al débito fiscal** la alícuota sobre el importe de la NC)
> aplica **únicamente** para la localización Bolivia. En países **NO Bolivia** (PE/XX), la
> NC de compra revierte el IVA contra **TAX_INPUT (crédito fiscal)** — el tratamiento
> estándar —, sin adicionar al débito. El gating vive en `isBoliviaSIN` (perfil BO) en
> `purchases.journal-builder.ts` y `localization.profiles.ts`.

```
┌──────────────────────────────────────────────────────────────────────┐
│  NOTA DE CRÉDITO COMPRA — Caso A: factura de RESERVA (FRC)          │
│  Factura origen: FRC-001 (reserva, descuento 10%) | Total NC: $1,350 │
├──────────────────────────────────────────────────────────────────────┤
│  La FRC NUNCA movió inventario (solo ALLOCATION), por lo que su NC   │
│  tampoco: NO toca inventario. Reabre el GRIR que la FRC cerró (por   │
│  el costo NETO, sin línea de Descuentos) para que la Devolución de   │
│  Compra posterior cuadre (Dr GRIR).                                  │
│                                                                      │
│  Línea 1:                                                           │
│    Débito:  CxP (ACCOUNTS_PAYABLE)                   $1,350         │
│    Descripción: "Nota de Crédito Compra NCC-001 — CxP"             │
│    Partner: proveedor                                              │
│    Referencia: PURCHASE_CREDIT_NOTE #NCC-001                        │
│                                                                      │
│  Línea 2:                                                           │
│    Crédito:  GRIR (reabre la recepción)              $1,174.50      │
│    Descripción: "Reversa Compras — NCC-001"                         │
│    Item + Almacén (matriz GRIR)                                     │
│    Referencia: PURCHASE_CREDIT_NOTE #NCC-001, línea 1              │
│                                                                      │
│  Línea 3:                                                           │
│    Crédito:  IVA — Débito Fiscal (Art. 7)             $175.50      │
│    Descripción: "Reversa IVA Débito (Art. 7) — NCC-001"            │
│    Tax Indicator: IVA 13% SIN                                       │
│    Referencia: PURCHASE_CREDIT_NOTE #NCC-001                        │
│                                                                      │
│  TOTALES: Débitos: $1,350 = Créditos: $1,350 ✅                      │
└──────────────────────────────────────────────────────────────────────┘
```

> ℹ️ **Aclaración (crédito vs débito fiscal):** la NC de **compra** NO reduce el crédito
> fiscal de la factura (ese crédito ya quedó computado en el período de la FRC): per la
> Ley 843, **Art. 7 último párr.**, el comprador **ADICIONA al débito fiscal** la alícuota
> (13%) sobre el importe de la NC ($175.50 en el Caso A = 13% × 1,350). La factura con
> descuento en la misma hoja usa el **crédito neto directo** (Art. 8, inc. a). En
> **ventas** es el espejo: la NC/devolución de venta **resta del impuesto**
> (Dr IVA — Crédito Fiscal) por **Art. 8, inc. b**.

```
┌──────────────────────────────────────────────────────────────────────┐
│  NOTA DE CRÉDITO COMPRA — Caso B: factura normal (no reserva)       │
│  con retorno de stock (returnsStock)                                │
├──────────────────────────────────────────────────────────────────────┤
│  La mercadería SÍ sale del inventario (vuelve al proveedor). La NC   │
│  revierte la cuenta de compra por el monto y el inventario por el    │
│  costo; la diferencia (monto − costo) va a Devoluciones sobre        │
│  Compras.                                                           │
│                                                                      │
│  Línea 1:                                                           │
│    Débito:  CxP (ACCOUNTS_PAYABLE)                   $200           │
│    Descripción: "Nota de Crédito Compra NCC-002 — CxP"             │
│    Referencia: PURCHASE_CREDIT_NOTE #NCC-002                        │
│                                                                      │
│  Línea 2:                                                           │
│    Crédito:  Inventario (por el COSTO)                $180           │
│    Descripción: "Salida Inventario — NCC-002"                       │
│    Item + Almacén (matriz inventario)                               │
│    Referencia: PURCHASE_CREDIT_NOTE #NCC-002, línea 1              │
│                                                                      │
│  Línea 3 (si monto ≠ costo):                                        │
│    Crédito:  Devoluciones sobre Compras (PURCHASE_CREDIT)   $0      │
│    (diff > 0 → Crédito; diff < 0 → Débito)                         │
│    Referencia: PURCHASE_CREDIT_NOTE #NCC-002, línea 1              │
│                                                                      │
│  Línea 4:                                                           │
│    Crédito:  IVA — Crédito Fiscal (TAX_INPUT, reversa)     $20      │
│    Descripción: "Reversa IVA Crédito — NCC-002"                     │
│    Tax Indicator: IVA 13% SIN                                       │
│    Referencia: PURCHASE_CREDIT_NOTE #NCC-002                        │
│                                                                      │
│  TOTALES: Débitos: $200 = Créditos: $200 ✅                          │
└──────────────────────────────────────────────────────────────────────┘
```

**Reglas de negocio de la NC de compra:**

- `returnsStock` solo aplica a facturas **NO reserva** (`isReserve === 'N'`); la FRC nunca
  devuelve stock (su reversión logística es la **Devolución de Compra**, no la NC).
- La NC **libera el `invoicedQty`** de la recepción y del pedido al confirmarse (restaura
  al cancelarse), para que la Devolución de Compra posterior no falle por "cantidad no
  facturada".
- La NC revierte el costo **neto** de la factura origen (el descuento de cabecera ya está
  embebido en el costo — costeo neto NIC 2), por lo que NO revierte la cuenta de
  Descuentos; el IVA se adiciona al débito fiscal (Art. 7 último párr.).

---

> ⚠️ **NC de compra sobre factura YA PAGADA (abono proveedor) — split CxP + Anticipo Proveedores (2026-08-18):**
> simetría con ventas: la parte reembolsable NO sobre-debita la CxP — el asiento debita
> **CxP por la deuda cubierta** y **Anticipo Proveedores** (`ADVANCE_PAYABLE`, 1.1.2.05.001)
> por el reembolsable (activo: el proveedor nos debe). El **abono saliente** (`isAdvance`)
> al aplicarse (`/outgoing-payments/reconcile`) postea `ADVANCE_APPLICATION`:
> **Dr CxP / Cr Anticipo Proveedores** (la deuda del proveedor a nuestro favor extingue
> la nuestra). Saldo del socio: `totalCreditedAP = debtCovered`; `advanceAP = +refundable`
> al crear el abono, `−amount` al aplicarlo. **Stock:** la devolución de mercadería sale al
> **costo de la compra original** (la NC pasa `incomingUnitCost` al `upsertStock` con delta
> negativo) para que el avgCost cuadre con el asiento (Cr INVENTORY por `lineCost`).

### **7.b PRECIO DE ENTREGA (LANDED COST / PDE) — Fase 1 de importación (T1204)**

**Momento:** al **aplicar** el Precio de Entrega (`POST /landed-costs/:id/apply`). El borrador no
contabiliza. Nace de una **recepción** (también si la recepción nació de una FRC: flujo A) y su
encabezado se agrupa por **Proyecto** (el «código de importación»).

```
Dr  INVENTORY  (parte de la mercadería aún en stock; por línea de costo)
Dr  COGS       (parte ya vendida; por línea de costo)
    Cr  cuenta de gasto (por cada línea de gasto: flete, seguro, aduana, servicio…)
```

El importe que se capitaliza es el **`amountBase`** de cada gasto (en moneda base); el crédito se
valora con `toDocument(amountBase)` a la tasa del PDE. La partición inventario/COGS sale de la
existencia al aplicar.

**Proyecto y dimensiones en el asiento (T1204):**

| Línea del asiento | Proyecto | `dimension1..5` | Origen |
|---|---|---|---|
| Crédito a la **cuenta de gasto** | `projectCode`/`projectId` del PDE (o del gasto) | Las del **gasto trazado** a la línea de factura (`PurchaseInvoiceItem`), o las capturadas en el gasto; si el payload no las trae, se heredan del ítem trazado | `persistExpenses` + `landed-costs.service.ts` apply |
| Débito a **COGS** | Proyecto del PDE / de la línea de recepción | Las de la **línea de recepción** (`PurchaseReceiptItem`, primera del grupo) | `apply` → `journalCostLines` |
| Débito a **INVENTORY** | Proyecto del PDE | **Ninguna**: el motor sanea las dims en cuentas de activo | `landed-cost.journal-builder` |

**Proyecto en TODAS las líneas:** `createLandedCostJournalEntry` acepta `projectId` y el motor lo
hereda a las líneas que no lo tengan con su código (`_inheritProjectToJournalLines`); además el PDE
resuelve su `projectCode` del maestro (`Project.code`). **Antes** la cabecera tenía `projectId` pero
`projectCode = null` (la UI solo manda `projectId`), y el asiento salía **sin proyecto ni
dimensiones**: el crédito a Fletes de una FCP con `dimension1 = CC-AUD` quedaba con `dim1=null` en el
PDE y el centro de costo no neteaba. **Ahora** (E2E PDE, gasto FCP 200 con `CC-AUD`, línea de
recepción con `CC-REC`, 5 de 10 en stock): **Dr COGS 100 con `CC-REC` + Dr INVENTORY 100 (sin dims,
con proyecto) / Cr Fletes 200 con `CC-AUD`**; proyecto y código en las tres líneas.

**Redondeo con TC ≠ 1 y ≥ 2 líneas (P0-4):** el total en moneda del documento de los créditos es
`Σ toDocument(amountBase)` (un redondeo por gasto). Los débitos (inventario y COGS) se reparten ese
total **por mayor residuo** (método de Hamilton): cada fila recibe la parte entera de su cuota
proporcional y los céntimos sobrantes van a las mayores fracciones (empate: orden de emisión). Cada
débito lleva su **base exacta** (`debitLocal` = importe de reparto) y cada crédito la suya
(`creditLocal = amountBase`), de modo que cuadran **documento y base**.

| Caso | Antes (por línea, con `_assertBalanced` a 0,001) | Después (T1204) |
|---|---|---|
| 100 BOB @ **6,96** en 2 líneas 50/50 | Débitos 7,18 + 7,18 = **14,36** vs crédito 14,37 → **500 «Asiento desbalanceado»**, rollback | Débitos **7,19 + 7,18 = 14,37**; base exacta 50 + 50 = **100** |
| 100 BOB @ **6,90** en 2 líneas 50/50 | 7,25 + 7,25 = 14,50 vs 14,49 | **7,25 + 7,24 = 14,49**; base 100 |
| 100 BOB @ 6,96 en 3 líneas (54,37 / 24,58 / 21,05) | Deriva de céntimos en base | **7,81 + 3,53 + 3,03 = 14,37**; base exacta por línea |
| 100 BOB @ 6,90 en 3 líneas (50,61 / 39,36 / 10,03) | 14,48 vs 14,49 | **7,34 + 5,70 + 1,45 = 14,49** |
| Inventario + COGS, TC 6,96 | — | El reparto cruza **todas** las filas de débito; cada base es la suya |
| Documento en BOB (TC 1) | Igual que antes | Mismos importes; base exacta |

**`PurchaseReceipt.totalCost`:** al aplicar, la cabecera de la recepción se sincroniza con
`Σ PurchaseReceiptItem.totalCost` (`syncReceiptTotalCost`); al anular vuelve a la suma de sus líneas.
**Antes** quedaba obsoleta (1 000 con líneas sumando 1 200). Ejemplo E2E: recepción de 10 × 100 con
gasto 200 → `cost` 120/u, `totalCost` 1 200 (líneas y cabecera); al anular → 1 000.

**Anti-duplicado de gastos (M-1):** una misma línea de factura (`purchaseInvoiceItemId`) no puede
capitalizarse en dos PDE activos (no `CANCELLED`). Se valida en `create`, `update` y `apply`
(también si la línea se repite en el payload); rechaza factura anulada y de otro proyecto. **Antes**
la segunda aplicación duplicaba costos: 100 → 120 → 140, `totalCost` 1 000 → 1 400, Fletes 400, avg
12,727. **Ahora:** 400 nombrando factura/línea y PDE que la aplicó; el gasto ya aplicado se marca
`alreadyApplied` en `GET /landed-costs/project-expenses`.

**Anulación:** `cancel` (motivo obligatorio) reversa el asiento (`CANCELLED` + espejo `REVERSAL`),
devuelve el costo de los ítems/`avgCost` y resincroniza `PurchaseReceipt.totalCost`.

#### **T1205 (Fase 2) — D7, D8, IVA y traza**

**D7 — TC histórico de la recepción (`apply`/`cancel`/`preview`).** El costo de entrada de la
recepción se convirtió con la tasa de **su** documento (`PurchaseReceipt.exchangeRate`), no con la del
PDE:

- `apply`: `unitCostBefore = round6(toBaseCurrency(receiptItem.unitCost ?? cost, receiptRate))`;
  la recepción (`unitCost`/`cost`/`totalCost`) y `StockMovement.unitCost` base usan esa tasa; el
  **asiento del PDE sigue con `doc.exchangeRate`** (su fecha/moneda).
- `cancel`: restaura `PurchaseReceiptItem` y `StockMovement.unitCost` con la misma tasa histórica
  (`backDoc = toDocumentCurrency(unitCostBefore, receiptRate)`).
- `preview` resuelve moneda/tasa igual que `create` (`resolveCopyDocumentDate` + `resolveCopyCurrency`;
  ignora `dto.exchangeRate`). El reparto no cambia (se hace sobre `baseValue`).
- **Límite:** los PDE aplicados **antes** de este fix guardaron `unitCostBefore` convertido con la tasa
  del PDE; al anular se restaura el valor guardado (no se recalcula). Documentos nuevos quedan exactos.

**D8 — anulación con stock vendido: reversa por existencia actual + reclasificación.** Antes, con 9 de
10 vendidas el `avgCost` quedaba en 0 y el mayor en −35; con 6 vendidas, avg 77,5 y GL 310 (lo
correcto es 100/400). La regla nueva, en `cancel` (`landed-costs.service.ts:1574-1870`):

1. Agrupa por `itemId + warehouseId` (`qtyReceived = Σ item.quantity`, `allocated = Σ
   item.allocatedAmount`) y parte con `splitInventoryAndCogs(allocated, qtyReceived, onHand actual)`:
   lo que sigue en existencia vuelve a **INVENTORY**; lo ya vendido se revierte contra **COGS**.
   `proratePartByLine` reparte cada parte por línea y **valida** que la suma por línea sea exactamente
   la del grupo (si no, error: no se pierden céntimos).
2. `Stock.avgCost = clamp0((currentAvg×onHand − reverseInvGroup)/onHand)` (6 dec.); lotes con
   `batchCostingEnabled` vía `syncBatchCostsOnRevaluation` (signo inverso).
3. `reverseJournalEntry(tx,'LANDED_COST',doc.id,tenantId,reason,userId,postingDate, doc.transactionId)`
   reversa el **asiento original** indicando su id (la reclasificación comparte `(LANDED_COST,
   doc.id)`; `doc.transactionId` sigue siendo el original). Se conservan los `DocumentLink` del PDE.
4. Si `Δ = Σ(reverseCogsLine − allocatedToCogsLine) ≠ 0`, en la **misma transacción** se emite el
   asiento de **reclasificación** con `createLandedCostCancellationReclassEntry`
   (`landed-costs.service.ts:1935-2150`) vía `accountingEngine.persistManualJournalEntry` (punto único
   `_persist`: código de secuencia canónica con `generateCode`, validación de período y de cuadre):

| Δ | Asiento de reclasificación |
|---|---|
| **Δ > 0** (se revirtió a COGS más de lo que se había partido) | **Dr INVENTORY / Cr COGS** por Δ |
| **Δ < 0** | **Dr COGS / Cr INVENTORY** por el valor absoluto de Δ |

   Las cuentas se resuelven con el mismo contexto `LANDED_COST` (artículo/almacén):
   `det.resolveAccount(... 'INVENTORY'|'COGS', {documentType:'LANDED_COST', itemId, warehouseId})`.
   Las líneas van en moneda documento con `debitLocalPreset`/`creditLocalPreset` = Δ base exacto; la
   pata **COGS** lleva el **proyecto y las dimensiones de la línea de recepción** (como el Dr COGS
   original) y la de **Inventario** lleva el **proyecto sin dimensiones** (cuenta de balance, como el
   saneo del builder). `sourceDocumentType='LANDED_COST'` (no `REVERSAL`), `sourceTransactionType:
   'LANDED_COST'`, `sourceTransactionId: doc.id`; fecha del asiento = la de la reversa. Si la
   contabilidad está apagada o `reverseJournalEntry` no devuelve asiento (no había original), no se
   emite. Consultar el asiento del PDE debe usar `doc.transactionId` o filtrar `status='POSTED'`; el
   espejo `REVERSAL` se sigue encontrando por `reversalJournalEntryId`.

   **Ejemplo E2E (d):** 10 u @ 100 + PDE 400 (avg 140) → venta de 6: Inv 560 / COGS 840 / Flete −400.
   Anular: reversa espejo Cr Inv 400 + reclasificación **Dr Inv 240 / Cr COGS 240** ⇒ **avg 100, Inv
   400, COGS 600, Flete 0**; `transactionId` original intacto; `StockMovement` de recepción vuelve a
   100; recepción 100/1000. No se bloquea la anulación: la reversa correcta se implementó.

**IVA no computable en el PDE.** El PDE no cambia por sí: el IVA no computable se capitaliza en el
**costo de la factura de gasto** (`cost`/`totalCost` = base + IVA, GL = kardex) y el PDE capitaliza
ese gasto ya contabilizado (`amountBase`). Ver §6.b.

**Cuenta del gasto desde el asiento (`findProjectExpenses`, D9).** `GET /landed-costs/project-expenses`
ofrece solo facturas **contabilizadas** (`OPEN`/`CLOSED`; excluye `DRAFT`/`CANCELLED`) del proyecto,
no inventariables y no aplicadas. La cuenta de la línea es `line.acctCode` o, si falta, el **débito
principal** de su línea en el asiento POSTED de la factura, atribuido por
`JournalEntryLine.sourceTransactionLineId = line.id` (que el asiento de compras ahora recibe vía
`id: line.id` en `items.map`; antes nacía nulo). Respuesta con `accountSource: 'LINE'|'JOURNAL'|null`.
**Legacy:** las facturas contabilizadas antes del fix tienen `sourceTransactionLineId = null`; se
empareja el débito principal por `(factura, artículo)` **solo si es único** (excluye «Diferencia de
precio»); si es ambiguo o el asiento agrupó líneas, `accountId: null` y la línea no es seleccionable.
**Sin backfill.**

**Trazabilidad contable.** El PDE anulado conserva sus `DocumentLink` (sigue en el mapa como
`CANCELLED`). La reclasificación es un `JournalEntry` POSTED con `sourceDocumentType='LANDED_COST'` y
`sourceDocumentId=doc.id`, igual que el original CANCELLED; los reportes excluyen el CANCELLED y el
espejo REVERSAL por `reportableJournalEntryWhere`, así que el asiento de reclasificación **sí** cuenta
en saldos y mayor.

**T1206 (Fase 3 de importación, 2026-12-20) — sin cambios contables.** Las guardas de estado
post-costeo (PDE ↔ recepción / FRC / FCP / devolución / NC) solo agregan rechazos **400**: con un PDE
`APPLIED` no se anula la recepción ni las facturas vinculadas ni se crean/anulan devoluciones o NC del
flujo (primero se anula el PDE, cuya reversa contable no cambia: D7/D8 y, si hay stock vendido, la
reclasificación Inv↔COGS); `apply` exige recepción `CLOSED`, gastos `OPEN`/`CLOSED` y sin
devolución/NC activas. Los **pagos sobre la FRC** con PDE aplicado siguen permitidos y no tocan el
asiento del PDE. No hay asientos, cuentas ni mapeos nuevos; sin migración/schema. Detalle:
[`plan-compras-importacion-fase3.md`](../plans/plan-compras-importacion-fase3.md).

**T1207 (F4 de importación, 2026-12-20) — informe de solo lectura, sin asientos nuevos.** El
informe «Importación por proyecto» (`GET /reports/purchase-imports-by-project`; pantalla
`/reports/purchase-imports`) agrega importes ya contabilizados: `expenseTotalBase`,
`capitalizedTotal` y `cogsTotal` de los PDE `APPLIED` (moneda base) y, como referencia de stock,
`stockPhysical × avgCost` actual del par artículo/almacén. **No crea asientos, no revaloriza
inventario**; al cierre de T1207 **no incluía G2** — **desde T1211 publica la lectura de G2** (§7.d)
sin generar asientos ni revalorizar (`revaluationDelta` es informativa y no se suma a
`inventoryValue`). Los PDE `DRAFT`/`CANCELLED` no suman (se cuentan como ignorados) y la
existencia valorizada puede solaparse entre proyectos (el resumen deduplica pares). Detalle:
[`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md).

**T1208 (F3.1 de importación, 2026-12-20) — el PDE ya generaba asiento; ahora se ve.** La pregunta
del usuario («¿por qué nuestro Precio de Entrega no genera asiento contable como SAP Business One?»)
se responde abajo: **el PDE sí genera asiento automático al aplicar** desde T1204; lo que faltaba era
**verlo en el formulario**. T1208 agrega `accountingEntries` al detalle y el panel **«Asiento
contable»** (con «Ver asiento» si hay `journal-entries:view`), las **dimensiones contables por línea
de gasto** (herencia/borrado explícito) y el **export/import CSV del maestro de tipos**. Sin
migración/schema, sin cuentas ni mapeos nuevos y sin tocar el motor contable. Detalle:
[`plan-importacion-f3.md`](../plans/plan-importacion-f3.md).

#### **T1208 — ¿Genera asiento el PDE? Comparación con SAP B1 y buenas prácticas**

**Respuesta corta (a la pregunta del usuario: «¿por qué nuestro Precio de Entrega no genera asiento
contable como SAP Business One?»).** **Sí lo genera**, desde la Fase 1 de importación (T1204): al
**aplicar** el PDE se crea un asiento automático y balanceado (`LandedCostsService.apply` →
`AccountingEngineService.createLandedCostJournalEntry`; `LandedCost.transactionId`):

```
Dr  INVENTORY  (lo que queda en stock)
Dr  COGS       (lo ya vendido)
    Cr  cuentas de gasto (las de las líneas de gasto; la FCP ya las había debitado)
```

El **borrador no contabiliza**. Al **anular** se revierte (original `CANCELLED` + espejo `REVERSAL`
enlazado por `reversalJournalEntryId` del original) y, si cambia la partición inventario/COGS, se
emite la reclasificación **D8** `POSTED`. Si el usuario no veía el asiento, era porque **el
formulario del PDE no lo mostraba**: el asiento existía en el módulo de asientos. **T1208 resuelve
la visibilidad**, no crea un asiento nuevo ni cambia cuentas, mapeos o el motor.

**Evidencia real UAT `erp_uat2`, PDE-1 → ASI-000010.** `POSTED`, 2026-12-12, USD, TC 6,96:

| Línea | Cuenta | Debe USD | Haber USD | Base Bs |
|---|---|---|---|---|
| Dr | Inventario General `1.1.3.01.001` | 45,83 | — | 318,98 (debe) |
| Dr | Costos de Mercaderías Vendidas `5.1.1.01.001` | 4,17 | — | 29,02 (debe) |
| Cr | Otros Gastos de Administración `6.1.1.01.011` | — | 50,00 | 348,00 (haber) |

Cuadra el documento (45,83 + 4,17 = 50,00 USD) y la base (318,98 + 29,02 = 348,00 Bs); notas del
asiento: «Asiento automático — PDE-1».

**Qué hace SAP Business One (y qué es la captura del usuario).**

- **SAP B1 con inventario perpetuo:** al añadir el documento de **Landed Costs** se genera
  automáticamente el asiento: **debe la cuenta de inventario / haber la cuenta de asignación de
  landed costs** (*Landed Costs Allocation Account*, una cuenta de *clearing*). Cuando llega la
  factura del broker (A/P invoice basada en el landed costs), se **debita la cuenta de asignación /
  se acredita el proveedor** y la cuenta de asignación queda en cero. La cuenta de asignación se
  exige **solo** a empresas con inventario perpetuo.
- **SAP B1 con inventario no perpetuo:** **no** se genera asiento al añadir el landed cost.
- **La captura del usuario** es un **asiento manual** (Registro en el diario, origen **DI**, con la
  nota «se agregó manual la comisión»): **Dr Almacén Transitorio 190.198,23 Bs / Cr Gastos de
  Importación 190.198,23 Bs**. No es el asiento automático del documento Landed Costs de SAP: es un
  paso **manual** de un circuito de importación (tránsito/clearing) que reclasifica una comisión
  entre cuentas. En nuestro ERP **no** existe una cuenta de tránsito/clearing por tipo ni una
  provisión estimada: el PDE capitaliza directamente **Dr Inventario + Dr COGS / Cr la cuenta del
  gasto ya contabilizado** (la FCP del gasto debitó esa cuenta; el PDE la acredita para que el gasto
  netee a cero y el costo quede en inventario/COGS, sin doble gasto).

**Qué dicen las buenas prácticas (NIC 2 / IAS 2).** El costo de adquisición de los inventarios
incluye el precio de compra, los aranceles y otros impuestos no recuperables, el transporte, la
manipulación y los seguros, y otros costos directamente atribuibles a la adquisición (fletes,
despacho, comisiones del broker); se **capitaliza** en el inventario y se reconoce como **COGS**
cuando la mercadería se vende. No se duplica el gasto; la trazabilidad y la reversa son parte de la
buena práctica. Nuestro asiento cumple ese criterio: capitaliza lo que queda en stock, manda a COGS
lo vendido, acredita el gasto ya reconocido, cuadra en documento y en base y revierte con espejo +
reclasificación.

**Qué falta (no implementado; no prometer).** *(Actualizado en T1217: la provisión estimada está
**completa en su alcance aprobado T1216+T1217**; ver la fila correspondiente y **§7.i–§7.j**. Siguen
sin implementar: la G2 automática desde el PDE, el IVA/tributos estimados, la política mixta de
variación, la captura de estimados en CSV maestro y los límites de §7.j.9/§10.10 del plan.)*

| Pieza | Estado |
|---|---|
| Asiento automático al aplicar el PDE | Implementado desde T1204 (y visible desde T1208). |
| Visibilidad en el PDE (`accountingEntries` + panel) | Implementado en T1208. |
| Cuenta de **tránsito/clearing** («Almacén Transitorio» / *Landed Costs Allocation*) **por tipo de gasto, opcional** | **Implementado en T1212**: ver **§7.e**. `LandedCostType.clearingAccountId` (ASSET/LIABILITY, opt-in). La FCP/FRC de una línea de **servicio** debita clearing; el PDE lo acredita al capitalizar; NC de servicio también. Sin configurar (`null`) no cambia nada. |
| **Provisión estimada** de aduana/landed costs y regularización con el real | **Implementado en T1216 (primera versión aprobada) y COMPLETADO en T1217**: ver **§7.i** y **§7.j**. T1216: captura del estimado en la **recepción (FRC)**; devengo atómico al confirmar (**PDE estimado** `isEstimate=true`/`APPLIED`, **Dr Inventario/COGS · Cr Provisión**); **PDE final** que anula el estimado y aplica el real (`estimateId`; provisión y clearing 0, Inventario/COGS real); anulación manual; reporte de provisiones. **T1217:** **variación P&L** opcional por tipo (`varianceAccountId`; modo homogéneo; asiento único de regularización; estimado `SETTLED`; reversión al anular el final; 400 al anular `SETTLED`), **plantillas** (`FIXED`/`PERCENT_VALUE`, solo precarga), **costos estimados en el Pedido de Compra** (copia a la recepción), **`apply-estimate`** (PDE estimado manual desde DRAFT de recepción o **FCP directa**), **reporte** con filtros UI/CSV/historial estimado vs real y **F4 con `varianceTotal`**. Límites vigentes: **§7.j.9** y plan §10.10. |
| Limpieza del tránsito con la factura del broker | **No aplica con nuestro orden**: el clearing se debita en la **FCP del gasto** y se acredita en el **PDE** al capitalizar (el inverso del orden de SAP). El saldo deudor de nuestro clearing = gastos facturados pendientes de capitalizar. |
| Origen Factura de Compra (F3.2) | **Implementado en T1209** (ver la subsección T1209 de abajo). |
| Costeo por lote/serie (F3.3) | **Implementado en T1210** (ver §7.c). |
| **Lectura F4 × G2** (revalorizaciones G2 del período en «Importación por proyecto») | **Implementado en T1211 (solo lectura)**: ver **§7.d**. Publica `revaluationDelta`/`revaluations[]` informativos; **no** genera G2 ni asientos. |
| **Generación automática de G2** desde el PDE | **No implementado** (fuera de T1211; la revalorización G2 se crea en su módulo). |
| **Apertura y cierre sin códigos fijos (E1/E2) + catálogo y cobertura (E4)** | **Implementado en T1213**: ver **§7.f**. 5 filas `OPENING_BALANCE`/`YEAR_CLOSING` con mapeo → fallback legado → 400 accionable; catálogo por documento, cobertura extendida y tarjeta en `/account-mappings`. E3/E9 en T1214 (**§7.g**); E6–E8/E10–E17 en T1215 (**§7.h**). |
| **Validación de cuentas en maestros y asientos manuales (E3/E9)** | **Implementado en T1214** (mismo cierre; solo backend): ver **§7.g**. Validador central en categorías de activo, cuentas bancarias, tipos de retención, `contraAccountId` del alta y en `persistManualJournalEntry` / `POST/PATCH /journal-entries`. **E6–E8, E10–E17 los resuelve T1215 (§7.h)**; la **provisión estimada se implementa en T1216 (§7.i)**. |
| **Hardening P2 (E6–E8, E10–E16) + informe de saldo de clearing (C7/E17)** | **Implementado en T1215** (backend + pantalla): ver **§7.h**. Ajuste de inventario, ensamblaje, G2 (naturaleza/moneda); extracto, conciliación DRAFT, cobros/pagos a cuenta, indicador de impuesto al guardar, FX global (validador central); `ICE_EXPENSE` retirado (unión `EntryType` 51 → 50); drift de comentarios; `GET /reports/landed-cost-clearing` + `/reports/landed-cost-clearing` + CSV. **Sin schema/migración/cuentas/permisos nuevos.** |

**Cómo verlo en la UI (T1208).** En el PDE guardado, sección **«Asiento contable»**: borrador →
aviso de lo que se generará; aplicado → código, estado («Contabilizado»), fecha contable, moneda/TC,
líneas (cuenta `código — nombre`, descripción, proyecto/dimensiones, debe/haber en moneda base),
totales y notas; anulado → original **Anulado** + reversa/reclasificación; **«Ver asiento»** abre
`/journal-entries/:id` solo con `journal-entries:view` (sin permiso, el código se ve sin enlace).
La API: `GET /landed-costs/:id` agrega `accountingEntries[]` (aplicación + reclasificación
`(LANDED_COST, sourceDocumentId=doc.id)` + reversas enlazadas por `reversalJournalEntryId`; cabecera
`id/code/status/date/postingDate/currency/exchangeRate/notes/reversalJournalEntryId`, líneas con
`accountId/accountCode/accountName/description/debit/credit/debitLocal/creditLocal/currency/projectCode/dimension1..5/partnerCode`;
importes siempre `number` —`0` en la pata sin importe—, fechas ISO, orden id asc/lineNum asc; `[]` en
borrador). La reversa **no** lleva `sourceDocumentId` del PDE: se encuentra por el enlace
`reversalJournalEntryId` del original.

**Dimensiones por línea (F3.1).** Además, `project-expenses` publica `projectCode`/`dimension1..5`
de la línea de factura y el formulario las captura/edita por gasto: las auto-cargadas heredan; las
manuales nacen vacías; el payload manda siempre las seis claves con `null` explícito al borrar. El
backend (`explicitOrInheritedText`) respeta `null`/`''` como borrado y solo hereda si la clave viene
`undefined` (antes `??` re-heredaba). El asiento ya llevaba dims por gasto desde T1204 (crédito al
gasto con las del gasto; Dr COGS con las de la línea de recepción; Dr Inventario con proyecto y sin
dims). Detalle y pruebas: [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md).

**Límites vigentes del PDE tras T1208** (detalle en
[`plan-compras-importacion-fase2.md`](../plans/plan-compras-importacion-fase2.md) §7 y
[`plan-compras-importacion-fase3.md`](../plans/plan-compras-importacion-fase3.md) §7 y
[`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md) §6 y
[`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §7): kardex con 2 líneas del mismo
artículo (`unitCostAfter`); sin recálculo automático de devoluciones/NC ni migración de legados;
**F3.1 (visibilidad contable, dims por línea, CSV de tipos) implementada en T1208**; **F3.2
(origen Factura de Compra) implementada en T1209** (subsección siguiente); **F3.3 (costeo por
  lote/serie) implementada en T1210** (§7.c); la **lectura F4 × G2 implementada en T1211** (§7.d; no
  hay generación automática de G2); la FRC no aplica IVA no computable; legacy
  fallback de cuenta sin backfill; D8 con otras recepciones del mismo artículo tras el `apply` (H6);
  D7 en documentos aplicados antes del fix; UOM en multi; el bypass de T865 quedó cerrado en
  `/manual` (revisar si aparece otra puerta de alta directa). **T1212 implementa la cuenta de
  tránsito/clearing** (§7.e); la **provisión estimada** se implementó en su primera versión en
  **T1216 (§7.i)** (al cerrar T1209/T1212 seguía no implementada; ver §7.d.6).

#### **T1209 (F3.2 de importación, 2026-12-20) — origen Factura de Compra directa, asiento preliminar estándar y por qué 2 vs 3 líneas**

**Qué cambia en contabilidad: nada del motor, de las cuentas ni de los mapeos.** El PDE sigue
generando el mismo asiento al aplicar (**Dr Inventario + Dr COGS / Cr cuentas de gasto**; reversa +
reclasificación D8 al anular). T1209 agrega **un origen más** (Factura de Compra directa), una
**vista previa estándar** del asiento y la validación contable de la partición **2 vs 3 líneas**.
Migración aditiva `20261220050000_t1209_f3_2_landed_cost_invoice_origin` (`LandedCost.purchaseInvoiceId`,
`LandedCostItem.purchaseInvoiceItemId`; la recepción pasa a nullable). **Sin cuentas, `EntryType`,
mapeos ni permisos nuevos.** Detalle: [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md)
§10–§14.

**Origen Factura de Compra directa (FCP).** Es la factura de compra **sin reserva y sin recepción**
que mueve el stock al confirmarse: `isReserve='N'`, `purchaseReceiptId=null`, ninguna línea con
`purchaseReceiptItemId` ni `baseDocType='PURCHASE_RESERVE_INVOICE'` (excluye la FCP legada de una
FRC), **`OPEN`/`CLOSED`** y con al menos una **línea inventariable** (`canBeInventoried`, cantidad
> 0). El PDE puede nacer de una **recepción** o de una **FCP directa** (exactamente un origen; el
origen no se cambia al editar ni se mezclan líneas). Endpoints nuevos:
`GET /landed-costs/invoice/:invoiceId` (`landed-costs:view`) y
`POST /landed-costs/from-invoice/:invoiceId` (`landed-costs:create`); `create`, `update`,
`preview`, `apply` y `cancel` aceptan ambos orígenes (`purchaseInvoiceId` /
`purchaseInvoiceItemId`).

- **Al aplicar** (`apply`): exige la FCP elegible (si está `CANCELLED` → 400
  `No se puede aplicar el Precio de Entrega: la factura de compra {CÓDIGO} está anulada.`), los
  gastos `OPEN`/`CLOSED`, sin devolución/NC activas en el flujo y sin duplicar la línea de gasto.
  Actualiza `PurchaseInvoiceItem.unitCost/cost/totalCost` y `PurchaseInvoice.totalCost` (moneda del
  documento), revaloriza el `StockMovement` de compra (`PURCHASE_INVOICE`) al costo final en base,
  crea el movimiento `LANDED_COST` con `purchaseInvoiceId`, `purchaseReceiptId=null`, cantidad 0 y
  el almacén de la línea, y actualiza `Stock.avgCost` **solo del almacén de la línea**.
- **D7 (tasa histórica):** el costo de inventario de la FCP se convierte con la **tasa de la FCP**
  (`PurchaseInvoice.exchangeRate`); el **asiento del PDE** usa la **tasa del PDE**
  (`LandedCost.exchangeRate`). Ejemplo E2E: FCP USD a 6,50 y gasto USD 10 a 6,96 (69,60 Bs); 4 de
  10 en existencia → capitalizado 27,84 Bs / COGS 41,76 Bs; `avgCost` base 656,96; línea FCP
  `unitCost` 101,070769 USD / `totalCost` 1 010,70769; asiento Dr Inventario 4,00 USD (27,84 Bs) +
  Dr COGS 6,00 USD (41,76 Bs) / Cr gasto 10,00 USD (69,60 Bs).
- **D8 (anulación):** si la partición inventario/COGS cambió (existencia distinta a la del apply),
  se emite la **reclasificación** Dr Inventario / Cr COGS (o inverso) por Δ, en la moneda/tasa del
  PDE y con las dims de la línea de la FCP en la pata COGS; el original queda `CANCELLED` y su
  espejo `REVERSAL` `POSTED`. Se restauran `PurchaseInvoiceItem.unitCost/cost/totalCost` y
  `PurchaseInvoice.totalCost`, el `StockMovement` de compra, `Stock.avgCost` y el movimiento inverso
  `LANDED_COST` (con `purchaseInvoiceId`). Después la FCP origen se puede anular.
- **Guardas T1206 extendidas:** con un PDE `APPLIED` cuyo origen es la FCP
  (`LandedCost.purchaseInvoiceId`), **anular la FCP** o **crear una NC** sobre ella responde 400
  `No se puede anular la factura porque está vinculada al Precio de Entrega {PDE} aplicado. Anule
  primero el Precio de Entrega.` / `No se puede crear la nota de crédito: el documento está
  vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` Tras anular
  el PDE, la FCP vuelve a operarse.
- **Mapa e informe:** el PDE se conecta a la FCP por la FK `LandedCost.purchaseInvoiceId` (sin
  `DocumentLink` de cabecera; `via.field='LandedCost.purchaseInvoiceId'`); el informe F4 publica
  `purchaseInvoiceId/purchaseInvoiceCode` (el que no aplica en `null`) y la UI/CSV muestra el
  **Origen** (`REC-…` o `FCP-…`).

**Asiento preliminar estándar (`POST /journal-entries/preview`, T1209).** El PDE usa el **mismo
botón y modal** que los demás documentos (`documentType:'LANDED_COST'`); el endpoint responde
**HTTP 201** y tiene tres modos:

| Estado del PDE | `mode` | Qué devuelve |
|---|---|---|
| **DRAFT** | `simulated` | El asiento que se generará al aplicar, **sin escribir nada** (sin asiento, sin stock, sin tocar el PDE). `entryId`/`entryCode` nulos. Reproduce el reparto (`allocateAmount`), la partición (`splitInventoryAndCogs`) y el `landedCostBuilder` del `apply`; usa la existencia **actual** (`Stock.stockPhysical`, lectura sin lock). **No valida** las guardas de estado del `apply` (es una simulación) |
| **APPLIED** | `posted` | El asiento `POSTED` **real** (`entryId`, `entryCode` `ASI-…`, `entryStatus`), con las mismas líneas e importes que `accountingEntries` del detalle |
| **CANCELLED** | `posted` | La **reversa real** `REVERSAL` `POSTED` (buscada por `transactionId` del original **antes** del query genérico). **No** devuelve la reclasificación D8; si no hay reversa (legado/sin asiento), cae al comportamiento normal |

Errores: PDE inexistente **404**, sin gastos **400**, sin token **401**. El panel propio «Asiento
contable» (T1208) se mantiene como detalle del documento. Paridad 1:1 verificada en E2E: DRAFT de
recepción sin ventas → 2 líneas (Dr Inventario 200 / Cr gasto 200); aplicar → `posted` coincide;
anular → reversa; DRAFT con 8 de 10 en stock → **3 líneas** Dr Inventario 160 + Dr COGS 40 / Cr
gasto 200; anulado con D8 → preview de la reversa; FCP directa DRAFT → `posted` coincide.

**¿Por qué 2 vs 3 líneas? (la pregunta del usuario).** Al aplicar, el importe asignado a cada grupo
artículo+almacén se parte con `splitInventoryAndCogs(allocated, qtyReceived, onHand)`
(`src/common/landed-cost.util.ts:174-194`):

- **Inventario** = parte proporcional a las unidades que **siguen en existencia** (`effective =
  min(onHand, qtyReceived)`; `inventory = prorratear(allocated, effective, qtyReceived)`).
- **COGS** = `allocated − inventory` → la parte de las unidades **ya vendidas**.

El builder emite **Dr Inventario si `inventory > 0`**, **Dr COGS si `cogs > 0`** y **un Cr por
cuenta de gasto**; `_groupJournalLines` (`src/common/accounting/journal-entry-core.ts:770`) fusiona
las líneas con la misma **cuenta + lado + partner + sucursal + proyecto + `dimension1..5` + moneda
+ tasa + …**. Por eso:

- **Sin ventas → 2 líneas** (Dr Inventario / Cr gasto), exactamente como SAP B1 en el caso limpio.
- **Con parte ya vendida → 3 líneas** (Dr Inventario + Dr COGS + Cr gasto).
- **Todo vendido → 2 líneas** (Dr COGS / Cr gasto). Varias líneas de costo del mismo artículo y
  almacén **fusionan** sus débitos de inventario en uno; varias cuentas de gasto dan un Cr por
  cuenta (no es una línea de impuesto).

**No es un error ni una línea de impuesto:** es la partición **inventario / COGS** de **NIC 2 /
IAS 2** (el costo de adquisición se capitaliza y se reconoce en resultado cuando la mercadería se
vende; capitalizar lo vendido sobreestimaría el activo y subestimaría el COGS). Evidencia UAT
`erp_uat2` **PDE-1 → ASI-000010** (`POSTED`, USD, TC 6,96; había **1 de 10** unidades de ART-00001 ya
vendida y 2 de ART-00002 en stock):

| Línea | Cuenta | Debe USD | Haber USD | Base Bs |
|---|---|---|---|---|
| Dr | Inventario General `1.1.3.01.001` | 45,83 | — | 318,98 (debe) |
| Dr | Costos de Mercaderías Vendidas `5.1.1.01.001` | 4,17 | — | 29,02 (debe) |
| Cr | Otros Gastos de Administración `6.1.1.01.011` | — | 50,00 | 348,00 (haber) |

ART-00001 aporta 261,00 Bs (37,50 USD) a Inventario y 29,02 Bs (4,17 USD) a COGS; ART-00002, 57,98
Bs (8,33 USD) a Inventario; `_groupJournalLines` fusiona los dos débitos de inventario en **318,98
Bs / 45,83 USD**. Cuadra documento (45,83 + 4,17 = 50,00) y base (318,98 + 29,02 = 348,00). Si
todo hubiera estado en stock serían **2 líneas** (Dr Inventario 348,00 / Cr gasto 348,00). En el
circuito de almacén transitorio: si el PDE se aplica antes de vender/traspasar → 2 líneas; si ya se
vendió parte → 3 líneas es lo correcto (no se capitaliza a inventario lo vendido).

**SAP Business One y la captura «Almacén Transitorio».** SAP B1 con inventario perpetuo genera al
documento Landed Costs **Dr Inventario / Cr cuenta de asignación** (*clearing*), que luego se limpia
con la factura del broker (Dr asignación / Cr proveedor); con inventario no perpetuo **no** genera
asiento. Nuestro circuito **no usa cuenta de tránsito/provisión**: acredita directamente la cuenta
de gasto ya contabilizada por la FCP. La captura «Almacén Transitorio / Gastos de Importación» era
un **asiento manual de reasignación operativa** (origen DI), no el asiento automático de SAP.

**Almacén transitorio ≠ cuenta contable.** El «almacén transitorio» (p. ej. `ALM-TRANS…`) es un
**almacén operativo** elegido en las líneas de la Recepción o de la FCP directa; sirve para no
mezclar la mercadería de importación con la existencia de venta. El PDE **hereda el almacén por
línea** (no hay dropdown de almacén en el PDE; `warehouse` es solo lectura) y revaloriza **solo ese
almacén**; el traspaso posterior al almacén de venta conserva el costo. Valores E2E: venta previa 5
u @ 80 intacta; recepción transitoria 10 u @ 100; PDE gasto 200 → transitorio **10 u @ 120**,
venta 5 u @ 80; asiento 200/200 de 2 líneas (`capitalizedTotal=200`, `cogsTotal=0`, Dr Inventario
con el almacén transitorio); kardex `LANDED_COST` solo en el transitorio; traspaso **TRA-1** → venta
**15 u @ 106,666667** = (5×80 + 10×120) / 15, movimientos OUT/IN 10 u @ 120, asiento del traspaso
1 200/1 200; el PDE, su asiento y su kardex quedan sin cambios.

**Límites de T1209.** En T1209 no había cuenta contable de tránsito/clearing ni provisión estimada
(**decisión contable pendiente del usuario, no un bug**; §7.d.6); **T1212 implementa el clearing
opcional por tipo de gasto** (§7.e) y **T1215 el informe de saldo de clearing** (§7.h); la
**provisión se implementó en T1216 (§7.i)** (al cerrar T1209 seguía no implementada; propuesta en
el plan §9 y diseño final en §10). No hay
dropdown/override de almacén en el PDE ni traspaso automático; el preview de borrador es una
simulación con la existencia **actual** y no valida las guardas del `apply`; el preview de anulado
muestra la reversa, **no** la reclasificación D8 (que sigue en `accountingEntries`); origen único e
inmutable; **F3.3 (costeo por lote/serie) se implementó en T1210** (§7.c); **lectura F4 × G2
implementada en T1211** (§7.d; sin generación automática de G2). Evidencia: E2E
`purchase-import-invoice-origin` 4/4, serie 3 suites/19 tests, `landed-cost-preview` 5/5,
`landed-cost-transit-warehouse` 1/1; unit focal 128/128 y 202/202; Karma focal 165/165;
Playwright `e2e/landed-cost-f32-ui.spec.ts` y cierre de pre-push/UAT/on-prem: **pendiente del root**
(`plan-importacion-f3.md` §14).

**Siguiente:** la explicación ampliada de la pregunta contable (por qué nuestro asiento puede tener
**3 líneas** y SAP B1 **2**, y cómo F3.3 hace esa misma partición por lote/serie) está en **§7.c**.

### **7.c COSTEO POR LOTE / SERIE DEL PDE (F3.3, T1210, 2026-12-21) — por qué nuestro asiento muestra 3 líneas y SAP B1 2**

> **Respuesta corta a la pregunta del usuario** («¿por qué nuestro asiento genera 3 líneas y por qué
> SAP B1 solo genera 2?»). Las **3 líneas** de `ASI-000010` **no son un error ni una línea de
> impuesto**: son la partición **Inventario / COGS** de **NIC 2 / IAS 2** —lo que sigue en stock va
> a Inventario y lo ya vendido va a Costo de Ventas— contra **un** crédito a la cuenta de gasto que
> la FCP ya había debitado. **SAP Business One con inventario perpetuo** suele mostrar **2 líneas**
> porque su documento *Landed Costs* **no parte** Inventario/COGS: debita Inventario y acredita una
> **cuenta de asignación** (*Landed Costs Allocation Account*, de *clearing*) que después limpia la
> factura del broker. Si la mercadería **ya se vendió**, el documento de Landed Costs no reescribe el
> COGS ya emitido: SAP B1 se apoya en **Inventory Revaluation** para el remanente. Nuestro ERP sí
> parte **al aplicar**, por eso aparece el **Dr COGS**; si el PDE se aplica **antes de vender o
> traspasar** (circuito recomendado del almacén transitorio), ambos muestran **2 líneas**. La
> diferencia es de **diseño/circuito**, no de corrección contable. Desde **T1210 (F3.3)** esa misma
> partición se hace **por lote o por serie** cuando la línea de origen trae traza.

#### 7.c.1 La captura: `ASI-000010` (PDE-1), línea por línea

Asiento `ASI-000010` de `erp_uat2`: **`POSTED`**, fecha contable **12/12/2026**, moneda **USD**,
**TC 6,96**, notas «Asiento automático — PDE-1», origen `LANDED_COST` / `PDE-1`.

| Línea | Cuenta | Descripción | Debe USD | Haber USD | Base Bs |
|---|---|---|---|---|---|
| Dr | Inventario General `1.1.3.01.001` | Costo de importación PDE-1 — ART-00001 ART-LOTE-A | 45,83 | — | 318,98 (debe) |
| Dr | Costos de Mercaderías Vendidas `5.1.1.01.001` | Costo de importación PDE-1 — ART-00001 ART-LOTE-A | 4,17 | — | 29,02 (debe) |
| Cr | Otros Gastos de Administración `6.1.1.01.011` | Flete internacional UAT2 replay | — | 50,00 | 348,00 (haber) |

Cuadra en documento (45,83 + 4,17 = 50,00 USD) y en base (318,98 + 29,02 = 348,00 Bs = 50,00 ×
6,96). **Corrección de transcripción:** T1208/T1209 citaron este asiento con «TC 1»; la tasa real
del asiento es **6,96** (`JournalEntryLine.exchangeRate = 6.960000`; 348,00 / 50,00 = 6,96). El
asiento y sus importes no cambiaron.

**De dónde sale cada línea.** El PDE-1 costea dos artículos y **había una venta previa** de 1 de las
10 unidades de ART-00001: ART-00001 (10 u) y ART-00002 (2 u). El gasto de **50,00 USD** (348,00 Bs)
es «Flete internacional UAT2 replay» (cuenta `6.1.1.01.011`, la que la FCP del gasto ya había
debitado). Al aplicar, el costo se parte entre lo que quedó en existencia y lo ya vendido:

- **ART-00001 (10 u; 1 ya vendida, 9 en stock):** **37,50 USD** a Inventario y **4,17 USD** a COGS
  (en base, al TC 6,96: 261,00 Bs y 29,02 Bs).
- **ART-00002 (2 u en stock):** **8,33 USD** a Inventario (57,98 Bs).
- **Fusión:** `_groupJournalLines` (`backend-erp/src/common/accounting/journal-entry-core.ts:770`)
  suma los dos débitos de Inventario (misma cuenta, mismo lado y mismos ejes: el proyecto; el
  Inventario no lleva dimensiones) → **45,83 USD / 318,98 Bs**. El Dr COGS (4,17 USD / 29,02 Bs)
  conserva las dimensiones de la línea de recepción y el Cr (50,00 USD / 348,00 Bs) las del gasto.
  Descripciones: «Costo de importación PDE-1 — ART-00001 ART-LOTE-A» en los dos débitos y «Flete
  internacional UAT2 replay» en el crédito.

**Precisión de redondeo multi-moneda (no es un descuadre).** El asiento se expresa en **USD** y
cada línea se convierte a Bs al TC del PDE con el reparto por mayor residuo. El `LandedCostItem`
guarda el split en Bs (ART-00001: 261,00 + 29,00 = 290,00; ART-00002: 58,00; total 348,00): el COGS
de la línea de ART-00001 es 29,00 Bs → 4,17 USD → **29,02 Bs** en la base del asiento (4,17 ×
6,96); el inventario cuadra en 318,98 Bs (37,50 + 8,33 = 45,83 USD). El asiento cuadra por
**348,00 = 318,98 + 29,02**. La diferencia de 0,02 Bs es el redondeo de la conversión de la línea en
USD, no un error de cuadre.

#### 7.c.2 ¿Por qué nuestro asiento tiene 3 líneas? (y no es error ni impuesto)

Al aplicar el PDE, el importe asignado a cada grupo **artículo + almacén** se parte con
`splitInventoryAndCogs(allocated, qtyRecibida, onHand)` (`backend-erp/src/common/landed-cost.util.ts:174`):

- **Inventario** = parte proporcional a las unidades que **siguen en existencia** (`effective =
  min(onHand, qtyRecibida)`; `inventory = prorratear(allocated, effective, qtyRecibida)`).
- **COGS** = `allocated − inventory` → la parte de las unidades **ya vendidas**.

El builder (`landedCostBuilder`) emite **Dr Inventario si `inventory > 0`**, **Dr COGS si `cogs >
0`** y **un Cr por cada cuenta de gasto**; `_groupJournalLines`
(`backend-erp/src/common/accounting/journal-entry-core.ts:770`) fusiona las líneas con la misma
cuenta + lado + partner + sucursal + contracuenta + proyecto + `dimension1..5` + moneda + tasa + …
Por eso la **contrapartida no es un impuesto**: es la cuenta de gasto del flete/seguro/aduana.

| Situación al aplicar | Líneas del asiento |
|---|---|
| **Sin ventas** (todo lo recibido sigue en existencia) | **2 líneas:** Dr Inventario / Cr cuenta(s) de gasto — el caso limpio, igual que SAP B1 |
| **Parte ya vendida** (hay `inventory > 0` y `cogs > 0`) | **3 líneas:** Dr Inventario + Dr COGS / Cr cuenta(s) de gasto |
| **Todo vendido** (`inventory = 0`) | **2 líneas:** Dr COGS / Cr cuenta(s) de gasto |
| Varias líneas de costo del mismo artículo+almacén | Los débitos de Inventario (misma cuenta y ejes) se **fusionan en 1**; ídem COGS si coinciden cuenta y dims |
| Varias cuentas de gasto distintas | Un **Cr por cuenta** (no es una línea de impuesto) |

**No es un error ni una línea de impuesto:** es la partición que exige **NIC 2 / IAS 2**: el costo
de adquisición (precio, aranceles, transporte, seguros, comisiones directamente atribuibles) se
**capitaliza** en el inventario y se reconoce en resultado (**COGS**) **cuando la mercadería se
vende**. Capitalizar a inventario lo ya vendido sobreestimaría el activo y subestimaría el costo
del período. El **E2E** confirma los casos: sin ventas → 2 líneas 200/200 (recepción); con parte
vendida (8 de 10 en stock) → 3 líneas Dr Inventario 160 + Dr COGS 40 / Cr gasto 200; FCP directa
sin ventas → 2 líneas (261/261 en Playwright).

#### 7.c.3 ¿Por qué SAP Business One suele mostrar 2 líneas?

**SAP B1 con inventario perpetuo** genera al añadir el documento de **Landed Costs** un asiento
automático con **debe a la cuenta de inventario** y **haber a la cuenta de asignación de landed
costs** (*Landed Costs Allocation Account*): una cuenta de **clearing** (pasivo) que se exige por
gasto, y que **luego se limpia con la factura del broker**: al crear la A/P invoice basada en el
documento de landed costs se **debita la asignación** y se **acredita el proveedor**; la asignación
queda en cero. Su saldo representa el landed cost contabilizado pero aún no facturado por el
broker. Con **inventario no perpetuo** **no se crea asiento** al añadir el landed cost.

Características del asiento de SAP que explican el «2»:

1. **No hay partición Inventario/COGS en el documento.** El circuito es de **capitalización al
   inventario**: se debita el inventario por el total del landed cost del artículo y se acredita la
   asignación. **No hay línea de COGS** en ese asiento.
2. **El costo actualiza el artículo, no lo vendido.** El landed cost actualiza el costo del
   artículo (promedio móvil / capa FIFO). Está pensado para aplicarse **con la mercadería en
   stock** (por eso el uso del almacén transitorio que el usuario ya adoptó). Si las unidades **ya
   se vendieron/consumieron**, el costo estándar del documento no reescribe el COGS ya emitido:
   SAP B1 se apoya en **Inventory Revaluation** para el remanente / los costos ya emitidos; y si el
   stock llegó a **cero**, el landed cost **no se considera en el precio** del artículo.
3. **«2» es el caso típico, no una regla dogmática.** Con **varias líneas de artículo** o varias
   cuentas de gasto puede haber **más de un débito** de inventario (y más de un crédito): lo que
   define el diseño es que la contrapartida es la cuenta de asignación, no cuántas líneas de
   detalle tenga el asiento. No hay que afirmar que SAP B1 «siempre» muestra exactamente 2 líneas.
4. **La contrapartida no es el gasto.** SAP acredita la asignación (clearing) y la factura del
   broker cierra la asignación contra el proveedor (Dr asignación / Cr proveedor). **Nuestro ERP no
   tiene cuenta de tránsito/clearing ni provisión implementada:** la FCP del gasto ya contabilizó
   **Dr cuenta de gasto / Cr CxP**; el PDE **acredita esa misma cuenta de gasto** para que el gasto
   netee a cero y el costo quede en Inventario/COGS (sin doble gasto).

| Pregunta | SAP B1 (inventario perpetuo) | Nuestro ERP (PDE, T1204–T1210) |
|---|---|---|
| Asiento típico al aplicar el documento | **Dr cuenta de Inventario / Cr cuenta de asignación de landed costs** (*clearing*) | **Dr Inventario + Dr COGS / Cr cuenta de gasto ya contabilizada** |
| ¿Parte Inventario vs COGS? | **No** en el documento de Landed Costs: capitaliza todo al costo del artículo | **Sí**, al aplicar, según unidades en stock vs ya vendidas (y por **lote/serie** si hay traza desde T1210) |
| Contrapartida | Cuenta de asignación (pasivo de *clearing*); la factura del broker la limpia (Dr asignación / Cr proveedor) | La cuenta de gasto que la FCP de gasto debitó (Dr gasto / Cr CxP); el PDE la acredita |
| Si ya se vendió o consumió parte | El documento no reescribe el COGS ya emitido: **Inventory Revaluation** para el remanente/costos ya emitidos; con stock 0 el landed cost no se considera en el precio | La parte vendida va a **Dr COGS** en el mismo asiento (la 3.ª línea); el resto a Inventario |
| Inventario no perpetuo | **No genera asiento** al añadir el landed cost | No hay distinción: el PDE contabiliza si la contabilidad está activa |
| Varias líneas de artículo / cuentas | Puede haber más de un débito de inventario o crédito de asignación (no es dogmáticamente «2») | Un Dr Inventario y un Dr COGS por grupo (se fusionan por cuenta+ejes); un Cr por cuenta de gasto |
| Cuenta de tránsito/provisión | **Sí:** cuenta de asignación (*clearing*) | **Clearing implementado en T1212** (opcional por tipo de gasto, §7.e); **provisión estimada implementada en T1216** (`accrualAccountId` LIABILITY opt-in por tipo, §7.i; al cerrar T1212 no estaba) |
| Efecto en el costo | Costo promedio (MA) o capa FIFO; Inventory Revaluation para ajustes posteriores | `Stock.avgCost` del almacén + **por lote** (`StockBatch.avgCost`) o **por serie** (`SerialNumber.purchaseCost`) si hay traza |
| Norma contable | SAP B1 no *es* NIC 2/IAS 2: es un software; su diseño busca capitalizar el costo de adquisición | NIC 2 / IAS 2: capitalizar los costos de adquisición y reconocerlos en resultado (COGS) al vender |

**Lectura NIC 2 / IAS 2: misma norma, dos circuitos.** NIC 2 / IAS 2 define el costo de
adquisición de los inventarios (precio de compra, aranceles y otros impuestos no recuperables,
transporte, manipulación, seguros y otros costos directamente atribuibles) y su reconocimiento
como gasto (COGS) **cuando se venden**. Ninguno de los dos sistemas *es* la norma. La diferencia es
de **diseño/circuito**: nuestro split al aplicar es **más fiel al devengo cuando ya se vendió**
—no deja en el activo costo de unidades vendidas ni subestima el resultado—; SAP B1 lo resuelve
capitalizando al inventario y, para lo ya vendido, con **Inventory Revaluation**. En el caso
limpio (aplicar con la mercadería en stock) ambos capitalizan todo y muestran **2 líneas** con la
misma economía.

**Recomendación operativa (para ver 2 líneas):** aplique el PDE con la mercadería **en el almacén
transitorio, antes de venderla o traspasarla**: `onHand = qtyRecibida` → todo va a Inventario →
**Dr Inventario / Cr gasto (2 líneas)**. Si ya se vendió parte, **no force 2 líneas**: la 3.ª línea
Dr COGS es la correcta (lo vendido no se capitaliza a inventario). En el circuito de tránsito E2E:
10 u en el transitorio, PDE 200 → 10 u @ 120 y asiento **200/200 de 2 líneas**; Playwright FCP
directa 261/261, 2 líneas.

**Fuentes SAP (consultadas):**

- [SAP Learning — Managing Landed Costs During the Import Process](https://learning.sap.com/courses/discovering-sap-business-one-web-client-logistics/managing-landed-costs-during-the-import-process_a7dd5cce-1de6-4715-9a8d-130fbdf06248):
  «Effect in Accounting» (el total de landed costs se **debita a la cuenta de inventario** y se
  **acredita a una cuenta de asignación de landed costs**; «in a non-perpetual inventory company,
  no journal entry is created when adding the landed cost») y «Define Customs Groups – Account
  setup» (la asignación se limpia con la factura del broker; su saldo = landed costs contabilizados
  pero no facturados).
- [SAP Help — Defining G/L Accounts for Landed Costs (Perpetual Inventory Companies)](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/ac8d58a730724fefb7d26fa1f79da34a.html):
  la cuenta de asignación es solo para empresas con inventario perpetuo; contabilizar el documento
  de landed costs crea automáticamente un asiento.
- [SAP Help — Landed Costs - Setup](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/4507dde4cc1a2462e10000000a1553f7.html):
  cuenta de asignación por gasto; se limpia con la factura del broker.
- [SAP Help — Calculating Landed Costs for Imported Goods](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/44f8c616445241aae10000000a114a6b.html):
  los costos se distribuyen entre los artículos y se suman al costo del artículo.
- [SAP Help — How to Set Up and Manage a Nonperpetual Inventory System (PDF)](https://help.sap.com/doc/6cd92fc50750468b905af134f1141fdf/10.0/en-US/How_to_Set_Up_and_Manage_a_Nonperpetual_Inventory_System.pdf):
  sin asiento al añadir el landed cost; el landed cost se refleja en la valorización del inventario.
- [SAP Help — How to Set Up and Manage a Perpetual Inventory System (PDF)](https://help.sap.com/doc/b23e727e45434829a926e6ab06d4b69e/10.0/en-US/How_to_Set_Up_and_Manage_a_Perpetual_Inventory_System.pdf):
  inventario perpetuo, costo promedio/FIFO e **Inventory Revaluation** para ajustes posteriores.
- **NIC 2 / IAS 2** («Inventarios»): costo de adquisición → inventario; reconocimiento como gasto
  (COGS) al vender.

#### 7.c.4 F3.3 (T1210) — cómo se reparte el PDE por lote o por serie

**Qué cambia.** Hasta T1209, `apply` agrupaba por `itemId:warehouseId` y partía el gasto con la
existencia **agregada** del artículo (`Stock.stockPhysical`); si el artículo tenía
`batchCostingEnabled`, `syncBatchCostsOnRevaluation` revalorizaba **todos** los lotes del almacén
en proporción al promedio del artículo, y `SerialNumber.purchaseCost` no se tocaba. **T1210 (F3.3)**
incorpora `planLandedCostTracking` (`backend-erp/src/common/landed-cost-tracking.util.ts`), el
**motor único** que reparte el PDE entre los **lotes** o **series** que realmente originaron el
gasto. Lo consumen `apply`, `cancel` y el **preview** (mismo plan, `tx` de lectura → paridad 1:1
DRAFT ↔ `apply`). **Las cuentas y los ejes del asiento no cambian** (Dr Inventario + Dr COGS / Cr
gasto; proyecto/dims como T1204/T1208); cambia **a qué lote/serie se le asigna cada importe** y
cuánto va a Inventario y a COGS dentro de cada uno. **Sin cuentas, `EntryType`, mapeos ni permisos
nuevos.**

**Reglas del reparto (helper `planLandedCostTracking`):**

1. **Agrupación y trazabilidad:** grupo `itemId:warehouseId` (igual que el `apply`). Un grupo es
   **trazable** solo si **todas** sus líneas de costo lo son y **todos** sus lotes/series se
   resuelven; si una línea o un lote/serie falla, **el grupo entero** cae al **fallback** agregado
   de siempre (`splitInventoryAndCogs(allocated, qtyRecibida, onHand)` +
   `syncBatchCostsOnRevaluation` si `batchCostingEnabled`), **sin** allocations. El motivo queda en
   el plan (`fallbackReason`): sin traza (`TRACKING_NONE`/`NO_TRACKING_DATA`), falta id
   (`MISSING_ID`), cantidad inválida/descuadrada (`INVALID_QUANTITY`/`QUANTITY_MISMATCH`/`SERIAL_QUANTITY_INVALID`),
   serial duplicado (`DUPLICATE_SERIAL`), tipos mezclados (`MIXED_TRACKING_TYPES`), lote o serie
   inexistente/ajeno (`BATCH_NOT_FOUND`/`BATCH_ITEM_MISMATCH`/`SERIAL_NOT_FOUND`/`SERIAL_ITEM_MISMATCH`)
   o serial en estado distinto de `AVAILABLE`/`SOLD` (`SERIAL_STATUS`).
2. **Asignaciones del origen:** `trackingAssignments` es el JSON de la línea de origen
   (`PurchaseReceiptItem` o `PurchaseInvoiceItem`): `[{ batchId?, serialNumberId?, quantity }]`. Si
   viene vacío/ausente se usa el **legado singular** `batchId`/`serialNumberId`. Las asignaciones
   del otro tipo se ignoran. Para **LOT** la suma de cantidades debe igualar la `quantity` de la
   línea (asignaciones al mismo lote se agregan); para **SERIAL** cada asignación vale 1 y el
   número de seriales debe igualar la cantidad.
3. **Prorrateo del importe:** el `allocated` de cada línea se reparte entre sus asignaciones en
   proporción a la cantidad con `prorateMoneyBy` (**mayor residuo**), sin perder céntimos.
4. **LOT (por lote, agregando las líneas del grupo):** `receivedQty` = Σ asignado al lote en el
   PDE; `onHand` = `StockBatch.stockPhysical` actual de `(batchId, warehouseId)`;
   `splitInventoryAndCogs(Σ asignado al lote, receivedQty, onHand)` → `invLot`/`cogsLot` (se
   reparten entre las asignaciones del lote en proporción a su importe, mayor residuo);
   `avgAfter = revalueAverageCost(avgBefore, onHand, invLot)` y se actualiza **solo ese lote** si
   `batchCostingEnabled` y `onHand > 0` (con `onHand = 0` no hay promedio que recalcular:
   `costAfter = costBefore`). Con `batchCostingEnabled = false` **no** se toca `StockBatch.avgCost`
   pero **igual** se reparte Inventario/COGS. Los demás lotes del artículo/almacén **no se tocan**.
5. **SERIAL (por serie):** `AVAILABLE` → todo el importe asignado va a **Inventario**; `SOLD` →
   todo a **COGS**; otro estado (`RETURNED`/`DAMAGED`/`TRANSFERRED`/`ASSEMBLED`) o inexistente →
   **fallback** del grupo. `purchaseCostBefore = SerialNumber.purchaseCost`; base =
   `purchaseCostBefore ?? unitCostBefore`; `purchaseCostAfter = round6(base + asignado)`; se
   actualiza el `purchaseCost` de **todas** las series del PDE (tanto `AVAILABLE` como `SOLD`,
   porque es su costo de adquisición histórico). `costBefore`/`costAfter` de la allocation son el
   `avgCost` del lote o el `purchaseCost` de la serie (pueden ser `null`).
6. **Totales del grupo trazable:** `inventory = Σ allocatedToInventory`, `cogs = Σ
   allocatedToCogs` (no el split agregado); `Stock.avgCost = revalueAverageCost(avgAntes,
   stockFísicoTotal, inventory)`; **no** se llama a `syncBatchCostsOnRevaluation`;
   `LandedCostItem.allocatedToInventory/ToCogs` = Σ de sus allocations; `LandedCostItem.batchId` =
   el lote si la línea repartió en **un único** lote. En **fallback** el grupo aplica la conducta
   agregada anterior y no genera allocations.

**Ejemplo numérico F3.3 (E2E `landed-cost-lot-serial`, caso (a)).** Recepción con **lote A: 4 u** y
**lote B: 6 u**, ambos @ **100 Bs**; **1 u de A ya vendida** antes de aplicar (quedan 3 de A);
PDE con gasto **200 Bs**:

| Lote | Cantidad recibida | En stock al aplicar | Asignado (por cantidad) | Split Inv / COGS | Costo antes → después |
|---|---|---|---|---|---|
| A | 4 u | 3 u (1 vendida) | 80,00 Bs (4/10 × 200) | **Inv 60,00 / COGS 20,00** | 100 → **120** (`(100×3 + 60)/3`) |
| B | 6 u | 6 u | 120,00 Bs (6/10 × 200) | **Inv 120,00 / COGS 0** | 100 → **120** (`(100×6 + 120)/6`) |
| **Total** | **10 u** | **9 u** | **200,00 Bs** | **Inv 180,00 / COGS 20,00** | Stock 9 u @ **120** |

- **Asiento:** Dr Inventario **180** + Dr COGS **20** / Cr gasto **200** (`capitalizedTotal = 180`,
  `cogsTotal = 20`). Sigue teniendo **una** línea Dr Inventario y **una** Dr COGS para el grupo
  (o solo una si todo cayó de un lado); `_groupJournalLines` fusiona por cuenta+ejes. El número de
  líneas del asiento **no** crece con la cantidad de lotes; lo que cambia es el reparto del costo
  dentro de cada lote.
- **Kardex:** para un grupo trazable se crea **un `StockMovement LANDED_COST` (cantidad 0) por
  allocation** —con `batchId` o `serialNumberId`, `unitCost = costAfter`, `landedCostId`,
  `purchaseInvoiceId`/`purchaseReceiptId`— en lugar del movimiento único de grupo; así el kardex
  por lote queda a **120** cada uno. El fallback conserva el movimiento único del grupo.
- **Preview DRAFT:** `POST /journal-entries/preview` con `LANDED_COST` usa el mismo plan (lectura)
  y da paridad 1:1: LOT Dr Inventario 180 + Dr COGS 20 / Cr gasto 200, sin escribir nada; `apply` →
  `posted` coincide. (SERIAL: 2 `AVAILABLE` + 1 `SOLD` → Dr Inv 60 + Dr COGS 30 / Cr gasto 90;
  fallback sin traza: agregado 200/0 y `apply` coincide, sin allocations.)
- **Anulación (caso (a)):** restaura A y B a **100**, `Stock.avgCost` a **100**, kardex inverso
  `LANDED_COST` por allocation y conserva la traza (`trackingAllocations` siguen visibles en el
  PDE anulado).

**Otros casos medidos en el E2E (7/7):**

| Caso | Qué mide | Valores medidos |
|---|---|---|
| (b) Lote viejo **O** 10 u @ 50 en el mismo artículo/almacén | Solo se revalorizan A y B; O **no se toca** (el sync proporcional lo habría llevado a 56,315789) | Tras apply: O 50, A/B 120, `Stock.avgCost` **84,473684** = (75×19 + 180)/19; cancel: O 50, A/B 100, Stock 75 |
| (c) **D8 LOT**: se vende 1 u de A **después** del apply | La anulación reclasifica por la existencia actual | Asiento D8 **Dr Inventario 20 / Cr COGS 20** |
| (d) **SERIAL**: 3 series @ 200, **1 SOLD** antes del PDE; gasto 90 | `purchaseCost` en las 3 = **230**; Inv 60 / COGS 30; asiento; Stock 230; kardex 230 | Cancel: `purchaseCost` **null** (snapshot), Stock 200, inverso |
| (e) **D8 SERIAL**: se vende una serie **después** del apply | Anulación | Asiento D8 **Dr Inventario 30 / Cr COGS 30** |
| (f) **FCP directa con lote** | Mismo reparto por lote desde FCP; kardex colgado de la factura | Lote **110**, Stock 110, kardex `LANDED_COST` con `purchaseInvoiceId` + `batchId`; cancel 100 + inverso |
| (g) **Fallback sin tracking** | Split agregado + `syncBatchCostsOnRevaluation` proporcional; **sin** allocations; kardex único de grupo | 200/0; O toca a **56,666667**; cancel O=50/A/B=100/Stock=75 |

**Anulación con allocations (reglas).** La traza persistida dice qué revertir; **las allocations no
se borran** (son la traza histórica; el `findOne` de un PDE anulado las sigue mostrando):

- **LOT:** por lote, `reverseInv = splitInventoryAndCogs(allocatedLot, recibidoLot,
  onHandNow).inventory` y `reverseCogs = resto`; `StockBatch.avgCost = round6((avgActual × onHandNow
  − reverseInv) / onHandNow)` si `batchCostingEnabled` y `onHandNow > 0` (con clamp ≥ 0).
- **SERIAL:** `AVAILABLE` → `reverseInv = allocated`; `SOLD`/otro → `reverseCogs = allocated`;
  `purchaseCost = costBefore` (snapshot; `null` si era `null`).
- **Grupo:** `Stock.avgCost = (avgActual × onHand − reverseInvGroup) / onHand` (clamp ≥ 0). **D8:**
  `lineDelta = reverseCogsByLine − allocatedToCogs` **por línea** (con las dims de origen) → la
  reversa y la reclasificación usan el builder existente.
- **Kardex:** movimientos inversos `LANDED_COST` cantidad 0 **por allocation** (`unitCost` = el
  `avgCost` restaurado del lote o el `purchaseCost` restaurado de la serie).
- El **fallback** sigue el camino agregado de siempre; los grupos con allocations **no** pasan por
  `syncBatchCostsOnRevaluation`.

**API (`GET /landed-costs/:id`).** `items[].trackingAllocations` es **siempre un array** (`[]` si
el ítem no tiene traza: fallback, sin tracking o PDE anterior a T1210) con `{ id, trackingType:
'LOT'|'SERIAL', batchId, batchCode, serialNumberId, serialNumberCode, quantity, allocatedAmount,
allocatedToInventory, allocatedToCogs, costBefore, costAfter }` (números o `string|null`;
`costBefore`/`costAfter` = `avgCost` del lote o `purchaseCost` de la serie, `null` posible). El
`findAll` no cambia. `LandedCostItem.batchId` se publica si la línea repartió en un único lote.
**Tabla nueva** `LandedCostTrackingAllocation` (migración aditiva
`20261221010000_t1210_f3_3_landed_cost_tracking_allocations`; `landedCostId`/`landedCostItemId` con
FK cascade; `batchId`/`serialNumberId` **sin FK** a los maestros para que la traza sobreviva; índices
por tenant + PDE/línea/lote/serie y unique `(tenantId, id)`) — **137 migraciones** en `erp_test`.
**Cancel** lee las allocations persistidas; **no** se usa `syncBatchCostsOnRevaluation` en grupos
trazables.

**UI (T1210).** En el PDE guardado, pestaña **Detalle**, sección **«Costeo por lote / serie»**
(`data-testid="pde-tracking-allocations"`, `landed-costs-form.component.html:643-732`): se muestra
solo si hay allocations (`get trackingAllocationRows`, ts `:929`; `hasTrackingAllocations`) y es
**solo lectura**. Columnas: **Ítem / línea**, **Lote / serie** (chip `Lote`/`Serie` + código;
`pde-tracking-kind`, `pde-tracking-code`), **Cantidad**, **Asignado (Bs)**, **Inventario (Bs)**,
**COGS (Bs)** y **Costo antes → después** (`pde-tracking-cost-before`/`-after`, «—» si `null`); una
fila por allocation (`pde-tracking-row`). Sin traza/fallback no hay panel (no se muestra una tabla
vacía). Modelo `LandedCostTrackingAllocation` en `models/landed-cost.model.ts:120-135`. Es
informativo: **no edita** el reparto ni crea documentos.

**Límites y evidencia de F3.3.** Sin traza válida no hay allocations: el grupo cae al reparto
agregado (fallback); no hay backfill de PDE históricos (solo los aplicados desde T1210 generan
traza); la anulación no recalcula devoluciones/NC posteriores; en T1210 no había cuenta de
tránsito/clearing ni provisión (**la de tránsito/clearing se implementó en T1212**, §7.e; **el
informe de saldo de clearing en T1215**, §7.h; la **provisión se implementó en T1216**, §7.i); **G2:** la
**lectura** en el informe F4 quedó implementada en T1211 (§7.d), pero **no hay generación automática
de G2 desde el PDE**. **Evidencia del árbol de trabajo:**
E2E `landed-cost-lot-serial` **7/7** (120,6 s; `be-f33-e2e-lot-serial.log`); regresiones
`purchase-import-invoice-origin`, `landed-costs`, `landed-cost-preview`, `batch-cost-revaluation`,
`batch-serial-flow` = **5 suites / 29 tests PASS** (211,2 s; `be-f33-e2e-regressions.log`); E2E
`landed-cost-preview-tracking` **3/3** (70,0 s; `be-f33-preview-e2e-tracking.log`); unit
`landed-cost-tracking.util.spec.ts` **19/19**, `landed-costs.service.spec.ts` **50/50**, preview
`landed-cost-preview.util.spec.ts` **7/7**, `accounting-engine.service.spec.ts` **11/11** LANDED_COST;
FE Karma focal **172/172 SUCCESS** (165 + 7; `fe-f33-karma-165.log`), `tsc`, eslint, prettier,
`audit:ci` y `ng build` AOT verdes. **Cierre verificado (root):** pre-push backend **421 suites / 5.770 tests PASS** (136,37 s; `root-be-push-t1210-2.log`; `lint:ci` con heap 8192), pre-push FE **Karma 5.640 SUCCESS** y bundle 158,6 / 2.333,6 kB (`root-fe-push-t1210.log`); hashes backend **`380d5f64`** (origin = deploy) y frontend **`f24b7942`** (origin), raíz `948ba8c`; UAT `erp_uat2` migración 137 + smoke de lectura (PDE-1 `trackingAllocations: []`, preview posted `ASI-000010`); on-prem demo **b.30** y TLS **b.31** sanos con migración y conteos idénticos. **Playwright de la UI F3.3: al cierre de T1210 no se corrió** (histórico; la UI se validó con Karma focal 172/172 y build AOT; la lógica/paridad con E2E backend 7/7 + 3/3). **T1211** agrega el spec `erp-frontend/e2e/landed-cost-f33-ui.spec.ts` (**3 casos chromium: LOT, SERIAL y control NONE**) y **corrió**: **4 passed (7,9 min; exit 0; `pw-f33-run1.log`; `auth.setup` + 3 casos; `erp_test` restaurada, huella `e32ebda2004d` en 228 tablas)** (§7.d.7 y `plan-importacion-f3.md` §19.1).
Detalle completo en [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §17–§18 y
`AUDIT.md` **T1210**.

### **7.d LECTURA F4 × G2 (T1211, 2026-12-21) — revalorizaciones del período en el informe «Importación por proyecto»**

> **Respuesta corta.** T1211 agrega al informe F4 la **lectura** de las revalorizaciones G2
> `APPLIED` del período sobre los pares (artículo, almacén) que tocan los PDE del proyecto:
> `revaluationDelta` (resumen, proyecto y artículo), `revaluations[]` (detalle del proyecto) y una
> tarjeta/columna/sección/CSV con su importe con signo. **No es una revalorización ni un asiento**:
> el informe no crea G2, no toca `Stock`/kardex/contabilidad y no cambia `inventoryValue` ni los
> totales del PDE; `revaluationDelta` es **informativa** y **no se suma** a la existencia valorizada.
> **No hay generación automática de G2 desde el PDE** (fuera de T1211). La **cuenta de
> tránsito/clearing** se implementó en **T1212** (§7.e); la **provisión estimada** se implementó en
> su primera versión en **T1216** (§7.i; al cerrar T1211/T1215 seguía pendiente, §7.d.6).

#### 7.d.1 Qué es y qué no es

- **Es** un **enganche de lectura** del informe `GET /reports/purchase-imports-by-project`
  (`reports:view`; pantalla `/reports/purchase-imports`): lee las `StockRevaluation` **`APPLIED`**
  del período (con sus `StockRevaluationItem`) y publica su efecto sobre los pares `(itemId,
  warehouseId)` de los PDE aplicados del proyecto. La G2 se sigue creando y contabilizando en su
  propio módulo (**§9.b**: Dr Inventario / Cr Revalorización o Dr Contrapartida / Cr Inventario); el
  informe **solo la lee**.
- **No es** una revalorización, no genera G2, no genera asientos, no escribe `Stock`, `StockMovement`,
  `StockRevaluation` ni kardex, y **no cambia la contabilidad**.
- **No cambia** el endpoint, los filtros, el permiso, ni los totales existentes (`expenseTotalBase`,
  `capitalizedTotal`, `cogsTotal`, `landedInInventory`, `inventoryValue`). **Sin migración, sin
  cambio de schema y sin cuentas, `EntryType`, mapeos ni permisos nuevos.**
- **No es** generación automática de G2 desde el PDE (no existe) ni una conciliación histórica
  completa: es el efecto de las G2 `APPLIED` **del período filtrado**.

#### 7.d.2 Definiciones y cálculo

| Concepto | Fórmula / origen | Límite |
|---|---|---|
| `summary.revaluationDelta` | Σ `deltaValue` (con signo, moneda base, centavos) de las G2 `APPLIED` del período/sucursal, **por par único** `(itemId, warehouseId)` (dedupe, igual que `inventoryValue`) | puede ser negativo; no es Σ de proyectos si hay pares compartidos |
| `projects[].revaluationDelta` | Σ `items[].revaluationDelta` del proyecto = Σ `deltaValue` de las filas G2 que tocan sus pares | un par compartido se repite en cada proyecto que lo toca |
| `projects[].items[].revaluationDelta` | Σ `deltaValue` de la G2 del par en el proyecto (`0` si no hay) | — |
| `projects[].revaluations[]` | filas `PurchaseImportRevaluationRow` de las G2 `APPLIED` del período que tocan pares del proyecto; orden `date asc, code asc, lineNum asc, id asc` | `[]` si no hay; no publica `postingDate` ni `status` |

**Fila G2 (`PurchaseImportRevaluationRow`)**: `stockRevaluationId`, `code`, `date` (`AAAA-MM-DD` del
tenant, de `StockRevaluation.date`), `reason`, `itemId`, `itemCode`, `itemName`, `warehouseId`,
`warehouseCode`, `warehouseName`, `quantityOnHand` (existencia del par al revaluar), `deltaValue`
(con signo, centavos).

**Filtros:** `from`/`to` (días tenant, inclusivos) se aplican también a `StockRevaluation.date` —el
mismo rango anclado a la zona del tenant que los PDE—; `branchId` se aplica también a
`StockRevaluation.branchId` (sin filtro, entran todas las sucursales); `projectId` **no** filtra G2
(G2 no tiene proyecto: la atribución es por par). **Solo `APPLIED`**: las `CANCELLED` quedan
excluidas (no suman ni aparecen en el JSON).

**No aditividad (clave).** `revaluationDelta` **no se suma** a `inventoryValue`, que sigue siendo
`Stock.stockPhysical × Stock.avgCost` **actual** y ya refleja las revalorizaciones en `avgCost`
(todas las aplicadas hasta hoy, también las de fuera del rango). Por eso
`inventoryValue ≠ inventoryValue_antes + revaluationDelta`. Tampoco se altera `landedInInventory`,
`expenseTotalBase`, `capitalizedTotal` ni `cogsTotal`.

**Atribución por par.** G2 no tiene `projectId` ni línea de PDE: se atribuye por el par `(artículo,
almacén)`. Si dos proyectos comparten par, la misma G2 aparece en **ambas** filas de proyecto (y en
sus `revaluationDelta` e `items[].revaluationDelta`); el `summary` cuenta el par **una sola vez**.

#### 7.d.3 Contrato, consulta y notas

- **Respuesta:** se agregan `summary.revaluationDelta`, `projects[].revaluationDelta`,
  `projects[].revaluations[]`, `projects[].items[].revaluationDelta`; **`notes` pasa a 6**: la 4.ª
  ya no dice «No incluye enganche con G2» (queda «importes en moneda base y `expenseTotalBase =
  capitalizedTotal + cogsTotal`») y la **6.ª** define: G2 `APPLIED` del período/sucursal, `CANCELLED`
  excluidas, atribución por par, solapamiento y dedupe del resumen, `inventoryValue` ya las refleja,
  `revaluationDelta` es informativa y no se suma ni modifica `landedInInventory`, `expenseTotalBase`,
  `capitalizedTotal` ni `cogsTotal`.
- **Consulta:** una `stockRevaluationItem.findMany` con `tenantId`, `OR` de los pares únicos y
  `stockRevaluation: { tenantId, status: APPLIED, date: rango (si from/to), branchId (si el filtro
  viene) }`, `select` acotado, `orderBy` y reordenamiento en memoria con `date asc, code asc,
  lineNum asc, id asc`; **sin N+1**; si no hay pares no se consulta; **sin `take`** (la cota es el
  conjunto de pares y el filtro; declarado `// collection-caps-ok:` en el servicio).
- **Qué NO publica:** `postingDate`/`status` por fila; no hay `revaluations[]` en `summary`; no hay
  filtro de G2 por `projectId`.

#### 7.d.4 UI y CSV

- **Tarjeta «Revalorizaciones G2 (período)»** (`data-testid="purchase-import-g2-card"`) con importe
  **con signo** (`+1.250,50`, `-80,00`, `0,00`) y pista «Informativa · no se suma a la existencia
  valorizada».
- **Columna «Revaloriz. G2 (Bs)»** en la tabla de proyectos y en la de artículos (celdas
  `data-testid="purchase-import-item-g2"`).
- **Sección «Revalorizaciones G2 del período»** en el detalle del proyecto (`purchase-import-g2-title`,
  `purchase-import-g2-table`; columnas Código G2, Fecha, Motivo, Artículo —nombre + código—,
  Almacén, Cantidad, Ajuste (Bs); filas `purchase-import-g2-row`; estado vacío
  `purchase-import-g2-empty` («Sin revalorizaciones G2 en el período para los pares del proyecto»);
  pie `purchase-import-g2-total` solo si hay filas).
- **Notas:** la pantalla renderiza las 6 del backend (no hardcodea las viejas).
- **CSV:** `Revalorización G2 (Bs)` en resumen (filas + TOTAL), proyectos y artículos; sección
  «Revalorizaciones G2 del período» del proyecto seleccionado (Código G2, Fecha, Motivo, Artículo,
  Código artículo, Almacén, Cantidad, Revalorización G2 (Bs)); tercera línea de advertencia
  («La revalorización G2 es informativa: no se suma a la existencia valorizada ni modifica landed en
  existencia, y puede solaparse entre proyectos.»). El **signo** se ve en la tarjeta/columnas/sección;
  en el CSV los importes van como números crudos (el signo negativo es el del número).
- **No hay Playwright específico de G2.** La lectura G2 se valida por unit/E2E backend y Karma FE; el
  Playwright nuevo de T1211 es el de **F3.3** (§7.d.7).

#### 7.d.5 Ejemplo numérico (E2E `purchase-import-report-g2.e2e-spec.ts`)

Dos PDE `APPLIED` sobre el **mismo par**: proyecto A (10 u @100 + flete 100 → 10 u @110) y proyecto B
(5 u @100 + flete 50 → 15 u @110). Antes de las G2: gastos 150, capitalizado 150, COGS 0, landed
150, **`inventoryValue` 1.650** (15 × 110), `revaluationDelta` 0.

| Movimiento | Efecto | En el informe de hoy (sucursal principal) |
|---|---|---|
| G2 aumento PRICE 130 | +300 (15 u × (130 − 110)); stock 15 @130 = 1.950 | **suma** (+300) |
| G2 disminución TOTAL 1.800 | −150 (1.800 − 1.950); stock 15 @120 | **suma** (−150) |
| G2 aumento PRICE 140 y **anulada** (`CANCELLED`) | +300 revertido | **fuera** |
| G2 de **ayer** PRICE 125 | +75; deja el `avgCost` actual en 125 (valor 1.875) | **fuera** del rango de hoy; sí en `inventoryValue` |
| G2 de **otra sucursal** (hoy, mismo par) | +50 | fuera al filtrar `branchId`; entra (200) sin filtro |
| G2 de **otro par** (hoy) | +999,99 | **fuera** (ningún PDE toca ese par) |

Resultado (hoy + sucursal principal): **`summary.revaluationDelta` 150** (+300 −150);
**`inventoryValue` 1.875** (15 × 125) —**no** 1.650 + 150: incluye la G2 de ayer y no se le suma el
delta—; proyectos A y B publican **150** cada uno y las mismas 2 filas (`date asc, code asc`), con
Σ de filas de proyecto = 300 (par repetido); `items[].revaluationDelta` = 150; `notes` = 6. Rango
ayer..hoy → 225; sin filtro de sucursal → 200; `projectId` no filtra G2 (proyecto B sigue en 150);
`inventoryValue` siempre 1.875. Sin G2: ceros, `[]` y totales intactos.

**Lectura práctica:** `revaluationDelta` responde «¿cuánto revalorizaron las G2 aplicadas en el
período a los pares de este proyecto?»; **no** es «cuánto vale hoy la existencia» ni «cuánto hay que
sumar a la existencia valorizada».

#### 7.d.6 Decisión contable: clearing implementado en T1212; provisión estimada implementada en T1216

**T1212 (2026-12-21) implementa la cuenta de tránsito/clearing** por tipo de gasto (modelo SAP B1):
la FCP del gasto de servicio debita el clearing y el PDE lo acredita al capitalizar; detalle,
asientos, ejemplo, best practices y límites en **§7.e**. Al cerrar T1212 la **provisión estimada**
seguía **no implementada** (decisión contable pendiente del usuario, no un bug ni un olvido):
exigiría **capturar una estimación** al recibir o devengar (Dr Inventario / Cr provisión) y luego
**ajustar contra la factura real / PDE**. **T1216 (2026-12-21, §7.i) la implementa en su primera
versión aprobada**: captura en la recepción (FRC), devengo atómico (PDE estimado `isEstimate=true`
`APPLIED`; Dr Inventario/COGS · Cr Provisión), PDE final que anula el estimado y aplica el real
(`estimateId`), anulación manual y reporte de provisiones. **Sin `varianceAccountId`**: la
diferencia real−estimado se resuelve vía Inventario/COGS (no hay cuenta de resultado de variación).

**El circuito sin clearing** (capitalizar el gasto real al aplicar el PDE, con split Inventario/COGS
y costeo por lote/serie desde T1210; explicación 3 vs 2 líneas de §7.c) es **válido y consistente**
con NIC 2/IAS 2, y **sigue siendo el comportamiento por defecto** (`clearingAccountId = null`). El
**almacén transitorio** de T1209 es operativo (un almacén), no una cuenta. **Con clearing**, el
circuito se alinea con SAP B1 / Dynamics 365: la FCP debita clearing, el PDE lo acredita, el
clearing queda en cero y el gasto no pasa por resultado (se capitaliza o va a COGS).

**Tres piezas distintas que no hay que confundir:** **G2** = revalorización de inventario (módulo
propio, §9.b; aquí solo se **lee**); **clearing** = cuenta de asignación de landed costs
(**implementada en T1212**, §7.e); **provisión** = estimación de costo pendiente (**implementada
en T1216**, §7.i; cuenta de pasivo `accrualAccountId` por tipo). **G2 tras T1211:** la lectura en
F4 sí está; la **generación automática de G2 desde el PDE** no (fuera de T1211).

**Siguiente paso (fuera de T1212):** modelar la **provisión estimada / devengo y variación**
(`accrualAccountId` + `varianceAccountId` por tipo, estimado al recibo, ajuste contra el real y, si
se pide, G2 automática cuando el real cambie tras la venta). **T1213** resolvió los huecos
**E1/E2** (apertura/cierre paramétricos) y **E4** (catálogo/cobertura), ver **§7.f**; **T1214**
resolvió **E3/E9** (validación de cuentas de maestros y asientos), ver **§7.g**; siguen
pendientes **E6–E8**, **E10–E17** (incluido **E17/C7**, reporte de saldo de clearing) y la
provisión, en
[`guia-parametrizacion-cuentas.md`](guia-parametrizacion-cuentas.md) **§10**.
**T1215** cierra **E6–E8, E10–E16** y el **reporte de saldo de clearing (C7/E17)** (ver **§7.h**).
**T1216** implementa la **provisión estimada** en su primera versión aprobada (**§7.i**; plan
[`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10**): el
diseño propuesto de T1215 quedó en §9 del plan como registro histórico.
Plan de T1213: [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md).

#### 7.d.7 Evidencia, Playwright F3.3, hashes y pendientes

- **Unit backend** `purchase-import-report.service.spec.ts`: **28/28 PASS** (23 previos + 5 G2;
  4,962 s; `be-f4g2-unit-final.log`).
- **E2E backend** `test/purchase-import-report-g2.e2e-spec.ts` **2/2 PASS** (suite 42,805 s; jest
  44,232 s; `be-f4g2-e2e-g2-final.log`); regresión `purchase-import-report.e2e-spec.ts` **4/4 PASS**
  (suite 47,671 s; jest 49,545 s; `be-f4g2-e2e-regresion-final.log`); `nest build` OK,
  `typecheck:all` 0 y `lint:ci` 0/0 (158 s; `be-f4g2-build.log`, `be-f4g2-typecheck-final.log`,
  `be-f4g2-lint-ci.log`).
- **FE** Karma focal **21/21 SUCCESS** (14 previos del componente + 3 del servicio + 4 nuevos;
  `%TEMP%\fe-f4g2-karma-focal.log`); `tsc` app/spec 0, `eslint` 0, prettier OK, `audit:ci` verde y
  `ng build` AOT OK (61,851 s; `%TEMP%\fe-f4g2-ng-build.log`) (`%TEMP%\fe-f4g2-*`).
- **Playwright F3.3 (T1211):** spec nuevo `erp-frontend/e2e/landed-cost-f33-ui.spec.ts` con 3 casos
  chromium en la pestaña **Detalle** —LOT (A 4 u/B 6 u @100, 1 u de A vendida; gasto 200 → A 3 u
  @120 Inv 60/COGS 20 y B 6 u @120 Inv 120; asiento 180/20/200; borrador sin panel; aplicado con 2
  filas `LOT` y costo 100→120), SERIAL (3 series @200 con S3 vendida; gasto 90 → `purchaseCost` 230;
  Inv 60/COGS 30; 3 filas `SERIAL`, costo —→230) y control negativo NONE (2 u @50, gasto 20;
  `trackingAllocations=[]`; sin panel ni encabezado «Costeo por lote / serie»; asiento Dr Inv 20 / Cr
  gasto 20)—; `data-testid` `pde-tracking-allocations`/`-row`/`-kind`/`-code`/`-cost-before`/`-after`
  y contraste con `GET /landed-costs/:id`. **Resultado (`pw-f33-run1.log`): 4 passed (7,9 min; exit 0)**
  — `auth.setup` + 3 casos; frío 06:10:26→06:18:21 (7m55s); `erp_test` restaurada con huella
  `e32ebda2004d` en 228 tablas; proyecto `IMP-F33-MXX4EXU44Z3`: LOT `ART-00105` (asiento `ASI-000028`
  180/20/200), SERIAL `ART-00106` (`ASI-000025` 60/30/90), NONE `ART-00107` (`ASI-000027` 20/20).
  Detalle en `plan-importacion-f3.md` §19.1.
- **Cierre verificado (root):** pre-push BE **421 suites / 5.775 tests PASS** (141,11 s; `root-be-push-t1211.log`), pre-push FE **Karma 5.644 SUCCESS** y bundle **158,6 / 2.334,5 kB** (`root-fe-push-t1211.log`); UAT `erp_uat2` sin migración nueva + smoke de lectura (el informe publica `summary.revaluationDelta=0`, `revaluations=[]`, `items[].revaluationDelta=0` y `notes` = 6; totales PDE intactos); on-prem demo **b.32** / TLS **b.33** sanos con conteos idénticos; `ci:local` **13 pasos en verde**. **Hashes:** backend **`47fb44a5`** (impl. `94019f10`; origin = deploy) · frontend **`2fbcbef5`** (impl. `fcf7af29`; origin) · raíz `c9e19e4`.
- **Gates de documentación (raíz):** `npm run audit:encoding:check` **VERDE** (0 hallazgos sin
  declarar, 0 huérfanas; 4287 ficheros); `npm run audit:agents-figures` **VERDE — 30/30 figuras**
  (`docs-t1211-agents-figures.log`; `date-class-apariciones` **1739 → 1746**, ambiguos 1504;
  `collection-caps` en 0 tras el `// collection-caps-ok:` pegado al `findMany` de G2); `git diff
  --check` verde en raíz, `backend-erp` y `erp-frontend`. Actualizados `AGENTS.md` y
  `scripts/audit-agents-figures.declarations.json`.
- **Detalle completo:** [`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md)
  **§9**; [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) **§19**;
  [`plan-g1-precio-entrega.md`](../plans/plan-g1-precio-entrega.md) **§13.11**;
  [`07-compras.md`](../user-manual/07-compras.md) §10.3; `AUDIT.md` **T1211**; CHANGELOG backend
  **#120**; CHANGELOG frontend **#135**.

### **7.e T1212 — CUENTA DE TRÁNSITO/CLEARING DE GASTOS DE IMPORTACIÓN (2026-12-21)**

> **Respuesta corta.** T1212 hace **configurable, por tipo de gasto de importación y de forma
> opt-in**, una **cuenta de tránsito/clearing** (`LandedCostType.clearingAccountId`, modelo **SAP B1
> *Landed Costs Allocation Account*** y **Dynamics 365 *Clearing account per cost type***). Si el
> tipo ACTIVO la tiene configurada y la línea es de **servicio**: la **FCP/FRC del gasto debita
> clearing** (no la cuenta de gasto); el **PDE acredita clearing** al capitalizar (Dr Inventario +
> Dr COGS / Cr clearing); la **NC de servicio** también usa clearing. El clearing queda
> en **cero** al aplicar y el costo de importación **no pasa por resultado**. **Sin
> `clearingAccountId` (`null`, default) no cambia nada**: FCP Dr gasto · PDE Cr gasto. La **provisión
> estimada** (devengo/variación) **sigue no implementada** (§7.d.6): T1212 elige primero el
> clearing. La **generación automática de G2 desde el PDE** sigue fuera de alcance.

#### 7.e.1 Decisión, alcance y migración

- **Decisión:** el usuario pidió parametrización contable flexible para «todos los asientos»; T1212
  elige el **clearing por tipo de gasto** como primer paso (paridad SAP B1/D365), **sin** provisión
  estimada. El circuito sin clearing sigue siendo válido y por defecto.
- **Schema/migración aditiva** `20261221100000_t1212_landed_cost_clearing_account`:
  `LandedCostType.clearingAccountId Int?` + relación `clearingAccount Account?` (`ON DELETE SET
  NULL`, `ON UPDATE CASCADE`) + inversa `Account.landedCostTypeClearingAccounts` + índice
  `(tenantId, clearingAccountId)`. SQL **idempotente** (`ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF
  NOT EXISTS`, guarda `pg_constraint` para la FK). **Sin default, sin seed, sin backfill**: los tipos
  existentes nacen `null` (opt-in). **1 migración nueva** registrada en `erp_test` por `test:e2e:prepare`; total esperado **138** (137 + 1), a verificar por el root al cierre.
- **Sin cuentas, `EntryType`, mapeos ni permisos nuevos**: el clearing **no** es un `EntryType` ni
  una fila de `AccountMapping`; es una cuenta configurada en el maestro del tipo de gasto que
  **sustituye** a la cuenta de gasto en la línea. `AccountingEngine`/`Persist` no cambian.
- **Naturaleza y validaciones (C3):** la cuenta de tránsito debe ser **ASSET o LIABILITY**
  (`LANDED_COST_CLEARING_ACCOUNT_TYPES`, `accounting-account-types.ts`), existir en el tenant, estar
  activa, no bloqueada y ser de **detalle**, y ser **distinta** de `accountId`; la cuenta de **gasto**
  del tipo debe ser **EXPENSE o COST** (`LANDED_COST_EXPENSE_ACCOUNT_TYPES`, también en la
  importación CSV). Al contabilizar se revalida (activa/hoja/naturaleza) y que **admita la moneda del
  documento**; si no, **400 accionable**, no cae en silencio a la cuenta de gasto.

#### 7.e.2 Modelo contable: quién debita y quién acredita

**Regla de ruteo (un solo motor, `src/common/landed-cost-clearing.util.ts`).** El débito de la FCP
de una línea de **servicio** (no inventariable) cuya cuenta resuelta —capturada compatible o
determinada por el artículo/mapeo— es la **cuenta de gasto** de un tipo **ACTIVE** con clearing se
dirige a **esa cuenta de tránsito**. La **mercadería** (línea inventariable: Inventario, GRIR,
ALLOCATION) **nunca** se rutea. El importe, el IVA, la CxP, el descuento, las retenciones y las
diferencias de cambio **no** cambian: solo la cuenta del débito principal.

| Documento / línea | Débito | Crédito | Notas |
|---|---|---|---|
| **FCP directa o FRC** de servicio (cuenta de gasto = la del tipo con clearing) | **clearing** (importe neto de la línea) + IVA crédito / retenciones / descuento como siempre | CxP; retenciones; descuento cabecera; FX | Sustituye a **Dr gasto**; el asiento sigue cuadrado. También aplica al **borrador** (mismo builder) |
| **PDE** (recepción o FCP directa) al aplicar | **Inventario** (lo que queda en stock) + **COGS** (lo ya vendido), por la jerarquía del artículo/almacén; **F3.3** por lote/serie intacto | **clearing** (la cuenta realmente debitada por la FCP) | Sigue con **2 o 3 líneas**; solo cambia la contrapartida de gasto a clearing. D8/anulación: reversa + reclasificación Inventario↔COGS como siempre |
| **NC de compra** de línea de servicio (sin retorno de stock) | CxP / anticipo / retención reversa, como siempre | **clearing**; IVA crédito; descuento | Si la línea de la FCP no capturó `acctCode` (servicio con `itemId` resuelto por su maestro), la NC **espeja el débito POSTED** de la línea de la factura de origen (**C1**). Con retorno de stock no se rutea (es mercadería) |
| **Devolución de compra** | CxP / descuento (rama financiera), como siempre | **No rutea en la práctica**: el servicio fija `financialReversal=false` (devolución logística GRIR/INVENTARIO; la reversa financiera es la **NC**). La rama financiera del builder (no usada por el servicio) acredita **clearing** si la cuenta de la línea (`acctCode`) o de determinación (`PURCHASE_RETURN`) es la del tipo | Sin `acctCode` capturado en la FCP esa rama no tiene fallback por asiento POSTED: **límite declarado** (ver §7.e.8) |
| **Nota de Débito de compra** (sin líneas) | `PURCHASES` (mapeo del documento) | CxP | **No rutea**: no tiene líneas ni tipo de gasto. **Límite declarado** |
| **Mercadería** / línea inventariable | Inventario / GRIR / ALLOCATION | — | **No se rutea** aunque la cuenta coincida |

**Histórico y cambios de configuración (C2).** El PDE y la NC leen la **cuenta realmente debitada
por el asiento POSTED de la FCP** de la línea trazada (`purchaseInvoiceItemId` →
`loadPostedPurchaseLineDebits`), no la configuración actual del tipo:

- **FCP histórica** que debitó **gasto** (posteada antes de configurar el clearing) → su PDE
  acredita **gasto**; no se rompen PDE históricos.
- **Tipo inactivo** o **clearing cambiado/quitado** después de postear la FCP → el PDE/NC igual
  espejan el **débito real** (clearing): el tránsito queda en cero. El conjunto de cuentas de
  tránsito reconocidas incluye tipos **INACTIVE**; el ruteo de líneas nuevas solo usa **ACTIVE**.
- **Ambigüedad** (dos tipos activos con la misma cuenta de gasto y clearing distinto, solo posible
  por CSV/legado): el helper **no elige a ciegas**; no rutea y se conserva el comportamiento actual.

**Preview, aplicar y anular.** El **asiento preliminar del PDE** en `DRAFT`/`APPLIED`/`CANCELLED`
usa `expense.accountId` (ya resuelto a clearing en create/update si la FCP lo debitó) y comparte la
ruta del asiento real: **preview = apply**. La **reversa espeja** la cuenta: al anular el PDE
(`REVERSAL` + `CANCELLED`) se debita clearing y se acredita Inventario/COGS (con la reclasificación
D8 si cambió la partición); al anular la FCP se acredita clearing y se debita CxP. **Anular una FCP
o una NC con PDE aplicado sigue bloqueado** por las guardas de estado: primero se anula el PDE.
Anular el PDE devuelve el clearing al estado posterior a la FCP (neto = gasto facturado aún no
capitalizado).

**Reporte F4 «Importación por proyecto».** Para las líneas con clearing,
`expenses[].accountId/accountCode/accountName` publica la cuenta **realmente acreditada** (clearing)
y `project-expenses` la marca con `accountSource: 'JOURNAL'`; es esperado y **no cambia el
contrato** ni los importes (`expenseTotalBase`, `capitalizedTotal`, `cogsTotal`,
`landedInInventory`, `inventoryValue`).

#### 7.e.3 Ejemplo numérico (caso E2E `landed-cost-clearing.e2e-spec.ts`)

**Caso FCP → PDE → anular** (primer caso del E2E; datos propios, proyecto
`IMP-CLR-*`). Tipo `T1212-FLETE` «Flete internacional» con cuenta de gasto `6.1.2.01.011` y cuenta
de tránsito `1.1.3.02.001` «Mercaderías en Tránsito». FCP de **gasto** (línea de servicio, sin
artículo) por un **neto de 100** del proyecto, confirmada:

| Asiento de la FCP | Debe | Haber |
|---|---|---|
| Cuenta de tránsito `1.1.3.02.001` (clearing) | 100,00 | — |
| Cuenta de gasto `6.1.2.01.011` | — (no se mueve) | — |
| Cuentas por Pagar (total facturado) | — | total de la factura |

El asiento cuadra (`Σ debe = Σ haber`). `GET /landed-costs/project-expenses` (`from-invoice`) publica
la línea con `accountId` = clearing y **`accountSource: 'JOURNAL'`** (no la cuenta capturada).

**PDE en borrador.** Se envía el PDE con la cuenta de gasto en el payload **a propósito**: la
resolución del servidor prioriza el **débito POSTED real** de la FCP → `expenses[0].accountId` =
clearing. El **preview DRAFT** es `simulated`, cuadrado, con **2 líneas**: **Dr Inventario 100 / Cr
clearing 100** (no usa la cuenta de gasto).

**PDE aplicado.** Asiento: **Dr Inventario 100 / Cr clearing 100** (la mercadería está en stock; sin
COGS). El **preview APPLIED** es `posted` con el mismo `entryId` y las mismas líneas → **preview =
apply**. Saldo del clearing: **100 (FCP) − 100 (PDE) = 0**; saldo de la cuenta de gasto: **0**.

**Anulación del PDE.** El original queda `CANCELLED` y la reversa debita clearing; el saldo del
clearing vuelve a **100** (el débito de la FCP, gasto facturado pendiente de capitalizar) y la cuenta
de gasto sigue en **0**.

**NC de compra de la FCP del flete** (segundo caso): **Dr CxP / Cr clearing 100** (la cuenta de
gasto no se mueve, CxP se debita, asiento cuadrado) y el clearing queda en **100 (FCP) − 100 (NC) =
0**. **Control sin clearing** (tercer caso): FCP Dr gasto / PDE Cr gasto, sin movimientos en la
cuenta de tránsito. **Histórico:** FCP posteada antes de configurar el clearing → el PDE acredita
gasto (no el clearing). **Cambio posterior:** FCP que debitó clearing y luego se quita el clearing
del tipo (o se borra el tipo) → el PDE acredita el **débito real** (clearing) y el tránsito queda en
cero.

**Lectura.** Por el gasto de importación **no** queda gasto en resultado: se capitaliza (Inventario)
o va a COGS. El clearing recibe el débito de la FCP y el crédito del PDE y queda en **cero**. Si la
FCP se hubiera anulado (o emitido una NC) antes del PDE, la reversa acredita clearing y el saldo
vuelve a cero.

#### 7.e.4 Configuración, API y UI

| Capa | Qué hay (T1212) |
|---|---|
| **Schema** | `LandedCostType.clearingAccountId Int?`, `clearingAccount Account?` (`SetNull`), índice `(tenantId, clearingAccountId)`, inversa en `Account` |
| **API maestro** (`/landed-cost-types`) | `GET` list/findOne exponen `clearingAccountId` y `clearingAccount {id, code, name} \| null` (mismo patrón que `account`); `POST`/`PATCH` aceptan `clearingAccountId?: number \| null` (**`null` limpia; ausente no toca**). Validaciones **400**: existe/tenant/activa/no bloqueada/de detalle; distinta de `accountId`; naturaleza **ASSET/LIABILITY** del clearing y **EXPENSE/COST** de la cuenta de gasto; dos tipos ACTIVE con la misma cuenta de gasto y clearing distinto (o uno sin clearing) → 400. El CSV **no** transporta clearing: conserva el existente en el upsert; los códigos nuevos nacen `null`; **sí** valida que la cuenta de gasto sea EXPENSE/COST; no revalida la ambigüedad al importar (C6) |
| **Frontend** (`/landed-cost-types`) | Formulario: campo **«Cuenta de tránsito / clearing (opcional)»** (`data-testid="landed-cost-type-clearing-account"`), selector de cuentas, placeholder **«Sin cuenta de tránsito (comportamiento actual)»**, botón «Quitar selección» → `null`; validación cruzada **misma cuenta** (`sameAsExpenseAccount`, bloquea guardar con `[error]` «La cuenta de tránsito/clearing no puede ser la misma que la cuenta de gasto.») y reevaluación al cambiar `accountId`; siempre envía la clave (`number` o `null`). Ayuda (`landed-cost-type-clearing-hint`): «Si definís una cuenta de tránsito/clearing, las facturas de compra del gasto se debitan a esta cuenta y el Precio de Entrega la acredita al aplicar (modelo SAP B1)… Las NC/devoluciones del gasto también usan la cuenta de tránsito.». Listado: columna **«Cuenta de tránsito / clearing»** (`código — nombre` o «—»); banner actualizado |
| **Preview / apply / cancel** | Sin cambios de firma: usan `expense.accountId` persistido; la reversa espeja; D8 sin cambios |
| **Reporte F4 / project-expenses** | `accountId/accountCode/accountName` de la línea = clearing cuando corresponde; `accountSource: 'JOURNAL'`; contrato de importes sin cambios |

#### 7.e.5 Best practices públicas y encaje (SAP B1 / Odoo / NetSuite / Dynamics 365)

**SAP Business One.** Dos cuentas de *allocation* (clearing) + una de gasto: *Landed costs
allocation account* (clearing de gastos no aduaneros entre la A/P invoice de servicio y el documento
de landed costs), *Customs allocation account* (por *Customs Group*) y *Customs expense account*
(gasto cuando no capitaliza). Solo con inventario perpetuo; el documento de landed costs debita
Inventario (y costo si ya vendido) y acredita la *allocation*; la A/P invoice del broker debita la
*allocation* y acredita al proveedor → la allocation queda en cero; su saldo son los landed costs
registrados pero no facturados. Permite **estimados**. Fuentes: [Defining G/L Accounts for Landed
Costs](https://help.sap.com/saphelp_sbo91/helpdata/en/ac/8d58a730724fefb7d26fa1f79da34a/content.htm?no_cache=true),
[Landed Costs – Setup](https://help.sap.com/saphelp_sbo91/helpdata/en/45/07dde4cc1a2462e10000000a1553f7/content.htm?no_cache=true),
[Calculating Landed Costs for Imported Goods](https://help.sap.com/saphelp_sbo91/helpdata/en/44/f8c616445241aae10000000a114a6b/content.htm?no_cache=true),
[SAP Learning — Managing Landed Costs During the Import
Process](https://learning.sap.com/courses/discovering-sap-business-one-web-client-logistics/managing-landed-costs-during-the-import-process_a7dd5cce-1de6-4715-9a8d-130fbdf06248).
**Encaje:** nuestro `clearingAccountId` por `LandedCostType` ≈ *Landed costs allocation account*
por *landed cost code*; el orden es el **inverso** (nosotros: FCP del gasto Dr clearing → PDE Cr
clearing; SAP: landed costs Cr allocation → A/P del broker Dr allocation), con el mismo neto y
saldo de signo opuesto; nuestro saldo deudor = gastos facturados pendientes de capitalizar. Faltan
la allocation separada por *Customs Group* y el flujo de estimados.

**Odoo.** El producto de servicio «Is a Landed Cost» y el documento *Landed Cost* generan un
`account.move`: Dr valoración de inventario (o stock output/COGS para lo vendido) / Cr
`cost_line.account_id` o, por defecto, la *stock input account* (interim) de la categoría; **no**
hay un campo clearing dedicado: la contrapartida sale de la categoría/línea de costo. Solo con
FIFO/AVCO y valoración automática; un landed cost validado no se cancela: se revierte con uno
negativo. Fuentes: [Odoo 18 — Landed
costs](https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/product_management/inventory_valuation/landed_costs.html)
y [código 18.0 `stock_landed_cost.py`](https://github.com/odoo/odoo/blob/18.0/addons/stock_landed_costs/models/stock_landed_cost.py).
**Encaje:** más cercano a SAP/D365; nuestro clearing por tipo está **más desacoplado** de la
categoría del producto que en Odoo; el PDE separa la parte vendida a COGS como Odoo con stock
output.

**NetSuite.** La categoría de landed cost tiene un costo *Estimated* o *Actual*; la cuenta de
gasto de la categoría es una **holding/clearing account**: se **acredita en el recibo** (Dr
Inventory Asset / Cr holding) y se **debe** cuando llega la factura del proveedor; si el real
difiere del estimado se re-valúa (incluido el COGS ya reconocido). Fuentes: [Landed Cost Billed
Separately With a Cost
Estimate](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/article_162021562398.html)
y [Creating Cost
Categories](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_N2201059.html).
**Encaje:** mismo concepto de holding account por categoría; faltan (no T1212) el **estimado al
recibo** y la re-valoración automática del COGS cuando el real cambia.

**Dynamics 365 Supply Chain.** *Cost type codes* con **Debit type/account**, **Credit
type/account**, **Clearing account por cost type** («Specify a separate clearing account per cost
type to help with reconciliation»), *Standard cost variance account*, *Moving average variance
account*, **Charge accrual account** (devengo de estimados al facturar la compra), *Variance
account*, *Charge account* y *ledger adjustments*. Fuente: [Costing parameter values setup —
Dynamics 365](https://learn.microsoft.com/en-us/dynamics365/supply-chain/landed-cost/costing-parameters-setup).
**Encaje:** es el modelo más cercano; nuestro `clearingAccountId` ≈ su *Clearing account*; faltan
**charge accrual** (devengo estimado), **variance account** (estimado vs real) y la separación
estándar/moving-average.

**Síntesis.** Ya hacemos lo que SAP/D365: clearing por tipo opt-in, FCP de servicio → clearing, PDE
→ Inventario/COGS contra clearing, NC de servicio → clearing (la devolución es logística), parte vendida a COGS, clearing a cero
tras aplicar, histórico por el asiento real, preview = apply y anulación ordenada. **Siguiente**
(no T1212): provisión estimada con cuenta de devengo y variación, re-valoración automática/G2 si
el real cambia y reporte de saldo de clearing (C7/E17) — **el informe de clearing se implementó en
T1215 (§7.h)**; la **provisión estimada se implementó en T1216 (§7.i)** —captura en la recepción,
devengo Dr Inventario/COGS · Cr Provisión y PDE final que la reemplaza, sin `varianceAccountId`—;
la G2 automática sigue siendo manual (diseño propuesto en
[`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) §9 y diseño final
en §10).

#### 7.e.6 Matriz de parametrización y auditoría (resumen)

La **matriz completa de fuentes de cuentas** de los asientos automáticos (33 familias: débito,
crédito, fuente y fallback) y los **huecos E1–E17/C1–C7** con su estado están en
[`guia-parametrizacion-cuentas.md`](guia-parametrizacion-cuentas.md) **§9–§10**. En una línea:

- **E1/E2/E4 — resueltos en T1213** (**§7.f**): apertura de inventario y resultado de
  cierre/apertura por `AccountMapping` + fallback legado; catálogo por documento, cobertura
  extendida y tarjeta de cobertura. **E3/E9 — resueltos en T1214** (**§7.g**): validador central en
  maestros de cuentas y asientos (`persistManualJournalEntry` / `journal-entries`). **T1212 no los
  resuelve; T1213 resuelve E1/E2/E4 y T1214 E3/E9.**
- **E5/C3 se corrige** (naturaleza ASSET/LIABILITY del clearing); **C1, C2, C4 y C5 se corrigen**
  en el ámbito del clearing; **C6 y C8 quedan como límites declarados**; **C7/E17 y E6–E16 —
  resueltos en T1215 (§7.h)**: el informe de saldo de clearing, el hardening de E6–E8/E10–E14,
  el retiro de `ICE_EXPENSE` (E15) y la corrección de los dos comentarios de E16.
- **«¿Todos los asientos usan cuentas parametrizables?»** Mayoritariamente sí en los caminos
  principales (socio / artículo / indicador / mapeo / tipo de gasto, desde T1213 la apertura y el
  cierre, desde T1214 las cuentas de maestros y de asientos y desde T1215 el hardening de E6–E8/
  E10–E16 y el informe de clearing, y desde T1216 la cuenta de provisión por tipo, con 400 si
  falta o no es usable); **no es total**: siguen como
  **límites declarados** C6, C8, la ND de compra, la devolución logística, la G2 automática y la
  separación estándar/moving-average; y la **provisión estimada quedó implementada en su primera
  versión en T1216 (§7.i)** con límites declarados (sin variación a P&L, sin plantillas/PO, sin
  FCP directa estimada, sin G2 automática; §7.i.9).
- **C8 — preview de NC en borrador:** `PreviewJournalEntryDraftDto`/`journal-entries.service` no
  transporta `purchaseInvoiceId`; una NC en **borrador** de una línea de servicio con `itemId` y sin
  `acctCode` puede previsualizarse contra `PURCHASE_CREDIT` (gasto) aunque la NC **aplicada** acredite
  clearing (el asiento real sí espeja el débito POSTED). Es un **límite declarado**, no un fallo del
  asiento aplicado.
- **Próximos incrementos (auditoría §6):** T1213 cerró **E1/E2/E4**, T1214 **E3/E9** y T1215
  **C7/E17 + E6–E8/E10–E16**; **T1216 (§7.i)** implementó la **provisión estimada** en su primera
  versión (captura en la recepción, devengo, PDE final, anulación y reporte de provisiones). Queda
  la **evolución**: variación a cuenta de resultado (P&L) —hoy la diferencia va a Inventario/COGS—,
  plantillas/PO/FCP directa estimada, **G2 automática** desde el PDE y separación
  estándar/moving-average; C6/C8 como límites declarados.

#### 7.e.7 Evidencia, pruebas, gates y cierre

- **Backend (árbol de trabajo; logs `%TEMP%\purchase-audit-fase2\be-clearing-*`):** unit **5 suites / 313 tests PASS** (`be-clearing-unit-final.log`): `landed-cost-clearing.util.spec.ts` (22 casos; incluye C5 por `baseLineId`), `purchases.journal-builder.spec.ts` (FCP/NC/devolución), `landed-cost-types.service.spec.ts` (maestro, validaciones, ambigüedad, CSV), `landed-costs.service.spec.ts` (8 casos T1212 de create/from-invoice) y `accounting-engine.service.spec.ts`. **E2E nuevo** `test/landed-cost-clearing.e2e-spec.ts` **8/8 PASS** (suite 116,164 s; `be-clearing-e2e-new-3.log`): contrato del maestro (GET/POST/PATCH/null), validaciones 400 (misma cuenta, inexistente/bloqueada/inactiva/agrupadora/naturaleza), ambigüedad entre tipos ACTIVE, FCP de gasto → Dr clearing · PDE DRAFT/APPLIED → Cr clearing · clearing neto 0 · cuenta de gasto sin movimiento · anular revierte (la reversa debita clearing), NC → Cr clearing, control sin clearing (Dr gasto/Cr gasto), histórico (FCP previa en gasto → PDE en gasto) y cambio posterior (quitar clearing/borrar tipo → el PDE acredita el débito real). **Regresiones E2E en serie:** **7 suites / 38 tests PASS** (508,764 s; `be-clearing-e2e-reg1.log`: `landed-cost-lot-serial` 7/7, `purchase-import-invoice-origin` 4/4, `purchase-import-report` 4/4, `landed-cost-types-csv` 5/5, `purchase-import-report-g2` 2/2, `landed-costs` 11/11, `landed-cost-preview` 5/5), y **3 suites / 30 tests PASS** (219,108 s; `be-clearing-e2e-reg2.log`: `purchase-flow`, `returns-and-credit-notes`, `service-credit-note-purchase`). **Gates BE:** `npm run build` **EXIT 0** (logs `be-clearing-gates-*`); `typecheck:all` **EXIT 0**; `lint:ci` **EXIT 0** y `eslint` focal **EXIT 0** (`be-clearing-gates-lint.log`); `audit:collection-caps` 0 (`produccionSinCota=0`, `visible=0`, `lookup=0`, `agregado=0`), `census:bulk` 282 sitios / 0 movibles, `census:inmemory` 107 → 109 sitios / 0 movibles, `audit:money` 0, `audit:non-null` 1093, `audit:explicit-any` 1, `audit:suppressions` 0 (`conRegla=35`), `audit:spec-clock` 0, `audit:branch-required` 0, `audit:single-engine` 0, `audit:fixtures` 0; `audit:derived-invariants` **VERDE** tras re-anclar `totalAllocated`/`totalExpenses` en `scripts/derived-invariants.declarations.json` (líneas 2053/2051; fichero restaurado a UTF-8, diff de 2 líneas) y re-ejecutado (OK — sin regresiones, diana=82 sinDeclarar=0). `prettier --check` de los 13 TS tocados **EXIT 0** (log `be-clearing-gates-*`; `schema.prisma` no lo formatea prettier)..

- **Frontend (árbol de trabajo de `fe-clearing`; log `%TEMP%\fe-clearing-*`):** Karma focal
  `src/app/pages/landed-cost-types/**/*.spec.ts` **24/24 SUCCESS** (9 nuevos del formulario + 15 del
  listado; `%TEMP%\fe-clearing-karma.log`); `tsc` app/spec **0**, `eslint` 0, `prettier` OK,
  `audit:ci` **exit 0** y `ng build` AOT **exit 0** (`%TEMP%\fe-clearing-*`). `api.d.ts` lo
  regenera el root cuando cierre el backend (sin impacto en compilación: los modelos son a mano).
- **Cierre (root):** pre-push BE **422 suites / 5.837 tests PASS** (197,49 s; `root-be-push-t1212.log`; auditorías + `typecheck:all` + `lint:ci` 0/0 158 s), pre-push FE **Karma 5.654 SUCCESS** y bundle **158,6 / 2.335,2 kB** (techos 163 / 2345; `root-fe-push-t1212-2.log`; el 1.er intento falló por 0,2 kB sobre el techo 2335 y se subió a 2345 con razón en `d4a6fabf`, ver `scripts/audit-bundle-budget.mjs`); UAT `erp_uat2` migración **138** (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura (columna `clearingAccountId` existe; `LandedCostType` 0 filas; API :3000 pid 12944, FE :4200 pid 5332; report `notes=6`, `revaluationDelta=0`, `projects=1`; PDE-1 APPLIED 1 asiento; sin mutar datos); on-prem demo **b.34** (:4300, 332 s; `SaleInvoice=1`; migración 138/138; columna existe; GET tipos con `clearingAccountId:null`; report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.35** (:8443, 106 s; `SaleInvoice=2`; migración 138/138; columna existe) sanos; `ci:local` **13 pasos en verde**; BE `1c543b0f` (origin = deploy), FE `d4a6fabf` (origin). **No se inventan cifras.**
- **Hashes:** backend **`1c543b0f`** (impl. `2d1df213`; origin = deploy) · frontend **`d4a6fabf`** (impl. `2a209926`; origin) · raíz **`9c46e60`**.
- **Detalle completo:** [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) **§20**;
  [`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md) **§10**;
  [`plan-g1-precio-entrega.md`](../plans/plan-g1-precio-entrega.md) **§13.12**;
  [`07-compras.md`](../user-manual/07-compras.md) §9.6; `AUDIT.md` **T1212**; CHANGELOG backend
  **#121**; CHANGELOG frontend **#136**.

#### 7.e.8 Límites declarados de T1212

1. **Sin provisión estimada** (devengo al recibo, variación estimado/real, G2 automática): es el
   siguiente paso, no está implementado (§7.d.6). **Actualizado en T1216:** la provisión estimada
   quedó implementada en su primera versión (§7.i; sin `varianceAccountId` ni G2 automática).
2. **ND de compra** (header-only) **no rutea** a clearing; la **devolución** es logística y **no
   rutea** (el servicio fija `financialReversal=false`; la NC es la reversa Financiera y **sí**
   espeja el débito POSTED); la rama financiera del builder, no usada por el servicio, no tiene
   fallback por asiento POSTED si no hay `acctCode`; **CSV** (C6) no revalida la ambigüedad de
   ruteo; el **preview de NC en borrador** no aplica el fallback por débito POSTED (**C8**, límite
   declarado). El **informe de saldo de clearing** es **T1215 (§7.h)**. La **FCP final nacida de
   FRC** (C5) **sí** se resuelve: hereda el débito POSTED de su línea de FRC (`baseLineId`).
3. **Un clearing por tipo** (no hay *Customs Group* separado como en SAP); **opt-in** (sin
   default/seed); si se configura clearing **después** de postear una FCP, esa FCP histórica sigue
   en gasto y su PDE acredita gasto.
4. **No se reescriben asientos históricos** ni se migran FCP/PDE anteriores; la reversa cae en el
   período original (mecanismo de `reverseJournalEntry`).
5. **E1/E2/E4 — resueltos en T1213** (**§7.f**), **E3/E9 — resueltos en T1214** (**§7.g**) y
   **E6–E8, E10–E17 — resueltos en T1215** (**§7.h**; incluido el informe de saldo de clearing
   E17/C7). La **provisión estimada** se implementó en su primera versión en **T1216 (§7.i)**;
   la matriz §9–§10 de la guía de parametrización refleja el estado.

### **7.f T1213 — APERTURA/CIERRE PARAMÉTRICOS (E1/E2) Y CATÁLOGO/COBERTURA DE MAPEOS (E4) (2026-12-21)**

> **Respuesta corta.** T1213 saca los **últimos códigos fijos** del motor contable —la
> contrapartida de la apertura de inventario (`3.1.4.01.001`) y las cuentas de resultado de la
> apertura/cierre (`3.1.3.02.001/002`)— y los convierte en **5 filas de `AccountMapping`**
> (`OPENING_BALANCE` / `YEAR_CLOSING`) con **fallback legado** por esos mismos códigos y **400
> accionable** si no hay cuenta. Además publica el **catálogo de roles por documento** y una
> **cobertura de parametrización** (documentos + maestros) que la pantalla `/account-mappings`
> muestra en una tarjeta y usa para ofrecer placeholders creables de **todos** los documentos.
> **Sin schema, sin migración, sin cuentas nuevas ni permisos nuevos.** **E3/E9 NO se implementan
> en T1213** (los implementa **T1214**, §7.g, en el mismo cierre); **E6–E8/E10–E17**, la
> **provisión estimada** y el **reporte de saldo de clearing** siguen pendientes. **Actualizado en
> T1215 (§7.h):** E6–E8/E10–E17 se resolvieron en T1215 (informe de clearing incluido); la
> provisión estimada seguía pendiente. **Actualizado en T1216 (§7.i):** la provisión estimada se
> implementó en su primera versión; el informe de clearing ganó la sección de provisiones.

#### 7.f.1 Decisión, alcance y estado

La auditoría T1212 (§6, P1) priorizó: (5) sacar los códigos fijos a parametrización (E1/E2),
(6) validar cuentas de maestros en crudo (E3/E9), (7) cobertura de parametrización (E4),
(8) reporte de saldo de clearing (C7/E17). **T1213 toma 5 y 7**; **T1214 (mismo cierre, §7.g) toma
6**; el 8 sigue pendiente:

| Pieza | Antes (T1212) | Ahora (T1213) | Estado |
|---|---|---|---|
| **E1** apertura de saldos de inventario | `findFirst({ code: '3.1.4.01.001' })`; si falta → **409** genérico | fila `OPENING_BALANCE / INVENTORY_OPENING` (mapeo activo → legado `3.1.4.01.001` → **400 accionable**); sin kardex ni asiento si falla | **RESUELTO** |
| **E2** apertura de ejercicio | `findFirst({ code: '3.1.3.02.001' })`; si falta y resultado ≠ 0, **la pata se omitía en silencio** y luego «no balancea»; pérdida → Dr a la misma Utilidad Acumulada | resultado > 0 → Cr `OPENING_BALANCE / RETAINED_EARNINGS`; < 0 → Dr `OPENING_BALANCE / ACCUMULATED_LOSS` (mapeo o legado `002`) y, si no, **fallback** a `RETAINED_EARNINGS` debitada; 0 → sin pata; sin cuenta → **400 accionable** | **RESUELTO** |
| **E2** cierre de ejercicio | `findMany({ code: { in: ['3.1.3.02.001','3.1.3.02.002'] } })`; error «Genere el plan de cuentas en Parametrización → Contabilidad» | utilidad → Cr `YEAR_CLOSING / RETAINED_EARNINGS` (se exige **siempre**, también con resultado 0); pérdida → Dr `YEAR_CLOSING / ACCUMULATED_LOSS` (solo si resultado < 0); sin cuenta → **400 accionable** con fila, legado y pantalla | **RESUELTO** |
| **E4** catálogo y cobertura | `coverage` solo recorría roles de artículo; la pantalla solo dibujaba placeholders de `STOCK_ENTRY/EXIT/ADJUSTMENT`; 6 documentos inalcanzables sin fila | `GET /account-mappings/document-entry-types` (catálogo derivado de `DEFAULT_MAPPINGS_BO`); `coverage` extendido (`documentos[]`, `maestros[]`, resúmenes, faltantes; `items`/`porRol` intactos); tarjeta **«Cobertura de parametrización»** y placeholders creables en `/account-mappings` | **RESUELTO** |
| **E3/E9** | cuentas de maestros en crudo y `persistManualJournalEntry` sin validar | **no se tocan en T1213**; **T1214** (§7.g, mismo cierre) valida maestros y asientos con el validador central | **RESUELTO EN T1214** |
| **E6–E8/E10–E17** | huecos de validación, rol muerto `ICE_EXPENSE`, sin reporte de saldo de clearing | **no se tocan** por T1213/T1214; **T1215 (§7.h) los resuelve** | **RESUELTO EN T1215** |
| **Provisión estimada** / **reporte de saldo de clearing** | no implementados | **T1215 (§7.h) implementa el informe de clearing**; **T1216 (§7.i) implementa la provisión estimada** en su primera versión | **informe: RESUELTO EN T1215 · provisión: RESUELTO EN T1216 (primera versión; límites §7.i.9)** |

**Datos y cuentas:** `DEFAULT_MAPPINGS_BO` pasa de **91 a 96 filas** (5 nuevas: sección «Apertura
de saldos y cierre de ejercicio»), **20 documentos** (18 + 2: `OPENING_BALANCE`, `YEAR_CLOSING`),
**41 entry types con fila** (38 + 3) y el union `EntryType` de **48 a 51** medida (`INVENTORY_OPENING`,
`RETAINED_EARNINGS`, `ACCUMULATED_LOSS`; la cifra «47 → 50» de la redacción inicial de T1213 era un
error de conteo, corregido en §9 y §7.h; tras T1215 queda en **50**). **No hay cuentas nuevas ni migración**: los cinco códigos
por defecto ya existían en el plan BO; los `EntryType`/`documentType` son strings. **Sin permisos
nuevos.** El spec T243 sigue midiendo **59 pares / 40 entry types usados** por los builders: las 5
filas nuevas se resuelven con `resolveParametricAccount`, no por `resolveAccount`.

#### 7.f.2 Modelo contable: resolución única y asientos

**Roles y filas** (`src/common/accounting-entry-types.ts`, `src/common/accounting-account-types.ts`,
`src/common/account-mappings.util.ts`):

| Documento | Rol | Etiqueta | Default = legado | Uso |
|---|---|---|---|---|
| `OPENING_BALANCE` | `INVENTORY_OPENING` | Saldos iniciales de inventario | `3.1.4.01.001` «Saldos Iniciales» | **Cr** de la apertura de inventario |
| `OPENING_BALANCE` | `RETAINED_EARNINGS` | Utilidad / resultado acumulado | `3.1.3.02.001` «Utilidad Acumulada» | **Cr** si resultado > 0; **fallback Dr** de pérdida |
| `OPENING_BALANCE` | `ACCUMULATED_LOSS` | Pérdida acumulada | `3.1.3.02.002` «Pérdida Acumulada» | **Dr** si resultado < 0 (si se resuelve) |
| `YEAR_CLOSING` | `RETAINED_EARNINGS` | Utilidad / resultado acumulado | `3.1.3.02.001` «Utilidad Acumulada» | **Cr** del cierre; se exige siempre |
| `YEAR_CLOSING` | `ACCUMULATED_LOSS` | Pérdida acumulada | `3.1.3.02.002` «Pérdida Acumulada» | **Dr** del cierre con pérdida |

Los tres roles nuevos esperan **`['EQUITY']`** en `EXPECTED_ACCOUNT_TYPES`. La resolución vive en un
solo motor, `src/common/parametric-account.util.ts` (`resolveParametricAccount`,
`parametricLegacyCode`, `PARAMETRIC_LEGACY_CODES`):

1. **Mapeo activo** (`AccountMapping` por `tenantId + documentType + entryType`, `isActive !== false`):
   manda; la cuenta se busca **dentro del tenant** y se valida (existe, activa, no bloqueada, de
   detalle, naturaleza **`EQUITY`**). Si no cumple → **400 accionable** (`mappingAccountError`); un
   mapeo activo roto **no** cae al legado.
2. **Sin fila activa** (ausente o inactiva) → **fallback legado** por `code` (`3.1.4.01.001`,
   `3.1.3.02.001`, `3.1.3.02.002`), validado con las mismas reglas; si existe pero no sirve →
   **400 accionable** (`legacyAccountError`).
3. Si tampoco existe la legada → `null`; el llamador lanza **400** nombrando la fila, el código
   legado y **«Configuración → Mapeos contables»**.

**E1 — apertura de saldos de inventario** (`AccountingEngineService.createOpeningJournalEntry`,
`POST /api/opening-balances`): **Dr Inventario** por la cuenta del artículo/almacén (sin cambios) /
**Cr** la cuenta resuelta de `OPENING_BALANCE / INVENTORY_OPENING`, todo en la misma transacción. Si
no hay cuenta → **400** (antes 409): «No se encontró la cuenta de contrapartida de la apertura de
saldos de inventario (fila OPENING_BALANCE / INVENTORY_OPENING). Configure una cuenta de patrimonio
(EQUITY) en Configuración → Mapeos contables, o cree la cuenta legada 3.1.4.01.001 (Saldos
Iniciales) en el plan de cuentas.» El fallo **revierte**: no queda kardex ni asiento.

**E2 — apertura de ejercicio** (`FiscalYearsService.generateOpeningEntry`,
`POST /api/fiscal-years/:id/generate-opening-entry`): el resultado del ejercicio anterior se lleva
según el signo — **> 0** Cr `OPENING_BALANCE / RETAINED_EARNINGS`; **< 0** Dr
`OPENING_BALANCE / ACCUMULATED_LOSS` si se resuelve, y si no **fallback** a
`OPENING_BALANCE / RETAINED_EARNINGS` debitada (comportamiento previo; conserva planes que solo
tienen Utilidad Acumulada); **= 0** sin pata y sin exigir cuentas. Si resultado ≠ 0 y no se resuelve
ninguna cuenta → **400** (positivo: nombra `OPENING_BALANCE / RETAINED_EARNINGS` y el legado
`3.1.3.02.001`; negativo: nombra **ambas** filas `ACCUMULATED_LOSS` y `RETAINED_EARNINGS` y los
legados `3.1.3.02.002`/`3.1.3.02.001`) y **nunca** «no balancea». El resto del asiento de apertura
(arrastre de cuentas de balance, balance, período, idempotencia) no cambia.

**E2 — cierre de ejercicio** (`FiscalYearsService.generateClosingEntry`,
`POST /api/fiscal-years/:id/generate-closing-entry`): se ponen en cero las cuentas de resultado y
el neto va a **Cr** `YEAR_CLOSING / RETAINED_EARNINGS` (ganancia) o **Dr**
`YEAR_CLOSING / ACCUMULATED_LOSS` (pérdida). La cuenta de utilidad se exige **siempre** (también
con resultado 0: sin movimientos de resultado crea el asiento de comprobación D2 con una línea 0/0
en esa cuenta); la de pérdida solo si el resultado es negativo. Sin cuenta → **400**: «No se encontró la cuenta de
destino de la utilidad del cierre (fila YEAR_CLOSING / RETAINED_EARNINGS). Configure una cuenta de
patrimonio (EQUITY) en Configuración → Mapeos contables, o cree la cuenta legada 3.1.3.02.001
(Utilidad Acumulada) en el plan de cuentas.» (análogamente «…de la pérdida del cierre (fila
YEAR_CLOSING / ACCUMULATED_LOSS) … 3.1.3.02.002 (Pérdida Acumulada)…»). El resto del cierre
(cuentas de resultado a cero, período abierto que cubra el cierre, idempotencia, T149/T121) no
cambia.

**No cambia:** el asiento de apertura de inventario sigue debitando INVENTORY por jerarquía/mapeo
del artículo; el clearing de T1212; la determinación de cuentas del resto de familias; las
exclusiones T149/T121; la idempotencia; la provisión estimada y el reporte de saldo de clearing.

#### 7.f.3 Ejemplo con cuentas mapeadas

**E1 — apertura de saldos de inventario.** Plan con «Saldos Iniciales» en `3.5.1.01.001` (EQUITY)
y la fila `OPENING_BALANCE / INVENTORY_OPENING` apuntando allí. Carga de 10 u a costo 100:

| Asiento de apertura | Debe | Haber |
|---|---|---|
| Inventario (cuenta del artículo/almacén) | 1.000,00 | — |
| `3.5.1.01.001` — Saldos Iniciales (cuenta mapeada) | — | 1.000,00 |

Si la fila no existe (o está inactiva) y el plan tiene `3.1.4.01.001`, el Cr va a `3.1.4.01.001`
(legado). Si la fila está activa apuntando a una cuenta `EXPENSE` → **400** que nombra la fila, la
cuenta, `EXPENSE`/`EQUITY` y la pantalla; **no** se crea kardex ni asiento. Si no hay fila ni cuenta
legada → **400** que nombra `OPENING_BALANCE / INVENTORY_OPENING`, `3.1.4.01.001` y «Configuración →
Mapeos contables» (ya no el 409 «Falta la cuenta de apertura…»).

**E2 — apertura de ejercicio.** Resultado del ejercicio anterior **+250** y fila
`OPENING_BALANCE / RETAINED_EARNINGS` apuntando a `3.1.3.05.001` «Resultados Acumulados» (EQUITY):
la pata del resultado va **Cr `3.1.3.05.001` 250,00**. Con resultado **−120**: **Dr** la cuenta de
`OPENING_BALANCE / ACCUMULATED_LOSS` (p. ej. `3.1.3.05.002`) por 120,00; si no hay cuenta de
pérdida (mapeo ni legado) pero sí la de utilidad mapeada → **Dr `3.1.3.05.001` 120,00** (fallback).
Con resultado **0** no hay pata de resultado y no se exige ninguna cuenta. Sin cuenta de resultado y
resultado +250 → **400** (fila `OPENING_BALANCE / RETAINED_EARNINGS`, legado `3.1.3.02.001`), sin
asiento y sin «no balancea».

**E2 — cierre de ejercicio.** Cierre con utilidad **+400**: cuentas de resultado a cero (Dr) y
**Cr** la cuenta mapeada de `YEAR_CLOSING / RETAINED_EARNINGS` por 400. Cierre con pérdida
**−90**: cuentas de resultado a cero (Cr) y **Dr** la cuenta mapeada de
`YEAR_CLOSING / ACCUMULATED_LOSS` por 90. Cierre con resultado 0 y sin movimientos de resultado:
asiento de comprobación con una línea 0/0 en la cuenta mapeada de `YEAR_CLOSING /
RETAINED_EARNINGS`. Si el mapeo de utilidad apunta a una cuenta `INCOME` → **400** accionable
(naturaleza esperada `EQUITY`).

#### 7.f.4 Catálogo, cobertura y pantalla

**Catálogo (`GET /account-mappings/document-entry-types`).** Deriva de `DEFAULT_MAPPINGS_BO` en
cada llamada (no es copia): `{ documents: [{ documentType, label, roles: [{ entryType, label,
defaultAccountCode, legacyFallbackCode, mappingOnly, resolvedBy }] }] }`, ordenado por negocio
(ventas → compras → inventario → cobros/pagos → activos → importación → comisiones → bancos →
apertura/cierre). **`mappingOnly`** = rol que no es de artículo, ni de socio, ni indicador de
impuesto (los únicos que la cobertura cuenta como faltantes si no tienen fila activa; en la
plantilla son **47 de 96 roles**);
**`resolvedBy`** = `ITEM` | `PARTNER` | `TAX_INDICATOR` | `MAPPING`; **`defaultAccountCode`** es
informativo; **`legacyFallbackCode`** solo en apertura/cierre.

**Cobertura (`GET /account-mappings/coverage`).** Conserva `items`/`porRol` (informe de artículo
de T819) y agrega:

- `documentos[]`: `{ documentType, documentLabel, entryType, roleLabel, mappingOnly,
  defaultAccountCode, legacyFallbackCode, estado, accountId, code, name, isActive }` con estados
  **`MAPEADO`** (mapeo activo + cuenta usable), **`LEGADO`** (sin fila activa + legado válido en
  apertura/cierre), **`FALTA`**, **`INACTIVO`** (fila apagada y sin legado válido), **`INVALIDO`**
  (mapeo activo o legado a cuenta inexistente/inactiva/bloqueada/agrupadora o de naturaleza
  incorrecta en lo paramétrico), **`RESUELTO_POR_MAESTRO`** (rol no `mappingOnly` sin fila) y
  **`OPCIONAL`** (rol no `mappingOnly` con fila inactiva).
- `resumenDocumentos` (`total`, `mapeados`, `legado`, `faltan`, `requiereMapeo`,
  `resueltosPorMaestro`, `opcionales`, `invalidos`, `inactivos`): **`faltan` cuenta solo filas
  `mappingOnly` en `FALTA`/`INACTIVO`/`INVALIDO`**; `requiereMapeo` = total `mappingOnly`;
  `invalidos`/`inactivos` son informativos.
- `faltantesDocumentos[]` (`documentType`, `entryType`, `documentLabel`, `roleLabel`, `estado`):
  solo `mappingOnly` sin resolver, accionable.
- `maestros[]` (7 grupos, solo **activos**, `count` + `take: 10`, `nota`, `ejemplosFaltantes[] {
  id, codigo, nombre, detalle? }`): `cuentasBancarias` (cuenta vinculada), `categoriasActivo` (las
  3 cuentas obligatorias), `tiposRetencion` (`accountId`; `receivableAccountId` opcional,
  `conReceivable`), `tiposGastoImportacion` (`accountId`; `clearingAccountId` opcional,
  `conClearing`), `indicadoresImpuesto` (los **gravados** `rate > 0` exigen ambas cuentas; exentos
  no), `socios` (cuentas **genéricas** por tipo; variantes M/N–M/E no evaluadas) y
  `recursosProduccion` (al menos un componente de costo activo).
- `resumenMaestros` (`total`, `configurados`, `faltan`, `grupos: 7`).

**Pantalla `/account-mappings`.** Consume el catálogo (etiquetas del backend preferidas; mapas
locales de respaldo) y pinta **todos** los documentos: Ventas suma `SALES_DEBIT_NOTE`; Compras suma
`PURCHASE_DEBIT_NOTE`; **General** reúne `FIXED_ASSET`, `LANDED_COST`, `BANK_STATEMENT`,
`COMMISSION_ACCRUAL`, `OPENING_BALANCE`, `YEAR_CLOSING`, todo documento del catálogo fuera de
Ventas/Compras/Inventario y los documentos viejos fuera de catálogo. Cada rol sin fila tiene
placeholder creable; al crear un mapeo se refresca la cobertura. La tarjeta **«Cobertura de
parametrización»** (solo lectura, arriba del listado, `data-testid="account-mappings-coverage"`)
muestra los 5 totales (`account-mappings-coverage-count-total/-mapeados/-legado/-faltan/-
requiere-mapeo`), la lista de faltantes con estado legible y botón **«Ver en <pestaña>»**
(`account-mappings-coverage-missing-<DOCTIPO>-<ROL>`), y los maestros con
`configurados / total`, insignia *Faltan N*/*Completo*/*Sin registros*, `nota`, ejemplos y enlace a
su pantalla (`account-mappings-coverage-master-<clave>`, `-master-count-<clave>`,
`-master-faltan-<clave>`, `-master-ok-<clave>`, `-master-examples-<clave>`, `-masters-summary`).
Se carga en una llamada **aparte** (no bloquea la lista; estado `account-mappings-coverage-loading`);
si falla o el backend no trae los campos extendidos, **se oculta sin toast** y la lista sigue viva.

> **Medido en `erp_test` (smoke de lectura, `be-coverage-smoke-erp_test.log`):** catálogo **20 docs /
> 96 roles** (`mappingOnly` **47**); `96 = 91 MAPEADO + 5 LEGADO + 0 FALTAN` (las 5 filas de
> apertura/cierre aún sin `AccountMapping` propio → legado), `requiereMapeo: 47`; maestros **29 / 28
> configurados / 1 falta** (`indicadoresImpuesto` 3/4: falta `IVA13SIN`). En el FE,
> `DELIVERY_ORDER`/`STOCK_TRANSFER`/`ASSEMBLY_ORDER` y reservas no están en el catálogo (no tienen
> fila en `DEFAULT_MAPPINGS_BO`): siguen visibles en **Inventario** con el comportamiento previo.

#### 7.f.5 Evidencia, pruebas, gates y cierre

> **Medido en árbol (2026-12-21):** backend unit `be-opening-unit-engine.log` **174/174**;
> `be-coverage-unit-3.log` **4 suites / 50/50** (19,979 s); E2E
> `opening-closing-parametric.e2e-spec.ts` **15/15 PASS** (154,589 s;
> `be-opening-e2e-parametric.log`); regresiones E2E **2 suites / 13/13 PASS** (96,695 s;
> `be-opening-e2e-regresiones.log`: `opening-balances` + `fiscal-years-reopen`); smoke de lectura
> `erp_test` (`be-coverage-smoke-erp_test.log`): catálogo 20 docs / 96 roles, `mappingOnly` 47,
> `96 = 91 MAPEADO + 5 LEGADO + 0 FALTAN`, maestros 29/28/1. **FE (árbol; `%TEMP%\fe-mappings-*`):**
> Karma focal **30/30** (28 + 2; 1,825 s; `fe-mappings-karma.log`); `tsc` app/spec 0; eslint 0/0;
> prettier OK (6 archivos); `audit:ci` exit 0; `ng build` AOT exit 0 (165,379 s);
> `audit:bundle:check` exit 0: arranque **158,6 kB** / total **2.338,3 kB** (techos 163 / 2.345; sin
> cambiar budgets). **Cierre verificado (root):** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin).

- **Backend (árbol de trabajo):** unit focal `parametric-account.util.spec.ts`,
  `accounting-engine.service.spec.ts` (E1), `fiscal-years.service.spec.ts` (E2 apertura/cierre),
  `document-entry-types.util.spec.ts`, `account-mappings-coverage.spec.ts`,
  `account-mappings.service.spec.ts`, `account-mappings.controller.spec.ts`; **E2E nuevo**
  `test/opening-closing-parametric.e2e-spec.ts` (E1: mapeo a una cuenta EQUITY distinta de
  `3.1.4.01.001` → Cr mapeada; fila inactiva/ausente → legado; mapeo a `EXPENSE` → 400 y sin kardex
  ni asiento; sin mapeo ni legado → 400 accionable, no 409. E2 apertura: resultado +1000 → Cr
  mapeada; pérdida 300 → Dr `ACCUMULATED_LOSS`; pérdida sin cuenta de pérdida → fallback a
  `RETAINED_EARNINGS` debitada; resultado 0 sin cuentas; 400 sin cuenta y con ambas filas. E2
  cierre: utilidad 1000 → Cr mapeada; pérdida → Dr `ACCUMULATED_LOSS`; sin `RETAINED_EARNINGS` → 400;
  sin `ACCUMULATED_LOSS` con pérdida → 400; resultado 0 sin movimientos → comprobación en la cuenta
  mapeada). Regresiones E2E de apertura/cierre y contabilidad vigentes (ver cierre).
- **Frontend (árbol de trabajo):** Karma focal `account-mappings` (catálogo, etiquetas backend,
  documentos nuevos alcanzables, placeholders creables, cobertura y testids, carga paralela, fallo
  de cobertura y backend viejo → tarjeta oculta, refresco tras crear); `account-mappings.service.
  spec.ts`; `tsc`, `eslint`, `prettier`, `ng build`, `audit:ci`.
- **Gates BE:** `build`, `typecheck:all`, `lint:ci`, auditorías del pre-push; **gates de
  documentación (raíz):** `audit:encoding:check`, `audit:agents-figures`, `git diff --check`.
- **Cierre (root):** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). **Hashes:** backend **`c87ec3c2`** (impl. `e79a858a`; origin = deploy), frontend **`6acfd629`** (impl. `869d6303`; origin), raíz **`437afde`**.
- **Detalle completo:** [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md);
  [`guia-parametrizacion-cuentas.md`](guia-parametrizacion-cuentas.md) **§2.6/§2.7/§9/§10**;
  `AUDIT.md` **T1213**; CHANGELOG backend **#122** y frontend **#137**;
  [`03-contabilidad-e-impuestos.md`](../user-manual/03-contabilidad-e-impuestos.md) §2.3–2.5;
  [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) §2.4/§3/§6.

#### 7.f.6 Límites declarados de T1213

1. **E3/E9 — resueltos en T1214 (mismo cierre, §7.g)**, no en T1213: el validador central
   `account-usage-validation.util.ts` valida al guardar `asset-categories`, `banks`,
   `withholding-taxes`, el `contraAccountId` del alta de activo y las líneas/contra-cuentas de
   `persistManualJournalEntry` y `POST/PATCH /journal-entries`. La cobertura (E4) sigue siendo la
   foto de lo que falta; no corrige. **No** entra E13 (`tax-indicators` al guardar).
2. **E6–E8 y E10–E17 — resueltos en T1215 (§7.h)** (hardening P2 + informe de saldo de clearing);
   la **provisión estimada** se implementó en su primera versión en **T1216 (§7.i)**; el diseño
   propuesto de T1215 queda en [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md)
   §9 y el diseño final en §10.
3. **Fallback de pérdida en la apertura:** si no hay `OPENING_BALANCE / ACCUMULATED_LOSS` (mapeo ni
   legado `3.1.3.02.002`), la pérdida se debita a `OPENING_BALANCE / RETAINED_EARNINGS` (se conserva
   el comportamiento previo). Si se quiere la cuenta de pérdida propia, configurarla.
4. **Mapeo activo inválido no cae al legado** (es una configuración a corregir); una fila
   **inactiva** sí equivale a ausencia.
5. **Tenants existentes:** las 5 filas nuevas no se backfillean ni se seedean; sin fila se usa el
   legado. Aparecen al correr `ensure-defaults` / **Generar maestros base** (solo crea faltantes),
   **Restaurar Defaults** (crea y pisa; destructivo) o al crear la fila a mano en **General**.
6. **Cobertura de solo lectura y con límites heredados:** el informe de artículos usa el **almacén
   por defecto** del artículo (T819); los maestros se evalúan solo sobre **activos**; los socios
   miran las cuentas **genéricas** (no las variantes M/N–M/E); los indicadores exentos no exigen
   cuentas; los ejemplos se cortan en **10**; la tarjeta no bloquea ni corrige y se oculta si falla.
7. **Catálogo/etiquetas:** si se agrega una fila a `DEFAULT_MAPPINGS_BO` con un `documentType`
   nuevo, hay que agregar su etiqueta en `DOCUMENT_TYPE_LABELS` (un spec lo vigila); un rol nuevo
   sin etiqueta cae a su código crudo. **No hay endpoint de escritura de cobertura.**
8. **Sin cambios de asientos fuera de apertura/cierre ni de los códigos legados**; sin migración
   de asientos históricos; la idempotencia, T149/T121 y el período se conservan.

### **7.g T1214 — VALIDACIÓN DE CUENTAS EN MAESTROS Y ASIENTOS MANUALES (E3/E9) (2026-12-21, mismo cierre; solo backend)**

> **Respuesta corta.** T1214 cierra **E3/E9**: una **regla única** (`account-usage-validation.util.ts`)
> decide si una cuenta se puede usar —**existe en la empresa, es de detalle, está activa, no
> bloqueada y, cuando el uso lo pide, es de la naturaleza esperada**— y se aplica al **guardar los
> maestros de cuentas** (categorías de activo, cuentas bancarias, tipos de retención y la
> contrapartida capturada del alta de activo) y a los **asientos** (`persistManualJournalEntry` y
> `POST/PATCH /journal-entries`). Un 400 accionable nombra el maestro/campo o el asiento/línea, la
> cuenta y el motivo. **Sin schema, sin migración, sin cuentas ni permisos nuevos; sin cambios de
> frontend.** No toca **E13** (`tax-indicators` al guardar) ni **E6–E8, E10–E12, E14–E17**, la
> provisión estimada ni el reporte de saldo de clearing (los dos últimos se implementan en T1215 y
> T1216; §7.h/§7.i). Detalle:
> [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§7**; guía de
> parametrización **§2.8/§10**; `AUDIT.md` **T1214**; CHANGELOG backend **#123**.

#### 7.g.1 Decisión, alcance y estado

La auditoría T1212 separó dos huecos: **E3** (cuentas de maestros usadas «en crudo») y **E9**
(`persistManualJournalEntry` no valida cuentas). El motor ya validaba la cuenta que **determina**
(`account-determination`: imputable + naturaleza del rol) y las cuentas **capturadas en líneas** de
documentos (`captured-account.util`); faltaba la otra mitad. **T1214** la cierra con un validador
central (solo `backend-erp`; CHANGELOG **#123**):

| Pieza | Antes (T1213) | Ahora (T1214) | Estado |
|---|---|---|---|
| **E3** maestros de cuentas | categorías de activo sin validar; bancos y retenciones solo existencia/tenant; `contraAccountId` del alta sin validar | `account-usage-validation.util.ts` en `asset-categories`, `banks`, `withholding-taxes` y `fixed-assets.create` (`contraAccountId`); 400 accionable; sin escribir el maestro | **RESUELTO** |
| **E9** asientos | `persistManualJournalEntry` no validaba cuentas; `POST/PATCH /journal-entries` tampoco (persiste directo, sin pasar por el motor) | valida en lote todas las líneas y contra-cuentas en `persistManualJournalEntry` (también DRAFT) y en `create`/`update` de `journal-entries` | **RESUELTO** |
| **E13** `tax-indicators` al guardar | sin validar `salesAccountId`/`purchaseAccountId` (el posteo sí exige imputable) | **no se toca en T1214**; **T1215 (§7.h)** valida al guardar (ventas `LIABILITY`, compras `ASSET`; exentos sin cuentas no se validan) | **RESUELTO EN T1215** |
| **E6–E8, E10–E12, E14–E17** | huecos propios | **no se tocan en T1214** (el extracto/conciliación/etc. quedan cubiertos por la defensa central en lo que persiste); **T1215 (§7.h)** cierra los huecos específicos y el informe de clearing | **RESUELTO EN T1215** |
| Provisión estimada / reporte de saldo de clearing | pendientes | **T1215 (§7.h) implementa el informe de clearing**; **T1216 (§7.i) implementa la provisión estimada** en su primera versión | **informe: RESUELTO EN T1215 · provisión: RESUELTO EN T1216 (primera versión; límites §7.i.9)** |

**Sin schema, sin migración, sin cuentas nuevas ni permisos nuevos.** `erp_test` sigue en **138**
migraciones. **Sin cambios de frontend.**

#### 7.g.2 Validador central (`src/common/account-usage-validation.util.ts`, NUEVO; + `.spec.ts`)

- `accountUsageProblem(account, accountId, opts)` — regla pura (sin BD): devuelve el motivo o `null`.
- `assertUsableAccountingAccount(db, tenantId, accountId, opts)` — una cuenta; devuelve
  `{ id, code, name, type }` o lanza **400 accionable**.
- `assertUsableAccountingAccounts(db, tenantId, refs, opts)` — **lote en una sola consulta**
  (`findMany` con `in:` de los ids únicos), dedupe por id, contexto de la **primera aparición**,
  `Map<id, cuenta>`; ignora `accountId` nulos/indefinidos; id no entero o ≤ 0 → 400.
- **Opciones:** `contexto` (obligatorio; nombra maestro/campo o asiento/línea), `expectedTypes` (si
  se declara, la naturaleza `Account.type` debe estar entre las aceptadas; si no, no se opina),
  `requireLeaf` (por defecto `true`), `allowInactive` (por defecto `false`), `allowBlocked` (por
  defecto `false`).
- **Reglas:** existe en el **tenant** (una cuenta de otra empresa se trata como inexistente, sin
  filtrar datos de otro inquilino); es de **detalle** (hoja/imputable) salvo `requireLeaf:false`;
  está **activa** y **no bloqueada** salvo que el uso lo permita; si hay `expectedTypes`, la
  naturaleza corresponde. En mocks, booleanos `undefined` son válidos (solo los explícitos
  invalidan); `type` sí se exige cuando se declara `expectedTypes`.
- **Mensajes** (400): «<contexto>: la cuenta <código> — <nombre> es agrupadora / está inactiva /
  está bloqueada / es de tipo X, pero se requiere una cuenta de tipo …» o «<contexto>: la cuenta
  contable <id> no existe en el plan de cuentas de esta empresa o pertenece a otra empresa». El
  contexto es p. ej. «La cuenta bancaria «Banco X» (campo accountId)», «La categoría de activo «…»
  (campo assetAccountId, cuenta del activo)», «El tipo de retención «…» (campo accountId)» o «El
  asiento manual ASI-…, línea 2» / «… (contra-cuenta)».
- **Lo que NO valida (declarado):** la **moneda** de la cuenta respecto de la línea (sigue en
  `validateAccountCurrencies`/determinación; `persistManualJournalEntry` no conoce una moneda por
  línea antes de resolver las tasas) ni `requiresPartner`. **No restringe naturaleza** en asientos
  manuales ni en `contraAccountId`.

#### 7.g.3 Maestros que validan al guardar (E3)

| Maestro / campo | Naturalezas aceptadas | Alta / edición |
|---|---|---|
| **Categoría de activo** (`asset-categories.service.ts`) — `assetAccountId` | `ASSET` | obligatoria; `null`/ausencia → 400 |
| — `accumulatedDepreciationAccountId` | `ASSET` (contra-activo; p. ej. `1.2.1.02.002`) | obligatoria; `null`/ausencia → 400 |
| — `depreciationExpenseAccountId` | `EXPENSE` o `COST` | obligatoria; `null`/ausencia → 400 |
| — `disposalGainAccountId` | `INCOME` | opcional; `null` la limpia sin validar |
| — `disposalLossAccountId` | `EXPENSE` o `COST` | opcional; `null` la limpia sin validar |
| **Cuenta bancaria** (`banks.service.ts`, `createAccount`/`updateAccount`) — `accountId` | `ASSET` o `LIABILITY` (se admite pasivo por línea de crédito/sobregiro) | no-null se valida; `undefined` no toca; `null` limpia el vínculo sin validar (vuelve al default del mapeo); en el PATCH el mensaje usa el nombre nuevo o el actual |
| **Tipo de retención** (`withholding-taxes.service.ts`, `create`/`update`) — `accountId` | `LIABILITY` (retención practicada/pasivo) | no-null se valida; null/undefined se omite (se conserva el default del mapeo) |
| — `receivableAccountId` | `ASSET` (retención sufrida/activo) | no-null se valida; null/undefined se omite |
| **Alta de activo fijo** (`fixed-assets.service.ts`, `create`) — `dto.contraAccountId` | **sin restricción de naturaleza** (CxP, banco/caja o aporte de capital) | si viene no-null se valida **solo usabilidad** (existe/tenant/activa/hoja/no bloqueada) antes de abrir la transacción; si falla no nace ni el activo ni su asiento. Sin `contraAccountId` la contrapartida sale de determinación (`FIXED_ASSET/ACCOUNTS_PAYABLE`), que ya valida naturaleza |

- En **edición parcial** (`asset-categories.update`) solo se validan los campos **presentes**:
  `undefined` no toca; en las **obligatorias** `null` → 400; en las **opcionales** `null` limpia. El
  mensaje usa el nombre nuevo del PATCH si viene; si no, el actual.
- **Antes:** se guardaban sin validar (categoría de activo) o con comprobación parcial de
  existencia/tenant (bancos, retenciones); una cuenta agrupadora/inactiva/bloqueada/de otra empresa o
  de naturaleza equivocada llegaba tal cual al asiento del alta/depreciación/baja, del cobro/pago o
  de la retención. Ahora el alta/edición responde **400** y no escribe el maestro.

#### 7.g.4 Asientos manuales y persistencia automática (E9)

- **`persistManualJournalEntry`** (`accounting-engine.service.ts`): antes de validar el balance, y
  **también para DRAFT**, valida en lote todas las cuentas de las líneas (`accountId` y
  `contraAccountId` no-null) con `assertUsableAccountingAccounts(tx, tenantId, refs)` —**una consulta
  para todo el asiento**, sin `expectedTypes` (cualquier cuenta imputable sirve)—. Cubre a **todos**
  los llamadores: familias automáticas (activos fijos, extractos, conciliación, FX, landed costs,
  remediación, anticipos…) y asientos manuales. Mensaje: «El asiento manual <código>, línea N: …» (o
  «… (contra-cuenta)»). Un borrador con cuenta inválida tampoco se persiste.
- **`POST /api/journal-entries` y `PATCH /api/journal-entries/:id`** (`journal-entries.service.ts`):
  el API de asientos manuales no pasa por `persistManualJournalEntry`; por eso **también** valida con
  el mismo validador en `create` (dentro de la transacción, después de generar el código y antes de
  escribir) y en `update` de un borrador (antes de validar monedas). Ordena las referencias: primero
  las cuentas principales de todas las líneas y después las contra-cuentas (que
  `autoAssignContraAccounts` copia de otra línea), para que el error nombre la línea donde el usuario
  escribió la cuenta inválida (p. ej. línea 2, no la contra-cuenta asignada de la línea 1).
  `validateAccountCurrencies` sigue siendo la regla de moneda.
- **Efecto en familias automáticas:** un extracto bancario que intenta postear con una cuenta
  inactiva/agrupadora/ajena recibe **400** y el extracto sigue en `DRAFT`; activos fijos,
  conciliación, FX y los demás callers de `persistManualJournalEntry` quedan cubiertos por la misma
  regla. La determinación de cuentas del resto de familias mantiene sus validaciones propias (no
  cambia).

#### 7.g.5 Pruebas, gates y evidencia (T1214)

> **Medido en árbol (2026-12-21; logs `%TEMP%\purchase-audit-fase2\be-validations-*`):** unit focal
> `account-usage-validation.util.spec.ts` **19** + `asset-categories.service.spec.ts` **20** (2
> suites / 39; `be-validations-unit-util-asset-1.log`), `banks.service.spec.ts` **22**,
> `withholding-taxes.service.spec.ts` **21**, `fixed-assets.service.spec.ts` **13**,
> `journal-entries.service.spec.ts` **42** (34 previos + 8 T1214), `accounting-engine.service.spec.ts`
> **181** (174 previos + 7 T1214; `be-validations-unit-engine-full-1.log`); **callers del motor 237
> en 8 suites** (`bank-statements`, `bank-reconciliation`, `exchange-rate-adjustments`,
> `landed-costs`, `incoming/outgoing-payments`, `depreciation-math`, `fixed-assets-totals`). **E2E nuevo**
> `test/account-master-validation.e2e-spec.ts` **11/11 PASS** (62,88 s;
> `be-validations-e2e-new-2.log`: bancos, categorías de activo, tipos de retención, asiento manual
> create/update, `contraAccountId` de activo fijo y extracto bancario como caller de la defensa
> central). **Regresiones E2E 7 suites / 21/21 PASS** (396,862 s;
> `be-validations-e2e-reg-1.log`: `fixed-asset-acquisition`, `fixed-asset-disposal`,
> `bank-statements`, `bank-reconciliation`, `t270-enters-purchase-books`,
> `exchange-rate-adjustments`, `uat2-p2-n11-base-column`). **Gates BE (medidos, verdes):**
> `build` 0; `typecheck:all` 0; `lint:ci` 0/0; `audit:money` 0; `non-null` 0; `explicit-any` 0; `collection-caps` 0; `census:inmemory` 0 movibles (107→109); `census:bulk` 0 movibles; `spec-clock` 0; `branch-required` 0; `single-engine` 0; `fixtures` 0; `suppressions` 0; `derived-invariants` **VERDE** (diana 83, `sinDeclarar` 0; citas reancladas).
> **Pre-push/UAT/on-prem/ci:local:** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). **Sin migración nueva**
> (`erp_test` 138). **Hashes:** backend **`c87ec3c2`** (T1213 #122 + T1214 #123), frontend
> **`6acfd629`** (#137), raíz **`437afde`**. Detalle: [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md)
> **§7**; `AUDIT.md` **T1214**; CHANGELOG backend **#123**; guía de parametrización **§2.8/§10**.

#### 7.g.6 Límites declarados de T1214

1. **Moneda y `requiresPartner`** quedan fuera: la moneda sigue en `validateAccountCurrencies` /
   determinación (`persistManualJournalEntry` no conoce una moneda por línea antes de resolver
   tasas); `requiresPartner` no se chequea en este validador.
2. **E13 (`tax-indicators` al guardar)** no entra en T1214: lo resuelve **T1215 (§7.h)** — el
   alta/edición valida las cuentas (ventas `LIABILITY`, compras `ASSET`; exentos sin cuentas no se
   validan).
3. **E6–E8, E10–E12, E14–E17** (ajuste DECREASE, ensamblaje, G2 capturadas, extracto/conciliación
   más allá de la defensa central, cobros a cuenta, FX global, `ICE_EXPENSE`, drift de comentarios,
   reporte de saldo de clearing) **los resuelve T1215 (§7.h)**; la **provisión estimada** se
   implementó en su primera versión en **T1216 (§7.i)**.
4. **Datos existentes:** no hay migración/backfill que corrija maestros ya guardados con cuentas
   inválidas; la validación actúa al **crear/editar** el maestro y al **postear/persistir** el
   asiento. `ensureDefaultForTenant` (backfill por códigos del plan) no revalida; los mapeos siguen
   con **aviso** de naturaleza T803 (no bloquean; E4 los muestra). Los **defaults del mapeo** de
   bancos/retenciones no se validan al guardar el maestro (sí al postear); las cuentas de una
   **categoría de activo** se validan al guardarla y, en el punto de uso (alta/depreciación/baja),
   otra vez al postear vía `persistManualJournalEntry`.
5. **Naturalezas conservadoras:** `banks` admite `LIABILITY`; `contraAccountId` del alta y los
   asientos manuales no restringen naturaleza (cualquier cuenta imputable). Una política más estricta
   sería otro cambio de regla.
6. **Sin schema/migración/cuentas/permisos nuevos; sin cambios de frontend**; CHANGELOG backend
   **#123**.

### **7.h T1215 — INFORME DE SALDO DE TRÁNSITO / CLEARING (C7/E17) Y HARDENING P2 (E6–E8, E10–E16) (2026-12-21)**

> **Respuesta corta.** T1215 cierra el **P1 restante** de la auditoría T1212 —**E17/C7**: el
> **informe de saldo de clearing** por cuenta de tránsito, con débitos FCP/FRC, créditos PDE/NC/
> devolución, saldo inicial/final, estado y movimientos con saldo corrido (`GET
> /reports/landed-cost-clearing` + pantalla `/reports/landed-cost-clearing` + CSV)— y el
> **hardening P2 E6–E8/E10–E16**: naturaleza/moneda en ajuste de inventario, ensamblaje y G2; el
> validador central de cuentas en extracto, conciliación, cobros/pagos a cuenta, indicador de
> impuesto al guardar y FX global; retiro del rol muerto `ICE_EXPENSE`; y corrección del drift de
> comentarios. **No implementa la provisión estimada** (decisión pendiente del usuario; diseño en
> [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) §9).
> **Sin schema, sin migración, sin cuentas ni permisos nuevos** (`erp_test` sigue en **138**).
> Unión `EntryType` **51 → 50**, `EXPECTED_ACCOUNT_TYPES` **35 → 34**, `DEFAULT_MAPPINGS_BO` sin
> cambios (**96** filas). Backend CHANGELOG **#124**; frontend **#138** (solo la pantalla del
> informe; E6–E16 no tienen FE).

#### 7.h.1 Decisión, alcance y estado

| Pieza | Estado tras T1215 |
|---|---|
| **Informe de saldo de clearing (C7/E17)** | **RESUELTO**: backend (servicio + DTO + controller) y frontend (hub, ruta lazy, componente, CSV); solo lectura, no crea asientos ni revaloriza |
| **E6–E8** — ajuste de inventario, ensamblaje, G2 | **RESUELTO**: cuenta capturada por **naturaleza del rol** y **moneda**; incompatible ⇒ fallback a determinación; moneda incompatible ⇒ **400**; G2 declara sus dos roles en `EXPECTED_ACCOUNT_TYPES` |
| **E10–E14** — extracto, conciliación DRAFT, cobros/pagos a cuenta, indicador de impuesto, FX global | **RESUELTO**: validador central de T1214 (existe/tenant/detalle/activa/no bloqueada; naturaleza donde el rol la fija); naturaleza libre donde la cuenta es contrapartida libre |
| **E15** — `ICE_EXPENSE` | **RESUELTO**: retirado de la unión `EntryType`, de `EXPECTED_ACCOUNT_TYPES` y de `ENTRY_TYPE_LABELS`; el ICE sigue con `ICE_PAYABLE` (LIABILITY) |
| **E16** — drift de comentarios | **RESUELTO**: docstrings de `resolveExpenseAccountIds` y `accounting-settings.util.ts`; sin cambio de comportamiento |
| **Provisión estimada / devengo y variación** | **IMPLEMENTADA EN T1216 (§7.i)** — primera versión aprobada: captura en la FRC, devengo atómico (Dr Inventario/COGS · Cr Provisión), PDE final que la reemplaza, anulación, reporte de provisiones. Sin `varianceAccountId` (diferencia vía Inventario/COGS), sin G2 automática (sigue manual; lectura F4 × G2 es T1211) |
| **C6, C8, ND de compra, devolución logística, G2 automática, estándar/moving-average** | **LÍMITES DECLARADOS** que T1215 no toca |

#### 7.h.2 El informe de saldo de clearing: contrato, cálculo y clasificación

**Endpoint.** `GET /reports/landed-cost-clearing` (controller `reports`; JWT + `reports:view`).
**Filtros** (`LandedCostClearingReportFiltersDto`, todos opcionales; ausente o vacío = sin filtro):
`from`/`to` (día del tenant `AAAA-MM-DD`, `@IsTenantDay`; filtran por **`JournalEntry.postingDate`** —
fecha contable, no la fecha del documento—, con `from` anclado al inicio del día y `to` al fin del
día del tenant), `branchId` (`JournalEntry.branchId`), `clearingAccountId` (fuerza la cuenta,
aunque ya no esté configurada), `projectId` (`JournalEntryLine.projectId`). **Todos** delimitan el
alcance completo (saldo inicial, período, movimientos y totales por fuente).

**Respuesta** (`LandedCostClearingReportResponse`): `filters` (con `null` si no se filtró),
`generatedAt` (ISO), `summary`, `accounts[]`, `movements[]`, `notes[]`.

- `summary`: `accounts`, `openingBalance`, `periodDebit`, `periodCredit`, `closingBalance`,
  `pendingBalance` (Σ saldos finales > 0), `overAppliedBalance` (Σ |saldos finales < 0|, positivo),
  `pendingAccounts`, `balancedAccounts`, `overAppliedAccounts`, `movements` (total **real** de
  líneas del período, sin cap), `truncated` (`movements > 2000`). Importes `number` en moneda base
  (2 decimales; la aritmética se acumula en Decimal).
- `accounts[]`: `accountId`, `code`, `name`, `types[]` (`{ id, code, name, status }` de los tipos que
  referencian la cuenta, **ACTIVE e INACTIVE**), `openingBalance`, `periodDebit`, `periodCredit`,
  `closingBalance`, `sourceTotals` (`fcpDebit`, `frcDebit`, `pdeCredit`, `ncCredit`, `returnCredit`,
  `otherDebit`, `otherCredit`), `status` (`PENDIENTE`/`SOBREAPLICADO`/`CUADRADO`), `movementCount`
  (total real de líneas del período, sin cap). Orden `code asc`; se publican todas las candidatas,
  también las que quedan en 0.
- `movements[]`: `journalEntryId`, `entryCode`, `date` (día del tenant `AAAA-MM-DD` de
  `postingDate`), `postingDate` (ISO), `sourceDocumentType`, `sourceDocumentId`,
  `sourceDocumentCode` (`string|null`), `description` (`string|null`), `lineNum`, `debit`, `credit`,
  `balance` (saldo corrido **por cuenta** desde su `openingBalance`), `category` (`FCP`/`FRC`/`PDE`/
  `NC`/`DEVOLUCION`/`OTRO`), `accountId`, `branchId` (`journalEntry.branchId`), `projectId`
  (`line.projectId`), `projectCode`. Solo del período; orden `postingDate asc, journalEntryId asc,
  lineNum asc` (desempate `id asc`); **cap 2000** (`MOVEMENTS_LIMIT`).
- `notes[]`: 7 notas fijas (signo del saldo, fecha contable y alcance de filtros, alcance reportable,
  cuentas candidatas y su limitación, clasificación por lado, cap de movimientos, moneda base) +
  avisos dinámicos (truncado; tope defensivo `CLEARING_TYPES_LIMIT` = 5000 del maestro; cuenta
  explícita sin tipos). Sin cuentas candidatas: **200** con `accounts: []`, `movements: []`,
  resumen en 0 y 3 notas propias (`EMPTY_REPORT_NOTES`), no 404.

**Cuentas candidatas.** Si viene `clearingAccountId` → esa cuenta (validada del tenant; si no
existe → 400). Si no → todas las cuentas de `LandedCostType` del tenant con `clearingAccountId !=
null`, **en todos los estados** (no se pierde el saldo histórico de un tipo inactivo). **Limitación
declarada:** si se quitó el clearing de **todos** los tipos, la cuenta deja de descubrirse; el
histórico sigue en el mayor y se consulta pasando `clearingAccountId`.

**Qué líneas cuentan y cómo se calcula.** Solo líneas de **asientos reportables**
(`reportableJournalEntryWhere()`): `POSTED`, excluyendo `REVERSAL`, `SALE_CANCELLATION` y
`PURCHASE_CANCELLATION`; incluye `sourceDocumentType = null` (asientos manuales). El par original
`CANCELLED` + su reversa queda fuera. `openingBalance` = Σ(debit − credit) de la cuenta en el mismo
alcance con `postingDate < inicio de from` (0 sin `from`); los débitos/créditos del período son las
sumas del rango con los mismos filtros; **`closingBalance = openingBalance + periodDebit −
periodCredit`**. **Saldo deudor** = gasto facturado pendiente de capitalizar; **acreedor** =
sobre-aplicación a revisar. **Estado** por signo: `PENDIENTE` (> 0), `SOBREAPLICADO` (< 0),
`CUADRADO` (≈ 0, tolerancia al centavo).

**Clasificación por lado y fuente.** Débitos: `PURCHASE_INVOICE` → `fcpDebit`/`FCP`;
`PURCHASE_RESERVE_INVOICE` → `frcDebit`/`FRC`; resto → `otherDebit`/`OTRO`. Créditos: `LANDED_COST` →
`pdeCredit`/`PDE`; `PURCHASE_CREDIT_NOTE` → `ncCredit`/`NC`; `PURCHASE_RETURN` →
`returnCredit`/`DEVOLUCION`; resto → `otherCredit`/`OTRO`. Los cruces (p. ej. un crédito con origen
`PURCHASE_INVOICE`) caen en `other*`; siempre `periodDebit = fcpDebit + frcDebit + otherDebit` y
`periodCredit = pdeCredit + ncCredit + returnCredit + otherCredit`. **`sourceDocumentCode`** se
resuelve en lote (sin N+1): `PURCHASE_INVOICE` → `PurchaseInvoice.code`; `PURCHASE_RESERVE_INVOICE` →
`PurchaseReserveInvoice.code`; `LANDED_COST` → `LandedCost.code`; `PURCHASE_CREDIT_NOTE` →
`PurchaseCreditNote.code`; `PURCHASE_RETURN` → `PurchaseReturn.code`; otros o `sourceDocumentId`
nulo/0 → `null`.

**Validaciones 400.** `from`/`to` inválidos o días inexistentes (`2026-02-30`) → `VALIDATION_ERROR`
de `@IsTenantDay`; `branchId`/`clearingAccountId`/`projectId` no enteros ≥ 1 → 400 del DTO;
`clearingAccountId` inexistente o de otro tenant → 400 «La cuenta de tránsito/clearing solicitada
(clearingAccountId=<id>) no existe en este tenant.».

**Límites del informe.** (1) solo descubre cuentas configuradas en algún `LandedCostType` (si se
quitó el clearing de todos: pasar `clearingAccountId`); (2) cap de 2000 **solo en la lista** — el
resumen y `movementCount` son del total real; (3) moneda base, no separa por moneda; (4) no es un
estado financiero ni genera asientos/G2/provisión; (5) cruces y asientos manuales se agrupan en
`other*`/`OTRO`, no se reinterpretan; (6) no hay aviso nuevo en el detalle del PDE (la cuenta de
tránsito se ve en su asiento; el F4 publica `accountSource: 'JOURNAL'`).

#### 7.h.3 Pantalla `/reports/landed-cost-clearing` y CSV

- **Hub:** **Informes → Reportes**, tarjeta `report-card-landed-cost-clearing` («Saldos de tránsito /
  clearing» — «Costos de importación pendientes de capitalizar», icono `sync`); ruta lazy
  `/reports/landed-cost-clearing` (`reports.routes.ts`); sin cambio de sidebar ni de permisos.
  Componente `LandedCostClearingReportComponent` (standalone, `OnPush`) y
  `ReportsService.getLandedCostClearingReport(filters)` (`GET <api>/reports/landed-cost-clearing`,
  solo filtros definidos/no vacíos).
- **H1** «Saldos de tránsito / clearing» (`clearing-report-title`) con ayuda
  (`clearing-report-help`). **Filtros:** Desde (`clearing-report-from`), Hasta
  (`clearing-report-to`), Sucursal (`clearing-report-branch`, «Todas las sucursales»), Consultar/
  Actualizar (`clearing-report-run`), Limpiar (`clearing-report-clear`), Exportar CSV
  (`clearing-report-export-csv`). Carga al iniciar sin filtros = todo el histórico. `from > to` avisa
  por toast («La fecha desde no puede ser posterior a la hasta») y no consulta. La UI no tiene
  selector de cuenta ni de proyecto (por API: `clearingAccountId`, `projectId`).
- **Resumen:** cuatro tarjetas `clearing-report-card-opening` (Saldo inicial), `-card-debit`
  (Débitos del período FCP/FRC), `-card-credit` (Créditos del período PDE/NC/devolución),
  `-card-closing` (Saldo final pendiente = `pendingBalance`); meta
  `clearing-report-summary-meta` con `clearing-report-counts` (Cuentas · Pendientes · Cuadradas ·
  Sobre-aplicadas · Sobre-aplicación a revisar: Bs … = también `overAppliedAccounts`/
  `overAppliedBalance`), `-movement-count`, `-net-balance` y `-generated-at` (fecha del tenant); aviso
  `clearing-report-truncated` si la lista se recortó.
- **Cuentas** (`clearing-report-accounts-table`; filas `clearing-report-account-row-<accountId>`):
  Código · Cuenta · Tipos de gasto (con «(inactivo)» o «—») · Saldo inicial · Débitos (subtexto
  FCP/FRC/Otros) · Créditos (subtexto PDE/NC/Devolución/Otros) · Saldo final · Estado (badge con
  texto: **Pendiente** / **Cuadrado** / **Sobre-aplicado**; `clearing-report-status-<accountId>`) ·
  Movimientos (sin fila de totales: los totales del período están en el resumen y el CSV).
- **Movimientos** (`clearing-report-movements-table`; filas
  `clearing-report-movement-row-<journalEntryId>-<lineNum>`): Fecha contable · Asiento · Documento
  (chip de categoría + código o tipo + subtexto tipo `#id`) · Descripción · Cuenta · Proyecto ·
  Débito · Crédito · Saldo corrido; vacío `clearing-report-movements-empty`.
- **Estados:** `clearing-report-loading`, `clearing-report-error` + `clearing-report-retry`; vacío
  sin cuentas `clearing-report-empty` con CTA `clearing-report-config-cta` («Configurar cuenta de
  tránsito/clearing») → `/landed-cost-types`; notas en `clearing-report-notes`.
- **CSV** (`downloadCsv`, BOM UTF-8, `;`; `saldos-clearing-<from|inicio>-<to|hoy>.csv`): 3 líneas de
  cabecera ("importes en moneda base (Bs), fechas en día del tenant"; criterio del saldo; filtro por
  `postingDate` y tope de 2000) y **3 bloques** (sin bloque Resumen: el resumen está en las tarjetas y
  metadatos de la pantalla) — **Cuentas** (Código, Cuenta, Tipos, Saldo inicial, Débitos, Débito
  FCP/FRC/otros, Créditos, Crédito PDE/NC/devolución/otros, Saldo final, Estado, Movimientos);
  **Movimientos** (Fecha contable, Asiento, Categoría, Documento, Tipo documento, Id documento,
  Descripción, Cuenta, Proyecto, Débito, Crédito, Saldo corrido); **Notas**.

#### 7.h.4 Hardening P2: E6–E8, E10–E16

**Regla común.** Validador central de T1214 (`account-usage-validation.util.ts`: existe en el
tenant, de detalle, activa, no bloqueada, naturaleza esperada si se declara; 400 con contexto) y
patrón de capturadas de los builders (`capturedAccountIfCompatible` + `assertAccountAcceptsCurrency`).
**Decisión:** naturaleza incompatible de una capturada ⇒ **se ignora y cae a la determinación**
(fallback); **moneda incompatible ⇒ 400**; inactiva/bloqueada/agrupadora/ajena ⇒ 400 del validador.

| ID | Qué se cerró (archivo:línea) | Decisión |
|---|---|---|
| **E6** | `inventory.journal-builder.ts:394-406`: capturada del ajuste validada contra `INVENTORY_OFFSET` (INCREASE: COST/EXPENSE/INCOME/EQUITY) o **`INVENTORY_OFFSET_EXIT`** (DECREASE: COST/EXPENSE); moneda `adjustment.currency` (`_capturedInventoryAccount`, `:54-81`) | Incompatible ⇒ fallback; moneda ⇒ 400 |
| **E7** | `inventory.journal-builder.ts:710-745`: `kitAcctCode`/`component.acctCode` contra `INVENTORY` (ASSET) y moneda `order.currency` | Incompatible ⇒ fallback; **moneda ⇒ 400 (implementada)** |
| **E8** | `accounting-account-types.ts:74-75` (`STOCK_REVALUATION_INCREASE` INCOME; `..._DECREASE` EXPENSE\|COST); `stock-revaluation.journal-builder.ts:71-104, 139-166` (capturada + moneda `doc.currency`); `stock-revaluations.service.ts:387-420, 748-772` (la línea guarda la cuenta efectiva del signo) | Incompatible ⇒ fallback; moneda ⇒ 400; la otra pata va `null` |
| **E10** | `bank-statements.service.ts`: crear `:265-279` (capturadas de líneas, lote), editar `:377-390`, postear `:489-565` — banco `ASSET\|LIABILITY`, ITF `EXPENSE` con `findMappingAccountId` (mapeo activo), contrapartidas libres; sin mapeo ITF activo ⇒ 400 accionable; el extracto queda en `DRAFT` | 400 que nombra línea/extracto |
| **E11** | `bank-reconciliation.service.ts:1348-1365`: `assertUsableAccountingAccounts` antes de persistir, también DRAFT; contexto «La línea N del ajuste de conciliación #<id> (campo accountId)» | Naturaleza libre; 400 con línea |
| **E12** | `incoming-payments.service.ts:1354, 1467, 1970, 2428` y `outgoing-payments.service.ts:1408, 1489, 1997, 2427`: `accountId` legacy y `accountLines` con el validador central en alta y edición (también rama de solo cabecera) | Naturaleza libre; 400 con cobro/pago y línea |
| **E13** | `tax-indicators.service.ts:51-54, 106-120, 261-270, 316-335`: create valida las cuentas efectivas (DTO o precargadas del mapeo); update las presentes no-null; `salesAccountId` → `TAX_OUTPUT` (**LIABILITY**); `purchaseAccountId` → `TAX_INPUT ?? ['ASSET']` (**ASSET**); contexto «El indicador de impuesto «CÓDIGO» (campo …)» | `null` limpia sin validar; exentos sin cuentas no se validan; update que no toca cuentas no revalida; `TAX_INPUT` no declarado ⇒ fallback ASSET |
| **E14** | `exchange-difference-accounts.util.ts:38-41, 130-180`: valida ganancia (`EXCHANGE_GAIN` → INCOME), pérdida (`EXCHANGE_LOSS` → EXPENSE\|COST) e histórico (`EXCHANGE_DIFFERENCE` → INCOME\|EXPENSE), con el origen en el contexto; misma precedencia mapeo del signo → Ajustes legacy → histórico → `null` | 400 accionable con cuenta, origen y naturaleza; sin cambio de precedencia/fallback |
| **E15** | `accounting-entry-types.ts` (unión), `accounting-account-types.ts` (`EXPECTED_ACCOUNT_TYPES`), `account-mappings/document-entry-types.util.ts` (`ENTRY_TYPE_LABELS`): `ICE_EXPENSE` retirado; `ICE_PAYABLE` (LIABILITY) sigue | Unión **51 → 50** (T1213 decía 50: se corrige la cifra); EXPECTED **35 → 34**; sin mapeo/migración |
| **E16** | `landed-costs.service.ts:4300-4312` (mapeo exacto `LANDED_COST/PURCHASES`, sin respaldo genérico desde T248); `accounting-settings.util.ts:5-33` (mapeo del signo → Ajustes → histórico) | Solo docstrings; sin cambio de comportamiento |

#### 7.h.5 Cómo conciliar (ejemplo numérico)

Tipo «Flete internacional» con clearing `1.1.3.02.001`; FCP de servicio por **100** (sin IVA para
simplificar):

| Momento | Movimiento en el informe | `opening` → débitos − créditos → `closing` | Estado |
|---|---|---|---|
| FCP confirmada | Débito `FCP` 100 (asiento `ASI-…`) | 0 → +100 − 0 → **100** | **Pendiente** |
| PDE aplicado (100 a inventario) | Crédito `PDE` 100, saldo corrido 0 | 100 → +0 − 100 → **0** | **Cuadrado** |
| (en lugar del PDE) NC de la FCP | Crédito `NC` 100 | 100 → +0 − 100 → **0** | **Cuadrado** |
| PDE anulado | El original `CANCELLED` y su reversa no cuentan; queda el débito de la FCP | 0 → +100 − 0 → **100** | **Pendiente** |
| Asiento manual que debita la cuenta | Débito `OTRO` | suma al saldo | según saldo |

**Contra el mayor:** el saldo final por cuenta debe coincidir con el **Mayor General** a la misma
fecha de corte (`postingDate`) y con los mismos filtros de sucursal/proyecto. Si no coincide: revise
la cuenta, la fecha (contable vs. del documento), los filtros y si hay asientos en la cuenta que
caigan en `OTRO` (el informe los muestra igual). Un saldo **acreedor** (`Sobre-aplicado`) avisa de
que se acreditó más de lo debitado (PDE sobre una FCP histórica que debitó gasto, NC duplicada,
asiento manual): el saldo corrido señala el movimiento que cruza a negativo.

#### 7.h.6 Evidencia, pruebas, gates y cierre

> **Medido en árbol (2026-12-21; logs en `%TEMP%\purchase-audit-fase2\` y `%TEMP%\`):**
> backend — informe: unit `landed-cost-clearing-report.service.spec.ts` **9/9** (9,513 s;
> `be-clearing-report-unit-4.log`), E2E nuevo `test/landed-cost-clearing-report.e2e-spec.ts` **6/6**
> (suite 86,891 s; jest 90,716 s; `be-clearing-report-e2e-4.log`), regresiones E2E **2 suites / 12 tests** (226,979 s;
> `be-clearing-report-e2e-regression-1.log`), `derived-invariants` VERDE (diana **85**,
> `sinDeclarar=0`; `pendingBalance`/`pendingAccounts` declarados); hardening A: unit **5 suites / 64**
> (11,538 s; `be-hardening1-unit-focused-2.log`) + contabilidad **13 suites / 135** (14,99 s;
> `be-hardening1-unit-accounting-all-1.log`); hardening B: unit **6 suites / 229** (12,784 s;
> `be-hardening2-unit-focal-2.log`) + módulos **17 suites / 313** (21,072 s;
> `be-hardening2-unit-modules-full-1.log`) + `exchange-difference-accounts.util.spec.ts` 10/10; E2E focal de
> hardening A **5 suites / 56** (402,199 s; `be-hardening1-e2e-focal-1.log`) y B **6 suites / 42**
> (471,069 s; `be-hardening2-e2e-focal-1.log`). Frontend: Karma focal **111/111 SUCCESS**, `ng build` AOT
> OK, bundle **158,6 / 2344,9 kB** (techos 163 / 2345; **sin subir techo**). Gates BE y cierre (incluido
> E2E focal de hardening): ver [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md)
> **§8.5**; **pre-push/UAT/on-prem/`ci:local`:** pre-push BE **431 suites / 6.059 tests PASS** (165,65 s; `root-be-push-t1215.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.685 SUCCESS** y bundle **158,6 / 2.344,9 kB** (techos 163 / 2345; `root-fe-push-t1215.log`; sin subir techo; `smoke:routes` y `smoke:routes:ids` verdes); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: `GET /reports/landed-cost-clearing` 200 vacío (0 cuentas/0 movimientos, 3 notas; UAT no tiene tipos de gasto de importación), `from` inválido → 400 y `clearingAccountId` ajeno → 400, catálogo 20/96, cobertura 89 MAPEADO + 5 LEGADO + 2 FALTAN; API :3000 pid 18120 y FE :4200 pid 28120 sanos; sin mutar datos; on-prem demo **b.38** (:4300, 557 s; `SaleInvoice=1`; migración 138/138; informe 200 vacío con 3 notas, catálogo 20/96, cobertura 91 MAPEADO + 5 LEGADO + 0 FALTAN, F4 `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.39** (:8443, 192 s; `SaleInvoice=2`; migración 138/138; health 200; sin smoke autenticado: credenciales por defecto no válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1215.log`); BE `52c8a886` (impl. `30ebcf3f`; origin = deploy), FE `68174e43` (impl. `8d75addd`; origin). **Hashes:** backend
> **`52c8a886`** (#124), frontend **`68174e43`** (#138), raíz **`8d3d7fc`**.

#### 7.h.7 Límites declarados de T1215 y provisión estimada

1. **Provisión estimada: NO implementada** — decisión contable pendiente del usuario, no un bug.
   **Actualizado en T1216:** la provisión estimada quedó **implementada en su primera versión
   (§7.i)** — captura en la FRC, devengo atómico (PDE estimado Dr Inventario/COGS · Cr Provisión),
   PDE final que la reemplaza (`estimateId`), anulación manual y reporte de provisiones—. Sigue
   **sin `varianceAccountId`** (la diferencia real−estimado va vía Inventario/COGS), sin G2
   automática, sin plantillas/PO, sin FCP directa estimada y sin IVA estimado. Al cerrar T1215
   seguía no implementada; el diseño propuesto (no aprobado entonces) se conserva en
   [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§9** y el
   diseño final en **§10**. **A partir de T1216 sí está hecho** (con esos límites).
2. **Informe de clearing:** solo descubre cuentas configuradas en algún tipo (si se quitó el clearing
   de todos: `clearingAccountId`); cap de 2000 movimientos (resumen/conteos completos); moneda base;
   sin selector de cuenta/proyecto en la UI ni enlace al asiento desde la tabla; no genera asientos.
3. **E6–E8:** naturaleza incompatible de la capturada ⇒ fallback (no 400); moneda incompatible ⇒ 400;
   el ajuste/ensamblaje/G2 con capturada compatible se comporta igual que antes.
4. **E10–E14:** la moneda de las cuentas no la valida el validador central (sigue en determinación /
   `validateAccountCurrencies`); E13 usa fallback `ASSET` para `purchaseAccountId` porque `TAX_INPUT`
   no está declarado, no valida exentos sin cuentas ni revalida en updates que no tocan cuentas; sin
   backfill de maestros/documentos existentes (se valida al crear/editar/postear).
5. **E15/E16:** sin schema, seed, migración, cuentas ni permisos nuevos; E16 solo comentarios.
6. **C6/C8/ND/devolución logística/G2 automática/estándar-moving-average:** siguen declarados como
   límites (ver §7.e.8 y `guia-parametrizacion-cuentas.md` §10).

### **7.i T1216 — PROVISIÓN ESTIMADA DE COSTOS DE IMPORTACIÓN: CAPTURA EN LA RECEPCIÓN, PDE ESTIMADO Y PDE FINAL (2026-12-21)**

> **Respuesta corta.** T1216 implementa la **primera versión aprobada** de la provisión estimada.
> En la **Recepción de Compra (FRC)** se capturan los **costos estimados de importación**
> (`estimatedCosts`) antes de confirmar. Al **confirmar** la recepción, en la **misma transacción**
> del stock y del asiento de recepción, se crea y aplica un **PDE estimado** (`isEstimate=true`,
> `status=APPLIED`) cuyo asiento es **Dr Inventario (lo que queda en stock) + Dr COGS (lo vendido) /
> Cr Provisión** (`LandedCostType.accrualAccountId`, LIABILITY). Cuando llega el costo real y se
> aplica el **PDE final** (`isEstimate=false`, con los gastos reales), el final **anula primero el
> estimado vigente** (misma transacción, motivo `Reemplazado por el PDE final <CODE>`) y deja
> **`estimateId`**; luego emite el asiento real (**Dr Inventario + Dr COGS / Cr clearing o cuenta
> de gasto**). Neto: **provisión 0**, **clearing 0**, **Inventario/COGS al costo real**. El
> estimado se puede **anular** con el endpoint existente (`POST /landed-costs/:id/cancel`, motivo
> obligatorio), lo que revierte devengo y valoración. **No hay `varianceAccountId`**: la diferencia
> real−estimado se resuelve vía Inventario/COGS. **Sin cuentas fijas, `EntryType`, mapeos ni
> permisos nuevos**; una migración aditiva (`20261221180000_t1216_estimated_landed_costs`,
> `erp_test` en **139**; UAT/on-prem pendientes root). Backend CHANGELOG **#125**; frontend **#139**.
> Detalle funcional: [`07-compras.md`](../user-manual/07-compras.md) **§9.7**; plan
> [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10**.

#### 7.i.1 Decisión, alcance y estado

| Pieza | Estado tras T1216 |
|---|---|
| Captura del estimado en la **recepción (FRC)** antes de confirmar | **RESUELTO** — `estimatedCosts` en los 5 endpoints de alta; tabla `PurchaseReceiptEstimatedCost`; `GET :id` lo devuelve; en recepción guardada es solo lectura (el PATCH no lo envía) |
| Cuenta de provisión **opt-in por tipo** (`LandedCostType.accrualAccountId`) | **RESUELTO** — LIABILITY activa, de detalle, no bloqueada, distinta de gasto y clearing; `null` = sin estimados para ese tipo; sin default/seed/backfill |
| **Devengo atómico** al confirmar | **RESUELTO** — PDE estimado (`isEstimate=true`, `APPLIED`) en la misma transacción; asiento Dr Inv/COGS · Cr Provisión; valoración estimada; rollback total si falla |
| **PDE final** que reemplaza al estimado | **RESUELTO** — anula el estimado vigente en la misma tx (motivo `Reemplazado por el PDE final <CODE>`) y deja `estimateId`; luego aplica el real; rollback total si falla (el estimado sigue APPLIED) |
| **Anulación manual** del estimado | **RESUELTO** — `POST /landed-costs/:id/cancel` con motivo; revierte devengo y valoración; el estimado queda `CANCELLED` |
| **Reporte de provisiones** y pantalla | **RESUELTO** — `GET /reports/landed-cost-provisions` + sección **«Provisiones de costos estimados»** en `/reports/landed-cost-clearing` (§7.i.6) |
| **F4 «Importación por proyecto»** | **RESUELTO** — excluye `isEstimate=true` (aplicados e ignorados); solo cuenta PDE reales (§7.i.7) |
| Recepción sin `estimatedCosts`, FCP directa (T1209), PDE manual | **SIN CAMBIOS** — no se crea PDE estimado; el flujo actual queda intacto |
| Variación a P&L, plantillas/PO, FCP directa estimada, IVA estimado, G2 automática | **LÍMITES DECLARADOS** — §7.i.9 |

**Schema (aditivo; `prisma/schema.prisma` + migración `20261221180000_t1216_estimated_landed_costs`,
idempotente, sin datos iniciales):** `LandedCostType.accrualAccountId Int?` (+ relación
`accrualAccount`, índice `(tenantId, accrualAccountId)`); `LandedCost.isEstimate Boolean @default(false)`
y `LandedCost.estimateId Int?` (índice `(tenantId, isEstimate, status)`);
`PurchaseReceiptEstimatedCost` (`tenantId`, `purchaseReceiptId` FK Cascade, `lineNum`,
`expenseTypeId` FK Restrict a `LandedCostType`, `description?`, `amount Decimal(14,2)`,
`amountBase Decimal(14,2)`, `currency VarChar(3)`, `exchangeRate Decimal(18,6)` default 1,
`allocationMethod` default `ROW_TOTAL`, `createdAt`; índices `(tenantId, purchaseReceiptId)` y
`(tenantId, expenseTypeId)`).

#### 7.i.2 Los asientos, paso a paso (con ejemplos numéricos)

**Configuración del ejemplo.** Tipo «Flete internacional»: cuenta de gasto `6.1.2.01.011`, cuenta de
tránsito/clearing `1.1.3.02.001` «Mercaderías en Tránsito» (opcional) y **cuenta de provisión**
`2.1.4.01.001` «Provisión de costos estimados de importación» (LIABILITY). Para simplificar se omite
el IVA; el IVA real de la FCP va a IVA crédito como siempre. Recepción: **10 u @ 100 = 1.000** de
mercadería, todo en stock al momento del devengo. Estimado de flete capturado en la recepción:
**300**.

**(a) Recepción con estimado → devengo (PDE estimado).** Al **confirmar** la recepción se emite su
asiento normal (Dr Inventario **1.000** / Cr GRIR o ALLOCATION **1.000**) y, en la **misma
transacción**, el PDE estimado aplica el gasto estimado contra la **provisión**:

| Asiento del PDE estimado (`isEstimate=true`, `APPLIED`) | Debe | Haber |
|---|---|---|
| Inventario (lo que queda en stock) | 300,00 | — |
| Costo de Ventas / COGS (lo ya vendido) | — | — |
| **Provisión de costos estimados** `2.1.4.01.001` (`accrualAccountId`) | — | 300,00 |

Valoración tras el devengo: Inventario **1.300** (10 u @ **130**), `PurchaseReceipt.totalCost` =
1.300. La contrapartida es la **cuenta de provisión del tipo** (`expense.accountId` persistido =
`accrualAccountId`); el builder no usa la cuenta de gasto ni el clearing para esta pata. Si parte de
la mercadería ya está vendida al confirmar, el estimado se parte igual que cualquier PDE: **Dr
Inventario + Dr COGS / Cr Provisión** (y por lote/serie si hay traza, F3.3).

**(b) Llega la FCP real (no toca la provisión).** Factura real del flete por **420**:

| Si el tipo tiene clearing (y la línea es de servicio) | Debe | Haber |
|---|---|---|
| Cuenta de tránsito/clearing `1.1.3.02.001` | 420,00 | — |
| Cuenta por pagar / IVA crédito | (IVA) | 420,00 (+ IVA) |

| Si no tiene clearing | Debe | Haber |
|---|---|---|
| Cuenta de gasto `6.1.2.01.011` | 420,00 | — |
| Cuenta por pagar / IVA crédito | (IVA) | 420,00 (+ IVA) |

**La FCP real no cancela la provisión**: son dos puentes distintos (provisión = costo estimado
pendiente de factura; clearing = gasto real facturado pendiente de capitalizar). Hasta aplicar el
PDE final, la provisión sigue en **300** y el clearing (si existe) en **420**.

**(c) PDE final — anula el estimado y aplica el real (misma transacción).** Al aplicar el PDE
final (con los gastos reales; el ejemplo: gasto real 420 de la FCP o cargado en el PDE):

| Orden | Asiento | Debe | Haber |
|---|---|---|---|
| 1. Anular el PDE estimado vigente (motivo `Reemplazado por el PDE final <CODE>`) | **Dr Provisión** `2.1.4.01.001` | 300,00 | — |
| | **Cr Inventario** (o COGS según la partición y D8) | — | 300,00 |
| 2. Aplicar el PDE final (`isEstimate=false`, `estimateId=<id estimado>`) | **Dr Inventario** (+ **Dr COGS** si parte vendida) | 420,00 | — |
| | **Cr Clearing** `1.1.3.02.001` (o **Cr cuenta de gasto** si la FCP debitó gasto) | — | 420,00 |

**Neto:** provisión **300 − 300 = 0**; clearing **420 − 420 = 0** (o gasto 420 − 420 = 0);
Inventario **1.000 + 420 = 1.420** (10 u @ 142) — o la parte que corresponda a Inventario/COGS si
ya se vendió, siempre al **costo real**. El PDE final queda `isEstimate=false` con
`estimateId=<id del estimado>`; el estimado queda `isEstimate=true`, `CANCELLED`, con ese motivo.
**Si el apply final falla**, todo hace rollback: el estimado sigue `APPLIED` y el final no queda
aplicado. `estimateId` se escribe recién en el **apply** del final (el borrador nace con
`estimateId=null`).

**(d) Real menor que el estimado (300 → 180).** FCP real 180 → Dr clearing 180. Al aplicar el final:
anula el estimado (Dr Provisión 300 / Cr Inventario 300) y aplica el real (Dr Inventario 180 / Cr
clearing 180). Neto: Inventario **1.000 + 180 = 1.180** (10 u @ **118**), provisión **0**, clearing
**0**. La diferencia (120) **no va a ninguna cuenta de resultado**: reduce el Inventario/COGS (la
reversa del estimado lo había subido a 1.300). Si el real fuera mayor, el mismo mecanismo sube el
costo.

**(e) Cancelación del estimado (manual, con motivo).** `POST /landed-costs/:id/cancel` sobre el PDE
estimado `APPLIED` (motivo obligatorio; mismo endpoint y flujo que anular un PDE):

| Asiento de la anulación del estimado | Debe | Haber |
|---|---|---|
| **Provisión de costos estimados** `2.1.4.01.001` | 300,00 | — |
| **Inventario** (lo que queda en stock) | — | 300,00 |
| **COGS** (si parte vendida; + reclasificación D8 si la partición cambió) | — | (parte) |

El asiento original del estimado queda `CANCELLED` y se emite su espejo `REVERSAL`; la valoración
vuelve a la de mercadería (1.000; 10 u @ 100); el estimado queda `isEstimate=true`, `CANCELLED` con
el motivo indicado y sale del reporte de provisiones. El PDE final posterior ya no encuentra
estimado vigente y aplica normal (sin `estimateId`). **Anular la recepción mientras el estimado está
`APPLIED` sigue bloqueado** por las guardas existentes (`findAppliedLandedCostForReceipt`: «No se
puede cancelar la recepción porque tiene el Precio de Entrega PDE-… aplicado. Anule primero el Precio
de Entrega.»): primero se anula el estimado.

**(f) Recepción sin estimado y FCP directa (sin cambios).** Una recepción sin `estimatedCosts` no
crea PDE estimado ni asiento de costeo: sigue su flujo actual (Dr Inventario / Cr GRIR o ALLOCATION;
el mismo estado `cost`/`totalCost`; `unitCost` de la línea queda nulo/0 hasta que un PDE lo
escriba). Una **FCP directa** (T1209) no tiene recepción ni estimado: su PDE real sigue exactamente
el flujo actual (Dr Inventario + Dr COGS / Cr clearing o gasto). Un PDE manual tampoco crea
estimados.

#### 7.i.3 Cuentas: `accrualAccountId` y validaciones

**Dónde se configura.** En **Configuración → Tipos de Gasto de Importación** (`/landed-cost-types`),
campo **«Cuenta de provisión de costos estimados (opcional)»**. No va en **Mapeos contables**, ni en
el artículo, ni en el socio: es un dato del **tipo de gasto** (como el clearing). El selector solo
ofrece cuentas **`LIABILITY` activas**; para quitarla se elige la opción vacía
(«Sin cuenta de provisión (no disponible para costos estimados)»), que envía `null`. La lista
muestra la columna **«Cuenta de provisión de costos estimados»** (`código — nombre` o «—»).

**Requisitos (400 accionable al guardar el tipo, `create`/`update`; y re-validación en el devengo):**

- existe en la empresa (tenant), está **activa**, **no bloqueada** y es **de detalle** (imputable);
- su naturaleza es **`LIABILITY`** (pasivo; p. ej. «Provisión de costos estimados de importación»,
  «Costos de importación por aplicar»). Una cuenta de resultado/activo no sirve;
- es **distinta** de la cuenta de gasto (`accountId`) y de la cuenta de tránsito/clearing
  (`clearingAccountId`);
- **opt-in:** `null`/ausente = tipo no disponible para estimados; no hay default, seed ni backfill;
  los tipos existentes nacen sin cuenta. El **CSV** del maestro no transporta la columna: conserva
  la provisión ya configurada y los códigos nuevos nacen sin ella.
- **Mensajes:** «La cuenta de provisión de costos estimados no puede ser la misma que la cuenta de
  gasto del tipo: …»; «…no puede ser la misma que la cuenta de tránsito/clearing del tipo: …»;
  «La cuenta de tránsito/clearing no puede ser la misma que la cuenta de provisión de costos
  estimados del tipo: …»; «La cuenta de provisión de costos estimados <código> — <nombre> es de tipo
  <TIPO>: la cuenta de provisión de costos estimados debe ser una cuenta de pasivo (LIABILITY). …»;
  cuenta inexistente/ajena/agrupadora/inactiva/bloqueada → 400 con el contexto «de provisión de
  costos estimados».

**En la recepción** el tipo debe estar **ACTIVE** y tener `accrualAccountId`; si no, el alta responde
**400 atómico** (sin recepción, stock, asiento, PDE ni línea estimada). Mensaje sin cuenta: «El tipo
de gasto <code> — <name> no tiene cuenta de provisión de costos estimados configurada; configúrela
en Tipos de gasto de importación o quite el costo estimado.». El devengo revalida dentro de la
transacción que la cuenta siga siendo usable (activa, no bloqueada, de detalle, LIABILITY) y que el
tipo siga ACTIVE.

**Histórico:** si el maestro cambia después del devengo, la historia manda: el asiento del estimado
y el reporte de provisiones leen `expense.accountId` persistido (la cuenta que realmente se
acreditó), no la configuración actual del tipo.

#### 7.i.4 Estados, `isEstimate`/`estimateId`, contrato y atomicidad

| Concepto | Regla |
|---|---|
| **PDE estimado** | `LandedCost` con `isEstimate=true`; nace `DRAFT` y queda **`APPLIED`** en la misma transacción del devengo (nunca queda un borrador suelto). Su `code` sale de la serie `LANDED_COST`; `date`/`postingDate` de la recepción; `purchaseReceiptId` = recepción; `purchaseInvoiceId=null`; `branchId` heredado con el motor único |
| **Estimado vigente** | `isEstimate=true` **y** `status=APPLIED`. Es el universo del reporte de provisiones y el que encuentra el apply final |
| **Estimado anulado o reemplazado** | `isEstimate=true`, `status=CANCELLED`; motivo manual o `Reemplazado por el PDE final <CODE>`. Sale de provisiones y de F4 |
| **PDE final** | `LandedCost` normal (`isEstimate=false`) de la misma recepción; al aplicar escribe **`estimateId`** = id del estimado que reemplazó (en el borrador es `null`) |
| **Estados en la UI** | chip/etiqueta **«Estimado»** si `isEstimate=true` y `status=APPLIED`; **«Estimado anulado»** si `isEstimate=true` y `CANCELLED`; el estado real (`APPLIED`) se conserva en el API. El PDE final con `estimateId` muestra «Reemplaza al PDE estimado #<id>» |
| **Enum** | sin cambios: se reutilizan `LandedCostStatus` (`DRAFT`/`APPLIED`/`CANCELLED`) y las guardas de ciclo de vida existentes |
| **Anulación** | `POST /landed-costs/:id/cancel` con motivo obligatorio sobre un `APPLIED`; el estimado queda `CANCELLED`. Anular la recepción con estimado `APPLIED` sigue bloqueado; primero se anula el estimado |
| **Unicidad** | un solo PDE estimado vigente por recepción; un segundo devengo responde 400 |

**Contrato de creación (`estimatedCosts`).** Los 5 endpoints de alta de recepción (`manual`,
`from-order`, `from-multi-order`, `from-multi-quotation`, `from-multi-reserve-invoice`) aceptan
`estimatedCosts?: Array<{ lineNum?: number; expenseTypeId: number; description?: string (≤ 500);
amount: number (> 0, mín. 0.01, moneda del documento); allocationMethod?: string }>` con
`@ArrayMaxSize(50)`. Si `allocationMethod` no viene, se usa el `defaultAllocationMethod` del tipo; si
`lineNum` no viene, el índice. `amountBase` se deriva con el TC de la recepción (redondeo único a
centavos, `Money`). El alta y `GET :id` devuelven `estimatedCosts[]` ordenado `lineNum, id` con
`expenseType { id, code, name, accrualAccountId }`; `PATCH` no lo acepta ni lo envía.

**Atomicidad.** El devengo va en la **misma transacción** que el stock y el asiento de recepción
(`confirmWithinTx`); si falla, se revierte todo. Si el apply del PDE final falla al anular el
estimado, se revierte todo y el estimado sigue `APPLIED`. Cualquier 400 de validación de la
recepción (tipo inexistente/inactivo/ajeno, sin cuenta de provisión, importe ≤ 0, método inválido,
más de 50 líneas) se produce **antes** de crear efectos.

#### 7.i.5 Configuración y UI (tipos, recepción, PDE, informe)

- **Tipos de gasto** (`/landed-cost-types`): campo `landed-cost-type-accrual-account` (solo
  `LIABILITY` activas; placeholder «Sin cuenta de provisión (no disponible para costos
  estimados)»), ayuda `landed-cost-type-accrual-hint` («Opcional. Debe ser una cuenta de pasivo
  (LIABILITY) activa y de detalle. Si se define, este tipo puede usarse en costos estimados de
  importación; el devengo acredita esta cuenta (Dr Inventario / Cr Provisión).»), validación cruzada
  en el formulario (`La cuenta de provisión de costos estimados no puede ser la misma que la cuenta
  de gasto.` / `…que la cuenta de tránsito/clearing.`), payload con `accrualAccountId` numérico o
  `null` explícito, y columna en el listado.
- **Recepción** (`/purchase-receipts`): sección **«Costos estimados de importación»**
  (`receipt-estimated-costs`) visible al crear (y en lectura si la recepción guardada los trae);
  ayuda `receipt-estimated-hint` («Al confirmar la recepción se devenga Dr Inventario / Cr
  Provisión. El PDE final con los costos reales reemplaza este estimado.»). Campos por fila:
  `receipt-estimated-type-<i>` (solo tipos ACTIVE con `accrualAccountId`; al elegir se precarga el
  método del tipo), `receipt-estimated-description-<i>` (≤ 500), `receipt-estimated-amount-<i>`
  (> 0, en la moneda del documento), `receipt-estimated-method-<i>`, `receipt-estimated-remove-<i>`;
  botón `receipt-estimated-add` («+ Agregar costo estimado»); fila `receipt-estimated-row-<i>`;
  total `receipt-estimated-total` (moneda del documento). Sin tipos con provisión:
  `receipt-estimated-empty` («No hay tipos de gasto con cuenta de provisión de costos estimados
  configurada.») + `receipt-estimated-config-link` → `/landed-cost-types`. Recepción guardada:
  `receipt-estimated-readonly` (solo lectura; el PATCH no envía estimados). Los 5 caminos de
  creación envían la misma forma.
- **PDE** (`/landed-costs`): la lista muestra chip **«Estimado»** (o «Estimado anulado») y la acción
  **Anular**; el form muestra el banner «**Estimado devengado:** Dr Inventario / Cr Provisión. Se
  regulariza al aplicar el PDE final con los costos reales. Para cambiarlo hay que *anularlo*
  (revierte el devengo y devuelve el costo).», pide **motivo obligatorio** al anular («Se reversará
  el asiento del estimado (Dr Inventario / Cr Provisión) y se devolverá el costo aplicado al
  inventario. Indique el motivo.») y avisa «Precio de Entrega estimado <code> anulado y devengo
  revertido». En el PDE final con `estimateId`: aviso `landed-cost-replaces-estimate`
  («Reemplaza al PDE estimado #<id>. El estimado quedó anulado y el costo se regularizó con los
  costos reales.»). El estimado `APPLIED` no es editable.
- **Informe de clearing** (`/reports/landed-cost-clearing`): sección **«Provisiones de costos
  estimados»** descrita en §7.i.6.

#### 7.i.6 Reporte de provisiones (`GET /reports/landed-cost-provisions`)

**Endpoint:** controller `reports`; JWT + `reports:view`; **solo lectura** (no crea asientos).
**Filtros** (`LandedCostProvisionsReportFiltersDto`): `from?`/`to?` (días del tenant `AAAA-MM-DD`,
`@IsTenantDay`; vacío = sin filtro; filtran por **`LandedCost.postingDate`** con `tenantDateRange`),
`branchId?` (`LandedCost.branchId`), `expenseTypeId?` (restringe el universo a estimados con alguna
línea de ese tipo **y limita las líneas publicadas** a ese tipo), `projectId?`
(`LandedCost.projectId`). Todos acotan el universo completo (`provisions`, `byType`, `summary`);
enteros ≥ 1 → 400 del DTO; día inexistente/inválido → 400.

**Universo:** `LandedCost { tenantId, isEstimate: true, status: APPLIED }` + filtros. Los estimados
anulados o reemplazados y los PDE reales **no cuentan**. **Lectura completa sin `take`** (declarada
`collection-caps-ok`): el resumen y `byType` son el total real del filtro; un recorte escondería
provisiones y publicaría un saldo falso.

**Respuesta** (`LandedCostProvisionsReportResponse`): `filters { from, to, branchId,
expenseTypeId, projectId }` (claves presentes; `null` si no se filtró) · `generatedAt` (ISO) ·
`summary { estimates, receipts, pendingAmountBase }` · `byType[]` · `provisions[]` · `notes[]`.

- `summary.estimates` = cantidad de PDE estimados vigentes; `receipts` = recepciones distintas con al
  menos un estimado vigente; **`pendingAmountBase` = Σ `amountBase` de las líneas publicadas**
  (moneda base; invariante declarada en `derived-invariants`, diana **86**).
- `byType[]`: `expenseTypeId`, `expenseTypeCode`, `expenseTypeName`, `accrualAccountId`,
  `accrualAccountCode`, `accrualAccountName`, `estimates` (PDE distintos del tipo), `amountBase`;
  orden por `expenseTypeCode` asc y `expenseTypeId`.
- `provisions[]`: `landedCostId`, `code`, `date` (día del tenant), `postingDate` (ISO), `receiptId`,
  `receiptCode`, `receiptDate`, `projectId`, `projectCode`, `branchId`, `supplierId`, `supplierName`,
  `currency`, `exchangeRate`, `totalBase`, `lines[]`.
- `lines[]`: `expenseTypeId`, `expenseTypeCode`, `expenseTypeName`, `description`, `amount` (moneda
  del documento), `amountBase`, `allocationMethod`, `accrualAccountId`, `accrualAccountCode`,
  `accrualAccountName`. **La cuenta publicada es la real que acreditó el asiento**
  (`expense.accountId`), no la configuración actual del tipo (fallback a
  `expenseType.accrualAccount`).
- Orden `postingDate desc, code desc, id desc`; líneas `lineNum asc, id asc`; importes en base a 2
  decimales en la frontera (Decimal); `exchangeRate` a 6.
- `notes[]`: 4 notas fijas (universo; filtros/`postingDate`; moneda base/redondeo; definición de
  `pendingAmountBase`/`estimates`/`receipts`/`byType`) + la nota de vacío **«No hay provisiones de
  costos estimados pendientes en el filtro.»** cuando no hay provisiones. Sin provisiones: **200**
  con `provisions: []`, `byType: []`, `summary` en 0 (no 404).

**Pantalla:** dentro de `/reports/landed-cost-clearing` (sin ruta nueva), debajo del informe de
clearing y con los **mismos filtros `from`/`to`/`branchId`**: sección `clearing-report-provisions`
(«Provisiones de costos estimados»), carga/error/reintento **independientes** del clearing
(`clearing-report-provisions-loading`, `-error`, `-retry`), tarjetas `-count` («PDE estimados
vigentes») y `-total` («Total pendiente (Bs)» = `summary.pendingAmountBase`), tabla `-table` con
filas **`-provision-row-<landedCostId>`** (PDE estimado, Recepción, Fecha, Proyecto, Tipo(s) de
gasto, Importe base (Bs), Cuenta de provisión), vacío `-empty` («Sin provisiones de costos
estimados») y notas `-notes`. La UI **no** expone `expenseTypeId`/`projectId` (por API); no hay CSV
propio de provisiones (el CSV del clearing no las incluye).

#### 7.i.7 F4 «Importación por proyecto»

`purchase-import-report.service.ts:388-395` agrega **`isEstimate: false`** al `baseWhere` común
(aplicados e ignorados): un PDE estimado vigente **no se cuenta como costeo aplicado** y uno
reemplazado **no se informa como anulación real**; la primera nota del informe lo explica («Solo se
incluyen Precios de Entrega (PDE) reales (isEstimate=false) en estado APPLIED; los PDE estimados
(isEstimate=true, T1216) no se cuentan como costeo aplicado…»). El PDE final (real) entra normal;
el estimado no altera los totales del proyecto. No hay una vista «estimado vs real» en F4.

#### 7.i.8 Evidencia, pruebas, gates y cierre

> **Medido en árbol (2026-12-21; logs en `%TEMP%\purchase-audit-fase2\`):**
> - **Backend — recepción:** unit focal `src/purchase-receipts/` **3 suites / 25 tests PASS**
>   (21,579 s; `be-t1216-receipt-unit.log`); **E2E** `test/purchase-receipt-estimated-costs.e2e-spec.ts`
>   **8/8 PASS** (suite 92,111 s; jest 94,822 s; `be-t1216-receipt-e2e-2.log`: captura/GET, PDE
>   estimado APPLIED y asiento Dr Inv `1.1.3.01.001` / Cr Provisión `2.1.4.01.001`, stock y
>   `totalCost`; **desde orden (from-order) y consolidada (from-multi-order): persistencia y
>   devengo del estimado en ambos caminos**; 400 atómico sin cuenta; sin estimados → flujo intacto;
>   tipo inactivo/ajeno; DTO `amount ≤ 0`; saldos POSTED; la 1.ª corrida **7/7** —230,689 s;
>   `be-t1216-receipt-e2e.log`— quedó superada por la ampliación); `build` 0, `typecheck:all` 0,
>   `lint:ci` 0/0; auditorías verdes
>   (`money`, `non-null` 1093, `explicit-any` 1, `collection-caps` 0, `census:inmemory` 109/0
>   movibles, `census:bulk` 282/0, `branch-required`, `derived-invariants` diana 86, `spec-clock`,
>   `single-engine`, `fixtures`, `suppressions`, `date-class` 0 hallazgos, `day-helpers`,
>   `tenant-isolation`).
> - **Backend — core:** unit focal `landed-cost-types.service.spec.ts` **32/32**,
>   `landed-cost-provisions-report.service.spec.ts` **5/5**, `landed-costs.service.spec.ts`
>   **54/54**, `purchase-import-report.service.spec.ts` **28/28** y clearing **9/9**; **E2E**
>   `test/landed-cost-estimates.e2e-spec.ts` **7/7 PASS** (suite 124,062 s; jest 125,351 s;
>   `be-t1216-core-e2e-2.log`: maestro `accrualAccountId`/`accrualAccount` y 400 de choque/LIABILITY;
>   recepción con estimado → PDE estimado APPLIED, asiento Dr Inv/Cr Provisión, stock y `totalCost`,
>   provisiones lo publica y F4 lo excluye; FCP real con clearing + PDE final → estimado CANCELLED
>   con motivo y `estimateId`, provisión 0, clearing 0, Inv/COGS reales, F4 solo el final; real menor
>   300 → 180 → inventario 118/u, provisión y clearing 0; con estimado APPLIED anular la recepción
>   sigue bloqueado y anular el estimado revierte devengo/valoración; recepción sin `estimatedCosts`
>   → flujo intacto; tipo sin provisión → 400 atómico). La 1.ª corrida
>   (`be-t1216-core-e2e-1.log`) fue 4/7 con 3 fallos del **test/fixture** (regex del mensaje,
>   `expenseTypeId` ausente en el payload del PDE del test, `unitCost` nulo hasta que un PDE lo
>   escribe), corregidos; no eran defectos de producto. **Regresión focal:**
>   `test/landed-costs.e2e-spec.ts` + `test/purchase-import-report.e2e-spec.ts` **2 suites / 15 tests
>   PASS** (184,593 s; `be-t1216-core-regression-1.log`); `derived-invariants` VERDE con
>   `pendingAmountBase` declarado (diana **86**, `sinDeclarar=0`; `totalAllocated`/`totalExpenses`
>   re-ancladas a `landed-costs.service.ts:2341/2343`).
> - **Frontend:** Karma focal: `landed-cost-types` **33/33**
>   (`fe-t1216-receipt-karma-types.log`), `purchase-receipts-form-estimated-costs.spec.ts`
>   **15/15** (`fe-t1216-receipt-karma-estimated.log`), receipt form + estimated **64/64**
>   (`fe-t1216-receipt-karma-receipts.log`), receipt list + `landed-costs.service` **17/17**
>   (`fe-t1216-receipt-karma-related.log`), `landed-costs/**` **99/99**
>   (`fe-t1216-pde-karma-landed-costs.log`), `reports/**` **120/120**
>   (`fe-t1216-pde-karma-reports.log`); `tsc` app/spec 0, `eslint` 0/0, prettier OK, `audit:ci`
>   verde; **`ng build` AOT OK** tras corregir el `TS2739` de `[formControl]="row.get(...)"` con
>   `estimatedControl(i, campo)` (139,260 s; `root-fe-build-t1216.log`); **bundle ARRANQUE 158,6 kB**
>   (techo 163) · **TOTAL 2350,5 kB** (techo **2360**, subido por root de 2345 a 2360 con razón
>   escrita en `scripts/audit-bundle-budget.mjs`: +5,6 kB vs 2344,9 de T1215, sin dependencia nueva,
>   arranque sin cambio; `root-fe-bundle-t1216.log`, `audit:bundle:check` VERDE, 453 ficheros JS).
> - **Migración:** `20261221180000_t1216_estimated_landed_costs` aplicada a **`erp_db`** y a
>   **`erp_test`** (**139** migraciones). UAT `erp_uat2` y on-prem: pendientes root.
> - **Cierre root (verificado):** pre-push BE **433 suites / 6.085 tests PASS** (145,94 s; `root-be-push-t1216.log`; 21 auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.725 SUCCESS** (3m06 s; `root-fe-push-t1216.log`) + bundle **158,6 / 2.350,5 kB** (techos **163 / 2360**; `audit:bundle:check` verde; 453 ficheros JS) + `audit:ci` y `smoke:routes` verdes; UAT `erp_uat2` con migración **139** aplicada y smoke de lectura: `GET /landed-cost-types` total=0 (sin tipos), `GET /reports/landed-cost-provisions` 200 vacío (estimates=0, receipts=0, pendingAmountBase=0; 5 notas), `from` inválida → 400, sin token → 401, clearing vacío (3 notas), catálogo 20/96; API :3000 pid 25116 y FE :4200 pid 24316 sanos; sin mutar datos; on-prem demo **b.40** (:4300, 472 s; `SaleInvoice=1`; migración **139/139**; 3 tipos con `accrualAccountId=null`; provisiones 200 vacío 5 notas; clearing vacío; catálogo 20/96; cobertura 91/5/0; F4 `notes=6`/`projects=0`; health 200) y TLS **b.41** (:8443, 569 s; `SaleInvoice=2`; migración 139/139; health 200 y cabeceras TLS; sin smoke autenticado: credenciales default no válidas), `ci:local` **13 pasos en verde** (ver `root-push-t1216.log`); BE `3da0da2a` (impl. `1627c23f`; origin = deploy), FE `a4f5fb30` (impl. `6fe282a9`; origin). **Hashes:** BE **`3da0da2a`** (impl. `1627c23f`; #125), FE **`a4f5fb30`** (impl. `6fe282a9`; #139), raíz **`c49b0fb`**.

#### 7.i.9 Límites declarados de T1216

1. **Sin variación a cuenta de resultado (P&L).** No hay `varianceAccountId`: la diferencia
   real−estimado se resuelve vía **Inventario/COGS** (anular el estimado y aplicar el real). Si el
   bien ya se vendió, la reversa y el real van por el reparto Inventario/COGS del motor (con la
   reclasificación D8 si la partición cambió); no hay un asiento separado de variación.
2. **Sin plantillas, PO ni FCP directa estimada.** El estimado se captura **solo en la recepción
   (FRC)** al crearla; no en órdenes, cotizaciones, plantillas, FCP directa (T1209) ni PDE manual.
   Una recepción guardada no permite editar/agregar estimados.
3. **Sin IVA estimado ni impuestos.** El estimado es el **neto** del gasto; IVA, IT, ICE y
   retenciones siguen con la factura real. No hay estimación de diferencia de cambio.
4. **Sin G2 automática** (sigue manual; lectura F4 × G2 es T1211).
5. **Un solo estimado vigente por recepción**; el estimado nace y se aplica en la misma transacción
   (no queda DRAFT suelto).
6. **Cuenta de provisión:** no se re-valida al postear el asiento más allá del builder; si el maestro
   cambia después del devengo, la historia manda (`expense.accountId` persistido en asiento y
   reporte). El maestro sí se valida al guardar el tipo y el devengo revalida la configuración
   dentro de la tx.
7. **Reporte de provisiones:** lectura **completa sin paginación** (el filtro es la cota; un `take`
   falsearía `pendingAmountBase`); sin `expenseTypeId`/`projectId` en la UI; sin CSV propio de
   provisiones; moneda base; la cuenta publicada es la real del asiento.
8. **F4:** los estimados quedan fuera del costeo aplicado y de los ignorados; no hay vista
   «estimado vs real».
9. **CSV del maestro:** no transporta `accrualAccountId`; conserva la provisión existente y los
   códigos nuevos nacen sin ella; no revalida la ambigüedad de ruteo (C6).
10. **Período contable del PDE final:** si la fecha contable (`postingDate`) del final cae en un
    período cerrado, el apply final falla (409) y **todo hace rollback**: el estimado sigue
    `APPLIED` y no se escribe `estimateId`; reabra/ajuste la fecha contable del final y reintente.
11. **Siguen como límites declarados** C6, C8, ND de compra, devolución logística, G2 automática,
    estándar/moving-average; no se tocaron las guardas de anulación de recepción/FCP/NC con PDE
    aplicado. **UAT/on-prem/pre-push/`ci:local`:** ver cierre root arriba y `AUDIT.md` **T1216**.
    **Actualizado en T1217:** los límites que T1217 resolvió (variación a P&L, plantillas/PO, FCP
    directa estimada, filtros UI/CSV/historial del reporte, variación en F4) se retiraron; los
    **vigentes** están en **§7.j.10** y en el plan §10.10.

### **7.j T1217 — VARIACIÓN P&L, `SETTLED`, `apply-estimate`, PLANTILLAS, PEDIDO DE COMPRA, REPORTE CON HISTORIAL Y F4 CON VARIACIÓN (2026-12-21)**

> **Respuesta corta.** T1217 **completa** la provisión estimada en su alcance aprobado
> T1216+T1217. Si **todos** los tipos del estimado declaran una **cuenta de variación P&L**
> (`LandedCostType.varianceAccountId`, EXPENSE/COST), el PDE final **no anula** el estimado: lo deja
> **`SETTLED`**, el **inventario/COGS queda al estimado** y emite **un asiento único** de
> regularización (**Dr Provisión** por el estimado + **Dr Variación** si el real fue mayor / **Cr
> Variación** si fue menor / **Cr cuentas reales** del PDE final). Si **ningún** tipo la declara, se
> conserva el **modo estándar T1216** (anula estimado + aplica real → Inventario/COGS al real). La
> **política mixta** (unos sí, otros no) → **400**. Además: **plantillas** de precarga por tipo,
> **costos estimados en el Pedido de Compra** copiados a la recepción, **`apply-estimate`** (PDE
> estimado manual desde un DRAFT de recepción o de **FCP directa**), **reporte** con filtros UI de
> tipo/proyecto, origen FCP directa, CSV propio e **historial estimado vs real**, y **F4** con
> `varianceTotal` e identidad `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`.
> **Sin cuentas fijas, `EntryType`, mapeos ni permisos nuevos**; migración aditiva
> `20261221210000_t1217_estimate_completion` (`erp_db` y `erp_test` en **140**; UAT/on-prem
> pendientes root). Backend CHANGELOG **#126**; frontend **#140**. Detalle funcional:
> [`07-compras.md`](../user-manual/07-compras.md) **§9.7**; plan
> [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10.11**.
> Backend `ab6ab8d8`; frontend `027954c6`; raíz `PENDIENTE_HASH_ROOT`; cierre
> verificado por root (ver `AUDIT.md` **T1217**).

#### 7.j.1 Decisión, alcance y estado

| Pieza | Estado tras T1217 |
|---|---|
| **Variación P&L** (`varianceAccountId`) | **RESUELTO** — cuenta opcional EXPENSE/COST del tipo, distinta de gasto/clearing/provisión; snapshot `LandedCostExpense.varianceAccountId`; modo homogéneo; `LandedCost.varianceMode`/`varianceTotal`; estimado `SETTLED`; asiento único de regularización; cancelaciones |
| **Plantillas** (`estimateDefaultMode`/`estimateDefaultValue`) | **RESUELTO** — `NONE`/`FIXED`/`PERCENT_VALUE`; solo precarga («Agregar costos sugeridos» en recepción y PO); el backend no calcula plantillas |
| **Pedido de Compra** (`PurchaseOrderEstimatedCost`) | **RESUELTO** — planificación sin contabilizar ni mover stock; copia como borrador editable a la recepción del pedido |
| **`apply-estimate`** | **RESUELTO** — `POST /landed-costs/:id/apply-estimate` sobre DRAFT de recepción o FCP directa; auto-settle del final por recepción **o** FCP directa |
| **Reporte de provisiones** | **AMPLIADO** — filtros `expenseTypeId`/`projectId` en UI, origen FCP directa, `varianceMode`, `settled[]` (estimado vs real), resumen ampliado y **CSV propio** |
| **F4** | **AMPLIADO** — `varianceTotal` por PDE/proyecto/resumen, tarjeta/columna/CSV; identidad actualizada; estimados (`isEstimate=true`, incluidos `SETTLED`) fuera |
| **Modo estándar / flujos sin estimado** | **SIN CAMBIOS** — sin `varianceAccountId`: T1216 intacto; sin `estimatedCosts`/`apply-estimate`: flujo actual |

**Schema (aditivo; migración `20261221210000_t1217_estimate_completion`, idempotente, sin datos
iniciales):** `LandedCostStatus` suma `SETTLED`; `LandedCostType.varianceAccountId Int?`
(+ `varianceAccount`, índice `(tenantId, varianceAccountId)`), `estimateDefaultMode String @default("NONE")`,
`estimateDefaultValue Decimal? @db.Decimal(14,4)`; `LandedCost.varianceMode Boolean @default(false)`,
`varianceTotal Decimal(14,2) @default(0)`, `settledAt DateTime?`, `settledById Int?`,
`settledByLandedCostId Int?`, índice `(tenantId, estimateId)`; `LandedCostExpense.varianceAccountId Int?`;
`PurchaseOrderEstimatedCost` (`id`, `tenantId`, `purchaseOrderId` Cascade, `lineNum`, `expenseTypeId`
Restrict, `description?`, `amount`, `amountBase`, `currency`, `exchangeRate`, `allocationMethod`,
`createdAt`; índices `(tenantId, purchaseOrderId)` y `(tenantId, expenseTypeId)`). Aplicada a `erp_db`
(**140**) y `erp_test` (**140**); UAT/on-prem pendientes root. `src/generated`: **236 → 237** ficheros.

#### 7.j.2 Modo variación: el asiento de regularización (ejemplo numérico)

**Configuración del ejemplo.** Tipo «Flete internacional»: cuenta de gasto `6.1.2.01.011`, cuenta de
tránsito/clearing `1.1.3.02.001` «Mercaderías en Tránsito», cuenta de provisión `2.1.4.01.001`
«Provisión de costos estimados de importación» (LIABILITY) y **cuenta de variación P&L**
`6.3.9.01.001` «Variación de costos de importación» (EXPENSE). Recepción: **10 u @ 100 = 1.000** de
mercadería, todo en stock. Estimado de flete: **150**. Sin IVA (el IVA real va con la FCP).

**(a) Devengo del estimado (T1216, sin cambios).** Al confirmar la recepción se crea y aplica el
**PDE estimado** (`isEstimate=true`, `status=APPLIED`, `varianceMode=true`), con
`LandedCostExpense.varianceAccountId` = snapshot de la cuenta de variación:

| Asiento del PDE estimado | Debe | Haber |
|---|---|---|
| Inventario (lo que queda en stock) | 150,00 | — |
| **Provisión de costos estimados** `2.1.4.01.001` | — | 150,00 |

Valoración: inventario **1.150** (10 u @ **115**); `PurchaseReceipt.totalCost` = 1.150.

**(b) Llega la FCP real (no toca la provisión).** FCP del flete por **180**, con clearing:
Dr clearing `1.1.3.02.001` 180 / Cr CxP (+ IVA). La provisión sigue en 150 y el clearing en 180.

**(c) PDE final en modo variación (real 180 > estimado 150).** El estimado **no se anula**: pasa a
**`SETTLED`**. El PDE final emite **un asiento único** (`source LANDED_COST`, `doc.id` del final;
fecha/`postingDate`/TC/sucursal/proyecto del final):

| Asiento único de regularización del PDE final (`varianceMode=true`) | Debe | Haber |
|---|---|---|
| **Provisión de costos estimados** `2.1.4.01.001` (estimado por tipo) | 150,00 | — |
| **Variación P&L** `6.3.9.01.001` (delta = 180 − 150 = **+30**) | 30,00 | — |
| **Clearing** `1.1.3.02.001` (cuenta real del gasto del final) | — | 180,00 |

**Neto:** provisión **150 − 150 = 0**; clearing **180 − 180 = 0**; **inventario sigue en 1.150**
(10 u @ **115**, al estimado — no se toca `Stock.avgCost`/kardex/recepción); **variación P&L +30**
(gasto). El PDE final queda `isEstimate=false`, `status=APPLIED`, `varianceMode=true`,
`varianceTotal=30`, `estimateId=<estimado>`, con `capitalizedTotal`/`cogsTotal` **copiados del
estimado** y `expenseTotalBase=180` (el gasto real). El estimado queda `SETTLED` con
`settledAt`, `settledById`, `settledByLandedCostId=<final>`; su `transactionId`, totales y asiento
**no se tocan** y su `varianceTotal` queda 0.

**(d) Real menor (real 120 < estimado 150).** FCP real 120 (Dr clearing 120). Al aplicar el final:

| Asiento único del PDE final | Debe | Haber |
|---|---|---|
| **Provisión de costos estimados** `2.1.4.01.001` | 150,00 | — |
| **Variación P&L** `6.3.9.01.001` (delta = 120 − 150 = **−30**) | — | 30,00 |
| **Clearing** `1.1.3.02.001` (real) | — | 120,00 |

Neto: provisión 0, clearing 0, inventario sigue **1.150** (115/u) y **variación P&L −30** (ingreso;
el real menor no baja el inventario, se reconoce en resultado). Si real = estimado (150): Dr Provisión
150 / Cr clearing 150; sin línea de variación y `varianceTotal=0`.

**(e) Cómo se arma el asiento (builder).** `buildLandedCostVarianceJournalEntryLines`
(`src/common/accounting/landed-cost.journal-builder.ts`) agrupa el estimado por `expenseTypeId`:
`estimateBase` = Σ `amountBase` de las líneas estimadas del tipo y su cuenta de provisión =
`expense.accountId` del estimado (`accrualAccountId`); `actualBase` = Σ `amountBase` de las líneas
del final del tipo; `delta = actualBase − estimateBase`; la cuenta de variación = snapshot
`varianceAccountId` del gasto estimado (si faltara → 400 de error de datos). **Dr Provisión** = Σ
`estimateBase` agrupado por cuenta; **Dr/Cr Variación** = `|delta|` por cuenta y signo (no netea
tipos distintos; si dos tipos comparten cuenta y signo se suman en esa línea); **Cr cuentas reales** =
líneas del final. Cuadre: `ΣProvisión + Σdelta+ = Σactual + Σ|delta−|` (`_assertBalanced`). El
importe en moneda del documento se reparte por mayor residuo contra los créditos; base exacta en
`debitLocal`/`creditLocal`. Detalle de líneas: descripciones «Reversa de provisión estimada
(<CODE estimado>) — <CODE final>» y «Variación de costo de importación <CODE final> — <tipo>».

**Validación del final.** Cada línea del final debe tener `expenseTypeId` no nulo y su tipo debe
estar entre los **tipos estimados**; los tipos estimados ausentes en el final se tratan como real 0.
Si falta tipo o hay uno nuevo → **400**: «En modo variación, el PDE final solo puede regularizar
tipos ya estimados; faltan tipos o hay tipos nuevos: <detalle>». No se exige que el final traiga
todos los tipos.

**Qué NO toca la regularización.** No toca Stock, `Stock.avgCost`, `StockMovement`,
`PurchaseReceiptItem/TotalCost` ni `PurchaseInvoiceItem/TotalCost`; no crea
`LandedCostTrackingAllocation` para el final; no consume stock; no genera reclasificación D8; no
revaloriza. Copia a las líneas del final la foto valorizada del estimado
(`copyEstimateAllocationToFinalItems`) para que F4 muestre el landed en existencia al estimado.

#### 7.j.3 Modo estándar T1216 vs modo variación (diferencia)

| | **Modo estándar** (`varianceMode=false`) | **Modo variación** (`varianceMode=true`) |
|---|---|---|
| Cuándo | **Ningún** tipo del estimado tiene `varianceAccountId` | **Todos** los tipos del estimado lo tienen |
| Política mixta | — | **400** «Los tipos de un costo estimado deben usar la misma política de variación: todos con cuenta de variación P&L o todos sin ella. Tipos con variación: <codes>; sin variación: <codes>.» |
| Estimado al aplicar el final | Se **anula** (`CANCELLED`, motivo `Reemplazado por el PDE final <CODE>`) y se revierte su asiento/valoración | **No se anula**: pasa a **`SETTLED`**; conserva asiento, valoración y totales |
| Asiento del final | Anula el estimado (Dr Provisión / Cr Inv-COGS) + aplica el real (Dr Inv + Dr COGS / Cr clearing o gasto) | **Asiento único**: Dr Provisión + Dr/Cr Variación P&L / Cr cuentas reales |
| Inventario / COGS | Queda al **costo real** (mayor o menor que el estimado) | Queda al **estimado**; la diferencia va a **resultado** (variación) |
| `varianceTotal` | 0 | `actualBase − estimateBase` (puede ser negativo o 0) |
| `capitalizedTotal`/`cogsTotal` del final | Los del real (reparto del apply real) | Los del **estimado** |
| Anular el final | Reversa normal + D8/stock/recepción/factura como siempre | Revierte **solo** su asiento; el estimado `SETTLED` vuelve a `APPLIED`; sin tocar stock/recepción/factura ni D8 |
| Anular el estimado | `APPLIED` → se anula como siempre | `SETTLED` → **400**; primero anular el PDE final |

**Regla de la cuenta de variación** (`LandedCostType.varianceAccountId`, opcional): existe en el
tenant, **activa**, **no bloqueada**, **de detalle**, naturaleza **`EXPENSE` o `COST`**, **distinta**
de la cuenta de gasto (`accountId`), del clearing (`clearingAccountId`) y de la provisión
(`accrualAccountId`). Mensajes: «La cuenta de variación P&L no puede ser la misma que la cuenta de
gasto del tipo: …»; «…la misma que la cuenta de tránsito/clearing del tipo: …»; «…la misma que la
cuenta de provisión de costos estimados del tipo: …»; «La cuenta de variación P&L <código> —
<nombre> es de tipo <TIPO>: la cuenta de variación P&L debe ser de resultado de gasto o costo
(EXPENSE o COST). Elija una cuenta de resultado o deje la cuenta de variación vacía.». `null`/ausente
= sin variación; ausente en PATCH = no cambia. El CSV del maestro **no** transporta la cuenta.

#### 7.j.4 `SETTLED`, anulación del final y anulación del estimado

- **Estimado `SETTLED`** (`isEstimate=true`, `status=SETTLED`): es un estimado **regularizado por su
  PDE final** en modo variación. La UI lo rotula **«Estimado regularizado»** y **no** ofrece Anular;
  el reporte de provisiones lo excluye de pendientes y lo muestra en el historial (`settled[]`). Su
  `settledByLandedCostId` apunta al PDE final; `settledAt`/`settledById` dicen cuándo y quién.
- **Anular el PDE final en modo variación** (`POST /landed-costs/:id/cancel` con motivo obligatorio):
  revierte **solo** el asiento de regularización (`reverseJournalEntry`, `LANDED_COST`, `doc.id`,
  `postingDate` recibido, descripción «Anulación de <CODE>: <motivo>») y devuelve el estimado
  `SETTLED` a **`APPLIED`** (limpia `settledAt`/`settledById`/`settledByLandedCostId`); el final queda
  `CANCELLED` con el motivo. No se toca stock, recepción, factura ni D8. El estimado vuelve a ser
  **provisión vigente** (aparece en el reporte) y vuelve a bloquear la anulación de la recepción/FCP.
- **Anular un estimado `SETTLED`** (manual): **400** «El Precio de Entrega estimado <CODE> ya fue
  regularizado por el PDE final <FINAL>; anule primero el PDE final.» (se busca el final por
  `settledByLandedCostId` y, por si faltara, por `estimateId` APPLIED). Un estimado `APPLIED` se anula
  como siempre (revierte devengo y valoración; ver §7.i.2(e)).
- **Guardas:** anular la recepción/FCP con estimado `APPLIED` o con final `APPLIED` sigue bloqueado
  por las guardas existentes (`findAppliedLandedCostForReceipt` / equivalentes de FCP). Si se anula
  el final en modo variación, el estimado vuelve a `APPLIED` y vuelve a bloquear.
- **Período cerrado:** si el `postingDate` del final cae en un período cerrado, el apply falla (409)
  y **todo hace rollback**: el estimado sigue `APPLIED` (o `SETTLED` si ya lo estaba) y no se escribe
  `estimateId`; reabra/ajuste la fecha contable y reintente.

#### 7.j.5 `apply-estimate`: PDE estimado manual desde un DRAFT (recepción o FCP directa)

**Endpoint:** `POST /landed-costs/:id/apply-estimate` (permiso `landed-costs:edit`, el mismo que
`:id/apply`). Aplica un **DRAFT** como **PDE estimado**: fuerza en cada gasto la **cuenta de
provisión** del tipo (`accountId = accrualAccountId`), guarda el snapshot `varianceAccountId` y la
política homogénea, marca el documento `isEstimate=true` y llama a `applyWithinTx` en la **misma
transacción**: asiento **Dr Inventario + Dr COGS (si vendido) / Cr Provisión** y valoración con el
estimado. Los importes capturados **no se tocan**; los gastos con `purchaseInvoiceId` o
`purchaseInvoiceItemId` no nulos se rechazan (400: traza a factura real); cada tipo debe estar
**ACTIVE** del tenant con `accrualAccountId`; el origen debe ser **recepción xor FCP directa**, con
gastos e ítems, y **sin otro estimado `APPLIED`** del mismo origen. Un `DRAFT` que ya es estimado no
se vuelve a aplicar. El flujo normal `apply` no cambia (sigue usando la cuenta capturada/determinada).

**Flujo desde FCP directa (manual).** (1) En la **Factura de Compra directa**, **Copiar a → Precio
de Entrega** (crea el DRAFT del PDE con la FCP como origen). (2) En el DRAFT, **agregar los gastos
estimados a mano** (no usar «Cargar gastos del proyecto» con gastos trazados a facturas reales: un
estimado no se vincula a facturas reales). (3) Pulsar **«Aplicar estimado»** en el formulario del PDE
(`data-testid="pde-apply-estimate"`, confirmación; ayuda `pde-estimate-help`). Queda `APPLIED` +
`isEstimate`. (4) Cuando llegue el costo real, aplicar el **PDE final** de la **misma FCP directa**:
el auto-settle lo busca por `purchaseInvoiceId` y lo **regulariza** (modo variación) o lo **anula**
(modo estándar, y el apply real actualiza los costos de la factura como en T1209). También aplica a
un DRAFT de recepción (p. ej. armar el estimado manualmente en vez de capturarlo en la recepción).

**Auto-settle generalizado:** en `applyWithinTx`, para un PDE final (`!doc.isEstimate`) se busca el
estimado `APPLIED` de la **misma recepción** (si `purchaseReceiptId != null`) **o** de la **misma FCP
directa** (si `purchaseInvoiceId != null`); si existe y `varianceMode` → regularización (asiento
único); si no → cancela el estimado (motivo `Reemplazado por el PDE final <CODE>`, día del final) y
sigue el apply real.

**UI del PDE:** botón **«Aplicar estimado»** visible en DRAFT editable (deshabilitado sin gastos o
con acción en vuelo; «Aplicando estimado...» mientras envía); confirmación y toast; recarga el
documento → «Estimado»; el aviso indica que no usa las cuentas de gasto capturadas y que para FCP
directa hay que agregar gastos estimados manuales.

#### 7.j.6 Plantillas por tipo y Pedido de Compra (resumen contable)

- **Plantillas** (`estimateDefaultMode`: `NONE`/`FIXED`/`PERCENT_VALUE`; `estimateDefaultValue`):
  **solo precarga** de la UI («Agregar costos sugeridos» en recepción y PO). `FIXED` = importe en la
  moneda del documento (> 0 y ≤ 9.999.999.999,99); `PERCENT_VALUE` = % del valor de la mercadería
  (> 0, ≤ 100, hasta 4 decimales) → `round((valor/100) × subtotal de mercadería, 2)`; descripción =
  nombre del tipo; método = default del tipo; no duplica tipos ya cargados; editable/borrable. El
  backend **no** calcula plantillas ni contabiliza por la plantilla. No viaja en el CSV del maestro.
- **Pedido de Compra:** `estimatedCosts[]` en alta/edición (cota 50; tipo ACTIVE con provisión;
  importe > 0; `amountBase` a la tasa del PO) → `PurchaseOrderEstimatedCost`. **No contabiliza ni
  valoriza stock** (no crea PDE, ni kardex, ni asiento). `findOne`/`getDraft` lo devuelven; el
  `PATCH` con `estimatedCosts` reemplaza el juego. Al crear la **recepción desde pedido** (single o
  multi-pedido): si el payload **no trae la clave `estimatedCosts`**, se copian los del PO como
  borrador editable (misma moneda → mismo `amount`; moneda distinta → `amountBase` del PO convertido
  con la tasa de la recepción); si trae un array (incluido `[]`), manda lo enviado. **No** se copia
  en `from-multi-quotation` ni `from-multi-reserve-invoice`. La copia no contabiliza: el devengo
  ocurre al confirmar la recepción como siempre.
- **Detalle completo (contrato, validaciones, UI, evidencia):** plan §10.11.4–§10.11.5; manual
  [`07-compras.md`](../user-manual/07-compras.md) **§9.7**.

#### 7.j.7 F4 «Importación por proyecto» con variación

`purchase-import-report.service.ts` publica **`varianceTotal`** por PDE (`pdes[].varianceTotal`),
por proyecto y en `summary` (Σ de los PDE del período; puede ser negativa). Los PDE normales = 0; el
PDE final en modo variación lleva `capitalizedTotal`/`cogsTotal` del estimado, `expenseTotalBase`
real y `varianceTotal = actualBase − estimateBase`. **Identidad actualizada**:
`expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal` (por PDE, proyecto y resumen),
repetida en las notas. La pantalla muestra tarjeta **«Variación P&L (regularización)»**
(`purchase-import-card-variance`, con signo), columna **«Variación P&L (Bs)»** en proyectos y en los
PDE (`purchase-import-pde-variance`), y el CSV la incluye (resumen, proyectos, PDE y una línea de
identidad en las notas). **Siguen excluidos** los estimados (`isEstimate=true`; también los
`SETTLED`): solo cuenta PDE reales (`isEstimate=false`, `APPLIED`). F4 no genera asientos ni G2.

#### 7.j.8 Reporte de provisiones: filtros UI, CSV e historial estimado vs real

**Endpoint:** `GET /reports/landed-cost-provisions` (`reports:view`; solo lectura). **Filtros**
`from`, `to`, `branchId`, `expenseTypeId`, `projectId`: los cinco acotan **ambas partes** (pendientes
sobre el estimado; `settled[]` sobre el PDE final); `expenseTypeId` restringe pendientes a estimados
con una línea del tipo **y limita las líneas publicadas** a ese tipo; en `settled[]` incluye finales
cuyo **estimado o final** tenga una línea de ese tipo. **Pendientes** (`provisions[]`):
`isEstimate=true && status=APPLIED` + filtros (los `SETTLED`/`CANCELLED` y los reales no cuentan),
con `varianceMode` y origen FCP directa (`purchaseInvoiceId`/`purchaseInvoiceCode`/
`purchaseInvoiceDate`; `receiptId/Code/Date` en null). **Resumen:** `{ estimates, receipts,
pendingAmountBase, settledEstimates, settledVarianceBase }` (`settledEstimates = settled.length`;
`settledVarianceBase = Σ varianceBase`). **Historial `settled[]`:** PDE finales `isEstimate=false`,
`APPLIED`, `estimateId` no nulo (estándar y variación), con `finalLandedCostId`, `finalCode`,
`finalDate`, `finalPostingDate`, `estimateId`, `estimateCode`, origen (`receipt*` o
`purchaseInvoice*`), `project*`, `branchId`, `supplier*`, `currency`, `exchangeRate`,
`estimatedBase` (= `expenseTotalBase` del estimado), `actualBase` (= del final), `differenceBase` (=
actual − estimado), `varianceBase` (= `final.varianceTotal`; 0 en estándar), `varianceMode`,
`settledAt` (= `estimate.settledAt ?? final.appliedAt`). Orden `final.postingDate desc, final.code
desc, id desc`. `settled[]` incluye **también** las regularizaciones estándar (`varianceMode=false`,
`varianceBase=0`) para comparar estimado vs real. `notes`: 5 fijas + nota de vacío «No hay
provisiones de costos estimados pendientes en el filtro.» cuando no hay pendientes. **Lectura
completa sin paginación** en ambas consultas (el filtro es la cota).

**Pantalla** (`/reports/landed-cost-clearing`, sin ruta nueva): filtros **Tipo de gasto**
(`clearing-report-expense-type`; incluye tipos inactivos para histórico) y **Proyecto**
(`clearing-report-project`), además de Desde/Hasta/Sucursal; «Consultar/Actualizar» recarga los
informes; «Limpiar» resetea todos; fallo de catálogo → aviso no bloqueante
(`clearing-report-catalog-warning`). Tarjetas: `clearing-report-provisions-count` («PDE estimados
vigentes»), `-provisions-total` («Total pendiente (Bs)»), `clearing-report-settled-count`
(«Regularizados (estimado vs real)») y `clearing-report-settled-variance-total` («Variación P&L total
(Bs)», con signo). Tabla de pendientes `clearing-report-provisions-table` con filas
`clearing-report-provision-row-<id>`: **PDE estimado · Origen (Recepción REC-… / FCP directa FCP-…) ·
Fecha · Proyecto · Tipo(s) de gasto · Importe base (Bs) · Cuenta de provisión · Modo** (badge «Modo
variación» `clearing-report-provision-variance-<id>` o «—»). Sección **«Estimado vs real
(regularizados)»** (`clearing-report-settled`): tabla `clearing-report-settled-table` con filas
`clearing-report-settled-row-<finalId>` (PDE final con fecha · PDE estimado · Origen · Proyecto ·
Estimado (Bs) · Real (Bs) · Diferencia (Bs) · Variación P&L (Bs) · Modo · Fecha regularización),
badge de modo `clearing-report-settled-mode-<id>`, vacío `clearing-report-settled-empty`. **CSV de
provisiones** (propio; el CSV del clearing queda intacto): botón
`clearing-report-provisions-export-csv`, archivo
`provisiones-costos-importacion-<from>-<to>.csv` (BOM UTF-8, `;`, `\r\n`; escape de comas, `;`,
comillas y saltos), con bloque **«Provisiones pendientes de costos estimados»** (PDE; Origen; Fecha;
Proyecto; Tipos; Importe base; Cuenta de provisión; Modo variación Sí/No) y bloque **«Regularizados —
estimado vs real»** (PDE final; PDE estimado; Origen; Fecha final; Proyecto; Estimado base; Real
base; Diferencia base; Variación P&L; Modo; variación 0 en estándar).

#### 7.j.9 Evidencia, pruebas, gates y cierre

> **Medido en árbol (2026-12-21; logs en `%TEMP%\purchase-audit-fase2\`):**
> - **Backend — core:** E2E `test/landed-cost-estimates-variance.e2e-spec.ts` **6/6 PASS**
>   (`be-t1217-core-e2e-2.log`, suite 105,761 s: modo variación 150 → 180 con asiento único Dr
>   Provisión `2.1.4.01.001` + Dr Variación / Cr reales, inventario al estimado, `SETTLED`,
>   reversión al anular el final, real menor, 400 de política mixta, 400 al anular `SETTLED`);
>   `test/landed-cost-apply-estimate.e2e-spec.ts` **5/5 PASS** (`be-t1217-core-e2e-3.log`, 77,192 s:
>   DRAFT de recepción y de **FCP directa**, auto-settle por `purchaseInvoiceId`, rechazo de gastos
>   trazados, un solo estimado por origen, 400 de tipo sin provisión); regresión
>   `test/landed-cost-estimates.e2e-spec.ts` **7/7 PASS** (`be-t1217-core-e2e-4.log`, 54,377 s; jest
>   55,948 s). Unit focal final **7 suites / 160 tests PASS** (`be-t1217-core-unit-final.log`);
>   suite unitaria **completa 438 suites / 6.141 tests PASS** (155,659 s;
>   `be-t1217-core-unit-full.log`). `build` 0, `typecheck:all` 0 (`be-t1217-core-build-final2.log`,
>   `be-t1217-core-typecheck-all-2.log`), `lint:ci` 0/0 y `gate:rapido` **7/7** (94 s;
>   `be-t1217-core-gate-rapido.log`); auditorías verdes (`money` 0, `non-null` 1093, `explicit-any`
>   1, `collection-caps` 0, `census:inmemory` 0 movibles [base 107, hoy 109], `census:bulk` 282/0,
>   `branch-required`, `derived-invariants` diana **86** `sinDeclarar=0`, baseline sin cambios y solo
>   3 citas reancladas (`be-t1217-core-derived-final.log`), `spec-clock`, `single-engine`, `fixtures`,
>   `suppressions`, `date-class` 0, `day-helpers`, `tenant-isolation`, `detectors`,
>   `security-headers`, `exit-codes`). La 1.ª corrida fue 5/6 (`be-t1217-core-e2e-variance-1.log`) y
>   `e2e-2`/`e2e-3` fallaron una suite cada una por expectativas de test (campos nuevos
>   `settled`/`summary`), no por producto; corregidas.
> - **Backend — PO:** E2E `test/purchase-order-estimates.e2e-spec.ts` **10/10** (suite 102,164 s;
>   jest 105,798 s; `be-t1217-po-e2e-2.log`), regresión receipt T1216 **8/8**
>   (`be-t1217-po-e2e-t1216-regression-1.log`), `purchase-flow` + `document-copy-purchases`
>   **2 suites / 31** (`be-t1217-po-e2e-purchase-regression-1.log`, 180,543 s); unit nuevos **3
>   suites / 28** (`be-t1217-po-unit-new-1.log`); `purchase-receipts.service.spec.ts` **7/7**
>   (`be-t1217-po-unit-receipts-2.log`); gates verdes (incl. `derived-invariants`, `money`,
>   `non-null` 1093, `explicit-any` 1, `collection-caps` 0, `census:bulk` 282/0, `branch-required`,
>   `date-class`, `detectors`, `exit-codes`, `security-headers`, `single-engine`, `fixtures`,
>   `suppressions`, `spec-clock`, `day-helpers`, `tenant-isolation`). **Preexistente y fuera de
>   T1217 (no forma parte del pre-push):** `audit:copiar-a:check` falla en
>   `src/sales-orders/sales-orders.service.ts:2749` (`toOptionalInputJson(lr.customFields)`), archivo
>   sin diff en el árbol; no se tocó.
> - **Frontend:** Karma focal config+receipt **124 SUCCESS** (`fe-t1217-config-karma.log`: types form
>   25 + list 18; receipt form 64 + estimated-costs 27), PO **54 SUCCESS**
>   (`fe-t1217-po-karma-purchase-orders-2.log`: 24 nuevos + 30; spec estimados 22/22 en
>   `fe-t1217-po-karma-estimated-3.log`), PDE `landed-costs/**` **113/113**
>   (`fe-t1217-pde-karma-landed-costs.log`), F4 **24/24** (`fe-t1217-pde-karma-reports.log`),
>   reporte componente+util **40** (`fe-t1217-report-karma-focused.log`) y `reports/**` **137/137**
>   (`fe-t1217-report-karma-reports.log`); `tsc` app/spec 0, `eslint` 0/0, `audit:ci` verde,
>   `format:check:touched` OK 33; **`ng build` AOT OK** (`root-fe-build-t1217.log`); **bundle
>   ARRANQUE 158,6 kB** (techo 163) · **TOTAL 2361,8 kB** (techo **2375**, subido por root de 2360 a
>   2375 con razón en `scripts/audit-bundle-budget.mjs`: T1217 +11,3 kB vs 2350,5, sin dependencia
>   nueva, arranque sin cambio; `root-fe-bundle-t1217.log`, `audit:bundle:check` verde, 453 ficheros
>   JS).
> - **Migración:** `20261221210000_t1217_estimate_completion` aplicada a **`erp_db`** (**140**) y
>   **`erp_test`** (**140**). UAT `erp_uat2` / on-prem b.42/b.43 y pre-push BE/FE/`ci:local`:
>   pre-push BE **438 suites / 6.141 tests PASS** (174,43 s; `root-be-push-t1217.log`; 21 auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** (2m54 s; `root-fe-push-t1217.log`) + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `audit:bundle:check` verde; 453 ficheros JS) + `audit:ci` y `smoke:routes` verdes (AOT build OK); UAT `erp_uat2` con migración **140 finalizadas / 141 filas** (1 `rolled_back` histórica) y smoke de lectura: `GET /landed-cost-types` total=0, `GET /reports/landed-cost-provisions` 200 con summary `{estimates:0,receipts:0,pendingAmountBase:0,settledEstimates:0,settledVarianceBase:0}`, `settled=[]`, 6 notas; `from` inválida → 400, sin token → 401, `POST /landed-costs/999999/apply-estimate` → 404 con token (ruta viva) y 403 sin token; F4 con `varianceTotal=0` y 1 proyecto; API :3000 pid 27100 y FE :4200 pid 6068 sanos; sin mutar datos; on-prem demo **b.42** (:4300, 629 s; `SaleInvoice=1`; migración **140/140**; 3 tipos con `varianceAccountId=null`/`estimateDefaultMode=NONE`; provisiones 200 con summary ampliado, `settled=[]`, 6 notas; F4 `varianceTotal=0`, 0 proyectos, 7 notas; `apply-estimate` 404; health 200; columnas/tabla verificadas) y TLS **b.43** (:8443, 97 s; `SaleInvoice=2`; migración 140/140; health 200 y cabeceras TLS; sin smoke autenticado: credenciales default no válidas), `ci:local` **13 pasos en verde** (ver `root-push-t1217.log`); BE `ab6ab8d8` (impl. `4ac71371`; origin = deploy), FE `027954c6` (impl. `db2021e2`; origin); nota: `format:check:touched` en FE solo marca el `CHANGELOG.md` histórico (no corre en pre-push; entradas T1217 formateadas) y `audit:copiar-a:check` sigue rojo preexistente en `sales-orders.service.ts:2749` (fuera del pre-push; archivo sin diff).. **Hashes:** backend `ab6ab8d8` (impl. `4ac71371`), frontend `027954c6` (impl. `db2021e2`),
>   raíz `PENDIENTE_HASH_ROOT`.
> - **Cifras:** `audit:agents-figures` **30/30 VERDE** (`date-class-apariciones` 1754 → **1765**;
>   `eslint-disable-generados` y `comentario-generados-207` 236 → **237**; comentario de
>   `backend-erp/scripts/audit-explicit-any.mjs:27` actualizado con autorización de lead).

#### 7.j.10 Límites declarados de T1217

Los límites vigentes están consolidados en el plan §10.10. Los propios de T1217:

1. **Política mixta no permitida** (400 literal); no hay variación por línea ni neteo entre tipos
   distintos (cada cuenta de variación recibe su línea por signo).
2. **Modo variación deja inventario/COGS al estimado** y la diferencia en resultado; **no hay G2
   automática** ni revalorización posterior (si se quiere ajustar la existencia, G2 manual).
3. **Sin IVA ni tributos estimados** ni diferencia de cambio estimada.
4. **Un solo estimado vigente por origen** (recepción o FCP directa); el estimado manual exige
   DRAFT con gastos e ítems, tipo ACTIVE con provisión y **sin gastos trazados a factura real**; en
   modo variación el final solo puede regularizar tipos ya estimados.
5. **Captura:** en la recepción solo al crear (guardada = solo lectura); en el PO, editable en
   `OPEN`; la copia PO→recepción solo aplica a pedidos (single/multi-order) y solo si la recepción no
   envía `estimatedCosts`; no hay copia desde cotización multi ni reserva; el PO no contabiliza ni
   reserva stock; el backend no calcula plantillas.
6. **CSV del maestro:** no transporta cuentas (provisión/variación) ni plantilla; conserva lo
   existente y no revalida la ambigüedad de ruteo (C6).
7. **Reporte:** sin paginación (el filtro es la cota); moneda base; la cuenta publicada es la real
   del asiento; `expenseTypeId` en `settled[]` no recorta las líneas del final; sin detalle por
   línea del final ni enlace al asiento; **CSV de provisiones propio** (el del clearing intacto).
8. **F4:** sin vista «estimado vs real» (la da el reporte de provisiones); `varianceTotal`
   informativo para la identidad; no genera G2 ni asientos.
9. **Sin Playwright nuevo de T1217** (Karma sobre template real + build AOT + E2E backend).
10. **Período contable del PDE final** cerrado → 409 y rollback total; **UAT/on-prem/pre-push/
    `ci:local`:** verificado por root (`AUDIT.md` **T1217**).

## 📦 Documentos de Stock

### **8. STOCK TRANSFER (Traspaso de Stock)**

**Momento:** Al confirmar el traspaso

```
┌─────────────────────────────────────────────────────────────────┐
│  TRASPASO: TR-001 | Origen: Almacén Central → Destino: Tienda   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Por cada línea de item transferido:                            │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Inventario Destino                   $500            │
│    Descripción: "Traspaso Inventario Dest — TR-001"             │
│    Item: Laptops                                                  │
│    Quantity: 5                                                   │
│    Warehouse: Tienda (destino)                                   │
│    Contra-cuenta: Inventario Origen                               │
│    Referencia: STOCK_TRANSFER #TR-001, línea 1                  │
│                                                                   │
│  Línea 2:                                                        │
│    Crédito:  Inventario Origen                    $500            │
│    Descripción: "Traspaso Inventario Orig — TR-001"             │
│    Item: Laptops                                                  │
│    Quantity: 5                                                   │
│    Warehouse: Almacén Central (origen)                           │
│    Contra-cuenta: Inventario Destino                              │
│    Referencia: STOCK_TRANSFER #TR-001, línea 1                  │
│                                                                   │
│  TOTALES: Débitos: $500 = Créditos: $500 ✅                       │
└─────────────────────────────────────────────────────────────────┘
```

**NOTA:** El asiento se genera AUNQUE ambas cuentas sean la misma (SAP B1 lo hace así).

---

### **9. STOCK ADJUSTMENT (Ajuste de Inventario)**

**Momento:** Al confirmar el ajuste

```
┌─────────────────────────────────────────────────────────────────┐
│  AJUSTE DE INVENTARIO: AJ-001 | Tipo: INCREMENTO               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Caso INCREMENTO (aumento de stock):                            │
│  ────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Inventario                           $200           │
│    Descripción: "Ajuste Incremento Inventario — AJ-001"         │
│    Item: Laptops                                                  │
│    Quantity: +2                                                 │
│    Warehouse: Almacén Central                                    │
│    Contra-cuenta: Compensación Inventario                        │
│    Referencia: STOCK_ADJUSTMENT #AJ-001, línea 1                │
│                                                                   │
│  Línea 2:                                                        │
│    Crédito:  Compensación Inventario               $200           │
│    Descripción: "Compensación Ajuste Inventario — AJ-001"        │
│    Item: Laptops                                                  │
│    Contra-cuenta: Inventario                                     │
│    Referencia: STOCK_ADJUSTMENT #AJ-001, línea 1                │
│                                                                   │
│  TOTALES: Débitos: $200 = Créditos: $200 ✅                       │
│                                                                   │
│  Caso DECREMENTO (pérdida de stock):                            │
│  ────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Compensación Inventario                $150           │
│    Descripción: "Compensación Ajuste Inventario — AJ-001"        │
│    Contra-cuenta: Inventario                                     │
│    Referencia: STOCK_ADJUSTMENT #AJ-001, línea 1                │
│                                                                   │
│  Línea 2:                                                        │
│    Crédito:  Inventario                           $150           │
│    Descripción: "Ajuste Decremento Inventario — AJ-001"         │
│    Contra-cuenta: Compensación Inventario                        │
│    Referencia: STOCK_ADJUSTMENT #AJ-001, línea 1                │
│                                                                   │
│  TOTALES: Débitos: $150 = Créditos: $150 ✅                       │
└─────────────────────────────────────────────────────────────────┘
```

### **9.b STOCK REVALUATION (Revalorización de Inventario)** — G2

> Asigna un **nuevo costo** a los artículos de un almacén. **No mueve cantidades** (el
> kardex la registra con cantidad 0 y el costo nuevo): solo actualiza `Stock.avgCost` y el
> valor del inventario. La contrapartida del ajuste va a **dos cuentas del maestro** del
> artículo, resueltas por la jerarquía (matriz artículo-almacén → artículo → grupo →
> almacén), igual que en SAP B1 (*Inventory Revaluation Increase / Decrease*):

| Campo del maestro | Cuándo se usa | Asiento |
|---|---|---|
| `stockRevaluationAccountId` («Revalorización») | el valor **aumenta** | **Cr** Revalorización |
| `stockRevaluationOffsetAccountId` («Contrapartida») | el valor **disminuye** | **Dr** Contrapartida |

```
Caso AUMENTO — existencia 100, costo 50.00 → valor 5,000.00; nuevo costo 55.00:
──────────────────────────────────────────────────────────────────
  Línea 1: Débito  Inventario                         $500.00
           Descripción: "Revalorización REV-000001 — Laptops"
           Contra-cuenta: Revalorización
  Línea 2: Crédito Revalorización                     $500.00
           Descripción: "Revalorización REV-000001 — Laptops"
           Contra-cuenta: Inventario
  TOTALES: Débitos: $500 = Créditos: $500 ✅   ·   avgCost queda 55.000000

Caso DISMINUCIÓN — mismo artículo; nuevo valor total 4,500.00:
──────────────────────────────────────────────────────────────────
  Línea 1: Débito  Contrapartida Revalorización       $500.00
           Descripción: "Revalorización REV-000002 — Laptops"
           Contra-cuenta: Inventario
  Línea 2: Crédito Inventario                         $500.00
           Descripción: "Revalorización REV-000002 — Laptops"
           Contra-cuenta: Contrapartida Revalorización
  TOTALES: Débitos: $500 = Créditos: $500 ✅   ·   avgCost queda 45.000000
```

**Reglas:** la fecha de contabilización decide el período (409 si está cerrado, T149); el
ajuste **no** reexpresa costos de ventas históricos (va íntegro a inventario y a las
cuentas de revalorización — límite declarado); anular el documento revierte el asiento y
**restituye el costo** contra la existencia actual, dejando el movimiento de kardex
inverso.

> **Lectura de G2 en el informe F4 (T1211):** las revalorizaciones `APPLIED` del período se leen en
> «Importación por proyecto» como `revaluationDelta`/`revaluations[]` informativos (no se suman a la
> existencia valorizada); **no** se generan desde el PDE. Ver **§7.d**.

---

## 💰 Documentos de Pago/Cobro

### **10. INCOMING PAYMENT (Cobro)**

**Momento:** Al confirmar el cobro

```
┌─────────────────────────────────────────────────────────────────┐
│  COBRO: COB-001 | Cliente: ABC Corp | Total: $1,000             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Método de pago: Transferencia Bancaria                          │
│  Aplicado a: Facturas FV-001 ($700) + FV-002 ($300)              │
│                                                                   │
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1:                                                        │
│    Débito:  Banco (BANK)                         $1,000           │
│    Descripción: "Cobro COB-001 — Banco"                          │
│    Partner: ABC Corp                                             │
│    Referencia: INCOMING_PAYMENT #COB-001                         │
│                                                                   │
│  Línea 2:                                                        │
│    Crédito:  CxC (ACCOUNTS_RECEIVABLE)               $1,000         │
│    Descripción: "Cobro COB-001 — CxC"                            │
│    Partner: ABC Corp                                             │
│    Referencia: INCOMING_PAYMENT #COB-001                         │
│                                                                   │
│  TOTALES: Débitos: $1,000 = Créditos: $1,000 ✅                   │
└─────────────────────────────────────────────────────────────────┘
```

**Cobros parciales y QR del POS (Incremento 1.3-a).** Cada medio de pago del checkout del POS
(efectivo, tarjeta, transferencia, **QR** o abono del cliente) se registra como **su propio
Incoming Payment**, con su línea en `PaymentReconciliation` por el importe aplicado a la factura;
la factura puede quedar con **saldo** si una parte se vendió a crédito. El **abono del cliente**
no crea un cobro nuevo: aplica un anticipo existente contra la CxC (Dr Anticipo de clientes / Cr
CxC). El **crédito (fiado)** **no es un cobro**: no crea `IncomingPayment`, no se aplica con
`PaymentReconciliation` y no tiene asiento propio; queda como saldo de la factura en **CxC**
(**§13**).

El **pago QR** es un cobro con `paymentMethod = QR` y la **referencia** que capturó el cajero
(`referenceNo`). La cuenta del débito se resuelve con el **mapeo de Banco** (`INCOMING_PAYMENT /
BANK`), igual que una transferencia; **no hay una cuenta contable QR propia** en 1.3-a. No hay
integración bancaria: el asiento registra el cobro cuando el POS lo confirma y la acreditación
real del banco se concilia **manualmente** con el extracto (cap. 10 §4). Si el tenant no tiene el
mapeo de Banco, el asiento falla y la venta no se registra.

**Si hay diferencia de cambio (pagos en moneda extranjera):**
```
Línea adicional:
  Débito/Crédito:  Diferencia de cambio (ganancia o pérdida)  $5
  Descripción: "Diferencia de cambio — COB-001"
```

La cuenta **no** se elige al armar el asiento: la resuelve el motor, en este orden (el mismo en
cobros/pagos, compras, revaluación y diferencia automática de asientos manuales):

1. **Mapeo del signo** en **Mapeos contables** (`/account-mappings`): `EXCHANGE_GAIN`
   («Diferencia de cambio — ganancia») o `EXCHANGE_LOSS` («Diferencia de cambio — pérdida»).
2. **Claves anteriores de Ajustes** (`exchangeRateGainAccountId`/`…LossAccountId`), solo para
   tenants que ya las tenían cargadas.
3. **Mapeo histórico** `EXCHANGE_DIFFERENCE`, que tiene **una sola cuenta, de ingreso**: es el
   último recurso; por eso conviene tener los dos mapeos del signo (una pérdida no debe caer en un
   ingreso).

**Si el cliente retiene impuestos (T91, 2026-09-13):**

El cliente retiene IT/IUE y paga el neto. La CxC del documento origen quedó abierta
por el **total facturado**, así que el importe retenido no se pierde: se debita a la
cuenta de **retención por cobrar** (activo) y la factura se cierra completa.

```
┌─────────────────────────────────────────────────────────────────┐
│  COBRO: COB-070 | Cliente: ABC Corp | Total facturado: Bs 3.990  │
│  Retención IT 3%: Bs 119,70 | Cobrado en caja: Bs 3.870,30       │
├─────────────────────────────────────────────────────────────────┤
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│  Línea 1:  Débito  Caja/Banco (CASH/BANK)            Bs 3.870,30 │
│            "Cobro COB-070 — CASH"                                │
│  Línea 2:  Débito  1.1.2.08.001 IT Retenido por Cobrar  Bs 119,70│
│            (WITHHOLDING_TAX_RECEIVABLE — cuenta del tipo)        │
│            "Cobro COB-070 — Retención sufrida"                   │
│  Línea 3:  Crédito CxC Clientes M/N (ACCOUNTS_RECEIVABLE)        │
│            Bs 3.990,00 — "Cobro COB-070 — Aplicación CxC"        │
│                                                                   │
│  TOTALES: Débitos 3.990 = Créditos 3.990 ✅                       │
└─────────────────────────────────────────────────────────────────┘
```

| Elemento | Regla |
|---|---|
| Cuenta del débito | `WithholdingTaxType.receivableAccountId` del tipo elegido; si el tipo no la tiene, la cuenta genérica del mapping `INCOMING_PAYMENT / WITHHOLDING_TAX_RECEIVABLE` (`1.1.2.08.003`) |
| Cuentas por defecto (BO) | IT → `1.1.2.08.001`, IUE → `1.1.2.08.002` (sembradas); RC-IVA no tiene cuenta sufrida (solo se retiene: somos agentes) |
| Importe | `IncomingPayment.withholdingAmount` (el monto retenido); la suma de métodos de pago debe ser `total − retención` |
| Alcance | Solo cobros de facturas/notas de débito. En un cobro **a cuenta contable** no hay CxC que cerrar y el backend lo rechaza con 400 |
| Contrapartida | La CxC se acredita por el **total facturado** (no por el neto): así la factura queda con `balanceDue = 0` |

> **Contexto del fix (T91):** antes de esta fecha el campo «Retención» del cobro
> existía en el formulario y en el DTO, pero el asiento **no lo leía**: el guardado
> fallaba con `Asiento desbalanceado en INCOMING_PAYMENT … (diff = retención)` (500).
> La retención sufrida es un **activo** (por cobrar o compensar contra el impuesto),
> no un gasto ni un pasivo: no se usa la cuenta de IT/IUE por pagar, que es la del
> lado en que retenemos nosotros al proveedor.

### **11. BANK STATEMENT (Extracto Bancario) — cargos tipificados ITF**

**Momento:** Al postear el extracto bancario (`POST /bank-statements/:id/post`)

Cada línea del extracto con cuenta asignada genera un asiento de 2 líneas
(lado banco + contrapartida). Desde 2026-08-16 (Fase T1 del plan tributario BO),
una línea puede marcarse con `chargeType = 'ITF'` **sin cuenta contable**: la
contrapartida se resuelve automáticamente desde el mapeo
`BANK_STATEMENT / FINANCIAL_TRANSACTION_TAX` (cuenta por defecto BO:
`6.2.1.01.013` "ITF — Impuesto a las Transacciones Financieras").

```
┌─────────────────────────────────────────────────────────────────┐
│  EXTRACTO: EXT-000001 | Cargo ITF (crédito en extracto): Bs 3.50 │
├─────────────────────────────────────────────────────────────────┤
│  ASIENTO CONTABLE:                                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                   │
│  Línea 1 (lado banco):                                           │
│    Crédito:  Banco (cuenta GL de la cuenta bancaria)    Bs 3.50  │
│    Descripción: "ITF débitos/créditos — Banco"                   │
│                                                                   │
│  Línea 2 (contrapartida, resuelta por mapping):                  │
│    Débito:   6.2.1.01.013 ITF (FINANCIAL_TRANSACTION_TAX) Bs 3.50│
│    Descripción: "ITF débitos/créditos — Contrapartida"           │
│                                                                   │
│  TOTALES: Débitos: 3.50 = Créditos: 3.50 ✅                       │
└─────────────────────────────────────────────────────────────────┘
```

**Marco normativo:** Ley 3446 (08/08/2006) — el ITF grava los débitos y
créditos en cuentas bancarias; el banco lo debita automáticamente del extracto.
Es gasto deducible del IUE. El ITF pagado también es **compensable contra el IT**
(Art. 77 Ley 843 — ver Fase T4 del plan tributario).

**Reglas:**
```
1. Si la línea tiene chargeType='ITF' y accountId explícito, gana el accountId
2. Si tiene chargeType='ITF' sin accountId y NO existe el mapping →
   BadRequestException (configure el mapeo en Contabilidad → Mapeo de cuentas)
3. El mapping por defecto se crea con POST /account-mappings/ensure-defaults
   (idempotente; solo tenants con plan de cuentas BO tienen la cuenta 6.2.1.01.013)
4. La tasa vigente se registra de forma informativa en BankAccount.itfRate
```

### **12. POS CASH MOVEMENT (Movimiento de caja y Reembolso de abono) — Incrementos 1.1 y 1.2-b del POS**

**Momento:** al registrar un **movimiento de caja** (Ingreso, Egreso, Retiro o Entrega de turno)
en una sesión POS **abierta**, con la **contabilidad activa**. El movimiento y su asiento se crean
en la **misma transacción**: si falta la cuenta de contrapartida o la cuenta de Caja del mapeo, o
el asiento falla, **el movimiento no se registra** (rollback completo).

**Cuentas y signo.** La cuenta de **Caja** la resuelve el mapeo contable **`INCOMING_PAYMENT /
CASH`** (el mismo que usa el efectivo cobrado en el POS); la **contrapartida** es la cuenta
contable (`accountId`) elegida en el movimiento (activa, de detalle, de la empresa y que acepte
asiento automático). El asiento se registra con `sourceDocumentType = POS_CASH_MOVEMENT` y
`sourceDocumentId = movement.id`, con la **fecha del día del tenant** y la **sucursal de la
sesión**.

**Lo que muestra el modal (habilitadores previos a Fase 2).** El modal de movimiento muestra la
**Cuenta de Caja** resuelta por el backend (`GET /pos/config.cashAccount`, con el mismo motor que
este asiento) como texto informativo; el cajero **no la elige**: el selector del modal es para la
**contrapartida**. La **Caja es una sola cuenta por empresa**: el mapeo `INCOMING_PAYMENT / CASH`
no distingue terminal ni caja física, y el POS no tiene un plan de cuentas propio ni por caja. Si
el mapeo falta/está inactivo (o la contabilidad está inactiva), `cashAccount` es `null`, el modal
avisa que falta el mapeo y el movimiento **no se registra** (rollback) si se intenta confirmar con
contabilidad activa. **Los asientos no cambian** por este habilitador.

| Tipo | Débito | Crédito |
|---|---|---|
| **Ingreso** | Caja (`CASH`) | Cuenta de contrapartida |
| **Egreso** | Cuenta de contrapartida | Caja (`CASH`) |
| **Retiro** | Cuenta de contrapartida | Caja (`CASH`) |
| **Entrega de turno** | Cuenta de contrapartida | Caja (`CASH`) |

```
┌─────────────────────────────────────────────────────────────────┐
│  MOVIMIENTO: Ingreso de caja | Sesión 12 | Bs 500,00            │
│  Motivo: "Fondo adicional para vuelto"                          │
│  Contrapartida: "Otros ingresos" (cuenta 4.9.01.001)            │
├─────────────────────────────────────────────────────────────────┤
│  ASIENTO CONTABLE (sourceDocumentType = POS_CASH_MOVEMENT):     │
│  Línea 1:  Débito  Caja (CASH)                         Bs 500,00│
│  Línea 2:  Crédito Otros ingresos (contrapartida)      Bs 500,00│
│  TOTALES: Débitos 500,00 = Créditos 500,00 ✅                   │
└─────────────────────────────────────────────────────────────────┘
```

**Anulación (asiento espejo).** Un movimiento `POSTED` **salvo el `REFUND`** (que no se anula
desde caja, ver abajo) solo se anula con la **sesión abierta**, **motivo** obligatorio y
**autorización de un supervisor** (`pos:supervisor`). Si la contabilidad
está activa y el movimiento tiene `journalEntryId`, se genera el **asiento espejo** (`REVERSAL`);
el original pasa a `CANCELLED` y queda ligado por `reversalJournalEntryId`, en la misma
transacción. El movimiento **no se edita ni se borra**: la anulación conserva la traza (quién,
cuándo y por qué). Si la contabilidad está **inactiva**, la anulación solo cambia el estado a
`REVERSED` y guarda la traza, sin asiento.

**Reembolso de abono en efectivo (`REFUND`) — Incremento 1.2-b.** El movimiento de caja
`REFUND` (tipo **«Reembolso de abono»**, creado por **Devolver abono** con destino **Caja
(efectivo)** y caja abierta) **no genera un asiento propio**: su asiento es el del **reembolso
del abono** del motor de `incoming-payments`, con `sourceDocumentType = ADVANCE_REFUND`:
**Dr Anticipo de clientes / Cr Caja** (o **Cr Banco** si el reembolso fue por transferencia). El
movimiento solo **enlaza** ese asiento (`journalEntryId`). Por eso:

- **No hay doble asiento** ni un segundo cargo a Caja/Banco: el reembolso ya movió caja/banco y
  el `REFUND` únicamente deja el rastro en el **arqueo** (baja el esperado: `… − entregas −
  reembolsos`). El reembolso, su asiento y el movimiento se crean **en la misma transacción**:
  si la sesión no está abierta, el usuario no está asignado a la terminal o el movimiento falla,
  **no se reembolsa** (el abono y su asiento no cambian).
- Si la contabilidad está **inactiva**, el movimiento se registra igual y **afecta el arqueo**,
  con `journalEntryId = null` (sin asiento).
- **No se anula desde caja**: la fila no ofrece «Anular movimiento» y la API rechaza la
  anulación (400); el saldo a favor ya se devolvió al cliente, así que no hay asiento espejo ni
  reversa del movimiento. Tampoco se registra como movimiento manual de caja (`POST
  /pos-sessions/:id/cash-movements` con `type: REFUND` responde 400: «Los reembolsos de abono no
  se registran como movimiento manual de caja: se generan al devolver el abono desde el POS»).
- Con destino **Transferencia (banco)** no se crea movimiento de caja ni efecto en el arqueo:
  el asiento del reembolso va contra Banco.

> El detalle operativo (destinos, caja abierta y qué ve el cajero) está en
> [cap. 13 §5.5 y §7.4](../user-manual/13-pos.md#7-facturas-y-reservas-ver-imprimir-repetir-anular-y-nc);
> el efecto en el arqueo, en [cap. 13 §4 y §8](../user-manual/13-pos.md#4-movimientos-de-caja).

**Lo que este asiento NO hace:**

- **No es una venta ni una compra:** no genera **IVA** y **no entra a los libros de compras ni de
  ventas**; no mueve inventario, CxC ni CxP.
- El **Corte X** y el **Cierre Z** **no generan un asiento nuevo**: son reportes; los asientos ya
  los generaron la venta, el cobro y cada movimiento de caja.
- Con la **contabilidad inactiva**, el movimiento es **solo operativo**: afecta el arqueo
  (esperado) y queda con `journalEntryId = null` (sin asiento).

> Operación en el POS (tipos, campos, autorización y efecto en el esperado):
> [capítulo 13 · POS §4](../user-manual/13-pos.md#4-movimientos-de-caja). Arqueo, Corte X y
> Cierre Z: [§8 del mismo capítulo](../user-manual/13-pos.md#8-corte-x-y-cierre-z).

### **13. POS SALE — PAGO PARCIAL, CRÉDITO (FIADO) Y QR (Incremento 1.3-a)**

**Momento:** al confirmar la venta en el POS (`POST /pos`). El POS **no tiene un asiento propio**:
la venta es una **Sale Invoice** normal (§1) y cada medio cobrado es un **Incoming Payment** (§10).
El **crédito (fiado)** no es un cobro ni un asiento: es la parte de la factura que queda en
**CxC**.

| Parte de la venta | Documento | Asiento |
|---|---|---|
| **Venta completa** (total) | Sale Invoice (FVE o FRV), nace **OPEN** con `balanceDue` = la parte a crédito | **Dr CxC (total) / Cr Ventas + IVA** (§1), igual que cualquier venta; la base, el IVA y los libros no cambian por el método |
| **Pagado** con efectivo, tarjeta, transferencia o **QR** | Uno o más **Incoming Payment** aplicados con `PaymentReconciliation` | **Dr Caja o Banco (mapeo) / Cr CxC** (§10) |
| **Pagado** con **abono del cliente** | Aplica un anticipo existente contra la factura (no crea un cobro nuevo) | **Dr Anticipo de clientes / Cr CxC** |
| **A crédito (fiado)** | **No** crea `IncomingPayment`, `PaymentReconciliation` ni `DocumentLink` | **Sin asiento propio:** es el saldo que permanece en CxC de la factura y en la cuenta del socio |

**Cómo se arma (orden de los hechos)**

1. **La venta:** se emite la factura (FVE directa o FRV con entrega pendiente) con el **asiento
   normal de venta** por el total: **Dr CxC / Cr Ventas + IVA** (y COGS/Inventario si es FVE
   directa inventariable, como en §1). El importe a crédito no cambia el asiento: la venta
   reconoce el total.
2. **Los pagos reales:** cada medio cobrado (efectivo, tarjeta, transferencia o **QR**) crea su
   **Incoming Payment** y su línea de `PaymentReconciliation` por el importe aplicado; el asiento
   de cada cobro es **Dr Caja** (`INCOMING_PAYMENT / CASH`, efectivo) o **Dr Banco**
   (`INCOMING_PAYMENT / BANK`, tarjeta, transferencia o **QR**) contra **Cr CxC**. El **abono del
   cliente** no es un cobro nuevo: aplica el anticipo existente contra la CxC (Dr Anticipo de
   clientes / Cr CxC).
3. **El crédito:** no se registra como cobro; la factura queda **OPEN** con
   `paidAmount = Σ pagos reales` y `balanceDue = total − pagado`. El saldo incrementa la **CxC** y
   la deuda del socio; el IVA y los libros ya quedaron registrados por el total en el paso 1.
4. **El cobro posterior:** el saldo se cobra desde **Tesorería → Pagos Recibidos** (cap. 10 §2):
   un cobro con su asiento **Dr Caja/Banco / Cr CxC** que cancela el saldo de la factura. En
   1.3-a el POS **no** cobra el saldo de una factura ya emitida.

**Ejemplo.** Venta POS de **Bs 1.130,00** (neto Bs 1.000,00 + IVA 13 % Bs 130,00) con **Bs 500,00**
en efectivo, **Bs 200,00** por **QR** y **Bs 430,00** a **crédito (fiado)**:

```
Factura FVE-POS (OPEN, balanceDue 430,00):
  Dr CxC                          Bs 1.130,00
    Cr Ventas                     Bs 1.000,00
    Cr IVA — Débito Fiscal        Bs   130,00

Cobro 1 — Efectivo (CASH):
  Dr Caja (INCOMING_PAYMENT/CASH) Bs   500,00
    Cr CxC                        Bs   500,00

Cobro 2 — QR (PaymentMethod.QR, referencia capturada):
  Dr Banco (INCOMING_PAYMENT/BANK) Bs  200,00
    Cr CxC                        Bs   200,00

Crédito (fiado): sin asiento; saldo pendiente en CxC Bs 430,00.

Cobro posterior del saldo (Tesorería → Pagos Recibidos):
  Dr Caja o Banco                 Bs   430,00
    Cr CxC                        Bs   430,00
```

**QR.** El cobro por QR es un `IncomingPayment` con `paymentMethod = QR` y la **referencia** que el
cajero capturó, recortada en `referenceNo`. Su cuenta de contrapartida sale del **mapeo de Banco**
(`INCOMING_PAYMENT / BANK`), el mismo de la transferencia: **no hay una cuenta contable propia de
QR** en 1.3-a. Sin integración bancaria, el asiento registra el cobro cuando el POS lo confirma; la
acreditación real del banco se concilia **manualmente** contra el extracto (cap. 10 §4). Si falta el
mapeo de Banco, el asiento falla y la venta no se registra (rollback completo, igual que cualquier
venta POS).

**Excepción de crédito (override).** Con la política del tenant en **`block`**, un cliente que
excede su cupo solo puede comprar a crédito si un supervisor con **`pos:supervisor`** y
**`credit:override`** autoriza la operación con un **motivo** obligatorio. La autorización **no
cambia el asiento** (la venta se contabiliza igual que cualquier otra): queda en `AuditLog` como
**`CREDIT_OVERRIDE`**, con el `userId` del supervisor que autoriza, la factura
(`entityType`/`entityId`), el motivo y los números del cupo (límite, consumo, disponible y
exceso). En **`warn`** el exceso se permite y deja una alerta `CREDIT_LIMIT`; en **`off`** (modo
por defecto) el POS no evalúa el cupo. El cupo que muestra el POS sale de
`GET /credit/partners/:partnerId`, con las mismas fórmulas que el ERP: no hay una segunda
aritmética de crédito.

**Lo que no cambia**

- **IVA y libros:** el método de pago (o el crédito) no cambia la base imponible, el IVA ni el
  libro de ventas; el crédito no genera un débito/crédito distinto. La factura y su IVA se
  registran por el total, como en cualquier venta.
- **Arqueo de caja:** el **esperado** sigue sumando **solo el efectivo** cobrado; **QR**,
  transferencia, tarjeta, abono y **crédito** no tocan el cajón. El **reporte de caja** muestra el
  **QR** en **Por método**; el **crédito no es un método de cobro** y no aparece ahí (sí está en
  las ventas totales y en CxC).
- **Cartera y socio:** la factura con saldo queda en **CxC** y en el aging; el socio refleja lo
  facturado y lo cobrado, y el saldo pendiente se cobra después por **Tesorería → Pagos
  Recibidos** (cap. 10 §2), no desde el POS en este incremento.

**Límites declarados (1.3-a):** sin integración bancaria ni conciliación automática del QR (solo
referencia y conciliación manual); sin cuenta contable QR propia (mapeo de Banco); el crédito no es
un método de cobro ni genera asiento; no hay financiación en cuotas desde el POS (los términos de
pago son los de la factura/ERP); no se genera un anticipo nuevo desde el POS; la política `warn`
no bloquea; `off` no evalúa el cupo (el POS no inventa un límite).

> Operación en el POS (métodos, totales, cupo, política y override):
> [capítulo 13 · POS §5](../user-manual/13-pos.md#5-vender). Arqueo y reporte de caja:
> [cap. 13 §8 y §10](../user-manual/13-pos.md#10-reporte-de-caja). Cobro del saldo:
> [cap. 10 §2](../user-manual/10-tesoreria.md#2-cobros-de-clientes-pagos-recibidos). Descuento
> manual y precio manual autorizado: **§14**.

---

### **14. POS SALE — DESCUENTO MANUAL CON TOPE Y PRECIO MANUAL AUTORIZADO (Incremento 1.3-b)**

**Momento:** al confirmar la venta en el POS (`POST /pos`). El POS **no tiene un asiento propio**:
sigue siendo una **Sale Invoice** normal (§1) —con el mismo asiento **Dr CxC / Cr Ventas + IVA**
en la FVE directa o el de la FRV— y el mismo kardex. Lo que cambia es **con qué importe** se arma
la línea cuando hay un **descuento manual** o un **precio manual autorizado**.

| Pieza | Efecto en la línea | Asiento / kardex | Traza |
|---|---|---|---|
| **Descuento manual de línea** (el que teclea el cajero: `%` o monto) | Se aplica con el mismo motor de línea (`calcLineWithIndicator`); la base y el IVA se calculan sobre el neto de la línea, como cualquier descuento de línea | **El asiento no cambia por la autorización**: la venta se contabiliza por el total ya descontado (en modo línea el ingreso va al neto y el débito fiscal se calcula sobre la base neta; el descuento **no** se desglosa en `SALES_DISCOUNT`) | `AuditLog` **`CREATE`** de la venta: `changes.after.discountOverrides` (por línea: `lineNum`, `itemCode`, `descuentoPct`, `topePct`, `motivo` si vino, `autorizadoPor`) y `changes.reason` |
| **Descuento manual sobre el tope** (`posLineDiscountMaxPct`) | Mismo tratamiento contable que cualquier descuento de línea; el **tope** no es un asiento distinto, solo una regla de autorización | Igual que el descuento manual: **sin asiento adicional**; el asiento sale del total ya descontado | Misma traza de `discountOverrides`; la autorización del supervisor con `discounts:authorize` queda en `autorizadoPor` (y en `changes.reason`) |
| **Precio manual autorizado** (`priceOverride`) | El **precio autorizado** gana al resuelto por el motor: la línea se arma con él y de ahí salen subtotal, IVA y total; si además lleva descuento manual, se aplica **encima** del precio autorizado. Con `priceOverride`, el precio autorizado es el precio final: el **descuento automático** de esa línea **deja de aplicarse** (el POS lo limpia al fijar el precio) | **Dr CxC / Cr Ventas + IVA** por el **total autorizado**; el **COGS y el kardex** de la FVE directa siguen al **costo promedio** (la cantidad no cambia; el precio de venta no cambia el costo); no cambia el mapeo de cuentas ni el motor | `AuditLog` **`CREATE`** de la venta: `changes.after.priceOverrides` (por línea: `precioOrigen` = precio **por unidad** que habría aplicado el motor —con su descuento automático, si lo tenía—, `precioAplicado` = precio autorizado, `motivo`, `autorizadoPor`) y `changes.reason` |
| **Alta rápida de cliente** (`POST /pos/customers`) | **No toca la línea ni el asiento**: crea el socio en el maestro con nombre, NIT/documento, teléfono y email | **Sin asiento propio**: es un `Partner` (tipo cliente) con cuentas CxC/anticipo por defecto, condición de pago Contado e indicador de impuesto por defecto; el asiento de la venta es el de siempre | `AuditLog` **`CREATE` / `Partner`** (la fila del alta se escribe fuera de la transacción del socio: límite declarado) |

**Cómo se arma (descuento manual)**

1. El **descuento automático** (grupos, acuerdos, listas, ofertas) lo resuelve el motor de precios y
   se materializa como descuento de línea cuando el payload **no** trae descuento propio (BO). El
   **automático no cuenta** contra el tope.
2. El **descuento manual** es el que envía el payload de la línea (`discountPct` o `discountAmt`).
   El backend mide su **% efectivo**: el `%` capturado; o, si es por monto, `monto ÷ (precio base ×
   cantidad) × 100`, acotado al bruto. Si supera `posLineDiscountMaxPct` (`+ 1e-9`), exige
   autorización de un supervisor con `pos:supervisor` + `discounts:authorize` (o `*:*`); el
   **motivo** (`discountOverrideReason`) es opcional. Sin autorización, la venta no se registra
   (403); el cajero no tiene `discounts:authorize`. **Solo un supervisor autoriza**: un vendedor
   con `discounts:authorize` pero sin `pos:supervisor` (p. ej. `USER` con la matriz legacy
   marcada) recibe **403** y debe pedir credenciales de supervisor.
3. La autorización queda en `AuditLog`; el asiento y el IVA se calculan igual que sin autorización:
   **la autorización no cambia el asiento**.
4. El descuento manual de línea **no** es el descuento de cabecera del ERP: el POS no captura
   descuento de cabecera, y el tope `posLineDiscountMaxPct` es independiente del
   `headerDiscountMaxPct` de cabecera. El descuento de cabecera sigue con su propia política
   (`discounts:authorize` y su tratamiento de `SALES_DISCOUNT`/`SALES_DISCOUNT_TAX` en modo
   cabecera).

**Cómo se arma (precio manual autorizado)**

1. Sin `priceOverride`, el `price` que envíe la pantalla **se ignora**: manda el motor de precios.
   Un cajero no puede fijar un precio arbitrario por API.
2. Con `priceOverride: true` el backend exige **motivo** (`priceOverrideReason`, 400 si falta o
   queda en blanco) y un **precio > 0** (400), y un **autorizador supervisor**: **`pos:supervisor`
   + `sales:price-override`** (o `*:*`). Si el vendedor no tiene ambos y no hay supervisor, 403; un
   vendedor con solo `sales:price-override` **no autoriza**. El checkout del POS pide **siempre** el motivo para
   «Cambiar precio (supervisor)»; las credenciales de supervisor solo cuando el usuario que captura
   no tiene **`pos:supervisor` + `sales:price-override`** (con ambos o `*:*` basta el motivo).
3. El precio autorizado se usa en la línea y en **subtotal, IVA, total y asiento de venta**; el
   **kardex/COGS** de la FVE directa sigue al costo promedio (la cantidad no cambia). En el
   ticket/PDF el precio unitario de la línea es el autorizado. La traza del precio **original**,
   el **autorizado**, el **motivo** y el **autorizador** queda en `AuditLog` (`priceOverrides`),
   **sin columnas nuevas** en la factura. El «original» es el precio **por unidad** que habría
   aplicado el motor antes del cambio: en una línea con **descuento automático**, el precio base
   por unidad menos ese descuento (el `resolved.price`); en una con **descuento manual**, el precio
   base, porque el descuento manual corre aparte.
4. El **descuento automático** del motor **no se aplica** sobre el precio autorizado: el precio
   autorizado es el precio final de la línea. Si la línea lleva además un **descuento manual**, el
   descuento se calcula **sobre el precio autorizado**; si el descuento manual supera el tope, se
   aplica la regla de descuento (puede requerir autorización adicional, que puede dar el mismo
   supervisor).

**Supervisor combinado.** Una misma venta puede necesitar hasta tres autorizaciones: crédito
(`credit:override`), descuento sobre el tope (`discounts:authorize`) y precio manual
(`sales:price-override`). Un **mismo supervisor** con `pos:supervisor` puede autorizarlas todas con
sus credenciales; el backend valida las credenciales una vez y exige **cada** permiso que la venta
necesite. Si le falta alguno, responde **403 nombrando el permiso**. El cajero no puede autorizar
ninguna de las tres con sus credenciales. **Regla de los habilitadores previos a Fase 2:** toda
excepción exige un **autorizador supervisor** (`pos:supervisor` + el permiso específico; `*:*`
pasa), tanto si vienen credenciales de supervisor como si el vendedor se autoautoriza por API. Un
vendedor con solo el permiso específico **no autoriza**: recibe **403** y debe pedir credenciales
de supervisor.

**Ejemplo (precio manual).** Línea de 2 unidades con precio resuelto Bs 100,00: el supervisor
autoriza precio Bs 80,00 con motivo «acuerdo comercial». La línea se arma con Bs 80,00 (2 × 80 =
160,00) y el IVA y el total salen de ese importe; el asiento de venta (Dr CxC / Cr Ventas + IVA)
y se contabiliza por ese total; en FVE directa, el kardex/COGS se mueven por la cantidad al costo
promedio (el precio autorizado no cambia el costo). En `AuditLog` queda `precioOrigen`
100,00 → `precioAplicado` 80,00, el motivo y el supervisor. La factura **no** gana columnas: el
ticket muestra el precio autorizado (Bs 80,00). Si la línea lleva además un descuento manual, la
base y el IVA se calculan sobre el precio autorizado ya descontado.

**Lo que no cambia**

- **IVA y libros:** el descuento de línea reduce la base y el IVA se recalcula sobre el neto, como
  en cualquier descuento de línea del ERP; el precio autorizado simplemente es el precio de la
  línea. No hay una segunda aritmética de impuestos ni un asiento propio del POS.
- **Mapeo contable:** las cuentas de la venta son las de siempre (`Ventas`, `IVA — Débito Fiscal`,
  `CxC`, `COGS`, `Inventario`). El descuento manual no crea cuentas nuevas. El **COGS y el kardex**
  de la FVE directa siguen al **costo promedio**; el precio manual autorizado cambia el importe de
  la venta y del asiento, no el costo de la mercadería ni la cantidad.
- **Autorización de excepciones (solo supervisor):** que el autorizador sea un supervisor
  (`pos:supervisor` + el permiso específico) **no cambia el asiento** ni las cuentas; solo cambia
  quién puede autorizar y la traza de auditoría (`discountOverrides` / `priceOverrides` /
  `CREDIT_OVERRIDE`). El **ingreso**, la **devolución/descuento** y la **CxC** salen del
  artículo, del indicador de impuesto y del socio; el mapeo es respaldo documental donde aplica
  ([guía de parametrización de cuentas](guia-parametrizacion-cuentas.md) §3).
- **Arqueo y cobros:** el descuento y el precio cambian el **total** de la venta (y por tanto lo
  que se cobra y, si hay efectivo, el esperado); **no** cambian cómo se cobra ni cómo se arquea.
  El crédito, si lo hay, es el saldo sobre el total ya descontado/autorizado.
- **Socio:** el alta rápida crea un socio normal (con sus cuentas CxC/anticipo por defecto) en el
  maestro; no hay un «cliente POS» paralelo ni una cuenta contable propia.

**Límites declarados (1.3-b):** el tope de descuento manual es **por empresa (tenant)**, no por
cajero individual; solo existe descuento **manual de línea** (no hay descuento manual de cabecera
nuevo en el POS); el descuento automático del motor no se toca; la traza del precio manual y del
descuento sobre el tope vive en `AuditLog` (sin columnas nuevas en la factura); el alta rápida
solo captura nombre/NIT/teléfono/email (sin cupo, cuentas, tipo ni condiciones) y el POS no edita
el maestro; sin migración de esquema; sin E2E UI nuevo.

> Operación en el POS (alta rápida, descuento con tope, precio manual y autorización):
> [capítulo 13 · POS §5](../user-manual/13-pos.md#5-vender). Roles y permisos:
> [cap. 05](../user-manual/05-usuarios-roles-permisos.md) y
> [cap. 13 §12](../user-manual/13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

---

### **15. POS — TERMINAL CON ALMACÉN, SERIE Y FORMATO, Y REPORTE DE CAJA (Incremento 1.4; cierre de Fase 1)**

**Momento:** al configurar el **terminal POS** (`PosTerminal`), al vender con esa configuración y
al consultar el **Reporte de caja**. **No genera un asiento propio ni cambia los asientos
existentes.** El POS sigue siendo una **Sale Invoice** normal (§1) —o una **Sales Credit Note**
(§2) en la post-venta— y los movimientos de caja siguen con su asiento de §12.

| Pieza | Efecto en el asiento / libros | Qué sí cambia | Qué no cambia |
|---|---|---|---|
| **Almacén del terminal** (`PosTerminal.warehouseId`, opcional) | **Ninguno**: la venta se contabiliza igual (Dr CxC / Cr Ventas + IVA; COGS/Inventario si es FVE directa) | El **almacén** que usa el POS para el **stock/kardex** de la venta (si está configurado; si no, el del usuario/seleccionado) | La **sucursal** del documento (siempre la del terminal), las cuentas, el IVA, los libros ni los asientos de documentos históricos |
| **Serie de facturación del terminal** (`documentSeriesId`, opcional, `SALE_INVOICE`) | **Ninguno**: la factura sigue siendo una Sale Invoice (§1) | La **numeración** de las facturas POS (la serie del terminal si está definida y no es venta menor; si no, el motor de series) | La **venta menor** (Art. 16) conserva `POS-` y **no** usa la serie del terminal; los documentos históricos no se renumeran |
| **Formato de impresión del terminal** (`printFormat` `ROLLO`/`CARTA`/`null`) | **Ninguno**: es presentación del PDF | El formato del **ticket** y del **Corte X / Cierre Z** (o rollo por defecto) | Importes, arqueo, asiento, libros |
| **Reporte de caja** (`GET /pos/reports/cash` con filtros) | **No genera asiento** ni es un estado de resultados | La lectura por **Sucursal**, **Terminal**, **Cajero**, **Estado de sesión** y **Producto**; CSV/PDF con los filtros | Las **fórmulas** de ventas/esperado/desglose y las exclusiones (anuladas, consolidadas, `POSTED`, `CLOSED` con esperado persistido y contado/diferencia solo de `CLOSED`); los movimientos de caja no generan IVA; no hay contabilidad paralela |

**Habilitadores previos a Fase 2 (mapeos explícitos del POS y excepciones solo por supervisor) —
sin cambio de asientos.**

- **La Caja del POS es `INCOMING_PAYMENT / CASH`**, la misma cuenta que ya usaban el efectivo
  cobrado, el movimiento de caja y el reembolso de abono en efectivo: **no se crea una cuenta
  nueva ni un plan de cuentas del POS**. El **modal de movimiento muestra la Cuenta de Caja
  resuelta** (`GET /pos/config.cashAccount`, mismo motor que el asiento) y la **contrapartida** es
  la cuenta que se elige en el modal; si falta el mapeo, el modal lo avisa y el movimiento **no se
  registra**. La Caja es **una sola por empresa** (no por terminal/caja física). El **Banco/QR**
  sigue siendo `INCOMING_PAYMENT / BANK` y el QR no tiene cuenta propia.
- **La autorización de excepciones (solo supervisor)** —crédito sobre cupo (`credit:override`),
  descuento manual sobre el tope (`discounts:authorize`) y precio manual
  (`sales:price-override`), siempre con `pos:supervisor` (o `*:*`)— **no cambia el asiento ni los
  importes**: solo cambia quién puede autorizar y la traza en `AuditLog`. Un vendedor con solo el
  permiso específico recibe **403** y debe pedir supervisor.
- **Qué no cambia:** la venta sigue siendo una **Sale Invoice** normal (§1), la NC/devolución sigue
  su motor (§2/§4), los movimientos de caja conservan su asiento (§12) y el arqueo/Corte X/Cierre Z
  no generan asiento. **Sin migración de esquema ni de datos** por estos habilitadores.

**Reglas y límites declarados (1.4):**

- La configuración del terminal es **opcional**: sin almacén, serie ni formato, el POS se comporta
  como en la Fase 0 (almacén del usuario/seleccionado, serie del motor, formato rollo). Se valida
  en el servidor: almacén de otra sucursal, serie de otra sucursal/inactiva/de otro tipo o cambio
  de sucursal con configuración incompatible se rechazan con un error que nombra el campo.
- El terminal **no cambia la sucursal del documento** ni la numeración legal fuera de la serie
  configurada; la **venta menor** conserva `POS-`. Las migraciones del 1.4 son **aditivas** (campos
  opcionales del terminal y backfill de permisos de roles de sistema) y no tocan documentos
  históricos.
- **Filtros del reporte vs. fórmulas:** **Sucursal** (sucursal actual del terminal de la sesión) y
  **Estado de sesión** (`OPEN`/`CLOSED`) restringen todas las secciones; **Producto** acota las
  sesiones a las que tienen una factura activa con una línea del artículo: **Ventas totales** =
  facturas activas que lo contienen, **Por producto** = solo esa fila, **Esperado/Contado/
  Diferencia** = de la **sesión completa** (por eso **Por producto** no tiene por qué igualar
  **Ventas totales**). El reporte no tiene filtro dedicado por **método de pago** ni
  **drill-down/reimpresión**; su exportación es **PDF/CSV**. El Corte X / Cierre Z de la sesión
  sí puede salir por el **agente local ESC/POS** desde 2.4 (§19).
- **Cierre de Fase 1:** el Incremento 1.4 cierra la Fase 1 del POS genérico estándar. La **Fase 2
  está en curso**: los **Incrementos 2.1 «Venta en espera»** (§16), **2.2 «Pedido y cotización
  desde el POS»** (§17), **2.3 «Propina en el cobro»** (§18), **2.4 «Impresión y cajón»** (§19),
  **2.5 «Lealtad, cupones y regalos»** (§20), **2.6 «Delivery»** (§21) y **2.7 «Cobro en moneda
  extranjera y caja por moneda»** (§22)
  ya están implementados: los dos primeros **no cambian los asientos del ERP**, la propina agrega
  **dos líneas al asiento de la factura** (sin cuentas, `EntryType` ni mapeos nuevos) y la
  impresión/cajón **no genera asiento ni cambia importes**; la lealtad contabiliza cupón/puntos
  como **menor ingreso e IVA** (asiento neto) y el regalo a **COGS/gasto** con stock/kardex al
  costo, sin cuentas ni `EntryType` nuevos; el delivery contabiliza la **factura del reparto**
  (ítems + envío como **ingreso por servicio** con su IVA; prepago al crear, COD al entregar,
  anulación prepago = reversa, COD no entregado/cancelado sin asiento; **propina al repartidor
  informativa, sin asiento**) y tampoco agrega cuentas ni `EntryType` nuevos; el **cobro en moneda
  extranjera** (2.7) asienta cada pago como `IncomingPayment` en **Bs** por su equivalente base
  (detalle en divisa solo de tesorería/POS), los movimientos en divisa por su base, sin revaluación
  de caja ni asiento de diferencia, y tampoco agrega cuentas ni `EntryType` nuevos; lo que falta
  de **Fase 2** (**2.8 QR bancario**, e-facturación, **2.10 verticales**), los límites de
  **2.7-b** (facturación, CxC, revaluación y NC en moneda extranjera) y los límites de 1.2-b/1.3
  (FRV física desde POS, reembolso en tarjeta, cambio asistido, etc.) siguen fuera. La
  **contingencia offline (2.9)** ya está documentada en **§23**.

> Operación y precedencia: [cap. 13 §2](../user-manual/13-pos.md#2-terminales-pos) y
> [cap. 13 §10](../user-manual/13-pos.md#10-reporte-de-caja). Resumen de caja:
> [cap. 10 §5](../user-manual/10-tesoreria.md#5-caja-y-pos).

---

### **16. POS — VENTA EN ESPERA (Incremento 2.1 de Fase 2)**

**Momento:** al **aparcar**, **retomar** o **descartar** un carrito; y al **completar** la venta
retomada. **Aparcar, retomar y descartar no generan asiento ni documento comercial.**

| Pieza | ¿Genera asiento? | Efecto |
|---|---|---|
| **Aparcar** (`POST /pos/parked-sales`) | ❌ **No** | Guarda el carrito (cliente, líneas, total estimado, nota, terminal, cajero y vencimiento) como **venta en espera**. No crea factura, ni cobro, ni movimiento de caja, ni stock/kardex, ni numeración; **no reserva stock**. Deja `AuditLog` (trazabilidad) |
| **Retomar** (`POST /pos/parked-sales/:id/resume`) | ❌ **No** | Consume la venta en espera (atómico: no se retoma dos veces) y reconstruye el carrito. No crea factura ni asiento; precios, stock, cupo y series se revalidan al **completar** |
| **Descartar** (`DELETE /pos/parked-sales/:id`) | ❌ **No** | Marca la venta en espera como **descartada** (historia). **No es anulación fiscal**: no hay factura que anular; no mueve stock ni caja. Deja `AuditLog` (trazabilidad) |
| **Completar la venta retomada** (`POST /pos`) | ✅ **Sí, flujo normal** | Es una **Sale Invoice** normal (§1) —o **FRV**—: Dr CxC / Cr Ventas + IVA (y COGS/Inventario si es FVE directa), cobros según los medios y CxC si hay crédito. Aplica descuento, precio manual, crédito y QR como cualquier venta (§13 y §14) |
| **Vencimiento (TTL)** | ❌ **No** | Al vencer (`posParkedSaleTtlMinutes`, 5–10080 min, default 1440 = 24 h) desaparece de la lista y no se puede retomar; sin cron, se resuelve al listar/retomar/descartar. Las vencidas, descartadas y retomadas quedan como historia (sin purga en 2.1) |

**Reglas y límites declarados (2.1):**

- Aparcar **no reserva stock**: el stock, los precios, el cupo y las series se revalidan al
  **completar** la venta (`POST /pos`), que es el único momento en que nace la factura, el
  movimiento de stock, la numeración y el asiento.
- **Retomar consume** la venta en espera (no se retoma dos veces); si no se completa la venta, el
  carrito queda en el POS y se puede volver a aparcar.
- La **autorización de supervisor** de precio/descuento **no se guarda** en la venta en espera: si
  la línea la requiere, se pide de nuevo al cobrar.
- **No hay vínculo** entre la factura emitida y la venta en espera (sin columnas nuevas en la
  factura); el `AuditLog` de la venta en espera es trazabilidad, no asiento.
- **Sin purga automática**: las ventas vencidas, descartadas y retomadas quedan como historia.
- **Cierre de caja**: cerrar caja **no borra** las ventas en espera ni las suma al arqueo, al
  esperado, a las ventas del día ni al reporte de caja; al completar la venta retomada se registra
  como cualquier venta del POS.
- **TTL por empresa** (`posParkedSaleTtlMinutes`): los cambios de TTL aplican a las ventas nuevas;
  las ya aparcadas conservan su vencimiento.

> Operación: [cap. 13 §5.10 — Venta en espera](../user-manual/13-pos.md#510-venta-en-espera-aparcar-retomar-y-descartar).
> Resumen de caja: [cap. 10 §5](../user-manual/10-tesoreria.md#5-caja-y-pos).

---

### **17. POS — PEDIDO Y COTIZACIÓN (Incremento 2.2 de Fase 2)**

**Momento:** al **guardar** un pedido o una cotización desde el POS, al **convertir** una
cotización en pedido y al **convertir a venta** (cargar el pedido al carrito y cobrar con
`POST /pos`). **Crear el pedido o la cotización no genera asiento**; el asiento nace recién con la
factura, al convertir a venta.

| Pieza | ¿Genera asiento? | Efecto |
|---|---|---|
| **Guardar pedido** (`POST /pos/orders`) | ❌ **No** | Crea un **`SalesOrder`** normal por el motor de Ventas (numeración `SALES_ORDER`, sucursal y almacén del motor), con `posSessionId`/`posTerminalId` de la sesión/terminal actuales y `createdById` = cajero. No crea factura, no mueve stock/kardex (sí compromete `stockCommitted`, como todo pedido de Ventas), no cobra ni mueve caja, no consume serie de factura. Queda en `AuditLog` por el motor de Ventas (trazabilidad, no asiento) |
| **Guardar cotización** (`POST /pos/quotations`) | ❌ **No** | Crea un **`SalesQuotation`** normal por el motor de Ventas (numeración `SALES_QUOTATION`, sucursal del motor), con origen POS y `createdById` = cajero. **Actualiza `stockQuoted`** como ya hace Ventas (referencial, no bloquea stock; se recalcula al cerrar/cancelar o al convertirse). `validUntil` es informativo; no crea factura ni asiento |
| **Cotización → pedido** (`POST /pos/quotations/:id/to-order`) | ❌ **No** | Crea **un** **`SalesOrder`** con **todas** las líneas por el motor de conversión de Ventas (valida precios, impuestos y las reglas del pedido); actualiza el estado de la cotización como Ventas y recalcula `stockQuoted`; el pedido lleva `quotationId`, `posSessionId`/`posTerminalId` actuales y `createdById` = cajero. No crea factura ni asiento; no mueve stock físico |
| **Pedido → venta** (cargar el pedido al carrito y cobrar con `POST /pos` con `orderId`) | ✅ **Sí, flujo normal** | La factura es una **Sale Invoice** normal (§1) —**FVE directa** o **FRV**, según el tipo elegido en el POS— con el **asiento único de venta** (Dr CxC / Cr Ventas + IVA; COGS/Inventario si es FVE directa), los cobros de los medios elegidos (§10, §13) y CxC si hay crédito. El pedido origen se enlaza (**`orderId`** en la cabecera y **`orderItemId`** + `baseDocType`/`baseDocId`/`baseLineId` en las líneas), actualiza su progreso y **no genera un segundo asiento** |
| **Cotización → venta** (atajo de la lista) | ✅ **Sí, al facturar** | Primero **cotización → pedido** (sin asiento) y luego el pedido resultante se carga al carrito y se cobra como arriba; el asiento es **uno solo**, el de la factura |
| **Imprimir** el pedido o la cotización (PDF) | ❌ **No** | Reutiliza el generador de PDF de Ventas (mismo documento, sin `sales-orders:view`/`sales-quotations:view`); es solo lectura, sin efecto contable |
| **Vencimiento de la cotización** (`validUntil`) | ❌ **No** | Informativo (la lista del POS muestra «Vence»/«Vencida»). **No bloquea** la conversión: el motor de Ventas re-precio como ya hace con una cotización vencida. No reserva stock ni genera asiento |

**Reglas y límites declarados (2.2):**

- **Sin doble efecto:** guardar el pedido o la cotización **no** crea factura, **no** mueve stock
  físico/kardex, **no** cobra ni mueve caja, **no** consume serie de factura y **no** genera
  asiento. La **cotización** sí actualiza `stockQuoted` (regla de Ventas); el **pedido** no mueve
  stock físico (compromete `stockCommitted`, como todo pedido de Ventas); la **factura** mueve
  stock y asiento **una sola vez**, al convertir a venta.
- **Un solo asiento, el de la factura:** la conversión a venta usa el **camino único**
  `POST /pos`; la factura enlaza el pedido (`orderId`/`orderItemId`) y actualiza su progreso, sin
  crear un asiento ni un documento contable por el pedido o la cotización. La venta normal y el
  flujo retirado de reserva-final no cambian.
- **Conversión cotización → pedido:** es **todo-o-nada** y reutiliza el motor de Ventas; el estado
  de la cotización y `stockQuoted` siguen la regla del documento (una cotización **anulada** o
  **cerrada** no se convierte; el POS no hace conversión parcial ni crea un segundo pedido sobre
  una cotización ya convertida). La cotización **vencida** sí se puede convertir y el motor
  re-precio. Si el pedido resultante se **cancela** (sin entregas ni facturas), la cotización se
  **reabre** a `Abierta`, recupera su `stockQuoted` y se puede volver a convertir.
- **Origen POS:** el pedido y la cotización son documentos de Ventas con su **numeración y
  sucursal**; guardan `posSessionId`/`posTerminalId` (la terminal y la sesión donde nacieron) y
  `createdById` = cajero. El listado del POS los muestra solo en la **terminal activa**; en
  **Ventas** se ven como cualquier pedido/cotización.
- **Sin cobro/anticipo en el pedido ni en la cotización:** el cobro (efectivo, tarjeta,
  transferencia, QR, abono o crédito) ocurre al **convertir a venta**; el pedido no registra pagos
  ni consume abono.
- **Autorizaciones de supervisor:** las excepciones del carrito (descuento manual sobre el tope,
  precio manual) exigen las **mismas reglas que la venta** (`pos:supervisor` + `discounts:authorize`
  o `sales:price-override`); la autorización no se guarda en el pedido/cotización y la excepción
  se revalida al convertir a venta. Deja traza en `AuditLog`; **no cambia el asiento**.
- **Anulación/cancelación:** el pedido y la cotización se anulan o cancelan por las **reglas del
  documento** (Ventas): un pedido con entregas/facturas activas no se cancela; una cotización ya
  convertida no se vuelve a convertir. La anulación del **pedido o la cotización** no genera
  asiento (no lo generó su creación); la factura emitida se anula/acredita por sus reglas (§1, §2).
- **Auditoría:** la creación del pedido y de la cotización queda en `AuditLog` del motor de Ventas
  (y la conversión en pedido deja el `CREATE` del pedido resultante); es **trazabilidad**, no
  asiento.

> Operación: [cap. 13 §5.11 — Pedidos y cotizaciones desde el POS](../user-manual/13-pos.md#511-pedidos-y-cotizaciones-desde-el-pos).
> Ventas: [cap. 06 §3](../user-manual/06-ventas.md#3-cotizaciones) y
> [cap. 06 §4](../user-manual/06-ventas.md#4-pedidos-de-venta). Flujos:
> [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

### **18. POS — PROPINA EN EL COBRO (Incremento 2.3 de Fase 2)**

**Momento:** al confirmar la venta en el POS (`POST /pos`) con **`tipAmount > 0`**. La propina
agrega **dos líneas al mismo asiento de la factura**; **no** hay un asiento ni un documento
comercial aparte, y el POS no tiene un asiento propio de propina. La venta sigue siendo una
**Sale Invoice** normal (§1) —FVE directa; la **FRV** no admite propina— con su asiento de siempre.

| Pieza | ¿Genera asiento? | Asiento |
|---|---|---|
| **Propina en efectivo** (`tipPaymentMethod = CASH`) | ✅ **Sí**, dentro del asiento de la factura | **Dr Caja** (`INCOMING_PAYMENT / CASH`) / **Cr Ingresos por Ventas** (`SALES_REVENUE`) por `tipAmount` |
| **Propina con Tarjeta** (`CARD`) | ✅ **Sí**, dentro del asiento de la factura | **Dr Banco** (`INCOMING_PAYMENT / BANK`) / **Cr Ingresos por Ventas** (`SALES_REVENUE`) por `tipAmount`. La tarjeta usa el mapeo de **Banco**, igual que el cobro con `PaymentMethod.CARD` |
| **Propina por Transferencia** (`BANK_TRANSFER`) o **QR** (`QR`) | ✅ **Sí**, dentro del asiento de la factura | **Dr Banco** (`INCOMING_PAYMENT / BANK`) / **Cr Ingresos por Ventas** (`SALES_REVENUE`) por `tipAmount`. El **QR** no tiene cuenta propia: usa el mapeo de Banco |
| **Venta sin propina** (`tipAmount = 0`) | El asiento **no cambia** | Sin líneas de propina; `tipPaymentMethod = null` |
| **Anular** la factura (dentro del plazo, con supervisor) | ✅ Revierte el asiento **completo** | Asiento espejo del asiento de la factura, **con las líneas de propina incluidas** (descripción `Reversa — Factura Venta <código> — Propina`), y reversa de los cobros aplicados; la factura queda `CANCELLED` y la propina en efectivo deja de contar en el arqueo |
| **Nota de Crédito** (parcial o total, POS o Ventas) | ❌ **No revierte la propina** | La NC acredita venta, IVA y CxC según §2; las líneas de propina **no se tocan** y la propina sigue en la factura, en el arqueo y en el reporte |
| **Pago de la venta** (medios) | ✅ **Incoming Payment** (§10), como hoy | **Dr Caja/Banco / Cr CxC** por el importe aplicado; la propina **no** crea un cobro ni una `PaymentReconciliation` ni mueve `paidAmount`/`balanceDue`/CxC |

**Cómo se arma (orden de los hechos)**

1. **La venta:** se emite la factura (FVE directa; la **FRV** no admite propina) con su asiento normal: **Dr CxC** por el
   total de la factura (sin propina) / **Cr Ventas + IVA** (y COGS/Inventario si es FVE directa
   inventariable, como en §1). El **total de la factura**, la base de IVA, el ICE, el IT y los libros
   **no** incluyen la propina.
2. **La propina:** con `tipAmount > 0`, se agregan al **mismo asiento** dos líneas por el importe
   de la propina:
   - **débito** a la cuenta de cobro del medio: **Caja** (`CASH`, mapeo
     `INCOMING_PAYMENT / CASH`) o **Banco** (`CARD`, `BANK_TRANSFER` o `QR`, mapeo
     `INCOMING_PAYMENT / BANK`; la tarjeta cae en **Banco**, igual que el cobro con
     `PaymentMethod.CARD`), con la misma resolución que usa el cobro (`payments.journal-builder`);
   - **crédito** a **ingresos por ventas** (`SALES_REVENUE` del mapeo; en una línea de servicio con
     cuenta capturada, el crédito de la propina va a la cuenta de ingresos del mapeo);
   - **descripción** de las líneas: **`Factura Venta <código> — Propina`**;
   - **sin** CxC, IVA, ICE, IT ni COGS.
3. **Los pagos de la venta:** los medios reales (efectivo, tarjeta, transferencia, QR o abono)
   siguen cubriendo **exactamente el total de la factura** y se contabilizan como Incoming
   Payment (§10) contra CxC; el **crédito (fiado)** no es un cobro y queda en CxC. La propina **no**
   cambia esa parte.
4. **El cuadre:** el asiento de la factura **cuadra**: débitos = créditos =
   `total + tipAmount`. La parte de la venta suma `total` (Dr CxC = `total`; Cr Ventas + IVA =
   `total`; y el par COGS/Inventario, si aplica); las dos líneas de propina se compensan entre sí
   por `tipAmount`.
5. **La anulación:** revierte el asiento completo (espejo con todas las líneas, propina incluida)
   y los cobros aplicados; la propina en efectivo deja de contar en el arqueo. La **NC** no
   revierte la propina.

**Ejemplo.** Venta POS de **Bs 113,00** (neto Bs 100,00 + IVA 13 % Bs 13,00), cobrada con
**Bs 113,00 en efectivo**, con una **propina de Bs 11,30 (10 %)** en **efectivo**:

```
Factura FVE-POS (total 113,00; tipAmount 11,30; tipPaymentMethod CASH):
  Dr CxC                          Bs 113,00
    Cr Ventas                     Bs 100,00
    Cr IVA — Débito Fiscal        Bs  13,00

  Propina (misma factura, 2 líneas):
  Dr Caja (INCOMING_PAYMENT/CASH) Bs  11,30
    Cr Ventas (SALES_REVENUE)     Bs  11,30
    Descripción: "Factura Venta <código> — Propina"

  TOTALES: Débitos 124,30 = Créditos 124,30

Cobro de la venta (Efectivo, total de la factura):
  Dr Caja (INCOMING_PAYMENT/CASH) Bs 113,00
    Cr CxC                        Bs 113,00

Arqueo del turno: tipsTotal 11,30; cashTips 11,30;
  el efectivo esperado suma 113,00 + 11,30 (la propina en efectivo);
  Ventas totales = 113,00 (sin propina).
```

Si la propina de Bs 11,30 se cobrara con **Tarjeta**, el asiento de la propina sería **Dr Banco
(`INCOMING_PAYMENT / BANK`) 11,30 / Cr Ventas 11,30** (la tarjeta usa el mapeo de Banco); el
efectivo esperado **no** sube (sigue en Bs 113,00) y la propina se concilia en el método
**Tarjeta**. Con **Transferencia** o **QR** el débito va también a **Banco**
(`INCOMING_PAYMENT / BANK`).

**Lo que no cambia**

- **IVA, IT y libros:** la propina **no** integra la base imponible, el IVA ni el total de la
  factura; el **IT (3 %)** se calcula sobre el **total de la factura** (no sobre `total + propina`)
  y los libros de ventas/IVA se registran por el total fiscal, como siempre.
- **CxC y socio:** la propina no toca CxC, `paidAmount`, `balanceDue` ni el saldo del socio; no
  crea cobro ni aplicación.
- **Cuentas y mapeos:** no se crea una cuenta, un `EntryType` ni un mapeo nuevo, y no hay backfill
  de cuentas. Se usan las cuentas de cobro existentes (**Caja** y **Banco**) y `SALES_REVENUE`;
  la **tarjeta** usa el mapeo de **Banco** (igual que el cobro con `PaymentMethod.CARD`) y el
  **QR** sigue sin cuenta propia.
- **Ventas (módulo):** la factura creada en **Ventas** no captura propina: los llamadores de
  `sale-invoices` pasan propina **0** y su asiento no cambia. `backfillAccounting` del POS pasa la
  propina si recalcula una factura con propina.
- **Arqueo, Corte X/Z y reporte de caja:** no generan asiento; publican la propina aparte
  (`tipsTotal`/`cashTips`/`tips`) en su **PDF/CSV/API** (en pantalla, el esperado y el **Monto**
  por método ya la incluyen; no hay fila/columna «Propinas» aparte). La propina en efectivo entra
  al esperado; la de tarjeta, transferencia o **QR** no.
- **Comprobante:** el ticket/PDF muestra **«Propina:»** y **«Total a pagar:»** aparte; no es un
  documento contable distinto.

**Reglas y límites declarados (2.3)**

- **La propina es ingreso de la empresa**, no un pasivo: se acredita a `SALES_REVENUE` y **no se
  reparte** entre el personal en 2.3 (no hay cuenta de pasivo ni asiento de reparto).
- **Prohibiciones:** la propina **no se admite** en ventas a **crédito** (algún pago `credit`), en
  **facturas de reserva** (`isReserve = 'Y'`) ni en **ventas menores** (`isMinorSale`). El backend
  responde **400** con el literal correspondiente y la venta **no se registra** (no hay asiento).
- **Sin tope, motivo ni propina por ítem**, **sin** propina fuera del POS (**Ventas**) y **sin**
  propina en pedidos/cotizaciones (no cobran; se registra al convertirlos a venta). **Sin ajuste
  ni interruptor por empresa.**
- **Anulación vs NC:** la **anulación** revierte la propina (asiento completo y arqueo); la **NC**
  —parcial o total, del POS o de Ventas— **no** la revierte. La propina corresponde al servicio
  ya prestado.
- **Cuadre y `_persist`:** el asiento suma `total + tipAmount` (el `documentTotal` de la
  verificación de cuadre es `total + tipAmount`); el `JournalEntry` no tiene una columna de total:
  la suma de sus líneas es `total + tipAmount`. Las líneas de propina llevan el
  `sourceTransactionType` del asiento (`SALE_INVOICE` en la factura directa; la **FRV** no admite
  propina) y el `sourceTransactionId` de la factura, como el resto del asiento. La propina **no**
  altera el `total` del documento.
- **Solo POS:** la factura de **Ventas** no tiene captura de propina; el asiento de Ventas no
  cambia.

> Operación: [cap. 13 §5.12 — Propina en el checkout](../user-manual/13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2).
> Arqueo, Corte X/Z y reporte: [cap. 13 §8](../user-manual/13-pos.md#8-corte-x-y-cierre-z),
> [cap. 13 §10](../user-manual/13-pos.md#10-reporte-de-caja) y
> [cap. 10 §5.5](../user-manual/10-tesoreria.md#55-propina-en-la-caja-arqueo-corte-xz-y-reporte-de-caja).
> Ventas: [cap. 06 §7](../user-manual/06-ventas.md#7-facturas-de-venta). Flujos:
> [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

### **19. POS — IMPRESIÓN Y CAJÓN (Incremento 2.4 de Fase 2)**

**Momento:** al imprimir el ticket, el Corte X, el Cierre Z o la prueba (`POST /pos/print-jobs`) y
al abrir el cajón (`POST /pos/drawer/open` → agente local). **Imprimir y abrir el cajón no
generan asiento contable ni cambian importes, IVA, stock, arqueo ni libros**: son la salida de
los mismos datos del PDF y un periférico de caja. No hay cuenta, `EntryType`, mapeo ni migración
contable nueva.

| Pieza | ¿Genera asiento? | Efecto |
|---|---|---|
| **Ticket** (agente **ESC/POS** de rollo 58/80 o **PDF** en el navegador) | ❌ **No** | Es la **salida** del mismo contenido del PDF de la factura/FRV (empresa, líneas, subtotal, IVA, total, propina aparte, pagos). No crea factura, cobro, stock ni asiento; no cambia importes |
| **Corte X / Cierre Z** (agente o PDF) | ❌ **No** | Mismos datos del reporte de sesión (`getSessionReport`); el formato y el transporte son presentación. El cierre de caja ya tiene su propio efecto (arqueo) en `pos-sessions`; imprimir el Z no lo altera ni crea asiento |
| **Prueba de impresión** (`kind: 'test'`) | ❌ **No** | Ticket de prueba de la terminal; sin documento ni efecto contable |
| **Cajón** (automático en cada cobro o manual) | ❌ **No** | Deja **`AuditLog` `POS_DRAWER_OPEN`** (`CREATE`, `entityId: invoiceId ?? 0`, `changes.after: {terminalId, terminalCode, sessionId, source, invoiceId, printerName, drawerPrinterName}` y `changes.reason` **«Apertura de cajón por cobro»** / **«Apertura manual de cajón»**). Es **trazabilidad**; no es un movimiento de caja, ni un asiento, ni cambia el **efectivo esperado** |
| **Fallback** (agente/impresora fallan) | ❌ **No** | Se abre el **PDF** equivalente y se avisa; la venta no se bloquea. El cajón fallido tampoco bloquea la venta (aviso **«No se pudo abrir el cajón: <motivo>»**) |

**Lo que no cambia**

- **Importes, IVA, IT, total, propina, CxC, stock/kardex y libros:** nada de esto se toca por
  imprimir ni por abrir el cajón. La venta (`POST /pos`) no espera a la impresora ni al cajón.
- **Arqueo, esperado, diferencia y desglose por método:** la apertura del cajón **no** es un
  movimiento de caja; el esperado sigue siendo la fórmula de §5.5 del cap. 10. La auditoría
  `POS_DRAWER_OPEN` no suma ni resta.
- **Reporte de caja:** no cambia; no hay campos nuevos de impresión/cajón.
- **Ventas (módulo):** la factura de Ventas no cambia; imprimir desde el POS o desde el ERP es la
  misma salida.

**Límites declarados (2.4)**

- **Zebra/ZPL:** el agente habla **ESC/POS**; una Zebra que solo hable **ZPL** se imprime por
  `BROWSER` (driver/PDF rollo). El pulso ESC/POS no abre un cajón conectado a una Zebra ZPL.
- **Sin hardware en el repo:** las pruebas del agente se hacen con `--dry-run`; el spool real no
  se probó sin hardware.
- **Sin auto-impresión del ticket** al cobrar (el cajón sí es automático según la terminal). La
  auditoría registra la apertura **ordenada**; el éxito físico del pulso lo reporta el agente al
  navegador y no se audita aparte.

> Operación: [cap. 13 §5.13 — Impresión y cajón](../user-manual/13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2).
> Caja, Corte X/Z y auditoría: [cap. 10 §5.6](../user-manual/10-tesoreria.md#56-impresión-y-cajón-corte-xz-y-auditoría-de-aperturas).
> Instalación del agente: [guía del agente de impresión](guia-agente-impresion-pos.md). Flujos:
> [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

### **20. POS — LEALTAD, CUPONES Y REGALOS (Incremento 2.5 de Fase 2)**

**Momento:** al registrar la venta POS (`POST /pos`) con cupón, puntos y/o regalos; la
**acumulación** de puntos al vender; y la **anulación** o **Nota de Crédito** de esa factura. La
configuración del programa y el alta de cupones **no generan asiento**; la lealtad no tiene
documento ni asiento propios: **vive dentro de la factura del POS**.

**La regla en una frase:** el **cupón** y los **puntos** son **descuentos comerciales** (bajan el
ingreso y el IVA de la venta, que se contabiliza por la **base neta descontada**); el **regalo** es
una **línea a precio 0** que mueve **stock/kardex al costo promedio** y cuyo costo va a
**COGS/gasto**; la **acumulación no genera asiento**; **anular o acreditar revierte** la lealtad
igual que revierte la venta.

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Descuento de cupón** (`posCouponDiscountAmount`) | ✅ **Sí**, dentro del asiento de la factura | **Menor ingreso y menor IVA**: la factura se contabiliza por la base **neta descontada** (Dr CxC por el total ya descontado / Cr Ventas + Cr IVA por el neto y el IVA de esa base). **No** hay cuenta de descuento, ni `SALES_DISCOUNT`, ni `EntryType`, ni mapeo nuevos |
| **Descuento por puntos** (`posPointsDiscountAmount`) | ✅ **Sí**, dentro del asiento de la factura | Igual que el cupón: **menor ingreso y menor IVA** por ser un descuento comercial; el asiento es el **neto de la venta**. El canje **no es un cobro** ni un movimiento de caja |
| **Regalo** (línea con `isGift`, `giftSource` `COUPON`/`MANUAL`, precio 0) | ✅ **Sí**, como **costo** | **Stock/kardex**: salida del almacén valorizada al **costo promedio**; **COGS/gasto**: **Dr COGS / Cr Inventario** por el costo de la línea (como cualquier línea inventariable). **No** genera ingreso (precio 0) y **no** tiene cuenta ni `EntryType` nuevos |
| **Acumulación de puntos** (`ACCRUAL`, `EXPIRY`, `REVERSAL`) | ❌ **No** | Solo movimientos de `PosLoyaltyMovement`; no toca cuentas, IVA, CxC ni libros. El pasivo de fidelidad no se contabiliza en esta versión |
| **Anulación** de la factura | ✅ **Sí** (reversa del asiento existente) | La anulación revierte el asiento **completo** de la factura (ingreso, IVA, CxC, stock, COGS —incluidas las líneas de regalo—) y la lealtad se revierte en sus movimientos: `REVERSAL` −`posPointsEarned`, `REVERSAL` +`posPointsRedeemed`, redención de cupón `REVERSED`. Esa reversión de lealtad **no** genera asiento |
| **Nota de Crédito** (parcial o total) | ✅ **Sí** (asiento de NC de siempre) | La NC acredita ingreso/IVA/CxC y, en FVE directa, revierte stock/COGS según las líneas acreditadas (incluidas las de regalo). La lealtad se revierte de forma proporcional (`ratio = Σ NC / total`) en sus movimientos; el cupón solo se restaura al `ratio = 1`. Sin asiento propio de lealtad |

**Cómo se arma el asiento (motor único).** La lealtad **no cambia los motores**: el reparto del
descuento de cupón/puntos entre las líneas normales, el IVA/IT y el total los calcula
`calcLineWithIndicator`/`pricePosSaleLine`; el asiento de la factura y el de la NC los arma el
motor contable de siempre. La base de evaluación de cupón y puntos es la suma de `lineTotal` de
las líneas normales con descuentos manuales/automáticos, **antes** de cupón/puntos; los regalos
**no** reciben descuento. El descuento total `D = cupón + puntos` (`<= base − 0,01`) se reparte
entre las líneas normales por **mayor resto al centavo** según su `lineTotal`, separando cupón y
puntos de forma proporcional; se persiste en `SaleInvoiceItem.couponDiscountAmount` y
`SaleInvoiceItem.pointsDiscountAmount`, el `discountTotal` de la línea queda como
auto + manual + cupón + puntos y el `priceNet` es el neto efectivo por unidad tras la lealtad.
**`SaleInvoice.total = base − cupón − puntos` exacto**; el `subtotal`/`tax` y el asiento salen del
motor por línea con la **tasa, el método de cálculo** (`calculationMethod`) **y `isInclusive`** del
indicador sobre el importe ya descontado (`grossTotal`): cubre **IVA incluido o excluido** con
`STANDARD` y `BOLIVIA_SIN`, con **`neto + IVA = total` exacto** (tasa 0 → neto = importe, IVA 0).
El **asiento de la factura** es:

```
Dr CxC (o Caja/Banco por los cobros)        total ya descontado
  Cr Ventas (SALES_REVENUE)                 neto de la base descontada
  Cr IVA Débito Fiscal (TAX_OUTPUT)         IVA de la base descontada
[si la FVE directa mueve stock]
  Dr COGS                                   costo promedio de las líneas (normales + regalos)
    Cr Inventario                           costo promedio de las líneas
```

La **venta con lealtad es una FVE directa** (la lealtad no se admite en facturas de reserva ni en
ventas menores), así que el stock/kardex y el COGS se mueven en el asiento de la factura. El
**IT (3 %)** y la base se calculan sobre el total ya descontado, con el motor existente. La
**propina** se cobra aparte del total de la factura (como en §18) y se calcula sobre el total ya
descontado; no integra la base de IVA. El **descuento manual** del cajero sigue en
`discountPct`/`discountAmt`; el `discountTotal` de la línea suma auto + manual + cupón + puntos.
**No** se crea cuenta, `EntryType`, mapeo, `SALES_DISCOUNT` ni migración contable nueva.

**Ejemplos (IVA 13 % SIN incluido, cálculo `BOLIVIA_SIN`; costo promedio del artículo normal
Bs 40,00 y de la `TAZA` del regalo Bs 20,00).** La venta es de **1 artículo de Bs 100,00** (IVA
13,00; neto 87,00), pagada en efectivo; el cliente está identificado y el programa tiene
`pointsPerCurrencyUnit = 1.0000`, `FLOOR`, `pointValue = 0.0100`, `maxRedeemPercent = 50`.

| Caso | Total | Neto | IVA | COGS | Asiento (resumen) |
|---|---|---|---|---|---|
| **Sin lealtad** | 100,00 | 87,00 | 13,00 | 40,00 | **Dr CxC 100,00** / Cr Ventas 87,00 + Cr IVA 13,00; **Dr COGS 40,00 / Cr Inventario 40,00** |
| **Solo cupón** `BIENVENIDA10` (10 % = 10,00) | 90,00 | 78,30 | 11,70 | 40,00 | **Dr CxC 90,00** / Cr Ventas 78,30 + Cr IVA 11,70; Dr COGS 40,00 / Cr Inventario 40,00. **Sin** cuenta de descuento |
| **Solo puntos** (500 = Bs 5,00) | 95,00 | 82,65 | 12,35 | 40,00 | **Dr CxC 95,00** / Cr Ventas 82,65 + Cr IVA 12,35; Dr COGS 40,00 / Cr Inventario 40,00 |
| **Cupón 10 % + 500 puntos + regalo `TAZA` × 1** | 85,00 | 73,95 | 11,05 | 60,00 | **Dr CxC 85,00** / Cr Ventas 73,95 + Cr IVA 11,05; **Dr COGS 60,00 / Cr Inventario 60,00** (40,00 del artículo + 20,00 de la `TAZA` a precio 0) |

- **IVA excluido (ejemplo):** artículo de **Bs 100,00 netos** con IVA 13 % **excluido** → total
  **Bs 113,00** (neto 100,00; IVA 13,00). Con cupón 10 % (Bs 11,30) → total **Bs 101,70**; neto
  **Bs 90,00**; IVA **Bs 11,70**; **Dr CxC 101,70 / Cr Ventas 90,00 + Cr IVA 11,70**. El recálculo
  cubre **IVA incluido o excluido** con `STANDARD` y `BOLIVIA_SIN` (con `STANDARD` incluido o
  excluido el IVA se extrae como `total / (1 + tasa)`; con `BOLIVIA_SIN` incluido, `total × tasa`):
  en todos los casos `neto + IVA = total` y el **total es `base − cupón − puntos`**.
- **Acumulación (no hay asiento):** en el último caso la base `TOTAL` es Bs 85,00 y se crea un
  `ACCRUAL` de **85 puntos** (`posPointsEarned = 85`); con `SUBTOTAL`, 73,95 → **73 puntos**. El
  movimiento de puntos no toca cuentas, IVA ni CxC.
- **Cobro en efectivo:** se registra como **Incoming Payment** aparte (Dr Caja / Cr CxC por el
  total cobrado), como cualquier venta del POS. **El cupón y el canje de puntos no son cobros**:
  no crean `IncomingPayment`, no tocan el arqueo y no mueven el efectivo esperado.
- **Venta a crédito:** con `accrueOnCredit = true` la venta a crédito acumula igual; el asiento es
  el mismo (Dr CxC por el total descontado / Cr Ventas + IVA); el crédito queda como saldo en CxC
  y no genera cobro. El canje en crédito solo se permite con `allowRedeemOnCredit = true`.
- **Anulación:** el motor revierte el asiento completo (incluidos ingreso, IVA, stock y COGS de
  las líneas de regalo) y la lealtad se revierte en sus movimientos: −85 puntos ganados, +500
  restaurados y cupón liberado (`PosCouponRedemption` `REVERSED`). **Esa reversión de lealtad no
  genera asiento.** El saldo de puntos puede quedar negativo si el cliente ya los gastó. Si la
  factura **no tiene lealtad**, la reversión es un **no-op** (no crea movimientos ni auditoría
  `POS_LOYALTY_REVERSAL`).
- **NC parcial** (por ejemplo Bs 42,50 de una factura de Bs 85,00 → `ratio = 0,5`): la NC sigue el
  asiento de NC de siempre por lo acreditado (ingreso/IVA/CxC y, con `restock`, stock/COGS de las
  líneas acreditadas); en lealtad se revierten `floor(85 × 0,5) = 42` puntos ganados y se
  restauran `floor(500 × 0,5) = 250` canjeados; el cupón **no** se restaura hasta `ratio = 1`.
  **NC total:** `ratio = 1`; se revierte todo y se libera el cupón.

**Lo que no cambia**

- **Cuentas, `EntryType`, mapeos y migración contable:** nada nuevo; las cuentas de ingreso, IVA,
  CxC, Caja/Banco, COGS e Inventario son las de siempre.
- **IVA/IT y libros:** se calculan sobre la **base descontada** con el motor único; el descuento de
  cupón/puntos no es una nota de crédito ni un documento aparte.
- **CxC y cobros:** la CxC de la factura es el total ya descontado; los cobros (efectivo, tarjeta,
  transferencia, QR, abono) y el crédito se registran como siempre. **Cupón y puntos no son caja.**
- **Stock/kardex:** los regalos mueven stock como cualquier línea (a costo promedio); las líneas
  normales siguen igual.
- **Arqueo y Reporte de caja:** sin cambios; la lealtad no es un movimiento de caja (§5.7 del
  cap. 10).
- **Ventas (módulo):** una factura del POS con lealtad es una `SaleInvoice` normal con campos
  nuevos; el resto de los documentos y sus asientos no cambian.

**Límites declarados (2.5)**

- **Sin pasivos de fidelidad:** los puntos no se contabilizan como pasivo ni provisión; solo
  movimientos.
- **Sin asiento para la acumulación, el vencimiento ni la reversión de puntos:** solo movimientos
  de lealtad; la reversión contable es la de la factura/NC.
- **Sin cuentas ni `EntryType` nuevos:** cupón/puntos = menor ingreso; regalo = COGS/gasto.
- **El regalo a precio 0 no genera ingreso**; su único efecto contable es el costo (COGS) y la
  salida de inventario.

> Operación: [cap. 13 §5.14 — Lealtad, cupones y regalos](../user-manual/13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2).
> Parametrización y ejemplos: [guía de lealtad, cupones y regalos](guia-lealtad-cupones-pos.md).
> Caja: [cap. 10 §5.7](../user-manual/10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja).
> Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

### **21. POS — DELIVERY (Incremento 2.6 de Fase 2)**

**Momento:** el **envío** y los **ítems** se contabilizan dentro de la **factura del reparto**, que
es una **Factura de Venta (FVE) POS normal**: en **prepago** (pagado al pedir) la factura se emite
**al crear** el reparto; en **contra entrega (COD)** se emite **al entregar**. El reparto en sí
(`PosDelivery`) **no genera un asiento propio**; la configuración, las zonas, los repartidores y el
reporte **no generan asiento**. La **propina al repartidor** es **informativa**: **no** genera
asiento. No hay cuentas, `EntryType`, mapeos ni migración contable nuevos.

**La regla en una frase:** el **envío** es **ingreso por servicio** con el **IVA del artículo de
servicio de envío** configurado; los **ítems** inventariables mueven stock/kardex y COGS como en
cualquier FVE directa; **prepago = asiento al crear**, **COD = asiento al entregar**; la
**anulación prepago** revierte el asiento; **COD no entregado o cancelado** **no tiene asiento**;
la **propina al repartidor** **no tiene asiento**.

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Ítems del reparto** (artículos inventariables simples) | ✅ **Sí**, dentro del asiento de la factura | **Dr CxC / Cr Ventas + Cr IVA** por el total de la factura; **Dr COGS / Cr Inventario** por el costo promedio de los ítems (FVE directa). Los precios, descuentos manuales e IVA salen del **motor único** (`pricePosSaleLine` + `calcLineWithIndicator`), igual que una venta POS normal |
| **Línea de servicio de envío** (`isDeliveryFee = true`; precio = tarifa de la zona, cantidad 1, sin descuento, sin stock) | ✅ **Sí**, dentro del asiento de la factura | **Ingreso por servicio** con su IVA: el **indicador del artículo de servicio de envío** (`deliveryFeeItemId`) decide el tratamiento (IVA incluido, excluido o exento); se suma al **mismo** asiento de la factura (**Dr CxC / Cr Ventas + Cr IVA**). **No** mueve stock ni COGS; **no** hay cuenta ni `EntryType` nuevos (usa las cuentas de ingreso/IVA de siempre) |
| **Prepago (pagado al pedir)** | ✅ **Al crear** el reparto | La factura se emite al **crear**: asiento completo (ítems + envío, COGS/inventario), cobros en la sesión de creación y stock/kardex descontado; el reparto nace `PENDING` con `saleInvoiceId` |
| **Contra entrega (COD)** | ✅ **Al entregar**; ❌ **al crear** | Al crear **no** hay factura, stock, asiento ni cobro (solo estimación). Al **entregar** se crea la factura en la **sesión abierta** con el **total recalculado** y su asiento/cobro/stock |
| **No entregado / cancelado COD** | ❌ **No** | No hubo factura, stock ni cobro: **nada que revertir** y **ningún asiento** |
| **No entregado / cancelado prepago** | ✅ **Sí** (reversa del asiento existente) | Se **anula la factura** con el flujo POS (supervisor con `pos:supervisor` + `sale-invoices:cancel`): asiento espejo que revierte **todo** (ítems + envío, ingreso, IVA, CxC, stock/kardex y COGS), cobros y lealtad. Si la anulación falla, el reparto **no** cambia de estado |
| **Propina al repartidor** (`courierTipAmount`) | ❌ **No** | **Informativa**: no integra el total, los pagos, la factura, la base de IVA, el asiento ni el arqueo. Se asume en efectivo para el repartidor. **No confundir** con la **propina del cajero** (§18), que **sí** agrega dos líneas al asiento de la factura: en delivery **no** se ofrece propina del cajero |
| **Acumulación de puntos** (si el programa de lealtad está activo y el cliente identificado) | ❌ **No** | La factura del reparto es una venta POS normal y puede **acumular** puntos; la acumulación solo crea `PosLoyaltyMovement` (**sin asiento**). El delivery **no** ofrece canje de puntos, cupones ni regalos; si la factura prepago se anula, la reversión de lealtad corre por los hooks de §20 (sin asiento) |
| **Configuración, zonas, repartidores, reporte y comprobante** | ❌ **No** | La configuración (`PosDeliveryConfig`), zonas (`PosDeliveryZone`), repartidores (`PosCourier`) y el **reporte de delivery** son datos/consultas; el **Comprobante de entrega** es un PDF de entrega/firma que **no** reemplaza la factura ni genera asiento |

**Cómo se arma el asiento (motor único).** El delivery **no** agrega un motor de precios ni un
asiento propios: la factura se arma con `calcLineWithIndicator`/`pricePosSaleLine` (precio efectivo
del socio, descuento manual del POS, indicador de la línea) y el asiento de la factura y su
anulación con el motor contable de siempre. La línea de envío entra **al final** con precio =
tarifa de la zona, cantidad 1, sin descuento y con el indicador del artículo configurado, y se
marca `SaleInvoiceItem.isDeliveryFee = true`. La base del reparto (`base`) es la suma de
`lineTotal` de los ítems **sin envío**; el **envío** se evalúa aparte (mínimo, envío gratis desde y
tarifa). El asiento de la factura es:

```
Dr CxC (o Caja/Banco por los cobros)        total de la factura (ítems + envío)
  Cr Ventas (SALES_REVENUE)                 neto de los ítems + neto del envío
  Cr IVA Débito Fiscal (TAX_OUTPUT)         IVA de los ítems + IVA del envío
[si la FVE directa mueve stock]
  Dr COGS                                   costo promedio de los ítems (el envío NO tiene costo)
    Cr Inventario                           costo promedio de los ítems
```

La **venta del reparto es una FVE directa** (el delivery no admite factura de reserva ni entrega
pendiente); por eso el stock/kardex y el COGS se mueven en el asiento de la factura, y el **envío no
mueve stock**. **El envío es un ingreso por servicio**, no un reembolso ni un gasto: su neto va a
`SALES_REVENUE` y su IVA a `TAX_OUTPUT` con la tasa y el método del indicador. La **propina al
repartidor** no aparece en el asiento; el **cobro** (efectivo, tarjeta, transferencia o QR) es un
**Incoming Payment** aparte como en cualquier venta del POS.

**Ejemplos (artículo `CAFE` con IVA 13 % `BOLIVIA_SIN` incluido; costo promedio Bs 40,00; artículo
de envío `ENVIO` con IVA 13 % incluido; zona Centro con tarifa Bs 10,00; `minOrderAmount 30,00`;
`freeDeliveryOver 150,00`).** Reparto de **1 × `CAFE` de Bs 100,00** con envío **10,00**:

| Caso | Total | Neto | IVA | COGS | Asiento (resumen) |
|---|---|---|---|---|---|
| **Envío gravado 13 % incluido** (base 100,00; envío 10,00) | 110,00 | 95,70 (87,00 + 8,70) | 14,30 (13,00 + 1,30) | 40,00 | **Dr CxC 110,00** / Cr Ventas 95,70 + Cr IVA 14,30; **Dr COGS 40,00 / Cr Inventario 40,00**. El envío aporta neto 8,70 e IVA 1,30 |
| **Envío exento** (mismo carrito; artículo de envío con tasa 0 %) | 110,00 | 97,00 (87,00 + 10,00) | 13,00 (13,00 + 0,00) | 40,00 | **Dr CxC 110,00** / Cr Ventas 97,00 + Cr IVA 13,00; Dr COGS 40,00 / Cr Inventario 40,00 |
| **Envío con IVA 13 % excluido** (tarifa 10,00 = neto) | 111,30 | 97,00 (87,00 + 10,00) | 14,30 (13,00 + 1,30) | 40,00 | **Dr CxC 111,30** / Cr Ventas 97,00 + Cr IVA 14,30; Dr COGS 40,00 / Cr Inventario 40,00 |
| **Envío gratis** (2 × `CAFE` = base 200,00 ≥ 150,00; envío 0,00) | 200,00 | 174,00 | 26,00 | 80,00 | **Dr CxC 200,00** / Cr Ventas 174,00 + Cr IVA 26,00; Dr COGS 80,00 / Cr Inventario 80,00. **Sin** línea de envío que facturar |

- **Prepago.** Con el primer caso, al **crear** el reparto prepago se emite
  la factura y su asiento (**Dr CxC 110,00** / Cr Ventas 95,70 + Cr IVA 14,30; **Dr COGS 40,00 / Cr
  Inventario 40,00**), se descuenta stock y se registra el cobro (p. ej. efectivo 110,00: **Dr Caja
  110,00 / Cr CxC 110,00**). Al **entregar** solo cambia el estado: **sin** asiento nuevo.
  La línea de envío se agrega **después** de la lealtad y los regalos: no recibe descuento de
  cupón/puntos ni entra en la base de lealtad (en delivery no hay lealtad canjeable; sí acumulación
  automática sobre la venta).
- **Contra entrega (COD).** Al **crear** **no** hay asiento ni factura ni stock ni cobro (solo la
  estimación de 110,00). Al **entregar** se recalcula el total con el motor vigente y se emite la
  factura con el asiento de arriba y su cobro en la **sesión abierta**; si el total cambió (p. ej.
  el `CAFE` subió a Bs 110,00 → total 120,00), el asiento y los pagos usan el **total nuevo**.
- **Anulación prepago (no entregado o cancelado).** Se anula la factura con supervisor
  (`pos:supervisor` + `sale-invoices:cancel`): asiento espejo que revierte **todo** (ingreso, IVA,
  CxC, stock/kardex y COGS —incluida la línea de envío—) y los cobros; la factura `CANCELLED` sale
  del arqueo y del reporte. La anulación del reparto **no** es una NC.
- **COD no entregado o cancelado.** **Sin asiento**: no hubo factura, stock ni cobro que revertir.
- **Propina al repartidor (ejemplo).** Total 110,00 y propina 5,00: el cliente paga **110,00**; la
  factura, el asiento, los cobros y el arqueo siguen en **110,00**; la propina de 5,00 se publica
  solo en el reparto (`courierTipAmount`) y en el reporte (`courierTips`), **sin asiento**.
- **Lealtad (si aplica).** Si el programa está activo y el cliente está identificado, la factura
  del reparto **acumula** puntos (`ACCRUAL`) según la configuración de §20; la acumulación **no**
  genera asiento y el delivery **no** admite cupón, canje de puntos ni regalos. Si la factura
  prepago se anula, la reversión de lealtad (si la hubo) corre por el motor de §20 y **tampoco**
  genera asiento.
- **Comprobante y reporte.** El **`COMPROBANTE DE ENTREGA`** (PDF) y el **reporte de delivery** son
  salidas de lectura: **no** generan asiento ni modifican libros. El reporte publica
  `salesTotal`/`deliveryFees`/`courierTips` (Σ sobre `DELIVERED`) y `byCourier`/`byZone`; **no** es
  un estado de resultados ni el Reporte de caja.

**Lo que no cambia**

- **Cuentas, `EntryType`, mapeos y migración contable:** nada nuevo; las cuentas de ingreso, IVA,
  CxC, Caja/Banco, COGS e Inventario son las de siempre. El envío usa las de **ingreso por
  servicio** e **IVA**; la propina al repartidor **no** usa cuentas.
- **IVA/IT y libros:** se calculan con el motor único sobre los ítems y el envío (cada uno con su
  indicador); el envío facturado es una línea de servicio normal de la venta.
- **CxC y cobros:** la CxC de la factura es el total (ítems + envío); los cobros (efectivo, tarjeta,
  transferencia, QR) se registran como siempre, al **entregar** (COD) o al **crear** (prepago); sin
  crédito ni anticipo en el reparto.
- **Stock/kardex:** solo los ítems inventariables mueven stock (en prepago al crear; en COD al
  entregar); el envío **no** mueve stock. En COD **no hay reserva de stock**.
- **Arqueo y Reporte de caja:** sin cambios de fórmulas; el reparto no tiene `corte X/Z` propio; el
  cobro entra por el medio del POS en la sesión correspondiente. Ver [cap. 10 §5.8](../user-manual/10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).
- **Ventas (módulo):** la factura del reparto es una `SaleInvoice` normal con la línea
  `isDeliveryFee`; **no** hay `SalesOrder` ni `DeliveryOrder` del ERP y el mostrador sin envío no
  cambia.
- **Reparto (`PosDelivery`):** es un documento operativo del POS con su auditoría `POS_DELIVERY`;
  **no** genera asiento por sí mismo. El **Comprobante de entrega** no reemplaza la factura.

**Límites declarados (2.6)**

- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos:** el envío es ingreso por
  servicio con el IVA de su artículo; la propina al repartidor es informativa; la venta es una FVE
  directa normal.
- **Sin asiento para la propina al repartidor:** no integra total, pagos, factura, IVA, asiento ni
  arqueo; se asume en efectivo para el repartidor.
- **Sin asiento para el reparto en COD hasta la entrega** (al crear solo hay estimación) y **sin
  asiento para un COD no entregado o cancelado**; **sin reserva de stock** en COD.
- **Sin asiento propio del reparto, del comprobante ni del reporte:** el asiento es el de la
  factura (y su anulación); el comprobante y el reporte son salidas de lectura.
- **Sin `SalesOrder`/`DeliveryOrder` del ERP:** el reparto vive en el POS y la factura es la venta
  POS estándar; la anulación prepago es la anulación de factura del POS (no una NC).

> Operación: [cap. 13 §5.15 — Delivery](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2).
> Parametrización y ejemplos: [guía de delivery](guia-delivery-pos.md).
> Caja: [cap. 10 §5.8](../user-manual/10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).
> Ventas: [cap. 06 §7](../user-manual/06-ventas.md#7-facturas-de-venta).
> Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

### **22. POS — COBRO EN MONEDA EXTRANJERA Y CAJA POR MONEDA (Incremento 2.7 de Fase 2)**

**Momento:** al **cobrar** una venta del POS con un pago en divisa (efectivo o no-efectivo), al
**registrar un movimiento de caja** en divisa y al **anular/acreditar** una venta cobrada en
divisa. La **apertura y el cierre** de caja, el **arqueo**, los **movimientos** y la
**configuración de monedas** (`PosCurrencyConfig`) **no generan un asiento propio por la moneda**:
el asiento es el de siempre, **en Bs (moneda local)**.

**La regla en una frase:** la **divisa es medio de cobro**; la **factura, los totales, el IVA/IT, la
CxC y el asiento siguen en moneda local/base**; cada pago en divisa se registra como un
`IncomingPayment` en **Bs** por su **equivalente base** (`baseAmount`), y el detalle en divisa
(`PosPayment`: moneda, importe, tasa, recibido y vuelto) es **tesorería/POS, no un asiento en
divisa**. **No hay cuentas, `EntryType`, mapeos ni migración contable nuevos**; tampoco hay
**revaluación de caja** ni **asiento automático por diferencia de caja**.

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Venta** (`SaleInvoice`) cobrada total o parcialmente en divisa | ✅ **Sí**, como cualquier venta POS | **Dr CxC / Cr Ventas + Cr IVA** por el **total en Bs**; el IVA/IT se calcula en Bs sobre la base de la venta. La factura sigue en moneda local (`currency = local`, `exchangeRate = 1`); el cobro en divisa **no cambia** la base, el impuesto ni el asiento de la venta |
| **Pago en divisa** (`IncomingPayment` + `PosPayment`) | ✅ **Sí**, en **Bs** | `IncomingPayment` en moneda local/base (`currency = local`, `exchangeRate = 1`, `total = baseAmount`) con su línea, aplicación (`PaymentReconciliation`), `paidAmount` y asiento **Dr Caja/Banco / Cr CxC** por el **equivalente en Bs**. El `PosPayment` (moneda, importe, tasa congelada, recibido y vuelto) **no** genera asiento en divisa |
| **Efectivo en divisa con vuelto en Bs (`changePolicy = LOCAL`)** | ✅ **Sí** (el del cobro) | El `IncomingPayment` va por la **base aplicada** (p. ej. 100,00: Dr Caja 100,00 / Cr CxC 100,00). El **vuelto en Bs** (39,20) y la divisa recibida (USD 20,00) **no** generan un asiento aparte: los controla el **arqueo** (esperado local −39,20; esperado USD +20,00; valor total +100,00) |
| **Efectivo en divisa con vuelto en la misma divisa (`PAYMENT`)** | ✅ **Sí** (el del cobro) | `IncomingPayment` por la base aplicada (`round(amount × tasa, 2)`); en caja queda la divisa **aplicada**; el vuelto en la misma divisa no es asiento |
| **No-efectivo en divisa** (tarjeta, transferencia, QR) | ✅ **Sí**, en **Bs** | `IncomingPayment` por `round(amount × tasa, 2)`: **Dr Banco / Cr CxC** (o la cuenta del método; `INCOMING_PAYMENT / BANK` para tarjeta, transferencia y QR); sin caja ni arqueo de efectivo |
| **Movimiento de caja en divisa** (`PosCashMovement` con `currency`) | ✅ **Sí**, en **Bs** | **Dr Caja / Cr contrapartida** (o al revés según el tipo) por `baseAmount = round(amount × tasa, 2)`, con el **mismo builder** de movimientos y la cuenta de Caja (`INCOMING_PAYMENT / CASH`); el movimiento suma en **su** moneda en el esperado por moneda, pero el asiento es en Bs |
| **Anulación total** de una factura cobrada en divisa | ✅ **Sí**, con los motores existentes | Reversa del asiento de la **factura** (Dr Ventas + Dr IVA / Cr CxC, stock/COGS y lealtad) y reversa del **`IncomingPayment` base** (Dr CxC / Cr Caja/Banco). Además crea, por cada `PosPayment` original, una **fila `isRefund = true` en moneda local** (`amount = baseAmount = baseAmount original`, `exchangeRate = 1`) que es **detalle de caja** (no un segundo asiento): el cajón **conserva la divisa** y **entrega Bs** (esperado local baja por el base reembolsado; el esperado en divisa queda igual; valor total neto 0) |
| **NC parcial / devolución** de una venta cobrada en divisa | ✅ **Sí** (la NC, por §2) | La NC acredita venta/IVA/CxC con el motor existente y genera el **abono** (`IncomingPayment`) por la parte cobrada. El **reembolso en efectivo** del abono es el movimiento **`REFUND` local** de **Devolver abono** (`POST /incoming-payments/:id/refund` con `posSessionId`), que enlaza el asiento **`ADVANCE_REFUND`** existente (**Dr Anticipo de clientes / Cr Caja**) sin segundo asiento y **baja el esperado local**; la divisa **permanece** en caja. Nunca se reembolsa en divisa |
| **Diferencia de caja** (local y por moneda) | ❌ **No automático** | El cierre publica `difference` local, la diferencia por divisa y `totalDifferenceBase` (informativo) en el arqueo; **no** hay asiento automático por diferencia de caja (tampoco en Bs). Si la empresa decide contabilizarla, se registra con un asiento manual |
| **Valorización de la divisa al arqueo** | ❌ **No** | Es **informativa** a la **tasa del día** (exacta de hoy o última `≤` hoy; si no hay, `null`): el arqueo (bloque **«Saldos por moneda»** del X/Z y `currencyBalances`) muestra el equivalente en Bs del esperado y de la diferencia por moneda. **No** se contabiliza una revaluación de caja ni una diferencia de cambio por variación de tasa |
| **Configuración de monedas** (`PosCurrencyConfig`) y tasas | ❌ **No** | La configuración solo deja `AuditLog` **`POS_CURRENCY_CONFIG`** (`UPDATE`, `before`/`after`); las tasas son del módulo `ExchangeRate` y las carga el **responsable de tasas** (`exchange-rates:create`/`edit`/`view`, sin permisos nuevos). No generan asiento ni documento |

**Cómo se arma el asiento (motor único).** El cobro en divisa **no agrega un motor contable ni una
segunda expresión**: la factura se arma con el motor de siempre (precios, descuentos, lealtad, IVA
en Bs); el pago se registra con el **mismo flujo de `IncomingPayment`** del POS, pero por el
**equivalente base** que resuelve el backend (`baseAmount`), y con la **tasa congelada** en el
`PosPayment`. El asiento de la venta y el del cobro son los de siempre:

```
Venta (SaleInvoice en moneda local):
Dr CxC                                      total (Bs)
  Cr Ventas (SALES_REVENUE)                 neto (Bs)
  Cr IVA Débito Fiscal (TAX_OUTPUT)         IVA (Bs)
[si la FVE directa mueve stock]
  Dr COGS / Cr Inventario                   costo promedio

Por cada cobro (IncomingPayment en base Bs; uno por pago no-crédito/no-abono):
Dr Caja (INCOMING_PAYMENT / CASH)           baseAmount (Bs)
  o Dr Banco (INCOMING_PAYMENT / BANK)
  Cr CxC                                    baseAmount (Bs)
```

El detalle del pago en divisa (`PosPayment`: `currency`, `amount`, `exchangeRate`, `baseAmount`,
`cashReceived`, `changeCurrency`, `changeAmount`, `changeBaseAmount`) es la **traza de
tesorería/POS** que permite reconstruir el cajón por moneda; **no** se refleja en una cuenta en
divisa. La **cuenta de Caja** contabiliza el equivalente en Bs; el efectivo físico en divisa y su
valorización son control del **arqueo por moneda** (cap. 10 §5.9).

**Cómo leer los ejemplos.** Parten del **total de la venta** en Bs con IVA incluido: **Bs 100,00** =
neto 87,00 + IVA 13,00; **Bs 69,60** = neto 60,55 + IVA 9,05; **Bs 140,00** = neto 121,80 + IVA
18,20; **Bs 70,00** = neto 60,90 + IVA 9,10; **Bs 30,00** = neto 26,10 + IVA 3,90. Un artículo con
**IVA incluido** (`BOLIVIA_SIN`) el impuesto se calcula sobre el total (`total × 13 %`): p. ej. un
total de **113,00** da neto **98,31** + IVA **14,69** (no 100,00 + 13,00). Un artículo con
**precio de lista 100,00** y IVA 13 % **agregado** (precio neto, `isInclusive = false` —el ítem del
arnés—) factura **113,00** (neto 100,00 + IVA 13,00): con USD 20,00 a 6,96 el cobro tiene base **113,00** y
vuelto local **26,20 Bs** (esperado local −26,20; USD +20,00), y los asientos usan **113,00** (CxC,
ventas 100,00 + IVA 13,00, cobro 113,00).

**Ejemplo 1 — venta de Bs 100,00 cobrada con USD 20,00 a 6,96 y vuelto en Bs (`LOCAL`).**
Factura con IVA 13 % `BOLIVIA_SIN` incluido: neto **87,00** + IVA **13,00** = **100,00**; el pago
`{method:'cash', currency:'USD', amount:20, cashReceived:20}` deja `PosPayment` con
`baseAmount = 100,00`, `changeCurrency = BOB`, `changeAmount = changeBaseAmount = 39,20`:

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **100,00** | Ventas **87,00**; IVA **13,00** |
| **Cobro** — Dr Caja / Cr CxC | Caja **100,00** | CxC **100,00** |
| **Arqueo** (no es asiento) | — | Esperado local **−39,20**; esperado USD **+20,00**; valor total **+100,00** |

El `IncomingPayment` es de **100,00 Bs**; el `PosPayment` guarda USD 20,00 × 6,960000 = 139,20 con
vuelto de 39,20 Bs. No hay cuenta en USD ni asiento en divisa.

**Ejemplo 2 — venta de Bs 69,60 cobrada con tarjeta en USD 10,00 a 6,96.** IVA 13 %
`BOLIVIA_SIN` incluido: neto **60,55** + IVA **9,05** = **69,60**; el pago
`{method:'card', currency:'USD', amount:10}` deja `baseAmount = 69,60`:

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **69,60** | Ventas **60,55**; IVA **9,05** |
| **Cobro** — Dr Banco / Cr CxC | Banco **69,60** | CxC **69,60** |

El cajón no se mueve; el desglose por método muestra **Tarjeta en USD 10,00** por 69,60 Bs.

**Ejemplo 3 — movimiento de caja en divisa.** **Ingreso de USD 10,00** con tasa **7,00**:
`baseAmount = 70,00`; asiento **Dr Caja 70,00 / Cr contrapartida 70,00**; el esperado en USD sube
**10,00** y el esperado local **no cambia**. Si el mismo ingreso se registrara en Bs 70,00, el
esperado local subiría 70,00 y el de USD no cambiaría.

**Ejemplo 4 — anulación total de la venta del ejemplo 1** (apertura de caja: Bs 200,00; venta
Bs 100,00 con USD 20,00 a 6,96 y vuelto 39,20 Bs):

| Asiento | Débito | Crédito |
|---|---|---|
| **Reversa de la venta** (§2) | Ventas **87,00**; IVA **13,00** | CxC **100,00** |
| **Reversa del cobro** (`IncomingPayment` base) | CxC **100,00** | Caja **100,00** |
| **Fila `isRefund` local** (detalle de caja, **sin asiento propio**) | — | Esperado local **−100,00** |

El **efectivo en USD 20,00 permanece en caja** (no se revierte como si no hubiera entrado): el
esperado queda en local `160,80 − 100,00 =` **60,80** y USD **20,00**; la valorización a 6,96 da
`60,80 + 20,00 × 6,96 =` **200,00**, igual que la apertura (valor total neto **0**). La Caja
contable de esta venta netea **0** (cobro de 100,00 y su reversa de 100,00); el cajón físico
conserva la divisa y su valor en Bs es **informativo**: el control es el arqueo por moneda, no una
cuenta contable en divisa. Esa valorización **no** se contabiliza (límite declarado: sin cuenta en
divisa y sin revaluación de caja).

**Ejemplo 5 — NC parcial y reembolso en Bs.** Misma venta; NC parcial de **Bs 30,00** (motor de
§2): acredita la parte proporcional de venta, IVA y CxC y genera un **abono** de 30,00. Si se
reembolsa en efectivo con **Devolver abono** (destino Caja, caja abierta), el movimiento
**`REFUND` local** de 30,00 enlaza el asiento `ADVANCE_REFUND` (**Dr Anticipo de clientes 30,00 /
Cr Caja 30,00**, sin segundo asiento) y baja el esperado local a `160,80 − 30,00 =` **130,80**; el
efectivo en USD **permanece**. Si no se reembolsa, queda como **saldo a favor** del cliente y el
arqueo no cambia.

**Lo que no cambia**

- **Cuentas, `EntryType`, mapeos y migración contable:** nada nuevo; Caja, Banco, CxC, Ventas,
  IVA, COGS e Inventario son las de siempre. No hay cuenta de «caja en divisa», de «diferencia de
  cambio de caja» ni de «revaluación de caja».
- **IVA/IT y libros:** se calculan en **Bs** sobre la base de la venta (la divisa no cambia la base
  ni el impuesto); la factura sigue en moneda local.
- **CxC y cobros:** la CxC de la factura es el total en Bs; los cobros en divisa son
  `IncomingPayment` por el equivalente base; el crédito y el abono siguen solo en moneda local.
- **Stock/kardex:** sin cambios; la divisa no mueve stock.
- **Arqueo y caja:** las fórmulas de la sesión siguen siendo locales para `expectedBalance`,
  `difference`, ventas totales y desglose por método; las divisas se publican aparte en
  `currencyBalances` y la valorización es informativa. Ver
  [cap. 10 §5.9](../user-manual/10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).
- **Ventas (módulo):** la factura es una `SaleInvoice` POS normal en moneda local; el cobro en
  divisa no crea un documento contable nuevo. El detalle en divisa no cambia la factura.
- **Asientos de la factura y de la anulación:** mismos motores; la anulación revierte la factura y
  el `IncomingPayment` base en Bs y deja una fila `isRefund` local para el arqueo.

**Límites declarados (2.7)**

- **Factura en moneda local en 2.7 (la factura en divisa es 2.7-b):** en este flujo no hay
  `SaleInvoice` en divisa, CxC en divisa, revaluación de CxC ni NC en divisa; la factura y la
  contabilidad siguen en moneda local/base. La **facturación en moneda extranjera** (factura en la
  divisa, CxC ME, revaluación y NC/reembolso en la divisa) es el **Incremento 2.7-b**, documentado
  en **§24**.
- **Sin asiento en divisa:** el `IncomingPayment` y los movimientos se asientan en **Bs** por el
  equivalente; el detalle en divisa es de tesorería/POS.
- **Sin revaluación de caja:** la valorización al arqueo es **informativa** y no se contabiliza; la
  diferencia por variación de tasa se ve en el arqueo.
- **Sin asiento automático por diferencia de caja:** ni local ni por moneda; si se contabiliza, es
  con asiento manual.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos.**
- **Sin reembolso en divisa:** la anulación total crea filas `isRefund` en local y la NC reembolsa
  el abono con el movimiento `REFUND` local; el efectivo en divisa permanece en caja.
- **Sin conversión de precios ni impuesto en divisa:** el catálogo, los precios y el IVA/IT siguen
  en Bs.

> Operación: [cap. 13 §5.16 — Cobro en moneda extranjera y caja por moneda](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2).
> Parametrización y ejemplos: [guía de cobro multi-moneda](guia-multimoneda-pos.md).
> Caja: [cap. 10 §5.9](../user-manual/10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).
> Ventas: [cap. 06 §7](../user-manual/06-ventas.md#7-facturas-de-venta).
> Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → pago en divisa»).

---

### **23. POS — CONTINGENCIA OFFLINE (Incremento 2.9 de Fase 2)**

**Momento:** al **sincronizar** una venta de contingencia (`POST /pos/offline/sync`), cuando el
backend emite la **factura POS estándar** por el mismo motor (`createInvoice`) y, en la **misma
transacción**, crea la fila `PosOfflineSale` `SYNCED` y audita `POS_OFFLINE_SYNC`. **No hay
asientos offline:** la venta en la cola local y el **comprobante de contingencia** (`CONT-…`) **no
son documentos fiscales ni contables** y no generan factura, stock, caja, numeración ni asiento.
**No hay cuentas, `EntryType`, mapeos ni migración contable nuevos.**

**La regla en una frase:** **mientras la venta está en la cola del navegador no existe para la
contabilidad** (solo es un comprobante no fiscal); **al sincronizar** se emite la **FVE directa POS
normal** a nombre del **cliente de contingencia**, en la **sesión destino**, con la **serie y
numeración correlativa de siempre**, y con ella su asiento, su cobro (`IncomingPayment`), el
stock/kardex y el COGS. El **`CONT-…`** es solo un código local que queda mapeado a la factura en
`PosOfflineSale`; la **numeración legal no tiene huecos ni duplicados**.

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Venta offline en la cola local** (`localStorage`) | **No** | La venta declarada en el navegador **no** es factura ni asiento: no crea `SaleInvoice`, no mueve stock, no registra cobro, no consume serie. Solo existe en la cola de la terminal |
| **Comprobante de contingencia** (`CONT-…`) | **No** | Documento **no fiscal** (título `COMPROBANTE DE CONTINGENCIA — no es factura`; leyenda `Este comprobante no es una factura fiscal.`). No entra a los libros de IVA/ventas ni a la serie; su `offlineCode` es un código local |
| **Venta sincronizada** (`SYNCED`) — factura `SaleInvoice` | ✅ **Sí**, con el motor de siempre | **FVE directa POS normal** (`isReserve = false`) a nombre del **cliente de contingencia**, en la **sesión destino** (`posSessionId = targetSessionId`), por el **mismo motor** (`createInvoice`), **sin descuentos, lealtad, propina, delivery ni QR**: **Dr CxC** (total) / **Cr Ventas (`SALES_REVENUE`)** (neto) + **Cr IVA Débito Fiscal (`TAX_OUTPUT`)** (IVA); si hay artículos inventariables, **Dr COGS / Cr Inventario** al costo promedio. La factura se numera con la serie del terminal/motor: **correlativa, sin huecos ni duplicados** |
| **Cobro** (`IncomingPayment` + `PosPayment`) | ✅ **Sí**, como `IncomingPayment` de siempre | Un pago único por el total de la factura: **Dr Caja** (`INCOMING_PAYMENT / CASH`) en efectivo, o **Dr Banco** (`INCOMING_PAYMENT / BANK`) en tarjeta/transferencia / **Cr CxC**, por el total. En efectivo, el `PosPayment` guarda `cashReceived` y el vuelto (`round2(cashReceived − total)`); el esperado de la sesión sube el **total** (recibido − vuelto). Tarjeta/transferencia no tocan el cajón |
| **Aceptación del snapshot** (`PRICE_CHANGED`/`TAX_CHANGED` con supervisor) | ✅ **Sí**, el mismo asiento de la factura | La factura se emite al **precio/tasa del snapshot** con `priceOverride = true`, `priceOverrideReason = 'Contingencia <offlineCode>: precio del snapshot'` y el `taxIndicatorId` declarado; el asiento sale de esos importes. **No** hay asiento por la diferencia con el precio vigente ni por el descuento que no se aplicó. La traza del override y `authorizedById` quedan en la auditoría (`priceOverrides` de la factura y `POS_OFFLINE_SYNC` `changes.after.acceptedSnapshotPrice = true`) |
| **Reasignación de caja** (`SESSION_CLOSED` con supervisor) | ✅ **Sí**, el mismo asiento de la factura | La factura, el cobro y el asiento se registran en la **sesión destino** (`posSessionId = targetSessionId`); la **sesión cerrada original no se reabre** ni cambia su arqueo. `PosOfflineSale.sessionId` = destino; `POS_OFFLINE_SYNC` con `changes.after.reassignedSession = true`, `authorizedById` y `reason` (`Reasignación de sesión de caja (<sessionId>)`) |
| **Descarte con supervisor** (`DISCARDED`) | ❌ **No** | No hay factura, ni stock/kardex, ni cobro, ni asiento. Se crea/actualiza `PosOfflineSale` `DISCARDED` (`syncedAt: null`, `invoiceId: null`, `reason`, `authorizedById`, `payload` saneado) y se audita **`POS_OFFLINE_DISCARD`** (`CREATE`; `changes.after` con `offlineCode`, `clientUuid`, `reason`, `authorizedById`, `terminalId`, `sessionId`, `total`, `soldAt`). Reenviar la venta da `CONFLICT DISCARDED`; no se emite nunca |
| **Configuración** (`PosOfflineConfig`), catálogo, cola local, secuencia `CONT-…` | ❌ **No** | Solo configuración/estado del POS. Guardar la configuración deja `AuditLog` **`POS_OFFLINE_CONFIG`** (`UPDATE` con `changes.before`/`changes.after`/`changes.fields` (solo los campos cambiados de los 7); **sin cambios no escribe fila ni auditoría**). No genera factura, stock, caja ni asiento |
| **Anulación / NC** de una factura ya sincronizada | ✅ **Sí**, con los motores de siempre | Solo **online** y **después** de sincronizar: la **anulación** revierte factura, cobro, stock/kardex, asiento y lo que corresponda con el flujo normal; la **NC** reutiliza el motor de NC (y su asiento). Una venta que sigue en la cola **no se anula ni acredita**: se sincroniza o se descarta; una descartada no tiene factura que anular |
| **Diferencia de caja** (local o por moneda) | ❌ **No automático** | El cierre publica la diferencia; si la empresa decide contabilizarla, es un asiento manual (igual que 2.7) |

**Cómo se arma el asiento (motor único).** El sync **no** tiene una segunda fórmula contable: la
factura la arma `createInvoice` con el mismo motor de precios, impuestos, stock, cobros y asiento
del POS. El sync **pre-valida** con los mismos motores (`pricePosCartLine`, `calcLineWithIndicator`,
`computeStockAvailable`, `createInvoice`) y comprueba que la factura emitida tenga los **totales
declarados** (si no, rollback y `ERROR`). Con IVA 13 % y factura directa:

```
Venta (SaleInvoice POS en moneda local, al sincronizar):
Dr CxC                                      total
  Cr Ventas (SALES_REVENUE)                 neto (base)
  Cr IVA Débito Fiscal (TAX_OUTPUT)         IVA
  [FVE directa con artículos inventariables]
  Dr COGS / Cr Inventario                   costo promedio

Cobro (IncomingPayment; uno, por el total de la factura):
Dr Caja (INCOMING_PAYMENT / CASH)           total        [efectivo]
  o Dr Banco (INCOMING_PAYMENT / BANK)      total        [tarjeta / transferencia]
  Cr CxC                                    total
```

El **comprobante de contingencia** no se asienta; la **factura** se asienta al sincronizar. La
**numeración** es la de la factura: el `CONT-…` es local y no consume número; un **descarte** no
consume número; dos ventas sincronizadas toman números consecutivos en el orden en que el backend
las procesa. La **trazabilidad** de la contingencia vive en `PosOfflineSale` (mapeo
`offlineCode`/`clientUuid` → `invoiceId`/`invoiceCode`, `sessionId`, `terminalId`, `cashierId`,
`soldAt`, `syncedAt`, `total`, `currency`, `authorizedById`, `reason`, `payload` saneado sin
`supervisor`), en `AuditLog` (`POS_OFFLINE_SYNC`/`POS_OFFLINE_DISCARD`) y en la auditoría de la
factura; **no** se agregan columnas ni notas nuevas a `SaleInvoice`. **Fecha de la factura:** es la
**fecha del día del tenant al sincronizar** (`resolveDocumentDate`), **no** el `soldAt`; el
`soldAt` queda en `PosOfflineSale.soldAt` y en las auditorías y **no** cambia `SaleInvoice.date`.
Las `notes` de la factura son las **notas estándar de pago** (`Pago: …`), sin cambios por offline.
`POST /pos/offline/sync` y `POST /pos/offline/sales/discard` responden **HTTP 200** (la creación
del descarte también; los conflictos son 409).

**Auditoría (forma).** El `AuditLog` guarda `changes` con `kind:'document-change'`; en un `CREATE`,
`changes.after` es el retrato plano (el `after.header` que recibe `recordDocumentAudit` se aplana) y
`changes.before` es `null`. `POS_OFFLINE_SYNC` `CREATE`: `entityType:'POS_OFFLINE_SYNC'`,
`entityId = PosOfflineSale.id`, `userId` = cajero que sincroniza, `changes.after` = `{offlineCode,
clientUuid, invoiceId, invoiceCode, total, soldAt, terminalId, sessionId, acceptedSnapshotPrice,
reassignedSession, authorizedById}`; `changes.reason` = `Acepta precio de contingencia
(<offlineCode>)` y/o `Reasignación de sesión de caja (<sessionId>)` (unidos con ` | `) más el
`reason` opcional del sync (el POS envía `Aceptación del precio de contingencia (<offlineCode>).`
al aceptar y `Reasignación a la caja abierta (<offlineCode>).` al reasignar). `POS_OFFLINE_DISCARD` `CREATE`: `entityId` = id de la fila, `userId` =
actor, `changes.reason` = motivo y `changes.after` (`offlineCode`, `clientUuid`, `reason`,
`authorizedById`, `terminalId`, `sessionId`, `total`, `soldAt`).
`POS_OFFLINE_CONFIG` `UPDATE` con `changes.before`/`changes.after`/`changes.fields` (campos `enabled`, `partnerId`,
`maxOfflineSaleAmount`, `maxPendingSales`, `maxOfflineAgeHours`, `allowCard`, `allowTransfer`). La
factura ya audita su propio `CREATE`: **no se duplica** la auditoría del documento.

**Cómo leer los ejemplos.** Parten del **precio del catálogo** y del indicador del artículo. Con
**IVA 13 % incluido** (`BOLIVIA_SIN`, `isInclusive = true`) el IVA es `total × 13 %` y la base es
`total − IVA`: **100,00** = neto 87,00 + IVA 13,00; **60,00** = neto 52,20 + IVA 7,80. Con **IVA
13 % agregado** (`isInclusive = false`) la base es el precio y el total es `base + IVA`:
**100,00** → **113,00** (neto 100,00 + IVA 13,00); **200,00** → **226,00** (neto 200,00 + IVA
26,00). Los importes se redondean a 2 decimales. Los códigos de factura y los números de sesión
son ilustrativos.

**Ejemplo 1 — efectivo con vuelto (IVA incluido).** Artículo `ARROZ-1KG` a **50,00** con IVA 13 %
incluido, 2 unidades: base **87,00** + IVA **13,00** = **100,00**. Comprobante
`CONT-CAJA1-20261219-0001`. Pago `{method:'cash', amount:100,00, cashReceived:120,00}` → vuelto
**20,00**. Al sincronizar (sin cambios de precio/tasa), `SYNCED`, factura **100,00**:

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **100,00** | Ventas **87,00**; IVA **13,00** |
| **Cobro** — Dr Caja / Cr CxC | Caja **100,00** | CxC **100,00** |
| **Stock** (FVE directa; costo supuesto 60,00) | COGS **60,00** | Inventario **60,00** |
| **Arqueo** (no es asiento) | — | Esperado **+100,00** (entran 120,00, salen 20,00 de vuelto); desglose Efectivo **100,00** |

El `IncomingPayment` es de **100,00 Bs** (el total); el `PosPayment` guarda `cashReceived = 120,00`
y el vuelto **20,00**. El cajón queda con **100,00** netos; el esperado del servidor sube
**100,00** al sincronizar.

**Ejemplo 2 — tarjeta (IVA agregado).** Artículo `SERV-INST` a **100,00** con IVA 13 % agregado:
base **100,00** + IVA **13,00** = **113,00**. Pago `{method:'card', amount:113,00,
reference:'OP-778812'}`. Al sincronizar, factura **113,00**:

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** | CxC **113,00** | Ventas **100,00**; IVA **13,00** |
| **Cobro** — Dr Banco / Cr CxC | Banco **113,00** | CxC **113,00** |
| **Arqueo** (no es asiento) | — | Esperado **sin cambio**; desglose Tarjeta **113,00** |

**Ejemplo 3 — transferencia (IVA incluido).** Artículo `CAFE-250` a **30,00** con IVA 13 %
incluido, 2 unidades: base **52,20** + IVA **7,80** = **60,00**. Pago
`{method:'transfer', amount:60,00, reference:'TRF-9012'}`. Factura **60,00**:

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** | CxC **60,00** | Ventas **52,20**; IVA **7,80** |
| **Cobro** — Dr Banco / Cr CxC | Banco **60,00** | CxC **60,00** |
| **Arqueo** (no es asiento) | — | Esperado **sin cambio**; desglose Transferencia **60,00** |

**Ejemplo 4 — precio de contingencia aceptado (`PRICE_CHANGED`, supervisor).** Snapshot
`ARROZ-1KG` 50,00 × 2 = **100,00** (base 87,00 + IVA 13,00); antes del sync el precio sube a
**60,00** → vigente 2 × 60,00 = **120,00** (base 104,40 + IVA 15,60), `PRICE_CHANGED`. Un
supervisor con `pos:supervisor` + `sales:price-override` **acepta el snapshot**: la factura se
emite por **100,00** con `priceOverride` y el motivo `Contingencia <offlineCode>: precio del
snapshot`. El asiento es el del **Ejemplo 1** (CxC 100,00; Ventas 87,00; IVA 13,00; Caja 100,00)
y el **COGS/kardex sigue al costo promedio** (la cantidad no cambia). **No** hay asiento por los
20,00 de diferencia con el vigente ni por el descuento que no se aplicó; la traza queda en
`priceOverrides` y `POS_OFFLINE_SYNC`. Si en vez de aceptar se **descarta** con supervisor, no hay
factura ni asiento (ver Ejemplo 6).

**Ejemplo 5 — reasignación de caja (`SESSION_CLOSED`, supervisor).** Sesión **41** abierta con
apertura **200,00**; venta en efectivo de **100,00** (recibido 120,00; vuelto 20,00) cuyo sync
encuentra la sesión 41 **cerrada** y la **42 abierta** con apertura **150,00**. El supervisor con
`pos:supervisor` **reasigna** la venta a la sesión 42: la factura **100,00** se emite en la
**sesión 42** con el asiento del Ejemplo 1 (**Dr Caja 100,00 / Cr CxC 100,00**) y el stock
correspondiente. Esperado de la **sesión 42** = `150,00 + 100,00 =` **250,00**; la **sesión 41**
queda como estaba (200,00). La sesión cerrada **no se reabre** y no recibe el asiento.

**Ejemplo 6 — descarte (`DISCARDED`, supervisor).** Venta de **100,00** (2 × 50,00 IVA incluido)
en efectivo que al sincronizar queda en `STOCK_INSUFFICIENT` (disponible 1, solicitado 2). Sin
reposición, un supervisor con `pos:supervisor` la **descarta** con motivo (`POST
/pos/offline/sales/discard`). **No hay asiento, ni factura, ni stock/kardex, ni cobro en caja**:
solo `PosOfflineSale` `DISCARDED` (sin `invoiceId`, `syncedAt: null`, `reason`, `authorizedById`,
`payload`) y `AuditLog` **`POS_OFFLINE_DISCARD`** (`CREATE`). La venta sale de la cola y un
reenvío devuelve `CONFLICT DISCARDED`; no consume número de factura. Si el cajero ya había recibido
el efectivo y lo devolvió al cliente, el cajón queda como estaba; el servidor no registra nada.

**Lo que no cambia**

- **Cuentas, `EntryType`, mapeos y migración contable:** nada nuevo; Caja, Banco, CxC, Ventas,
  IVA, COGS e Inventario son las de siempre. No hay cuentas de contingencia, ni asiento «offline»,
  ni asiento por descarte, ni asiento por la diferencia de precio aceptada.
- **IVA/IT y libros:** la factura sincronizada calcula IVA/IT y entra a los libros como cualquier
  venta POS; el **comprobante de contingencia no entra a los libros**.
- **CxC y cobros:** la factura es del **cliente de contingencia** y nace pagada con su
  `IncomingPayment` (un solo pago por el total); no hay crédito ni abono en contingencia. Una
  anulación posterior revierte el cobro con el flujo normal.
- **Stock/kardex:** se mueve al sincronizar por el almacén de la terminal, con el mismo motor; no
  se reserva offline y no se permite stock negativo.
- **Arqueo y caja:** las fórmulas de la sesión no cambian; la venta sincronizada entra a la
  **sesión destino** (efectivo al esperado; tarjeta/transferencia al desglose). Ver
  [cap. 10 §5.10](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).
- **Ventas (módulo):** la factura sincronizada es una `SaleInvoice` POS normal que aparece en
  **Ventas → Facturas de Venta**; el comprobante `CONT-…` no es un documento de Ventas.
- **Anulación/NC:** con los motores de siempre, solo online y sobre la factura ya sincronizada.

**Límites declarados (2.9)**

- **Sin asientos offline:** mientras la venta está en la cola no hay asiento ni documento fiscal;
  el asiento nace al sincronizar. **Sin comprobante fiscal offline:** el `CONT-…` no es factura.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos.**
- **Sin anulación ni NC offline:** solo online y sobre la factura ya sincronizada; una venta en
  cola se sincroniza o se descarta; una descartada no tiene factura que anular.
- **El descarte no genera asiento:** solo `PosOfflineSale` `DISCARDED` + `POS_OFFLINE_DISCARD`.
- **Sin diferencia de caja automática** (igual que 2.7) y **sin revaluación ni asiento en
  divisa**: la contingencia es solo moneda local.
- **Sin descuentos, lealtad, propina, delivery, crédito ni abono** en la venta offline: la factura
  sincronizada es una FVE directa normal, sin esas piezas.
- **Sin numeración legal offline:** el `CONT-…` es local (secuencia diaria del navegador, máx.
  9999/día); la numeración correlativa es la de la factura al sincronizar.

> Operación: [cap. 13 §5.17 — Contingencia offline](../user-manual/13-pos.md#517-contingencia-offline-incremento-29-de-fase-2).
> Parametrización, conflictos y ejemplos: [guía de contingencia offline](guia-offline-pos.md).
> Caja: [cap. 10 §5.10](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).
> Ventas: [cap. 06 §7](../user-manual/06-ventas.md#7-facturas-de-venta).
> Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → comprobante de contingencia → sincronización → factura POS»).

---

### **24. POS — FACTURACIÓN EN MONEDA EXTRANJERA (Incremento 2.7-b de Fase 2)**

**Momento:** al **emitir la factura** del POS en una divisa (`POST /pos` con `invoiceCurrency`
distinta de la local), al **cobrar** sus pagos reales (en la divisa), al **anular o acreditar** una
factura en divisa y al **revaluar** la CxC en moneda extranjera con el módulo de Tesorería. La
**configuración** (`PosCurrencyConfig`: `foreignInvoicing`, `foreignInvoiceCurrencies`,
`foreignInvoiceCredit`), la **caja por moneda** y la **valorización informativa del arqueo** no
generan un asiento propio.

**La regla en una frase:** la **factura es en la divisa** (`currency = divisa`, `exchangeRate =
tasa`), con los importes en divisa y las **columnas base en Bs** (`*InBaseCurrency`, por
`buildDocumentHeaderData(docTotalesDivisa, tasa)`); el **asiento se arma en Bs (base)**, cuadrado,
con los motores existentes (`createSaleInvoiceJournalEntry` / `createIncomingPaymentJournalEntry`),
guardando la **moneda y la tasa del documento** y la doble expresión (divisa / base) de cada línea;
la **CxC en moneda extranjera** es el saldo en la divisa y se revalúa con el módulo existente de
**Revaluación por Diferencia de Cambio**. **Sin cuentas, `EntryType`, mapeos ni migración contable
nuevos.** No hay asiento en divisa puro ni revaluación de caja.

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Factura en divisa** (`SaleInvoice`, `currency = divisa`, `exchangeRate = tasa`) | ✅ **Sí**, con el motor de Ventas | Importes del documento en **divisa** (`subtotal`, `tax`, `total`; IVA calculado en la divisa con el indicador de la línea local) y **columnas base** de `buildDocumentHeaderData(docTotalesDivisa, tasa)` (`subtotalInBaseCurrency`, `taxInBaseCurrency`, `totalInBaseCurrency`, `totalDiscountInBaseCurrency`). Asiento en **Bs (base)**: **Dr CxC (base) / Cr Ventas (base) + Cr IVA Débito Fiscal (base)**; si es FVE directa, **Dr COGS / Cr Inventario** por el costo en base. La cabecera del asiento guarda la moneda de la factura y su tasa; las líneas llevan su importe en la moneda del documento y su equivalente base |
| **Cobro real en la divisa** (`IncomingPayment` con `currency = divisa` y `exchangeRate = tasa`) | ✅ **Sí**, en **Bs (base)** | `IncomingPayment` por el importe **aplicado** en la divisa (`total`), con `currency = divisa`, `exchangeRate = tasa`; asiento **Dr Caja/Banco / Cr CxC** por `round(total × tasa, 2)` = **base**. El `PosPayment` guarda la moneda, la tasa congelada, el importe recibido, el vuelto y su base; el detalle en divisa **no** es una cuenta en divisa |
| **Efectivo con vuelto en la divisa** | ✅ **Sí** (el del cobro) | El `IncomingPayment` va por el importe **aplicado** (p. ej. 4,02 USD → 27,98 Bs): **Dr Caja 27,98 / Cr CxC 27,98**. El recibido (5,00 USD) y el vuelto (0,98 USD) son **detalle de caja/arqueo**: el esperado en USD sube **4,02** (recibido − vuelto) y el esperado local no cambia. El vuelto en USD **no** es un gasto ni un asiento |
| **Tarjeta, transferencia o QR en la divisa** | ✅ **Sí**, en **Bs (base)** | `IncomingPayment` en la divisa, aplicado a la factura; asiento **Dr Banco / Cr CxC** por `round(importe × tasa, 2)` (mapeo `INCOMING_PAYMENT / BANK` para los tres, como en 2.7); sin caja ni arqueo de efectivo |
| **Pago a crédito (fiado) en la divisa** | ❌ **No** (como en la venta local) | No genera `IncomingPayment` ni `PosPayment`: deja `balanceDue` en la divisa, `paidAmount` y `status` (`OPEN`/`PARTIAL`) en la factura. La **CxC en moneda extranjera** es ese saldo; el **cupo** se evalúa en Bs (`CreditService.assertDocumentCredit`, exposición en `totalInBaseCurrency`). La excepción con supervisor (`pos:supervisor` + `credit:override`) deja `AuditLog` **`CREDIT_OVERRIDE`** y **no cambia el asiento** |
| **Anulación total en divisa** | ✅ **Sí**, con los motores existentes | Reversa la **factura** (Dr Ventas + Dr IVA / Cr CxC), el **cobro** (`IncomingPayment`: Dr CxC / Cr Caja/Banco) y el **stock/COGS**; además crea, por cada `PosPayment` original, una fila **`isRefund = true` en la divisa de la factura** por el importe **aplicado**, con la tasa congelada y su `baseAmount` — **detalle de caja, sin asiento propio** — que **baja el esperado de la divisa**. **No** hay reembolso en Bs |
| **NC total o parcial en divisa** | ✅ **Sí** (la NC, por §2) | La NC se emite en la **divisa de la factura**; acredita **Devolución sobre Ventas** (`SALES_CREDIT`, BO) + **IVA Débito Fiscal** (`TAX_OUTPUT`) contra **CxC** (deuda cubierta) y/o **Anticipo de clientes** (`ADVANCE_RECEIVABLE`, parte reembolsable), con sus importes en divisa y las columnas base a la **tasa de la NC** (el motor de copia resuelve la tasa por la fecha de la NC; no copia la tasa de la factura). Si supera la deuda, genera el **abono** (`IncomingPayment` método `CREDIT_NOTE`, `isAdvance`, en la divisa). Revierte stock/COGS si `restock` |
| **Reembolso del abono en la divisa** (`REFUND`) | ❌ **No tiene asiento propio** | Movimiento `PosCashMovement` `REFUND` en la divisa del anticipo (`currency`, `exchangeRate`, `baseAmount = round(amount × tasa, 2)`); **enlaza** el asiento `ADVANCE_REFUND` (**Dr Anticipo de clientes / Cr Caja**) sin segundo asiento y baja el esperado de la divisa. No se reembolsa en Bs |
| **Revaluación de la CxC en moneda extranjera** | ✅ **Sí**, asiento manual de Tesorería | `POST /exchange-rate-adjustments/preview` (sin persistir) y `/revaluate`: asiento en **Bs** (`sourceDocumentType = EXCHANGE_RATE_REVALUATION`) por la diferencia entre el saldo en la moneda del sistema (USD) valorado a la tasa de la fecha y su valor contable en Bs; **Dr cuenta de activo/pasivo** (CxC) y **Cr `EXCHANGE_GAIN`** si es ganancia; **Dr `EXCHANGE_LOSS`** y **Cr cuenta de activo/pasivo** si es pérdida. No toca las CxC en Bs ni la caja |
| **Diferencia de caja y valorización de la divisa** | ❌ **No automático** | Igual que 2.7: la valorización del arqueo es **informativa** (tasa del día) y no se contabiliza; no hay asiento automático por diferencia de caja (local ni por moneda) |
| **Configuración de facturación** (`foreignInvoicing`, `foreignInvoiceCurrencies`, `foreignInvoiceCredit`) | ❌ **No** | Solo `AuditLog` **`POS_CURRENCY_CONFIG`** (`UPDATE`, `before`/`after`/`fields`); sin asiento ni documento |

**Cómo se arma el asiento (motor único).** La factura en divisa **no estrena motor contable**: se
precia con `pricePosCartLine` → `convertForeignInvoiceLine` (`precioUnitDivisa = round2((brutoLocal
/ quantity) / tasa)` + `calcLineWithIndicator` en la divisa), los totales son Σ de las líneas en
divisa y las columnas base salen de `buildDocumentHeaderData(docTotalesDivisa, tasa)` (el motor de
Ventas). El asiento lo arman `createSaleInvoiceJournalEntry` y `createIncomingPaymentJournalEntry`
con la **moneda y la tasa del documento**; el resultado es un asiento **en Bs (base)**, cuadrado,
con las cuentas de siempre:

```
Factura en divisa (currency = divisa, exchangeRate = tasa):
Dr CxC (ACCOUNTS_RECEIVABLE)                 totalInBaseCurrency (Bs)
  Cr Ventas (SALES_REVENUE)                   subtotalInBaseCurrency (Bs)
  Cr IVA Débito Fiscal (TAX_OUTPUT)           taxInBaseCurrency (Bs)
[si la FVE directa mueve stock]
  Dr COGS / Cr Inventario                     costo promedio en base (Bs)

Por cada pago real (IncomingPayment con currency = divisa, exchangeRate = tasa):
Dr Caja (INCOMING_PAYMENT / CASH)            round(importe aplicado × tasa, 2) (Bs)
  o Dr Banco (INCOMING_PAYMENT / BANK)        round(importe × tasa, 2) (Bs)
  Cr CxC                                      round(importe × tasa, 2) (Bs)
```

- **El IVA/IT se calcula en la divisa** (mismo `taxRate`/`isInclusive`/`calculationMethod` de la
  línea local) y las columnas base lo convierten a Bs a la tasa congelada. No hay un segundo
  impuesto en Bs ni una cuenta nueva.
- **El asiento referencia** la factura/cobro con `sourceDocumentType` normal (`SALE_INVOICE`,
  `INCOMING_PAYMENT`); la **CxC en moneda extranjera** queda con saldo en la moneda del sistema
  (USD) dentro de las líneas del asiento, que es lo que lee la revaluación.
- **La base de la factura** puede diferir en un centavo de la suma de bases por línea (la base se
  calcula con `buildDocumentHeaderData` sobre los totales de la factura) y el **redondeo por
  unidad** de la conversión puede diferir céntimos del total en Bs; ambas diferencias son de
  redondeo y se declaran (ver [guía de moneda extranjera](guia-multimoneda-pos.md) §21).

**Cómo leer los ejemplos.** Tasa **6,96**; artículos con IVA 13 % **incluido** (`BOLIVIA_SIN`).
Una línea de **28,00 Bs** (1 unidad) se convierte en **4,02 USD** (neto 3,50 + IVA 0,52); su base
es **24,36 + 3,62 = 27,98 Bs**. Una línea de **100,00 Bs** se convierte en **14,37 USD** (12,50 +
1,87); base **87,00 + 13,02 = 100,02 Bs**. La factura de dos líneas suma **18,39 USD** (16,00 +
2,39) y **127,99 Bs** (111,36 + 16,63) de base. Los asientos se muestran en **Bs**.

**Ejemplo 1 — factura en USD 4,02 cobrada en efectivo con vuelto en USD.** 1 × `CAFE` de 28,00 Bs
(IVA 13 % incluido) a 6,96: factura `currency = USD`, `exchangeRate = 6,96`, `subtotal 3,50`, `tax
0,52`, `total 4,02`, `subtotalInBaseCurrency 24,36`, `taxInBaseCurrency 3,62`,
`totalInBaseCurrency 27,98`. El cliente entrega **USD 5,00** (recibido) y se le devuelven **0,98
USD**; el pago se aplica por **4,02 USD** (`baseAmount 27,98`).

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA (base) | CxC **27,98** | Ventas **24,36**; IVA **3,62** |
| **COGS** (si es FVE directa; costo supuesto) | COGS (costo) | Inventario (costo) |
| **Cobro** — `IncomingPayment` USD 4,02 (Dr Caja / Cr CxC) | Caja **27,98** | CxC **27,98** |

- `IncomingPayment`: `currency = USD`, `exchangeRate = 6,96`, `total = 4,02`; su asiento en Bs es
  **27,98**.
- `PosPayment`: `currency = USD`, `amount = 5,00` (lo recibido, como en 2.7), `cashReceived =
  5,00`, `changeCurrency = USD`, `changeAmount = 0,98`, `exchangeRate = 6,96`, `baseAmount =
  27,98`; `changeBaseAmount = round(0,98 × 6,96, 2) = 6,82` (informativo).
- **Arqueo** (no es asiento): esperado USD **+4,02** (recibido 5,00 − vuelto 0,98); esperado local
  **sin cambio**; `totalSales` suma **27,98** (base).
- El **vuelto en USD** no genera asiento: es salida de caja en la divisa (lo refleja el esperado
  por moneda).

**Ejemplo 2 — factura en USD 18,39 con pago mixto (efectivo USD + tarjeta USD).** 1 × `CAFE`
(28,00 Bs → 4,02 USD) + 1 × `TAZA` (100,00 Bs → 14,37 USD) a 6,96: factura `subtotal 16,00`, `tax
2,39`, `total 18,39`; base `111,36` + `16,63` = **127,99**. Pagos: **efectivo USD 10,00**
(recibido exacto; `baseAmount 69,60`) + **tarjeta USD 8,39** (`baseAmount 58,39`); Σ = 18,39.

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **127,99** | Ventas **111,36**; IVA **16,63** |
| **Cobro efectivo** (`IncomingPayment` USD 10,00) | Caja **69,60** | CxC **69,60** |
| **Cobro tarjeta** (`IncomingPayment` USD 8,39) | Banco **58,39** | CxC **58,39** |

- `69,60 + 58,39 = 127,99`: la CxC de la venta queda **totalmente cobrada**; la factura queda
  `CLOSED` (`balanceDue 0,00`). El esperado en USD sube **10,00** por el efectivo; la tarjeta no
  mueve el cajón.
- El asiento de cada cobro es el de siempre (Dr Caja/Banco / Cr CxC) por su equivalente base; el
  `PosPayment` de cada fila guarda la moneda, la tasa y la base.

**Ejemplo 3 — factura en USD 4,02 a crédito (CxC en moneda extranjera).** Cliente identificado
con cupo disponible **50,00 Bs**; `totalInBaseCurrency = 27,98` (`27,98 ≤ 50,00`). Un único pago
`{method: 'credit', currency: 'USD', amount: 4.02}`.

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **27,98** | Ventas **24,36**; IVA **3,62** |
| **Cobro** | — | — (el crédito no genera `IncomingPayment` ni `PosPayment`) |

- La factura queda `status = OPEN`, `paidAmount = 0,00 USD`, `balanceDue = 4,02 USD`: la **CxC en
  moneda extranjera** es **4,02 USD**. El cupo se evaluó en **Bs** (27,98).
- Si el cupo fuera **20,00 Bs** (menor que 27,98), el motor de crédito bloquea con su literal; con
  supervisor (`pos:supervisor` + `credit:override`) y motivo se autoriza (auditoría
  `CREDIT_OVERRIDE`), sin cambiar el asiento.
- Cuando se cobre el saldo (4,02 USD), el `IncomingPayment` en USD y su asiento **Dr Caja/Banco /
  Cr CxC** por la base a la tasa del cobro reducen la CxC; la factura pasa a `CLOSED`.

**Ejemplo 4 — anulación total de la factura del ejemplo 1.** Misma venta (USD 4,02; recibido USD
5,00; vuelto 0,98 USD). La anulación revierte con los motores existentes y registra el reembolso
en USD:

| Asiento | Débito | Crédito |
|---|---|---|
| **Reversa de la venta** (§2) | Ventas **24,36**; IVA **3,62** | CxC **27,98** |
| **Reversa del cobro** (`IncomingPayment` USD 4,02) | CxC **27,98** | Caja **27,98** |
| **Fila `isRefund` en USD 4,02** (detalle de caja, **sin asiento propio**) | — | Esperado USD **−4,02** |
| **Reversa de COGS** (si aplica) | Inventario (costo) | COGS (costo) |

- El `PosPayment` `isRefund = true` queda en **USD 4,02**, con `exchangeRate = 6,96` y
  `baseAmount 27,98`; el cajón devuelve **4,02 USD** (recibió 5,00, devolvió 0,98 de vuelto y ahora
  4,02 de reembolso: **neto 0,00 USD**). El esperado USD queda en **0,00**; el esperado local no se
  mueve; **no hay reembolso en Bs**.
- La CxC en moneda extranjera de la factura anulada deja de existir (`CANCELLED`).

**Ejemplo 5 — NC parcial en divisa y reembolso del abono.** Factura del ejemplo 2 (USD 18,39;
cobrada en efectivo) y NC parcial por la línea `CAFE`: **4,02 USD** (neto 3,50 + IVA 0,52). En el
ejemplo la tasa de la NC coincide con la de la factura (6,96): base **24,36 + 3,62 = 27,98**.

| Asiento | Débito | Crédito |
|---|---|---|
| **NC parcial** (motor de §2; factura ya cobrada ⇒ todo reembolsable) | Devolución sobre Ventas (`SALES_CREDIT`) **24,36**; IVA Débito Fiscal **3,62** | Anticipo de clientes (`ADVANCE_RECEIVABLE`) **27,98** |
| **Abono** (`IncomingPayment` `CREDIT_NOTE`, `isAdvance`, **USD 4,02**) | — | — (sin asiento propio; el abono es el saldo a favor) |
| **Reembolso en efectivo del abono** (`PosCashMovement` `REFUND` **USD 4,02**) | — | Enlaza `ADVANCE_REFUND`: Dr Anticipo de clientes **27,98** / Cr Caja **27,98** (sin segundo asiento) |

- El movimiento `REFUND` del abono se registra en la **divisa del anticipo**: `currency = USD`,
  `exchangeRate` del abono, `baseAmount = round(4,02 × 6,96, 2) = 27,98`; el esperado USD pasa de
  18,39 a `18,39 − 4,02 =` **14,37**; el esperado local no se mueve. Si no se reembolsa, queda como
  **saldo a favor en USD** (`advanceBalance` en la divisa) para aplicar a otra venta en USD.
- Si la factura hubiera estado **a crédito** (impaga), la NC reduce la **CxC en USD** (`Cr CxC` en
  lugar de `Cr Anticipo de clientes`) y no genera abono: `Dr Devolución 24,36 + Dr IVA 3,62 / Cr CxC
  27,98`.
- **Tasa de la NC:** el motor de copia de la NC resuelve la tasa **por la fecha de la NC**; si la
  tasa del día cambió, la base de la NC no será igual a la base original de la factura (la
  diferencia es de cambio y se ve en la revaluación/diferencia de cambio). En el ejemplo coinciden.

**Ejemplo 6 — revaluación de la CxC en moneda extranjera.** La CxC de la factura del ejemplo 3
tiene saldo **4,02 USD** y valor contable **27,98 Bs** (tasa original **6,96**). Al cierre, la
tasa de revaluación es **7,00**: `4,02 × 7,00 = 28,14`; diferencia `28,14 − 27,98 =` **+0,16**
(ganancia).

| Asiento de revaluación | Débito | Crédito |
|---|---|---|
| **Ganancia** (la CxC vale más) | CxC cliente **0,16** | Ganancia por diferencia de cambio (`EXCHANGE_GAIN`) **0,16** |
| **Pérdida** (si la tasa bajara a 6,90: `4,02 × 6,90 = 27,74`; −0,24) | Pérdida por diferencia de cambio (`EXCHANGE_LOSS`) **0,24** | CxC cliente **0,24** |

- `preview`: `count 1`, `totalGain 0,16`, `totalLoss 0,00`, `details[0]` con `balance 4.02`,
  `originalRate 6.96`, `currentRate 7`, `difference 0.16`, `isGain true`.
- `revaluate`: asiento manual en **Bs** (`currency = BOB`, `exchangeRate = currentRate`),
  `sourceDocumentType = EXCHANGE_RATE_REVALUATION`, glosa «Revaluación diferencia de cambio al
  <fecha>» si no se escribe una nota; fecha = la fecha de revaluación. La factura en USD **no**
  cambia (sigue en 4,02 USD).
- **No toca las CxC en Bs:** la revaluación suma solo líneas de asientos en la **moneda del
  sistema** (USD); las CxC de facturas en moneda local quedan fuera. Tampoco revalúa la **caja**.
- La pantalla (Informes → Reportes → **Revaluación por Diferencia de Cambio**) exige
  **`fiscal-years:edit`**; las cuentas de ganancia/pérdida se resuelven por los **Mapeos
  Contables** (`EXCHANGE_GAIN` / `EXCHANGE_LOSS`, con el orden de respaldo de siempre).

**Lo que no cambia**

- **Cuentas, `EntryType`, mapeos y migración contable:** nada nuevo; Caja, Banco, CxC, Ventas,
  IVA, Devolución sobre Ventas, Anticipo de clientes, COGS e Inventario son las de siempre. **No**
  hay cuenta en USD, cuenta de revaluación de caja ni `EntryType` nuevo.
- **El asiento se lee en Bs (base):** la doble expresión guarda el importe en la moneda del
  documento (divisa) y su base; los libros y el mayor suman en Bs. La CxC en moneda extranjera se
  revalúa por el módulo de Tesorería.
- **Stock/kardex y COGS:** en base, como cualquier venta POS (el costo promedio no cambia por
  facturar en divisa).
- **Arqueo y caja:** la valorización del efectivo en divisa es **informativa** y no se contabiliza;
  la diferencia de caja no tiene asiento automático (si se contabiliza, es un asiento manual); la
  caja por moneda (`PosSessionCurrency`, `paymentBreakdown`, `byCurrency`) es control de tesorería.
- **Ventas (módulo):** la factura es una `SaleInvoice` POS normal, ahora con `currency = divisa` y
  su tasa; sus columnas base y el asiento se comportan como en las facturas en moneda extranjera
  del resto del ERP.

**Límites declarados (2.7-b)**

- **Solo venta en línea con artículos simples:** sin lealtad (cupones, puntos, regalos), propina,
  delivery, factura de reserva, pedido, kit, lote/serie, UDF ni precio/descuento manual. Los
  **descuentos automáticos** del motor sí aplican.
- **Una sola moneda por factura:** pagos, CxC, NC y reembolso en la **divisa**; sin pagos en Bs ni
  en otra divisa, sin vuelto en Bs, sin `advance` en el pago.
- **Precios locales convertidos:** no hay listas de precios en divisa; el redondeo por unidad y la
  base de `buildDocumentHeaderData` pueden diferir céntimos/un centavo (declarado).
- **Crédito en divisa opcional** (`foreignInvoiceCredit`), cliente identificado, un solo pago a
  crédito; cupo evaluado en Bs (equivalente base); cupo/política/excepción los de siempre.
- **Revaluación manual por Tesorería** (`fiscal-years:edit`); sin revaluación automática ni de la
  **caja**; no revalúa CxC en Bs.
- **Sin asiento en divisa ni cuentas/`EntryType`/mapeos nuevos**; sin asiento automático por
  diferencia de caja.
- **Offline, delivery, pedidos y reservas:** no facturan en divisa (siguen en moneda local).
- **Configuración apagada por defecto** (`foreignInvoicing = false`): sin ella, el POS y su
  contabilidad quedan igual que en 2.9.

> Operación: [cap. 13 §5.18 — Facturación en moneda extranjera](../user-manual/13-pos.md).
> Parametrización, precios convertidos y ejemplos: [guía de moneda extranjera](guia-multimoneda-pos.md) §19–§30
> y [cap. 10 §5.11](../user-manual/10-tesoreria.md).
> CxC, caja USD y revaluación: [cap. 10 §5.11](../user-manual/10-tesoreria.md).
> Ventas: [cap. 06 §7.4](../user-manual/06-ventas.md#74-moneda-tasa-y-lista-de-precios).
> Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → factura en moneda extranjera»).

---

### **25. POS — DELIVERY AVANZADO (Incremento 2.6-b de Fase 2)**

**Momento:** al **crear**, **entregar**, **no entregar** o **cancelar** un reparto del POS con
alguno de los interruptores del **Incremento 2.6-b** (`courierTipReal`, `reserveStockOnCod`,
`distanceFeeEnabled`, `externalChannelsEnabled`), y al **cerrar/arquear** la caja. Ninguna de las
cuatro funciones agrega un asiento, una cuenta, un `EntryType`, un mapeo ni una migración contable
nuevos: la factura del reparto es la **misma FVE directa POS** de 2.6 (ítems inventariables +
línea de **servicio de envío** `isDeliveryFee`, con el **IVA del artículo de envío**).

**La regla en una frase:** la **propina real** no contabiliza (la cobra el repartidor en efectivo
al entregar); la **reserva de stock COD** no es un asiento (compromiso de disponible, no de
inventario contable); la **comisión de la app** es **informativa** y no integra total, factura,
pagos, asiento ni arqueo; la **tarifa por distancia** forma parte del **envío** (ingreso por
servicio con su IVA, dentro de la factura de 2.6).

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Factura del reparto** (FVE directa POS: ítems + línea de envío) | ✅ **Sí**, como en 2.6 (§21) | **Dr CxC / Cr Ventas + Cr IVA** y **Dr COGS / Cr Inventario**; **prepago** al crear, **COD** al entregar; la anulación prepago revierte el asiento completo; COD no entregado/cancelado **sin asiento**. Sin cambios por 2.6-b |
| **Tarifa por distancia** (`distanceSurcharge` dentro de `deliveryFee`) | ✅ **Sí**, dentro del asiento de la factura | El **envío** (tarifa de la zona **+ recargo por distancia**) sigue siendo **ingreso por servicio** con el **IVA del artículo de envío**; no hay cuenta ni línea aparte de «distancia». El recargo se guarda en `distanceSurcharge` y la factura lo incluye en la línea de envío (`deliveryFee`) |
| **Propina real al repartidor** (`courierTipReal = true`; `courierTipStatus` `PENDING` → `PAID`/`VOID`) | ❌ **No** | La cobra el **repartidor en efectivo al entregar**; no integra `total`, `payments`, factura, IVA, asiento ni arqueo. `PENDING`/`PAID`/`VOID` y `courierTipPaidAt` son **estado de gestión** del reparto; `PAID` no se revierte. Sin asiento ni pasivo |
| **Reserva de stock COD** (`reserveStockOnCod = true`; `PosDeliveryStockReservation` `ACTIVE` → `CONSUMED`/`RELEASED`) | ❌ **No** | Es un **compromiso de disponible** (`stockCommitted`/`stockAvailable`), no un movimiento de inventario contable: no hay asiento ni cuenta de «inventario reservado». El **stock físico/kardex y el COGS** se mueven con la **factura** al entregar (como en 2.6); si la reserva se libera (anular/no entregar), no hubo asiento que revertir |
| **Canal externo / apps** (`channel = APP`, `externalApp`, `externalOrderRef`, `appCommissionPct`, `commissionAmount`) | ❌ **No** por la comisión ni por el canal | La **comisión** (`round2((subtotal + tax) × appCommissionPct / 100)`) es **informativa**: no integra `total`, pagos, factura, asiento ni arqueo; no es gasto ni ingreso contable. La **factura** del reparto APP es la misma FVE directa POS en moneda local (ítems + envío) con su asiento de 2.6 |
| **Propina informativa** (`courierTipReal = false`, estado `INFO`) | ❌ **No** | Igual que en 2.6: `courierTipAmount` es informativa y no integra total, pagos, factura, asiento ni arqueo |
| **Configuración** (`courierTipReal`, `reserveStockOnCod`, `distanceFeeEnabled`, `distanceBaseKm`, `distanceFeePerKm`, `externalChannelsEnabled`, `appCommissionPct`) | ❌ **No** | Solo `AuditLog` **`POS_DELIVERY_CONFIG`** (`UPDATE`, `before`/`after`); sin cambios no audita |
| **Cierre / arqueo** | ❌ **No** | La caja y el arqueo no cambian por 2.6-b: la propina real está **fuera** del arqueo; la reserva no toca caja; la comisión es informativa. Sin asiento por diferencia de caja |

**Cómo se arma el asiento (motor único, igual que §21).** La factura del reparto se emite al
**crear** (prepago) o al **entregar** (COD) con `createInvoice` y el motor de asientos de siempre:

```
Factura del reparto (FVE directa POS; moneda local):
Dr CxC                                      total (Bs)
  Cr Ventas (SALES_REVENUE)                 neto ítems + envío (Bs)
  Cr IVA Débito Fiscal (TAX_OUTPUT)         IVA (Bs)
[si mueve stock]
  Dr COGS / Cr Inventario                   costo promedio (Bs)
```

- El **envío** facturado es `deliveryFee` = **tarifa de la zona + `distanceSurcharge`** (si la
  tarifa por distancia está encendida) y se factura con la **línea de servicio de envío**; su IVA
  es el del **artículo de envío** (incluido, excluido o exento), como en 2.6.
- La **propina real** no tiene línea en el asiento (no es ingreso, no es base de IVA, no es CxC):
  solo cambia `courierTipStatus`/`courierTipPaidAt` en el reparto.
- La **reserva de stock COD** no tiene línea en el asiento: solo mueve `stockCommitted`/`stockAvailable`
  y la tabla `PosDeliveryStockReservation`; la factura del entregar mueve el kárdex/COGS.
- La **comisión de la app** no tiene línea: es un dato de gestión (`commissionAmount`).

**Ejemplo 1 — COD de 110,00 con propina real de 5,00.** 1 × `CAFE` (100,00) + envío Centro (10,00),
ambos con IVA 13 % incluido: factura `subtotal 95,70`, `tax 14,30`, `total 110,00`.
`courierTipReal = true`, `courierTipAmount = 5,00`; el reparto nace `PENDING` (COD, sin asiento al
crear). Al **entregar**:

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **110,00** | Ventas **95,70**; IVA **14,30** |
| **COGS** (costo supuesto del `CAFE`) | COGS (costo) | Inventario (costo) |
| **Cobro** (efectivo/tarjeta/QR del total) | Caja/Banco **110,00** (según medio) | CxC **110,00** |
| **Propina real al repartidor** (5,00 en efectivo directo) | — | **Sin asiento**; `courierTipStatus = PAID`, `courierTipPaidAt`; el cliente paga 110 al POS + 5 al repartidor |

- El **arqueo** solo ve **110,00**; la propina real de 5,00 **no** entra a caja, ni a `payments`, ni
  a la factura. En el reporte: `courierTips = 5,00`, `courierTipsPaid = 5,00`,
  `courierTipsPending = 0,00`.
- Si antes de entregar se marca **No entregado** (o se **cancela**): la propina `PENDING` pasa a
  `VOID`; no hay asiento ni cobro (COD), la reserva (si estaba activa) se libera.

**Ejemplo 2 — tarifa por distancia sobre el mismo carrito.** `distanceFeeEnabled = true`,
`distanceBaseKm = 5`, `distanceFeePerKm = 2,00`, zona Centro 10,00; **8 km** → recargo
`(8 − 5) × 2,00 = 6,00`; `deliveryFee = 16,00`; total **116,00**; con IVA 13 % incluido:
`subtotal 100,92`, `tax 15,08`. Al entregar el COD:

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **116,00** | Ventas **100,92**; IVA **15,08** |
| **COGS** | COGS (costo) | Inventario (costo) |
| **Cobro** | Caja/Banco **116,00** | CxC **116,00** |

- El **envío** (16,00) es **ingreso por servicio** dentro de la misma línea `isDeliveryFee`; no hay
  cuenta ni asiento aparte para la distancia. `distanceSurcharge = 6,00` queda en el reparto.
- Si al entregar el re-precio cambia el envío (p. ej. `distanceFeePerKm` a 3,00 → envío 19,00,
  total 119,00: `subtotal 103,53`, `tax 15,47`), la factura y el asiento salen por **119,00** y los
  pagos deben sumar 119,00 (si no → `Los pagos deben sumar el total de la venta (Bs 119.00).`).

**Ejemplo 3 — reserva de stock COD (2 × `CAFE`; costo supuesto 60,00 cada uno).**

1. **Crear** un COD por 2 × `CAFE` con `reserveStockOnCod = true`: reserva `ACTIVE` por 2, el
   `stockAvailable` baja 2 y el físico sigue en 5. **No hay asiento** (no hay factura todavía).
2. **Entregar:** se libera el compromiso y la reserva queda `CONSUMED`; la factura (110,00) mueve el kardex:
   `stockPhysical` baja a 3 y el asiento es el del **Ejemplo 1** (Dr CxC 110,00 / Cr Ventas 95,70 +
   IVA 14,30; **Dr COGS 120,00 / Cr Inventario 120,00** por 2 × 60,00). La reserva **no** genera un
   segundo asiento ni un «inventario reservado».
3. **Alternativa — anular / no entregar** antes de entregar: reserva `RELEASED`; `stockAvailable`
   vuelve a 5; **no hay asiento** (no hubo factura).
4. **Prepago** por 2 × `CAFE`: al crear se factura y se descuenta el físico (sin reserva); el
   asiento es el de la factura; si se anula, la reversa devuelve el stock (como en 2.6).

**Ejemplo 4 — canal APP con comisión informativa.** `externalChannelsEnabled = true`,
`appCommissionPct = 10,00`; reparto `channel = APP`, `externalApp = "PedidosYa"`,
`externalOrderRef = "PY-7781"`, carrito 100,00 + envío 10,00 = **110,00** (`subtotal 95,70`, `tax
14,30`). `commissionAmount = round2((95,70 + 14,30) × 10 / 100) =` **11,00**.

| Asiento | Débito | Crédito |
|---|---|---|
| **Venta** — Dr CxC / Cr Ventas + Cr IVA | CxC **110,00** | Ventas **95,70**; IVA **14,30** |
| **Comisión de la app (11,00, informativa)** | — | **Sin asiento**: no integra total, pagos, factura, asiento ni arqueo; `byChannel` y `commissionAmount` en el reporte |

- La factura del reparto APP es la **misma FVE directa POS** en moneda local; la comisión **no** se
  suma a `salesTotal` ni se contabiliza como gasto. Al entregar se conserva el snapshot de la
  comisión.

**Lo que no cambia**

- **Cuentas, `EntryType`, mapeos y migración contable:** nada nuevo; las cuentas son las de la
  venta POS de 2.6 (CxC, Ventas, IVA, COGS, Inventario, Caja/Banco). **No** hay cuenta de «propina
  al repartidor», de «inventario reservado», de «comisión de app» ni de «recargo por distancia».
- **IVA/IT y libros:** el único impuesto de la factura es el de los ítems y el del **artículo de
  envío**; la propina real y la comisión **no** son base de IVA; la distancia forma parte del
  envío (mismo indicador del artículo de envío).
- **Caja y arqueo:** la propina real está **fuera** del arqueo; la reserva no toca caja; la
  comisión es informativa; el cierre/arqueo no genera asiento (tampoco por diferencia de caja).
- **Ventas (módulo):** la factura del reparto sigue siendo la `SaleInvoice` POS normal con la línea
  de envío; el reparto no genera `SalesOrder`/`DeliveryOrder`.
- **Anulación/NC:** la anulación de la factura (prepago o anulación del reparto) y la NC siguen sus
  motores; si la reserva estaba activa y el reparto se anula/no entrega, se libera (sin asiento).

**Límites declarados (2.6-b)**

- **Propina real:** solo efectivo directo al repartidor; no contabiliza ni toca caja/factura/IVA;
  `PAID` no se revierte; `PENDING` → `VOID`.
- **Reserva de stock COD:** opcional y solo COD; no es asiento ni documento ni toca caja; se
  refleja en `stockCommitted`/`stockAvailable`; prepago no reserva; sin doble reserva; si el físico
  no alcanza al entregar, la entrega falla y la reserva se restaura `ACTIVE`.
- **Tarifa por distancia:** opcional; la distancia la escribe el cajero (sin mapa/geolocalización);
  es parte del envío (ingreso por servicio con IVA); envío gratis ⇒ 0; el re-precio del COD usa la
  distancia guardada y la configuración vigente.
- **Canal APP / comisión:** registro manual sin integración automática; la comisión es informativa
  y no contabiliza; `externalChannelsEnabled = false` no admite `APP`.
- **Defaults apagados:** con los interruptores en `false` la contabilidad es la de 2.6; los campos
  nuevos de la API son aditivos. Sin cuentas ni `EntryType` nuevos.

> Operación: [cap. 13 §5.19 — Delivery avanzado](../user-manual/13-pos.md) y
> [cap. 13 §5.15 — Delivery](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2).
> Parametrización y ejemplos: [guía de delivery](guia-delivery-pos.md) §21–§27.
> Caja y arqueo: [cap. 10 §5.12](../user-manual/10-tesoreria.md).
> Ventas: [cap. 06 §7.1](../user-manual/06-ventas.md) y [§10](../user-manual/06-ventas.md).
> Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → delivery avanzado»).

---

## ✅ Validaciones y Reglas

### **Reglas de Anulación (reversa) — T149:**
```
1. Un asiento contabilizado NUNCA se edita ni se borra: se anula con un ASIENTO
   ESPEJO (sourceDocumentType = 'REVERSAL', debe/haber intercambiados en todas las
   expresiones) y el original pasa a CANCELLED, ligado por reversalJournalEntryId
   (único en BD → imposible reversar dos veces).

2. Si el asiento YA estaba reversado, la anulación FALLA (409): no se devuelve un
   "no hice nada" silencioso.

3. La reversa se valida con _assertBalanced antes de persistir y copia moneda y
   tipo de cambio DEL ORIGINAL (reversar con la tasa de hoy inventaría una
   diferencia de cambio).

4. FECHA DE CONTABILIZACIÓN: por defecto el «hoy» del tenant y elegible por el
   usuario (POST /<doc>/:id/cancel con { postingDate: 'YYYY-MM-DD' }). Decide el
   período de la reversa: si cae en un período CERRADO o BLOQUEADO, o fuera de la
   gestión, responde 409 pidiendo REABRIR el período o elegir otra fecha.

5. La anulación es ATÓMICA: el período se resuelve dentro de la transacción, así
   que un 409 no anula el documento, no revierte stock y no toca el asiento
   original. Reabierto el período, se registran el documento Y el asiento.

6. SALDOS E INFORMES: un asiento cuenta si está POSTED y NO es REVERSAL
   (common/journal-entry-scope.ts). El par revertido se excluye completo: para
   saldos, mayor, informes fiscales y cierres, el documento anulado no existió.

7. PROPINA DE LA VENTA POS (Incremento 2.3): el asiento de la factura con
   propina tiene dos líneas más (Dr Caja/Banco / Cr Ingresos por Ventas).
   La anulación revierte el asiento COMPLETO (asiento espejo con todas las líneas,
   propina incluida) y los cobros aplicados; la propina en efectivo deja de contar
   en el arqueo. La NOTA DE CRÉDITO (parcial o total) NO revierte la propina:
   acredita venta/IVA/CxC sin tocar las líneas de propina.

8. DELIVERY DEL POS (Incremento 2.6): la anulación de la factura PREPAGO de un
   reparto (no entregado o cancelado antes de salir) usa la anulación de factura
   del POS con supervisor (pos:supervisor + sale-invoices:cancel) y revierte el
   asiento COMPLETO de la factura —ítems + línea de servicio de envío, ingreso,
   IVA, CxC, stock/kardex y COGS— y los cobros; la factura CANCELLED sale del
   arqueo. No es una NC. Un reparto COD no entregado o cancelado NO tiene
   asiento que revertir (no hubo factura, stock ni cobro). La propina al
   repartidor es informativa: no integra el asiento ni se revierte por asiento.

9. COBRO EN MONEDA EXTRANJERA (Incremento 2.7): la anulación de una factura
   cobrada en divisa revierte con los motores existentes la factura (venta,
   IVA, CxC, stock/kardex, COGS y lealtad) y el IncomingPayment base en Bs, y
   crea por cada PosPayment original una fila isRefund=true en MONEDA LOCAL
   (amount = baseAmount = baseAmount original) que es detalle de caja y no un
   asiento. El efectivo en divisa recibido PERMANECE en caja: el esperado en
   divisa queda igual, el esperado local baja por el base reembolsado y el
   valor total neto vuelve al de la apertura. No se reembolsa en divisa ni se
   revalúa la caja. La NC sigue su motor normal (acredita y genera abono) y el
   reembolso en efectivo del abono es el movimiento REFUND local existente
   (ADVANCE_REFUND: Dr Anticipo de clientes / Cr Caja), sin segundo asiento.
```

### **Reglas de Balance:**
```
1. Todo asiento debe estar balanceado:
   Suma(Débitos) = Suma(Créditos) ± 0.001 (tolerancia redondeo)

2. Si no está balanceado, NO se permite guardar el documento

3. El error debe mostrar:
   - Tipo de documento
   - ID y código del documento
   - Total del documento
   - Diferencia encontrada
   - Resumen de líneas del asiento
```

### **Reglas de Determinación de Cuentas:**
```
1. Cuentas de ITEMS (inventario, COGS, etc.):
   Jerarquía: ItemWarehouseAccount → Item → ItemGroup → Warehouse
   NUNCA usan AccountMapping (según nivel configurado)

2. Cuentas de PARTNER (CxC, CxP):
   Jerarquía: Partner → AccountMapping (fallback)

3. Cuentas de IMPUESTOS (IVA):
   Jerarquía: TaxIndicator → AccountMapping (fallback)

4. Cuentas BANCARIAS:
   Jerarquía: BankAccount.accountId → AccountMapping (fallback)

5. CAJA DE LOS MOVIMIENTOS DEL POS:
   Mapeo `CASH` de `INCOMING_PAYMENT` (el mismo del efectivo cobrado en el POS);
   la contrapartida es la cuenta elegida en el movimiento (validada: activa,
   de detalle, de la empresa y que acepte asiento automático). El asiento usa
   `sourceDocumentType = POS_CASH_MOVEMENT`. Es UNA sola cuenta de Caja por
   empresa (el mapeo no distingue terminal ni caja física); el modal de
   movimiento la muestra resuelta (`GET /pos/config.cashAccount`) y el cajero
   no la elige: solo elige la contrapartida.

6. REEMBOLSO DE ABONO EN EFECTIVO DEL POS (REFUND):
   NO tiene asiento propio: el asiento es el del reembolso del abono
   (`ADVANCE_REFUND`: Dr Anticipo de clientes / Cr Caja o Banco). El movimiento
   de caja solo enlaza ese asiento (`journalEntryId`). Si la contabilidad está
   inactiva, el movimiento afecta el arqueo con `journalEntryId = null`.

7. DIFERENCIA DE CAMBIO DE COMPRAS (T1204):
   `PURCHASE_INVOICE`/`PURCHASE_RECEIPT` → `EXCHANGE_GAIN`/`EXCHANGE_LOSS`
   (mapping del signo; defaults 4.2.1.01.007 / 6.2.1.01.009; la migración
   T1204 los crea) → claves legacy de Ajustes (`exchangeRateGainAccountId` /
   `exchangeRateLossAccountId`) → `EXCHANGE_DIFFERENCE` del documento → cuenta
   de cambio del ARTÍCULO (`exchangeDiffAccountId`, por línea) → 400 del
   documento. Un error de una cuenta que sí existe no se tapa con la del
   artículo. La línea de FX lleva importe documental 0 y solo base local.

8. APERTURA Y CIERRE (T1213 E1/E2):
   `OPENING_BALANCE`/`YEAR_CLOSING` → AccountMapping activo (cuenta EQUITY
   validada: existe en el tenant, activa, no bloqueada, de detalle, EQUITY) →
   si no hay fila activa, fallback legado por código (`3.1.4.01.001`,
  `3.1.3.02.001`/`002`) → 400 accionable que nombra fila, legado y
   «Configuración → Mapeos contables». Un mapeo activo inválido NO cae al
   legado. La apertura con pérdida sin `ACCUMULATED_LOSS` cae a
   `RETAINED_EARNINGS` debitada; resultado 0 no exige cuenta de resultado.

9. CUENTAS DE MAESTROS Y ASIENTOS (T1214 E3/E9):
   Una sola regla (`account-usage-validation.util.ts`): la cuenta existe en el
   tenant, es de detalle, está activa, no bloqueada y (si el uso declara
   `expectedTypes`) tiene la naturaleza esperada. Se aplica al guardar
   categorías de activo (`ASSET`/`ASSET`/`EXPENSE|COST`; baja
   `INCOME`/`EXPENSE|COST`), cuentas bancarias (`ASSET|LIABILITY`), tipos de
   retención (`LIABILITY`/`ASSET`) y `contraAccountId` del alta (cualquier
   cuenta imputable); y a las líneas y contra-cuentas de
   `persistManualJournalEntry` (también DRAFT) y `POST/PATCH /journal-entries`
   (sin exigir naturaleza). No valida moneda ni `requiresPartner`.
```

### **Dimensiones y proyecto en el asiento automático (2026-12-19):**
```
1. dimension1..5 SOLO en cuentas de resultado (INCOME / COST / EXPENSE):
   el motor limpia las analíticas en activo, pasivo, IVA y demás cuentas.
2. projectId / projectCode en TODAS las líneas del asiento (también activo/pasivo/IVA).
3. Los valores los completan las reglas de Configuración de Dimensiones → Automatización
   (POS_SALE, SALE_INVOICE, PURCHASE_INVOICE) al crear/confirmar el documento;
   lo capturado o rellenado antes por «Relleno automático» prevalece (no se pisa).
4. La factura de compra y la NC de venta mapean projectCode y dimension1..5 al mayor
   (desde 2026-12-19); antes la compra contabilizaba sin dims ni proyecto y la NC no
   mapeaba esos campos. En una compra de artículo inventariable la línea va a INVENTARIO
   (activo) y las dimensiones se sanitizan: al asiento solo viaja el proyecto; las dims se
   ven en el asiento en compras de servicio/gasto (cuentas de resultado).
5. El reparto por norma (DistributionRule) es otra pieza: expande la línea en N centros
   y solo aplica a patas de resultados.
6. RECEPCIÓN (T1204, 2026-12-20): el asiento lleva el projectId de la cabecera en TODAS las
   líneas (el motor lo hereda y resuelve el código) y projectCode/dimension1..5 de la LÍNEA
   de recepción; las dims se sanean en inventario/GRIR/ALLOCATION y sobreviven en resultado.
   Antes el asiento de la recepción salía sin proyecto ni dims.
7. PRECIO DE ENTREGA (T1204): projectId de cabecera heredado a TODAS las líneas + projectCode
   resuelto del maestro (Project.code); el crédito al gasto lleva las dims del gasto trazado
   (PurchaseInvoiceItem), el Dr a COGS las de la línea de recepción (PurchaseReceiptItem) y el
   Dr a INVENTORY conserva el proyecto sin dims. Antes el PDE perdía proyecto y dims.
8. La automatización de reglas sigue siendo solo de POS_SALE, SALE_INVOICE y PURCHASE_INVOICE:
   recepción y PDE NO se autodimensionan por reglas; heredan/copian lo que ya traen la OC/FRC/
   recepción o el gasto trazado (y lo capturado en el PDE). Ver guia-dimensiones-automaticas §9.6.
```

### **Reglas de Referencia:**
```
Cada línea de asiento DEBE incluir:
- sourceTransactionType: Tipo de documento
- sourceTransactionId: ID del documento
- sourceTransactionLineId: ID de línea (si aplica)
```

---

## 📊 Resumen de Documentos y sus Asientos

| Documento | ¿Genera Asiento? | Asiento Principal | Cuentas Involucradas |
|-----------|-----------------|------------------|---------------------|
| **Sale Invoice** | ✅ Sí | CxC ↔ Ingresos + IVA | CxC, Ingresos, IVA, COGS, Inventario |
| **Sales Credit Note** | ✅ Sí | Ingreso reversa ↔ CxC | Ingreso crédito, IVA, CxC |
| **Delivery Order** | ✅ Sí* | COGS ↔ Inventario | COGS, Inventario |
| **Sales Return** | ✅ Sí | Ingreso/Inv reversa ↔ CxC | Ingreso retorno, IVA, Inventario, COGS, CxC |
| **Purchase Receipt** | ✅ Sí | Inventario ↔ GRIR (o **ALLOCATION** si nace de FRC; + FX si la tasa cambia) | Inventario, GRIR / Mercaderías en Tránsito, `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (T1204) |
| **Purchase Invoice** | ✅ Sí | GRIR/Gastos ↔ CxP + IVA; desde recepción: **GRIR por costo recibido + `PRICE_VARIANCE` + FX** (T1204) | GRIR/Gastos, IVA, CxP, `PRICE_VARIANCE`, `EXCHANGE_GAIN`/`EXCHANGE_LOSS` |
| **Purchase Credit Note** | ✅ Sí | CxP ↔ Inventario reversa + IVA | CxP, Inventario, IVA |
| **Purchase Receipt desde FRC** (flujo A, T1204) | ✅ Sí | Inventario ↔ ALLOCATION (a tasa histórica de la FRC; diferencia → FX) | Inventario, Mercaderías en Tránsito, `EXCHANGE_GAIN`/`EXCHANGE_LOSS` |
| **Purchase Invoice = FRC desde recepción** (flujo B, T1204) | ✅ Sí | GRIR (costo recibido) + IVA + `PRICE_VARIANCE` + FX / CxP | GRIR, IVA, CxP M/N o M/E, `PRICE_VARIANCE`, `EXCHANGE_GAIN`/`EXCHANGE_LOSS` |
| **Precio de Entrega (LANDED_COST / PDE)** | ✅ Sí (al aplicar); ❌ en borrador | Dr Inventario + Dr COGS / Cr cuenta de gasto (reparto por mayor residuo; proyecto y dims). **Asiento visible en el PDE desde T1208** (`accountingEntries` + panel «Asiento contable»; ver §7.b T1208 y la comparación con SAP B1). **T1209:** origen **FCP directa** (además de recepción), **asiento preliminar estándar** `POST /journal-entries/preview` (`simulated` en DRAFT, `posted` en APPLIED/CANCELLED → reversa real) y **2 vs 3 líneas** = partición Inventario/COGS (NIC 2; ver §7.b T1209). **T1210 (F3.3):** la misma partición se hace **por lote/serie** cuando hay traza (`trackingAllocations`; `StockBatch.avgCost`/`SerialNumber.purchaseCost`; Dr Inventario + Dr COGS con las mismas cuentas y ejes); fallback al reparto agregado; cancel/D8 por allocation; explicación ampliada 3 vs 2 líneas y SAP B1 en **§7.c** | Inventario, COGS, cuenta de gasto del proyecto, proyecto/dimensiones. El **almacén transitorio** es operativo (almacén de la línea), no una cuenta |
| **PDE estimado (T1216/T1217)** | ✅ Sí, al **confirmar la recepción** (misma transacción del stock y del asiento de recepción) **o** al **`apply-estimate`** de un DRAFT (recepción o FCP directa); ❌ en recepción sin `estimatedCosts` y sin `apply-estimate` | **Dr Inventario + Dr COGS / Cr cuenta de provisión** (`LandedCostType.accrualAccountId`, LIABILITY) por el gasto estimado. `LandedCost` con `isEstimate=true`, `status=APPLIED`; se crea desde `PurchaseReceiptEstimatedCost` (captura en la FRC) o por `POST /landed-costs/:id/apply-estimate`. **PDE final** (`isEstimate=false`, `estimateId`): en **modo estándar** (ningún tipo con `varianceAccountId`) **anula primero el estimado** (misma tx; motivo `Reemplazado por el PDE final <CODE>`) y luego aplica el real **Dr Inventario + Dr COGS / Cr clearing o cuenta de gasto** → provisión 0, clearing 0, Inventario/COGS reales; en **modo variación** (todos los tipos con `varianceAccountId`) el estimado queda **`SETTLED`**, el inventario/COGS queda al estimado y un **asiento único** regulariza **Dr Provisión + Dr/Cr Variación P&L / Cr cuentas reales** (**§7.j.2**). **Anular el final en modo variación** revierte su asiento y devuelve el estimado a `APPLIED`; **anular un estimado `SETTLED` → 400**. **Anular el estimado `APPLIED`** (`POST /landed-costs/:id/cancel`, motivo): Dr Provisión / Cr Inventario-COGS (reversa + D8). **Sin IVA estimado**; F4 excluye `isEstimate=true` (también `SETTLED`) y publica `varianceTotal` | Inventario, COGS, **Provisión de costos estimados** (`accrualAccountId`), **Variación P&L** (`varianceAccountId`), clearing o cuenta de gasto (FCP real). Ver **§7.i–§7.j** |
| **Stock Transfer** | ✅ Sí | Inv. destino ↔ Inv. origen | Inventario (x2) |
| **Stock Adjustment** | ✅ Sí | Inventario ↔ Compensación | Inventario, Compensación |
| **Apertura de saldos y cierre de ejercicio** (`OPENING_BALANCE` / `YEAR_CLOSING`) | ✅ Sí (apertura de inventario; apertura y cierre de ejercicio) | **E1:** Dr Inventario / Cr `OPENING_BALANCE / INVENTORY_OPENING`; **apertura E2:** resultado a `OPENING_BALANCE / RETAINED_EARNINGS` (Cr) o `ACCUMULATED_LOSS` (Dr; fallback a `RETAINED_EARNINGS`); **cierre E2:** `YEAR_CLOSING / RETAINED_EARNINGS` (Cr) o `ACCUMULATED_LOSS` (Dr) | Cuentas del mayor + **5 filas de mapeo** (o legado `3.1.4.01.001`, `3.1.3.02.001/002`); **T1213 §7.f** |
| **Incoming Payment** | ✅ Sí | Banco ↔ CxC | Banco, CxC |
| **Outgoing Payment** | ✅ Sí | CxP ↔ Banco | CxP, Banco |
| **POS Cash Movement** (Ingreso/Egreso/Retiro/Entrega de turno) | ✅ Sí, solo con contabilidad activa | Caja ↔ Contrapartida: Ingreso Dr Caja / Cr contrapartida; Egreso, Retiro y Entrega Dr contrapartida / Cr Caja | Caja (mapeo `INCOMING_PAYMENT / CASH`), cuenta de contrapartida |
| **POS Cash Movement — Reembolso de abono** (`REFUND`) | ❌ **No genera asiento propio** | Enlaza el asiento `ADVANCE_REFUND` del reembolso: Dr Anticipo de clientes / Cr Caja (o Banco si es transferencia) | Anticipo de clientes, Caja/Banco; afecta el arqueo aunque la contabilidad esté inactiva |
| **POS — venta con pago parcial y crédito (fiado)** (1.3-a) | ✅ Sí (la venta); el crédito **no** genera asiento | La venta es una **Sale Invoice** normal (§1): Dr CxC (total) / Cr Ventas + IVA; los pagos parciales son **Incoming Payment** (§10): Dr Caja/Banco / Cr CxC; el **crédito no genera cobro ni asiento** (queda en CxC y la factura OPEN con saldo) | CxC, Ventas, IVA, Caja/Banco |
| **POS — cobro QR** (1.3-a) | ✅ Sí | **Incoming Payment** con `PaymentMethod.QR`: Dr Banco (mapeo `INCOMING_PAYMENT / BANK`) / Cr CxC; la cuenta es la de Banco, no hay cuenta QR propia | Banco, CxC |
| **POS — descuento manual de línea y descuento sobre el tope** (1.3-b) | ✅ Sí (la venta), con el total ya descontado | La venta es una **Sale Invoice** normal (§1) por el total descontado; el descuento de línea (manual o automático) reduce la base y el IVA se calcula sobre el neto (modo línea, sin `SALES_DISCOUNT`); la **autorización** (`discounts:authorize`) **no cambia el asiento**: solo deja traza en `AuditLog` (`discountOverrides`) | CxC, Ventas, IVA; (COGS/Inventario si es FVE directa) |
| **POS — precio manual autorizado** (1.3-b) | ✅ Sí (la venta), con el **precio autorizado** | La venta es una **Sale Invoice** normal (§1) por el **total autorizado** (Dr CxC / Cr Ventas + IVA); el **COGS y el kardex** de la FVE directa siguen al **costo promedio** (la cantidad no cambia); la traza `precioOrigen → precioAplicado`, motivo y autorizador queda en `AuditLog` (`priceOverrides`), **sin columnas nuevas** | CxC, Ventas, IVA, COGS, Inventario |
| **POS — alta rápida de cliente** (`POST /pos/customers`) (1.3-b) | ❌ **No genera asiento** | Crea un `Partner` (tipo cliente) con cuentas CxC/anticipo por defecto, condición Contado e indicador de impuesto por defecto; no hay asiento ni documento comercial nuevos | — (solo maestro de socios; `AuditLog` `CREATE`/`Partner`) |
| **POS — terminal con almacén/serie/formato** (1.4) | ❌ **No genera asiento propio**: la venta es la Sale Invoice normal (§1) | La configuración solo decide el **almacén del kardex**, la **numeración de la serie configurada** (`SALE_INVOICE`; la venta menor conserva `POS-`) y el **formato del PDF**; no cambia la sucursal del documento, las cuentas ni el IVA | — (configuración del terminal; los documentos históricos no se tocan) |
| **POS — Reporte de caja con filtros** (1.4) | ❌ **No genera asiento** | Consulta de lectura (Sucursal, Terminal, Cajero, Estado de sesión, Producto, etc.); mismas fórmulas y exclusiones; no es un estado de resultados ni reemplaza a los libros | — (solo lectura) |
| **POS — habilitadores previos a Fase 2** (cuenta de Caja visible en el modal y excepciones solo por supervisor) | ❌ **No genera asiento nuevo ni cambia los existentes** | La **Caja** es `INCOMING_PAYMENT / CASH` (el modal la muestra resuelta; la contrapartida se elige ahí; una sola por empresa). La **autorización de excepciones** (crédito, descuento sobre el tope, precio manual) exige `pos:supervisor` + el permiso específico y solo deja traza en `AuditLog` | — (visibilidad/ayuda y autorización; sin cambio de cuentas, importes ni libros) |
| **POS — venta en espera** (2.1) | ❌ **No genera asiento** al aparcar, retomar ni descartar | Es un **borrador de carrito**: no crea factura, stock, caja, numeración ni asiento. La venta retomada se contabiliza recién al **completarla** con el flujo normal: **Sale Invoice** (§1) —o FRV— con las reglas de descuento, precio, crédito y QR de §13 y §14. El `AuditLog` de la venta en espera es trazabilidad; **sin vínculo** factura↔venta en espera | — (sin cuentas ni importes nuevos; la venta usa las de siempre) |
| **POS — pedido y cotización** (2.2) | ❌ **No** al crear el pedido o la cotización; ✅ **Sí** la factura al convertir a venta | Crear el **`SalesOrder`** o la **`SalesQuotation`** no genera asiento (igual que en Ventas): no crea factura, stock físico, caja ni serie de factura. La **cotización** mantiene `stockQuoted` (regla de Ventas). La **factura** que nace al convertir a venta en el POS (`POST /pos` con `orderId`) es la **Sale Invoice** normal (§1) —FVE directa o FRV— con el **asiento único de venta**; el pedido origen solo se enlaza (`orderId`/`orderItemId`) y actualiza su progreso | CxC, Ventas, IVA; (COGS/Inventario si es FVE directa) |
| **POS — propina en el cobro** (2.3) | ✅ **Sí**, como **dos líneas del asiento de la factura** (no hay asiento aparte) | La venta conserva su asiento normal (Dr CxC / Cr Ventas + IVA); por la propina se agrega **Dr cuenta de cobro del medio** —**Caja** (`CASH`) o **Banco** (`CARD`, `BANK_TRANSFER` o `QR`)— / **Cr Ingresos por Ventas** (`SALES_REVENUE`) por `tipAmount`, con descripción `Factura Venta <código> — Propina`. Débitos = créditos = `total + tipAmount`; **sin** CxC, IVA, ICE, IT ni COGS. **Anular** revierte todo (propina incluida); la **NC no** revierte la propina | Caja (`INCOMING_PAYMENT / CASH`), Banco (`INCOMING_PAYMENT / BANK`), Ventas (`SALES_REVENUE`) |
| **POS — delivery: factura del reparto** (2.6) | ✅ **Sí** la factura; ❌ **No** el reparto en sí ni la propina al repartidor | La factura del reparto es una **FVE directa** normal (`SaleInvoice`) con **ítems inventariables + línea de servicio de envío** (`isDeliveryFee = true`, precio = tarifa de la zona, cantidad 1, sin stock, con el indicador del artículo de envío): **envío = ingreso por servicio** con su IVA; asiento **Dr CxC / Cr Ventas + IVA** y **Dr COGS / Cr Inventario** de los ítems. **Prepago** = asiento (y cobro) **al crear**; **COD** = asiento (y cobro) **al entregar** (sin reserva de stock); **anulación prepago** = asiento espejo completo (ítems + envío, stock/COGS, cobros y lealtad); **COD no entregado/cancelado** = **sin asiento**; **propina al repartidor** = informativa, **sin asiento** ni arqueo. Sin cuentas, `EntryType`, mapeos ni migración contable nuevos | CxC, Ventas (`SALES_REVENUE`), IVA (`TAX_OUTPUT`), COGS, Inventario, Caja/Banco (las de siempre) |
| **POS — cobro en moneda extranjera y caja por moneda** (2.7) | ✅ **Sí** la venta y cada cobro (en **Bs**); ❌ **No** por la diferencia de caja ni por la valorización | La factura sigue en **moneda local** (`currency = local`, `exchangeRate = 1`): **Dr CxC / Cr Ventas + IVA** en Bs. Cada pago en divisa es un **`IncomingPayment` en base Bs** por `baseAmount` (**Dr Caja/Banco / Cr CxC**); el detalle en divisa (`PosPayment`: moneda, importe, tasa congelada, recibido, vuelto) **no** es asiento. **Movimientos en divisa** = asiento en Bs por `baseAmount`. **Anulación total** = reversa de factura + cobro en Bs y filas `isRefund` en **local** (la divisa permanece); **NC** = su asiento normal + abono, reembolso con `REFUND` local. **Sin revaluación de caja**, **sin asiento por diferencia de caja**, **sin cuentas ni `EntryType` nuevos** | CxC, Ventas (`SALES_REVENUE`), IVA (`TAX_OUTPUT`), Caja (`INCOMING_PAYMENT / CASH`), Banco (`INCOMING_PAYMENT / BANK`), contrapartida de movimientos (las de siempre) |
| **POS — facturación en moneda extranjera** (2.7-b) | ✅ **Sí** la factura en la divisa (asiento en **Bs (base)**) y cada cobro real; ❌ **No** el crédito ni el vuelto en USD; ✅ la NC y la reversa de la anulación; ✅ la revaluación de la CxC ME (asiento manual de Tesorería) | La factura es una **FVE directa** con `currency = divisa` y `exchangeRate = tasa`: importes e IVA en la **divisa**, columnas base en **Bs** (`*InBaseCurrency` por `buildDocumentHeaderData`). Asiento en **Bs**: **Dr CxC / Cr Ventas + Cr IVA** (base) y **Dr COGS / Cr Inventario** (costo en base). Cada pago real es un **`IncomingPayment` en la divisa** (`currency`, `exchangeRate`, `total` en divisa) con asiento **Dr Caja/Banco / Cr CxC** por `round(aplicado × tasa, 2)`; efectivo con vuelto en USD = detalle de caja. El **crédito** deja `balanceDue` USD y **CxC ME**, sin cobro ni asiento; el cupo se mide en Bs (`totalInBaseCurrency`). **Anulación total:** reversa en Bs + filas `isRefund` en la **divisa** (sin asiento); **NC:** motor de §2 en la divisa (Devolución + IVA / CxC o Anticipo de clientes) con abono en USD y `REFUND` en USD que enlaza `ADVANCE_REFUND`; **revaluación**: asiento manual `EXCHANGE_RATE_REVALUATION` contra `EXCHANGE_GAIN`/`EXCHANGE_LOSS`. Sin cuentas, `EntryType`, mapeos ni migración contable nuevos | CxC, Ventas (`SALES_REVENUE`), IVA (`TAX_OUTPUT`), COGS, Inventario, Caja (`INCOMING_PAYMENT / CASH`), Banco (`INCOMING_PAYMENT / BANK`), Devolución sobre Ventas (`SALES_CREDIT`), Anticipo de clientes (`ADVANCE_RECEIVABLE`), `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (mapeos existentes) |
| **POS — delivery avanzado** (2.6-b) | ✅ **Sí** la factura del reparto (la misma de 2.6: ítems + envío; la **tarifa por distancia** va dentro de `deliveryFee`); ❌ **No** la propina real, la reserva de stock COD ni la comisión de la app | La factura del reparto es la **FVE directa POS** normal (ítems inventariables + **línea de servicio de envío** `isDeliveryFee` con el IVA del artículo de envío): **Dr CxC / Cr Ventas + Cr IVA** y **Dr COGS / Cr Inventario**; **prepago** al crear, **COD** al entregar; la anulación prepago revierte el asiento; COD no entregado/cancelado sin asiento. **Tarifa por distancia:** `distanceSurcharge = max(0, km − distanceBaseKm) × distanceFeePerKm` suma en `deliveryFee` (ingreso por servicio con su IVA; sin cuenta aparte). **Propina real:** sin asiento (efectivo directo al repartidor; `PENDING` → `PAID`/`VOID`; fuera de factura, IVA y arqueo). **Reserva de stock COD:** sin asiento (disponible; el físico/kardex y el COGS se mueven con la factura). **Canal APP / comisión:** sin asiento (comisión informativa; no integra total, pagos, factura ni arqueo; no suma a `salesTotal`). Sin cuentas, `EntryType`, mapeos ni migración contable nuevos | CxC, Ventas (`SALES_REVENUE`), IVA (`TAX_OUTPUT`), COGS, Inventario, Caja (`INCOMING_PAYMENT / CASH`), Banco (`INCOMING_PAYMENT / BANK`); ninguna cuenta nueva |
| **POS — contingencia offline** (2.9) | ❌ **No** offline (cola local ni comprobante `CONT-…`); ✅ **Sí** al **sincronizar** la factura y su cobro; ❌ **No** por el descarte | **No hay asientos offline**: el comprobante de contingencia **no es documento fiscal**. Al sincronizar se emite la **FVE directa POS normal** (`SaleInvoice`, `isReserve = false`) a nombre del **cliente de contingencia**, en la **sesión destino**, por el mismo motor: **Dr CxC / Cr Ventas + Cr IVA** (y **Dr COGS / Cr Inventario** si hay inventariables); el **cobro único** es un **`IncomingPayment`** por el total (**Dr Caja** en efectivo o **Dr Banco** en tarjeta/transferencia / **Cr CxC**). **Aceptar el snapshot** con supervisor emite al precio/tasa declarados (`priceOverride`; sin asiento por la diferencia con el vigente); la **reasignación** asienta en la sesión destino; el **descarte** no genera asiento (solo `PosOfflineSale` `DISCARDED` + `POS_OFFLINE_DISCARD`). La **factura** se numera correlativa al sincronizar; el `CONT-…` es local y no consume serie. Sin cuentas, `EntryType` ni mapeos nuevos; sin anulación/NC offline | CxC, Ventas (`SALES_REVENUE`), IVA (`TAX_OUTPUT`), COGS, Inventario, Caja (`INCOMING_PAYMENT / CASH`), Banco (`INCOMING_PAYMENT / BANK`) (las de siempre) |
| **POS — lealtad, cupones y regalos** (2.5) | ✅ **Sí** la venta (asiento neto); ❌ **No** la acumulación | **Cupón y puntos = descuento comercial**: la factura se contabiliza por la **base neta descontada** (Dr CxC por el total ya descontado / Cr Ventas + Cr IVA de esa base), **sin** cuenta de descuento, `EntryType` ni mapeo nuevos. **Regalo = línea a precio 0** que mueve **stock/kardex al costo promedio** y su costo va a **COGS/gasto** (Dr COGS / Cr Inventario), sin ingreso. **Acumulación, vencimiento y reversión de puntos**: solo movimientos (`PosLoyaltyMovement`), **sin asiento**. **Anular/NC** revierten el asiento/stock del motor (regalos incluidos); cupón y puntos se revierten en sus movimientos (NC parcial proporcional; cupón se libera con `ratio = 1`). Sin cuentas, `EntryType` ni migración contable nueva | CxC, Ventas (`SALES_REVENUE`), IVA (`TAX_OUTPUT`), COGS, Inventario (las de siempre) |

\* *Delivery Order solo si no está facturado*

> **Movimientos de caja del POS:** no son ventas ni compras; **no generan IVA** ni entran a los
> libros de compras/ventas. El **cierre/arqueo** (Corte X / Cierre Z) **no genera asiento**. Con
> contabilidad inactiva no hay asiento (el movimiento solo afecta el arqueo). El **Reembolso de
> abono** (`REFUND`) **no genera un segundo asiento**: enlaza el asiento del reembolso del abono
> (`ADVANCE_REFUND`) y **baja el esperado**; **no se anula desde caja**. Ver §12 y
> [cap. 13 §4](../user-manual/13-pos.md#4-movimientos-de-caja).
>
> **NC parcial desde el POS:** no agrega una fila nueva a esta tabla: es una **Sales Credit Note**
> (§2) con el mismo asiento; el POS no genera un asiento propio de post-venta. En FVE directa
> revierte stock (kardex) de las líneas inventariables **con `restock` marcado**; con
> **`restock=false`** acredita igual sin mover inventario/kardex; en FRV no mueve stock (la
> devolución física va por Ventas → Devoluciones, §4). Ver §2 y
> [cap. 13 §7](../user-manual/13-pos.md#7-facturas-y-reservas-ver-imprimir-repetir-anular-y-nc).
>
> **Crédito, pago parcial y QR del POS (1.3-a):** la venta a crédito **no agrega un asiento
> nuevo**: es la Sale Invoice normal (§1) por el total, y lo que queda a crédito es el saldo de
> CxC. Los pagos reales (incluido **QR**) son Incoming Payment (§10) con su asiento Dr Caja/Banco
> / Cr CxC; el **QR usa el mapeo de Banco** (`INCOMING_PAYMENT / BANK`). El **override** de
> crédito (`credit:override` + motivo) deja `AuditLog` `CREDIT_OVERRIDE` y **no cambia el
> asiento**. El IVA y los libros no cambian por el método. Ver §13 y
> [cap. 13 §5](../user-manual/13-pos.md#5-vender).
>
> **Descuento manual y precio manual del POS (1.3-b):** no agregan un asiento nuevo ni una cuenta
> nueva. El **descuento manual de línea** reduce la base y el IVA se calcula sobre el neto; el
> **precio manual autorizado** es el precio de la línea y de ahí salen subtotal, IVA, total y
> asiento de venta; el kardex/COGS de la FVE directa sigue al costo promedio. La **autorización**
> del supervisor (descuento sobre el tope, precio manual o
> excepción de crédito) **no cambia el asiento**: la traza (precio original → autorizado, `%`
> manual, tope, motivo y autorizador) queda en `AuditLog`; no hay columnas nuevas en la factura.
> El **alta rápida de cliente** crea un socio con cuentas por defecto y no genera asiento. Ver §14
> y [cap. 13 §5](../user-manual/13-pos.md#5-vender).
>
> **Terminal con almacén/serie/formato y Reporte de caja (1.4; cierre de Fase 1):** la
> configuración del terminal **no agrega un asiento ni cambia los libros**: solo el **almacén del
> kardex**, la **numeración de la serie configurada** y el **formato del PDF**; la **sucursal** del
> documento sigue siendo la del terminal y la **venta menor** conserva `POS-`. El **Reporte de
> caja** con sus filtros (Sucursal, Estado de sesión, Producto, etc.) **no genera asiento** ni
> cambia las fórmulas de ventas/esperado/desglose. Ver §15 y
> [cap. 13 §10](../user-manual/13-pos.md#10-reporte-de-caja).
>
> **Habilitadores previos a Fase 2 (Caja visible y excepciones solo por supervisor):** **no cambian
> los asientos**. La Caja del POS es `INCOMING_PAYMENT / CASH` (una sola por empresa; el modal de
> movimiento la muestra resuelta y la contrapartida se elige ahí; si falta el mapeo, el movimiento
> no se registra). La autorización de excepciones exige `pos:supervisor` + el permiso específico
> (`*:*` pasa); un vendedor con solo el permiso específico recibe 403. La autorización solo deja
> traza en `AuditLog` (`discountOverrides`, `priceOverrides`, `CREDIT_OVERRIDE`); no toca cuentas,
> importes ni libros. Ver §12, §14 y §15.
>
> **Venta en espera del POS (2.1):** **no genera asiento** al aparcar, retomar ni descartar; no
> toca stock, caja, numeración ni libros. La venta retomada se contabiliza con el flujo normal al
> completarla (Sale Invoice/FRV, §1; NC si aplica, §2); el `AuditLog` de la venta en espera (alta,
> retomada/descartada) es trazabilidad y **no hay vínculo** factura↔venta en espera. Ver §16 y
> [cap. 13 §5.10](../user-manual/13-pos.md#510-venta-en-espera-aparcar-retomar-y-descartar).
>
> **Pedido y cotización del POS (2.2):** **no generan asiento** al guardarse ni al convertirse en
> pedido: son documentos de Ventas (`SalesOrder`/`SalesQuotation`) sin asiento propio. La factura
> que nace al **convertir a venta** en el POS (`POST /pos` con `orderId`) sigue el **asiento único
> de venta** (§1: FVE directa o FRV) y enlaza el pedido (`orderId`/`orderItemId`) sin duplicarlo.
> La cotización mantiene `stockQuoted` (referencial, regla de Ventas). Ver §17 y
> [cap. 13 §5.11](../user-manual/13-pos.md#511-pedidos-y-cotizaciones-desde-el-pos).
>
> **Propina del POS (2.3):** no agrega un asiento ni una cuenta nuevos: agrega **dos líneas al
> asiento de la factura** —**Dr Caja/Banco** según `tipPaymentMethod` / **Cr Ingresos por
> Ventas** (`SALES_REVENUE`)— por `tipAmount`, con descripción `Factura Venta <código> —
> Propina`. La propina **no** es base de IVA, **no** toca CxC/ICE/IT/COGS ni el total de la factura,
> y el asiento **cuadra** (`total + tipAmount`). **Anular** revierte el asiento completo (propina
> incluida); la **NC no** revierte la propina. Ver §18 y
> [cap. 13 §5.12](../user-manual/13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2).
>
> **Lealtad, cupones y regalos del POS (2.5):** no agregan un asiento, una cuenta ni un
> `EntryType` nuevos. **Cupón y puntos** son **descuentos comerciales**: bajan ingreso e IVA y la
> factura se contabiliza por la **base neta descontada** (asiento de venta normal, sin cuenta de
> descuento). **Regalo** es una **línea a precio 0** que mueve **stock/kardex al costo promedio**
> y su costo va a **COGS/gasto** con el motor existente. La **acumulación no genera asiento**;
> **anular/NC** revierten la lealtad (la NC parcial, proporcional) y el cupón se libera con
> `ratio = 1`. La lealtad **no es caja** ni cobro. Ver §20 y
> [cap. 13 §5.14](../user-manual/13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2).
>
> **Delivery del POS (2.6):** no agrega un asiento, una cuenta ni un `EntryType` nuevos. El
> **envío** es **ingreso por servicio** con el **IVA del artículo de servicio de envío**
> configurado, dentro de la **misma factura** del reparto (una **FVE directa** normal con la línea
> `isDeliveryFee`); los **ítems** mueven stock/kardex y COGS como cualquier venta POS. **Prepago**
> se contabiliza **al crear** y **COD al entregar** (al crear solo hay estimación, sin reserva de
> stock); **COD no entregado o cancelado** no tiene asiento; la **anulación prepago** revierte todo
> con el flujo de anulación del POS (supervisor con `sale-invoices:cancel`); la **propina al
> repartidor** es informativa y **no tiene asiento** (no confundir con la propina del cajero de
> §18, que sí agrega dos líneas). Sin `SalesOrder`/`DeliveryOrder` del ERP. Ver §21 y
> [cap. 13 §5.15](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2).
>
> **Cobro en moneda extranjera y caja por moneda (2.7):** no agrega un asiento en divisa, una
> cuenta ni un `EntryType` nuevos. La **factura** sigue en moneda local y su asiento es el de
> siempre; cada **pago en divisa** es un **`IncomingPayment` en Bs por el equivalente base** (Dr
> Caja/Banco / Cr CxC) y el **detalle en divisa** (`PosPayment`) es de tesorería/POS. Los
> **movimientos en divisa** se asientan en **Bs** por `baseAmount`; la **anulación total** revierte
> factura y cobro en Bs y crea filas `isRefund` en local (la divisa permanece en caja); la **NC**
> reembolsa el abono con el `REFUND` local existente. La **valorización al arqueo es informativa**
> (no hay revaluación de caja) y **no hay asiento automático por diferencia de caja**. Ver §22 y
> [cap. 13 §5.16](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2).
>
> **Facturación en moneda extranjera (2.7-b):** no agrega cuentas, `EntryType`, mapeos ni
> migración contable nuevos. La factura se emite en la **divisa** (`currency = divisa`,
> `exchangeRate = tasa`) con las **columnas base en Bs**; el asiento queda en **Bs (base)** y
> cuadrado (**Dr CxC / Cr Ventas + IVA**; **Dr COGS / Cr Inventario** si es FVE directa). Cada cobro
> real es un `IncomingPayment` en la divisa (Dr Caja/Banco / Cr CxC por su equivalente base); el
> **crédito** no genera cobro ni asiento y deja la **CxC en moneda extranjera**, que se revalúa con
> el módulo existente (**`EXCHANGE_RATE_REVALUATION`** contra `EXCHANGE_GAIN`/`EXCHANGE_LOSS`). La
> **anulación total** revierte en Bs y crea filas `isRefund` en la **divisa** (sin asiento); la
> **NC** se emite en la divisa (motor de §2) y su abono se reembolsa con el `REFUND` en la divisa
> (enlaza `ADVANCE_REFUND`). **Sin revaluación de caja** ni asiento automático por diferencia de
> caja. Ver §24 y
> [cap. 13 §5.18](../user-manual/13-pos.md#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2).
>
> **Delivery avanzado (2.6-b):** no agrega asientos, cuentas, `EntryType`, mapeos ni migración
> contable nuevos. La **propina real al repartidor** (`courierTipReal`) **no contabiliza**: la cobra
> el repartidor en efectivo al entregar y no integra total, pagos, factura, IVA, asiento ni arqueo
> (`PENDING` → `PAID`/`VOID`). La **reserva de stock COD** (`reserveStockOnCod`) **no es un
> asiento**: es un compromiso de disponible que se consume al facturar o se libera al anular/no
> entregar; el stock físico, el kardex y el COGS se mueven con la factura del reparto (como en
> 2.6). La **comisión de la app** (`externalChannelsEnabled`/`appCommissionPct`) es **informativa**:
> no integra total, pagos, factura, asiento ni arqueo ni suma a `salesTotal`. La **tarifa por
> distancia** (`distanceFeeEnabled`) es parte del **envío** (`deliveryFee` = zona +
> `distanceSurcharge`): ingreso por servicio con el IVA del artículo de envío, dentro de la factura
> de 2.6, sin cuenta aparte. Sin cuentas ni `EntryType` nuevos; sin asiento por diferencia de caja.
> Ver §25 y
> [cap. 13 §5.19](../user-manual/13-pos.md#519-delivery-avanzado-incremento-26-b-de-fase-2).

---

## 🚨 Errores Comunes a Evitar

### **❌ ERROR 1: No separar recepción de factura**
```
Mal: Purchase Invoice afecta directamente inventario
Bien: Purchase Receipt → Inventario, Purchase Invoice → GRIR
```

### **❌ ERROR 2: No incluir dimensiones**
```
Mal: Asiento sin proyecto/sucursal (o la compra/NC sin dims ni proyecto, como antes de v1)
Bien: Cada línea hereda dimensiones del documento; dimension1..5 solo en cuentas de
      resultado y el proyecto en TODAS las líneas (el motor de Automatización las
      completa y el asiento de compra y de NC las mapea desde 2026-12-19)
```

### **❌ ERROR 3: No validar balance**
```
Mal: Permitir guardar asiento desbalanceado
Bien: Lanzar error con contexto completo antes de guardar
```

### **❌ ERROR 4: No incluir referencias**
```
Mal: Asiento sin sourceTransactionType/sourceTransactionId
Bien: Cada línea referencia al documento origen
```

### **❌ ERROR 5: Confundir crédito fiscal con débito fiscal en NC de compra**
```
Mal: NC de compra revierte el IVA contra IVA — Crédito Fiscal (como si
     redujera el crédito ya computado en la factura)
Bien: La NC de compra (ajuste POSTERIOR) ADICIONA al DÉBITO fiscal el 13%
     del importe de la NC (Ley 843, Art. 7 último párr.). La factura con
     descuento en la misma hoja usa el crédito NETO directo (Art. 8, inc.
     a). En ventas es el espejo: la NC/devolución de venta RESTA del
     impuesto (Dr IVA — Crédito Fiscal) por Art. 8, inc. b.
```

### **❌ ERROR 6: Tratar la propina como base de IVA o como cobro de la factura**
```
Mal: Sumar la propina al total de la factura, a la base de IVA o a CxC, o
     crearle un IncomingPayment / un asiento aparte.
Bien: La propina es un ingreso aparte del total fiscal: dos líneas más en el
      asiento de la factura (Dr Caja/Banco / Cr Ingresos por Ventas),
      sin IVA, sin CxC y sin tocar paidAmount/balanceDue. Los pagos de la venta
      siguen cubriendo exactamente el total de la factura. Anular la revierte;
      la NC no. Ver §18.
```

### **❌ ERROR 7: Tratar el canje de puntos como un cobro o el regalo como ingreso**
```
Mal: Crear un IncomingPayment o un movimiento de caja por el canje de puntos,
     contabilizar el cupón/puntos en una cuenta de descuento aparte, o
     facturar el regalo a precio de venta y reconocerle ingreso.
Bien: Cupón y puntos son descuentos comerciales: la factura se contabiliza por
      la base neta descontada (menor ingreso y menor IVA; sin cuenta ni
      EntryType nuevos). El regalo es una línea a precio 0: mueve stock/kardex
      al costo promedio y su costo va a COGS/gasto (Dr COGS / Cr Inventario),
      sin ingreso. La acumulación de puntos no genera asiento. El canje no es
      caja; anular/NC revierten la lealtad. Ver §20.
```

### **❌ ERROR 8: Contabilizar el reparto como documento propio, darle IVA fijo al envío o asentar la propina al repartidor**
```
Mal: Crear un asiento por el reparto (PosDelivery), un SalesOrder/DeliveryOrder
     o una cuenta de "envío"; calcular el IVA del envío a mano ignorando el
     indicador del artículo de servicio de envío; asentar la propina al
     repartidor (o meterla en el total/pagos/arqueo); o emitir asiento al crear
     un reparto COD (sin factura, stock ni cobro) o al cancelar/no entregar un
     COD.
Bien: el reparto no tiene asiento propio: su factura es una FVE directa normal
      con la línea de servicio de envío (isDeliveryFee), ingreso por servicio
      con el IVA del artículo configurado, y COGS/inventario de los ítems.
      Prepago = asiento al crear; COD = asiento al entregar (con el total
      recalculado); anulación prepago = asiento espejo completo; COD no
      entregado/cancelado = sin asiento; propina al repartidor = informativa,
      sin asiento ni arqueo (la propina del cajero, §18, es otra cosa). Sin
      cuentas ni EntryType nuevos. Ver §21.
```

### **❌ ERROR 9: Asentar en divisa, crear una cuenta en USD, revaluar la caja o registrar la diferencia de caja**
```
Mal: Crear un asiento en USD o una cuenta de "Caja USD"; usar la divisa como
     moneda de la factura (SaleInvoice.currency = USD); inventar una tasa de
     compra/venta; revaluar la caja o la CxC al cierre con la tasa del día;
     asentar la diferencia de caja (local o por moneda) o el vuelto en Bs como
     un gasto; o reembolsar en divisa la anulación/NC.
Bien: la factura, los totales, el IVA/IT y el asiento van en moneda local (Bs);
      cada pago en divisa es un IncomingPayment en Bs por su equivalente base
      (Dr Caja/Banco / Cr CxC) y el detalle en divisa (moneda, importe, tasa,
      recibido y vuelto) vive en PosPayment, que es tesorería/POS y no un
      asiento; los movimientos en divisa se asientan por baseAmount; la
      anulación total revierte en Bs y crea filas isRefund en local (la divisa
      permanece en caja); la NC reembolsa con el REFUND local; la valorización
      al arqueo es informativa (tasa del día) y no se contabiliza; la
      diferencia de caja no tiene asiento automático (si se contabiliza, es
      asiento manual). Sin cuentas ni EntryType nuevos. Ver §22.
```

### **❌ ERROR 10: Tratar el comprobante de contingencia como factura, asentar la venta offline o asentar el descarte**
```
Mal: Crear un asiento por la venta en la cola local o por el comprobante CONT-…;
     usar el CONT-… como numeración fiscal o consumir la serie de facturas al
     vender offline; emitir la factura en el navegador; asentar por el descarte
     (DISCARDED) o por la diferencia entre el precio del snapshot aceptado y el
     vigente; reasignar la venta reabriendo la sesión cerrada o asentando en
     ella; crear cuentas, EntryType o mapeos de "contingencia".
Bien: offline NO hay asiento ni factura: la venta en la cola y el comprobante
      CONT-… son un comprobante no fiscal. Al SINCRONIZAR se emite la FVE directa
      POS normal (mismo motor createInvoice) a nombre del cliente de contingencia,
      en la sesión destino, con su cobro IncomingPayment (Caja/Banco), stock/kardex
      y asiento; la fila PosOfflineSale SYNCED y el AuditLog POS_OFFLINE_SYNC
      nacen en la MISMA transacción. La factura se numera correlativa (sin huecos);
      el CONT-… es local. Aceptar el snapshot con supervisor emite al precio/tasa
      declarados (priceOverride), sin asiento por la diferencia; la reasignación
      asienta en la sesión destino; el descarte no genera asiento (solo
      POS_OFFLINE_DISCARD). Sin cuentas ni EntryType nuevos. Ver §23.
```

### **❌ ERROR 11: Creer que la factura en divisa no se asienta en Bs, revaluar la caja o reembolsar en Bs una factura en divisa**
```
Mal: emitir la factura en USD y no asentarla (o asentarla "en USD" con una cuenta en
     dólares); convertir el total a Bs antes de facturar (perder la divisa y la tasa
     congelada); asentar el vuelto en USD como gasto o la diferencia de caja;
     revaluar la caja o las CxC en Bs; reembolsar en bolivianos una factura en USD;
     crear cuentas, EntryType o mapeos de "moneda extranjera" o de "revaluación de caja".
Bien: la factura es una SaleInvoice POS normal con currency = divisa y exchangeRate = tasa,
      importes e IVA en la divisa y columnas base en Bs (buildDocumentHeaderData); el asiento
      se arma en Bs (base) con los motores existentes (Dr CxC / Cr Ventas + IVA; Dr COGS /
      Cr Inventario). Cada pago real es un IncomingPayment en la divisa con Dr Caja/Banco /
      Cr CxC por su equivalente base; el crédito no asienta cobro y deja la CxC en moneda
      extranjera, que se revalúa con el módulo existente (EXCHANGE_RATE_REVALUATION contra
      EXCHANGE_GAIN / EXCHANGE_LOSS). La anulación revierte en Bs y crea filas isRefund en la
      divisa; la NC se emite en la divisa y su abono se reembolsa con REFUND en la divisa.
      La valorización del efectivo en divisa al arqueo es informativa y no se contabiliza.
      Sin cuentas ni EntryType nuevos. Ver §24.
```

### **❌ ERROR 12: Asentar la propina real, la reserva de stock COD o la comisión de la app; o darle una cuenta propia a la distancia**
```
Mal: contabilizar la propina real al repartidor como gasto, ingreso, CxC o caja;
     crear una cuenta de "inventario reservado" o un asiento por la reserva de stock
     COD; registrar la comisión de la app como gasto o pasivo; crear una cuenta de
     "recargo por distancia"; asentar la propina real como pago o en el arqueo;
     sumar la comisión a salesTotal; crear cuentas, EntryType o mapeos de "delivery
     avanzado".
Bien: la factura del reparto sigue siendo la FVE directa POS de 2.6 (ítems + línea de
      servicio de envío con su IVA): Dr CxC / Cr Ventas + IVA y Dr COGS / Cr Inventario;
      prepago al crear, COD al entregar. La PROPINA REAL (courierTipReal) no se asienta:
      la cobra el repartidor en efectivo al entregar y queda fuera de total, pagos,
      factura, IVA, asiento y arqueo (PENDING -> PAID/VOID). La RESERVA DE STOCK COD
      (reserveStockOnCod) no es asiento: es un compromiso de disponible
      (PosDeliveryStockReservation ACTIVE -> CONSUMED/RELEASED); el stock físico, el
      kardex y el COGS se mueven con la factura. La COMISIÓN de la app
      (externalChannelsEnabled / appCommissionPct) es informativa: no integra total,
      pagos, factura, asiento ni arqueo ni suma a salesTotal. La TARIFA POR DISTANCIA
      (distanceFeeEnabled) es parte de deliveryFee: ingreso por servicio con el IVA del
      artículo de envío, sin cuenta aparte. Sin cuentas ni EntryType nuevos. Ver §25.
```

---

## 🎯 Checklist de Implementación

Para cada documento, verificar:

- [ ] Asiento se genera AL CONFIRMAR (no al guardar)
- [ ] Asiento está balanceado (Débitos = Créditos)
- [ ] Cada línea tiene descripción significativa
- [ ] Cada línea referencia al documento origen
- [ ] Cuentas se resuelven según jerarquía correcta
- [ ] Si hay error, mensaje es claro y accionable
- [ ] Asiento es reversible si se cancela el documento
- [ ] En una factura en divisa (2.7-b): el asiento queda en **Bs (base)** con la moneda y la tasa del documento; la **CxC ME** se revalúa con el módulo de Tesorería; la anulación, la NC y el reembolso son en la **divisa** (sin reembolso en Bs)
- [ ] En delivery avanzado (2.6-b): la **propina real**, la **reserva de stock COD** y la **comisión de la app** **no generan asiento**; la **tarifa por distancia** es parte de `deliveryFee` (ingreso por servicio con su IVA); sin cuentas ni `EntryType` nuevos
- [ ] En la **provisión estimada (T1216, §7.i)**: el tipo de gasto tiene `accrualAccountId` (LIABILITY, distinta de gasto y clearing); la recepción con `estimatedCosts` devenga un **PDE estimado** `APPLIED` con **Dr Inventario/COGS · Cr Provisión**; el **PDE final** lo anula (`estimateId`) y deja provisión 0, clearing 0 e Inventario/COGS al costo real (sea mayor o menor); el estimado se anula con motivo por el flujo existente; una recepción sin `estimatedCosts` y una FCP directa sin `apply-estimate` siguen sin cambios
- [ ] En el **cierre T1217 (§7.j)**: (a) si los tipos usados declaran **todos** una `varianceAccountId` (EXPENSE/COST, distinta de gasto/clearing/provisión), el PDE final deja el estimado **`SETTLED`**, el inventario/COGS al estimado y un **asiento único** Dr Provisión + Dr/Cr Variación P&L / Cr cuentas reales (`varianceTotal = actual − estimado`); si ninguno la declara, se conserva el modo estándar; **la política mixta → 400**; (b) anular el final en modo variación revierte solo su asiento y devuelve el estimado a `APPLIED`; **anular un estimado `SETTLED` → 400** «…anule primero el PDE final.»; (c) la **plantilla** del tipo (`NONE`/`FIXED`/`PERCENT_VALUE`) solo precarga líneas sugeridas (no contabiliza); (d) los **costos estimados del Pedido de Compra** no contabilizan ni mueven stock y se copian como borrador editable a la recepción del pedido; (e) **`apply-estimate`** aplica un DRAFT de recepción o **FCP directa** como estimado (gastos manuales, sin traza a factura real; Dr Inv/COGS · Cr Provisión) y el final de la misma FCP lo regulariza; (f) el **reporte** filtra por tipo/proyecto, incluye origen FCP directa, `varianceMode`, historial `settled[]` (estimado vs real, estándar y variación) y CSV propio; (g) **F4** publica `varianceTotal` con `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`; (h) un período cerrado en el final hace rollback total; límites en **§7.j.10** y plan §10.10

---

## 📚 Referencias

- **SAP Business One:** Documentación de "Account Determination"
- **NIIF:** Normas Internacionales de Información Financiera
- **PCGA:** Principios de Contabilidad Generalmente Aceptados
- **Ley N° 843 (Texto Ordenado, actualizado al 31/07/2026 — SIN), Art. 7:** débito fiscal =
  alícuota sobre los **precios netos de las ventas**; último párrafo: **se adiciona al
  débito** la alícuota sobre devoluciones, rescisiones, descuentos, bonificaciones o
  rebajas **obtenidas** respecto del precio neto de las **compras**.
- **Ley N° 843, Art. 8:** crédito fiscal = alícuota sobre el monto de las **compras
  facturadas** (inc. a) **menos** la alícuota sobre los descuentos **otorgados** respecto
  de los precios netos de **venta** (inc. b).
- **D.S. N° 21530 (Reglamento del IVA), Art. 7 y sección Crédito Fiscal:** aplica el
  mecanismo del Art. 7 (adicionar al débito) a los descuentos/devoluciones **logrados**
  sobre compras; el inciso b) del Art. 8 (restar del impuesto) a los descuentos
  **otorgados** sobre ventas.
- **RA 05-0043-99 (y reglamentación NCD):** emisión de Notas de Crédito–Débito por
  devolución total/parcial de bienes o rescisión de servicios; tratamiento por lado de la
  operación (vendedor → resta del impuesto; comprador → adiciona al débito).

---

**Última actualización:** 2026-08-13  
**Mantenedor:** Equipo de Contabilidad
