# Guía rápida del cajero — POS

> **Para quién es esta guía:** para quien opera la caja en el mostrador. No necesita saber
> contabilidad ni configuración: aquí está lo que se hace antes, durante y después del turno.
> Cubre la **Fase 0**, el **Incremento 1.1 «caja completa»** y el **Incremento 1.2-a
> «post-venta financiera»** del POS genérico estándar (2026-12-16): **movimientos de caja**,
> **arqueo ciego**, **Corte X / Cierre Z** con reimpresión sellada, **Reporte de caja** para
> supervisores y **devolver / acreditar** (NC parcial con supervisor y saldo a favor). Lo que aún
> no está: devoluciones físicas y cambio desde el POS, reembolso en tarjeta, crédito/fiado, QR,
> alta rápida de clientes y topes de descuento/precio (incrementos 1.2-b, 1.3 y 1.4).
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

Con la caja abierta ya puede **vender** (§3), **registrar movimientos de caja** (§8) y sacar un
**Corte X** (§9).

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

## 6. Ver, reimprimir, anular y acreditar

- **Ver o imprimir una factura:** en **Facturas** (o **Reservas**), haga clic en el documento. Se
  abre el **PDF rollo**; **no** lo carga al carrito.
- **Repetir una venta:** pulse **Repetir venta** en la factura. Si el carrito ya tiene artículos,
  el POS pide confirmación antes de reemplazarlo. Se crea una factura **nueva**.
- **Anular una factura (llamar al supervisor):** use la acción **Anular** (icono «Anular factura
  (requiere supervisor)»). El modal **Autorización requerida** pide **Usuario del supervisor**,
  **Contraseña** y el **motivo**, y confirma con **Autorizar**. El motivo es obligatorio para una
  factura emitida aunque el campo diga «Motivo (opcional)». Corresponde cuando la factura está
  **dentro del plazo de anulación** (por defecto, hasta el día 9 del mes siguiente; el modal
  muestra la fecha límite). Fuera del plazo no se anula: corresponde **Nota de Crédito** (§7). En
  el POS la anulación revierte primero los cobros aplicados a la factura. Si la venta se cobró en
  una **sesión ya cerrada**, el efectivo que devuelva al cliente no entra solo en el esperado de
  la sesión abierta: avise al supervisor y anótelo en el cierre.
- **Devolver / Acreditar (Nota de Crédito parcial):** si el cliente devuelve o reclama una compra
  y la factura está **fuera del plazo de anulación**, use **Devolver / Acreditar** con el
  supervisor. Elegir líneas y cantidades, motivo, stock y saldo a favor: todo está en **§7**.
- **Devoluciones físicas o cambio:** todavía se hacen en **Ventas → Devoluciones** (no desde el
  POS). La devolución física y el cambio desde el POS llegan en el incremento 1.2-b.

> **El supervisor no es el cajero:** la autorización la da una persona con rol
> `POS_SUPERVISOR` (o un administrador). No comparta contraseñas.
>
> **Sello de reimpresión:** la reimpresión de una factura es abrir de nuevo su PDF, sin sello. El
> sello de reimpresión existe para el **Cierre Z** (§11).

---

## 7. Si el cliente devuelve o reclama una compra

**Primero mire el plazo.** En **Facturas** (o **Reserva**), sobre la factura del cliente, pulse
**Devolver / Acreditar**. El modal muestra la **fecha límite** y la vía que corresponde:

| Si la factura está… | Lo que corresponde | Cómo se hace |
|---|---|---|
| **Dentro del plazo de anulación** (por defecto, hasta el día 9 del mes siguiente a su emisión; la fecha exacta la muestra el modal) | **Anular** la factura | **Anular** con el **supervisor** (usuario, contraseña y motivo). No se emite NC. |
| **Fuera del plazo** y dentro de los días configurados para acreditar (180 por defecto; `0` = sin límite) | **Nota de Crédito parcial** | **Devolver / Acreditar** con el supervisor. |
| **Sin cantidades por acreditar** o **anulada** | No se puede acreditar | El modal explica el motivo. |

> **Dentro del plazo no se acredita: se anula.** Si el modal dice «Dentro del plazo de anulación
> (hasta …): la corrección es anular la factura», pulse **Anular** y llame al supervisor. La NC
> solo se usa **fuera** de ese plazo. Si la anulación está bloqueada (por ejemplo, una entrega
> viva), el mensaje de **Anular** dice qué paso la libera.
>
> **Si la factura está anulada** no se acredita ni se anula: en la lista solo muestra
> **Ver/Imprimir**, y si el modal se abre igual queda en **No se puede acreditar** con el motivo
> («La factura está anulada: no se puede emitir una nota de crédito.»), aunque su fecha caiga
> dentro del plazo de anulación.

**Cómo acreditar (Devolver / Acreditar)**

1. En **Facturas** (o **Reserva**), sobre una factura o reserva **activa**, pulse **Devolver /
   Acreditar**. Las **anuladas** no muestran la acción.
