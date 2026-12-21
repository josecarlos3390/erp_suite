# 11 · Contabilidad y reportes

> **Tomo 2 — Operación y reportes.** Este capítulo explica cómo se generan y consultan los
> **asientos contables** (automáticos y manuales), el **cierre de períodos y años fiscales**, la
> **bitácora de auditoría** y los **reportes** de operación, fiscales y financieros, con su
> **exportación a CSV**.
>
> Pantallas verificadas en UAT2 (contabilidad activa). Asientos de ejemplo: **ASI-000019** (aplicación
> de anticipo), **ASI-000069** (recepción REC-4), **ASI-000074** (anulación REC-6). Reportes: libro
> IVA, retenciones practicadas/sufridas, aging, balance general, estado de resultados, libro diario,
> balance de comprobación, ventas, compras y rentabilidad por artículo.

---

## 1. Antes de empezar

### 1.1 Permisos y modo contable

| Pantalla | Permiso | Notas |
|----------|---------|-------|
| Asientos contables | `journal-entries:view` | Requiere **contabilidad activa** en el tenant (`accountingEnabled`) |
| Plan de cuentas | `accounts:view` | Solo con contabilidad activa |
| Mapeos contables | `account-mappings:view` | Solo con contabilidad activa |
| Años fiscales | `fiscal-years:view` | Cierre y bloqueo de períodos |
| Logs de auditoría | `audit-logs:view` | Bitácora inmutable |
| Reportes | `reports:view` | Menú **Informes → Reportes** |
| Retenciones practicadas / sufridas | `withholding-taxes:view` | Módulo propio, no basta `reports:view` |
| Salud del tenant | `tenant-health:view` | Diagnóstico del cierre (cap. 12) |

> **Tenants sin contabilidad.** Si la empresa opera solo como comercial/inventario, las opciones de
> contabilidad (asientos, plan de cuentas, mapeos, activos) se **ocultan** y los documentos no generan
> asiento. En UAT2 la contabilidad está activa.

### 1.2 De dónde salen los asientos

Cada documento confirmado/postreado genera su asiento a través del **motor contable** (un único punto
de escritura):

| Documento | Asiento típico |
|-----------|----------------|
| **Recepción de compra** | D Inventario · C GRIR (neto) |
| **FRC** | D GRIR (neto) + D IVA Crédito · C CxP (total) |
| **Factura de compra** con retenciones | Según el documento; incluye retención por pagar |
| **Entrega de venta** | D Costo de ventas · C Inventario |
| **Factura de venta** | D CxC · C Ventas · C IVA Débito · (IT) |
| **Cobro / Pago** | D/C Caja o Banco · C/D CxC o CxP · diferencia de cambio si aplica |
| **Aplicación de anticipo** | D CxP/CxC · C Anticipo (ej. ASI-000019) |
| **Ajuste / traspaso / revalorización** | Cuentas de inventario y ajuste/revalorización |
| **Emisión / recibo de producción** | WIP, inventario, mermas |
| **Anulación** | Asiento de reversa del original |

El asiento automático lleva la **referencia del documento origen** (por ejemplo `REC-6`, `FCP-2`,
`FVE-2`, `APL-PAG-4-FCP-4`) y queda **posteado**.

---

## 2. Asientos contables

### 2.1 Lista y consulta

**Finanzas → Asientos Contables**. La lista muestra **Código, Sucursal, Fecha, Referencia, Estado,
Líneas, Débito M/N, Crédito M/N, Débito M/E, Crédito M/E y Moneda**, con filtros por **estado**
(Todos/Borrador/Posteado/Cancelado), **fechas**, **sucursal** y buscador.

- **Débito/Crédito M/N**: importes en moneda nacional (BOB).
- **Débito/Crédito M/E**: importes en moneda extranjera del asiento (USD).
- Haga clic en el código para abrir el asiento.

![Lista de asientos contables](img/11-asientos-lista.png)

### 2.2 Detalle del asiento

