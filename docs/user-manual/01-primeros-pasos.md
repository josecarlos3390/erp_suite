# 01 — Primeros pasos

**Objetivo:** entrar al sistema, orientarse en la navegación y conocer las preferencias personales (contraseña, tema, densidad y ayuda) antes de empezar a cargar información.

**Requisitos:** un usuario activo entregado por el administrador y la dirección web del ERP. En el entorno de UAT: `http://localhost:4200`, empresa **Comercial UAT2 S.R.L.** (`default`).

**Permisos:** ninguna pantalla de este capítulo exige un permiso especial; todo usuario activo puede entrar, ver su perfil y cerrar sesión.

---

## 1. Entrar al sistema

El ingreso tiene **dos pasos**: primero se elige la empresa y después se escriben las credenciales.

### Paso 1 — Elegir la empresa

1. Abra la dirección del ERP en el navegador.
2. La pantalla **«Seleccionar empresa»** lista las empresas a las que puede acceder. Cada tarjeta muestra el nombre, el identificador interno (por ejemplo `default`) y una flecha.
3. Si hay varias empresas, use el buscador **«Buscar empresa...»** para filtrar.
4. Haga clic sobre la tarjeta de la empresa.

![Selección de empresa](img/01-login-empresa.png)

**Resultado esperado:** se muestra el formulario de credenciales con el nombre de la empresa elegida y un enlace **«Volver a empresas»**.

### Paso 2 — Escribir usuario y contraseña

1. Escriba su **Usuario** (campo `usuario`).
2. Escriba su **Contraseña** (campo que muestra puntos).
3. Pulse **Acceder**.

![Formulario de credenciales](img/02-login-credenciales.png)

**Resultado esperado:** el sistema abre el **Dashboard** con el mensaje de bienvenida y su nombre en la esquina superior derecha.

> **Credenciales de ejemplo del entorno de UAT** (no usar en producción): `admin` / `admin123`, `vendedor1` / `Vendedor123`, `comprador1` / `Comprador123`.

### Errores típicos al entrar

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Mensaje **«Credenciales inválidas»** en rojo bajo los campos | Usuario o contraseña incorrectos. | Vuelva a escribir la contraseña (verifique mayúsculas y que el teclado no esté en otro idioma). Si persiste, pida al administrador un restablecimiento. |
| La pantalla de empresas no muestra su empresa | La empresa está inactiva, el usuario pertenece a otra empresa o la dirección del sistema es incorrecta. | Confirme con el administrador el identificador de la empresa y la dirección correcta. |
| Mensaje **«Límite de solicitudes excedido»** tras varios intentos | El inicio de sesión admite un máximo de 5 intentos por minuto desde la misma red. | Espere un minuto y vuelva a intentar. No repita el intento en bucle. |
| Después de entrar aparece **«Tasas de cambio»** con un aviso de bloqueo | Falta la tasa de cambio del día (USD → BOB). | Ver el apartado 7 de este capítulo y el capítulo 2, sección de monedas y tasas. |

![Error de credenciales inválidas](img/75-error-login.png)

---

## 2. Navegar por el sistema

### La barra lateral (menú)

La barra lateral izquierda contiene **Dashboard**, **Alertas** y una serie de grupos que se despliegan al hacer clic: Trabajo, Informes, Ventas, Compras, Finanzas, Tesorería, Producción, Inventario, Datos Maestros, Catálogo Comercial, Ecommerce, Carga Masiva y Administración.

1. Haga clic en un grupo (por ejemplo **Finanzas**) para desplegar sus opciones.
2. Haga clic en la opción deseada (por ejemplo **Plan de Cuentas**).
3. El grupo activo queda resaltado y la ruta actual se refleja en la **miga de pan** de la cabecera (`Inicio / Finanzas / ...`).
4. El botón **«<»** de la cabecera **colapsa o expande** la barra lateral para ganar espacio de trabajo.

![Menú lateral con grupos desplegables](img/04-menu-lateral.png)

> **Nota:** en la parte inferior de la barra lateral se muestra la sucursal activa (en UAT2, `SUC-01 — Casa Matriz`). Los documentos que cree quedarán asociados a esa sucursal; si su usuario tiene más de una, podrá cambiarla ahí si el sistema lo permite.

### El Dashboard

El **Dashboard** es la pantalla de inicio. Muestra:

- **Indicadores del mes:** ventas del mes, compras del mes, cobranza pendiente, deuda por pagar y stock bajo.
- **Cotizaciones abiertas** y su monto total.
- **Top artículos vendidos (mes)**.
- **Acceso rápido** a las tareas más usadas (nueva cotización, cotizaciones, pedidos, entregas, partners, artículos).
- Más abajo, el **estado del sistema** y los avisos.

En la esquina superior derecha de la pantalla de inicio se muestran las **alertas** (por ejemplo, facturas por vencer). Cada una se puede cerrar con la **×**; el icono de campana de la cabecera abre la pantalla de **Alertas**.

![Dashboard](img/03-dashboard.png)

### Búsqueda global

1. Pulse **Ctrl + K** o haga clic en el campo **«Buscar...»** de la cabecera.
2. Se abre la pantalla **«Búsqueda global»**: escriba el nombre o código de un **partner, artículo o documento** y pulse **Buscar**.

![Búsqueda global](img/05-busqueda-global.png)

---

## 3. El menú de usuario

Haga clic en el botón con su **avatar y nombre** (arriba a la derecha) para abrir el menú:

- **Mi perfil:** datos personales y cambio de contraseña.
- **Cerrar sesión:** finaliza la sesión y vuelve a la pantalla de empresas.

