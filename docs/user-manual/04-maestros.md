# 04 — Maestros

**Objetivo:** cargar y mantener los datos que usan todos los documentos: **socios** (clientes y proveedores), **artículos** (y su configuración de stock, producción y cuentas), **vendedores/compradores**, **centros de costo/proyectos** y **activos fijos**.

**Requisitos:** usuario con permisos de maestros. En UAT2, `admin` tiene acceso total. Para crear usuarios de prueba y asignar vendedores se necesitan además permisos de empleados/cargos (Administración).

**Permisos usados:** `partners`, `partner-groups`, `items`, `item-groups`, `brands`, `item-boms`, `work-centers`, `resources`, `production-routes`, `employees`, `positions`, `projects`, `dimensions`, `fixed-assets`, `asset-categories`.

---

## 1. Socios de negocio (partners): clientes y proveedores

**Ruta:** `Datos Maestros → Partners` (URL `/partners`).

Administra clientes, proveedores y contactos comerciales. El listado muestra **Código**, **Nombre**, **Contacto**, **Cond. pago**, **Límite crédito**, **Saldo**, **Tipo** y acciones. En UAT2 hay **4 socios**:

| Código | Nombre | Tipo | Moneda | Límite de crédito | Lista de precios |
|--------|--------|------|--------|-------------------|------------------|
| `CLI-0002` | Cliente UAT2 Bolivianos | Cliente | BOB | 2.000 | LP-01 (BOB) |
| `CLI-0001` | Cliente UAT2 Dolares | Cliente | USD | 5.000 | LP-USD |
| `SUP-0002` | Proveedor UAT2 Bolivianos | Proveedor | BOB | — | LP-01 |
| `SUP-0001` | Proveedor UAT2 Dolares | Proveedor | USD | — | LP-USD |

El botón **Ver inactivos** permite consultar socios inactivados para reactivarlos.

![Listado de socios](img/43-socios.png)

### 1.1 Crear un socio

1. Pulse **+ Nuevo Partner**.
2. Complete la pestaña **General**: **Nombre**, **NIT** (no es obligatorio en la ficha, pero sin él no se puede emitir factura fiscal a nombre del socio), **Tipo \*** (**Cliente**, **Proveedor** o **Cliente y Proveedor**), email, teléfonos, persona de contacto, sitio web, dirección, ciudad y país.
3. Recorra las demás pestañas (ver apartados siguientes) y complete lo que corresponda a su operación.
4. Pulse **Crear Partner**.

![Nuevo partner: pestaña General](img/44-socio-nuevo.png)

Las pestañas son: **General**, **Fiscal**, **Comercial**, **Documentos**, **Direcciones**, **Cuentas bancarias**, **Anexos**, **Contabilidad** y **Campos personalizados**.

### 1.2 Pestaña Fiscal: impuesto y retenciones

- **Indicador de impuesto por defecto:** se pre-asigna en las líneas de documentos de este socio.
- **Impuesto obligatorio:** si está activo, el sistema impide guardar documentos del socio si todas las líneas tienen un indicador de tasa 0 %.
- **Datos fiscales (SIN Bolivia):** **Tipo de persona** (Persona jurídica / natural), **Tipo de documento** (NIT, CI, CEX, Otro), **Matrícula de comercio**.
- **Sujeto a retención:** activa la gestión de retenciones (RC-IVA / IT) para este socio.

![Socio: pestaña Fiscal](img/45-socio-fiscal.png)

### 1.3 Pestaña Comercial: listas, descuentos y bloqueo

- **Grupo de partners:** segmenta y filtra socios.
- **Lista de precios por defecto:** se usa cuando el grupo del socio no tiene lista asignada.
- **Lista de precios especial:** un acuerdo de precios solo para este socio. Al activar **Usar lista especial**, el motor de precios la busca **primero**; la lista normal sigue disponible como respaldo.
- **Condiciones comerciales:** **Descuento (%)** por defecto, **Permitir pedidos pendientes (backorder)**, **Permitir entrega parcial** y **Bloqueado — no operar con este socio** (impide crear documentos nuevos).
- **Vigencia:** **Vigente desde** / **Vigente hasta**.

