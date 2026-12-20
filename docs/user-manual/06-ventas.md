# 06 · Ventas: de la cotización al cobro

> **Tomo 2 — Operación y reportes.** Este capítulo describe el ciclo comercial completo en el ERP:
> cotización, pedido, entrega, factura de reserva, factura de venta, notas de crédito y débito,
> devoluciones, anulación, cobros y anticipos.
>
> Pantallas verificadas contra el entorno de UAT con la empresa **Comercial UAT2 S.R.L.**
> (tenant `default`), sucursal **SUC-01 Casa Matriz**, usuario administrador. Las capturas son reales
> (1440 × 900). Los documentos de ejemplo son **COT-3, PED-1, DEL-1, FRV-1, FVE-1, FVE-5, NCR-1,
> DEV-1, RCB-3 y ANV-1**. (**FVE-1** es un documento legado de UAT2, creado por el flujo retirado
> «factura final desde la FRV»; ver §7.1.)

---

## 1. Antes de empezar

### 1.1 Permisos necesarios

Cada pantalla del módulo **Ventas** exige un permiso `módulo:acción`. Un usuario con rol `ADMIN`
tiene el comodín `*:*` y ve todo; un usuario `USER` recibe los permisos que se le concedan en
**Administración → Roles** (ver capítulo 05).

| Pantalla | Permiso del módulo | Acciones típicas |
|----------|--------------------|------------------|
| Cotizaciones | `sales-quotations` | `view`, `create`, `edit`, `confirm`, `cancel`, `close` |
| Pedidos | `sales-orders` | `view`, `create`, `edit`, `confirm`, `cancel`, `close` |
| Entregas | `delivery-orders` | `view`, `create`, `edit`, `confirm`, `cancel`, `close` |
| Facturas de venta | `sale-invoices` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Facturas de reserva | `sale-reserve-invoices` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Devoluciones | `sales-returns` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Notas de crédito | `sales-credit-notes` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Notas de débito | `sales-debit-notes`* | `view`, `create`, `edit`, `confirm`, `cancel` |
| Cobros (Pagos recibidos) | `incoming-payments` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Cancelaciones (facturas anuladas) | `document-cancellations` | `view` |

\* El módulo `sales-debit-notes` **no** viene en la configuración por defecto del rol `USER`: si su
> rol no lo tiene, la opción **Notas Débito** no aparece. Pida que se lo concedan en la matriz de
> **Roles**.

> **Nota.** Si no tiene el permiso, la opción puede no aparecer en el menú y, si entra por URL, el
> sistema muestra un aviso de permisos. No es un error del documento: pida el permiso a su
> administrador.

### 1.2 Condiciones que deben existir antes de facturar

1. **Sucursal del usuario.** Todo documento se registra en la sucursal del usuario (`SUC-01` en UAT2).
   El formulario la exige con `*`; no se puede guardar sin sucursal.
2. **Serie de numeración.** El formulario propone la serie que corresponde al tipo de documento y al
   período (por ejemplo `COT-2026`, `PED-2026`, `DEL-2026`, `FV-2026`). Si no hay serie, el documento
   no se puede guardar.
3. **Tipo de cambio del día.** Si la empresa opera con moneda secundaria (UAT2 usa **USD**), el sistema
   exige la tasa **USD → BOB de hoy** antes de dejar operar. Si falta, al iniciar sesión el sistema
   redirige a **Tesorería → Tipos de Cambio** con el aviso «Debes configurar el tipo de cambio USD →
   BOB para hoy antes de operar». Cargue la tasa y vuelva a intentar (ver capítulo 10).
4. **Cliente y artículos activos.** El cliente debe existir en **Datos Maestros → Partners** y los
   artículos en **Inventario → Artículos**. Un servicio se carga con un artículo de tipo servicio o
   como línea de cuenta contable.

### 1.3 Cómo se navega el módulo

![Navegación del módulo Ventas](img/06-navegacion-ventas.png)

En la barra lateral, **Ventas → Documentos** agrupa las cotizaciones, pedidos, entregas, facturas,
facturas de reserva, devoluciones y notas. **Ventas → Punto de venta** contiene el POS, las
terminales y las sesiones de caja (capítulo 13); **Ventas → Comisiones** contiene las comisiones.

---

## 2. El ciclo completo de venta

| Paso | Documento | Para qué sirve | ¿Mueve stock? | ¿Genera asiento? | Estado final típico |
|------|-----------|----------------|---------------|------------------|---------------------|
| 1 | **Cotización** (COT) | Presupuesto al cliente; no compromete stock ni contabilidad. | No | No | Abierta → Cerrada |
| 2 | **Pedido** (PED) | Compromiso de venta; permite entregar y facturar. | No | No | Abierto → Cerrado |
| 3 | **Entrega** (DEL) | Salida física de la mercadería. | **Sí** (descuenta) | Sí | Cerrada |
| 4 | **F. Reserva de Venta** (FRV) | Factura del circuito **con entrega** (y anticipada si se emite antes de la entrega): reconoce CxC/ingreso/IVA/IT **sin mover stock**. En el circuito con entrega **es la factura final**: no hay una FVE posterior. | No | Sí | Abierta/Cerrada |
| 5 | **Factura de Venta** (FV) | Factura de la venta **directa o sin entrega** (desde cotización, pedido sin entrega o manual): mueve stock y contabiliza. | **Sí** (descarga) | Sí | Abierta → Cerrada/Cancelada |
| 6 | **Cobro / Anticipo** (RCB) | Registra el dinero recibido y lo aplica a facturas. | No | Sí | Posteado |
| 7 | **Nota de Crédito / Débito / Devolución** | Corrige importes o devuelve mercadería. | NC/ND según origen; devolución **sí** | Sí | Cerrada |
| 8 | **Anulación** (ANV) | Deja sin efecto una factura **dentro del plazo**; es un documento propio. | Revierte | Revierte | Cancelada |

