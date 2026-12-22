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
| Tipos de gasto de importación (CSV) | `landed-costs` | `view`, `create` (importar CSV; exportar solo `view`), `edit`, `delete` |
| Informe «Importación por proyecto» | `reports` | `view` |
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
4. **Confirmar** la recepción: mueve stock y contabiliza. Queda **Cerrada** y no editable. Si
   capturó **Costos estimados de importación** (§9.7), al confirmar se devenga además el **PDE
   estimado** (Dr Inventario/COGS · Cr Provisión) en la misma transacción; el **PDE final** con los
   costos reales lo reemplaza.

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
> **Legado (artefacto histórico, no un flujo).** Los documentos de UAT2 que nacieron del flujo retirado
> «factura final desde la FRC» (por ejemplo **FCP-10** de la UAT —creado el 2026-12-13, antes de T865—,
> **FCP-1** y **FCP-4**) siguen siendo **legibles y cancelables**; no se borran y **no duplican stock,
> asiento ni libros**, pero **no tienen asiento** y no pertenecen al flujo. **La FRC es la factura final
> desde T865 (2026-12-16)**: hoy **ninguna ruta vigente** crea un FCP desde una FRC o una recepción.
> **Una FRC y una FCP son alternativas, nunca se relacionan**, y el **cobro/pago se hace sobre la FRC**,
> no sobre una FCP normal. Desde **T1205b** el mapa **excluye** estos FCP históricos (no aparecen en la
> cadena de la OC, la FRC, la recepción ni el Precio de Entrega; su página directa queda aislada, solo
> su nodo) y los vínculos de pagos históricos que apuntaban a ellos se re-apuntaron a su FRC. Si intenta
> crear una FCP directa manual con referencias a una recepción o FRC, el sistema responde **400** y pide
> usar la FRC (T1205). Las instalaciones nuevas y la producción nacen limpias.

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
> «factura final desde la FRC»; siguen legibles y cancelables, no duplican stock, asiento ni libros y
> **no se muestran en el mapa de trazabilidad** (T1205b: son alternativas a la FRC, no parte del flujo).

### 7.4 Copiar a desde la factura

Con la factura guardada, **Copiar a** ofrece **Pago**, **Nota de Crédito** y **Nota de Débito**, y
los tooltips explican cuándo cada uno está disponible (p. ej. «anular o acreditar»).

**Desde T1209 (F3.2)**, una **Factura de Compra directa** confirmada (`Abierta`/`Cerrada`) con
al menos una línea de artículo inventariable ofrece también **«Precio de Entrega»** en **Copiar a**
(ver §9). No se ofrece en una **FRC** (`Factura de Reserva`), ni en una FCP ligada a una recepción,
ni en borrador, anulada o con cambios sin guardar; el tooltip dice el motivo. La FCP directa es la
compra **sin recepción** (`isReserve='N'`): la mercadería entró al almacén elegido en su línea (p.
ej. un almacén transitorio) y el PDE capitaliza los gastos de importación sobre ella.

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

> **Con un Precio de Entrega aplicado (T1206):** mientras el PDE esté **Aplicado**, no se crean ni
> anulan devoluciones ni notas de crédito que afecten su flujo (ni se anulan la recepción o las
> facturas vinculadas). **Primero anule el Precio de Entrega** (revierte costo, kardex y asiento) y
> luego opere la devolución/NC; si corresponde, vuelva a aplicar el PDE. Detalle en §9.

---

## 9. Precios de entrega (landed cost)

Capitaliza los gastos de una importación (flete, seguro, aduana, despacho) en el costo de la
mercancía recibida o facturada. **Nace de una recepción o —desde T1209 (F3.2)— de una Factura de
Compra directa (FCP)**; en ambos casos el costo se aplica al **almacén elegido en la línea de
origen** (puede ser un almacén transitorio, §9.3).

1. **Nace de una recepción o de una FCP directa:**
   - **Recepción:** abra la recepción y use **Copiar a → Precio de Entrega**. También está
     disponible cuando la recepción **nació de una FRC** (circuito A: OC → FRC → Recepción), no solo
     en el circuito B.
   - **Factura de Compra directa (T1209):** abra la FCP confirmada (`Abierta`/`Cerrada`) con líneas
     inventariables y use **Copiar a → Precio de Entrega** (o `/landed-costs/new?invoiceId=<id>`).
     No aplica a FRC ni a FCP ligadas a recepción.
   El documento hereda el **Proyecto** del origen (puede cambiarlo por uno activo de la empresa; un
   proyecto ajeno responde 400). El **origen no se cambia** después (ni al editar el borrador): un
   PDE es de recepción **o** de factura directa, no de ambos.
2. **Gastos:** use **«Cargar gastos del proyecto»** para traer los gastos ya facturados del proyecto
   o **«Agregar gasto»** para una línea manual (aún sin factura). Cada línea lleva tipo de gasto,
   cuenta contable, descripción, importe, **moneda del gasto**, criterio de reparto
   (`IGUAL`/`CANTIDAD`/`PESO`/`VOLUMEN`/`VALOR`), y origen (factura + línea o manual).
   **Desde T1205 la carga es automática** en los borradores nuevos: al abrir el PDE desde la
   recepción con proyecto (o al cambiar el proyecto) se traen solos los gastos del proyecto, con el
   checkbox **«Cargar automáticamente los gastos del proyecto»** marcado por defecto (ver más abajo).
3. **Qué gastos se listan y por qué:** el selector ofrece **solo líneas de gasto** de facturas del
   proyecto **contabilizadas** (`Abierta`/`Cerrada`; no **Borrador** ni anulada) — fletes, seguros,
   aduana, servicios — tanto de **Facturas de Compra** como de **FRC de servicios** con cuenta
   contable. La cuenta de la línea sale de la línea (`acctCode`) o, si no la capturó, del **asiento
   contable** de la factura. **No** ofrece artículos **inventariables**: la mercadería ya se capitalizó
   al recibirla y volver a cargarla la capitalizaría dos veces. Una factura cuyas líneas son todas
   inventariables no aparece. Las líneas ya aplicadas en otro Precio de Entrega se ven como aplicadas
   y no se pueden volver a capitalizar. Una línea sin cuenta resoluble no es seleccionable.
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
   costo de ventas** (ya vendida) según la existencia al aplicar; si la mercadería tiene **lote o
   serie**, el reparto es por lote/serie (§9.5). Puede revisar el reparto en el
   **preview** antes de guardar; la diferencia debe dar 0.
7. **Aplicar:** actualiza el costo del **documento de origen** (recepción o FCP directa), el costo
   promedio **del almacén de la línea** y el kardex, y contabiliza *D Inventario + D Costo de Ventas
   / C cuenta de gasto*. La **cabecera de la recepción** (o `PurchaseInvoice.totalCost` de la FCP)
   queda con su costo total actualizado (suma de sus líneas); el movimiento de compra se revaloriza
   al costo final. El Precio de Entrega queda **Aplicado** y solo se puede **anular** con motivo
   (revierte costo, kardex y asiento, y devuelve el total del origen a la suma de sus líneas).
8. **No se puede capitalizar dos veces el mismo gasto:** una línea de factura ya usada en otro
   Precio de Entrega activo (aunque sea otro borrador) es rechazada también por el backend al
   crear, editar o aplicar, con un error que nombra la factura, la línea y el PDE que la aplicó.

### 9.1 Factura de Compra directa como origen (F3.2, T1209)

**Requisitos** (el backend los valida en todas las puertas; la UI deshabilita el botón con un
tooltip que explica el motivo): la factura debe ser una **FCP directa** (`isReserve='N'`, sin
recepción de cabecera ni líneas ligadas a recepción o a una FRC), estar **confirmada**
(`Abierta`/`Cerrada`; un borrador se confirma antes y una anulada no se costea) y tener **al menos
una línea de artículo inventariable** (cantidad > 0). No sirve una **FRC** (`Factura de Reserva`) ni
una FCP ligada a recepción: esas usan la recepción como origen del PDE. Si algo no cumple, la
respuesta es 400 con el motivo (p. ej. «La factura FCP-… está en estado DRAFT; confírmela antes de
costearla.»).

**Cómo se usa:**

1. En la **Factura de Compra** confirmada, abra **Copiar a → Precio de Entrega**
   (`data-testid="copy-to-landed-cost"`). Se abre `/landed-costs/new?invoiceId=<id>`.
2. El formulario muestra en **Origen** «Factura de Compra FCP-…» con fecha y estado
   (`pde-origin-invoice`), y hereda proyecto, proveedor, moneda/tasa y almacén.
3. La grilla **Mercadería a costear** lista **solo las líneas inventariables** de la FCP, cada una
   con su **Almacén** (`pde-item-warehouse`, **solo lectura**): es el almacén elegido en la línea
   de la factura (p. ej. el transitorio). **No hay dropdown de almacén en el PDE**; para cambiarlo,
   edite la línea de la FCP/recepción de origen antes de costear.
4. Cargue los gastos (auto-carga del proyecto o «Agregar gasto»), revise el reparto y **guarde**.
   Al editar un borrador el origen se mantiene; el backend rechaza cambiarlo o mezclar orígenes.
5. **Aplique**: se actualizan `unitCost/cost/totalCost` de las líneas y el `totalCost` de la FCP,
   el `StockMovement` de compra, el costo promedio **del almacén de la línea** y el kardex
   (`LANDED_COST` con `purchaseInvoiceId`), y se contabiliza el asiento. Si la FCP está en moneda
   extranjera, el inventario usa la **tasa histórica de la FCP** y el asiento la **tasa del PDE**.
6. Al **anular** con motivo se restauran costo/stock/kardex/asiento y, si cambió la existencia, se
   emite la reclasificación D8. Después la FCP puede anularse o acreditarse con NC.

**Guarda con PDE aplicado (T1206/T1209):** mientras el PDE esté **Aplicado**, no se puede anular la
FCP origen ni crear una NC sobre ella: el 400 nombra el PDE («…está vinculada al Precio de Entrega
PDE-… aplicado. Anule primero el Precio de Entrega.»). Anule primero el PDE.

### 9.2 Asiento Preliminar estándar (T1209)

En el formulario del PDE, el botón superior **«Asiento Preliminar»** (el mismo de los demás
documentos contables) abre el modal compartido con `documentType='LANDED_COST'`. **Sin documento
guardado el botón está deshabilitado**: guarde el borrador para usarlo. El endpoint es
`POST /journal-entries/preview` con `{documentType:'LANDED_COST', documentId}` (HTTP 201; requiere
`journal-entries:view`, como el resto de documentos).

| Estado del PDE | Qué muestra |
|---|---|
| **Borrador** | Asiento **simulado** (`mode:'simulated'`): lo que se generará al aplicar, 2 líneas (Dr Inventario / Cr gasto) o 3 (Dr Inventario + Dr COGS / Cr gasto). **No escribe nada** (ni asiento, ni stock, ni toca el PDE). Usa la **existencia actual** del almacén de la línea; no valida las guardas del aplicar |
| **Aplicado** | Asiento **real** `ASI-…` (`mode:'posted'`), con las mismas cuentas, importes y dimensiones que el panel «Asiento contable» y que `accountingEntries` |
| **Anulado** | La **reversa real** contabilizada (su código `ASI-…`), no la reclasificación D8; ésta se sigue viendo en el panel «Asiento contable» |

El panel propio **«Asiento contable»** (T1208: código, estado, fecha, líneas, totales, «Ver
asiento») se mantiene como detalle del documento.

### 9.3 ¿Por qué a veces 2 y a veces 3 líneas? (T1209)

El asiento del PDE **no siempre tiene el mismo número de líneas** y eso **no es un error**. Al
aplicar, el importe capitalizado de cada artículo+almacén se parte según la **existencia actual**
(`splitInventoryAndCogs(allocated, qtyReceived, onHand)`): la parte de las unidades que **siguen en
stock** va a **Inventario** (activo); la de las unidades **ya vendidas** va a **Costo de Ventas
(COGS)** (gasto). El **Crédito** va a la(s) cuenta(s) de gasto de las líneas del PDE.

| Situación | Líneas del asiento |
|---|---|
| **Sin ventas** (todo en stock) | **2:** Dr Inventario / Cr gasto — como SAP B1 en el caso limpio |
| **Con parte ya vendida** | **3:** Dr Inventario + Dr COGS / Cr gasto |
| **Todo vendido** | **2:** Dr COGS / Cr gasto |
| Varias líneas de costo del mismo artículo+almacén | sus débitos de Inventario se **fusionan** en una línea (misma cuenta y dimensiones); ídem COGS |
| Varias cuentas de gasto | un **Cr por cuenta** (no es una línea de impuesto) |

**Evidencia UAT `erp_uat2`, PDE-1 → `ASI-000010`** (USD, TC 6,96; ART-00001: 10 u con **1 ya
vendida**; ART-00002: 2 u en stock):

| Línea | Cuenta | Debe USD | Haber USD | Base Bs |
|---|---|---|---|---|
| Dr | Inventario General `1.1.3.01.001` | 45,83 | — | 318,98 (debe) |
| Dr | Costos de Mercaderías Vendidas `5.1.1.01.001` | 4,17 | — | 29,02 (debe) |
| Cr | Otros Gastos de Administración `6.1.1.01.011` | — | 50,00 | 348,00 (haber) |

