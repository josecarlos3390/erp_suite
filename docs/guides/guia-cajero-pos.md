# Guía rápida del cajero — POS

> **Para quién es esta guía:** para quien opera la caja en el mostrador. No necesita saber
> contabilidad ni configuración: aquí está lo que se hace antes, durante y después del turno.
> Cubre la **Fase 0** y el **Incremento 1.1 «caja completa»** del POS genérico estándar
> (2026-12-16): **movimientos de caja**, **arqueo ciego**, **Corte X / Cierre Z** con reimpresión
> sellada y **Reporte de caja** para supervisores. Lo que aún no está: devoluciones y cambios
> parciales, NC parcial, crédito/fiado, QR, alta rápida de clientes y topes de
> descuento/precio (incrementos 2–4).
>
> **Manual completo:** [capítulo 13 · POS](../user-manual/13-pos.md).

---

## 1. Antes de abrir

Compruebe estas seis cosas:

1. **Su usuario tiene rol `CAJERO`** (o el rol que le haya asignado el administrador). El rol
   `CAJERO` incluye `accounts:view`, necesario para elegir la **cuenta de contrapartida** de un
   movimiento de caja.
2. **Su usuario está asignado a la terminal** que va a usar. Si al entrar al POS dice «No tiene una
   terminal POS asignada», pida al administrador que lo asigne.
3. **Su ficha tiene sucursal y almacén por defecto.** El almacén debe ser de la sucursal de la
   terminal. Si no, avise al administrador: no podrá vender.
4. **La tasa del día está cargada** (si la empresa usa dólares u otra moneda). Si falta, el POS
   avisa y ofrece ir a **Tipos de Cambio**.
5. **No hay otra caja abierta en la misma terminal.** Si la hay, use esa sesión o pida que la
   cierren.
6. **Si su empresa usa contabilidad:** para un movimiento de caja necesitará la **cuenta de
   contrapartida**; consulte al supervisor o al contador si no sabe cuál elegir.

---

## 2. Abrir la caja

1. Entre a **Ventas → Punto de venta → POS**.
2. Elija su **terminal** arriba.
3. Si dice **Caja cerrada**, pulse **Abrir caja**.
4. Escriba el **saldo inicial en efectivo** (el fondo con el que empieza el turno) y pulse
   **Abrir**.
5. Debe quedar **Caja abierta**. Si dice que la terminal ya tiene una sesión abierta, no abra otra:
   use la que está abierta.

Con la caja abierta ya puede **vender** (§3), **registrar movimientos de caja** (§7) y sacar un
**Corte X** (§8).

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
- **Nota de crédito:** acción **Nota de Crédito** con autorización del supervisor. En esta versión
  acredita la factura completa; la nota de crédito parcial llega en el incremento 2.
- **Devoluciones o cambios:** todavía se hacen en **Ventas → Devoluciones** (no desde el POS). La
  devolución/cambio parcial desde el POS llega en el incremento 2.

> **El supervisor no es el cajero:** la autorización la da una persona con rol
> `POS_SUPERVISOR` (o un administrador). No comparta contraseñas.
>
> **Sello de reimpresión:** la reimpresión de una factura es abrir de nuevo su PDF, sin sello. El
> sello de reimpresión existe para el **Cierre Z** (§10).

---

## 7. Movimiento de caja

Sirve para **entrar o sacar efectivo del cajón** cuando no es una venta: fondo adicional para
vuelto, un gasto pagado en efectivo, retiro a banco/caja fuerte o entrega del turno al siguiente
cajero. Con la caja abierta, use el botón **Movimiento de caja** en la cabecera del POS (o
**Registrar movimiento** en el detalle de la sesión abierta: en **Sesiones POS**, haga clic en la
fila de la sesión para abrir su detalle).

| Tipo | Cuándo usarlo | ¿Pide supervisor? |
|---|---|---|
| **Ingreso** | Entra efectivo que no es de una venta (por ejemplo, fondo adicional para vuelto). | No |
| **Egreso** | Sale efectivo para un gasto menudeo (flete, compra urgente, caja menor). | No |
| **Retiro** | Se saca efectivo para depositarlo en banco o resguardarlo (no es un gasto). | **Sí** |
| **Entrega de turno** | Se entrega el efectivo al cajero del turno siguiente. | **Sí** |

1. Elija el **Tipo**.
2. Escriba el **Importe** y el **Motivo** (obligatorio; puede elegir uno sugerido o escribir otro).
3. Si la contabilidad está activa, elija la **Cuenta de contrapartida** (obligatoria).
4. Complete **Referencia** y **Observaciones** si hace falta; en una **entrega de turno**, anote
   quién recibe.
5. Si es **Retiro** o **Entrega de turno**, pida al supervisor que escriba **su usuario y
   contraseña** en **Autorización de supervisor**. El formulario no se envía sin eso.
6. Revise el efecto (si el arqueo está visible) y pulse **Registrar movimiento**.

