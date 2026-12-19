# Guía rápida del cajero — POS

> **Para quién es esta guía:** para quien opera la caja en el mostrador. No necesita saber
> contabilidad ni configuración: aquí está lo que se hace antes, durante y después del turno.
> Cubre la **Fase 0** y los **Incrementos 1.1 «caja completa»**, **1.2-a «post-venta financiera»**,
> **1.2-b «post-venta física y reembolsos»**, **1.3-a «cobro con pago parcial, crédito/fiado y
> QR»**, **1.3-b «cliente y descuentos»** y **1.4 «terminal, roles y reportes»** (que **cierra la
> Fase 1**) del POS genérico estándar, y los **Incrementos 2.1 «venta en espera»** y **2.2
> «pedido y cotización desde el POS»**, **2.3 «propina en el cobro»** y **2.4 «impresión y
> cajón»**, **2.5 «lealtad, cupones y regalos»**, **2.6 «delivery»** y su **2.6-b «delivery
> avanzado»**, **2.7 «cobro en moneda extranjera y caja por moneda»** y su **2.7-b «facturación en
> moneda extranjera»**, y **2.9 «contingencia offline»** de Fase 2:
> **movimientos de caja** (incluido el **Reembolso de abono**
> en el arqueo), **arqueo ciego**, **Corte X / Cierre Z** con reimpresión sellada, **Reporte de
> caja** para supervisores (con filtros de **sucursal**, **estado de sesión** y **producto**),
> **devolver / acreditar** (NC parcial con supervisor, **reingreso selectivo al stock** y saldo a
> favor), **cambio asistido**, **pago parcial**, **venta a crédito (fiado)** con cupo, política y
> autorización de excepción, **cobro con QR** (referencia obligatoria; sin integración bancaria),
> **alta rápida de cliente** («+ Nuevo cliente»), **descuento manual con tope** y **precio manual
> autorizado por supervisor**, y **aparcar, retomar y descartar ventas en espera** (con vencimiento
> configurable; sin factura, stock, caja ni asiento hasta completar la venta), y **tomar un pedido o
> una cotización en el mostrador** (modos **«Vender» / «Pedido» / «Cotización»**, guardar con nota y
> validez, lista **«Pedidos y cotizaciones»**, convertir a venta o a pedido e imprimir; **sin
> factura, stock, caja ni asiento** hasta convertir a venta), y **cobrar la propina** en el checkout
> (monto editable o botones **5 % / 10 % / 15 % / Sin propina**, **forma de pago de la propina**
> **Efectivo / Tarjeta / Transferencia / QR**, **Total venta / Propina / Total a pagar**; se cobra
> **aparte** de la venta y no se admite en ventas a crédito, reservas ni ventas menores; §4.9), y
> **imprimir el ticket, el Corte X y el Cierre Z** y **abrir el cajón** (automático en cada cobro
> si la terminal lo tiene configurado, o con el botón **«Abrir cajón»**; si la impresora o el
> agente fallan, se abre el PDF y la venta no se bloquea; §4.10), y **aplicar puntos, cupones y
> regalos** en el cobro (el cliente acumula puntos al comprar y puede canjearlos; cupón por código
> de monto/porcentaje o de regalo; regalo manual con autorización de supervisor; §4.11), y **crear,
> despachar, entregar, marcar no entregado y cancelar un reparto de delivery** (modo **«Delivery»**
> junto a Vender/Pedido/Cotización, visible solo si administración habilitó el programa: datos de
> entrega, zona y tarifa, envío gratis desde, pedido mínimo, artículo de servicio de envío,
> repartidor y hora prometida; **contra entrega** se cobra al entregar y **prepago** al crear; la
> **anulación de la factura prepago** pide supervisor; **comprobante** y reporte; §4.12), **cobrar
> en dólares/divisa y dar vuelto** (selector de moneda, vuelto en Bs o en la divisa, pagos mixtos
> y tope de efectivo extranjero; §4.13) y **abrir, contar y cerrar la caja por moneda**,
> **registrar movimientos en divisa** y **devolver en Bs** (el cajón conserva la divisa; §4.13); la
> **contingencia offline** (**vender sin conexión**: catálogo cacheado, cliente de contingencia y
> un solo pago; **comprobante `CONT-…` que no es factura**; cola local que se **sincroniza** al
> volver la red y emite la **factura POS real**; conflictos que se reintentan, se aceptan con
> supervisor, se reasignan a la caja abierta o se descartan con supervisor; **sin cerrar caja con
> pendientes**; §4.14) y la
> **terminal con almacén, serie de facturación** y **formato de impresión**; para el cajero son
> **transparentes**: el POS usa lo
> que administración definió (§1 y §13). **Antes de la Fase 2** se agregaron dos habilitadores: la
> **Cuenta de Caja** visible en el modal de movimiento (mapeo `INCOMING_PAYMENT / CASH`; el POS no
> tiene plan de cuentas propio) y la regla de que **toda excepción la autoriza un supervisor**
> (`pos:supervisor` + el permiso específico). Lo que aún no está: devolución física de una **FRV**
> desde el POS (se registra en **Ventas → Devoluciones**), reembolso en **tarjeta**, pantalla
> combinada de cambio/venta automática, integración bancaria del QR y lo previsto para **Fase 2**
> que falta (**2.8 QR bancario**, pendiente de proveedor; e-facturación; **2.10 verticales**). La **lealtad,
> cupones y regalos** ya están disponibles con el programa **activado y parametrizado** por
> administración en **Lealtad y promociones** (si el programa está apagado, el POS se ve igual que
> antes; §4.11). La
> **impresora térmica ESC/POS y el cajón** ya están disponibles por el **agente local** (§4.10);
> **Zebra/ZPL no**: una Zebra que solo hable ZPL se imprime por el driver/navegador. La **propina
> no se reparte** entre el personal ni tiene tope, motivo,
> propina por ítem ni interruptor por empresa. El POS tampoco cobra el saldo de una factura con crédito ni crea
> anticipos nuevos; el **pedido y la cotización** no admiten cobro ni anticipo en el mostrador (el
> cobro es al convertirlos a venta), no se editan desde el POS y no hay conversión parcial.
>
> **Manual completo:** [capítulo 13 · POS](../user-manual/13-pos.md).

---

## 1. Antes de abrir

Compruebe estas doce cosas:

1. **Su usuario tiene rol `CAJERO`** (o el rol que le haya asignado el administrador). El rol
   `CAJERO` incluye `accounts:view`, necesario para elegir la **cuenta de contrapartida** de un
   movimiento de caja; la **Cuenta de Caja** no se elige: la pone el mapeo `INCOMING_PAYMENT /
   CASH` y el modal la muestra.
2. **Su usuario está asignado a la terminal** que va a usar. Si al entrar al POS dice «No tiene una
   terminal POS asignada», pida al administrador que lo asigne.
3. **Su ficha tiene sucursal y almacén por defecto.** Si su terminal tiene **almacén
   configurado**, el POS usa el de la terminal; si no, el de su ficha (o el que seleccione). En
   ambos casos el almacén debe ser de la sucursal de la terminal. Si no, avise al
   administrador: no podrá vender.
4. **La tasa del día está cargada** (si la empresa usa dólares u otra moneda). Si falta, el POS
   avisa y ofrece ir a **Tipos de Cambio**. Con el **cobro multi-moneda** activo, el POS **no se
   bloquea** por la tasa: sigue cobrando en **Bs** y solo bloquea los pagos en la divisa sin tasa
   (§4.13).
5. **No hay otra caja abierta en la misma terminal.** Si la hay, use esa sesión o pida que la
   cierren. Recuerde que **aparcar una venta en espera también exige caja abierta** (§7).
6. **Si su empresa usa contabilidad:** para un movimiento de caja necesitará la **cuenta de
   contrapartida**; el modal muestra la **Cuenta de Caja (mapeo INCOMING_PAYMENT / CASH)** y, si el
   mapeo falta, avisa que el movimiento no se podrá registrar. Consulte al supervisor o al contador
   si no sabe qué contrapartida elegir.
7. **La terminal puede traer configurados** un **almacén**, una **serie de facturación**, un
   **formato de impresión** (**Rollo**, **Carta** o **Media carta**) y la **impresión y el cajón**
   (impresora, agente local, ancho del rollo, copias, si tiene cajón y si abre en cada cobro).
   Usted no los elige: el POS aplica lo que administración configuró. Si el POS muestra un
   almacén distinto al de su ficha, es el de la terminal. El **ticket**, el **Corte X** y el
   **Cierre Z** salen en el formato del terminal (o en **rollo** si el terminal no tiene formato
   configurado). Si la terminal tiene **cajón**, verá el botón **«Abrir cajón»** y el cajón se
   abrirá solo en cada cobro si así está configurado (§4.10).
8. **Si su empresa usa delivery**, el modo **«Delivery»** aparece en el POS solo si administración
   lo habilitó y configuró (zonas, tarifas, artículo de servicio de envío, repartidor, mínimo y
   envío gratis). Usted no configura nada de eso; si al crear un reparto el POS le avisa que falta
   una zona, el artículo de envío o el mínimo, avise a administración (§4.12). Recuerde que
   **crear, despachar, entregar, marcar no entregado y cancelar exigen caja abierta** en la
   terminal.
9. **Si su empresa usa cobro en moneda extranjera**, el POS muestra un **selector de moneda** en
   cada fila de pago y avisa **`Tasa del día pendiente para USD: solo se cobra en moneda local.`**
   si falta la tasa de una divisa habilitada. Usted **no configura** monedas ni carga tasas: eso es
   de administración (**Monedas y tasas**, `/pos-currency`) y del **responsable de tasas**
    (**Tesorería → Tipos de cambio**). Si va a recibir efectivo en divisa o dar vuelto en la misma
    divisa, cargue el **fondo en divisas** al abrir la caja (§4.13).
10. **Si su empresa usa contingencia offline**, el POS muestra el **indicador de conexión** (**«En
    línea» / «Sin conexión»**) y el botón **«Contingencia»** (solo si administración la habilitó y
    configuró el cliente de contingencia). Para poder vender sin red necesita: **caja abierta**,
    **catálogo de contingencia actualizado en este navegador** (con red: `/pos-offline` →
    **«Actualizar catálogo»**) y la **pestaña del POS abierta** (no hay app/PWA: recargar sin red
    deja el POS sin cargar). Usted **no configura** la contingencia ni los topes: eso es de
    administración en **Contingencia offline** (`/pos-offline`) (§4.14).

11. **Si su empresa factura en moneda extranjera**, el checkout muestra **«Factura en»** (moneda
    local por defecto o una divisa facturable). Usted **no configura** nada: activarla es de
    administración en **Monedas y tasas → Facturación en moneda extranjera**, y la tasa la carga el
    responsable de tasas. Si el cliente pide **factura en dólares**, elija la divisa en **«Factura
    en»** y cobre en esa divisa (efectivo con vuelto en USD, tarjeta, transferencia, QR o crédito);
    no se admite lealtad, propina, delivery ni descuento/precio manual en esa factura (§4.15).

12. **Si su empresa usa delivery avanzado (2.6-b)**, el modal de reparto puede mostrar **«Distancia
    (km)»** (tarifa por distancia), **«Canal del reparto»** (Mostrador (POS) / App externa),
    **«App externa»**, **«Referencia del pedido (opcional)»** (canal externo), la **propina real** o
    la nota de **reserva de stock** en COD. Usted no configura nada: son interruptores de
    administración en **Delivery → Configuración**. Revise la sección **§4.16** antes de operar un
    reparto con estas opciones.

---

## 2. Abrir la caja

1. Entre a **Ventas → Punto de venta → POS**.
2. Elija su **terminal** arriba.
3. Si dice **Caja cerrada**, pulse **Abrir caja**.
4. Escriba el **saldo inicial en efectivo** (el fondo con el que empieza el turno) y pulse
   **Abrir**. Si va a operar con **efectivo en divisa**, complete también **«Fondo en divisas
   (opcional)»** con **«Agregar divisa»** (una fila por divisa; §4.13).
5. Debe quedar **Caja abierta**. Si dice que la terminal ya tiene una sesión abierta, no abra otra:
   use la que está abierta.

Con la caja abierta ya puede **vender** (§3), **guardar un pedido o una cotización** (§6),
**aparcar ventas en espera** (§7), **crear y operar repartos de delivery** (§4.12), **registrar
movimientos de caja** (§10), **cobrar en divisa y operar la caja por moneda** (§4.13) y sacar un
**Corte X** (§11). Con la caja abierta y el catálogo actualizado también puede **entrar a
contingencia y vender sin conexión** (§4.14): la venta offline pertenece a la **sesión abierta**
cacheada al entrar.

---

## 3. Vender (5 pasos)

1. **Elija el cliente.** Si el POS ya muestra al **Consumidor final**, puede dejarlo así; si no,
   seleccione el cliente. Si el cliente **no existe**, pulse **«+ Nuevo cliente»** y cárguelo en el
   POS (nombre/razón social y NIT/documento obligatorios; teléfono y email opcionales; ver §4.5):
   queda seleccionado en la venta. Para **vender a crédito (fiado)** el cliente tiene que estar
   **identificado y activo**: al consumidor final no se le ofrece crédito.
2. **Agregue los artículos:** búsquelos por nombre/código, pase el **lector de código de barras** o
   toque la tarjeta del producto. Ajuste **cantidad**, **unidad de medida**, **descuento**, **lote**
   o **serie** si hace falta y pulse **Agregar al carrito**. Si captura un **descuento manual**,
   revise el tope y, si lo supera, pida autorización al supervisor (§4.6).
3. **Revise el carrito** (botón flotante o **Cobrar**): cantidades, descuentos, subtotal, IVA y
   total. Si un artículo maneja lote o serie, use **Asignar lotes/series**.
4. **Elija el tipo de factura y cobre:**
   - **Factura directa:** el cliente se lleva la mercadería ahora; **descuenta inventario**.
   - **Factura con entrega pendiente:** la mercadería se entrega después; **no descuenta
     inventario** (lo hace la entrega).
   - Agregue el o los **medios de pago** (ver §4): efectivo, tarjeta, transferencia, **QR**,
     **abono del cliente** o **crédito (fiado)**. Puede cobrar una **parte** y dejar el resto a
     crédito; el checkout muestra **Total**, **Pagado**, **A crédito** y **Restante**.
   - Si el cliente deja **propina**, complétela en el bloque **Propina** (§4.9): monto editable o
     botones **5 % / 10 % / 15 % / Sin propina**, **Forma de pago de la propina** y **Total a
     pagar**. La propina se cobra **aparte** de la venta: no cambia **Pagado**, **A crédito**,
     **Restante** ni el vuelto.
5. Pulse **Completar Venta**. Si todo está bien, aparece **¡Venta Exitosa!** con el código. Pulse
   **Imprimir ticket** para abrir el PDF del ticket (en el **formato de su terminal**: **Rollo** o
   **Carta**; si el terminal no tiene formato configurado, **rollo**) y luego **Nueva Venta**.

> **Ojo con la factura directa:** mueve stock en el acto. Si la mercadería se va a entregar
> después, elija **Factura con entrega pendiente**.

> **Ojo con el crédito:** el **crédito (fiado)** no es un pago: la factura queda **Abierta** con
> saldo pendiente en CxC y el cajón no lo recibe. El saldo se cobra después en **Tesorería →
> Pagos Recibidos**, no desde el POS. El **QR** se registra con su referencia, pero **no** confirma
> la acreditación del banco (conciliación manual).
>
> **Si el cliente no compra ahora:** no emita factura; cambie el **modo de venta** a **«Pedido»**
> o **«Cotización»** y guarde el carrito (§6). «Vender» es el modo por defecto y el flujo de esta
> sección.

---

## 4. Cobrar: efectivo, mixto, pago parcial, crédito, QR y propina

En **Finalizar Venta** el checkout muestra siempre cuatro totales: **Total**, **Pagado**, **A
crédito** y **Restante**. **Pagado** es lo que el cliente paga con medios que mueven dinero
(efectivo, tarjeta, transferencia, QR y abono); **A crédito** es lo que queda fiado; **Restante**
es lo que falta. **Completar Venta** se habilita recién cuando **Pagado + A crédito = Total**; si
falta verá «Faltan Bs X por cobrar o asignar a crédito.» y si se pasa, «El pago excede el total.».

> **La propina no es un pago de la venta.** El bloque **Propina** (§4.9) se agrega **aparte**: los
> **Métodos de Pago** siguen cubriendo **exactamente el Total** y la propina se suma en **Total a
> pagar** (`Total + Propina`). No agregue la propina como una fila de pago ni sume la propina al
> **Monto** de un medio.

Los botones para agregar medios son **Efectivo**, **Tarjeta**, **Transferencia**, **QR** (si está
permitido), **Abono del cliente** (si el cliente tiene abonos con saldo) y **Crédito (fiado)**
(solo cliente identificado y activo). Puede mezclar los que necesite.

### 4.1 Efectivo, mixto y vuelto

- **Efectivo:** escriba el **Monto** que cubre la venta y, si el cliente entregó más, escriba lo
  que entregó en **Recibido**. La pantalla muestra el **Cambio**; el monto que se imputa a la
  venta es el **Monto**, no lo recibido.
- **Moneda extranjera (si el cobro multi-moneda está activo):** cada fila de pago tiene un
  **selector `Moneda`**. Con **USD** y **Efectivo**, según la política de vuelto: vuelto en **Bs**
  (`LOCAL`, lo habitual) → escriba **`Recibido (USD)`** y el POS muestra la tasa, el equivalente,
  lo aplicado y el **`Vuelto: Bs …`**; vuelto en **USD** (`PAYMENT`) → escriba **`Monto (USD)`** y
  **`Recibido (USD)`**, y el POS muestra **`Vuelto: USD … (Bs …)`**. Con **Tarjeta,
  Transferencia o QR** en USD, escriba **`Monto (USD)`** y el **`Equivalente: Bs …`**; no hay
  vuelto. Los totales **Total / Pagado / Restante** siguen en **Bs** y se muestra **Pagado por
  moneda**. Detalle, ejemplos y tope en **§4.13**.
- **Tarjeta o transferencia:** escriba el **Monto** y la **Referencia** (número de voucher o de
  transferencia; opcional).
- **Abono del cliente:** si el cliente tiene un anticipo con saldo, aparece **Abono del cliente**;
  elija el abono y el importe a usar.
- **Pago mixto:** agregue varios medios (por ejemplo efectivo + tarjeta + QR + abono) hasta que
  **Pagado + A crédito** iguale el **Total**.
- **Si se pasa de monto:** el sistema rechaza el pago excedido. No escriba de más en **Monto**:
  escriba el importe de la venta y ponga lo que recibió en **Recibido**.

### 4.2 Cobrar en partes (pago parcial)

El cliente paga una **parte** y el resto queda para después (a **crédito** o con otro medio):

> **Ojo: al abrir el checkout, el POS precarga Efectivo por el Total.** Si pulsa **Crédito (fiado)**
> con ese efectivo por defecto como único pago, el POS **reemplaza el efectivo por el crédito** y
> la venta queda **100 % a crédito**. Para cobrar en partes, baje primero el **Efectivo** a la
> parte que el cliente paga y luego agregue **Crédito (fiado)** (toma el restante); o agregue el
> crédito y baje el **Monto** a fiar, y agregue después Efectivo/Tarjeta/QR por el restante.

1. Si el checkout abrió con **Efectivo** por el Total, baje el **Monto** de efectivo a la **parte**
   que el cliente paga (o quite la fila si no paga nada en efectivo).
2. Mire **Pagado** y **Restante**: lo que falta.
3. Pulse **Crédito (fiado)** y escriba el **Monto** a fiar o use **Asignar restante a crédito**
   (lleva a la fila de crédito lo que falta para igualar el **Total**).
4. Verifique **Total = Pagado + A crédito** y que **Restante** sea 0.
5. Pulse **Completar Venta**.

**Ejemplo:** total **Bs 100,00**; el cliente paga **Bs 60,00** en efectivo y **Bs 40,00** a
crédito. La pantalla muestra **Total 100,00 · Pagado 60,00 · A crédito 40,00 · Restante 0,00**.
El cajón suma solo **Bs 60,00**; la factura queda **Abierta** con **saldo pendiente** de Bs 40,00
en CxC, que se cobra después en **Tesorería → Pagos Recibidos** (no desde el POS).

> **El crédito no es un cobro.** No aparece como **Pagado** ni en **Pagos Recibidos** como cobro;
> queda como saldo de la factura. Si el cliente paga con **Abono del cliente**, el abono sí se
> aplica; el resto puede ir a crédito.

### 4.3 Vender a crédito (fiado): cliente, cupo, política y autorización

Una venta a **crédito (fiado)** deja una parte del total pendiente de pago y la factura
**Abierta** con saldo en CxC. **No** toca el cajón ni el arqueo.

**Solo cliente identificado y activo.** No se vende a crédito al **consumidor final** (cliente
genérico) ni a un cliente **inactivo**, **bloqueado** o fuera de vigencia. En esos casos el botón
**Crédito (fiado)** no aparece y verá uno de estos avisos:

- «El crédito requiere un cliente identificado; no está disponible para el consumidor final.»
- «El cliente no está activo; el crédito no está disponible.»
- «El cliente está bloqueado; el crédito no está disponible.»

> **Venta 100 % a crédito:** con el checkout recién abierto (Efectivo precargado por el Total),
> pulse **Crédito (fiado)**: el POS **reemplaza** el efectivo por el crédito por el Total. Para una
> venta mixta, vea **§4.2**.

**El panel de cupo.** Con un cliente identificado y activo, el checkout muestra **Cupo del cliente** con
**Cupo**, **Consumido**, **Disponible**, **Política** y **A crédito** (lo fiado en esta venta).
Esos números son los del cliente (no los inventa el POS).

**La política de la empresa** decide qué pasa si el crédito excede el cupo:

| Si… | Verá | ¿Puede completar? |
|---|---|---|
| El crédito está dentro del cupo | «El crédito está dentro del cupo disponible.» | **Sí** |
| El cliente no tiene cupo, o la política está **Desactivada (off)** | «Sin cupo configurado / política desactivada: el POS no inventa un cupo; el fiado se registra sin control.» | **Sí** |
| La política es **Avisar (warn)** y se excede | «El crédito excede el cupo disponible (Bs X). La política es “avisar”: se permite.» | **Sí** |
| La política es **Bloquear (block)** y se excede | «El crédito excede el cupo disponible (Bs X). La política es “bloquear”: se requiere autorización de un supervisor con pos:supervisor + credit:override.» | **No** hasta que un supervisor autorice |

**Autorización de excepción (cuando bloquea).** Si la política es **Bloquear** y el crédito
excede el cupo, el checkout muestra el bloque **Autorización de excepción**:

1. Escriba el **Motivo de la excepción** (obligatorio; por ejemplo «compra autorizada por
   gerencia — cliente estratégico»).
2. Pida a un **supervisor** (con rol `POS_SUPERVISOR` y **`pos:supervisor` + `credit:override`**, o
   a un administrador `*:*`) que escriba su **Usuario del supervisor** y **Contraseña**. Un
   vendedor con solo `credit:override` (sin `pos:supervisor`) no autoriza: el backend responde 403.
3. Pulse **Autorizar excepción (supervisor)** (el botón se habilita recién con motivo, usuario y
   contraseña completos). Cuando dice **«Excepción autorizada por <usuario>.»** recién se habilita
   **Completar Venta**. La validez real la comprueba el backend al confirmar; si la rechaza, el
   error sale en el popup y hay que volver a autorizar.

Se piden **siempre** supervisor y motivo (también al administrador): no hay atajo de solo motivo.
**Toda excepción la autoriza un supervisor** (`pos:supervisor` + el permiso específico; el admin
`*:*` pasa): un vendedor con solo el permiso específico no autoriza y recibe 403. Usted **no**
puede autorizar con sus credenciales de cajero. Si el backend rechaza la excepción,
el popup muestra el mensaje («El motivo de la excepción de crédito es obligatorio», «La excepción
de crédito requiere autorización de supervisor con motivo (pos:supervisor + credit:override).» o
«El supervisor no tiene permiso para autorizar excepciones de crédito (credit:override).»). Si un
supervisor no tiene `credit:override`
(por ejemplo, un `POS_SUPERVISOR` antiguo sin re-sembrar), llame a un administrador.

**Después de la venta:** el modal de éxito muestra **«A crédito: Bs X · Saldo pendiente: Bs X»**
y la factura queda **Abierta** con saldo en CxC. Ese saldo **no se cobra desde el POS**: se cobra
en **Tesorería → Pagos Recibidos** aplicándolo a la factura. El crédito no cambia el IVA ni el
arqueo; la excepción queda auditada (motivo, supervisor y números del cupo).

### 4.4 Cobrar con QR

**QR** es un pago **registrado** con una **referencia**; **no hay integración bancaria**: el POS
anota el pago, **no** confirma que el banco lo haya acreditado. La conciliación es **manual**.

1. Pulse **QR** (si no aparece, el ajuste **Permitir pago QR** está desactivado en Ajustes → POS,
   sección **POS — Pago QR**; verá «El pago QR está deshabilitado en la configuración del POS.»).
2. Escriba el **Monto** y la **Referencia \*** en el campo **«N° de operación / referencia»**.
   **La referencia es obligatoria** y se guarda sin espacios sobrantes: si falta o queda en
   blanco, verá «El pago QR requiere una referencia para conciliar.».
3. Lea el aviso: **«QR: el POS registra el pago con su referencia; no hay integración bancaria ni
   confirmación automática de la acreditación. La conciliación es manual.»**
4. Puede agregar **más de un pago QR** (cada uno con su referencia) o mezclarlo con otros medios.
5. Complete la venta. El pago queda como cobro **QR** y la referencia se ve en **Tesorería →
   Pagos Recibidos**.

**Para su caja:** el **QR no entra al cajón** y **no cambia el efectivo esperado** (solo suma
efectivo). Sí aparece en el **desglose por método** de la sesión, del Corte X, del Cierre Z y del
Reporte de caja. La **conciliación** con el extracto del banco es manual (pida el extracto al
supervisor/contador). El QR **no** es un destino de **Devolver abono**.

### 4.5 Crear un cliente nuevo en el POS

Si el cliente no existe, no hace falta salir del POS:

1. Pulse **«+ Nuevo cliente»**, junto al selector de cliente (barra de búsqueda del POS, pestaña
   **Productos**).
2. En el modal **«Nuevo cliente»** complete:
   - **Nombre / Razón social** (obligatorio, 2 a 200 caracteres).
   - **NIT / Documento** (obligatorio, hasta 30 caracteres).
   - **Teléfono** (opcional, hasta 30 caracteres).
   - **Email** (opcional, con formato de correo).
3. Pulse **Crear cliente**. El cliente queda **seleccionado** en la venta y verá el aviso
   **«Cliente <nombre> creado y seleccionado»**. El carrito no se pierde (los artículos se
   conservan), pero al cambiar de cliente se recalculan los precios y se invalidan las
   autorizaciones y los precios manuales, como en cualquier cambio de cliente.

**Ojo:**

- Si ya existe un cliente con ese NIT/documento verá **«Ya existe un cliente con el documento/NIT
  …»** y **no se crea** un duplicado: busque y seleccione al cliente existente o corrija el
  documento.
- Solo se capturan esos cuatro datos. El **cupo**, las cuentas, el tipo y las condiciones se
  editan en **Datos Maestros → Partners** (cap. 04); el POS no edita la ficha.
- No necesita permiso de socios: el alta rápida usa el permiso de vender (`pos:create`).

### 4.6 Descuento manual: tope y autorización

**El descuento automático no cuenta.** El descuento que ponen las listas, los acuerdos y los
grupos de artículos lo resuelve el sistema y se prellena en la línea; **no** se compara con el tope
ni pide supervisor. El que se compara es el **descuento manual** que usted escribe.

1. En el modal del artículo, en **Descuento**, escriba un **%** o un **Monto**. Debajo verá
   **«Tope de descuento manual: X%»** (lo configura la empresa en Ajustes → POS, sección **POS —
   Descuento manual**; por defecto **0 %**).
2. Si el descuento manual **no supera** el tope, se aplica sin más.
3. Si lo **supera**, el modal avisa **«Requiere autorización de supervisor»**, la línea del
   carrito lleva el mismo aviso y, en el checkout, se activa el bloque **«Autorización de
   excepción»**:
   - Escriba el **Motivo del descuento (opcional)** si quiere dejar constancia.
   - Pida a un **supervisor** con **`pos:supervisor` + `discounts:authorize`** (o a un
     administrador `*:*`) que escriba su **Usuario del supervisor** y **Contraseña**. Un vendedor
     con solo `discounts:authorize` no autoriza (403).
   - Pulse **«Autorizar excepción (supervisor)»**. Cuando diga **«Excepción autorizada por
     <usuario>.»** recién se habilita **Completar Venta**.
4. **La autorización está atada al descuento:** si cambia el descuento, la cantidad o el cliente,
   debe autorizarla de nuevo. Sin autorización, el backend **rechaza la venta** (403).

**Ejemplo:** tope 10 % y usted captura 15 % → requiere supervisor. Con tope **0 %** (el default),
**cualquier** descuento manual mayor que 0 requiere supervisor. El descuento que el sistema aplica
solo (listas/acuerdos/grupos) no dispara el aviso.

### 4.7 Cambiar un precio (solo supervisor)

El **precio de la línea está bloqueado** para el cajero (se ve solo lectura). Para fijar otro
precio:

1. En la línea, pulse **«Cambiar precio (supervisor)»**.
2. En el modal **«Precio manual (supervisor)»** verá **«Precio original: Bs X»** (el precio por
   unidad que habría aplicado el sistema antes del cambio; y, si la línea ya tiene precio manual,
   **«Precio autorizado actual: Bs Y»**); escriba el **Nuevo precio**
   (mayor que 0) y el **Motivo del precio manual** (obligatorio). Si su usuario no puede autorizar
   por sí mismo (`pos:supervisor` + `sales:price-override`; el admin `*:*` pasa), pida a un
   supervisor con **`pos:supervisor` + `sales:price-override`** que escriba su **Usuario del
   supervisor** y **Contraseña**. Un vendedor con solo `sales:price-override` no autoriza (403).
3. Pulse **«Aplicar precio»**. La línea queda con **«Precio manual autorizado»** y la traza
   **«Precio autorizado: Bs X (original: Bs Y) · Motivo: …»**; los totales se recalculan.

El **precio autorizado** es el que va a la factura, al IVA y al asiento, y el ticket muestra ese
precio; el **kardex** sigue valorizado al costo promedio (el precio de venta no cambia el costo).
El **descuento automático** de esa línea deja de aplicarse (el precio
autorizado es el precio final); un descuento manual que usted haya capturado sí corre sobre el
precio autorizado. Usted **no** puede fijar un precio ni por pantalla ni por API (sin la marca de
precio manual se ignora el precio que se envíe; con la marca sin permiso, el backend responde 403;
sin motivo, 400). La traza (precio original, precio autorizado, motivo y supervisor) queda en
auditoría.

Si el precio manual ya se autorizó con un supervisor, el POS reutiliza esas credenciales para las
demás excepciones de la venta (crédito/descuento); si cambia el cliente, los precios manuales se
quitan y las excepciones se vuelven a autorizar. Volver a editar el precio pide de nuevo el motivo
y, si su usuario no tiene el permiso, las credenciales del supervisor (el POS prellena las ya
capturadas en la venta).

### 4.8 Si el sistema pide supervisor

Pasa cuando la operación necesita una autorización que usted no tiene. **A quién pedírsela:**

