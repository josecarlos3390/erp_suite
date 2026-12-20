# 07 · Compras: del requerimiento al pago

> **Tomo 2 — Operación y reportes.** Este capítulo cubre el ciclo de abastecimiento: solicitud,
> cotización, orden de compra, recepción, factura de reserva de compra (FRC), factura de compra,
> notas, devoluciones, precios de entrega (landed cost), retenciones y pagos a proveedores.
>
> Pantallas verificadas contra el entorno de UAT con la empresa **Comercial UAT2 S.R.L.**, sucursal
> **SUC-01**. Documentos de ejemplo: **PDC-1, REC-1, FRC-1, FCP-3, FCP-10, NCC-1, NDC-1, DVC-1,
> PDE-1, PAG-1 y PAG-2**.

---

## 1. Antes de empezar

### 1.1 Permisos necesarios

| Pantalla | Permiso del módulo | Acciones |
|----------|--------------------|----------|
| Solicitudes | `purchase-requests` | `view`, `create`, `edit`, `approve`, `reject`, `cancel` |
| Cotizaciones | `purchase-quotations` | `view`, `create`, `edit`, `confirm`, `cancel`, `close` |
| Órdenes | `purchase-orders` | `view`, `create`, `edit`, `confirm`, `cancel`, `close` |
| Recepciones | `purchase-receipts` | `view`, `create`, `edit`, `confirm`, `cancel`, `close` |
| Facturas de compra | `purchase-invoices` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Facturas de reserva | `purchase-reserve-invoices` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Devoluciones | `purchase-returns` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Notas de crédito/débito | `purchase-credit-notes` / `purchase-debit-notes` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Precios de entrega | `landed-costs` | `view`, `create`, `edit`, `delete` |
| Pagos efectuados | `outgoing-payments` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Tipos de retención | `withholding-taxes` | `view`, `create`, `edit` |

Un `ADMIN` tiene `*:*`; un `USER` necesita que se le conceda cada módulo en **Roles** (cap. 05). Si
no ve una opción del menú es por permisos, no por falta de datos.

> **Confirmar una FRC en borrador** usa el endpoint de la familia de facturas de compra
> (`POST /purchase-invoices/:id/confirm`), que exige el permiso **`purchase-invoices:confirm`** (no el
> de `purchase-reserve-invoices`). Sin ese permiso, la FRC en borrador muestra el aviso y **no** el
> botón **Confirmar**; el backend también responde 403.

> Algunos módulos **no vienen** en la configuración por defecto del rol `USER` (por ejemplo
> `purchase-debit-notes` y `withholding-taxes`). Si su rol no los tiene, pida que se los concedan en la
> matriz de **Roles**.

### 1.2 Condiciones previas

- **Proveedor activo** en **Datos Maestros → Partners** (UAT2 usa `SUP-0001` y `SUP-0002`).
- **Sucursal del usuario** y **serie de numeración** del tipo de documento (por ejemplo `PDC-2026`,
  `REC-2026`, `FRC-2026`, `FCP-2026`).
- **Tipo de cambio del día** si el proveedor factura en USD (mismo bloqueo que en ventas).
- Para retenciones: al menos un **tipo de retención** activo en **Administración → Maestros → Tipos de
  Retención**. En UAT2 existen **IT 3 %** y **RC-IVA 13 %**.

---

![Navegación del módulo Compras](img/07-navegacion-compras.png)

## 2. El ciclo de compra

| Paso | Documento | Para qué sirve | Stock | Asiento |
|------|-----------|----------------|-------|---------|
| 1 | **Solicitud** (SCP) | Pedido interno de un sector; se aprueba o rechaza. | No | No |
| 2 | **Cotización de compra** (COC) | Oferta del proveedor; se compara y se convierte. | No | No |
| 3 | **Orden de compra** (PDC) | Compromiso con el proveedor. | No | No |
| 4 | **Recepción** (REC) | Ingreso físico de la mercadería. | **Sí** (ingresa) | Sí: D Inventario / C GRIR (neto). Si nace de una **FRC**, C **Mercaderías en Tránsito** (ALLOCATION) en vez de GRIR (y FX si la tasa cambia) |
| 5 | **F. Reserva de Compra** (FRC) | Documento **fiscal** de la compra: registra el IVA crédito y la deuda. Es la **factura final** del circuito con recepción. Nace **Borrador** si viene de OC/Recepción/Cotización: hay que **Confirmar**. | No (ya ingresó en la recepción); si es de avance, tampoco (la ingresa la recepción) | Sí: D GRIR (o **ALLOCATION** si es de avance) + D IVA Crédito / C CxP; desde recepción, la diferencia de precio va a **Diferencia de Precio en Compras** y la de tasa a **Diferencia de Cambio** |
| 6 | **Factura de compra** (FCP) | Factura de la compra **directa, sin recepción**: mueve stock y contabiliza. Con recepción no se emite: la factura es la **FRC**. | Sí (compra directa) | Sí (compra directa) |
| 7 | **Notas / devolución** | Corrigen importes o devuelven mercadería. | Devolución sí | Sí |
| 8 | **Precio de entrega** (PDE) | Capitaliza flete, seguro, aduana en el costo. | Ajusta costo | Sí |
| 9 | **Pago** (PAG) | Cancela la deuda o deja anticipo. | No | Sí |

> **Regla de oro.** La **FRC es la factura** de la compra **con recepción**: entra al libro de IVA de
> compras, reconoce el crédito fiscal **según el indicador de impuesto de cada línea** y **cierra la
> cadena** (no hay una factura final posterior). La **FCP** es la factura de la compra **directa, sin
> recepción**: mueve el stock y contabiliza. La FCP desde una recepción está **deshabilitada** (T865):
> con recepción, emita la **FRC**.
>
> **Importación (2026-12-20).** Hay dos circuitos válidos según cuándo llegue la factura del
> proveedor: **A) OC → FRC → Recepción** (factura antes de la mercadería: la FRC debita *Mercaderías
> en tránsito* y la recepción la netea) y **B) OC → Recepción → FRC** (mercadería antes de la
> factura: la recepción acredita *GRIR* y la FRC lo limpia por el costo recibido). Ambos terminan en
> la **FRC** (la factura final) y comparten el **Precio de Entrega**. Paso a paso en §4.2.