![Socio: pestaña Comercial](img/46-socio-comercial.png)

### 1.4 Pestaña Documentos: vendedor, comprador, crédito y monedas

- **Condición de pago por defecto.**
- **Vendedor asignado** y **Comprador asignado** (se eligen entre los empleados con cargo de ámbito Ventas / Compras, ver apartado 4).
- **Almacén por defecto.**
- **Límite de crédito.**
- **Moneda por defecto** y **Monedas permitidas** (si se deja vacío, se permiten todas).

![Socio: pestaña Documentos](img/47-socio-documentos.png)

> **Sobre el crédito:** el límite se define aquí, pero la **política** de qué hace el sistema cuando se supera se configura en **Administración → Configuración → Parametrización**, sección **CRÉDITO DE CLIENTES**. En UAT2 la comprobación está **desactivada** («no comprobado»), por lo que el límite es informativo.

### 1.5 Pestaña Contabilidad: cuentas del socio

Permite fijar cuentas específicas: **Cuenta por Cobrar**, **Cuenta por Pagar**, **Anticipo Cliente**, **Anticipo Proveedor**, **Cuentas de clientes locales/extranjeros**, **cheques recibidos/emitidos** y **cuentas de proveedores locales/extranjeros**. Si están vacías, el motor usa los mapeos contables (capítulo 3).

### 1.6 Direcciones y cuentas bancarias

- **Direcciones:** pestañas/secciones de **Direcciones de facturación** y **Direcciones de envío**; cada dirección se agrega, edita o elimina desde la propia ficha.
- **Cuentas bancarias:** cuentas del socio para pagos y cobros; se agregan desde la ficha.

### Errores típicos de socios

| Síntoma | Causa | Solución |
|---------|-------|----------|
| No se puede emitir factura fiscal a nombre del socio | Falta **NIT** en la ficha. | Completar el NIT y guardar. |
| Un documento del socio rechaza todas las líneas exentas | Está activo **Impuesto obligatorio** y todas las líneas tienen tasa 0 %. | Revisar el indicador de impuesto de las líneas o desactivar la obligatoriedad si corresponde. |
| No aparece la moneda del documento | La moneda no está entre las **Monedas permitidas** del socio. | Agregarla o dejar el campo vacío para permitir todas. |
| El precio aplicado no es el de la lista del socio | El socio tiene **lista especial** activa o su **grupo** tiene una lista asignada. | Revisar la pestaña Comercial y las listas de precios. |
| No se puede crear un documento para el socio | El socio está **Bloqueado** o fuera de **Vigencia**. | Desbloquear o ajustar la vigencia. |
| «Ya existe un partner con el código …» | Código duplicado. | Usar otro código. |

---

## 2. Artículos

**Ruta:** `Inventario → Maestros → Artículos` (también `Catálogo Comercial`; URL `/items`).

El listado muestra **Código**, **Nombre**, **Tipo**, **Kit**, **Proveedor**, **Lead**, **Precio**, **Oferta**, **Stock**, **Disponible**, **Costo prom.** y acciones. En UAT2 hay **9 artículos** que cubren los casos típicos:

| Código | Nombre | Tipo | Particularidad |
|--------|--------|------|----------------|
| `ART-00001` | ART-LOTE-A | Mercadería para reventa | Seguimiento por **lote** |
| `ART-00002` | ART-SERIE-A | Mercadería para reventa | Seguimiento por **serie** |
| `ART-00003` | SERV-INST | Servicio | Servicio con IVA |
| `ART-00004` | SERV-EXENTO | Servicio | Servicio **exento** (indicador `EXENTO`) |
| `ART-00005` | ART-FAB-MAKE | Producto terminado | **Fabricado** (método Fabricar, con BOM y ruta) |
| `ART-00006` | KIT-UAT | Producto terminado | **Kit** de ensamblaje (2 componentes) |
| `ART-00007` | ART-UOM-ALT | Mercadería para reventa | **UoM alterna** (venta en caja, inventario en unidad), precio BOB |
| `ART-00008` / `ART-00009` | ART-MP-01 / ART-MP-02 | Materia prima | Componentes de los anteriores |