| Operación que quiere hacer | A quién pedir autorización | Qué se pide |
|---|---|---|
| **Crédito (fiado)** que excede el cupo con la política en **Bloquear (`block`)** | Supervisor con **`pos:supervisor` + `credit:override`** (o admin `*:*`) | **Motivo de la excepción** (obligatorio) + usuario y contraseña del supervisor |
| **Descuento manual por encima del tope** | Supervisor con **`pos:supervisor` + `discounts:authorize`** (o admin `*:*`) | Usuario y contraseña; el motivo es **opcional** |
| **Precio manual** | Supervisor con **`pos:supervisor` + `sales:price-override`** (o admin `*:*`) | **Motivo del precio manual** (obligatorio) + supervisor salvo que quien captura tenga ambos permisos |
| **Anular** una factura (dentro del plazo) | Supervisor con `pos:supervisor` y `sale-invoices:cancel` | Usuario, contraseña y motivo |
| **Devolver / Acreditar** (NC parcial) | Supervisor con `pos:supervisor` y `sales-credit-notes:create` | Usuario, contraseña y motivo de la NC |
| **Retiro / Entrega de turno** o **anular un movimiento** de caja | Supervisor con `pos:supervisor` | Usuario y contraseña; motivo de la anulación |
| **Ver el arqueo ciego o el Reporte de caja** | No es una autorización: el reporte es solo de supervisor | Use un usuario `POS_SUPERVISOR` o administrador; el cajero no ve el reporte |
| **Configurar el terminal** (almacén, serie, formato) | Administración del POS | No es una operación del cajero: pida que lo configuren en **Terminales POS** |

**Qué hacer:**

1. Llame al supervisor y pídale que escriba **su** usuario y contraseña (no las suyas): si escribe
   sus credenciales de cajero, el sistema responde **403**.
2. Si la venta tiene **varias** excepciones (crédito + descuento + precio), un **mismo supervisor**
   puede cubrirlas todas si reúne `pos:supervisor` + los permisos específicos; si le falta uno, el
   sistema lo dice nombrando `pos:supervisor` y el permiso (`credit:override`,
   `discounts:authorize` o `sales:price-override`). **Toda excepción exige un autorizador
   supervisor**: un vendedor con solo el permiso específico recibe **403** y debe pedir supervisor.
3. Si el backend rechaza la autorización, el popup muestra el error y el checkout queda abierto con
   el carrito intacto: corrija o repita la autorización.
4. Si no hay supervisor disponible: baje el descuento al tope, no cambie el precio o cobre con
   otros medios. **No comparta contraseñas** ni pida a otro cajero que autorice con las suyas.
5. Si un supervisor no puede autorizar un descuento o un precio y su rol es `POS_SUPERVISOR`, puede
   que a su rol le falte `discounts:authorize` o `sales:price-override`: la migración de datos del
   1.4 los backfillea en los `POS_SUPERVISOR` existentes; si aun así falta, pida que **re-siembren**
   el tenant, que revisen el rol en **Roles** o que autorice un administrador.

**Errores comunes de cobro**

| Lo que ve | Qué hacer |
|---|---|
| «Faltan Bs X por cobrar o asignar a crédito.» | Agregue un medio, suba el monto o pulse **Asignar restante a crédito** (si el cliente puede). |
| «El pago excede el total.» | Corrija el **Monto**; para el vuelto use **Recibido** (no escriba de más en **Monto**). |
| No aparece el botón **Crédito (fiado)** | El cliente es el **consumidor final**, está inactivo/bloqueado o ya hay una fila de crédito (solo se permite una). |
| «El monto a crédito debe ser mayor que 0.» | Escriba un monto mayor a cero o use **Asignar restante a crédito**. |
| «No hay saldo restante para asignar a crédito.» | La venta ya está cubierta por una combinación de pagos: no hace falta crédito. Complete con los medios cargados o reduzca un pago para dejar **Restante**. (Con el efectivo por defecto como único pago, el POS lo reemplaza por el crédito.) |
| «El crédito excede el cupo disponible (Bs X). La política es “bloquear”…» | Pida la **Autorización de excepción** (motivo + supervisor con `pos:supervisor` + `credit:override`) o cobre una parte mayor. |
| «El pago QR requiere una referencia para conciliar.» | Escriba la referencia (N° de operación). |
| No aparece el botón **QR** / «El pago QR está deshabilitado…» | El ajuste **Permitir pago QR** está desactivado; cobre con otro medio o pida que lo activen. |
| «El supervisor no tiene permiso para autorizar excepciones de crédito (credit:override).» | Llame a un supervisor con ese permiso o a un administrador (cap. 05). |
| La factura quedó **Abierta** con saldo y no se cobra desde el POS | Es el comportamiento esperado del crédito: cobre el saldo en **Tesorería → Pagos Recibidos**. |
| «Ya existe un cliente con el documento/NIT …» | Ese NIT/documento ya está en el maestro: busque y seleccione al cliente existente o corrija el documento; no se crea un duplicado. |
| «El descuento manual de la línea … supera el tope del cajero …» | El descuento manual supera el tope: pida la **Autorización de excepción** a un supervisor con `pos:supervisor` + `discounts:authorize` o baje el descuento al tope. Un vendedor con solo `discounts:authorize` no autoriza. El descuento automático no cuenta. |
| «El supervisor no tiene permiso para autorizar descuentos manuales sobre el tope (discounts:authorize).» | Llame a un supervisor con ese permiso o a un administrador; la migración 1.4 lo backfillea en los `POS_SUPERVISOR` existentes; si falta, pida que revisen el rol o re-siembren el tenant. |
| «La línea … pide un precio manual sin motivo…» | Complete **Motivo del precio manual** en «Cambiar precio (supervisor)». |
| «La línea … pide un precio manual y su usuario no es supervisor (pos:supervisor + sales:price-override)…» / «El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).» | El precio manual lo autoriza un supervisor con **`pos:supervisor` + `sales:price-override`** (o un administrador): llámelo; un vendedor con solo `sales:price-override` no autoriza. No intente fijar el precio con su usuario. |
| No aparece **«+ Nuevo cliente»** / no deja crear el cliente | Su usuario no tiene `pos:create` (el cajero lo tiene): pida el rol. El alta rápida no necesita permiso de socios. |

---

### 4.9 Propina en el cobro

**Qué es.** La **propina** es lo que el cliente deja al personal. Se registra en el checkout como
un **monto único** (por defecto 0), con su **forma de pago** (**Efectivo**, **Tarjeta**,
**Transferencia** o **QR**), y **se cobra aparte del total de la venta**: el cliente paga
`Total + Propina`. La propina **no** es un método de pago de la venta: los **Métodos de Pago**
siguen cubriendo **exactamente el Total** (`Pagado + A crédito = Total`); no agregue la propina al
**Monto** de un medio ni al **Recibido**. Es **ingreso de la empresa** (no se reparte entre el
personal) y se guarda en la misma factura.

**Paso a paso**

1. En **Finalizar Venta**, arme primero los **Métodos de Pago** hasta que **Pagado + A crédito =
   Total** (como siempre, §4).
2. En el bloque **Propina**, pulse un botón rápido **5 %**, **10 %** o **15 %** —calculan sobre el
   **Total venta** (`round(total × %, 2)`)— o escriba el **monto en Bs** a mano; **Sin propina**
   lo deja en **0**. El monto se puede corregir después.
3. Con propina mayor que 0, elija **Forma de pago de la propina**: **Efectivo** (por defecto),
   **Tarjeta**, **Transferencia** o **QR**. La propina **no pide una referencia propia** (no crea
   un cobro): la **Referencia** es la del pago de la venta si se cobra por tarjeta, transferencia
   o **QR** (en QR es obligatoria).
4. Revise el resumen: **Total venta** (la venta, sin propina), **Propina** y **Total a pagar**
   (`Total venta + Propina`). Verá el aviso
   **«La propina se cobra aparte del total de la venta y se registra con su forma de pago.»**; si
   eligió **Efectivo**, también **«Recibes Bs X de propina en efectivo.»**. Bajo el aviso se
   recuerda: **«Los pagos de la venta siguen cubriendo el total de la venta; el vuelto no cambia.»**.
5. Pulse **Completar Venta**. Se abre **¡Venta Exitosa!** con el código y el **total de la venta**
   (sin propina). Si hubo propina, el **ticket/PDF** la imprime aparte y el modal **Devolver /
   Acreditar** (post-venta) muestra **Propina** y **Total a pagar** (§4.9, «Qué se imprime»).
6. Si la venta falla por la propina (por ejemplo, la forma de pago no es válida), el popup muestra
   el mensaje del servidor, el checkout sigue **abierto** y el carrito **intacto**; corrija la
   propina y reintente.

> **La propina no cambia el vuelto ni el cuadre de pagos.** **Recibido** y **Cambio** se calculan
> contra el **Monto** del medio de pago de la venta; el **Total a pagar** solo agrega la propina.
> La propina arranca en **0** y **Efectivo** cada vez que se abre **Finalizar Venta**, al
> **completar** la venta o pulsar **Nueva Venta**, al **vaciar** el carrito, al **cambiar de
> modo** (**Pedido** / **Cotización**), al **aparcar** una venta, al **cargar un pedido** y al
> **repetir una venta**. La venta en espera y el pedido/cotización no guardan propina.

**Cuándo no se admite**

| Situación | Lo que verá (bloque deshabilitado con el motivo; el backend responde 400) |
|---|---|
| La venta tiene **algún pago a crédito (fiado)**, aunque sea parcial | **«La propina no se admite en ventas a crédito.»** |
| La factura es **de reserva** (**Factura con entrega pendiente**) | **«La propina no se admite en facturas de reserva.»** |
| Es una **venta menor** (Art. 16) | **«La propina no se admite en ventas menores.»** |

- **Sin tope ni motivo:** no hay un máximo ni un motivo que escribir; no hay propina **por
  ítem** (es un monto único sobre el total).
- **El Abono del cliente no es crédito:** una venta pagada con **Abono del cliente** (y, si queda
  saldo, con efectivo u otro medio) **sí** admite propina; solo el pago **Crédito (fiado)** la
  prohíbe.
- **Sin propina en pedidos ni cotizaciones** (no cobran; la propina se registra al convertirlos a
  venta) ni **fuera del POS** (**Ventas** no la captura).
- **Validaciones:** el monto debe ser **≥ 0** con hasta **2 decimales**, y la **forma de pago** es
  obligatoria cuando la propina es mayor que 0. Si la propina es 0, el método no importa.
- **Prohibiciones:** si ve el bloque deshabilitado, quite la propina (o el pago a crédito / la
  reserva / la venta menor) y complete la venta sin propina. **No es un permiso**: la propina la
  registra el cajero con `pos:create`.

**Qué se imprime**

- Con propina mayor que 0, el **ticket/PDF** (carta, media carta y rollo) muestra **«Propina:»** y **«Total a
  pagar:»** (`total + propina`) **aparte** del total fiscal: la factura sigue teniendo el **total
  de la venta** y la propina **no** integra la base de IVA.
- Sin propina, el ticket/PDF se ve **igual que antes**.
- El **PDF** del **Corte X / Cierre Z** muestra **Propinas:** y **Propinas en efectivo:** cuando la
  hubo (y la columna **Propinas** del desglose); el **Reporte de caja** (solo supervisor) la
  publica aparte en su **CSV/PDF/API** y en **Por método**. En las pantallas de sesiones/reporte
  no hay fila/columna «Propinas» aparte: el **Efectivo**, el **Esperado** y el **Monto** ya la
  incluyen.

**Anular vs Nota de Crédito**

| Corrección | ¿Revierte la propina? | Qué hacer |
|---|---|---|
| **Anular** la factura (dentro del plazo, con **supervisor**; §8) | **Sí** | La anulación revierte el asiento completo (incluida la propina) y los cobros aplicados; la factura queda **CANCELADA** y la propina en efectivo **deja de contar** en el arqueo. |
| **Devolver / Acreditar** (NC parcial o total; §9) | **No** | La NC acredita la venta (importes, IVA y CxC) pero la **propina sigue** en la factura, en el arqueo y en el reporte. Solo **Anular** la revierte. |

> **Regla de oro:** la propina corresponde al servicio ya prestado. Si el cliente devuelve la
> compra y hay que devolver **también** la propina, corresponde **Anular** (si está dentro del
> plazo); la **Nota de Crédito no la devuelve**.

**Arqueo y cierre de caja**

- La **propina en efectivo** **entra al cajón** y al **efectivo esperado**; la cobrada con
  **Tarjeta**, **Transferencia** o **QR** **no** entra al cajón y se concilia por su método.
- En el **PDF** del **Corte X** y del **Cierre Z** verá **Propinas:** y **Propinas en efectivo:**
  (y la columna **Propinas** del desglose); el **desglose por método** incluye la propina en su
  método. En la **pantalla** del detalle/cierre no hay una fila «Propinas» aparte: el **efectivo
  esperado** y el **Monto** del desglose ya la incluyen. **Ventas totales** sigue siendo el total
  de las ventas **sin** propina.
- Al **cerrar** (§13), si hay propina en efectivo, verifique en el **PDF del Z** que figure en
  **Propinas en efectivo:** y que el **esperado** la incluya. Si la diferencia no es cero y
  sospecha de la propina, revise que la factura con propina esté **activa** (no anulada) y que su
  **forma de pago** sea la correcta.

**Errores comunes de propina**

| Lo que ve | Qué hacer |
|---|---|
| «La propina no se admite en ventas a crédito.» | Hay una fila de **Crédito (fiado)**: quite la propina o cubra la venta con medios reales (sin crédito). |
| «La propina no se admite en facturas de reserva.» | La factura es **con entrega pendiente**: quite la propina o elija **Factura directa** si corresponde. |
| «La propina no se admite en ventas menores.» | Es una **venta menor** (cliente genérico y total bajo el umbral): cobre sin propina o use una factura normal. |
| «La propina (tipAmount) debe ser un número mayor o igual a cero.» / «La propina no puede tener más de dos decimales.» (mismo literal en el campo y en el backend) | Corrija el monto: número ≥ 0 con hasta dos decimales. |
| «La propina requiere indicar la forma de pago (cash, card, transfer o qr).» / «La forma de pago de la propina no es válida: use cash, card, transfer o qr.» (mismo literal en pantalla y en el backend) | Elija **Efectivo**, **Tarjeta**, **Transferencia** o **QR** con la propina mayor que 0 (por API, `cash`/`card`/`transfer`/`qr`). |
| La **propina en efectivo** no está en el esperado | Verifique que la **forma de pago de la propina** sea **Efectivo** y que la factura esté **activa** (no anulada); la de tarjeta/transferencia/QR no suma al cajón. El **PDF del X/Z** muestra **Propinas:** y **Propinas en efectivo:**; en pantalla el esperado y el **Monto** del desglose ya la incluyen. |
| La **NC** no devolvió la propina | Es el comportamiento esperado: la NC no revierte la propina; si corresponde devolverla, **Anule** la factura (con supervisor, dentro del plazo). |

