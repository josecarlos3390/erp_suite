# 02 — Centro de configuración

**Objetivo:** dejar la empresa lista para operar. Este capítulo sigue el mismo orden que propone el **Centro de configuración** del sistema: primero la empresa y su estructura (sucursales/almacenes), después los catálogos que usan todos los documentos (monedas, impuestos, unidades, series) y por último las condiciones comerciales y bancarias.

**Requisitos:** usuario con rol **Administrador**. En UAT2 el usuario `admin` tiene acceso total.

**Permisos que se usan en este capítulo:** `settings`, `company-profile`, `branches`, `warehouses`, `currencies`, `exchange-rates`, `fiscal-years`, `document-series`, `uoms`, `uom-groups`, `uom-conversions`, `brands`, `price-lists`, `payment-terms`, `banks` (con sus acciones `:view`, `:create`, `:update`).

> **Antes de empezar:** si el sistema lo recibe con el aviso de **tasa de cambio requerida**, resuelva primero el apartado 5 (monedas y tasas). Sin la tasa del día no se puede operar.

---

## 1. Centro de configuración: checklist de puesta en marcha

**Ruta:** `Administración → Configuración → Centro de configuración` (URL `/setup`).

Es la pantalla que guía la puesta en marcha. Muestra un **resumen** con cuatro contadores —**OK**, **Revisar**, **Falta** y **No aplica**— y un listado de pasos agrupados. Cada paso indica su estado y muestra el dato detectado por el sistema (por ejemplo «2 sucursal(es) activa(s)», «Plan generado: 319 cuentas y 83 mapeos»).

![Centro de configuración: resumen y documentos que usará](img/14-centro-configuracion.png)

![Checklist: bloque Empresa y Contabilidad](img/15-checklist-empresa.png)

### 1.1 «Documentos que usaré»

Antes de crear series, declare qué tipos de documento va a usar. El sistema solo exigirá serie para esos tipos:

1. Marque los tipos en las familias **Ventas**, **Compras**, **Inventario** y **Logística / Producción**. Puede usar **Todo** / **Nada** por familia o **Todos** / **Ninguno** arriba.
2. Pulse **Guardar selección**.
3. El checklist se vuelve a calcular y exige las series de los tipos tildados.

### 1.2 Botones de la cabecera

- **Generar maestros base:** crea de una sola vez monedas, indicadores de impuesto, unidades de medida, condiciones de pago, grupo y lista por defecto, y la **sucursal con su almacén**. Se usa **solo en una empresa nueva**; en una empresa ya configurada no hace falta y no debe pulsarse a la ligera.
- **Actualizar:** vuelve a calcular el checklist (útil después de cargar datos en otra pestaña).
- **Siguiente paso:** cuando hay pendientes, el botón lleva directamente a la pantalla que los resuelve.
- **Descargar plantilla:** en los pasos que lo ofrecen, descarga la plantilla Excel para carga masiva.

### 1.3 Orden recomendado de puesta en marcha

El propio checklist está ordenado; respételo:

1. **Empresa** — perfil de la empresa, moneda base, moneda secundaria y **tasa de cambio del día**.
2. **Contabilidad** — cuentas bancarias con cuenta contable, plan de cuentas y mapeos, nivel de determinación y cuentas por artículo, cuentas contables de partners y **cuentas de diferencia de cambio**.
3. **Parametrización y series** — gestión (año fiscal), **períodos contables activos**, gestión del año siguiente y **series de numeración**.
4. **Maestros** — sucursales, almacenes, indicadores de impuesto, condiciones de pago, listas de precios, grupos de artículos, unidades de medida, **partners** y **artículos**.
5. **Validación operativa** — emitir al menos un documento de venta, uno de compra, un movimiento de inventario y un cobro.
6. **Apertura** — stock inicial y saldos iniciales contables.

> **Resultado esperado:** todos los pasos requeridos en **OK** y el mensaje «Configuración completa». En UAT2 el checklist está en **OK 33 / Revisar 0 / Falta 0**.

---

## 2. Perfil de la empresa

**Ruta:** `Administración → Configuración → Perfil de la empresa` (URL `/company-profile`).

Datos que se imprimen en los PDF y facturas.