Los débitos de Inventario de ART-00001 (261,00 Bs) y ART-00002 (57,98 Bs) se fusionan en **318,98 Bs
/ 45,83 USD**; el de COGS es **29,02 Bs / 4,17 USD**; el Crédito a Otros Gastos, **348,00 Bs /
50,00 USD**. Cuadra en documento (45,83 + 4,17 = 50,00) y base (318,98 + 29,02 = 348,00). Es la
partición **NIC 2 / IAS 2**: el costo de adquisición se capitaliza y se reconoce en resultado cuando
la mercadería se vende; capitalizar lo vendido sobreestimaría el inventario y subestimaría el COGS.
Si el PDE se aplica **antes** de vender o traspasar, verá **2 líneas**; si ya se vendió parte, **3
líneas** es lo correcto (no se capitaliza a inventario lo vendido). **Sin clearing configurado**
(comportamiento por defecto), nuestro circuito acredita directamente la cuenta de gasto que la FCP
ya había debitado. **Desde T1212** puede configurar una **cuenta de tránsito/clearing** opcional por
tipo de gasto (§9.6): entonces la FCP debita clearing y el PDE lo acredita; el circuito por defecto
no cambia. La captura «Almacén Transitorio / Gastos de Importación» es un asiento manual de
reasignación, no el asiento automático de SAP.

**SAP B1 y las 2 líneas (resumen).** Con inventario perpetuo, el documento *Landed Costs* de SAP B1
debita **Inventario** y acredita la **cuenta de asignación de landed costs** (una cuenta de
*clearing* que luego limpia la factura del broker); no parte Inventario/COGS, así que en el caso
típico muestra **2 líneas**. Si la mercadería ya se vendió, SAP no reescribe el COGS con ese
documento: usa **Inventory Revaluation** para el remanente (y con stock 0 el landed cost no se
considera en el precio). Varias líneas de artículo o cuentas pueden dar **más de un débito** (no es
dogmáticamente «2»). La comparación completa, con fuentes, está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.c.

### 9.4 Almacén transitorio: circuito recomendado (T1209)

El «almacén transitorio» (por ejemplo `ALM-TRANS…` o `ALM-02`) **es un almacén operativo**, no una
cuenta contable ni una cuenta de *clearing*. Sirve para recibir/facturar la importación **sin
mezclarla con la existencia destinada a venta**.

1. Dé de alta el almacén (o use uno existente) y elíjalo **en la línea** de la Recepción o de la
   FCP directa (la cabecera también puede llevarlo).
2. **Copie a → Precio de Entrega** y aplique: el PDE revaloriza **solo ese almacén**; la existencia
   de venta no cambia.
3. **Traspase** la mercadería al almacén de venta en **Inventario → Traspasos** (`TRANSFER`). El
   traspaso mueve las unidades al costo promedio del transitorio y el almacén de venta pondera su
   existencia previa con el costo nuevo. El PDE, su asiento y su kardex **no cambian**.

Valores medidos (E2E `landed-cost-transit-warehouse`): venta previa **5 u @ 80** (intacta);
recepción transitoria **10 u @ 100**; PDE gasto **200** → transitorio **10 u @ 120**, venta sigue
**5 u @ 80**; asiento **200/200** (2 líneas, `capitalizedTotal=200`, `cogsTotal=0`, Dr Inventario
con el almacén transitorio); `LANDED_COST` solo en el transitorio; traspaso **TRA-1** → venta
**15 u @ 106,666667** = (5×80 + 10×120)/15, movimientos OUT/IN 10 u @ 120, asiento del traspaso
**1 200/1 200**; PDE/asiento/kardex sin cambios.

El PDE **no mueve** stock entre almacenes ni tiene dropdown de almacén: el traspaso es un documento
aparte. **El almacén transitorio no es una cuenta contable**: la cuenta de tránsito/clearing es
otra cosa, opcional por tipo de gasto, y se explica en **§9.6** (T1212). La **provisión estimada**
sigue sin implementarse.

### 9.5 Costeo por lote / serie (F3.3, T1210)

Si la mercadería se recibió o facturó con **lote** o **número de serie**, desde T1210 el Precio de
Entrega reparte el gasto capitalizado entre los **lotes o series que realmente originaron el
gasto**, en lugar de aplicar un único costo promedio al par artículo+almacén. Es el mismo asiento
(**Dr Inventario + Dr COGS / Cr cuenta de gasto**) con la misma suma total; cambia **a qué lote o
serie** se le asigna cada importe y cuánto queda en inventario y cuánto va a costo de ventas.

**Dónde verlo.** Abra el PDE guardado y vaya a la pestaña **Detalle**: debajo de la grilla de
gastos aparece la sección **«Costeo por lote / serie»** (`data-testid="pde-tracking-allocations"`),
**solo lectura** y visible cuando el PDE tiene reparto por lote/serie. Si el PDE no tiene traza
(artículos sin lote/serie, o un grupo que cayó al reparto agregado), la sección **no aparece**.
Columnas:

| Columna | Qué significa |
|---|---|
| **Ítem / línea** | Artículo y línea de costo del PDE a la que pertenece el reparto |
| **Lote / serie** | Chip **Lote** o **Serie** y el código (p. ej. `ART-LOTE-A`) |
| **Cantidad** | Unidades asignadas a ese lote o serie (en series, 1 por serie) |
| **Asignado (Bs)** | Parte del gasto de la línea que le tocó a ese lote/serie (por cantidad, mayor residuo) |
| **Inventario (Bs)** | Parte del asignado que queda capitalizada en ese lote/serie (unidades aún en stock) |
| **COGS (Bs)** | Parte del asignado que va a costo de ventas (unidades ya vendidas) |
| **Costo antes → después** | Costo promedio del lote (`StockBatch.avgCost`) o costo de compra de la serie (`SerialNumber.purchaseCost`) antes y después de aplicar el PDE; «—» si no había dato |

**Cómo se reparte.**

- **Lotes:** el importe de la línea se prorratea por cantidad entre los lotes asignados. Para cada
  lote se mira cuántas unidades siguen en existencia (`StockBatch.stockPhysical`): las que quedan
  van a **Inventario** y las ya vendidas a **COGS** (con la misma regla `splitInventoryAndCogs` de
  §9.3). Si el artículo tiene **costeo por lote** activado (`batchCostingEnabled`), se actualiza el
  costo promedio **solo de ese lote**; los demás lotes del artículo/almacén no se tocan. Si el
  costeo por lote está desactivado, igual se reparte Inventario/COGS, pero no se cambia el
  `avgCost` del lote.
- **Series:** cada serie asignada vale 1 unidad. Si la serie está **Disponible (`AVAILABLE`)**, su
  importe va a **Inventario**; si está **Vendida (`SOLD`)**, va a **COGS**. A todas las series del
  PDE se les actualiza su **costo de compra** (`purchaseCost`): costo anterior + importe asignado.
  Si una serie está en otro estado (devuelta, dañada, transferida, ensamblada) o no existe, el
  grupo cae al **fallback**.
- **Kardex:** cuando hay traza se registra un movimiento `LANDED_COST` (cantidad 0) **por cada
  lote/serie**, con el costo después del reparto; en el fallback se mantiene el movimiento único
  del grupo.
- **Asiento:** sigue teniendo **una** línea Dr Inventario y **una** Dr COGS para el grupo (o solo
  una si todo quedó de un lado); no se crea una línea por lote. Por eso el PDE de ejemplo muestra
  3 líneas (Dr Inventario 180 + Dr COGS 20 / Cr gasto 200) aunque reparta entre dos lotes.

**Ejemplo (E2E `landed-cost-lot-serial`, caso a).** Recepción con **lote A: 4 u** y **lote B: 6 u**
@ 100 Bs; **1 u de A ya vendida** antes de aplicar; PDE con gasto **200 Bs**:

| Lote | Cantidad recibida | En stock al aplicar | Asignado | Inventario | COGS | Costo antes → después |
|---|---|---|---|---|---|---|
| A | 4 u | 3 u (1 vendida) | 80,00 Bs | **60,00** | **20,00** | 100 → **120** |
| B | 6 u | 6 u | 120,00 Bs | **120,00** | **0,00** | 100 → **120** |
| **Total** | **10 u** | **9 u** | **200,00 Bs** | **180,00** | **20,00** | Stock 9 u @ **120** |

El asiento es Dr Inventario **180** + Dr COGS **20** / Cr gasto **200**. Al **anular** el PDE, A y
B vuelven a 100, el costo del almacén vuelve a 100, se registra el kardex inverso por lote y la
traza se conserva visible. Si el lote A hubiera estado intacto (sin venta previa), su asignado
completo iría a Inventario y el asiento sería de 2 líneas (200/200). En el caso de series (3 series
@ 200, 1 vendida antes, gasto 90): las 3 series quedan con `purchaseCost` **230**, se capitalizan
**60** y van a COGS **30** (2 `AVAILABLE` + 1 `SOLD`).

**Fallback (cuando no hay traza válida).** Si la línea de origen no trae asignaciones de lote/serie,
o el lote/serie no existe o no cuadra (suma de cantidades distinta a la recibida, serial duplicado o
en otro estado, tipos mezclados), **todo el grupo artículo+almacén** se costea como antes de T1210:
reparto agregado por existencia + sincronización proporcional de lotes si `batchCostingEnabled`, **sin**
filas en la tabla de costeo por lote/serie y con el kardex único del grupo. No es un error: es el
camino conservador; para ver el detalle por lote/serie, revise que la recepción o FCP tenga
capturados los lotes/series correctos.