> Manual completo: [cap. 13 §5.12 — Propina en el checkout](../user-manual/13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2)
> y [cap. 10 §5.5 — Propina en la caja](../user-manual/10-tesoreria.md#55-propina-en-la-caja-arqueo-corte-xz-y-reporte-de-caja).

---

### 4.10 Imprimir y abrir el cajón

**Qué cambia con la impresora y el cajón (Incremento 2.4).** La terminal puede imprimir de dos
formas: por el **navegador** (se abre el **PDF** y se imprime con el driver del sistema) o por el
**agente local** (impresora térmica **ESC/POS** de rollo **58/80 mm**, con **bytes en crudo**),
que además abre el **cajón**. **El cajón se abre siempre por el agente local**, aunque la terminal
imprima el ticket por navegador/PDF (el navegador no puede mandar el pulso). Usted no configura
nada de esto: lo define administración en
**Ventas → Punto de venta → Terminales POS** (sección **Impresión y cajón**). Si la terminal no
tiene cajón, no verá el botón **«Abrir cajón»** y el cajón no se abre.

**Imprimir el ticket**

1. Complete la venta (§4) y, en **¡Venta Exitosa!**, pulse **Imprimir ticket** (también puede
   reimprimirlo con **Ver/Imprimir** en la factura, §8).
2. Si la terminal usa **agente local** y formato **rollo**, el ticket sale por la impresora
   térmica y verá **«Ticket enviado a la impresora»**.
3. Si la terminal usa **navegador** (o el formato es **carta** o **media carta**, que siempre van
   por PDF), se abre el **PDF** en una pestaña; imprímalo desde allí. Si el navegador bloquea la
   ventana, permita ventanas emergentes para el dominio del ERP.
4. Si la impresora o el agente **fallan**, el POS **no bloquea** nada: se abre el **PDF
   equivalente** y verá **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**.
   La venta ya quedó registrada; si hace falta, reimprima después desde la factura.
5. El ticket tiene el **mismo contenido que el PDF** (empresa, líneas, subtotal, IVA, total,
   propina aparte, pagos). En el rollo ESC/POS los **acentos** salen transliterados (ASCII); el
   PDF los conserva. Si la venta llevó **propina**, se imprime aparte (**«Propina:»** y
   **«Total a pagar:»**).

**Corte X y Cierre Z**

- **Corte X** (cabecera del POS o fila de la sesión abierta): se genera con el formato de la
  terminal. En modo agente verá **«Corte X enviado a la impresora»**; si falla, se abre el PDF
  con el aviso de fallback. Si no se puede generar, **«No se pudo generar el Corte X»**. El
  Corte X **no** cierra la caja ni lleva sello (§11).
- **Cierre Z** (detalle de la sesión cerrada): igual, con **«Cierre Z enviado a la impresora»**
  o el fallback al PDF; si no se puede generar, **«No se pudo generar el cierre Z»**. La
  **reimpresión** conserva el sello **REIMPRESIÓN N° … — fecha/hora — usuario** y el contador
  (§13).
- Con **carta** o **media carta** el X/Z sale siempre por **PDF** aunque la terminal use agente.
- El formato (rollo/carta/media carta) y el ancho del rollo **no cambian** importes, arqueo ni
  sello: es la misma información del PDF.

**Abrir el cajón**

- **Automático en cada cobro:** si la terminal tiene **cajón** y está activado **Abrir el cajón
  en cada cobro**, al completar la venta el POS abre el cajón solo (según la configuración, **en
  cada cobro**, no solo en efectivo). **No bloquea** la venta ni el diálogo **¡Venta Exitosa!**:
  si el cajón no se abre, se conserva el éxito y verá **«No se pudo abrir el cajón: <motivo>»**.
- **Manual:** con la caja abierta, pulse **«Abrir cajón»** en la cabecera del POS. Si no hay
  caja abierta, el botón está **deshabilitado** con el tooltip **«Abre la caja para abrir el
  cajón»**; con caja abierta, el tooltip recuerda **«Abrir el cajón de la caja (se registra en la
  auditoría)»**. Avisos: **«Cajón abierto»** o **«No se pudo abrir el cajón: <motivo>»**; no
  bloquea nada.
- **Si no hay cajón configurado**, el botón no aparece y la apertura no se ofrece.
- **Auditoría:** cada apertura que ordena el POS (automática o manual) queda registrada como
  **`POS_DRAWER_OPEN`** (con su motivo **«Apertura de cajón por cobro»** o **«Apertura manual de
  cajón»**). El supervisor puede revisarla en **Administración → Acceso → Logs de auditoría**.
  Se audita la **orden** de apertura; que el cajón se haya abierto físicamente lo reporta el
  agente al POS y no se registra aparte. Si el agente falla después de ordenar la apertura, la
  intención queda auditada y usted ve el aviso de error.

**Si la impresora o el agente fallan**

| Lo que ve | Qué pasa | Qué hacer |
|---|---|---|
| **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** | El agente no está, no responde o la impresora falló; el POS abrió el PDF | Imprima el PDF; avise a soporte si persiste. La venta **no** se bloqueó |
| **«No se pudo abrir el cajón: <motivo>»** | El agente o la impresora del cajón falló, o el cajón no está conectado | La venta queda exitosa; avise a soporte; use **«Abrir cajón»** o abra el cajón manualmente si su hardware lo permite |
| **«No se pudo generar el Corte X»** / **«No se pudo generar el cierre Z»** | El backend no pudo generar el documento | Reintente; si persiste, avise al supervisor |
| **«Abre la caja para abrir el cajón»** (botón deshabilitado) | No hay sesión abierta en la terminal | Abra caja (§2); el cajón automático/manual exige caja abierta |
| **400** `La terminal no tiene cajón configurado.` | Se pidió abrir el cajón en una terminal sin cajón | Pida que habiliten **La terminal tiene cajón** en la terminal |
| **409** `Abre la caja para abrir el cajón.` | No hay sesión abierta del cajero en la terminal | Abra caja (§2) |
| **400** `La terminal no abre el cajón automáticamente en cada cobro.` | Se pidió apertura automática en una terminal con esa opción desactivada | Use **«Abrir cajón»** manual o pida que activen **Abrir el cajón en cada cobro** |
| **404** `La factura no es una factura del POS de esta terminal.` | La factura no es del POS de esa terminal o no es de la sesión abierta | Use la factura de la venta de esa terminal/sesión |

> **Regla de oro:** ni la impresora ni el cajón **bloquean la venta**. Si algo falla, el POS
> avisa, abre el PDF cuando corresponde y la venta queda registrada. **No hay ZPL**: una Zebra
> que solo hable ZPL se imprime por el driver/navegador (PDF). La instalación del agente y la
> configuración de la terminación son de administración/soporte; el detalle está en la
> [guía del agente de impresión](guia-agente-impresion-pos.md).

> Manual completo: [cap. 13 §5.13 — Impresión y cajón](../user-manual/13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2)
> y [cap. 10 §5.6 — Impresión y cajón](../user-manual/10-tesoreria.md#56-impresión-y-cajón-corte-xz-y-auditoría-de-aperturas).

---

### 4.11 Puntos, cupones y regalos en el cobro

**Qué es.** Si administración **activó el programa de lealtad** en **Lealtad y promociones**
(`/pos-loyalty`), el POS suma tres cosas al cobro:

- **Puntos:** el cliente **acumula puntos** al comprar (automático, con cliente identificado) y
  puede **canjearlos** como descuento en una venta futura.
- **Cupones:** el cliente presenta un **código** que aplica un **descuento** (monto o porcentaje)
  o agrega un **regalo**. **Un solo cupón por venta.**
- **Regalos:** líneas a **precio 0** (por un **cupón de regalo** o **manuales**). El regalo **no**
  cambia el total, pero **mueve stock** y queda en el kardex.

**Si el programa está apagado** (o la empresa no lo configuró), el POS se ve **igual que antes**:
no aparece el chip de puntos, ni el campo de cupón, ni «Canjear puntos», ni «Agregar regalo». No
es un error ni un permiso. **Cupón y puntos no piden supervisor** (son descuentos comerciales y
no cuentan contra el tope del descuento manual); el **regalo manual** sí puede pedir supervisor
(§ «Regalos»).

**Antes de empezar**

1. **Elija al cliente.** Al seleccionar un **cliente identificado**, el POS consulta su saldo y
   muestra un chip/aviso **`Puntos: N`**. Sin cliente identificado (o con consumidor final) no se
   muestra el saldo y **no se puede canjear**; además, al consumidor final **no se le acumulan**
   puntos.
2. **Arme el carrito** como siempre (§3). La lealtad se aplica **antes** de calcular la propina y
   de completar la venta.

**Paso a paso**

1. **Cupón (opcional):** en el carrito/checkout, escriba el **Código de cupón** y pulse
   **Aplicar**; verá **`Cupón <code>: −Bs X`** o el regalo agregado. **Quitar** lo retira. El POS
   valida el cupón con la **vista previa** (no escribe nada) y muestra el literal si no aplica
   (código inexistente/inactivo, fuera de vigencia, compra mínima no alcanzada, cupón agotado,
   cliente no identificado, no acumulable con puntos, etc.). **Un cupón por venta.**
2. **Puntos (opcional):** en el checkout, use **Canjear puntos** (input/stepper con el
   **disponible**, el **mínimo**, el **paso** y el **máximo**); verá **`−Bs X`**. El canje está
   **separado** del descuento manual. Respete el mínimo, el paso (múltiplos) y el tope `%` de la
   venta; si el cliente no tiene saldo suficiente, el POS lo avisa.
3. **Regalos (opcional):** pulse **Agregar regalo** y en el modal elija **artículo**, **cantidad**
   y escriba el **motivo** (obligatorio, 1..120 caracteres). Puede agregar **varios** regalos;
   quite los que no correspondan desde la lista. Si la configuración exige supervisor
   (`manualGiftRequiresSupervisor`), el modal pide **Usuario del supervisor** y **Contraseña** de
   un usuario con `pos:supervisor` (el administrador `*:*` pasa); si usted mismo tiene
   `pos:supervisor`, use **sus propias credenciales** (no hace falta un segundo usuario).
4. **Revise los totales:** el resumen separa **Descuento cupón**, **Descuento puntos** y
   **Regalos (0.00)** del **descuento manual**. El **Total** de la venta **baja** por cupón y
   puntos; los regalos **no** cambian el total. La **propina** se calcula sobre el **total ya
   descontado** y **Total a pagar** = total + propina.
5. **Pulse Completar Venta.** La respuesta guarda la lealtad en la factura y el POS muestra
   **¡Venta Exitosa!**; en el **post-venta** verá **Descuento cupón**, **Descuento puntos**,
   **Regalos**, **Puntos ganados: N** y **Puntos canjeados: N**. El **ticket/PDF** imprime
   **`Descuento cupón:`** y **`Descuento puntos:`** (solo si son > 0, después de `Descuento:`),
   las líneas de regalo (`Regalo: <artículo> — <motivo>`) y **`Puntos ganados:`** (solo si > 0,
   después de `TOTAL:`). Las ventas **sin lealtad** salen
   **igual que antes**.

> **Si cambia el carrito, revise otra vez la lealtad.** La vista previa se recalcula con la base
> del carrito; si agrega o quita artículos, el cupón/puntos pueden dejar de aplicar (mínimo, tope,
> saldo) y el POS lo avisa. La base de evaluación es el **carrito normal** (sin los regalos); los
> regalos no reciben descuento ni cambian el total. Si un cupón es de **regalo (`GIFT`)**, la
> línea del regalo aparece al aplicarlo, con el motivo **`Regalo con cupón <CODE>`**.
> Cerrar el checkout con **Cancelar** **no** borra la lealtad aplicada: al reabrirlo sigue ahí y se
> revalida contra la base. **Vaciar** el carrito, cambiar de cliente, convertir a pedido/cotización,
> aparcar/retomar o pasar a reserva/venta menor sí retiran la selección.

> **Cómo se calcula (ejemplo con los defaults).** Venta de **1 artículo de Bs 100,00** (IVA
> 13 % SIN incluido: IVA 13,00; neto 87,00), cliente identificado, `pointsPerCurrencyUnit = 1`,
> `FLOOR`, `pointValue = 0,01`, mínimo/paso 100, tope 50 %:
>
> - **Cupón `BIENVENIDA10` (10 %, mínimo Bs 50):** descuento **Bs 10,00** → total **Bs 90,00**
>   (IVA 11,70; neto 78,30).
> - **500 puntos:** descuento **Bs 5,00** (500 × 0,01) → con el cupón, total **Bs 85,00**
>   (IVA 11,05; neto 73,95). El máximo canjeable es **5000 puntos** (50 % de Bs 100,00 = Bs 50,00).
> - **Regalo manual `TAZA` × 1:** línea a **Bs 0,00**; el total sigue **Bs 85,00**.
> - **Acumulación:** con `TOTAL`, la venta acumula `85 × 1 = 85` puntos; con `SUBTOTAL`, `73,95 → 73`
>   puntos. Si el cliente tenía 800, tras canjear 500 y ganar 85 queda con **385**.
>
> La **lealtad no cambia el arqueo**: el canje es un **descuento**, no un cobro; los regalos
> mueven stock y cuestan (COGS), pero no son un medio de pago.

**Cuándo no se puede aplicar**

| Situación | Lo que verá |
|---|---|
| El **programa** está apagado | El POS no muestra controles de lealtad; si llega una venta con lealtad, **400** `El programa de lealtad no está habilitado.` |
| **Venta menor** (Art. 16) | **400** `La lealtad no está disponible en ventas menores.` |
| **Factura de reserva** (entrega pendiente/FRV) | **400** `La lealtad no está disponible en facturas de reserva.` |
| Módulo **Puntos**, **Cupones** o **Regalos** apagado | **400** `Los puntos no están habilitados.` / `Los cupones no están habilitados.` / `Los regalos no están habilitados.` |
| **Canje** en venta a **crédito (fiado)** con `allowRedeemOnCredit = false` | **400** `Los puntos no se pueden canjear en ventas a crédito.` (el control de canje queda deshabilitado con el motivo) |
| **Cupón + puntos** con `couponStackWithPoints = false` o cupón no acumulable | **400** `El cupón no es acumulable con el canje de puntos.` |
| **Cupón por cliente** sin cliente identificado | **400** `Para usar este cupón se requiere un cliente identificado.` |
| **Canje** sin cliente identificado | **400** `Para canjear puntos se requiere un cliente identificado.` (el control queda deshabilitado con el motivo) |
| **Regalo manual** con `allowManualGift = false` | **400** `Los regalos manuales no están habilitados.` |
| **Venta solo de regalos** (sin artículo con importe) | **400** `La venta debe tener al menos un artículo con importe para aplicar lealtad.` |
| **Aparcar** una venta con cupón, puntos o regalos | El POS lo bloquea con **`Quita el cupón, los puntos y los regalos antes de aparcar la venta.`** |
| **Pedidos y cotizaciones** del POS | **Sin lealtad**: no se captura cupón/puntos/regalo; se aplica al convertir a venta |

**Si algo falla**

- Si el backend rechaza la lealtad, la venta **no se registra**, el checkout queda **abierto** y el
  carrito **intacto**; corrija o quite el cupón/puntos/regalo y reintente.
- **Errores frecuentes de cupón:** `El cupón no existe o no está activo.`, `El cupón no está
  vigente.` (fuera de `validFrom`..`validUntil`, que son inclusivos), `El cupón requiere una
  compra mínima de Bs <min>.`, `El cupón ya alcanzó su límite de usos.`, `Ya usaste este cupón el
  máximo de veces permitido.`, `El cupón no puede cubrir el total de la venta.`.
- **Errores frecuentes de puntos:** `Debe canjear al menos <min> puntos.`, `Los puntos a canjear
  deben ser múltiplos de <step>.`, `No hay puntos suficientes (disponibles: <n>).`, `Los puntos a
  canjear superan el máximo permitido para esta venta (máx. <max> puntos).`, `La cantidad de puntos
  a canjear debe ser un número entero mayor a cero.`.
- **Errores frecuentes de regalo:** `El regalo debe indicar un artículo y una cantidad entre 1 y
  <max>.`, `El regalo debe indicar un motivo (1 a 120 caracteres).`, `El artículo de regalo no
  existe o no está activo.`, `El artículo de regalo del cupón no está disponible.`, y **403**
  `Para agregar regalos manuales se requiere autorización de supervisor.`.
- **Otros:** `El cupón no puede cubrir el total de la venta.` (el descuento dejaría el total en 0),
  `El descuento total de la venta supera el importe de la venta.` (cupón + puntos superan la base)
  y `La venta debe tener al menos un artículo con importe para aplicar lealtad.` (venta solo de
  regalos). La validación del backend sigue este orden: programa → venta menor → reserva → módulos
  → base → cupón → puntos → acumulación cupón+puntos → descuento total → regalos → supervisor.
- Si la **vista previa** falla por red, el POS avisa; puede reintentar o quitar la lealtad. El
  backend revalida todo al confirmar.

**Anular y acreditar con lealtad**

| Corrección | Qué pasa con la lealtad |
|---|---|
| **Anular** la factura (con supervisor, dentro del plazo; §8) | Se revierten **todos** los puntos ganados, se restauran **todos** los canjeados y el **cupón vuelve a estar disponible**; el stock/COGS/asiento los revierte el motor (incluidas las líneas de regalo). |
| **Devolver / Acreditar** — **NC total** | Igual que la anulación: se revierten los ganados, se restauran los canjeados y se libera el cupón. |
| **Devolver / Acreditar** — **NC parcial** | Se revierte/restaura **solo la parte proporcional** (`floor(puntos × ratio)`, con `ratio = Σ NC / total de la factura`); el cupón **no** se libera hasta que el ratio llega a 1. |

> El saldo de puntos puede quedar **negativo** si el cliente ya gastó los puntos que se le
> revierten; el sistema lo permite. Revise el `AuditLog` **`POS_LOYALTY_REVERSAL`** si necesita el
> detalle. Los puntos y cupones **no** son caja: el arqueo y el Reporte de caja no cambian.

**Venta en espera.** No se puede **aparcar** una venta con cupón, puntos o regalos: el POS lo
bloquea con **`Quita el cupón, los puntos y los regalos antes de aparcar la venta.`**. Quite la
lealtad (o cobre la venta) antes de **Aparcar venta**. La venta en espera **no guarda** lealtad.

**Permisos.** Aplicar cupón, canjear puntos y agregar regalos usa **`pos:create`** (**sin permiso
nuevo**); el **regalo manual** pide `pos:supervisor` solo si la configuración lo exige; **ver** el
saldo (`Puntos: N`) y la ayuda usa `pos:view`. La **configuración** del programa y los cupones es
de administración (`pos:edit` en **Lealtad y promociones**); usted no la edita desde el POS.

> Manual completo: [cap. 13 §5.14 — Lealtad, cupones y regalos](../user-manual/13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2).
> Parametrización y ejemplos: [guía de lealtad, cupones y regalos](guia-lealtad-cupones-pos.md).
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §20.

### 4.12 Delivery: crear, despachar, entregar, no entregado y cancelar

Si su empresa **activó y configuró** el delivery (lo hace administración en **Ventas → Punto de
venta → Delivery**, `/pos-delivery`), el POS muestra el modo **«Delivery»** junto a **«Vender» /
«Pedido» / «Cotización»**. Si el programa está apagado, el POS se ve **igual que antes** y no hay
modo Delivery. Usted **no** configura el delivery: solo lo opera. **Crear, despachar, entregar,
marcar no entregado y cancelar exigen caja abierta** en la terminal (§2); **listar, ver, reportar y
descargar el comprobante no la exigen**.

> **Delivery avanzado (2.6-b, §4.16).** Si administración encendió **propina real**, **reserva de
> stock en COD**, **tarifa por distancia** o **canal externo / apps**, el modal de reparto muestra
> los campos nuevos (**Distancia (km)**, **Canal del reparto** / **App externa** / **Referencia del
> pedido (opcional)**), la leyenda de la propina cambia a **«Propina real: se cobra en efectivo al
> repartidor al entregar; no integra el total, los pagos, la factura ni el arqueo.»**, el POS
> puede **reservar stock** al crear un COD y el envío puede llevar **recargo por distancia**. Con
> todo apagado, el delivery es el de esta sección.

**Qué pide el reparto.** Un **cliente identificado y activo** (el consumidor final no sirve), los
**datos de entrega** (dirección, teléfono y referencia, según lo que exija la empresa), la **zona**
(que fija la **tarifa**), el **repartidor** (si la empresa exige repartidor para despachar), la
**hora prometida**, la **política de pago** y, si está habilitada, la **propina al repartidor**
(informativa). Los artículos deben ser **inventariables simples**: no se admiten artículos con
**lote/serie**, **kits** ni servicios (la línea de envío la agrega el sistema). No hay **lealtad
canjeable** (ni cupón, ni canje de puntos, ni regalos) ni **propina del cajero** en delivery; el
cliente **sí acumula puntos** automáticamente si el programa de lealtad está activo.

**Crear un reparto (paso a paso)**

1. **Elija el cliente** identificado y activo (puede crearlo con **«+ Nuevo cliente»**, §4.5). Sin
   cliente identificado el POS no deja continuar: **`El delivery requiere un cliente
   identificado.`**.
2. **Arme el carrito** con artículos inventariables simples. Si agrega un artículo con lote/serie,
   kit o servicio, el backend lo rechaza: **`El delivery solo admite artículos inventariables
   simples (sin lote, serie ni kit).`**. Al pie del carrito no verá **«Aparcar venta»** ni
   **«Asignar lotes/series»**; tampoco hay lealtad ni propina de cajero.
3. Pulse **«Continuar con delivery»** (en vez de «Cobrar»).
4. En el modal **«Datos de entrega»** complete:
   - **Dirección de entrega** (obligatoria si la empresa la exige), **Teléfono de contacto**
     (obligatorio si se exige) y **Referencia** (si se exige);
   - **Zona de envío** (solo aparecen las activas de la sucursal del terminal o globales);
   - **Repartidor (opcional)** (solo activos; puede asignarlo ahora o al pasar a **En camino**);
   - **Hora prometida** (el POS propone ahora + los minutos configurados; puede cambiarla, debe ser
     **futura** al crear);
   - **Política de pago** (**Contra entrega (COD)** o **Pagado al pedir (prepago)**, según lo que
     permita la empresa);
   - **Propina al repartidor (opcional)** (si está habilitada; es **informativa**, no suma al total)
     y **Notas de entrega (opcional)**.
5. Revise los totales: **Subtotal**, **Envío** (o **Envío (gratis)**, con valor **Gratis**) y
   **Total**; el POS avisa que el total definitivo lo confirma el backend. Si la base no
   alcanza el **pedido mínimo**, el POS avisa **`El pedido mínimo para delivery es Bs <min>.`**; si
   falta el artículo de servicio de envío, **`El envío requiere configurar el artículo de servicio
   de envío.`**; si la zona está inactiva, **`La zona de envío no existe o no está activa.`**.
6. Cobre o cree según la política:
   - **Contra entrega (COD):** **no** se cobra ahora. Pulse **«Crear reparto»**. Nace con estado
     **Pendiente** y los totales **estimados**; **no** hay factura, stock, asiento ni cobro
     todavía. No agregue pagos: **`Los pagos se registran al entregar en un reparto contra
     entrega.`**.
   - **Prepago:** en el bloque **Pagos** agregue los medios (**Efectivo**, **Tarjeta**,
     **Transferencia**, **QR**) que **sumen el Total** y pulse **«Cobrar y crear reparto»**. Se
     crea la **factura POS** en ese momento (stock, asiento, cobro y arqueo de la sesión) y el
     reparto queda **Pendiente** con su factura. Si los pagos no suman el total: **`Los pagos deben
     sumar el total de la venta (Bs <total>).`**.
7. Al crear verá **«Reparto DEL-000001 creado»** (con el código real); el carrito se **limpia** y
   el reparto queda en la lista.

> Los medios del reparto son **efectivo, tarjeta, transferencia o QR**; **no** se admite **crédito
> (fiado)** ni **abono/anticipo**: **`El delivery solo admite pagos en efectivo, tarjeta,
> transferencia o QR.`**. El pago contra entrega es **único** (puede mezclar medios en las filas
> de pago, pero deben sumar exactamente el total).

**Seguir el reparto: Preparar → En camino**

- Abra **«Repartos»** en la barra del modo Delivery (o la pestaña **Repartos** de la página
  **Delivery**): verá los repartos del terminal (hoy) con **Código**, **Cliente**, **Dirección**,
  **Zona**, **Total**, **Estado**, **Repartidor** y **Hora prometida**.
- **Preparar:** `Pendiente → En preparación`.
- **En camino:** `En preparación → En camino`. Si la empresa exige repartidor y no hay uno asignado,
  el POS le pide **«Repartidor»** y **«Confirmar»**; sin repartidor el backend responde **`Debe
  asignar un repartidor antes de despachar.`**. No se puede saltar de **Pendiente** directo a
  **En camino**: **`Transición de reparto no permitida: PENDING → ON_THE_WAY.`** (el estado se
  muestra con su nombre; siga la cadena).
- No se puede **cancelar** un reparto que ya está **En camino** (`Solo se puede cancelar un reparto
  pendiente o en preparación.`): en ese caso se marca **No entregado**.

**Entregar el reparto**

- **Contra entrega (COD):** abra **«Entregar reparto»**; el modal muestra **Total a cobrar**,
  **Propina al repartidor (opcional)** y las filas de pago (**Efectivo**, **Tarjeta**,
  **Transferencia**, **QR**, **Agregar pago**). Agregue los medios que **sumen el total** y pulse
  **«Registrar entrega»**.
  - **Efectivo contra entrega:** el cliente le paga al repartidor; al registrar la entrega, el
    cobro queda registrado en la **sesión abierta** de la terminal y **entra al arqueo** como
    cualquier cobro (si es efectivo, suma al **efectivo esperado**). El **repartidor rinde el
    efectivo** a caja: usted lo registra en el cobro al entregar y maneja el efectivo que recibe
    del repartidor según el procedimiento de su empresa.
  - **El total se recalcula al entregar:** si un precio o una promoción cambió desde que creó el
    reparto, el backend actualiza los totales y exige que los pagos sumen el **total nuevo**. Si
    envió los pagos por el total anterior, verá **`Los pagos deben sumar el total de la venta (Bs
    <total>).`**: ajuste los montos al total que muestra el modal y registre la entrega.
  - La **factura POS** se crea en ese momento (ítems + **Envío**), con su stock, asiento y cobro.
    El reparto queda **Entregado** y enlazado a la factura.
- **Prepago:** el reparto **ya está pagado**; el modal muestra **«El reparto ya está pagado: solo
  se registra la entrega y la factura <código> queda como está.»** y **no** pide pagos. Pulse
  **«Registrar entrega»**: solo cambia el estado a **Entregado** (y la propina si la ajusta). La
  factura y el arqueo **no** se mueven otra vez.
- Si no hay caja abierta al entregar: **`Abre la caja para registrar la entrega.`**; abra caja
  (§2) y reintente; el reparto sigue **En camino**.
- **Propina al repartidor:** el importe que anote (0..100000, hasta 2 decimales) es **informativo**:
  **no** suma al total, **no** va en la factura, **no** genera asiento y **no** entra al arqueo; se
  asume que el repartidor la recibe en efectivo por fuera del cobro. Si la empresa no la habilitó,
  no la capture (**`La propina al repartidor no está habilitada.`**).

**No entregado (el reparto ya salió)**

Si el reparto está **En camino** y no se pudo entregar (el cliente no estaba, rechazó, dirección
errada…):

1. Pulse **«No entregado»**.
2. Escriba el **Motivo de no entrega** (obligatorio, de 3 a 120 caracteres): **`El motivo de no
   entrega es obligatorio (3 a 120 caracteres).`**. Puede ajustar la **Propina al repartidor**.
3. **Si es contra entrega (COD):** no hay nada que revertir (no había factura, stock ni cobro).
   Confirme **«Marcar no entregado»**.
4. **Si es prepago:** el POS muestra el bloque **«Autorización de supervisor»** (**Usuario del
   supervisor** y **Contraseña**). Llame a un supervisor con **`pos:supervisor` +
   `sale-invoices:cancel`**: al confirmar se **anula la factura** y se revierten pagos,
   stock/kardex, asiento y lealtad. **Si la anulación falla, el reparto no cambia de estado**:
   corrija lo que indique el mensaje (plazo, período, etc.) y reintente.
5. El reparto queda **No entregado** con su motivo y **no se reabre**; si el cliente vuelve a
   pedir, cree un reparto nuevo. El intento fallido incrementa `attempts`.

**Cancelar (antes de salir)**

Si el reparto está **Pendiente** o **En preparación** y el pedido se cancela:

1. Pulse **«Cancelar»**.
2. Escriba el **Motivo de cancelación** (obligatorio, de 3 a 120 caracteres): **`El motivo de
   cancelación es obligatorio (3 a 120 caracteres).`**.
3. **Contra entrega (COD):** sin efectos; confirme **«Cancelar reparto»**.
4. **Prepago:** pida la **Autorización de supervisor** (con `pos:supervisor` +
   `sale-invoices:cancel`) para **anular la factura** y revertir pagos, stock/kardex, asiento y
   lealtad. Si la anulación falla, el reparto **no** cambia de estado.
5. El reparto queda **Cancelado** y **no se reabre**. Un reparto **En camino** **no** se cancela:
   márquelo **No entregado**.

**Comprobante de entrega**

- Desde la lista **Repartos** o el modal **«Repartos»**, pulse **«Comprobante»**: se descarga/abre
  el PDF **`COMPROBANTE DE ENTREGA`** con cliente, dirección, zona, repartidor, hora prometida,
  ítems, envío, subtotal/IVA/total, política de pago, propina (si es mayor a 0) y la nota de
  firma/recibido; si el reparto tiene factura, la referencia.
- **El comprobante no reemplaza la factura**: la factura es la venta POS normal y se consulta en
  **Ventas → Facturas de Venta**. El comprobante no mueve caja, stock ni asiento.

**Qué pasa con el efectivo contra entrega y con el arqueo**

- **Prepago:** el cobro se registra en la **sesión de creación**; el arqueo de esa sesión ya lo
  incluye (efectivo → **esperado**; tarjeta/transferencia/QR → desglose por método).
- **Contra entrega (COD):** el cobro se registra **al entregar**, en la **sesión abierta** de ese
  momento; si es efectivo, suma al **efectivo esperado**. Un reparto en camino **no** tiene aún su
  cobro en el arqueo.
- **Propina al repartidor:** **fuera del arqueo** y de la factura.
- **Anulación prepago (no entregado o cancelar):** la factura `CANCELLED` **sale del arqueo** y los
  cobros se revierten; si esa sesión ya estaba cerrada, la anulación no reabre el arqueo cerrado.
- **Sin `corte X/Z` de delivery:** saque el Corte X / Cierre Z de la caja como siempre (§11 y §13).
  Para el reparto use el **reporte de delivery** de la página **Delivery → Resumen** (o
  **`GET /pos/delivery/report`**), que es **por reparto** y **no** es el Reporte de caja.

**Ejemplo rápido.** Un reparto con 1 × `CAFE` de **Bs 100,00**, zona **Centro** (envío **10,00**),
artículo de envío con IVA 13 % incluido y propina al repartidor **5,00**: el modal **«Datos de
entrega»** muestra **Subtotal 100,00** (base de ítems con IVA) + **Envío 10,00** = **Total
110,00**; la factura y el comprobante publican **Subtotal 95,70** (neto sin IVA) + **IVA 14,30** =
**Total 110,00**. Son dos conceptos distintos, no un error (no lea el «Subtotal» del modal como el
`subtotal` de la factura; ver [guía de delivery](guia-delivery-pos.md) §9.2). En **COD**, al crear
no se cobra; al **entregar** con **Efectivo
110,00**, el arqueo de la sesión abierta sube **110,00** y la propina de 5,00 no entra al arqueo
(es informativa). En **prepago**, los **110,00** entran al arqueo en la **sesión de creación** y al
entregar ya no se cobra. Si se **cancela** un prepago, la factura se anula y la venta sale del
arqueo.

**Permisos y avisos.** Crear, avanzar, entregar, marcar no entregado y cancelar usan
**`pos:create`** + caja abierta (**sin permiso nuevo**); la **anulación de la factura prepago**
exige supervisor con **`pos:supervisor` + `sale-invoices:cancel`**. Ver los repartos, el reporte y
el comprobante usa `pos:view`. La configuración, las zonas y los repartidores son de
administración (`pos:edit` en **Delivery**): no los edite desde el POS. Avisos de éxito:
**«Reparto creado»** (o **«Reparto DEL-000001 creado»**), **«Reparto actualizado»**, **«Entrega
registrada»**, **«Reparto no entregado»** y **«Reparto cancelado»**; **«Comprobante»** abre/descarga
el PDF sin aviso de éxito (si falla: **`No se pudo generar el comprobante de entrega.`**); los
errores muestran el literal del backend.

> Manual completo: [cap. 13 §5.15 — Delivery](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2).
> Parametrización, ejemplos numéricos y límites: [guía de delivery](guia-delivery-pos.md).
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §21.
> Caja y arqueo: [cap. 10 §5.8](../user-manual/10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).
> Delivery avanzado (2.6-b): [§4.16](#416-delivery-avanzado-propina-real-reserva-de-stock-distancia-y-apps) de esta guía y [guía de delivery](guia-delivery-pos.md) §21–§27.

---

### 4.13 Cobrar en dólares/divisa, caja por moneda y devolución en Bs

Si su empresa **activó el cobro multi-moneda** (lo hace administración en **Ventas → Punto de
venta → Monedas y tasas**, `/pos-currency`), el checkout muestra un **selector `Moneda`** en cada
fila de pago y el POS puede cobrar en **dólares** (u otra divisa) además de bolivianos. Usted **no
configura** monedas ni carga tasas: la **tasa del día** la carga el **responsable de tasas** (área
contable, con `exchange-rates:create`/`edit`) en **Tesorería → Tipos de cambio**. Si el programa
está **apagado**, el POS se ve y funciona **igual que siempre**: solo moneda local.

> **Regla de oro:** la **divisa es un medio de cobro**; la **factura, el total, el IVA, la propina,
> el delivery y la contabilidad siguen en bolivianos**. Cobrar en USD una venta de Bs 100,00 **no**
> cambia el total ni el IVA: cambia cómo lo paga el cliente. La **anulación/NC** se reembolsa en
> **Bs**; el cajón conserva la divisa.

**Antes de cobrar en divisa:**
1. Verifique que su **caja esté abierta** (§2) y, si va a dar vuelto en la misma divisa, que el
   **fondo en divisas** esté cargado.
2. Si el POS muestra el aviso **`Tasa del día pendiente para USD: solo se cobra en moneda local.`**,
   esa divisa **no** se puede cobrar todavía: cobre en **Bs** o pida al responsable de tasas que la
   cargue. La moneda local funciona siempre.
3. En la fila de pago, el **selector `Moneda`** ofrece `BOB — Boliviano (moneda local)` y las
   divisas con tasa usable (p. ej. `USD — Dólar estadounidense — tasa 6,960000`). Una divisa **sin
   tasa usable** o con el efectivo extranjero deshabilitado aparece **deshabilitada** con el motivo.

**A) Cobrar en efectivo USD con vuelto en Bs (lo habitual; `LOCAL`)**

1. Arme el carrito y pulse **Cobrar**.
2. En la fila de pago elija método **Efectivo** y **Moneda `USD`**.
3. Escriba lo que el cliente le entrega en **`Recibido (USD)`** (p. ej. **20,00**).
4. El POS muestra: **`Tasa: 6,960000`** · **`Recibido: $ 20,00 = Bs 139,20`** · **`Aplicado a la
   venta: Bs 100,00`** · **`Vuelto: Bs 39,20`**.
5. Revise **Total / Pagado / Restante (Bs)**: **Restante = 0,00**.
6. Pulse **Completar Venta**, entregue **39,20 Bs** de vuelto y guarde el ticket. En la pantalla de
   éxito, **Pagos** muestra `Efectivo: Bs 100,00`; `Efectivo USD 20,00 × 6,960000 = Bs 139,20`;
   `Vuelto: Bs 39,20`. El **ticket ESC/POS** imprime con punto y translitera el `×` a `x`:
   `Efectivo USD 20.00 x 6.960000` … `= 139.20`; `Vuelto: 39.20 Bs` (el **PDF** conserva `×`).
   - El cajón suma **USD 20,00** y resta **39,20 Bs**; el esperado local baja **39,20** y el
     esperado en USD sube **20,00**.

**B) Cobrar en efectivo USD con vuelto en USD (`PAYMENT`)**

Si administración configuró **«Vuelto en la moneda del pago (PAYMENT)»**:

1. Elija **Efectivo** + **Moneda `USD`**.
2. Escriba **`Monto (USD)`** (lo que cubre la venta; p. ej. **10,00**) y **`Recibido (USD)`** (lo
   que entrega el cliente; p. ej. **15,00**).
3. El POS muestra **`Tasa: 6,960000`**, **`Aplicado: $ 10,00 = Bs 69,60`** y **`Vuelto: USD 5,00
   (Bs 34,80)`**.
4. Entregue **USD 5,00** de vuelto. En el cajón quedan **USD 10,00** (lo aplicado); el esperado
   local no cambia y el esperado en USD sube **10,00**.

**C) Cobrar con tarjeta, transferencia o QR en USD (no-efectivo)**

1. Elija el método (**Tarjeta**, **Transferencia** o **QR**) y **Moneda `USD`**.
2. Escriba **`Monto (USD)`**; el POS muestra **`Tasa: 6,960000`** y **`Equivalente: Bs 69,60`**
   (si está activo **Mostrar equivalente**).
3. No hay vuelto ni movimiento de cajón; el cobro se asienta en **Bs** por el equivalente.
4. En **QR**, siga escribiendo la **Referencia** (N° de operación); **puede cobrarse en QR en
   USD** como no-efectivo, sin cambiar el flujo.

**D) Pago mixto (Bs + divisa)**

1. Agregue una fila en **Bs** y otra en **USD** (o dos divisas) si la empresa admite **pagos
   mixtos**.
2. En cada fila escriba su **Monto** en su moneda; en efectivo, lo **Recibido**. El POS reparte la
   base y calcula el vuelto de cada efectivo.
3. Ejemplo (tasa 6,96; venta de **Bs 100,00**): **efectivo USD 10,00** recibido (cubre **69,60**,
   sin vuelto) + **efectivo Bs 40,00** recibido (aplicado **30,40**, vuelto **9,60 Bs**) → Σ base
   **100,00**; **Pagado por moneda**: `Bs 30,40` y `$ 10,00 (aplicado Bs 69,60)`; esperado local
   **+30,40**, esperado USD **+10,00**.
4. Con **pagos mixtos apagados**, todos los pagos deben estar en la **misma moneda**; si no, el
   backend responde `La configuración no permite pagos mixtos en distintas monedas.`.

**Tope de efectivo extranjero.** Si la empresa fijó un **tope de efectivo extranjero** (en Bs
equivalentes), un pago en efectivo en divisa que lo supere se rechaza: **400** `El pago en efectivo
en USD supera el tope permitido (Bs 500.00).` (el importe del mensaje es el tope configurado).
Reduzca el efectivo en divisa, complete con otro medio o pida revisar el tope. El tope es **por
pago** y **solo para efectivo**; con `0` no hay tope. Si el efectivo extranjero está
**deshabilitado**, el pago en efectivo en divisa responde **400** `El pago en efectivo en USD no
está permitido por la configuración del POS.` (cobre por tarjeta, transferencia o QR).

**Si algo falla al cobrar en divisa:**

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| `El crédito y el abono solo se aceptan en la moneda local.` | Se intentó vender a crédito o aplicar un abono con una divisa | Cobre el crédito/abono en **Bs**; la venta a crédito sigue en moneda local |
| `La moneda USD no está habilitada para cobrar en el POS.` | La moneda no está marcada en **Monedas permitidas** o el programa está apagado | Cobre en **Bs**; pida a administración que la habilite |
| `La moneda XXX no existe o no está activa.` | La moneda no existe en el ERP o está inactiva | Use una moneda activa; pida a administración que la cree/active |
| `La moneda UFV es una unidad de índice y no se puede usar para cobrar en el POS.` | Es una unidad de índice, no una moneda de cobro | Use una moneda transaccional activa |
| `No existe el tipo de cambio del día entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` | La política es **`TODAY`** y falta la tasa de hoy | Cargue la tasa (responsable) o cobre en **Bs**; ver «Qué hacer si falta la tasa» |
| `No hay tipo de cambio registrado entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` | La política es **`LATEST`** y no hay ninguna tasa con fecha `≤` hoy | Pida que carguen una tasa del par `USD → BOB` o cobre en **Bs** |
| `El pago en efectivo en USD supera el tope permitido (Bs 500.00).` | El efectivo recibido en divisa supera el tope (en Bs equivalentes) | Reduzca el efectivo en divisa, complete con otro medio o pida revisar el tope |
| `El pago en efectivo en USD no está permitido por la configuración del POS.` | El efectivo extranjero está deshabilitado | Cobre la divisa por tarjeta, transferencia o QR, o pida habilitarlo |
| `La configuración no permite pagos mixtos en distintas monedas.` | La venta mezcla monedas y los pagos mixtos están apagados | Use una sola moneda en todos los pagos o pida habilitar **Permitir pagos mixtos en distintas monedas** |
| `El efectivo recibido (20.00) no puede ser menor que el importe aplicado (20.02).` | El **Recibido** es menor que lo aplicado | Suba el **Recibido** o baje el **Monto**; lo recibido debe cubrir lo aplicado |
| `El pago excede el total.` / `Faltan Bs 30,40 por cobrar o asignar a crédito.` (pantalla) o `El pago (Bs …) excede el total de la venta (Bs …). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.` / `El pago (Bs …) es insuficiente para el total de la venta (Bs …).` (backend) | La **Σ base** de los pagos no cuadra con el total en Bs | Ajuste hasta **Restante = 0,00**; el efectivo puede sobrar (vuelto), el no-efectivo no |
| `El delivery solo admite pagos en la moneda local.` | Se intentó pagar un reparto de delivery en divisa | Cobre el delivery en **Bs**; el delivery no admite divisa |
| El selector de moneda **no aparece** o la página de monedas avisa que el programa está desactivado | El cobro multi-moneda está apagado (`enabled = false` o sin configurar) | Pida a administración que active **«Habilitar cobro multi-moneda»** en **Monedas y tasas**; mientras tanto cobre en Bs |

**Abrir caja con fondo en divisas.** Si va a recibir efectivo en divisa o dar vuelto en la misma
divisa, cargue el fondo:

1. Al pulsar **Abrir caja**, escriba el **`Saldo inicial en efectivo`** (Bs), como siempre.
2. En **«Fondo en divisas (opcional)»**, pulse **«Agregar divisa»**, elija la divisa (p. ej.
   **USD**) y escriba el importe (p. ej. **20,00**). Puede agregar más de una.
3. Pulse **Abrir**. El esperado local arranca en el saldo inicial; el esperado de esa divisa arranca
   en el fondo cargado. Las divisas que no cargue quedan en **0**.

Errores de la apertura: `La moneda USD está repetida en la apertura.` (una fila por moneda); `La
moneda local (BOB) no se informa en los saldos por moneda.` (el fondo local va en **Saldo inicial
en efectivo**, no en la lista de divisas); `El importe del fondo en USD debe ser un número mayor o
igual a 0 con máximo 2 decimales.` En el cierre, el importe del contado tiene su literal: `El
importe contado en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.`

**Cierre y conteo por moneda.** Al cerrar la caja, el conteo es **por moneda**:

1. **Cuente billetes y monedas de cada moneda** por separado: **Bs** y cada divisa con fondo o
   actividad. Con **arqueo ciego** activo, cuente **sin** consultar el esperado (ni el local ni el
   de las divisas).
2. En **Sesiones POS**, abra su sesión y pulse **Cerrar caja**. Antes puede ver el bloque
   **«Saldos por moneda»** (Moneda, Apertura, Esperado, Contado, Diferencia, Tasa, Equivalente Bs);
   con arqueo ciego y sesión abierta, el esperado y la diferencia se ocultan y queda el aviso
   «Arqueo ciego: el esperado y la diferencia se publican al cerrar la caja.».
3. En el modal escriba **`Efectivo contado`** (Bs) y, en **«Conteo en divisas»**, el contado de
   **cada divisa** (una fila por divisa con apertura o actividad, con el campo **`Contado en USD`**
   y **`Esperado: USD 80,00`** visible solo si no es ciego). Si no escribe una divisa con
   actividad, se toma **0** y la diferencia se calcula igual.
4. Revise la **diferencia por moneda** (columna **Diferencia** de **«Saldos por moneda»**) y
   **«Diferencia total en Bs»** (si el backend la publica) y pulse **Cerrar caja**. La diferencia
   local es `contado Bs − esperado local`; la de cada divisa
   es `contado divisa − esperado divisa` **en esa divisa**; el total en Bs las valoriza a la **tasa
   del día** (informativo).
5. El Z publica el resultado: el bloque **«Saldos por moneda»** (por moneda: Apertura, Esperado,
   Contado, Diferencia; totales **Esperado total (Bs)** y **Diferencia total (Bs)**) y las **Tasas
   aplicadas** (`1 USD = 6.960000 BOB`). Imprima el **Cierre Z** (§13).

> **El faltante de una divisa no se compensa con un sobrante de Bs.** El conteo de USD se compara
> contra el esperado en USD. Si la diferencia no es cero, identifique la causa: vuelto mal dado
> (¿en Bs o en la divisa?), movimiento de caja faltante, cobro no registrado, conteo. Anote la
> explicación para el supervisor.

**Ejemplo rápido (tasa 6,96; apertura Bs 200,00 y USD 0,00).** Venta de **Bs 100,00** cobrada con
**USD 20,00** y vuelto en Bs (`LOCAL`): esperado local `200,00 − 39,20 =` **160,80**; esperado USD
**+20,00**. Si el cajón se cuenta en **Bs 160,80** y **USD 20,00**, la diferencia es **0** en ambas
monedas. El valor total del cajón (`160,80 + 20,00 × 6,96 = 300,00`) es informativo: la apertura
era 200,00 y la venta neta 100,00.

**Registrar un movimiento de caja en divisa.** Si entra o sale efectivo de una divisa (cambio de
fondo, retiro, entrega, etc.):

1. Abra **Movimiento de caja** y en el selector **`Moneda`** elija la divisa (por defecto, la
   local).
2. Escriba el **`Importe`** en esa moneda; el POS muestra **`Equivalente en Bs: Bs 69,60 (tasa
   6,960000)`**.
3. Elija la **cuenta de contrapartida** (si la contabilidad está activa) y escriba el **Motivo**.
   **Retiro**, **Entrega de turno** y la **anulación** de un movimiento piden **supervisor**;
   **Ingreso** y **Egreso** los registra el cajero.
4. Guarde. El movimiento suma (o resta) en **su** moneda en el esperado; el esperado local **no**
   cambia; en el **Reporte de caja** se informa con su equivalente en Bs. La tabla de movimientos
   muestra la columna **`Moneda`** y, en divisa, **`Tasa`**/`Equivalente Bs`.
   - Ejemplo: **Ingreso de USD 10,00** con tasa **7,00**: `baseAmount = 70,00`; el esperado en USD
     sube **10,00** y el local no cambia.

**Devolución, anulación y NC: siempre en Bs.** Si el cliente devuelve o se anula una venta
cobrada en divisa:

- **Anulación total** (con supervisor, dentro del plazo): se revierte la factura, el cobro, el
  stock, el asiento y la lealtad, y se registra el **reembolso en moneda local**; **el efectivo en
  divisa permanece en el cajón**. El cajero **entrega Bs**, no divisa.
- **NC parcial/devolución:** sigue su flujo normal (con supervisor); el reembolso en efectivo del
  abono se hace en **Bs** con **Devolver abono** (destino **Caja (efectivo)**, caja abierta), que
  crea el movimiento **Reembolso de abono** local; si no se reembolsa, queda **saldo a favor**.
- **Nunca** se reembolsa en divisa. Si el cliente pide «que le devuelvan los dólares», explique que
  el reembolso es en **bolivianos** por el importe de la factura y que el cajón conserva la divisa.
- **Ejemplo:** venta de **Bs 100,00** con **USD 20,00** a 6,96 y vuelto **39,20 Bs** (esperado local
  **160,80**, USD **20,00**, apertura 200,00). Anulación total: se revierte la factura y el cobro y
  se registra el reembolso local de **100,00** → esperado local **60,80**, USD **20,00**; valor
  total `60,80 + 20,00 × 6,96 =` **200,00** = la apertura. El cliente recibe **139,20 Bs** (el
  reembolso de 100,00 más el vuelto que ya tenía de 39,20) por sus USD 20,00.

**Qué hacer si falta la tasa:**

1. El POS avisa **`Tasa del día pendiente para USD: solo se cobra en moneda local.`** y la opción
   de esa divisa queda deshabilitada; **la moneda local sigue operando**.
2. **Usted no carga tasas** (salvo que administración le haya dado `exchange-rates:create`/`edit`):
   pida al **responsable de tasas** que cargue la tasa del día en **Tesorería → Tipos de cambio**.
3. Si el POS le muestra **«Cargar tasa»** / **«Actualizar tasa»** en **Monedas y tasas → Tasas del
   día**, es porque tiene permiso de tasas: escriba la **Tasa de hoy (USD → BOB)** y pulse
   **«Guardar tasa»**; la tasa de hoy existente se actualiza con **«Actualizar tasa»**.
4. Mientras falta la tasa, cobre en **Bs**. Si la política es `LATEST` y hay una tasa anterior,
   esa divisa puede aparecer en estado **«Vencida»** y usarse; si la política es `TODAY`, debe ser
   la de **hoy**.
5. La **moneda local** no depende de la tasa: el POS no se bloquea por la tasa del día.

**No olvide:** la divisa es **cobro**, no facturación (la factura y el IVA siguen en Bs); el
**delivery** y la **propina** se cobran en **Bs**; la **anulación/NC** se reembolsa en **Bs**; el
**efectivo en divisa** se cuenta y se cierra **por moneda**; y la **valorización** al arqueo es
informativa (tasa del día). Detalle completo en la
[guía de cobro multi-moneda](guia-multimoneda-pos.md) y en
[cap. 13 §5.16](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2).