![Menú de usuario](img/06-menu-usuario.png)

---

## 4. Mi perfil y cambio de contraseña

**Ruta:** menú de usuario → **Mi perfil** (también `http://localhost:4200/profile`).

La pantalla muestra la tarjeta del usuario (nombre, rol, fecha de alta y estado **Activo**) y dos bloques:

- **Datos personales:** Nombre, Usuario, Email y Rol. El usuario y el rol los administra el administrador; aquí se consultan.
- **Cambiar contraseña:** tres campos — **Contraseña actual**, **Nueva contraseña** («Mínimo 6 caracteres») y **Confirmar nueva contraseña**.

![Mi perfil y cambio de contraseña](img/12-mi-perfil.png)

### Pasos para cambiar la contraseña

1. Abra **Mi perfil**.
2. En **Cambiar contraseña**, escriba su **contraseña actual**.
3. Escriba la **nueva contraseña** (mínimo 6 caracteres).
4. Repítala en **Confirmar nueva contraseña**.
5. Pulse **OK** (barra inferior) para guardar.

**Resultado esperado:** el sistema confirma el cambio y la nueva contraseña se usa en el próximo inicio de sesión.

> **Nota de verificación:** en este manual *no* se cambió la contraseña de `admin` para no alterar el entorno de UAT. Los campos y el botón se verificaron en la pantalla real.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| El botón de guardar no responde | La contraseña nueva tiene menos de 6 caracteres o la confirmación no coincide. | Revise la longitud y que los dos campos nuevos sean idénticos. |
| «Contraseña actual incorrecta» | La contraseña actual no es la vigente (por ejemplo, otro administrador la cambió). | Use la contraseña vigente o pida el restablecimiento al administrador. |

---

## 5. Modo claro / oscuro y densidad

La **apariencia** se cambia desde la cabecera y es una preferencia **de su navegador**, no de la empresa:

1. **Tema:** pulse el interruptor de tema. En modo claro se muestra **«Oscuro»** (al pulsar pasa a oscuro) y en modo oscuro se muestra **«Claro»**. La elección se recuerda en el navegador.
2. **Densidad:** pulse **«Densidad: ...»** y elija entre **Compacta** (filas y campos más juntos), **Cómoda** (espaciado intermedio) o **Espaciosa** (más aire entre campos).

![Dashboard en modo oscuro](img/07-modo-oscuro.png)

![Selector de densidad](img/08-menu-densidad.png)

La misma preferencia de densidad también está en **Administración → Configuración → Parametrización**, sección **INTERFAZ** («Densidad de la interfaz»), donde además se ven el país, idioma y zona horaria de la empresa (sección **REGIONAL**).

![Preferencia de interfaz en Parametrización](img/09-configuracion-interfaz.png)

---

## 6. Ayuda dentro de la aplicación

- **Centro de ayuda:** pulse el icono **?** de la cabecera. Se abre el panel con:
  - **índice** («Todas las secciones...») para saltar a un tema,
  - **buscador** «Buscar temas...»,
  - pestañas **Todos**, **Favoritos**, **General**, **Ventas**, **Compras**, **Stock**, **Contab.**, **Config.** y **Herram.**,
  - listado de temas desplegables (Introduccion, Centro de configuración, Dashboard y Navegacion, Seguridad y Acceso, Configuracion General, Personalización sin código, Socios de Negocio, Articulos y Catalogo, Almacenes y Sucursales, Ventas, etc.).
- **Ayuda contextual:** en muchas pantallas, junto al título hay un **icono de ayuda** que abre el Centro de ayuda directamente en el tema de esa pantalla (por ejemplo en **Almacenes**).

![Centro de ayuda](img/10-centro-ayuda.png)

![Ayuda contextual abierta desde Almacenes](img/11-ayuda-contextual.png)

---

## 7. Bloqueo por falta de tasa de cambio

Cuando la empresa tiene **moneda secundaria** (en UAT2, USD), el sistema exige la **tasa de cambio del día** para operar. Si no existe:

1. Después de iniciar sesión, el sistema redirige a **Tesorería → Tipos de Cambio**.
2. Aparece una banda de advertencia: **«Bloqueo del sistema: Debes configurar el tipo de cambio USD → BOB para hoy antes de operar. Configura la tasa del día para desbloquear todas las operaciones.»**
3. Mientras la tasa no exista, las demás pantallas no permiten operar con normalidad.

**Solución:** crear la tasa del día (ver capítulo 2, «Monedas y tasas de cambio»). Una vez guardada, el bloqueo desaparece automáticamente.

![Aviso de bloqueo por falta de tasa del día](img/13-bloqueo-tasa-requerida.png)

---

## 8. Cerrar sesión

1. Abra el menú de usuario (avatar, arriba a la derecha).
2. Pulse **Cerrar sesión**.

**Resultado esperado:** vuelve a la pantalla **«Seleccionar empresa»** y la sesión queda cerrada. Si comparte el equipo, cierre siempre la sesión al terminar.

---

## 9. Resumen de errores típicos de este capítulo

| Síntoma | Solución rápida |
|---------|-----------------|
| «Credenciales inválidas» | Revisar usuario/contraseña; esperar si se superó el límite de intentos. |
| La empresa no aparece en la selección | Verificar empresa y usuario con el administrador. |
| Aviso de tasa de cambio requerida | Cargar la tasa del día en Tesorería → Tipos de Cambio. |
| No veo una opción del menú | Su rol no tiene el permiso; solicitarlo al administrador (capítulo 5). |
| La pantalla se ve muy comprimida o muy amplia | Cambiar la densidad o el zoom del navegador (Ctrl + 0 para restablecer). |
