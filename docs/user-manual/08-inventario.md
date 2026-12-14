# 08 · Inventario: stock, lotes, series y costo

> **Tomo 2 — Operación y reportes.** Este capítulo explica cómo se mueve y se valora el inventario:
> entradas, salidas, traspasos, ajustes, tomas de inventario y revalorizaciones; el manejo de **lotes
> y series**; la **salida valorizada al costo promedio**; y las consultas de stock por almacén,
> kardex y trazabilidad.
>
> Pantallas verificadas en UAT2, sucursal **SUC-01**, almacenes **ALM-01 Almacén Materia Prima** y
> **Almacén Producción**. Documentos de ejemplo: **ENT-1, SAL-2, TRA-1, AJU-1, TIN-2, REV-1**; lotes
> **LOTE-UAT2-001/BOB/ENT** y series **SER-UAT2-0001/0002**.

---

## 1. Antes de empezar

### 1.1 Permisos

| Pantalla | Permiso | Acciones |
|----------|---------|----------|
| Entradas de mercadería | `stock-entries` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Salidas de mercadería | `stock-exits` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Traspasos | `stock-transfers` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Ajustes | `stock-adjustments` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Tomas de inventario | `stock-counts` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Revalorizaciones | `stock-revaluations` | `view`, `create`, `cancel` |
| Lotes | `batches` | `view`, `create`, `edit`, `delete` |
| Series | `serial-numbers` | `view`, `create`, `edit`, `delete` |
| Artículos / Almacenes | `items` / `warehouses` | según rol |
| Kardex / Reportes de stock | `items:view` (kardex) y `reports:view` | lectura/exportación |

### 1.2 Conceptos que hay que tener claros

- **Almacén:** cada movimiento ocurre en un almacén. El stock se lleva **por artículo y almacén**.
- **Costo promedio:** el ERP valoriza el inventario al **costo promedio ponderado** del artículo. El
  costo cambia cuando ingresa mercadería a otro costo; **no** se edita a mano en una salida.
- **Tipo de trazabilidad del artículo:** **Ninguno**, **Lote** o **Serie**. Se configura en la ficha
  del artículo (**Inventario → Artículos → ficha → Valoración por lote/serie**) y es **obligatorio**
  asignarlo en todo movimiento.
- **Lote:** identifica una partida; puede tener **fecha de vencimiento**. Si el lote vence, el sistema
  **bloquea la salida**; además sugiere el lote por **FEFO** (primero el que vence antes) y avisa 30
  días antes del vencimiento.
- **Serie:** identifica una unidad; una serie = una unidad física, con estados **Disponible, Vendido,
  Devuelto, Dañado, Transferido**.

---

## 2. Entradas de mercadería

Se usan para ingresar stock **sin** una compra: devoluciones de clientes, producción, sobrantes,
ajustes positivos, etc.

1. **Inventario → Stock → Entradas de Mercadería → Nueva Entrada**.
2. Cabecera: **Almacén** (obligatorio), **Sucursal**, **Fecha**, **F. Contab.**, **Motivo**
   (Producción, Dañado, Vencido, Muestra, Conteo de inventario, Traspaso, Ajuste, Otro), **Moneda** y
   **Notas**.
3. **Detalle → Agregar línea:** artículo, cantidad, **costo unitario**, lote/serie si aplica y
   almacén.
4. Guarde como **borrador** o **Confirmar**. Al confirmar se mueve el stock, se escribe el kardex y se
   contabiliza el asiento. Después **no se puede editar**; solo anular con motivo.

![Lista de entradas](img/08-entradas-lista.png)

![Nueva entrada de mercadería](img/08-entrada-form.png)

![Detalle de una entrada](img/08-entrada-lineas.png)

> **Estados:** Borrador → **Confirmado** → **Cancelado**. Solo las confirmadas afectan stock y
> contabilidad.

---

## 3. Salidas de mercadería

Se usan para retirar stock sin venta: consumo interno, muestras, dañados, vencidos, donaciones, etc.