> Manual completo: [cap. 13 §5.16 — Cobro en moneda extranjera y caja por moneda](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2).
> Parametrización, ejemplos numéricos y límites: [guía de cobro multi-moneda](guia-multimoneda-pos.md).
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §22.
> Caja y arqueo: [cap. 10 §5.9](../user-manual/10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).

---

### 4.14 Vender sin conexión (contingencia)

Si la empresa **activó la contingencia offline** (lo hace administración en **Ventas → Punto de
venta → Contingencia offline**, `/pos-offline`) y se cae la red o el backend, usted puede seguir
vendiendo desde el **POS que ya tiene abierto**. Es un **modo explícito**: se entra con el botón
**«Contingencia»**, se vende con el **catálogo guardado en este navegador** y **un solo pago**, y
se entrega al cliente un **comprobante de contingencia** con un código `CONT-…`. **Ese comprobante
no es una factura**: la factura se emite cuando vuelve la conexión y se **sincroniza** la venta.

> **Regla de oro:** sin red se vende **solo** con lo que muestra el **catálogo de contingencia**,
> al **precio del catálogo**, a un **cliente de contingencia** (no se elige otro), en **bolivianos**
> y con **un pago**: efectivo (con vuelto), tarjeta o transferencia. No se dan descuentos, ni
> puntos, ni cupones, ni regalos, ni crédito, ni QR, ni propina, ni delivery. Si el cliente pide
> algo de eso, espere a que vuelva la red o consulte al supervisor.

**Antes de que se caiga la red (preparación):**

1. Que administración haya **habilitado la contingencia** y configurado el **cliente de
   contingencia**, los topes y si se admiten tarjeta y transferencia.
2. Que la **caja esté abierta** en su terminal. La venta offline pertenece a la **sesión abierta**:
   si no hay caja abierta, el POS no deja entrar (`Abre la caja antes de pasar a contingencia.`).
3. Que el **catálogo de contingencia esté actualizado en este navegador** (con red: abra
   `/pos-offline` y pulse **«Actualizar catálogo»**; o entre a contingencia estando online). Si no
   hay catálogo guardado, verá `No hay catálogo de contingencia en este navegador: conéctate una
   vez y actualiza el catálogo.`. **No hay app/PWA**: si **recarga** la página sin red, el POS no
   carga; la cola y el catálogo sí quedan guardados en el navegador.
4. Que la **pestaña del POS siga abierta** y el equipo tenga batería. No use modo incógnito ni
   borre los datos del navegador mientras haya ventas pendientes.

**Entrar a contingencia:**

1. En el POS (con **Caja abierta**), pulse **«Contingencia»** (solo aparece si la contingencia está
   habilitada y hay cliente configurado; junto al indicador **«En línea»** / **«Sin conexión»**).
2. Si el POS tiene ventas de contingencia pendientes, verá el banner **«N ventas de contingencia
   pendientes de sincronizar»** con **«Sincronizar»**. Si está online, el POS intenta sincronizar
   antes de entrar o avisa. Con pendientes **no se puede cambiar de terminal**
   (`Sincroniza las ventas de contingencia pendientes antes de cambiar de terminal.`).
3. Se abre **«POS · Contingencia offline»** (`/pos-contingency`), con la terminal, **«Caja
   abierta»**, el indicador de conexión, **«Ventas pendientes (N)»**, **«Sincronizar»** y **«Salir
   de contingencia»**.

**Vender en contingencia (paso a paso):**

1. **Busque el artículo** en **«Buscar artículo»** (por código, nombre o código de barras) y pulse
   su tarjeta: se agrega **1 unidad** al carrito. Repita o ajuste con **+ / −** o **quitar** (la
   papelera). También puede **«Vaciar carrito»**.
   - Solo aparecen los artículos del **catálogo cacheado**: activos, vendibles, **simples** (sin
     kit, sin lote/serie), con **IVA resuelto** y **sin descuento automático**. Si un artículo no
     aparece, no se puede vender offline: no lo invente.
2. **Revise el carrito:** **Subtotal**, **IVA** y **Total**. El precio y el IVA son los del
   catálogo (IVA 13 % u otro indicador del artículo); **no hay descuentos**.
3. **Elija el pago** (uno solo): **Efectivo**, **Tarjeta** o **Transferencia** (según lo permitido
   por administración; el efectivo siempre está). La venta es siempre al **cliente de
   contingencia**; no hay selector de cliente.
   - **Efectivo:** escriba **«Recibido (Bs)»** (si lo deja vacío, se asume el total exacto). El POS
     muestra **«Vuelto»** = recibido − total y **no** acepta un recibido menor que el total
     (`El efectivo recibido debe ser un número mayor o igual que el total (Bs 100,00).`).
   - **Tarjeta** o **Transferencia:** puede escribir la **«Referencia (opcional)»** (Nro. de
     voucher o transferencia; máx. **100** caracteres). No hay vuelto.
   - Si intenta un método que la configuración no permite, verá `La configuración de contingencia
     no permite el pago con tarjeta.` / `... por transferencia.`.
4. **Tope por venta:** si el total supera el **tope** configurado, el POS no deja cobrar y avisa
   **`La venta supera el tope permitido para contingencia (Bs 200,00).`** (el importe es el tope).
   **Tope de pendientes:** si la cola ya tiene el máximo de ventas pendientes, avisa **`Se alcanzó
   el máximo de N ventas pendientes de contingencia. Sincroniza la cola antes de registrar otra
   venta.`**. **Carrito vacío:** `Agrega al menos un artículo para cobrar en contingencia.`.
   **Numeración agotada** (más de 9999 ventas en el día en esa terminal): `Se agotó la numeración
   de contingencia del día.`.
5. Pulse **«Cobrar en contingencia»**. El POS valida y guarda la venta en la **cola de este
   navegador**, muestra **`Venta de contingencia CONT-… registrada (pendiente de sincronizar).`**,
   limpia el carrito y abre el **comprobante**. Si el navegador no puede guardar (almacenamiento
   lleno o bloqueado), avisa `No se pudo guardar la venta en este navegador (almacenamiento lleno o
   bloqueado).` y **no** da la venta por cobrada.
6. **Comprobante de contingencia** (modal **«Comprobante de contingencia»**): dice **`COMPROBANTE
   DE CONTINGENCIA — no es factura`** y **`Documento no fiscal · pendiente de facturación`**;
   muestra **Código de contingencia** (`CONT-…`), **Fecha**, **Terminal**, **Cajero**, **Cliente de
   contingencia**, las líneas (**Cant. / Descripción / P. unitario / Importe**), **Subtotal**,
   **IVA**, **Total**, **Pago** (**Efectivo** / **Tarjeta** / **Transferencia**; con efectivo,
   **Recibido** y **Vuelto**; con tarjeta/transferencia, **Referencia** si la escribió), y las
   leyendas **`Factura pendiente de emisión; se emitirá al sincronizar.`** y **`Este comprobante no
   es una factura fiscal.`**. Pulse **«Imprimir»** para abrir la ventana de impresión (para guardar
   una copia use **«Guardar como PDF»** en el diálogo de impresión) o **«Cerrar»**. Entregue el
   comprobante al cliente y explíquele que **la factura se emite al sincronizar**.
7. Para ver una venta pendiente o su comprobante: **«Ventas pendientes (N)»** → **«Ver
   comprobante»** (o **«Reintentar»** / **«Sincronizar ahora»**).

**Salir de contingencia.** Pulse **«Salir de contingencia»**. Si hay ventas pendientes, el POS **no
lo deja salir** y avisa **`Sincroniza las N ventas pendientes antes de salir de contingencia.`**.
Con la cola vacía limpia el estado y vuelve a `/pos`. Tampoco puede **cambiar de terminal** con
cola pendiente (`Sincroniza las ventas de contingencia pendientes antes de cambiar de terminal.`).

**Volver online y sincronizar:**

- Al volver la conexión, el POS **sincroniza automáticamente** (también al abrir el POS o la
  contingencia con pendientes). Si está offline, **«Sincronizar»** queda deshabilitado y verá
  `Sin conexión: no se pueden sincronizar las ventas de contingencia.`.
- También puede sincronizar a mano con **«Sincronizar»** (cabecera), **«Sincronizar ahora»** en
  **«Ventas pendientes»** o en **`/pos-offline` → Cola local** (allí, **«Sincronizar todas»** si hay
  colas de más de una terminal en este navegador).
- El resultado se resume en un toast: **`N venta sincronizada · factura FVE-…`** (o `N ventas
  sincronizadas · facturas …`), y, si quedan, **`M conflicto pendiente`** y **`K venta con
  error`**. Si todo falla por la red: **`No se pudieron sincronizar N ventas. Revisa la conexión e
  inténtalo de nuevo.`**.
- Las ventas **sincronizadas** salen de la cola y ya tienen **factura real** (puede verla en
  **Facturas** del POS o en `/pos-offline` → **Ventas de contingencia**). Las que quedan en
  conflicto se ven en **«Ventas pendientes»** con su estado **`Conflicto`** y su mensaje; las que
  fallaron por error o red quedan **`Pendiente`** para **«Reintentar»**.
- Si el POS estaba sincronizando y se pulsa de nuevo: `Ya hay una sincronización en curso.
  Inténtalo de nuevo en unos segundos.`. Si la venta ya no está en la cola: `La venta ya no está
  en la cola local.`.

**Conflictos: qué son y qué hacer.** Un **conflicto** es una venta que el servidor **no emitió**
por una regla (cambió un precio, no alcanza el stock, la caja se cerró, la venta venció...). **No se
borra ni se pierde**: queda en la cola con su código y mensaje. Según el conflicto:

| Conflicto (código) | Qué significa | Qué hacer |
|---|---|---|
| **`PRICE_CHANGED`** | El precio o un descuento automático cambió desde que se tomó el catálogo | Llame al **supervisor**: **«Aceptar precio (supervisor)»** (con `pos:supervisor` + `sales:price-override`) emite la factura al **precio del snapshot**; o **«Descartar (supervisor)»**. Sin supervisor, no se emite a otro precio |
| **`TAX_CHANGED`** | Cambió el indicador fiscal del artículo | Igual que `PRICE_CHANGED`: **aceptar** el snapshot con supervisor **si el indicador sigue activo**; si ya no está activo, **solo descartar** |
| **`STOCK_INSUFFICIENT`** | Al sincronizar no alcanza el stock físico (no se permite negativo) | Ajuste/ingrese stock en Inventario y pulse **«Reintentar»**; si no se puede reponer, **«Descartar (supervisor)»** con motivo |
| **`SESSION_CLOSED`** | La caja de la venta se cerró antes de sincronizar (desde otra pantalla/terminal) | Si hay una **caja abierta** en la terminal, **«Reasignar a caja abierta (supervisor)»** (con `pos:supervisor`): la factura y el cobro van a la caja abierta; si no hay caja abierta, ábrala y reasigne, o **descartar** con supervisor |
| **`ITEM_UNAVAILABLE`** | El artículo ya no está disponible para vender | **Solo descartar** con supervisor; el artículo se desactivó o cambió de condición |
| **`LIMIT_EXCEEDED`** | El total supera el tope configurado (p. ej. se bajó el tope después) | **Solo descartar** con supervisor; avise a administración si el tope no corresponde |
| **`EXPIRED`** | La venta supera la **antigüedad máxima** configurada | **Solo descartar** con supervisor; no se puede emitir una venta tan vieja |
| **`TOTALS_MISMATCH`** / **`PAYMENT_MISMATCH`** / **`PAYMENT_NOT_ALLOWED`** | Los totales o el pago declarados no son válidos, o el método no está permitido | **Solo descartar** con supervisor; no edite la cola. Si es un error de datos, avise al supervisor |
| **`INVALID_SOLD_AT`** | La fecha de la venta no es válida (p. ej. reloj del equipo adelantado) | **Solo descartar** con supervisor; revise la fecha/hora del equipo |
| **`INVALID_OFFLINE_CODE`** / **`OFFLINE_CODE_DUPLICATED`** | El código `CONT-…` no tiene formato válido o ya está usado por otra venta | **Solo descartar** con supervisor; no edite la cola; revise si dos equipos usan la misma terminal |
| **`DISCARDED`** | La venta ya fue descartada en el servidor | Quite la venta de la cola: **no** se reintenta; no habrá factura |
| **`ERROR`** o fallo de red | Fallo inesperado de esa venta o corte de conexión | Queda **`Pendiente`**; pulse **«Reintentar»**. Si persiste, avise al supervisor (revisará los logs) |
| **`SUPERVISOR_REQUIRED` / `SUPERVISOR_INVALID` / `SUPERVISOR_FORBIDDEN`** | Faltan credenciales de supervisor, son inválidas o al supervisor le falta el permiso | Llame a un `POS_SUPERVISOR` (para aceptar: `pos:supervisor` + `sales:price-override`; para reasignar/descartar: `pos:supervisor`) o a un admin `*:*`. Un cajero no autoriza |

**Resolver con supervisor (desde «Ventas pendientes»):**

- **«Aceptar precio (supervisor)»** (solo `PRICE_CHANGED` / `TAX_CHANGED`): escriba **Usuario del
  supervisor** y su contraseña. El POS reenvía **esa** venta y, si se acepta, se emite la factura
  al precio/IVA del snapshot y la venta sale de la cola. El supervisor queda registrado como
  autorizador.
- **«Reasignar a caja abierta (supervisor)»** (solo `SESSION_CLOSED`): si el servidor detectó una
  caja abierta en la terminal, escriba las credenciales del supervisor. La factura y el cobro se
  registran en la **caja abierta**; la sesión cerrada original **no se reabre**. Si no hay caja
  abierta: `No hay una caja abierta detectada para reasignar esta venta. Ábrela o reintenta la
  sincronización.`.
- **«Descartar (supervisor)»** (cualquier conflicto): escriba las credenciales del supervisor y el
  **Motivo del descarte** (obligatorio; p. ej. «precio desactualizado, venta duplicada…»). La venta
  queda **Descartada** en el servidor (`PosOfflineSale`), **sin factura**, sin mover stock ni caja
  ni asiento, y **no se puede reintentar** (`La venta fue descartada con supervisor.`). Si la venta
  ya se había sincronizado, el servidor responde **409** (`La venta ya fue sincronizada (factura
  <código>); no se puede descartar.`). Si está offline, el POS avisa que hay que conectarse.

**Caja, arqueo y cierre (lo que debe saber):**

- **Offline no se abre ni se cierra caja** y no se registran movimientos. El **efectivo físico
  entra al cajón** cuando cobra, pero el **esperado del servidor solo sube al sincronizar**.
- **No se puede cerrar caja** si esta terminal tiene ventas de contingencia pendientes en este
  navegador: al pulsar **Cerrar caja** verá **`Hay N ventas de contingencia pendientes de
  sincronizar en esta terminal; sincronízalas antes de cerrar la caja.`** y no se abre el modal.
  **Sincronice y resuelva los conflictos primero**.
- Si la caja se cierra desde **otra pantalla u otra terminal** con ventas pendientes, al
  sincronizar quedan **`SESSION_CLOSED`**: se **reasignan** a la caja abierta con supervisor (el
  esperado sube en la **caja destino**, no en la cerrada) o se **descartan**.
- **Ejemplo:** apertura Bs 200,00; en contingencia 2 ventas en efectivo de Bs 100,00 (recibido
  120,00; vuelto 20,00) y 1 con tarjeta de Bs 113,00. Antes de sincronizar, el cierre está
  bloqueado. Al sincronizar, el esperado es `200,00 + 100,00 + 100,00 =` **Bs 400,00** (la tarjeta
  no entra al cajón) y el desglose muestra **Efectivo 200,00** y **Tarjeta 113,00**. Si cuenta
  **Bs 398,00**, la diferencia es **−2,00**.
- **Anulación y NC:** solo **online**, sobre la **factura ya sincronizada** (con supervisor).
  Una venta en la cola no se anula ni acredita: se sincroniza o se descarta. Una venta descartada
  **no** tiene factura.

**Qué NO hacer:**

- **No cierre la caja, no cambie de terminal y no recargue la página** con ventas pendientes.
- **No borre los datos del navegador ni el `localStorage`**: la cola no tiene respaldo en el
  servidor (sincronice antes de limpiar o cambiar de equipo).
- **No use dos pestañas** del POS en contingencia en la misma terminal (pueden chocar en la
  numeración `CONT-…` y en el estado).
- **No edite la cola a mano** ni invente códigos `CONT-…`: el servidor valida el formato, los
  totales, el precio, la tasa, el pago y el stock, y el descarte exige supervisor.
- **No prometa descuentos, puntos, cupones, regalos, crédito, QR, propina ni delivery** en
  contingencia: no existen en este modo.
- **No entregue el comprobante `CONT-…` como si fuera la factura**: es un **comprobante de
  contingencia (no fiscal)**; la factura se emite al sincronizar.