---

## 3. Solicitudes y cotizaciones

### 3.1 Solicitudes de compra

1. **Compras → Documentos → Solicitudes → + Nueva Solicitud**.
2. Complete solicitante, sucursal, fecha, prioridad y las líneas (artículo, cantidad, fecha
   requerida, notas).
3. Guarde. La solicitud queda **Abierta/Pendiente** y pasa a la bandeja de **Trabajo → Aprobaciones**
   si hay reglas de aprobación configuradas.
4. Un usuario con permiso `approve`/`reject` la **aprueba** o **rechaza** con comentario.

![Lista de solicitudes de compra](img/07-solicitudes-lista.png)

### 3.2 Cotizaciones de compra

- **Compras → Documentos → Cotizaciones → + Nueva Cotización**: proveedor, fecha, moneda, validez y
  líneas con precio. Registra la oferta; no compromete nada.
- Desde una cotización aprobada use **Copiar a** al destino del circuito: **Orden de compra**,
  **Recepción** (circuito con recepción), **F. Reserva de compra** o **Factura de compra** (compra
  directa sin recepción).
- La lista y el formulario son análogos al ciclo de ventas: estados **Abierta / Cerrada /
  Cancelada**.

![Lista de cotizaciones de compra](img/07-cotizaciones-lista.png)

---

## 4. Órdenes de compra

1. **+ Nueva Orden** (o **Copiar a → Orden** desde una cotización).
2. Cabecera: **Proveedor, Sucursal, Almacén, Fecha, F. Contab., Moneda/Tasa, Condiciones de pago,
   Comprador, Proyecto, Notas**.
3. Líneas: artículo, cantidad, precio, **Dto. %/monto** por línea, impuesto (indicador del artículo),
   almacén, dimensiones y campos personalizados.
4. Guarde. La orden nace **Abierta** y se puede **Confirmar** (si el flujo lo exige).

La lista muestra **Proveedor, Fecha, Estado, Progreso (Recepción / Factura), Total y Dto.
Cabecera**. El **Progreso** se calcula con las recepciones y facturas activas: **Pendiente**,
**Parcial** o **Completa**.

![Lista de órdenes de compra](img/07-ordenes-lista.png)

![Detalle de la orden](img/07-orden-detalle.png)

### 4.1 Copiar a desde la orden

Con la orden guardada, el pie muestra **Copiar a**:

- **Recepción de mercadería:** ingresa el stock de lo pendiente.
- **F. Reserva de compra (FRC):** registra la factura fiscal **sin mover stock**. Es la **factura
  final** del circuito con recepción. Si la crea desde la orden, nace en **Borrador**: ábrala y pulse
  **Confirmar** para contabilizarla (§6.5).
- **Factura de compra:** para la compra **directa, sin recepción** (mueve stock y contabiliza). Si la
  orden ya tiene recepción, la factura es la **FRC**: la factura de compra desde recepción está
  deshabilitada (T865).

![Menú Copiar a de una orden de compra](img/07-orden-copiar-a.png)

> Si una opción aparece deshabilitada, el texto inferior explica el motivo (por ejemplo, cantidades
> ya recepcionadas o facturadas por completo).

> **FRC de avance pendiente.** Si la orden ya tiene una **FRC de avance activa** con cantidades
> pendientes por recibir, la **Recepción de mercadería** directa desde la orden (y la consolidación
> multi-pedido) se **bloquea** con un aviso que nombra la FRC: en ese circuito la mercadería se
> recibe **desde la FRC**. Si la FRC es parcial (por ejemplo 4 de 10), la orden queda abierta con 6
> pendientes y el resto sí se puede recibir desde la orden.

### 4.2 Importación: los dos circuitos (OC → FRC → Recepción y OC → Recepción → FRC)

Los dos circuitos comparten la **orden** y el **Precio de Entrega**; cambian el orden de la FRC y la
recepción. En ambos, la **FRC es la factura final** y la **recepción** es el único documento que mueve
el stock.

**A) OC → FRC (avance) → Recepción** — la factura del proveedor llega antes que la mercadería.

1. **Orden de compra** con el **Proyecto** (código de importación) y las dimensiones de la línea.
2. Desde la orden: **Copiar a → F. Reserva de Compra**. La FRC nace **Borrador** (sin asiento ni
   stock) y descuenta de la orden la cantidad facturada. Si el precio del proveedor difiere del de la
   orden, **edite el precio en el borrador** (§6.6) antes de confirmar: el costo de la FRC y el de la
   recepción siguen ese precio.
3. Abra la FRC y pulse **Confirmar**. La FRC queda **Cerrada** y contabiliza:
   *D Mercaderías en tránsito + D IVA Crédito / C Cuentas por Pagar*. **No mueve stock.**
4. Desde la FRC: **Copiar a → Recepción de Mercadería** (o cree la recepción manual desde la FRC).
   Indique la cantidad recibida (puede ser **parcial**). La recepción ingresa el stock **al costo de
   la FRC** y contabiliza *D Inventario / C Mercaderías en tránsito*. Si la orden tenía un proyecto,
   la recepción lo hereda y lo lleva al asiento; las dimensiones de la línea de recepción se
   conservan en el asiento (en inventario solo viaja el proyecto).
5. La orden actualiza **Recibido** y **Facturado** (`Parcial`/`Completa`); una misma FRC **no se
   puede recibir dos veces**. Si la FRC es parcial y la orden sigue abierta, el resto puede recibirse
   desde la orden.