1. **Inventario → Stock → Salidas de Mercadería → Nueva Salida**.
2. Cabecera: **Almacén, Sucursal, Fecha, F. Contab., Motivo** (Producción, Dañado, Vencido, Muestra,
   Traspaso, Ajuste, Consumo interno, Donación, Otro), **Moneda**, **Notas**.
3. **Detalle:** artículo, cantidad y lote/serie si aplica.
4. **Confirmar** la salida: descuenta stock, escribe kardex y contabiliza.

![Lista de salidas](img/08-salidas-lista.png)

![Nueva salida de mercadería](img/08-salida-form.png)

### 3.1 La salida se valoriza al costo promedio (no se edita el costo)

Ésta es la regla más importante del módulo:

- **El costo de la salida lo pone el sistema**: toma el **costo promedio vigente** del artículo en el
  almacén (convertido a la moneda del documento y ajustado por el factor de la unidad de medida). La
  celda **Costo unit.** es de **solo lectura**.
- La pantalla lo explica en la pestaña **Detalle → Costos**: «El costo de la salida se toma del costo
  promedio; para corregir el costo usá una Revalorización de stock.»
- Si se intenta forzar un costo distinto, el backend responde **400
  `STOCK_EXIT_COST_MUST_BE_AVG`** y la pantalla muestra el mensaje real.
- Al **confirmar**, el sistema **vuelve a derivar** el promedio vigente (si hubo una revalorización
  entre el alta y la confirmación, revaloriza la línea, el kardex y el asiento).
- Resultado: **contabilidad = kardex = valoración del inventario**, al centavo.

![Costos de la salida (solo lectura)](img/08-salida-costos.png)

> **¿Y si el costo está mal?** No se corrige la salida: se corrige el **costo del artículo** con una
> **Revalorización de artículos** (§7), que ajusta el promedio y contabiliza la diferencia. Es el
> único camino previsto para cambiar el costo.

---

## 4. Traspasos entre almacenes

Trasladan stock de un almacén a otro **sin cambiar el costo**.

1. **Inventario → Stock → Traspasos → Nuevo Traspaso**.
2. Cabecera: **Almacén Origen**, **Almacén Destino**, **Fecha**, **F. Contab.**, **Sucursal**,
   **Motivo** (Traspaso, Ajuste, Otro), **Moneda**, **Notas**.
3. **Detalle:** artículos, cantidades y lote/serie cuando corresponda.
4. **Confirmar**. El stock sale del origen e ingresa al destino al mismo costo; el documento
   contabiliza el movimiento entre las cuentas de inventario.

![Lista de traspasos](img/08-traspasos-lista.png)

![Detalle de un traspaso](img/08-traspaso-detalle.png)

> Un traspaso **no cambia el costo**: mueve la misma valoración. Si el objetivo es cambiar el costo,
> use una **Revalorización** en el almacén de destino.

---

## 5. Ajustes de inventario

Corrigen la diferencia entre el stock del sistema y la realidad (faltantes o sobrantes).

1. **Inventario → Stock → Ajustes de Inventario → Nuevo Ajuste**.
2. Cabecera: **Almacén, Sucursal, Fecha, F. Contab., Motivo** (Conteo de inventario, Dañado, Vencido,
   Ajuste, Otro), **Moneda**, **Notas**.
3. **Detalle:** artículo, cantidad a ajustar (positiva o negativa), costo y lote/serie si aplica.
4. **Crear Ajuste** / **Confirmar**. El ajuste mueve stock, escribe kardex y contabiliza la diferencia
   contra la cuenta de ajuste configurada.

![Lista de ajustes](img/08-ajustes-lista.png)

> Los ajustes suelen nacer de una **toma de inventario** (§6), que los genera automáticamente con las
> diferencias contadas.

---

## 6. Tomas de inventario (conteos)

1. **Inventario → Stock → Toma de Inventario → Nueva Toma**.
2. Elija **Almacén**, **Fecha**, **Sucursal** y **Notas**.
3. Pestaña **Detalle**: el sistema lista los artículos con su **stock del sistema**; usted carga la
   cantidad **Contado** de cada línea. La columna **Diferencia** muestra la resta (contado − sistema).