> Manual completo: [cap. 13 §5.17 — Contingencia offline](../user-manual/13-pos.md#517-contingencia-offline-incremento-29-de-fase-2).
> Parametrización, arquitectura, conflictos y ejemplos numéricos: [guía de contingencia offline](guia-offline-pos.md).
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §23.
> Caja y arqueo: [cap. 10 §5.10](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).

---

### 4.15 Facturar en moneda extranjera (dólares/divisa)

**Cuándo se usa.** Cuando el cliente pide **la factura en dólares** (u otra divisa habilitada) y
administración activó la **facturación en moneda extranjera** en **Monedas y tasas**. No es lo
mismo que **cobrar en divisa** (§4.13): en 2.7 la factura sale en **Bs** y el cliente paga en
dólares; en 2.7-b la **factura, el IVA y la CxC salen en la divisa** y se cobran en esa divisa.
Si la facturación en divisa está apagada, el POS funciona igual que siempre y no verá «Factura
en».

**Antes de cobrar (lo que debe estar listo, no lo configura el cajero).**

1. **Programa de monedas** encendido y la divisa habilitada (p. ej. USD) con **tasa del día**
   cargada por el responsable de tasas (si falta, la divisa aparece **deshabilitada** con
   **«sin tasa vigente»**).
2. **Facturación en moneda extranjera** encendida (`foreignInvoicing`) con al menos una divisa
   facturable; **crédito en moneda extranjera** encendido solo si va a fiar en USD.
3. **Caja abierta** en su terminal (como toda venta). Si va a dar vuelto en USD, conviene tener
   **fondo en USD** en el cajón.

**Paso a paso.**

1. Arme el carrito como siempre (cliente, artículos). Con la factura en divisa solo se venden
   **artículos simples**: sin kit, lote/serie, campos personalizados ni pedido de origen; tampoco
   se admite **lealtad** (cupones, puntos, regalos), **propina**, **delivery**, **precio manual**
   ni **descuento manual**. Los **descuentos automáticos** del motor (lista, grupo, oferta) sí
   aplican.
2. Pulse **Cobrar**. En el checkout, en **«Factura en»**, elija **la divisa** (p. ej. **USD —
   Dólar estadounidense (tasa 6,960000)**); **«Moneda local (BOB)»** es la opción por defecto y
   deja el flujo de siempre. Al elegir la divisa aparece la nota: «Factura en USD: sin lealtad,
   propina, delivery ni descuentos manuales; los precios locales se convierten a la tasa.».
3. Revise el **Resumen** en divisa: **`Subtotal`**, **`IVA`**, **`Total (USD)`**, **`Tasa de
   cambio`** y **`Referencia en Bs`** (`Bs 27.98`, total × tasa). Ejemplo: un artículo de
   **Bs 28,00** con IVA 13 % incluido a tasa **6,96** se
   factura en **USD 4,02** (neto **3,50** + IVA **0,52**), con **27,98 Bs** de referencia base
   (el redondeo por unidad puede diferir céntimos del precio local; es normal).
4. Agregue los **pagos**, todos **en la divisa de la factura**:
   - **Efectivo:** escriba **`Monto (USD)`** (lo aplicado) y **`Recibido (USD)`** (lo recibido); el
     POS muestra **`Vuelto: USD 0.98`** (p. ej. total 4,02; recibe 5,00 → **vuelto 0,98 USD**).
     **El vuelto se
     entrega en dólares**, no en bolivianos.
   - **Tarjeta**, **Transferencia** o **QR** (con **Referencia** obligatoria): importe en USD.
   - **Crédito (fiado):** solo si administración habilitó el crédito en moneda extranjera y hay
     **cliente identificado**; un solo pago a crédito; el cupo se evalúa en **Bs** (equivalente a
     la tasa).
   - **No hay pago en Bs ni «Abono del cliente»** en una factura en divisa. Puede mezclar medios
     **de la misma divisa** (p. ej. efectivo USD + tarjeta USD): en una factura en divisa el pago
     mixto en la misma moneda está **siempre permitido** (la opción de pagos mixtos de 2.7 no
     aplica).
5. Verifique que no falte nada: si falta, el POS dice **`Faltan USD 0,98 por cobrar o asignar a
   crédito.`** (importe del caso); si se aplica más que el total, **`El pago (USD 5.00) excede el
   total de la venta (USD 4.02). Registre el vuelto en cashReceived y ajuste el monto imputado a la
   venta.`**; el backend revalida el cuadre en la divisa.
6. Pulse **Completar Venta**. El POS registra la factura en **USD** con su tasa, el cobro en USD y
   la caja por moneda; el éxito muestra los importes en **USD** y la referencia en Bs.
7. Entregue el **vuelto en USD** y el **ticket/PDF** (muestra **`Moneda: USD`**, el **`TOTAL`** en
   USD, **`Total en BOB:`** con el equivalente base y, en **Pagos**, `Efectivo: 4.02` +
   `Vuelto: 0.98 USD`). El efectivo en USD entra al cajón; el esperado local (Bs) **no** cambia
   por ese efectivo.

**Crédito (fiado) en divisa.**

- Con **cliente identificado** y **crédito en moneda extranjera** habilitado, elija **Crédito** y
  el importe. La factura queda con **saldo en USD** (`balanceDue` en la divisa; estado `OPEN` o
  `PARTIAL`) y **CxC en moneda extranjera**; no entra efectivo al cajón por el saldo.
- El **cupo** del cliente está en **Bs** y se compara con el **equivalente base** del total. Si no
  alcanza o la política bloquea, el POS pide **autorización de supervisor** (`pos:supervisor` +
  `credit:override`) con el **motivo**, igual que en la venta local; queda auditoría
  **`CREDIT_OVERRIDE`**.
- El saldo en USD se cobra después como cualquier CxC (Tesorería → Pagos Recibidos); la CxC en
  dólares se **revalúa** al cierre con **Revaluación por Diferencia de Cambio** (la ve
  contabilidad/tesorería; el cajero no la opera).

**Anular o acreditar una factura en divisa.**

- Son las mismas acciones de siempre (**Anular** o **Devolver / Acreditar**), con la autorización
  de **supervisor** que ya exigen. Para una factura en USD, los importes, la NC y el **reembolso**
  son en **USD**.
- **Anulación total:** se revierte la factura, el cobro, el stock y el asiento, y se registra el
  **reembolso en USD** (efectivo → sale del cajón en USD; tarjeta/transferencia/QR → fila de
  reembolso en su medio). **No** se reembolsa en bolivianos. Ejemplo: factura de 4,02 USD cobrada
  con 5,00 y vuelto 0,98: al anular se devuelven **4,02 USD**; el cajón queda neto en 0.
- **Nota de Crédito total o parcial:** se emite en **USD**; si la factura estaba cobrada, la parte
  acreditada queda como **saldo a favor en USD** y se puede **Devolver abono** en efectivo **en
  dólares** (baja el esperado en USD) o aplicar a una próxima venta en USD. Si la factura estaba a
  crédito, la NC reduce la deuda en USD y no genera abono.
- El post-venta muestra los pagos y reembolsos en **USD** (`Reembolso · Efectivo`), nunca
  convertidos a Bs.

**Caja, arqueo y cierre.**

- El efectivo en divisa se cuenta y se cierra **por moneda** como en §4.13: el **esperado en USD**
  suma lo recibido − el vuelto en USD − los reembolsos en USD + los movimientos en USD. El
  **esperado local (Bs)** no se mueve por efectivo en USD.
- Las **ventas totales** de la sesión suman el **equivalente en Bs** de las facturas en USD
  (`totalInBaseCurrency`), no el total en USD.
- Una factura a crédito en USD **no** suma efectivo en USD al cajón: el saldo queda como **CxC en
  moneda extranjera**. Si cierra la caja con esa factura a crédito, el esperado en USD no la
  incluye.
- El **Corte X**, el **Cierre Z** y el **Reporte de caja** muestran la divisa en «Saldos por
  moneda» / «Por moneda» y los totales en Bs suman el equivalente base. La valorización del efectivo
  en USD al arqueo es **informativa** (tasa del día); no genera asiento.

**Qué NO hacer.**

- **No cobre en Bs una factura en USD**: los pagos deben ser en la divisa de la factura; el POS lo
  bloquea y el backend responde `Los pagos de una factura en moneda extranjera deben ser en su
  moneda.`.
- **No dé vuelto en bolivianos** en una factura en USD: el vuelto es en dólares.
- **No agregue lealtad, propina, delivery, precio manual ni descuento manual** a una factura en
  divisa: no se admiten (el POS los oculta y el backend los rechaza).
- **No venda kits, lote/serie, campos personalizados ni pedidos** como factura en divisa.
- **No cambie la tasa ni la factura a mano** para «cuadrar»: la tasa queda congelada en la factura;
  la diferencia de cambio de la CxC se resuelve por **revaluación**, no editando el documento.
- **No reembolse en Bs** una factura en USD: el reembolso y la NC son en la divisa.
- **No prometa factura en divisa sin conexión**: la contingencia offline (§4.14) factura solo en
  moneda local.

**Si algo falla.**

| Síntoma / mensaje | Causa | Qué hacer |
|---|---|---|
| No aparece **«Factura en»** | Facturación en moneda extranjera apagada, sin divisas facturables o programa de monedas apagado | Pida a administración que active **Facturación en moneda extranjera** en **Monedas y tasas**; mientras tanto cobre/facture en moneda local |
| La divisa aparece **deshabilitada** con **`sin tasa vigente`** | No hay tasa para esa divisa según la política (`TODAY`/`LATEST`) | Pida al responsable de tasas que cargue la tasa del día (o cambie la política); facture en moneda local |
| **400** `La facturación en moneda extranjera no está habilitada.` | Se intentó facturar en divisa con la facturación apagada | Actívela en **Monedas y tasas** (`pos:edit`) o facture en moneda local |
| **400** `La moneda EUR no está habilitada para facturar en el POS.` | La divisa no está habilitada o no está en las divisas facturables | Use una divisa facturable o pida habilitarla |
| **400** `La factura en moneda extranjera no admite lealtad, propina ni delivery.` | El carrito lleva cupón, puntos, regalos, propina o delivery | Quítelos o facture en moneda local |
| **400** `La factura en moneda extranjera no admite precio manual ni descuentos manuales.` | Hay precio manual o descuento manual de línea | Quite el ajuste manual o facture en moneda local (los descuentos automáticos sí valen) |
| **400** `Los pagos de una factura en moneda extranjera deben ser en su moneda.` | Un pago está en Bs u otra divisa | Cambie la moneda del pago a la divisa de la factura |
| **400** `El crédito en moneda extranjera no está habilitado.` | Se eligió Crédito con el crédito en divisa apagado | Cobre con efectivo/tarjeta/transferencia/QR o pida habilitar el crédito en moneda extranjera |
| **400** `El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.` | Crédito sin cliente identificado | Seleccione un cliente identificado o cobre al contado |
| **400** `El efectivo recibido (5.00) no puede ser menor que el importe aplicado (4.02).` | Recibido menor que lo aplicado | Escriba un Recibido ≥ importe o ajuste el importe aplicado |
| **400** `Faltan USD 0,98 por cobrar o asignar a crédito.` (pantalla) / `El pago (USD 3.00) es insuficiente para el total de la venta (USD 4.02).` | La Σ de pagos no cubre el total en divisa | Complete el pago o asigne el resto a crédito (si está habilitado) |
| **400** `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` | El **importe aplicado** en efectivo USD supera el tope en Bs equivalentes (se evalúa sobre lo aplicado, no sobre lo recibido) | Aplique menos efectivo USD y complete con tarjeta/transferencia/QR, o pida revisar el tope |
| **400** `El pago en efectivo en USD no está permitido por la configuración del POS.` | El efectivo en divisa está deshabilitado | Cobre en USD por tarjeta, transferencia o QR |
| **400** `La factura en moneda extranjera no admite pagos con abono del cliente.` | Se agregó **Abono del cliente** | Quite el abono; en una factura en divisa no se admite |
| **400** `La moneda local no se puede elegir como moneda de facturación en moneda extranjera.` | Se marcó la moneda local como facturable al configurar | Deje la moneda local fuera de **Divisas facturables** (es siempre la opción por defecto de «Factura en») |
| **400** al guardar: `Para facturar en moneda extranjera se necesita al menos una divisa habilitada.` | Se encendió facturación sin divisa habilitada/facturable | Habilite una divisa en **Monedas permitidas** (o marque divisas facturables) y guarde |
| **400** al guardar: `El crédito en moneda extranjera requiere habilitar la facturación en moneda extranjera.` | Se encendió crédito en divisa con la facturación apagada | Encienda primero **Habilitar facturación en moneda extranjera** o apague el crédito en divisa |
| **403** al anular/acreditar | Falta la autorización de supervisor o el permiso específico | Pida credenciales de un supervisor con `pos:supervisor` y el permiso de anulación/NC |
| El esperado en USD no coincide tras anular o acreditar | Reembolso o NC en la divisa mal contado | Revise las filas `isRefund`/reembolso en USD y el desglose por moneda de la sesión |
| Se cobró un crédito en USD y no hay efectivo en el cajón | Es el comportamiento esperado: el saldo es **CxC ME** | Cobre el saldo por Tesorería; la CxC se revalúa por el módulo de revaluación |

> Manual completo: [cap. 13 §5.18 — Facturación en moneda extranjera](../user-manual/13-pos.md).
> Parametrización, precios convertidos, ejemplos y contabilidad: [guía de moneda extranjera](guia-multimoneda-pos.md) §19–§30.
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §24.
> Caja, CxC y revaluación: [cap. 10 §5.11](../user-manual/10-tesoreria.md).

---

### 4.16 Delivery avanzado: propina real, reserva de stock, distancia y apps

El **Incremento 2.6-b** agrega cuatro opciones al delivery, **apagadas por defecto** y configuradas
por administración en **Delivery** (`/pos-delivery`): **propina real al repartidor**, **reserva de
stock en repartos COD**, **tarifa por distancia** y **canal externo / apps**. Si administración no
las enciende, el delivery funciona **igual que en §4.12**. Usted no configura nada: solo opera lo
que el POS le muestra.

**1. Propina real al repartidor (cuando administración activó «Propina real al repartidor»).**

- La propina se cobra **en efectivo, directamente al repartidor, al entregar**. **No** se suma al
  total ni a los pagos de la factura, y **no** entra a la caja: el cliente le paga la propina al
  repartidor al recibir.
- Al crear el reparto con propina, el POS la muestra como **Pendiente**; al **Entregar** pasa a
  **Pagada**; si se marca **No entregado** o **Cancelar** antes de entregar, pasa a **Anulada**.
  Una vez **Pagada**, no se revierte.
- En el modal de propina, la leyenda dice **«Propina real: se cobra en efectivo al repartidor al
  entregar; no integra el total, los pagos, la factura ni el arqueo.»** (si es informativa, la
  leyenda es la de §4.12).
- **Ejemplo:** reparto de **110,00** con propina real **5,00** → al entregar cobra **110,00** por
  el POS (efectivo/tarjeta/QR según corresponda) y el repartidor cobra **5,00 en efectivo** al
  cliente. En el reporte verá la propina pagada (`courierTipsPaid`) y la pendiente
  (`courierTipsPending`), además de la informativa `courierTips`.

**2. Reserva de stock en repartos COD (cuando administración activó «Reservar stock en repartos
COD»).**

- Al crear un reparto **contra entrega (COD)**, el POS **reserva** el stock de los artículos del
  carrito: el **disponible baja** en ese momento. Ese stock ya no se puede vender en otra venta
  ni en otro reparto mientras la reserva esté activa.
- Si no hay disponible suficiente, el POS no deja crear el reparto y muestra el error de stock del
  motor (`Stock disponible insuficiente …`).
- Al **Entregar**, la reserva se consume y la factura descuenta el stock físico. Si **anula** o
  marca **No entregado** antes de entregar, la reserva se libera y el disponible vuelve.
- Los repartos **prepago** no reservan (la factura ya movió el stock al crear).
- **Ejemplo:** hay **5** `CAFE` disponibles; crea un COD por **2** → disponible **3** y reserva
  activa por 2; una venta de 4 `CAFE` en el POS se bloquea por stock disponible; al entregar el
  reparto, el físico baja a **3** y la reserva queda consumida; si lo anula antes, el disponible
  vuelve a **5**.
- Si el stock físico no alcanza al entregar (por un ajuste manual posterior), la entrega falla
  como siempre; la reserva se restaura activa: avise para corregir el stock y reintente, o
  anule/no entregue.

**3. Tarifa por distancia (cuando administración activó «Habilitar tarifa por distancia»).**

- En **«Datos de entrega»** aparece el campo **«Distancia (km)»**: es **obligatorio** (número mayor
  a 0, hasta 2 decimales, máximo 9999). Si falta, el POS avisa
  **`La distancia en km es obligatoria para calcular la tarifa por distancia.`**.
- El **envío** se calcula con la tarifa de la zona **más** un recargo por los km que excedan los
  **km base incluidos** configurados (`Km base incluidos` / `Bs por km extra` en **Delivery →
  Configuración**): `recargo = (km − km base) × Bs por km extra` (si los km son menores o iguales
  a la base, el recargo es 0). Con **envío gratis**, el envío y el recargo son **0**.
- **Ejemplos** (km base **5**, **Bs 2,00** por km extra, zona **Centro** **10,00**):
  - **3 km o 5 km:** recargo **0,00** → envío **10,00** → total **110,00** (carrito 100,00).
  - **8 km:** `(8 − 5) × 2,00 =` recargo **6,00** → envío **16,00** → total **116,00**.
  - **12,5 km:** `(12,5 − 5) × 2,00 =` recargo **15,00** → envío **25,00** → total **125,00**.
  - Carrito de **200,00** (envío gratis): recargo **0,00**, envío **0,00**, total **200,00**.
- El comprobante y el reporte muestran la **distancia** y el **recargo**. Al **entregar** un COD,
  el sistema recalcula el envío con la distancia guardada y la configuración vigente: si cambió,
  los pagos deben sumar el **total nuevo** (como cualquier re-precio de COD).

**4. Canal externo / apps (cuando administración activó «Habilitar canales externos / apps»).**

- Si el pedido vino de una **app de delivery**, en el reparto elija **Canal del reparto: App
  externa**, escriba la **App externa** (p. ej. `PedidosYa`) y, si la tiene, la **Referencia del
  pedido (opcional)** (p. ej. `PY-7781`). Con **Canal del reparto: Mostrador (POS)** es un reparto
  propio normal.
- La **comisión de la app** se calcula sola (`Comisión de apps (%)`, configurada sobre el subtotal
  + IVA) y se muestra como **informativa** (`Comisión app (informativa)`): **no** se suma al total,
  a los pagos, a la factura ni a la caja. Se ve en el comprobante y en el reporte (por canal). Al
  entregar se conserva la comisión calculada al crear.
- **No hay integración automática** con la app: el pedido se registra a mano con su referencia; el
  POS no recibe pedidos de la app ni sincroniza estados.
- **Ejemplo:** pedido de app con carrito 100,00 + envío 10,00 = **110,00** y comisión **10 %**:
  comisión informativa **11,00**; el cliente paga **110,00**; en el reporte verá `APP` con venta
  110,00 y comisión 11,00.

**Qué NO hacer.**

- **No cobre la propina real por el POS** ni la incluya en los pagos: la cobra el repartidor en
  efectivo. No prometa propina real con tarjeta ni transferencia.
- **No cuente el stock reservado como disponible:** si el POS lo muestra reservado/bloqueado en
  una venta o en otro reparto, es el comportamiento esperado. Si anula el reparto, el disponible
  vuelve.
- **No invente la distancia:** escríbala en km (solo números, hasta 2 decimales, `> 0`). No hay
  mapa ni geolocalización; el recargo se calcula con la distancia que usted escribe.
- **No espere integración con la app:** no hay API, webhooks ni importación de pedidos. Registre a
  mano el canal `APP`, la app y la referencia; la comisión es informativa.
- **No cambie la configuración de delivery** (la enciende y parametriza administración con
  `pos:edit`); el cajero opera con `pos:create`.

**Si algo falla.**

| Síntoma / mensaje | Causa | Qué hacer |
|---|---|---|
| No aparece **«Distancia (km)»** o **«Canal del reparto»** en el modal | La tarifa por distancia o los canales externos están apagados en la configuración; **no es un permiso** | Pida a administración que los active en **Delivery → Configuración** (`pos:edit`) |
| **400** `La distancia en km es obligatoria para calcular la tarifa por distancia.` | La tarifa por distancia está encendida y falta la distancia o es inválida (`<= 0`, `> 9999`, más de 2 decimales) | Escriba la **Distancia (km)** con un número mayor a 0 y hasta 2 decimales |
| **400** `La tarifa por distancia no está habilitada.` | Se envió distancia con la tarifa apagada | Quite la distancia o pida habilitar la tarifa por distancia |
| **400** `La tarifa por distancia necesita un importe por kilómetro mayor a cero.` | Administración encendió la tarifa con **Bs por km extra = 0** | Avise a administración para cargar un importe por km mayor a 0 y guardar |
| **400** `El canal de apps externas no está habilitado.` | Se eligió **Canal: APP** con los canales externos apagados | Use **Canal: POS** o pida habilitar **Canales externos / apps** |
| **400** `El nombre de la app externa es obligatorio para el canal APP.` / `El nombre de la app externa debe tener entre 1 y 60 caracteres.` / `La referencia del pedido externo no puede superar los 60 caracteres.` | Falta la **App externa** con **Canal del reparto: App externa**, excede 60 caracteres o la referencia supera 60 | Escriba la **App externa** (1..60) y acorte la referencia (máx. 60) |
| **400** `Stock disponible insuficiente …` al crear un reparto COD | La reserva de stock COD está activa y no hay disponible suficiente | Reduzca la cantidad, elija otro artículo con stock o pida revisar el inventario |
| No se puede vender por el POS un artículo reservado | La reserva de un reparto COD activo **baja el disponible**; el POS la respeta | Es el comportamiento esperado; entregue o anule/no entregue el reparto para consumir o liberar la reserva |
| **400** `Los pagos deben sumar el total de la venta (Bs <total>).` al entregar un COD con distancia | El re-precio al entregar cambió el envío (configuración/zona vigentes) y los pagos no suman el total nuevo | Cobre el **total recalculado** que muestra el modal **«Entregar reparto»** |
| La **propina real** sigue **Pendiente** después de entregar o pasa a **Anulada** | Se entregó con la propina en 0 (venía Pendiente) o el reparto se marcó no entregado/cancelado | La propina real con importe `> 0` se marca **Pagada** al entregar; si al entregar se deja en 0 o se marca no entregado/cancelar, queda **Anulada** (no se cobra). Una pagada no se revierte |
| La **comisión de la app** no aparece en la factura ni en el total | Es **informativa** por diseño: no integra total, pagos, factura, asiento ni arqueo | Consúltela en el comprobante, el detalle del reparto y el **Resumen** (por canal) |

> Manual completo: [cap. 13 §5.19 — Delivery avanzado](../user-manual/13-pos.md).
> Parametrización y ejemplos: [guía de delivery](guia-delivery-pos.md) §21–§27.
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §25.
> Caja y arqueo: [cap. 10 §5.12](../user-manual/10-tesoreria.md).

---

## 5. Cargar un pedido

1. En el POS abra **Facturas** y elija **Pedidos**.
2. Busque el pedido y haga clic en él o pulse **Cargar pedido**.
3. El carrito se llena con lo **pendiente** del pedido. Complete la venta como siempre.
4. Si el pedido ya tiene factura, el POS lo **bloquea** y dice que ya está facturado. No insista:
   use la factura que ya existe.

> **Pedidos y cotizaciones del POS.** Esta pestaña (**Facturas → Pedidos**) sigue mostrando **todos**
> los pedidos y **«Cargar pedido»**. Los pedidos y las cotizaciones **creados desde el POS** se
> listan, convierten e imprimen en **«Pedidos y cotizaciones»** (§6); también se pueden cargar desde
> aquí si su rol tiene `sales-orders:view` (el `CAJERO` lo trae).

---

## 6. Pedido y cotización en el mostrador

Si el cliente no se lleva la mercadería ahora y quiere **pedir** o **cotizar** antes de comprar,
no haga una factura: guarde un **pedido** o una **cotización**. El POS lo crea como documento de
**Ventas** (con su número) **sin factura, sin generar movimiento de stock y sin tocar la caja**; la
venta se hace después al **convertirlo a venta**.

**Elija el modo.** En la barra del POS, junto a «Productos»/«Facturas», está el selector de
**modo de venta**:

| Modo | Qué hace el carrito |
|---|---|
| **Vender** (por defecto) | El flujo de siempre: **«Cobrar»** la venta (§3 y §4) |
| **Pedido** | El botón primario del carrito es **«Guardar pedido»** |
| **Cotización** | El botón primario es **«Guardar cotización»** (con «Válida hasta» opcional) |

**«Aparcar venta»**, **«En espera (N)»** y **«Asignar lotes/series»** solo están en modo
**Vender**. El resto del carrito (cliente, descuentos, cambiar precio con supervisor, vaciar)
funciona igual en los tres modos. Al convertir después un documento a venta, el POS vuelve solo a
**Vender**.

**Guardar un pedido o una cotización (paso a paso)**

1. **Elija el cliente** (es obligatorio para guardar: el botón no se habilita sin cliente; el
   tooltip dice «Selecciona un cliente para guardar el pedido» / «Selecciona un cliente para
   guardar la cotización»). Si el cliente no existe, cree el mínimo con **«+ Nuevo cliente»**
   (§4.5).
2. **Arme el carrito** (artículos, cantidades, descuentos y, si autoriza un supervisor, precio
   manual) y verifique que la **caja esté abierta** (§2) y la **tasa del día** cargada (como para
   vender): guardar un pedido o una cotización exige caja abierta, como vender. Sin caja el botón
   está deshabilitado con el tooltip «Abre la caja para guardar un pedido» / «Abre la caja para
   guardar una cotización».
3. Elija el modo **Pedido** o **Cotización** y pulse **«Guardar pedido»** / **«Guardar
   cotización»** en el carrito.
4. En el modal **«Guardar pedido»** / **«Guardar cotización»** revise **Cliente**, **Artículos**
   («N ítems») y **Total estimado**, escriba la **Nota (opcional)** (hasta 120 caracteres; por
   ejemplo «cliente retira el viernes») y, solo en cotización, la **Válida hasta (opcional)**
   (fecha; no puede ser anterior a hoy). El modal avisa:
   - Pedido: «No se crea factura ni se mueve stock ni caja; el pedido queda en Ventas para
     convertirlo a venta.»
   - Cotización: «No se crea factura ni se mueve stock ni caja; la cotización queda en Ventas para
     convertirla a pedido o venta.»
5. **Si el carrito necesita supervisor** (precio manual o descuento manual por encima del tope),
   el modal muestra **«Autorización de excepción»**: pida al supervisor su **Usuario del
   supervisor** y **Contraseña** (y el **Motivo del descuento (opcional)** si es un descuento sobre
   el tope) y pulse **«Autorizar excepción (supervisor)»**. Es la misma regla que el cobro: el
   autorizador debe ser supervisor (`pos:supervisor` + `discounts:authorize` o
   `sales:price-override`). La autorización **no se guarda** en el documento: se pide de nuevo al
   convertir a venta.
6. Pulse **«Guardar pedido»** / **«Guardar cotización»**. Verá el aviso **«Pedido <código>
   guardado»** / **«Cotización <código> guardada»**: el carrito se vacía (el cliente se conserva),
   se limpian pagos, precio manual, descuentos y excepciones, y el documento queda en **Ventas**
   con su número. Si el sistema rechaza (por ejemplo sin caja, cliente inactivo o un error de
   supervisor), el error se muestra **dentro del modal** y el carrito **no se pierde**.

> **Qué NO se crea al guardar:** no hay factura, ni cobro, ni movimiento de caja, ni asiento, ni
> consumo de serie de factura, ni salida de stock (kardex). La **cotización** solo actualiza el
> *stock cotizado* (`stockQuoted`, informativo; no aparta mercadería); el **pedido** sí
> **compromete existencia** mientras está abierto, como cualquier pedido de Ventas (el disponible
> baja y se libera al entregarlo o facturarlo como venta directa y al cerrarlo o cancelarlo; en
> una factura con entrega pendiente sigue comprometido hasta la entrega). La caja, el arqueo y el
> Reporte de caja no cambian; el cobro ocurre recién al **convertir a venta**.

**Ver la lista: «Pedidos y cotizaciones»**

- Pulse **«Pedidos y cotizaciones»** en la barra del POS (necesita `pos:view`). La lista muestra los
  documentos **originados en el POS** de la **terminal activa**, los más recientes primero (hasta
  20), con el aviso «Solo terminal actual · últimos 20 documentos».
- Cada fila muestra **tipo** (Pedido / Cotización), **código**, **fecha**, **cliente**, **total**,
  **estado**, el vencimiento de la cotización (**«Vence: dd/mm/yyyy»** o **«Vencida»**) y, en los
  pedidos, **«Facturado»** o **«Facturado parcial»**.
- Si no hay documentos: «No hay pedidos ni cotizaciones del POS en esta terminal.». Si la carga
  falla: aviso y **«Reintentar»**.
- La pestaña **Facturas → Pedidos** sigue igual: muestra **todos** los pedidos y **«Cargar
  pedido»**; los documentos que nacieron en el POS se gestionan en **«Pedidos y cotizaciones»**.

**Convertir a venta**

1. En **«Pedidos y cotizaciones»**, pulse **«Convertir a venta»** en el pedido o la cotización.
   Está **deshabilitado con su motivo** si el pedido **ya está facturado** («El pedido ya está
   facturado») o **no se puede facturar** («El pedido no se puede facturar»: cancelado o cerrado),
   o si la cotización **está anulada**, **está cerrada** o **ya fue convertida en pedido**.
   Una cotización **vencida sí se puede convertir**: el sistema vuelve a calcular el precio como
   en Ventas.
2. Si su carrito tiene artículos, el POS pregunta **«¿Reemplazar el carrito?»**; confirme con
   **«Sí, convertir a venta»** (cotización) o **«Sí, cargar pedido»** (pedido).
3. **Pedido:** el POS lo carga al carrito con lo **pendiente** (como en §5) y enlaza el pedido para
   que la factura quede asociada. **Cotización:** primero la convierte en **pedido** (con todas sus
   líneas) y luego carga ese pedido al carrito. Verá **«Pedido cargado — completa la venta para
   facturarlo»** o **«Cotización convertida en pedido <código> — completa la venta para
   facturarla»**.
4. El POS cambia a **Vender**, abre el carrito y queda listo para cobrar. Complete la venta como
   cualquier otra (§3 y §4): el **cobro** (efectivo, tarjeta, transferencia, QR, abono o crédito) y
   la **factura** recién aquí se registran; el stock y el asiento se mueven **una sola vez**.

**Convertir a pedido (solo cotización)**

- Pulse **«Convertir a pedido»** en la fila de la cotización. El sistema crea **un pedido con todas
  las líneas** (no hay conversión parcial), avisa **«Cotización convertida en pedido <código>»** y
  refresca la lista: la fila del **pedido** aparece y la cotización queda **Cerrada** (ya no se
  vuelve a convertir). El pedido se puede convertir a venta cuando el cliente decida. Si después
  ese pedido se **cancela** en Ventas, la cotización se **reabre** y se puede volver a convertir.
- Si la cotización está vencida, el pedido toma el precio recalculado como en Ventas. La
  conversión valida stock, impuestos y precios; si algo falla, se muestra el mensaje y no se crea
  nada.

**Imprimir**

Pulse **«Imprimir»** en la fila del pedido o la cotización: se abre el **PDF** del documento en
una pestaña nueva (mismo formato que Ventas; no es un ticket ESC/POS). Solo aplica a documentos
originados en el POS de la terminal activa. Si falla: **«No se pudo generar el PDF del
documento»**.

**Vencimiento de la cotización**

- La **Válida hasta** es **opcional e informativa**: la lista muestra **«Vence: dd/mm/yyyy»** o
  **«Vencida»**.
- **No bloquea** la conversión: una cotización vencida se puede convertir en pedido o en venta, y
  el precio se recalcula con el motor de Ventas.

**Qué NO hace el pedido ni la cotización**

- **No crea factura, ni cobro, ni movimiento de caja, ni asiento**, ni mueve stock/kardex, ni
  consume serie de factura. La **cotización** solo actualiza `stockQuoted` (referencial; no aparta
  stock). El **pedido**, en cambio, como todo pedido de Ventas, **compromete existencia**: el
  disponible baja mientras está abierto y se libera al entregarlo o facturarlo como venta directa
  y al cerrarlo o cancelarlo (en una factura con entrega pendiente sigue comprometido hasta la
  entrega); no se crea ningún movimiento de inventario hasta la factura directa o la entrega.
- **No entra** en el arqueo, el esperado, las ventas del día ni el Reporte de caja; **cerrar caja
  no los borra**.
- **No se cobra un anticipo** ni parte del pedido/cotización: el cobro es al convertir a venta.
- **No se edita** el pedido ni la cotización desde el POS: el pedido se edita en **Ventas** (por
  quien tenga permisos de Ventas) o se ajusta en el carrito al convertirlo a venta; la cotización
  no se edita desde el POS.

**Errores comunes**

| Lo que ve | Qué hacer |
|---|---|
| No aparece **Guardar pedido / Guardar cotización** o está deshabilitado | Carrito vacío, sin caja abierta, sin cliente seleccionado o una operación en curso; si su rol no tiene `pos:create`, el sistema rechaza el guardado con 403. Pase el mouse para leer el tooltip; abra caja (§2) y seleccione un cliente. |
| «Abre la caja para guardar un pedido.» / «Abre la caja para guardar una cotización.» | No hay caja abierta en la terminal: abra caja (§2) antes de guardar. |
| «Selecciona un cliente para guardar el pedido.» / «…la cotización.» | Falta seleccionar un cliente activo (no vale dejarlo vacío). Elija uno o cree el mínimo con «+ Nuevo cliente» (§4.5). |
| «La validez de la cotización no puede ser anterior a la fecha de la cotización.» | La **Válida hasta** es anterior a hoy: corríjala o déjela vacía. |
| «La nota no puede superar 120 caracteres.» | Acorte la **Nota (opcional)**. |
| «La excepción requiere credenciales de supervisor.» | El carrito tiene precio manual o descuento sobre el tope: pida al supervisor que autorice en el modal (§4.8). |
| «La cotización está anulada» / «La cotización está cerrada» / «La cotización ya fue convertida en pedido» (botón deshabilitado) | La cotización ya no se puede convertir; si necesita otro pedido, cree uno nuevo desde el POS o en Ventas. |
| «El pedido ya está facturado» / «El pedido no se puede facturar» (botón deshabilitado) | El pedido ya tiene factura o está cancelado/cerrado; use la factura existente o no lo cargue. |
| «El pedido <código> ya está facturado (…). No se puede facturar dos veces.» | El pedido ya tiene factura activa: no lo cargue de nuevo; use la factura que existe. |
| No veo el pedido o la cotización en **Ventas** | Su usuario no tiene los permisos del módulo de Ventas (el cajero no gana permisos de Ventas por 2.2); use **«Pedidos y cotizaciones»** del POS. El documento sí está en Ventas para quien tenga el permiso del módulo. |
| No aparecen **Pedidos y cotizaciones** ni los modos | Falta `pos:view`/`pos:create` o la terminal no está asignada; pida el rol o la asignación. |
| «No se pudieron cargar los pedidos y las cotizaciones.» | Revise la conexión/terminal y pulse **Reintentar**. |
| «No se pudo guardar el pedido.» / «No se pudo guardar la cotización.» / «No se pudo convertir la cotización en pedido.» / «No se pudo convertir el documento en venta.» / «No se pudo generar el PDF del documento» | Error de red o inesperado sin mensaje del backend: reintente; si persiste, avise al supervisor. Al guardar, el modal queda abierto y el carrito se conserva. |

---

## 7. Aparcar una venta y retomarla

Si el cliente de adelante todavía está decidiendo o se olvidó de algo, no pierda el carrito:
**apárquelo** y atienda al siguiente. Aparcar **no es vender**: no crea factura, no mueve stock,
no toca la caja ni consume numeración.

> **Delivery:** en el modo **Delivery** no hay **«Aparcar venta»** ni **«Asignar lotes/series»**;
> el reparto se crea desde el modal **«Datos de entrega»** (§4.12). Si necesita guardar un carrito
> sin cobrar, hágalo en el modo **Vender** (sin Delivery).

**Aparcar**

1. Arme el carrito con el cliente y los artículos (como en §3). Hace falta **caja abierta** en la
   terminal (si no, el sistema responde «Abre la caja para aparcar una venta.»).
   **No se puede aparcar una venta con cupón, puntos o regalos**: la venta en espera no guarda
   lealtad; el POS lo bloquea con **`Quita el cupón, los puntos y los regalos antes de aparcar la
   venta.`** (§4.11). Quite la lealtad o cobre la venta.
2. Pulse **Aparcar venta** en el carrito (junto a «Vaciar carrito» / «Finalizar Venta»). Si el
   carrito está vacío o no hay caja abierta, el botón está deshabilitado.
3. En el modal **Aparcar venta** revise el **cliente**, los **N ítems** y el **Total estimado**;
   escriba una **Nota (opcional)** (hasta **120** caracteres, con contador) si le sirve para
   reconocerla después (por ejemplo, «cliente pregunta precio»). El modal avisa: «No se crea
   factura ni se mueve stock/caja; la venta queda en espera para retomarla.», que **la
   autorización de supervisor no se guarda** (se pedirá de nuevo al retomar/cobrar) y la línea «La
   venta vence en <TTL> (configurable en Ajustes → POS).». Si el backend rechaza, el error se
   muestra dentro del modal (no se cierra) y el carrito se conserva.
4. Pulse **Aparcar** (o **Cancelar** para volver). Verá **«Venta en espera guardada»** (con su
   vencimiento): el carrito queda vacío, **el cliente seleccionado se conserva** y se limpian
   pagos, precio manual, descuentos autorizados y excepciones; el contador **«En espera (N)»**
   sube.

> **Qué guarda:** el cliente, las líneas (artículo, cantidad, precio, descuentos automáticos y
> manuales, precio manual con su motivo, lote/serie y campos que correspondan), el **total
> estimado** (es solo una referencia; el total real se calcula al vender), la nota, su terminal y
> su usuario. **No guarda la autorización de supervisor** de un precio o descuento: si la línea la
> necesita, se pide de nuevo al cobrar (§4.8). Tampoco guarda **lealtad** (cupón, puntos o
> regalos): no se puede aparcar con ellos (§4.11).

**El contador «En espera (N)» y la lista**

- En la cabecera del POS, junto a las pestañas Productos/Facturas, está **«En espera (N)»**: N son
  las ventas en espera **suyas** en la terminal actual. Con N = 0 el botón abre igual la lista
  vacía («No hay ventas en espera en esta terminal.»).
- Pulse **«En espera (N)»** para abrir **«Ventas en espera»**. Cada fila muestra **hora**,
  **cliente** (o «Consumidor final»), **N ítems** (las líneas del carrito), **total estimado**, **vencimiento**, la **nota**
  si la hay y el **cajero** («Cajero: <nombre>», cuando ve las de otros). Las acciones son
  **Retomar** y **Descartar**.
- **«Ver de otros cajeros»** (solo con `pos:supervisor` o administrador): muestra las ventas en
  espera de los demás cajeros de **esa misma terminal** y permite retomarlas o descartarlas. No se
  ven ventas en espera de **otras terminales** (el modal aclara «Solo terminal actual»). Sin
  `pos:supervisor`, el sistema responde «Solo un supervisor puede ver las ventas en espera de
  otros cajeros.».
- La lista se actualiza al abrirla y al operar; no es en tiempo real (no hay aviso automático si
  otro cajero aparca o retoma).

**Retomar**

1. En **Ventas en espera**, pulse **Retomar** en la fila. Si su carrito ya tiene artículos, el POS
   pide confirmación: «Ya hay un carrito con N ítems: se reemplazará por la venta en espera.
   ¿Continuar?».
2. El POS **consume** la venta en espera (ya no se puede retomar dos veces) y reconstruye el
   carrito: cliente, líneas, descuentos manuales y automáticos y precio manual con su motivo. Los
   **precios se revalidan con el motor de precios** como en una venta nueva, el descuento
   automático lo vuelve a resolver el motor, se limpian pagos y excepciones, y la factura vuelve a
   ser **directa**. Verá **«Venta en espera retomada»** y el foco en
   Productos.
3. **Si el cliente ya no existe o no está activo**, el carrito se carga con **Consumidor final**
   (o queda sin cliente si no hay genérico) y un aviso. **Si al retomar un artículo ya no está
   disponible**, el backend responde 409 con el mensaje «No se puede retomar la venta en espera
   porque estos artículos ya no están disponibles para la venta: …» y **no consume** la venta en
   espera (sigue en la lista): el POS lo muestra, **no** reemplaza su carrito (conserva el que
   tenía) y refresca la lista. No hay retomar parcial: si quiere vender el resto, ármelo como una
   **venta nueva** y **descarte** la venta en espera original; si no, descártela y rearme el
   carrito. Si el retomar responde 200 pero una línea no se pudo resolver (artículo inactivo o no
   vendible), se omite con el aviso «No se pudo cargar: <código>»; si no se pudo cargar ninguna
   línea, el carrito queda vacío y se avisa. Revise las líneas antes de cobrar.
4. Complete la venta como siempre (§3 y §4): los **precios, el stock, el cupo y la serie** se
   revalidan al completar. Si la línea llevaba un **precio manual o un descuento que necesitaba
   supervisor**, la autorización **no se guardó**: pídala otra vez al cobrar (§4.8).

> Si retoma y **no completa** la venta, el carrito queda en el POS: puede modificarlo y volver a
> **Aparcarlo** (se crea una venta en espera nueva) o vaciarlo. La venta en espera retomada ya quedó
> consumida: no se retoma dos veces.

**Descartar**

1. En **Ventas en espera**, pulse **Descartar** en la fila. El POS pide confirmación: «¿Descartar
   la venta en espera de <cliente>? No se crea factura ni se mueve stock.».
2. Confirme: la venta en espera queda **descartada** y desaparece de la lista. **No** crea factura,
   no mueve stock ni caja y **no es una anulación** (no hay factura que anular); se hace con
   `pos:create`, sin pedir supervisor. Queda como **historia** (no se borra de la base).

**Si la venta en espera ya no está**

- **Venció:** pasó el tiempo de vencimiento (TTL). Desaparece de la lista y no se puede retomar;
  el sistema muestra «La venta en espera expiró.» y refresca la lista.
- **Ya fue retomada** (por usted u otro cajero/supervisor): «La venta en espera ya fue retomada.».
- **Ya fue descartada:** «La venta en espera fue descartada.» / «La venta en espera ya fue
  descartada.».
En los tres casos, refresque la lista y vuelva a armar el carrito si aún lo necesita.

**Vencimiento (TTL)**

- Cada venta en espera vence a los minutos que fije **Ajustes → POS → POS — Ventas en espera →
  «Vencimiento de ventas en espera (minutos)»** (`posParkedSaleTtlMinutes`): por defecto **1440**
  (24 horas), rango **5 a 10080** (7 días). Lo configura un administrador (`settings:edit`).
- Los cambios de TTL aplican a las ventas **nuevas**; una venta ya aparcada conserva su
  vencimiento. El TTL es **por empresa** (no por terminal ni por cajero).
- Al vencer desaparece de la lista y no se puede retomar. No hay proceso que borre las vencidas:
  quedan como historia (el sistema resuelve el vencimiento al listar, retomar o descartar).

**Qué NO hace la venta en espera**

- **No crea factura, ni cobro, ni movimiento de caja, ni asiento**, ni mueve stock/kardex, ni
  consume serie/numeración. **No reserva stock**: otra venta puede usar el mismo stock mientras
  tanto; al completar se revalida.
- **No entra en el arqueo, el esperado, las ventas del día ni el Reporte de caja**. Cerrar caja
  **no borra** las ventas en espera: quedan para cuando vuelva a abrir en la misma terminal; el
  turno cerrado no las suma.
- **No se ve fuera de la terminal activa** (para otra terminal, cambie a ella si está asignado; un
  admin ve todas) ni la puede retomar/descartar otro cajero (salvo un supervisor de la misma
  terminal). Pertenece a la terminal y al cajero que la aparcó.
- **No se edita** como venta en espera: se retoma, se modifica en el carrito y se cobra (o se
  vuelve a aparcar).

**Errores comunes**

| Lo que ve | Qué hacer |
|---|---|
| «Abre la caja para aparcar una venta.» | Abra caja (§2) antes de aparcar; retomar y descartar no la exigen. |
| No aparece **Aparcar venta** o está deshabilitado | Carrito vacío, sin caja abierta, operación en curso o su rol no tiene `pos:create`. |
| «La venta en espera expiró.» | Venció por TTL: desaparición de la lista; vuelva a armar el carrito. |
| «La venta en espera ya fue retomada.» / «La venta en espera fue descartada.» / «La venta en espera ya fue descartada.» | Otro usuario (o usted en otra pestaña) la retomó o descartó; refresque la lista. |
| «No se puede retomar la venta en espera porque estos artículos ya no están disponibles para la venta: …» (409) | La venta en espera **sigue en la lista** (el retomar es todo-o-nada): el POS muestra el mensaje, conserva su carrito y refresca la lista. No hay retomar parcial: venda el resto con una venta nueva y descarte la original, o descártela y rearme el carrito. |
| «Solo un supervisor puede ver las ventas en espera de otros cajeros.» | «Ver de otros cajeros» requiere `pos:supervisor`; pida a un supervisor (o use su usuario) y verifique que sea la misma terminal. |
| «La venta en espera pertenece a otro cajero: solo un supervisor puede operarla.» | No es suya: pida a un supervisor de la terminal que la retome o descarte. |
| «No hay ventas en espera en esta terminal.» | No es un error: no hay ventas en espera suyas (o de otros, si el toggle está activo) en la terminal. |
| «No se pudo guardar la venta en espera.» / «No se pudo retomar la venta en espera.» / «No se pudo descartar la venta en espera.» | Fallo de red o error inesperado sin mensaje del backend: reintente; si persiste, revise la conexión/sesión. Al aparcar o retomar con error, su carrito se conserva. |
| «El artículo <código> no está disponible para la venta.» al aparcar | Una línea usa un artículo ya no vendible: quítela o cámbiela. |
| «La venta en espera debe tener al menos un artículo.» / «La venta en espera no puede superar los 200 artículos.» / «La nota de la venta en espera no puede superar los 120 caracteres.» | Validaciones del carrito/nota: agregue artículos, divida la venta o acorte la nota. |

---

## 8. Ver, reimprimir, anular y acreditar

- **Ver o imprimir una factura:** en **Facturas** (o **Reservas**), haga clic en el documento. Se
  imprime en el **formato de su terminal** (**Rollo**, **Carta** o **Media carta**; sin formato
  configurado, **rollo**): con **agente local** y rollo sale por la impresora térmica
  (**«Ticket enviado a la impresora»**); con **navegador** o formato carta/media carta se abre el
  **PDF** en una pestaña. Si el agente falla, se abre el PDF con el aviso de fallback. **No** lo
  carga al carrito (§4.10).
- **Repetir una venta:** pulse **Repetir venta** en la factura. Si el carrito ya tiene artículos,
  el POS pide confirmación antes de reemplazarlo. Se crea una factura **nueva**.
- **Anular una factura (llamar al supervisor):** use la acción **Anular** (icono «Anular factura
  (requiere supervisor)»). El modal **Autorización requerida** pide **Usuario del supervisor**,
  **Contraseña** y el **motivo**, y confirma con **Autorizar**. El motivo es obligatorio para una
  factura emitida aunque el campo diga «Motivo (opcional)». Corresponde cuando la factura está
  **dentro del plazo de anulación** (por defecto, hasta el día 9 del mes siguiente; el modal
  muestra la fecha límite). Fuera del plazo no se anula: corresponde **Nota de Crédito** (§9). En
  el POS la anulación revierte primero los cobros aplicados a la factura. Si la venta se cobró en
  una **sesión ya cerrada**, el efectivo que devuelva al cliente no entra solo en el esperado de
  la sesión abierta: avise al supervisor y anótelo en el cierre.
  Si la factura llevó **propina**, la anulación revierte el asiento **completo** (incluida la
  propina) y los cobros; la factura queda **CANCELADA** y la propina en efectivo deja de contar
  en el arqueo y en el reporte (§4.9). Si la factura tenía **lealtad**, la anulación **revierte
  todos** los puntos ganados, **restaura todos** los canjeados y deja el **cupón disponible** de
  nuevo; el saldo de puntos puede quedar negativo si el cliente ya los gastó (§4.11).
- **Devolver / Acreditar (Nota de Crédito parcial):** si el cliente devuelve o reclama una compra
  y la factura está **fuera del plazo de anulación**, use **Devolver / Acreditar** con el
  supervisor. Elegir líneas y cantidades, motivo, **si la mercadería vuelve o no al stock**
  (**«Reingresar al stock»**), supervisor y saldo a favor: todo está en **§9**. La NC **no
  revierte la propina**: si hay que devolverla, corresponde **Anular** la factura (§4.9). Con
  **lealtad**, la **NC total** revierte todos los puntos ganados, restaura los canjeados y libera
  el cupón; la **NC parcial** revierte/restaura solo la **parte proporcional** y **no** libera el
  cupón hasta completar el total (§4.11).
- **Factura prepago de un reparto (delivery):** cuando un reparto **prepago** no se entrega o se
  cancela **antes de salir** (estado `PENDING` o `PREPARING`), la factura se **anula** desde el
  propio reparto (**«No entregado»** si ya está **En camino**, o **«Cancelar»** si está pendiente o
  en preparación) con la **Autorización de supervisor** (`pos:supervisor` +
  `sale-invoices:cancel`); la anulación revierte pagos, stock/kardex, asiento y lealtad. Si la
  anulación falla, el reparto **no** cambia de estado. No se emite NC para un reparto; si el
  reparto ya no está en esas condiciones, corrija la factura por la vía normal (§8 y §9). Detalle
  en §4.12.
- **Venta cobrada en divisa (anulación / NC):** la **anulación total** (con supervisor, dentro del
  plazo) revierte la factura, el cobro, el stock, el asiento y la lealtad, y registra el reembolso
  en **moneda local**; **el efectivo en divisa permanece en el cajón**: usted **entrega Bs**, no
  divisa. La **NC** sigue su flujo normal: el reembolso en efectivo del abono se hace en **Bs**
  con **Devolver abono** (Caja, caja abierta) y crea el movimiento **Reembolso de abono** local; si
  no se reembolsa, queda saldo a favor. **Nunca** se reembolsa en divisa (§4.13).
- **Cambio:** desde el POS es **asistido**: acredite lo devuelto y pulse **Iniciar cambio (nueva
  venta)**; luego cobre la venta nueva con **Abono del cliente** y la diferencia (§9). No hay
  una pantalla combinada que calcule la diferencia ni una venta automática.
- **Devolución física de una FRV:** se registra en **Ventas → Devoluciones** (no desde el POS).
  El POS acredita lo financiero de la FRV, pero no crea la devolución física.

> **El supervisor no es el cajero:** la autorización la da una persona con rol
> `POS_SUPERVISOR` (o un administrador). No comparta contraseñas.
>
> **Sello de reimpresión:** la reimpresión de una factura es abrir de nuevo su PDF, sin sello. El
> sello de reimpresión existe para el **Cierre Z** (§13).

---

## 9. Si el cliente devuelve o reclama una compra

**Primero mire el plazo.** En **Facturas** (o **Reserva**), sobre la factura del cliente, pulse
**Devolver / Acreditar**. El modal muestra la **fecha límite** y la vía que corresponde:

| Si la factura está… | Lo que corresponde | Cómo se hace |
|---|---|---|
| **Dentro del plazo de anulación** (por defecto, hasta el día 9 del mes siguiente a su emisión; la fecha exacta la muestra el modal) | **Anular** la factura | **Anular** con el **supervisor** (usuario, contraseña y motivo). No se emite NC. |
| **Fuera del plazo** y dentro de los días configurados para acreditar (180 por defecto; `0` = sin límite) | **Nota de Crédito parcial** | **Devolver / Acreditar** con el supervisor. |

> **Reparto de delivery:** si la factura viene de un reparto **entregado**, se corrige por esta
> misma vía (anulación o NC) como cualquier factura. Si el reparto **no se entregó** o se canceló
> **antes de salir**, la factura prepago se anula desde el propio reparto (**«No entregado»** o
> **«Cancelar»**, con supervisor) y su reversión es la de la anulación (§4.12); no se emite NC por
> el reparto.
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
>
> **La NC no devuelve la propina.** Acredita importes, IVA y CxC de la venta, pero la propina
> (si la hubo) **sigue** en la factura, en el arqueo y en el reporte. La propina solo se revierte
> **anulando** la factura (§4.9, §8).
>
> **Lealtad en la NC.** Si la factura tenía puntos y/o cupón, la **NC total** (o la anulación)
> revierte todos los puntos ganados, restaura los canjeados y deja el cupón reutilizable; la
> **NC parcial** revierte y restaura de forma **proporcional** (`floor(puntos × ratio)`, con
> `ratio = Σ NC / total de la factura`) y solo libera el cupón cuando el ratio llega a **1**. El
> saldo de puntos puede quedar **negativo** si el cliente ya los gastó. No es un movimiento de
> caja: el arqueo no cambia por la lealtad (§4.11).

**Cómo acreditar (Devolver / Acreditar)**

1. En **Facturas** (o **Reserva**), sobre una factura o reserva **activa**, pulse **Devolver /
   Acreditar**. Las **anuladas** no muestran la acción.
2. Revise el **banner de plazo** y el **aviso de stock**:
   - Si dice **Corrección por anulación** («Dentro del plazo de anulación (hasta …): la corrección
     es anular la factura. Usá el botón Anular.»), no se puede acreditar: pulse **Cerrar** y use
     **Anular** en la fila (§8).
   - Si dice **Corrección por Nota de Crédito** («Fuera del plazo de anulación: corresponde Nota de
     Crédito (hasta …).»), continúe.
   - En una **FVE directa**, el aviso de stock dice: «La Nota de Crédito devuelve al inventario
     las líneas inventariables marcadas con “Reingresar al stock”; si lo desmarcás, la mercadería
     no vuelve al stock (se acredita igual). Los servicios no mueven stock.». En una **FRV**
     dice: «Esta es una factura con entrega pendiente (FRV): la Nota de Crédito acredita lo
     financiero y no mueve inventario; la devolución física se gestiona aparte.».
3. En la tabla de líneas vea **Vendido**, **Acreditado** y **Disponible** (vendido − acreditado), y
   las columnas **Cantidad a acreditar**, **Importe estimado** y —en una **FVE directa**— la
   casilla **«Reingresar al stock»** por línea. Elija las líneas y escriba las **cantidades**:
   pueden ser **parciales** (por ejemplo, 1 de 3) y nunca más que el **Disponible**.
   **Seleccionar todo** marca todas las líneas con saldo y lleva la cantidad al máximo;
   **Limpiar** las pone en cero. Las líneas con **Disponible 0** no se pueden elegir. Para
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
   <importe>»). Si hay saldo a favor, verá además el botón **«Iniciar cambio (nueva venta)»**
   (cambio asistido, más abajo); use **Imprimir NC** (PDF rollo) para la NC o **Cerrar**. Si
   **no hubo saldo a favor** (factura impaga o NC que solo cubrió la deuda), el resultado dice
   «La Nota de Crédito redujo la deuda de la factura; no generó saldo a favor.» y no hay botón
   de cambio. Las facturas y los abonos se actualizan solos.

