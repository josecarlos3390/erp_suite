# Guía rápida del cajero — POS

> **Para quién es esta guía:** para quien opera la caja en el mostrador. No necesita saber
> contabilidad ni configuración: aquí está lo que se hace antes, durante y después del turno.
> Es una guía de **Fase 0** del POS genérico estándar (2026-12-16). La Fase 1 (movimientos de caja,
> devoluciones parciales, crédito, QR, etc.) todavía no está disponible.
>
> **Manual completo:** [capítulo 13 · POS](../user-manual/13-pos.md).

---

## 1. Antes de abrir

Compruebe estas cinco cosas:

1. **Su usuario tiene rol `CAJERO`** (o el rol que le haya asignado el administrador).
2. **Su usuario está asignado a la terminal** que va a usar. Si al entrar al POS dice «No tiene una
   terminal POS asignada», pida al administrador que lo asigne.
3. **Su ficha tiene sucursal y almacén por defecto.** El almacén debe ser de la sucursal de la
   terminal. Si no, avise al administrador: no podrá vender.
4. **La tasa del día está cargada** (si la empresa usa dólares u otra moneda). Si falta, el POS
   avisa y ofrece ir a **Tipos de Cambio**.
5. **No hay otra caja abierta en la misma terminal.** Si la hay, use esa sesión o pida que la
   cierren.

---

## 2. Abrir la caja

1. Entre a **Ventas → Punto de venta → POS**.
2. Elija su **terminal** arriba.
3. Si dice **Caja cerrada**, pulse **Abrir caja**.
4. Escriba el **saldo inicial en efectivo** (el fondo con el que empieza el turno) y pulse
   **Abrir**.
5. Debe quedar **Caja abierta**. Si dice que la terminal ya tiene una sesión abierta, no abra otra:
   use la que está abierta.

---

## 3. Vender (5 pasos)

1. **Elija el cliente.** Si el POS ya muestra al **Consumidor final**, puede dejarlo así; si no,
   seleccione el cliente. (Si el cliente no existe, pida que lo creen en **Datos Maestros →
   Partners**; el alta rápida desde el POS todavía no está.)
2. **Agregue los artículos:** búsquelos por nombre/código, pase el **lector de código de barras** o
   toque la tarjeta del producto. Ajuste **cantidad**, **unidad de medida**, **descuento**, **lote**
   o **serie** si hace falta y pulse **Agregar al carrito**.
3. **Revise el carrito** (botón flotante o **Cobrar**): cantidades, descuentos, subtotal, IVA y
   total. Si un artículo maneja lote o serie, use **Asignar lotes/series**.
4. **Elija el tipo de factura y cobre:**
   - **Factura directa:** el cliente se lleva la mercadería ahora; **descuenta inventario**.
   - **Factura con entrega pendiente:** la mercadería se entrega después; **no descuenta
     inventario** (lo hace la entrega).
   - Agregue el o los **medios de pago** (ver punto 4 de esta guía).
5. Pulse **Completar Venta**. Si todo está bien, aparece **¡Venta Exitosa!** con el código. Pulse
   **Imprimir ticket** para abrir el PDF del ticket (formato rollo) y luego **Nueva Venta**.

> **Ojo con la factura directa:** mueve stock en el acto. Si la mercadería se va a entregar
> después, elija **Factura con entrega pendiente**.

---

## 4. Cobrar: efectivo, mixto y vuelto

- **Efectivo:** escriba el **Monto** que cubre la venta y, si el cliente entregó más, escriba lo
  que entregó en **Recibido**. La pantalla muestra el **Cambio**; el monto que se imputa a la
  venta es el **Monto**, no lo recibido.
- **Tarjeta o transferencia:** escriba el **Monto** y la **Referencia** (número de voucher o de
  transferencia).
- **Abono del cliente:** si el cliente tiene un anticipo con saldo, aparece **Abono del cliente**;
  elija el abono y el importe a usar.
- **Pago mixto:** agregue varios medios (por ejemplo efectivo + tarjeta + abono) hasta que la suma
  cubra el **Total**. Si falta, la pantalla muestra el **Faltante** y no deja completar.
- **Si se pasa de monto:** el sistema rechaza el pago excedido. No escriba de más en **Monto**:
  escriba el importe de la venta y ponga lo que recibió en **Recibido**.

---

## 5. Cargar un pedido

1. En el POS abra **Facturas** y elija **Pedidos**.
2. Busque el pedido y haga clic en él o pulse **Cargar pedido**.
3. El carrito se llena con lo **pendiente** del pedido. Complete la venta como siempre.
4. Si el pedido ya tiene factura, el POS lo **bloquea** y dice que ya está facturado. No insista:
   use la factura que ya existe.

---

## 6. Ver, reimprimir y anular

- **Ver o imprimir una factura:** en **Facturas** (o **Reservas**), haga clic en el documento. Se
  abre el **PDF rollo**; **no** lo carga al carrito.
- **Repetir una venta:** pulse **Repetir venta** en la factura. Si el carrito ya tiene artículos,
  el POS pide confirmación antes de reemplazarlo. Se crea una factura **nueva**.
- **Anular una factura (llamar al supervisor):** use la acción **Cancelar** de la factura (es la
  anulación); el supervisor escribe **su usuario y contraseña** y el **motivo**, y confirma con
  **Autorizar**. Solo se puede anular dentro del plazo legal y si la factura no tiene cobros
  aplicados. Si está fuera del plazo o ya tiene cobro, corresponde **Nota de Crédito** (también
  con supervisor).