![Listado de artículos](img/48-articulos.png)

### 2.1 Crear un artículo

1. Pulse **+ Nuevo Artículo**.
2. Pestaña **General**:
   - **Identificación:** Nombre, Código de barras (y códigos adicionales con **Agregar código**), Descripción, Grupo, Marca.
   - **Clasificación: Tipo de artículo** — marque **Venta**, **Compra** e **Inventario** según cómo se use. Un servicio no lleva inventario.
   - **Unidades de medida:** **UOM Venta**, **UOM Compra**, **UOM Inventario** y, si aplica, **Grupo de unidades** (que materializa sus conversiones en el artículo).
   - **Valores:** lista de precios por defecto, **Precio de venta**, **Precio de oferta** con **Oferta desde/hasta**, **Moneda del artículo** (BOB, UFV o USD), **Costo de referencia**, **Método de costeo** (promedio ponderado; único método disponible) y **Peso**. El **costo promedio actual** se calcula solo con los movimientos.
   - **Impuestos:** **Sujeto a IVA**, **Indicador de impuesto \*** (obligatorio), **Base ICE** y **Tasa ICE %** (solo si el país aplica ICE).
3. Pestaña **Stock y logística** (ver 2.2).
4. Pestaña **Producción** (ver 2.3) si es kit o fabricado.
5. Pestaña **Almacenes y cuentas** (ver 2.4).
6. Opcionalmente **Campos personalizados** e **Imágenes**.
7. Pulse **Guardar**.

![Artículo: pestaña General con precios e impuestos](img/50-articulo-general.png)

![Nuevo artículo: pestañas disponibles](img/49-articulo-nuevo.png)

### 2.2 Pestaña Stock y logística

- **Proveedor por defecto** y **Almacén por defecto**.
- **Tiempo de entrega (días)**, **Cantidad mínima de pedido**, **Múltiplo de pedido**, **Stock mínimo**, **Stock máximo**, **Punto de reorden**.
- **Tipo de seguimiento:** **Ninguno**, **Lote** o **Serie**. Con Lote/Serie, **todo documento que mueva el artículo exigirá asignarlo**. Con Lote, la fecha de vencimiento es opcional, pero si existe manda: **FEFO** al sugerir el lote, aviso 30 días antes y **bloqueo de la salida si ya venció**.
- **Valoración por lote/serie**.
- **Proveedores preferidos** (con el código del artículo en el catálogo de cada proveedor).
- **Dimensiones y otros:** volumen, largo, ancho, alto, peso/volumen de compra (los usa el costo de importación) y URL de imagen.

![Artículo: pestaña Stock y logística](img/51-articulo-stock.png)

### 2.3 Pestaña Producción: kit, combo o fabricado

- **Es Kit / Ensamblaje:** activa el manejo del artículo como kit con componentes.
- **Comportamiento del kit:**
  - **Ensamblar antes de vender (Producción):** se ensambla físicamente antes de la venta.
  - **Vender como componentes (Combo / Paquete):** en la venta se descuenta stock de cada componente.
- **Método de aprovisionamiento:** **Comprar** o **Fabricar**. «Fabricar» habilita lista de materiales multinivel, ruta de operaciones con recursos y órdenes de producción.

![Artículo kit: configuración de kit y aprovisionamiento](img/53-articulo-kit-produccion.png)

![Artículo fabricado: método de aprovisionamiento](img/54-articulo-fabricado-produccion.png)

### 2.4 Pestaña Almacenes y cuentas

- **Fijar Cuenta de Mayor según \*** — **Artículo (cuentas por almacén)**, **Grupo de artículos** o **Almacén**. Define de dónde el motor lee inventario y costo.
- **Almacenes asignados y cuentas contables:** agregue los almacenes donde el artículo puede operar y configure las cuentas por combinación **artículo + almacén** (**Agregar almacén** / **Limpiar**).

![Artículo: determinación de cuentas y almacenes](img/57-articulo-determinacion-cuentas.png)

