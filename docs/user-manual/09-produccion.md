# 09 · Producción: órdenes, emisiones, recibos y kits

> **Tomo 2 — Operación y reportes.** Este capítulo cubre el ciclo productivo: la **orden de
> producción** (componentes, ruta/operaciones y recursos), su **emisión**, el **recibo** (producto
> terminado, subproductos y merma), el **costo real frente al previsto**, el **cierre** y la
> reapertura; y el **ensamblaje/desensamblaje de kits**.
>
> Pantallas verificadas en UAT2. Documentos de ejemplo: **OPR-1** (orden cerrada), **EMP-1** (emisión),
> **RPR-1** (recibo), **OEN-1** (ensamblaje) y **OEN-2** (desensamblaje).

---

## 1. Antes de empezar

### 1.1 Permisos

| Pantalla | Permiso | Acciones |
|----------|---------|----------|
| Órdenes de producción | `production-orders` | `view`, `create`, `edit`, `release`, `close`, `cancel`, `delete` |
| Emisiones | `production-issues` | `view`, `create`, `cancel` |
| Recibos | `production-receipts` | `view`, `create`, `cancel` |
| Recetas (BOM) | `item-boms` | `view`, `create`, `edit`, `delete` |
| Centros de trabajo | `work-centers` | `view`, `create`, `edit`, `delete` |
| Recursos | `resources` | `view`, `create`, `edit`, `delete` |
| Rutas de producción | `production-routes` | `view`, `create`, `edit`, `delete` |
| Órdenes de ensamblaje | `assembly-orders` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Reportes de producción | `production-orders:view` | lectura + exportación CSV |

### 1.2 Maestros que deben existir

- **Artículo fabricable** con método de aprovisionamiento **«Fabricar»** (solo esos artículos admiten
  orden de producción).
- **Receta (BOM)** del artículo con sus componentes y cantidades, y **ruta de producción** con sus
  operaciones, centros de trabajo y recursos (tiempos estándar).
- **Centros de trabajo** y **recursos** (mano de obra, máquina) activos.
- Si el artículo es un **kit**, la receta y el comportamiento de ensamblaje se configuran en su ficha.

> Los maestros se cargan en **Producción → Ingeniería** (Recetas, Centros de Trabajo, Recursos, Rutas)
> y en la ficha del artículo (**Inventario → Artículos**).

---

## 2. La orden de producción (OPR)

### 2.1 Ciclo de vida

| Estado | Significado | Acciones |
|--------|-------------|----------|
| **Borrador** | Editable; receta y ruta se pueden ajustar. | Editar, Planificar, Eliminar |
| **Planificada** | Congela el **costo previsto** (snapshot de receta y ruta). | Liberar |
| **Liberada** | Apta para emitir componentes y recibir producto. | Emitir, Recibir, Cancelar |
| **En proceso** | Ya tiene emisiones/recibos parciales. | Emitir, Recibir |
| **Cerrada** | Se liquidó el WIP contra la cuenta de variación. | Reabrir (revierte el asiento de cierre) |
| **Anulada** | Sin efectos; solo si nada se ejecutó. | Solo consulta |

### 2.2 Crear una orden

1. **Producción → Órdenes → Órdenes de Producción → + Nueva Orden**.
2. Complete **Artículo** (debe ser fabricable), **Cantidad a fabricar**, **Almacén de destino**,
   **Almacén de componentes**, **Fecha de entrega** e **Inicio de fabricación**; notas/observaciones.
3. La **receta** y la **ruta** se copian del artículo. En **Detalle → Componentes** puede ajustar
   cantidades y **merma %**; en **Otros datos → Operaciones** puede ajustar operaciones, tiempos y
   recursos. Esto solo se puede mientras la orden está en **Borrador/Planificada**.
4. **Planificar** congela el costo previsto; **Liberar** habilita emisiones y recibos.

![Lista de órdenes de producción](img/09-ordenes-lista.png)

### 2.3 Consultar la orden

- La lista muestra **Código, Artículo, Cantidad, Estado, Costo previsto, Costo real, Componentes /
  Operaciones, Emisiones / Recibos, Fecha e Inicio de fabricación**.
- **Cabecera**: datos generales, almacenes, fechas y costo previsto. El pie muestra la **cantidad a
  fabricar** y el **costo previsto**.
