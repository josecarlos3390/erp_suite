# 13 · POS: punto de venta, caja y tickets

> **Tomo 2 — Operación y reportes.** Este capítulo documenta el **POS genérico estándar** del
> ERP en su **Fase 0** (vigente desde el lote del **2026-12-16**): terminales, apertura y cierre
> de caja, venta, **factura directa** y **factura con entrega pendiente**, pedidos, facturas y
> reservas, **Corte X** y **Cierre Z**, ventas menores y roles del cajero.
>
> **Alcance de esta edición.** La **Fase 1** —movimientos de caja, arqueo ciego, devoluciones y
> cambios parciales desde el POS, NC parcial, crédito/fiado y pago parcial, QR, alta rápida de
> clientes, tope de descuento y precio manual, terminal con almacén/serie/impresión y reportes de
> caja— **está planificada y no está implementada**. No la use como si existiera; el detalle está
> en [`docs/plans/plan-pos-estandar.md`](../plans/plan-pos-estandar.md).
>
> **Capturas.** Las capturas de este capítulo no se regeneraron en el lote de Fase 0. Las
> capturas de capítulos anteriores (por ejemplo la de sesiones en el capítulo 10) pueden mostrar
> la interfaz previa —etiquetas «Normal»/«Reserva» o la tabla de sesiones sin las columnas
> **Esperado** y **Diferencia**—. Los textos, botones y columnas descritos aquí son los vigentes;
> cuando no hay una captura actual se indica.

---

## 1. Antes de empezar

### 1.1 Qué es el POS y cómo encaja en el ERP

El **POS (Punto de Venta)** es la pantalla de venta rápida del mostrador y la caja del turno. No
es un ERP aparte: **usa los mismos motores** de precios, ofertas, impuestos, stock, contabilidad,
cobros y libros que el resto del sistema.

- **Venta directa:** emite una **Factura de Venta (FVE)**; mueve inventario de inmediato (la
  entrega es la propia factura).
- **Venta con entrega pendiente:** emite una **Factura de Reserva de Venta (FRV)**; **no** mueve
  inventario; la mercadería se entrega después con una **Entrega**, que es la que descarga stock.
  La FRV es la factura final de ese circuito: **no** se emite una FVE posterior.
- **Cobros:** cada pago se registra como cobro (Efectivo, Tarjeta, Transferencia o Abono del
  cliente) y se aplica a la factura; los pagos se pueden **mezclar**.
- **Caja:** el turno se abre con un **saldo inicial** y se cierra con el **efectivo contado**; el
  sistema calcula **esperado**, **diferencia** y **desglose por método de pago**.
- **Impresión:** el comprobante («ticket») es el **PDF** de la factura/FRV en formato **rollo**;
  el PDF **carta** sigue disponible. Se imprime desde el navegador.

**Rutas del menú:** `Ventas → Punto de venta`:

| Opción | URL | Para qué |
|---|---|---|
| **POS** | `/pos` | Vender y cobrar; abrir caja, Corte X, consultar facturas/pedidos. |
| **Terminales POS** | `/pos-terminals` | Alta y edición de terminales (código, nombre, sucursal, estado). |
| **Sesiones POS** | `/pos-sessions` | Abrir/cerrar caja, ver detalle, Corte X/Cierre Z, ventas menores. |

> **No confunda el POS con el módulo de ventas.** La factura, la nota de crédito y el cobro que
> nacen en el POS quedan en los mismos listados y reportes que los documentos creados desde
> **Ventas → Documentos** y **Tesorería → Pagos Recibidos**. La venta con entrega pendiente se
> completa después en el módulo de ventas; la devolución física, hoy, también se registra allí
> (la devolución/cambio parcial desde el POS llega en la Fase 1).

### 1.2 Requisitos para operar

Antes de abrir caja y vender, verifique:

| Requisito | Qué debe existir | Dónde se configura |
|---|---|---|
| **Rol** | `CAJERO` para operar; `POS_SUPERVISOR` (o un administrador) para autorizar anulaciones, notas de crédito y operaciones sensibles. | Administración → Acceso → Roles y ficha del usuario (cap. 05). |
| **Terminal asignada** | Una terminal POS activa de la sucursal, asignada al usuario; el POS solo muestra las terminales asignadas (los administradores ven todas las activas, pero para abrir caja deben estar asignados). | Datos Maestros → Usuarios → **TERMINALES POS ASIGNADAS**; y Ventas → Punto de venta → Terminales POS. |
| **Sucursal y almacén** | El usuario debe tener **sucursal** y **almacén por defecto**. El almacén del POS es el **almacén por defecto del usuario** y debe pertenecer a la **sucursal del terminal**. | Ficha del usuario; Datos Maestros → Sucursales/Almacenes. |
| **Caja abierta** | Una **sesión** abierta en la terminal (saldo inicial en efectivo). | POS (botón **Abrir caja**) o Sesiones POS. |
| **Tasa del día** | Si la empresa tiene moneda secundaria (por ejemplo USD), la **tasa de cambio del día** debe estar cargada. Sin ella el sistema bloquea la operación. | Tesorería → Tipos de Cambio (cap. 10). |
| **Series** | La serie de facturación vigente para la fecha; la resuelve el sistema. Sin serie no se puede emitir la factura (la venta menor usa numeración de control hasta consolidarse, ver §8). | Administración → Configuración → Series de numeración (cap. 02). |
| **Clientes y artículos** | Cliente activo (o el **consumidor final** configurado); artículos activos y vendibles; lote/serie si el artículo los maneja. | Datos Maestros → Partners/Artículos (cap. 04). |
| **Ventas menores (opcional)** | Si su empresa usa el régimen del Art. 16: consolidación activada, umbral y **cliente genérico**. | Administración → Configuración → Parametrización (ver §8). |

> **Almacén del POS.** El terminal **no** elige almacén, serie ni impresora. El POS toma el
> **almacén por defecto del usuario** y el backend verifica que pertenezca a la sucursal del
> terminal. Si el usuario no tiene almacén o el almacén es de otra sucursal, la venta se rechaza:
> corrija la ficha del usuario antes de operar.