6. Si hubo fletes, seguro o aduana: desde la **recepción**, **Copiar a → Precio de Entrega** (§9).
7. Pague la FRC (**Copiar a → Pago**). La cadena termina en la FRC.

**B) OC → Recepción → FRC** — la mercadería llega antes que la factura.

1. **Orden de compra** con el proyecto.
2. Desde la orden: **Copiar a → Recepción**. La recepción ingresa el stock **al costo de la orden** y
   contabiliza *D Inventario / C GRIR*. Lleva el proyecto de la cabecera a todas las líneas del
   asiento y las dimensiones de la línea de recepción a las cuentas de resultado.
3. Desde la recepción: **Copiar a → F. Reserva de Compra**. La FRC nace **Borrador** y **conserva el
   costo con el que se recibió** la mercadería. Si la factura del proveedor difiere (descuento,
   cantidad o precio), **edite el precio/descuento en el borrador**: el costo de inventario **no se
   mueve**; la diferencia va a la cuenta de **Diferencia de Precio en Compras**.
4. Pulse **Confirmar** en la FRC. La FRC limpia el **GRIR por el costo recibido** (prorrateado por la
   cantidad facturada), reconoce el IVA y la deuda; la diferencia de precio va a **Diferencia de
   Precio en Compras** y, si la tasa de la FRC es distinta a la de la recepción, la diferencia de
   cambio va a **Diferencia de Cambio** (ganancia o pérdida).
5. Si la FRC es **parcial**, el GRIR que queda corresponde a las unidades aún **no facturadas** y se
   limpia cuando se facturen; no es un error.
6. Si hubo gastos de importación: **Copiar a → Precio de Entrega** desde la **recepción** (§9).
7. Pague la FRC.

> **Diferencia de precio y de cambio (regla).** El costo del inventario es el de la **recepción**
> (o el de la FRC en el circuito A). La FRC solo reconoce la deuda y el IVA; lo que la factura
> difiera del costo recibido no se capitaliza ni se descapitaliza: va a **Diferencia de Precio en
> Compras**. La diferencia entre la tasa de la recepción y la de la FRC (fechas distintas) va a
> **Diferencia de Cambio** (ganancia o pérdida), sin dejar residuos en GRIR ni en Mercaderías en
> Tránsito. En el circuito A, si la tasa de la recepción difiere de la de la FRC, el inventario entra
> a la tasa de la recepción y *Mercaderías en tránsito* se acredita a la tasa histórica de la FRC,
> con la diferencia en **Diferencia de Cambio**.

---

## 5. Recepciones de compra

### 5.1 Registrar la recepción

1. **Compras → Documentos → Recibos → + Nueva Recepción** o **Copiar a → Recepción** desde la orden.
2. Elija la **orden de compra** de origen (si aplica). El sistema propone las líneas y cantidades
   pendientes.
3. Ajuste cantidades recibidas y el **almacén**. La recepción es el documento que **ingresa el
   stock** y registra el asiento **D Inventario / C GRIR** por el neto (sin IVA). Si la recepción
   nace de una **FRC**, acredita **Mercaderías en Tránsito** en lugar de GRIR (§5.3). Si la orden o
   la FRC traen proyecto/dimensiones, la recepción los hereda y los lleva al asiento.
4. **Confirmar** la recepción: mueve stock y contabiliza. Queda **Cerrada** y no editable.

La lista muestra **Código, Sucursal, Orden de compra, Proveedor, Fecha, Estado, Facturación, Moneda**.
La columna **FACTURACIÓN** indica si ya tiene FRC/factura (**Facturado**) y el **ESTADO** avisa de
devoluciones parciales («Parcial devuelto»).

![Lista de recepciones](img/07-recibos-lista.png)

### 5.2 Lote y serie en la recepción

Si el artículo tiene **lote** o **serie**, la recepción exige la asignación (igual que en ventas):

1. Pestaña **Detalle** → **Asignar lotes/series** en la línea.
2. Indique lote/serie y cantidad hasta completar la cantidad recibida.
3. **Guardar asignación** y confirme la recepción.

![Líneas de la recepción con lote y serie](img/07-recibo-lineas.png)

Para **consultar** la asignación después: abra el documento en solo lectura, pestaña **Detalle**,
localice los chips **Lote:** / **Serie:** de cada línea y pulse **Ver asignación (solo lectura)**. El
diálogo muestra cantidad, almacén, progreso y vencimiento/estado, sin permitir cambios.

![Asignación de lote/serie en una recepción](img/07-recibo-asignacion.png)

### 5.3 Recibir desde una FRC (circuito A) y recepción manual

La recepción del circuito **OC → FRC → Recepción** se crea desde la **FRC** (ya **confirmada**):

- **Copiar a → Recepción de Mercadería** (recepción multi, una o varias FRC) o el alta **manual**
  desde la FRC (un solo documento). El sistema propone las cantidades pendientes de la FRC.
- La recepción **hereda de la FRC** el proyecto, la orden de compra y sus líneas: al confirmarse
  actualiza **Recibido**, el **pendiente** y el **estado/progreso de la OC** (igual que la recepción
  multi). Ya **no** queda como una recepción «manual» suelta que dejaba la orden en `Pendiente`.
- **Cantidades:** el pendiente de la OC es `cantidad − max(recibido, facturado)` y **nunca** queda
  negativo. Una FRC de avance ya descontó su parte al crearse: la recepción **no la descuenta dos
  veces**.
- **Parciales:** puede recibir 4 de 10 y luego el resto. Si la FRC es de 10 y recibe 4, la OC queda
  `Parcial` con `Recibido 4` / `Facturado 10`; la segunda recepción de 6 cierra la línea. La **misma
  FRC no se puede recibir dos veces**: el segundo intento responde `Cantidad excede pendiente…`.
- **Costo:** la recepción usa el **costo de la FRC** (no el precio de la orden). Si la FRC es parcial,
  solo recibe la cantidad indicada y el costo se prorratea por cantidad.