1. **EMPRESA Y LOGO:** escriba el **Nombre de la empresa** (se muestra en el login y selectores) y cargue el **logo** con **Cargar logo** (puede quitarlo con **Quitar logo**).
2. **INFORMACIÓN LEGAL:** complete **Razón social**, **NIT / RUC**, **Representante legal** y **Actividad económica**. Son obligatorios para emitir documentos fiscales válidos en Bolivia.
3. **CONTACTO Y DIRECCIÓN:** complete **Dirección fiscal**, **Teléfono** y **Correo electrónico**.
4. Pulse **Guardar cambios**.

**Resultado esperado:** el nombre y el logo se actualizan en el login y en el membrete de los documentos.

![Perfil de la empresa](img/16-perfil-empresa.png)

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| El logo no se ve en los PDF | El archivo no es una imagen válida o se guardó sin pulsar **Guardar cambios**. | Use PNG/JPG, vuelva a cargarlo y guarde. |
| Los documentos salen sin NIT/razón social | Faltan datos legales. | Completar **Información legal** y guardar. |

---

## 3. Sucursales y almacenes

La operación se organiza por **sucursal** y, dentro de ella, por **almacén**. Un usuario con sucursal asignada solo opera en su sucursal.

### 3.1 Sucursales

**Ruta:** `Datos Maestros → Sucursales` (URL `/branches`).

El listado muestra **Código**, **Nombre**, **Dirección**, **Almacén por defecto**, **Estado** y acciones. En UAT2 hay dos: `SUC-01 — Casa Matriz` y `SUC-02 — Sucursal UAT2 Norte`.

![Listado de sucursales](img/17-sucursales.png)

#### Crear una sucursal (formulario)

1. Pulse **+ Nueva Sucursal**.
2. Complete **Código** (se guarda en mayúsculas) y **Nombre**.
3. Opcionalmente complete **Dirección**, **Almacén por defecto**, **Teléfono**, **Horario de atención**, **Mapa (enlace)**, **Latitud** y **Longitud**.
4. Revise **Retiro en tienda** y **Permitir retiro en esta sucursal** (estos datos los publica la tienda online como punto de retiro).
5. Pulse **Crear Sucursal**.

![Nueva sucursal](img/18-sucursal-nueva.png)

> **Rozadura importante — crear una sucursal crea un almacén.** Al guardar la sucursal, el sistema **crea automáticamente un almacén** con código `ALM-<código de la sucursal>` y nombre `Almacén <nombre de la sucursal>`, marcado como predeterminado. Ese almacén **ocupa cupo** del plan (en UAT2 el plan admite 5 almacenes) y por eso, si el cupo está lleno, la creación responde con el error «límite de almacenes». Si además no eligió **Almacén por defecto**, el almacén recién creado pasa a ser el de la sucursal. Tenga esto en cuenta al planificar cuántas sucursales y almacenes va a necesitar.

#### Asistente de sucursal

Para abrir una sucursal nueva **con su almacén y su usuario** en un solo flujo:

1. En el listado, pulse **Asistente de sucursal**.
2. **1. La sucursal:** código y nombre.
3. **2. Su almacén:** el sistema propone el código y el nombre; puede cambiarlos.
4. **3. El usuario que la va a operar:** nombre, usuario, contraseña (mínimo 6 caracteres) y rol.
5. Pulse **Crear sucursal, almacén y usuario**.

![Asistente de sucursal](img/19-asistente-sucursal.png)

**Resultado esperado:** la sucursal aparece como **Activa**, con su almacén por defecto asignado; en el asistente, además, el usuario queda con esa sucursal y ese almacén por defecto.

### 3.2 Almacenes

**Ruta:** `Inventario → Maestros → Almacenes` (URL `/warehouses`).

El listado muestra **Código**, **Nombre**, **Sucursal**, **Dirección**, **Items con stock**, **Estado** y acciones, además de un contador de cupo («Almacenes activos: 3 / 5 — todavía puedes crear 2 más»). El almacén predeterminado de la empresa lleva una **estrella**.

![Listado de almacenes](img/20-almacenes.png)

#### Crear un almacén

1. Pulse **Nuevo Almacén**.
2. Pestaña **General:** complete **Código** (identificador único, se guarda en mayúsculas), **Nombre**, **Dirección**, **Sucursal \*** (obligatoria) y, si corresponde, **Almacén predeterminado**.
3. Revise las demás pestañas (**Inventario**, **Producción**, **Finanzas**) según cómo use el almacén.
4. Pulse **Crear almacén**.

![Nuevo almacén](img/21-almacen-nuevo.png)

