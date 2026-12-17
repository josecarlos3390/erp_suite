# 05 — Usuarios, roles y permisos

**Objetivo:** crear y administrar las cuentas de acceso, definir qué puede hacer cada perfil y aplicar buenas prácticas de seguridad.

**Requisitos:** usuario **Administrador** con permiso sobre `users`, `roles` y `permissions`. En UAT2, `admin` tiene acceso total (`*:*`).

**Permisos usados:** `users` (view/create/edit/delete), `roles`, `permissions`, `audit-logs`, `positions`, `employees`.

> **Conceptos clave:** un **usuario** es una cuenta de acceso; un **rol** es un conjunto de permisos por módulo y acción; la **sucursal** y el **almacén por defecto** determinan dónde opera el usuario; el **empleado** es la persona física asociada a la cuenta. Los permisos se aplican a nivel de **módulo + acción** (por ejemplo `items:create`).

---

## 1. Usuarios

**Ruta:** `Datos Maestros → Usuarios` (URL `/users`).

El listado muestra **Usuario** (nombre), **Usuario** (login), **Email**, **Rol**, **Sucursal**, **Estado**, **Última actividad** y **Creado**. En UAT2 hay 3 usuarios: `admin` (Administrador), `comprador1` (Usuario) y `vendedor1` (Usuario).

![Listado de usuarios](img/65-usuarios.png)

### 1.1 Crear un usuario

1. Pulse **+ Nuevo Usuario**.
2. En **INFORMACIÓN GENERAL** complete:
   - **Nombre** (cómo se muestra en la aplicación).
   - **Usuario** (el login; sin espacios).
   - **Email (opcional)**.
   - **Contraseña \*** — **temporal**: debe cumplir la política (mínimo 10 caracteres, al menos 3 de 4 clases —mayúscula, minúscula, número y símbolo—, distinta del usuario y del correo, y no común). El usuario **debe cambiarla en su primer acceso**.
   - **Rol \*** — perfil base: **Usuario** o **Administrador**.
   - **Sucursal por defecto** — «La sucursal a la que está asignado este usuario». **Asígnela siempre**: los documentos se crean con la sucursal del usuario y sin sucursal el sistema no puede determinarla.
   - **Almacén por defecto** — almacén que usará al crear documentos (se elige dentro de la sucursal).
   - **Empleado** (opcional) — la persona que usa la cuenta; se puede cambiar sin cambiar el usuario.
3. En **ROLES DE ACCESO** active los roles adicionales que necesite (los roles definen qué formularios puede usar; un usuario puede tener varios). Para un **cajero**, asigne el rol `CAJERO`; para quien autoriza anulaciones, notas de crédito, devoluciones sin documento, retiros/entregas de turno, anulación de movimientos de caja, **excepciones de crédito (fiado) con motivo** (`credit:override`), **descuentos manuales sobre el tope** (`discounts:authorize`) y **precios manuales con motivo** (`sales:price-override`), `POS_SUPERVISOR` (cap. 13).
4. En **RESTRICCIÓN DE ALMACENES** marque los almacenes permitidos. Solo aplica cuando la restricción por almacén está habilitada en la configuración; **los administradores no están restringidos**.
5. En **TERMINALES POS ASIGNADAS** marque las terminales que podrá usar y elija la **Terminal POS por defecto** (debe estar entre las asignadas).
6. En **PERMISOS DE FACTURACIÓN** active **Permite vender sin factura** y/o **Permite comprar sin factura** solo a quien corresponda; permiten desmarcar «Con factura» en cotizaciones.
7. En **VISIBILIDAD DE PESTAÑAS (ARTÍCULOS)** defina si el usuario ve las pestañas **Costos**, **Descuentos** e **Impuestos** en los artículos. Aplica solo a usuarios con rol **Usuario**; los administradores siempre ven todas las pestañas.
8. Pulse **Crear usuario**.

![Nuevo usuario](img/66-usuario-nuevo.png)

**Resultado esperado:** el usuario aparece **Activo** en el listado; en su primer inicio de sesión entra con la contraseña temporal y el sistema lo lleva a **Cambiar contraseña** antes de dejarlo operar. Hasta que la cambie, el resto de pantallas responde **«Debes cambiar tu contraseña antes de continuar»**.

### 1.2 Editar, desactivar y restablecer contraseña

1. Abra el usuario desde el listado (acción **Ver/Editar**).
2. La ficha se abre en modo **«Ver usuario»**. Pulse **Editar** para modificarla.
3. La ficha muestra los mismos bloques que el alta, más **ESTADO** con el interruptor **Usuario activo** («Controla si el usuario puede iniciar sesión en el sistema»).
4. **Nueva contraseña (dejar vacío para no cambiar):** escriba una nueva solo si va a restablecerla. Debe cumplir la política (mínimo 10, 3 de 4 clases, distinta del usuario/correo y no común ni igual a la actual). Al guardarla, la cuenta queda marcada con **cambio obligatorio** y se revocan las sesiones abiertas del usuario.
5. Guarde los cambios y vuelva al listado.

![Ficha de usuario (vendedor1)](img/67-usuario-detalle.png)

> **Recomendación:** en lugar de eliminar usuarios, **desactívelos** con el interruptor de estado. Así conserva la trazabilidad de los documentos que emitieron.