**¿Vuelve la mercadería al stock? («Reingresar al stock»)**

- **FVE directa:** cada línea **inventariable** trae la casilla **«Reingresar al stock»**,
  **marcada por defecto**.
  - **Déjela marcada** si la mercadería vuelve al inventario: la NC devuelve stock por la cantidad
    acreditada (kardex al costo).
  - **Desmárquela** si la mercadería **no vuelve** (producto dañado, roto, vencido o perecedero,
    consumido, etc.): la NC **acredita igual** (importe, IVA, deuda y saldo a favor), pero **no
    mueve stock ni kardex**.
  - La casilla se habilita cuando la cantidad a acreditar es mayor que 0; si la cantidad es 0
    queda deshabilitada pero conserva su marca. **Seleccionar todo** y **Limpiar** solo tocan
    cantidades: **conservan** la marca.
- **Servicios y artículos no inventariables:** la columna dice **«No aplica»**; no mueven stock.
- **FRV (entrega pendiente):** la columna dice **«No aplica»**; la NC **no mueve stock en ningún
  caso**. La devolución física de esa mercadería se registra en **Ventas → Devoluciones** (ancla
  la entrega); el POS no la crea.

**Si la NC genera saldo a favor**

- **Factura impaga** (o NC que solo cubre la deuda pendiente): la NC reduce la deuda; **no hay
  saldo a favor**.
- **Factura cobrada (total o parcial) y NC que supera la deuda pendiente:** lo que excede la
  deuda queda como **abono/saldo a favor** del cliente. Se ve en **Tesorería → Pagos Recibidos**
  y en los abonos del cliente.
  - **Devolverlo en efectivo:** necesita **caja abierta**. Con el **cliente de la factura**
    seleccionado en el POS (el botón **Devolver abono** aparece cuando el cliente tiene abonos con
    saldo), pulse **Devolver abono** y elija **Caja (efectivo)**. El reembolso sale de la caja y
    **baja el esperado**; queda en la sesión como movimiento **Reembolso de abono**. Si no hay
    caja abierta verá «Abrí una caja para devolver efectivo desde el POS; si no, devolvé por
    transferencia.» y el modal queda abierto para cambiar a **Transferencia (banco)**.
  - **Devolverlo por transferencia:** elija **Transferencia (banco)**; no crea movimiento de caja
    ni cambia el arqueo.
  - **Ojo:** el movimiento **Reembolso de abono** **no se anula desde caja** (no tiene «Anular
    movimiento»): el saldo a favor ya se devolvió al cliente. Si se reembolsó mal, avise al
    supervisor.
  - **Desde Tesorería → Pagos Recibidos → ⋯ → Devolver abono:** el comportamiento no cambia; sin
    sesión POS no hay movimiento de caja.
  - **Aplicarlo:** en la próxima venta, agregue el medio **Abono del cliente** y elija el abono.

**Cambio: acreditar y vender de nuevo (cambio asistido)**

El cambio no tiene una pantalla que calcule la diferencia ni una venta automática: haga **dos
documentos** —la Nota de Crédito de lo devuelto y una venta nueva de lo reemplazado—.

1. Acredite lo devuelto con **Devolver / Acreditar** (con el stock selectivo que corresponda).
   Si la factura está **dentro del plazo de anulación**, anule (§8) y haga después una venta
   nueva normal.
2. En el resultado de la NC, si hay **saldo a favor**, pulse **«Iniciar cambio (nueva venta)»**.
   El modal se cierra, queda seleccionado el **cliente de la factura**, el POS pasa a **Productos**
   con el buscador listo. Si el carrito tiene líneas, confirme «¿Vaciar el carrito para iniciar
   el cambio?» (**Sí, vaciar e iniciar cambio** / **Cancelar**).
3. Agregue los artículos de reemplazo (el POS fija **Factura directa**).
4. Pulse **Cobrar**: agregue **Abono del cliente** para usar el saldo; si la venta nueva cuesta
   **más**, cobre la **diferencia** con efectivo, tarjeta o transferencia; si cuesta **menos** y
   sobra saldo, reembolse con **Devolver abono** (en efectivo con caja abierta; transferencia si
   no).
5. Complete la venta. Verá: «Cambio: agregá los artículos de reemplazo y cobrá con Abono del
   cliente; la diferencia se cobra o se devuelve con los medios del POS.».

- **Sin saldo a favor** (factura impaga o NC que solo cubrió la deuda): no hay botón **«Iniciar
  cambio (nueva venta)»**; el resultado dice «La Nota de Crédito redujo la deuda de la factura;
  no generó saldo a favor.». Haga una **venta nueva** normal con los reemplazos.
- **No hay pantalla combinada de diferencia ni venta automática**: el cambio es **asistido**.

**Lo que aún no se hace desde aquí**

- **Devolución física de una FRV:** se registra en **Ventas → Devoluciones**; el POS no la crea.
- **Reembolso en tarjeta:** no; **Devolver abono** solo **Caja (efectivo)** o **Transferencia
  (banco)**.
- **Pantalla combinada de cambio** que calcule la diferencia antes de vender y **venta
  automática**: no; el cambio es asistido.
- **Anular una NC** desde el POS: se hace en **Ventas → Notas de Crédito**.
- **Anular un Reembolso de abono** desde caja: no se puede (ya se devolvió al cliente).
- **Devolver efectivo sin caja abierta:** no desde el POS; use transferencia o abra caja.
- **Servicios:** ni la acreditación ni un cambio de servicios mueven stock.
- La NC sobre una **FRV no mueve stock**.

**Errores comunes de esta operación**

| Lo que ve | Qué hacer |
|---|---|
| Banner **Corrección por anulación**: «Dentro del plazo de anulación (hasta …): la corrección es anular la factura. Usá el botón Anular.» | Cierre el modal y pulse **Anular** en la fila; llame al supervisor (§7). |
| Banner **No se puede acreditar** con el motivo (por ejemplo «No quedan cantidades por acreditar en esta factura.») | Siga el mensaje; no hay nada que enviar desde el modal. |
| «La factura … está dentro del plazo de anulación… la nota de crédito aplica solo fuera de ese plazo…» | Igual: anule con supervisor; si añade «La anulación no se puede ahora mismo: …», siga ese paso. |
| «La factura se emitió hace … días y el plazo para acreditarla es de … días…» | Pasó el tope de días para acreditar (`Días para la nota de crédito`): no procede NC; avise al supervisor/contador. |
| «La cantidad solicitada para "…" (…) supera la disponible por acreditar (…).» | Baje la cantidad al **Disponible**; cierre y reabra el modal. |
| «El motivo de la nota de crédito es obligatorio» | Escriba el motivo. |
| «El usuario no tiene permisos de supervisor de caja» / «Credenciales del supervisor inválidas» / «El supervisor no tiene permiso para generar notas de crédito» | Llame a un supervisor activo con permiso de NC; no use sus credenciales de cajero. |
| «No quedan cantidades por acreditar en esta factura.» | Ya se acreditó todo; no hay nada más que hacer. |
| «La factura está anulada: no se puede emitir una nota de crédito.» / «No se puede crear una nota de crédito desde una factura cancelada» | La factura está cancelada; no se acredita. |
| No hay casilla **«Reingresar al stock»** en una línea | Es un **servicio/no inventariable** o la factura es una **FRV**: la columna dice **«No aplica»** y no se mueve stock (en la FRV la devolución física va por **Ventas → Devoluciones**). |
| «Abrí una caja para devolver efectivo desde el POS; si no, devolvé por transferencia.» (eligió **Caja (efectivo)** sin caja abierta; el modal sigue abierto) | Abra caja (§2) o cambie el destino a **Transferencia (banco)**. |
| «No se puede imputar un reembolso a una sesión cerrada» (la caja se cerró antes de confirmar el reembolso en efectivo) | Use una caja **abierta** o reembolse por **Transferencia (banco)**; recargue el POS. |
| «El reembolso por transferencia no afecta la caja de la sesión POS» (se intentó imputar una transferencia a la sesión POS por API) | El POS no envía la sesión para transferencia; reembolse con destino **Transferencia (banco)**. |
| «Los reembolsos de abono no se anulan desde caja: el saldo a favor ya se devolvió al cliente.» (o el aviso «Los reembolsos de abono no se anulan desde caja; se devuelven desde el POS con «Devolver abono».»; no hay **Anular movimiento** para un **Reembolso de abono**) | No se anula: el importe sigue restando en el esperado. Si fue un error, avise al supervisor. |
| No aparece **«Iniciar cambio (nueva venta)»** en el resultado de la NC (factura **impaga** o NC que solo cubrió la deuda: no hubo saldo a favor; el resultado dice «La Nota de Crédito redujo la deuda de la factura; no generó saldo a favor.») | Haga una **venta nueva** normal con los artículos de reemplazo. |
| El cambio no muestra la diferencia antes de vender (el cambio es **asistido**: NC + venta nueva; no hay pantalla combinada ni venta automática) | Acredite, pulse **Iniciar cambio (nueva venta)**, agregue los reemplazos y cobre con **Abono del cliente** y la diferencia; si sobra saldo, **Devolver abono**. |

---

## 10. Movimiento de caja

Sirve para **entrar o sacar efectivo del cajón** cuando no es una venta: fondo adicional para
vuelto, un gasto pagado en efectivo, retiro a banco/caja fuerte o entrega del turno al siguiente
cajero. Con la caja abierta, use el botón **Movimiento de caja** en la cabecera del POS (o
**Registrar movimiento** en el detalle de la sesión abierta: en **Sesiones POS**, haga clic en la
fila de la sesión para abrir su detalle).

Si la empresa usa **cobro en moneda extranjera**, el modal agrega el selector **`Moneda`** (local o
una divisa habilitada con tasa; por defecto la local), el **`Importe`** se escribe en esa moneda y
se muestra **`Equivalente en Bs: Bs 69,60 (tasa 6,960000)`**. La tabla de movimientos agrega la
columna **`Moneda`** y, en divisa, **`Tasa`**/`Equivalente Bs`. El **efecto** que muestra el modal
es el de la **moneda local**; el backend calcula el esperado por moneda.

| Tipo | Cuándo usarlo | ¿Pide supervisor? |
|---|---|---|
| **Ingreso** | Entra efectivo que no es de una venta (por ejemplo, fondo adicional para vuelto). | No |
| **Egreso** | Sale efectivo para un gasto menudeo (flete, compra urgente, caja menor). | No |
| **Retiro** | Se saca efectivo para depositarlo en banco o resguardarlo (no es un gasto). | **Sí** |
| **Entrega de turno** | Se entrega el efectivo al cajero del turno siguiente. | **Sí** |
| **Reembolso de abono** (`REFUND`) | Sale efectivo para devolver al cliente un **abono/saldo a favor**. **No se elige en este formulario**: lo crea **Devolver abono** con destino **Caja (efectivo)** y caja abierta (§9). | No se registra a mano; **no se anula desde caja** |

> **El formulario solo ofrece Ingreso, Egreso, Retiro y Entrega de turno.** El **Reembolso de
> abono** aparece en la lista de la sesión, en el Corte X, en el Cierre Z y en el Reporte de caja,
> pero nace de **Devolver abono** (parte superior de la pantalla, junto al cliente) cuando el
> destino es **Caja (efectivo)**. Con **Transferencia (banco)** no se crea movimiento.

1. Elija el **Tipo**.
2. Si hay moneda extranjera, elija la **`Moneda`**. Escriba el **`Importe`** (en esa moneda) y el
   **Motivo** (obligatorio; puede elegir uno sugerido o escribir otro).
3. Si la contabilidad está activa, mire la **Cuenta de Caja (mapeo INCOMING_PAYMENT / CASH)** que
   muestra el modal (la pone el sistema: esa es la cuenta de Caja) y elija la **Cuenta de
   contrapartida** (obligatoria; es la otra pata del asiento, **no** la Caja). Si el modal avisa
   que falta el mapeo de Caja, no se podrá registrar: avise al administrador/contador.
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
- El **esperado** cambia por el movimiento: **ingresos suman**; **egresos, retiros, entregas y
  reembolsos de abono restan**.
- **Movimiento en divisa:** suma (o resta) en **su** moneda en el esperado de esa divisa; el
  **esperado local solo suma los movimientos locales**. El asiento va en **Bs** por su equivalente
  (no hay asiento en divisa). Ejemplo: **Ingreso de USD 10,00** con tasa **7,00**: `baseAmount =
  70,00`; el esperado en USD sube **10,00** y el local no cambia. El **Reembolso de abono**
  (`REFUND`) sigue naciendo en **moneda local**.
- Con la contabilidad activa, si falta la cuenta de contrapartida o el mapeo de Caja, el
  movimiento **no se registra** (verá el error en el modal).
- La **Cuenta de Caja** es **una sola por empresa** (el mapeo `INCOMING_PAYMENT / CASH` no
  distingue terminal ni cajón físico) y el POS no tiene un plan de cuentas propio. El **Banco/QR**
  sale del mapeo `INCOMING_PAYMENT / BANK`.
- El **Reembolso de abono** (`REFUND`) **no se anula desde caja**: la fila no tiene **Anular
  movimiento** y la API rechaza la anulación (el saldo a favor ya se devolvió al cliente). Baja el
  esperado y así queda; si fue un error, avise al supervisor.

---

## 11. Corte X (sin cerrar la caja)

- Sirve para **ver el estado del turno** en cualquier momento. **No cierra la caja.**
- Con la caja abierta, pulse **Corte X** en la cabecera del POS o en la fila de la sesión abierta
  en **Sesiones POS**.
- Se imprime con las ventas del turno, el **efectivo esperado**, los **movimientos de caja** (por
  tipo y neto) y el **desglose por método de pago**. En contado y diferencia verá **«—»**, porque
  todavía no cerró. Sale en el **formato de su terminal** (**Rollo**, **Carta** o **Media
  carta**; si no tiene formato configurado, **rollo**): con **agente local** y rollo va a la
  impresora térmica (**«Corte X enviado a la impresora»**); si no, se abre el **PDF**; si el
  agente falla, se abre el PDF con el aviso de fallback (§4.10).
- Si hubo **propina**, el PDF muestra **Propinas** (total y en efectivo) y el **desglose por
  método** la incluye en su método; el **efectivo esperado** ya incluye la propina en efectivo
  (§4.9).
- Si la sesión tiene **divisas** (fondo, cobros o movimientos en divisa), el Corte X agrega el
  bloque **«Saldos por moneda»** (por moneda: Apertura, Esperado, Contado, Diferencia; totales
  **Esperado total (Bs)** y **Diferencia total (Bs)**) y las **Tasas aplicadas** (`1 USD = 6.960000
  BOB`); los movimientos en divisa se listan con su moneda. Sin divisas, el Corte X es **igual que
  siempre** (§4.13).
- Puede repetirlo las veces que necesite. El Corte X **no** lleva sello.
- Con **arqueo ciego** activo y si usted no es supervisor, el Corte X oculta el esperado y el
  desglose, y muestra la nota «Arqueo ciego: el esperado se publica al cerrar». El supervisor ve
  el corte completo.
- En el **listado** de sesiones, mientras la caja está abierta verá **«—»** en **Esperado** y
  **Diferencia**; el esperado en vivo lo tiene en el Corte X, en el modal de cierre y en el
  detalle de la sesión.

---

## 12. Arqueo ciego (si está activo)

Es una opción que activa el administrador en **Administración → Configuración → Parametrización**
(la pantalla de Ajustes), sección **POS — Arqueo ciego**. Sirve para que usted cuente el efectivo
**sin ver antes el esperado** y no ajuste el conteo a un número.

**Si está activo, durante la caja abierta:**

- En el POS no verá el esperado.
- En el detalle de su sesión abierta no verá **Efectivo esperado**, **Diferencia** ni **Desglose
  por método de pago**; sí verá **Ventas totales**, **Saldo final contado: —** y los
  **movimientos de caja** (incluido **Reembolso de abono**).
- En el **Corte X** no verá el esperado ni el desglose, pero **sí los movimientos de caja**
  (incluido **Reembolso de abono**) y las **Propinas** (total y en efectivo), igual que
  **Ventas totales** (§4.9).
- Con **divisas**, tampoco verá el esperado ni la diferencia **de las divisas** (el bloque
  **«Saldos por moneda»** los oculta en la sesión abierta); el supervisor ve el arqueo completo
  (local y por moneda). Al cerrar, el Z publica todo (§4.13).
- En el **modal de cierre**, el bloque de arqueo solo le pedirá **Efectivo contado** y mostrará el
  aviso de arqueo ciego.
- El **supervisor** sí ve todo. El **Reporte de caja** es solo para supervisores: **usted no ve la
  pestaña ni puede consultarlo**; si necesita un dato del rango, pídaselo al supervisor. Él puede
  filtrar por **Sucursal**, **Terminal**, **Cajero**, **Estado de sesión** (Todas/Abiertas/
  Cerradas) y **Producto**, además de Desde/Hasta, y exportar **CSV/PDF**.

**Cómo cerrar con arqueo ciego:**

1. Cuente el efectivo del cajón (billetes y monedas) y anote el total.
2. Abra **Cerrar caja**, escriba el **Efectivo contado** y confirme.
3. Al cerrar, el sistema calcula el esperado y la diferencia; el **detalle de la sesión cerrada**
   y el **Cierre Z** los publican. Imprima el Z (§13).

**Importante:** el arqueo ciego es un control de **sesgo** (evita que el conteo se ajuste al
esperado); **no** es una garantía contra alguien que estime el número. Cuente con cuidado.

---

## 13. Cerrar la caja (Cierre Z)

1. **Cuente el efectivo** del cajón (billetes y monedas) y anote el total. Con **arqueo ciego**,
   cuente **sin** consultar el esperado.
2. **Movimientos de caja:** verifique que estén todos registrados (ingresos, egresos, retiros,
   entregas de turno y **reembolsos de abono**). Si un movimiento normal está mal, pida al
   supervisor **anularlo antes de cerrar** (§10). Un **Reembolso de abono** (`REFUND`) **no se
   anula desde caja**: si falta o sobra, avise al supervisor antes de cerrar.
3. Si usa **ventas menores**, vaya a **Sesiones POS** y abra **Cerrar caja**: en **Ventas menores
   del día**, pulse **Consolidar** si quedan pendientes.
4. En **Sesiones POS**, busque su sesión **abierta** y pulse **Cerrar caja**. Antes puede ver el
   bloque **«Saldos por moneda»** (Moneda, Apertura, Esperado, Contado, Diferencia, Tasa,
   Equivalente Bs); con arqueo ciego y sesión abierta, el esperado y la diferencia se ocultan.
5. Escriba el **saldo final contado** (lo que contó). Si hay **divisas**, escriba además el
   **Conteo en divisas**: una fila por divisa con apertura o actividad (el esperado se ve solo si
   no es ciego; el contado es editable; si no escribe una divisa con actividad, se toma **0**).
6. Revise el **esperado** y la **vista previa de la diferencia**:
   - **Diferencia = contado − esperado.** Si contó más, es sobrante; si contó menos, es faltante.
   - El esperado es **saldo inicial + lo cobrado en efectivo de las ventas + ingresos − egresos −
      retiros − entregas − reembolsos de abono + la propina en efectivo** (solo movimientos
      vigentes). La tarjeta, la
      transferencia, el **QR**, el abono y el **crédito (fiado)** **no** entran al cajón; los
      movimientos anulados no suman.
   - Con **arqueo ciego** activo y si usted no es supervisor, el modal le pedirá solo **Efectivo
     contado** y mostrará el aviso; el esperado y la diferencia se publican al cerrar.
   - Si devolvió un abono **en efectivo** con caja abierta, esa salida **ya está** en el esperado
     como **Reembolso de abono** (`REFUND`). Si devolvió por **Transferencia**, no hay movimiento
     ni efecto en el arqueo.
   - Si hubo **propina**, el **PDF del Z** muestra **Propinas:** y **Propinas en efectivo:**. La
     **propina en efectivo** ya está en el esperado; la de **tarjeta**, **transferencia** o
     **QR** no entra al cajón y se concilia por su método. **Ventas totales** no incluye la
     propina (§4.9). En la **pantalla** del detalle/cierre no hay una fila «Propinas» aparte: el
     esperado y el **Monto** del desglose ya la incluyen.
   - Si hay **divisas**, revise la **diferencia por moneda** (columna **Diferencia** de **«Saldos
     por moneda»**) y **«Diferencia total en Bs»**: la diferencia local es `contado Bs − esperado
     local`; la de cada divisa es `contado divisa − esperado divisa` **en esa divisa**; el total
     en Bs las valoriza a la **tasa del día** (informativo). El faltante de una divisa **no se
     compensa** con un sobrante de Bs. El **efectivo en divisa** con vuelto en Bs (`LOCAL`)
     **resta el vuelto en Bs** del esperado local; el vuelto en la misma divisa (`PAYMENT`) deja
     solo lo aplicado.
7. Si la diferencia no es cero, busque la causa antes de cerrar (vuelto, conteo, cobro no
   registrado, movimiento faltante, reembolso de abono en efectivo no registrado) y anótela para
   el supervisor.
8. Pulse **Cerrar caja**. El sistema recalcula el arqueo (local y por moneda) y abre el
   **detalle** de la sesión cerrada.
9. Pulse **Imprimir cierre (Z)** y guarde el PDF; sale en el **formato de su terminal** (**Rollo**,
   **Carta** o **Media carta**; si no tiene formato configurado, **rollo**). Con **agente local**
   y rollo va a la impresora térmica (**«Cierre Z enviado a la impresora»**); si no, se abre el
   **PDF**; si el agente falla, se abre el PDF con el aviso de fallback (§4.10). La **primera
   impresión** no lleva sello; si necesita otra copia, use **Reimprimir cierre (Z)**: la copia
   lleva el sello **REIMPRESIÓN N° … — fecha/hora — usuario**, y el detalle muestra
   **Impresiones** y **Reimpresiones**.
10. Verifique que la sesión queda **Cerrada** y que no queda otra abierta en la terminal. Para el
    siguiente turno, abra una **nueva** caja con su saldo inicial.

> **Con contingencia offline (2.9):** si esta terminal tiene **ventas de contingencia pendientes en
> este navegador**, **Cerrar caja** queda **bloqueado** (`Hay N ventas de contingencia pendientes de
> sincronizar en esta terminal; sincronízalas antes de cerrar la caja.`): sincronice y resuelva los
> conflictos antes de cerrar. El **esperado solo sube al sincronizar**; una venta reasignada con
> supervisor entra a la **caja abierta destino**, no a la cerrada. Antes de cerrar, confirme que la
> cola local quedó vacía y que cada venta sincronizada tiene su factura (§4.14).

> **La sesión cerrada no se reabre ni se edita.** Si hay un error, se corrige con anulación/nota de
> crédito (con supervisor) o anulando el movimiento **antes** de cerrar, no «arreglando» el cierre.

> **Reimpresión:** reimprima solo si el original se perdió, se dañó o se pide una copia. Cada
> reimpresión queda sellada y trazada; el Z no cambia sus importes.

---