4. Guarde la toma. Estado **Contado**.
5. Revise las diferencias y pulse **Generar ajuste**: se crea un **ajuste de inventario** con las
   diferencias y la toma pasa a **Ajustado** (ya no se edita).

![Lista de tomas](img/08-conteos-lista.png)

![Nueva toma de inventario](img/08-conteo-form.png)

> **Estados:** **Contado** (se puede revisar/editar) y **Ajustado** (generó el ajuste y quedó
> bloqueada). Una toma ajustada no se modifica: si hace falta corregir, se hace un nuevo conteo.

---

## 7. Revalorización de artículos (el único camino para cambiar el costo)

La revalorización asigna un **costo nuevo** a la existencia de un artículo en un almacén. **No mueve
cantidades**: solo actualiza el costo y el valor del inventario, y contabiliza la diferencia.

1. **Inventario → Stock → Revalorización de Artículos → + Nueva Revalorización**.
2. Cabecera: **Fecha**, **Fecha de contabilización**, **Sucursal**, **Motivo** (obligatorio: queda
   como traza del ajuste) y **Observaciones**.
3. **Detalle:** artículos, almacén, **costo nuevo** y cantidad considerada (el sistema no permite
   revaluar más que la existencia real).
4. El documento **se aplica al crearlo**: actualiza `avgCost`, escribe kardex con cantidad 0 y
   contabiliza la diferencia contra la cuenta de revalorización (aumento) o su contrapartida
   (disminución).
5. Para corregir: **Anular** con motivo. La anulación revierte el asiento y **restituye el costo
   anterior** (el kardex registra la contra-revalorización).

![Lista de revalorizaciones](img/08-revalorizaciones-lista.png)

![Detalle de una revalorización aplicada](img/08-revalorizacion-detalle.png)

> **Ejemplo real REV-1:** ajuste total **+159,06 Bs** (aumento) sobre la existencia; el documento
> quedó **Aplicada** y el botón disponible es **Anular**.

---

## 8. Lotes y series

### 8.1 Lotes

**Inventario → Trazabilidad → Lotes.** La lista muestra **Código, Artículo, Fabricación,
Vencimiento, Stock físico, Comprometido, Disponible**.

- **Nuevo Lote:** código, artículo, fechas de fabricación y vencimiento (opcional).
- **Ver / Ver stock:** detalle del lote y su stock por almacén; desde allí se puede abrir el **kardex**
  filtrado por lote.
- **Eliminar:** solo si el lote no tiene movimientos.

![Lista de lotes](img/08-lotes-lista.png)

Reglas del lote:

- Todo documento que mueva un artículo con trazabilidad **Lote** exige asignar el lote.
- Si el lote tiene **vencimiento**, el sistema sugiere el más próximo (**FEFO**), avisa **30 días
  antes** y **bloquea la salida si ya venció**.
- La consulta de asignación quedó resuelta con el **chip por línea** y el botón **Ver asignación (solo
  lectura)** (ver capítulo 06, §5.3; aplica a todos los documentos de la familia).

### 8.2 Series

**Inventario → Trazabilidad → Series.** La lista muestra **Número de serie, Artículo, Estado,
Almacén**. Los estados son **Disponible, Vendido, Devuelto, Dañado, Transferido**.

- **Nueva Serie:** número, artículo y almacén.
- **Ver:** ficha de la serie; **Kardex:** abre el kardex del artículo filtrado por esa serie.
- **Eliminar:** solo si la serie no tiene movimientos.

![Lista de números de serie](img/08-series-lista.png)

---

## 9. Stock por almacén, kardex y trazabilidad

### 9.1 Kardex del artículo

El kardex es el libro de movimientos del artículo. Se abre desde:

- **Inventario → Artículos → ficha → botón Kardex**, o
- desde **Lotes/Series → Ver stock / Kardex**, o
- por URL directa `/kardex/{id}`.

Muestra:

- **Resumen:** **Entradas, Salidas, Saldo actual, Costo promedio, Valor inventario** (calculados sobre
  los movimientos filtrados).