El detalle muestra **Datos generales** (Fecha, Fecha contable con su período —«Diciembre 2026 —
Abierto»—, Referencia, Sucursal, Estado, Moneda, Tasa, Recurrencia y Glosa) y **Líneas del asiento**
con **Cuenta, Cuenta asociada, Socio de negocio, Descripción, Glosa, Débito, Crédito, Débito/Crédito
M/E, Moneda, Tasa, impuesto, referencias, vencimiento, proyecto, contra-cuenta y norma de reparto**.

El pie muestra **Cuadrado** y los **Totales Débito, Crédito y Diferencia**. Un asiento válido exige
**Diferencia 0,00**.

![Detalle de un asiento](img/11-asiento-detalle.png)

### 2.3 Asiento manual

**Finanzas → Asientos Contables → + Nuevo Asiento**:

1. Complete **Fecha**, **Fecha contable** (el sistema muestra el período), **Referencia**, **Sucursal**,
   **Moneda del asiento** y **Tasa de cambio**, la **Recurrencia** (No recurrente, Diario, Semanal,
   Mensual, Anual) y la **Glosa**.
2. En **Líneas del asiento**, agregue líneas con **+ Agregar línea**. Cada línea lleva **cuenta**
   (buscador por nombre o código), **socio de negocio** si la cuenta lo exige, **descripción**,
   **débito** o **crédito** (en la moneda del asiento), **proyecto**, **contra-cuenta**, **norma de
   reparto**, **referencias** y **vencimiento**.
3. Puede cargar líneas con **📋 Plantilla** (asientos recurrentes) o **📄 Importar CSV**.
4. El pie valida **Cuadrado / Diferencia**. Guarde con **Crear asiento** (queda **Borrador**) y luego
   use **Vista previa y postear** para revisar el asiento y **postearlo**; recién entonces afecta el
   mayor.

![Nuevo asiento manual](img/11-asiento-form.png)