- **Nota de crédito:** acción **Nota de Crédito** con autorización del supervisor. En Fase 0
  acredita la factura completa; la nota de crédito parcial llega en Fase 1.
- **Devoluciones o cambios:** todavía se hacen en **Ventas → Devoluciones** (no desde el POS). La
  devolución/cambio parcial desde el POS llega en Fase 1.

> **El supervisor no es el cajero:** la autorización la da una persona con rol
> `POS_SUPERVISOR` (o un administrador). No comparta contraseñas.

---

## 7. Corte X (sin cerrar la caja)

- Sirve para **ver el estado del turno** en cualquier momento. **No cierra la caja.**
- Con la caja abierta, pulse **Corte X** en la cabecera del POS o en la fila de la sesión abierta
  en **Sesiones POS**.
- Se abre un **PDF** con las ventas del turno, el **efectivo esperado** y el **desglose por método
  de pago**. En contado y diferencia verá **«—»**, porque todavía no cerró.
- Puede repetirlo las veces que necesite.
- En el **listado** de sesiones, mientras la caja está abierta verá **«—»** en **Esperado** y
  **Diferencia**; el esperado en vivo lo tiene en el Corte X, en el modal de cierre y en el
  detalle de la sesión.

---

## 8. Cerrar la caja (Cierre Z)

1. **Cuente el efectivo** del cajón (billetes y monedas) y anote el total.
2. Si usa **ventas menores**, vaya a **Sesiones POS** y abra **Cerrar caja**: en **Ventas menores
   del día**, pulse **Consolidar** si quedan pendientes.
3. En **Sesiones POS**, busque su sesión **abierta** y pulse **Cerrar caja**.
4. Escriba el **saldo final contado** (lo que contó).
5. Revise el **esperado** y la **vista previa de la diferencia**:
   - **Diferencia = contado − esperado.** Si contó más, es sobrante; si contó menos, es faltante.
   - Recuerde: el esperado es **saldo inicial + lo cobrado en efectivo de las ventas**; la tarjeta,
     la transferencia y el abono **no** entran al cajón.
   - Si devolvió un abono en efectivo, esa salida **no** está incluida en el esperado de esta
     versión: avise al supervisor y anote la diferencia.
6. Si la diferencia no es cero, busque la causa antes de cerrar (vuelto, conteo, cobro no
   registrado, devolución de abono) y anótela para el supervisor.
7. Pulse **Cerrar caja**. El sistema recalcula el arqueo y abre el **detalle** de la sesión
   cerrada.
8. Pulse **Imprimir cierre** (genera el Z) y guarde el PDF.
9. Verifique que la sesión queda **Cerrada** y que no queda otra abierta en la terminal. Para el
   siguiente turno, abra una **nueva** caja con su saldo inicial.

> **La sesión cerrada no se reabre ni se edita.** Si hay un error, se corrige con anulación/nota de
> crédito (con supervisor), no «arreglando» el cierre.

---

## 9. Si algo falla

| Lo que ve | Qué hacer |
|---|---|
| «No tiene una terminal POS asignada» | Pida al administrador que le asigne una terminal. |
| «No tiene permiso para usar/vender en esta terminal POS» | Su usuario no está asignado a esa terminal; pida la asignación. |
| «Debe abrir una sesión de caja antes de vender» | Abra caja (§2). |
| «El terminal ya tiene una sesión abierta» | Ya hay una caja abierta en esa terminal; use esa sesión o pida que la cierren. |
| «La sesión ya está cerrada» | Refresque: ya se cerró. No hay que cerrar de nuevo. |
| «Tipo de cambio del día requerido» | Cargue la tasa en **Tesorería → Tipos de Cambio** y vuelva a intentar. |
| «La venta POS requiere un almacén» / «El almacén no pertenece a la sucursal» | Pida que corrijan su **almacén por defecto** en la ficha de usuario. |
| Stock insuficiente | Revise la cantidad/almacén. Si la mercadería llega después, use **Factura con entrega pendiente** y coordine la entrega. |
| «El pago es insuficiente…» | Agregue otro medio o suba el monto. |
| «El pago excede el total…» | Escriba el importe de la venta en **Monto** y lo recibido en **Recibido**. |
| «El pedido ya está facturado…» | No lo cargue otra vez; use la factura existente. |
| «El usuario no tiene permisos de supervisor de caja» / credenciales inválidas | Llame a un supervisor activo con rol `POS_SUPERVISOR` o a un administrador. |
| «La factura ya está anulada» | No se puede volver a anular; revise la factura. |
| No se abre el PDF/ticket | Permita ventanas emergentes para el dominio del ERP y reintente. |
| No aparece **Corte X** | No hay caja abierta en la terminal; abra caja. |
| La diferencia no cuadra tras devolver un abono en efectivo | En Fase 0 esa salida no está en el esperado; avise al supervisor y anótelo. |

---

## 10. Recordatorio del turno

- **Antes:** terminal asignada, almacén de la sucursal, tasa del día, caja abierta.
- **Durante:** factura directa si se lleva la mercadería; entrega pendiente si se entrega después;
  verifique el cliente y el vuelto.
- **Al cerrar:** cuente el efectivo, consolide ventas menores si aplica, registre el contado,
  revise la diferencia e imprima el **Z**.
- **Si hay algo raro:** no invente el cierre; llame al supervisor y deje la observación escrita.

*Guía de Fase 0 · 2026-12-16. La Fase 1 (movimientos de caja, arqueo ciego, devoluciones/cambios
parciales, crédito/pago parcial, QR, alta rápida, topes de descuento/precio y reportes de caja) está
planificada y no está disponible todavía.*