**Resultado esperado:** el almacén queda **Activo**, ligado a la sucursal elegida.

### Errores típicos de sucursales y almacenes

| Síntoma | Causa | Solución |
|---------|-------|----------|
| «Ya existe una sucursal con el código …» | El código está repetido (no distingue mayúsculas). | Use un código nuevo. |
| «No se puede crear: se alcanzó el límite de almacenes» | Crear una sucursal crea un almacén y el plan no tiene cupo. | Ampliar el plan o reutilizar/desactivar almacenes antes de crear la sucursal. |
| El botón **Crear Sucursal** está deshabilitado | Faltan los campos obligatorios (código y nombre). | Complete los campos marcados con \*. |
| No puede crear un almacén para una sucursal nueva | La sucursal nueva no tiene usuarios todavía. | Use el **Asistente de sucursal**, que crea sucursal, almacén y usuario juntos. |

![Error de sucursal duplicada](img/74-error-sucursal-duplicada.png)

---

## 4. Monedas

**Ruta:** `Tesorería → Monedas` (URL `/currencies`).

Catálogo maestro de monedas. En UAT2: **BOB** (moneda local, 2 decimales, símbolo Bs.), **UFV** (4 decimales) y **USD** (2 decimales, símbolo $).

![Catálogo de monedas](img/22-monedas.png)

### Crear una moneda

1. Pulse **+ Nueva Moneda**.
2. Complete **Código ISO** (3 letras, por ejemplo `EUR`), **Nombre**, **Símbolo** y **Decimales**.
3. Defina **Activo**, y si corresponde marque **Moneda local** (una sola) o **Moneda del sistema** (la moneda de referencia, normalmente USD).
4. Pulse **Crear Moneda**.

> **Nota:** la moneda base y la secundaria de la empresa se definen en **Administración → Configuración → Parametrización**, sección **MONEDA**. No se cambian desde este catálogo.

---

## 5. Tasas de cambio (por fecha)

**Ruta:** `Tesorería → Tipos de Cambio` (URL `/exchange-rates`).

Gestiona las tasas históricas por moneda; la moneda local es **BOB**. El listado muestra **Fecha**, **De**, **A** y **Tasa** (por ejemplo «1 USD = 6.96 BOB») y permite filtrar por **Moneda origen**, **Desde** y **Hasta**.

![Listado de tasas de cambio](img/23-tasas-cambio.png)

### Crear la tasa del día

1. Pulse **+ Nueva Tasa**.
2. En **Fecha** elija la fecha de vigencia (por defecto, hoy).
3. En **De (moneda extranjera)** elija la moneda, por ejemplo **USD**. El campo **A (moneda local)** queda fijo en **BOB**.
4. En **Tasa** escriba cuántos BOB equivalen a 1 unidad de la moneda extranjera (por ejemplo `6.96`).
5. Pulse **Crear tasa**.

![Nueva tasa de cambio](img/24-tasa-nueva.png)

**Resultado esperado:** la tasa aparece en el listado y el bloqueo por falta de tasa del día desaparece.

> **Recordatorio:** la tasa del día es obligatoria para operar cuando hay moneda secundaria. Si falta, el sistema muestra la banda **«Bloqueo del sistema»** (ver capítulo 1) y redirige a esta pantalla.

### Carga en lote

- **Importar serie:** permite pegar una lista de fechas y tasas (formato `2026-07-01, 2.34567` por línea).
- **Asignación masiva:** define una tasa para un rango de fechas de una sola vez (**Fecha inicial**, **Fecha final**, **Moneda origen**, **Moneda destino** y **Tasa**).

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| No deja operar y aparece «Bloqueo del sistema» | No hay tasa para **hoy**. | Crear la tasa con la fecha de hoy. |
| «Ya existe una tasa para esa fecha y moneda» | Se intentó duplicar la tasa del mismo día. | Editar la tasa existente o elegir otra fecha. |
| La tasa quedó mal cargada | Se invirtió la relación (BOB por USD en lugar de USD por BOB). | Editar o eliminar la tasa y volver a crearla: la tasa expresa **cuántos BOB equivalen a 1 unidad de la moneda extranjera**. |

---

## 6. Gestiones fiscales y períodos contables

**Ruta:** `Finanzas → Años Fiscales` (URL `/fiscal-years`).