> **Regla de oro:** si el artículo es inventariable, **todo almacén donde opere debe estar asignado** y las cuentas de inventario/costo deben existir en la fuente que declara el nivel de determinación. Sin eso, la confirmación de documentos responde con error.

### 2.5 Impuestos del artículo

![Artículo de servicio: bloque de impuestos](img/52-articulo-impuestos-servicio.png)

Para un artículo **exento**, apague **Sujeto a IVA** y asigne un indicador de tasa 0 (`EXENTO`, `TASA_CERO` o NO SUJETO). El sistema bloquea el guardado si hay incoherencia entre «Sujeto a IVA», el indicador y su tasa.

### 2.6 Precios en BOB y USD

El **precio de venta** se expresa en la **moneda del artículo** y se publica en la **lista de precios** elegida. Si el documento o la lista están en otra moneda, el motor de precios **convierte con la tasa de la fecha del documento** (por eso es obligatoria la tasa del día). Para manejar precios en dólares use una lista en USD (en UAT2, `LP-USD`).

![Artículo: precios y moneda](img/56-articulo-precios.png)

### 2.7 Unidades de medida alternas

El artículo puede vender en una unidad y llevar inventario en otra. Ejemplo de UAT2: `ART-UOM-ALT` se vende en **Caja** y se inventaría en **Unidad**, con un grupo de unidades/conversión asociada.

![Artículo: unidades de medida y grupo de unidades](img/55-articulo-uom-alterna.png)

### 2.8 Errores típicos de artículos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Un servicio aparece con stock o pide almacén | Se marcó **Inventario** en el tipo de artículo. | Desmarcar Inventario en artículos de servicio. |
| Al vender un artículo con lote/serie el documento exige asignación | Es el comportamiento esperado. | Asignar lote/serie en la línea (Tomo 2). |
| El sistema no permite guardar el artículo | Incoherencia de impuestos (exento con IVA, o al revés). | Revisar **Sujeto a IVA** e **Indicador de impuesto**. |
| «El artículo … no está habilitado para operar en el almacén …» | El almacén no está asignado en la pestaña **Almacenes y cuentas** (o el artículo se creó después del almacén). | Agregar el almacén en la ficha del artículo. |
| Un kit no descuenta componentes | No tiene **receta (BOM)** o el comportamiento del kit no es el esperado. | Cargar la receta y revisar **Comportamiento del kit**. |
| Un fabricado no tiene ruta | El método de aprovisionamiento no es «Fabricar» o falta la operación. | Cambiar el método y cargar la ruta (ver 3.3). |

---

## 3. Producción: recetas, centros, recursos y rutas

Para fabricar o ensamblar se configuran cuatro maestros, en este orden: **recursos → centros de trabajo → rutas → recetas (BOM)**. Los artículos fabricados o kit se marcan en su pestaña **Producción**.

### 3.1 Recursos de producción

**Ruta:** `Producción → Ingeniería → Recursos` (URL `/resources`).

Cada recurso (hora hombre, máquina o servicio) define su tarifa por concepto y cuenta contable; esa tarifa es la que la orden de producción carga al WIP al consumir el recurso. Columnas: **Código**, **Nombre**, **Tipo**, **Centro de trabajo**, **Activo fijo**, **Componentes**, **Tarifas activas**, **Estado**. En UAT2: `REC-MO-ENS — Mano de obra ensamble` (hora hombre, centro CT-ENS, tarifa 80,00).

![Recursos de producción](img/60-recursos.png)

### 3.2 Centros de trabajo

**Ruta:** `Producción → Ingeniería → Centros de Trabajo` (URL `/work-centers`).

Cada centro agrupa recursos y operaciones del mismo lugar y define **costo por hora** y **capacidad por hora** para absorber el WIP. Columnas: **Código**, **Nombre**, **Sucursal**, **Costo por hora**, **Capacidad por hora**, **Estado**. En UAT2: `CT-ENS — Centro de Ensamble UAT2` (80,00/h, capacidad 8,00).

![Centros de trabajo](img/59-centros-trabajo.png)

### 3.3 Rutas de producción