> **Reset desde el panel de superadministrador:** el botón **Resetear contraseña** de la ficha de usuarios del tenant aplica la misma política y también deja la contraseña como **temporal** (cambio obligatorio en el siguiente acceso).

### 1.3 Errores típicos de usuarios

| Síntoma | Causa | Solución |
|---------|-------|----------|
| «El botón Crear usuario está deshabilitado» | Faltan campos obligatorios (Nombre, Usuario, Contraseña, Rol). | Completar los campos marcados con \*. |
| «El usuario ya existe» | El login está repetido. | Elegir otro nombre de usuario. |
| «La contraseña debe tener al menos 10 caracteres» / «…al menos 3 de estas 4 clases…» | La contraseña no cumple la política. | Usar una contraseña de 10+ caracteres con mayúsculas, minúsculas, números y algún símbolo (por ejemplo `Temporal#2026`). |
| «La contraseña no puede ser igual al nombre de usuario / al correo electrónico» | La contraseña coincide con la identidad de la cuenta. | Elegir una contraseña que no sea el usuario, el correo ni la parte anterior a la `@`. |
| «La contraseña es demasiado común…» | La contraseña está en la lista corta de contraseñas frecuentes (`Password123!`, `Admin1234!`, `bienvenida123`, …). | Elegir una contraseña distinta y propia. |
| El usuario entra con la contraseña temporal y no puede abrir ninguna pantalla | Tiene **cambio obligatorio** pendiente (alta, reset o seed). | Pedirle que complete **Cambiar contraseña**; el aviso indica «Debes cambiar tu contraseña antes de continuar». |
| «Tu cuenta está bloqueada temporalmente…» | **10 intentos fallidos** en esa cuenta. | Esperar **15 minutos**; el mensaje indica el tiempo restante. Revisar con el usuario si está escribiendo bien la contraseña. |
| El usuario no puede crear documentos | No tiene **sucursal por defecto** u **almacén** asignado, o no tiene permiso sobre el módulo. | Asignar sucursal/almacén y revisar el rol (apartado 2). |
| El usuario no ve una pantalla | Su rol no tiene el permiso del módulo. | Agregar el permiso al rol o asignarle un rol adecuado. |
| El usuario no puede ver costos/descuentos en artículos | Los controles de **VISIBILIDAD DE PESTAÑAS** están apagados. | Activarlos en la ficha del usuario. |

---

## 2. Roles

**Ruta:** `Administración → Acceso → Roles` (URL `/roles`).

Un rol agrupa permisos por módulo y acción («estilo licencia ERP: Profesional, Financiera, Logística, CRM…»). En UAT2 existen dos roles **base** de sistema y roles de acceso de sistema para funciones concretas:

| Rol | Código | Descripción | Permisos |
|-----|--------|-------------|----------|
| Administrador | `ADMIN` | Acceso total al sistema | 1 permiso (`*:*`) |
| Usuario | `USER` | Rol base del usuario | 0 permisos **adicionales** en el AccessRole; el rol legacy `USER` concede el **mínimo operativo** (ver nota) |
| Cajero | `CAJERO` | Opera el POS: vender, abrir/cerrar caja, imprimir tickets y **devolver abono** (en efectivo con caja abierta crea el **Reembolso de abono**; por transferencia no afecta el arqueo); **registra movimientos de caja** (Ingreso/Egreso directo; Retiro/Entrega de turno con autorización de supervisor); **cobra con pago parcial** y **QR** (referencia obligatoria; sin integración bancaria) y puede **vender a crédito (fiado)** consultando el **panel de cupo** (`partners:view`) —el crédito no se ofrece al consumidor final ni a un cliente inactivo/bloqueado, y una excepción por encima del cupo con política `block` la autoriza un supervisor—; **crea el cliente mínimo** con **«+ Nuevo cliente»** en el POS (`pos:create`, sin `partners:create`; solo nombre/NIT/teléfono/email y no edita el maestro); **captura descuento manual de línea dentro del tope** (`posLineDiscountMaxPct`; el automático no cuenta) y, si lo supera, **pide autorización de supervisor**; abre **Devolver / Acreditar** (NC parcial, con o sin **«Reingresar al stock»**) pero la **autoriza un supervisor**; **no** autoriza anulaciones ni NC (tampoco la NC parcial), retiros, entregas ni anulación de movimientos (tampoco de un **Reembolso de abono**), ni excepciones de crédito, descuentos sobre el tope o precios manuales (no tiene `credit:override`, `discounts:authorize` ni `sales:price-override`), ni ve el reporte de caja (POS Fase 0, incrementos 1.1 «caja completa», 1.2-a «post-venta financiera», 1.2-b «post-venta física y reembolsos», 1.3-a «cobro con pago parcial, crédito/fiado y QR» y 1.3-b «cliente y descuentos») | `pos` (view/create/edit); `accounts` (**view**, para elegir la cuenta de contrapartida del movimiento); lectura de `items`, `item-groups`, `partners`, `warehouses`, `uoms`, `price-lists`, `tax-indicators`, `exchange-rates`, `sales-orders`, `sale-invoices`, `sale-reserve-invoices`, `settings`; `incoming-payments` (view/create, para abonos/devolver abono). `partners:view` es lo que usa el **panel de cupo** (`GET /credit/partners/:partnerId`). Sin `pos:supervisor`, `pos:cancel`, `sale-invoices:cancel`, `sales-credit-notes:create`, **`credit:override`**, **`discounts:authorize`**, **`sales:price-override`**, `partners:create` ni `returns` (las devoluciones físicas siguen en Ventas → Devoluciones, fuera del POS) |
| Supervisor de caja | `POS_SUPERVISOR` | Autoriza operaciones sensibles del POS: **anular facturas**, **notas de crédito** (incluida la **NC parcial** desde el POS, acción **Devolver / Acreditar**, con o sin reingreso de stock), devoluciones sin documento de origen; **autoriza Retiro y Entrega de turno de caja y la anulación de movimientos** (salvo un **Reembolso de abono**, que no se anula desde caja); **ve el arqueo ciego y el reporte de caja** (permiso `pos:supervisor`); en **1.3-a suma `credit:override`** para **autorizar excepciones de crédito (fiado)** con **motivo obligatorio**; en **1.3-b suma `discounts:authorize`** para **autorizar descuentos manuales sobre el tope** (motivo opcional) y **`sales:price-override`** para **autorizar precios manuales** (motivo obligatorio) —además de `pos:supervisor`—. Sin cambios de permisos en los incrementos 1.1, 1.2-a y 1.2-b; **suma `credit:override` en 1.3-a** y **`discounts:authorize` + `sales:price-override` en 1.3-b** | `pos` (view/create/cancel/supervisor), `sale-invoices` (view/cancel), `sale-reserve-invoices` (view/cancel), `sales-credit-notes` (view/create/cancel), `returns` (manual/replacement), **`credit:override`** (excepciones de crédito con motivo), **`discounts:authorize`** (descuento manual sobre el tope), **`sales:price-override`** (precio manual con motivo) |