> **Reglas de corrección.** Un asiento generado por un documento comercial **no se edita ni se
> cancela desde el asiento**: el mensaje es «No se puede editar un asiento generado por un documento
> comercial. Anule el documento origen y vuelva a generarlo». Un asiento **manual en borrador** sí se
> puede editar o cancelar; una vez **posteado**, no se edita: se corrige con un **asiento manual de
> reversa** (los mismos importes con débito y crédito invertidos), nunca borrándolo.
>
> **Validación de cuentas (T1214).** Al crear o editar un asiento manual, el sistema valida todas
> las líneas y sus contra-cuentas: la cuenta debe existir en la empresa, ser **de detalle**, estar
> **activa** y **no bloqueada** (sin exigir una naturaleza concreta: un asiento manual admite
> cualquier cuenta imputable). **También en borrador**: un borrador no puede guardar una cuenta
> agrupadora/inactiva/bloqueada/ajena. El 400 nombra el asiento y la línea («El asiento manual
> ASI-…, línea 2: …»), y se corrige la línea. Lo mismo rige para los asientos automáticos que
> persisten por el motor (p. ej. un extracto bancario con cuenta inactiva queda rechazado y sigue en
> borrador). Detalle: [cap. 03 §2.6](03-contabilidad-e-impuestos.md#26-validación-de-cuentas-en-maestros-y-asientos-t1214-e3e9).

### 2.4 Asientos automáticos y trazabilidad

Desde el asiento puede verse el documento de origen; y desde el documento, la pestaña **Trazabilidad**
y el **Asiento Preliminar** muestran el asiento que generará o generó. Use **Ver Mapa** para ver la
cadena documental completa.

> **Proyecto y dimensiones en el asiento (dimensiones automáticas, 2026-12-19).** Las reglas de
> **Configuración de Dimensiones → Automatización** completan **Proyecto** (`projectId` de cabecera
> y `projectCode` en las líneas) y **Dimensiones 1..5** de las líneas al **vender en el POS**, al
> **confirmar una factura de venta** y al **confirmar una factura de compra**; la **NC de venta**
> creada desde una factura hereda esas dimensiones y el proyecto de la línea origen. En el asiento:
> las **dimensiones** (`dimension1..5`) se escriben **solo en las cuentas de resultado** (ingreso,
> costo, gasto); el **proyecto** va en **todas** las líneas. La **factura de compra ahora sí** lleva
> al mayor las dimensiones y el proyecto (antes contabilizaba sin ellos), y la **NC** mapea
> `projectCode` y `dimension1..5` además de la norma de reparto. En una compra de **artículo
> inventariable** la línea va a **INVENTARIO** (activo) y las dimensiones se sanitizan: al asiento
> solo viaja el **proyecto**; las `dimension1..5` se ven en el asiento de compras de
> **servicio/gasto**. Lo capturado o rellenado antes por
> «Relleno automático» no se pisa. Paso a paso en la
> [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md); alcance y límites
> en el [plan](../plans/plan-dimensiones-automaticas.md).

> **Cuenta de tránsito/clearing de gastos de importación (T1212).** Los gastos de importación
> (flete, seguro, aduana…) pueden usar una **cuenta de tránsito/clearing opcional por tipo de gasto**
> (se configura en **Compras → Precios de Entrega → Tipos de Gasto**, campo **«Cuenta de tránsito /
> clearing (opcional)»**; es una cuenta de **balance** `ASSET`/`LIABILITY`, de detalle, distinta de
> la cuenta de gasto). Si está configurada: la **FCP/FRC del gasto** (línea de servicio) debita
> clearing; el **PDE** acredita clearing al capitalizar (Dr Inventario + Dr COGS / Cr clearing); la
> **NC/devolución de servicio** también usa clearing; el clearing queda en **cero** al aplicar y el
> costo **no pasa por resultado**. Sin configurarla (`null`, default) el circuito es el de siempre
> (FCP Dr gasto · PDE Cr gasto). El **informe «Importación por proyecto»** muestra en la cuenta del
> gasto la cuenta **realmente acreditada** (clearing) para esas líneas. Detalle:
> [cap. 07 §9.6](07-compras.md#96-cuenta-de-tránsito--clearing-del-gasto-de-importación-t1212) y
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.e. **La provisión
> estimada sigue pendiente** (no implementada).

> **Apertura y cierre sin códigos fijos (T1213).** Las cuentas de la **apertura de saldos de
> inventario**, la **apertura de ejercicio** y el **cierre de ejercicio** ya no se buscan por
> código: son **5 filas de Mapeos contables** en la pestaña **General** —**Apertura / Saldos
> Iniciales** (`OPENING_BALANCE`) y **Cierre de Ejercicio** (`YEAR_CLOSING`), roles *Saldos
> iniciales de inventario*, *Utilidad / resultado acumulado* y *Pérdida acumulada*—, con cuentas
> **`EQUITY`**. Si no hay fila activa, el motor usa la cuenta del **código legado**
> (`3.1.4.01.001`, `3.1.3.02.001/002`): una empresa ya configurada sigue funcionando sin tocar
> nada. Si no hay ni fila ni cuenta legada, responde **400** con un mensaje que nombra la fila, el
> código y **Configuración → Mapeos contables** (la pata del resultado de la apertura ya **no** se
> omite en silencio). Cómo configurarlo y corregirlo: [cap. 03 §2.4](03-contabilidad-e-impuestos.md#24-apertura-de-saldos-y-cierre-de-ejercicio-dónde-se-configuran-t1213).
> La tarjeta **«Cobertura de parametrización»** de Mapeos contables muestra qué roles y maestros
> faltan (solo lectura): [cap. 03 §2.5](03-contabilidad-e-impuestos.md#25-cobertura-de-parametrización-cómo-leerla-y-crear-lo-que-falta-t1213-e4).
> **T1214** valida las cuentas al guardar los maestros principales (categorías de activo, cuentas
> bancarias, tipos de retención y la contrapartida del alta) y las líneas de los asientos manuales y
> automáticos ([cap. 03 §2.6](03-contabilidad-e-impuestos.md#26-validación-de-cuentas-en-maestros-y-asientos-t1214-e3e9)).
> **E6–E8, E10–E17**, el **reporte de saldo de clearing** y la **provisión estimada** siguen
> pendientes.

---

## 3. Cierre de períodos y años fiscales

**Finanzas → Años Fiscales** lista los ejercicios con **Código, Nombre, Inicio, Fin, Estado, Cerrado,
Períodos**. En UAT2: **FY-2026** y **FY-2027**, ambos **Abiertos**, con 12 períodos cada uno.

![Años fiscales](img/11-anios-fiscales.png)

Al abrir un año fiscal (**Ver detalle**) se ve la tabla de **Períodos contables**:

- **Nº, Nombre** (Enero 2026 … Diciembre 2026), **Inicio, Fin, Estado** (Abierto/Cerrado), **Cierre** y
  **Acciones**.
- Cada período se puede **cerrar** o **bloquear** (candado). Un período **cerrado/bloqueado no admite
  asientos** con fecha dentro de él: los documentos con esa fecha contable se rechazan.
- El año fiscal tiene las acciones **Generar asiento de cierre** y **Cerrar gestión**.

![Detalle del año fiscal y sus períodos](img/11-anio-fiscal-detalle.png)

> **Orden correcto del cierre:** (1) todos los documentos del período posteados; (2) conciliaciones y
> diferencias de cambio resueltas; (3) **revisar los reportes** (libro IVA, retenciones, EEFF); (4)
> **cerrar el período**; (5) recién entonces operar el período siguiente. Un período cerrado no se
> reabre sin decisión del administrador.

> **Qué cuentas usa la apertura/cierre (T1213) y qué hacer si falla.**
> - **Generar asiento de cierre:** pone en cero las cuentas de resultado y lleva el neto a la cuenta
>   de `YEAR_CLOSING / RETAINED_EARNINGS` (**Cr**, ganancia) o `YEAR_CLOSING / ACCUMULATED_LOSS`
>   (**Dr**, pérdida). La cuenta de **utilidad se exige siempre** (también con resultado 0: asiento
>   de comprobación en esa cuenta); la de **pérdida**, solo si el resultado es negativo. Si falta →
>   **400** que nombra la fila y el código legado (`3.1.3.02.001`/`002`).
> - **Generar asiento de apertura:** arrastra los saldos de balance y lleva el resultado del
>   ejercicio anterior a `OPENING_BALANCE / RETAINED_EARNINGS` (**Cr** si es ganancia) o
>   `OPENING_BALANCE / ACCUMULATED_LOSS` (**Dr** si es pérdida; si no hay cuenta de pérdida, se
>   debita `RETAINED_EARNINGS`). Con resultado 0 no hay pata de resultado ni se exige cuenta.
> - **Saldos iniciales** (carga de inventario): **Dr Inventario / Cr** la cuenta de
>   `OPENING_BALANCE / INVENTORY_OPENING` (o la legada `3.1.4.01.001`).
> - **Corrección:** en **Configuración → Mapeos contables → General**, documentos **Apertura /
>   Saldos Iniciales** y **Cierre de Ejercicio**, elija cuentas **`EQUITY`** activas, de detalle y no
>   bloqueadas; si su plan no usa los códigos legados, cree la fila o la cuenta. Detalle:
>   [cap. 03 §2.4](03-contabilidad-e-impuestos.md#24-apertura-de-saldos-y-cierre-de-ejercicio-dónde-se-configuran-t1213) y
>   [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.f**.

---

## 4. Bitácora y auditoría

**Administración → Acceso → Logs de auditoría** (o **Finanzas** según rol). Es un registro **inmutable**
de los cambios: «qué cambió, con su valor anterior y nuevo, quién y cuándo. No se puede editar ni
borrar».

- Filtros por **ENTIDAD** (Factura de Venta, F. Reserva, Factura de Compra, Entrega, Recepción,
  Devolución, Nota de Crédito, Cobro, Pago, Cotización, Pedido, Ajuste de Stock, etc.) y por **ACCIÓN**
  (Creación, Modificación, Eliminación, Confirmación, Cancelación).
- Columnas: **Fecha, Usuario, Acción, Entidad, ID, Cambios**. La columna **Cambios** resume («55
  campos», «2 campos · 1 línea · con motivo»).
- **Ver detalle** muestra el antes/después campo por campo.
- La parametrización de **Dimensiones automáticas** deja su propia traza en la bitácora: entidades
  **`DIMENSION_RULE`** (alta, cambio y borrado de reglas, con `before`/`after`) y
  **`DIMENSION_POLICY`** (cambios de obligatoriedad). No es un asiento ni toca caja o libros.

![Logs de auditoría](img/11-logs-auditoria.png)

> Además de la bitácora global, cada documento tiene su **Trazabilidad** (historial del documento y su
> cadena) y los asientos se pueden rastrear desde el documento origen.

---

## 5. Reportes

**Informes → Reportes** es el menú central: tarjetas por tema, con buscador implícito del navegador.
Los reportes se agrupan en operativos, fiscales y financieros.

![Menú de reportes](img/11-reportes-menu.png)

### 5.1 Reportes operativos

| Reporte | Qué muestra |
|---------|-------------|
| **Ventas** | Resumen por período/cliente/artículo/sucursal/almacén, con filtros de fechas, cliente y **Agrupar por**. Gráfico + tabla + **totales** y **Exportar CSV**. |
| **Compras** | Análogo, por proveedor/artículo/período. |
| **Importación por proyecto** | Gastos de importación, capitalizado, COGS, landed en existencia (estimado) y existencia valorizada por proyecto (código de importación); **desde T1211**, revalorizaciones **G2 `APPLIED` del período** (`revaluationDelta`, informativas: no se suman a la existencia valorizada). **Desde T1212**, la cuenta del gasto de las líneas con clearing es la **realmente acreditada** (la de tránsito/clearing). Solo PDE aplicados; **no crea asientos ni revaloriza**; Exportar CSV. Ver [cap. 07 §10](07-compras.md#10-informe-importación-por-proyecto-t1207). |
| **Rentabilidad por Artículo** | **Cantidad, Ingresos, Costos, Utilidad y Margen %** por artículo en un período. Exportable a CSV. |
| **Stock Valorizado** | Stock, costo y valoración por almacén (ver cap. 08). Exportable. |
| **Balance de Clientes** | Crédito usado vs. límite por cliente. |
| **Aging (Vencimientos)** | Cartera por antigüedad, con pestañas **Clientes / Proveedores** y tramos **0-30 / 31-60 / 61-90 / 90+**, total de cartera y **Exportar CSV**. |
| **Rotación de Inventario**, **Vencimiento de Lotes** | Movimiento por artículo/almacén y lotes por vencer. |
| **Descuentos por Pronto Pago**, **Comisiones** | Descuentos aplicados y comisiones por vendedor. |
| **Retenciones Sufridas / Practicadas** | Ver §5.3. |
| **Consultas personalizadas** | Query Manager: consultas guardadas, constructor visual o SQL directo, con exportación CSV/Excel. |

![Reporte de ventas](img/11-ventas-reporte.png)

![Reporte de compras](img/11-compras-reporte.png)

![Rentabilidad por artículo](img/11-margenes.png)

![Stock valorizado](img/11-stock-valorizado.png)

![Aging de cartera](img/11-aging.png)

### 5.2 Libro de IVA (compras y ventas)

**Informes → Reportes → Libro Compras/Ventas** (o **`/reports/iva-books`**).

1. Indique **Desde** y **Hasta** (rango del período) y pulse **Generar**.
2. El reporte muestra el **resumen** (**Débito fiscal neto, Crédito fiscal neto, Total ventas, Total
   compras**) y dos pestañas: **Ventas** (facturas FV + FRV, notas de crédito y débito) y **Compras**
   (facturas, FRC, notas).
3. Cada fila trae **Código, Fecha, Tipo, NIT, Razón social, Total, Base e IVA**.
4. El libro se **cuadra contra el mayor** (`cuadraGl`): incluye las notas y considera la **factura una
   sola vez** (la FRC/FRV es la factura final del circuito con recepción/entrega); las facturas
   anuladas quedan fuera.

![Libro de IVA con resultados](img/11-libro-iva.png)

> **Si el libro no cuadra con el mayor:** revise facturas anuladas, el interruptor **Entra al libro**
> de una factura de compra y las notas de crédito/débito del período. No edite asientos para
> «arreglarlo»: corrija el documento.

### 5.3 Libro de retenciones practicadas

**Informes → Retenciones Practicadas** (permiso `withholding-taxes:view`). Es el libro de las
retenciones que **la empresa practica a sus proveedores** en las facturas de compra.

1. Filtre por **DESDE / HASTA**, **PERÍODO** (atajo `AAAA-MM`), **TIPO DE RETENCIÓN**, **PROVEEDOR**,
   **MONEDA** y **SUCURSAL**. El rango por defecto es el mes en curso.
2. El resumen muestra **TOTAL RETENIDO**, **BASE TOTAL** y **MONEDAS** (el cuadre se verifica por
   moneda: no suma monedas distintas).
3. La tabla lista **DOCUMENTO, FECHA, PROVEEDOR, TIPO, BASE, %, RETENIDO, CUENTA y ASIENTO**.
4. **Cuadre contra el mayor:** el panel «Cuadre contra el mayor» muestra el criterio
   (`POSTED_AND_REVERSED`, por cuenta y período) y el indicador **Cuadra GL** por moneda/cuenta. La
   compra **exenta** queda fuera; una **anulada** queda fuera y su par revierte a 0.
5. **Exportar CSV** descarga el libro completo con los filtros aplicados.

![Retenciones practicadas con cuadre GL](img/11-retenciones-practicadas.png)

### 5.4 Retenciones sufridas

**Informes → Retenciones Sufridas**. Lista las retenciones que **el cliente practica** a la empresa al
pagar una factura (IT, IUE, RC-IVA), con su base, porcentaje e importe, el cobro y la factura
asociados.

- Filtros: **Desde/Hasta, Tipo de retención, Cliente, Sucursal**; totales **TOTAL RETENIDO / BASE
  TOTAL**.
- Tabla: **Fecha, Cobro, Factura, Cliente, Tipo, Base, %, Retenido, Cuenta**.
- Panel **Cuadre contra el mayor** (Informe / Mayor / Diferencia) por período y cuenta.
- **Excel** y **PDF**: el certificado de retenciones se descarga en PDF o Excel.

![Retenciones sufridas](img/11-retenciones-sufridas.png)

### 5.5 Estados financieros y contables

| Reporte | Contenido |
|---------|-----------|
| **Balance General** | Activos, Pasivos y Patrimonio con saldos acumulados a la fecha; total Activos, Resultado del ejercicio, Pasivo + Patrimonio + Resultado y el indicador **«Ecuación contable OK»**. |
| **Estado de Resultados** | Ingresos, Costos y Gastos por rubro y **Resultado del período**. |
| **Flujo de Efectivo** | Movimientos de caja/banco del período. |
| **Libro Diario** | Fecha, asiento, cuenta, concepto, **Debe/Haber** de todos los asientos posteados. |
| **Balance de Comprobación** | Movimiento y saldos por cuenta (cuadratura). |
| **Mayor General** | Saldo inicial, movimientos y saldo final por cuenta. |
| **Centros de Costo** | Mayor analítico por centro de costo y por norma de reparto. |

![Balance general](img/11-balance-general.png)

![Estado de resultados](img/11-estado-resultados.png)

### 5.6 Exportación a CSV

Dos caminos, según la pantalla:

- **Listados** (documentos, artículos, partners, asientos, etc.): botón **Exportar** en la barra de la
  tabla. Descarga un CSV con las columnas visibles y el nombre de la entidad (por ejemplo
  `pedidos-venta.csv`, `facturas-venta.csv`, `cuentas.csv`).
- **Reportes**: botón **Exportar CSV** (y en retenciones sufridas también **Excel/PDF**). Descarga el
  reporte completo con los filtros aplicados (por ejemplo `kardex-ART-00001-*.csv`).

> El CSV respeta los **filtros y columnas** del momento. Si cambia el rango de fechas, vuelva a
> generar y a exportar.

---

## 6. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| «No se puede editar un asiento generado por un documento comercial…» | El asiento es automático. | Anule/corrija el **documento origen** y vuelva a generarlo. |
| «Solo se puede cancelar un asiento en borrador» | El asiento ya está posteado. | Use un asiento de reversa (o anule el documento origen). |
| «El asiento no está cuadrado» / Diferencia ≠ 0 | Débitos ≠ créditos. | Corrija las líneas hasta Diferencia 0,00 antes de guardar/postear. |
| «La fecha contable no puede ser anterior a la fecha del documento» | Fecha contable inválida. | Use una fecha contable igual o posterior. |
| «El período está cerrado» | La fecha contable cae en un período cerrado/bloqueado. | Use una fecha de un período abierto o pida la reapertura al administrador. |
| La cuenta exige socio de negocio | La cuenta está marcada `requiresPartner`. | Cargue el **socio** en la línea (se denormaliza el código). |
| El libro IVA no coincide con el mayor | Documento anulado mal tratado, factura fuera de libros o nota no registrada. | Revise la pestaña Compras/Ventas, el interruptor **Entra al libro** y las notas del período. |
| Retenciones practicadas con diferencia | Retención sin asiento, compra exenta incluida o documento anulado. | Revise el indicador **Cuadra GL** por moneda/cuenta y el criterio del cuadre. |
| No veo las opciones de contabilidad | El tenant no tiene contabilidad activa. | Es una configuración del tenant (cap. 02); consulte al administrador. |
| El reporte queda «Sin datos» | Filtros sin rango o sin generar. | Complete **Desde/Hasta** y pulse **Generar** (en algunos reportes hay que generarlo dos veces o volver a pulsar si la pantalla quedó en blanco). |
| **400** «El documento requiere «Dimensión 1 — Centro de costo» (líneas 1, 2)…» o «El documento requiere «Proyecto»…» al confirmar | La matriz de **Obligatoriedad** exige ese objetivo y ninguna regla ni valor capturado lo cubre; no se crea el documento ni el asiento. | Cree una regla en **Configuración de Dimensiones → Automatización** que lo cubra (o una *catch-all* / centro «por asignar») o desmarque la política ([guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md)). |
| **400** «La regla «X» apunta a … que ya no está activo; corríjala en Configuración de Dimensiones → Automatización» | Una regla ganadora apunta a un centro de costo o proyecto inactivo/inexistente. | Reactive el maestro o edite la regla y elija un valor activo. |
| La factura de compra o la NC no llevan dimensiones al asiento | La compra resuelve al **confirmar** y solo con reglas de `PURCHASE_INVOICE`; la NC hereda de la factura origen (si la factura es anterior a v1 no tenía dims). | Revise la regla y el **Simulador**; confirme la compra y verifique el asiento. |
| Una FCP de gasto de importación debita la **cuenta de gasto** aunque el tipo tenga **clearing** | La FCP es **histórica** (se posteó antes de configurar el clearing), el tipo está **inactivo**, la línea es **inventariable** o hay ruteo ambiguo (dos tipos activos con la misma cuenta de gasto y clearing distinto) | Es lo esperado en esos casos (T1212): el clearing rutea FCP nuevas de líneas de servicio de un tipo activo y sin ambigüedad. Revise tipo/estado/línea y el maestro tras importar CSV |
| El **PDE** acredita gasto y no el clearing | La FCP de origen es histórica (debitó gasto) o la línea no está trazada a la FCP | El PDE **espeja la cuenta que realmente debitó la FCP**; si la FCP debitó clearing, verifique la traza de la línea de gasto |
| El **saldo de la cuenta de tránsito** no vuelve a cero | Falta aplicar el PDE sobre la línea trazada, la ND de compra (no rutea), la FCP final de FRC (límite) o una NC/devolución de servicio sin postear | Concilie por el mayor de la cuenta: débitos FCP/FRC − créditos PDE − NC/devoluciones; no hay reporte dedicado de saldo (T1212) |
| **400** al guardar el tipo de gasto por la cuenta de tránsito | Misma cuenta que la de gasto, cuenta inactiva/bloqueada/agrupadora/de otro tenant, naturaleza que no es `ASSET`/`LIABILITY`, o ruteo ambiguo entre tipos activos | Use una cuenta de balance distinta, activa y de detalle; o la misma cuenta de tránsito en los tipos activos que comparten gasto; o inhabilite uno. Detalle: cap. 07 §13 y guía de parametrización §2.5 |
| **400** al generar la apertura o el cierre, o al cargar saldos iniciales, nombrando `OPENING_BALANCE`/`YEAR_CLOSING` | falta la fila activa y la cuenta legada, o el mapeo/cuenta legada apunta a una cuenta inactiva, bloqueada, agrupadora o que no es `EQUITY` | En **Mapeos contables → General** cree o corrija la fila (Apertura / Saldos Iniciales, Cierre de Ejercicio) con una cuenta `EQUITY` activa, de detalle y no bloqueada, o cree la cuenta legada (`3.1.4.01.001`, `3.1.3.02.001/002`). Ver cap. 03 §2.4 y guía contable §7.f |
| La **cobertura de parametrización** marca faltantes o no aparece | la tarjeta es solo lectura; muestra roles `mappingOnly` sin mapeo activo y maestros sin cuenta. Si falla la llamada, se oculta | Corrija los roles con **«Ver en <pestaña>»** y los maestros desde su enlace; recargue. No bloquea la lista ni el guardado. Ver cap. 03 §2.5 |
| **400** al crear/editar un asiento manual nombrando «El asiento manual …, línea N» | la línea o su contra-cuenta usa una cuenta agrupadora, inactiva, bloqueada, ajena o inexistente | corrija la línea (elija una cuenta imputable, activa y no bloqueada); el borrador tampoco admite una cuenta inválida. Ver cap. 03 §2.6 |
| **400** al guardar una categoría de activo, cuenta bancaria, tipo de retención o la contrapartida de un alta | la cuenta no existe en la empresa, es agrupadora, está inactiva/bloqueada o no es de la naturaleza esperada | elija una cuenta imputable, activa y no bloqueada de la naturaleza que pide el maestro. Ver cap. 03 §2.6 |

---

## 7. Checklist de cierre mensual contable

1. **Documentos:** todas las facturas, notas, cobros, pagos, inventario y producción del mes
   posteados; nada en borrador.
2. **Conciliaciones bancarias** del mes con diferencia 0 y **diferencias de cambio** revaluadas.
3. **Retenciones:** libro de **practicadas** con **Cuadra GL** y certificados de **sufridas**
   descargados.
4. **Libro IVA** generado y cuadrado contra el mayor; Form 200/110 preparado si aplica.
5. **Estados financieros:** Balance General con «Ecuación contable OK», Estado de Resultados y Flujo
   de Efectivo revisados.
6. **Aging CxC/CxP** revisado y **ventas/compras** conciliados con los libros.
7. **Cierre del período** en **Años Fiscales** (después de todo lo anterior).
8. **Salud del tenant** sin desvíos (cap. 12) y **bitácora** revisada si hubo correcciones.
9. **Cobertura de parametrización** (Mapeos contables): *Faltan por mapear* en 0 (o justificado) y
   las 5 filas de **Apertura / Saldos Iniciales** y **Cierre de Ejercicio** con cuenta `EQUITY`
   válida —o el plan con los códigos legados—; si se va a cerrar el ejercicio, verifique que las
   filas `YEAR_CLOSING / RETAINED_EARNINGS` y `ACCUMULATED_LOSS` resuelvan.
10. **Maestros y asientos (T1214):** las cuentas de categorías de activo, cuentas bancarias, tipos
    de retención y la contrapartida del alta son imputables, activas, no bloqueadas y de la
    naturaleza correcta; un asiento manual de prueba con una cuenta inválida es rechazado.

---

[← Anterior: 10 · Tesorería](10-tesoreria.md) · [Volver al índice del Tomo 2](indice-tomo-2.md) · [Siguiente: 12 · Administración →](12-administracion.md)