### 1.3 Permisos que se usan

| Pantalla / acción | Permiso |
|---|---|
| POS, terminales, sesiones (ver/operar) | `pos` con `view`, `create`, `edit` |
| Abrir/cerrar caja | `pos:create` / `pos:edit` |
| Vender | `pos:create` |
| Anular/NC desde el POS | `pos:create` + credenciales de un supervisor con `pos:supervisor` y `sale-invoices:cancel` / `sales-credit-notes:create` |
| Terminales POS (administrar) | `pos` (y los permisos de administración que correspondan) |
| Ventas menores (configurar) | `settings` (escritura) |

> Si una opción no aparece o una acción responde «No tienes permisos», revise el rol y los
> permisos en **Administración → Acceso → Roles** (cap. 05). Pedir que el usuario cierre sesión y
> vuelva a entrar refresca los permisos.

---

## 2. Terminales POS

**Ruta:** `Ventas → Punto de venta → Terminales POS` (`/pos-terminals`).

El terminal es el **puesto de caja** (físico o lógico). Su ficha tiene:

| Campo | Qué es |
|---|---|
| **Código** | Identificador único (se guarda en mayúsculas; mínimo 2 caracteres). No se cambia una vez creado. |
| **Nombre** | Nombre visible del puesto (por ejemplo «Caja 1»). |
| **Sucursal** | Sucursal a la que pertenece el terminal. **Obligatoria**; los documentos POS nacen en esta sucursal. |
| **Estado** | **Activo** o **Inactivo**. Un terminal inactivo no se ofrece para operar. |
| **Usuarios asignados** | Usuarios que pueden abrir caja y vender en el terminal. Se gestionan en la ficha del usuario (**TERMINALES POS ASIGNADAS**); al crear un terminal, el creador queda asignado automáticamente para que el puesto nazca usable. |

**Lo que el terminal NO define:** almacén, serie de numeración ni impresora.

- El **almacén** sale del **usuario por defecto** (debe pertenecer a la sucursal del terminal).
- La **serie** la resuelve el sistema de numeración.
- La **impresión** es **PDF** desde el navegador (rollo o carta); no hay impresora configurada en el
  terminal ni impresión ESC/POS en v1.
- *(La Fase 1 planifica, como opción, almacén/serie/formato de impresión por terminal; hoy no
  existe y no debe buscarse en esta pantalla.)*

**Crear un terminal**

1. Pulse **+ Nuevo terminal**.
2. Complete **Código**, **Nombre** y **Sucursal**.
3. Guarde (**Crear terminal**). El creador queda asignado al terminal.
4. Para habilitar a otros cajeros, abra su ficha en **Datos Maestros → Usuarios** y marque el
   terminal en **TERMINALES POS ASIGNADAS** (y, si corresponde, **Terminal POS por defecto**).
5. Si el terminal es para un turno, abra caja con ese terminal (ver §3).

**Editar, desactivar o eliminar**

- Desde la lista, **Ver** abre la ficha en modo lectura; **Editar** habilita los cambios.
- Puede cambiar **Nombre**, **Sucursal** y **Estado**.
- **Eliminar**: si el terminal tiene sesiones, el sistema lo **inactiva** en lugar de borrarlo
  (conserva la trazabilidad); si no tiene sesiones, lo elimina.
- El plan contratado puede limitar la cantidad de terminales activas; si el alta se rechaza por
  ese motivo, desactive una o consulte con el administrador.

**Errores típicos del terminal**

| Síntoma | Causa | Qué hacer |
|---|---|---|
| «No tiene una terminal POS asignada» al entrar al POS | El usuario no tiene ninguna terminal asignada. | Asigne una terminal en la ficha del usuario (**TERMINALES POS ASIGNADAS**). |
| Al abrir caja: «No tiene permiso para usar esta terminal POS» | El usuario no está asignado a esa terminal. | Asigne el usuario a la terminal; si es administrador, recuerde que abrir caja también exige asignación. |
| «Ya existe un terminal con el código "…"» | Código repetido en la empresa. | Use otro código. |
| El terminal no aparece para vender | Está **Inactivo** o no está asignado al usuario. | Actívelo y asígnelo. |

---

## 3. Abrir caja

La caja se abre por **terminal**. Mientras haya una sesión abierta, el POS muestra **Caja
abierta**; si no, **Caja cerrada**.

**Desde el POS**

1. Entre a `Ventas → Punto de venta → POS`.
2. Seleccione la **terminal** en el selector de la cabecera.
3. Si la caja está cerrada, pulse **Abrir caja**.
4. Escriba el **saldo inicial en efectivo** (el fondo de caja con el que empieza el turno) y
   confirme con **Abrir**.
5. El POS muestra **Caja abierta** y ya permite vender.

**Desde Sesiones POS**

1. `Ventas → Punto de venta → Sesiones POS`.
2. Filtre por **Terminal** si hace falta (o deje «Todas las terminales»).
3. Elija la terminal en el selector y pulse **Abrir caja**.
4. Indique el **saldo inicial en efectivo** y confirme.

**Reglas de la apertura**

- Una terminal solo puede tener **una sesión abierta** a la vez. Si intenta abrir otra, el sistema
  responde «El terminal ya tiene una sesión abierta».
- El usuario debe estar **asignado** a la terminal.
- Una sesión cerrada no se reabre: se abre una **nueva** sesión (con su saldo inicial).
- **No hay cajón automático:** el saldo inicial se declara y se cuenta físicamente.

---

## 4. Vender

El recorrido es: **cliente → artículos → carrito → tipo de factura y pagos → completar → imprimir**.

### 4.1 Cliente y consumidor final

- Si en **Ajustes** está configurado el **cliente genérico (consumidor final)**, el POS lo
  preselecciona al abrir. Puede cambiarlo por otro cliente en cualquier momento.