Los roles de sistema **no se pueden renombrar ni borrar**; **sí se editan sus permisos** (salvo el acceso total del `ADMIN`, que no requiere permisos individuales).

> **Límite declarado del RBAC actual (Fase 0 e incrementos 1.1, 1.2-a, 1.2-b, 1.3-a y 1.3-b del
> POS; la unión no se toca en estos incrementos).** Los permisos efectivos son
> la **unión** del rol base legacy (`User.role`: `ADMIN` o `USER`) y los roles de acceso activos.
> El default de `USER` conserva `sale-invoices:cancel`, `sales-credit-notes:create`, `pos:delete`
> e `incoming-payments:create`; asignar `CAJERO` **no los quita**. En el POS, anular facturas y
> emitir notas de crédito —incluida la **NC parcial**— exigen credenciales de un usuario con
> `pos:supervisor` (que `CAJERO` no tiene); lo mismo vale para autorizar Retiro/Entrega de turno y
> la anulación de un movimiento de caja y para ver el reporte de caja. El **Reembolso de abono**
> (`REFUND`) no se anula desde caja, así que no hay autorización que lo revierta. Así, el
> mostrador queda cubierto; para una separación estricta **fuera del POS** hay que revisar la
> matriz/rol base (decisión de seguridad aparte). En **1.3-a**, la **excepción de crédito** exige
> `pos:supervisor` **y** `credit:override` (más **motivo**): no está en el rol base `USER` ni en
> `CAJERO`; la tienen `POS_SUPERVISOR` (seed) y `ADMIN` (`*:*`). El **panel de cupo** solo lee
> (`partners:view`) y el **QR** no agrega permiso. En **1.3-b**, el **descuento manual sobre el
> tope** exige `pos:supervisor` **y** `discounts:authorize` (el motivo es opcional), y el **precio
> manual** exige un autorizador con `sales:price-override` (un supervisor con `pos:supervisor` +
> `sales:price-override`, o un usuario con el permiso/`*:*`) y **motivo**. El seed **no** trae
> `discounts:authorize` ni `sales:price-override` en `USER`, y `CAJERO` no los concede; los tienen
> `POS_SUPERVISOR` (seed) y `ADMIN` (`*:*`). **`discounts:authorize` sí puede marcarse en la matriz
> legacy para el rol base `USER`**: si se marca, todos los usuarios con ese rol base (incluido un
> cajero) lo tendrían en el POS (autorización por API sin supervisor; la pantalla sigue pidiendo
> supervisor); ver 2.3. `sales:price-override` no está en la matriz ni en el catálogo de `/roles`.
> El **alta rápida de cliente** usa el endpoint POS acotado `POST /pos/customers` con `pos:create` y **no**
> concede `partners:create` al `CAJERO`. Un **mismo supervisor** puede autorizar crédito,
> descuento y precio en la misma venta si reúne los tres permisos; si le falta uno, el backend
> responde 403 nombrando el permiso.