- **FRC en borrador (o anulada):** no se puede recibir. Confirme primero la FRC (`La Factura de
  Reserva de Compra FRC-… no está emitida (estado DRAFT): confírmela antes de recibir la
  mercadería.`; una FRC anulada responde con estado `CANCELLED`).
- **Proyecto y dimensiones:** la cabecera de la recepción hereda el proyecto de la FRC si no se
  envía; la línea copia proyecto, dimensiones y cuenta de la línea de la FRC. El asiento de la
  recepción lleva el proyecto en **todas** las líneas y las dimensiones en las cuentas de resultado
  (el inventario conserva el proyecto y se sanea de dimensiones).
- **Tasa distinta (circuito A):** si la FRC se emitió a una tasa y la recepción se fecha a otra, el
  inventario entra a la **tasa de la recepción**, *Mercaderías en tránsito* se acredita a la **tasa
  histórica de la FRC** y la diferencia se reconoce como **Diferencia de Cambio** (ganancia o
  pérdida). A la misma tasa, el tránsito netea exactamente a 0.

---

## 6. Factura de Reserva de Compra (FRC) — el documento fiscal

La FRC es la **factura fiscal de la compra** y la **factura final del circuito con recepción**. Se crea
desde la **recepción** (**Copiar a → F. Reserva de Compra**) o desde la orden/cotización. Las FRC
creadas desde la orden, la recepción o la cotización nacen en **Borrador** y se **confirman** desde la
propia pantalla (§6.5); las manuales se emiten directas.

### 6.1 Qué registra

- **D GRIR** (o **D Mercaderías en tránsito** si la FRC es de **avance**, es decir, no nace de una
  recepción). En una FRC **desde recepción**, el débito a GRIR se hace por el **costo recibido**
  prorrateado por la cantidad facturada, no por el neto facturado.
- **D IVA Crédito** por el IVA que corresponda **según el indicador de cada línea**.
- **C Cuentas por Pagar** por el total (CxP M/E si la factura es en moneda extranjera).
- **Diferencia de precio:** si el neto facturado difiere del costo recibido (descuento de línea,
  mayor cantidad o precio distinto), la diferencia va a **Diferencia de Precio en Compras**
  (`PRICE_VARIANCE`): débito si la factura es mayor que lo recibido, crédito si es menor. El costo
  de inventario **no se mueve**.
- **Diferencia de cambio:** si la tasa de la FRC difiere de la de la recepción, se reconoce en
  **Diferencia de Cambio** (ganancia o pérdida), de modo que GRIR quede en 0 en moneda base.
- Entra siempre al **libro de IVA de compras** (la FRC es fiscal aunque el campo «entra en libros»
  venga desactivado desde el payload: el alta lo fuerza).

### 6.2 IVA según el indicador de la línea (exenta sin IVA)

El IVA **no está hardcodeado**: sale del **indicador de impuesto** del artículo/línea.

- Línea con indicador **IVA 13 %** → se agrega la línea de IVA crédito y la CxP incluye el IVA.
- Línea **EXENTO** o **TASA_CERO** → **sin IVA**; la CxP queda por el neto. El pie lo muestra con
  «IVA (0 %)».

Ejemplo real **FRC-4**: una línea de `ART-MP-02` con indicador **EXENTO** al 0 %; el pie muestra
**IVA (0 %) 0,00** y el total igual al subtotal.

![FRC con línea exenta (sin IVA)](img/07-frc-exenta.png)

### 6.3 Consultar la FRC

La ficha de la FRC muestra la cadena de origen (**Recepción REC-1 → Factura Reserva FRC-1**), el
banner «Esta factura está cerrada y no puede modificarse», los totales y **Copiar a** con
**Recepción de Mercadería**, **Pago** y **Nota de Crédito**. La lista muestra **Recepción, Proveedor,
Fecha, Total, Pagado, Estado**.

![Lista de FRC](img/07-frc-lista.png)

![Detalle de la FRC](img/07-frc-detalle.png)

### 6.4 La cadena termina en la FRC

En el circuito **con recepción**, la **FRC es la factura final**: es la misma factura de reserva de
compra; **no existe una FCP posterior**. La FRC:

- **No mueve stock** (ya lo hizo la recepción).
- **Contabiliza una sola vez** la deuda y el IVA crédito (no duplica asiento ni libro).
- Cierra el GRIR que abrió la recepción; los pagos, notas de crédito y devoluciones se cuelgan de ella.

> **Para no duplicar:** si su proveedor entrega factura fiscal y usted ya emitió la FRC, **no cargue
> otra factura** por el mismo hecho: la FRC es la factura.
>
> **Legado.** Los documentos de UAT2 que nacieron del flujo retirado «factura final desde la FRC» (por
> ejemplo **FCP-1** y **FCP-4**, creados desde su FRC) siguen siendo **legibles y cancelables**; no se
> borran y **no duplican stock, asiento ni libros**. El mapa de trazabilidad de esos documentos
> históricos sigue mostrando su cadena, pero ese flujo **ya no se emite** (retirado el 2026-12-16).
> Las instalaciones nuevas y la producción nacen limpias.

### 6.5 Confirmar una FRC en borrador

Las FRC creadas desde una **orden**, una **recepción** o una **cotización** nacen en estado
**Borrador** (el documento fiscal aún **no** se contabilizó). La pantalla lo avisa con un banner
«Esta factura de reserva está en borrador: aún no se contabilizó…».

1. Abra la FRC desde el listado (**Editar** o el ojo de ver; el estado se muestra como **Borrador**).
2. Revise cabecera, líneas, precio, descuento, impuesto, proyecto y retenciones. Si corrige algo,
   **Guarde cambios** (el botón Confirmar se deshabilita mientras haya cambios sin guardar).