## 14. Si algo falla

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
| Aviso en el modal **«Falta el mapeo de Caja (INCOMING_PAYMENT / CASH) en Configuración → Mapeos contables; el movimiento no se podrá registrar.»** / no se ve la **Cuenta de Caja** | El mapeo de Caja o su cuenta falta/está inactivo; el movimiento no se podrá registrar. Avise al administrador/contador para que configure o reactive **`INCOMING_PAYMENT / CASH`** en **Configuración → Mapeos contables**. La **Cuenta de Caja** la muestra el modal; usted elige la **contrapartida**. |
| «No se pudo recuperar la cuenta de CASH del documento INCOMING_PAYMENT…» | Falta el mapeo contable de Caja (`INCOMING_PAYMENT / CASH`); el movimiento no se registró. Avise al administrador/contador para que configure el mapeo. |
| «Se requiere autorización de supervisor…» al registrar un Retiro/Entrega o anular un movimiento | Llame al supervisor para que escriba **su** usuario y contraseña en el modal; usted no puede autorizar con las suyas. |
| No aparece la pestaña **Reporte de caja** / 403 «No tienes permiso para supervisor en pos» | El reporte es solo para supervisores (`pos:supervisor`). Use un usuario `POS_SUPERVISOR` o un administrador. |
| No veo el esperado ni el desglose en mi caja abierta | **Arqueo ciego** activo: es el comportamiento esperado. Cuente y cierre; el Z publica el resultado. El supervisor sí ve el arqueo (§12). |
| No aparece el botón **Movimiento de caja** | No hay caja abierta en la terminal (o su rol no tiene `pos:create`). Abra caja (§2) o revise el rol. |
| «Abre la caja para aparcar una venta.» | No hay caja abierta en la terminal al pulsar **Aparcar venta**. Abra caja (§2); retomar y descartar no la exigen. |
| No aparece **Aparcar venta** o está deshabilitado | Carrito vacío, sin caja abierta, una operación en curso o su rol no tiene `pos:create`. |
| No aparece **Guardar pedido / Guardar cotización** o está deshabilitado | Carrito vacío, sin caja abierta, sin cliente seleccionado, una operación en curso o su rol no tiene `pos:create`. Lea el tooltip del botón; abra caja (§2) y seleccione un cliente (§6). |
| «Abre la caja para guardar un pedido.» / «Abre la caja para guardar una cotización.» | No hay caja abierta en la terminal al guardar un pedido o una cotización. Abra caja (§2) y vuelva a guardar (§6). |
| «La validez de la cotización no puede ser anterior a la fecha de la cotización.» | La **Válida hasta** es anterior a la fecha de la cotización. Corríjala o déjela vacía (§6). |
| «La cotización está anulada» / «La cotización está cerrada» / «La cotización ya fue convertida en pedido» (botón deshabilitado) | La cotización no se puede convertir; si necesita otro pedido, créelo desde el POS o en Ventas (§6). |
| «El pedido ya está facturado» / «El pedido no se puede facturar» (botón deshabilitado) | El pedido ya tiene factura (`FULL`/`PARTIAL`) o está cancelado/cerrado; use la factura existente o no lo cargue (§6). |
| No aparecen **«Pedidos y cotizaciones»** ni los modos **Pedido / Cotización** | Falta `pos:view`/`pos:create` o la terminal no está asignada. Pida el rol o la asignación (cap. 05). |
| No veo en **Ventas** el pedido o la cotización que guardé en el POS | Su usuario de cajero no tiene permisos de Ventas (es el comportamiento esperado): use **«Pedidos y cotizaciones»** en el POS. El documento sí está en Ventas para quien tenga el permiso del módulo (§6). |
| «No hay pedidos ni cotizaciones del POS en esta terminal.» / «No se pudieron cargar los pedidos y las cotizaciones.» | No hay documentos del POS en la terminal (estado vacío) o falló la carga de la lista: pulse **Reintentar**; si persiste, revise la conexión/terminal (§6). |
| «No se pudo guardar el pedido.» / «No se pudo guardar la cotización.» / «No se pudo convertir la cotización en pedido.» / «No se pudo convertir el documento en venta.» / «No se pudo generar el PDF del documento» | Fallo de red o error inesperado sin mensaje del backend: reintente; al guardar, el modal queda abierto y el carrito se conserva (§6). |
| «La venta en espera expiró.» | Venció por TTL (Ajustes → POS → **Vencimiento de ventas en espera**): desaparece de la lista y no se puede retomar; vuelva a armar el carrito. |
| «La venta en espera ya fue retomada.» / «La venta en espera fue descartada.» / «La venta en espera ya fue descartada.» | Otro usuario (o usted en otra pestaña) la retomó o descartó; refresque **«En espera (N)»** y vuelva a armar el carrito si la necesita. |
| Al retomar: «No se puede retomar la venta en espera porque estos artículos ya no están disponibles para la venta: …» (409) | Uno o más artículos ya no están disponibles y la venta en espera **sigue en la lista** (el retomar es todo-o-nada): el POS muestra el mensaje, conserva su carrito y refresca la lista. No hay retomar parcial: venda el resto con una venta nueva y descarte la original, o descártela y rearme el carrito. Si el carrito se cargó y una línea no se pudo resolver, la omite con «No se pudo cargar: <código>». |
| «El artículo <código> no está disponible para la venta.» al aparcar | Una línea usa un artículo ya no vendible: quítela o cámbiela. |
| «La venta en espera debe tener al menos un artículo.» / «La venta en espera no puede superar los 200 artículos.» / «La nota de la venta en espera no puede superar los 120 caracteres.» | Validaciones del carrito o de la nota: agregue artículos, divida la venta o acorte la nota. |
| «Solo un supervisor puede ver las ventas en espera de otros cajeros.» | **«Ver de otros cajeros»** requiere `pos:supervisor`; pida a un supervisor de la **misma terminal** (o use su usuario). |
| «La venta en espera pertenece a otro cajero: solo un supervisor puede operarla.» | No es suya: solo su cajero o un supervisor de la misma terminal puede retomarla o descartarla. |
| «La venta en espera no existe.» / no veo una venta en espera de otro turno | La venta pertenece a **una terminal y a un cajero**; no se ve desde otra terminal. Pida al cajero que la aparcó o a un supervisor de la misma terminal. |
| Una venta en espera no aparece en el arqueo ni en el Reporte de caja | Es el comportamiento esperado: mientras está en espera **no es una venta** (sin factura ni cobro). Complete la venta retomada y recién entonces se registra; cerrar caja no la borra (§7). |
| «No hay ventas en espera en esta terminal.» | No es un error: no hay ventas en espera suyas (o de otros, si el toggle está activo) en la terminal. |
| «Tipo de cambio del día requerido» | Cargue la tasa en **Tesorería → Tipos de Cambio** y vuelva a intentar. |
| «La venta POS requiere un almacén» / «El almacén no pertenece a la sucursal» | Pida que corrijan el **almacén** de su ficha o el de la **terminal**. Si la terminal tiene almacén configurado, el POS usa ese; si no, el de su ficha. El almacén debe ser de la sucursal de la terminal. |
| El POS muestra un **almacén distinto** al de su ficha | Es el **almacén configurado en la terminal**: el POS lo aplica y lo bloquea. No es un error; si no corresponde, pida que lo cambien en **Terminales POS**. |
| No deja vender por **serie** o **formato** del terminal, o al guardar la terminal aparece un error de **almacén/serie de otra sucursal** | La configuración de la terminal es inválida (almacén o serie de otra sucursal, serie inactiva o de otro tipo). | Pida a administración que corrija **Almacén**, **Serie de facturación** o **Formato de impresión** en **Terminales POS** (o que los deje vacíos para usar el comportamiento por defecto). |
| Stock insuficiente | Revise la cantidad/almacén. Si la mercadería llega después, use **Factura con entrega pendiente** y coordine la entrega. |
| «El pago es insuficiente…» | Agregue otro medio o suba el monto. |
| «El pago excede el total…» | Escriba el importe de la venta en **Monto** y lo recibido en **Recibido**. |
| «Faltan Bs X por cobrar o asignar a crédito.» / «El pago excede el total.» | Ajuste los montos o pulse **Asignar restante a crédito**; **Completar Venta** se habilita recién cuando **Pagado + A crédito = Total**. |
| No aparece el botón **Crédito (fiado)** | El cliente es el **consumidor final**, está inactivo/bloqueado o ya hay una fila de crédito. Elija un cliente identificado y activo; solo se permite una fila de crédito. |
| «El crédito requiere un cliente identificado; no está disponible para el consumidor final.» / «El cliente no está activo; el crédito no está disponible.» / «El cliente está bloqueado; el crédito no está disponible.» | El crédito solo aplica a un cliente identificado y activo. Elija otro cliente o cobre con otros medios. |
| «El crédito excede el cupo disponible (Bs X). La política es “bloquear”…» | Pida la **Autorización de excepción** (motivo + supervisor con `pos:supervisor` + `credit:override`) o cobre una parte mayor; vea §4.3. |
| «El motivo de la excepción de crédito es obligatorio» / «La excepción de crédito requiere autorización de supervisor con motivo (pos:supervisor + credit:override).» / «La excepción requiere motivo y credenciales de supervisor.» | Complete el **Motivo de la excepción** y pida al supervisor su usuario y contraseña; pulse **Autorizar excepción (supervisor)**. Un vendedor con solo `credit:override` no autoriza: debe pedir supervisor. |
| «El supervisor no tiene permiso para autorizar excepciones de crédito (credit:override).» | Llame a un supervisor con `pos:supervisor` + `credit:override` o a un administrador; la migración 1.4 lo backfillea en los `POS_SUPERVISOR` existentes; si falta, pida que revisen el rol o re-siembren el tenant. |
| «No se pudo consultar el cupo del cliente; el POS no bloquea: el backend validará el crédito al confirmar.» | No se pudo leer el panel de cupo: el POS **no bloquea** por ese error. Puede continuar; el backend valida el cupo al confirmar. Si persiste, avise al supervisor. |
| No aparece el botón **QR** / «El pago QR está deshabilitado en la configuración del POS.» | El ajuste **Permitir pago QR** está desactivado en Ajustes → POS; cobre con otro medio o pida que lo activen. |
| «El pago QR requiere una referencia para conciliar.» | Escriba la **Referencia \*** (N° de operación) del pago QR; el POS no lo envía sin ella. |
| El **QR** no aparece en el cajón / la diferencia no cambia por un QR | Es el comportamiento esperado: el QR **no** entra al arqueo (solo suma efectivo); sí aparece en el desglose por método. La conciliación con el banco es manual. |
| La factura quedó **Abierta** con **saldo pendiente** y no se cobra desde el POS | El **crédito (fiado)** deja saldo en CxC: cobre el saldo en **Tesorería → Pagos Recibidos** aplicándolo a la factura. |
| «Ya existe un cliente con el documento/NIT …» al usar **«+ Nuevo cliente»** | Ese NIT/documento ya está en el maestro y el POS no crea duplicados: busque y seleccione al cliente existente o corrija el documento; vea §4.5. |
| «El documento/NIT del cliente es obligatorio» / «El nombre del cliente es obligatorio…» | Faltó el **NIT / Documento** o el **Nombre / Razón social** en «+ Nuevo cliente»; complete ambos (obligatorios). |
| No se puede crear el cliente («+ Nuevo cliente» no aparece o responde 403) | Su usuario no tiene `pos:create` (el cajero lo tiene); el alta rápida no requiere permiso de socios. Pida el rol. |
| «El descuento manual de la línea … supera el tope del cajero …» | El descuento manual supera el tope: pida la **Autorización de excepción** a un supervisor con `pos:supervisor` + `discounts:authorize` o baje el descuento al tope; un vendedor con solo `discounts:authorize` no autoriza. El automático no cuenta; vea §4.6. |
| «El supervisor no tiene permiso para autorizar descuentos manuales sobre el tope (discounts:authorize).» | Llame a un supervisor con `discounts:authorize` o a un administrador; la migración 1.4 lo backfillea en los `POS_SUPERVISOR` existentes; si falta, pida que revisen el rol o re-siembren el tenant. |
| El descuento sobre el tope no deja completar la venta / no aparece «Excepción autorizada por …» | Falta la autorización del descuento o cambió el descuento/cliente y se invalidó: complete **Usuario del supervisor**, **Contraseña** y el **Motivo del descuento (opcional)** y pulse **Autorizar excepción (supervisor)**; vea §4.6. |
| «La línea … pide un precio manual sin motivo…» / «…el precio debe ser un número mayor a cero.» | Complete **Motivo del precio manual** y un **Nuevo precio** mayor a 0 en «Cambiar precio (supervisor)»; vea §4.7. |
| «La línea … pide un precio manual y su usuario no es supervisor (pos:supervisor + sales:price-override)…» / «El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).» | El precio manual lo autoriza un supervisor con **`pos:supervisor` + `sales:price-override`** (o un administrador): llámelo; un vendedor con solo `sales:price-override` no autoriza y el cajero no fija precios ni por pantalla ni por API. |
| Un vendedor con solo `discounts:authorize`, `sales:price-override` o `credit:override` (sin `pos:supervisor`) intenta autorizar y recibe 403 | **Toda excepción la autoriza un supervisor** (`pos:supervisor` + el permiso específico; admin `*:*` pasa): el permiso específico ya no alcanza por sí solo. Pida las credenciales de un `POS_SUPERVISOR` (que reúne `pos:supervisor` + el permiso) o de un administrador `*:*`. |
| No se puede editar el precio de la línea | Es el comportamiento esperado: el precio está bloqueado para el cajero; use **«Cambiar precio (supervisor)»** (§4.7). |
| Cambié el cliente o el descuento y me pide supervisor de nuevo | La autorización está atada al valor: al cambiar el descuento, la cantidad, el precio o el cliente se invalida y debe autorizarla otra vez (§4.6, §4.7). |
| «El pedido ya está facturado…» | No lo cargue otra vez; use la factura existente. |
| «El usuario no tiene permisos de supervisor de caja» / credenciales inválidas | Llame a un supervisor activo con rol `POS_SUPERVISOR` o a un administrador. |
| 403 «No tienes permiso para … en pos» al abrir la factura o acreditar | Su rol no tiene el permiso del POS (`pos:view`/`pos:create`) o falta la autorización de supervisor. Pida al administrador el rol/permiso (cap. 05). |
| «La factura ya está anulada» | No se puede volver a anular; revise la factura. |
| No aparece la acción **Devolver / Acreditar** | La factura está **anulada** (las anuladas solo muestran **Ver/Imprimir**) o no es una factura/reserva. Revise el estado en **Ventas → Facturas**; vea §9. |
| Al acreditar: banner **Corrección por anulación** con «Dentro del plazo de anulación (hasta …): la corrección es anular la factura. Usá el botón Anular.» | La factura está **dentro del plazo** de anulación: corresponde anular, no acreditar. Cierre el modal, pulse **Anular** y llame al supervisor (§8); vea §9. |
| No aparece **Devolver abono** | El cliente seleccionado no tiene abonos con saldo, o su rol no lo permite. Seleccione al cliente de la factura; el saldo a favor de una NC parcial se ve como abono del cliente (§9). |
| «Abrí una caja para devolver efectivo desde el POS; si no, devolvé por transferencia.» (eligió **Caja (efectivo)** sin caja abierta; el modal sigue abierto) | Abra caja (§2) o cambie el destino a **Transferencia (banco)**. |
| «No se puede imputar un reembolso a una sesión cerrada» (la caja se cerró antes de confirmar el reembolso en efectivo) | Use una caja **abierta** o reembolse por **Transferencia (banco)**; recargue el POS. |
| «El reembolso por transferencia no afecta la caja de la sesión POS» (se intentó imputar una transferencia a la sesión POS por API) | El POS no envía la sesión para transferencia; reembolse con destino **Transferencia (banco)**. |
| «Los reembolsos de abono no se anulan desde caja: el saldo a favor ya se devolvió al cliente.» (o el aviso «Los reembolsos de abono no se anulan desde caja; se devuelven desde el POS con «Devolver abono».»; no hay **Anular movimiento** para un **Reembolso de abono**) | No se anula: el importe sigue restando en el esperado. Si fue un error, avise al supervisor. |
| No aparece **«Iniciar cambio (nueva venta)»** en el resultado de la NC (factura **impaga** o NC que solo cubrió la deuda: no hubo saldo a favor; el resultado lo dice) | Haga una **venta nueva** normal con los artículos de reemplazo. |
| El cambio no muestra la diferencia antes de vender (el cambio es **asistido**: NC + venta nueva; no hay pantalla combinada ni venta automática) | Acredite, pulse **Iniciar cambio (nueva venta)**, agregue los reemplazos y cobre con **Abono del cliente** y la diferencia; si sobra saldo, **Devolver abono**. |
| No se abre el PDF/ticket | Permita ventanas emergentes para el dominio del ERP y reintente. Si el POS muestra **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**, revise la ventana emergente; la venta ya quedó registrada (§4.10). |
| **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** | El agente local o la impresora fallaron; el POS abrió el PDF equivalente. La venta **no** se bloqueó. | Imprima el PDF y avise a soporte si persiste; revise la impresora/cajón y la terminal (§4.10). |
| **«No se pudo abrir el cajón: <motivo>»** | El agente, la impresora del cajón o el cajón fallaron. La venta quedó **exitosa**. | Avise a soporte; use **«Abrir cajón»** o abra el cajón manualmente si su hardware lo permite (§4.10). |
| No aparece el botón **«Abrir cajón»** | La terminal no tiene **La terminal tiene cajón** habilitado. | Pida que lo habiliten en **Terminales POS**; el botón y la apertura automática dependen de esa configuración (§4.10). |
| **«Abrir cajón»** deshabilitado con el tooltip **«Abre la caja para abrir el cajón»** | No hay caja abierta en la terminal. | Abra caja (§2); el cajón automático/manual exige sesión abierta (§4.10). |
| **400** `La terminal no tiene cajón configurado.` / **409** `Abre la caja para abrir el cajón.` / **400** `La terminal no abre el cajón automáticamente en cada cobro.` / **404** `La factura no es una factura del POS de esta terminal.` | Apertura de cajón en una terminal sin cajón, sin caja abierta, con apertura automática desactivada o con una factura ajena. | Corrija la configuración/caja/factura; la venta no se bloquea por el cajón (§4.10). |
| **«No se pudo generar el Corte X»** / **«No se pudo generar el cierre Z»** | El backend no pudo generar el documento. | Reintente; si persiste, avise al supervisor (§4.10). |
| El ticket/X/Z sale con **acentos transliterados** | Es el comportamiento del rollo ESC/POS (ASCII). | Use **navegador/PDF** si necesita acentos; el contenido es el mismo (§4.10). |
| El cajón no se abre con una **Zebra ZPL** | La Zebra ZPL no interpreta el pulso ESC/POS del cajón. | Use una impresora ESC/POS para ticket/cajón o la opción del driver; no hay ZPL en 2.4 (§4.10). |
| No aparece **Corte X** | No hay caja abierta en la terminal; abra caja. |
| La diferencia de caja no cuadra tras **Devolver abono** en efectivo (el reembolso en efectivo **sí** baja el esperado como **Reembolso de abono**; si no figura, pudo hacerse por **Transferencia**, sin caja abierta o desde **Tesorería**) | Revise el destino y la sesión: en efectivo debe figurar el `REFUND` en el detalle/X/Z; si falta, avise al supervisor. Un `REFUND` no se anula desde caja. |
| «La propina no se admite en ventas a crédito.» / «La propina no se admite en facturas de reserva.» / «La propina no se admite en ventas menores.» | Quite la propina o la restricción (crédito, reserva o venta menor): el checkout deshabilita el bloque con el motivo y el backend rechaza la solicitud; complete la venta sin propina (§4.9). |
| «La propina (tipAmount) debe ser un número mayor o igual a cero.» / «La propina no puede tener más de dos decimales.» / «La propina requiere indicar la forma de pago (cash, card, transfer o qr).» / «La forma de pago de la propina no es válida: use cash, card, transfer o qr.» — **mismos literales en pantalla y en el backend** | Corrija el monto (≥ 0, hasta dos decimales) o elija **Efectivo / Tarjeta / Transferencia / QR** cuando la propina es mayor que 0 (§4.9). |
| No aparece el bloque **Propina** o está deshabilitado | Hay una venta a **crédito**, una **factura de reserva** o una **venta menor** (el motivo se muestra con el bloque); no es un permiso (§4.9). |
| La **propina en efectivo** no está en el esperado / la diferencia no cuadra por la propina | Revise que la **forma de pago de la propina** sea **Efectivo** y que la factura esté **activa** (no anulada): la propina en efectivo suma al esperado; la de tarjeta/transferencia/QR no entra al cajón. El **PDF del Corte X/Z** muestra **Propinas:** y **Propinas en efectivo:**, y la API del detalle publica `tipsTotal`/`cashTips`; en la pantalla del reporte no hay fila/columna «Propinas» aparte, pero el **Efectivo**, el **Esperado** y el **Monto** por método ya la incluyen (§4.9, §13). |
| La **NC** no revirtió la propina | Es el comportamiento esperado: la Nota de Crédito **no** revierte la propina; si corresponde devolverla, **Anule** la factura con supervisor (dentro del plazo) (§4.9, §8, §9). |
| La propina no aparece en **Ventas totales** del corte/reporte | Es el comportamiento esperado: **Ventas totales** no incluye la propina; se muestra aparte en **Propinas** (PDF/CSV/API) y en **Por método** (`Monto` = cobros + propina; en CSV/PDF/API, columna **Propinas**) (§4.9, §11). |
| No aparecen los controles de **lealtad** (puntos, cupón, regalos) | El **programa de lealtad** está apagado o la empresa no lo configuró; sin programa el POS se ve igual que antes: no es un error ni un permiso; pida a administración que lo active en **Lealtad y promociones** (§4.11). |
| «El programa de lealtad no está habilitado.» | Se intentó aplicar lealtad con el programa apagado: quite la lealtad o pida que activen el programa y recargue el POS. |
| «La lealtad no está disponible en ventas menores.» / «La lealtad no está disponible en facturas de reserva.» | La venta es **venta menor** o **factura de reserva** (entrega pendiente/FRV): quite la lealtad o venda con factura normal/directa. |
| «Los puntos no están habilitados.» / «Los cupones no están habilitados.» / «Los regalos no están habilitados.» | El módulo respectivo está apagado en la configuración: pida que lo activen o quite cupón/puntos/regalo. |
| «El cupón no existe o no está activo.» / «El cupón no está vigente.» / «El cupón requiere una compra mínima de Bs <min>.» | Código mal escrito, cupón inactivo, fuera de vigencia (días calendario; `validUntil` inclusivo) o compra insuficiente: corrija el código, use un cupón vigente o suba la compra; quite el cupón si no aplica (§4.11). |
| «El cupón ya alcanzó su límite de usos.» / «Ya usaste este cupón el máximo de veces permitido.» / «Para usar este cupón se requiere un cliente identificado.» | Cupón agotado, cliente que ya lo usó el máximo o cupón por cliente con consumidor final: use otro cupón, otro cliente o seleccione un cliente identificado. |
| «El cupón no es acumulable con el canje de puntos.» | El cupón (o la configuración) no permite combinarlo con puntos: aplique **cupón o puntos**, no ambos. |
| «El cupón no puede cubrir el total de la venta.» / «El descuento total de la venta supera el importe de la venta.» | El cupón (solo o con puntos) dejaría el total en 0 o negativo: baje el valor del cupón o los puntos; el total nunca queda en 0. |
| «Para canjear puntos se requiere un cliente identificado.» / «Los puntos no se pueden canjear en ventas a crédito.» | Canje sin cliente identificado, o en venta con pago a crédito con `allowRedeemOnCredit = false`: seleccione un cliente identificado, cobre sin crédito o pida que activen **Canjear en crédito**. |
| «Debe canjear al menos <min> puntos.» / «Los puntos a canjear deben ser múltiplos de <step>.» / «No hay puntos suficientes (disponibles: <n>).» / «Los puntos a canjear superan el máximo permitido para esta venta (máx. <max> puntos).» | El canje no cumple mínimo, paso, saldo o tope `%`: ajuste los puntos al mínimo, al múltiplo, al saldo o al máximo informado (§4.11). |
| «Los regalos manuales no están habilitados.» / «El regalo debe indicar un artículo y una cantidad entre 1 y <max>.» / «El regalo debe indicar un motivo (1 a 120 caracteres).» / «El artículo de regalo no existe o no está activo.» / «El artículo de regalo del cupón no está disponible.» | Regalo manual no permitido o datos del regalo inválidos; artículo del regalo/cupón inactivo o no disponible: complete artículo, cantidad y motivo; use un artículo activo; quite el regalo o el cupón. |
| **403** «Para agregar regalos manuales se requiere autorización de supervisor.» | La configuración exige supervisor para el regalo manual y no se pidió (o el cajero no tiene `pos:supervisor`): pida las credenciales de un supervisor con `pos:supervisor` (o active `manualGiftRequiresSupervisor = false` si su política lo permite). |
| «La venta debe tener al menos un artículo con importe para aplicar lealtad.» | La venta solo tiene regalos (base 0): agregue al menos un artículo con precio; no se vende solo de regalos. |
| «Quita el cupón, los puntos y los regalos antes de aparcar la venta.» | Se intentó **Aparcar venta** con lealtad: quite cupón, puntos y regalos (o cobre la venta) antes de aparcar (§4.11, §7). |
| La lealtad no se revirtió al anular/acreditar o el saldo de puntos no cambia | La reversión corre en el motor: la **anulación** y la **NC total** revierten todo; la **NC parcial** revierte/restaura de forma proporcional y no libera el cupón hasta `ratio = 1`; el saldo puede quedar negativo. Revise la factura/NC y el `AuditLog` **`POS_LOYALTY_REVERSAL`**; no es un movimiento de caja (§4.11). |
| No aparece el modo **Delivery** en el POS — el programa está apagado o no configurado (`enabled = false`); no es un permiso | Pida a administración que lo active y configure en **Delivery** (`/pos-delivery`); recargue el POS (§4.12) |
| **409** `Abre la caja para registrar el delivery.` / `Abre la caja para registrar la entrega.` — no hay caja abierta en la terminal al crear el reparto o al entregar | Abra caja (§2); crear, despachar, entregar, no entregado y cancelar exigen caja abierta (§4.12) |
| **400** `El delivery requiere un cliente identificado.` — el carrito no tiene un cliente identificado (el consumidor final no sirve) | Seleccione un cliente identificado y activo (o créelo con **«+ Nuevo cliente»**, §4.5); el POS no deja crear sin él (§4.12) |
| **400** `La dirección de entrega es obligatoria.` / `El teléfono de contacto es obligatorio para el delivery.` / `La referencia de entrega es obligatoria.` / `La hora prometida no es válida.` / `La hora prometida debe ser futura.` — falta un dato que la empresa exige o la hora prometida no es válida/futura | Complete **Dirección**, **Teléfono de contacto** y **Referencia** en **«Datos de entrega»**; corrija la **Hora prometida** (debe ser futura al crear) (§4.12) |
| **400** `La zona de envío no existe o no está activa.` — la zona elegida se desactivó, es de otra sucursal o se borró | Elija una zona **activa** de la sucursal del terminal (o global); pida a administración que la active o cree (§4.12) |
| **400** `El pedido mínimo para delivery es Bs <min>.` — la base de ítems (sin envío) no alcanza el **pedido mínimo** de la empresa | Agregue ítems hasta el mínimo o pida revisar **«Pedido mínimo (Bs)»**; el envío no cuenta para el mínimo (§4.12) |
| **400** `El envío requiere configurar el artículo de servicio de envío.` / `El artículo de envío no es el configurado para la terminal.` / `El envío no está configurado.` — el envío es mayor a 0 y falta configurar el artículo de servicio de envío, o se envió uno distinto | Avise a administración para que configure **«Artículo de servicio de envío»** (servicio activo, vendible, no inventariable); no envíe otro artículo (§4.12) |
| **400** `El delivery solo admite artículos inventariables simples (sin lote, serie ni kit).` — el carrito tiene un artículo con lote/serie, un kit o un servicio | Quite la línea o use un artículo **inventariable simple**; la línea de envío la agrega el sistema (§4.12) |
| **400** `Los pagos se registran al entregar en un reparto contra entrega.` — se agregaron pagos a un reparto **contra entrega** al crearlo | Quite los pagos: en COD se cobra en **«Entregar reparto»**; o elija **prepago** si cobra al pedir (§4.12) |
| **400** `Los pagos deben sumar el total de la venta (Bs <total>).` — los pagos (prepago al crear o COD al entregar) no suman el total, o en COD el total se recalculó al entregar y los pagos quedaron con el total anterior | Agregue/ajuste los pagos para que sumen exactamente el **Total** que muestra el modal y reintente (§4.12) |
| **400** `El delivery solo admite pagos en efectivo, tarjeta, transferencia o QR.` — se intentó pagar el reparto con **crédito (fiado)** o **abono/anticipo** | Use efectivo, tarjeta, transferencia o QR; el reparto no admite crédito ni anticipo (§4.12) |
| **400** `El pago anticipado no está habilitado.` / `El pago contra entrega no está habilitado.` — la empresa no admite la política elegida | Elija la otra política o pida a administración habilitarla en **Delivery → Configuración → Políticas de pago** (§4.12) |
| **400** `La propina al repartidor debe ser un número mayor o igual a cero.` / `La propina al repartidor no está habilitada.` — la propina al repartidor es negativa/no numérica, o la empresa no la habilita | Escriba un importe `>= 0` con hasta 2 decimales o deje 0; si no está habilitada, no la capture (§4.12) |
| **409** `Transición de reparto no permitida: <actual> → <pedida>.` — se intentó una transición fuera de la cadena (p. ej. **Pendiente → En camino** sin preparar, o reabrir un reparto terminado) | Siga **Preparar → En camino → Entregar / No entregado**; cancele solo desde **Pendiente** o **En preparación** (§4.12) |
| **400** `Debe asignar un repartidor antes de despachar.` — se intentó pasar a **En camino** sin repartidor y la empresa lo exige | Asigne un repartidor **activo** en el modal **«En camino»** (o al crear el reparto) (§4.12) |
| **400** `Solo se puede entregar un reparto en camino.` / `Solo se puede marcar no entregado un reparto en camino.` — el reparto no está **En camino** (aún pendiente o ya terminado) | Avance a **En camino** antes de entregar o marcar no entregado; un reparto terminado no se reabre (§4.12) |
| **400** `Solo se puede cancelar un reparto pendiente o en preparación.` — el reparto ya está **En camino** o es terminal | Un reparto en camino se marca **No entregado** con su motivo; no se cancela (§4.12) |
| **400** `El motivo de no entrega es obligatorio (3 a 120 caracteres).` / `El motivo de cancelación es obligatorio (3 a 120 caracteres).` — falta el motivo o no tiene entre 3 y 120 caracteres | Escriba un motivo de 3 a 120 caracteres en el modal (§4.12) |
| **403/401** al marcar **No entregado** o **Cancelar** un reparto **prepago** — falta la **Autorización de supervisor** o el supervisor no tiene `pos:supervisor` + `sale-invoices:cancel`; si la anulación falla, el reparto **no** cambia de estado | Llame a un supervisor con **`pos:supervisor` + `sale-invoices:cancel`** y reintente; lea el mensaje (plazo, período, etc.) (§4.12) |
| El **reporte de delivery** no coincide con el Reporte de caja o no incluye un reparto cancelado en los totales — son reportes distintos: el de delivery es **por reparto** (totales y por repartidor/zona) y solo suma `salesTotal`/`deliveryFees`/`courierTips` de los **Entregados**; el de caja es por sesión y es de supervisor | Use **Delivery → Resumen** para el reparto y el **Reporte de caja** para la caja (§4.12) |
| No aparece un **pedido** o una **entrega** del reparto en Ventas — es el comportamiento esperado: el reparto vive en el POS y **no genera `SalesOrder`/`DeliveryOrder`**; su factura sí está en **Ventas → Facturas de Venta** | Busque la factura en Ventas y el reparto en **Delivery → Repartos** o en **«Repartos»** del POS (§4.12) |
| En **contra entrega** el stock no baja al crear el reparto — es el comportamiento esperado: en COD **no hay reserva de stock**; se revalida y descuenta **al entregar** | Entregue el reparto (si no hay stock, reponga y reintente o marque **No entregado**); use prepago para descontar al pedir (§4.12) |
| `La propina al repartidor no puede tener más de dos decimales.` / `La propina al repartidor no puede superar Bs 100000.` / `La propina al repartidor debe ser un número mayor o igual a cero.` — la propina tiene más de 2 decimales, supera Bs 100000 o es negativa (validación del formulario; el backend revalida) | Escriba un importe `>= 0`, con hasta 2 decimales y `<= 100000`; si no aplica, déjelo en 0 (§4.12) |
| `La referencia de entrega no puede superar 120 caracteres.` / `Las notas de entrega no pueden superar 240 caracteres.` / `La dirección de entrega debe tener entre 3 y 200 caracteres.` / `El teléfono de contacto debe tener entre 5 y 30 caracteres.` — un dato de entrega excede el largo admitido o es más corto que el mínimo (validación del formulario; el backend revalida) | Acorte o complete el dato en **«Datos de entrega»** (§4.12) |
| `El pago QR requiere una referencia para conciliar.` — se agregó un pago **QR** sin **Referencia** (N° de operación) | Escriba la referencia del QR en la fila del pago o cambie el medio (§4.12, §4.4) |
| `Seleccione una terminal antes de crear un reparto` — no hay terminal activa seleccionada en el POS | Elija su terminal arriba en el POS y reintente (§2) |
| `Ingresa usuario y contraseña del supervisor para anular la factura prepago.` — el reparto prepago no se entregó o se canceló y falta la **Autorización de supervisor** | Llame a un supervisor con `pos:supervisor` + `sale-invoices:cancel`, escriba **Usuario del supervisor** y **Contraseña**, y confirme (§4.12) |
| El POS muestra `Tasa del día pendiente para USD: solo se cobra en moneda local.` o una divisa aparece deshabilitada — falta la tasa del día de esa moneda; **no es un permiso** | Cobre en **Bs** (la moneda local sigue operando) o pida al **responsable de tasas** que cargue la tasa en **Tesorería → Tipos de cambio**; si tiene permiso, cárguela en **Monedas y tasas → Tasas del día** (§4.13) |
| **400** `No existe el tipo de cambio del día entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` / `No hay tipo de cambio registrado entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` — falta la tasa según la política (`TODAY`/`LATEST`) | Cargue la tasa (responsable de tasas) o cobre en **Bs**; mientras tanto use la moneda local (§4.13) |
| **400** `La moneda USD no está habilitada para cobrar en el POS.` / `La moneda XXX no existe o no está activa.` / `La moneda UFV es una unidad de índice y no se puede usar para cobrar en el POS.` — la moneda no está permitida, no existe/está inactiva o es de índice | Cobre en **Bs** o use una moneda activa habilitada; pida a administración revisar **Monedas permitidas** (§4.13) |
| **400** `El crédito y el abono solo se aceptan en la moneda local.` — se intentó vender a crédito o aplicar un abono en divisa | Cobre el crédito/abono en **Bs**; la venta a crédito sigue en moneda local (§4.13) |
| **400** `El pago en efectivo en USD no está permitido por la configuración del POS.` / `El pago en efectivo en USD supera el tope permitido (Bs 500.00).` — el efectivo extranjero está deshabilitado o el efectivo recibido en divisa supera el tope en Bs equivalentes | Cobre la divisa por tarjeta/transferencia/QR o reduzca el efectivo; pida revisar el tope o habilitar el efectivo extranjero (§4.13) |
| **400** `La configuración no permite pagos mixtos en distintas monedas.` — la venta mezcla monedas y los pagos mixtos están apagados | Use una sola moneda en todos los pagos o pida habilitar **Permitir pagos mixtos en distintas monedas** (§4.13) |
| **400** `El efectivo recibido debe ser un número mayor o igual a 0 con máximo 2 decimales.` / `El efectivo recibido (90.00) no puede ser menor que el importe aplicado (100.00).` — el **Recibido** es inválido (negativo, no numérico o con más de 2 decimales) o menor que lo aplicado | Escriba un **Recibido** `>= 0` con hasta 2 decimales que cubra lo aplicado; suba el **Recibido** o baje el **Monto** (§4.13) |
| **400** `La moneda USD está repetida en la apertura.` / `La moneda USD está repetida en el cierre.` / `La moneda local (BOB) no se informa en los saldos por moneda.` / `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` / `El importe contado en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` / `Los saldos por moneda deben ser una lista de {currency, amount}.` — error al cargar el **Fondo en divisas** o el **Conteo en divisas** | Una fila por divisa, sin incluir la local, con importe `>= 0` y hasta 2 decimales (§4.13) |
| El cierre no deja confirmar o no coincide la **diferencia total en Bs** — falta el contado de una divisa con actividad, o la **diferencia por moneda** se valoriza a la tasa del día (informativa) | Escriba el contado de cada divisa (0 si no hay); el faltante de una divisa no se compensa con Bs; revise la valorización a la tasa del día (§4.13) |
| La **anulación** o **NC** de una venta en divisa deja el esperado en USD distinto de cero o el cliente pide que le devuelvan dólares — es el comportamiento esperado: el **efectivo en divisa permanece en caja** y el reembolso es en **Bs** por el importe base; la anulación registra el reembolso local y la NC reembolsa el abono con **Devolver abono** | Explique que el reembolso es en **bolivianos**; verifique el esperado por moneda y el valor total; nunca se reembolsa en divisa (§4.13, §8) |
| El **Reporte de caja** no muestra las divisas o no aparece el bloque **«POR MONEDA»** — el desglose por moneda aparece **solo si hay divisas** en el rango; sin divisa el reporte es igual que siempre | Pida al supervisor que revise la tabla **Por moneda** o el PDF del reporte (§4.13) |
| No aparece **«Distancia (km)»** o **«Canal del reparto»** en el modal de reparto, o **400** `La tarifa por distancia no está habilitada.` / `El canal de apps externas no está habilitado.` — la opción está apagada en **Delivery → Configuración** (o se envió distancia con la tarifa apagada); **no es un permiso** | Pida a administración activar **«Habilitar tarifa por distancia»** o **«Habilitar canales externos / apps»** en **Delivery → Configuración** (`pos:edit`); §4.16 |
| **400** `La distancia en km es obligatoria para calcular la tarifa por distancia.` — la tarifa por distancia está encendida y falta la distancia o es inválida | Escriba la **Distancia (km)** con un número mayor a 0 y hasta 2 decimales (§4.16) |
| **400** `La tarifa por distancia necesita un importe por kilómetro mayor a cero.` al guardar la configuración — se encendió la tarifa con **Bs por km extra = 0** | Avise a administración para cargar un importe por km mayor a 0 y guardar (§4.16) |
| **400** `Stock disponible insuficiente …` al crear un reparto COD — la reserva de stock COD está activa y el disponible no alcanza | Reduzca la cantidad, elija otro artículo con stock o pida revisar el inventario (§4.16) |
| No se puede vender por el POS un artículo reservado por un reparto COD — la reserva **baja el disponible** y el POS la respeta | Entregue o anule/no entregue el reparto para consumir o liberar la reserva (§4.16) |
| La **propina real** queda **Pendiente** o pasa a **Anulada**; el arqueo no la incluye — la propina real se marca **Pagada** al entregar; al no entregar/cancelar queda **Anulada**; siempre queda fuera del arqueo | Revise el estado en el detalle; no la registre como cobro ni movimiento de caja; una **Pagada** no se revierte (§4.16) |
| La **comisión de la app** no suma al total, a la factura ni al arqueo — es informativa por diseño | Consúltela en el comprobante, el detalle y el reporte (`byChannel`, `commissionAmount`) (§4.16) |
| No aparece **«Factura en»** en el checkout o la divisa figura con **`sin tasa vigente`** — la facturación en moneda extranjera está apagada, no hay divisas facturables o falta la tasa de esa divisa | Pida a administración activar **Facturación en moneda extranjera** en **Monedas y tasas** y al responsable de tasas cargar la tasa; mientras tanto facture/cobre en moneda local (§4.15) |
| **400** `La facturación en moneda extranjera no está habilitada.` / `La moneda EUR no está habilitada para facturar en el POS.` — se pidió factura en divisa con la facturación apagada o la divisa no es facturable | Active la facturación en divisa o use una divisa facturable; o facture en moneda local (§4.15) |
| **400** `La factura en moneda extranjera no admite lealtad, propina ni delivery.` / `… no admite precio manual ni descuentos manuales.` / `… no admite factura de reserva.` / `… no admite pedidos de venta.` / `… no admite kits.` / `… no admite lote ni número de serie.` / `… no admite campos personalizados.` — el carrito lleva algo fuera del alcance de la factura en divisa | Quite lealtad/propina/delivery/precio o descuento manual o el artículo no simple, o facture en moneda local (los descuentos automáticos sí valen) (§4.15) |
| **400** `Los pagos de una factura en moneda extranjera deben ser en su moneda.` / `La factura en moneda extranjera no admite pagos con abono del cliente.` — un pago está en Bs u otra divisa, o se agregó **Abono del cliente** | Pague todo en la divisa de la factura; quite el abono (§4.15) |
| **400** `El crédito en moneda extranjera no está habilitado.` / `El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.` / `Solo se permite un pago a crédito por venta.` — crédito en divisa apagado, sin cliente identificado o más de un pago a crédito | Pida habilitar el crédito en moneda extranjera, seleccione un cliente identificado o cobre al contado; deje un solo pago a crédito (§4.15) |
| **400** `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` / `El pago en efectivo en USD no está permitido por la configuración del POS.` — el efectivo en USD excede el tope en Bs equivalentes o está deshabilitado | Reciba menos efectivo USD y complete con tarjeta/transferencia/QR, o pida revisar el tope; con efectivo deshabilitado use otro medio (§4.15) |
| **400** `El efectivo recibido (5.00) no puede ser menor que el importe aplicado (4.02).` / `El pago (USD 3.00) es insuficiente para el total de la venta (USD 4.02).` / `El pago (USD 5.00) excede el total de la venta (USD 4.02). …` / `La suma de pagos y crédito (USD 4.02) no coincide con el total de la venta (USD 4.02).` — el recibido no cubre lo aplicado o la Σ de pagos/crédito no cuadra con el total en la divisa | Ajuste el **Recibido** (≥ aplicado) y la Σ de pagos al total en USD; solo puede sobrar efectivo (vuelto en USD) (§4.15) |
| Pantalla: **`Faltan USD 0,98 por cobrar o asignar a crédito.`** / **`El pago (USD 5.00) excede el total de la venta (USD 4.02). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.`** — la Σ de pagos en USD no cuadra con el total | Complete el pago o asígnele el resto a crédito (si está habilitado); si se aplica de más, ajuste el importe aplicado y registre el vuelto en **Recibido** (§4.15) |
| La **anulación/NC** de una factura en USD no devuelve el esperado USD a su nivel o el reembolso aparece en Bs — en una factura en divisa el reembolso y la NC son en **USD**; el efectivo se devuelve en USD (no hay reembolso en Bs) | Verifique la fila `isRefund`/abono en USD y el desglose por moneda; explique al cliente que el reembolso es en dólares (§4.15) |
| No aparece el botón **«Contingencia»** ni el indicador de conexión — La contingencia está apagada o sin cliente de contingencia configurado; **no es un permiso** | Pida a administración que la active en **Contingencia offline** (`/pos-offline`); con la contingencia apagada el POS es igual que siempre (§4.14) |
| Al pulsar **«Contingencia»**: **`Abre la caja antes de pasar a contingencia.`** — No hay caja abierta en la terminal | Abra la caja (§2); la venta offline pertenece a la sesión abierta cacheada (§4.14) |
| Al pulsar **«Contingencia»**: **`No hay catálogo de contingencia en este navegador: conéctate una vez y actualiza el catálogo.`** — Este navegador no tiene catálogo cacheado | Conéctese, abra `/pos-offline` y pulse **«Actualizar catálogo»**; sin red no se puede vender (§4.14) |
| **`No hay catálogo en este navegador. Conéctate y pulsa «Actualizar catálogo».`** / **`El catálogo de contingencia tiene más de 24 horas: actualízalo cuando tengas conexión.`** / **`El catálogo supera los 500 artículos: se guardaron los primeros 500 ordenados por código.`** — No hay catálogo, está desactualizado (más de 24 h) o quedó truncado (más de 500 artículos) | Actualice el catálogo con red; el aviso de desactualizado no impide vender, pero el sync valida precio/tasa contra el presente (§4.14) |
| **`Agrega al menos un artículo para cobrar en contingencia.`** — Se pulsó **«Cobrar en contingencia»** con el carrito vacío | Agregue artículos del catálogo (§4.14) |
| **`La venta supera el tope permitido para contingencia (Bs 200,00).`** — El total supera el **tope por venta** configurado | Reduzca la venta (divida en varias) o pida revisar el tope en administración; no se puede cobrar por encima (§4.14) |
| **`Se alcanzó el máximo de N ventas pendientes de contingencia. Sincroniza la cola antes de registrar otra venta.`** — La cola de la terminal ya tiene el máximo de ventas pendientes | Sincronice la cola (o descarte con supervisor) antes de registrar otra venta (§4.14) |
| **`El efectivo recibido debe ser un número mayor o igual que el total (Bs 100,00).`** — El **Recibido (Bs)** es menor que el total o no es un número válido | Escriba un recibido igual o mayor que el total (o déjelo vacío para el total exacto) (§4.14) |
| **`La configuración de contingencia no permite el pago con tarjeta.`** / **`... por transferencia.`** — Administración deshabilitó ese método en la configuración de contingencia | Use efectivo o el método permitido; pida habilitar el método si corresponde (§4.14) |
| **`La referencia no puede superar los 100 caracteres.`** — La **Referencia** de tarjeta/transferencia es demasiado larga | Acorte la referencia (máx. 100) (§4.14) |
| **`Se agotó la numeración de contingencia del día.`** — Se superaron **9999** ventas en el día en esa terminal | Espere al día siguiente o use otra terminal; no edite la secuencia (§4.14) |
| **`Sin conexión: no se pueden sincronizar las ventas de contingencia.`** — Se intentó sincronizar sin conexión | Espere a recuperar la red; el POS sincroniza automáticamente al volver online (§4.14) |
| **`No se pudo guardar la venta en este navegador (almacenamiento lleno o bloqueado).`** / **`No se pudo guardar el catálogo en este navegador (almacenamiento lleno o bloqueado).`** — El `localStorage` del navegador está lleno o bloqueado | No dé la venta por cobrada; libere espacio en el navegador o use un perfil de caja limpio; avise al supervisor (§4.14) |
| **`No se pudo actualizar el catálogo de contingencia; se usa el catálogo guardado (hace …).`** — Falló la actualización del catálogo y se usó la caché | Sigue vendiendo con la caché; reintente actualizar cuando haya red (§4.14) |
| **`No se pudo enviar la venta de contingencia. Revisa la conexión e inténtalo de nuevo.`** / **`No se pudieron sincronizar N ventas. Revisa la conexión e inténtalo de nuevo.`** — Falló el envío del lote por red/servidor; las ventas quedan pendientes | Pulse **«Reintentar»** cuando vuelva la red; no se marcan como conflicto (§4.14) |
| **`Ya hay una sincronización en curso. Inténtalo de nuevo en unos segundos.`** / **`La venta ya no está en la cola local.`** — Ya hay un sync en curso o la venta ya salió de la cola | Espere y reintente; refresque **«Ventas pendientes»** (§4.14) |
| **`No hay una caja abierta detectada para reasignar esta venta. Ábrela o reintenta la sincronización.`** — Se intentó reasignar una venta `SESSION_CLOSED` sin caja abierta en la terminal | Abra la caja y reasigne con supervisor, o descarte la venta (§4.14) |
| **`La venta fue descartada con supervisor.`** al reenviar — La venta ya está descartada en el servidor | Quítela de la cola: no se reintenta y no tendrá factura (§4.14) |
| **`Venta de contingencia CONT-… descartada con supervisor.`** — El descarte se confirmó en el servidor | La venta sale de la cola y queda **Descartada** en `/pos-offline` (sin factura ni asiento) (§4.14) |
| **`No se pudo abrir la ventana de impresión. Habilita las ventanas emergentes e inténtalo de nuevo.`** / **`No se pudo imprimir el comprobante. Inténtalo de nuevo.`** — El navegador bloqueó la ventana o falló la impresión del comprobante | Habilite las ventanas emergentes del dominio e imprima de nuevo; la venta ya quedó en la cola (§4.14) |
| El **esperado** no incluye una venta de contingencia o el **cierre de caja** no cuadra — La venta offline no suma al esperado hasta que se sincroniza; o se cerró la sesión original y se reasignó a otra caja | Sincronice y verifique que la venta esté `SYNCED`; si la sesión se cerró, reasigne a la caja abierta con supervisor y concilie el efectivo en la sesión destino (§4.14, §13) |