> **Post-venta financiera (Incremento 1.2-a, 2026-12-16).** La acción **Devolver / Acreditar**
> (NC parcial desde el POS) exige autorización de un supervisor que reúna **`sales-credit-notes:create`**
> y **`pos:supervisor`**; el `CAJERO` no la ejecuta. **Anular** exige **`sale-invoices:cancel`**
> y **`pos:supervisor`**. Los permisos de los roles no cambian en este incremento: `CAJERO`
> conserva la operación del POS y `POS_SUPERVISOR` la autorización. La regla de plazo es la misma
> del ERP (dentro del plazo de anulación se anula; fuera, la NC con el tope `creditNoteMaxDays`).
> El **saldo a favor** que genera una NC que supera la deuda de una factura cobrada se ve como **abono del cliente**
> (Tesorería → Pagos Recibidos) y se reembolsa con **Devolver abono** (cap. 10 §2.4) o se aplica
> como **Abono del cliente** en la próxima venta.
>
> **Post-venta física y reembolsos (Incremento 1.2-b).** Los permisos **no cambian**: la casilla
> **«Reingresar al stock»** viaja como `restock` en la misma NC parcial y la sigue autorizando un
> supervisor con `sales-credit-notes:create` y `pos:supervisor`. **«Devolver abono»** usa
> **`incoming-payments:create`** (que `CAJERO` ya trae): con destino **Caja (efectivo)** exige
> **caja abierta** y crea el movimiento **Reembolso de abono** (`REFUND`); con **Transferencia
> (banco)** no crea movimiento. El **`REFUND` no se anula desde caja** (ni con `pos:supervisor`).
> La **devolución física de una FRV** queda fuera del POS, en **Ventas → Devoluciones**
> (`sales-returns`); no se conceden `returns:manual`/`returns:replacement` al `CAJERO`. El
> **cambio** es asistido (NC + venta nueva con Abono del cliente).

> **Cobro con pago parcial, crédito (fiado) y QR (Incremento 1.3-a).** `POS_SUPERVISOR` **suma
> `credit:override`** (autorización de excepciones de crédito con motivo); el seed lo registra en
> el rol y el backend lo exige junto con `pos:supervisor` cuando la política de crédito del tenant
> es `block` y el cliente excede su cupo. **`CAJERO` no tiene `credit:override`**: puede vender a
> crédito dentro del cupo, pero no autorizar la excepción; el panel de cupo usa **`partners:view`**
> (que el `CAJERO` ya tiene). El **override** exige **motivo obligatorio** y queda auditado en
> `AuditLog` como **`CREDIT_OVERRIDE`** (supervisor que autoriza, factura, motivo y números del
> cupo). El ajuste **«Permitir pago QR»** (`posQrEnabled`, por defecto activado) no agrega permisos
> al `CAJERO`: cobrar por QR usa `pos:create` y exige la **referencia**; la política de crédito
> (`creditPolicyMode`: `off`/`warn`/`block`) es la que ya existía en el ERP y se edita con
> `settings:edit`.
>
> **Cliente y descuentos (Incremento 1.3-b).** `POS_SUPERVISOR` **suma `discounts:authorize`** y
> **`sales:price-override`** (además de `pos:supervisor` y `credit:override`): con
> `discounts:authorize` autoriza un **descuento manual de línea que supera el tope**
> (`posLineDiscountMaxPct`, por empresa, **0 por defecto**; el motivo es opcional) y con
> `sales:price-override` autoriza un **precio manual** (motivo obligatorio, precio > 0). El
> **`CAJERO` no tiene** ninguno de los tres permisos de excepción (tampoco `partners:create`): puede
> capturar descuentos manuales **dentro del tope** y, para el exceso o para cambiar un precio, pide
> a un supervisor. El **alta rápida de cliente** («+ Nuevo cliente») usa el endpoint POS acotado
> `POST /pos/customers` con **`pos:create`**: crea el socio mínimo en el maestro (nombre/NIT/
> teléfono/email) y **no** permite editar la ficha ni capturar cupo, cuentas, tipo o condiciones.
> Las autorizaciones de descuento y precio quedan en `AuditLog` (`discountOverrides` /
> `priceOverrides`), junto con la de crédito (`CREDIT_OVERRIDE`), y **no cambian el asiento**. Un
> **mismo supervisor** con `pos:supervisor` puede cubrir crédito + descuento + precio en la misma
> venta; si le falta alguno de los permisos que la venta necesita, el backend responde **403
> nombrando el permiso**. `ADMIN` (`*:*`) conserva todo; el precio manual y la excepción de crédito
> exigen **motivo** también al administrador.
>
> **Límite declarado (no backfill de roles existentes).** Los permisos `credit:override` (1.3-a),
> `discounts:authorize` y `sales:price-override` (1.3-b) se agregan al `POS_SUPERVISOR` del
> **seed**; los roles `POS_SUPERVISOR` **ya existentes** en tenants creados antes de estos
> incrementos **no se actualizan por migración** (la migración no toca roles), igual que no se
> backfilleó `CAJERO` en la Fase 0. En un tenant existente: un administrador `*:*` puede autorizar;
> para que el `POS_SUPERVISOR` autorice, hay que **re-sembrar** el tenant (el seed hace upsert y
> actualiza los permisos del rol). **`credit:override`, `discounts:authorize` y
> `sales:price-override` no aparecen en el catálogo de `/roles`** (son autorizaciones por rol,
> como `returns:manual`/`returns:replacement`): editarlos desde la interfaz no los muestra y
> guardar los permisos de `POS_SUPERVISOR` podría quitarlos; el re-seed o un administrador los
> conservan. **Sin migración de esquema**: 1.3-b no cambia el modelo de datos.