**Ruta:** `Producción → Ingeniería → Rutas de Producción` (URL `/production-routes`).

Cada operación indica en qué **centro de trabajo** y con qué **recurso** se fabrica el artículo, y cuánto tiempo consume **por unidad** y de **preparación**. **Solo los artículos con método «Fabricar» pueden tener ruta.** Columnas: **Artículo padre**, **Secuencia**, **Operación**, **Centro de trabajo**, **Recurso**, **Tiempo por unidad**, **Tiempo de preparación**, **Estado**. En UAT2: ART-FAB-MAKE, secuencia 10, «Ensamblado y empaque», CT-ENS, REC-MO-ENS, 30,00 y 10,00.

![Rutas de producción](img/61-rutas-produccion.png)

### 3.4 Recetas (BOM)

**Ruta:** `Producción → Ingeniería → Recetas (BOM)` (URL `/item-boms`).

Define los componentes de un kit o fabricado. Columnas: **Código kit**, **Kit**, **Código componente**, **Componente**, **Cantidad**, **UOM**. En UAT2 hay 4 líneas: ART-FAB-MAKE consume 2 × ART-MP-01 y 1 × ART-MP-02; KIT-UAT consume 1 × ART-MP-01 y 2 × ART-MP-02.

![Recetas de fabricación](img/58-listas-materiales.png)

---

## 4. Vendedores y compradores

En el ERP, un **vendedor** o **comprador** es un **empleado** con un **cargo cuyo ámbito** es Ventas o Compras. El socio se asigna a ese vendedor/comprador desde su pestaña **Documentos**.

### 4.1 Cargos

**Ruta:** `Datos Maestros → Cargos` (URL `/positions`).

1. Complete **Código \*** y **Nombre \***.
2. Elija el **Ámbito**: **Sin documento**, **Ventas**, **Compras** o **Almacén**. «En qué documentos puede figurar un empleado con este cargo».
3. Pulse **Crear cargo**.
4. En **Cargos de la empresa** puede **Editar** o **Dar de baja** un cargo.

> **Importante:** sin ámbito, el cargo **no podrá figurar en ningún documento**: sus empleados no aparecerán como vendedor, comprador ni encargado de almacén. En UAT2 existe `VEN — Vendedor` con ámbito **Ventas**.

![Cargos y ámbitos](img/71-cargos.png)

### 4.2 Empleados

**Ruta:** `Datos Maestros → Empleados` (URL `/employees`).

Registra el personal con sus datos laborales, **cargo**, área y **sucursal**. Columnas: **Código**, **Nombre completo**, **Cargo**, **Área**, **Sucursal**, **Teléfono**, **Estado**. En UAT2: `EMP-00001 — Vendedor Uno`, cargo **Vendedor**, sucursal Casa Matriz.

![Empleados](img/62-empleados.png)

### 4.3 Asignar el vendedor/comprador a un socio

1. Abra el socio (`Datos Maestros → Partners` → **Ver**/editar).
2. Vaya a la pestaña **Documentos**.
3. En **Vendedor asignado** / **Comprador asignado** elija el empleado.
4. Guarde.

**Resultado esperado:** los documentos de venta del socio proponen ese vendedor; los de compra, ese comprador. También se puede asignar un **empleado** a un usuario del sistema en **Usuarios** (capítulo 5).

---

## 5. Centros de costo y proyectos

### 5.1 Dimensiones y centros de costo

**Ruta:** `Administración → Configuración → Dimensiones` (URL `/settings/dimensions`).

La pantalla tiene **cuatro** pestañas: **Dimensiones**, **Centros de Costo**, **Normas de Reparto** y **Automatización**.