El listado muestra **Código**, **Nombre**, **Inicio**, **Fin**, **Estado**, **Cerrado**, **Períodos** y acciones. En UAT2 existen **FY-2026 — Gestión 2026** y **FY-2027 — Gestión 2027**, ambos abiertos y con **12 períodos** mensuales.

![Listado de años fiscales](img/25-anios-fiscales.png)

### Ver detalle, abrir y cerrar períodos

1. Haga clic sobre la fila de la gestión (o en **Ver detalle**).
2. En la ficha **«FY-2026 — Gestión 2026»** verá la tabla **PERÍODOS CONTABLES** con **Nº**, **Nombre**, **Inicio**, **Fin**, **Estado**, **Cierre** y **ACCIONES**.
3. Con los botones de la cabecera:
   - **Generar Períodos:** crea los períodos mensuales si la gestión aún no los tiene.
   - **Cerrar gestión:** cierra la gestión completa (asiento de cierre); pide confirmación y deja constancia.
   - **Reabrir gestión:** vuelve a abrir una gestión cerrada; exige un **motivo**.
4. En cada período, el desplegable de acciones permite **Cerrar período** y **Reabrir período**.
5. La sección **REPORTE DE CIERRE** permite elegir un período y ver el reporte de cierre (**Ver reporte de cierre**) con saldos por cuenta, resultado del período y ecuación contable.

![Detalle de una gestión con sus 12 períodos](img/26-anio-fiscal-detalle.png)

> **Advertencia:** cerrar una gestión o un período **bloquea la contabilización** de documentos con fechas dentro de ese rango. No cierre períodos con actividad pendiente de registrar. El sistema **no crea períodos automáticamente** al cambiar de año: antes del 1 de enero debe existir la gestión del año siguiente con sus períodos activos (el checklist lo controla).

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| «No hay períodos activos que cubran la fecha» al confirmar un documento | El período del documento está cerrado o falta generarlo. | Reabrir el período (con motivo) o generar los períodos de la gestión. |
| «La gestión ya tiene asientos contabilizados» al intentar cerrar | Hay movimientos en el período. | Registrar/ajustar antes de cerrar; si ya no corresponde, reabrir con motivo. |
| La gestión del año nuevo no existe y las altas fallan | No se creó la gestión siguiente. | Crear la gestión y generar sus períodos antes del cambio de año. |

---

## 7. Series de numeración

**Ruta:** `Administración → Configuración → Series de numeración` (URL `/document-series`).

Define los correlativos por tipo de documento (patrón SAP B1) y permite asignar a cada usuario la serie que usará. El listado muestra **Código**, **Nombre**, **Sucursal**, **Tipo de documento**, **Prefijo**, **Vigencia**, **Siguiente N°**, **Default**, **Estado** y acciones.

![Series de numeración](img/27-series-documentos.png)

### Crear una serie

1. Pulse **Nueva serie**.
2. Complete **Tipo de documento \*** (obligatorio), **Código \***, **Nombre \***, **Prefijo \*** y **Número inicial \*** (primer correlativo, por ejemplo `250000001`).
3. Opcionalmente: **Número final** (vacío = sin límite), **Año fiscal \*** (obligatorio; la vigencia se toma de la gestión y sus períodos), **Continuar correlativo de serie** (hereda el siguiente número de una serie anterior) y **Sucursal** (vacío = serie global, usada por cualquier sucursal; si se elige una, el correlativo es independiente por sucursal).
4. Pulse **Crear serie**.

**Resultado esperado:** la serie queda **Activa** y disponible para asignar a usuarios.

### Asignar series a usuarios

1. En el listado, pulse **Asignar a usuarios**.
2. Elija **Usuario \***, **Tipo de documento \*** y **Serie \*** (solo se listan series activas del tipo elegido).
3. Pulse **Asignar**.
4. En **ASIGNACIONES ACTUALES** puede revisar y quitar asignaciones.

> **Nota:** un usuario puede tener **una sola serie por tipo de documento**. Si un usuario no tiene serie asignada, el sistema usa la serie **Default** del tipo.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| El checklist sigue reclamando series | El tipo de documento está habilitado en «Documentos que usaré» pero no tiene serie activa. | Crear la serie del tipo o desmarcar el tipo si no se usará. |
| «El número inicial ya fue usado» | El correlativo arranca dentro de un rango ya consumido. | Usar un número inicial mayor al último emitido. |
| Dos usuarios emiten con la misma numeración | Comparten serie. | Asignar series distintas por usuario, o crear series por sucursal. |