> **Qué trae el rol base `USER` (mínimo operativo desde 2026-12-14).** El rol legacy `USER` concede lo necesario para operar: **dashboard**; **socios** (ver/crear/editar) y lectura de artículos, grupos, unidades, listas de precios, impuestos, condiciones de pago, tipos de cambio, sucursales, almacenes, bancos y cuentas; **documentos de venta** (cotizaciones, pedidos, entregas, facturas, facturas de reserva, devoluciones y notas de crédito), **compras**, **inventario** (entradas, salidas, transferencias, ajustes, revalorizaciones, lotes y seriados), **producción**, **cobros y pagos**, **POS**, **costos de importación** y los módulos operativos del canal (pedidos web, promociones, reseñas, solicitudes). Conserva además la **lectura** de `settings`, `users` y `document-series` (los formularios y selectores la necesitan) y `search`/`document-flow`.
>
> **Lo que ya NO trae por defecto** (se concede con un **rol de acceso** desde `/roles`, o con `ADMIN`): `audit-logs`, `tenant-health`, `tenants`, `query-manager`, `approvals`, `billing`, `reports`, `journal-entries`, `sap-integration`, `permissions`, la **escritura** de `settings`, `document-series`, `warehouses` y `branches`, ni `users:create/edit`.
>
> **Implicancia para `vendedor1` / `comprador1`:** siguen operando con el rol base (ventas, compras, inventario, tesorería y maestros de lectura) y dejan de ver auditoría, configuración, reportes, asientos, SAP y administración. Si necesitan una pantalla extra (por ejemplo **Informes** o **Asientos**), asígneles el rol de acceso correspondiente (`CRM`, `FINANCIERA`, `LOGISTICA`, `PROFESIONAL` o uno a medida). En el seed, `vendedor1`/`vendedor2` reciben además el AccessRole **CRM**.

![Roles de acceso](img/68-roles.png)

### 2.1 Crear un rol

1. Pulse **Nuevo Rol**.
2. Complete **Nombre**, **Código** (mayúsculas, números y guión bajo; el código es la clave estable del rol) y **Descripción**.
3. En **PERMISOS POR MÓDULO** marque los módulos y acciones que tendrá el rol. Cada módulo ofrece su acción **Todo** y las acciones disponibles (ver 2.3).
4. Guarde.

### 2.2 Editar los permisos de un rol

1. Pulse **Editar** en la tarjeta del rol.
2. En **INFORMACIÓN GENERAL** verá Nombre, Código y Descripción (en roles de sistema no editables).
3. En **PERMISOS POR MÓDULO**, marque/desmarque las casillas por cada módulo. Las acciones disponibles varían según el módulo (por ejemplo `delivery-orders` tiene `cancel`, `close`, `confirm`, `create`, `edit`, `view`).
4. Guarde los cambios.

![Edición de permisos de un rol](img/69-rol-permisos.png)

> **Consejo:** use **Todo** para habilitar todas las acciones de un módulo, y las casillas individuales para permisos finos (por ejemplo, permitir `view` sin `create`).

### 2.3 Matriz de permisos por rol

**Ruta:** `Administración → Acceso → Permisos` (URL `/permissions`).

Muestra la **matriz de la configuración legacy de permisos**: una pestaña por **rol base** (`ADMIN` y `USER`) y, en las filas, los módulos agrupados por área (**Administración**, etc.). Las columnas son las **acciones**: **VER**, **CREAR**, **EDITAR**, **ACTUALIZAR**, **ELIMINAR**, **CONFIRMAR**, **CANCELAR**, **CERRAR**, **EXPORTAR**, **GESTIONAR**, **ENVIAR**, **ENTREGAR**, **CONTAR**, **AJUSTAR**, **APROBAR**, **RECHAZAR**, **SINCRONIZAR**, **AUTORIZAR** y **TODO**. Las casillas marcadas indican los permisos del rol base en esa configuración. Con `permissions:edit` se pueden marcar/desmarcar y **Guardar cambios** (`PUT /permissions`); sin ese permiso la matriz queda en **modo solo lectura**.

![Matriz de permisos por rol](img/70-permisos-matriz.png)

> **Cómo leerla:** la matriz de **Permisos** edita la configuración **legacy** de los roles base (`ADMIN`/`USER`); los **roles de acceso** (`CAJERO`, `POS_SUPERVISOR`, `CRM`, etc.) **no** son pestañas de esta pantalla: se editan en **Roles** (2.2), con el catálogo `GET /permissions/catalog`. Los permisos efectivos de un usuario son la unión del rol base (`User.role`) y sus roles de acceso (ver la nota de RBAC en 2.2).