- Si no hay cliente genérico configurado, el POS exige elegir un cliente antes de cobrar.
- El cliente debe estar **activo** y ser **cliente**; un cliente bloqueado o fuera de vigencia no
  puede operar.
- Para ventas a un cliente que no existe: créelo en **Datos Maestros → Partners** (cap. 04) y
  vuelva al POS. El **alta rápida de cliente desde el POS** está planificada para la Fase 1; en
  Fase 0 no está disponible.
- El **consumidor final** se configura en `Administración → Configuración → Parametrización`,
  sección **POS — Ventas menores (Bolivia)**, en **Cliente genérico (consumidor final)**, junto al
  interruptor **Consolidar ventas menores** (ver §8). Ese mismo cliente es el que usa el régimen
  de ventas menores.

### 4.2 Buscar, escanear y armar el carrito

1. En la pestaña **Productos**, use el buscador de productos o el campo de escaneo
   **«Escanear código de barras (lector o Enter)…»** para leer un código con el lector.
2. También puede filtrar por **grupo de artículos** y pulsar un producto de la grilla.
3. En el modal del artículo, ajuste **cantidad**, **unidad de medida**, **descuento**, **lote** y
   **número de serie** cuando corresponda, y pulse **Agregar al carrito** (o **Guardar cambios**
   si está editando una línea). El botón rápido **+** agrega una unidad.
4. El carrito se abre desde el botón flotante (muestra cantidad y total). Dentro del carrito
   puede:
   - sumar o restar cantidades, editar la línea o quitarla;
   - **Asignar lotes/series** cuando el artículo lo exige;
   - **Vaciar** el carrito;
   - ver **Descuento**, subtotal, IVA y total;
   - pulsar **Cobrar** para pasar al checkout.

> **Artículos con lote o serie.** Si el artículo maneja lote o número de serie, el sistema exige
> cubrir la cantidad antes de vender. Use **Asignar lotes/series** en el carrito o seleccione el
> lote/serie en el modal del artículo.

> **Unidad de medida (UoM).** Si el artículo se vende en una unidad distinta a la de inventario
> (por ejemplo metros, cajas), elija la **Unidad de medida** en la línea; el precio y la
> validación de stock se convierten con la factorización del artículo. La UoM de venta del
> artículo es la opción por defecto.

### 4.3 Descuento de línea

- En el modal del artículo, el campo **Descuento** permite capturar un porcentaje o un importe
  según la línea; el descuento automático que resuelve el motor de precios/ofertas se prellena
  cuando corresponde.
- En Fase 0 **no** hay un tope de descuento por cajero ni autorización de supervisor para
  descuentos: esa política se incorpora en la Fase 1. No documente ni prometa topes que aún no
  existen.
- El descuento de cabecera de los documentos del ERP (cotizaciones/pedidos/facturas) no se captura
  en el POS.

### 4.4 Factura directa o factura con entrega pendiente

En la cabecera del checkout, en **Tipo de factura**, elija:

| Opción | Documento | ¿Mueve inventario? | Cuándo usarla |
|---|---|---|---|
| **Factura directa** | **FVE** (Factura de Venta) | **Sí**; descarga stock en la propia factura. La entrega es inmediata. | El cliente se lleva la mercadería al momento. |
| **Factura con entrega pendiente** | **FRV** (Factura de Reserva de Venta) | **No**; solo reconoce CxC, ingreso, IVA e IT. El stock lo mueve la **Entrega** posterior. | La mercadería se entrega después (despacho, pedido con entrega, venta anticipada). |

- La pantalla explica la consecuencia de la opción elegida; léala antes de confirmar.
- La **FRV es la factura final** de la venta con entrega: **no** se emite una FVE posterior. La
  entrega se crea y confirma desde el módulo de ventas; es la que descarga stock.
- En ambos casos se aplican las mismas reglas de precios, impuestos, cliente, sucursal, almacén,
  serie, descuentos y contabilidad.
- Si elige **Factura directa**, el POS pide confirmación antes de registrar la venta: título
  «¿Registrar con factura directa?», botón «Sí, factura directa» (para evitar emitir una factura
  que mueve stock cuando se quería una entrega pendiente).

### 4.5 Pagos

En **Métodos de Pago** puede agregar uno o varios medios. En Fase 0 están disponibles:

| Medio | Qué pide | Notas |
|---|---|---|
| **Efectivo** | **Monto** y **Recibido** | Si el cliente entrega más que el monto imputado, la diferencia se muestra como **Cambio** y se registra el vuelto; el monto imputado a la venta no cambia. |
| **Tarjeta** | **Monto** y **Referencia** | La referencia es el número de voucher/operación; se guarda en el cobro. |
| **Transferencia** | **Monto** y **Referencia** | La referencia es el número de transferencia/comprobante. |
| **Abono del cliente** | **Monto** y **Abono con saldo** | Solo aparece si el cliente tiene anticipos con saldo. Consume el saldo del abono; no crea un cobro nuevo. |

> **QR y crédito no están en Fase 0.** El método **QR** con referencia/cuenta y el **crédito/fiado
> con pago parcial** están planificados para la Fase 1. No los busque en esta versión.

**Reglas de los pagos**

- El **total pagado** debe cubrir el **total de la venta**. El botón **Completar Venta** se habilita
  cuando la suma de los métodos alcanza el total.
- **Pago insuficiente:** el sistema lo rechaza con el importe faltante. Agregue otro medio o suba
  el monto.
- **Pago excedido:** si escribe de más en **Monto**, el sistema rechaza la venta. Para el vuelto,
  escriba el importe que cubre la venta en **Monto** y lo que entregó el cliente en **Recibido**;
  la diferencia se calcula como **Cambio**.
- Los pagos se pueden **mezclar** (por ejemplo efectivo + tarjeta + abono). Quite una línea con el
  botón de quitar si se equivocó.
- En tarjeta/transferencia, la **referencia** viaja al cobro y se ve en **Tesorería → Pagos
  Recibidos**.
