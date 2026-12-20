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
3. En **ROLES DE ACCESO** active los roles adicionales que necesite (los roles definen qué formularios puede usar; un usuario puede tener varios). Para un **cajero**, asigne el rol `CAJERO`; para quien autoriza anulaciones, notas de crédito, devoluciones sin documento, retiros/entregas de turno, anulación de movimientos de caja, **excepciones de crédito (fiado) con motivo** (`pos:supervisor` + `credit:override`), **descuentos manuales sobre el tope** (`pos:supervisor` + `discounts:authorize`), **precios manuales con motivo** (`pos:supervisor` + `sales:price-override`) y **regalos manuales de lealtad** (`pos:supervisor` cuando `manualGiftRequiresSupervisor` está activo; cap. 13 §5.14), `POS_SUPERVISOR` (cap. 13). **Toda excepción la autoriza un supervisor**: un vendedor que solo tenga el permiso específico (sin `pos:supervisor`) ya no autoriza y recibe 403.
4. En **RESTRICCIÓN DE ALMACENES** marque los almacenes permitidos. Solo aplica cuando la restricción por almacén está habilitada en la configuración; **los administradores no están restringidos**.
5. En **TERMINALES POS ASIGNADAS** marque las terminales que podrá usar y elija la **Terminal POS por defecto** (debe estar entre las asignadas). La configuración del terminal (**almacén**, **serie de facturación**, **formato de impresión** —Rollo/Carta/Media carta— y la sección **Impresión y cajón**: transporte, impresora, URL del agente, ancho del rollo, copias y cajón) no se edita aquí: se administra en **Ventas → Punto de venta → Terminales POS** (cap. 13 §2 y §5.13).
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
| Cajero | `CAJERO` | Opera el POS: vender, abrir/cerrar caja, imprimir tickets y **devolver abono** (en efectivo con caja abierta crea el **Reembolso de abono**; por transferencia no afecta el arqueo); **registra movimientos de caja** (Ingreso/Egreso directo; Retiro/Entrega de turno con autorización de supervisor); **cobra con pago parcial** y **QR** (referencia obligatoria; sin integración bancaria) y puede **vender a crédito (fiado)** consultando el **panel de cupo** (`partners:view`) —el crédito no se ofrece al consumidor final ni a un cliente inactivo/bloqueado, y una excepción por encima del cupo con política `block` la autoriza un supervisor—; **crea el cliente mínimo** con **«+ Nuevo cliente»** en el POS (`pos:create`, sin `partners:create`; solo nombre/NIT/teléfono/email y no edita el maestro); **captura descuento manual de línea dentro del tope** (`posLineDiscountMaxPct`; el automático no cuenta) y, si lo supera, **pide autorización de supervisor**; abre **Devolver / Acreditar** (NC parcial, con o sin **«Reingresar al stock»**) pero la **autoriza un supervisor**; **aparca, retoma y descarta** sus ventas en espera en la terminal actual (`pos:create`; listar/ver con `pos:view`; descartar **no** es anulación fiscal y no requiere `pos:cancel`; **sin permiso nuevo**); **guarda pedidos y cotizaciones** en el mostrador (modos **«Pedido»** / **«Cotización»**, con caja abierta y cliente obligatorio) y los **lista, imprime y convierte** a venta/pedido en **«Pedidos y cotizaciones»** (`pos:create` para guardar/convertir, `pos:view` para listar/imprimir; **sin permisos nuevos y sin ganar** `sales-quotations:*` ni escritura de Ventas: las pantallas de Ventas conservan sus permisos, y el cajero opera los documentos POS por `/pos`); **registra y edita la propina del checkout** (`pos:create`; **sin permiso nuevo**; el bloque se deshabilita en ventas a crédito, facturas de reserva y ventas menores); **no** autoriza anulaciones ni NC (tampoco la NC parcial), retiros, entregas ni anulación de movimientos (tampoco de un **Reembolso de abono**), ni excepciones de crédito, descuentos sobre el tope o precios manuales (no tiene `credit:override`, `discounts:authorize` ni `sales:price-override`, y tampoco `pos:supervisor`, que el backend exige además del permiso específico), ni ve el reporte de caja ni las ventas en espera de **otros cajeros** (POS Fase 0, incrementos 1.1 «caja completa», 1.2-a «post-venta financiera», 1.2-b «post-venta física y reembolsos», 1.3-a «cobro con pago parcial, crédito/fiado y QR», 1.3-b «cliente y descuentos», 1.4 «terminal, roles y reportes», 2.1 de Fase 2 «venta en espera», 2.2 «pedido y cotización desde el POS», 2.3 «propina en el cobro»; en 2.4 «impresión y cajón» imprime ticket, Corte X y Cierre Z por agente local o PDF, con fallback, y abre el cajón automático o manual con `pos:create` (**sin permiso nuevo**); los filtros nuevos del reporte no le dan acceso) | `pos` (view/create/edit); `accounts` (**view**, para elegir la cuenta de contrapartida del movimiento; la **Caja** la pone el mapeo `INCOMING_PAYMENT / CASH`); lectura de `items`, `item-groups`, `partners`, `warehouses`, `uoms`, `price-lists`, `tax-indicators`, `exchange-rates`, `sales-orders`, `sale-invoices`, `sale-reserve-invoices`, `settings`; `incoming-payments` (view/create, para abonos/devolver abono). `partners:view` es lo que usa el **panel de cupo** (`GET /credit/partners/:partnerId`). Sin `pos:supervisor`, `pos:cancel`, `sale-invoices:cancel`, `sales-credit-notes:create`, **`credit:override`**, **`discounts:authorize`**, **`sales:price-override`**, `partners:create` ni `returns` (las devoluciones físicas siguen en Ventas → Devoluciones, fuera del POS) |
| Supervisor de caja | `POS_SUPERVISOR` | Autoriza operaciones sensibles del POS: **anular facturas**, **notas de crédito** (incluida la **NC parcial** desde el POS, acción **Devolver / Acreditar**, con o sin reingreso de stock), devoluciones sin documento de origen; **autoriza Retiro y Entrega de turno de caja y la anulación de movimientos** (salvo un **Reembolso de abono**, que no se anula desde caja); **ve el arqueo ciego y el reporte de caja** (permiso `pos:supervisor`); **ve, retoma y descarta** las **ventas en espera de otros cajeros de la misma terminal** (`pos:supervisor`, toggle «Ver de otros cajeros»; ámbito terminal actual); en **1.3-a suma `credit:override`** para **autorizar excepciones de crédito (fiado)** con **motivo obligatorio**; en **1.3-b suma `discounts:authorize`** para **autorizar descuentos manuales sobre el tope** (motivo opcional) y **`sales:price-override`** para **autorizar precios manuales** (motivo obligatorio) —además de `pos:supervisor`—; esas **mismas autorizaciones** de descuento y precio valen al **guardar un pedido o una cotización** desde el POS y al **convertir a venta** desde **«Pedidos y cotizaciones»** (la excepción se revalida al convertir). **Toda excepción exige un autorizador supervisor**: `pos:supervisor` + el permiso específico (el admin `*:*` pasa); el `POS_SUPERVISOR` reúne ambos. Sin cambios de permisos en los incrementos 1.1, 1.2-a, 1.2-b, **1.4**, los habilitadores previos a Fase 2, el **2.1 de Fase 2**, el **2.2**, el **2.3** ni el **2.4** (ve el reporte con los filtros nuevos: Sucursal, Estado de sesión y Producto; en 2.3 la propina la registra el cajero y **Anular** —que la revierte— / **Devolver / Acreditar** —que no la revierte— siguen igual; en 2.4 el cajero imprime y abre el cajón con `pos:create`, y configurar la impresión/cajón de la terminal es de administración en **Terminales POS**); **suma `credit:override` en 1.3-a** y **`discounts:authorize` + `sales:price-override` en 1.3-b** | `pos` (view/create/cancel/supervisor), `sale-invoices` (view/cancel), `sale-reserve-invoices` (view/cancel), `sales-credit-notes` (view/create/cancel), `returns` (manual/replacement), **`credit:override`** (excepciones de crédito con motivo), **`discounts:authorize`** (descuento manual sobre el tope), **`sales:price-override`** (precio manual con motivo) |

Los roles de sistema **no se pueden renombrar ni borrar**; **sí se editan sus permisos** (salvo el acceso total del `ADMIN`, que no requiere permisos individuales).

**Guía rápida «quién puede qué» en el POS (Fase 1 cerrada con el Incremento 1.4)**