**Si se registró mal:** el movimiento **no se edita ni se borra**. Llame al supervisor: en el
detalle de la sesión abierta (clic en la fila de la sesión en **Sesiones POS**), sobre la fila del
movimiento, use **Anular movimiento**, escriba el **Motivo de anulación** y pida al supervisor sus
credenciales. El movimiento queda **Anulado**, conserva la traza y deja de sumar en el esperado;
si hace falta, registre uno nuevo correcto.

**Ojo:**

- Solo se registran y anulan movimientos con la **caja abierta**. Cerrada la sesión, el arqueo está
  congelado.
- El **esperado** cambia por el movimiento: **ingresos suman**; **egresos, retiros y entregas
  restan**.
- Con la contabilidad activa, si falta la cuenta de contrapartida o el mapeo de Caja, el
  movimiento **no se registra** (verá el error en el modal).
- La **devolución de abono en efectivo** todavía no está incluida en el esperado; avise al
  supervisor si la usa (§10).

---

## 8. Corte X (sin cerrar la caja)

- Sirve para **ver el estado del turno** en cualquier momento. **No cierra la caja.**
- Con la caja abierta, pulse **Corte X** en la cabecera del POS o en la fila de la sesión abierta
  en **Sesiones POS**.
- Se abre un **PDF** con las ventas del turno, el **efectivo esperado**, los **movimientos de
  caja** (por tipo y neto) y el **desglose por método de pago**. En contado y diferencia verá
  **«—»**, porque todavía no cerró.
- Puede repetirlo las veces que necesite. El Corte X **no** lleva sello.
- Con **arqueo ciego** activo y si usted no es supervisor, el Corte X oculta el esperado y el
  desglose, y muestra la nota «Arqueo ciego: el esperado se publica al cerrar». El supervisor ve
  el corte completo.
- En el **listado** de sesiones, mientras la caja está abierta verá **«—»** en **Esperado** y
  **Diferencia**; el esperado en vivo lo tiene en el Corte X, en el modal de cierre y en el
  detalle de la sesión.

---

## 9. Arqueo ciego (si está activo)

Es una opción que activa el administrador en **Administración → Configuración → Parametrización**
(la pantalla de Ajustes), sección **POS — Arqueo ciego**. Sirve para que usted cuente el efectivo
**sin ver antes el esperado** y no ajuste el conteo a un número.

**Si está activo, durante la caja abierta:**

- En el POS no verá el esperado.
- En el detalle de su sesión abierta no verá **Efectivo esperado**, **Diferencia** ni **Desglose
  por método de pago**; sí verá **Ventas totales** y **Saldo final contado: —**.
- En el **Corte X** no verá el esperado ni el desglose.
- En el **modal de cierre**, el bloque de arqueo solo le pedirá **Efectivo contado** y mostrará el
  aviso de arqueo ciego.
- El **supervisor** sí ve todo. El **Reporte de caja** es solo para supervisores.

**Cómo cerrar con arqueo ciego:**

1. Cuente el efectivo del cajón (billetes y monedas) y anote el total.
2. Abra **Cerrar caja**, escriba el **Efectivo contado** y confirme.
3. Al cerrar, el sistema calcula el esperado y la diferencia; el **detalle de la sesión cerrada**
   y el **Cierre Z** los publican. Imprima el Z (§10).

**Importante:** el arqueo ciego es un control de **sesgo** (evita que el conteo se ajuste al
esperado); **no** es una garantía contra alguien que estime el número. Cuente con cuidado.

---

## 10. Cerrar la caja (Cierre Z)

1. **Cuente el efectivo** del cajón (billetes y monedas) y anote el total. Con **arqueo ciego**,
   cuente **sin** consultar el esperado.
2. **Movimientos de caja:** verifique que estén todos registrados (ingresos, egresos, retiros y
   entregas de turno). Si alguno está mal, pida al supervisor **anularlo antes de cerrar** (§7).
3. Si usa **ventas menores**, vaya a **Sesiones POS** y abra **Cerrar caja**: en **Ventas menores
   del día**, pulse **Consolidar** si quedan pendientes.
4. En **Sesiones POS**, busque su sesión **abierta** y pulse **Cerrar caja**.
5. Escriba el **saldo final contado** (lo que contó).
6. Revise el **esperado** y la **vista previa de la diferencia**:
   - **Diferencia = contado − esperado.** Si contó más, es sobrante; si contó menos, es faltante.
   - El esperado es **saldo inicial + lo cobrado en efectivo de las ventas + ingresos − egresos −
     retiros − entregas** (solo movimientos vigentes). La tarjeta, la transferencia y el abono
     **no** entran al cajón; los movimientos anulados no suman.
   - Con **arqueo ciego** activo y si usted no es supervisor, el modal le pedirá solo **Efectivo
     contado** y mostrará el aviso; el esperado y la diferencia se publican al cerrar.
   - Si devolvió un abono en efectivo, esa salida **todavía no** está incluida en el esperado:
     avise al supervisor y anote la diferencia.
7. Si la diferencia no es cero, busque la causa antes de cerrar (vuelto, conteo, cobro no
   registrado, movimiento faltante, devolución de abono) y anótela para el supervisor.