> **Caja del POS en los roles (Incremento 1.1, 2026-12-16).** Para la operación de caja, los roles
> de acceso tienen: `pos` — `CAJERO` con **VER/CREAR/EDITAR**; `POS_SUPERVISOR` con **VER/CREAR/
> CANCELAR/SUPERVISOR** (incluido `pos:supervisor`) — y `accounts` (**Cuentas contables**) con
> **VER** en `CAJERO`, que es lo que habilita el selector de **cuenta de contrapartida** del
> movimiento de caja. El **reporte de caja** no tiene un módulo propio: exige `pos:supervisor` (lo
> ve `POS_SUPERVISOR` o `ADMIN`; `CAJERO` recibe el 403 del guard, «No tienes permiso para
> supervisor en pos»). La matriz legacy de **Permisos** no muestra `CAJERO` ni `POS_SUPERVISOR`:
> esos permisos se ven y editan en **Roles** (2.2).
>
> **Post-venta en los roles (Incrementos 1.2-a y 1.2-b).** La NC parcial desde el POS —con o sin
> **«Reingresar al stock»**— no agrega un módulo ni un permiso nuevos: se ejecuta con
> **`sales-credit-notes:create`** (módulo `sales-credit-notes`, que `POS_SUPERVISOR` ya tiene en
> **VER/CREAR/CANCELAR**) y la autorización de **`pos:supervisor`**. La anulación usa
> `sale-invoices:cancel` + `pos:supervisor`. Por eso `CAJERO` —sin `sales-credit-notes:create` ni
> `pos:supervisor`— no puede emitir la NC parcial. **«Devolver abono»** usa
> **`incoming-payments:create`** (módulo `incoming-payments`, que `CAJERO` ya tiene en
> **VER/CREAR**); el movimiento `REFUND` que genera en efectivo no agrega permiso ni se anula. La
> **devolución física de una FRV** sigue en **Ventas → Devoluciones** (`sales-returns`), fuera
> del POS; el POS no concede `returns:*` al `CAJERO`.
>
> **Crédito y QR en la matriz (Incremento 1.3-a).** **`credit:override`** es una **autorización
> por rol** (módulo `credit`, acción `override`): la tiene `POS_SUPERVISOR` en el seed y `ADMIN`
> por `*:*`; `CAJERO` **no**. **No se publica en la matriz ni en el catálogo de `/roles`** (igual
> que `returns:manual`/`returns:replacement`, porque no es un `@RequirePermission` de controller
> sino una autorización que evalúa el servicio de crédito): por eso no hay casilla que marcar y
> editar los permisos de `POS_SUPERVISOR` desde la pantalla puede quitarlo; se restaura con el
> **re-seed** o lo ejerce un administrador `*:*`. El **panel de cupo** del POS usa
> **`partners:view`** (módulo `partners`, que `CAJERO` ya tiene) y el **QR** usa `pos:create` y el
> ajuste **`posQrEnabled`**; ni el panel ni el QR agregan un permiso nuevo a la matriz.
>
> **Cliente y descuentos en los roles y en la matriz (Incremento 1.3-b).**
> **`discounts:authorize`** y **`sales:price-override`** son **autorizaciones por rol**, igual que
> `credit:override`: las tiene `POS_SUPERVISOR` en el seed y `ADMIN` por `*:*`; `CAJERO` **no**.
> **Ninguna de las dos aparece en el catálogo de `/roles`** (`GET /permissions/catalog`, el que usa
> la edición de roles de 2.2): no hay casilla para marcarlas en `POS_SUPERVISOR` ni en otro rol;
> editarlas desde `/roles` no las muestra, y conviene no guardar los permisos de `POS_SUPERVISOR`
> desde esa pantalla si se necesitan (se restauran con el **re-seed** o los ejerce un administrador
> `*:*`).
>
> **En la matriz legacy de `Permisos`** (que solo edita los roles base `ADMIN`/`USER`):
> **`discounts:authorize` sí figura** como módulo **Descuentos** → acción **AUTORIZAR** (es también
> el permiso del tope de descuento de cabecera), mientras que **`sales:price-override` no**
> (no existen el módulo `sales` ni la acción `price-override`). **Ojo:** si se marca **Descuentos
> → AUTORIZAR** en el rol base **`USER`** de la matriz, todos los usuarios con ese rol base
> (incluido un cajero) tendrán `discounts:authorize` en el POS y podrán autorizar descuentos sobre
> el tope por API sin supervisor (la pantalla del POS les sigue pidiendo supervisor); el seed **no**
> lo trae en `USER` y `CAJERO` no lo concede. Para que el cajero pida supervisor, no lo active en
> `USER`.
>
> El **alta rápida de cliente** («+ Nuevo cliente») usa `pos:create` (módulo `pos`, que `CAJERO` ya
> tiene) mediante el endpoint acotado `POST /pos/customers`; **no** agrega `partners:create` ni un
> módulo nuevo a la matriz. El tope de descuento manual (`posLineDiscountMaxPct`, default 0) se
> edita con `settings:edit`, no es un permiso.

---

## 3. Asignación de sucursal y alcance del usuario

La **sucursal** es el eje de la operación: los documentos llevan sucursal y el sistema valida que el usuario solo opere en la suya.

1. En la ficha del usuario, **Sucursal por defecto** define la sucursal con la que trabaja.
2. **Almacén por defecto** define el almacén que se propone al crear documentos (debe pertenecer a la sucursal).
3. **RESTRICCIÓN DE ALMACENES** permite limitar los almacenes que puede usar (solo si la restricción está habilitada en la configuración; los administradores no se restringen).
4. El **Asistente de sucursal** (capítulo 2) crea sucursal + almacén + usuario con la asignación ya hecha.