- Se puede **devolver el abono** del cliente desde el POS con **Devolver abono** (si el rol lo
  permite). Elija el importe y el destino (caja o banco). Tenga en cuenta que, en Fase 0, una
  devolución de abono **en efectivo** no está incluida en el **esperado** de caja (se corrige con
  los movimientos de caja de la Fase 1): si la usa, informe la diferencia al supervisor y
  regístrela en la observación del cierre.

### 4.6 Completar la venta e imprimir

1. Pulse **Cobrar** en el carrito para abrir **Finalizar Venta**.
2. Revise el **Resumen** (líneas, subtotal, IVA, total), el **Tipo de factura** y los **Métodos de
   Pago**.
3. Si corresponde, complete los campos personalizados de cabecera que la empresa haya definido.
4. Pulse **Completar Venta**.
5. Si la venta se registra, aparece **¡Venta Exitosa!** con el **código de la factura** y el
   importe. El pago queda registrado automáticamente.
6. Pulse **Imprimir ticket** para abrir el **PDF rollo** de la factura/FRV; o **Nueva Venta** para
   limpiar el carrito y empezar otro cliente.

- El ticket es el **PDF de la factura o FRV en formato rollo**; se abre en una pestaña del
  navegador y se imprime desde allí. Si el navegador bloquea la ventana, permita ventanas
  emergentes para el dominio del ERP.
- El PDF **carta** de la factura/FRV sigue disponible desde la factura y desde **Ventas →
  Documentos**.
- Si la venta falla, el POS muestra un **popup interpretable** con el mensaje del servidor (por
  ejemplo, stock insuficiente, tipo de cambio faltante, sesión cerrada o almacén inválido). Si es
  la tasa del día, el popup ofrece ir a **Tipos de Cambio**.

---

## 5. Pedidos

La pestaña **Pedidos** del POS permite facturar pedidos de venta existentes sin salir del
mostrador.

**Cargar un pedido**

1. En el POS, abra la pestaña **Facturas** y seleccione **Pedidos**.
2. Busque por código/cliente o filtre por cliente.
3. Haga clic en el pedido o pulse **Cargar pedido**.
4. Si el carrito ya tiene artículos, el POS pide **confirmación** antes de reemplazarlo. Luego
   carga al carrito las **cantidades pendientes** del pedido (no necesariamente la cantidad
   original) y abre el carrito con el aviso «Pedido cargado — completa la venta para facturarlo».
5. Complete la venta como cualquier otra (tipo de factura, pagos, completar). La factura queda
   enlazada al pedido para trazabilidad.

**Reglas**

- Un pedido **ya facturado** (con factura activa, o facturado total o parcialmente) **no se puede
  cargar** para facturar de nuevo: el POS lo bloquea con un mensaje que nombra la factura. Así se
  evitan facturas dobles.
- Un pedido **cancelado** no se puede facturar.
- Si el pedido tiene líneas con lote/serie, asigne los lotes/series antes de vender.
- El pedido no se modifica desde el POS: el POS lo consume y emite la factura.
- En Fase 0 el POS **no crea** pedidos ni cotizaciones; eso se hace en **Ventas → Documentos**.

---

## 6. Facturas y reservas: ver, imprimir, repetir, anular y NC

En la pestaña **Facturas** del POS puede consultar los documentos recientes, las **Facturas** (FVE)
y las **Reservas** (FRV), filtrar por cliente y buscar por código o cliente.

### 6.1 Ver / Imprimir

- Haga clic en la factura/reserva (o en **Ver/Imprimir**): se abre el **PDF rollo** del documento.
  **No** carga el carrito ni modifica la venta en curso.
- El PDF es el mismo documento que verá en **Ventas → Documentos**; el formato **carta** está
  disponible desde el detalle de la factura.

### 6.2 Repetir venta

- **«Repetir venta»** carga las líneas del documento en el carrito para hacer una venta nueva con
  los mismos artículos.
- Si el carrito ya tiene artículos, el POS **pide confirmación** antes de reemplazarlo. Si cancela,
  el carrito actual se conserva.
- Repetir una venta **crea una factura nueva**; no modifica la original. Verifique el cliente y los
  precios antes de completar.
- Una factura **anulada** no se puede repetir como venta nueva.

### 6.3 Anular (Cancelar) con supervisor

- En la fila de la factura/reserva use la acción **Cancelar** (icono con descripción «Cancelar
  factura (requiere supervisor)»). En el resto del ERP la misma operación se llama **Anular**:
  es la anulación de la factura, no un borrado.
- Se abre el **modal de autorización de supervisor**: escriba **usuario** y **contraseña** de un
  usuario con rol `POS_SUPERVISOR` (o un administrador), y el **motivo** de la anulación.
- El modal se titula **«Cancelar» del documento** y confirma con **Autorizar** (el de la nota de
  crédito se titula **«Nota de crédito» del documento**). En el resto del ERP la operación se
  llama **Anular**; es la anulación de la factura.
- Reglas vigentes del ERP (no son exclusivas del POS):
  - Solo se anula una factura **dentro del plazo legal** (RND 10-0016-17: hasta el día 9 del mes
    siguiente al de su emisión, según el día del tenant) y **sin cobros aplicados**.
  - Si la factura está **fuera del plazo** o tiene **cobro aplicado**, corresponde **Nota de
    Crédito** (o revertir el cobro primero).
  - La anulación revierte el asiento y, si la factura movió stock, el stock; **no se puede
    deshacer**.
  - La anulación queda registrada con el usuario que la autorizó y el motivo; el documento pasa a
    **CANCELADA**.
- Si la factura ya estaba anulada o no cumple las reglas, el POS muestra el mensaje del servidor y
  no la anula.

### 6.4 Nota de crédito (fuera de plazo o por corrección)

- La acción **Nota de Crédito** requiere autorización de un supervisor con permiso
  `sales-credit-notes:create` (rol `POS_SUPERVISOR` o administrador).
- En Fase 0, la NC que se genera desde el POS **acredita la factura completa** (copia todas sus
  líneas). La **NC parcial** desde el POS y la **devolución/cambio parcial** están planificadas
  para la Fase 1.