---

## 8. Unidades de medida, grupos y conversiones

### 8.1 Unidades de medida (UoM)

**Ruta:** `Catálogo Comercial → Unidades → Unidades de Medida` (URL `/uoms`).

Catálogo de unidades: **Código**, **Nombre**, **Descripción**, **Estado**, **Uso**. En UAT2: `CJA` (Caja), `HR` (Hora), `KG` (Kilogramo), `LT` (Litro), `MT` (Metro) y `UN` (Unidad).

![Unidades de medida](img/28-unidades-medida.png)

**Crear una unidad:** pulse **Nueva UoM**, complete **Código**, **Nombre** y **Descripción**, y guarde. El código se usa en artículos y documentos; se recomienda que sea corto y estable (por ejemplo `UN`, `KG`, `CJA`).

### 8.2 Grupos de unidades

**Ruta:** `Catálogo Comercial → Unidades → Grupos de Unidades` (URL `/uom-groups`).

Un **grupo de unidades** es una plantilla reutilizable: una unidad base más sus conversiones. Al aplicarlo a un artículo, sus conversiones se materializan en el artículo (1 base = factor × destino). El listado muestra **Código**, **Nombre**, **Unidad base**, **Conversiones** y **Artículos**.

![Grupos de unidades](img/29-grupos-uom.png)

En UAT2 existe `GRP-CJA — Caja por unidad`, con base **Unidad** y 1 conversión.

### 8.3 Conversiones de UoM

**Ruta:** `Catálogo Comercial → Unidades → Conversiones UoM` (URL `/uom-conversions`).

Define factores de conversión entre unidades (por ejemplo, 1 Caja = 12 Unidades). El listado muestra **Conversión**, **Artículo** y acciones.

![Conversiones de UoM](img/30-conversiones-uom.png)

> **Nota de UAT:** en este entorno el listado está vacío («No hay conversiones de UoM registradas»), porque las conversiones se administran por **grupo de unidades** o directamente en el artículo. La pantalla existe y permite crear la primera conversión.

---

## 9. Marcas

**Ruta:** `Inventario → Maestros → Marcas` (URL `/brands`).

Clasifican los artículos por fabricante. La tienda publica el código de la marca y filtra su catálogo con él. En UAT2: `MAR-A — Marca UAT2 Alfa` y `MAR-B — Marca UAT2 Beta`. **No se puede borrar una marca asignada a artículos.**

![Marcas](img/31-marcas.png)

**Crear una marca:**

1. Pulse **Nueva Marca**.
2. Complete **Código** (clave única por empresa, se guarda en mayúsculas), **Nombre**, opcionalmente **URL del logo** y **Orden**.
3. Deje **Marca activa** encendida para que se pueda asignar y publicar.
4. Pulse **Crear marca**.

**Error típico:** si repite un código existente, el sistema muestra **«Ya existe una marca con el código "MAR-A" en esta empresa.»** y no guarda nada. Corrija el código (ver captura).

![Error de marca duplicada](img/73-error-marca-duplicada.png)

---

## 10. Listas de precios

**Ruta:** `Catálogo Comercial → Precios → Listas de Precio` (URL `/price-lists`).

El sistema mantiene una lista por defecto. Puede crear listas independientes o usar una lista base para importar artículos. El **precio neto** se calcula con el indicador de impuestos por defecto. El listado muestra **Código**, **Descripción**, **Moneda**, **Artículos**, **Lista base**, **Default** y **Estado**.

En UAT2: `LP-01` (BOB, por defecto, 9 artículos) y `LP-USD` (USD, 9 artículos).

![Listas de precios](img/32-listas-precios.png)

### Crear una lista

1. Pulse **+ Nueva Lista**.
2. Complete **Código**, **Nombre**, **Descripción** y **Moneda**.
3. Marque **Lista por defecto del sistema** si será la lista que se aplica a los partners sin lista asignada (solo una).
4. Opcionalmente elija **Lista de precio base** y un **% Incremento** para derivar los precios de otra lista.
5. Agregue los artículos en **Precios en esta lista** con **Agregar artículo** y defina el precio de cada uno.
6. Pulse **Crear lista**.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Un artículo sale con precio 0 | El artículo no tiene precio en la lista de la moneda del documento. | Cargar el precio en la lista correspondiente o revisar la moneda del artículo. |
| El precio no es el esperado | El partner o su grupo tiene otra lista asignada, o hay una **lista especial**. | Revisar la lista por defecto del partner (pestaña **Comercial**) y las listas especiales. |