- En **Dimensiones** se habilitan y renombran hasta **5 ejes** (Dim1..Dim5) y se marca **un solo eje** como eje de centros de costo (las líneas de documentos solo aceptarán centros de costo de ese eje).
- En **Centros de Costo** se elige la **dimensión** y se crean los centros (**Código**, **Nombre**, **Estado**). En UAT2 no hay centros de costo registrados todavía (la pestaña lo indica: «Sin centros de costo»).
- En **Normas de Reparto** se definen normas con **líneas de distribución** (el total debe ser **100 %**) para repartir gastos/ingresos entre centros.
- En **Automatización** se definen **reglas** que completan **Proyecto** y **Dimensiones 1..5** al crear/confirmar una **Venta POS**, una **Factura de venta** o una **Factura de compra**, la **matriz de obligatoriedad** por tipo de documento y objetivo, y un **simulador** de solo lectura. La pestaña tiene tres subvistas: **Reglas**, **Obligatoriedad** y **Simulador**; el cajero del POS **no captura dimensiones** (las resuelve el motor). La parametrización paso a paso, los ejemplos y los límites están en la [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md); el diseño y el alcance v1/v1.1, en el [plan](../plans/plan-dimensiones-automaticas.md).

![Dimensiones: pestaña Centros de Costo](img/76-dimensiones-centros-costo.png)

### 5.2 Proyectos

**Ruta:** `Datos Maestros → Proyectos` (URL `/projects`).

Gestiona los proyectos disponibles para **asignar a documentos comerciales**. Columnas: **Código**, **Nombre**, **Descripción**, **Inicio**, **Fin**, **Estado**. En UAT2 existe `F4B-PRJ — Proyecto F4b` (activo). Un proyecto también puede asignarse **automáticamente** al confirmar una factura o al vender en el POS (pestaña **Automatización** de Configuración de Dimensiones; el proyecto debe estar **Activo** para que una regla lo acepte como valor).

**Crear un proyecto:** pulse **+ Nuevo Proyecto**, complete **Código**, **Nombre**, **Descripción**, **Fecha inicio** y **Fecha fin**, y pulse **Crear Proyecto**.

![Proyectos](img/63-proyectos.png)

---

## 6. Activos fijos

**Ruta:** `Finanzas → Activos Fijos` (URL `/fixed-assets`) y `Finanzas → Categorías de Activos` (URL `/asset-categories`).

**Activos fijos:** gestiona adquisición, depreciación y baja. Filtros **Estado** (Activo, Depreciado, Vendido, Dado de Baja) y **Categoría**. En UAT2 hay 5 activos: `AF-000002 — Activo F4b` (ya dado de baja) y los activos de prueba `AF-000003` a `AF-000006` de la verificación de la baja (dos vendidos y tres dados de baja), todos en «Categoría F4b».

![Activos fijos](img/64-activos-fijos.png)

- **Nuevo Activo:** complete **Código**, **Nombre**, **Categoría**, **Fecha de adquisición**, **Costo de adquisición**, **Valor residual** y **Descripción**; en **DEPRECIACIÓN** elija el **Método de depreciación** (Línea Recta, Saldo Decreciente o Unidades Producidas), la **Vida útil (años)** y el **Estado** (Activo, Depreciado, Vendido, Dado de Baja); en **ASIGNACIONES Y DIMENSIONES** indique la **Sucursal \***, el **Proyecto / Centro de Costo** y las dimensiones 1 a 5. Guarde con **Crear Activo**.
- **Depreciación:** puede registrarse manualmente con **Registrar depreciación**, o automáticamente si se activa **Depreciación automática de activos fijos** en Parametrización (el primer día de cada mes genera la depreciación del período abierto, idempotente por activo).
- **Categorías:** agrupan los activos y definen su tratamiento contable; se administran en **Categorías de Activos**.
- **Dar de baja:** en el menú de acciones de la fila (`⋯`) de un activo en estado **Activo** (permiso `fixed-assets:write`) elija **Dar de baja**. El diálogo pide:
  - **Fecha de baja**: por defecto el «hoy» del inquilino.
  - **Importe de recupero / venta** (`≥ 0`): **0 = chatarra** (estado resultante **Dado de Baja** / `SCRAPPED`); **mayor a 0 = venta** (estado **Vendido** / `SOLD`).
  - **Cuenta de efectivo / banco** *solo si el importe es mayor a 0*: cuenta de detalle activa y desbloqueada que recibe el importe (Caja o Banco). Con importe 0 el selector se oculta y no se envía cuenta.
  - **Descripción / motivo** (opcional).

  El resumen muestra **costo de adquisición, valor residual, depreciación acumulada y valor neto contable**, el **estado resultante** y advierte que la baja **genera un asiento contable y no elimina el activo**. Al confirmar, el sistema genera un **asiento balanceado** de la baja (con la ganancia o pérdida contra el valor neto contable, la cuenta de efectivo/banco si hubo venta, y la depreciación acumulada si existe) y deja el activo en `SOLD` o `SCRAPPED`. El aviso de éxito indica **estado, número de asiento y ganancia/pérdida**.

  La baja **no se puede deshacer** y el activo **no se borra**: su historial y su asiento quedan en el mayor. Tras la baja, el menú de la fila ya no ofrece **Dar de baja** y muestra **Ver baja**; la ficha del activo (solo lectura) incluye la sección **Baja del activo** con fecha, importe, estado resultante, motivo y asiento (y **Ver asiento** si el usuario tiene `journal-entries:view`).

  La acción se ofrece únicamente a activos en estado **Activo**; un activo **Depreciado** o ya vendido/dado de baja no la muestra. Si la categoría no tiene configurada la **cuenta de ganancia o pérdida en baja** (y tampoco existe el mapeo `FIXED_ASSET / DISPOSAL_GAIN` o `DISPOSAL_LOSS`), el diálogo muestra el error y guía a configurarla; si la cuenta de efectivo/banco no es válida, señala esa cuenta. El detalle de configuración está en [Administración §5.1](12-administracion.md).