- Si la factura está fuera del plazo de anulación, la NC es la vía correcta; si tiene cobros
  aplicados, el supervisor evalúa la NC y el saldo a favor resultante.
- La NC genera su asiento y su efecto en libros/IVA con el motor del ERP; el resultado se ve en
  **Ventas → Notas Crédito** y en los reportes.

### 6.5 Límites de Fase 0

- No hay **devolución física** desde el POS, ni **cambio**, ni **NC parcial** desde el POS, ni
  reimpresión con sello. Para devoluciones use **Ventas → Devoluciones** (cap. 06) por ahora; la
  Fase 1 las incorpora al POS.
- La **reimpresión** de una factura es abrir de nuevo su PDF (no hay sello de reimpresión en Fase
  0). El sello y la traza de reimpresión se incorporan en la Fase 1.

---

## 7. Corte X y Cierre Z

### 7.1 Qué es cada uno

| | **Corte X** | **Cierre Z** |
|---|---|---|
| **Cuándo se usa** | Con la sesión **abierta**, en cualquier momento del turno. | Al **cerrar** la sesión; es el reporte final del turno. |
| **¿Cierra la caja?** | **No**. Puede repetirse. | **Sí**: fija el arqueo y cierra la sesión. |
| **Ventas totales** | Ventas no anuladas del turno, en vivo (sin la consolidada de ventas menores). | Las mismas, congeladas al cierre. |
| **Efectivo esperado** | En vivo. | El persistido al cierre. |
| **Contado** | **«—»** (no hay conteo). | El saldo final que declaró al cerrar. |
| **Diferencia** | **«—»**. | `contado − esperado`. |
| **Desglose por método** | Los métodos con cobro propio de las ventas activas: efectivo, tarjeta y transferencia. El **abono del cliente** no crea un cobro nuevo y no aparece como método. | El mismo desglose, congelado. |
| **Movimientos de caja** | No existen en Fase 0. | No existen en Fase 0. |
| **Botón** | **Corte X** (cabecera del POS o fila de la sesión abierta en Sesiones POS). | **Imprimir cierre** (en el detalle de la sesión cerrada; genera el Z). |

> **En el listado de Sesiones POS**, una sesión **abierta** muestra **«—»** en **Esperado** y
> **Diferencia** (la lista publica el arqueo persistido y la sesión aún no está cerrada); una
> sesión **cerrada** muestra los importes. El esperado **en vivo** de una abierta se ve en el
> **Corte X**, en el modal de cierre y en el detalle (si está abierto).

### 7.2 Cómo obtener un Corte X

1. Con la caja abierta, pulse **Corte X** en la cabecera del POS o en la fila de la sesión
   abierta en **Sesiones POS**.
2. Se abre el **PDF** del corte en formato **rollo** (el backend también admite `carta`; en la
   Fase 0 la pantalla usa rollo). El corte **no** cierra la caja ni bloquea el turno.
3. El PDF muestra las ventas del turno, el efectivo esperado, el desglose por método y, en la
   parte de conteo, **«—»** en contado y diferencia.

### 7.3 Cómo cerrar la caja (Cierre Z)

1. Entre a `Ventas → Punto de venta → Sesiones POS`.
2. Localice la sesión **abierta** de su terminal (o filtre por terminal).
3. Pulse **Cerrar caja** en la fila de la sesión (o en la acción que la pantalla ofrezca para la
   sesión abierta).
4. En el modal **Cerrar caja**:
   - verá las **ventas totales**, el **efectivo esperado** y una **vista previa de la
     diferencia** (**«Diferencia (contado − esperado)»**) con el saldo que está capturando;
   - escriba el **saldo final contado** (el efectivo que contó físicamente en el cajón);
   - si usa **ventas menores**, revise el bloque **Ventas menores del día** y pulse **Consolidar**
     si quedan pendientes (ver §8);
   - confirme con **Cerrar caja**.
5. El sistema recalcula el arqueo con la fórmula del servidor y persiste el resultado. **No** se
   cierra con el número del navegador: el servidor es la fuente de verdad.
6. Al cerrar, se abre el **detalle de la sesión cerrada**, con **ventas totales**, **efectivo
   esperado**, **saldo final contado**, **diferencia**, **facturas** y **desglose por método de
   pago**.
7. Pulse **Imprimir cierre** para obtener el PDF del cierre (Z). El Z muestra el contado y la
   diferencia que en el X aparecían como «—».

**Reglas del cierre**

- Una sesión cerrada **no se reabre** ni se edita. Para un nuevo turno se abre una **nueva**
  sesión con su saldo inicial.
- **Doble cierre:** si intenta cerrar dos veces (o dos personas a la vez), solo la primera cierra;
  la segunda recibe «La sesión ya está cerrada» y **no** pisa el arqueo. Refresque la pantalla.
- El cierre de caja **no** anula ventas ni cobros: si detecta un error, use anulación/NC con
  supervisor según las reglas de §6.
- Después de cerrar, los botones de la sesión cambian: ya no se cierra de nuevo; se **ve el
  detalle** y se **imprime el cierre (Z)**.

### 7.4 Cómo se calculan el esperado, la diferencia y el desglose

**Fórmulas de Fase 0**

- **Ventas totales** = suma de las ventas **no anuladas** de la sesión. No incluye la factura
  **consolidada de ventas menores** (es documental y no representa una venta nueva) ni las
  facturas **anuladas**.
- **Efectivo esperado** = `saldo inicial + efectivo imputado a las ventas de la sesión`.
  - El **efectivo imputado** es lo que el cliente pagó en efectivo y se aplicó a esas ventas; el
    **vuelto** no se suma (se registra en el cobro y el monto imputado es el que cubre la venta).
  - **No** incluye tarjeta, transferencia ni **abono del cliente** (ni, cuando exista en Fase 1,
    QR). Una venta cobrada con el abono del cliente deja el cajón intacto.
  - **No** incluye movimientos de caja (ingresos, egresos, retiros, entregas) ni devoluciones de
    abono en efectivo: eso se incorpora con los **movimientos de caja de la Fase 1**.