3. Pulse **Confirmar** en la banda de acciones. Confirme el diálogo («¿Confirmar factura de reserva?»).
   - La FRC se contabiliza (asiento y, si corresponde, IVA/CxP) y queda **Cerrada**.
   - Si la regla de aprobación del tipo está activa y falta la aprobación, el backend responde el
     error y la FRC **sigue en Borrador** (no se cierra ni se pierde lo guardado).
   - Si no tiene el permiso `purchase-invoices:confirm`, el botón no aparece y el banner explica qué
     permiso solicitar.
4. Un documento en **Borrador** **no** ofrece **Anular factura**, **Copiar a** ni **Generar pago**:
   no tiene efectos que revertir ni se puede recibir/pagar/copiar antes de emitirlo. Para descartarlo,
   edítelo o déjelo sin confirmar (no contabiliza).

> También se confirma una FRC desde el listado con **Editar → Confirmar**; el estado **Borrador** no
> aparece en el filtro de estado (se ve en «Todos»).

### 6.6 Editar precio y descuento en el borrador

Mientras la factura está en **Borrador** (o en una FCP `Abierta` **no contabilizada**) se puede
corregir el **precio unitario**, la **cantidad**, el **descuento** (% o monto) y el **indicador de
impuesto** de cada línea:

1. Abra el documento en edición y modifique la línea.
2. **Guarde cambios**. El sistema recalcula el neto, el IVA y el total, y también el **costo** de la
   línea y de la cabecera.
3. Pulse **Confirmar** (en la FRC) o confirme la factura (en la FCP).

Qué espera de cada caso:

| Documento | Qué pasa con el costo al editar precio/descuento |
|---|---|
| **FRC desde OC** (avance) | El costo de la FRC (y el de la recepción posterior) sigue al precio editado: *Mercaderías en tránsito* se debita por el costo capitalizable y la recepción lo netea. |
| **FCP directa** (sin recepción) | El costo de la línea sigue al precio/descuento: el débito a Inventario y el kardex usan el **mismo** costo. |
| **FRC desde recepción** | El **costo de inventario se conserva** (es el de la recepción). Lo que cambie el precio/descuento/cantidad facturada va a **Diferencia de Precio en Compras**; GRIR se limpia por el costo recibido. Editar la cantidad de una FRC parcial mantiene el costo unitario de la recepción y ajusta el `totalCost` a `costo unitario × cantidad facturada`. |

> Una factura **ya contabilizada** no se corrige por esta vía: use **Nota de Crédito** o **Anular**
> según el plazo (cap. 11). En una FRC desde recepción, el precio editado es el **precio facturado**
> (el que va a CxP/IVA), no el costo de inventario.

---

## 7. Facturas de compra

### 7.1 Creación

La **FCP** es la factura de la **compra directa, sin recepción**: mueve stock y contabiliza. Con
recepción, la factura es la **FRC**; la FCP desde recepción está **deshabilitada** (T865).

- **Compra directa desde orden/cotización** (**Copiar a → Factura de compra**): factura fiscal normal
  de una compra sin recepción; mueve stock y contabiliza.
- **Manual:** **Compras → Documentos → Facturas de Compra → + Nueva Factura**, con
  `entersPurchaseBooks` y `creditUse` configurables.

> **Borrador, precio y costo (2026-12-20).** La FCP creada desde una orden o cotización nace
> **Borrador**. Mientras no se confirme puede **editar el precio** (y cantidad/descuento/impuesto):
> al guardar se recalculan `costo` y `total`, y el débito a Inventario coincide con el kardex. Si la
> orden tiene un precio distinto del proveedor, puede corregirlo en el borrador (o enviar
> `items[].price` al crear desde la orden). Una FCP `Abierta` con asiento contabilizado ya no se
> edita (T718): use Nota de Crédito o Anulación.

> **Proyecto y dimensiones automáticos (2026-12-19).** Las reglas de **Configuración de
> Dimensiones → Automatización** (tipo de documento `PURCHASE_INVOICE`) completan **Proyecto**
> (`projectId` de cabecera y `projectCode` en las líneas) y **Dimensiones 1..5** al **confirmar**
> la factura de compra (incluidas las altas que nacen confirmadas). El **borrador no se
> autodimensiona**: se resuelve al confirmar, con condiciones como **proveedor** (`partnerId`),
> **grupo/categoría** del ítem, almacén, sucursal o proyecto. Lo capturado o rellenado antes por
> «Relleno automático» **prevalece**. El asiento de la factura de compra **ahora sí** lleva
> `dimension1..5` en las líneas de resultado (**servicio/gasto**) y `projectCode`/`projectId` en
> **todas** sus líneas; antes contabilizaba sin dims ni proyecto. En una compra de **artículo
> inventariable**, la línea va a **INVENTARIO** (activo) y las dimensiones se sanitizan por diseño:
> al asiento solo viaja el **proyecto** (la dimensión sí queda en la línea de la factura). Paso a
> paso y ejemplos en la
> [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md); qué llega al mayor
> en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §3.

### 7.2 Cabecera: uso del crédito fiscal

En la cabecera encontrará **Uso del crédito fiscal** con tres opciones:

| Opción | Significado |
|--------|-------------|
| **Gravado (100 % crédito)** | Todo el IVA es crédito fiscal. |
| **Exento (0 % crédito)** | Sin crédito fiscal. |
| **Mixto (prorrateo)** | Se prorratea en el Form 200 (operaciones gravadas / total). |

Además, el interruptor **«Entra al libro de compras»** decide si la factura aparece en los libros y
aporta crédito fiscal. Si lo desactiva, el asiento **no computa IVA crédito** y el documento no
aparece en el libro de compras/IVA.

### 7.3 Retenciones IT y RC-IVA

Las retenciones se cargan en la factura: **FRC** cuando hubo recepción o **FCP** en la compra directa.
En la pestaña **Otros datos → Retenciones** se agregan las retenciones que la empresa practica al
proveedor. Cada retención es una línea con:

- **Tipo de retención** (IT 3 %, RC-IVA 13 %, IUE 5 % según los tipos activos).
- **Modalidad de cálculo:**
  - **Gross-down (sobre el monto facturado)**: base = importe facturado; retenido = base × tasa.
  - **Gross-up (sobre el neto a recibir)**: se parte del neto del contrato y el bruto se deriva
    (`bruto = neto / (1 − tasa)`).
- **Base imponible (Bs)**, **Tasa (%)** y **Monto retenido (Bs)**. El botón **Usar total factura**
  carga el total como base de las retenciones pendientes.

Ejemplo real **FCP-3** (factura de 400,00 con dos retenciones): **IT 3 %** base 400,00 → **12,00**;
**RC-IVA 13 %** base 400,00 → **52,00**.

![Retenciones en la factura de compra](img/07-factura-retenciones.png)

La lista de facturas muestra **Proveedor, Fecha, Moneda, Total, Dto. Cabecera, Pagado, Estado**. Una
factura con retenciones sigue mostrando su **total**; las retenciones se ven dentro del documento y
en el **libro de retenciones practicadas** (capítulo 11).

![Lista de facturas de compra](img/07-facturas-lista.png)

> La lista incluye **FCP-1** y **FCP-4**, documentos legados de UAT2 creados por el flujo retirado
> «factura final desde la FRC»; siguen legibles y cancelables y no duplican stock, asiento ni libros.

### 7.4 Copiar a desde la factura

Con la factura guardada, **Copiar a** ofrece **Pago**, **Nota de Crédito** y **Nota de Débito**, y
los tooltips explican cuándo cada uno está disponible (p. ej. «anular o acreditar»).

![Menú Copiar a de una factura de compra](img/07-factura-copiar-a.png)

---

## 8. Notas y devoluciones de compra

- **Nota de Crédito de compra (NCC):** acredita total o parcialmente una factura; se crea desde la
  factura (**Copiar a → Nota de Crédito**). Reduce la deuda y el IVA crédito.
- **Nota de Débito de compra (NDC):** cargo posterior del proveedor.
- **Devolución de compra (DVC):** nace de la **recepción** (**Copiar a → Devolución**), devuelve
  mercadería y descuenta stock. No nace de la nota de crédito.

Las tres listas tienen el mismo patrón: filtros por estado/sucursal, columnas de documento, moneda,
total y estado, y consulta del detalle en solo lectura.

---

## 9. Precios de entrega (landed cost)

Capitaliza los gastos de una importación (flete, seguro, aduana, despacho) en el costo de la
mercancía recibida.

1. **Nace de una recepción**: abra la recepción y use **Copiar a → Precio de Entrega**. También está
   disponible cuando la recepción **nació de una FRC** (circuito A: OC → FRC → Recepción), no solo en
   el circuito B. El documento hereda el **Proyecto** de la recepción (puede cambiarlo por uno
   activo de la empresa; un proyecto ajeno responde 400).
2. **Gastos:** use **«Cargar gastos del proyecto»** para traer los gastos ya facturados del proyecto
   o **«Agregar gasto»** para una línea manual (aún sin factura). Cada línea lleva tipo de gasto,
   cuenta contable, descripción, importe, **moneda del gasto**, criterio de reparto
   (`IGUAL`/`CANTIDAD`/`PESO`/`VOLUMEN`/`VALOR`), y origen (factura + línea o manual).
3. **Qué gastos se listan y por qué:** el selector ofrece **solo líneas de gasto** de facturas del
   proyecto no anuladas — fletes, seguros, aduana, servicios — tanto de **Facturas de Compra** como de
   **FRC de servicios** con cuenta contable. **No** ofrece artículos **inventariables**: la mercadería
   ya se capitalizó al recibirla y volver a cargarla la capitalizaría dos veces. Una factura cuyas
   líneas son todas inventariables no aparece. Las líneas ya aplicadas en otro Precio de Entrega se
   ven como aplicadas y no se pueden volver a capitalizar.
4. **Moneda e importe (USD):** cada gasto se muestra y edita en **su moneda** (la de su factura; la
   del documento si es manual). La columna **Moneda** lo indica y el selector muestra el importe en
   su moneda y, si difiere, su equivalente en moneda base. El **pie** y el **resumen** se expresan en
   **moneda base** (Bs), que es el importe que se reparte y capitaliza. Ejemplo: recepción en USD
   (TC 6,96) con una factura de gasto en Bs de 300 → la fila muestra `300 BOB` y el total de gastos
   **300 Bs** (no 2 088). Un gasto manual en USD 100 se convierte una sola vez: **696 Bs**. Si la
   factura de gasto es en USD con una tasa distinta a la de la recepción, manda el importe en base de
   la **factura**.
5. **Proyecto y dimensiones:** el asiento lleva el **proyecto en todas las líneas**. El gasto
   trazado a una factura hereda de ella el proyecto y las **dimensiones** (por ejemplo `CC-AUD`), que
   se acreditan en la cuenta de gasto; el débito a **Costo de Ventas** lleva las dimensiones de la
   **línea de recepción** (`CC-REC`); el débito a **Inventario** conserva el proyecto y no lleva
   dimensiones (se sanean por diseño).
6. **Reparto:** el sistema calcula cuánto va **a inventario** (mercadería aún en stock) y cuánto **a
   costo de ventas** (ya vendida) según la existencia al aplicar. Puede revisar el reparto en el
   **preview** antes de guardar; la diferencia debe dar 0.
7. **Aplicar:** actualiza el costo de la recepción, el costo promedio del inventario y el kardex, y
   contabiliza *D Inventario + D Costo de Ventas / C cuenta de gasto*. La **cabecera de la recepción**
   queda con su costo total actualizado (suma de sus líneas). El Precio de Entrega queda **Aplicado**
   y solo se puede **anular** con motivo (revierte costo, kardex y asiento, y devuelve el total de la
   recepción a la suma de sus líneas).