| Operación | Quién la hace | Permiso / cómo |
|---|---|---|
| Vender, cobrar (efectivo, tarjeta, transferencia, QR, abono, pago parcial), abrir/cerrar caja, Corte X / Cierre Z, crear cliente mínimo, descuento manual dentro del tope | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` / `pos:edit` (+ `partners:view` para el cupo, `incoming-payments:create` para abonar/Devolver abono) |
| **Registrar o editar la propina** en el checkout del POS (monto, % rápidos y forma de pago) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create`; **sin permiso nuevo**. El bloque se deshabilita en ventas a crédito, facturas de reserva y ventas menores; el backend lo revalida (400). Anular y NC siguen como hoy (cap. 13 §5.12) |
| Registrar **Ingreso** u **Egreso** de caja | **Cajero** | `pos:create` + `accounts:view` |
| **Anular** factura (dentro del plazo), **Devolver / Acreditar** (NC parcial), **Retiro / Entrega de turno**, **anular movimiento** | **Supervisor** (`POS_SUPERVISOR`) o admin | `pos:supervisor` + el permiso del documento (`sale-invoices:cancel` / `sales-credit-notes:create`); Retiro/Entrega y anulación de movimiento solo `pos:supervisor` |
| **Crédito sobre el cupo** (política `block`) | **Solo Supervisor** (o admin `*:*`) | **`pos:supervisor` + `credit:override`** + motivo obligatorio. Un vendedor con solo `credit:override` recibe **403** y debe pedir credenciales de supervisor |
| **Descuento manual sobre el tope** | **Solo Supervisor** (o admin `*:*`) | **`pos:supervisor` + `discounts:authorize`** (motivo opcional). Un vendedor con solo `discounts:authorize` (p. ej. `USER` con la matriz legacy) recibe **403** |
| **Precio manual** | **Solo Supervisor** con `pos:supervisor` + `sales:price-override` (o admin `*:*`) | **`pos:supervisor` + `sales:price-override`** + motivo obligatorio. Un vendedor con solo `sales:price-override` recibe **403**; el checkout pide credenciales salvo que el usuario tenga ambos |
| Ver el **arqueo ciego** y el **Reporte de caja** (con filtros de Sucursal, Estado de sesión y Producto) | **Supervisor** o admin | `pos:supervisor` (el `CAJERO` no lo ve: 403) |
| Configurar el **terminal** (almacén, serie de facturación, formato de impresión) | Administración del POS | Pantalla **Terminales POS**: crear exige `pos:create` y editar `pos:edit` (los mismos del POS; **no hay permiso nuevo**). El seed de `CAJERO` trae `pos:create/edit` para operar la caja: la separación de tareas es **de proceso/UI**, no de un permiso nuevo; no asigne la configuración del terminal al cajero |
| **Imprimir** ticket, Corte X y Cierre Z (ESC/POS por agente local o PDF) y **«Probar impresión»** | **Cajero** (`CAJERO`) o quien opere el POS; **«Probar impresión»** se usa desde el formulario de la terminal (edición) | `pos:create` + terminal accesible (`POST /pos/print-jobs`). Si el agente o la impresora fallan, el POS **no bloquea**: abre el PDF equivalente y avisa. **Sin permiso nuevo** |
| **Abrir el cajón** (automático en cada cobro, según la terminal, y botón manual **«Abrir cajón»**) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + terminal accesible + **sesión abierta** (`POST /pos/drawer/open`); el POS manda el pulso al agente. Sin cajón, el botón no se muestra. Cada apertura **ordenada** se audita como `POS_DRAWER_OPEN`. **Sin permiso nuevo** |
| **Configurar impresión y cajón** de la terminal (transporte, impresora, impresora del cajón, URL del agente, ancho del rollo, copias, cajón, apertura en cada cobro) | Administración del POS | **Terminales POS**: `pos:create`/`pos:edit` (los mismos de la terminal; **no hay permiso nuevo**). `CAJERO` trae esos permisos para operar, pero la configuración es **de proceso/UI**: no asigne esa tarea al cajero |
| Ver la **auditoría de aperturas de cajón** (`POS_DRAWER_OPEN`) | Supervisor o administrador con acceso a auditoría | `audit-logs` en **Administración → Acceso → Logs de auditoría**; es la traza de las aperturas ordenadas (automáticas `sale` y manuales `manual`), no un asiento |
| **Aparcar, retomar y descartar** una **venta en espera** propia en la terminal actual | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` (listar/ver: `pos:view`); aparcar exige **caja abierta** en la terminal; descartar **no** es anulación fiscal y no requiere `pos:cancel`; **sin permiso nuevo** |
| Ver, retomar o descartar **ventas en espera de otros cajeros** de la **misma terminal** | **Solo Supervisor** (`POS_SUPERVISOR`) o admin `*:*` | `pos:supervisor` (`*:*` pasa) + `pos:create`; toggle **«Ver de otros cajeros»** (ámbito terminal actual); no se ven desde otra terminal |
| **Guardar un pedido o una cotización** desde el POS (modos **«Pedido»** / **«Cotización»**) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + **caja abierta** en la terminal + **cliente obligatorio**; crear **no** factura ni mueve stock/caja ni genera asiento; las excepciones de descuento/precio exigen el **autorizador supervisor** con `pos:supervisor` + `discounts:authorize` / `sales:price-override` (mismas reglas que la venta) |
| **Listar, imprimir y convertir** pedidos y cotizaciones **originados en el POS** (`«Pedidos y cotizaciones»`) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:view` para listar e imprimir; `pos:create` para convertir a pedido/venta; **sin permisos nuevos de Ventas**: el listado, la impresión y `to-order` van por `/pos` (no exigen `sales-orders:*`/`sales-quotations:*`); la **carga del pedido al carrito** usa `GET /sales-orders/:id` (`sales-orders:view`, que el `CAJERO` ya trae); la terminal activa acota la lista |
| Convertir una **cotización** del POS en **pedido** o cargar un pedido POS al carrito | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + **caja abierta**; **cotización → pedido** por el motor de Ventas (`to-order`, todo-o-nada); **pedido → venta** carga el pedido al carrito y cobra por el camino único `POST /pos`; la lista/acceso es de la **terminal activa** |
| Configurar el **vencimiento de ventas en espera** (`posParkedSaleTtlMinutes`, 5–10080 min; default 1440 = 24 h) | Administrador o rol con `settings` en escritura | Ajustes → POS, sección **POS — Ventas en espera** (`settings:edit`) |
| Configurar **Ajustes POS** (arqueo ciego, ventas menores, QR, crédito, tope de descuento, vencimiento de ventas en espera) | Administrador o rol con `settings` en escritura | Parametrización (`settings:edit`) |
| **Ver la contingencia offline** (configuración, catálogo cacheado, cola local y ventas de contingencia) | **Cajero** (`CAJERO`) o quien opere el POS; administración | `pos:view`: `GET /pos/offline/config`, `GET /pos/offline/bootstrap`, `GET /pos/offline/sales`; páginas **Contingencia offline** (`/pos-offline`) y **POS · Contingencia offline** (`/pos-contingency`). **Sin permiso nuevo** (cap. 13 §5.17) |
| **Configurar la contingencia offline** (habilitar, cliente de contingencia, tope por venta, máximo de ventas pendientes, antigüedad máxima, tarjeta/transferencia) | Administración del POS | `pos:edit` en **Contingencia offline** (`/pos-offline`): `PATCH /pos/offline/config` (audita `POS_OFFLINE_CONFIG`); ver con `pos:view`. La separación es de proceso/UI; no hay permiso nuevo (cap. 13 §5.17) |
| **Vender en contingencia y sincronizar la cola** | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + terminal asignada al actor para el `terminalId` del sync (`POST /pos/offline/sync`, lotes de 1 a 50). En el POS exige **caja abierta** y **catálogo** cacheado (cap. 13 §5.17, guía del cajero §4.14) |
| **Aceptar el precio de contingencia** (snapshot) en `PRICE_CHANGED`/`TAX_CHANGED` | **Solo Supervisor** con `pos:supervisor` + `sales:price-override` (o admin `*:*`) | `acceptSnapshotPrice: true` + `supervisor` en `POST /pos/offline/sync`; emite al precio/tasa del snapshot (`priceOverride`, motivo `Contingencia <offlineCode>`). Sin `sales:price-override` → `SUPERVISOR_FORBIDDEN`; sin credenciales → `SUPERVISOR_REQUIRED`; inválidas → `SUPERVISOR_INVALID`. Un cajero o un usuario con solo `sales:price-override` no autoriza |
| **Reasignar a la caja abierta** una venta `SESSION_CLOSED` / **descartar** una venta en conflicto | **Solo Supervisor** con `pos:supervisor` (o admin `*:*`), y **motivo** en el descarte | Reasignar: `sessionId` destino + `reassignSession: true` + `supervisor` en `POST /pos/offline/sync`. Descartar: `POST /pos/offline/sales/discard` con motivo (1..200) y `supervisor`; la venta queda `DISCARDED` (sin factura) y se audita `POS_OFFLINE_DISCARD` |
| Ver la **auditoría de contingencia** (`POS_OFFLINE_CONFIG`, `POS_OFFLINE_SYNC`, `POS_OFFLINE_DISCARD`) | Supervisor o administrador con acceso a auditoría | `audit-logs` en **Administración → Acceso → Logs de auditoría** |

> **Dimensiones automáticas (2026-12-19).** La ruta `settings/dimensions`, su opción del sidebar,
> las migas de pan y la pestaña **Automatización** usan el permiso **`dimensions`** (ya no
> `settings`): `dimensions:view` para ver, consultar la obligatoriedad y usar el **Simulador**;
> `dimensions:create` para crear reglas; `dimensions:edit` para editar/activar/desactivar/eliminar
> reglas y guardar la **Obligatoriedad**. Es el mismo permiso del CRUD de ejes, centros de costo y
> normas de reparto. Sin `dimensions:edit` el panel queda en **solo lectura**. La auditoría de la
> parametrización (`DIMENSION_RULE`, `DIMENSION_POLICY`) se consulta con `audit-logs` en
> **Administración → Acceso → Logs de auditoría**. Detalle en
> [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md).