- **Diferencia** = `contado − esperado`, redondeada a centavos. Si contó **más** que el esperado,
  la diferencia es **sobrante**; si contó **menos**, es **faltante**.
- **Desglose por método** = importes de los cobros aplicados a las ventas activas de la sesión,
  agrupados por método (efectivo, tarjeta y transferencia en Fase 0). El **abono del cliente** se
  aplica contra un anticipo existente y no crea un cobro nuevo, por lo que **no** aparece como
  método del desglose en Fase 0 (su importe sí está en las ventas totales). El desglose **no** es
  el arqueo del cajón por sí solo: el cajón se cuadra contra el **efectivo esperado**; los demás
  métodos sirven para conciliar tarjeta y transferencia.

> **Nota de alcance (Fase 0).** Si usa **Devolver abono** en efectivo desde el POS, esa salida de
> efectivo **no** está incluida en el esperado de la Fase 0 y producirá una diferencia. Regístrela
> en la observación del cierre y avise al supervisor; los movimientos de caja de la Fase 1 la
> incorporarán al arqueo.

**Ejemplo**

- Saldo inicial: Bs 100,00.
- Ventas del turno: Bs 200,00 cobrados Bs 150,00 en efectivo y Bs 50,00 con tarjeta.
- **Ventas totales** = Bs 200,00.
- **Efectivo esperado** = 100,00 + 150,00 = **Bs 250,00** (no suma los Bs 50,00 de tarjeta).
- Si contó Bs 248,00: **diferencia** = 248,00 − 250,00 = **−Bs 2,00** (faltante).
- **Desglose**: efectivo Bs 150,00; tarjeta Bs 50,00.

### 7.5 Reimpresión

- **Corte X:** se puede volver a generar mientras la sesión siga abierta (mismo PDF).
- **Cierre Z:** se puede volver a generar desde el detalle de la sesión cerrada con **Imprimir
  cierre**.
- En Fase 0 la reimpresión es volver a abrir el PDF; **no** hay sello de reimpresión ni traza de
  reimpresión. Esa trazabilidad se incorpora en la Fase 1.

---

## 8. Ventas menores (Art. 16 de la Ley 843)

El régimen de **ventas menores** permite que las ventas por debajo de un umbral no exijan una nota
fiscal individual, pero sí un **registro diario** y **una factura consolidada** por el total del
día. Es opcional y se configura por empresa.

### 8.1 Configuración

1. Vaya a `Administración → Configuración → Parametrización`.
2. En la sección **POS — Ventas menores (Bolivia)**:
   - active **Consolidar ventas menores**;
   - fije el **Umbral de venta menor** (monto en moneda base; por defecto **5,00**; la norma
     permite actualizarlo por decreto);
   - elija el **Cliente genérico (consumidor final)**: es el cliente al que se emite la factura
     consolidada y el que el POS preselecciona como consumidor final.
3. Guarde los cambios.
4. Si el interruptor está apagado, no se marcan ventas menores ni se consolida; las ventas al
   cliente genérico se emiten como factura normal con la serie legal.

> El campo **Cliente genérico (consumidor final)** aparece con el bloque de ventas menores; si no
> lo ve, active primero **Consolidar ventas menores**. Debe ser un cliente **activo** de tipo
> cliente.

### 8.2 Cómo funciona

- Una venta al **cliente genérico** cuyo total sea **inferior al umbral** se marca internamente
  como **venta menor** (`isMinorSale`): recibe una numeración de control **POS-…** mientras no se
  consolida; **no** consume la serie legal de facturación.
- La venta menor **sí registra** stock (si es directa), impuestos, pago y asiento: el régimen no
  exime de registrar la operación, solo de emitir una nota fiscal individual.
- Al cierre de la sesión, el modal **Cerrar caja** muestra el bloque **Ventas menores del día**:
  - número de ventas, total en Bs e IVA;
  - ventas **pendientes de consolidar** y su total, con el botón **Consolidar**;
  - facturas consolidadas ya generadas: «✔ Consolidada en **POS-…** (N ventas · Bs …)».
- **Consolidar** genera **una factura consolidada** del día con todas las ventas menores
  pendientes. Esa factura es **documental**:
  - no tiene líneas ni movimiento de stock propios;
  - no tiene pagos ni asiento contable propios (cada venta menor ya los registró);
  - su total y su IVA son la **suma exacta** de las ventas menores, no un recálculo;
  - no cambia los ingresos del período ni el IVA del Formulario 200;
  - se excluye del arqueo y de los conteos (el efectivo ya entró con cada venta menor).
- La consolidada se numera con las series del módulo y queda visible en **Ventas → Facturas de
  Venta** con la marca **Consolidada (N)**.

### 8.3 Errores típicos

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| «La consolidación de ventas menores está desactivada…» | El interruptor está apagado. | Actívelo en Parametrización. |
| «Configure el cliente genérico de ventas menores…» | No hay cliente genérico configurado. | Elija un cliente activo en el campo **Cliente genérico**. |
| «No hay ventas menores pendientes de consolidar en esta sesión» | Ya se consolidaron o no hubo ventas menores. | No haga nada; o cierre la caja si ya está todo consolidado. |
| Una venta al cliente genérico no se marca como menor | El total no está por debajo del umbral, el régimen está apagado o el cliente no es el genérico. | Revisar umbral, interruptor y cliente. |

---

## 9. Roles: CAJERO, POS_SUPERVISOR y administrador