- **Detalle → Componentes**: líneas con **cantidad prevista, merma %, costo unitario, costo
  previsto, disponible, faltante** y si la línea vino de la receta (**Receta propia**). Incluye el
  análisis de **faltantes** contra la existencia.
- **Otros datos → Operaciones**: ruta con **centro de trabajo, recurso, tiempo estándar (min), tiempo
  real (min), estado y costo previsto**. El parte de horas solo lo puede consumir **ese** recurso.
- **Otros datos → Consumo de recursos (partes de horas)**: partes cargados con **cantidad, minutos,
  costo y fecha**; el **tiempo real** se compara con el estándar.
- **Otros datos → Emisiones / Recibos**: documentos ejecutados contra la orden.
- **Otros datos → Costos y faltantes**: resumen de costos previstos/reales y desvíos.

![Detalle de la orden](img/09-orden-detalle.png)

![Componentes de la orden](img/09-orden-lineas.png)

![Operaciones, partes de horas y costos](img/09-orden-otros.png)

### 2.4 Cerrar y reabrir

- **Cerrar** liquida el **WIP pendiente** contra la cuenta de variación y genera el asiento de cierre.
  La orden queda **Cerrada** y no editable.
- Una orden cerrada muestra el aviso: «Orden cerrada el 12/12/2026 por Administrador. El WIP pendiente
  se liquidó contra la cuenta de variación y quedó en cero. Importe liquidado: 283,34 (asiento nº 48).
  Para volver a operarla hay que reabrirla: la reapertura revierte el asiento de cierre con su
  inverso.»
- **Reabrir orden** revierte el asiento de cierre con su inverso y devuelve la orden a operación.

> El cierre exige que el **WIP de las columnas coincida con el del mayor** (lo mide el reporte **WIP
> por orden**). Si no coincide, el cierre no debe forzarse: revise emisiones, recibos y partes de horas.

---

## 3. Emisiones para producción (EMP)

La emisión **consume los componentes** de la orden y los carga al trabajo en proceso.

1. **Producción → Órdenes → Emisiones de Producción → + Nueva Emisión**.
2. Elija la **orden** (solo liberadas o en proceso), **fecha**, **almacén de emisión** (por defecto el
   de la orden) y motivo/observaciones.
3. **Detalle**: componentes a consumir con cantidad y lote/serie si aplica. La emisión valoriza al
   **costo promedio** del almacén.
4. **Crear emisión**. Contabiliza **Dr WIP / Cr Inventario**. Queda **Aplicada** y solo se puede
   **Anular** (revierte stock y asiento).

![Lista de emisiones](img/09-emisiones-lista.png)

> **Solo contra órdenes liberadas o en proceso.** Una emisión aplicada no se edita: se anula y se
> vuelve a emitir.

---

## 4. Recibos para producción (RPR)

El recibo **ingresa el producto terminado** al costo real acumulado de la orden, más los
**subproductos** valorizados y la **merma**, y absorbe el trabajo en proceso.

1. **Producción → Órdenes → Recibos de Producción → + Nuevo Recibo**.
2. Elija la **orden** (liberada o en proceso), **fecha**, **almacén de destino**, **sucursal**, serie y
   motivo/observaciones.
3. **Detalle**: producto terminado (**cantidad recibida**), subproductos y **merma**. La merma se
   contabiliza **sin mover existencia** (va a la cuenta de mermas y desperdicios).
4. **Crear recibo**. Contabiliza **Dr Inventario PT / Inventario subproducto / Mermas y Desperdicios ·
   Cr WIP**. Queda **Aplicado** y solo se puede anular.

![Lista de recibos](img/09-recibos-lista.png)

> **Costo real:** el recibo usa el **costo real acumulado** de la orden (emisiones + partes de horas),
> no el previsto. La diferencia contra el previsto es la **desviación** que muestra el reporte de
> costos.

---

## 5. Reportes de producción

**Producción → Reportes de Producción** (o **Informes → Reportes → Reportes de Producción**). Tiene
tres pestañas y todas exportan a **CSV**:

| Pestaña | Qué muestra |
|---------|-------------|
| **Costo de la orden** | Previsto del snapshot contra el real de los documentos, **componente por componente y operación por operación**, con sus desviaciones. Se elige la orden y se pulsa **Consultar**. |
| **WIP por orden** | WIP de las columnas contra el WIP del mayor. El cierre exige que coincidan. |
| **Desviaciones** | Agrega la lectura por orden en un rango de fechas. |

![Reportes de producción](img/09-reportes.png)

---

## 6. Ensamblaje y desensamblaje de kits

Las **órdenes de ensamblaje** arman un kit a partir de sus componentes (ensamblaje) o lo desarman
(desensamblaje), moviendo stock y costo.

1. **Producción → Órdenes → Órdenes de Ensamblaje → Nueva Orden**.
2. Elija el **kit**, el **tipo** (**Ensamblaje** o **Desensamblaje**), **almacén**, **cantidad**,
   **fecha** y notas.
3. Revise los **componentes** que se consumen/ingresan y el **costo unitario** calculado.
4. **Confirmar**. La orden queda **Completada** y mueve stock (y contabiliza).

La lista muestra **Código, Sucursal, Tipo, Kit, Almacén, Cantidad, Costo unit., Estado, Fecha**. El
detalle tiene las pestañas **Información general, Componentes y Movimientos de stock**, con el resumen
(cantidad, costo unitario, tipo) y el botón **Cancelar orden** si aplica.

![Lista de órdenes de ensamblaje](img/09-ensamblaje-lista.png)

![Detalle de una orden de ensamblaje](img/09-ensamblaje-detalle.png)

> **Diferencia con la orden de producción:** el ensamblaje es **inmediato** (una sola confirmación) y
> no tiene ruta, emisiones ni recibos. La producción elabora un artículo a partir de una receta y una
> ruta, con costo real y WIP.

### 6.1 Recetas (BOM) y rutas

- **Recetas de Ensamblaje (BOM):** componentes y cantidades del artículo fabricable o del kit. Se
  editan en **Producción → Ingeniería → Recetas**.
- **Rutas de Producción:** secuencia de operaciones con centro de trabajo, recurso y tiempo estándar.
- **Centros de Trabajo y Recursos:** capacidad y costo horario usado en el costo previsto.

![Recetas de ensamblaje](img/09-bom-lista.png)

---

## 7. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| No aparece «Fabricar» en el artículo | El método de aprovisionamiento no es Fabricar. | Cámbielo en la ficha del artículo (cap. 04). |
| No deja emitir/recibir | La orden no está **liberada** o **en proceso**. | Planifique y libere la orden. |
| La orden no deja editar componentes/operaciones | Está **Cerrada**. | **Reabrir orden** (revierte el asiento de cierre) y edite. |
| «El WIP no coincide con el mayor» al cerrar | Emisiones, recibos o partes de horas sin registrar, o asiento manual. | Revise **WIP por orden** y los documentos; regularice antes de cerrar. |
| El costo real difiere mucho del previsto | Consumo mayor, merma alta o tiempo real superior. | Revise **Desviaciones** y los partes de horas; ajuste la receta/ruta si es estructural. |
| Falta un componente al emitir | Stock insuficiente en el almacén de componentes. | Reponga stock o cambie el almacén de emisión; el faltante se ve en **Detalle → Componentes**. |
| No puedo anular la orden | Ya tiene emisiones/recibos aplicados. | Anule primero los documentos ejecutados y luego la orden. |
| El parte de horas no se puede cargar | El recurso no es el de la operación. | Cárguelo con el recurso declarado en la operación. |

---

## 8. Checklist de una orden de producción

1. Receta y ruta del artículo vigentes (maestros).
2. Orden creada, componentes y operaciones revisados.
3. **Planificar** (congela costo previsto) y **Liberar**.
4. **Emitir** componentes (lote/serie asignado) y cargar **partes de horas** reales.
5. **Recibir** producto terminado, subproductos y merma.
6. **Consultar** el reporte de **Costo de la orden** y **WIP por orden**.
7. **Cerrar** la orden (liquida WIP). Si algo falta, reabrir y corregir.

---

[← Anterior: 08 · Inventario](08-inventario.md) · [Volver al índice del Tomo 2](indice-tomo-2.md) · [Siguiente: 10 · Tesorería →](10-tesoreria.md)