> **Nota de UAT:** los activos `AF-000003` a `AF-000006` se crearon como activos de prueba para verificar el alta y la baja por la interfaz; `AF-000002` ya estaba dado de baja. La baja conserva el activo y su asiento: no elimina el registro.

---

## 7. Resumen de errores típicos de maestros

| Síntoma | Solución rápida |
|---------|-----------------|
| Documento rechazado por cuenta contable | Revisar nivel de determinación del artículo y sus cuentas por almacén (2.4) o los mapeos (capítulo 3). |
| No aparece vendedor/comprador en el selector | El cargo del empleado no tiene ámbito Ventas/Compras (4.1). |
| Artículo sin stock disponible aunque haya unidades | Revisar almacenes asignados y el almacén del documento. |
| Kit/fabricado no produce | Revisar kit, BOM y ruta; el método de aprovisionamiento debe ser Fabricar/Ensamblar. |
| Socio bloqueado no permite operar | Desbloquear en la pestaña Comercial. |
| No aparece **Dar de baja** en el menú del activo | El activo no está en estado **Activo** (ya se vendió o dio de baja) o falta el permiso `fixed-assets:write`. |
| Al dar de baja: «la categoría no tiene la cuenta de ganancia/pérdida por baja» | Configurar **Cuenta de ganancia en baja** y **Cuenta de pérdida en baja** en la categoría del activo o los mapeos `FIXED_ASSET / DISPOSAL_GAIN` y `FIXED_ASSET / DISPOSAL_LOSS` (Administración §5.1). |
| Al vender un activo: «la cuenta de efectivo/banco indicada no es válida» | Elegir una cuenta de detalle **activa y desbloqueada** de Caja o Banco en el diálogo de baja. |
| Un activo con asientos no se puede eliminar | No se elimina: use **Dar de baja**; el borrado físico solo aplica a activos sin huella contable. |
| Una venta POS o una factura se rechaza con «El documento requiere «Dimensión 1 — Centro de costo»…» o «… «Proyecto» …» | La matriz de **Obligatoriedad** de **Automatización** exige ese objetivo y ninguna regla ni valor capturado lo cubre. | Cree una regla que case (o una regla *catch-all* / centro «por asignar») o desmarque la política en **Configuración de Dimensiones → Automatización** ([guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md)). |
| Una regla de dimensiones no se aplica | Está inactiva, la fecha del documento está fuera de la vigencia, no coincide alguna condición (AND) o el valor ya venía capturado/rellenado (`EXISTING`). | Revise la regla en **Automatización → Reglas** y pruébela en el **Simulador**; lo existente no se pisa. |