**Recomendación.** Aplique el PDE **antes de vender o traspasar** la mercadería desde el almacén
transitorio: si todo sigue en stock, las 2 líneas del asiento (Dr Inventario / Cr gasto) coinciden
con el caso limpio de SAP B1; si ya se vendió parte, la 3.ª línea Dr COGS es la correcta y, con
lote/serie, verá exactamente qué unidades fueron a COGS y cuáles quedaron en inventario. El panel
«Costeo por lote / serie» **no es una cuenta de tránsito** ni mueve stock entre almacenes: es
información de costo. Detalle técnico y fuentes SAP: guía contable §7.c y
[`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §17.

**Asiento contable visible (T1208).** ¿El Precio de Entrega genera asiento? **Sí**: al **aplicar** se
genera automáticamente el asiento **Dr Inventario** (lo que queda en stock) + **Dr COGS** (lo ya
vendido) / **Cr cuentas de gasto**; el **borrador no contabiliza**. En un PDE **guardado**, la
sección **«Asiento contable»** muestra lo que corresponde:

- **Borrador:** aviso con el asiento que se generará al aplicar (Dr Inventario + Dr COGS / Cr cuentas
  de gasto); no hay tabla ni enlace.
- **Aplicado:** cada asiento con su **código**, **estado** («Contabilizado»), **fecha contable**,
  moneda y TC, **notas**, y la tabla de líneas —**Cuenta** (`código — nombre`), **Descripción**,
  **Proyecto / dimensiones** y **Debe (Bs)** / **Haber (Bs)** en moneda base— con la fila de
  **total**. El botón **«Ver asiento»** abre el asiento en **Contabilidad → Asientos** si tiene el
  permiso `journal-entries:view`; sin ese permiso ve el código del asiento pero **sin enlace**.
- **Anulado:** se ven el asiento original como **Anulado** (con su reversa enlazada) y la
  **reversa** y la reclasificación entre Inventario y Costo de Ventas si correspondió (D8).
- Si el detalle no trae asientos (documento antiguo o contabilidad inactiva), aparece un aviso con la
  transacción contable (`#…`) si existe; no se rompe la pantalla.

> La captura de SAP Business One con **Dr Almacén Transitorio / Cr Gastos de Importación** es un
> **asiento manual** de tránsito/clearing, no el asiento automático del documento Landed Costs de
> SAP. **Sin clearing configurado**, nuestro PDE capitaliza directo contra la cuenta del gasto ya
> contabilizado; **desde T1212** puede configurar una cuenta de tránsito/clearing opcional por tipo
> de gasto (§9.6), que cambia esa contrapartida. La **provisión estimada** sigue sin implementarse
> (no implementado). La comparación completa (SAP B1, NIC 2/IAS 2,
> ASI-000010 y qué falta) está en
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.b (T1208).

**Dimensiones contables por línea de gasto (F3.1, T1208).** Cada línea de gasto puede llevar su
propio **Proyecto (código)** y **Dim 1..5**:

- En la grilla de gastos pulse **«Dimensiones»** en la fila (se despliega el bloque «Dimensiones
  contables del gasto»). Las filas **auto-cargadas** y las agregadas desde el selector **heredan** el
  proyecto y las dimensiones de la línea de la factura; las **manuales** empiezan vacías.
- El **Proyecto** se captura como código; cada dimensión usa el **selector de centro de costo** si la
  empresa lo tiene configurado, o un campo de texto si no. Las etiquetas son las del tenant.
- **Borrar una dimensión heredada:** deje el campo vacío y guarde — se envía un **`null` explícito**
  que borra la herencia. (Si la clave no se envía —solo por API—, el backend hereda la de la línea
  trazada.) Al aplicar, el asiento lleva las dimensiones del gasto en la pata de la cuenta de gasto,
  las de la línea de recepción en el **Dr COGS** y el proyecto sin dimensiones en **Inventario**.
- En modo ver o con el PDE **Aplicado**, las dimensiones se ven pero no se editan.

**Tipos de gasto: exportar e importar CSV (F3.1, T1208).** En **Compras → Precios de Entrega → Tipos
de Gasto**:

- **Exportar CSV** descarga `tipos-gasto-importacion.csv` (BOM UTF-8, separador `;`, se abre en
  Excel; todos los estados; ordenado por estado y código). Columnas:
  `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`. La cuenta se exporta por su
  **código**. Requiere `landed-costs:view`.
- **Importar CSV** (solo con permiso `landed-costs:create`): elija el archivo `.csv`. Se aceptan
  `;` o `,` como separador, BOM, CRLF/LF, comillas dobles (`""` para una comilla) y saltos dentro de
  comillas. Cabeceras admiten alias en inglés (`code`, `name`, `description`, `accountCode`,
  `allocationMethod`, `status`). Columnas obligatorias: `codigo`, `nombre`, `cuentaCodigo`;
  opcionales `descripcion`, `metodoReparto` (vacío = `ROW_TOTAL`) y `estado` (vacío = `ACTIVE`;
  `ACTIVE`/`INACTIVE`). Código ≤ 20, nombre ≤ 120, descripción ≤ 500; máximo **1000 filas** por
  archivo; código único dentro del archivo (se compara en mayúsculas); la cuenta debe existir, no
  estar bloqueada y estar activa.
- **Upsert por código:** los códigos existentes se **actualizan** (conservan su `id` y si son o no de
  sistema); los nuevos se **crean**. No se borran los tipos que no vengan en el archivo. El archivo
  completo se valida antes de escribir: **si una fila tiene error no se importa nada**. El resumen
  dice `Importación CSV: X creado(s), Y actualizado(s), Z en total.`; si hay errores, el banner
  (y un toast) muestra el mensaje del backend, p. ej. `No se importó ningún tipo de gasto: el CSV
  tiene 2 error(es). Fila 3: la cuenta "X" no existe en este tenant | Fila 5: el método de reparto
  "ZZ" no es válido; use uno de: …` (hasta 8 filas listadas y «y N más»). Tras importar, el listado
  se recarga.

**Auto-carga de los gastos del proyecto (T1205).** En un **borrador nuevo** con Proyecto —el código
de importación, la «REFERENCIA» de SAP B1— el formulario trae automáticamente los gastos de las
facturas **contabilizadas** del proyecto que aún no estén aplicados y tengan cuenta:

- **Cuándo se dispara:** al abrir el PDE desde una recepción con proyecto y al **cambiar el
  Proyecto** en el encabezado de un documento nuevo. **No** se dispara al abrir un PDE **guardado**
  (editar/ver): ése conserva sus gastos y el botón «Cargar gastos del proyecto» sigue disponible.
- **Checkbox «Cargar automáticamente los gastos del proyecto»**: viene **marcado** por defecto. Si lo
  apaga antes de abrir/cambiar el proyecto, no se llama al API ni se agregan filas; si lo apaga
  después, **las filas ya cargadas se quedan**; al volver a encenderlo con el mismo proyecto no
  duplica ni repite la consulta.
- **Resumen:** debajo del checkbox muestra `Se cargaron automáticamente N gasto(s) del proyecto por
  Bs X` (total en moneda base) y un aviso breve; si no hay gastos pendientes, `Sin gastos pendientes
  del proyecto`. Si falla la carga, un error legible lo dice y el borrador sigue usable.
- **Reparto:** cada línea auto-cargada toma el **criterio del tipo de gasto** cuya cuenta coincide con
  la de la línea (por ejemplo `CANTIDAD`, `PESO`…); si ningún tipo coincide, usa **«Por valor de la
  línea»** (`ROW_TOTAL`, el *Row Total* de B1). Si el catálogo de tipos termina de cargar después, el
  criterio se aplica a las filas auto-cargadas que sigan en «Por valor de la línea» y sin editar; no
  pisa las manuales.
- **Cambiar de proyecto:** se quitan **solo** las filas que agregó la auto-carga y se conservan las
  manuales y las que agregó el selector; luego se cargan los gastos del proyecto nuevo. Quitar una
  fila a mano no hace que vuelva sola (el selector permite re-agregarla).
- **Selector manual:** sigue disponible; las líneas que ya están en el documento aparecen marcadas
  pero deshabilitadas con la nota «Ya está en este documento» y no se duplican.

**Trazabilidad y mapa (T1205).** El Precio de Entrega guardado muestra el panel **Trazabilidad** con
la pestaña del mismo nombre y el botón **Ver mapa** (no tiene pestañas Flujo ni Historial). El mapa
parte de la **Orden de Compra** y muestra la cadena **OC → Recepción → FRC → Precio de Entrega**, más
la **factura de gasto** que alimentó el PDE; las flechas se rotulan **«costea»** (Recepción → PDE) y
**«gasto»** (factura → PDE). La **FRC** se rotula «Factura de Reserva» y la **FCP** siempre «Factura de
Compra». **Una FRC y una FCP son alternativas y nunca se relacionan**: los FCP históricos derivados de
una FRC (p. ej. FCP-10/FCP-1 de la UAT, anteriores a T865) **no se muestran en el mapa** (T1205b); su
página directa queda aislada y el cobro/pago va sobre la FRC. Los PDE creados **antes** de T1205
también aparecen en el mapa: se enlazan por sus claves (recepción y facturas de gasto) sin necesidad
de migración. El PDE anulado sigue visible como **Anulado**.

**Anular con mercadería ya vendida (D8, T1205).** Si al anular el PDE una parte de lo recibido ya se
vendió, la devolución del costo se reparte entre lo que sigue en existencia y lo vendido: se revierte
el capitalizado que corresponde a la existencia actual y se emite un **asiento de reclasificación**
entre *Inventario* y *Costo de Ventas* (Dr Inventario/Cr Costo de Ventas o al revés) por la
diferencia con la partición original; el costo promedio y los saldos quedan correctos (ejemplo: 10 u
a 100 + PDE 400, vender 6, anular → promedio 100, Inventario 400, Costo de Ventas 600, gasto 0). El
asiento original se revierte con su espejo; las dimensiones de la línea de recepción van solo en la
pata de Costo de Ventas y el proyecto en ambas.

**Tasa de la recepción vs tasa del PDE (D7, T1205/T1209).** Al aplicar o anular el PDE, el costo de
inventario de la recepción se convierte con la **tasa histórica de la recepción** (la de su
documento), no con la del PDE; el asiento del PDE sigue usando la tasa del PDE. **Con origen FCP
(T1209)** la regla es la misma: el costo de inventario de la FCP se convierte con la **tasa
histórica de la FCP** (`PurchaseInvoice.exchangeRate`) y el asiento usa la tasa del PDE
(`LandedCost.exchangeRate`). Ejemplo: FCP en USD a 6,50 y PDE a 6,96 → el stock queda en base a
6,50 y el asiento (Dr Inventario/COGS / Cr gasto) se expresa en USD a 6,96. La vista previa del
reparto valora con la misma moneda y tasa que guardará el PDE.

**Qué se puede y qué no con el PDE aplicado (T1206).** Mientras el Precio de Entrega esté
**Aplicado**, su flujo queda congelado: primero se anula el PDE y después se corrige. Los rechazos
son **400** y nombran el PDE.

| Acción | ¿Se puede con el PDE aplicado? | Mensaje / qué hacer |
|---|---|---|
| Anular la **recepción** | **No** | `No se puede cancelar la recepción porque tiene el Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| Anular la **FRC de mercadería**, la **FCP/FRC de gasto** vinculada o la **FCP directa de origen** (T1209) | **No** | `No se puede anular la factura porque está vinculada al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` Si la factura tiene un **pago activo**, primero aparece el aviso de pagos (anule el pago) |
| Crear o anular una **devolución** del flujo | **No** | `No se puede {crear/anular} la devolución de compra: el documento está vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| Crear o anular una **nota de crédito** del flujo | **No** | `No se puede {crear/anular} la nota de crédito: el documento está vinculado al Precio de Entrega {PDE} aplicado. Anule primero el Precio de Entrega.` |
| **Pagar la FRC** o anular el pago | **Sí** | El pago queda `POSTED`, baja el saldo y **no toca** el costo promedio ni el asiento del PDE; el mapa muestra **Pago** junto al **Precio de Entrega**. Anular el pago también se permite |
| Anular el **PDE** | **Sí**, con motivo | Restaura stock/costo/asiento; luego recepción, facturas, devoluciones y NC vuelven a operarse. No se bloquea por devoluciones/NC existentes (es el camino de regularización) |
| **Aplicar** el PDE | Solo si cumple los requisitos | Origen recepción: recepción **Cerrada** (existe y no anulada); origen FCP: FCP directa **Abierta/Cerrada** (no anulada, con inventariables). Facturas de gasto **Abierta/Cerrada** (confirme el borrador), **sin devolución ni NC activas** en el flujo |

**Al aplicar, el sistema valida:** con origen **FCP directa**, que la factura exista, no esté
anulada y siga siendo una FCP directa contabilizada (`OPEN`/`CLOSED`) con líneas inventariables
(si no: 400 `No se puede aplicar el Precio de Entrega: la factura de compra {CÓDIGO} está
anulada.` o el mensaje de elegibilidad). Con origen **recepción**, recepción existente y `CLOSED` (si faltó o está anulada/abierta:
400 con `…la recepción vinculada ya no existe.` / `…está anulada.` / `…está en estado {ESTADO}; solo se
costea una recepción cerrada.`); facturas de gasto existentes y **contabilizadas** (`OPEN`/`CLOSED`;
si están en `DRAFT`/`CANCELLED`: `…la factura de gasto {FACTURA} está en estado {ESTADO}; solo se
capitalizan facturas contabilizadas (OPEN/CLOSED).`); **devolución activa** sobre la recepción
(`…existe la devolución de compra {DEV} activa sobre la recepción. Anule primero la devolución.`); y
**NC activa** en una factura del flujo —facturas ligadas a la recepción o gastos del PDE—
(`…existe la nota de crédito {NC} activa vinculada a una factura del flujo. Anule primero la nota de
crédito.`). **No hay recálculo automático** de devoluciones/NC: el flujo normal impide llegar a ese
estado y los documentos históricos inconsistentes de UAT (p. ej. `PDE-1` aplicado con `DVC-1`) no se
tocaron.

**IVA no computable.** Si la factura de compra directa no entra al libro de compras
(`Entra al libro de compras` desactivado), el IVA se capitaliza en el costo: el costo de la línea, el
kardex y el débito a Inventario valen lo mismo (base + IVA; en N-07, 200,00). En una **FRC** el IVA
no computable no aplica: la FRC siempre entra al libro.

> **Asiento con TC ≠ 1 y varias líneas.** Aunque el documento esté en moneda extranjera y el gasto
> se reparta entre varias líneas (inventario/COGS), el asiento **cuadra** en la moneda del documento
> y en moneda base: el reparto se hace en moneda del documento por **mayor residuo** contra el total
> de los créditos, y cada débito conserva su base exacta. Antes, con TC 6,96 y dos líneas de 50 Bs,
> los débitos sumaban 14,36 contra un crédito de 14,37 y el sistema respondía «Asiento
> desbalanceado».

La lista muestra **Nº, Fecha, Proyecto, Origen, Proveedor, Gastos (Bs), A inventario (Bs), A costo
ventas (Bs), Estado**. La columna **Origen** (antes «Recepción») muestra `REC-…` si el PDE nace de
una recepción o `FCP-…` si nace de una Factura de Compra directa (T1209); la búsqueda incluye la
factura. Ejemplo real **PDE-1**: gastos 348, a inventario 319, a costo de ventas 29.

![Lista de precios de entrega](img/07-landed-lista.png)

![Detalle del precio de entrega](img/07-landed-detalle.png)

> Los **tipos de gasto** se administran en **Compras → Precios de Entrega → Tipos de Gasto**. Un
> gasto mal tipificado cambia el costo: revise el tipo antes de aplicar.

> **Límites vigentes del Precio de Entrega (T1205/T1205b/T1206/T1207/T1208/T1209/T1210/T1212; T1205b añade la
> migración de datos `20261220030000_t1205b_remove_legacy_reserve_fcp_links`; T1209 añade la
> migración aditiva `20261220050000_t1209_f3_2_landed_cost_invoice_origin` y T1210 la aditiva
> `20261221010000_t1210_f3_3_landed_cost_tracking_allocations`; T1206, T1207 y T1208 no
> añaden migración ni cambio de schema):** no convierte UOM en consolidaciones multi; el
> kardex con dos líneas del mismo artículo deja el `unitCostAfter` de la última; **las guardas de
> estado PDE ↔ recepción/FRC/FCP/devolución/NC están implementadas desde T1206** (ver arriba; no hay
> recálculo automático de devoluciones/NC ni migración de legados); el **informe «Importación por
> proyecto» está disponible desde T1207** (§10); **desde T1211 incluye la lectura de G2** (§10.3;
> `revaluationDelta` informativa, no se suma a la existencia valorizada; no genera G2 ni asientos);
> **F3.1 quedó implementada en
> T1208** (panel «Asiento contable», dimensiones por línea de gasto y export/import CSV de tipos —
> ver arriba y [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §7); **F3.2 quedó
> implementada en T1209** (origen **Factura de Compra directa**, **almacén transitorio
> operativo**, **asiento preliminar estándar** y la partición **2 vs 3 líneas** — ver §9.1–§9.4 y
> [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §10–§14); **F3.3 (costeo por
> lote/serie) quedó implementada en T1210** (§9.5; migración aditiva
> `20261221010000_t1210_f3_3_landed_cost_tracking_allocations`: tabla `LandedCostTrackingAllocation`,
> sin backfill de PDE históricos; sin traza válida el grupo cae al fallback agregado); **sigue sin
> existir** la **provisión estimada** de aduana: es una **decisión contable pendiente, no
> implementada** (no es un bug; ver §10.3 y guía contable §7.d.6); la **cuenta contable de
> tránsito/clearing por tipo** se implementó en **T1212** (§9.6; migración aditiva
> `20261221100000_t1212_landed_cost_clearing_account`); el «almacén transitorio» es un almacén
> operativo, no una cuenta; el
> PDE no tiene dropdown de almacén ni lo mueve entre almacenes; la cuenta de gasto de facturas
> contabilizadas **antes** del fix de la traza se
> resuelve por (factura, artículo) solo si es único (sin backfill) y, si no, la línea no se puede
> seleccionar; la anulación con otras recepciones del mismo artículo aplicadas después puede diferir
> del costo puro. Detalle: `plan-compras-importacion-fase2.md` §7,
> [`plan-compras-importacion-fase3.md`](../plans/plan-compras-importacion-fase3.md) y
> [`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md) §6 y
> [`plan-importacion-f3.md`](../plans/plan-importacion-f3.md) §7.

### 9.6 Cuenta de tránsito / clearing del gasto de importación (T1212)

> **En una frase.** Si en el **tipo de gasto** de importación configura una **cuenta de tránsito /
> clearing**, la **Factura de Compra del gasto** (línea de servicio) **debita esa cuenta** en vez de
> la de gasto, y el **Precio de Entrega la acredita** al capitalizar. La cuenta queda en **cero** al
> aplicar y el costo de importación **no pasa por resultado** (va a Inventario o a COGS). Es
> **opcional**: si no la configura, todo funciona como siempre (**FCP Dr gasto · PDE Cr gasto**).

**¿Para qué sirve?** Para separar «gasto de importación facturado» de «gasto capitalizado»: mientras
el flete/seguro/aduana está facturado pero aún no se aplicó al costo de la mercadería, queda en una
cuenta puente de **balance** (típicamente «Mercaderías en Tránsito»). Al aplicar el PDE, esa cuenta se
limpia contra Inventario/COGS. Es el modelo de **SAP B1** (*Landed Costs Allocation Account*) y
**Dynamics 365** (*Clearing account per cost type*).

**Cómo configurarla** (solo con permiso de administrar tipos de gasto, `landed-costs:create`/`update`):

1. Cree en el **plan de cuentas** una cuenta de **balance** (`ASSET` o `LIABILITY`), **de detalle**,
   **activa**, de la empresa y **distinta** de la cuenta de gasto del tipo (p. ej. «Mercaderías en
   Tránsito»). No use una cuenta de ingreso, gasto, costo o patrimonio.
2. Vaya a **Compras → Precios de Entrega → Tipos de Gasto** y edite (o cree) el tipo. En **«Cuenta
   de tránsito / clearing (opcional)»** elija la cuenta; deje el campo vacío (o use **Quitar
   selección**) si no quiere clearing. El campo **no** puede repetir la cuenta de gasto.
3. Guarde. En la lista, la columna **«Cuenta de tránsito / clearing»** muestra `código — nombre`
   (o «—»). El **CSV** de tipos no lleva esta columna: al importar se **conserva** el clearing ya
   configurado y los tipos nuevos nacen sin él; si un CSV cambia cuentas/estados, revise que no
   queden dos tipos activos con la misma cuenta de gasto y clearing distinto (el motor no elige a
   ciegas y no rutea esas líneas).

**Qué cambia en los documentos** (solo si el tipo está **activo**, tiene clearing, y la línea es de
**servicio** —no inventariable—):

| Documento | Antes (sin clearing) | Con clearing |
|---|---|---|
| **Factura de Compra** del gasto (o FRC de servicio) | Dr cuenta de gasto / Cr CxP | **Dr cuenta de tránsito** / Cr CxP; IVA, retención, descuento y CxP iguales |
| **Precio de Entrega** (aplicar) | Dr Inventario + Dr COGS / Cr cuenta de gasto | Dr Inventario + Dr COGS / **Cr cuenta de tránsito**; mismas 2 o 3 líneas |
| **Nota de Crédito** de una línea de servicio | Cr cuenta de crédito/devolución | **Cr cuenta de tránsito** (espeja el débito real de la FCP; también si la línea no capturó cuenta) |
| **Devolución de compra** | Cr cuenta de devolución (logística) | **No rutea en la práctica**: el servicio fija `financialReversal=false` (la devolución es logística; la reversa financiera es la **NC**). La rama financiera del builder, no usada por el servicio, sí usaría clearing por cuenta de línea/determinación |
| **Nota de Débito de compra** | Dr compras | **No rutea** (documento sin líneas: no se sabe el tipo de gasto) |
| **Mercadería** (línea inventariable) | Inventario / GRIR / ALLOCATION | **No se rutea**: el clearing es solo para gastos de servicio |

**Histórico.** Si una FCP se contabilizó **antes** de configurar el clearing (debitó gasto), su PDE
acredita **gasto**: no se rompen documentos anteriores. Si el tipo se inactiva o se le cambia/quita
el clearing **después** de postear la FCP, el PDE y la NC **igual espejan la cuenta que realmente
debitó la FCP** (el clearing queda en cero). Configurar el clearing no reescribe asientos ya hechos.

**Ejemplo** (cifras redondas). Tipo «Flete internacional» con cuenta de gasto `6.1.1.01.011` y
clearing «Mercaderías en Tránsito» `1.1.3.02.001`. FCP del flete: **1.000** + IVA 13 % (**130**):

- **FCP:** Dr Mercaderías en Tránsito **1.000** + Dr IVA Crédito **130** / Cr CxP **1.130**.
- **PDE** que capitaliza los 1.000 (60 % sigue en stock, 40 % ya vendido): Dr Inventario **600** +
  Dr COGS **400** / Cr Mercaderías en Tránsito **1.000**.
- **Saldo de la cuenta de tránsito tras aplicar: 0.** En resultado no queda gasto por el flete.

**Cómo leerlo y conciliarlo.**

- En **Contabilidad → Asientos** (o en el panel **«Asiento contable»** del PDE): la FCP del gasto
  debe mostrar **Dr cuenta de tránsito** y el PDE **Cr cuenta de tránsito** (no la cuenta de gasto).
  Si ve la cuenta de gasto en el PDE, revise si la FCP es histórica (debitó gasto) o si la línea es
  de mercadería.
- En el **mayor de la cuenta de tránsito**: débitos de FCP/FRC de servicio − créditos de PDE −
  créditos de NC. **Saldo deudor = gastos de importación facturados aún no
  capitalizados.** Un saldo que no vuelve a cero suele ser un PDE sin aplicar sobre esa línea, una
  ND (no rutea) o una NC sin postear. **Desde T1215** hay un **informe dedicado**:
  **Informes → Reportes → «Saldos de tránsito / clearing»** (`/reports/landed-cost-clearing`;
  [cap. 11 §5.7](11-contabilidad-y-reportes.md#57-saldos-de-tránsito--clearing-t1215-c7e17)) con
  saldo inicial, débitos FCP/FRC, créditos PDE/NC/devolución, saldo final, estado y movimientos
  con saldo corrido; filtra por **fecha contable** (`postingDate`) y sucursal, y exporta **CSV**.
  El detalle contable está en `ACCOUNTING_ENTRIES_GUIDE.md` §7.h.
- En el **informe «Importación por proyecto»** (§10), la columna **Cuenta** del gasto muestra la
  cuenta **realmente acreditada** (la de tránsito/clearing) para las líneas con clearing; es lo
  esperado y no cambia los importes del informe.

**Errores típicos del clearing:** ver §13 (misma cuenta; cuenta inactiva/agrupadora; naturaleza;
ruteo ambiguo; el PDE acredita gasto; saldo que no cierra; CSV).

**Límites.** La **provisión estimada** se implementó en su primera versión en **T1216** (§9.7; sin
variación a cuenta P&L, sin plantillas/PO, sin FCP directa estimada ni G2 automática; la propuesta
histórica de T1215 quedó en `docs/plans/plan-parametrizacion-contable.md` §9 y el diseño final en
§10); la
**ND de compra** no rutea; la **devolución** es logística y no rutea (la rama
financiera del builder, no usada por el servicio, no tiene fallback por el asiento si no hay
cuenta capturada); el **preview de una NC en borrador** no aplica el fallback por débito POSTED
(C8); la **FCP final nacida de una FRC** se resuelve
heredando el débito de su línea de FRC (`baseLineId`); el **CSV** no revalida la ambigüedad; el
**informe de saldo de clearing** existe desde T1215 (cap. 11 §5.7); es **un clearing por tipo** y **opt-in**.
Detalle: `ACCOUNTING_ENTRIES_GUIDE.md` §7.e/§7.h y
[`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) §2.5.

### 9.7 Costos estimados de importación: provisión, PDE final, variación P&L, plantillas y Pedido de Compra (T1216 · T1217)

> **En una frase.** Si el flete, la aduana o el agente se conocen **al recibir** la mercadería pero
> la factura real llega después, puede capturar un **costo estimado** en la **Recepción de Compra
> (FRC)** antes de confirmar. Al confirmar, el inventario se valoriza con el estimado y se devenga
> el pasivo (**Dr Inventario/COGS · Cr Provisión**). Cuando llega el costo real y se aplica el
> **Precio de Entrega (PDE) final**, hay **dos modos** homogéneos: **modo estándar** (ningún tipo
> con cuenta de variación P&L) → el estimado se **anula** y el costo real queda en Inventario/COGS;
> **modo variación** (todos los tipos con cuenta de variación P&L) → el inventario/COGS queda al
> **estimado**, el estimado pasa a **«Estimado regularizado»** (`SETTLED`) y la diferencia
> real−estimado va a **resultado** en un asiento único de regularización. Es **opcional** (opt-in
> por tipo de gasto): si no lo usa, todo funciona como siempre. **Desde T1217** además hay
> **plantillas** de precarga («Agregar costos sugeridos»), costos estimados planificados en el
> **Pedido de Compra** (se copian a la recepción), **PDE estimado manual desde FCP directa**
> («Aplicar estimado»), y el **reporte de provisiones** con filtros de tipo/proyecto, CSV e
> historial **estimado vs real**.

**Antes de empezar (una vez).** En **Compras → Precios de Entrega → Tipos de Gasto** (o
`/landed-cost-types`) cada tipo que vaya a estimar necesita una **Cuenta de provisión de costos
estimados**: una cuenta de **pasivo (`LIABILITY`)**, de detalle, activa y no bloqueada, **distinta**
de la cuenta de gasto y de la de tránsito/clearing del tipo. El campo es **«Cuenta de provisión de
costos estimados (opcional)»**; el selector solo ofrece cuentas de pasivo activas. Sin esa cuenta,
el tipo **no aparece** en la recepción y el API rechaza el estimado con un **400** que dice qué
configurar. **Si quiere modo variación**, configure además en cada tipo del estimado una **«Cuenta
de variación P&L (opcional)»** (cuenta `EXPENSE`/`COST` activa, de detalle, distinta de gasto,
clearing y provisión). Y, si quiere precargar líneas, una **plantilla** (**«Plantilla de costo
estimado»**: sin plantilla, importe fijo en la moneda del documento o % del valor de la
mercadería). Detalle: [guía de parametrización §2.10–§2.11](../guides/guia-parametrizacion-cuentas.md#210-cuenta-de-provisión-de-costos-estimados-de-importación-t1216).

**Cómo capturar el estimado en la recepción (paso a paso).**

1. Cree la recepción como siempre (**Compras → Documentos → Recibos → + Nueva Recepción**, o
   **Copiar a → Recepción** desde la orden/FRC; sirve también la recepción manual y las multi).
2. En la etapa de la recepción, bloque **«Costos estimados de importación»** (opcional). Pulse
   **«+ Agregar costo estimado»** una vez por concepto (flete, seguro, aduana…).
3. Por línea elija: **Tipo de gasto** (solo se listan los tipos activos con cuenta de provisión),
   **Descripción** (opcional, ≤ 500), **Importe** (mayor que 0, en la **moneda del documento** de la
   recepción) y **Método de reparto** (si no lo toca, usa el del tipo; `IGUAL`/`CANTIDAD`/`PESO`/
   `VOLUMEN`/`VALOR`). El **Total estimado** se muestra en la moneda del documento.
4. Revise el aviso: «Al confirmar la recepción se devenga Dr Inventario / Cr Provisión. El PDE final
   con los costos reales reemplaza este estimado.». Si no hay ningún tipo con provisión, verá
   «No hay tipos de gasto con cuenta de provisión de costos estimados configurada.» y un enlace a
   **Tipos de gasto de importación**.
5. **Guarde/confirme** la recepción. Al confirmarla, en la **misma operación** del stock y del
   asiento de recepción, el sistema crea y aplica un **PDE estimado**:
   - el PDE estimado queda **Aplicado** con la marca **Estimado** (`isEstimate=true`);
   - asiento **Dr Inventario (lo que queda en stock) + Dr COGS (lo ya vendido) / Cr Provisión**
     (la cuenta configurada en el tipo);
   - el costo de la recepción y el promedio del almacén quedan valorizados con el estimado;
   - si algo falla (tipo inactivo, cuenta de provisión sin configurar, importe inválido…), **no
     queda nada**: ni recepción, ni stock, ni asiento, ni PDE.

**Qué ve después.** La recepción guardada muestra los costos estimados en **solo lectura** (tipo,
descripción, importe y método); el PATCH no los modifica. En **Precios de Entrega** aparece un PDE
nuevo con estado **«Estimado»** (aunque por dentro esté Aplicado) y su asiento en el panel **«Asiento
contable»**. Ejemplo (sin IVA): mercadería 10 u @ 100 = 1.000 y flete estimado 300 → PDE estimado
Dr Inventario **300** / Cr Provisión **300**; el inventario queda en 1.300 (10 u @ 130).

**Plantillas y «Agregar costos sugeridos» (T1217).** Si los tipos tienen **plantilla** (importe fijo
en la moneda del documento o % del valor de la mercadería), en la sección **«Costos estimados de
importación»** aparece el botón **«Agregar costos sugeridos»** (`receipt-estimated-suggest`): agrega
**una línea por tipo** activo con cuenta de provisión y plantilla que no esté ya cargado —
**importe fijo** = el valor; **porcentaje** = `% × subtotal de mercadería` redondeado a centavos;
descripción = nombre del tipo; método = el del tipo—. Las líneas quedan **editables/borrables** antes
de guardar; no se duplican tipos ya presentes. Si no hay subtotal de mercadería > 0, los tipos
porcentuales se omiten con un aviso; si ningún tipo tiene plantilla, el botón está deshabilitado
(con la ayuda que lo explica). La plantilla **solo precarga**: no contabiliza ni crea líneas por sí
sola.

**Pedido de Compra: planificar los costos estimados (T1217).** En el **Pedido de Compra** hay una
sección **«Costos estimados de importación»** (`po-estimated-costs`, mismo patrón que la recepción y
con su propio **«Agregar costos sugeridos»**): se capturan en creación o edición de un pedido
**abierto** y se guardan como **planificación** —el pedido **no contabiliza ni valoriza stock**—.
Ayuda: «Planificación: no contabiliza ni valoriza stock; se copia como borrador editable a la
recepción del pedido.». En pedidos cerrados/anulados se ven en **solo lectura**. Cuando crea la
**recepción desde el pedido** (un pedido o varios), los costos estimados del pedido se **copian como
borrador editable** en la sección de la recepción (puede editarlos o quitarlos antes de confirmar).
Si la recepción envía su propia lista de estimados (aunque sea vacía), manda la recepción; la copia
**solo aplica a recepciones que nacen de pedidos** (no desde cotización múltiple ni reserva).
Cambiar la lista en el pedido y guardarlo **reemplaza** el juego; no hay doble copia. Al confirmar
la recepción se devenga como siempre.

**Cuando llega el costo real: la FCP y el PDE final.**

1. Registre la **Factura de Compra** real del gasto (o la FRC del servicio) como siempre. Si el tipo
   tiene **cuenta de tránsito/clearing**, la FCP debita clearing; si no, debita la cuenta de gasto.
   **La FCP real no cancela la provisión**: son dos puentes distintos (provisión = estimado
   pendiente de factura; clearing = gasto real facturado pendiente de capitalizar).
2. Cree el **Precio de Entrega final** desde la recepción (**Copiar a → Precio de Entrega**) y cargue
   los **gastos reales** (los del proyecto o manuales). No es un documento «estimado»: es el PDE
   real (`isEstimate=false`).
3. **Aplíquelo.** En la **misma transacción** el sistema:
   - **anula primero el PDE estimado vigente** de esa recepción (queda **Anulado** con motivo
     `Reemplazado por el PDE final <código>`; revierte el devengo Dr Provisión / Cr Inventario-COGS
     y la valoración estimada);
   - deja en el PDE final la marca **`estimateId`** = id del estimado reemplazado (se ve el aviso
     **«Reemplaza al PDE estimado #<id>»**);
   - aplica el costo real: **Dr Inventario + Dr COGS / Cr clearing** (o cuenta de gasto si la FCP
     debitó gasto), actualizando stock, kardex y `totalCost` de la recepción al costo real.
4. **Neto (modo estándar):** provisión **0**; clearing **0** (si aplica); Inventario/COGS al
   **costo real**. Si el real es **mayor** (p. ej. 420 en vez de 300), el inventario queda en 1.420
   (10 u @ 142). Si es **menor** (180 en vez de 300), queda en 1.180 (10 u @ 118). La diferencia
   **no va a una cuenta de resultado**: ajusta Inventario/COGS. Si el apply final falla, todo se
   revierte y el estimado sigue vigente.

**Modo variación P&L (T1217).** Si **todos** los tipos del estimado tienen **Cuenta de variación
P&L**, al aplicar el PDE final rige el **modo variación**: el estimado **no se anula** (pasa a
**«Estimado regularizado»**, `SETTLED`), el **inventario/COGS queda al estimado** y se emite **un
asiento único** de regularización: **Dr Provisión** (por el estimado) + **Dr Variación P&L** si el
real fue **mayor** / **Cr Variación P&L** si fue **menor** + **Cr cuentas reales** del PDE final.
Ejemplo (sin IVA): mercadería 10 u @ 100 = 1.000, flete estimado **150** (inventario 1.150, 10 u @
115), FCP real **180** con clearing → el final regulariza **Dr Provisión 150 + Dr Variación 30 / Cr
clearing 180**: inventario **1.150** (al estimado), variación P&L **+30**, provisión y clearing 0.
Si el real fuera **120** → **Dr Provisión 150 / Cr Variación 30 / Cr clearing 120**: inventario
**1.150**, variación **−30**. El final muestra el aviso **«Regularizado en modo variación:
inventario al estimado y diferencia a cuentas de variación P&L»** y la **variación con signo**
(también en la columna **«Variación P&L (Bs)»** del listado). Si **unos tipos tienen variación y
otros no**, el estimado se rechaza con **400** («Los tipos de un costo estimado deben usar la misma
política de variación…»): la política es homogénea. En modo variación **no** se revaloriza el
inventario ni se crea G2. La cuenta de variación se configura por tipo (ver «Antes de empezar»).

**PDE estimado manual desde una FCP directa (T1217).** También puede devengar un estimado desde una
**Factura de Compra directa** (sin recepción): (1) en la FCP directa, **Copiar a → Precio de
Entrega**; (2) en el borrador del PDE, **agregue los gastos estimados a mano** (tipo de gasto con
cuenta de provisión; **no** use gastos trazados a facturas reales ni «Cargar gastos del proyecto»
con trazas: el estimado no se vincula a facturas reales); (3) pulse **«Aplicar estimado»** (botón
secundario del borrador; pide confirmación y avisa «Devenga Dr Inventario / Cr Provisión con las
cuentas de provisión de los tipos (no usa las cuentas de gasto capturadas)…»). Queda **«Estimado»**
(Dr Inventario/COGS · Cr Provisión). Cuando llegue el costo real, cree y aplique el **PDE final de
la misma FCP** (con los gastos reales): el sistema busca el estimado por la FCP y lo regulariza (modo
variación) o lo anula (modo estándar, aplicando el real y actualizando la factura). El botón
**«Aplicar estimado»** también está disponible en un borrador de PDE con origen recepción. Si el
borrador tiene gastos trazados a facturas reales, el backend rechaza «Aplicar estimado» con 400
(quite la traza o use «Aplicar costeo»).

**Anular el estimado.** En **Precios de Entrega**, abra el PDE **Estimado** y use **Anular** (mismo
flujo que cualquier PDE): pida **motivo obligatorio** («Se reversará el asiento del estimado (Dr
Inventario / Cr Provisión) y se devolverá el costo aplicado al inventario. Indique el motivo.»), y
el estimado queda **Estimado anulado** (`CANCELLED`). Revierte el asiento (Dr Provisión / Cr
Inventario-COGS, con la reclasificación D8 si parte estaba vendida) y devuelve la valoración de la
recepción a la de mercadería. Después puede aplicar un PDE final normal (ya sin estimado). **No se
puede anular la recepción mientras el estimado esté Aplicado**: el sistema responde «No se puede
cancelar la recepción porque tiene el Precio de Entrega PDE-… aplicado. Anule primero el Precio de
Entrega.»; anule antes el estimado. **Desde T1217:** un estimado **«Estimado regularizado»**
(`SETTLED`) **no se puede anular** mientras su PDE final siga vigente: el sistema responde **400**
«El Precio de Entrega estimado <CODE> ya fue regularizado por el PDE final <FINAL>; anule primero el
PDE final.»; anule primero el **PDE final en modo variación** (revierte su asiento de regularización
y devuelve el estimado a **«Estimado»** `APPLIED`, sin tocar stock ni la factura); el estimado
`APPLIED` se anula como siempre. Si anula el final, el estimado vuelve a quedar vigente y vuelve a
bloquear la anulación de la recepción.

**Dónde ver las provisiones pendientes y el historial.** En **Informes → Reportes → «Saldos de
tránsito / clearing»** (`/reports/landed-cost-clearing`) hay una sección **«Provisiones de costos
estimados»** con los PDE estimados vigentes, su **origen** (Recepción `REC-…` o **FCP directa**
`FCP-…`), fecha, proyecto, tipo(s) de gasto, importe en base, la cuenta de provisión que acreditaron
y el aviso **«Modo variación»** si aplica; arriba, las tarjetas **PDE estimados vigentes** y **Total
pendiente (Bs)**. **Desde T1217** la pantalla suma filtros **Tipo de gasto** y **Proyecto** (además
de Desde/Hasta/Sucursal; fechas por fecha contable), la sección **«Estimado vs real
(regularizados)»** (PDE final y estimado, origen, proyecto, estimado, real, diferencia, variación
P&L, modo y fecha de regularización; tarjetas de **regularizados** y **variación P&L total**) y su
propio botón **«Exportar CSV»** (`provisiones-costos-importacion-<desde>-<hasta>.csv`, con bloques
de pendientes y de regularizados). Al aplicar el PDE final, el estimado **deja de aparecer** en
pendientes: en modo variación pasa al historial (`SETTLED`); en modo estándar queda anulado. También
por API: `GET /reports/landed-cost-provisions` (filtros `from`, `to`, `branchId`, `expenseTypeId`,
`projectId`; respuesta con `settled[]` y resumen ampliado). Detalle: [cap. 11 §5.7](11-contabilidad-y-reportes.md#57-saldos-de-tránsito--clearing-t1215-c7e17).

**Errores típicos.**

- **400** «El tipo de gasto X — Y no tiene cuenta de provisión de costos estimados configurada…» →
  configure la cuenta en **Tipos de Gasto de Importación** o quite el costo estimado; no queda
  recepción.
- **400** «…está inactivo…» / «…no existe o no pertenece a la empresa» → elija un tipo activo de la
  empresa.
- **400** al guardar el tipo por la cuenta de provisión → debe ser **LIABILITY** activa, de detalle,
  no bloqueada y distinta de la cuenta de gasto y del clearing.
- **400** al guardar el tipo por la **cuenta de variación P&L** → debe ser **EXPENSE/COST** activa,
  de detalle, no bloqueada y distinta de gasto, clearing y provisión.
- **400** «Los tipos de un costo estimado deben usar la misma política de variación: …» → el
  estimado mezcla tipos con y sin cuenta de variación; dé variación a todos los tipos del estimado o
  quítela a todos.
- **400** al crear la recepción por importe/método → el importe debe ser > 0 y el método válido; la
  recepción no se crea.
- **400** «La línea de gasto N está trazada a una factura real (…): un estimado no puede estar
  vinculado a una factura real…» al pulsar **«Aplicar estimado»** → quite la traza (o use «Aplicar
  costeo»); para el estimado cargue gastos estimados **manuales**.
- **400** «El origen del Precio de Entrega ya tiene un costo estimado vigente (…): no se puede
  aplicar otro estimado sobre el mismo origen.» → ya hay un estimado `APPLIED` para esa
  recepción/FCP; use ese o anúlelo antes.
- **400** «En modo variación, el PDE final solo puede regularizar tipos ya estimados; faltan tipos o
  hay tipos nuevos: …» → complete el tipo de cada gasto del final y use solo tipos estimados.
- **400** «El Precio de Entrega estimado <CODE> ya fue regularizado por el PDE final <FINAL>; anule
  primero el PDE final.» → anule el PDE final en modo variación (lo devuelve a `APPLIED`) y luego el
  estimado.
- **400** «La plantilla de costo estimado «Importe fijo» requiere un valor mayor a 0…» / «…% del
  valor de la mercadería…» → cargue un valor válido para el modo (fijo > 0 y ≤ 9.999.999.999,99; %
  > 0, ≤ 100 y hasta 4 decimales) o pase la plantilla a «Sin plantilla».
- No veo el **PDE estimado**: revise que la recepción tenga **Costos estimados de importación**
  guardados y que la confirmación haya terminado bien; el PDE se crea al confirmar, no al guardar
  el borrador (o al pulsar **«Aplicar estimado»** en un borrador con origen).
- La **provisión** sigue apareciendo en el informe → aún no se aplicó el PDE final (la FCP real no
  la cancela) o no se anuló el estimado; aplique el final o anule el estimado.
- **No puedo anular la recepción** → tiene un PDE estimado Aplicado; anule primero el estimado.

**Límites vigentes.** El estimado se captura en la **recepción** (solo al crear; una guardada es
solo lectura), en el **Pedido de Compra** (planificación; se copia a la recepción del pedido) y en
un **DRAFT de recepción o FCP directa** con **«Aplicar estimado»**; **sin IVA** (el IVA real va con
la factura) y sin G2 automática. **La política de variación es homogénea** (todos los tipos con
cuenta de variación → modo variación; ninguno → modo estándar; mezcla → 400); en modo variación el
inventario/COGS queda al estimado y la diferencia en resultado, sin revalorización. **Un solo
estimado vigente por origen** (recepción o FCP directa); la copia PO→recepción solo aplica a
pedidos (single/multi-order) y solo si la recepción no envía `estimatedCosts`; no hay plantillas
calculadas por el backend ni CSV maestro con cuentas/plantilla; **no hay Playwright nuevo**; el
reporte no pagina; un período cerrado en el PDE final hace rollback total. Detalle contable
completo: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.i–§7.j**; plan
[`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10–§10.11**
(límites vigentes §10.10).

---

## 10. Informe «Importación por proyecto» (T1207)

> **Dónde:** **Informes → «Importación por Proyecto»** (la tarjeta está entre **Compras** y
> **Rentabilidad**), o directamente `/reports/purchase-imports`. Requiere el permiso `reports:view`.

El informe responde, por **Proyecto** (código de importación) y para el período elegido: **cuánto se
gastó** en la importación, **cuánto se capitalizó** al inventario, **cuánto fue a COGS** (lo ya
vendido), **cuánto queda en existencia** (estimado) y **cuánto vale esa existencia**. Es una lectura
agregada de los **Precios de Entrega (PDE) Aplicados**: no crea documentos ni asientos, no revaloriza
y **desde T1211 incluye la lectura de las revalorizaciones G2** del período (§10.3): son
**informativas** y no se suman a la existencia valorizada. **No genera G2** ni asientos.

### 10.1 Cómo se usa

1. Abra **Informes → Importación por Proyecto**. La pantalla **no consulta sola**: al entrar solo se
   carga la lista de proyectos.
2. Elija **Desde** y **Hasta** (días del tenant, inclusivos; vacío = sin límite) y, si quiere, un
   **Proyecto**. Pulse **Generar**.
3. Lea las **tarjetas del resumen**: **Gastos de importación**, **Capitalizado a inventario**,
   **COGS**, **Landed en existencia (est.)** y **Existencia valorizada**, más los PDEs aplicados, la
   cantidad de proyectos y el momento de generación. Desde T1211 hay además **Revalorizaciones G2
   (período)** (importe con signo; informativa) y desde **T1217** **Variación P&L (regularización)**
   (importe con signo; la diferencia real−estimado de los PDE finales regularizados en modo
   variación; 0 si ninguno). Si hay borradores o anulados en el filtro,
   aparece un **aviso** con su cantidad.
4. La **tabla por proyecto** muestra: Proyecto / Código importación, PDEs, Gastos (Bs), Capitalizado
   (Bs), COGS (Bs), **Variación P&L (Bs)** (desde T1217), Landed en existencia (est., Bs),
   Existencia valorizada (Bs) y **Revaloriz. G2 (Bs)** (desde T1211). Se selecciona la
   primera fila al generar; haga click en otra fila o en **Ver detalle** para cambiarla.
5. El **detalle** del proyecto seleccionado muestra: **PDEs del proyecto** (código, fecha —con la
   fecha contable si difiere—, **Origen** —recepción `REC-…` o Factura de Compra directa `FCP-…`,
   T1209—, proveedor, gastos, capitalizado, COGS, **variación P&L** (desde T1217), landed en existencia
   estimado, estado **Aplicado** y momento de aplicación), **Gastos del proyecto** (código PDE,
   fecha, cuenta, descripción, tipo de gasto, factura de origen, reparto e importe base) y
   **Artículos y existencia** (artículo, almacén, recibido, en existencia, costo promedio, valor de
   la existencia, landed en existencia estimado y **Revaloriz. G2**), y desde T1211 la sección
   **«Revalorizaciones G2 del período»** (§10.3).
6. **Exportar CSV** descarga `importacion-por-proyecto-AAAA-MM-DD.csv` (UTF-8 con BOM, separador `;`,
   se abre directo en Excel): **Resumen por proyecto** (con fila TOTAL), el **detalle del proyecto
   seleccionado** (PDEs, gastos, artículos) y las **Notas del informe**. Si no hay datos, el botón
   está deshabilitado. La columna **Origen** del CSV (antes «Recepción») publica el mismo valor que
   la tabla: `REC-…`, `FCP-…` o vacío si no hay dato. Desde T1211 el CSV incluye además
   `Revalorización G2 (Bs)` en resumen/proyectos/artículos y la sección «Revalorizaciones G2 del
   período» del proyecto seleccionado. Desde **T1217** el CSV incluye **`Variación P&L (Bs)`** en
   resumen, proyectos y PDE, y una nota con la identidad.
7. Al pie, **Notas del informe** repite las advertencias de lectura (ver §10.2).

### 10.2 Qué significa cada número (y qué no promete)

| Concepto | Cómo se calcula | Advertencia |
|---|---|---|
| **Gastos de importación** | Σ `expenseTotalBase` de los PDE **Aplicados** (moneda base) | Por PDE: `expenseTotalBase = capitalizado + COGS + variación` (en PDE estándar la variación es 0) |
| **Capitalizado a inventario** | Σ `capitalizedTotal` de los PDE aplicados (lo que fue al costo del inventario) | moneda base |
| **COGS** | Σ `cogsTotal` de los PDE aplicados (lo ya vendido) | moneda base |
| **Variación P&L (regularización)** (T1217) | Σ `varianceTotal` de los PDE aplicados: 0 en los PDE estándar; en un **PDE final en modo variación**, `actualBase − estimateBase` (puede ser negativa o 0). `capitalizedTotal`/`cogsTotal` de ese final son los del **estimado** (el inventario/COGS queda al estimado) | moneda base; informativa para la identidad; no genera G2 ni asientos |
| **Landed en existencia (est.)** | **Estimación** por cada línea de costo del PDE: `allocatedToInventory × min(1, max(0, stockPhysical) / quantity)`; es 0 si `quantity <= 0` o no hay existencia. Se redondea por línea y se suma | Depende de la existencia **actual** del artículo/almacén; con otras recepciones del mismo par es aproximada. **No** es el costo exacto atribuible al proyecto |
| **Existencia valorizada** | Stock **actual** de los pares artículo/almacén tocados por los PDE aplicados del proyecto: `Stock.stockPhysical × Stock.avgCost` | Puede incluir existencias de otros orígenes y **solaparse entre proyectos**: en el **resumen** cada par se cuenta **una vez**; en la fila del proyecto se repite si otro proyecto toca el mismo par |
| **Revalorizaciones G2 (período)** (T1211) | Σ del ajuste (`deltaValue`, con signo) de las **revalorizaciones G2 `APPLIED`** del período sobre los pares del proyecto, por **par (artículo, almacén)**; `revaluationDelta` en resumen/proyecto/artículo y filas en `revaluations[]` | **Informativa: no se suma a la existencia valorizada.** Puede ser negativa; un par compartido se repite en cada proyecto y el resumen lo cuenta una vez; `inventoryValue` sigue siendo stock actual × costo promedio actual (incluye todas las G2 aplicadas hasta hoy, no solo las del rango); `CANCELLED` quedan fuera |
| **PDEs aplicados** / **Proyectos** | Conteo de PDE `Aplicado` agrupados y de filas (incluye «Sin proyecto») | — |
| **Borradores / anulados ignorados** | PDE `DRAFT` / `CANCELLED` bajo el mismo filtro, contados aparte | **No suman** en ningún total y no aparecen en las tablas; el aviso solo sale si hay alguno |

- **Solo entran PDE reales `Aplicado`**: un borrador o un PDE anulado no informa importes; se cuenta
  en el aviso como ignorado. Los **PDE estimados** (`isEstimate=true`, tanto los vigentes como los
  `SETTLED` regularizados) quedan **fuera** del informe (entran al aplicar el PDE final real). En un
  PDE final **en modo variación**, `expenseTotalBase` es el gasto real, `capitalizedTotal`/`cogsTotal`
  son los del estimado y `varianceTotal` la diferencia a resultado; por eso la identidad es
  `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`.
- **Filtros:** **Desde**/**Hasta** comparan con la **fecha del PDE** (día del tenant, inclusivo); si
  el rango está invertido no se consulta y se avisa. **Proyecto** acota los PDE y también los
  ignorados. La **sucursal** se puede acotar por API (`branchId`), pero la pantalla no tiene selector
  de sucursal: filtra por Desde/Hasta/Proyecto.
- **Fecha contable:** la fecha contable (`Contab.`) del PDE se muestra con el día que se escribió
  (una medianoche UTC no se corre al día anterior); si el PDE guardó un instante, se lee en la zona
  del tenant.
- **Origen (T1209):** cada PDE del detalle publica su origen —`receiptId`/`receiptCode` o
  `purchaseInvoiceId`/`purchaseInvoiceCode`; el que no aplica viaja en `null`. La columna «Origen»
  (`purchase-import-pde-origin`) y el CSV muestran el código del documento de origen. Las
  definiciones de gastos, capitalizado, COGS, landed en existencia y existencia valorizada **no
  cambian** por el origen FCP.
- **Límites:** no **genera** G2 ni revaloriza ni contabiliza nada, y la
  existencia valorizada no es una imputación exacta por proyecto. **Desde T1211** incluye la
  **lectura** de G2 (§10.3): no genera G2 ni asientos, se atribuye por par (puede solaparse entre
  proyectos y el resumen deduplica), excluye `CANCELLED`, y **no** es una conciliación histórica:
  `revaluationDelta` es informativa y no se suma a la existencia valorizada. Tampoco hay
  generación automática de G2 desde el PDE ni Playwright específico de G2. El CSV incluye el
  detalle del proyecto **seleccionado**, no el de todos.
- **Cuenta del gasto con clearing (T1212):** en «Gastos del proyecto» (`expenses[]`) y en el CSV, la
  **cuenta** de una línea capitalizada con clearing es la **realmente acreditada** por el PDE (la
  cuenta de tránsito/clearing), no la cuenta de gasto que se capturó en la FCP. Es lo esperado y no
  cambia los importes del informe (§9.6).

### 10.3 Revalorizaciones G2 del período (T1211)

Si en el período hubo **revalorizaciones de inventario (G2)** aplicadas sobre artículos/almacenes
que tocan los PDE del proyecto, el informe las muestra como **lectura informativa**:

- **Tarjeta «Revalorizaciones G2 (período)»** en el resumen: importe en Bs **con signo** (`+` si
  aumenta el valor, `-` si lo disminuye, `0,00` si no hay). Lleva la pista «Informativa · no se suma
  a la existencia valorizada».
- **Columna «Revaloriz. G2 (Bs)»** en la tabla de proyectos y en la tabla de artículos del detalle.
- **Sección «Revalorizaciones G2 del período»** en el detalle del proyecto seleccionado, con:
  **Código G2, Fecha, Motivo, Artículo, Almacén, Cantidad y Ajuste (Bs)**. El pie muestra el **Total
  G2 del proyecto**; si no hay G2 para los pares del proyecto se ve el estado vacío «Sin
  revalorizaciones G2 en el período para los pares del proyecto».
- **CSV:** `Revalorización G2 (Bs)` en el resumen (incluida la fila TOTAL), en proyectos y en
  artículos; y la sección «Revalorizaciones G2 del período» del proyecto seleccionado.

**Qué significa (y qué no).**

- **Es el efecto de las G2 `APPLIED` del período filtrado** (mismo Desde/Hasta por la fecha de la
  revalorización, día del tenant; si se filtra sucursal por API, de esa sucursal) sobre los pares
  `(artículo, almacén)` de los PDE aplicados del proyecto. Las G2 **anuladas (`CANCELLED`) no
  cuentan**.
- **No se suma a la Existencia valorizada.** La existencia valorizada es el stock **actual** por su
  costo promedio **actual**, que ya incluye las revalorizaciones aplicadas (también las de antes del
  rango). Por eso la existencia valorizada **no** es «la de antes + la revalorización G2».
- **G2 no tiene proyecto:** el informe la atribuye por **par (artículo, almacén)**. Si dos proyectos
  comparten un artículo/almacén, la misma G2 aparece en ambos; el **resumen** la cuenta una sola vez.
- **Puede ser negativo** (una disminución de valor) y puede ser 0 aunque haya G2 de otros pares o de
  otro período.
- **No es una revalorización ni un asiento:** el informe no crea G2, no cambia costos ni
  contabilidad, y no genera asientos. **Tampoco genera G2 automáticamente desde el PDE**: la G2 se
  crea en **Inventario → Stock → Revalorización de Artículos** (capítulo 08 §7).
- **Notas del informe:** desde T1211 son **6** e incluyen la explicación de G2 (no aditividad,
  solapamiento, `APPLIED`/`CANCELLED`, sucursal y fecha). Léalas al pie del informe y en el CSV.

**Ejemplo.** Con 15 u de un artículo a costo 110 (existencia valorizada 1.650): si el período tiene
una G2 que sube el costo a 130 (+300) y otra que lo baja a 120 (−150), la tarjeta muestra **+150**.
Si además hubo ayer una G2 que dejó el costo en 125, la **Existencia valorizada** de hoy es **1.875**
(15 × 125) — no 1.650 + 150—: incluye la G2 de ayer, que no está en el rango de hoy. La
revalorización G2 del período es **+150**; la existencia valorizada es **1.875**.

**Límites de la lectura G2.** Solo `APPLIED`; rango por `StockRevaluation.date` (día tenant); si se
filtra `branchId` por API, misma sucursal (sin filtro, todas); `projectId` no filtra G2; no se
publica `postingDate`; no es conciliación histórica ni imputación por proyecto; no hay Playwright
específico de G2. Detalle técnico: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
§7.d y [`plan-compras-importacion-fase4.md`](../plans/plan-compras-importacion-fase4.md) §9.

**Decisión contable — estado tras T1212.** La **cuenta de tránsito/clearing** por tipo de gasto **sí
está implementada** desde T1212 (§9.6; migración aditiva
`20261221100000_t1212_landed_cost_clearing_account`): es opcional y, si se configura, la FCP del
gasto debita clearing y el PDE lo acredita. En el informe, la **cuenta** que muestra la línea de
gasto con clearing es la **realmente acreditada** (la de tránsito), no la de gasto; los importes no
cambian. La **provisión estimada** de aduana/landed costs **sigue sin implementarse**: es una
**decisión contable pendiente** del usuario, no un bug (el circuito sin clearing —capitalizar el
gasto real al aplicar el PDE— es válido; el «almacén transitorio» es un almacén operativo, no una
cuenta). Detalle: guía contable §7.d.6 y §7.e.

---

## 11. Pagos y anticipos a proveedores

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

> **Con PDE aplicado (T1206):** pagar la FRC sigue **permitido**; el pago queda `POSTED`, baja el
> saldo y no altera el costo promedio ni el asiento del Precio de Entrega. El mapa muestra el pago y
> el PDE juntos, y anular el pago también se permite. Para anular la FRC con pago activo primero
> anule el pago (y, si hay PDE aplicado, también el PDE).

![Lista de pagos efectuados](img/07-pagos-lista.png)

![Detalle del pago y sus aplicaciones](img/07-pago-lineas.png)

---

## 12. Anulación de facturas de compra

Igual que en ventas, la anulación es un **documento propio** de cancelación. Se hace desde la factura
(**⋯ → Anular factura**) dentro del plazo y sin pagos aplicados; fuera de plazo o con pagos, se
corrige con **Nota de Crédito**.

> **Con PDE aplicado (T1206):** si la factura está vinculada a un Precio de Entrega **Aplicado**
> (como factura de gasto o por su recepción), la anulación responde **400** y nombra el PDE: anule
> primero el Precio de Entrega. Si además hay un pago activo, el primer aviso es el de pagos.

Las facturas anuladas quedan en **Compras → Facturas de Compra → Cancelaciones** con su documento de
cancelación (**CAN-C**), la factura que anula, el proveedor y el importe.

![Facturas de cancelación de compra](img/07-facturas-cancelacion.png)

---

## 13. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar» | Falta la tasa del día. | Cárguela en **Tesorería → Tipos de Cambio**. |
| No aparece la opción del menú | Falta el permiso del módulo. | Pida el permiso en **Roles** (cap. 05). |
| No se puede guardar la recepción: «El almacén no pertenece a la sucursal» | Almacén de otra sucursal. | Elija un almacén de SU sucursal. |
| No deja confirmar la recepción de un artículo con lote/serie | Falta asignar lote/serie. | **Asignar lotes/series** en la línea y cubrir la cantidad. |
| «La recepción ya movió el inventario: emita una FACTURA DE RESERVA…» (400, T865) | Se intentó emitir una FCP normal desde una recepción. | Emita la **F. Reserva de Compra (FRC)** desde la recepción: es la factura del circuito con recepción. |
| La compra movió stock o duplicó el asiento | Se cargó una factura manual/FCP para un hecho que ya tenía recepción y FRC. | Con recepción, la factura es la **FRC** (no se emite FCP posterior); no cree otra factura por el mismo hecho. |
| No aparece «factura final» en la FRC | El flujo «factura final desde reserva» **se retiró** (2026-12-16): la FRC **es** la factura final. | Use la FRC para pagos y notas; los documentos legados siguen legibles y cancelables, pero **no aparecen en el mapa** (T1205b: son alternativas, no un eslabón del flujo). |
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
| **400** «La factura de compra directa no puede referenciar una recepción/FRC; use la Factura de Reserva de Compra como factura final del circuito (T865).» | Se intentó crear una FCP directa manual (o con el formulario genérico) referenciando una recepción o una FRC | Con recepción, la factura es la **FRC**; cree/confirme la **Factura de Reserva de Compra** desde la recepción. Una FRC manual (`isReserve='Y'`) sí puede llevar su recepción |
| La auto-carga no trae un gasto del proyecto | La factura de gasto sigue en **Borrador**, está anulada, es de otro proyecto, ya se aplicó en otro PDE, es inventariable o la línea no tiene cuenta resoluble | Confirme la factura de gasto (la auto-carga solo lee `Abierta`/`Cerrada`), revise el proyecto, la cuenta de la línea y que no esté aplicada en otro PDE; el selector manual muestra el detalle |
| Al abrir un PDE guardado **no** se cargan gastos nuevos | Es lo esperado: la auto-carga es para borradores nuevos; un PDE guardado conserva sus gastos | Use «Cargar gastos del proyecto» (selector manual) o cree un PDE nuevo; si enciende el checkbox explícitamente, trae los faltantes del proyecto |
| Al anular un PDE con mercadería vendida aparece un asiento de **reclasificación** | Lo vendido se revirtió contra Costo de Ventas y hay que pasar la diferencia a Inventario (D8, T1205) | Es lo esperado: revise el asiento de reclasificación (Dr Inventario/Cr Costo de Ventas, o inverso); el promedio y los saldos quedan correctos |
| El costo de inventario del PDE no usa la tasa del PDE | Con D7 la recepción conserva la **tasa histórica** de su documento; el asiento del PDE sí usa la suya | Es lo esperado: compare el costo de la recepción a la tasa de la recepción |
| Un FCP histórico (p. ej. FCP-10/FCP-1) **no aparece** en el mapa | Es un artefacto de UAT anterior a T865 (un FCP derivado de una FRC, sin asiento): T1205b lo excluye porque **FRC y FCP son alternativas** | Es lo esperado; su página directa queda aislada. Use la **FRC** (la factura final) para pagos y notas; no cree una FCP para un hecho que ya tiene FRC |
| El pago de una FRC aparecía ligado a un FCP histórico | Antes de T1205b los vínculos de pagos de la UAT apuntaban al FCP legado | La migración `20261220030000_t1205b_remove_legacy_reserve_fcp_links` re-apunta el pago a su **FRC** (PAG-1→FRC-1; PAG-4→FRC-2) y borra los vínculos inválidos; no toca el pago ni la factura |
| **400** «No se puede cancelar la recepción porque tiene el Precio de Entrega PDE-… aplicado. Anule primero el Precio de Entrega.» | Se intentó anular una recepción con PDE **Aplicado** (T1206) | Anule primero el **Precio de Entrega** (con motivo) y luego la recepción; si corresponde, vuelva a aplicar el PDE |
| **400** «No se puede anular la factura porque está vinculada al Precio de Entrega PDE-… aplicado. Anule primero el Precio de Entrega.» | Se intentó anular una FRC/FCP vinculada a un PDE **Aplicado** (como gasto o por su recepción) (T1206) | Anule primero el PDE; si la factura tiene pago activo, anule primero el pago (aviso T411) y el PDE |
| **400** «No se puede crear/anular la devolución de compra / la nota de crédito: el documento está vinculado al Precio de Entrega PDE-… aplicado. Anule primero el Precio de Entrega.» | Devolución o NC sobre un flujo con PDE **Aplicado** (T1206) | Anule primero el PDE, opere la devolución/NC y, si corresponde, vuelva a aplicar el PDE. No hay recálculo automático |
| **400** al aplicar: «…solo se costea una recepción cerrada.» / «…la recepción X está anulada.» / «…la factura de gasto X está en estado DRAFT; solo se capitalizan facturas contabilizadas (OPEN/CLOSED).» / «…existe la devolución de compra … activa…» / «…existe la nota de crédito … activa…» | El PDE intenta aplicarse con recepción no cerrada/anulada, gasto en borrador/anulado, o devolución/NC activas (T1206) | Cierre la recepción, confirme la factura de gasto, o anule primero la devolución/NC; luego aplique el PDE. El PDE sigue en Borrador y sin asiento |
| **400** «No se puede anular el Precio de Entrega: la recepción X está en estado CANCELLED; no se puede restaurar su costo.» | Se intentó anular un PDE cuya recepción ya no está cerrada (p. ej. anulada) (T1206) | Regularice la recepción; la anulación del PDE necesita una recepción `CLOSED` para restaurar su costo |
| ¿Pagar la FRC con PDE aplicado está bloqueado? | **No**: es lo esperado (T1206); el pago no cambia el costeo | Registre el pago normalmente; el mapa muestra Pago + Precio de Entrega. Para anular la FRC con pago activo, anule primero el pago y el PDE |
| El informe **«Importación por proyecto»** no muestra un PDE que sí está aplicado | El rango Desde/Hasta usa la **fecha del PDE** (día del tenant), el filtro de Proyecto puede ser otro, o el PDE no está `Aplicado` | Revise el rango y el proyecto; solo suman los PDE `Aplicado`. Los borradores y anulados se avisan como ignorados y no suman |
| La **existencia valorizada** del informe no coincide con el costo del proyecto | Es el stock **actual** del par artículo/almacén (puede incluir otros orígenes y solaparse entre proyectos); el landed en existencia es una **estimación** | Es lo esperado (T1207): en el resumen cada par cuenta una vez; no es imputación exacta por proyecto. La **revalorización G2** del período (T1211) es informativa y **no se suma**: la existencia valorizada ya refleja las G2 en el costo promedio actual |
| La tarjeta o la sección **«Revalorizaciones G2 del período»** sale en **0** o vacía | No hay G2 `APPLIED` en el rango (por `StockRevaluation.date`, día del tenant) sobre los pares del proyecto; las G2 `CANCELLED` no cuentan; si se filtró sucursal por API, una G2 de otra sucursal no entra | Es lo esperado (T1211): revise el rango Desde/Hasta, que la G2 esté **Aplicada** y que toque el mismo artículo+almacén del PDE. Si no hay G2, se muestra `0,00` y el estado vacío en el detalle |
| La **revalorización G2** no coincide con la variación de la **existencia valorizada** | La existencia valorizada es stock actual × costo promedio actual e incluye **todas** las G2 aplicadas hasta hoy (también fuera del rango); `revaluationDelta` es solo el efecto de las G2 `APPLIED` **del período** sobre los pares del proyecto. No son aditivas | Es lo esperado (T1211): **no sume** la revalorización G2 a la existencia valorizada; lea una como «efecto de las G2 del período» y la otra como «valor actual de la existencia» |
| **No veo el asiento contable** del Precio de Entrega | El **borrador no contabiliza** (se genera al aplicar) o el PDE no está aplicado; también puede faltar el permiso `journal-entries:view` para el enlace (el código se ve igual) | Abra el PDE guardado y revise la sección **«Asiento contable»**: en borrador solo hay aviso; en aplicado se ven las entradas, líneas y totales; con `journal-entries:view` use **«Ver asiento»**. Si el detalle no trae entradas (documento antiguo o contabilidad inactiva) se muestra el aviso con la transacción si existe |
| **400** «No se importó ningún tipo de gasto: el CSV tiene N error(es). Fila X: …» (y «y N más») | El CSV de tipos tiene filas inválidas (código/nombre/cuenta vacíos, cuenta inexistente/bloqueada/inactiva, método/estado inválido, código repetido, longitudes, etc.) (T1208) | **No se importó nada** (la validación es total). Corrija las filas que indica el mensaje (se listan hasta 8 + «y N más») y vuelva a importar; use **Exportar CSV** como plantilla |
| **400** «La cabecera del CSV no tiene las columnas obligatorias: …» / «El CSV tiene N filas de datos y el máximo es 1000…» | Falta `codigo`, `nombre` o `cuentaCodigo` en la cabecera, o el archivo supera 1000 filas | Use la cabecera `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado` (o los alias en inglés) y divida el archivo en partes de hasta 1000 filas |
| **No aparece «Importar CSV»** en Tipos de Gasto | Falta el permiso `landed-costs:create` (exportar solo exige `landed-costs:view`) | Pida el permiso de alta del módulo `landed-costs`; **Exportar CSV** sigue disponible con `view` |
| **No puedo borrar una dimensión heredada** de un gasto | Hay que dejar el campo **vacío** y guardar para que el formulario envíe `null` explícito (T1208); en modo ver o con el PDE aplicado los campos son de solo lectura | Edite el PDE en borrador, abra **Dimensiones** en la fila del gasto, borre el campo y guarde; si el PDE ya está aplicado, anúlelo con motivo para corregir |
| **No aparece «Precio de Entrega»** en **Copiar a** de una Factura de Compra, o está deshabilitado | La factura es una **FRC** (`isReserve='Y'`), una FCP ligada a una recepción, un borrador, una anulada, no tiene líneas inventariables o hay cambios sin guardar (T1209). El tooltip dice el motivo | Si es FRC o FCP ligada a recepción, el origen del PDE es la **recepción**; si es borrador, **guarde y confirme** la FCP; si es anulada, no se costea; si faltan inventariables, no hay mercadería que costear; si hay cambios, guárdelos |
| **400** «La factura FCP-… no es una Factura de Compra directa (es de reserva o está ligada a una recepción).» / «…está en estado DRAFT; confírmela antes de costearla.» / «…está anulada; no se puede costear.» / «…no tiene líneas de artículos inventariables: no hay mercadería que costear.» | Se intentó originar (o previsualizar/aplicar/anular) un PDE desde una factura que no es una FCP directa elegible (T1209) | Use una **FCP directa `Abierta`/`Cerrada`** con líneas inventariables; si es borrador, confírmela primero; si es FRC o viene de recepción, use la recepción como origen |
| **400** «La línea N no pertenece a la factura FCP-…» | La línea enviada no es de la factura de origen (formulario desactualizado o llamada manual) | Recargue el formulario desde **Copiar a → Precio de Entrega**; no mezcle líneas de otra factura |
| **400** «La línea N de la factura FCP-… pertenece al almacén X; no se puede costear en otro almacén (Y).» | Se intentó forzar un almacén distinto del de la línea de origen (T1209: no hay override de almacén) | No envíe otro `warehouseId`; el PDE hereda el almacén de la línea de la FCP/recepción. Para cambiarlo, edite la línea de origen antes de costear (p. ej. almacén transitorio) |
| **400** «No se puede cambiar el origen del Precio de Entrega…» / «…tiene un solo origen: recepción o Factura de Compra directa, no ambas» / «El Precio de Entrega necesita una recepción de mercadería o una Factura de Compra directa como origen» | Se intentó cambiar el origen de un PDE existente o enviar los dos/ninguno (T1209) | El origen es **inmutable**: un PDE nace de una recepción **o** de una FCP directa. Cree un PDE nuevo si necesita cambiar de origen |
| **No veo la sección «Costeo por lote / serie»** en el PDE guardado | El panel (pestaña **Detalle**) solo aparece si el PDE tiene `trackingAllocations`: el artículo no es de lote/serie, la línea de origen no trae asignaciones, o el grupo cayó al **fallback** agregado (p. ej. suma de cantidades que no cuadra o serial en otro estado) — ver §9.5 | Es el comportamiento esperado: revise que la recepción/FCP tenga los **lotes/series** asignados y que la suma cubra la cantidad; si no hay traza válida, el costo se reparte como antes (sin tabla por lote) |
| El costeo por lote **no toca un lote viejo** del mismo artículo/almacén | Es lo esperado desde T1210: solo se revalorizan los lotes que la línea de origen declara; el lote viejo queda intacto | Revise que la recepción/FCP declare el lote correcto; no hay revalorización proporcional de “todos” los lotes cuando el grupo es trazable |
| **Error de suma** de lotes/series contra la cantidad recibida | El helper exige que la suma de asignaciones iguale la cantidad de la línea (LOT) o que haya un serial por unidad (SERIAL); si no, el grupo cae al fallback agregado | Corrija las asignaciones de lote/serie en la recepción o FCP; si el PDE ya se aplicó, anúlelo y vuelva a aplicarlo con la traza correcta |
| El PDE con origen FCP actualizó el costo de la **FCP** y no el de una recepción | Es lo esperado: con origen FCP se actualizan `unitCost/cost/totalCost` de las líneas y `totalCost` de la factura; no hay recepción (T1209) | Revise la FCP y su kardex; el movimiento `LANDED_COST` lleva `purchaseInvoiceId` |
| El asiento del PDE tiene **3 líneas** (Dr Inventario + Dr COGS + Cr gasto) y no 2 | Parte de la mercadería **ya estaba vendida** al aplicar: la parte vendida va a COGS y la que sigue en stock a Inventario (partición NIC 2/IAS 2; T1209). **No es un error ni una línea de impuesto** | Es lo esperado (§9.3). Si quiere **2 líneas** (todo a Inventario), aplique el PDE **antes** de vender/traspasar; con todo vendido verá 2 líneas Dr COGS / Cr gasto |
| El **Dr Inventario** del PDE no coincide con la suma “a ojo” de las líneas | Los débitos de Inventario de las líneas del mismo artículo+almacén (misma cuenta y dimensiones) se **fusionan** en una sola línea; idem COGS (T1209) | Es lo esperado (`_groupJournalLines`): revise el detalle por línea en el reparto (`LandedCostItem`) y el total del asiento |
| **«Asiento Preliminar» está deshabilitado** en un PDE nuevo | Sin documento guardado no hay `documentId` para el preview (T1209) | Guarde el borrador (o abra un PDE guardado) y vuelva a pulsar **«Asiento Preliminar»**; en borrador verá el asiento simulado, en aplicado el real `ASI-…` |
| El preview de un PDE **anulado** muestra la **reversa** y no la reclasificación D8 | Por diseño (T1209): el preview de un anulado devuelve la reversa real contabilizada; la reclasificación D8 sigue en el detalle `accountingEntries` y en el panel «Asiento contable» | Revise la reclasificación en el panel **«Asiento contable»** (o en Asientos); el botón «Asiento Preliminar» muestra la reversa |
| El PDE **no tiene un selector de almacén** | El almacén lo define la **línea de origen** (recepción o FCP directa): el PDE lo hereda por línea y lo muestra en solo lectura (columna «Almacén»; T1209) | Elija el almacén (p. ej. el transitorio) en la línea de la Recepción o de la FCP antes de copiar a Precio de Entrega; no hay override en el PDE |
| **400** «La cuenta de tránsito/clearing no puede ser la misma que la cuenta de gasto del tipo…» | En el tipo de gasto eligió la misma cuenta para gasto y clearing (T1212) | Elija una cuenta de **balance** distinta (p. ej. «Mercaderías en Tránsito») o deje el clearing vacío («Quitar selección») |
| **400** «…es de tipo INCOME/EXPENSE/EQUITY: la cuenta de tránsito/clearing debe ser de activo o pasivo…» | La cuenta de tránsito no es de balance (T1212) | Use una cuenta `ASSET` o `LIABILITY` de detalle; el clearing no es una cuenta de resultado |
| **400** «La cuenta de tránsito/clearing … está bloqueada o inactiva / es agrupadora / no existe en este tenant» | La cuenta no es imputable o no es de la empresa (T1212) | Actívela/desbloquéela, elija una de detalle o cree la cuenta en el plan de la empresa |
| **400** «La cuenta de gasto … es de tipo …: la cuenta de gasto del tipo de importación debe ser de resultado de gasto o costo (EXPENSE o COST)» | La cuenta de gasto del tipo no es de resultado de gasto/costo (T1212; también lo valida la importación CSV) | Elija una cuenta `EXPENSE` o `COST` activa y de detalle como cuenta de gasto del tipo |
| **400** «Ruteo ambiguo: el tipo de gasto activo X ya usa la cuenta de gasto N pero …» | Dos tipos **activos** comparten cuenta de gasto y tienen clearing distinto (o uno no tiene) (T1212) | Use cuentas de gasto distintas, la **misma** cuenta de tránsito en ambos, o inhabilite uno de los tipos |
| La **FCP del gasto** sigue debitando la cuenta de gasto aunque configuré clearing | La FCP se posteó **antes** de configurar el clearing (histórico), el tipo está **inactivo**, la línea es **inventariable**, o un CSV dejó ruteo ambiguo (T1212) | El clearing rutea solo FCP **nuevas** de líneas de **servicio** de un tipo **ACTIVE** con clearing y sin ambigüedad; revise el tipo/estado/línea y el maestro tras importar CSV |
| El **PDE** acredita la cuenta de gasto y no el clearing | La FCP de origen es histórica (debitó gasto), el gasto no está trazado a la línea de la FCP, o la línea es de mercadería (T1212) | Es lo esperado si la FCP debitó gasto: el PDE **espeja el débito real**. Si la FCP sí debitó clearing, revise la traza de la línea de gasto y que sea de servicio |
| El **saldo de la cuenta de tránsito** no queda en cero | Falta aplicar el PDE que capitaliza, la línea no está trazada, hay una **ND** (no rutea) o una NC de servicio sin postear (la devolución es logística y no rutea) (T1212) | Aplique el PDE sobre la línea trazada; emita la NC; revise **Informes → Reportes → «Saldos de tránsito / clearing»** (T1215; cap. 11 §5.7): cuenta **Pendiente** con saldo y movimientos con saldo corrido; contraste contra el mayor |
| El informe **«Saldos de tránsito / clearing»** no muestra una cuenta, sale **Sobre-aplicado** o la lista de movimientos se corta | La cuenta dejó de estar configurada en todos los tipos; se acreditó más de lo que se debitó; o la lista supera el tope de 2000 (el resumen es del total real) (T1215) | Consulte la cuenta histórica por API con `clearingAccountId`; revise los movimientos con saldo corrido; acote Desde/Hasta o Sucursal. Detalle: cap. 11 §5.7 |
| El **preview de una NC en borrador** muestra una contrapartida de gasto y no el clearing | El preview de la NC en borrador no transporta la factura de origen (`purchaseInvoiceId`), así que no aplica el fallback por débito POSTED para una línea de servicio con artículo y sin cuenta capturada (C8, T1212) | Es un límite declarado del **borrador**: la NC **aplicada** sí espeja el débito real y acredita clearing; revise el asiento real tras aplicarla |
| El informe **F4** muestra la cuenta de **tránsito** en la cuenta del gasto | Es la cuenta **realmente acreditada** por el PDE (T1212) | Es lo esperado: `expenses[].accountId/accountCode/accountName` publica clearing para esas líneas; los importes no cambian |
| **No veo el clearing en el CSV** de tipos de gasto | El CSV no transporta la cuenta de tránsito/clearing (cabecera sin cambios; T1212) | Configúrelo en el formulario del tipo («Cuenta de tránsito / clearing (opcional)») o por API; el CSV conserva el clearing ya configurado |
| **400** al crear/confirmar una recepción con costos estimados: «El tipo de gasto X — Y no tiene cuenta de provisión de costos estimados configurada…» | El tipo elegido no tiene `accrualAccountId`, está inactivo o es de otro tenant; la recepción se revierte entera (T1216) | Configure la **Cuenta de provisión de costos estimados** (LIABILITY, distinta de gasto y clearing) en **Tipos de Gasto de Importación** o quite el costo estimado; §9.7 y guía de parametrización §2.10 |
| **400** al guardar un tipo de gasto por la **cuenta de provisión**: «…no puede ser la misma que la cuenta de gasto / de tránsito/clearing», «…debe ser una cuenta de pasivo (LIABILITY)», «…está bloqueada o inactiva / es agrupadora / no existe» | La cuenta de provisión debe ser una cuenta de **pasivo** activa, de detalle, no bloqueada y **distinta** de la de gasto y de la de tránsito/clearing (T1216) | Elija una cuenta `LIABILITY` distinta (p. ej. «Provisión de costos estimados de importación») o deje la provisión vacía; §9.7 |
| El **PDE estimado** no aparece tras confirmar la recepción | La recepción no tenía **Costos estimados de importación** guardados (se capturan al crear, antes de confirmar), o la recepción venía de un camino sin estimados | Verifique la sección «Costos estimados de importación» en el alta y confirme; el PDE estimado se crea al confirmar (§9.7). Una recepción sin estimados no crea PDE estimado |
| La **provisión** sigue apareciendo en el informe tras registrar la FCP real | La FCP real debita clearing o gasto y **no cancela** la provisión; el estimado solo se regulariza con el **PDE final** o se revierte anulándolo (T1216) | Aplique el **PDE final** con los costos reales (el estimado se anula y queda provisión 0, clearing 0, Inventario/COGS reales) o anule el estimado con motivo; §9.7 |
| **No puedo anular la recepción**: «…tiene el Precio de Entrega PDE-… aplicado. Anule primero el Precio de Entrega.» con un PDE **Estimado** | El costo estimado quedó devengado como PDE estimado `APPLIED`; rige la guarda existente (T1216) | Anule primero el **PDE estimado** (acción **Anular**, motivo obligatorio) en **Precios de Entrega** y luego la recepción; o aplique el PDE final que lo reemplaza (§9.7) |
| El **PDE final** no muestra «Reemplaza al PDE estimado #…» | El estimado ya estaba anulado (manual) o no había estimado vigente al aplicar; o se está mirando el **borrador** (el `estimateId` se escribe al aplicar) | Es lo esperado: sin estimado vigente el final aplica normal sin `estimateId`; aplique el final para ver el aviso. La anulación del estimado hecha antes deja el inventario a costo de mercadería (§9.7) |

---

## 14. Checklist rápido de una compra completa

1. Solicitud aprobada (si el proceso la exige).
2. Cotización/orden con proveedor y precios.
3. Recepción confirmada con lote/serie asignado (stock ingresado). Si la FRC es de avance, la
   recepción nace **desde la FRC** y hereda orden/proyecto; la orden queda `Recibida/Facturada`.
   Si va a usar **costos estimados de importación** (§9.7), el tipo de gasto debe tener su **cuenta
   de provisión** configurada y la recepción se crea con la sección **«Costos estimados de
   importación»** antes de confirmar: al confirmar se devenga el **PDE estimado** (Dr Inventario/COGS
   · Cr Provisión).
4. FRC **emitida** (si nació en Borrador, pulse **Confirmar**): IVA crédito según indicador; revisar
   líneas exentas, precio/descuento y, si la factura difiere de lo recibido, la **Diferencia de
   Precio** y la **Diferencia de Cambio**. Es la **factura final**: la cadena termina aquí.
5. Retenciones IT/RC-IVA cargadas en la factura: **FRC** si hubo recepción; **FCP** si la compra fue
   directa.
6. Precio de entrega: al abrir el borrador desde la recepción con proyecto (o desde una **FCP
   directa** confirmada, T1209), los gastos del proyecto ya contabilizados se **auto-cargan**
   (revise el resumen y el criterio de reparto; puede agregar gastos manuales o quitarlos). Si va a
   usar un **almacén transitorio**, elíjalo en la línea de la recepción/FCP antes de copiar: el PDE
   lo hereda y lo muestra en la columna «Almacén» (solo lectura). Revise el **Asiento Preliminar**
   del borrador (simulado; 2 líneas Dr Inventario / Cr gasto, o 3 con Dr COGS si ya se vendió
   parte) y aplíquelo si hubo gastos de importación (también si la recepción nació de una FRC).
   Con **lote o serie**, tras aplicar, revise la sección **«Costeo por lote / serie»** de la
   pestaña **Detalle** (§9.5) para ver cuánto costó cada lote/serie y cuánto fue a Inventario/COGS.
   Luego consulte el mapa en el panel **Trazabilidad → Ver mapa** y, si usó almacén transitorio,
   **traspase** la mercadería al almacén de venta (§9.4).
   Si configuró **cuenta de tránsito/clearing** (§9.6), el borrador y el asiento del PDE mostrarán
   **Cr cuenta de tránsito** (no la de gasto) y la FCP del gasto **Dr cuenta de tránsito**; verifique
   que el saldo de la cuenta de tránsito quede en **cero** tras aplicar.
   Si hubo **costos estimados** (§9.7), el PDE final (con los gastos reales) **anula el PDE
   estimado** en la misma transacción y deja `estimateId`; compruebe que la provisión y el clearing
   queden en **cero**, el Inventario/COGS al **costo real** y que el informe de clearing ya no
   muestre la provisión (sección **«Provisiones de costos estimados»**).
7. Pago registrado y aplicado; anticipo si pagó antes de factura. El pago de la FRC **se permite con
   el PDE aplicado** (no altera el costo). Si necesita anular la recepción, una factura vinculada, o
   crear/anular una devolución/NC de un flujo con PDE aplicado, **anule primero el PDE** (T1206).
8. Verifique en **Informes → Importación por Proyecto** (§10), **Compras**, **Aging CxP**, **Libro
   IVA** y **Retenciones Practicadas** (capítulo 11). Si hubo revalorizaciones G2 del período sobre
   los artículos importados, revise la tarjeta/columna/sección **«Revalorizaciones G2»** del informe
   (§10.3): es informativa y no se suma a la existencia valorizada.

> **Compra directa (sin recepción):** no hay recepción ni FRC; la **FCP** mueve el stock y contabiliza,
> y la cadena termina en ella. **Desde T1209** la FCP directa confirmada con líneas inventariables
> puede originar un **Precio de Entrega** (Copiar a → Precio de Entrega; §9.1): el PDE capitaliza los
> gastos de importación sobre el almacén elegido en la línea de la FCP y actualiza el costo de la
> factura; el informe F4 muestra «Origen» `FCP-…`.

---

[← Anterior: 06 · Ventas](06-ventas.md) · [Volver al índice del Tomo 2](indice-tomo-2.md) · [Siguiente: 08 · Inventario →](08-inventario.md)