> **Regla de oro.** El orden natural es **cotización → pedido → entrega → factura**. Con **entrega**,
> la factura es la **FRV** (y la cadena termina ahí: no se emite una FVE posterior); **sin entrega**,
> la **FV** es directa (desde cotización, pedido sin entrega o manual) y mueve el stock. Puede saltarse
> pasos (facturar directo, entregar sin pedido) pero no se puede facturar más cantidad que la
> entregada/pedida, ni anular una factura ya cobrada. El sistema lo impide con mensajes concretos
> (ver §12).
>
> **Pedidos y cotizaciones creados en el POS (Incremento 2.2 de Fase 2).** El POS puede crear un
> **pedido** o una **cotización** (modos **«Pedido»** y **«Cotización»**) y esos documentos
> aparecen en **Ventas → Documentos** como cualquier otro: son los mismos `SalesOrder` y
> `SalesQuotation`, con su **numeración** (`SALES_ORDER` / `SALES_QUOTATION`), sucursal, líneas y
> reglas. Guardan su **origen POS** en columnas del documento (`posSessionId`/`posTerminalId`):
> **Ventas las devuelve en la lectura** (campos de solo lectura; **no** se pueden fijar desde el
> alta de Ventas) y **la pantalla de Ventas no muestra una columna ni una etiqueta de origen**;
> `createdById` = cajero. Su
> creación **no mueve stock físico ni genera asiento** (igual que en Ventas: el **pedido**
> compromete existencia, `stockCommitted`; la cotización mantiene `stockQuoted`). El cajero los
> lista, imprime y convierte desde el POS sin ganar permisos de Ventas (el listado, la impresión y
> la conversión a pedido van por `/pos`; la carga del pedido al carrito usa `GET /sales-orders/:id`,
> que exige `sales-orders:view`, y el `CAJERO` ya lo trae); en **Ventas** siguen las reglas y
> permisos de siempre (§1.1). La
> conversión del POS es **cotización → pedido → factura**: la cotización a pedido reutiliza el
> mismo motor que **Copiar a → Pedido de venta**, y la factura nace al cargar el pedido al carrito
> y cobrarlo (camino único `POST /pos`), enlazada por `orderId`/`orderItemId`; el pedido no genera
> un segundo asiento. Detalle en [cap. 13 §5.11](13-pos.md#511-pedidos-y-cotizaciones-desde-el-pos).

---

## 3. Cotizaciones

### 3.1 Crear una cotización

1. Abra **Ventas → Documentos → Cotizaciones**. La lista muestra las cotizaciones con **Número,
   Sucursal, Cliente, Fecha, Estado, Moneda, Total** y **Dto. Cabecera**.
2. Pulse **+ Nueva Cotización**.
3. Complete la **Cabecera**:
   - **Serie de numeración** (se propone la del período). El texto «Serie a usar…» confirma cuál se
     aplicará y que el correlativo se asigna al guardar.
   - **Cliente** (obligatorio), **Sucursal** (obligatoria), **Almacén** (opcional, se usa al convertir
     a entrega).
   - **Fecha del documento** y **F. Contab.** (fecha contable; define el período del asiento).
   - **Válida hasta** (vigencia de la oferta).
   - **Moneda** y **Tipo de cambio (1 USD → BOB)**. Si elige USD, la tasa se toma del día del
     documento; puede ajustarla solo si su rol lo permite.
   - **Vendedor**, **Nº Referencia**, **Referencia del cliente** y **Notas**.
   - **Descuento %** o **Descuento monto** de cabecera (ver §10). El descuento de cabecera se
     distribuye en las líneas y queda identificado en la lista con la columna **DTO. CABECERA**.
4. En la pestaña **Detalle**, agregue las líneas con **Agregar línea**: artículo o cuenta contable,
   cantidad, precio, **Dto. %** / **Dto. monto** por línea, unidad de medida, almacén y, si aplica,
   proyecto/dimensiones y campos personalizados. Puede cambiar a **Cuenta contable** en una línea de
   servicio con el conmutador de tipo de línea.
5. Revise el pie: **Subtotal (sin IVA)**, **IVA**, **Total**. Guarde con **Crear Cotización**.

![Lista de cotizaciones](img/06-cotizaciones-lista.png)

![Cabecera de una cotización guardada](img/06-cotizacion-detalle.png)

### 3.2 Consultar, copiar y cerrar

- La lista permite filtrar por **estado** (Todas/Abiertas/Cerradas/Canceladas), **sucursal** y
  **descuento** (con descuento de cabecera / solo de línea), y buscar por número o cliente.
- Una cotización **guardada y abierta** muestra el botón **Copiar a** en el pie, con los destinos:
  **Pedido de venta**, **Entrega**, **Factura de Reserva** y **Factura de Venta directa**. El sistema
  crea el documento destino con la cabecera y las líneas de la cotización.
- **Cerrar cotización** (menú de la fila o barra de acciones) la deja cerrada sin generar documentos;
  úselo cuando el cliente no compra.
- **Cancelar** deja la cotización anulada; no se puede cancelar si ya generó documentos activos.

![Líneas de la cotización](img/06-cotizacion-lineas.png)

> **Resultado esperado.** La cotización queda **Abierta** con su número correlativo, visible en la
> lista. No afecta stock, cuentas por cobrar ni contabilidad.
>
> **Cotizaciones creadas en el POS (Incremento 2.2).** Una cotización tomada en el mostrador
> (modo **«Cotización»**) se ve en esta lista con su **numeración** (`COT-…`), cliente, fecha,
> estado y total, igual que cualquier cotización; su **origen POS** queda en las columnas
> `posSessionId`/`posTerminalId` (Ventas las devuelve en la lectura como campos de solo lectura;
> no se fijan desde el alta de Ventas) y `createdById` = cajero; la pantalla no muestra una
> columna ni una etiqueta de origen. La **válida hasta** se captura en el POS (opcional) y
> la lista del POS la muestra como **«Vence: dd/mm/aaaa»** o **«Vencida»**; es informativa y **no
> bloquea** la conversión (el motor re-precio como con cualquier cotización vencida). Actualiza
> `stockQuoted` como las demás cotizaciones y su creación **no genera asiento ni factura**. El
> cajero la convierte en pedido o en venta desde **«Pedidos y cotizaciones»** del POS (sin ganar
> permisos de Ventas; la carga del pedido al carrito usa `sales-orders:view`, que el `CAJERO` ya
> trae); desde aquí aplican las mismas reglas de **Copiar a**, **Cerrar** y **Cancelar** (una
> cotización convertida o cerrada ya no se reconvierte, salvo que el pedido que la consumió se
> cancele).

---

## 4. Pedidos de venta

### 4.1 Crear un pedido

Se crea de dos formas:

- **Desde una cotización:** abra la cotización y use **Copiar a → Pedido de venta**. El pedido hereda
  cliente, moneda, líneas y descuentos.
- **Manual:** **Ventas → Documentos → Pedidos → + Nuevo Pedido**. Complete cabecera y líneas igual
  que en la cotización. Si el pedido no tiene cotización de origen, el campo **Cotización** queda
  vacío.

### 4.2 Consultar el avance del pedido

La lista de pedidos muestra dos columnas de progreso: **PROGRESO → Entrega** (icono de camión) y
**PROGRESO → Factura** (icono de comprobante), con los valores **Pendiente**, **Parcial** (
«Parcial») o **Completa** (✓). El detalle del pedido muestra, además, **Entregas registradas**,
**Facturas emitidas**, **Costo total**, **Peso total** y **Margen bruto**.

> **Los estados son derivados**: no se editan a mano. Cambian cuando se confirman entregas y facturas
> contra el pedido. Por eso un pedido con entrega parcial aparece como **Parcial** y sigue admitiendo
> el resto.

![Lista de pedidos con progreso](img/06-pedidos-lista.png)

![Detalle del pedido](img/06-pedido-detalle.png)

![Pestaña Detalle del pedido](img/06-pedido-lineas.png)

### 4.3 Estados y acciones del pedido

| Estado | Qué significa | Acciones disponibles |
|--------|---------------|---------------------|
| **Abierto** | Acepta entregas y facturas; se puede editar. | Editar, Copiar a (Entrega / Factura Cliente), Cerrar pedido, Cancelar |
| **Cerrado** | El pedido se dio por terminado; no se modifica. | Solo consulta |
| **Cancelado** | Anulado sin efectos. | Solo consulta |

- **Cerrar pedido** deja de aceptar entregas/facturas sin cancelarlo. Úselo para pedidos que no se
  van a completar.
- **Cancelar pedido** solo está disponible si **no tiene entregas ni facturas activas**. Si ya tiene
  una entrega, la pantalla avisa: «Este pedido tiene 1 entrega(s) activa(s). No se puede modificar ni
  cancelar — pero sí cerrar manualmente».
- **Copiar a → Entrega** genera una entrega con lo pendiente. **Copiar a → Factura Cliente** genera
  la **factura directa** (FV, mueve stock) cuando el pedido no tiene entrega; si ya tiene una entrega
  viva, la factura que corresponde es la **F. Reserva** (FRV) y la factura directa queda deshabilitada.

![Trazabilidad del pedido](img/06-pedido-trazabilidad.png)

El botón **Ver Mapa** (o el icono de ruta en la lista) abre el **mapa de trazabilidad**: muestra la
cadena completa entre cotización, pedido, entregas y facturas. Es la forma más rápida de responder
«¿qué pasó con este pedido?».

> **Pedidos creados en el POS (Incremento 2.2).** Un pedido tomado en el mostrador (modo
> **«Pedido»**) aparece en **Ventas → Documentos → Pedidos** con su **numeración** (`PED-…`),
> cliente, fecha, estado y progreso **Entrega**/**Factura**, igual que cualquier pedido; su
> **origen POS** queda en las columnas `posSessionId`/`posTerminalId` (Ventas las devuelve en la
> lectura como campos de solo lectura; no se fijan desde el alta de Ventas) y `createdById` =
> cajero; la pantalla no muestra una columna ni una etiqueta de origen. Su creación **no mueve stock físico ni genera
> asiento** (como cualquier pedido; el pedido abierto **compromete** existencia, `stockCommitted`,
> y la libera al entregarlo o facturarlo como venta directa y al cerrarlo o cancelarlo; en una
> FRV sigue comprometida hasta la entrega). Se factura desde el POS:
> **«Pedidos y cotizaciones» → «Convertir a venta»** carga el pedido al carrito (cantidades
> pendientes) y el cobro emite la factura por el camino único `POST /pos`, enlazada por
> **`orderId`/`orderItemId`**; la factura mueve stock y asiento **una sola vez** y el pedido
> actualiza su progreso. Si no se factura desde el POS, el pedido se puede facturar o entregar
> desde aquí con **Copiar a** (§5 y §7) según sus reglas. El pedido se edita, cierra o cancela
> por las reglas del documento (no se cancela con entregas o facturas activas); **no se edita
> desde el POS**. Si el pedido se **cancela**, la **cotización** de la que nació se **reabre**
> (vuelve a **Abierta**, recupera su `stockQuoted`) y se puede volver a convertir; es la regla del
> motor de Ventas.

---

## 5. Entregas

### 5.1 Crear una entrega

- Desde el pedido: **Copiar a → Entrega**.
- Desde la lista de entregas: **+ Nueva Entrega**, eligiendo el pedido de origen.
- **Consolidar** (en la lista de pedidos) permite seleccionar **dos o más pedidos del mismo
  cliente** y generar **una sola entrega** con todos.

La entrega descuenta stock del almacén y genera el asiento de costo de ventas/inventario. Al
confirmarla o cerrarla queda **Cerrada** y no se puede editar. Con la entrega cerrada, desde la lista
(icono de factura) o desde el formulario puede usar **Generar Factura** para emitir la **factura de la
entrega**, que es una **F. Reserva de Venta (FRV)**: **simple** (solo esa entrega) o **consolidada**
(varias entregas del mismo cliente). La FRV es la factura final del circuito con entrega y no mueve
stock (ya lo hizo la entrega).

La lista de entregas muestra **Código, Sucursal, Pedido, Cliente, Fecha, Estado, Facturación,
Moneda, Total, Costo total**. La columna **FACTURACIÓN** indica si la entrega ya fue facturada
(**Facturado**) y la columna **ESTADO** alerta la devolución parcial («Parcial devuelto»).

![Lista de entregas](img/06-entregas-lista.png)

### 5.2 Asignar lote y serie en la entrega

Los artículos con **lote** o **serie** (configurado en la ficha del artículo, campo *Valoración por
lote/serie*) exigen asignar el lote o el número de serie al mover stock. En la entrega:

1. Abra la pestaña **Detalle**. En la línea del artículo aparece el botón de asignación.
2. Pulse **Asignar lotes/series**. Se abre el modal con la cantidad total de la línea y una fila por
   lote o serie.
3. Elija el **lote** (se muestran los disponibles, con vencimiento) o el **número de serie** y la
   cantidad. Repita hasta cubrir la cantidad total.
4. **Guardar asignación**. La línea queda con su asignación y el documento puede confirmarse.

![Líneas con chip de lote y serie](img/06-entrega-lineas-lote-serie.png)

### 5.3 Consultar la asignación después (solo lectura)

Una vez creado el documento, la asignación **no desaparece**: cada línea con lote/serie muestra un
**chip** con el código («Lote: LOTE-UAT2-001», «Serie: SER-UAT2-0001») y el botón **Ver asignación
(solo lectura)**.

1. Abra el documento (entrega, factura, recepción, etc.) en modo consulta. Si está editando, use
   **Volver** o abra el documento desde la lista con el icono del ojo (Ver).
2. Vaya a **Detalle**. Cada línea con tracking muestra su chip.
3. Pulse **Ver asignación (solo lectura)**. El diálogo **Asignación de Lotes y Series** muestra, por
   artículo: cantidad total, almacén, progreso **Asignado: 2 / 2 · Completo**, y la tabla **Lote/Serie,
   Cantidad y Estado** (vencimiento para lote; *Disponible* para serie).
4. Cierre con **Cerrar**. El diálogo no permite modificar nada.

![Diálogo de asignación en solo lectura](img/06-asignacion-lote-serie.png)

> **Artículos sin tracking** muestran la leyenda «Este artículo no requiere asignación de lote o
> serie» dentro del mismo diálogo. Es informativo.

### 5.4 Devolución desde la entrega

La devolución de mercadería **nace de la entrega**: abra la entrega cerrada y use **Copiar a →
Devolución**. El sistema crea la devolución de venta con las líneas y cantidades de la entrega. Ver
§7.3.

---

## 6. Factura de Reserva de Venta (FRV)

La FRV registra la parte financiera y fiscal **sin mover stock**. Se usa como **factura anticipada**
(cuando el cliente paga antes de que se despache la mercadería) o como **factura final** del circuito
**con entrega** (se emite desde la entrega y es la factura de la operación: no hay una FVE posterior).

- Se crea desde una **cotización**, un **pedido** o una **entrega** (menú **Copiar a**), o desde
  **Ventas → Documentos → F. Reserva Venta → + Nueva F. Reserva**.
- La lista muestra **Código, Sucursal, Origen, Cliente, Fecha, Moneda, Total, Pagado, Saldo**.
- Su detalle se comporta como una factura: muestra la cadena de origen (**Entrega DEL-1 → Factura
  Reserva FRV-1**), el banner «Esta factura está cerrada y no puede modificarse», los totales y el
  menú **Copiar a** con **Pago**, **Nota de Crédito** (deshabilitada con su motivo) y **Nota de
  Débito**.
- Desde la FRV se registra el **pago** y las **notas**. La mercadería sale con la **entrega**, que es
  la que mueve stock; la FRV es la factura de esa entrega y **no se convierte** en otra factura.

![Detalle de una FRV](img/06-frv-detalle.png)

---

## 7. Facturas de venta

### 7.1 Formas de crear una factura

| Origen | Cómo | Efecto |
|--------|------|--------|
| **Desde una entrega** | Entrega → **Generar Factura** (acción de la lista o botón del formulario; permite factura simple o consolidada) | Emite la **FRV** (F. Reserva): es la factura final del circuito con entrega; reconoce CxC/ingreso/IVA/IT y **no mueve stock** (ya lo hizo la entrega); hereda las líneas entregadas |
| **Desde un pedido** | Pedido → **Copiar a → Factura Cliente** | Emite una **FV** directa (mueve stock por lo pendiente). Solo si el pedido no tiene entrega; con entrega viva, la factura es la FRV |
| **Desde una cotización** | Cotización → **Copiar a → Factura de Venta directa** | Emite una **FV** directa (sin entrega): mueve stock |
| **Manual** | **Ventas → Facturas de Venta → + Nueva Factura** | Mueve stock al confirmar; sin documento de origen |

> **F. Reserva vs. FV: cuál es la factura.** En el circuito **con entrega**, la factura es la
> **F. Reserva de Venta (FRV)**: se emite desde la entrega (acción **Generar Factura**) y **es la
> factura final** —no se emite una FVE posterior—; registra la parte financiera/fiscal sin mover stock.
> La **FV** es la factura de la venta **directa o sin entrega** (desde cotización, pedido sin entrega
> o manual): mueve stock y contabiliza. La FRV no se «convierte» desde su barra de acciones: su menú
> **Copiar a** ofrece Entrega (si queda pendiente), Pago, Nota de Crédito y Nota de Débito.
>
> **Legado.** Los documentos de UAT2 que nacieron del flujo retirado «factura final desde la FRV»
> (por ejemplo la **FVE-1** de `default` y la **FVE-1** de `cliente-a`) siguen siendo **legibles y
> cancelables**; no se borran y **no duplican stock, asiento ni libros**. El flujo **ya no se emite**
> (retirado el 2026-12-16); las instalaciones nuevas y la producción nacen limpias.

> **Ventas desde el POS.** El POS emite **Factura directa** (FVE: mueve inventario, entrega
> inmediata) o **Factura con entrega pendiente** (FRV: no mueve inventario; la entrega posterior
> descarga stock). Usa los mismos motores de precio, impuesto, stock, contabilidad, cobros y
> libros que el resto de Ventas; no es un flujo de facturación distinto. El detalle operativo,
> pagos, ticket PDF, Corte X y Cierre Z están en el [capítulo 13](13-pos.md).
>
> **Dimensiones y proyecto automáticos (2026-12-19).** Las reglas de **Configuración de
> Dimensiones → Automatización** completan **Proyecto** (`projectId` de cabecera y `projectCode`
> en las líneas) y **Dimensiones 1..5** al **confirmar** una factura de venta (pestaña
> **Automatización**; ver [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md)).
> El cajero del POS no las captura: se resuelven al vender, con condiciones como **canal**
> (`POS`/`APP`), **terminal**, **grupo** o **ítem**. Lo que ya venga capturado o rellenado por
> «Relleno automático» **prevalece**; la regla solo completa lo vacío. Las dimensiones llegan al
> asiento solo en las **cuentas de resultado** y el proyecto en **todas** las líneas. Excepción
> declarada: `createFromMultiDelivery` con `isReserve = 'N'` no confirma y no pasa por las reglas.
> La **NC desde factura** hereda el proyecto y las dimensiones de la línea origen (§9.1).
>
> **Factura de un pedido o una cotización creados en el POS (Incremento 2.2).** La factura del
> POS nace al **convertir a venta**: desde **«Pedidos y cotizaciones»** se carga el pedido al
> carrito (o, en una cotización, se pulsa **«Convertir a venta»**, que primero la convierte en
> pedido) y el cajero completa el cobro. Usa el **camino único** `POST /pos` de cualquier venta
> del POS, con el enlace **`orderId`/`orderItemId`**; el tipo (FVE directa o FRV) se elige en el
> checkout. La factura es una Sale Invoice normal —mueve stock y contabiliza **una sola vez**— y el
> pedido origen no genera un asiento propio. Alternativamente, el pedido o la cotización se pueden
> facturar desde Ventas con **Copiar a** (§4, §5 y §8): la factura no cambia por su origen.
>
> **Factura del POS con saldo (venta a crédito).** Cuando una venta del POS se cobra en parte y el
> resto queda a **crédito (fiado)**, la factura (FVE o FRV) nace **Abierta (`OPEN`)** con **saldo
> pendiente** (`Pagado` menor que el total) y ese saldo queda en **CxC** y en el aging. No es un
> documento distinto: se cobra después como cualquier factura, desde **Tesorería → Pagos
> Recibidos** (cap. 10 §2), no desde el POS en este incremento. El crédito no es un cobro y no
> cambia el IVA ni los libros; el arqueo de caja solo suma el efectivo cobrado. Detalle en
> [cap. 13 §5](13-pos.md#5-vender).
>
> **Factura del POS con propina (Incremento 2.3).** La propina del POS **no cambia el total fiscal
> de la factura**: se guarda en la misma factura (`tipAmount` y `tipPaymentMethod`, con su forma
> de pago) y **se cobra aparte** (`Total a pagar` = total + propina); la factura conserva su
> `total`, su IVA, su IT, su CxC y sus pagos. El **PDF** de la factura (carta, media carta y rollo) muestra
> **«Propina:»** y **«Total a pagar:»** cuando hay propina; sin propina se ve como siempre. La
> propina se acredita a **ingresos por ventas** y se debita a la cuenta de cobro de su medio
> (**Caja** o **Banco**) en el mismo asiento
> ([`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §18). **La Nota de
> Crédito no revierte la propina** (§9.1) y la **anulación sí** (§10). El **Reporte de caja** y el
> arqueo del POS la publican aparte (`tipsTotal`/`cashTips`/`tips`) en su **PDF/CSV/API**; en
> pantalla, el **Efectivo** y el **Esperado** ya la incluyen. Solo se captura en el
> **checkout del POS** (no en Ventas) y no se admite en ventas a crédito, facturas de reserva ni
> ventas menores. Detalle en [cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2).
>
> **Factura del POS del reparto (Delivery, Incremento 2.6).** La factura de un reparto de delivery
> es una **Factura de Venta (FVE) POS normal** que nace por el **mismo motor** y aparece en esta
> lista de **Facturas de Venta** (con su estado, total, IVA y cobros). Sus líneas son los **ítems
> del reparto** (artículos **inventariables simples**, con el precio efectivo y el descuento
> manual permitido del POS) **más la línea de servicio de envío**: precio = tarifa de la zona,
> cantidad 1, sin descuento, **sin stock**, marcada `SaleInvoiceItem.isDeliveryFee = true`, con el
> nombre del **artículo de servicio de envío** configurado (p. ej. «Envío») y **su indicador de
> IVA** (el del artículo; el envío puede quedar incluido, excluido o exento). El **envío es
> ingreso por servicio** con su IVA, como cualquier línea de servicio; no hay cuenta ni
> `EntryType` nuevos.
>
> - **Momento:** en **prepago** la factura (y su stock, asiento, cobro y arqueo) se emite **al
>   crear** el reparto; en **contra entrega (COD)** se emite **al entregar** (al crear solo hay una
>   **estimación** sin factura, stock ni cobro).
> - **No genera `SalesOrder` ni `DeliveryOrder` del ERP:** el reparto vive en el POS (`PosDelivery`);
>   no hay pedido ni entrega del ERP, no hay reserva de stock en COD y un reparto = una factura
>   (sin entregas parciales). La factura solo se enlaza al reparto por `saleInvoiceId`.
> - **Anulación (solo prepago):** si el reparto **no se entrega** o se **cancela** antes de salir,
>   la factura prepago se **anula** con el flujo de anulación del POS (supervisor con
>   `pos:supervisor` + `sale-invoices:cancel`), revirtiendo pagos, stock/kardex, asiento y lealtad;
>   **COD** no entregado o cancelado no tiene factura que revertir. La anulación del reparto no es
>   una NC.
> - **Sin lealtad canjeable ni propina del cajero:** la factura del reparto no lleva cupón, canje de
>   puntos, regalos ni propina del cajero; la **propina al repartidor** es **informativa** y no
>   integra la factura. Si el programa de lealtad está activo y el cliente está identificado, la
>   factura **acumula puntos** como cualquier venta POS.
> - **Mostrador intacto:** las ventas sin envío (`POST /pos` sin `deliveryFee`) se emiten **igual
>   que antes**; la línea de envío solo aparece cuando hay un reparto o un `deliveryFee` del
>   artículo configurado. El **Comprobante de entrega** (`GET /pos/deliveries/:id/receipt`) es un
>   PDF de entrega/firma que **no reemplaza la factura**.
>
> Detalle operativo en [cap. 13 §5.15](13-pos.md#515-delivery-incremento-26-de-fase-2),
> contable en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §21 y de caja en
> [cap. 10 §5.8](10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).

> **Delivery avanzado desde el POS (Incremento 2.6-b).** La ampliación del delivery (2.6) agrega,
> **opcionales y apagadas por defecto** en **Delivery** (`/pos-delivery`): **propina real al
> repartidor** (`courierTipReal`: se cobra en efectivo directamente al repartidor al entregar;
> `PENDING` → `PAID`/`VOID`; **no** integra total, pagos, factura, IVA, asiento ni arqueo),
> **reserva de stock en repartos COD** (`reserveStockOnCod`: reserva los artículos inventariables
> del carrito al crear, baja el `stockAvailable`; se consume al facturar o se libera al anular/no
> entregar; no es documento ni asiento), **tarifa por distancia** (`distanceFeeEnabled`,
> `distanceBaseKm`, `distanceFeePerKm`: `deliveryFee = zona + max(0, km − distanceBaseKm) ×
> distanceFeePerKm`; envío gratis ⇒ 0; se recalcula al entregar con la distancia guardada) y
> **canal externo / apps** (`externalChannelsEnabled`, `appCommissionPct`: `channel = APP`,
> `externalApp`, `externalOrderRef` y comisión informativa; registro manual, sin integración
> automática). La **factura del reparto** sigue siendo la **misma FVE directa POS** (ítems + línea
> de servicio de envío) en moneda local y aparece en **Ventas → Facturas de Venta**; la propina
> real, la reserva y la comisión **no generan asiento** y la distancia es parte del envío. Con los
> interruptores en `false`, el delivery es el de 2.6. Detalle operativo en
> [cap. 13 §5.19](13-pos.md#519-delivery-avanzado-incremento-26-b-de-fase-2), contable en
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §25 y de tesorería en
> [cap. 10 §5.12](10-tesoreria.md).

> **Cobro del POS en moneda extranjera (Incremento 2.7).** La **factura sigue en moneda local**:
> una venta del POS cobrada en **dólares** (u otra divisa) es una **FVE/FRV normal en Bs**, con su
> **total, IVA/IT, CxC, lealtad y asiento en moneda local** (`SaleInvoice.currency = local`,
> `exchangeRate = 1`); la divisa es **medio de cobro**, no una segunda facturación. El **cobro** se
> registra como un `IncomingPayment` en **base Bs** por el **equivalente** del pago (con su asiento
> Dr Caja/Banco / Cr CxC), y el **detalle en divisa** (moneda, importe, tasa congelada, recibido y
> vuelto) vive en el **`PosPayment`** del POS; el **vuelto** puede ser en **Bs** (`LOCAL`, default)
> o en la **misma divisa** (`PAYMENT`). **No cambia** la factura, el precio, el catálogo ni el
> impuesto: solo cambia **cómo se paga**.
>
> - **Facturación en divisa: no en 2.7.** Emitir la factura en USD, la CxC en divisa, la
>   revaluación de CxC y la NC en divisa quedan para **2.7-b**; en 2.7 la factura es siempre en
>   **moneda local**. El cobro en divisa **no** crea una cuenta ni un `EntryType` nuevos.
> - **Crédito y abono en divisa: no.** El crédito (fiado) y el abono del cliente se aceptan solo en
>   **moneda local** (**400** `El crédito y el abono solo se aceptan en la moneda local.`); el saldo
>   de la factura a crédito sigue en **Bs**.
> - **Anulación y NC: en moneda local.** La **anulación total** revierte la factura, el cobro base,
>   el stock/kardex, el asiento y la lealtad en **Bs** y registra filas de **reembolso en local**
>   (`isRefund`); el **efectivo en divisa permanece en caja**. La **NC parcial/total** sigue su
>   motor normal (acredita venta/IVA/CxC y genera un **abono**); el reembolso en efectivo del abono
>   es el movimiento **`REFUND` local** de **Devolver abono**. **Nunca** se reembolsa en divisa.
> - **Delivery y propina: en moneda local.** El delivery solo admite pagos en **Bs** (**400** `El
>   delivery solo admite pagos en la moneda local.`); la propina se cobra en Bs con su forma de pago.
> - **Mostrador intacto:** sin pagos en divisa, la factura, el ticket y el PDF se emiten **igual que
>   antes**; los campos nuevos de los pagos son aditivos.
>
> Detalle operativo en [cap. 13 §5.16](13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2),
> contable en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §22 y de caja en
> [cap. 10 §5.9](10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).

> **Factura en moneda extranjera desde el POS (Incremento 2.7-b).** Con `foreignInvoicing = true`
> en **Monedas y tasas**, el POS puede emitir la **factura en una divisa habilitada** (p. ej. USD),
> con la **tasa congelada** de la política vigente: `SaleInvoice.currency = divisa`,
> `exchangeRate = tasa`, **importes e IVA en la divisa** y **columnas base en Bs**
> (`subtotalInBaseCurrency`, `taxInBaseCurrency`, `totalInBaseCurrency`,
> `totalDiscountInBaseCurrency`, por `buildDocumentHeaderData`). El **asiento se arma en Bs
> (base)** con los motores existentes (**Dr CxC / Cr Ventas + IVA** y **Dr COGS / Cr Inventario**);
> **no** hay cuentas, `EntryType` ni mapeos nuevos. Los **pagos** son todos en la **divisa** de la
> factura (efectivo con vuelto en USD, tarjeta, transferencia, QR y mixto en USD); con
> `foreignInvoiceCredit = true` y cliente identificado se admite **crédito en divisa** (CxC en
> moneda extranjera, cupo evaluado en **Bs**). La **anulación, la NC y el reembolso** son en la
> **divisa**; la **CxC ME** se revalúa con el módulo existente **Revaluación por Diferencia de
> Cambio** (`fiscal-years:edit`). La factura en divisa **solo** aplica a la venta en línea con
> artículos simples (sin lealtad, propina, delivery, precio/descuento manual, reserva, kit,
> lote/serie ni UDF); los **descuentos automáticos** del motor sí se reflejan en el precio
> convertido. **Apagado por defecto**: sin `foreignInvoicing` la factura sigue en moneda local.
> Detalle operativo en [cap. 13 §5.18](13-pos.md#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2),
> contable en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §24 y de
> tesorería en [cap. 10 §5.11](10-tesoreria.md).

> **Factura del POS en contingencia offline (Incremento 2.9).** Una venta cobrada **sin conexión**
> en el modo contingencia **no es una factura todavía**: el cliente recibe un **comprobante de
> contingencia** (`CONT-…`), que es un **documento no fiscal** (`COMPROBANTE DE CONTINGENCIA — no
> es factura`; `Este comprobante no es una factura fiscal.`). La **factura** nace **al
> sincronizar**: el backend emite una **FVE directa POS normal** por el **mismo motor**
> (`createInvoice`) a nombre del **cliente de contingencia** configurado, en la **sesión destino**,
> con la **serie y numeración correlativa de siempre** (sin huecos ni duplicados; el `CONT-…` es
> local y no consume número), y mueve stock/kardex, registra el cobro y el asiento. La **fecha de la
> factura** es la **del día del tenant al sincronizar** (no la del `soldAt`, que queda en
> `PosOfflineSale` y en la auditoría); las `notes` son las notas estándar de pago (`Pago: …`). La venta queda
> mapeada en **`PosOfflineSale`** (`offlineCode`/`clientUuid` → `invoiceId`/`invoiceCode`); un
> **descarte** con supervisor no crea factura. **No hay lealtad, crédito/abono, QR, propina,
> delivery, descuentos ni precio manual** en la venta offline: la factura sincronizada es una FVE
> directa normal, con el **cliente de contingencia** (no un cliente identificado). **Anulación y
> NC: solo online** y **después** de sincronizar, sobre la factura ya emitida (con los flujos y
> permisos de siempre); una venta en la cola se sincroniza o se descarta; una descartada no tiene
> factura que anular. La factura sincronizada aparece en **Ventas → Facturas de Venta** como
> cualquier venta POS; el `CONT-…` **no** es un documento de Ventas ni entra a los libros. Detalle
> en [cap. 13 §5.17](13-pos.md#517-contingencia-offline-incremento-29-de-fase-2), en la
> [guía de contingencia offline](../guides/guia-offline-pos.md) y en
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §23.

En la cabecera encontrará **Cliente, Sucursal, Almacén, Fecha, F. Contab., Moneda, Tipo de cambio,
Condiciones de pago, Vencimiento**, los datos de contacto/envío y el interruptor **Venta de
exportación** (tasa cero). La factura manual sin origen muestra un aviso y exige confirmar el modo
manual.

### 7.2 Consultar una factura

La ficha de la factura tiene las pestañas **Cabecera / Detalle (n) / Otros datos / Anexos**. En el
pie están los totales (**Subtotal, IVA, Total**), el botón **Imprimir** (PDF) y **Copiar a**.

La lista de facturas muestra **Código, Sucursal, Pedido, Entrega, Cliente, Fecha, Moneda, Total,
Dto. Cabecera, Pagado y Estado**. La columna **PAGADO** admite dos lecturas: un importe pagado o
**«A favor: …»** cuando el cliente tiene crédito a favor (por ejemplo FVE-3).

![Lista de facturas de venta](img/06-facturas-lista.png)

![Líneas de la factura](img/06-factura-lineas.png)

> Las capturas de **FVE-1** de esta sección corresponden a un documento legado de UAT2, creado por el
> flujo retirado «factura final desde la FRV»; se conserva legible y cancelable y no duplica stock,
> asiento ni libros.

### 7.3 Descuentos de cabecera y de línea

- **Descuento de línea:** cada línea admite **Dto. %** o **Dto. monto**. Se ve en las columnas de la
  grilla (pestaña **Descuentos**).
- **Descuento de cabecera:** en la cabecera de la cotización/pedido/factura se pacta como **%** o
  **monto**; el sistema lo reparte en las líneas y la lista lo publica en **DTO. CABECERA** (por
  ejemplo **10.00 %** en FVE-6). En el circuito con entrega, el descuento de cabecera se materializa
  en la **FRV** (la factura de la entrega).
- El pie muestra **Total descuentos aplicados**. El descuento no cambia el IVA por línea: se calcula
  sobre el neto de la línea y el IVA se recalcula con el indicador.
- **En el POS:** el **descuento manual de línea** tiene un **tope por empresa**
  (`posLineDiscountMaxPct`, `0` por defecto; el automático del motor no cuenta) y, si lo supera,
  exige autorización de un supervisor con `pos:supervisor` + `discounts:authorize` y motivo
  opcional; el POS **no** captura descuento de cabecera y la política `headerDiscountMaxPct` de
  cabecera no cambia. El descuento de línea reduce la base y el IVA se recalcula sobre el neto,
  igual que en cualquier documento; la autorización no cambia el asiento (deja traza en
  `AuditLog`). Detalle en [cap. 13 §5](13-pos.md#5-vender) y
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §14.
- **Descuentos de lealtad (cupón y puntos) — Incremento 2.5 de Fase 2.** La factura del POS puede
  llevar **un cupón** (monto o porcentaje) y/o un **canje de puntos**; son **descuentos
  comerciales** que se reparten entre las **líneas normales** y se persisten en la línea
  (`couponDiscountAmount` y `pointsDiscountAmount`), separados del descuento manual
  (`discountPct`/`discountAmt`). **El IVA/IT, el subtotal, el total y el asiento se calculan sobre
  la base ya descontada** con el motor único (`calcLineWithIndicator`), sea **IVA incluido o
  excluido** y con `STANDARD`/`BOLIVIA_SIN` (`neto + IVA = total`), igual que cualquier
  descuento de la misma factura: **no hay un cambio fiscal distinto** por ser lealtad. El total de
  la factura baja; el **descuento de cupón/puntos no cuenta** contra el tope del descuento manual
  del cajero ni exige `pos:supervisor`. En la factura quedan `posCouponCode`,
  `posCouponDiscountAmount`, `posPointsRedeemed`, `posPointsDiscountAmount` y `posPointsEarned`
  (y la redención del cupón). El `totalDiscount` de la cabecera (y el pie **Total descuentos
  aplicados**) incluye el descuento de cupón y puntos además del automático/manual. La
  **acumulación** de puntos al vender no cambia la factura ni el
  asiento. Detalle en [cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2)
  y [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §20.
- **Regalo en la factura — Incremento 2.5 de Fase 2.** Un **regalo** (de un cupón `GIFT` o manual
  con autorización) es una **línea de la factura a precio 0** (`isGift = true`, `giftReason`,
  `giftSource` `COUPON`/`MANUAL`): su `price`, `priceNet`, `subtotal`, `lineSubtotal`,
  `lineTotal`, `taxAmount` y `discountTotal` son **0**. **No** cambia el total ni el IVA de la
  factura; **sí** mueve **stock/kardex al costo promedio** (en la factura directa) y su costo va a
  **COGS/gasto**. La lealtad no se admite en facturas de reserva (FRV); el regalo no es un
  descuento ni un cobro. En el **ticket/PDF** (carta, media carta y rollo) la factura con lealtad
  muestra **`Descuento cupón:`** y **`Descuento puntos:`** (solo si son > 0), las líneas de regalo
  (`Regalo: <artículo> — <motivo>`) y **`Puntos ganados:`** (solo si > 0); las ventas sin lealtad se imprimen
  igual que antes.

### 7.4 Moneda, tasa y «lista» de precios

- **Moneda:** BOB (moneda base) o USD (moneda secundaria). La lista muestra el importe en la moneda
  del documento y, debajo, su equivalente en BOB.
- **Tasa:** la columna **Tipo de cambio (1 USD → BOB)** se resuelve por la **fecha del documento**
  (no por la fecha de hoy). Si la tasa no existe para esa fecha, el documento no se puede guardar.
- **Lista de precios:** el precio de la línea se resuelve por el motor de precios (lista del cliente,
  precios especiales, descuentos por grupo). La columna **Precio lista (origen)** de la grilla
  muestra de dónde salió el precio; el vendedor puede modificarlo si su rol lo permite, y el cambio
  queda registrado. El cambio de precio exige el permiso **`sales:price-override`** (o `*:*`) y un
  **motivo** (`priceOverride` + `priceOverrideReason`): sin `priceOverride` el precio del payload se
  ignora y manda el motor; sin motivo el backend responde 400; sin permiso, 403. El POS reutiliza
  esta misma política: el cajero no fija precios y el cambio lo autoriza un **autorizador
  supervisor** (`pos:supervisor` + `sales:price-override`; o admin `*:*`) y motivo obligatorio; un
  vendedor con solo `sales:price-override` no autoriza (403). Con `priceOverride`, el precio autorizado es el precio final: el
  descuento automático del motor no se aplica encima (un descuento manual capturado sí)
  ([cap. 13 §5](13-pos.md#5-vender)).
- **POS — factura en moneda extranjera (2.7-b):** con `foreignInvoicing = true` el POS emite la
  factura en la **divisa** elegida en **«Factura en»** (p. ej. USD) con la **tasa congelada** de
  la política vigente, importes e IVA en la divisa y **columnas base en Bs**. **No hay listas de
  precios en divisa**: el precio local del motor (lista del cliente, acuerdo, grupo, oferta e
  impuesto) se **convierte por unidad** (`precioUnitDivisa = round2(brutoLocal / cantidad /
  tasa)`, p. ej. **28,00 Bs ÷ 6,96 = 4,02 USD**) y la línea se recalcula en la divisa; el
  redondeo por unidad puede diferir céntimos del total en Bs. No se admite precio manual ni
  descuento manual en esa factura; los **descuentos automáticos** sí se convierten. La factura
  aparece en **Facturas de Venta** con su moneda, su tasa y su saldo en la divisa (CxC en moneda
  extranjera). Detalle en [cap. 13 §5.18](13-pos.md#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2)
  y en la [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §21.

### 7.5 Servicio exento

Un **servicio exento** se carga con un artículo cuyo **indicador de impuesto** es **EXENTO** (tasa
0 %). En la pestaña **Detalle → Impuestos** se ve la columna **INDICADOR** con el código **EXENTO**,
la **TASA** 0 % y **IVA LÍNEA 0,00**. El total de la factura suma ese importe sin IVA.

Ejemplo real (FVE-5): línea `SERV-EXENTO` con 150,00 al 0 % y línea `SERV-INST` con 200,00 al 13 %;
el pie muestra el IVA de la línea gravada (26,00) y el total 350,00.

![Factura con servicio exento](img/06-factura-exenta.png)

> El indicador se define en el **artículo** (o en el grupo de artículos) y no se digita en la línea.
> Si necesita una exención puntual, cambie el artículo/indicador en el maestro; no fuerce la tasa a
> mano.

> **Servicio de envío del delivery (Incremento 2.6).** La línea de envío de una factura del POS es
> una **línea de servicio** como las de esta sección: no mueve stock y su IVA sale del **indicador
> del artículo de servicio de envío** configurado (`deliveryFeeItemId`). Con un artículo **exento**
> (tasa 0 %), el envío no lleva IVA; con uno gravado, sigue la tasa y el método del indicador
> (IVA incluido o excluido). El importe de la línea es la **tarifa** de la zona y no el precio de
> lista del artículo. Ver [cap. 13 §5.15](13-pos.md#515-delivery-incremento-26-de-fase-2).

### 7.6 Estados de la factura

| Estado | Significado |
|--------|-------------|
| **Borrador** | Solo en algunas altas; todavía no tiene efectos. |
| **Abierta** | Emitida; admite cobros y notas. |
| **Cerrada** | Totalmente cobrada o acreditada; no se edita. |
| **Cancelada** | Anulada (ver §9). |

---

## 8. «Copiar a»: crear un documento a partir de otro

«Copiar a» es el mecanismo normal para encadenar documentos. Hereda cabecera, líneas, descuentos,
moneda y proyecto; **no** hereda la tasa ni el vencimiento: los vuelve a resolver el backend según la
fecha del documento destino.

![Menú Copiar a de una entrega](img/06-entrega-copiar-a.png)

![Menú Copiar a de una factura](img/06-factura-copiar-a.png)

| Documento de origen | Destinos disponibles |
|---------------------|----------------------|
| **Cotización** | Pedido de venta, Entrega, Factura de Reserva, Factura de Venta directa |
| **Pedido** | Entrega, F. Reserva Cliente, Factura Cliente (directa; se deshabilita si el pedido ya tiene entrega) |
| **Entrega** | F. Reserva (si hay líneas pendientes de facturar), Devolución; y la acción **Generar Factura** (emite la FRV, simple o consolidada) |
| **F. Reserva (FRV)** | Entrega (si hay pendiente), Pago (cobro), Nota de Crédito, Nota de Débito |
| **Factura de venta** | Pago (cobro), Nota de Crédito, Nota de Débito |
| **Cotización / Pedido / Recepción (compras)** | Recepción (desde cotización/pedido), F. Reserva de compra, Factura de compra (solo compra directa, sin recepción), Pago (ver capítulo 07) |

Cada opción muestra una descripción y, si no está disponible, el **motivo** (por ejemplo «Todas las
líneas ya fueron entregadas completamente» o «La factura está dentro del plazo de anulación…:
corresponde ANULARLA»).

---

## 9. Notas de crédito, notas de débito y devoluciones

### 9.1 Nota de crédito de venta (NCR)

- Se crea desde la **factura** (**Copiar a → Nota de Crédito**) o con **+ Nueva Nota de Crédito**
  eligiendo la factura.
- Acredita total o parcialmente: devuelve saldo al cliente o deja un **crédito a favor**. La lista
  muestra **FACTURA, CLIENTE, MONEDA, TOTAL, APLICADO, SALDO, ESTADO**.
- No se edita una vez posteada: se corrige con otra nota o con su anulación.
- **Propina:** la NC **no revierte la propina** de una factura del POS; acredita venta, IVA y CxC
  de la factura y la propina sigue en la factura, en el arqueo y en el reporte. Si corresponde
  devolver también la propina, la vía es la **anulación** de la factura (dentro del plazo), no la
  NC ([cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2)).
- **Dimensiones y proyecto — herencia:** la NC creada **desde una factura** hereda de la línea
  origen `projectCode`, `dimension1..5` y la norma de reparto (además del `projectId` de cabecera,
  que ya se copiaba). El **asiento de la NC** mapea `projectCode` y `dimension1..5`, así que una
  NC de una factura o venta POS autodimensionada conserva el eje; el `projectId` de cabecera de la
  NC también viaja al motor y se hereda a todas las líneas del asiento. Si la línea del DTO de la
  NC trae un valor, **prevalece** sobre el de la línea origen. Una factura origen anterior a v1
  (sin dims) no las aporta.
- **Lealtad (puntos, cupones y regalos) — Incremento 2.5:** la **NC revierte la lealtad** de la
  factura del POS: en una **NC total** (o en la anulación) se revierten todos los puntos ganados,
  se restauran los canjeados y el cupón vuelve a estar disponible; en una **NC parcial** se
  revierte/restaura de forma **proporcional** (`ratio = Σ NC no anuladas / total de la factura`;
  `floor(puntos × ratio)`) y el cupón **no** se libera hasta `ratio = 1`. El stock/COGS de las
  líneas de regalo lo revierte el motor de NC según las líneas acreditadas (`restock`). La
  reversión de lealtad **no** es un asiento ni un movimiento de caja. El saldo de puntos puede
  quedar **negativo** si el cliente ya los gastó ([cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2)).

![Lista de notas de crédito](img/06-nc-lista.png)

### 9.2 Nota de débito de venta (NDB)

- Cargo posterior al cliente (ajuste al alza, intereses, diferencia de precio).
- Se crea desde la factura (**Copiar a → Nota de Débito**) o manual. La lista y el formato son
  análogos a la NC.

### 9.3 Devolución de venta (DEV)

- **Nace de la entrega**: entrega cerrada → **Copiar a → Devolución**. No se crea desde la nota de
  crédito.
- Registra el ingreso de la mercadería devuelta (mueve stock y contabiliza). La lista de devoluciones
  permite consultar el documento y su origen.

![Lista de devoluciones](img/06-devoluciones-lista.png)

> **NC vs. Devolución.** La **devolución** devuelve **mercadería** (stock); la **nota de crédito**
> corrige **importes**. Una devolución total suele acompañarse de una NC por el mismo importe, pero
> son documentos distintos y se auditan por separado.

---

## 10. Anulación de facturas (y por qué no siempre se puede)

La anulación es un **documento propio** (`ANV`) que revierte el asiento y el stock de la factura. Se
hace desde la propia factura: menú **⋯ (Más acciones) → Anular factura**.

![Confirmación de anulación de factura](img/06-anular-factura.png)

El diálogo muestra el motivo y las reglas:

- **Dentro del plazo de anulación** (RND 10-0016-17; en UAT la factura FRV-1 muestra «hasta
  2027-01-09»): corresponde **ANULAR**. Se revierte el asiento contable y el stock; el **motivo es
  obligatorio**.
- **Fuera del plazo**: no se anula; corresponde **Nota de Crédito** (dentro del plazo de días configurado para NC). El menú **Copiar a → Nota de Crédito** sigue disponible y el de anulación no. En el POS, la NC (parcial o total) se emite desde **Devolver / Acreditar** (ver cap. 13 §7.4).
- **Dentro del plazo con cobro aplicado:** se revierte/anula primero el cobro y luego se anula la factura; el sistema no permite anular con pagos aplicados (el POS revierte los cobros automáticamente). La NC **no** se ofrece dentro del plazo de anulación: la corrección es anular.
- La anulación **no se puede deshacer**.
- **Propina:** si la factura del POS llevó propina, la anulación revierte el asiento **completo**
  (incluidas las líneas de propina) y los cobros aplicados; la propina en efectivo deja de contar
  en el arqueo. La **NC no** la revierte (§9.1). Detalle en
  [cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2).
- **Lealtad (puntos, cupones y regalos) — Incremento 2.5:** la anulación **revierte todos** los
  puntos ganados (`REVERSAL` −`posPointsEarned`), **restaura todos** los canjeados (`REVERSAL`
  +`posPointsRedeemed`) y deja el **cupón reutilizable** (redención `REVERSED`); el asiento y el
  stock/COGS se revierten con el motor existente (incluidas las líneas de regalo). La reversión de
  lealtad no genera asiento ni movimiento de caja; queda en `AuditLog`
  **`POS_LOYALTY_REVERSAL`** ([cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2)).
- **Delivery (Incremento 2.6):** la factura **prepago** de un reparto que **no se entrega** o se
  **cancela** antes de salir se **anula desde el propio reparto** (**«No entregado»** si está en
  camino o **«Cancelar»** si está pendiente/en preparación), con credenciales de un supervisor con
  `pos:supervisor` + `sale-invoices:cancel`; la anulación revierte pagos, stock/kardex, asiento y
  lealtad y saca la venta del arqueo. Si la anulación falla, el reparto **no** cambia de estado. El
  reparto **COD** no entregado o cancelado **no** tiene factura que revertir. La anulación del
  reparto **no** es una NC (no se emite NC desde el reparto); la factura de un reparto **entregado**
  se corrige por esta misma vía o por NC según el plazo, como cualquier factura. Detalle en
  [cap. 13 §5.15](13-pos.md#515-delivery-incremento-26-de-fase-2).
- **Cobro en moneda extranjera (Incremento 2.7):** la anulación de una factura cobrada en divisa
  revierte la factura, el **cobro base en Bs**, el stock/kardex, el asiento y la lealtad con los
  motores existentes, y registra por cada pago original una fila de **reembolso en moneda local**
  (`isRefund`, por el importe base); el **efectivo en divisa permanece en caja** (no se revierte
  como si no hubiera entrado). La **NC parcial/total** sigue en **moneda local**: acredita
  venta/IVA/CxC y genera un **abono**; su reembolso en efectivo es el movimiento **`REFUND` local**
  de **Devolver abono**, nunca en divisa. La factura **legacy** (sin filas `PosPayment`) no crea
  fila de reembolso: su efectivo local deja de contar al quedar `CANCELLED`. Detalle en
  [cap. 13 §5.16](13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2),
  [cap. 10 §5.9](10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda) y
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §22.
- **Contingencia offline (Incremento 2.9):** una venta cobrada sin red en el modo contingencia no
  tiene factura hasta que se **sincroniza**; el **comprobante de contingencia** `CONT-…` es **no
  fiscal** y no se anula ni acredita. La **anulación** y la **NC** son **online** y se hacen sobre
  la **factura ya sincronizada** con los flujos de siempre (la anulación revierte factura, cobro,
  stock/kardex, asiento y lo que corresponda; la NC reutiliza el motor de NC y su abono). Una
  venta que sigue en la cola local se sincroniza o se descarta con supervisor; una **descartada**
  no tiene factura que anular. Detalle en
  [cap. 13 §5.17](13-pos.md#517-contingencia-offline-incremento-29-de-fase-2) y
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §23.

Las anulaciones quedan visibles en **Ventas → Facturas de Venta → Cancelaciones** (documento
**ANV-1**, con la factura que anula, cliente, fecha e importe).

![Lista de facturas de cancelación](img/06-facturas-cancelacion.png)

> **Criterio contable.** O se anula (reversa) o se acredita (nota de crédito): nunca las dos por el
> mismo hecho. La factura anulada queda **CANCELADA**; la acreditada queda **CERRADA** con su saldo a
> favor.

---

## 11. Cobros, anticipos y aplicación

Los cobros se registran en **Tesorería → Pagos Recibidos** (capítulo 10, donde está el detalle de
métodos, bancos, reembolsos y conciliación). Lo que interesa al ciclo de ventas:

1. **Cobro normal:** **+ Nuevo Pago** → cliente, fecha, moneda/tasa, cuenta, método y banco; en el
   detalle se eligen las **facturas pendientes** y se aplica el importe.
2. **Anticipo:** si el cliente paga antes de que exista factura, el cobro se registra como
   **Anticipo** (tipo «Anticipo»). Queda con **saldo a favor** y se aplica después a una o varias
   facturas.
3. **Aplicación:** la lista muestra las columnas **TOTAL, MÉTODO, BANCO, TIPO, ESTADO**. Desde la
   fila **⋯ → Aplicaciones del abono** se ven las conciliaciones del cobro con cada factura.

![Lista de cobros recibidos](img/06-cobros-lista.png)

![Detalle de un cobro](img/06-cobro-detalle.png)

![Aplicaciones del abono](img/06-cobro-aplicaciones.png)

En el diálogo **Aplicaciones del …**: «Cada fila es una conciliación del abono con una factura.
Quitarla revierte el asiento de aplicación y devuelve el saldo al abono; la factura vuelve a quedar
como si no tuviera pago. La conciliación no se borra: queda marcada como revertida, con quién y
cuándo».

Factura cobrada parcialmente: en la lista de facturas verá el importe en **PAGADO** y el **Saldo**.
Cuando el saldo llega a cero, la factura pasa a **Cerrada**.

---

## 12. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar» | Falta la tasa del día. | Cárguela en **Tesorería → Tipos de Cambio** (cap. 10) y vuelva a entrar. |
| La opción del menú no aparece o «No tienes permisos» | El rol no tiene el permiso del módulo. | Solicite el permiso en **Administración → Roles** (cap. 05). |
| No se puede guardar: falta **Sucursal** | El usuario no tiene sucursal por defecto o el formulario la perdió. | Asigne sucursal al usuario (**Datos Maestros → Usuarios**) y vuelva a abrir el documento. |
| «La fecha contable no puede ser anterior a la fecha del documento» | La **F. Contab.** es anterior a la fecha del documento. | Corrija la fecha contable; debe ser igual o posterior. |
| «El almacén no pertenece a la sucursal del documento» | Se eligió un almacén de otra sucursal. | Elija un almacén de la sucursal del documento (o cambie la sucursal). |
| No aparece **Copiar a** o una opción está deshabilitada | El documento no está guardado, tiene cambios sin guardar o el destino no aplica. | Guarde primero; pase el mouse sobre la opción para leer el motivo. Ej.: «Todas las líneas ya fueron entregadas completamente». |
| «No se puede modificar ni cancelar — pero sí cerrar manualmente» | El pedido tiene entregas o facturas activas. | Cierre el pedido si ya no se usará; no lo cancele. |
| No se puede anular la factura | Está fuera del plazo o tiene cobros aplicados. | Use **Nota de Crédito**; si hay cobro, revierta la aplicación primero. |
| El artículo con lote/serie no deja confirmar | Falta asignar lote/serie en la línea. | Abra **Asignar lotes/series** y cubra la cantidad total. |
| La factura no aparece en el libro de IVA | `entersPurchaseBooks`/`entersSalesBooks` desactivado o documento anulado. | Revise el interruptor **Entra al libro** del documento y su estado. |
| El total en BOB no coincide con lo esperado | Tasa del documento distinta a la del día o descuento de cabecera aplicado. | Revise **Tipo de cambio** y **DTO. CABECERA**; el pie muestra el descuento total. |
| No veo en **Ventas** el pedido o la cotización que se guardó en el POS | El cajero no tiene permisos de Ventas (no los gana por 2.2); las pantallas de Ventas conservan su matriz. | Use **«Pedidos y cotizaciones»** del POS con `pos:view`/`pos:create` (cap. 13 §5.11); el documento sí está en Ventas para quien tenga el permiso del módulo. |
| Una cotización creada en el POS ya no se puede convertir en pedido o venta | La cotización quedó **Cerrada** (el motor la cierra al quedar todas sus líneas pedidas), **Anulada** o ya convertida; el POS no hace conversión parcial. | Siga las reglas del documento: si necesita otro pedido, créelo en Ventas o desde el POS; una cotización cerrada no se reconvierte (salvo que el pedido que la consumió se **cancele**: la cotización se reabre y se puede volver a convertir). |
| No se puede editar desde el POS un pedido creado en el POS | Límite declarado de 2.2: el POS no edita el pedido. | Edítelo en **Ventas → Documentos → Pedidos** (con permisos de Ventas) o ajústelo en el carrito al convertirlo a venta (cap. 13 §5.11). |
| No aparece la propina en el **total** de la factura del POS | Es el comportamiento esperado: la propina se guarda en la factura (`tipAmount`) pero **no integra el total fiscal**; se cobra **aparte** (`Total a pagar`) y se publica aparte en el **PDF** del arqueo y en el **CSV/PDF/API** del reporte (`tipsTotal`/`cashTips`/`tips`); en pantalla el **Esperado** y el **Monto** por método ya la incluyen. | Mire **Propina:** en el PDF de la factura (carta o rollo) y en el **PDF del Corte X/Cierre Z** o en el **CSV/PDF/API** del reporte (cap. 13 §5.12 y §10). |
| La **Nota de Crédito** no devolvió la propina de una factura del POS | Es el comportamiento esperado: la NC **no revierte la propina**; solo la **anulación** la revierte. | Si corresponde devolver también la propina, **anule** la factura (dentro del plazo, con supervisor) en lugar de emitir NC (cap. 13 §7.3). |
| Al anular una factura del POS con propina, la propina dejó de contar en el arqueo | Es el comportamiento esperado: la anulación revierte el asiento completo (propina incluida) y la factura `CANCELLED` deja de contar; la propina en efectivo sale del esperado. | Verifique en el **PDF del Corte X/Cierre Z** (o en el CSV/PDF/API del reporte) que **Propinas** ya no incluya la factura anulada; en pantalla, el **Esperado** ya no la incluye (cap. 13 §8.4 y §10.3). |
| El PDF no abre | Bloqueador de ventanas del navegador. | Permita ventanas emergentes para el dominio del ERP y repita **Imprimir**. |
| **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** | El agente local o la impresora del POS fallaron; el POS abrió el PDF equivalente y la venta no se bloqueó | Imprima el PDF; revise la impresora, el agente y la terminal; detalle en [cap. 13 §5.13](13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2) |
| El ticket del POS no sale por la impresora térmica y sale por PDF | La terminal está en **Navegador/PDF** (`BROWSER`), el formato es **carta/media carta**, o el agente falló (fallback) | Configure **Agente local (ESC/POS)** y formato **Rollo** en la terminal (cap. 13 §2 y §5.13); carta/media carta siempre van por PDF |
| En una factura del POS el **total** no coincide con lo que se cobró por un cupón o puntos | Es el comportamiento esperado: cupón y puntos son **descuentos comerciales**; el total y el IVA/IT se calculan sobre la **base descontada** y el cobro es por el total ya descontado | Compare el **Descuento cupón** y **Descuento puntos** de la factura/ticket con el total; el IVA se recalcula sobre la base descontada (cap. 13 §5.14) |
| El **regalo** aparece en la factura y no se ve su precio ni su IVA | Es el comportamiento esperado: la línea de regalo va a **precio 0** (`isGift`, `giftReason`, `giftSource`), no cambia el total y **no** genera ingreso; mueve stock/kardex y su costo va a COGS/gasto | Verifique la línea con `isGift`/`giftReason`; el costo y el stock están en el asiento/kardex, no en el precio de la línea ([`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §20) |
| La **NC** no revirtió los puntos o el cupón de una factura del POS | La reversión es proporcional en la **NC parcial** (`floor(puntos × ratio)`; el cupón se libera solo con `ratio = 1`); la **NC total** revierte todo; el saldo puede quedar negativo si el cliente ya gastó los puntos | Revise la NC y el `AuditLog` `POS_LOYALTY_REVERSAL`; si corresponde revertir todo, acredite el total o anule la factura (cap. 13 §5.14) |
| Al **anular** una factura del POS con lealtad, los puntos del cliente no vuelven o el cupón sigue usado | La anulación debe revertir todos los puntos ganados, restaurar los canjeados y liberar el cupón; si no ocurrió, revise que la factura/NC sea del POS y el `AuditLog` `POS_LOYALTY_REVERSAL` | Verifique la factura y la reversión; el detalle está en [cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2) |
| La **factura del reparto de delivery** trae una línea **Envío** que no es un ítem del carrito | Es la **línea de servicio de envío** (`isDeliveryFee = true`): precio = tarifa de la zona, cantidad 1, sin stock ni descuento, con el artículo de servicio configurado y su indicador de IVA | Es el comportamiento esperado; su importe es ingreso por servicio y su IVA sigue al artículo de envío ([`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §21) |
| El **envío** se facturó sin IVA o con un IVA distinto al esperado | El tratamiento fiscal del envío sale del **indicador de IVA del artículo de servicio de envío** (`deliveryFeeItemId`), no de un ajuste de la línea | Revise en **Datos Maestros → Artículos** el indicador del artículo de envío (gravado incluido/excluido, exento) y la tarifa de la zona; el motor recalcula con ese indicador (cap. 13 §5.15) |
| No aparece un **pedido** o una **entrega** del reparto de delivery en Ventas | Es el comportamiento esperado: el reparto **vive en el POS** y **no genera `SalesOrder` ni `DeliveryOrder`** del ERP; su factura es la venta POS normal y sí aparece en **Facturas de Venta** | Busque la factura en **Facturas de Venta** y el reparto en **Delivery → Repartos** (o en **«Repartos»** del POS); el **Comprobante de entrega** no reemplaza la factura (cap. 13 §5.15) |
| La factura **prepago** de un reparto no se puede anular desde **Ventas → Facturas** o la anulación del reparto falló | El reparto prepago se anula **desde el reparto** (No entregado / Cancelar) con el flujo de anulación del POS y supervisor; si la anulación falla (plazo, período, etc.), el reparto **no** cambia de estado | Anule desde el reparto con supervisor (`pos:supervisor` + `sale-invoices:cancel`) y lea el mensaje del motor; si la factura está fuera del plazo, corresponde la vía normal (§10) |
| El reparto **COD** no generó factura al crearlo | Es el comportamiento esperado: en **contra entrega** la factura (y su stock, asiento y cobro) se genera **al entregar**; al crear solo hay una **estimación** | Entregue el reparto en **«Entregar reparto»**; recién entonces nace la factura; el stock se descuenta en la entrega (no hay reserva en COD) |
| La factura del POS cobrada en **dólares** sale en **Bs** y el total no cambia | Es el comportamiento esperado (2.7): la divisa es **medio de cobro**; la factura, el IVA/IT, la CxC y la contabilidad siguen en **moneda local** (`currency = local`, `exchangeRate = 1`) | Use la factura en Bs; el detalle del pago en divisa (moneda, tasa, vuelto) está en el post-venta, el ticket y el PDF (cap. 13 §5.16) |
| **400** `La distancia en km es obligatoria para calcular la tarifa por distancia.` / `La tarifa por distancia no está habilitada.` | La tarifa por distancia está encendida y falta la distancia o es inválida; o se envió distancia con la tarifa apagada | Escriba la **Distancia (km)** (`> 0`, `<= 9999`, 2 decimales) o quite la distancia; pida activar/desactivar la opción a administración (cap. 13 §5.19) |
| **400** `El canal de apps externas no está habilitado.` / `El canal del reparto debe ser "POS" o "APP".` / `El nombre de la app externa es obligatorio para el canal APP.` / `El nombre de la app externa debe tener entre 1 y 60 caracteres.` / `La referencia del pedido externo no puede superar los 60 caracteres.` | Se pidió `channel = APP` con los canales externos apagados, un `channel` inválido, falta `externalApp` (1..60) o la referencia supera 60 | Use `channel = POS` o pida habilitar los canales externos; escriba la **App** y acorte la referencia (cap. 13 §5.19) |
| **400** `Stock disponible insuficiente …` al crear un reparto COD con reserva | La reserva de stock COD está activa y el disponible no alcanza | Reduzca la cantidad, elija otro artículo con stock o pida revisar el inventario; la reserva **baja el `stockAvailable`** (cap. 13 §5.19) |
| La **propina real** del reparto no aparece en la factura/arqueo o queda **Pendiente**/**Anulada** | La propina real (`courierTipReal = true`) la cobra el repartidor en efectivo al entregar; `PENDING` al crear, `PAID` al entregar, `VOID` al no entregar/cancelar; **no** integra total, pagos, factura, IVA, asiento ni arqueo | Revise el estado en el detalle y el reporte (`courierTipsPaid`/`courierTipsPending`); no la registre como cobro ni movimiento de caja (cap. 13 §5.19, cap. 10 §5.12) |
| La **comisión de la app** no suma al total, a la factura ni al arqueo | Es **informativa** por diseño (`appCommissionPct` sobre `subtotal + tax`): no integra total, pagos, factura, asiento ni arqueo ni suma a `salesTotal` | Consúltela en el comprobante, el detalle y el reporte (`byChannel`, `commissionAmount`) (cap. 13 §5.19) |
| El **envío** de un reparto con tarifa por distancia no coincide con la tarifa de la zona | `deliveryFee` = tarifa de la zona **+ `distanceSurcharge`** (`max(0, km − distanceBaseKm) × distanceFeePerKm`; envío gratis ⇒ 0); el re-precio del COD usa la distancia guardada | Revise la distancia, los km base y los Bs/km; si el total cambió al entregar, ajuste los pagos (cap. 13 §5.19) |
| **400** `Los pagos deben sumar el total de la venta (Bs <total>).` al entregar un COD con distancia | Al re-preciar, el envío cambió (configuración/zona vigentes) y los pagos no suman el total nuevo | Cobre el total recalculado que muestra el modal **«Entregar reparto»** (cap. 13 §5.19) |
| Se pidió una **factura en moneda extranjera** y el POS no ofrece **«Factura en»** | La facturación en moneda extranjera está apagada (`foreignInvoicing = false`), no hay divisas facturables o falta la tasa; **no es un permiso** | Pida a administración activar **«Habilitar facturación en moneda extranjera»** en **Monedas y tasas** (`pos:edit`) y al responsable de tasas cargar la tasa; o emita la factura en moneda local y cobre en divisa (cap. 13 §5.18) |
| La **factura del POS en USD** no aparece en **Facturas de Venta** o su total no coincide con el esperado | La factura en divisa es una `SaleInvoice` POS normal con `currency = USD` y `exchangeRate = tasa`; los importes se muestran en USD y su base en Bs; el redondeo por unidad puede diferir céntimos del precio local | Búsquela en **Facturas de Venta** por su código; revise la moneda, la tasa congelada, los totales en USD y las columnas base (cap. 13 §5.18, guía de moneda extranjera §21) |
| **400** `La facturación en moneda extranjera no está habilitada.` / `La moneda EUR no está habilitada para facturar en el POS.` | Se pidió factura en divisa con la facturación apagada o con una divisa no facturable | Active la facturación en divisa y marque la divisa en **Divisas facturables**, o facture en moneda local (cap. 13 §5.18) |
| **400** `La factura en moneda extranjera no admite lealtad, propina ni delivery.` / `… no admite precio manual ni descuentos manuales.` / `… no admite factura de reserva.` / `… no admite pedidos de venta.` / `… no admite kits.` / `… no admite lote ni número de serie.` / `… no admite campos personalizados.` | El carrito de una factura en divisa lleva algo fuera del alcance v1 | Quite la lealtad/propina/delivery/precio o descuento manual o el artículo no simple, o facture en moneda local; los descuentos automáticos sí se admiten (cap. 13 §5.18) |
| **400** `Los pagos de una factura en moneda extranjera deben ser en su moneda.` / `La factura en moneda extranjera no admite pagos con abono del cliente.` | Un pago de la factura en divisa está en Bs u otra divisa, o se agregó **Abono del cliente** | Pague todo en la divisa de la factura; quite el abono (no se admite en la factura en divisa) (cap. 13 §5.18) |
| **400** `El crédito en moneda extranjera no está habilitado.` / `El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.` / `Solo se permite un pago a crédito por venta.` | Crédito en divisa con la opción apagada, sin cliente identificado o con más de una fila a crédito | Active **Permitir crédito (fiado) en moneda extranjera**, seleccione un cliente identificado o cobre al contado; deje un solo pago a crédito (cap. 13 §5.18) |
| La **NC** o la **anulación** de una factura en USD no reembolsa en dólares | En 2.7-b la NC, la anulación y el reembolso son en la **divisa** de la factura: la anulación total crea `isRefund` en USD y la NC genera un abono en USD que se reembolsa con `REFUND` en USD | Verifique la fila `isRefund`/abono en USD y el desglose por moneda; no se reembolsa en Bs una factura en divisa (cap. 13 §5.18, cap. 10 §5.11) |
| La **CxC en USD** de una factura POS a crédito no aparece en la revaluación | La revaluación toma las cuentas monetarias de balance con saldo en la **moneda del sistema** (USD) de asientos POSTED; las CxC en Bs no entran | Revise la pantalla **Revaluación por Diferencia de Cambio**, la fecha, la tasa y los mapeos `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (`fiscal-years:edit`) (cap. 10 §5.11, [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §24) |
| **400** `El crédito y el abono solo se aceptan en la moneda local.` en una venta cobrada en divisa | Se intentó vender a crédito (fiado) o aplicar un abono con una moneda distinta de la local | Cobre el crédito/abono en **Bs**; la venta a crédito sigue en moneda local (cap. 13 §5.16) |
| **400** `El delivery solo admite pagos en la moneda local.` | Se envió un pago en divisa en un reparto de delivery | Cobre el delivery en **Bs**; el delivery no admite divisa en 2.7 (cap. 13 §5.15 y §5.16) |
| Al anular una factura cobrada en divisa, el **efectivo en USD** sigue en caja y el reembolso es en **Bs** | Es el comportamiento esperado: la anulación revierte la factura y el cobro base en Bs y registra el reembolso en **local** (`isRefund`); el cajón conserva la divisa y entrega Bs (valor total neto 0) | Verifique el esperado por moneda y el valor total; el reembolso en divisa no existe (cap. 13 §5.16, cap. 10 §5.9) |
| La **NC** de una factura cobrada en divisa no devuelve dólares | Es el comportamiento esperado: la NC sigue en **moneda local** y genera un **abono**; el reembolso en efectivo es el movimiento `REFUND` local de **Devolver abono** | Reembolse el abono en **Caja (efectivo)** con caja abierta (o déjelo como saldo a favor); nunca en divisa (cap. 13 §5.16) |
| El cliente pide la **factura** de una venta cobrada sin conexión y solo hay un `CONT-…` | El **comprobante de contingencia no es factura**; la factura se emite al **sincronizar** | Sincronice la venta (POS → **«Sincronizar»** o `/pos-offline` → **Cola local**); cuando esté `SYNCED`, imprima la factura real desde **Facturas** del POS o Ventas. El detalle está en `/pos-offline` → **Ventas de contingencia** (cap. 13 §5.17) |
| La **factura** de una venta de contingencia sale a nombre de otro cliente o sin lealtad/crédito | Es el comportamiento esperado: la venta offline se emite al **cliente de contingencia** configurado y **no** admite lealtad, crédito/abono, QR, propina, delivery, descuentos ni precio manual | La factura es una FVE directa normal a nombre del cliente de contingencia; para vender a un cliente identificado o con lealtad/crédito, hágalo online en el POS normal (cap. 13 §5.17) |
| No se puede **anular** ni emitir **NC** de una venta de contingencia que sigue en la cola | Anulación y NC son **solo online** y sobre la **factura ya sincronizada**; una venta en la cola se sincroniza o se descarta con supervisor, y una descartada no tiene factura | Sincronice primero; luego anule o acredite con supervisor y las reglas de plazo/NC de siempre (cap. 13 §5.17, §10) |
| La venta de contingencia **descartada** no aparece en Ventas ni tiene factura | Un descarte con supervisor (`DISCARDED`) **no crea factura** ni asiento; solo deja `PosOfflineSale` `DISCARDED` + `POS_OFFLINE_DISCARD` | No la busque en facturas: revise `/pos-offline` → **Ventas de contingencia** (estado **Descartada**, motivo y autorizador) (cap. 13 §5.17) |
| La **numeración** de la factura sincronizada no coincide con el `CONT-…` | El `CONT-…` es un **código local de contingencia** (secuencia diaria del navegador, máx. 9999/día); **no** consume la serie de facturas. La factura se numera al sincronizar, correlativa y sin huecos/duplicados | Use el `invoiceCode` de la factura como número legal; el `offlineCode` queda mapeado en `PosOfflineSale` y en la auditoría `POS_OFFLINE_SYNC` (cap. 13 §5.17) |
| **400** «El documento requiere «Dimensión 1 — Centro de costo» (líneas 1, 2)…» o «El documento requiere «Proyecto»…» al confirmar la factura | La matriz de **Obligatoriedad** de **Automatización** exige ese objetivo y ninguna regla ni valor capturado lo cubre; no se confirma ni se genera asiento | Cree una regla que lo cubra (o una *catch-all* / centro «por asignar») o desmarque la política; pruébelo en el **Simulador** ([guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md)) |
| La factura no toma la dimensión o el proyecto de una regla de Automatización | La regla está inactiva, la fecha del documento está fuera de su vigencia, no coincide alguna condición o el valor ya venía capturado/rellenado (`EXISTING`) | Revise la regla y el **Simulador**; lo existente no se pisa. La excepción `createFromMultiDelivery` con `isReserve = 'N'` no pasa por las reglas |
| La **NC** no conserva las dimensiones de la factura | La factura origen es anterior a v1 (no tenía dims) o la NC no se creó desde la factura | Emita la NC con **Copiar a → Nota de Crédito** sobre una factura autodimensionada; la herencia copia `projectCode` y `dimension1..5` de la línea origen |

---

## 13. PDF e impresión

Cada documento guardado tiene el botón **Imprimir** en el pie (o en la barra superior). Abre el PDF
del documento con el membrete de la empresa (Perfil de la empresa → logo y datos fiscales) y el
formato **carta** por defecto. Los PDF aceptan **`format=rollo|carta|media-carta`** (si no se
indica, **carta**): **carta** = Letter; **media carta** = **396×612 pt**; **rollo** = **80 mm**
(el PDF rollo sigue en 80 mm aunque el ESC/POS use 58). El **ticket del POS** y el **Corte X /
Cierre Z** usan el **formato de impresión del terminal** (**Rollo**, **Carta** o **Media carta**;
si el terminal no define formato, **rollo**); se obtienen desde el POS o desde la factura/FRV,
sesión y documentos (capítulos 13 y 10).

- El PDF se genera desde el servidor con los datos del documento; no requiere guardar de nuevo.
  **Imprimir no cambia importes, IVA, stock ni asientos**: es el mismo documento, en otro formato
  o por otra salida.
- **Ticket del POS (Incremento 2.4):** con la terminal en **transporte `AGENT`** y formato
  **rollo**, el ticket se imprime en la impresora térmica **ESC/POS** por el agente local y el POS
  avisa **«Ticket enviado a la impresora»**; si la terminal está en **`BROWSER`** o el formato es
  **carta** o **media carta**, se abre el **PDF** en una pestaña (impresión por driver). Si el
  agente falla, el POS **no bloquea**: abre el **PDF equivalente** y avisa **«No se pudo imprimir
  en la impresora: se abrió el PDF para imprimir.»**. El contenido es el mismo del PDF; en el
  rollo ESC/POS los acentos se transliteran a ASCII. El **Corte X** y el **Cierre Z** siguen el
  mismo flujo ([cap. 13 §5.13](13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2) y
  [cap. 10 §5.6](10-tesoreria.md#56-impresión-y-cajón-corte-xz-y-auditoría-de-aperturas)).
- **Zebra/ZPL:** el agente habla **ESC/POS**; una Zebra que solo hable **ZPL** se imprime por el
  **driver/navegador** (`BROWSER`, PDF rollo). No hay ZPL en 2.4.
- Si el navegador bloquea la ventana, aparece una barra de «ventana emergente bloqueada»: habilite las
  ventanas emergentes para el sitio.
- El PDF de una factura anulada muestra su estado **CANCELADA** y referencia la anulación.
- Si la factura del POS llevó **propina**, el PDF (carta, media carta y rollo) muestra
  **«Propina:»** y **«Total a pagar:»** (`total + propina`) **aparte** del total fiscal; el total
  de la factura sigue siendo el de la venta (sin propina) y la propina no integra la base de IVA.
  Con propina 0, el PDF no cambia
  ([cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2)).
- Si la factura del POS lleva **lealtad** (cupón, puntos y/o regalos), el **ticket/PDF** (carta,
  media carta y rollo; también la salida `pos-print` y el agente local) muestra **`Descuento
  cupón:`**, **`Descuento puntos:`** (solo si > 0), las líneas de regalo
  (`Regalo: <artículo> — <motivo>`) y **`Puntos ganados:`** (solo si > 0); el **total** es el ya
  descontado y el IVA/IT se calcula sobre la base
  descontada. En el ticket ESC/POS los acentos se transliteran a ASCII y las líneas largas se
  parten (como el resto del ticket); el PDF conserva acentos y raya. Las ventas **sin lealtad** se imprimen **igual que antes**
  ([cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2)).
- **Factura del reparto de delivery (Incremento 2.6):** el **PDF/ticket de la factura** muestra la
  línea de **servicio de envío** con el nombre del artículo configurado (p. ej. «Envío») y su IVA,
  igual que cualquier línea; **no** muestra propina del cajero. El **Comprobante de entrega**
  (`GET /pos/deliveries/:id/receipt?format=carta|rollo|media-carta`, default **carta**) es un PDF
  **distinto** con cliente, dirección, zona, repartidor, hora prometida, ítems, envío, subtotal/IVA/
  total, política de pago, propina al repartidor (solo si `> 0`) y nota de firma/recibido, y
  referencia la factura cuando existe; **no reemplaza la factura** ni genera asiento, stock o caja
  ([cap. 13 §5.15](13-pos.md#515-delivery-incremento-26-de-fase-2)).
- **Cobro en moneda extranjera (Incremento 2.7):** si la factura del POS se cobró en divisa, el
  **ticket ESC/POS** y el **PDF** muestran en **Pagos** cada pago en su moneda con la **tasa** y el
  **equivalente**, y el **vuelto** en Bs o en la divisa (importes con **2 decimales y punto** en el
  ticket/PDF). En el **ticket ESC/POS** el `×` se translitera a **`x`**: `Efectivo USD 20.00 x
  6.960000` … `= 139.20`; `Vuelto: 39.20 Bs` (o `Vuelto: 5.00 USD (Bs 34.80)`). En el **PDF** se
  conserva `×` en la tabla **Pagos** (`Efectivo | 20.00 USD | × 6.960000 | = 139.20`). El **TOTAL**
  sigue en **Bs** (`TOTAL: 100.00`). En la **pantalla** del POS
  se ve con coma decimal (`Efectivo USD 20,00 × 6,960000 = Bs 139,20`; `Vuelto: Bs 39,20`). Sin
  pagos en divisa, el ticket y el PDF son **idénticos** a 2.6. El **post-venta** (`GET
  /pos/invoices/:id/post-sale`) y `GET /sale-invoices/:id` (solo facturas POS) publican `payments[]`
  con moneda, tasa, base, recibido y vuelto
  ([cap. 13 §5.16](13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2)).
- **Factura en moneda extranjera (Incremento 2.7-b):** el ticket ESC/POS y el PDF de la factura
  muestran la **moneda** de la factura (`Moneda: USD`) y el **total en la divisa** (`TOTAL: 4.02`)
  con la fila `Total en BOB:` del equivalente base (`27.98`); el post-venta y `GET
  /sale-invoices/:id` publican la moneda, la tasa, `totalInBaseCurrency`, `balanceDue` y
  `payments[]` en la divisa. La **NC** y el **reembolso** se muestran en la divisa. Sin factura en
  divisa, el ticket y el PDF son idénticos a 2.9 (cap. 13 §5.18).
- **Contingencia offline (Incremento 2.9):** el **comprobante de contingencia** (`CONT-…`) es un
  HTML **no fiscal** que se imprime o guarda como PDF desde el navegador (`Imprimir` → «Guardar
  como PDF» en el diálogo); **no lleva número de factura ni serie** y no reemplaza a la factura.
  La **factura** (FVE directa) se emite al **sincronizar** y se imprime/consulta como cualquier
  factura POS (ticket/PDF del terminal). Si la venta se **descarta** con supervisor, no hay
  factura que imprimir. Detalle en
  [cap. 13 §5.17](13-pos.md#517-contingencia-offline-incremento-29-de-fase-2).

---

## 14. Checklist rápido de una venta completa

1. Cotización creada y enviada al cliente (opcional).
2. Pedido confirmado con el cliente.
3. Entrega generada, lote/serie asignado y documento cerrado (stock descontado).
4. Factura emitida con moneda y descuentos revisados: **FRV** si hubo entrega (es la factura final del
   circuito) o **FV** directa/manual si no hubo entrega.
5. PDF enviado al cliente.
6. Cobro registrado y aplicado a la factura (total o parcial).
7. Si hubo corrección: NC/ND o devolución según corresponda; si fue error dentro del plazo, anulación.
8. Verifique en **Informes → Reportes → Ventas** y en **Aging** que la operación quedó reflejada
   (capítulo 11).
9. **Si la venta se cobró sin conexión (contingencia):** sincronice la cola (`/pos-contingency` o
   `/pos-offline`), confirme que la venta quedó `SYNCED` con su **factura** (el `CONT-…` no es
   factura), y que cualquier conflicto se resolvió o se descartó con supervisor. La factura
   sincronizada se consulta en **Facturas de Venta** como cualquier venta POS (cap. 13 §5.17).
10. **Si la factura del POS se emitió en moneda extranjera (2.7-b):** confirme que la factura y
    sus pagos están en la **divisa** elegida (p. ej. USD) con su **tasa congelada**, que los
    importes de la factura son en divisa y sus columnas base en Bs, que el **pago** se hizo solo
    en esa divisa (vuelto en USD) y que, si quedó a **crédito**, el saldo es la **CxC ME** en USD
    (cupo evaluado en Bs). La **anulación/NC** y el **reembolso** son en la divisa; la CxC en
    USD se revalúa con **Revaluación por Diferencia de Cambio** (cap. 13 §5.18, cap. 10 §5.11).

---

[← Volver al índice del Tomo 2](indice-tomo-2.md) · [Siguiente: 07 · Compras →](07-compras.md)