2. Revise el **banner de plazo** y el **aviso de stock**:
   - Si dice **Corrección por anulación** («Dentro del plazo de anulación (hasta …): la corrección
     es anular la factura. Usá el botón Anular.»), no se puede acreditar: pulse **Cerrar** y use
     **Anular** en la fila (§6).
   - Si dice **Corrección por Nota de Crédito** («Fuera del plazo de anulación: corresponde Nota de
     Crédito (hasta …).»), continúe.
   - En una **FVE directa**, la NC devuelve al inventario lo inventariable acreditado («La Nota de
     Crédito devuelve al inventario las líneas inventariables acreditadas; los servicios no mueven
     stock.»); en una **FRV** (entrega pendiente), la NC **no mueve stock** («Esta es una factura
     con entrega pendiente (FRV): la Nota de Crédito acredita lo financiero y no mueve inventario;
     la devolución física se gestiona aparte.»).
3. En la tabla de líneas vea **Vendido**, **Acreditado** y **Disponible** (vendido − acreditado), y
   las columnas **Cantidad a acreditar** e **Importe estimado**. Elija las líneas y escriba las
   **cantidades**: pueden ser **parciales** (por ejemplo, 1 de 3) y nunca más que el
   **Disponible**. **Seleccionar todo** marca todas las líneas con saldo y lleva la cantidad al
   máximo; **Limpiar** las pone en cero. Las líneas con **Disponible 0** no se pueden elegir. Para
   acreditar toda la factura, use **Seleccionar todo** (si no había acreditaciones previas).
4. Elija el **motivo** en **Motivo de la devolución o acreditación** (Devolución parcial,
   Descuento posterior, Error de digitación, Producto defectuoso, Garantía u **Otro**). Si elige
   **Otro**, describa el motivo en **Describe el motivo**. El motivo es **obligatorio**; no hay
   un campo aparte de observaciones.
5. En **Autorización de supervisor**, pida al supervisor su **Usuario del supervisor** y
   **Contraseña**; él autoriza la operación. Usted no puede autorizar con sus credenciales.
6. Revise el **Total estimado a acreditar** y pulse **Acreditar seleccionado**. El **importe
   final lo calcula el sistema** (el estimado puede variar unos céntimos).
7. En el resultado («Nota de Crédito generada») verá el **código de la NC**, el **total
   acreditado** y, si se generó, el **saldo a favor** («Saldo a favor generado: <código> por Bs
   <importe>»), con el botón **Imprimir NC** (PDF rollo) y **Cerrar**. Las facturas y los abonos
   se actualizan solos.

**Qué pasa con el stock**

- **FVE directa:** la NC devuelve al inventario las líneas **inventariables** acreditadas (lo hace
  el motor de NC; usted no registra una devolución aparte).
- **FRV con entrega pendiente:** la NC **no mueve stock** (la mercadería salió por la entrega).
  La devolución física de esa mercadería se registra en **Ventas → Devoluciones**; desde el POS
  llega en el próximo incremento (1.2-b).
- **Servicios y artículos no inventariables:** no mueven stock.

**Si la factura estaba cobrada: saldo a favor**

- Factura **impaga:** la NC solo reduce la deuda; no hay saldo a favor.
- Factura **cobrada (total o parcial):** la parte ya cobrada de la NC queda como **abono/saldo a
  favor** del cliente. Se ve en **Tesorería → Pagos Recibidos** y en los abonos del cliente.
  - **Devolverlo:** seleccione al **cliente de la factura** en el POS (el botón **Devolver abono**
    aparece cuando el cliente seleccionado tiene abonos con saldo), pulse **Devolver abono** y
    elija importe y destino (caja o banco); o desde **Tesorería → Pagos Recibidos → ⋯ → Devolver
    abono**.
  - **Aplicarlo:** en la próxima venta, agregue el medio **Abono del cliente** y elija el abono.
- **Ojo:** la devolución de abono **en efectivo** todavía no entra en el **esperado** de la caja;
  si la usa, avise al supervisor y anote la diferencia.

**Lo que aún no se hace desde aquí**

- **Devolución física** y **cambio** desde el POS: llegan en el incremento 1.2-b. Hoy se registran
  en **Ventas → Devoluciones**.
- **Reembolso en tarjeta** desde este modal y **«no reingresar stock»** por línea: no disponibles.
- **Anular una NC** desde el POS: se hace en **Ventas → Notas de Crédito**.
- La NC sobre una **FRV no revierte stock**.

**Errores comunes de esta operación**