8. **No se puede capitalizar dos veces el mismo gasto:** una línea de factura ya usada en otro
   Precio de Entrega activo (aunque sea otro borrador) es rechazada también por el backend al
   crear, editar o aplicar, con un error que nombra la factura, la línea y el PDE que la aplicó.

> **Asiento con TC ≠ 1 y varias líneas.** Aunque el documento esté en moneda extranjera y el gasto
> se reparta entre varias líneas (inventario/COGS), el asiento **cuadra** en la moneda del documento
> y en moneda base: el reparto se hace en moneda del documento por **mayor residuo** contra el total
> de los créditos, y cada débito conserva su base exacta. Antes, con TC 6,96 y dos líneas de 50 Bs,
> los débitos sumaban 14,36 contra un crédito de 14,37 y el sistema respondía «Asiento
> desbalanceado».

La lista muestra **Nº, Fecha, Proyecto, Recepción, Proveedor, Gastos (Bs), A inventario (Bs), A costo
ventas (Bs), Estado**. Ejemplo real **PDE-1**: gastos 348, a inventario 319, a costo de ventas 29.

![Lista de precios de entrega](img/07-landed-lista.png)

![Detalle del precio de entrega](img/07-landed-detalle.png)

> Los **tipos de gasto** se administran en **Compras → Precios de Entrega → Tipos de Gasto**. Un
> gasto mal tipificado cambia el costo: revise el tipo antes de aplicar.

---

## 10. Pagos y anticipos a proveedores

Los pagos se registran en **Tesorería → Pagos Efectuados** (el detalle completo está en el capítulo
10). Para el ciclo de compras:

1. **Pago normal:** **+ Nuevo Pago** → proveedor, fecha, moneda/tasa, cuenta, método y banco. En el
   detalle (**Detalle**) se eligen las **facturas pendientes** del proveedor y se aplica el importe.
2. **Anticipo:** pago sin factura; queda como **Anticipo** con saldo a favor y se aplica después.
   Ejemplos reales: **PAG-1** (anticipo 100 USD) y **PAG-3** (anticipo 30 USD).
3. **Aplicación:** la lista muestra **TOTAL, MÉTODO, BANCO, TIPO, ESTADO**. Desde la fila
   **⋯ → Aplicaciones del anticipo** se ven y revierten las conciliaciones (mismo diálogo que en
   cobros: la conciliación no se borra, se marca revertida con usuario y fecha).
4. **Retención:** en la cabecera del pago hay un bloque **Retención** (monto y tipo) para registrar la
   retención fiscal al pagar.

![Lista de pagos efectuados](img/07-pagos-lista.png)

![Detalle del pago y sus aplicaciones](img/07-pago-lineas.png)

---

## 11. Anulación de facturas de compra

Igual que en ventas, la anulación es un **documento propio** de cancelación. Se hace desde la factura
(**⋯ → Anular factura**) dentro del plazo y sin pagos aplicados; fuera de plazo o con pagos, se
corrige con **Nota de Crédito**.

Las facturas anuladas quedan en **Compras → Facturas de Compra → Cancelaciones** con su documento de
cancelación (**CAN-C**), la factura que anula, el proveedor y el importe.

![Facturas de cancelación de compra](img/07-facturas-cancelacion.png)

---