> **Regla práctica:** todo usuario que cree documentos debe tener **sucursal** y **almacén** asignados. Un usuario sin sucursal no puede crear documentos (el sistema no puede determinar la sucursal del documento).

---

## 4. Superadministrador vs. administrador de empresa

Hay **dos niveles de acceso distintos**:

| Nivel | Dónde se entra | Para qué sirve |
|-------|----------------|----------------|
| **Administrador de empresa** | `http://localhost:4200/login` con un usuario de la empresa (por ejemplo `admin`). | Configurar y operar la empresa: maestros, documentos, usuarios de esa empresa. |
| **Super Administrador** | Consola separada `http://localhost:4200/super-admin/login`, con la pantalla **«Super Administrador»**. | Administración de la plataforma (empresas/tenants y su estado), fuera del alcance de los usuarios de la empresa. |

![Acceso de Super Administrador](img/72-superadmin-login.png)

> **Importante:** las credenciales de empresa **no** sirven en la consola de Super Administrador, y las cuentas de Super Administrador **no** deben usarse para la operación diaria. Este manual documenta únicamente el nivel de empresa; la consola de plataforma se entrega con su propia documentación al equipo técnico.

---

## 5. Buenas prácticas de seguridad

1. **Mínimo privilegio:** asigne a cada usuario solo los módulos y acciones que necesita. Prefiera roles por función (ventas, compras, contabilidad, almacén) antes que dar `ADMIN`.
2. **Una cuenta por persona:** no comparta usuarios; la trazabilidad (quién emitió cada documento y los **Logs de auditoría**) depende de ello.
3. **Contraseñas:** mínimo **10 caracteres** y al menos **3 de 4 clases** (mayúscula, minúscula, número y símbolo); distintas del usuario/correo, de las comunes y de la anterior; use contraseñas largas y distintas de las de otros sistemas; cámbielas ante cualquier sospecha. El sistema bloquea la cuenta **15 minutos** tras **10 intentos fallidos** y obliga a cambiar toda contraseña temporal en el primer acceso.
4. **Cuentas de servicio:** para usuarios de consulta o integración, cree cuentas propias con permisos de solo lectura y desactívelas cuando ya no se usen.
5. **Desactivar en lugar de borrar:** conserva el historial y evita documentos huérfanos.
6. **Revisar accesos periódicamente:** repase usuarios activos, roles y la matriz de permisos; revoque lo que ya no corresponda.
7. **Auditoría:** consulte **Administración → Acceso → Logs de auditoría** para revisar la actividad del sistema.
8. **Super Administrador reservado:** úselo solo para tareas de plataforma y mantenga sus credenciales fuera del alcance de los usuarios de la empresa.

---

## 6. Errores típicos de este capítulo (resumen)