- **Filtros:** Desde, Hasta, Tipo de movimiento, Almacén y Lote.
- **Movimientos:** fecha, almacén, tipo, **documento de origen** (enlace al documento), lote, entrada,
  salida, saldo y costo unitario.
- **Exportar:** descarga el CSV del kardex con los filtros aplicados.

![Kardex de un artículo](img/08-kardex.png)

> **Nota.** El «costo promedio» del resumen es el **promedio móvil de los movimientos filtrados**
> (almacén/lote/serie); el promedio global del artículo puede diferir. Para el dato oficial use la
> **valoración** (abajo).

### 9.2 Stock valorizado

**Informes → Reportes → Stock Valorizado** (o **Inventario → reportes**): elija el **almacén**,
pulse **Generar** y obtendrá **Código, Artículo, Almacén, Stock, Costo y Valoración**, con el **valor
total del inventario**. **Exportar CSV** descarga el listado. Es la fuente para comparar el inventario
contable contra el físico.

![Stock valorizado](img/08-stock-valorizado.png)

### 9.3 Stock bajo

**Inventario → Stock → Stock Bajo** lista los artículos por debajo del **punto de reorden** (por
almacén si está configurado), con **stock físico, mínimo, punto de reorden, diferencia, cantidad
sugerida (MRP), severidad, proveedor y plazo de entrega**. Si no hay artículos bajo el mínimo, la
pantalla lo indica («Todo el inventario está por encima de los mínimos configurados»).

> El stock bajo también alimenta las **Alertas** del panel (campana).

---

## 10. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| «El costo de la salida debe ser el promedio» (400 `STOCK_EXIT_COST_MUST_BE_AVG`) | Se intentó fijar un costo distinto en una salida. | No edite el costo: use **Revalorización de artículos**. La pantalla muestra el mensaje real. |
| «El almacén no pertenece a la sucursal» | Almacén de otra sucursal. | Elija un almacén de la sucursal del documento. |
| No deja confirmar: falta lote/serie | Artículo con trazabilidad y línea sin asignación. | **Asignar lotes/series** en la línea (cantidad completa). |
| «El lote está vencido» | El lote tiene vencimiento anterior a la fecha del movimiento. | Use otro lote vigente; si es una salida real, primero regularice el lote (ajuste/vencimiento). |
| No puedo eliminar un lote/serie | Tiene movimientos. | No se elimina: se deja inactivo o se usa en un movimiento de regularización. |
| La toma no deja editar | Ya está **Ajustado**. | Haga una nueva toma; la ajustada no se modifica. |
| El ajuste no cuadra con contabilidad | Se contabilizó con una cuenta distinta o el documento está anulado. | Revise el asiento del ajuste y la configuración de cuentas de inventario/ajuste (cap. 03). |
| El stock del sistema no coincide con lo físico | Diferencias no registradas. | Haga una **toma de inventario** y genere el ajuste. |
| El kardex no muestra un movimiento | Filtros activos (fechas/almacén/lote) o el documento está anulado. | Limpie filtros y revise el estado del documento. |
| La valoración difiere del mayor | Asiento manual, revalorización o anulación pendiente. | Use **Salud del tenant** (invariante de inventario) y **Balance de comprobación** para ubicar la brecha. |

---

## 11. Checklist de cierre de inventario

1. Todas las entradas y salidas del período **confirmadas** (no dejar borradores).
2. Tomas de inventario realizadas y **ajustadas** donde hubo diferencias.
3. Revalorizaciones aplicadas solo si hubo cambio de costo justificado y documentado.
4. **Stock valorizado** exportado y comparado con el mayor de inventario.
5. **Kardex** de los artículos con diferencias revisado (documento por documento).
6. **Stock bajo** y lotes por vencer revisados antes de la siguiente compra.
7. En **Salud del tenant**, la familia **INVENTARIO** sin desvíos kardex ↔ Stock (cap. 12).

---

[← Anterior: 07 · Compras](07-compras.md) · [Volver al índice del Tomo 2](indice-tomo-2.md) · [Siguiente: 09 · Producción →](09-produccion.md)