| Rol | Qué puede hacer | Qué NO puede hacer |
|---|---|---|
| **`CAJERO`** (nuevo en Fase 0) | Operar el POS: vender, abrir/cerrar caja, consultar y cargar pedidos, ver/imprimir facturas y tickets, Corte X/Cierre Z, ver sus sesiones; devolver el abono del cliente. | En el POS: autorizar anulaciones o notas de crédito y operaciones de supervisor; el rol no concede `pos:supervisor`, `pos:cancel`, `sale-invoices:cancel` ni `sales-credit-notes:create`. Tampoco administra terminales/configuración. |
| **`POS_SUPERVISOR`** (existente) | Autorizar operaciones sensibles del POS: **anular facturas**, **notas de crédito**, devoluciones sin documento de origen (anclas manual/garantía); autoriza con **sus propias credenciales** en el modal. | No sustituye al administrador para configuración; para operar el POS completo (abrir/cerrar caja) necesita además `CAJERO` o el permiso `pos:edit`. |
| **`ADMIN`** | Todo el sistema (`*:*`), incluida la configuración y la autorización. | — |

**Cómo se asignan**

1. **Roles:** `Administración → Acceso → Roles`. Asigne el rol `CAJERO` a los usuarios de caja; el
   `POS_SUPERVISOR` a los responsables de autorizar. Un usuario puede tener varios roles.
2. **Terminales:** en la ficha del usuario, en **TERMINALES POS ASIGNADAS**, marque las terminales
   que podrá usar y, si quiere, la **Terminal POS por defecto**.
3. **Sucursal y almacén:** asigne **Sucursal por defecto** y **Almacén por defecto** (de esa
   sucursal) al usuario; el almacén debe pertenecer a la sucursal del terminal.
4. Si concede permisos a un rol existente, el usuario debe **cerrar sesión y volver a entrar** para
   refrescarlos.

> **Límite declarado del RBAC actual (Fase 0).** Los permisos efectivos son la **unión** del rol
> base legacy (`User.role`: `ADMIN` o `USER`) y los roles de acceso. El default de `USER` conserva
> permisos como `sale-invoices:cancel`, `sales-credit-notes:create`, `pos:delete` e
> `incoming-payments:create`; asignar `CAJERO` **no los quita**. En el POS, anular y emitir NC
> exigen credenciales de un supervisor con `pos:supervisor` (que `CAJERO` no tiene), así que el
> mostrador queda cubierto; para una separación estricta **fuera del POS** hay que revisar la
> matriz/rol base (decisión de seguridad aparte). Ver capítulo 05.

**Cómo autoriza un supervisor**

- Al intentar anular o emitir una NC, el POS abre un modal que pide **usuario y contraseña** de un
  supervisor (no las del cajero). El sistema valida en el backend que el usuario esté activo y
  tenga el permiso requerido (`pos:supervisor` y, para anular/NC, los permisos del documento).
- El documento queda atribuido al supervisor que autorizó y al cajero que operó; el motivo de la
  anulación queda guardado.
- Si el supervisor no tiene el permiso, el sistema responde «El usuario no tiene permisos de
  supervisor de caja» o el mensaje específico de la operación (por ejemplo «El supervisor no tiene
  permiso para generar notas de crédito»).
- **Recomendación:** no asigne el rol de supervisor a todos los cajeros; separe quien opera y
  quien autoriza, y no comparta contraseñas.

---

## 10. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| «No tiene una terminal POS asignada» | El usuario no tiene terminal asignada. | Asigne una terminal en la ficha del usuario. |
| «No tiene permiso para usar esta terminal POS» / «…para vender en esta terminal POS» | El usuario no está asignado a esa terminal. | Asígnelo en **TERMINALES POS ASIGNADAS**. |
| «El terminal ya tiene una sesión abierta» | La terminal ya tiene caja abierta (por usted u otro turno). | Use la sesión abierta o ciérrela antes de abrir otra. |
| «Debe abrir una sesión de caja antes de vender» | No hay caja abierta en la terminal. | Abra caja (§3). |
| «La sesión de caja está cerrada. Abra una nueva sesión antes de vender.» | La sesión se cerró (o la cerró otro). | Abra una nueva sesión. |
| «La sesión ya está cerrada» | Intento de cierre doble. | Refresque; la sesión ya está cerrada y el arqueo no se modifica. |
| «La sesión de caja (ID …) no existe» | Sesión borrada/ajena o terminal equivocada. | Recargue la terminal y verifique la sesión activa. |
| «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar» / popup «Tipo de cambio del día requerido» | Falta la tasa del día de la moneda secundaria. | Cárguela en **Tesorería → Tipos de Cambio** y reintente; el popup ofrece el acceso directo. |
| «La venta POS requiere un almacén (warehouseId)» | El usuario no tiene almacén por defecto. | Asigne **Almacén por defecto** en la ficha del usuario (de la sucursal del terminal). |
| «El almacén no pertenece a la sucursal del documento» | El almacén por defecto es de otra sucursal. | Corrija el almacén del usuario o la sucursal del terminal. |
| No deja vender: stock insuficiente | El artículo no tiene stock disponible en el almacén para la cantidad/UoM pedida. | Verifique stock/almacén (cap. 08); use la cantidad disponible o **factura con entrega pendiente** si el stock llegará con la entrega (y coordine la entrega). |
| «El pago (Bs …) es insuficiente para el total de la venta (Bs …)» | Suma de pagos menor que el total. | Agregue un medio de pago o suba el monto. |
| «El pago (Bs …) excede el total de la venta (Bs …)…» | Escribió de más en **Monto**. | Escriba en **Monto** lo que cubre la venta y en **Recibido** lo que entregó el cliente; el cambio se calcula solo. |
| «La factura ya está anulada» / no deja anular | La factura ya fue anulada o no cumple la regla de plazo/cobros. | No la use; revise el estado en **Ventas → Facturas**; si corresponde, emita NC con supervisor. |
| «El pedido … ya está facturado (…). No se puede facturar dos veces.» | El pedido tiene factura activa o ya fue facturado. | Use la factura existente; no cargue el pedido de nuevo. |
| «El usuario no tiene permisos de supervisor de caja» / «Credenciales del supervisor inválidas» | El usuario/contraseña no existe, no está activo o no tiene rol/permiso de supervisor. | Escriba las credenciales de un `POS_SUPERVISOR` o administrador activo; si no hay, asigne el rol. |
| «El supervisor no tiene permiso para cancelar facturas» / «…para generar notas de crédito» | El supervisor existe pero no tiene el permiso del documento. | Asigne el permiso/rol correspondiente o llame a un administrador. |
| «No tiene permiso para cancelar facturas» al anular con cobros aplicados | La factura tiene pagos aplicados; la anulación no procede. | Corresponde NC (o revertir el cobro primero, con permiso). |
| El PDF/ticket no abre | El navegador bloquea ventanas emergentes. | Permita ventanas emergentes para el dominio del ERP y repita **Imprimir ticket** / **Corte X** / **Imprimir cierre**. |
| El botón **Corte X** no aparece | No hay caja abierta en la terminal seleccionada. | Abra caja; el Corte X solo aplica con sesión abierta. |
| «No hay ventas menores pendientes de consolidar…» / la consolidación falla | Régimen apagado, cliente genérico sin configurar o nada pendiente. | Revise §8.1; si ya consolidó, no hay nada más que hacer. |
| La diferencia de caja no cuadra tras **Devolver abono** en efectivo | En Fase 0 la devolución de abono en efectivo no está incluida en el esperado. | Informe al supervisor y documente la diferencia; se corrige con los movimientos de caja de la Fase 1. |
| No aparece el cliente genérico/consumidor final | El campo **Cliente genérico** no está configurado o el régimen no está activo. | Configúrelo en Parametrización (§8.1); verifique que sea un cliente activo. |