> **Regla de excepciones del POS (habilitadores previos a Fase 2): solo autoriza un supervisor.**
> Toda excepción de la venta POS —**crédito sobre el cupo** (`credit:override`), **descuento manual
> sobre el tope** (`discounts:authorize`) y **precio manual** (`sales:price-override`)— exige un
> **autorizador supervisor**: **`pos:supervisor` + el permiso específico** (el admin `*:*` pasa).
> Si la venta trae `supervisor`, se validan sus credenciales y se le exigen **ambos**; si no viene,
> el vendedor solo autoriza si tiene `pos:supervisor` + el permiso. **Un vendedor con solo el
> permiso específico** (sin `pos:supervisor`, p. ej. un `USER` con `discounts:authorize` marcado en
> la matriz legacy) **recibe 403** y debe pedir credenciales de supervisor. `CAJERO` no tiene
> `pos:supervisor` ni los permisos específicos, así que no autoriza ninguna. El **checkout** pide
> supervisor para crédito y descuento **siempre**; para el **precio manual**, solo si el usuario no
> tiene `pos:supervisor` + `sales:price-override`. Los **permisos de los roles no cambian** en este
> lote (sin cambios de seed/backfill): `POS_SUPERVISOR` ya reúne ambos y `USER` no gana
> `pos:supervisor`. Detalle en [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **El Incremento 1.4 no eleva al `CAJERO`.** Los filtros nuevos del Reporte de caja no agregan
> permisos y la configuración del terminal no concede ninguno: `CAJERO` sigue sin
> `pos:supervisor`, `credit:override`, `discounts:authorize`, `sales:price-override`,
> `partners:create` ni `settings` en escritura. Detalle operativo en
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Límite declarado del RBAC actual (Fase 0, incrementos 1.1, 1.2-a, 1.2-b, 1.3-a, 1.3-b y 1.4
> del POS, y habilitadores previos a Fase 2; la unión no se toca).** Los permisos efectivos son
> la **unión** del rol base legacy (`User.role`: `ADMIN` o `USER`) y los roles de acceso activos.
> El default de `USER` conserva `sale-invoices:cancel`, `sales-credit-notes:create`, `pos:delete`
> e `incoming-payments:create`; asignar `CAJERO` **no los quita** (`pos:delete` es el permiso que
> exige eliminar/inactivar un terminal; crear/editar la ficha del terminal usa `pos:create`/
> `pos:edit`). En el POS, anular facturas y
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
> manual** exige un **autorizador supervisor**: `pos:supervisor` **y** `sales:price-override`
> (o admin `*:*`) y **motivo**. El seed **no** trae `discounts:authorize` ni `sales:price-override`
> en `USER`, y `CAJERO` no los concede; los tienen `POS_SUPERVISOR` (seed) y `ADMIN` (`*:*`).
> **`discounts:authorize` sí puede marcarse en la matriz legacy para el rol base `USER`**, pero
> **ya no alcanza para autorizar**: desde los habilitadores previos a Fase 2 el backend exige
> además **`pos:supervisor`**, que `USER` no tiene, así que la autoautorización por API recibe
> **403** y hay que pedir credenciales de supervisor. **El hueco anterior queda cerrado por el
> backend**; se mantiene la recomendación de **no** marcarlo en `USER` para POS (ver 2.3).
> `sales:price-override` no está en la matriz legacy; desde el **Incremento 1.4** sí está en el
> catálogo de `/roles` (junto con `credit:override` y `discounts:authorize`). **Ningún permiso de
> rol cambia en este lote** (sin cambios de seed/backfill).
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
> **Catálogo y backfill de las autorizaciones (Incremento 1.4).** Las tres autorizaciones
> `credit:override` (1.3-a), `discounts:authorize` y `sales:price-override` (1.3-b) se agregan al
> `POS_SUPERVISOR` del **seed** y, con el **Incremento 1.4**, se **publican en el catálogo de
> `/roles`** (`GET /permissions/catalog`): se ven y se asignan en **Administración → Acceso →
> Roles** (`PUT /roles/:id` con `permissions`). El catálogo incluye también **`pos:supervisor`**
> (desde 1.1) y, desde 1.4, **`pos:cancel`** y **`returns:manual`**/**`returns:replacement`**
> (ya estaban en el `POS_SUPERVISOR` del seed), para poder asignarlos desde **Roles**; no se
> conceden a `CAJERO` ni a `USER` por defecto. La pantalla de roles **conserva** además los permisos del rol que no
> estén en el catálogo. Una **migración de datos aditiva e idempotente**
> del 1.4 **backfillea** los roles de sistema existentes: agrega al `POS_SUPERVISOR` las tres si
> faltan, y al `CAJERO` `accounts:view` y `partners:view` si faltan; **nunca** agrega
> `pos:supervisor` ni las tres al `CAJERO`, no toca otros roles ni `USER`. **No se otorgan al
> `CAJERO` ni al rol base `USER`**: el `CAJERO` no las recibe, y el admin `*:*` las tiene por el
> comodín. Si en un tenant migrado faltara alguna, re-siembre el tenant o use un administrador
> `*:*`. **Sin migración de esquema en 1.3-b**: el modelo de datos de 1.3-b no cambia (las
> migraciones de 1.4 son la configuración del terminal y el backfill de roles).
>
> **Habilitadores previos a Fase 2 (mapeos explícitos y autorización solo por supervisor).**
> **No hay cambios de seed, backfill ni catálogo**: `POS_SUPERVISOR` ya tiene `pos:supervisor` +
> `credit:override` + `discounts:authorize` + `sales:price-override`; `CAJERO` no tiene ninguno.
> Lo que cambia es la **regla de autorización** (solo supervisor, ver la nota de excepciones del
> POS) y la **visibilidad de las cuentas** (la Caja del POS es el mapeo `INCOMING_PAYMENT / CASH`,
> no un ajuste del POS; no hay permisos nuevos para configurarla: se usan los de **Mapeos
> contables** y los maestros). Los roles de sistema conservan las descripciones del seed
> (`CAJERO` «Cajero de mostrador: …» y `POS_SUPERVISOR` «Supervisor de caja: …»; ver abajo); la
> Caja es **una sola por empresa** y el POS no tiene plan de cuentas propio.
>
> **Descripciones de los roles de sistema (seed y pantalla Roles).**
> `CAJERO`: «Cajero de mostrador: vende, abre y cierra caja, cobra (efectivo, tarjeta, transferencia, QR y abono del cliente), registra movimientos de caja y reimprime tickets; anular, acreditar, devolver, retirar/entregar efectivo, fiar sobre el cupo, descontar sobre el tope o cambiar el precio requieren autorización de un supervisor».
> `POS_SUPERVISOR`: «Supervisor de caja: autoriza anulaciones, notas de crédito y devoluciones, movimientos sensibles de caja (retiros y entregas), excepciones de crédito/fiado sobre el cupo, descuentos manuales sobre el tope y precios manuales; opera la caja y ve los reportes».
> El backfill solo las actualiza si estaban vacías o eran la descripción vieja por defecto.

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
> **Crédito y QR en la matriz (Incremento 1.3-a; catálogo en 1.4).** **`credit:override`** es una
> **autorización por rol** (módulo `credit`, acción `override`): la tiene `POS_SUPERVISOR` en el
> seed y `ADMIN` por `*:*`; `CAJERO` **no**. **No se publica en la matriz legacy** (no es un
> `@RequirePermission` de controller sino una autorización que evalúa el servicio de crédito);
> **desde el Incremento 1.4 sí está en el catálogo de `/roles`** (`GET /permissions/catalog`), así
> que se asigna desde **Roles**; la migración de 1.4 la backfillea en los `POS_SUPERVISOR`
> existentes. El **panel de cupo** del POS usa **`partners:view`** (módulo `partners`, que `CAJERO`
> ya tiene) y el **QR** usa `pos:create` y el ajuste **`posQrEnabled`**; ni el panel ni el QR
> agregan un permiso nuevo a la matriz.
>
> **Cliente y descuentos en los roles y en la matriz (Incremento 1.3-b; catálogo en 1.4).**
> **`discounts:authorize`** y **`sales:price-override`** son **autorizaciones por rol**, igual que
> `credit:override`: las tiene `POS_SUPERVISOR` en el seed y `ADMIN` por `*:*`; `CAJERO` **no**.
> **Desde el Incremento 1.4 están en el catálogo de `/roles`** (`GET /permissions/catalog`), donde
> se marcan/desmarcan para `POS_SUPERVISOR` u otro rol; la migración de 1.4 las backfillea en los
> `POS_SUPERVISOR` existentes. La pantalla de roles conserva además los permisos del rol que no
> estén en el catálogo.
>
> **En la matriz legacy de `Permisos`** (que solo edita los roles base `ADMIN`/`USER`):
> **`discounts:authorize` sí figura** como módulo **Descuentos** → acción **AUTORIZAR** (es también
> el permiso del tope de descuento de cabecera), mientras que **`sales:price-override` no**
> (no existen el módulo `sales` ni la acción `price-override` en la matriz; `credit:override`
> tampoco). **Ojo (hueco cerrado por el backend):** si se marca **Descuentos → AUTORIZAR** en el
> rol base **`USER`** de la matriz, todos los usuarios con ese rol base (incluido un cajero)
> tendrán `discounts:authorize` en el POS; **pero ya no podrán autorizar descuentos sobre el tope
> por API sin supervisor**: desde los habilitadores previos a Fase 2 el backend exige además
> **`pos:supervisor`** (que `USER` no tiene), así que la petición recibe **403** y hay que pedir
> credenciales de supervisor. La pantalla del POS ya pedía supervisor. **Se mantiene la
> recomendación de no activarlo en `USER`** para POS: el permiso no autoriza por sí solo y el
> seed no lo trae en `USER`. La matriz legacy **no cambia** en este lote.
>
> El **alta rápida de cliente** («+ Nuevo cliente») usa `pos:create` (módulo `pos`, que `CAJERO` ya
> tiene) mediante el endpoint acotado `POST /pos/customers`; **no** agrega `partners:create` ni un
> módulo nuevo a la matriz. El tope de descuento manual (`posLineDiscountMaxPct`, default 0) se
> edita con `settings:edit`, no es un permiso.
>
> **Terminal y Reporte de caja en los roles y en la matriz (Incremento 1.4).** La configuración
> del terminal (**almacén**, **serie de facturación** y **formato de impresión**) no agrega un
> módulo ni un permiso nuevos: se administra en la ficha del terminal (**Terminales POS**, con
> `pos` de creación/edición). El **Reporte de caja** sigue exigiendo **`pos:supervisor`** (no hay
> módulo `reports` ni permiso nuevo) y los filtros de **Sucursal**, **Estado de sesión** y
> **Producto** no cambian el permiso. La matriz legacy de **Permisos** no muestra `CAJERO` ni
> `POS_SUPERVISOR` (se editan en **Roles**).
>
> **Venta en espera en los roles y en la matriz (Incremento 2.1 de Fase 2).** **No hay permiso
> nuevo** ni cambios de catálogo, seed, backfill ni matriz: **aparcar, retomar y descartar** usan
> **`pos:create`** (que `CAJERO`, `POS_SUPERVISOR` y el admin ya tienen) y **listar/ver** usa
> **`pos:view`**. Cada cajero ve **lo suyo en la terminal actual**; un **supervisor**
> (`pos:supervisor` o `*:*`) puede ver, retomar y descartar lo de **otros cajeros de la misma
> terminal** con el toggle **«Ver de otros cajeros»** (ámbito terminal actual; sin `pos:supervisor`
> el backend responde con el mensaje de permiso). El admin `*:*` pasa la regla de supervisor y
> puede ver, retomar y descartar las de otros cajeros de la **terminal actual**. Una venta en
> espera pertenece a **una terminal y a un cajero**: el POS trabaja sobre la terminal activa (para
> otra, cambie de terminal; si el usuario no está asignado a esa terminal y no es admin `*:*`, el
> backend responde 403 `No tiene permiso para operar en esta terminal POS`). **Descartar no es anulación fiscal**
> (no hay factura que anular) y **no requiere `pos:cancel`**; `pos:cancel` sigue siendo el permiso
> de anulación de facturas. El **TTL** se configura con **`settings:edit`**
> (`posParkedSaleTtlMinutes`); no es un permiso. `CAJERO` sigue sin `pos:supervisor`,
> `credit:override`, `discounts:authorize`, `sales:price-override`, `partners:create` ni `settings`
> en escritura. Detalle operativo en
> [cap. 13 §5.10](13-pos.md#510-venta-en-espera-aparcar-retomar-y-descartar) y
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Pedido y cotización desde el POS en los roles y en la matriz (Incremento 2.2 de Fase 2).**
> **No hay permiso nuevo** ni cambios de catálogo, seed, backfill ni matriz: guardar un pedido
> (`POST /pos/orders`) o una cotización (`POST /pos/quotations`) usa **`pos:create`**; listar e
> imprimir (`GET /pos/sales-docs`, `GET /pos/sales-docs/:type/:id/pdf`) usa **`pos:view`**; y
> convertir (`POST /pos/quotations/:id/to-order`, carga del pedido al carrito) usa **`pos:create`**.
> **El cajero no gana permisos de Ventas**: no se le conceden `sales-quotations:*` ni la escritura
> de `sales-orders`; las pantallas de **Ventas** siguen con sus permisos (`sales-orders:*`,
> `sales-quotations:*`) y la matriz de Ventas **no cambia**. Los documentos originados en el POS se
> listan, imprimen y convierten a pedido por los endpoints **`/pos`** (sin exigir permisos de
> Ventas); la **carga del pedido al carrito** usa `GET /sales-orders/:id`, que exige
> `sales-orders:view` (el `CAJERO` ya lo trae; un rol armado solo con `pos:*` no cargará el
> pedido). En **Ventas** aparecen como cualquier pedido/cotización (con su numeración; el origen
> POS queda en las columnas del documento y la pantalla no muestra una etiqueta de origen). Las
> **excepciones** del carrito (descuento manual sobre el tope y precio manual) siguen exigiendo el
> **autorizador supervisor** (`pos:supervisor` + `discounts:authorize` o `sales:price-override`; el
> admin `*:*` pasa) y la autorización se revalida al convertir a venta. La lista y las acciones del
> POS trabajan sobre la **terminal activa** (`Terminal no encontrado` 404 / `No tiene permiso para
> operar en esta terminal POS` 403 si no está asignado). `CAJERO` sigue sin `pos:supervisor`,
> `credit:override`, `discounts:authorize`, `sales:price-override`, `partners:create` ni `settings`
> en escritura. Detalle operativo en
> [cap. 13 §5.11](13-pos.md#511-pedidos-y-cotizaciones-desde-el-pos) y
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Propina en el cobro en los roles y en la matriz (Incremento 2.3 de Fase 2).** **No hay
> permiso nuevo** ni cambios de catálogo, seed, backfill ni matriz: la propina la **registra y
> edita el cajero** en el checkout del POS con **`pos:create`** antes de completar la venta; no
> exige `pos:supervisor` ni `credit:override`/`discounts:authorize`/`sales:price-override`.
> **Anular** una factura con propina (que revierte la propina) sigue exigiendo `pos:supervisor` +
> `sale-invoices:cancel`; **Devolver / Acreditar** (la NC **no** revierte la propina) sigue
> exigiendo `pos:supervisor` + `sales-credit-notes:create`; el **Reporte de caja** y el arqueo
> ciego mantienen `pos:supervisor`. La propina **no agrega ajuste ni interruptor por empresa** y
> se deshabilita en ventas a crédito, facturas de reserva y ventas menores (lo revalida el
> backend, 400). `CAJERO` sigue sin `pos:supervisor`, `credit:override`, `discounts:authorize`,
> `sales:price-override`, `partners:create` ni `settings` en escritura. Detalle operativo en
> [cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2) y
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Impresión y cajón en los roles y en la matriz (Incremento 2.4 de Fase 2).** **No hay permiso
> ni rol nuevos** ni cambios de catálogo, seed, backfill ni matriz: `POST /pos/print-jobs` y
> `POST /pos/drawer/open` usan **`pos:create`** + terminal accesible (como el resto del POS). La
> **impresión por agente** (ESC/POS de rollo 58/80) y el **cajón** (automático o manual) los opera
> el **cajero** con `pos:create`; **configurar** la terminal —transporte, impresora, impresora del
> cajón, URL del agente, ancho del rollo, copias, cajón y apertura en cada cobro— sigue en
> **Terminales POS** (`pos:create`/`pos:edit`, la tarea es de administración, no un permiso
> nuevo), y **«Probar impresión»** se usa desde el formulario de la terminal. La **auditoría de
> aperturas** `POS_DRAWER_OPEN` se consulta con `audit-logs` en **Administración → Acceso → Logs de
> auditoría**; registra la apertura **ordenada** (con `source`, `invoiceId`, sesión, terminal,
> impresoras y motivo), no el éxito físico del pulso, y **no es un asiento contable**. `CAJERO`
> sigue sin `pos:supervisor`, `credit:override`, `discounts:authorize`, `sales:price-override`,
> `partners:create` ni `settings` en escritura. Detalle operativo en
> [cap. 13 §5.13](13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2) y
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Lealtad, cupones y regalos en los roles y en la matriz (Incremento 2.5 de Fase 2).** **No hay
> permiso ni rol nuevos** ni cambios de catálogo, seed, backfill ni matriz: **ver** la
> configuración, los cupones, el saldo de puntos y el **reporte de lealtad** usa **`pos:view`**
> (`GET /pos/loyalty/config`, `GET /pos/loyalty/coupons`,
> `GET /pos/loyalty/partners/:partnerId/balance`, `GET /pos/loyalty/report`); **configurar** el
> programa y **crear/editar/eliminar** cupones usa **`pos:edit`** (`PATCH /pos/loyalty/config`,
> `POST`/`PATCH`/`DELETE /pos/loyalty/coupons`); **aplicar** cupón, canjear puntos y agregar
> regalos (y la **vista previa**, `POST /pos/loyalty/preview`, y `POST /pos`) usa **`pos:create`**.
> **Cupón y puntos no exigen `pos:supervisor`** ni cuentan contra el tope del descuento manual; el
> **regalo manual** exige **`pos:supervisor`** cuando `manualGiftRequiresSupervisor = true`
> (default): credenciales de un supervisor con `pos:supervisor` en `supervisor` o el propio cajero
> si lo tiene; si falta, **403** `Para agregar regalos manuales se requiere autorización de
> supervisor.`; cada venta con regalos manuales deja `AuditLog` **`POS_LOYALTY_MANUAL_GIFT`**
> (`CREATE`, con la lista de regalos, el autorizador y si requería supervisor). La configuración
> deja **`POS_LOYALTY_CONFIG`**, los cupones **`POS_COUPON`** (`CREATE`/`UPDATE`/`DELETE`) y las
> reversiones por anulación/NC **`POS_LOYALTY_REVERSAL`**; todo se consulta con **`audit-logs`**.
> **Anular** y **Devolver / Acreditar** (que ahora revierten la lealtad) siguen con
> `pos:supervisor` + `sale-invoices:cancel` / `sales-credit-notes:create`; el **Reporte de caja**
> y el arqueo ciego mantienen `pos:supervisor`, y el **reporte de lealtad** no es el Reporte de
> caja. La pantalla **Lealtad y promociones** (`/pos-loyalty`) es tarea de administración: el seed
> del `CAJERO` trae `pos:edit` para operar la caja, pero no debe usarlo para configurar la
> lealtad. `CAJERO` sigue sin `pos:supervisor`, `credit:override`, `discounts:authorize`,
> `sales:price-override`, `partners:create` ni `settings` en escritura. Detalle operativo en
> [cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2), en la
> [guía de lealtad, cupones y regalos](../guides/guia-lealtad-cupones-pos.md) y en
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Delivery en los roles y en la matriz (Incremento 2.6 de Fase 2).** **No hay permiso ni rol
> nuevos** ni cambios de catálogo, seed, backfill ni matriz: el delivery reutiliza los permisos del
> POS. **Ver** la configuración, las zonas, los repartidores, el listado/detalle de repartos, el
> reporte y el **Comprobante de entrega** usa **`pos:view`** (`GET /pos/delivery/config`,
> `GET /pos/delivery/zones`, `GET /pos/delivery/couriers`, `GET /pos/deliveries`,
> `GET /pos/deliveries/:id`, `GET /pos/delivery/report`,
> `GET /pos/deliveries/:id/receipt`); **configurar** el programa y **crear/editar/eliminar** zonas
> y repartidores usa **`pos:edit`** (`PATCH /pos/delivery/config`, `POST`/`PATCH`/`DELETE
> /pos/delivery/zones` y `/pos/delivery/couriers`); **crear** el reparto, **avanzar estados**
> (`Preparar` / `En camino`), **entregar**, **marcar no entregado** y **cancelar** usan
> **`pos:create`** + **terminal accesible** + **caja abierta** (409 si no; listar, ver, reportar y
> comprobante no exigen sesión). La **anulación de la factura prepago** (al marcar no entregado o
> cancelar) exige credenciales de un **supervisor** con **`pos:supervisor`** y
> **`sale-invoices:cancel`** (flujo de anulación existente); si la anulación falla, el reparto
> **no** cambia de estado. La auditoría **`POS_DELIVERY`** (`CREATE` al crear y `UPDATE` en cada
> transición) y **`POS_DELIVERY_CONFIG`** (`UPDATE` al guardar la configuración) se consulta con
> **`audit-logs`**. El `CAJERO` conserva sus permisos y **no gana** `pos:supervisor` ni
> `sale-invoices:cancel`: la página **Delivery** (`/pos-delivery`) y los maestros de zonas y
> repartidores son tarea de administración (el seed del `CAJERO` trae `pos:edit` para operar la
> caja, pero no debe usarlo para configurar el delivery). Detalle operativo en
> [cap. 13 §5.15](13-pos.md#515-delivery-incremento-26-de-fase-2), en la
> [guía de delivery](../guides/guia-delivery-pos.md) y en
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Delivery avanzado (Incremento 2.6-b de Fase 2).** **No hay permiso ni rol nuevos** ni cambios
> de catálogo, seed, backfill ni matriz: las cuatro funciones opcionales (propina real, reserva de
> stock COD, tarifa por distancia y canal externo / apps) reutilizan los permisos del delivery.
> **Ver** la configuración, los repartos, el comprobante y el reporte usa **`pos:view`**; **configurar**
> los interruptores y campos nuevos (`courierTipReal`, `reserveStockOnCod`, `distanceFeeEnabled`,
> `distanceBaseKm`, `distanceFeePerKm`, `externalChannelsEnabled`, `appCommissionPct`) usa
> **`pos:edit`** (`PATCH /pos/delivery/config`, con `AuditLog` **`POS_DELIVERY_CONFIG`** `UPDATE` y
> `before`/`after`; sin cambios no audita); **crear/despachar/entregar/anular** un reparto con
> reserva de stock, distancia o canal APP usa **`pos:create`** + terminal accesible + **caja
> abierta**; la **anulación de la factura prepago** sigue exigiendo **`pos:supervisor` +
> `sale-invoices:cancel`**. El **`CAJERO`** conserva sus permisos y **no gana** `pos:supervisor` ni
> `pos:edit` para configurar; la página **Delivery** (`/pos-delivery`) es de administración. La
> auditoría **`POS_DELIVERY_CONFIG`** y la de los repartos (`POS_DELIVERY`) se leen con
> **`audit-logs`**. No hay cuentas, `EntryType` ni mapeos nuevos. Detalle operativo en
> [cap. 13 §5.19](13-pos.md#519-delivery-avanzado-incremento-26-b-de-fase-2) y en la
> [guía de delivery](../guides/guia-delivery-pos.md) §21–§27.

> **Cobro en moneda extranjera y caja por moneda (Incremento 2.7 de Fase 2).** **No hay permiso
> ni rol nuevos** ni cambios de catálogo, seed, backfill ni matriz: el cobro multi-moneda reutiliza
> los permisos del POS y los del módulo de **tipos de cambio** que ya existen. **Ver** la
> configuración de monedas, las tasas y el estado de cada moneda usa **`pos:view`** (`GET
> /pos/currency/config`, `GET /pos/currency/rates`; página **Monedas y tasas**, `/pos-currency`);
> **guardar** la configuración (monedas permitidas, política de tasa, vuelto, tope, pagos mixtos,
> equivalente) usa **`pos:edit`** (`PATCH /pos/currency/config`, con `AuditLog`
> **`POS_CURRENCY_CONFIG`** `UPDATE`); **cobrar en divisa** (efectivo, no-efectivo o mixto),
> **abrir/cerrar caja** con fondo y conteo por moneda y **registrar movimientos en divisa** usan
> **`pos:create`** + terminal accesible + **caja abierta** (`POST /pos`, `POST
> /pos-sessions/open`, `PATCH /pos-sessions/:id/close`, `POST /pos-sessions/:id/cash-movements`).
> **La tasa del día es del responsable de tasas:** un usuario o rol del **área contable/tesorería**
> con **`exchange-rates:create`** (cargar), **`exchange-rates:edit`** (corregir) y
> **`exchange-rates:view`** (leer), que se asigna desde **Administración → Acceso → Roles** o en la
> ficha del usuario; la tasa se carga en **Tesorería → Tipos de cambio** (`/exchange-rates`) y
> `/pos-currency` la muestra y permite cargarla si el usuario tiene el permiso (`canManageRates`).
> **El POS lee la tasa** (no la inventa) y la **congela** en cada pago. **El POS no se bloquea por
> la tasa:** el `exchange-rate.guard` del frontend deja operar las rutas del POS (`/pos*`,
> `/pos-currency`, `/pos-delivery`, `/pos-loyalty`, etc.) y los controllers mantienen
> `@SkipExchangeRate`; el POS opera en **moneda local** siempre y **bloquea solo los pagos en
> divisa** hasta que exista tasa según la política (`TODAY`/`LATEST`), con el aviso «Tasa del día
> pendiente para USD: solo se cobra en moneda local.»; el resto del ERP conserva su regla de tasa
> del día. La auditoría **`POS_CURRENCY_CONFIG`** (`UPDATE` con `before`/`after`) se consulta con
> **`audit-logs`**. Las monedas del POS son las **activas y no-index** del ERP (se excluyen las
> unidades de índice, `isIndexUnit`, p. ej. UFV); la **local** siempre se permite y la del sistema
> se identifica con `isSystemCurrency`/`settings.foreignCurrency`; la **facturación, CxC,
> revaluación y NC en moneda extranjera** quedan para **2.7-b**. El `CAJERO` conserva sus permisos:
> cobra en divisa y opera la caja con
> `pos:create`/`pos:view` y **no gana** `pos:supervisor`, `exchange-rates:*` ni `settings` en
> escritura; la página **Monedas y tasas** (`/pos-currency`) y la carga de tasas son tarea de
> **administración / responsable de tasas** (el seed del `CAJERO` trae `pos:edit` para operar la
> caja, pero no debe usarlo para configurar monedas; la separación es de **proceso/pantalla**, no
> de un permiso nuevo). El **`POS_SUPERVISOR`** no cambia: sigue viendo el arqueo ciego y el
> Reporte de caja (ahora con el desglose por moneda). Detalle operativo en
> [cap. 13 §5.16](13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2),
> en la [guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md) y en
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Facturación en moneda extranjera (Incremento 2.7-b de Fase 2).** **No hay permiso ni rol
> nuevos** ni cambios de catálogo, seed, backfill ni matriz: la facturación en divisa reutiliza los
> permisos del POS, del crédito y los del módulo de revaluación que ya existen. **Ver** la
> configuración de facturación, las tasas y el arqueo usa **`pos:view`** (`GET
> /pos/currency/config`, `GET /pos/currency/rates`; páginas **Monedas y tasas** y **Sesiones
> POS**); **guardar** la facturación en divisa (`foreignInvoicing`, `foreignInvoiceCurrencies`,
> `foreignInvoiceCredit`) usa **`pos:edit`** (`PATCH /pos/currency/config`, con `AuditLog`
> **`POS_CURRENCY_CONFIG`** `UPDATE` y los campos nuevos; sin cambios no audita); **facturar en
> divisa** (`POST /pos` con `invoiceCurrency`), **cobrar** sus pagos, **anular** y **acreditar**
> usan **`pos:create`** + terminal accesible + **caja abierta** y la **autorización de
> supervisor** de siempre: **`pos:supervisor` + `sale-invoices:cancel`** (anulación) o
> **`pos:supervisor` + `sales-credit-notes:create`** (NC). La **excepción de crédito** en divisa
> usa **`pos:supervisor` + `credit:override`** y motivo (auditoría **`CREDIT_OVERRIDE`**). La
> **revaluación** de la CxC en moneda extranjera usa **`fiscal-years:edit`**, que ya existe para
> **Revaluación por Diferencia de Cambio** (Informes → Reportes), y se asigna al área
> contable/tesorería desde **Administración → Roles**. La **tasa del día** sigue siendo del
> **responsable de tasas** (`exchange-rates:create`/`edit`/`view`). La auditoría
> **`POS_CURRENCY_CONFIG`**, **`CREDIT_OVERRIDE`**, la de la venta/anulación/NC y la del asiento
> de revaluación se consultan con **`audit-logs`**. El **`CAJERO`** conserva sus permisos:
> factura en divisa, cobra, anula/acredita con supervisor y opera la caja con
> `pos:create`/`pos:view`, y **no gana** `pos:edit`, `pos:supervisor`, `credit:override`,
> `sale-invoices:cancel`, `sales-credit-notes:create`, `fiscal-years:edit` ni
> `exchange-rates:*`; la página **Monedas y tasas** (sección **Facturación en moneda extranjera**)
> y la **revaluación** son tarea de administración / tesorería (la separación es de
> **proceso/pantalla**, no de un permiso nuevo). El **`POS_SUPERVISOR`** no cambia: autoriza
> anulación/NC, la excepción de crédito y sigue viendo arqueo ciego y Reporte de caja; el
> **ADMIN** (`*:*`) conserva todo. Detalle operativo en
> [cap. 13 §5.18](13-pos.md#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2), en la
> [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §20 y §24, y en
> [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).

> **Contingencia offline (Incremento 2.9 de Fase 2).** **No hay permiso ni rol nuevos** ni cambios
> de catálogo, seed, backfill ni matriz: la contingencia reutiliza los permisos del POS. **Ver** la
> configuración, el catálogo cacheado, la cola local y las ventas de contingencia usa **`pos:view`**
> (`GET /pos/offline/config`, `GET /pos/offline/bootstrap`, `GET /pos/offline/sales`; páginas
> **Contingencia offline** `/pos-offline` y **POS · Contingencia offline** `/pos-contingency`);
> **configurar** la contingencia (habilitar, cliente de contingencia —socio activo CLIENT/BOTH,
> obligatorio para habilitar—, tope por venta `maxOfflineSaleAmount`, máximo de ventas pendientes
> `maxPendingSales` 1..500, antigüedad máxima `maxOfflineAgeHours` 0..720, tarjeta
> `allowCard`/transferencia `allowTransfer`) usa **`pos:edit`** (`PATCH /pos/offline/config`, con
> `AuditLog` **`POS_OFFLINE_CONFIG`** `UPDATE`; sin cambios no audita); **vender en contingencia** y
> **sincronizar** la cola (`POST /pos/offline/sync`, lotes de 1 a 50, con el `terminalId` asignado
> al actor) usan **`pos:create`**; **descartar** (`POST /pos/offline/sales/discard`) usa
> **`pos:create`** + supervisor. Las resoluciones que cambian la venta exigen **supervisor**:
> **aceptar el snapshot** (`acceptSnapshotPrice`) pide **`pos:supervisor` +
> `sales:price-override`**; **reasignar** (`reassignSession`) y **descartar** piden
> **`pos:supervisor`** (o admin `*:*`). La página `/pos-offline` (configuración, catálogo y cola)
> es de **administración** (el seed del `CAJERO` trae `pos:edit` para operar la caja, pero no debe
> usarlo para configurar la contingencia; la separación es de proceso/UI, no de un permiso nuevo);
> `/pos-contingency` es la operación de contingencia (cajero). El **`CAJERO`** conserva sus
> permisos y **no gana** `pos:supervisor`, `sales:price-override`, `credit:override`,
> `discounts:authorize`, `exchange-rates:*`, `partners:create` ni `settings` en escritura; el
> **`POS_SUPERVISOR`** no cambia (conserva `pos:supervisor` + `sales:price-override` para aceptar
> el snapshot y `pos:supervisor` para reasignar/descartar; el Reporte de caja y el arqueo ciego
> siguen con `pos:supervisor`). Las auditorías **`POS_OFFLINE_CONFIG`** (configuración),
> **`POS_OFFLINE_SYNC`** (ventas sincronizadas; `changes.after` con `offlineCode`, `clientUuid`,
> `invoiceId`, `invoiceCode`, `total`, `soldAt`, `terminalId`, `sessionId`,
> `acceptedSnapshotPrice`, `reassignedSession`, `authorizedById`) y **`POS_OFFLINE_DISCARD`**
> (descarte; motivo y autorizador) se consultan con **`audit-logs`**. La **página de contingencia
> no requiere API al montar** si ya hay estado de contingencia; el POS solo muestra el botón
> **«Contingencia»** y el indicador de conexión con `enabled = true` y cliente configurado (con
> `enabled = false` el POS queda igual que en 2.7). Detalle operativo en
> [cap. 13 §5.17](13-pos.md#517-contingencia-offline-incremento-29-de-fase-2), en la
> [guía de contingencia offline](../guides/guia-offline-pos.md) y en la
> [guía del cajero §4.14](../guides/guia-cajero-pos.md#414-vender-sin-conexión-contingencia).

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
| Se quiere que el cajero use otro **almacén**, **serie de facturación** o **formato de impresión** en el POS | No es un permiso ni se asigna en la ficha del usuario: se configura en la **terminal** (**Ventas → Punto de venta → Terminales POS**). La terminal manda sobre el almacén del usuario; la serie de la terminal no aplica a la venta menor (`POS-`). | Configure **Almacén**, **Serie de facturación** y **Formato de impresión** en la terminal (cap. 13 §2); si no se configuran, valen el almacén del usuario, la serie del motor y rollo. |
| No se puede guardar la terminal: «El almacén "…" pertenece a la sucursal …» / «La serie "…" pertenece a la sucursal …» | El almacén o la serie configurados son de otra sucursal del terminal. | Elija un almacén de la sucursal del terminal y una serie global o de esa sucursal (o deje el campo vacío); al cambiar la sucursal, la pantalla limpia los incompatibles (cap. 13 §2). |
| El cajero no ve el esperado/desglose de su caja abierta ni el **Reporte de caja** | Es el comportamiento esperado: con **arqueo ciego** activo, el cajero no ve el esperado, la diferencia ni el desglose hasta cerrar (el Z los publica); el reporte de caja exige `pos:supervisor`. El supervisor con `pos:supervisor` ve el arqueo y el reporte (cap. 13, §9 y §10). Si no debe ocultarse, desactive **Arqueo ciego** en Ajustes → POS. |
| Se perdió la contraseña de un administrador | Otro administrador debe restablecerla desde la ficha del usuario. |
| Un cajero no puede devolver un abono en efectivo desde el POS (no hay **caja abierta** en la terminal, o el usuario no tiene `incoming-payments:create`; **no** es un permiso nuevo: «Devolver abono» usa `incoming-payments:create` y en efectivo exige caja abierta) | Abra caja en el POS o reembolse por **Transferencia (banco)**; revise que el rol tenga `incoming-payments` ver/crear. |
| No aparece **Anular movimiento** en un **Reembolso de abono** (es el comportamiento esperado: el movimiento `REFUND` **no se anula desde caja**, ni siquiera con `pos:supervisor`; el saldo a favor ya se devolvió al cliente) | No se anula; si fue un error, avise al supervisor. El importe sigue restando en el esperado. |
| No aparece la casilla **«Reingresar al stock»** en una línea de **Devolver / Acreditar** (la línea es un servicio/no inventariable o la factura es una **FRV**: la columna dice **«No aplica»**) | Es el comportamiento esperado; no mueve stock. La devolución física de una FRV se registra en **Ventas → Devoluciones**. |
| No aparece el **panel de cupo** en el checkout (o `GET /credit/partners/:id` responde 403) | El usuario no tiene **`partners:view`** (el `CAJERO` ya lo trae). | Asigne el rol `CAJERO` o un rol con `partners:view`; cierre sesión y vuelva a entrar. |
| Un `POS_SUPERVISOR` no puede autorizar una **excepción de crédito** (el POS responde «El supervisor no tiene permiso para autorizar excepciones de crédito (credit:override).») | Su rol no tiene **`credit:override`**: la migración de datos de 1.4 lo backfillea en los `POS_SUPERVISOR` existentes; si falta, el rol se editó sin el permiso o el tenant no se migró. | Verifique en **Roles** que `POS_SUPERVISOR` tenga `credit:override` (ya está en el catálogo de `/roles`); si falta, **re-siembre** el tenant o use un administrador `*:*`. |
| Un cajero intenta autorizar la excepción de crédito con sus credenciales | `CAJERO` **no tiene `credit:override`** ni `pos:supervisor`: es el comportamiento esperado. | Llame a un `POS_SUPERVISOR` (con `credit:override`) o a un administrador; el cajero no autoriza excepciones. |
| Un vendedor con `credit:override` (o `discounts:authorize` / `sales:price-override`) **pero sin `pos:supervisor`** intenta autorizar una excepción y recibe **403** | Regla de los habilitadores previos a Fase 2: **toda excepción exige un autorizador supervisor** (`pos:supervisor` + el permiso específico; `*:*` pasa). El permiso específico ya no alcanza por sí solo (p. ej. `USER` con `discounts:authorize` marcado en la matriz legacy). | Pida las credenciales de un `POS_SUPERVISOR` (que reúne `pos:supervisor` + el permiso) o de un administrador `*:*`. No asigne `pos:supervisor` al cajero; separe quien opera y quien autoriza. |
| No encuentro `credit:override` en **Administración → Acceso → Roles** | Hasta 1.3-a no se publicaba en el catálogo; **desde el Incremento 1.4** está en `/roles` (módulo `credit`, acción `override`) y en `POS_SUPERVISOR`. | Actualice la aplicación/recargue; en **Roles**, edite `POS_SUPERVISOR` y verifique que `credit:override` esté marcado. Si falta, re-siembre el tenant o use un administrador `*:*`. |
| Se editó `POS_SUPERVISOR` en `/roles` y dejó de poder autorizar excepciones de crédito | Si se guardó el rol con una versión anterior a 1.4 (que no mostraba el permiso) o se desmarcó la casilla, pudo quitarse. | Desde 1.4 el catálogo incluye `credit:override` y la pantalla conserva los permisos fuera de catálogo; re-siembre el tenant o use un administrador `*:*`, y vuelva a marcar la casilla. |
| No aparece **«+ Nuevo cliente»** en el POS | El usuario no tiene `pos:create` (el `CAJERO` lo trae; el botón se ofrece solo a quien puede vender): asigne un rol con `pos:create`. El alta rápida usa el endpoint POS acotado (`POST /pos/customers`) y **no** requiere `partners:create`. |
| Un cajero puede crear el cliente mínimo pero no editarlo ni cargarle cupo | Es el comportamiento esperado: `CAJERO` **no tiene `partners:create`** y el POS no edita el maestro. Edite la ficha y el **Límite de crédito** en **Datos Maestros → Partners** (cap. 04). |
| Un cajero no puede autorizar un **descuento manual sobre el tope** ni un **precio manual** | `CAJERO` no tiene `discounts:authorize` ni `sales:price-override`: es el comportamiento esperado. Llame a un `POS_SUPERVISOR` (con el permiso) o a un administrador `*:*`; el cajero no autoriza con sus credenciales. |
| Un vendedor con solo `discounts:authorize` o solo `sales:price-override` (sin `pos:supervisor`) recibe 403 al autorizar | El backend exige **`pos:supervisor` + el permiso específico**; un permiso específico aislado ya no autoriza. | Llame a un supervisor que tenga ambos (o a un admin `*:*`); la excepción se autoriza con credenciales de supervisor. |
| Un `POS_SUPERVISOR` no puede autorizar un **descuento sobre el tope** («El supervisor no tiene permiso para autorizar descuentos manuales sobre el tope (discounts:authorize).») ni un **precio manual** («El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).») | Su rol no tiene **`discounts:authorize`** / **`sales:price-override`**: la migración de datos de 1.4 las backfillea en los `POS_SUPERVISOR` existentes; si faltan, el rol se editó sin ellas o el tenant no se migró. | Verifique en **Roles** que `POS_SUPERVISOR` tenga `discounts:authorize` (módulo `discounts`) y `sales:price-override` (módulo `sales`), ya en el catálogo de `/roles`; si faltan, **re-siembre** el tenant o use un administrador `*:*`. |
| No encuentro `discounts:authorize` ni `sales:price-override` en **Administración → Acceso → Roles** | Hasta 1.3-b no se publicaban en el catálogo; **desde el Incremento 1.4** están en `/roles` (módulos `discounts` y `sales`) y en `POS_SUPERVISOR`. | Actualice la aplicación/recargue; en **Roles**, edite `POS_SUPERVISOR` y verifique las casillas. Si faltan, re-siembre el tenant o use un administrador `*:*`. |
| Se editó `POS_SUPERVISOR` en `/roles` y dejó de poder autorizar descuentos o precios manuales | Si se guardó el rol con una versión anterior a 1.4 (que no mostraba los permisos) o se desmarcaron las casillas, pudieron quitarse. | Desde 1.4 el catálogo incluye `discounts:authorize` y `sales:price-override`, y la pantalla conserva los permisos fuera de catálogo; re-siembre el tenant o asigne un administrador `*:*`, y vuelva a marcar las casillas. |
| «Abre la caja para aparcar una venta.» al aparcar | No hay una sesión de caja abierta en la terminal: abra caja (cap. 13 §3) y vuelva a aparcar; retomar y descartar no exigen caja abierta en el backend. |
| No aparece **«Aparcar venta»** o está deshabilitado | Carrito vacío, sin caja abierta, una operación en curso o el rol no tiene `pos:create`: agregue artículos, abra caja y revise el rol. |
| «La venta en espera ya fue retomada.» / «La venta en espera fue descartada.» / «La venta en espera expiró.» | La venta en espera cambió de estado (la retomó o descartó otro, o venció por TTL): refresque la lista («En espera (N)»); si expiró, vuelva a armar el carrito. |
| «Solo un supervisor puede ver las ventas en espera de otros cajeros.» (403) | Se pidió el ámbito de terminal («Ver de otros cajeros») sin `pos:supervisor`: use un `POS_SUPERVISOR` o admin `*:*`; el cajero solo ve, retoma y descarta las suyas en la terminal actual. |
| «La venta en espera pertenece a otro cajero: solo un supervisor puede operarla.» (403) | Se intentó retomar o descartar la venta en espera de otro cajero sin `pos:supervisor`: pida a un supervisor de la misma terminal que la opere. |
| Al retomar: «No se puede retomar la venta en espera porque estos artículos ya no están disponibles para la venta: <códigos>.» (409) o «No se pudo cargar: <código>» | Uno o más artículos ya no están disponibles. Con el 409 la venta en espera **sigue ACTIVE** (todo-o-nada), el carrito no se reemplaza y la lista se refresca; «No se pudo cargar» es la ruta defensiva si el carrito se cargó y una línea falló. No hay retomar parcial: venda el resto con una venta nueva y descarte la original, o descártela y rearme el carrito. |
| «El artículo <code> no está disponible para la venta» al aparcar | Una línea del carrito referencia un artículo ya no disponible: quite la línea o cámbiela por una vendible y recargue el POS si cambió de estado. |
| «No hay ventas en espera en esta terminal.» en el modal | Es el estado vacío del ámbito actual (no es un error): aparque una venta o active «Ver de otros cajeros» (requiere `pos:supervisor`) si esperaba ver la de otro cajero. |
| El cajero no ve en **Ventas → Documentos** el pedido o la cotización que guardó desde el POS | Es el comportamiento esperado: el cajero **no gana permisos de Ventas** (`sales-quotations:*` ni escritura de `sales-orders`); las pantallas de Ventas conservan su matriz. Use **«Pedidos y cotizaciones»** en el POS (listar, imprimir, convertir a pedido o a venta) con `pos:view`/`pos:create`; el documento sí está en Ventas para quien tenga el permiso del módulo, con su numeración (el origen POS queda en las columnas del documento; cap. 13 §5.11). |
| No aparece **«Pedidos y cotizaciones»** en el POS o el cajero recibe **403** al listar/imprimir (`GET /pos/sales-docs`, `GET /pos/sales-docs/:type/:id/pdf`) | El rol no tiene `pos:view`, o la terminal no está asignada al usuario. Asigne un rol con `pos:view`/`pos:create` (el `CAJERO` ya los trae) y la terminal en **TERMINALES POS ASIGNADAS** (cap. 13 §12). |
| El cajero no puede **guardar** un pedido o una cotización, o **convertir** | Faltan `pos:create`, la **caja abierta** en la terminal, un **cliente seleccionado** o la excepción de descuento/precio requiere supervisor. Abra caja, seleccione un cliente activo y pida la autorización de un `POS_SUPERVISOR` con `pos:supervisor` + `discounts:authorize` o `sales:price-override`; no se otorga ningún permiso nuevo al cajero (cap. 13 §5.11). |
| No aparece el bloque **Propina** o está deshabilitado en el checkout | La venta tiene un pago a **crédito**, la factura es de **reserva** o es una **venta menor** (el motivo se muestra junto al bloque); **no es un permiso**. Quite la propina o la restricción: la registra el cajero con `pos:create`, sin permiso nuevo (cap. 13 §5.12). |
| Un cajero no puede registrar la **propina** y recibe 400/403 | El 400 es una **prohibición** (crédito/reserva/venta menor) o una **validación** del monto/forma de pago; el 403 sería falta de `pos:create`. Corrija la propina (monto ≥ 0, hasta 2 decimales, forma de pago válida) o quite la restricción; si es 403, asigne `pos:create` (el `CAJERO` lo trae). No requiere `pos:supervisor` ni permisos de excepción (cap. 13 §5.12). |
| La **NC** no revirtió la propina y se esperaba que la devolviera | Es el comportamiento esperado: la NC **no revierte la propina**; solo la **anulación** de la factura la revierte. Si corresponde devolver también la propina, **anule** la factura (dentro del plazo, con `POS_SUPERVISOR` + `sale-invoices:cancel`); la NC sigue exigiendo `pos:supervisor` + `sales-credit-notes:create` (cap. 13 §5.12, §7.3). |
| No aparece el botón **«Abrir cajón»** en el POS | La terminal activa no tiene **La terminal tiene cajón** (`drawerEnabled`); no es un permiso | Habilite el cajón en **Terminales POS → Impresión y cajón**; el botón y la apertura automática dependen de esa configuración (cap. 13 §5.13) |
| **«Abrir cajón»** está deshabilitado con «Abre la caja para abrir el cajón» | No hay **sesión abierta** del usuario en la terminal; no es un permiso | Abra caja en la terminal (cap. 13 §3); el cajón automático y el manual exigen caja abierta |
| Un cajero no puede **imprimir** o **abrir el cajón** y recibe **403** | Falta `pos:create` o el usuario no está asignado a la terminal | Asigne un rol con `pos:create` (el `CAJERO` lo trae) y la terminal en **TERMINALES POS ASIGNADAS**; **no hay permiso nuevo** para imprimir ni para el cajón (cap. 13 §5.13) |
| **400** `La terminal no tiene cajón configurado.` / **409** `Abre la caja para abrir el cajón.` / **400** `La terminal no abre el cajón automáticamente en cada cobro.` / **404** `La factura no es una factura del POS de esta terminal.` | Apertura de cajón en terminal sin cajón, sin caja abierta, con apertura automática desactivada o con factura ajena; no es un permiso | Corrija la configuración/caja/factura; la venta no se bloquea por el cajón (cap. 13 §5.13) |
| El cajero no puede **configurar** la impresora/cajón de la terminal | La configuración se hace en **Terminales POS** (`pos:create`/`pos:edit`); la separación de tareas es de proceso/UI, no un permiso nuevo | Configure en **Terminales POS** (sección **Impresión y cajón**); use **«Probar impresión»** en edición; no asigne esa tarea al cajero |
| No se encuentra la **auditoría de aperturas de cajón** | Se consulta `POS_DRAWER_OPEN` en **Administración → Acceso → Logs de auditoría** con `audit-logs`; se registra la apertura **ordenada**, no el éxito físico del pulso | Busque el evento `POS_DRAWER_OPEN` (`source` `sale`/`manual`, motivo, factura); si el agente falló después, la intención consta y el POS mostró el aviso |
| El cajero no ve el **Reporte de caja** ni la auditoría | El reporte exige `pos:supervisor`; la auditoría exige `audit-logs`. La impresión/cajón no cambia esos permisos | Use un `POS_SUPERVISOR`/admin para el reporte y la auditoría; el cajero opera impresión/cajón con `pos:create` |
| No aparecen los controles de **lealtad** en el POS o el cajero no ve el saldo de puntos (`Puntos: N`) | El **programa de lealtad** está apagado/no configurado, o el usuario no tiene `pos:view`; no es un permiso nuevo: active el programa en **Lealtad y promociones** (`/pos-loyalty`, `pos:edit`); el cajero opera con `pos:view`/`pos:create` (cap. 13 §5.14). |
| Un cajero **no puede configurar la lealtad** ni crear/editar cupones | La pantalla **Lealtad y promociones** exige `pos:edit`; el seed del `CAJERO` lo trae para operar la caja, pero la configuración es tarea de administración (proceso/UI, no un permiso nuevo): configure la lealtad y los cupones desde administración y no asigne esa tarea al cajero. |
| Un cajero **no puede agregar un regalo manual** y recibe **403** `Para agregar regalos manuales se requiere autorización de supervisor.` | `manualGiftRequiresSupervisor = true` (default) y falta un supervisor con `pos:supervisor` (o el cajero no lo tiene): pida credenciales de un `POS_SUPERVISOR` o admin `*:*`; **no hay permiso nuevo** (cap. 13 §5.14). |
| Un **cupón no se puede eliminar**: **409** `El cupón ya tiene canjes registrados; desactívelo en lugar de eliminarlo.` | El cupón tiene redenciones registradas (`PosCouponRedemption`); el backend no permite borrarlo: **desactívelo** (`active = false`) desde **Lealtad y promociones → Cupones**; conserva el historial (cap. 13 §5.14). |
| El **reporte de lealtad** no aparece o el cajero recibe **403** | El reporte de lealtad usa `pos:view` (`GET /pos/loyalty/report`); **no** es el Reporte de caja (que sigue siendo `pos:supervisor`) ni un permiso nuevo: asigne `pos:view` (el `CAJERO` lo trae) para el Resumen de lealtad; el Reporte de caja sigue siendo de supervisor (cap. 13 §5.14). |
| No se encuentra la **auditoría de lealtad** (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`, `POS_LOYALTY_REVERSAL`) | Se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría**: busque el evento por su tipo; la configuración, los cupones, el regalo manual y la reversión quedan trazados. |
| No aparece el modo **Delivery** en el POS — el programa está apagado o no configurado (`enabled = false`); no es un permiso | Pida a administración que active **«Habilitar delivery»** en **Delivery → Configuración** (`pos:edit`), guarde y recargue el POS (cap. 13 §5.15). |
| Un cajero **no puede crear ni operar repartos** y recibe **409** `Abre la caja para registrar el delivery.` / `Abre la caja para registrar la entrega.` — no hay sesión `OPEN` del usuario en la terminal; crear, avanzar, entregar, no entregado y cancelar exigen caja abierta (no es un permiso) | Abra caja en la terminal (cap. 13 §3); listar, ver, reportar y descargar el comprobante no exigen sesión (cap. 13 §5.15). |
| Un cajero **no puede configurar el delivery**, las zonas ni los repartidores — la página **Delivery** (`/pos-delivery`) exige `pos:edit` y es tarea de administración (proceso/UI, no un permiso nuevo): el seed del `CAJERO` trae `pos:edit` para operar la caja, pero no la configuración | Configure el programa, las zonas y los repartidores desde administración; el cajero opera repartos con `pos:create` (cap. 13 §5.15). |
| Un cajero **no puede anular la factura prepago** de un reparto o recibe **403** — la anulación de la factura prepago (no entregado o cancelar) exige un **supervisor** con **`pos:supervisor` + `sale-invoices:cancel`** (flujo existente); no hay permiso nuevo | Llame a un `POS_SUPERVISOR` con `sale-invoices:cancel` o a un administrador `*:*`; si la anulación falla, el reparto **no** cambia de estado (cap. 13 §5.15). |
| El **reporte de delivery** no aparece o el cajero recibe **403** — el reporte de delivery usa `pos:view` (`GET /pos/delivery/report`); **no** es el Reporte de caja (que sigue siendo de `pos:supervisor`) ni un permiso nuevo | Asigne `pos:view` (el `CAJERO` ya lo trae) para el **Resumen** de delivery; el Reporte de caja sigue siendo de supervisor (cap. 13 §5.15). |
| No aparece el cobro en **moneda extranjera** en el POS o el cajero no puede cobrar en divisa — el programa está apagado (`enabled = false` o sin fila), la moneda no está habilitada o falta la tasa; **no es un permiso** | Pida a administración que active **«Habilitar cobro en moneda extranjera»** y marque la moneda en **Monedas y tasas** (`/pos-currency`, `pos:edit`), y al **responsable de tasas** que cargue la tasa del día (`exchange-rates:create`); el cajero cobra con `pos:create` y la moneda local sigue disponible (cap. 13 §5.16). |
| Un cajero **no puede configurar las monedas** (página **Monedas y tasas**, `/pos-currency`) — exige `pos:edit` y es tarea de administración (el seed del `CAJERO` trae `pos:edit` para operar la caja, pero no la configuración; no es un permiso nuevo) | Configure monedas y política en **Monedas y tasas** desde administración; el cajero opera con `pos:view`/`pos:create` (cap. 13 §5.16). |
| Un cajero **no puede cargar ni editar la tasa del día** — la carga exige **`exchange-rates:create`** (y editar, `exchange-rates:edit`), que tiene el **responsable de tasas**; no es un permiso nuevo ni el POS lo otorga | Asigne `exchange-rates:create`/`edit` a un usuario o rol del área contable/tesorería desde **Administración → Roles**; el cajero solo lee la tasa y cobra en moneda local mientras falta (cap. 13 §5.16, cap. 10 §5.9). |
| El POS avisa `Tasa del día pendiente para USD: solo se cobra en moneda local.` o el pago en divisa responde **400** `No existe el tipo de cambio del día entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` — falta la tasa del par `USD → BOB` para hoy (`TODAY`) o no hay ninguna con fecha `≤` hoy (`LATEST`); **no es un permiso** y el POS sigue operando en moneda local | Cargue la tasa en **Tesorería → Tipos de cambio** (`exchange-rates:create`) o pídala al responsable de tasas; mientras tanto cobre en **Bs** (cap. 13 §5.16, cap. 10 §5.9). |
| No se encuentra la **auditoría** del cambio de monedas — la configuración de monedas deja **`POS_CURRENCY_CONFIG`** (`UPDATE` con `before`/`after`) y se consulta con **`audit-logs`** en **Administración → Acceso → Logs de auditoría**; los cambios de tasas están en la auditoría del módulo de tipos de cambio | Busque el evento `POS_CURRENCY_CONFIG` con `audit-logs`; asigne `audit-logs` si el usuario no lo tiene (cap. 13 §5.16). |
| No se encuentra la **auditoría de delivery** (`POS_DELIVERY`, `POS_DELIVERY_CONFIG`) — se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría**; `POS_DELIVERY` registra el alta y cada transición (con `from`/`to`, repartidor, factura, motivo y `attempts`) y `POS_DELIVERY_CONFIG` el guardado de la configuración | Busque el evento por su tipo; la anulación de la factura prepago deja además la auditoría de la anulación (cap. 13 §5.15). |
| No aparece **«Distancia (km)»** o **«Canal del reparto»** en el modal de reparto, o **400** `La tarifa por distancia no está habilitada.` / `El canal de apps externas no está habilitado.` — la opción está apagada en **Delivery → Configuración** (o se envió distancia con la tarifa apagada); **no es un permiso** | Pida a administración activar **«Habilitar tarifa por distancia»** o **«Habilitar canales externos / apps»** en **Delivery → Configuración** (`pos:edit`); el cajero opera con `pos:create` (cap. 13 §5.19). |
| Un cajero **no puede configurar el delivery avanzado** (interruptores de propina real, reserva COD, distancia, apps en **Delivery → Configuración**) — exige `pos:edit` y es tarea de administración; **no es un permiso nuevo** | Configure desde administración; el cajero crea/entrega con `pos:create` y lee con `pos:view` (cap. 13 §5.19). |
| Un cajero **no puede anular la factura prepago** de un reparto con las opciones nuevas y recibe **403** — la anulación exige **`pos:supervisor` + `sale-invoices:cancel`** (flujo existente, sin permiso nuevo) | Llame a un `POS_SUPERVISOR` con el permiso o a un administrador `*:*` (cap. 13 §5.19). |
| No se encuentra la **auditoría** del delivery avanzado — la configuración deja **`POS_DELIVERY_CONFIG`** (`UPDATE`, `before`/`after` con los campos nuevos); cada reparto deja **`POS_DELIVERY`** `CREATE`/`UPDATE` (con `channel`/`externalApp`/`distanceKm`/`courierTipStatus` en el alta/transiciones) | Busque el evento con `audit-logs` en **Administración → Acceso → Logs de auditoría**; asigne `audit-logs` si el usuario no lo tiene (cap. 13 §5.19, guía de delivery §21–§27). |
| No aparece **«Factura en»** en el checkout o la divisa figura con `sin tasa vigente` — la facturación en moneda extranjera está apagada (`foreignInvoicing = false`), no hay divisas facturables o falta la tasa; **no es un permiso** | Pida a administración que active **«Habilitar facturación en moneda extranjera»** en **Monedas y tasas** (`pos:edit`) y al responsable de tasas que cargue la tasa (`exchange-rates:create`); mientras tanto facture/cobre en moneda local (cap. 13 §5.18). |
| Un cajero **no puede configurar la facturación en moneda extranjera** (sección **Facturación en moneda extranjera** de **Monedas y tasas**, `/pos-currency`) — exige `pos:edit` y es tarea de administración; **no es un permiso nuevo** | Configure la facturación en divisa desde administración; el cajero factura y cobra con `pos:create` y lee con `pos:view` (cap. 13 §5.18). |
| Un cajero **no puede anular ni acreditar una factura en divisa** y recibe **403** — la anulación exige **`pos:supervisor` + `sale-invoices:cancel`** y la NC **`pos:supervisor` + `sales-credit-notes:create`** (flujo existente, sin permiso nuevo) | Llame a un `POS_SUPERVISOR` con el permiso o a un administrador `*:*`; la anulación, la NC y el reembolso son en la **divisa** de la factura (cap. 13 §5.18). |
| Un cajero **no puede vender a crédito en divisa** y el POS pide supervisor — el crédito en moneda extranjera está apagado (`foreignInvoiceCredit = false`), no hay cliente identificado o el cupo/política bloquea; la excepción se autoriza con **`pos:supervisor` + `credit:override`** y motivo, auditada `CREDIT_OVERRIDE` | Active **«Permitir crédito (fiado) en moneda extranjera»** (`pos:edit`), seleccione un cliente identificado o pida la autorización de un `POS_SUPERVISOR` con `credit:override`; el **cupo se mide en Bs** (equivalente base) (cap. 13 §5.18, cap. 10 §5.11). |
| Un usuario **no puede revaluar** la CxC en moneda extranjera (la pantalla **Revaluación por Diferencia de Cambio** responde 403 o no está en el menú) — exige **`fiscal-years:edit`**, el permiso existente del módulo de revaluación; no es un permiso nuevo | Asigne `fiscal-years:edit` a un usuario o rol del área contable/tesorería desde **Administración → Roles**; el cajero no revalúa (cap. 10 §5.11, cap. 13 §5.18). |
| No se encuentra la **auditoría** de la facturación en moneda extranjera — la configuración deja **`POS_CURRENCY_CONFIG`** con los campos nuevos; la excepción de crédito `CREDIT_OVERRIDE`; la venta/anulación/NC su auditoría de documento; la revaluación su asiento | Busque el evento con `audit-logs` en **Administración → Acceso → Logs de auditoría**; asigne `audit-logs` si el usuario no lo tiene (cap. 13 §5.18, cap. 10 §5.11). |
| No aparece el botón **«Contingencia»** ni el indicador de conexión en el POS — La contingencia está apagada (`enabled = false` o sin fila) o falta el cliente de contingencia; **no es un permiso** | Pida a administración que la active y configure en **Contingencia offline** (`/pos-offline`, `pos:edit`); con la contingencia apagada el POS queda igual que siempre (cap. 13 §5.17). |
| Un cajero **no puede configurar la contingencia** (página **Contingencia offline**, `/pos-offline`) — La configuración exige `pos:edit` y es tarea de administración (el seed del `CAJERO` lo trae para operar la caja, pero no debe usarlo para configurar la contingencia; no es un permiso nuevo) | Configure la contingencia desde administración; el cajero opera con `pos:view`/`pos:create` (cap. 13 §5.17). |
| Un cajero **no puede sincronizar** la cola y recibe **403** `No tiene permiso para vender en esta terminal POS.` — El `terminalId` del sync no está asignado al usuario (o no tiene `pos:create`) | Asigne la terminal en **TERMINALES POS ASIGNADAS** y un rol con `pos:create` (el `CAJERO` lo trae); el sync exige la terminal del actor (cap. 13 §5.17). |
| Un cajero **no puede aceptar el precio de contingencia**, reasignar ni descartar — Esas acciones exigen **supervisor**: aceptar el snapshot pide `pos:supervisor` + `sales:price-override`; reasignar y descartar piden `pos:supervisor` (o admin `*:*`). `CAJERO` no autoriza | Llame a un `POS_SUPERVISOR` (que reúne `pos:supervisor` + `sales:price-override`) o a un admin `*:*`; el modal pedirá sus credenciales (cap. 13 §5.17). |
| Un **supervisor** no puede aceptar el precio de contingencia (`SUPERVISOR_FORBIDDEN`; `El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).`) — Su rol no tiene `sales:price-override`, o el usuario con ese permiso no tiene `pos:supervisor` | Verifique en **Roles** que el supervisor tenga `pos:supervisor` y `sales:price-override` (o use un admin `*:*`); un vendedor con solo `sales:price-override` no autoriza ni reasigna ni descarta (cap. 13 §5.17, cap. 05 §2). |
| **`SUPERVISOR_REQUIRED`** (`Aceptar el precio de contingencia requiere autorización de supervisor.` / `Reasignar la sesión de caja requiere autorización de supervisor.`) o **`SUPERVISOR_INVALID`** (`Credenciales del supervisor inválidas`) al resolver un conflicto — Faltan credenciales de supervisor o son inválidas/inactivas | Escriba **Usuario del supervisor** y **Contraseña** en el modal; el error se muestra en el modal y no se cierra la venta; reintente (cap. 13 §5.17). |
| No se puede **cerrar caja** y aparece `Hay N ventas de contingencia pendientes de sincronizar en esta terminal; sincronízalas antes de cerrar la caja.` — La terminal tiene cola local de contingencia pendiente en este navegador; el cierre se bloquea (no es un permiso) | Sincronice la cola y resuelva los conflictos (o descarte con supervisor); el cierre se habilita con la cola vacía (cap. 13 §5.17, cap. 10 §5.10). |
| Un cajero ve ventas de contingencia en conflicto y no sabe por qué no se emiten — Los conflictos (`PRICE_CHANGED`, `TAX_CHANGED`, `STOCK_INSUFFICIENT`, `SESSION_CLOSED`, `ITEM_UNAVAILABLE`, `LIMIT_EXCEEDED`, `EXPIRED`, `TOTALS_MISMATCH`, `PAYMENT_MISMATCH`, `INVALID_SOLD_AT`, `INVALID_OFFLINE_CODE`, `OFFLINE_CODE_DUPLICATED`, `DISCARDED`) no abortan el lote y requieren resolución; `ERROR`/red dejan la venta pendiente | Revise la tabla de conflictos de la [guía de contingencia offline](../guides/guia-offline-pos.md) §9: reintentar tras reponer stock, aceptar el snapshot (supervisor + `sales:price-override`), reasignar la caja abierta (supervisor) o descartar con supervisor y motivo; el `ERROR`/red se reintenta (cap. 13 §5.17). |
| No se encuentra la **auditoría de contingencia** (`POS_OFFLINE_CONFIG`, `POS_OFFLINE_SYNC`, `POS_OFFLINE_DISCARD`) — Se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría**: la configuración (`POS_OFFLINE_CONFIG`), cada venta sincronizada (`POS_OFFLINE_SYNC`) y cada descarte (`POS_OFFLINE_DISCARD`); `POS_OFFLINE_SYNC` guarda en `changes.after` `offlineCode`, `clientUuid`, factura, total, `acceptedSnapshotPrice`, `reassignedSession` y `authorizedById` | Busque el evento por su tipo; asigne `audit-logs` si el usuario no lo tiene (cap. 13 §5.17). |