---

## 11. Condiciones de pago y medios de pago

### 11.1 Condiciones de pago

**Ruta:** `Administración → Maestros → Condiciones de Pago` (URL `/payment-terms`).

Determinan la **fecha de vencimiento** de los documentos comerciales. El listado muestra **Nombre**, **Días**, **Cuotas**, **Default** y **Estado**. En UAT2 hay 6 condiciones, entre ellas **Contado** (0 días, pago único, por defecto) y **3 cuotas: 10/20/30 días**.

![Condiciones de pago](img/33-condiciones-pago.png)

**Crear una condición:**

1. Pulse **+ Nueva Condición**.
2. Complete **Nombre** y **Días de plazo**. Marque **Condición por defecto** si se preseleccionará en nuevos documentos.
3. En **CUOTAS / LÍNEAS DE PAGO** pulse **+ Agregar línea** y defina cada cuota: **Nº**, **Plazo (días)**, **Porcentaje** y **Descuento (%)**. Si no agrega líneas, se asume **un pago único** a los días indicados.
4. Pulse **Crear condición**.

### 11.2 Medios de pago

No existe un catálogo independiente de «medios de pago». La **forma de pago** (efectivo, transferencia, cheque, etc.) se elige en cada **cobro o pago** (Tesorería) y las **cuentas bancarias** se definen en el apartado siguiente. Las condiciones de pago de este apartado son las que se asignan a clientes y proveedores y a los documentos.

---

## 12. Bancos y cuentas bancarias

### 12.1 Bancos

**Ruta:** `Tesorería → Bancos` (URL `/banks`).

Registra las entidades bancarias. El listado muestra **Código**, **Nombre**, **SWIFT/BIC**, **País**, **Cuentas** y acciones. En UAT2: `BNB — Banco Nacional de Bolivia` (SWIFT `BNBOBO22`) y `CAJA — Caja`.

![Bancos](img/34-bancos.png)

**Crear un banco:** pulse **+ Nuevo Banco**, complete **Código**, **Nombre**, **SWIFT/BIC** y **País**, y guarde.

### 12.2 Cuentas bancarias

**Ruta:** desde el listado de bancos, abra las cuentas del banco (por ejemplo `Tesorería → Bancos → CAJA → cuentas`, URL `/banks/1/accounts`).

El listado muestra **Nombre**, **Número**, **Moneda**, **Saldo** y acciones. En UAT2, el banco **Caja** tiene `Caja Moneda Nacional` (`CAJA-BOB`) y `Caja Moneda Extranjera` (`CAJA-USD`).

![Cuentas bancarias de un banco](img/35-cuentas-bancarias.png)

**Crear una cuenta:** pulse **+ Nueva Cuenta**, complete **Nombre**, **Número**, **Moneda** y los datos contables que solicite el formulario, y guarde.

> **Requisito contable:** si la empresa tiene la contabilidad habilitada, **cada cuenta bancaria activa debe tener su cuenta de mayor** asociada. El checklist del Centro de configuración lo controla («Las 3 cuenta(s) bancaria(s) activa(s) tienen cuenta contable asociada»). Los extractos y la conciliación usan esa cuenta.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| El checklist marca «Cuentas bancarias → cuenta contable» en rojo | Una cuenta bancaria activa no tiene cuenta de mayor. | Editar la cuenta y asignarle la cuenta contable (capítulo 3). |
| Al conciliar un extracto no aparece la cuenta | La cuenta bancaria no tiene cuenta contable o está inactiva. | Revisar la cuenta y su asociación contable. |

---

## 13. Errores típicos del capítulo (resumen)

| Síntoma | Solución rápida |
|---------|-----------------|
| El checklist no cambia tras cargar un dato | Pulsar **Actualizar** en el Centro de configuración. |
| No deja crear una sucursal | Revisar el cupo de almacenes (la sucursal crea uno) y el código duplicado. |
| No deja operar por falta de tasa | Cargar la tasa USD → BOB de hoy. |
| Un documento falla por período cerrado | Reabrir el período o usar una fecha dentro de un período abierto. |
| Una serie no aparece para asignar | Debe estar **Activa** y del tipo de documento elegido. |
| Una marca no se puede borrar | Está asignada a artículos; primero cambie la marca de esos artículos. |