| Síntoma | Solución rápida |
|---------|-----------------|
| Un usuario nuevo no puede entrar | Verificar que esté **Activo**, que la contraseña temporal cumpla la política y que la escriba tal cual. |
| Un usuario nuevo entra y no ve pantallas / «Debes cambiar tu contraseña antes de continuar» | Es su **primer acceso** con contraseña temporal: debe cambiarla en la pantalla de cambio obligatorio. |
| «Tu cuenta está bloqueada temporalmente…» | 10 intentos fallidos: espere 15 minutos; un login correcto posterior limpia el contador. |
| El usuario no ve Auditoría, Reportes, Asientos, SAP o Administración | Esos módulos salieron del default de `USER` (mínimo operativo): asigne un **rol de acceso** que los conceda. |
| Un usuario ve el menú pero una pantalla le da error de permisos | Revisar el permiso del módulo/acción en su rol (2.2–2.3). |
| Un usuario no puede emitir documentos | Asignar **sucursal** y **almacén** por defecto; revisar restricción de almacenes. |
| Cambié permisos y el usuario sigue igual | Pedirle que **cierre sesión y vuelva a entrar** para refrescar sus permisos. |
| No puedo borrar un rol | Es un rol de sistema: solo se editan sus permisos. |
| Un cajero puede vender pero no autorizar anulación ni NC desde el POS | Es el comportamiento esperado de `CAJERO`: en el POS esas acciones requieren credenciales de `POS_SUPERVISOR`/administrador. Llamar al supervisor para que autorice (cap. 13); no dar `ADMIN` al cajero. |
| El cajero no ve el esperado/desglose de su caja abierta ni el **Reporte de caja** | Es el comportamiento esperado: con **arqueo ciego** activo, el cajero no ve el esperado, la diferencia ni el desglose hasta cerrar (el Z los publica); el reporte de caja exige `pos:supervisor`. El supervisor con `pos:supervisor` ve el arqueo y el reporte (cap. 13, §9 y §10). Si no debe ocultarse, desactive **Arqueo ciego** en Ajustes → POS. |
| Se perdió la contraseña de un administrador | Otro administrador debe restablecerla desde la ficha del usuario. |
| Un cajero no puede devolver un abono en efectivo desde el POS (no hay **caja abierta** en la terminal, o el usuario no tiene `incoming-payments:create`; **no** es un permiso nuevo: «Devolver abono» usa `incoming-payments:create` y en efectivo exige caja abierta) | Abra caja en el POS o reembolse por **Transferencia (banco)**; revise que el rol tenga `incoming-payments` ver/crear. |
| No aparece **Anular movimiento** en un **Reembolso de abono** (es el comportamiento esperado: el movimiento `REFUND` **no se anula desde caja**, ni siquiera con `pos:supervisor`; el saldo a favor ya se devolvió al cliente) | No se anula; si fue un error, avise al supervisor. El importe sigue restando en el esperado. |
| No aparece la casilla **«Reingresar al stock»** en una línea de **Devolver / Acreditar** (la línea es un servicio/no inventariable o la factura es una **FRV**: la columna dice **«No aplica»**) | Es el comportamiento esperado; no mueve stock. La devolución física de una FRV se registra en **Ventas → Devoluciones**. |
| No aparece el **panel de cupo** en el checkout (o `GET /credit/partners/:id` responde 403) | El usuario no tiene **`partners:view`** (el `CAJERO` ya lo trae). | Asigne el rol `CAJERO` o un rol con `partners:view`; cierre sesión y vuelva a entrar. |
| Un `POS_SUPERVISOR` no puede autorizar una **excepción de crédito** (el POS responde «El supervisor no tiene permiso para autorizar excepciones de crédito (credit:override).») | Su rol no tiene **`credit:override`**: en tenants creados antes de 1.3-a el rol existente **no se backfillea**; o el rol se editó desde `/roles` y el permiso (que no se muestra en el catálogo) se quitó al guardar. | En un tenant existente: **re-siembre** el tenant (el seed actualiza `POS_SUPERVISOR`) o use un administrador `*:*`; en uno nuevo, verifique que el seed creó el rol con `credit:override`. Revise que nadie haya guardado los permisos de `POS_SUPERVISOR` desde `/roles` sin el permiso. |
| Un cajero intenta autorizar la excepción de crédito con sus credenciales | `CAJERO` **no tiene `credit:override`** ni `pos:supervisor`: es el comportamiento esperado. | Llame a un `POS_SUPERVISOR` (con `credit:override`) o a un administrador; el cajero no autoriza excepciones. |
| No encuentro `credit:override` en **Administración → Acceso → Roles** | Es una autorización por rol que **no se publica en el catálogo** de `/roles` (como `returns:manual`/`returns:replacement`). | No hay casilla: el permiso vive en el seed de `POS_SUPERVISOR`; para concederlo a otro rol o recuperarlo tras editar, use el re-seed o un administrador `*:*`. |
| Se editó `POS_SUPERVISOR` en `/roles` y dejó de poder autorizar excepciones de crédito | El catálogo no incluye `credit:override`; guardar los permisos del rol pudo descartarlo. | Re-siembre el tenant para restaurar el rol o asigne un administrador `*:*` para autorizar; evite editar `POS_SUPERVISOR` desde la pantalla si necesita `credit:override`. |
| No aparece **«+ Nuevo cliente»** en el POS | El usuario no tiene `pos:create` (el `CAJERO` lo trae; el botón se ofrece solo a quien puede vender): asigne un rol con `pos:create`. El alta rápida usa el endpoint POS acotado (`POST /pos/customers`) y **no** requiere `partners:create`. |
| Un cajero puede crear el cliente mínimo pero no editarlo ni cargarle cupo | Es el comportamiento esperado: `CAJERO` **no tiene `partners:create`** y el POS no edita el maestro. Edite la ficha y el **Límite de crédito** en **Datos Maestros → Partners** (cap. 04). |
| Un cajero no puede autorizar un **descuento manual sobre el tope** ni un **precio manual** | `CAJERO` no tiene `discounts:authorize` ni `sales:price-override`: es el comportamiento esperado. Llame a un `POS_SUPERVISOR` (con el permiso) o a un administrador `*:*`; el cajero no autoriza con sus credenciales. |
| Un `POS_SUPERVISOR` no puede autorizar un **descuento sobre el tope** («El supervisor no tiene permiso para autorizar descuentos manuales sobre el tope (discounts:authorize).») ni un **precio manual** («El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).») | Su rol no tiene **`discounts:authorize`** / **`sales:price-override`**: en tenants creados antes de 1.3-b el rol existente **no se backfillea**; o el rol se editó desde `/roles` y el permiso (que no se muestra en el catálogo) se quitó al guardar. En un tenant existente: **re-siembre** el tenant (el seed actualiza `POS_SUPERVISOR`) o use un administrador `*:*`; en uno nuevo, verifique que el seed creó el rol con `credit:override`, `discounts:authorize` y `sales:price-override`. |
| No encuentro `discounts:authorize` ni `sales:price-override` en **Administración → Acceso → Roles** | Son autorizaciones por rol que **no se publican en el catálogo** de `/roles` (como `credit:override` o `returns:manual`/`returns:replacement`). No hay casilla: los permisos viven en el seed de `POS_SUPERVISOR`; para recuperarlos tras editar el rol, re-siembre el tenant o use un administrador `*:*`. |
| Se editó `POS_SUPERVISOR` en `/roles` y dejó de poder autorizar descuentos o precios manuales | El catálogo no incluye `discounts:authorize` ni `sales:price-override`; guardar los permisos del rol pudo descartarlos. Re-siembre el tenant para restaurar el rol o asigne un administrador `*:*`; evite editar `POS_SUPERVISOR` desde la pantalla si necesita esos permisos. |
