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
   - **Contraseña \*** (mínimo 6 caracteres).
   - **Rol \*** — perfil base: **Usuario** o **Administrador**.
   - **Sucursal por defecto** — «La sucursal a la que está asignado este usuario». **Asígnela siempre**: los documentos se crean con la sucursal del usuario y sin sucursal el sistema no puede determinarla.
   - **Almacén por defecto** — almacén que usará al crear documentos (se elige dentro de la sucursal).
   - **Empleado** (opcional) — la persona que usa la cuenta; se puede cambiar sin cambiar el usuario.
3. En **ROLES DE ACCESO** active los roles adicionales que necesite (los roles definen qué formularios puede usar; un usuario puede tener varios).
4. En **RESTRICCIÓN DE ALMACENES** marque los almacenes permitidos. Solo aplica cuando la restricción por almacén está habilitada en la configuración; **los administradores no están restringidos**.
5. En **TERMINALES POS ASIGNADAS** marque las terminales que podrá usar y elija la **Terminal POS por defecto** (debe estar entre las asignadas).
6. En **PERMISOS DE FACTURACIÓN** active **Permite vender sin factura** y/o **Permite comprar sin factura** solo a quien corresponda; permiten desmarcar «Con factura» en cotizaciones.
7. En **VISIBILIDAD DE PESTAÑAS (ARTÍCULOS)** defina si el usuario ve las pestañas **Costos**, **Descuentos** e **Impuestos** en los artículos. Aplica solo a usuarios con rol **Usuario**; los administradores siempre ven todas las pestañas.
8. Pulse **Crear usuario**.

![Nuevo usuario](img/66-usuario-nuevo.png)

**Resultado esperado:** el usuario aparece **Activo** en el listado y puede iniciar sesión con la contraseña definida.

### 1.2 Editar, desactivar y restablecer contraseña

1. Abra el usuario desde el listado (acción **Ver/Editar**).
2. La ficha se abre en modo **«Ver usuario»**. Pulse **Editar** para modificarla.
3. La ficha muestra los mismos bloques que el alta, más **ESTADO** con el interruptor **Usuario activo** («Controla si el usuario puede iniciar sesión en el sistema»).
4. **Nueva contraseña (dejar vacío para no cambiar):** escriba una nueva solo si va a restablecerla.
5. Guarde los cambios y vuelva al listado.

![Ficha de usuario (vendedor1)](img/67-usuario-detalle.png)

> **Recomendación:** en lugar de eliminar usuarios, **desactívelos** con el interruptor de estado. Así conserva la trazabilidad de los documentos que emitieron.

### 1.3 Errores típicos de usuarios

| Síntoma | Causa | Solución |
|---------|-------|----------|
| «El botón Crear usuario está deshabilitado» | Faltan campos obligatorios (Nombre, Usuario, Contraseña, Rol). | Completar los campos marcados con \*. |
| «El usuario ya existe» | El login está repetido. | Elegir otro nombre de usuario. |
| «La contraseña debe tener al menos 6 caracteres» | Contraseña demasiado corta. | Usar una contraseña de 6 o más caracteres. |
| El usuario no puede crear documentos | No tiene **sucursal por defecto** u **almacén** asignado, o no tiene permiso sobre el módulo. | Asignar sucursal/almacén y revisar el rol (apartado 2). |
| El usuario no ve una pantalla | Su rol no tiene el permiso del módulo. | Agregar el permiso al rol o asignarle un rol adecuado. |
| El usuario no puede ver costos/descuentos en artículos | Los controles de **VISIBILIDAD DE PESTAÑAS** están apagados. | Activarlos en la ficha del usuario. |

---

## 2. Roles

**Ruta:** `Administración → Acceso → Roles` (URL `/roles`).

Un rol agrupa permisos por módulo y acción («estilo licencia ERP: Profesional, Financiera, Logística, CRM…»). En UAT2 existen dos roles de **sistema**:

| Rol | Código | Descripción | Permisos |
|-----|--------|-------------|----------|
| Administrador | `ADMIN` | Acceso total al sistema | 1 permiso (`*:*`) |
| Usuario | `USER` | Rol base del usuario | 0 permisos propios |

Los roles de sistema **no se pueden renombrar ni borrar**; **sí se editan sus permisos** (salvo el acceso total del `ADMIN`, que no requiere permisos individuales).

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

Muestra una **matriz de solo lectura** con una pestaña por rol (`ADMIN`, `USER`) y, en las filas, los módulos agrupados por área (**Administración**, etc.). Las columnas son las **acciones**: **VER**, **CREAR**, **EDITAR**, **ACTUALIZAR**, **ELIMINAR**, **CONFIRMAR**, **CANCELAR**, **CERRAR**, **EXPORTAR**, **GESTIONAR**, **ENVIAR**, **ENTREGAR**, **CONTAR**, **AJUSTAR**, **APROBAR**, **RECHAZAR**, **SINCRONIZAR**, **AUTORIZAR** y **TODO**. Las casillas marcadas indican los permisos efectivos del rol.

![Matriz de permisos por rol](img/70-permisos-matriz.png)

> **Cómo leerla:** los módulos de la columna izquierda son los mismos que usan los permisos del sistema (`items`, `partners`, `sale-invoices`, etc.). La matriz sirve para **auditar** qué puede hacer cada rol de un vistazo; para **cambiar** permisos se usa la edición del rol (2.2).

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
3. **Contraseñas:** mínimo 6 caracteres; use contraseñas largas y distintas de las de otros sistemas; cámbielas ante cualquier sospecha.
4. **Cuentas de servicio:** para usuarios de consulta o integración, cree cuentas propias con permisos de solo lectura y desactívelas cuando ya no se usen.
5. **Desactivar en lugar de borrar:** conserva el historial y evita documentos huérfanos.
6. **Revisar accesos periódicamente:** repase usuarios activos, roles y la matriz de permisos; revoque lo que ya no corresponda.
7. **Auditoría:** consulte **Administración → Acceso → Logs de auditoría** para revisar la actividad del sistema.
8. **Super Administrador reservado:** úselo solo para tareas de plataforma y mantenga sus credenciales fuera del alcance de los usuarios de la empresa.

---

## 6. Errores típicos de este capítulo (resumen)

| Síntoma | Solución rápida |
|---------|-----------------|
| Un usuario nuevo no puede entrar | Verificar que esté **Activo** y que la contraseña cumpla el mínimo. |
| Un usuario ve el menú pero una pantalla le da error de permisos | Revisar el permiso del módulo/acción en su rol (2.2–2.3). |
| Un usuario no puede emitir documentos | Asignar **sucursal** y **almacén** por defecto; revisar restricción de almacenes. |
| Cambié permisos y el usuario sigue igual | Pedirle que **cierre sesión y vuelva a entrar** para refrescar sus permisos. |
| No puedo borrar un rol | Es un rol de sistema: solo se editan sus permisos. |
| Se perdió la contraseña de un administrador | Otro administrador debe restablecerla desde la ficha del usuario. |