8. Pulse **Cerrar caja**. El sistema recalcula el arqueo y abre el **detalle** de la sesión
   cerrada.
9. Pulse **Imprimir cierre (Z)** y guarde el PDF. La **primera impresión** no lleva sello; si
   necesita otra copia, use **Reimprimir cierre (Z)**: la copia lleva el sello **REIMPRESIÓN
   N° … — fecha/hora — usuario**, y el detalle muestra **Impresiones** y **Reimpresiones**.
10. Verifique que la sesión queda **Cerrada** y que no queda otra abierta en la terminal. Para el
    siguiente turno, abra una **nueva** caja con su saldo inicial.

> **La sesión cerrada no se reabre ni se edita.** Si hay un error, se corrige con anulación/nota de
> crédito (con supervisor) o anulando el movimiento **antes** de cerrar, no «arreglando» el cierre.

> **Reimpresión:** reimprima solo si el original se perdió, se dañó o se pide una copia. Cada
> reimpresión queda sellada y trazada; el Z no cambia sus importes.

---

## 11. Si algo falla

| Lo que ve | Qué hacer |
|---|---|
| «No tiene una terminal POS asignada» | Pida al administrador que le asigne una terminal. |
| «No tiene permiso para usar/vender/operar en esta terminal POS» | Su usuario no está asignado a esa terminal; pida la asignación. |
| «Debe abrir una sesión de caja antes de vender» | Abra caja (§2). |
| «El terminal ya tiene una sesión abierta» | Ya hay una caja abierta en esa terminal; use esa sesión o pida que la cierren. |
| «La sesión ya está cerrada» | Refresque: ya se cerró. No hay que cerrar de nuevo. |
| «No se pueden registrar movimientos en una sesión cerrada» | La caja ya se cerró. Abra una **nueva** sesión; los movimientos de una sesión cerrada no se registran. |
| «No se puede anular un movimiento de una sesión cerrada: el arqueo está congelado» | La sesión ya se cerró; el arqueo no se toca. Si el error es de una venta/cobro, use anulación/NC con supervisor. |
| «El movimiento ya fue anulado» | Refresque: el movimiento ya está **Anulado** y conserva su traza. |
| «La cuenta de contrapartida es obligatoria cuando la contabilidad está activa» | Elija una **cuenta de contrapartida** válida en el modal; si no sabe cuál, pregunte al supervisor/contador. |
| «No se pudo recuperar la cuenta de CASH del documento INCOMING_PAYMENT…» | Falta el mapeo contable de Caja (`INCOMING_PAYMENT / CASH`); el movimiento no se registró. Avise al administrador/contador para que configure el mapeo. |
| «Se requiere autorización de supervisor…» al registrar un Retiro/Entrega o anular un movimiento | Llame al supervisor para que escriba **su** usuario y contraseña en el modal; usted no puede autorizar con las suyas. |
| No aparece la pestaña **Reporte de caja** / 403 «No tienes permiso para supervisor en pos» | El reporte es solo para supervisores (`pos:supervisor`). Use un usuario `POS_SUPERVISOR` o un administrador. |
| No veo el esperado ni el desglose en mi caja abierta | **Arqueo ciego** activo: es el comportamiento esperado. Cuente y cierre; el Z publica el resultado. El supervisor sí ve el arqueo (§9). |
| No aparece el botón **Movimiento de caja** | No hay caja abierta en la terminal (o su rol no tiene `pos:create`). Abra caja (§2) o revise el rol. |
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
| La diferencia no cuadra tras devolver un abono en efectivo | Esa salida todavía no está en el esperado por movimientos de caja; avise al supervisor y anótelo. |

---

## 12. Recordatorio del turno

- **Antes:** terminal asignada, almacén de la sucursal, tasa del día, caja abierta; si usa
  contabilidad, sepa qué **cuenta de contrapartida** corresponde a cada movimiento.
- **Durante:** factura directa si se lleva la mercadería; entrega pendiente si se entrega después;
  verifique el cliente y el vuelto. Registre los **movimientos de caja** en cuanto ocurran; un
  Retiro o una Entrega de turno exige supervisor. Si un movimiento se registra mal, **no se
  edita**: pida al supervisor **anularlo** y, si hace falta, registre uno nuevo.
- **Al cerrar:** revise los movimientos, cuente el efectivo (sin ver el esperado si hay **arqueo
  ciego**), consolide ventas menores si aplica, registre el contado, revise la diferencia e
  imprima el **Z**. Si necesita una copia, use **Reimprimir cierre (Z)** (con sello).
- **Si hay algo raro:** no invente el cierre; llame al supervisor y deje la observación escrita.

*Guía de Fase 0 e Incremento 1.1 «caja completa» · 2026-12-16. Lo que aún no está: devoluciones y
cambios parciales, NC parcial, crédito/pago parcial, QR, alta rápida, topes de descuento/precio,
terminal con almacén/serie/impresión y Reporte de caja para cajeros; está planificado y no
disponible.*