| Lo que ve | Qué hacer |
|---|---|
| Banner **Corrección por anulación**: «Dentro del plazo de anulación (hasta …): la corrección es anular la factura. Usá el botón Anular.» | Cierre el modal y pulse **Anular** en la fila; llame al supervisor (§6). |
| Banner **No se puede acreditar** con el motivo (por ejemplo «No quedan cantidades por acreditar en esta factura.») | Siga el mensaje; no hay nada que enviar desde el modal. |
| «La factura … está dentro del plazo de anulación… la nota de crédito aplica solo fuera de ese plazo…» | Igual: anule con supervisor; si añade «La anulación no se puede ahora mismo: …», siga ese paso. |
| «La factura se emitió hace … días y el plazo para acreditarla es de … días…» | Pasó el tope de días para acreditar (`Días para la nota de crédito`): no procede NC; avise al supervisor/contador. |
| «La cantidad solicitada para "…" (…) supera la disponible por acreditar (…).» | Baje la cantidad al **Disponible**; cierre y reabra el modal. |
| «El motivo de la nota de crédito es obligatorio» | Escriba el motivo. |
| «El usuario no tiene permisos de supervisor de caja» / «Credenciales del supervisor inválidas» / «El supervisor no tiene permiso para generar notas de crédito» | Llame a un supervisor activo con permiso de NC; no use sus credenciales de cajero. |
| «No quedan cantidades por acreditar en esta factura.» | Ya se acreditó todo; no hay nada más que hacer. |
| «La factura está anulada: no se puede emitir una nota de crédito.» / «No se puede crear una nota de crédito desde una factura cancelada» | La factura está cancelada; no se acredita. |

---

## 8. Movimiento de caja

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
  supervisor si la usa (§11).

---

## 9. Corte X (sin cerrar la caja)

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

## 10. Arqueo ciego (si está activo)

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
   y el **Cierre Z** los publican. Imprima el Z (§11).

**Importante:** el arqueo ciego es un control de **sesgo** (evita que el conteo se ajuste al
esperado); **no** es una garantía contra alguien que estime el número. Cuente con cuidado.

---

## 11. Cerrar la caja (Cierre Z)

1. **Cuente el efectivo** del cajón (billetes y monedas) y anote el total. Con **arqueo ciego**,
   cuente **sin** consultar el esperado.
2. **Movimientos de caja:** verifique que estén todos registrados (ingresos, egresos, retiros y
   entregas de turno). Si alguno está mal, pida al supervisor **anularlo antes de cerrar** (§8).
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

## 12. Si algo falla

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
| No veo el esperado ni el desglose en mi caja abierta | **Arqueo ciego** activo: es el comportamiento esperado. Cuente y cierre; el Z publica el resultado. El supervisor sí ve el arqueo (§10). |
| No aparece el botón **Movimiento de caja** | No hay caja abierta en la terminal (o su rol no tiene `pos:create`). Abra caja (§2) o revise el rol. |
| «Tipo de cambio del día requerido» | Cargue la tasa en **Tesorería → Tipos de Cambio** y vuelva a intentar. |
| «La venta POS requiere un almacén» / «El almacén no pertenece a la sucursal» | Pida que corrijan su **almacén por defecto** en la ficha de usuario. |
| Stock insuficiente | Revise la cantidad/almacén. Si la mercadería llega después, use **Factura con entrega pendiente** y coordine la entrega. |
| «El pago es insuficiente…» | Agregue otro medio o suba el monto. |
| «El pago excede el total…» | Escriba el importe de la venta en **Monto** y lo recibido en **Recibido**. |
| «El pedido ya está facturado…» | No lo cargue otra vez; use la factura existente. |
| «El usuario no tiene permisos de supervisor de caja» / credenciales inválidas | Llame a un supervisor activo con rol `POS_SUPERVISOR` o a un administrador. |
| 403 «No tienes permiso para … en pos» al abrir la factura o acreditar | Su rol no tiene el permiso del POS (`pos:view`/`pos:create`) o falta la autorización de supervisor. Pida al administrador el rol/permiso (cap. 05). |
| «La factura ya está anulada» | No se puede volver a anular; revise la factura. |
| No aparece la acción **Devolver / Acreditar** | La factura está **anulada** (las anuladas solo muestran **Ver/Imprimir**) o no es una factura/reserva. Revise el estado en **Ventas → Facturas**; vea §7. |
| Al acreditar: banner **Corrección por anulación** con «Dentro del plazo de anulación (hasta …): la corrección es anular la factura. Usá el botón Anular.» | La factura está **dentro del plazo** de anulación: corresponde anular, no acreditar. Cierre el modal, pulse **Anular** y llame al supervisor (§6); vea §7. |
| No aparece **Devolver abono** | El cliente seleccionado no tiene abonos con saldo, o su rol no lo permite. Seleccione al cliente de la factura; el saldo a favor de una NC parcial se ve como abono del cliente (§7). |
| No se abre el PDF/ticket | Permita ventanas emergentes para el dominio del ERP y reintente. |
| No aparece **Corte X** | No hay caja abierta en la terminal; abra caja. |
| La diferencia no cuadra tras devolver un abono en efectivo | Esa salida todavía no está en el esperado por movimientos de caja; avise al supervisor y anótelo. |

---

## 13. Recordatorio del turno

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

*Guía de Fase 0, Incremento 1.1 «caja completa» e Incremento 1.2-a «post-venta financiera» ·
2026-12-16. Lo que aún no está: devoluciones físicas y cambio desde el POS, reembolso en tarjeta
desde el modal de post-venta, devolución de abono en efectivo dentro del esperado/arqueo,
crédito/pago parcial, QR, alta rápida, topes de descuento/precio, terminal con
almacén/serie/impresión y Reporte de caja para cajeros; está planificado y no disponible.*