## 12. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar» | Falta la tasa del día. | Cárguela en **Tesorería → Tipos de Cambio**. |
| No aparece la opción del menú | Falta el permiso del módulo. | Pida el permiso en **Roles** (cap. 05). |
| No se puede guardar la recepción: «El almacén no pertenece a la sucursal» | Almacén de otra sucursal. | Elija un almacén de SU sucursal. |
| No deja confirmar la recepción de un artículo con lote/serie | Falta asignar lote/serie. | **Asignar lotes/series** en la línea y cubrir la cantidad. |
| «La recepción ya movió el inventario: emita una FACTURA DE RESERVA…» (400, T865) | Se intentó emitir una FCP normal desde una recepción. | Emita la **F. Reserva de Compra (FRC)** desde la recepción: es la factura del circuito con recepción. |
| La compra movió stock o duplicó el asiento | Se cargó una factura manual/FCP para un hecho que ya tenía recepción y FRC. | Con recepción, la factura es la **FRC** (no se emite FCP posterior); no cree otra factura por el mismo hecho. |
| No aparece «factura final» en la FRC | El flujo «factura final desde reserva» **se retiró** (2026-12-16): la FRC **es** la factura final. | Use la FRC para pagos y notas; los documentos legados siguen legibles y cancelables. |
| «El costo de la salida debe ser el promedio» (400 `STOCK_EXIT_COST_MUST_BE_AVG`) | Se intentó fijar un costo distinto en una salida de stock. | No edite el costo de la salida: use **Revalorización** (cap. 08). |
| El IVA no aparece en el libro de compras | El interruptor **Entra al libro de compras** está desactivado o la factura está anulada. | Actívelo en la cabecera o revise el estado. |
| La retención no se calcula | Tipo de retención sin tasa o base en cero. | Elija el tipo, cargue la base con **Usar total factura** y verifique tasa y monto. |
| El total del pago no coincide con la factura | Moneda/tasa del pago distinta a la del documento, o retención aplicada. | Revise **Tipo de cambio** y el bloque **Retención**; el pago se valora por la **fecha del pago**. |
| No se puede anular la factura | Fuera del plazo o con pagos aplicados. | Use **Nota de Crédito**; si hay pago, revierta la aplicación primero. |
| **400** «El documento requiere «Dimensión 1 — Centro de costo» (líneas 1, 2)…» o «El documento requiere «Proyecto»…» al confirmar la compra | La matriz de **Obligatoriedad** de **Automatización** exige ese objetivo y ninguna regla ni valor capturado lo cubre; no se confirma ni se genera asiento | Cree una regla de `PURCHASE_INVOICE` que lo cubra (o una *catch-all* / centro «por asignar») o desmarque la política ([guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md)) |
| El **borrador** de la factura de compra no tiene dimensiones | Es lo esperado: la compra se autodimensiona al **confirmar** | Confirme la factura y verifique las líneas, la cabecera y el asiento |
| La compra no lleva la dimensión o el proyecto al asiento | No hay regla que case para la línea (por proveedor/grupo), la regla está inactiva o fuera de vigencia, o el valor ya venía rellenado | Revise la regla y el **Simulador**; la compra debe llevar dims en las líneas de resultado y proyecto en todas |
| **No aparece el botón «Confirmar»** en una FRC en **Borrador**, o el banner dice que falta permiso | La FRC vinculada nace en borrador (no se contabilizó) y falta el permiso `purchase-invoices:confirm` | Pida a un administrador el permiso `purchase-invoices:confirm`; luego abra la FRC y confirme |
| «La Factura de Reserva de Compra FRC-… **no está emitida** (estado DRAFT o CANCELLED): confírmela antes de recibir la mercadería.» | Se intentó recibir una FRC que sigue en Borrador (o que está anulada) | Abra la FRC y pulse **Confirmar**; luego reciba. Si está anulada, use otra FRC u otro documento |
| «**Cantidad excede pendiente** para "…". Pendiente: 0» | Se intentó recibir dos veces la misma FRC o más de lo pendiente | Reciba solo lo pendiente; si ya recibió todo, no hay más que recibir |
| «La(s) orden(es) ya tiene(n) una **Factura de Reserva activa** (avance) con cantidades pendientes por recibir: FRC-…» | Se intentó recibir directo de la OC (o consolidar pedidos) cuando hay una FRC de avance pendiente | Genere la recepción desde la **FRC**, no desde la orden |
| «La línea de gasto N (…) **ya fue aplicada** en el Precio de Entrega PDE-… (APPLIED). No se puede capitalizar dos veces el mismo gasto…» | Se intentó cargar/editar/aplicar dos veces la misma línea de factura de gasto | Use otra línea de gasto o anule el PDE que la aplicó |
| «La línea de factura N **aparece dos veces** en los gastos del Precio de Entrega (líneas X y Y)…» | La misma línea de gasto se cargó dos veces en el mismo documento | Quite la línea duplicada |
| «La línea de gasto N viene de la factura …, **de otro proyecto** (proyecto X); el Precio de Entrega es del proyecto Y.» | La factura de gasto pertenece a otro proyecto | Use una factura del mismo proyecto o cambie el proyecto del PDE |
| «El proyecto N **no existe en la empresa**: no se puede asociar al Precio de Entrega.» | El proyecto elegido no es de la empresa o fue eliminado | Elija un proyecto activo de la empresa |
| «La línea de gasto N viene de la factura …, **que está anulada**: no se puede capitalizar.» | La factura de gasto fue anulada | Use una factura vigente |
| En «Cargar gastos del proyecto» **ya no aparece la mercadería** (la FRC de artículos) | Es lo esperado: los artículos inventariables se excluyen para no capitalizarlos dos veces | Cargue solo fletes, seguros, aduana y servicios con cuenta de gasto |
| «**Guarda los cambios del borrador** antes de confirmar la factura.» | Se pulsó **Confirmar** con cambios sin guardar en la FRC | Guarde cambios y vuelva a pulsar **Confirmar** |
| El pie del Precio de Entrega en USD muestra los totales en **Bs** | El pie y el resumen se expresan en **moneda base** (lo que se reparte/capitaliza); cada gasto se ve en su moneda | Es lo esperado: revise la columna **Moneda** de cada gasto y el equivalente base |
| «No se pudo recuperar la cuenta de EXCHANGE…» al confirmar una FRC/FC con tasa distinta o una recepción desde FRC a otra tasa | El documento y el artículo no tienen cuenta de diferencia de cambio configurada | Configure el mapeo `PURCHASE_INVOICE`/`PURCHASE_RECEIPT` → `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (la migración T1204 los crea si el plan tiene 4.2.1.01.007 y 6.2.1.01.009) o la cuenta de cambio del artículo |
| Al recibir desde FRC, la OC queda en `Pendiente`/`Recibido 0` | Recepción de una versión anterior o FRC en borrador | Verifique que la FRC esté **confirmada** y que la recepción nazca de la FRC (no una recepción manual suelta); la recepción hereda orden, proyecto y líneas |

---

## 13. Checklist rápido de una compra completa

1. Solicitud aprobada (si el proceso la exige).
2. Cotización/orden con proveedor y precios.
3. Recepción confirmada con lote/serie asignado (stock ingresado). Si la FRC es de avance, la
   recepción nace **desde la FRC** y hereda orden/proyecto; la orden queda `Recibida/Facturada`.
4. FRC **emitida** (si nació en Borrador, pulse **Confirmar**): IVA crédito según indicador; revisar
   líneas exentas, precio/descuento y, si la factura difiere de lo recibido, la **Diferencia de
   Precio** y la **Diferencia de Cambio**. Es la **factura final**: la cadena termina aquí.
5. Retenciones IT/RC-IVA cargadas en la factura: **FRC** si hubo recepción; **FCP** si la compra fue
   directa.
6. Precio de entrega aplicado si hubo gastos de importación (desde la recepción, también si nació de
   una FRC; gastos del proyecto en su moneda; proyecto y dimensiones en el asiento).
7. Pago registrado y aplicado; anticipo si pagó antes de factura.
8. Verifique en **Informes → Reportes → Compras**, **Aging CxP**, **Libro IVA** y **Retenciones
   Practicadas** (capítulo 11).

> **Compra directa (sin recepción):** no hay recepción ni FRC; la **FCP** mueve el stock y contabiliza,
> y la cadena termina en ella.

---

[← Anterior: 06 · Ventas](06-ventas.md) · [Volver al índice del Tomo 2](indice-tomo-2.md) · [Siguiente: 08 · Inventario →](08-inventario.md)