---

## 11. Checklist de cierre de caja

1. **Revise las ventas del turno** en la sesión (y las anulaciones/NC del turno, si las hubo).
2. **Ventas menores:** si usa el régimen, abra **Cerrar caja**, revise **Ventas menores del día**
   y pulse **Consolidar** si hay pendientes; confirme que no queden ventas menores sin consolidar.
3. **Cuente el efectivo físico** del cajón (billetes y monedas) y tenga el importe a mano.
4. Abra **Sesiones POS**, localice la sesión abierta de su terminal y pulse **Cerrar caja**.
5. Escriba el **saldo final contado**. Revise el **esperado** y la **vista previa de la
   diferencia** antes de confirmar.
6. Si la diferencia **no es cero**, identifique la causa antes de cerrar: vuelto mal dado,
   devolución de abono en efectivo, cobro no registrado, conteo. Anote la explicación para el
   supervisor.
7. Confirme **Cerrar caja**. El sistema recalcula y persiste el arqueo; se abre el **detalle** de
   la sesión cerrada.
8. Pulse **Imprimir cierre** (genera el Z) y guarde/archive el PDF del turno.
9. Verifique en el detalle: **ventas totales**, **efectivo esperado**, **contado**, **diferencia**
   y **desglose por método**.
10. Compruebe que la sesión figura como **Cerrada** en el listado y que no queda ninguna sesión
    abierta en la terminal. Para el siguiente turno, abra una **nueva** sesión con su saldo
    inicial.
11. Si hay diferencia o alguna operación fuera de lo normal, entréguela al supervisor con el PDF
    del Z y la observación escrita. (En Fase 0 no hay movimientos de caja ni arqueo ciego; esos
    controles llegan con la Fase 1.)

---

## 12. Lo que todavía no está (Fase 1 y Fase 2)

Para evitar expectativas equivocadas, esto **no** está disponible en la Fase 0:

| Capacidad | Fase prevista |
|---|---|
| Movimientos de caja (ingreso, egreso, retiro, entrega de turno) y su efecto en el arqueo | Fase 1 · incremento 1 |
| Arqueo ciego configurable y su redacción en pantalla/API/PDF | Fase 1 · incremento 1 |
| Reporte de caja por cajero/método/producto con filtros y exportación | Fase 1 · incremento 1 (base) / 4 (completo) |
| Devoluciones y cambios **parciales** desde el POS; reembolso efectivo/tarjeta/abono | Fase 1 · incremento 2 |
| Nota de crédito **parcial** desde el POS | Fase 1 · incremento 2 |
| Crédito/fiado y pago parcial con cupo del socio y CxC | Fase 1 · incremento 3 |
| Método de pago **QR** (registro con cuenta/referencia; sin banco) | Fase 1 · incremento 3 |
| Alta rápida de cliente desde el POS | Fase 1 · incremento 3 |
| Tope de descuento por cajero y precio manual autorizado por supervisor | Fase 1 · incremento 3 |
| Terminal con almacén/serie/formato de impresión por terminal | Fase 1 · incremento 4 |
| Reimpresión con sello/traza | Fase 1 |
| Offline | Fase 2 |
| ESC/POS + cajón; venta en espera; lealtad/cupones/regalos; multi-moneda; QR bancario; e-facturación; verticales (restaurante/mesas, delivery) | Fase 2 / fuera de v1 |

**Lo que sí existe hoy además de lo descrito:** el POS permite **devolver el abono** del cliente
(con destino caja/banco) y **anular/NC completa con supervisor** según las reglas de §6. La
devolución de abono en efectivo no se refleja en el esperado de Fase 0 (ver §7.4).

> El detalle de la Fase 1 y de la Fase 2 está en
> [`docs/plans/plan-pos-estandar.md`](../plans/plan-pos-estandar.md). La Fase 1 **no** debe
> anunciarse como disponible hasta que su lote cierre y actualice este capítulo.

---

## 13. Para seguir

- **Guía rápida del cajero:** [`docs/guides/guia-cajero-pos.md`](../guides/guia-cajero-pos.md).
- **Ventas (facturas, FRV, anulación, NC, devoluciones, cobros):** [capítulo 06](06-ventas.md).
- **Tesorería (cobros, pagos, bancos, tasa del día):** [capítulo 10](10-tesoreria.md).
- **Usuarios, roles y permisos:** [capítulo 05](05-usuarios-roles-permisos.md).
- **Plan del POS genérico estándar (Fase 0/1/2):** [`plan-pos-estandar.md`](../plans/plan-pos-estandar.md).

---

[← Anterior: 12 · Administración](12-administracion.md) · [Volver al índice del manual](README.md)