> Los mensajes de **forma** (largos, decimales/tope de la propina, QR sin referencia, terminal) los
> valida el **formulario** antes de enviar; el **backend revalida** todo y, si el dato llega inválido
> por API, responde con sus propios literales (los mismos en pantalla y API; ver la
> [guía de delivery](guia-delivery-pos.md) §18).

---

## 15. Recordatorio del turno

- **Antes:** terminal asignada, almacén de la sucursal (el de la terminal si lo tiene
  configurado; si no, el de su ficha), tasa del día, caja abierta; si usa contabilidad, sepa qué
  **cuenta de contrapartida** corresponde a cada movimiento. El **formato de impresión** del
  ticket, del Corte X y del Cierre Z es el del terminal (o rollo por defecto): no necesita
  configurarlo. La **impresora y el cajón** los configura administración en la terminal
  (**Impresión y cajón**): si su terminal tiene **cajón**, verá **«Abrir cajón»**; si no, no
  aparece. Compruebe con administración que la terminal tenga la impresora correcta antes del
  turno; si no hay hardware, el POS imprime por **PDF**. Si su empresa usa **delivery**, recuerde
  que **crear, despachar, entregar, marcar no entregado y cancelar exigen caja abierta** y que la
  **anulación de la factura prepago** (no entregado o cancelar) pide supervisor con
  `pos:supervisor` + `sale-invoices:cancel` (§4.12). Si administración activó el **delivery
  avanzado (2.6-b)**, revise la configuración: **propina real** (se cobra en efectivo al
  repartidor al entregar), **reserva de stock en COD** (baja el disponible al crear), **tarifa por
  distancia** (pide la **Distancia (km)**) y **canal externo / apps** (§4.16). Si su empresa usa **cobro en moneda
  extranjera**, verifique que la **tasa del día** esté cargada por el responsable de tasas y, si va
  a operar con efectivo en divisa, cargue el **fondo en divisas** al abrir la caja; si el POS avisa
  **`Tasa del día pendiente para USD: solo se cobra en moneda local.`**, cobre en **Bs** (§4.13).
  Si su empresa **factura en moneda extranjera**, verifique que la facturación esté habilitada y que
  la divisa tenga tasa; el checkout mostrará **«Factura en»** (§4.15).
- **Durante:** factura directa si se lleva la mercadería; entrega pendiente si se entrega después;
  verifique el cliente y el vuelto. Si el cliente no existe, cree el mínimo con **«+ Nuevo
  cliente»** (nombre/NIT/teléfono/email; queda seleccionado). Si captura un **descuento manual**,
  mire el **tope** (`Tope de descuento manual: X%`): por encima del tope pida la autorización del
  supervisor (**`pos:supervisor` + `discounts:authorize`**; el descuento automático no cuenta).
  Recuerde que **toda excepción** (crédito sobre cupo, descuento sobre el tope y precio manual) la
  autoriza un **supervisor** (`pos:supervisor` + el permiso específico): un vendedor con solo el
  permiso específico no autoriza. El **precio** de la línea está bloqueado: si hay
  que cambiarlo, pida **«Cambiar precio (supervisor)»** con motivo y supervisor. Si cobra **en
  partes**, mire **Pagado**, **A crédito** y
  **Restante**; si vende **a crédito**, use un cliente identificado y activo y revise el **panel
  de cupo** (con política `block`, pida la autorización del supervisor con motivo). Si cobra por
  **QR**, exija la **referencia** y recuerde que el POS no confirma la acreditación del banco.
  Si la empresa usa **lealtad** (§4.11): al seleccionar un cliente identificado verá **`Puntos:
  N`**; aplique **un solo cupón** y/o canjee puntos (solo si el cupón es acumulable), y si agrega
  un **regalo manual** escriba el **motivo** y pida supervisor si el POS lo pide. El **canje es un
  descuento, no un cobro**: la lealtad **no cambia el arqueo** ni el efectivo esperado. No
  aparque una venta con cupón, puntos o regalos: quite la lealtad antes de **Aparcar venta**.
  Si un cliente no puede cerrar la compra, **apárquele la venta** en lugar de dejarla abierta:
  aparcar **no crea factura ni mueve stock ni caja** (§7). Si la empresa usa **delivery** (§4.12):
  cree el reparto en el modo **«Delivery»** con cliente identificado, datos de entrega, zona y
  repartidor; **contra entrega** se cobra **al entregar** en la sesión abierta (el repartidor rinde
  el efectivo a caja) y **prepago** al crear; la **propina al repartidor** es informativa y **no**
  entra al arqueo; si el reparto no se entrega, use **No entregado** (y **Cancelar** antes de
  salir) con su motivo, y en prepago pida la **Autorización de supervisor** para anular la factura.
  Con **delivery avanzado (2.6-b, §4.16)**: la **propina real** se cobra **en efectivo al
  repartidor** al entregar (no por el POS, no suma al total ni al arqueo); un COD con **reserva de
  stock** ya tiene el disponible comprometido; con **tarifa por distancia** escriba la **Distancia
  (km)** y revise el recargo; un reparto de **app** lleva **Canal: APP**, la app y la referencia
  (la comisión es informativa).
  Si la empresa usa **cobro en moneda extranjera** (§4.13): elija la **`Moneda`** en cada fila de
  pago, revise la **tasa**, el **equivalente en Bs** y el **vuelto** (en Bs o en la divisa según la
  política), respete el **tope de efectivo extranjero** y los **pagos mixtos** si están permitidos;
  la **factura y el IVA siguen en Bs**. Si el cliente devuelve o se anula la venta, el reembolso es
  en **Bs** y el cajón **conserva la divisa**. Si el cliente pide **factura en dólares** y la
  empresa la tiene habilitada (§4.15): elija la divisa en **«Factura en»**, cobre **solo en esa
  divisa** (el vuelto es en USD) y recuerde que no se admite lealtad, propina, delivery ni
  descuento/precio manual; la anulación/NC y el reembolso son en la divisa.
  Si el cliente quiere **pedir** o
  **cotizar** antes de comprar, cambie el **modo** a **«Pedido»** o **«Cotización»** y guarde el
  carrito (§6): tampoco crea factura, stock, caja ni asiento, y el cobro es al convertirlo a
  venta. Registre los **movimientos de caja** en
  cuanto ocurran; un
  Retiro o una Entrega de turno exige supervisor. Si un movimiento se registra mal, **no se
  edita**: pida al supervisor **anularlo** y, si hace falta, registre uno nuevo. Un **Reembolso
  de abono** (`REFUND`) no se anula desde caja: si devuelve efectivo, use **Devolver abono** con
  caja abierta; si no la hay, reembolse por transferencia. **Imprima el ticket** con el botón
  (no se imprime solo): en agente local verá **«Ticket enviado a la impresora»**; si falla, se
  abre el PDF y la venta **no** se bloquea (§4.10). Con **cajón** habilitado, se abre **solo** en
  cada cobro si la terminal tiene **Abrir el cajón en cada cobro**; si falla, la venta sigue
  exitosa y solo verá un aviso. También puede abrirlo con **«Abrir cajón»** (requiere caja
  abierta).
- **Al cerrar:** revise los movimientos (incluidos los **reembolsos de abono**), cuente el
  efectivo **de cada moneda** (Bs y las divisas con fondo o actividad; sin ver el esperado si hay
  **arqueo ciego**), consolide ventas menores si aplica, registre el contado local y el **Conteo
  en divisas**, revise la **diferencia por moneda** y la **diferencia total en Bs** e imprima el
  **Z** (en el **formato del terminal** o,
  si no tiene, rollo; por agente si la terminal es ESC/POS de rollo, o por PDF; si el agente
  falla, se abre el PDF y el cierre no se bloquea; §4.10). Recuerde que las **propinas** se muestran aparte en el **PDF** (**Propinas:**
  y **Propinas en efectivo:**) y que la **propina en efectivo** suma al esperado; que las ventas con **crédito
  (fiado)** quedan **Abiertas** con saldo en CxC; y que las de **QR** están en el desglose por
  método, no en el cajón. Si necesita
  una copia, use **Reimprimir cierre (Z)** (con sello). Las **ventas en espera** no se suman al
  arqueo ni al reporte y **no se borran** al cerrar: quedan para el próximo turno de la misma
  terminal (§7). Los **pedidos y cotizaciones del POS** tampoco se suman al arqueo ni al reporte
  (no son ventas ni cobros) y no se borran al cerrar; el cobro y la factura se registran al
  convertirlos a venta (§6). La **lealtad** (puntos, cupones y regalos) tampoco cambia el arqueo:
  el canje es un descuento y no un cobro (§4.11). Los **repartos de delivery** del turno se revisan
  en **Delivery → Repartos** / **«Repartos»** del POS: el **prepago** ya está en el arqueo de su
  sesión de creación y el **COD** entra **al entregar** (un reparto **En camino** sin entregar no
  tiene su cobro en el arqueo); la **propina al repartidor** queda fuera del arqueo; el **reporte
  de delivery** (totales, por repartidor y por zona) es aparte del Reporte de caja y no hay
  `corte X/Z` de delivery (§4.12).
- **Si hay divisas:** el **esperado local** y el de cada divisa se comparan **por separado**; el
  faltante de una divisa no se compensa con Bs. La **valorización** en Bs del arqueo es
  **informativa** (tasa del día); no hay revaluación de caja ni asiento por la diferencia de caja.
  Revise el bloque **«Saldos por moneda»** (con las **Tasas aplicadas**) del Z (§4.13). Con
  **factura en divisa** (§4.15), el esperado en USD incluye lo recibido − el vuelto en USD − los
  reembolsos en USD + los movimientos en USD; las **ventas totales** suman el equivalente base
  (`totalInBaseCurrency`); una factura a **crédito en USD** no suma efectivo (es **CxC ME**).
- **Si hubo contingencia offline:** antes de cerrar, abra **«Ventas pendientes»** (en
  `/pos-contingency`) o la **cola local** en `/pos-offline` y **sincronice**: la cola debe quedar
  vacía. Revise cada conflicto y resuélvalo (**«Reintentar»** tras reponer stock; **«Aceptar
  precio (supervisor)»**; **«Reasignar a caja abierta (supervisor)»**; **«Descartar
  (supervisor)»** con motivo). El **esperado solo sube al sincronizar**; el efectivo ya está en el
  cajón desde la venta. Una venta **descartada** no suma; una **reasignada** entra a la caja
  abierta destino. El **comprobante `CONT-…` no es factura**: la factura es la que emite el sync
  (visible en `/pos-offline` → **Ventas de contingencia**). No cierre caja con pendientes en este
  navegador (el POS lo bloquea). Ver §4.14.
- **Si hay algo raro:** no invente el cierre; llame al supervisor y deje la observación escrita.

*Guía de Fase 0, Incrementos 1.1 «caja completa», 1.2-a «post-venta financiera», 1.2-b
«post-venta física y reembolsos», 1.3-a «cobro con pago parcial, crédito/fiado y QR», 1.3-b
«cliente y descuentos», 1.4 «terminal, roles y reportes» y **2.1 «venta en espera»**, **2.2
«pedido y cotización desde el POS»**, **2.3 «propina en el cobro»**, **2.4 «impresión y
cajón»**, **2.5 «lealtad, cupones y regalos»**, **2.6 «delivery»**, **2.7 «cobro en moneda
extranjera y caja por moneda»** y **2.9 «contingencia offline»** de Fase 2.
Con el 1.4 la **Fase 1** queda cerrada y la **Fase 2 está en curso** (2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7 y 2.9 implementados). **Antes de
la Fase 2** se agregaron dos habilitadores (no son un incremento de Fase 1): la **Cuenta de Caja**
visible en el modal de movimiento (mapeo `INCOMING_PAYMENT / CASH`) y la **autorización de
excepciones solo por supervisor**. Lo que aún no está: devolución física de una **FRV** desde el
POS (se registra en Ventas → Devoluciones), reembolso en **tarjeta** desde el POS, pantalla
combinada de cambio/venta automática, integración bancaria del QR y el resto de **Fase 2**
(**2.8 QR bancario**, pendiente de proveedor; e-facturación; **2.10 verticales**) siguen
planificados y no disponibles. La **impresión ESC/POS y el cajón** ya están disponibles por
agente local (§4.10); **Zebra/ZPL no** (por driver/navegador). La **lealtad, cupones y regalos**
ya están disponibles con el programa **activado y parametrizado** en **Lealtad y promociones**
(§4.11); límites de la lealtad: sin pasarela externa, sin ajuste manual de puntos, sin puntos por
producto/campaña, sin cupones por producto/categoría y sin lealtad en pedidos, cotizaciones,
ventas menores, reservas ni venta en espera. El **delivery** ya está disponible con el programa
**activado y parametrizado** en **Delivery** (`/pos-delivery`, §4.12): modo **«Delivery»**, zonas y
tarifas, pedido mínimo, envío gratis, artículo de servicio de envío, repartidores propios, prepago
o contra entrega, cadena de estados, no entregado/cancelación con supervisor en prepago, propina
al repartidor informativa, comprobante y reporte; límites: reparto propio (sin apps de terceros,
TMS, rutas optimizadas ni notificaciones), direcciones como texto, solo artículos inventariables
simples, **sin reserva de stock en COD**, sin entregas parciales ni reapertura, sin lealtad
canjeable, sin `SalesOrder`/`DeliveryOrder` del ERP y sin cuentas ni `EntryType` nuevos. El
**cobro en moneda extranjera y la caja por moneda** ya están disponibles con el programa
**activado y parametrizado** en **Monedas y tasas** (`/pos-currency`, §4.13): selector de moneda en
el cobro, **vuelto en Bs (`LOCAL`, por defecto) o en la divisa (`PAYMENT`)**, pagos mixtos y tope de
efectivo extranjero, **fondo, esperado, conteo y diferencia por moneda**, movimientos en divisa y
**anulación/NC con reembolso en moneda local**; en 2.7 la **factura, el IVA, la CxC, la lealtad, la
propina, el delivery y la contabilidad siguen en moneda local**; límites de 2.7: sin
crédito/abono ni reembolso en divisa en el flujo local, delivery y propina en Bs, sin revaluación
de caja ni asiento por diferencia de caja, sin cuentas ni `EntryType` nuevos y sin QR dinámico
(2.8). La **facturación en moneda extranjera** (2.7-b, §4.15) ya está disponible si administración
la activa en **Monedas y tasas**: **«Factura en»** en el checkout, factura en la divisa con tasa
congelada, precios locales convertidos, pagos solo en la divisa (efectivo con vuelto en USD),
crédito en divisa con cupo en Bs, CxC ME, anulación/NC y reembolso en la divisa y revaluación con
el módulo existente de Tesorería; límites: solo venta en línea con artículos simples (sin lealtad,
propina, delivery, precio/descuento manual, reserva, kit, lote/serie ni UDF), sin listas de
precios en divisa, sin revaluación automática ni de caja, sin cuentas ni `EntryType` nuevos y sin
factura en divisa offline. El **delivery avanzado** (2.6-b, §4.16) ya está disponible si
administración lo activa en **Delivery → Configuración**: **propina real** (efectivo directo al
repartidor al entregar; fuera del arqueo, la factura y el asiento), **reserva de stock en COD**
(baja el disponible al crear; se consume al facturar o se libera al anular/no entregar),
**tarifa por distancia** (pide la distancia en km; recargo sobre la zona; envío gratis ⇒ 0) y
**canal externo / apps** (registro manual con app y referencia; comisión informativa). Límites:
solo efectivo para la propina real; sin integración automática con apps; sin cuentas ni
`EntryType` nuevos. La **contingencia offline** ya está disponible si
administración la **activa y parametriza** en **Contingencia offline** (`/pos-offline`, §4.14):
venta sin red desde la pestaña del POS con catálogo cacheado, cliente de contingencia y un solo
pago; comprobante `CONT-…` **no fiscal**; cola local que se sincroniza al volver la red y emite la
factura POS real (stock, caja, asiento y auditoría); conflictos con regla explícita
(reintentar/aceptar snapshot con supervisor/reasignar caja/descartar con supervisor); sin cerrar
caja con pendientes; sin PWA/service worker, sin asientos offline y sin datos de tarjeta ni
credenciales de supervisor en el navegador. Límites de
la propina: no se reparte entre el personal ni
tiene tope, motivo, propina por ítem ni interruptor por empresa; la **NC no revierte la propina**
(solo la anulación). El Reporte de caja sigue siendo solo de supervisor.*
