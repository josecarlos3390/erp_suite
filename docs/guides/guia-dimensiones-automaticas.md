# Guía de dimensiones automáticas (proyecto y dimensiones 1..5)

> **Para quién:** administrador o contador que parametriza el ERP. **Versión:** v1 (2026-12-19).
> **Dónde:** `Administración → Configuración → Dimensiones` (URL `/settings/dimensions`), pestaña
> **Automatización**.
> **Permisos:** `dimensions:view` para ver y simular; `dimensions:create` para crear reglas;
> `dimensions:edit` para editar, activar/desactivar, eliminar y guardar la obligatoriedad. Sin
> `dimensions:create` ni `dimensions:edit` la pantalla es de **solo lectura**; con `create` sin
> `edit` se pueden crear reglas pero no editar, cambiar estado, eliminar ni guardar la matriz.
> **Relacionado:** [plan del frente](../plans/plan-dimensiones-automaticas.md),
> [cap. 04 — Maestros §5](../user-manual/04-maestros.md#5-centros-de-costo-y-proyectos),
> [REGLAS_Y_RELLENO.md](../reference/REGLAS_Y_RELLENO.md) (§2.7 convivencia),
> [ACCOUNTING_ENTRIES_GUIDE.md](ACCOUNTING_ENTRIES_GUIDE.md) (qué llega al asiento).

---

## 1. Qué resuelve y cuándo usarlo

El ERP permite capturar a mano **Proyecto** y **Dimensiones 1..5** en los documentos. La
**automatización** permite que el tenant defina reglas para que esos valores se completen **solos**
en el alta/confirmación de un documento, sin depender de que el cajero o el usuario los elija:

- En el **POS**, el cajero **no captura dimensiones**: se asignan por reglas según el **ítem**, el
  **grupo/categoría**, el **canal** (mostrador `POS` o app `APP`), la **terminal**, la **app
  externa**, la sucursal, el almacén, el socio o el proyecto.
- En **facturas de venta y de compra**, al **confirmar** se completan las líneas y la cabecera
  (proyecto) y esos valores viajan al **asiento contable**.
- La **Nota de Crédito de venta** armada desde una factura **hereda** el proyecto y las dimensiones
  de la línea origen.

**Cuándo usarlo**

| Situación | Conviene automatizar |
|---|---|
| El POS vende con varias líneas de negocio (mostrador vs. delivery) y necesita centros de costo distintos | Reglas por **canal**, **terminal**, **grupo** o **ítem**. |
| Las compras van a un centro de costo por proveedor o rubro | Reglas por **socio (proveedor)** y/o **grupo** en `PURCHASE_INVOICE`. |
| Todos los documentos de un cliente o sucursal pertenecen a un proyecto | Regla `PROJECT` por **socio** o **sucursal**; después, reglas de dimensión que usan el **proyecto como condición**. |
| Quieres que un objetivo no pueda quedar vacío | Política **obligatoria** en la matriz de **Obligatoriedad**. |
| Primero quieres ver qué pasaría sin tocar documentos | **Simulador**. |

**Cuándo NO usarlo (o no alcanza)**

- Para **repartir** una línea entre varios centros por porcentaje: eso es una **Norma de Reparto**
  (`DistributionRule`), otra pieza de la misma pantalla (pestaña **Normas de Reparto**).
- Para **rellenar** un campo al seleccionar un socio/artículo: eso es **Relleno automático**
  (Configuración → Relleno automático), que convive con este motor (§10).
- En documentos fuera de v1: pedidos, cotizaciones, entregas, recepciones, devoluciones, NC de
  compra, stock, producción, pagos, activos, landed costs, guías, ensamblaje, facturas de reserva
  y consolidada de ventas menores. Ver §13. **Matiz T1204 (2026-12-20):** la **recepción** y el
  **Precio de Entrega** no se autodimensionan por reglas, pero **sí heredan** el proyecto/dims que
  ya traen la OC/FRC/recepción y el gasto trazado, y los llevan al asiento (§9.6).

---

## 2. Antes de empezar

1. **Habilita el o los ejes** que vas a usar: pestaña **Dimensiones** de la misma pantalla. Cada
   eje tiene nombre visible y el interruptor **«Habilitado»**. Una regla de `DIMENSION_n` solo se
   puede crear si el eje N está habilitado; `PROJECT` está siempre disponible.
2. **Carga el maestro de centros de costo** del eje (pestaña **Centros de Costo**, con **Estado**
   `Activo`). Si el eje tiene al menos un centro activo, el **valor** de la regla debe ser el
   **código de un centro activo**; si el maestro está vacío, el valor se acepta como **texto
   libre**.
3. **Crea los proyectos** que vayas a usar (`Datos Maestros → Proyectos`, URL `/projects`) en
   estado **Activo**. Para `PROJECT` el valor de la regla debe existir como proyecto **activo** del
   tenant.
4. Ten claro **qué tipos de documento** entran (catálogo v1):
   - `POS_SALE` — **Venta POS** (incluye factura directa y factura con entrega pendiente, regalos,
     envío de delivery y ventas offline al sincronizar).
   - `SALE_INVOICE` — **Factura de venta** (las altas que confirman: directa, desde entrega,
     desde pedido/cotización, etc.).
   - `PURCHASE_INVOICE` — **Factura de compra** (al confirmar, incluidas las que nacen
     confirmadas).
5. Comprueba tu permiso: `dimensions:view` (solo lectura y simulador) o `dimensions:create` /
   `dimensions:edit` (parametrizar).

---

## 3. La pestaña Automatización

En **Configuración de Dimensiones** (`/settings/dimensions`) verás cuatro pestañas:

| Pestaña | Para qué |
|---|---|
| **Dimensiones** | Habilitar/renombrar los 5 ejes y marcar el **Eje de centros de costo**. |
| **Centros de Costo** | Maestro de centros por eje (`Código`, `Nombre`, `Estado`). |
| **Normas de Reparto** | Normas de reparto por porcentaje (no es automatización). |
| **Automatización** | Reglas, obligatoriedad y simulador de proyecto/dimensiones. |

La pestaña se titula **Automatización de dimensiones** y su encabezado explica: «Asigne
automáticamente el proyecto y las dimensiones 1 a 5 al crear documentos. La primera regla que
cumple todas sus condiciones gana, según su prioridad.» (ayuda contextual: **Automatización de
dimensiones**, tema `dimensions-automation`). La ruta, el menú lateral y las migas de pan de esta
pantalla usan el permiso **`dimensions`** (la ruta exige `dimensions:view`); se puede abrir directo
en la pestaña con `/settings/dimensions?tab=automatizacion`.

Dentro de **Automatización** hay tres subvistas:

| Subvista | Qué contiene | Permiso para modificar |
|---|---|---|
| **Reglas** | Lista de reglas ordenada por prioridad; botón **Nueva regla**; filtros (texto, documento y estado); editar, activar/desactivar y eliminar. | `dimensions:create` / `dimensions:edit` |
| **Obligatoriedad** | Matriz **tipo de documento × objetivo** con casillas; guardar. | `dimensions:edit` |
| **Simulador** | Formulario de cabecera/líneas y resultado por línea con la fuente de cada valor. | `dimensions:view` (no escribe nada) |

La subvista **Reglas** se titula **Reglas de automatización** y recuerda: «Menor prioridad gana; si
dos reglas empatan, gana la de menor id. Al crear el documento solo se evalúan las reglas activas
y vigentes.». Sus filtros son: buscador (`Buscar por nombre, valor o condición...`), **Documento**
(`Todos los documentos` + los tres tipos) y **Estado** (`Todos los estados`, `Activas`, `Inactivas`).
Si no hay reglas: `Sin reglas de automatización` / `Cree una regla para asignar proyecto o
dimensiones según el contexto del documento.` y, con permiso de alta, `Crear la primera regla`; si
los filtros no casan: `Ninguna regla coincide con los filtros` / `Pruebe con otro documento, estado
o búsqueda.`.

Columnas de la tabla de **Reglas**: **Prioridad, Regla, Documentos, Condiciones, Objetivo, Valor,
Vigencia, Estado, Acciones**. En **Condiciones** se lee `Campo: valor` separado por `;` (p. ej.
`Canal de venta: App de delivery; Terminal POS: T-02`), o `Sin condiciones (siempre)`. En
**Vigencia**: `Siempre vigente`, `Desde 2026-12-01`, `Hasta 2026-12-31` o `2026-12-01 → 2026-12-31`.
**Estado**: `Activa` / `Inactiva`. Las acciones de fila son **Editar**, **Activar**/**Desactivar** y
**Eliminar**.

Sin permiso de edición, la pantalla y el panel se muestran en **solo lectura**: no aparecen los
botones de alta/edición/borrado/guardado (la matriz y el simulador se consultan, pero no se
modifican). El aviso es: `Modo solo lectura: no tienes permisos para modificar la automatización de
dimensiones (se requiere «dimensions:edit»). Puedes consultar las reglas, la obligatoriedad y usar
el simulador.`. Si tienes
`dimensions:create` pero no `dimensions:edit`: `Puedes consultar y crear reglas, pero editar,
activar o desactivar, eliminar y cambiar la obligatoriedad requiere el permiso «dimensions:edit».`.
Las confirmaciones usan estos títulos: **«¿Activar la regla?»** / **«¿Desactivar la regla?»** (con
`La regla «X» volverá a evaluarse al crear documentos.` o `La regla «X» dejará de aplicarse al
crear documentos. Los documentos ya emitidos no cambian.`) y **«¿Eliminar la regla?»**
(`Se eliminará la regla «X». Esta acción no se puede deshacer.`). Los avisos de éxito son
`Regla creada`, `Regla actualizada`, `Regla activada`, `Regla desactivada`, `Regla eliminada` y
`Obligatoriedad guardada`.

---

## 4. Cómo crear una regla (paso a paso)

1. Entra a **Configuración de Dimensiones → Automatización → Reglas** y pulsa **Nueva regla**.
   El modal se titula **Nueva regla** (o **Editar regla**) y agrupa los campos en **General**,
   **Documentos**, **Objetivo y valor**, **Condiciones (se evalúan con Y)** y **Vigencia y
   prioridad**. Al abrirlo trae **Venta POS** marcada como documento, **Proyecto** como objetivo,
   prioridad **100** y **Activa** encendida.
2. Completa el modal:

| Campo | Qué poner | Reglas |
|---|---|---|
| **Nombre** | Un nombre único y legible (p. ej. `POS APP → CC Delivery`). | Obligatorio, 1..120, único por empresa. El placeholder sugiere `Ej: Ventas POS → Centro de costo`. |
| **Descripción** | Nota opcional de para qué sirve la regla. | Hasta 300 caracteres. |
| **Documentos** | Casillas: **Venta POS**, **Factura de venta**, **Factura de compra**. | Al menos uno, sin duplicados. |
| **Condiciones (se evalúan con Y)** | Filas **campo = valor**; se agregan con **Agregar condición** y se quitan con el botón de basura. | Opcionales: una regla sin condiciones es *catch-all* (casa con todo). No repita el mismo campo. |
| **Objetivo** | **Proyecto** (`PROJECT`) o **Dimensión N — <nombre>** (`DIMENSION_n`, solo ejes habilitados). | Obligatorio. |
| **Valor** | Para `DIMENSION_n`: **código** de un centro activo del eje (lista `Seleccionar centro de costo...`), o texto libre si el eje no tiene maestro activo (`El eje no tiene centros de costo activos: se guarda el código escrito.`). Para `PROJECT`: **código** de un proyecto activo (lista `Seleccionar proyecto...`; `Código de un proyecto activo; se guarda como projectCode.`). | Obligatorio, 1..60. |
| **Prioridad** | Número **0..9999**; por defecto **100**. **Menor gana** (`Menor número gana; empate: la regla más antigua.`). | Entero. |
| **Vigente desde / Vigente hasta** | Fechas `YYYY-MM-DD`, ambas opcionales (`Inclusive; vacío = sin límite inicial/final.`). | Inclusivas; si ambas, desde ≤ hasta. |
| **Activa** | Interruptor; por defecto encendido (`Las reglas inactivas no se evalúan al crear documentos.`). | Una regla inactiva no se evalúa. |

> **Ventanas bajas o con zoom alto (p. ej. 1366×768 al 125 %).** El modal es compacto: **General**
> va en dos columnas y **Activa** está en la cabecera de **Vigencia y prioridad**. Si agregas
> varias condiciones el contenido crece y se desplaza **dentro del modal** (barra a la derecha; la
> rueda del ratón también baja con el puntero sobre el formulario), sin mover la página de atrás.
> **Vigencia desde**, **Vigente hasta**, **Prioridad** y **Activa** están al final del formulario.

3. Guarda con **Guardar regla** (o **Guardar cambios** al editar). La regla se audita
   (`DIMENSION_RULE`, acción `CREATE`/`UPDATE`) y aparece en la lista.
4. Para **editar**, usa la acción de la fila: se abre el mismo modal con los valores cargados.
5. Para **activar/desactivar**, usa la acción de la fila y confirma. La regla inactiva queda en la
   lista con su estado y no participa en la resolución (los documentos ya emitidos no cambian).
6. Para **eliminar**, usa la acción de la fila y confirma. La eliminación queda auditada con el
   `before` de la regla.
7. Si el servidor rechaza el guardado, el panel muestra el mensaje del backend con un aviso
   (*toast*); el modal permanece abierto. Los errores de formulario del modal son:
   `El nombre es obligatorio.`, `El nombre admite hasta 120 caracteres.`,
   `La descripción admite hasta 300 caracteres.`, `Seleccione al menos un tipo de documento.`,
   `El valor es obligatorio.`, `El valor admite hasta 60 caracteres.`,
   `La prioridad es obligatoria.`, `La prioridad debe ser un entero entre 0 y 9999.`,
   `«Vigente hasta» no puede ser anterior a «Vigente desde».`,
   `Complete el valor de cada condición o quite la fila.`,
   `No repita el mismo campo en dos condiciones.` y
   `La app externa admite hasta 60 caracteres.`.

> El selector de **Objetivo** solo ofrece **Proyecto** y las dimensiones **habilitadas**; si una
> regla ya existente apunta a un eje que se deshabilitó, su opción aparece marcada
> `(deshabilitada)`. Un valor guardado que ya no está en el maestro se muestra como
> `<código> (no disponible)` para que se pueda corregir. El selector de **Valor** cambia solo,
> según el objetivo: proyecto (lista de proyectos activos), centro de costo (lista de centros
> activos del eje) o texto libre si el eje no tiene centros activos.

### 4.1 Condiciones disponibles

| Campo | Etiqueta en la regla | Qué compara | Dónde aplica |
|---|---|---|---|
| `itemId` | **Ítem** | Id del artículo de la **línea**. | Línea. |
| `itemGroupId` | **Grupo / categoría del ítem** | Id del **grupo** del artículo de la línea (`Item.groupId`). | Línea. |
| `warehouseId` | **Almacén** | Almacén de la cabecera o de la línea (la línea hereda el de la cabecera si no trae). | Cabecera o línea. |
| `branchId` | **Sucursal** | Sucursal del documento. | Cabecera o línea. |
| `partnerId` | **Socio de negocio** | Cliente (ventas/POS) o proveedor (compras). | Cabecera o línea. |
| `posTerminalId` | **Terminal POS** | Terminal de la sesión de caja. | Solo si **todos** los documentos de la regla son **Venta POS**. |
| `salesChannel` | **Canal de venta** | `POS` (**POS / mostrador**) o `APP` (**App de delivery**). | Solo **Venta POS**. |
| `externalApp` | **App externa** | Nombre de la app en un reparto con canal externo (texto 1..60). | Solo **Venta POS**. |
| `projectId` | **Proyecto** | Proyecto efectivo del documento (el de cabecera o el resuelto por regla `PROJECT`). | Cabecera; **no** se ofrece para reglas de objetivo `PROJECT`. |

- En una regla de **Proyecto** no se pueden usar `itemId`, `itemGroupId` ni `projectId`.
- Una condición de POS (`posTerminalId`, `salesChannel`, `externalApp`) obliga a que **todos** los
  documentos de la regla sean `POS_SALE`: no se mezcla una venta POS con una factura de venta en
  una regla que use canal o terminal.
- Para el **valor** de un campo de tipo id (ítem, grupo, almacén, sucursal, socio, terminal,
  proyecto) se elige de la lista; el canal se elige de **POS / mostrador** o **App de delivery**;
  la app externa es texto.
- **Todas las condiciones deben cumplirse** (AND). Una condición ausente no restringe.

---

## 5. Orden de resolución, prioridad y vigencias

### 5.1 Cómo se decide el valor

1. El motor toma las reglas **activas** del tenant, ordenadas por **`priority` ascendente** y, en
   empate, por **`id` ascendente** (la más antigua primero).
2. Para cada objetivo y cada línea recorre ese orden y **gana la primera regla que casa**: el
   documento está en sus `documentTypes`, la **fecha del documento** cae en su vigencia y **todas**
   sus condiciones se cumplen.
3. **Lo existente no se pisa.** Si la línea ya trae el valor (capturado a mano o puesto por
   «Relleno automático»), ese valor es `EXISTING` y la regla no lo cambia. La regla solo completa
   lo que está vacío.
4. **Sin cadenas**: un valor puesto por una regla no dispara otra. Cada objetivo se resuelve por
   separado.
5. Si ninguna regla casa y el valor está vacío, queda **`NONE`**.

### 5.2 Prioridad (con ejemplo numérico)

Supón dos reglas de `DIMENSION_1` para `POS_SALE` que casan con la misma venta:

| Regla | Prioridad | Valor |
|---|---:|---|
| `POS APP → CC Delivery` | **10** | `CC-DELIVERY` |
| `POS APP → CC Ventas` | **20** | `CC-VENTAS` |

Gana **prioridad 10** → `CC-DELIVERY`. Si las dos tuvieran prioridad **10**, gana la de **menor
`id`** (la que se creó antes). Si `POS APP → CC Delivery` está **inactiva** o su vigencia no cubre
la fecha, deja de casar y gana la de prioridad 20 → `CC-VENTAS`.

> No hay botón de «subir/bajar»: la prioridad se escribe en el modal. Use saltos amplios (10, 20,
> 30…) para poder insertar reglas sin renumerar.

### 5.3 Vigencias (con ejemplo)

Una regla con **Vigente desde** `2026-12-01` y **Vigente hasta** `2026-12-31`:

| Fecha del documento | ¿Aplica? |
|---|---|
| `2026-11-30` | No (antes). |
| `2026-12-01` | **Sí** (desde es inclusiva). |
| `2026-12-31` | **Sí** (hasta es inclusiva). |
| `2027-01-01` | No (después). |

La fecha se compara con la **fecha local del tenant** del documento (no con la fecha del servidor
ni con la hora del proceso). Deja una vigencia vacía si la regla debe aplicar siempre.

---

## 6. Ejemplos concretos

> Los códigos, ids y montos son de un ejemplo parametrizable; los **ids** (grupo, terminal,
> proveedor, proyecto) son los de tu empresa. Los ejemplos muestran la regla y el resultado que
> debe verse en el **Simulador** y en el documento.

### 6.1 POS por grupo + canal APP + terminal

**Escenario:** la empresa vende en mostrador y por app de delivery; el eje **Dimensión 1** se llama
**Centro de costo** y tiene los centros activos `CC-VENTAS`, `CC-DELIVERY` y `CC-POR-ASIGNAR`.
El grupo `3` es **Bebidas**; la terminal `5` es **T-02 Delivery**.

| Regla | Documentos | Objetivo | Condiciones | Valor | Prioridad |
|---|---|---|---|---|---:|
| `POS APP Bebidas T-02 → CC Delivery` | `POS_SALE` | `DIMENSION_1` | `itemGroupId = 3` **Y** `salesChannel = APP` **Y** `posTerminalId = 5` | `CC-DELIVERY` | 10 |
| `POS APP Bebidas → CC Ventas APP` | `POS_SALE` | `DIMENSION_1` | `itemGroupId = 3` **Y** `salesChannel = APP` | `CC-VENTAS` | 20 |
| `POS restante → CC por asignar` | `POS_SALE` | `DIMENSION_1` | *(sin condiciones: catch-all)* | `CC-POR-ASIGNAR` | 900 |

**Resultado esperado** en una venta POS con la terminal `5`, canal **APP** y un artículo del grupo
`3`: la línea queda con `dimension1 = CC-DELIVERY` (gana la regla de prioridad 10). Si se vende ese
mismo grupo desde la terminal `1` (mostrador), la regla 10 no casa (terminal distinta) y la 20
tampoco (canal `POS`); cae en la 900:
`dimension1 = CC-POR-ASIGNAR`.

> Recuerde: el canal lo pasa el **POS** (mostrador → `POS`; delivery → `APP`/`POS` según el reparto),
> no el payload público. En el **Simulador** debe escribir `salesChannel` a mano: si lo deja vacío,
> la condición de canal no casa.

### 6.2 POS: proyecto automático y proyecto como condición

**Escenario:** proyectos activos `PRY-VENTAS` (proyecto general) y `PRY-DELIVERY` (proyecto de
repartos). Eje **Dimensión 2** = **Área**, con centros `AREA-COMERCIAL` y `AREA-LOGISTICA`.

| Regla | Documentos | Objetivo | Condiciones | Valor | Prioridad |
|---|---|---|---|---|---:|
| `POS APP → Proyecto Delivery` | `POS_SALE` | `PROJECT` | `salesChannel = APP` | `PRY-DELIVERY` | 10 |
| `POS mostrador → Proyecto Ventas` | `POS_SALE` | `PROJECT` | `salesChannel = POS` | `PRY-VENTAS` | 20 |
| `Proyecto Delivery → Área Logística` | `POS_SALE`, `SALE_INVOICE` | `DIMENSION_2` | `projectId = <id de PRY-DELIVERY>` | `AREA-LOGISTICA` | 10 |

En una venta APP, **primero** se resuelve el proyecto efectivo (`PRY-DELIVERY`, por regla
`PROJECT`), y **con ese proyecto** casa la regla de `DIMENSION_2` → la línea queda
`projectCode = PRY-DELIVERY` y `dimension2 = AREA-LOGISTICA`. En una venta de mostrador el
proyecto es `PRY-VENTAS` y la regla de `DIMENSION_2` no casa (salvo que exista otra regla para
ese proyecto).

> En una **factura de venta** el `projectId` de cabecera puede venir capturado a mano; si no viene,
> se resuelve por regla `PROJECT` y ese proyecto efectivo es el que ve la condición `projectId` de
> las reglas de dimensión.

### 6.3 Compra por proveedor y categoría → centro de costo

**Escenario:** el proveedor **Distribuidora Norte** tiene `partnerId = 12`; el grupo `2` es
**Insumos**; `CC-COMPRAS` es un centro activo del eje 1 y `PRY-COMPRAS` un proyecto activo.

| Regla | Documentos | Objetivo | Condiciones | Valor | Prioridad |
|---|---|---|---|---|---:|
| `Compra Distribuidora Norte / Insumos → CC Compras` | `PURCHASE_INVOICE` | `DIMENSION_1` | `partnerId = 12` **Y** `itemGroupId = 2` | `CC-COMPRAS` | 20 |
| `Compra Insumos → CC Compras` | `PURCHASE_INVOICE` | `DIMENSION_1` | `itemGroupId = 2` | `CC-COMPRAS` | 30 |
| `Compra Distribuidora Norte → Proyecto Compras` | `PURCHASE_INVOICE` | `PROJECT` | `partnerId = 12` | `PRY-COMPRAS` | 20 |

**Resultado esperado:** la factura de compra se puede guardar como **borrador** sin dimensiones; al
**confirmar** (o al nacer confirmada, según el alta) el hook completa `dimension1 = CC-COMPRAS` en
la línea y `projectId` de cabecera, y **el asiento lleva `dimension1` en la línea de resultado
(gasto/servicio) y `projectCode`/`projectId` en todas sus líneas**. Antes de v1 la factura de compra
contabilizaba sin esas dims ni proyecto.

> **Si la compra es de un artículo inventariable** (no es gasto/servicio), la línea del asiento va a
> **INVENTARIO** (activo) y las dimensiones se sanitizan por diseño: al mayor **solo viaja el
> proyecto** (`projectCode`/`projectId` en todas las líneas). Para ver `dimension1..5` en el
> asiento de compra, la línea debe ser de **servicio o gasto** (cuenta de resultado); el E2E lo
> verifica así. La dimensión sí queda guardada en la línea de la factura y el proyecto en todas.

> La condición `itemGroupId` se evalúa por **línea**: una factura con dos grupos distintos puede
> quedar con `CC-COMPRAS` en una línea y vacía en la otra; si `DIMENSION_1` es obligatoria, la
> confirmación se rechaza indicando la línea que falta.

### 6.4 Factura de venta manual con proyecto como condición

**Escenario:** el cliente tiene `partnerId = 8`; se quiere que sus facturas queden en el proyecto
`PRY-VENTAS` y que la **Dimensión 2** sea `AREA-COMERCIAL` solo cuando el proyecto sea
`PRY-VENTAS` (y `AREA-LOGISTICA` cuando sea `PRY-DELIVERY`).

| Regla | Documentos | Objetivo | Condiciones | Valor | Prioridad |
|---|---|---|---|---|---:|
| `Cliente 8 → Proyecto Ventas` | `SALE_INVOICE` | `PROJECT` | `partnerId = 8` | `PRY-VENTAS` | 10 |
| `Proyecto Ventas → Área Comercial` | `SALE_INVOICE` | `DIMENSION_2` | `projectId = <id de PRY-VENTAS>` | `AREA-COMERCIAL` | 10 |
| `Proyecto Delivery → Área Logística` | `SALE_INVOICE` | `DIMENSION_2` | `projectId = <id de PRY-DELIVERY>` | `AREA-LOGISTICA` | 10 |

**Resultado esperado** al confirmar una factura del cliente 8 sin proyecto ni dimensión 2: la
cabecera queda con `projectId = PRY-VENTAS`; las líneas con `projectCode = PRY-VENTAS` y
`dimension2 = AREA-COMERCIAL`; el asiento de venta conserva sus dims de resultado y el proyecto en
todas las líneas.

### 6.5 Fallback: regla *catch-all* o centro «por asignar»

Si activa la obligatoriedad de `DIMENSION_1` en `POS_SALE`, cualquier venta que no case con una
regla específica quedaría rechazada. Para evitarlo hay dos caminos:

1. **Regla catch-all**: una regla `POS_SALE` → `DIMENSION_1` **sin condiciones** (o con las
   condiciones mínimas que cubran la empresa) con valor `CC-POR-ASIGNAR` y prioridad alta (p. ej.
   900). Al no tener condiciones, casa con todas las ventas que no hayan ganado una regla anterior.
   El contador revisará después esas ventas y las recategorizará si hace falta.
2. **Centro «por asignar»** como valor de la regla específica cuando un caso no se puede resolver
   mejor (p. ej. una terminal nueva). Es la misma idea: un valor válido y reconocible en los
   informes.

El simulador muestra **`RULE`** con el nombre de la regla cuando el valor vino del fallback; no lo
distingue de una regla específica salvo por el nombre/valor.

> Un fallback **no** es una regla que apunta a un centro o proyecto **inactivo/inexistente**: eso
> responde **400** nombrando la regla y el valor (§12). Corrija la regla o reactive el maestro.

---

## 7. Obligatoriedad

### 7.1 La matriz (paso a paso)

1. Ve a **Automatización → Obligatoriedad**. La sección se titula **Obligatoriedad por tipo de
   documento** y explica: «Marque los objetivos que deben quedar con valor al crear el documento.
   Si un objetivo obligatorio queda vacío, el alta se rechaza con un mensaje que indica el objetivo
   y las líneas.».
2. Verás una matriz: filas = **tipo de documento** (`Venta POS`, `Factura de venta`, `Factura de
   compra`); columnas = **Proyecto** + las dimensiones **habilitadas** (una dimensión deshabilitada
   no aparece: su política queda ignorada). Cada casilla tiene por nombre accesible `Exigir
   <objetivo> en <documento>`.
3. Marca la casilla del cruce que quieras exigir (p. ej. `Venta POS` × `Dimensión 1`).
   Desmarcar = no obligatorio (valor por defecto).
4. Pulsa **Guardar obligatoriedad** (permiso `dimensions:edit`). Mientras haya cambios sin guardar
   se lee `Hay cambios sin guardar.` (si no, `Sin cambios pendientes.`). Se persiste con
   `PUT /policies` (la pantalla envía la matriz completa de las combinaciones visibles) y se
   audita cada alta/cambio (`DIMENSION_POLICY`). Aviso de éxito: `Obligatoriedad guardada`.

> Si deshabilita un eje, sus reglas/políticas no se aplican aunque existan; al volver a
> habilitarlo reaparecen.

### 7.2 Qué pasa si falta un obligatorio

- **POS**: la venta **no se crea**; el POS muestra el mensaje del backend y no queda factura, stock,
  caja ni asiento.
- **Factura de venta**: la **confirmación** se rechaza; el documento no se confirma ni genera
  asiento.
- **Factura de compra**: la **confirmación** se rechaza (el borrador puede existir sin dims); no
  queda asiento.
- **Simulador**: no lanza error; devuelve `valid: false` y la lista `missing` con el objetivo y la
  línea que falta (`lineIndex: null` para Proyecto).

**Mensajes (400) del backend** — literales exactos:

- Dimensión (varias líneas): `El documento requiere «Dimensión 1 — Centro de costo» (líneas 1, 2). Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.`
- Dimensión (una línea): `El documento requiere «Dimensión 1 — Centro de costo» (línea 2). Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.`
- Proyecto: `El documento requiere «Proyecto». Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.`

El nombre del eje es el **nombre visible** de la configuración (`Dimensión 1 — Centro de costo`);
si el eje no tiene nombre de configuración se muestra solo `Dimensión 1`. Si faltan varios
objetivos, los mensajes se concatenan separados por un espacio (primero `Proyecto`, luego las
dimensiones en orden). Los números de línea son **1-based** (la primera línea es `1`). El mensaje
no crea el valor: hay que configurar una regla que lo cubra o capturarlo en el documento (en este
caso, una regla catch-all o un centro «por asignar»).

### 7.3 Ejemplo numérico

Política: `POS_SALE` × `DIMENSION_1` = **obligatoria**. La caja vende 2 líneas: una del grupo 3
(casa con `POS APP Bebidas T-02 → CC Delivery`) y otra de un grupo sin regla ni catch-all.

- Simulador: línea 0 → `dimension1: CC-DELIVERY`, `sources.dimension1: RULE`; línea 1 →
  `dimension1: null`, `sources.dimension1: NONE`; `missing: [{ target: "DIMENSION_1",
  targetLabel: "Dimensión 1", lineIndex: 1 }]`; `valid: false`.
- Al intentar la venta real: **400** `El documento requiere «Dimensión 1 — Centro de costo» (línea 2). Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.`
  No se crea la factura (ni stock, caja o asiento).

Con la regla catch-all de §6.5, la línea 1 recibe `CC-POR-ASIGNAR` (`RULE`) y la venta pasa.

---

## 8. El Simulador

### 8.1 Cómo se usa

1. **Automatización → Simulador**. La sección se titula **Simulador de reglas** y avisa: «Evalúa
   las reglas activas y guardadas con los datos que indique. No guarda ni modifica documentos.».
2. Bloque **Documento**: elige **Tipo de documento** (`Venta POS`, `Factura de venta`, `Factura de
   compra`) y, si quieres, **Fecha** (`Opcional; vacía = hoy del tenant.`).
3. Bloque **Cabecera** (todos opcionales): **Sucursal**, **Almacén**, **Socio de negocio**,
   **Terminal POS**, **Canal de venta**, **App externa**, **Proyecto**. En los selectores,
   `— Ninguno —` equivale a vacío.
4. Bloque **Líneas**: la vista arranca con una línea y puedes agregar más con **Agregar línea**
   (cada una se rotula `Línea N` y se quita con el botón de basura). Por línea eliges **Ítem** y
   los campos de contexto/valores: **Almacén**, **Sucursal**, **Socio de negocio**, **Terminal
   POS**, **Canal de venta**, **App externa**, **Proyecto (código)** y las dimensiones
   (`Dimensión N — nombre`, placeholder `Código o vacío`). La pantalla **no pide `itemGroupId`**:
   si eliges un **Ítem**, el servidor **deriva su grupo** (`Item.groupId`); el API admite
   `itemGroupId` explícito si lo necesitas (p. ej. para probar un grupo sin ítem).
5. Si no quieres líneas, quítalas todas: se lee `Sin líneas: se simulará solo la cabecera.`.
6. Pulsa **Simular** (`El simulador no escribe documentos ni reglas.`). No se escribe nada.

El bloque **Resultado** muestra **Documento**, **Fecha** y **Proyecto** (valor, insignia de fuente,
`Regla: <nombre>` si la puso una regla, y la marca `Obligatorio` si su política está activa).
Debajo hay un banner: **`Simulación válida: no faltan objetivos obligatorios.`** o
**`Simulación inválida: faltan objetivos obligatorios.`** con la lista de faltantes en 1-based
(`Dimensión 1 — Centro de costo (línea 2)`). La leyenda es: `Fuente: EXISTING = valor existente en
el documento; RULE = asignado por una regla; NONE = sin valor.`.

La tabla de resultado tiene las columnas **Línea** (número 1-based), **Proyecto** y **Dimensión N
— nombre**; cada celda trae el valor (o `—` si está vacío), la insignia de fuente y, si aplica,
`Regla: <nombre>`. Si la simulación no tiene líneas: `La simulación no tiene líneas: solo se
evaluó la cabecera.`. Un error del backend se muestra como `No se pudo simular: <mensaje>`.

### 8.2 Qué significa cada fuente

| Fuente | Significado | Qué hace el motor |
|---|---|---|
| **`EXISTING`** | El valor **ya venía** en el cuerpo de la simulación (o en la línea del documento real). | Lo respeta; ninguna regla lo pisa. |
| **`RULE`** | Lo puso una **regla** que casó. | En `rules` verás `{ id, name }` de la regla que ganó (el proyecto se informa en `project.ruleId`/`project.ruleName`, no en `rules`). |
| **`NONE`** | No venía y **ninguna** regla que casó lo cubre. | Queda vacío; si el objetivo es obligatorio, aparece en `missing`. |

- Los campos de la **cabecera** (`warehouseId`, `branchId`, `partnerId`, `posTerminalId`,
  `salesChannel`, `externalApp`, `projectId`) los **hereda la línea** si no los trae.
- `salesChannel` **no se inventa**: si lo dejas vacío, el simulador lo toma como `null` y las
  reglas con condición de canal no casan. En el POS real el canal llega del contexto (`POS` o
  `APP`).
- El **proyecto efectivo** es el `projectId` de cabecera o el resuelto por una regla `PROJECT`;
  las reglas de dimensión con condición `projectId` usan ese proyecto efectivo.
- El simulador evalúa las reglas **activas y guardadas**; **no** evalúa «Relleno automático» (§10)
  ni el borrador que tengas abierto en el modal.
- Puede probar `lines: []`: sirve para comprobar solo el proyecto y la obligatoriedad del
  proyecto.

### 8.3 Ejemplo de lectura

Con las reglas de §6.1 y §6.2, simule:

- **Documento:** `POS_SALE`; **fecha:** `2026-12-19`.
- **Cabecera:** `branchId = 1`, `warehouseId = 1`, `partnerId = 8`, `posTerminalId = 5`,
  `salesChannel = APP`, `externalApp = "PedidosYa"`, `projectId = null`.
- **Línea 1:** `itemId = 132`, `itemGroupId = 3`, `warehouseId = 1`; resto vacío.

La respuesta (resumida) tendrá esta forma:

```json
{
  "documentType": "POS_SALE",
  "date": "2026-12-19",
  "project": {
    "projectId": 3, "projectCode": "PRY-DELIVERY",
    "source": "RULE", "ruleId": 12, "ruleName": "POS APP → Proyecto Delivery",
    "required": false, "missing": false
  },
  "lines": [{
    "index": 0,
    "projectCode": "PRY-DELIVERY",
    "dimension1": "CC-DELIVERY",
    "dimension2": null, "dimension3": null, "dimension4": null, "dimension5": null,
    "sources": {
      "projectCode": "RULE", "dimension1": "RULE",
      "dimension2": "NONE", "dimension3": "NONE",
      "dimension4": "NONE", "dimension5": "NONE"
    },
    "rules": {
      "dimension1": { "id": 3, "name": "POS APP Bebidas T-02 → CC Delivery" }
    }
  }],
  "missing": [],
  "valid": true
}
```

Si además marca la **Dimensión 2** como obligatoria en `POS_SALE` y ninguna regla la cubre:

```json
{
  "missing": [{ "target": "DIMENSION_2", "targetLabel": "Dimensión 2", "lineIndex": 0 }],
  "valid": false
}
```

Si la línea ya traía `dimension1 = "CC-VENTAS"` en el cuerpo, la fuente sería **`EXISTING`** y el
valor quedaría `CC-VENTAS` (la regla no lo pisa), aunque la regla de prioridad 10 casara.

---

## 9. Qué documentos automatiza v1 y qué hereda cada uno

### 9.1 POS (`POS_SALE`)

- **Venta estándar** (`POST /pos`): el cajero **no elige** proyecto ni dimensiones. El motor
  resuelve al crear la factura; aplica `projectCode`/`dimension1..5` a las líneas y `projectId` a
  la cabecera; el asiento lleva el proyecto en todas las líneas y las dims en las cuentas de
  resultado. Incluye regalos, línea de envío de delivery y ventas en **divisa** (factura en moneda
  extranjera).
- **Canal y terminal**: en mostrador, `salesChannel = POS`; en un reparto de delivery, el canal del
  reparto (`APP` si es app externa, `POS` si es propio) y `externalApp` llegan al motor. La
  **terminal** sale de la sesión de caja (`posTerminalId`). El canal **no** se lee del payload
  público: `CreatePosOrderDto` no declara `salesChannel`/`externalApp`, así que si se envían en el
  cuerpo **se ignoran** y la venta se resuelve como mostrador (`POS`); solo lo pasa el contexto
  interno (`pos-delivery.service`).
- **Offline / contingencia**: la venta se vende sin dimensiones y se resuelve al **sincronizar**,
  cuando el backend emite la factura POS; la fecha que cuenta es la del documento en ese momento
  (limitación declarada).
- **POS no pide dimensiones al cajero**: no hay campos nuevos en el checkout. Si un objetivo es
  obligatorio y ninguna regla lo cubre, la venta se rechaza con el mensaje de §7.2.

### 9.2 Factura de venta (`SALE_INVOICE`)

- Se resuelve al **confirmar** (hook en `_executeConfirmLogic`), antes de las validaciones de stock
  y del asiento. Cubre las **7 altas** que confirman (`createFromQuotation`, `createFromOrder`,
  `createFromDelivery`, `createManual`, `createFromMultiDelivery` rama reserva,
  `createFromMultiQuotation` y `createFromMultiOrder`) más `_autoConfirmReserve`; `confirm` público
  sigue no-op.
- **Excepción declarada:** `createFromMultiDelivery` con `isReserve = 'N'` no confirma y no pasa
  por el hook (no se autodimensiona).
- Lo capturado a mano se respeta (`EXISTING`); la regla solo completa lo vacío.
- Las líneas y el `projectId` de cabecera quedan persistidos y el asiento usa las líneas
  enriquecidas.

### 9.3 Factura de compra (`PURCHASE_INVOICE`)

- Se resuelve al **confirmar** (incluidas las altas que nacen confirmadas). El **borrador** no se
  autodimensiona hasta confirmar (limitación declarada).
- `partnerId` de la cabecera es el **proveedor**; la condición de grupo es por línea.
- Al confirmar se actualizan líneas y `projectId`, y el asiento **lleva `dimension1..5` en las
  líneas de resultado (servicio/gasto) y `projectCode`/`projectId` en todas**. En una compra de
  **artículo inventariable** la línea va a **INVENTARIO** (activo) y las dimensiones se sanitizan:
  al asiento solo viaja el **proyecto**; la dimensión sí queda en la línea de la factura. Antes de
  v1 la compra no llevaba ni dims ni proyecto al mayor.
- **Editar precio/costo en el borrador (T1204):** la FCP/FRC en `DRAFT` admite editar precio,
  cantidad, descuento e indicador; el `PATCH` recalcula `cost`/`totalCost` y el `totalCost` de
  cabecera. En una FRC desde recepción el costo unitario se conserva (el de la recepción) y la
  diferencia va a `PRICE_VARIANCE`. Las reglas de automatización siguen sin reevaluarse en `update`.

### 9.4 Nota de crédito de venta (herencia factura → NC)

- La NC creada **desde una factura** (`POST /sales-credit-notes/from-invoice/:id`, incluida la NC
  parcial del POS) **hereda** de la línea origen: `projectCode`, `dimension1..5` (y
  `distributionRuleId`), además del `projectId` de cabecera que ya se copiaba. Si la línea del DTO
  de la NC trae un valor, **prevalece** sobre el de la línea origen.
- El **asiento de la NC** mapea `projectCode` y `dimension1..5` (antes solo mapeaba
  `distributionRuleId`), así que una NC de una factura/POS autodimensionada conserva el eje; el
  `projectId` de cabecera de la NC viaja al motor y se hereda a **todas** las líneas del asiento.
- Si la factura origen es anterior a v1 y no tenía dims, la NC tampoco las tendrá.

### 9.5 Edición (`update`)

- `sale-invoices.update` actualiza `dimension3`, `dimension4`, `dimension5` y
  `distributionRuleId` (antes solo `projectCode`/`dimension1`/`dimension2`), y `projectId` de
  cabecera si viene en el payload.
- `purchase-invoices.update` actualiza `projectId` de cabecera si viene en el DTO.
- Las reglas **no** se reevalúan en un `update`: si cambia el proveedor o el grupo de una línea ya
  guardada, el valor no se recalcula solo. Para cambiar una dimensión, edítela a mano.

### 9.6 Recepción y Precio de Entrega — herencia (T1204, 2026-12-20; no son reglas)

Estos dos documentos **no** están en el catálogo v1 (`POS_SALE`, `SALE_INVOICE`, `PURCHASE_INVOICE`):
no se autodimensionan por reglas. Lo que cambió con la Fase 1 de importación es que **el proyecto y
las dimensiones que ya traen viajan al asiento**:

- **Recepción** (`PURCHASE_RECEIPT`): el asiento lleva el **proyecto de cabecera** en **todas** las
  líneas (el motor lo hereda y resuelve el código con `Project.code`) y el `projectCode` /
  `dimension1..5` de la **línea de recepción**. Las dimensiones se sanean en inventario, GRIR y
  ALLOCATION (activo/pasivo): solo sobreviven en cuentas de resultado. **Antes** el asiento de la
  recepción salía sin proyecto ni dimensiones. La recepción manual desde FRC hereda el `projectId`
  de la FRC si el payload no lo trae; la origen OC ya lo traía en la cabecera.
- **Precio de Entrega** (`LANDED_COST`): lleva el **proyecto en todas las líneas** (hereda el
  `projectId` de cabecera y resuelve su `projectCode` del maestro `Project.code`; un proyecto ajeno
  responde 400). El **crédito a la cuenta de gasto** usa el `projectCode` y las `dimension1..5` del
  **gasto trazado** a una línea de factura (`PurchaseInvoiceItem`), heredadas al guardar el gasto si
  el payload no las trae (las capturadas mandan); el **Dr a COGS** lleva las dimensiones de la
  **línea de recepción** (`PurchaseReceiptItem`, la primera del grupo); el **Dr a INVENTORY**
  conserva el proyecto y **no** lleva dimensiones (se sanean en activo).
- **Cómo se capturan:** en la OC/FRC/recepción/factura de gasto a mano o por **Automatización** de
  `PURCHASE_INVOICE` (para la factura de gasto) y `SALE_INVOICE`/`POS_SALE` (no aplica); en el gasto
  del PDE, por herencia de la línea trazada o capturadas en la línea del gasto. Si desea que la
  factura de gasto traiga la dimensión, use una regla de `PURCHASE_INVOICE` (v1) o captúrela en la
  línea; el PDE la hereda.
- **Antes (medido):** la FCP de flete con `dimension1=CC-AUD` debitaba 200 a Fletes con CC-AUD, y el
  PDE acreditaba esos 200 con `dim1=null` y `project=null`: el centro de costo no neteaba. El
  ejemplo del E2E (T1204) fija ahora: crédito al gasto con `CC-AUD`, Dr COGS con `CC-REC`, Dr
  inventario sin dims y con proyecto; proyecto y código en las tres líneas.
- **T1205 (2026-12-20) — auto-carga y reclasificación.** El PDE auto-carga los gastos del Proyecto
  (= código de importación) desde facturas contabilizadas; el proyecto y las dimensiones del **gasto
  trazado** siguen llegando al crédito de la cuenta de gasto por herencia (la auto-carga no cambia
  las reglas). Al **anular** un PDE con stock vendido (D8), el asiento de reclasificación
  Inventario↔COGS lleva las dimensiones de la **línea de recepción solo en la pata de COGS** y el
  proyecto en ambas; inventario sigue sin dimensiones (cuenta de balance). No hay reglas nuevas ni
  objetivos nuevos.

---

## 10. Convivencia con «Relleno automático» (`FieldAutomation`)

Son dos motores distintos y **no compiten**:

| | **Relleno automático** | **Dimensiones automáticas** |
|---|---|---|
| Dónde se configura | Configuración → **Relleno automático** | Configuración de Dimensiones → **Automatización** |
| Cuándo actúa | Al seleccionar/cambiar un campo o al guardar | Al **crear/confirmar** el documento |
| Qué hace | Escribe un campo con un valor traído de un maestro | Completa proyecto/dimensiones con una regla por **condiciones + prioridad** |
| Si el campo ya tiene valor | Según su política (no pisa / sobrescribe / limpia) | **No pisa nunca** (lo existente es `EXISTING`) |

**Orden de actuación:** primero corre el «Relleno automático» (en pantalla, al seleccionar campos, y
en el guardado por API); después, al crear/confirmar, corre el motor de dimensiones. Si el relleno
ya puso un valor en la dimensión o el proyecto, ese valor **prevalece** y la regla de dimensiones
no lo cambia.

**Consecuencia para el simulador:** el **Simulador de dimensiones no evalúa reglas de
`FieldAutomation`**. Puede mostrar `NONE` o `RULE` donde, en un documento real, el relleno habría
puesto antes un valor `EXISTING`. Para predecir el resultado real, tenga en cuenta las reglas de
«Relleno automático» activas o pruébelo en un documento de prueba. No se modifican
`field-automations` ni `field-registry`.

---

## 11. Auditoría

- Cada alta, cambio o borrado de una **regla** deja un `AuditLog` con `entityType`
  **`DIMENSION_RULE`** (el `entityId` es el id de la regla): `CREATE` (retrato completo en
  `after`), `UPDATE` (diff `before`/`after`/`fields`) y `DELETE` (fila directa con
  `action: 'DELETE'`, `before` = retrato de la regla borrada y `after: null`).
- Cada alta o cambio de una **política** de obligatoriedad deja un `AuditLog` con `entityType`
  **`DIMENSION_POLICY`** (id de la fila de política): el alta guarda `{ documentType, target,
  required }`; el cambio guarda **solo el campo cambiado** (`fields: ['required']`, con `before` y
  `after` de `required`). Un guardado sin cambios no deja fila de auditoría.
- Se consultan en **Administración → Acceso → Logs de auditoría** (filtre por entidad) o en
  **Finanzas → Logs de auditoría** según su rol; la columna **Cambios** y **Ver detalle** muestran
  el antes/después.
- La auditoría de parametrización **no es un asiento** ni toca la caja, el stock o los libros.

---

## 12. Errores típicos y qué hacer

Los literales exactos de validación y de mensajes del backend se listan en el
[plan §4](../plans/plan-dimensiones-automaticas.md#4-api) y en esta tabla; ante una diferencia,
**manda el mensaje del backend**.

| Síntoma / mensaje | Causa probable | Solución |
|---|---|---|
| `La regla «X» apunta al proyecto «PRY-Y», que ya no está activo; corríjala en Configuración de Dimensiones → Automatización.` | Una regla ganadora de `PROJECT` apunta a un proyecto desactivado o borrado. | Reactive el proyecto o edite la regla y elija uno activo. |
| `La regla «X» apunta al centro de costo «CC-Y» de «Dimensión 1», que ya no está activo; corríjala en Configuración de Dimensiones → Automatización.` | Una regla ganadora de `DIMENSION_n` apunta a un centro inactivo/borrado (el eje tiene maestro activo). | Reactive el centro o edite la regla y elija un código activo. |
| `El documento requiere «Dimensión 1 — Centro de costo» (líneas 1, 2). Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.` | La política exige la dimensión y ninguna regla la cubre en esas líneas. | Cree una regla que case (o una catch-all / centro «por asignar»), o apague la política. |
| `El documento requiere «Proyecto». Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.` | Proyecto obligatorio sin `projectId` de cabecera ni regla `PROJECT`. | Cree una regla `PROJECT`, capture el proyecto o desmarque la política. |
| `La dimensión 2 no está habilitada. Habilítela en Configuración de Dimensiones antes de crear reglas para ese objetivo.` | Se intentó crear/editar una regla de un eje deshabilitado. | Habilite el eje en la pestaña **Dimensiones** y guarde la configuración. |
| `El centro de costo «CC-X» no existe o no está activo en «Dimensión 1».` / `El proyecto «PRY-X» no existe o no está activo.` | El valor no está en el maestro activo (o el proyecto no está `ACTIVE`). | Elija un código del maestro o cree/reactive el centro/proyecto. |
| `Ya existe una regla con el nombre «X».` | El nombre debe ser único por empresa. | Use otro nombre o edite la regla existente. |
| `La prioridad debe ser un entero entre 0 y 9999.` | Prioridad no entera o fuera de rango. | Escriba un entero 0..9999 (menor gana). |
| `La fecha de inicio de vigencia no puede ser posterior a la fecha de fin de vigencia.` / `La fecha de inicio de vigencia «2026-13-01» no es un día válido; se espera AAAA-MM-DD.` | Vigencia invertida o fecha inválida. | Use `AAAA-MM-DD` y desde ≤ hasta. |
| `La condición «Canal de venta» debe ser «POS» o «APP».` / `La condición «App externa» debe ser un texto de 1 a 60 caracteres.` | Valor de condición inválido. | Elija el canal del catálogo o escriba una app de 1..60. |
| `La regla de proyecto no admite la condición «Ítem».` (o «Grupo / categoría del ítem» / «Proyecto») | Se usó una condición prohibida para `PROJECT`. | Use solo condiciones de cabecera/socio/sucursal/almacén; o cambie el objetivo. |
| `La condición «Terminal POS» solo aplica a Venta POS; la regla incluye Factura de venta.` | La regla mezcla `POS_SALE` con otro documento y usa una condición de POS. | Sepárela en dos reglas o quite esas condiciones. |
| `El tipo de documento «X» no existe en el catálogo.` / `El objetivo «X» no existe en el catálogo.` | `documentType` o `target` fuera del catálogo v1. | Use `POS_SALE`, `SALE_INVOICE`, `PURCHASE_INVOICE` y `PROJECT` / `DIMENSION_1..5`. El resto queda para v1.1. |
| `Regla de automatización no encontrada.` (404) | El id no existe o es de otro tenant. | Recargue la lista y use una regla de su empresa. |
| `La dimensión N no está habilitada; no se puede configurar su obligatoriedad.` | Se envió una política de un eje deshabilitado. | Habilite el eje o quite esa fila de la matriz. |
| La regla no se aplica al documento | Está **inactiva**, la fecha del documento está fuera de la **vigencia**, no coincide alguna condición (AND) o el valor ya venía capturado/rellenado (`EXISTING`). | Revise estado, vigencias, condiciones y si el documento ya traía el valor. |
| El simulador muestra `NONE` pero el documento sí trae valor | El valor lo puso «Relleno automático» (el simulador no lo evalúa) o ya venía en el documento. | Considere el relleno activo; pruébelo en un documento de prueba. |
| La venta POS se rechaza con un mensaje de obligatoriedad | Hay una política `POS_SALE` obligatoria sin regla que la cubra. | Cree la regla o catch-all, o desmarque la política. |
| Al sincronizar una venta offline, la venta no se emite | La obligatoriedad no se cumple (o una regla apunta a un valor inactivo) al sincronizar: el resultado es `ERROR` con el mensaje del motor y la venta queda **pendiente** (`lastError`) para reintentar. | Corrija la regla/obligatoriedad y vuelva a sincronizar; o descarte la venta con supervisor. No es un `CONFLICT` de precio/stock. |
| Un borrador de compra no tiene dimensiones | Es lo esperado: la compra se autodimensiona al **confirmar**. | Confirme la factura y verifique en el asiento. |
| La NC no tiene dimensiones | La factura origen es anterior a v1 o no tenía dims; o la NC no se creó desde la factura. | Use **Copiar a → Nota de Crédito** desde una factura autodimensionada. |
| Error de permiso al guardar | Falta `dimensions:create` (alta) o `dimensions:edit` (edición/borrado/políticas). | Pida el permiso al administrador. |
| El borrador del modal no afecta al simulador | El simulador usa las reglas **guardadas y activas**, no el borrador. | Guarde la regla y vuelva a simular. |

**Otros literales de validación** (400; el servicio es la fuente de verdad): nombre vacío o largo
`El nombre de la regla es obligatorio.` / `El nombre de la regla no puede superar 120 caracteres.`;
descripción larga `La descripción no puede superar 300 caracteres.`; valor vacío o largo
`El valor de la regla es obligatorio.` / `El valor de la regla no puede superar 60 caracteres.`;
sin documentos `La regla debe indicar al menos un tipo de documento.`; documento repetido
`El tipo de documento «Venta POS» está repetido en la regla.`; condición numérica inválida
`La condición «Ítem» debe ser un entero mayor que 0.`; condición desconocida
`La condición «foo» no existe en el catálogo.`; condiciones no objeto
`Las condiciones de la regla deben ser un objeto JSON.`. El DTO de la API también valida forma y
tipos (p. ej. `validFrom debe tener la forma AAAA-MM-DD`, `date debe tener la forma AAAA-MM-DD`).
La lista completa está en el [plan §4](../plans/plan-dimensiones-automaticas.md#4-api).

---

## 13. Límites declarados de v1 y buenas prácticas

### 13.1 Límites

- **Documentos**: solo `POS_SALE`, `SALE_INVOICE` y `PURCHASE_INVOICE`. Pedidos, cotizaciones,
  entregas, recepciones, devoluciones, NC de compra, stock, producción, pagos, activos fijos,
  landed costs, guías, ensamblaje, facturas de reserva y consolidada de ventas menores quedan para
  **v1.1**. **Matiz T1204 (2026-12-20):** la **recepción** y el **Precio de Entrega** no tienen
  reglas propias, pero **sí heredan** proyecto/dims de la OC/FRC/recepción y del gasto trazado y los
  llevan al asiento (§9.6); las reglas de automatización no los llenan por sí solas.
  **Matiz T1205 (2026-12-20):** la auto-carga de gastos del proyecto del PDE y el asiento de
  reclasificación de su anulación (D8) siguen la misma herencia; no agregan reglas ni objetivos.
- **Sin reparto automático** (no asigna una `DistributionRule`) ni **derivación entre ejes**
  (proyecto → dimensión, o dimensión → dimensión): cada objetivo se resuelve con sus reglas.
- **Sin backfill histórico**: una regla nueva no rellena documentos ya emitidos.
- **Sin `ruleId` por línea**: el rastro es la auditoría de cambios y el simulador; no se guarda en
  la línea qué regla la llenó.
- **Sin automatización en `update` ni en borradores**: la compra resuelve al confirmar; editar un
  documento no reevalúa reglas.
- **POS offline**: resuelve al **sincronizar** (fecha y contexto de ese momento). Si falla la
  obligatoriedad o una regla apunta a un valor inactivo, la sincronización devuelve `ERROR` con el
  mensaje del motor y la venta queda **pendiente** (`lastError`) para reintentar; no es un
  `CONFLICT` de precio/stock.
- **Excepción ventas**: `createFromMultiDelivery` con `isReserve='N'` no confirma y no pasa por el
  hook.
- **Topes de carga**: `GET /rules` devuelve hasta **500** reglas; el resolvedor carga hasta
  **2 000** reglas activas (las de menor prioridad por encima de ese tope no se evalúan: depure
  reglas inactivas); la matriz admite hasta **100** filas y la simulación hasta **50** líneas.
  Los maestros que lee el resolvedor (proyectos y centros de costo) se acotan a **5 000** filas.
- **Obligatoriedad**: no crea valores; si no hay regla o captura que cubra, el documento se
  rechaza. El fallback es parametrización (catch-all o centro «por asignar»).
- **Maestro**: si el eje tiene centros activos, el valor debe ser un código activo; si no hay
  maestro activo, se admite texto libre. Proyecto siempre exige un `Project` activo.
- **Contabilidad**: las dimensiones siguen aplicándose **solo a cuentas de resultado**; el
  proyecto va en **todas** las líneas. En una compra de **artículo inventariable** la línea va a
  **INVENTARIO** (activo) y las dimensiones se sanitizan: al asiento solo viaja el proyecto; las
  `dimension1..5` se ven en compras de **servicio/gasto**. No cambia IVA/IT, libros ni caja.

### 13.2 Buenas prácticas

1. **Empiece por el Simulador** con casos reales (una venta de mostrador, una APP, una compra) antes
   de activar la obligatoriedad.
2. **Active la obligatoriedad de a un objetivo por vez**, empezando por `POS_SALE` × `DIMENSION_1`;
   observe el simulador y los documentos; después sume más.
3. **Deje siempre un fallback**: una catch-all al centro «por asignar» (prioridad alta, p. ej. 900)
   evita que una terminal o un grupo nuevos bloqueen la operación.
4. **Use saltos de prioridad amplios** (10, 20, 30…) y nombres que digan el criterio
   (`POS APP Bebidas T-02 → CC Delivery`).
5. **Condiciones al mínimo necesario**: una regla con demasiadas condiciones deja casos sin cubrir;
   el catch-all recoge lo demás.
6. **Vigencias para campañas o cambios de centro**: ponga `desde`/`hasta` y una regla de reemplazo
   con prioridad mayor para el período siguiente.
7. **No duplique lo que ya hace «Relleno automático»**: si el relleno ya escribe la dimensión, la
   regla de dimensiones no la pisará; use un motor u otro para cada caso.
8. **Revise la auditoría** (`DIMENSION_RULE` / `DIMENSION_POLICY`) tras cambios de parametrización.
9. **Después de cambiar un maestro** (centro/proyecto inactivo), revise las reglas que lo usan: un
   documento que case con ellas fallará con 400 hasta corregirlas.
10. **Documente en la descripción de la regla** el motivo o el acuerdo contable; la descripción se
    ve en la lista y en la auditoría.

---

## 14. Referencia rápida de API

Prefijo **`/dimensions/automation`** (sin `/api`: no hay prefijo global en `main.ts`; Swagger sí se
monta en `/api`). El frontend usa `${environment.apiUrl}/dimensions/automation/...`; el arnés E2E
añade `setGlobalPrefix('api')`, por eso allí las rutas se ven como `/api/dimensions/automation/...`.

| Método y ruta | Permiso | Uso |
|---|---|---|
| `GET /catalog` | `dimensions:view` | Documentos, objetivos (con `enabled`/`name`) y campos de condición. |
| `GET /rules` | `dimensions:view` | Reglas ordenadas `priority asc, id asc`; filtros `?documentType=&target=`. |
| `POST /rules` | `dimensions:create` | Crear regla. |
| `PUT /rules/:id` | `dimensions:edit` | Editar regla (`404` si no es del tenant). |
| `DELETE /rules/:id` | `dimensions:edit` | Eliminar regla → `{ "id": n, "deleted": true }`. |
| `GET /policies` | `dimensions:view` | Matriz efectiva `policies[]`. |
| `PUT /policies` | `dimensions:edit` | Guardar obligatoriedad (parcial; upsert); devuelve la matriz. |
| `POST /simulate` | `dimensions:view` | Simular sin escribir (lectura). |

Cuerpos, respuestas y validaciones completas: [plan §4](../plans/plan-dimensiones-automaticas.md#4-api).
