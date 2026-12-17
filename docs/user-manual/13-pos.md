# 13 · POS: punto de venta, caja y tickets

> **Tomo 2 — Operación y reportes.** Este capítulo documenta el **POS genérico estándar** del
> ERP en su **Fase 0**, su **Incremento 1.1 «caja completa»** y su **Incremento 1.2-a
> «post-venta financiera (NC parcial desde el POS)»** (vigentes desde el lote del **2026-12-16**):
> terminales, apertura y cierre de caja, **movimientos de caja**, venta, **factura directa** y
> **factura con entrega pendiente**, pedidos, facturas y reservas, **anular vs NC por plazo**,
> **NC parcial** (líneas y cantidades, motivo, supervisor y saldo a favor), **Corte X** y
> **Cierre Z** con reimpresión sellada, **arqueo ciego**, **reporte de caja**, ventas menores y
> roles del cajero.
>
> **Alcance de esta edición.** Siguen **planificados y no implementados**: **devoluciones
> físicas y cambio** desde el POS, reembolso en tarjeta desde el modal de post-venta y elección
> de «no reingresar stock» por línea (incremento 1.2-b); crédito/fiado y pago parcial, QR, alta
> rápida de clientes, tope de descuento y precio manual (incremento 1.3); terminal con
> almacén/serie/impresión (incremento 1.4). No los use como si existieran; el detalle está en
> [`docs/plans/plan-pos-estandar.md`](../plans/plan-pos-estandar.md).
>
> **Capturas.** Las capturas de este capítulo no se regeneraron en los lotes de Fase 0 e
> incrementos 1.1 y 1.2-a. Las capturas de capítulos anteriores (por ejemplo la de sesiones en el
> capítulo 10) pueden mostrar la interfaz previa —etiquetas «Normal»/«Reserva», la tabla de
> sesiones sin las columnas **Esperado** y **Diferencia** o sin los movimientos y la
> reimpresión—. Los textos, botones y columnas descritos aquí son los vigentes; cuando no hay
> una captura actual se indica.

---

## 1. Antes de empezar

### 1.1 Qué es el POS y cómo encaja en el ERP

El **POS (Punto de Venta)** es la pantalla de venta rápida del mostrador y la caja del turno. No
es un ERP aparte: **usa los mismos motores** de precios, ofertas, impuestos, stock, contabilidad,
cobros y libros que el resto del sistema.

- **Venta directa:** emite una **Factura de Venta (FVE)**; mueve inventario de inmediato (la
  entrega es la propia factura).
- **Venta con entrega pendiente:** emite una **Factura de Reserva de Venta (FRV)**; **no** mueve
  inventario; la mercadería se entrega después con una **Entrega**, que es la que descarga stock.
  La FRV es la factura final de ese circuito: **no** se emite una FVE posterior.
- **Cobros:** cada pago se registra como cobro (Efectivo, Tarjeta, Transferencia o Abono del
  cliente) y se aplica a la factura; los pagos se pueden **mezclar**.
- **Caja:** el turno se abre con un **saldo inicial** y se cierra con el **efectivo contado**; el
  sistema calcula **esperado**, **diferencia** y **desglose por método de pago**.
- **Movimientos de caja:** entradas y salidas de efectivo **ajenas a la venta** del turno
  (**Ingreso**, **Egreso**, **Retiro** y **Entrega de turno**) que se registran en la sesión
  abierta y ajustan el **esperado**; un movimiento no se edita ni se borra, se **anula** con
  motivo y supervisor.
- **Post-venta financiera (Devolver / Acreditar):** sobre una factura o reserva **activa** de la
  pestaña **Facturas** se puede emitir una **Nota de Crédito parcial** (líneas y cantidades,
  motivo y autorización de supervisor). La regla de plazo es la del ERP: **dentro del plazo de
  anulación** (por defecto hasta el día 9 del mes siguiente) corresponde **Anular**; **fuera del
  plazo** corresponde la **NC** (con el tope configurable de días). La NC reutiliza el motor de
  NC (mismo asiento e IVA; no hay asiento propio del POS); si la factura estaba cobrada, la parte
  cobrada queda como **saldo a favor** del cliente, reembolsable con **Devolver abono** o
  aplicable como **Abono del cliente** (§7.4).
- **Arqueo ciego (opcional):** si se activa en Ajustes → POS (`Administración → Configuración →
  Parametrización`), el cajero no ve el esperado, la
  diferencia ni el desglose por método antes de contar y cerrar; el supervisor sí.
- **Reporte de caja:** en **Sesiones POS**, totales del rango por cajero, método de pago y
  producto, con resumen de movimientos por tipo y exportación CSV/PDF (solo supervisores).
- **Impresión:** el comprobante («ticket») es el **PDF** de la factura/FRV en formato **rollo**;
  el PDF **carta** sigue disponible. Se imprime desde el navegador.

**Rutas del menú:** `Ventas → Punto de venta`:

| Opción | URL | Para qué |
|---|---|---|
| **POS** | `/pos` | Vender y cobrar; abrir caja, Corte X, consultar facturas/pedidos. |
| **Terminales POS** | `/pos-terminals` | Alta y edición de terminales (código, nombre, sucursal, estado). |
| **Sesiones POS** (pantalla **Sesiones de Caja**) | `/pos-sessions` | Abrir/cerrar caja, ver detalle, Corte X/Cierre Z, movimientos de caja, ventas menores y pestaña **Reporte de caja** (supervisores). |

> **Cómo abrir el detalle de una sesión.** En **Sesiones POS**, haga clic en la fila de la sesión
> (o púlsela con Enter) para abrir su detalle: arqueo, desglose, **movimientos de caja**,
> **Corte X** y **Cierre Z**. Los botones de la fila hacen su acción propia: en una sesión
> **abierta**, **Cerrar caja** abre el cierre y **Corte X** imprime el corte sin cerrar; en una
> **cerrada**, **Ver detalle**.

> **No confunda el POS con el módulo de ventas.** La factura, la nota de crédito y el cobro que
> nacen en el POS quedan en los mismos listados y reportes que los documentos creados desde
> **Ventas → Documentos** y **Tesorería → Pagos Recibidos**. La venta con entrega pendiente se
> completa después en el módulo de ventas. La **NC parcial** ya se emite desde el POS en la
> pestaña **Facturas** (§7.4); la **devolución física** y el **cambio** desde el POS llegan en el
> incremento 1.2-b: hoy la devolución física se registra en **Ventas → Devoluciones** (cap. 06).
> Los **movimientos de caja** no son ventas ni compras: afectan el **arqueo** de la sesión y el
> **reporte de caja** y, con contabilidad activa, generan su asiento de Caja contra la
> contrapartida (§4).

### 1.2 Requisitos para operar

Antes de abrir caja y vender, verifique:

| Requisito | Qué debe existir | Dónde se configura |
|---|---|---|
| **Rol** | `CAJERO` para operar (incluye `accounts:view`, necesario para elegir la **cuenta de contrapartida** de los movimientos de caja); `POS_SUPERVISOR` (o un administrador) para autorizar anulaciones, notas de crédito (incluida la **NC parcial** de **Devolver / Acreditar**), **Retiros/Entregas de turno**, **anulación de movimientos** y ver el **arqueo ciego** y el **Reporte de caja**. | Administración → Acceso → Roles y ficha del usuario (cap. 05). |
| **Terminal asignada** | Una terminal POS activa de la sucursal, asignada al usuario; el POS solo muestra las terminales asignadas (los administradores ven todas las activas, pero para abrir caja deben estar asignados). | Datos Maestros → Usuarios → **TERMINALES POS ASIGNADAS**; y Ventas → Punto de venta → Terminales POS. |
| **Sucursal y almacén** | El usuario debe tener **sucursal** y **almacén por defecto**. El almacén del POS es el **almacén por defecto del usuario** y debe pertenecer a la **sucursal del terminal**. | Ficha del usuario; Datos Maestros → Sucursales/Almacenes. |
| **Caja abierta** | Una **sesión** abierta en la terminal (saldo inicial en efectivo). | POS (botón **Abrir caja**) o Sesiones POS. |
| **Tasa del día** | Si la empresa tiene moneda secundaria (por ejemplo USD), la **tasa de cambio del día** debe estar cargada. Sin ella el sistema bloquea la operación. | Tesorería → Tipos de Cambio (cap. 10). |
| **Series** | La serie de facturación vigente para la fecha; la resuelve el sistema. Sin serie no se puede emitir la factura (la venta menor usa numeración de control hasta consolidarse, ver §11). | Administración → Configuración → Series de numeración (cap. 02). |
| **Clientes y artículos** | Cliente activo (o el **consumidor final** configurado); artículos activos y vendibles; lote/serie si el artículo los maneja. | Datos Maestros → Partners/Artículos (cap. 04). |
| **Ventas menores (opcional)** | Si su empresa usa el régimen del Art. 16: consolidación activada, umbral y **cliente genérico**. | Administración → Configuración → Parametrización (ver §11). |
| **Contabilidad (si está activa)** | Plan de cuentas con la cuenta de **Caja** mapeada (**`INCOMING_PAYMENT / CASH`**, la misma que usa el efectivo cobrado en el POS) y cuentas de contrapartida válidas. Sin ese mapeo, el movimiento de caja se rechaza. | Contabilidad → Mapeo de cuentas / Plan de cuentas. |
| **Arqueo ciego (opcional)** | Interruptor **Arqueo ciego** apagado por defecto; si se activa, el cajero no ve el esperado hasta cerrar. | Administración → Configuración → Parametrización, sección **POS — Arqueo ciego** (§9). |

> **Almacén del POS.** El terminal **no** elige almacén, serie ni impresora. El POS toma el
> **almacén por defecto del usuario** y el backend verifica que pertenezca a la sucursal del
> terminal. Si el usuario no tiene almacén o el almacén es de otra sucursal, la venta se rechaza:
> corrija la ficha del usuario antes de operar.

### 1.3 Permisos que se usan

| Pantalla / acción | Permiso |
|---|---|
| POS, terminales, sesiones (ver/operar) | `pos` con `view`, `create`, `edit` |
| Abrir/cerrar caja | `pos:create` / `pos:edit` |
| Vender | `pos:create` |
| Anular desde el POS (dentro del plazo) | `pos:create` + credenciales de un supervisor con `pos:supervisor` y `sale-invoices:cancel` |
| **Devolver / Acreditar** (NC parcial desde el POS) | `pos:create` + credenciales de un supervisor con `pos:supervisor` y `sales-credit-notes:create`; el `CAJERO` no la ejecuta |
| Configurar plazo de anulación y días de la NC | `settings` (escritura): Parametrización, sección **Anulación y notas de crédito** |
| Terminales POS (administrar) | `pos` (y los permisos de administración que correspondan) |
| Ventas menores (configurar) | `settings` (escritura) |
| Registrar movimiento de caja (Ingreso/Egreso) | `pos:create` + `accounts:view` (para elegir la cuenta de contrapartida) |
| Retiro / Entrega de turno y anulación de un movimiento | `pos:create` + credenciales de un supervisor con `pos:supervisor` |
| Ver el esperado/desglose con **arqueo ciego** activo | `pos:supervisor` (o `*:*`); el cajero los ve recién en el Z al cerrar |
| **Reporte de caja** | `pos:supervisor` (o `*:*`); `CAJERO` no ve la pestaña y el endpoint responde 403 «No tienes permiso para supervisor en pos» |
| Configurar **Arqueo ciego** | `settings` (escritura) |

> Si una opción no aparece o una acción responde «No tienes permiso para … en …» (el 403 genérico
> del guard, por ejemplo «No tienes permiso para supervisor en pos»), revise el rol y los permisos
> en **Administración → Acceso → Roles** (cap. 05). Pedir que el usuario cierre sesión y vuelva a
> entrar refresca los permisos.

---

## 2. Terminales POS

**Ruta:** `Ventas → Punto de venta → Terminales POS` (`/pos-terminals`).

El terminal es el **puesto de caja** (físico o lógico). Su ficha tiene:

| Campo | Qué es |
|---|---|
| **Código** | Identificador único (se guarda en mayúsculas; mínimo 2 caracteres). No se cambia una vez creado. |
| **Nombre** | Nombre visible del puesto (por ejemplo «Caja 1»). |
| **Sucursal** | Sucursal a la que pertenece el terminal. **Obligatoria**; los documentos POS nacen en esta sucursal. |
| **Estado** | **Activo** o **Inactivo**. Un terminal inactivo no se ofrece para operar. |
| **Usuarios asignados** | Usuarios que pueden abrir caja y vender en el terminal. Se gestionan en la ficha del usuario (**TERMINALES POS ASIGNADAS**); al crear un terminal, el creador queda asignado automáticamente para que el puesto nazca usable. |

**Lo que el terminal NO define:** almacén, serie de numeración ni impresora.

- El **almacén** sale del **usuario por defecto** (debe pertenecer a la sucursal del terminal).
- La **serie** la resuelve el sistema de numeración.
- La **impresión** es **PDF** desde el navegador (rollo o carta); no hay impresora configurada en el
  terminal ni impresión ESC/POS en v1.
- *(El incremento 4 planifica, como opción, almacén/serie/formato de impresión por terminal; hoy no
  existe y no debe buscarse en esta pantalla.)*

**Crear un terminal**

1. Pulse **+ Nuevo terminal**.
2. Complete **Código**, **Nombre** y **Sucursal**.
3. Guarde (**Crear terminal**). El creador queda asignado al terminal.
4. Para habilitar a otros cajeros, abra su ficha en **Datos Maestros → Usuarios** y marque el
   terminal en **TERMINALES POS ASIGNADAS** (y, si corresponde, **Terminal POS por defecto**).
5. Si el terminal es para un turno, abra caja con ese terminal (ver §3).

**Editar, desactivar o eliminar**

- Desde la lista, **Ver** abre la ficha en modo lectura; **Editar** habilita los cambios.
- Puede cambiar **Nombre**, **Sucursal** y **Estado**.
- **Eliminar**: si el terminal tiene sesiones, el sistema lo **inactiva** en lugar de borrarlo
  (conserva la trazabilidad); si no tiene sesiones, lo elimina.
- El plan contratado puede limitar la cantidad de terminales activas; si el alta se rechaza por
  ese motivo, desactive una o consulte con el administrador.

**Errores típicos del terminal**

| Síntoma | Causa | Qué hacer |
|---|---|---|
| «No tiene una terminal POS asignada» al entrar al POS | El usuario no tiene ninguna terminal asignada. | Asigne una terminal en la ficha del usuario (**TERMINALES POS ASIGNADAS**). |
| Al abrir caja: «No tiene permiso para usar esta terminal POS» | El usuario no está asignado a esa terminal. | Asigne el usuario a la terminal; si es administrador, recuerde que abrir caja también exige asignación. |
| «Ya existe un terminal con el código "…"» | Código repetido en la empresa. | Use otro código. |
| El terminal no aparece para vender | Está **Inactivo** o no está asignado al usuario. | Actívelo y asígnelo. |

---

## 3. Abrir caja

La caja se abre por **terminal**. Mientras haya una sesión abierta, el POS muestra **Caja
abierta**; si no, **Caja cerrada**.

**Desde el POS**

1. Entre a `Ventas → Punto de venta → POS`.
2. Seleccione la **terminal** en el selector de la cabecera.
3. Si la caja está cerrada, pulse **Abrir caja**.
4. Escriba el **saldo inicial en efectivo** (el fondo de caja con el que empieza el turno) y
   confirme con **Abrir**.
5. El POS muestra **Caja abierta** y ya permite vender y **registrar movimientos de caja** (§4).

**Desde Sesiones POS**

1. `Ventas → Punto de venta → Sesiones POS`.
2. Filtre por **Terminal** si hace falta (o deje «Todas las terminales»).
3. Elija la terminal en el selector y pulse **Abrir caja**.
4. Indique el **saldo inicial en efectivo** y confirme.

**Reglas de la apertura**

- Una terminal solo puede tener **una sesión abierta** a la vez. Si intenta abrir otra, el sistema
  responde «El terminal ya tiene una sesión abierta».
- El usuario debe estar **asignado** a la terminal.
- Una sesión cerrada no se reabre: se abre una **nueva** sesión (con su saldo inicial).
- **No hay cajón automático:** el saldo inicial se declara y se cuenta físicamente.

---

## 4. Movimientos de caja

Un **movimiento de caja** registra una entrada o salida de **efectivo del cajón** que no proviene
de una venta (ni de un cobro o devolución del módulo de ventas). Se registra dentro de una
**sesión abierta**, ajusta el **esperado** de la caja y queda en el listado de la sesión, en el
Corte X, en el Cierre Z y en el Reporte de caja. Si la contabilidad está activa, genera su
asiento contable; **no es una venta ni una compra** y no genera IVA ni entra a libros (§4.8).

> **No es un cobro ni un pago.** Para cobrar una venta use el checkout del POS (§5); para anular
> o acreditar una factura, use anulación/NC (§7). El movimiento de caja es para el **efectivo del
> turno**: fondo adicional para vuelto, gasto pagado en efectivo, retiro de efectivo a
> banco/caja fuerte, entrega del turno al siguiente cajero, etc.

### 4.1 Tipos y cuándo usar cada uno

| Tipo | Efecto en el esperado | Qué es | ¿Quién autoriza? |
|---|---|---|---|
| **Ingreso** | **+ importe** | Entra efectivo al cajón ajeno a una venta (aporte de fondo, reintegro, etc.). | Lo registra el cajero; la pantalla no pide autorización. |
| **Egreso** | **− importe** | Sale efectivo del cajón para un gasto o pago menudeo (compra urgente, flete, gasto de caja menor). | Lo registra el cajero; la pantalla no pide autorización. |
| **Retiro** | **− importe** | Se saca efectivo del cajón para depositarlo en banco o resguardarlo (no es un gasto). | **Exige autorización de supervisor.** |
| **Entrega de turno** | **− importe** | Se entrega el efectivo del cajón al cajero del turno siguiente (cambio de turno). | **Exige autorización de supervisor.** |

> **Entrega de turno.** Se registra como un movimiento de caja con autorización de supervisor. En
> esta versión **no hay un flujo aparte de aceptación del receptor**: el movimiento documenta la
> salida en la sesión que cierra; la sesión siguiente se abre con el **saldo inicial** que se
> cuente. El formulario muestra «Entrega: <usuario actual>. Recibe: el supervisor que autoriza»;
> anote en **Referencia** u **Observaciones** el detalle si hace falta.

### 4.2 Campos del movimiento

| Campo | ¿Obligatorio? | Qué es |
|---|---|---|
| **Tipo** | Sí | **Ingreso**, **Egreso**, **Retiro** o **Entrega de turno** (§4.1). |
| **Importe** | Sí | Monto en la moneda base (BOB), mayor que cero y al centavo. |
| **Motivo** | Sí | Explicación de por qué entra o sale el efectivo; queda en el movimiento y en el reporte. El campo sugiere motivos editables (**Apertura de cambio**, **Gasto de caja**, **Retiro a banco**, **Entrega de turno**, **Otro**); puede escribir otro. |
| **Cuenta de contrapartida** | **Obligatoria si la contabilidad está activa**; opcional si no lo está | Cuenta contable del plan contra la que se contabiliza el movimiento (la cuenta de **Caja** la resuelve el mapeo contable). El selector requiere `accounts:view`, que el rol `CAJERO` incluye. Con contabilidad inactiva no se exige y no se genera asiento. |
| **Referencia** | No | N° de recibo, depósito, voucher o documento que respalda la operación. |
| **Observaciones** | No | Detalle adicional (por ejemplo, quién recibe una entrega de turno, o el detalle de un gasto). |
| **Autorización de supervisor** | **Obligatoria en Retiro y Entrega de turno** | Bloque **Autorización de supervisor** con **Usuario del supervisor** y **Contraseña**; el formulario no envía el alta sin ese supervisor. Para Ingreso/Egreso la pantalla no la pide (el backend también acepta credenciales de supervisor y las registra como **autorizador**). |

- Con el arqueo visible (modo normal o usuario supervisor), el modal muestra **Esperado actual**,
  **Efecto del movimiento** y **Esperado resultante** antes de guardar. Con **arqueo ciego**
  activo y usuario sin `pos:supervisor`, muestra el aviso «Arqueo ciego: el esperado se publica
  al cerrar la caja» y no muestra el esperado ni el efecto. En ambos casos el servidor recalcula
  y persiste el arqueo: la pantalla no es la fuente de verdad.
- Si la contabilidad está activa y falta la cuenta de contrapartida (o el mapeo de Caja, o falla
  el asiento), **el movimiento no se registra**; el error se muestra en el modal (§4.8).

### 4.3 Quién puede registrar y autorizar

| Perfil | Puede |
|---|---|
| **`CAJERO`** | Registrar **Ingreso** y **Egreso** sin autorización. Registrar **Retiro** y **Entrega de turno** con las credenciales de un supervisor. **No** puede anular movimientos ni ver el reporte de caja. |
| **`POS_SUPERVISOR`** | Autorizar con sus credenciales **Retiro**, **Entrega de turno** y **anulación de movimientos**; ve el arqueo ciego y el **Reporte de caja**. Puede registrar movimientos (su rol trae `pos:create`); para abrir/cerrar caja necesita además `CAJERO` o `pos:edit`. |
| **`ADMIN`** (`*:*`) | Todo, incluida la autorización y la configuración. |

- La autorización se valida en el **backend** con las credenciales del supervisor: no basta con que
  la pantalla haya mostrado el modal. Si el cajero escribe sus propias credenciales en un Retiro,
  la operación se rechaza (no tiene `pos:supervisor`).
- El **usuario que registra** el movimiento debe estar **asignado a la terminal** de la sesión; el
  **supervisor que autoriza** no necesita estar asignado a esa terminal.
- **No comparta contraseñas** ni asigne `POS_SUPERVISOR` a todos los cajeros: quien opera y quien
  autoriza deben ser personas distintas.
- El modal pide **Usuario del supervisor** y **Contraseña** en Retiro y Entrega de turno; si el
  cajero escribe sus propias credenciales, el backend responde 403 (no tiene `pos:supervisor`).
  El **cajero** que registra el movimiento queda como creador y el supervisor como autorizador.

### 4.4 Cómo registrar un movimiento

**Desde el POS (caja abierta)**

1. Con **Caja abierta**, pulse **Movimiento de caja** en la pantalla del POS.
2. Elija el **Tipo** (Ingreso, Egreso, Retiro o Entrega de turno).
3. Escriba el **Importe** y el **Motivo**.
4. Si la contabilidad está activa, elija la **Cuenta de contrapartida**; complete **Referencia** y
   **Observaciones** si aplica.
5. Si es **Retiro** o **Entrega de turno**, complete la **Autorización de supervisor** con usuario
   y contraseña de un `POS_SUPERVISOR`; el formulario no se envía sin eso.
6. Revise el efecto en el esperado (si el arqueo está visible) y confirme. El movimiento queda en
   la lista de la sesión.

**Desde el detalle de la sesión**

1. Entre a `Ventas → Punto de venta → Sesiones POS` y **haga clic en la fila** de la sesión
   **abierta** (o púlsela con Enter) para abrir su **detalle**.
2. Pulse **Registrar movimiento** y complete el mismo formulario.

**Después de registrarlo:** el movimiento aparece en la lista del detalle (tipo, importe, motivo,
cuenta, usuario, autorizador, referencia y estado), suma o resta en el **esperado** y se refleja
en el **Corte X**, en el **Cierre Z** y en el **Reporte de caja**.

> **Solo con la caja abierta.** Si la sesión ya está cerrada, el sistema rechaza el alta con «No
> se pueden registrar movimientos en una sesión cerrada». Para un turno nuevo, abra una sesión
> nueva (§3).

### 4.5 Efecto en el esperado (fórmula y ejemplo)

**Fórmula con movimientos:**

```
esperado = saldo inicial + efectivo imputado a las ventas
           + ingresos − egresos − retiros − entregas
```

- Solo suman los movimientos **posteados** (`POSTED`); los **anulados** (`REVERSED`) no suman.
- El **efectivo imputado a las ventas** son las líneas de cobro en efectivo de cobros posteados
  aplicados a las ventas activas del turno; **no** incluye tarjeta, transferencia ni abono del
  cliente. El vuelto no se suma.
- El **desglose por método de pago** sigue siendo el de los cobros de las ventas (efectivo,
  tarjeta, transferencia; el abono del cliente no crea un cobro nuevo y no aparece). Los
  movimientos de caja se muestran **aparte**, con su total por tipo y su **neto**
  (`ingresos − egresos − retiros − entregas`).

**Ejemplo**

- Saldo inicial: **Bs 1.000,00**.
- Ventas del turno: **Bs 2.000,00**, cobradas **Bs 1.200,00** en efectivo y **Bs 800,00** con
  tarjeta.
- Movimientos registrados: **Ingreso** Bs 200,00; **Egreso** Bs 50,00; **Retiro** Bs 300,00;
  **Entrega de turno** Bs 100,00 (neto = 200 − 50 − 300 − 100 = **−Bs 250,00**).
- **Esperado** = 1.000,00 + 1.200,00 + 200,00 − 50,00 − 300,00 − 100,00 = **Bs 1.950,00**.
- **Ventas totales** = Bs 2.000,00 (no cambian por los movimientos).
- Si se **anula** el Egreso de Bs 50,00 (por error), deja de sumar:
  esperado = 1.000,00 + 1.200,00 + 200,00 − 300,00 − 100,00 = **Bs 2.000,00**.
- Si contó **Bs 1.940,00**: **diferencia** = 1.940,00 − 1.950,00 = **−Bs 10,00** (faltante).
- **Desglose por método** (ventas): efectivo Bs 1.200,00; tarjeta Bs 800,00. **Movimientos:**
  ingreso Bs 200,00; egreso Bs 50,00; retiro Bs 300,00; entrega Bs 100,00; neto −Bs 250,00.

> El **listado** de sesiones abiertas muestra «—» en esperado y diferencia (no hay arqueo
> cerrado); el **detalle** de la abierta, el **Corte X**, el **modal de cierre** y el **Z**
> publican el mismo esperado con los movimientos. En **arqueo ciego**, el cajero no ve el
> esperado ni el desglose antes de cerrar (§9).

### 4.6 Lista y estados

El detalle de la sesión lista los movimientos con **tipo, importe, motivo, cuenta de
contrapartida, usuario que registra, autorizador (si lo hubo), referencia, estado** y la traza de
anulación cuando corresponde.

| Estado | Significado |
|---|---|
| **Posteado** (`POSTED`) | Movimiento vigente: suma o resta en el esperado. |
| **Anulado** (`REVERSED`) | Movimiento anulado con motivo y supervisor: **no** suma en el esperado, conserva su traza (quién, cuándo, motivo) y **queda en la lista**. |

Un movimiento **no se edita ni se borra**: si se registró mal, se anula y, si hace falta, se
registra uno nuevo correcto. Los movimientos anulados se muestran con estado **Anulado**.

### 4.7 Cómo anular un movimiento

La anulación revierte el efecto del movimiento en el arqueo y deja la traza. **No** es un
borrado. El modal lo aclara: «El movimiento no se borra: queda anulado con la traza de quién lo
autoriza, cuándo y por qué. El esperado de caja se recalcula.»

1. En el detalle de la sesión **abierta**, ubique el movimiento **posteado** y use la acción
   **Anular movimiento** de la fila.
2. Escriba el **motivo** de la anulación (obligatorio).
3. Complete la **autorización de supervisor**: usuario y contraseña de un usuario con
   `pos:supervisor`.
4. Confirme. El movimiento pasa a **Anulado**, deja de sumar en el esperado y conserva
   `reversedBy`/`reversedAt`/`reversalReason`.

**Reglas de la anulación**

- Solo se anula un movimiento **posteado** de una sesión **abierta**. Si la sesión ya se
  cerró, el arqueo está congelado y el sistema rechaza la anulación («No se puede anular un
  movimiento de una sesión cerrada: el arqueo está congelado»).
- Si el movimiento ya fue anulado: «El movimiento ya fue anulado».
- Si la contabilidad estaba activa y el movimiento había generado asiento, la anulación genera
  el **asiento espejo** en la misma transacción (§4.8); si la contabilidad estaba inactiva, solo
  cambia el estado y guarda la traza, sin asiento.
- Un movimiento anulado **no** afecta el esperado ni los totales por tipo (que cuentan solo los
  vigentes), pero **sí** queda en el listado y en la traza.

### 4.8 Contabilidad de los movimientos

**Con la contabilidad activa** (la pantalla lo sabe por `accountingEnabled` de la configuración
del POS):

- El movimiento **exige** una **cuenta de contrapartida** válida (cuenta contable del plan, de la
  empresa, activa, de detalle y que acepte asiento automático) y el **mapeo de la cuenta de
  Caja** (fila **`INCOMING_PAYMENT / CASH`** de **Mapeos contables**, la misma que usa el efectivo
  cobrado en el POS). El asiento se registra con `sourceDocumentType = POS_CASH_MOVEMENT` y
  `sourceDocumentId = movement.id`.
- El asiento se crea **en la misma transacción** que el movimiento, con la fecha del día del
  tenant y la **sucursal de la terminal de la sesión**. Si la terminal no tuviera sucursal (por
  ejemplo, una terminal legada), el movimiento se rechaza con «La sucursal (branchId) es
  obligatoria.»: asigne una sucursal a la terminal y reintente.

| Tipo | Débito | Crédito |
|---|---|---|
| **Ingreso** | Caja (`CASH`) | Cuenta de contrapartida |
| **Egreso** | Cuenta de contrapartida | Caja (`CASH`) |
| **Retiro** | Cuenta de contrapartida | Caja (`CASH`) |
| **Entrega de turno** | Cuenta de contrapartida | Caja (`CASH`) |

- Si falta la cuenta de contrapartida, si la cuenta no es válida, si falta el mapeo de Caja o si
  el asiento falla, **el movimiento no se registra** (rollback completo). Errores típicos:
  «La cuenta de contrapartida es obligatoria cuando la contabilidad está activa», «No se pudo
  recuperar la cuenta de CASH del documento INCOMING_PAYMENT: …» y «No se pudo generar el asiento
  contable del movimiento de caja; no se registró el movimiento».
- La anulación genera el **asiento espejo** (`REVERSAL`); el original queda `CANCELLED` y ligado
  por `reversalJournalEntryId`.

**Con la contabilidad inactiva:**

- El movimiento es **solo operativo**: afecta el arqueo y el reporte de caja, y **no** genera
  asiento (`journalEntryId` vacío). No hace falta cuenta de contrapartida ni mapeo de Caja; si se
  informa una cuenta, igual se valida que exista y esté activa.

**Lo que no hace un movimiento de caja:**

- **No es una venta ni una compra:** no genera **IVA** y **no entra a los libros de compras ni de
  ventas**; no mueve inventario, CxC ni CxP.
- El **Corte X**, el **Cierre Z** y el arqueo **no generan un asiento nuevo**: son reportes; los
  asientos ya los generaron la venta, el cobro y cada movimiento.
- No reemplaza a un cobro, un pago, una nota de crédito ni una devolución: esos documentos siguen
  su circuito propio (cap. 06 y cap. 10).

Detalle contable: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §12.

### 4.9 Límites declarados

- **Un movimiento no se edita ni se borra.** La corrección es anular (con motivo y supervisor) y,
  si corresponde, registrar uno nuevo. Los anulados quedan en el listado con estado **Anulado**.
- **Entrega de turno:** se registra como movimiento con autorización de supervisor; **no** existe
  un flujo aparte de aceptación del receptor. La sesión siguiente se abre con su saldo inicial
  contado; anote quién recibe en la referencia/observaciones.
- **Devolución de abono en efectivo:** la salida de efectivo de **Devolver abono** desde el POS
  todavía **no** entra en el esperado por movimientos de caja; queda para el incremento 1.3.
  Si la usa, avise al supervisor y documente la diferencia en la observación del cierre.
- La anulación de un movimiento solo procede con la sesión **abierta**; cerrada la sesión, el
  arqueo está congelado.

---

## 5. Vender

El recorrido es: **cliente → artículos → carrito → tipo de factura y pagos → completar → imprimir**.

### 5.1 Cliente y consumidor final

- Si en **Ajustes** está configurado el **cliente genérico (consumidor final)**, el POS lo
  preselecciona al abrir. Puede cambiarlo por otro cliente en cualquier momento.
- Si no hay cliente genérico configurado, el POS exige elegir un cliente antes de cobrar.
- El cliente debe estar **activo** y ser **cliente**; un cliente bloqueado o fuera de vigencia no
  puede operar.
- Para ventas a un cliente que no existe: créelo en **Datos Maestros → Partners** (cap. 04) y
  vuelva al POS. El **alta rápida de cliente desde el POS** está planificada para el incremento 3;
  en esta versión no está disponible.
- El **consumidor final** se configura en `Administración → Configuración → Parametrización`,
  sección **POS — Ventas menores (Bolivia)**, en **Cliente genérico (consumidor final)**, junto al
  interruptor **Consolidar ventas menores** (ver §11). Ese mismo cliente es el que usa el régimen
  de ventas menores.

### 5.2 Buscar, escanear y armar el carrito

1. En la pestaña **Productos**, use el buscador de productos o el campo de escaneo
   **«Escanear código de barras (lector o Enter)…»** para leer un código con el lector.
2. También puede filtrar por **grupo de artículos** y pulsar un producto de la grilla.
3. En el modal del artículo, ajuste **cantidad**, **unidad de medida**, **descuento**, **lote** y
   **número de serie** cuando corresponda, y pulse **Agregar al carrito** (o **Guardar cambios**
   si está editando una línea). El botón rápido **+** agrega una unidad.
4. El carrito se abre desde el botón flotante (muestra cantidad y total). Dentro del carrito
   puede:
   - sumar o restar cantidades, editar la línea o quitarla;
   - **Asignar lotes/series** cuando el artículo lo exige;
   - **Vaciar** el carrito;
   - ver **Descuento**, subtotal, IVA y total;
   - pulsar **Cobrar** para pasar al checkout.

> **Artículos con lote o serie.** Si el artículo maneja lote o número de serie, el sistema exige
> cubrir la cantidad antes de vender. Use **Asignar lotes/series** en el carrito o seleccione el
> lote/serie en el modal del artículo.

> **Unidad de medida (UoM).** Si el artículo se vende en una unidad distinta a la de inventario
> (por ejemplo metros, cajas), elija la **Unidad de medida** en la línea; el precio y la
> validación de stock se convierten con la factorización del artículo. La UoM de venta del
> artículo es la opción por defecto.

### 5.3 Descuento de línea

- En el modal del artículo, el campo **Descuento** permite capturar un porcentaje o un importe
  según la línea; el descuento automático que resuelve el motor de precios/ofertas se prellena
  cuando corresponde.
- En esta versión **no** hay un tope de descuento por cajero ni autorización de supervisor para
  descuentos: esa política se incorpora en el incremento 3. No documente ni prometa topes que aún
  no existen.
- El descuento de cabecera de los documentos del ERP (cotizaciones/pedidos/facturas) no se captura
  en el POS.

### 5.4 Factura directa o factura con entrega pendiente

En la cabecera del checkout, en **Tipo de factura**, elija:

| Opción | Documento | ¿Mueve inventario? | Cuándo usarla |
|---|---|---|---|
| **Factura directa** | **FVE** (Factura de Venta) | **Sí**; descarga stock en la propia factura. La entrega es inmediata. | El cliente se lleva la mercadería al momento. |
| **Factura con entrega pendiente** | **FRV** (Factura de Reserva de Venta) | **No**; solo reconoce CxC, ingreso, IVA e IT. El stock lo mueve la **Entrega** posterior. | La mercadería se entrega después (despacho, pedido con entrega, venta anticipada). |

- La pantalla explica la consecuencia de la opción elegida; léala antes de confirmar.
- La **FRV es la factura final** de la venta con entrega: **no** se emite una FVE posterior. La
  entrega se crea y confirma desde el módulo de ventas; es la que descarga stock.
- En ambos casos se aplican las mismas reglas de precios, impuestos, cliente, sucursal, almacén,
  serie, descuentos y contabilidad.
- Si elige **Factura directa**, el POS pide confirmación antes de registrar la venta: título
  «¿Registrar con factura directa?», botón «Sí, factura directa» (para evitar emitir una factura
  que mueve stock cuando se quería una entrega pendiente).

### 5.5 Pagos

En **Métodos de Pago** puede agregar uno o varios medios. En esta versión están disponibles:

| Medio | Qué pide | Notas |
|---|---|---|
| **Efectivo** | **Monto** y **Recibido** | Si el cliente entrega más que el monto imputado, la diferencia se muestra como **Cambio** y se registra el vuelto; el monto imputado a la venta no cambia. |
| **Tarjeta** | **Monto** y **Referencia** | La referencia es el número de voucher/operación; se guarda en el cobro. |
| **Transferencia** | **Monto** y **Referencia** | La referencia es el número de transferencia/comprobante. |
| **Abono del cliente** | **Monto** y **Abono con saldo** | Solo aparece si el cliente tiene anticipos con saldo. Consume el saldo del abono; no crea un cobro nuevo. |

> **QR y crédito no están disponibles.** El método **QR** con referencia/cuenta y el
> **crédito/fiado con pago parcial** están planificados para el incremento 3. No los busque en
> esta versión.

**Reglas de los pagos**

- El **total pagado** debe cubrir el **total de la venta**. El botón **Completar Venta** se habilita
  cuando la suma de los métodos alcanza el total.
- **Pago insuficiente:** el sistema lo rechaza con el importe faltante. Agregue otro medio o suba
  el monto.
- **Pago excedido:** si escribe de más en **Monto**, el sistema rechaza la venta. Para el vuelto,
  escriba el importe que cubre la venta en **Monto** y lo que entregó el cliente en **Recibido**;
  la diferencia se calcula como **Cambio**.
- Los pagos se pueden **mezclar** (por ejemplo efectivo + tarjeta + abono). Quite una línea con el
  botón de quitar si se equivocó.
- En tarjeta/transferencia, la **referencia** viaja al cobro y se ve en **Tesorería → Pagos
  Recibidos**.
- Se puede **devolver el abono** del cliente desde el POS con **Devolver abono** (si el rol lo
  permite). Elija el importe y el destino (caja o banco). Tenga en cuenta que una devolución de
  abono **en efectivo** todavía **no** está incluida en el **esperado** por los movimientos de
  caja (limitación declarada; se corrige en el incremento 1.3): si la usa, informe la
  diferencia al supervisor y regístrela en la observación del cierre. El **saldo a favor**
  generado por una **NC parcial** (§7.4) se reembolsa por esta misma vía o se aplica como
  **Abono del cliente** en la próxima venta.

### 5.6 Completar la venta e imprimir

1. Pulse **Cobrar** en el carrito para abrir **Finalizar Venta**.
2. Revise el **Resumen** (líneas, subtotal, IVA, total), el **Tipo de factura** y los **Métodos de
   Pago**.
3. Si corresponde, complete los campos personalizados de cabecera que la empresa haya definido.
4. Pulse **Completar Venta**.
5. Si la venta se registra, aparece **¡Venta Exitosa!** con el **código de la factura** y el
   importe. El pago queda registrado automáticamente.
6. Pulse **Imprimir ticket** para abrir el **PDF rollo** de la factura/FRV; o **Nueva Venta** para
   limpiar el carrito y empezar otro cliente.

- El ticket es el **PDF de la factura o FRV en formato rollo**; se abre en una pestaña del
  navegador y se imprime desde allí. Si el navegador bloquea la ventana, permita ventanas
  emergentes para el dominio del ERP.
- El PDF **carta** de la factura/FRV sigue disponible desde la factura y desde **Ventas →
  Documentos**.
- Si la venta falla, el POS muestra un **popup interpretable** con el mensaje del servidor (por
  ejemplo, stock insuficiente, tipo de cambio faltante, sesión cerrada o almacén inválido). Si es
  la tasa del día, el popup ofrece ir a **Tipos de Cambio**.

---

## 6. Pedidos

La pestaña **Pedidos** del POS permite facturar pedidos de venta existentes sin salir del
mostrador.

**Cargar un pedido**

1. En el POS, abra la pestaña **Facturas** y seleccione **Pedidos**.
2. Busque por código/cliente o filtre por cliente.
3. Haga clic en el pedido o pulse **Cargar pedido**.
4. Si el carrito ya tiene artículos, el POS pide **confirmación** antes de reemplazarlo. Luego
   carga al carrito las **cantidades pendientes** del pedido (no necesariamente la cantidad
   original) y abre el carrito con el aviso «Pedido cargado — completa la venta para facturarlo».
5. Complete la venta como cualquier otra (tipo de factura, pagos, completar). La factura queda
   enlazada al pedido para trazabilidad.

**Reglas**

- Un pedido **ya facturado** (con factura activa, o facturado total o parcialmente) **no se puede
  cargar** para facturar de nuevo: el POS lo bloquea con un mensaje que nombra la factura. Así se
  evitan facturas dobles.
- Un pedido **cancelado** no se puede facturar.
- Si el pedido tiene líneas con lote/serie, asigne los lotes/series antes de vender.
- El pedido no se modifica desde el POS: el POS lo consume y emite la factura.
- En esta versión el POS **no crea** pedidos ni cotizaciones; eso se hace en **Ventas →
  Documentos**.

---

## 7. Facturas y reservas: ver, imprimir, repetir, anular y NC

En la pestaña **Facturas** del POS puede consultar los documentos recientes, las **Facturas** (FVE)
y las **Reservas** (FRV), filtrar por cliente y buscar por código o cliente.

Las facturas y reservas **activas** muestran las acciones **Ver/Imprimir**, **Repetir venta**,
**Devolver / Acreditar** y **Anular** (icono con descripción «Anular factura (requiere
supervisor)»). Una factura **anulada** solo muestra **Ver/Imprimir**.

### 7.1 Ver / Imprimir

- Haga clic en la factura/reserva (o en **Ver/Imprimir**): se abre el **PDF rollo** del documento.
  **No** carga el carrito ni modifica la venta en curso.
- El PDF es el mismo documento que verá en **Ventas → Documentos**; el formato **carta** está
  disponible desde el detalle de la factura.

### 7.2 Repetir venta

- **«Repetir venta»** carga las líneas del documento en el carrito para hacer una venta nueva con
  los mismos artículos.
- Si el carrito ya tiene artículos, el POS **pide confirmación** antes de reemplazarlo. Si cancela,
  el carrito actual se conserva.
- Repetir una venta **crea una factura nueva**; no modifica la original. Verifique el cliente y los
  precios antes de completar.
- Una factura **anulada** no se puede repetir como venta nueva.

### 7.3 Anular con supervisor (dentro del plazo)

- La **anulación** es la corrección que corresponde cuando la factura está **dentro del plazo de
  anulación**. En la fila de la factura/reserva use la acción **Anular** (icono con descripción
  «Anular factura (requiere supervisor)»); es la anulación de la factura, no un borrado. En el
  resto del ERP la misma operación se llama igual (**Anular**).
- Se abre el modal **Autorización requerida**, que muestra «Anular el documento <código>»: escriba
  **Usuario del supervisor** y **Contraseña** de un usuario con rol `POS_SUPERVISOR` (o un
  administrador) y el **motivo**. El modal confirma con **Autorizar**; la operación queda
  registrada a nombre del supervisor que la autorizó.
- **El motivo es obligatorio** para una factura emitida (RND 10-0016-17 Art. 38). El campo del
  modal se rotula **Motivo (opcional)**, pero si se deja vacío el servidor rechaza la anulación
  con «La anulación de una factura emitida requiere registrar el motivo (RND 10-0016-17 Art.
  38).».
- Reglas vigentes del ERP (no son exclusivas del POS):
  - El plazo corre desde la **emisión fiscal** de la factura (y, si el documento no está sellado,
    desde su fecha) hasta el **día configurado del mes siguiente** (por defecto el **9**, RND
    10-0016-17). La fecha límite se muestra como día del calendario (por ejemplo «hasta
    2027-01-09»).
  - Se configura en `Administración → Configuración → Parametrización`, sección **Anulación y
    notas de crédito**: **«Aplicar el plazo legal de anulación (RND 10-0016-17)»** y **«Día del
    mes siguiente»** (1 a 28). Si el interruptor se desactiva, la empresa anula sin plazo; en el
    POS el modal de post-venta encamina a **Anular** (la NC no se ofrece desde esa pantalla).
  - **Fuera del plazo** no se anula: la vía es la **Nota de Crédito** (§7.4).
  - **No se anula una factura con efectos vivos**: con una **entrega viva** (la mercadería ya
    salió y no se devolvió), con una **nota de crédito ya emitida** contra ella o —fuera del
    POS— con cobros aplicados. El mensaje nombra el bloqueo y el paso que lo libera (por ejemplo,
    devolver la entrega primero).
  - En el POS, la anulación **revierte primero los cobros aplicados a la factura** (los cobros
    quedan cancelados) y después anula la factura; así una venta cobrada se puede corregir desde
    la caja. La anulación de la factura conserva además sus guardas del
    resto del ERP.
  - **Efectivo de una venta cobrada en una sesión anterior:** la anulación revierte el cobro en
    el sistema, **no** crea un movimiento de caja. Si la sesión en que se cobró sigue abierta, la
    venta deja de contar en su esperado; si esa sesión **ya está cerrada**, el efectivo que
    devuelva hoy al cliente no entra solo en el esperado de la sesión abierta (mismo límite que
    la devolución de abono en efectivo, §8.4): avise al supervisor y regístrelo en la
    observación del cierre.
  - La anulación revierte el asiento y, si la factura movió stock, el stock; **no se puede
    deshacer**.
  - El documento pasa a **CANCELADA**, con el usuario que la autorizó y el motivo.
- Si la factura ya estaba anulada o no cumple las reglas, el POS muestra el mensaje del servidor y
  no la anula.

### 7.4 Post-venta: acreditar parcialmente (Nota de Crédito)

La acción **Devolver / Acreditar** de la pestaña **Facturas** (o **Reserva**) emite una **Nota de
Crédito (NC) parcial** por las líneas y cantidades que se elijan. La NC **no es una anulación**:
corrige importes (CxC, ingreso, IVA) y puede dejar **saldo a favor**; la anulación (§7.3) deja la
factura sin efecto. La regla de plazo es **la misma del ERP**, no una regla nueva del POS.

**Cuándo Anular y cuándo acreditar**

| Situación de la factura | Corrección que corresponde | Dónde |
|---|---|---|
| **Dentro del plazo de anulación** (y la factura no está cancelada) | **Anular** con supervisor | §7.3 |
| **Fuera del plazo de anulación** y dentro de **`creditNoteMaxDays`** (180 días por defecto; `0` = sin límite) y con al menos una línea con disponible | **Nota de Crédito**, total o parcial | Esta sección |
| **Sin cantidades por acreditar** (ya se acreditó todo lo vendido) | No se puede acreditar; el modal lo explica | Esta sección |
| Factura **cancelada** | No admite NC ni anulación; en la lista solo muestra **Ver/Imprimir**. Si el modal se abre igual (por ejemplo, se anuló mientras estaba abierto), queda **bloqueado** con «No se puede acreditar» y el motivo | Esta sección |
| **Plazo de anulación desactivado** en la empresa (`annulmentDeadlineEnabled = false`) | La anulación no tiene ventana: el modal encamina a **Anular** (la NC no se ofrece desde la pantalla) | §7.3 |

- **La fecha límite y los días de NC salen de la configuración vigente** (Parametrización →
  **Anulación y notas de crédito**): **«Aplicar el plazo legal de anulación (RND 10-0016-17)»**,
  **«Día del mes siguiente»** y **«Días para la nota de crédito»**. El modal consulta la
  elegibilidad al abrir (`GET /pos/invoices/:id/post-sale`): si no se puede acreditar, explica el
  motivo (por ejemplo, que corresponde **Anular**, que la factura está anulada o que no quedan
  cantidades). El estado devuelve la **fecha límite de anulación** y la **fecha límite para
  acreditar** (`creditNoteDeadline`, que no aparece si `creditNoteMaxDays = 0`).
- Si la factura está **dentro del plazo** pero la anulación no se puede ahora mismo (por ejemplo,
  una entrega viva), la NC tampoco se ofrece —dentro del plazo la vía es anular— y el mensaje de
  **Anular** nombra el bloqueo y el paso que lo libera (§7.3).
- Si la factura está **anulada** —aunque su fecha todavía caiga dentro de la ventana de
  anulación— el modal **no** remite a Anular: queda en **No se puede acreditar** con «La factura
  está anulada: no se puede emitir una nota de crédito.» (es un borde de carrera: en la lista, las
  anuladas solo muestran **Ver/Imprimir** y no ofrecen la acción).
- La acción aparece solo en facturas y reservas **activas**; las **canceladas** no la muestran.

**Cómo acreditar**

1. En la pestaña **Facturas** (o **Reserva**) del POS, ubique la factura/reserva activa y pulse
   **Devolver / Acreditar**.
2. El modal muestra el documento (**Documento**, **Cliente**, **Fecha**, **Total**, **Tipo**,
   **Estado**, **Saldo pendiente** y **Acreditado**), el **banner de plazo** y el **aviso de
   stock** según el documento sea **FVE directa** o **FRV**:
   - Si corresponde **Anular**, el banner **Corrección por anulación** dice «Dentro del plazo de
     anulación (hasta <fecha>): la corrección es anular la factura. Usá el botón Anular.» y «La
     Nota de Crédito no se ofrece dentro de este plazo». El modal solo permite **Cerrar**: cierre
     y use la acción de anulación de la fila (§7.3).
   - Si corresponde NC, el banner **Corrección por Nota de Crédito** dice «Fuera del plazo de
     anulación: corresponde Nota de Crédito (hasta <fecha límite para acreditar>)»; la fecha es
     la **fecha límite para acreditar** (`creditNoteDeadline`, emisión + `creditNoteMaxDays`; si
     el tope es `0`, no se muestra fecha).
   - Si no se puede acreditar, el banner **No se puede acreditar** muestra el motivo (por
     ejemplo, «No quedan cantidades por acreditar en esta factura.») y no se envía nada.
3. Si corresponde NC, elija las **líneas y cantidades** en la tabla:

   | Columna | Qué significa |
   |---|---|
   | Artículo / línea | La línea vendida (descripción, código). |
   | **Vendido** | Cantidad facturada en la línea. |
   | **Acreditado** | Lo ya acreditado por notas de crédito activas de esa línea. |
   | **Disponible** | **Vendido − Acreditado**: el techo que se puede acreditar ahora. |
   | **Cantidad a acreditar** | Lo que se va a acreditar en esta NC; puede ser **parcial**. |
   | **Importe estimado** | Estimado proporcional de la línea (`importe de la línea / cantidad × cantidad a acreditar`). |

   - **Seleccionar todo** marca todas las líneas con disponible y lleva la cantidad al máximo;
     **Limpiar** pone todas las cantidades en cero. También puede marcar una línea y escribir una
     cantidad **parcial** (por ejemplo 1 de 3).
   - Para acreditar **toda la factura**, use **Seleccionar todo** (si no había acreditaciones
     previas, cubre todas las líneas y cantidades vendidas).
   - No se puede pedir más que el **Disponible** de cada línea; las líneas sin disponible (ya
     acreditadas por completo) no se seleccionan.
   - El **importe final lo calcula el backend** con el motor de NC (por línea, con su impuesto y
     descuento). La pantalla muestra un **estimado** que puede diferir en céntimos del importe
     final; verifique el **total acreditado** en el resultado.
4. Elija el **motivo** en **«Motivo de la devolución o acreditación»**: **Devolución parcial**,
   **Descuento posterior**, **Error de digitación**, **Producto defectuoso**, **Garantía** u
   **Otro**. Si elige **Otro**, describa el motivo en **«Describe el motivo»**. El motivo es
   **obligatorio** y queda registrado en la NC; no hay un campo aparte de observaciones (el
   detalle va en «Otro»).
5. En **Autorización de supervisor**, pida al supervisor que escriba **su usuario y contraseña**
   (**Usuario del supervisor** y **Contraseña**); el sistema revalida en el backend que esté
   activo y tenga `pos:supervisor` y `sales-credit-notes:create`. El cajero no puede autorizar
   con sus propias credenciales.
6. Revise el **Total estimado a acreditar** y pulse **Acreditar seleccionado** (mientras se emite
   muestra «Acreditando…»). El importe final (subtotal e IVA) lo calcula el sistema al emitir la
   NC.
7. En el **resultado** («Nota de Crédito generada») verá la **Nota de Crédito** (código) y el
   **Total acreditado**; si corresponde, el **Saldo a favor generado** con su código e importe y
   el aviso de que se puede devolver con **Devolver abono** o aplicar en la próxima venta como
   **Abono del cliente**. Use **Imprimir NC** para abrir el **PDF de la NC en formato rollo** (el
   formato carta de la NC está en **Ventas → Notas de Crédito**), o **Cerrar**. La lista de
   facturas y los **abonos del cliente** se refrescan.

**Qué pasa con el stock**

| Documento | Stock al acreditar |
|---|---|
| **Factura directa (FVE)** | La NC **devuelve al inventario** las líneas **inventariables** acreditadas (movimiento al costo; kardex). El modal avisa: «La Nota de Crédito devuelve al inventario las líneas inventariables acreditadas; los servicios no mueven stock.» |
| **Factura con entrega pendiente (FRV)** | La NC **no mueve stock**: la mercadería salió por la **entrega**, no por la factura. El modal avisa: «Esta es una factura con entrega pendiente (FRV): la Nota de Crédito acredita lo financiero y no mueve inventario; la devolución física se gestiona aparte.» Hoy la devolución física está en **Ventas → Devoluciones**; desde el POS llega en el incremento 1.2-b. |
| **Servicios y artículos no inventariables** | **No mueven stock** en ningún caso. |

En este lote **no** se elige «no reingresar stock» por línea: en una FVE la NC devuelve el stock de
lo inventariable y lo no inventariable no mueve stock; la excepción se gestiona en el incremento
1.2-b.

**Asientos e IVA**

- La NC parcial **reutiliza el motor y el asiento de la Nota de Crédito de Venta**: mismo
  tratamiento de IVA (IVA — Débito Fiscal), CxC e ingreso. **No hay un asiento propio del POS**.
- Lo acreditado revierte el ingreso, el IVA y la CxC cubierta; la parte de una factura **ya
  cobrada** va a **Anticipo Clientes** (saldo a favor). El asiento completo está en
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §2.
- La NC **no entra a los libros de compras**; entra al libro de ventas/IVA como cualquier NC. El
  efecto se ve en **Ventas → Notas de Crédito** y en los reportes.

**Saldo a favor: reembolsarlo o aplicarlo**

- Si la factura estaba **impaga** (sin cobros), la NC **solo reduce la deuda** (CxC).
- Si la factura estaba **cobrada total o parcialmente**, la parte ya cobrada de la NC queda como
  **saldo a favor** del cliente: el motor crea un **abono** (`IncomingPayment`, método **Nota de
  crédito** / `CREDIT_NOTE`, `isAdvance`) por la parte reembolsable. Ese abono se ve en
  **Tesorería → Pagos Recibidos**, en los abonos del cliente y en el selector **Abono del
  cliente** del POS.
- **Reembolsarlo:** con el cliente seleccionado en el POS, pulse **Devolver abono** (§5.5) y elija
  importe y destino (caja o banco); o hágalo desde **Tesorería → Pagos Recibidos → ⋯ → Devolver
  abono** (cap. 10 §2.4).
- **Aplicarlo:** en la próxima venta, agregue el medio **Abono del cliente** y elija el abono;
  consume el saldo sin crear un cobro nuevo.
- En el resultado de la NC el saldo a favor se muestra como **«Saldo a favor generado: <código>
  por Bs <importe>»**, con la indicación de que se puede devolver con **Devolver abono** o
  aplicar en la próxima venta como **Abono del cliente**.

> **Límite declarado.** La **devolución de abono en efectivo** todavía **no** integra el
> **esperado/arqueo** de la caja (se corrige en el incremento 1.3): si la usa, informe al
> supervisor y anote la diferencia en la observación del cierre (§8.4).

### 7.5 Límites de esta versión

- **No hay devolución física ni cambio desde el POS** (incremento 1.2-b): hoy la devolución
  física se registra en **Ventas → Devoluciones** (cap. 06). En una **FRV** la NC parcial **no
  revierte stock**; la mercadería se devuelve con la devolución física.
- **No hay reembolso en tarjeta** desde el modal de post-venta, ni elección de «no reingresar
  stock» por línea (incremento 1.2-b).
- **No se anula una NC desde el POS**: la anulación de notas de crédito se hace en **Ventas →
  Notas de Crédito**, con sus reglas.
- **Efectivo devuelto por una anulación:** la anulación revierte el cobro y el asiento, pero no
  registra la salida de efectivo del cajón; si la venta se cobró en una sesión ya cerrada, esa
  devolución no entra sola en el esperado (mismo límite que la devolución de abono en efectivo,
  §8.4).
- **No hay campo de observaciones** en el modal: el detalle va en el motivo **«Otro»** (el
  contrato no envía `notes`).
- **La devolución de abono en efectivo** aún **no** integra el esperado/arqueo (incremento 1.3).
- Los **plazos** se muestran según la configuración vigente (plazo de anulación y
  `creditNoteMaxDays`); si la empresa cambia la configuración, el modal refleja el nuevo valor al
  abrirse.
- **Concurrencia (límite técnico declarado):** el tope por línea se valida al emitir y se
  recalcula con las NC activas; el motor de NC bloquea la factura y protege el total acreditado,
  pero este lote no añade idempotencia por línea. Si recibe un error de tope, cierre y reabra el
  modal para recargar las cantidades disponibles.
- La **reimpresión** de una factura es abrir de nuevo su PDF (no lleva sello). El **sello de
  reimpresión** existe para el **Cierre Z** (§8.5); no aplica a la factura.

---

## 8. Corte X y Cierre Z

### 8.1 Qué es cada uno

| | **Corte X** | **Cierre Z** |
|---|---|---|
| **Cuándo se usa** | Con la sesión **abierta**, en cualquier momento del turno. | Al **cerrar** la sesión; es el reporte final del turno. |
| **¿Cierra la caja?** | **No**. Puede repetirse; **no lleva sello**. | **Sí**: fija el arqueo y cierra la sesión. |
| **Ventas totales** | Ventas no anuladas del turno, en vivo (sin la consolidada de ventas menores). | Las mismas, congeladas al cierre. |
| **Efectivo esperado** | En vivo con la fórmula de §8.4 (apertura + efectivo de ventas + ingresos − egresos − retiros − entregas; solo movimientos posteados). | El persistido al cierre, con la misma fórmula. |
| **Contado** | **«—»** (no hay conteo). | El saldo final que declaró al cerrar. |
| **Diferencia** | **«—»**. | `contado − esperado`. |
| **Desglose por método** | Los métodos con cobro propio de las ventas activas: efectivo, tarjeta y transferencia. El **abono del cliente** no crea un cobro nuevo y no aparece como método. | El mismo desglose, congelado. |
| **Movimientos de caja** | Los **posteados** de la sesión, con su total por tipo y su **neto**; los anulados no suman. | Los mismos, congelados; los anulados no suman. |
| **Reimpresión** | Repetible mientras la sesión siga abierta; **sin sello** y sin tocar el contador del Z. | La **1.ª impresión** no lleva sello; desde la **2.ª** lleva **«REIMPRESIÓN N° … — fecha/hora — usuario»** (§8.5). |
| **Botón** | **Corte X** (cabecera del POS o fila de la sesión abierta en Sesiones POS). | **Imprimir cierre (Z)** o **Reimprimir cierre (Z)** en el detalle de la sesión cerrada (§8.5). |

> **En el listado de Sesiones POS**, una sesión **abierta** muestra **«—»** en **Esperado** y
> **Diferencia** (la lista publica el arqueo persistido y la sesión aún no está cerrada); una
> sesión **cerrada** muestra los importes y el contador de impresiones del Z. El esperado **en
> vivo** de una abierta se ve en el **Corte X**, en el modal de cierre y en el detalle (si está
> abierto), salvo con **arqueo ciego** para un cajero (§9).

### 8.2 Cómo obtener un Corte X

1. Con la caja abierta, pulse **Corte X** en la cabecera del POS o en la fila de la sesión
   abierta en **Sesiones POS**; también está en el detalle de la sesión abierta (que se abre
   haciendo clic en su fila).
2. Se abre el **PDF** del corte en formato **rollo** (el backend también admite `carta`; en la
   pantalla se usa rollo). El corte **no** cierra la caja ni bloquea el turno.
3. El PDF muestra las ventas del turno, el efectivo esperado, los **movimientos de caja** (con
   totales por tipo y neto), el desglose por método y, en la parte de conteo, **«—»** en contado
   y diferencia.
4. Se puede repetir las veces que haga falta; el X **no** lleva sello ni mueve el contador de
   impresiones del Z.
5. Con **arqueo ciego** activo y un usuario sin `pos:supervisor`, el X **oculta el esperado y el
   desglose** y muestra la nota «Arqueo ciego: el esperado se publica al cerrar». El supervisor
   ve el X completo (§9).

### 8.3 Cómo cerrar la caja (Cierre Z)

1. Entre a `Ventas → Punto de venta → Sesiones POS`.
2. Localice la sesión **abierta** de su terminal (o filtre por terminal). Puede abrir su detalle
   haciendo clic en la fila.
3. Pulse **Cerrar caja** en la fila de la sesión (o en la acción que la pantalla ofrezca para la
   sesión abierta).
4. En el modal **Cerrar caja**:
   - **con arqueo visible** (modo normal o usuario con `pos:supervisor`), verá las **ventas
     totales**, el **efectivo esperado** y una **vista previa de la diferencia** (**«Diferencia
     (contado − esperado)»**) con el saldo que está capturando;
   - **con arqueo ciego** activo y un usuario sin `pos:supervisor`, el bloque de arqueo del modal
     muestra **solo «Efectivo contado»** y el aviso «Arqueo ciego: el esperado y la diferencia se
     publican al cerrar la caja»; no muestra ventas totales, esperado ni diferencia (el bloque
     **Ventas menores del día**, si aplica, sigue disponible);
   - escriba el **saldo final contado** (el efectivo que contó físicamente en el cajón);
   - si usa **ventas menores**, revise el bloque **Ventas menores del día** y pulse **Consolidar**
     si quedan pendientes (ver §11);
   - confirme con **Cerrar caja**.
5. El sistema recalcula el arqueo con la fórmula del servidor y persiste el resultado. **No** se
   cierra con el número del navegador: el servidor es la fuente de verdad.
6. Al cerrar, se abre el **detalle de la sesión cerrada**, con **ventas totales**, **efectivo
   esperado**, **saldo final contado**, **diferencia**, **movimientos de caja**, **facturas** y
   **desglose por método de pago**. Con arqueo ciego, el cierre publica contado, esperado y
   diferencia (política por defecto; §9.4).
7. Pulse **Imprimir cierre (Z)** para obtener el PDF del cierre. El Z muestra el contado y la
   diferencia que en el X aparecían como «—», además de los movimientos. La primera impresión no
   lleva sello; las siguientes, sí (§8.5).

**Reglas del cierre**

- Una sesión cerrada **no se reabre** ni se edita. Para un nuevo turno se abre una **nueva**
  sesión con su saldo inicial.
- **Doble cierre:** si intenta cerrar dos veces (o dos personas a la vez), solo la primera cierra;
  la segunda recibe «La sesión ya está cerrada» y **no** pisa el arqueo. Refresque la pantalla.
- El cierre de caja **no** anula ventas ni cobros: si detecta un error, use anulación/NC con
  supervisor según las reglas de §7, o anule el movimiento de caja con supervisor (§4.7).
- Después de cerrar, los botones de la sesión cambian: ya no se cierra de nuevo ni se registran
  o anulan movimientos; se **ve el detalle** y se **imprime o reimprime el cierre (Z)**.

### 8.4 Cómo se calculan el esperado, la diferencia y el desglose

**Fórmulas (con movimientos de caja)**

- **Ventas totales** = suma de las ventas **no anuladas** de la sesión. No incluye la factura
  **consolidada de ventas menores** (es documental y no representa una venta nueva) ni las
  facturas **anuladas**.
- **Efectivo esperado** = `saldo inicial + efectivo imputado a las ventas de la sesión +
  ingresos − egresos − retiros − entregas`. Solo cuentan los movimientos **posteados**; los
  **anulados** no suman.
  - El **efectivo imputado** es lo que el cliente pagó en efectivo y se aplicó a esas ventas; el
    **vuelto** no se suma (se registra en el cobro y el monto imputado es el que cubre la venta).
  - **No** incluye tarjeta, transferencia ni **abono del cliente** (ni, cuando exista en el
    incremento 3, QR). Una venta cobrada con el abono del cliente deja el cajón intacto.
  - **Sí** incluye los **movimientos de caja** posteados (ingresos suman; egresos, retiros y
    entregas restan). Los anulados no suman.
  - **No** incluye todavía la **devolución de abono en efectivo** del POS (limitación declarada;
    ver la nota de alcance).
- **Diferencia** = `contado − esperado`, redondeada a centavos. Si contó **más** que el esperado,
  la diferencia es **sobrante**; si contó **menos**, es **faltante**.
- **Desglose por método** = importes de los cobros aplicados a las ventas activas de la sesión,
  agrupados por método (efectivo, tarjeta y transferencia). El **abono del cliente** se aplica
  contra un anticipo existente y no crea un cobro nuevo, por lo que **no** aparece como método del
  desglose (su importe sí está en las ventas totales). Los **movimientos de caja** se muestran
  **aparte**, con su total por tipo y su neto. El desglose **no** es el arqueo del cajón por sí
  solo: el cajón se cuadra contra el **efectivo esperado**; los demás métodos sirven para
  conciliar tarjeta y transferencia.
- **Una sola fórmula:** el listado, el detalle, el Corte X, el Cierre Z y el cierre usan la misma
  fórmula; el servidor la recalcula al registrar y al cerrar.

> **Nota de alcance.** Si usa **Devolver abono** en efectivo desde el POS, esa salida de efectivo
> **todavía no** está incluida en el esperado por movimientos de caja (queda para el incremento
> 1.3) y producirá una diferencia. Regístrela en la observación del cierre y avise al supervisor.

**Ejemplo**

- Saldo inicial: Bs 100,00.
- Ventas del turno: Bs 200,00 cobrados Bs 150,00 en efectivo y Bs 50,00 con tarjeta.
- Movimientos: **Ingreso** Bs 50,00; **Egreso** Bs 20,00 (neto +Bs 30,00).
- **Ventas totales** = Bs 200,00.
- **Efectivo esperado** = 100,00 + 150,00 + 50,00 − 20,00 = **Bs 280,00** (no suma los Bs 50,00
  de tarjeta).
- Si contó Bs 278,00: **diferencia** = 278,00 − 280,00 = **−Bs 2,00** (faltante).
- **Desglose de ventas**: efectivo Bs 150,00; tarjeta Bs 50,00.
- **Movimientos**: ingreso Bs 50,00; egreso Bs 20,00; neto +Bs 30,00.

### 8.5 Reimpresión del Cierre Z y sello

- **Corte X:** se puede volver a generar mientras la sesión siga abierta; **no** lleva sello ni
  mueve el contador de impresiones del Z.
- **Cierre Z:** se imprime desde el detalle de la sesión cerrada. La **primera impresión** usa el
  botón **Imprimir cierre (Z)** y **no** lleva sello; las siguientes usan **Reimprimir cierre
  (Z)** y llevan el **sello de reimpresión** en el PDF:
  **«REIMPRESIÓN N° 1 — dd/MM/yyyy HH:mm — usuario»** en la 2.ª impresión, **N° 2** en la 3.ª, y
  así sucesivamente. El sello lo dibuja el PDF del backend; la pantalla no lo simula.
- **Contador en el detalle:** una vez impreso el Z, el detalle de la sesión cerrada muestra
  **Impresiones: N** (1 tras la primera impresión, 2 tras la segunda…); si N > 1 agrega
  **Reimpresiones: N − 1**, y si ya hubo más de una impresión muestra también la fecha/hora y el
  usuario de la **última reimpresión**. Antes de la primera impresión no aparece el contador. El
  botón cambia a **Reimprimir cierre (Z)** en cuanto el Z se imprimió una vez.
- **Cuándo reimprimir:** cuando el original se perdió o se dañó, o cuando se pide una copia. Cada
  reimpresión queda sellada y trazada (número, fecha/hora y usuario); sirve como copia
  identificada del original, no como un arqueo nuevo.
- **No se reimprime para «corregir» el cierre:** la sesión cerrada no se reabre ni se edita, y el
  Z siempre muestra los importes congelados al cerrar. Un error se corrige con anulación/NC o con
  la anulación de un movimiento antes de cerrar.

---

## 9. Arqueo ciego

El **arqueo ciego** es un control de **sesgo**: el cajero cuenta el efectivo del cajón y cierra
la caja **sin ver antes el esperado ni la diferencia**. Cuando está activo, el sistema **oculta**
esos datos al cajero —no solo en pantalla: también en la API y en el PDF del Corte X— y se los
muestra al supervisor. Por defecto está **apagado**: mientras no se active, el POS funciona como
hasta ahora (arqueo visible).

### 9.1 Cómo activarlo

1. Vaya a `Administración → Configuración → Parametrización` (la pantalla de **Ajustes** del POS,
   URL `/settings`).
2. En la sección **POS — Arqueo ciego** (después de **POS — Ventas menores (Bolivia)**), active el
   interruptor **Arqueo ciego** (setting `posBlindCount`). La pantalla explica: «Cuando está
   activo, el cajero no ve el efectivo esperado ni la diferencia antes de contar; el supervisor
   sí. Al cerrar la caja, el Z publica el resultado»; y que, activado, el cajero solo captura
   **Efectivo contado** y el esperado, la diferencia y el desglose quedan ocultos hasta cerrar
   (por defecto, apagado).
3. Guarde los cambios. Requiere `settings` en escritura.

El ajuste aplica a la operación del POS desde ese momento; el estado se publica en
`GET /pos/config` (`blindCount`) para que la pantalla sepa qué mostrar. El supervisor conserva
la vista completa (`canSeeArqueo`).

### 9.2 Qué ve el cajero y qué ve el supervisor

| Dónde | Cajero (sin `pos:supervisor`), con arqueo ciego | Supervisor (`pos:supervisor` o `*:*`) |
|---|---|---|
| **Modal de movimiento de caja** | Aviso «Arqueo ciego: el esperado se publica al cerrar la caja»; oculta **Esperado actual**, **Efecto del movimiento** y **Esperado resultante**. | Ve **Esperado actual**, **Efecto del movimiento** y **Esperado resultante**. |
| **Detalle de sesión abierta** | Oculta **Efectivo esperado**, **Diferencia** y **Desglose por método de pago**; mantiene **Ventas totales** y **Saldo final contado: —**, con el aviso de arqueo ciego. | Ve todo el detalle. |
| **Listado de Sesiones POS** | Abiertas: **«—»** en Esperado y Diferencia (igual para todos); cerradas: valores persistidos. | Igual (los valores de una sesión cerrada se publican). |
| **Modal de cierre** | El bloque de arqueo muestra **solo «Efectivo contado»** y el aviso «Arqueo ciego: el esperado y la diferencia se publican al cerrar la caja»; oculta **Ventas totales**, **Efectivo esperado** y **Diferencia (contado − esperado)**. | Ve todo como antes. |
| **Corte X (PDF)** | Oculta esperado y desglose; nota «Arqueo ciego: el esperado se publica al cerrar». | X completo. |
| **Detalle de sesión cerrada / Cierre Z** | **Ve contado, esperado, diferencia, desglose y movimientos**: el Z publica el resultado. | Igual. |
| **Reporte de caja** | No tiene acceso (exige `pos:supervisor`; §10). | Ve el reporte. |

> **No es solo visual.** Con arqueo ciego, la sesión abierta consultada por un usuario sin
> `pos:supervisor` devuelve `expectedBalance: null` y `paymentBreakdown: []` (y `difference:
> null`); el PDF del Corte X no imprime el esperado ni el desglose. **Mantiene** `totalSales` y
> los movimientos. El Z de una sesión cerrada y su detalle son completos.

### 9.3 Cómo se cierra con arqueo ciego

1. **Cuente el efectivo** del cajón (billetes y monedas) y anote el total, **sin** consultar el
   esperado.
2. Si usa **ventas menores**, abra **Cerrar caja** y pulse **Consolidar** si quedan pendientes
   (§11).
3. En **Sesiones POS**, localice su sesión **abierta** y pulse **Cerrar caja**.
4. El modal muestra **solo «Efectivo contado»** y el aviso de arqueo ciego. Escriba el importe
   contado y confirme con **Cerrar caja**.
5. El servidor calcula el esperado y la diferencia con la fórmula de §8.4 y persiste el cierre.
6. Se abre el **detalle de la sesión cerrada** con contado, esperado, diferencia, desglose y
   movimientos; el **Z** los publica. Imprima el **Cierre Z** (§8.5).

### 9.4 Qué pasa al cerrar

- Cerrada la sesión, **se publica el resultado**: el detalle de la sesión cerrada y el **Cierre
  Z** muestran contado, esperado, diferencia, desglose y movimientos. Es la **política por
  defecto** del incremento: el Z publica el arqueo aunque el ciego haya estado activo.
- La sesión cerrada **no se reabre** ni se edita: si hay un error, se corrige con anulación/NC o
  con la anulación de un movimiento **antes** de cerrar.
- El cierre guarda el usuario que cerró y los importes persistidos; el cierre del cajero en ciego
  solo necesita el **contado** (el servidor calcula el resto).

### 9.5 Cómo se audita

- El **detalle** de la sesión cerrada, el **Cierre Z** (con su contador y sello de reimpresión) y
  el **Reporte de caja** son la evidencia del turno: conservan ventas, métodos, movimientos,
  contado, esperado y diferencia.
- El **supervisor** puede revisar en cualquier momento el **Corte X** completo y el detalle de
  una sesión abierta, incluido el esperado y el desglose, aunque el ciego esté activo.
- Los **movimientos de caja** conservan su traza (quién los registró, quién autorizó, quién y por
  qué los anuló); las ventas conservan su anulación/NC con supervisor.
- La **configuración** del ciego (`posBlindCount`) se administra en Parametrización con permiso
  `settings` (escritura); conviene revisar quién tiene ese permiso y quién tiene
  `pos:supervisor`.

### 9.6 Advertencia: es control de sesgo, no seguridad

El arqueo ciego evita que el cajero **ajuste el conteo** al esperado que ve en pantalla. **No es
una seguridad** contra un cajero que estime el esperado (las ventas, el saldo inicial y los
movimientos son conocidos y el Z se publica al cerrar) ni reemplaza el **recuento físico**, la
revisión del supervisor ni un control interno más amplio. Úselo como una práctica de control de
sesgo, no como una garantía.

---

## 10. Reporte de caja

El **Reporte de caja** consolida el trabajo de las sesiones de un rango de fechas: ventas,
cobros por método, productos vendidos, arqueo y movimientos de caja. Sirve para **conciliar el
turno** y responder «¿cuánto vendió cada cajero, con qué métodos, qué productos y cómo quedó la
caja?».

### 10.1 Dónde está y quién lo ve

- En `Ventas → Punto de venta → Sesiones POS` (`/pos-sessions`), pestaña **Reporte de caja**
  (junto a **Sesiones**).
- La pestaña **solo existe** para quien tiene **`pos:supervisor` o `*:*`**. El rol `CAJERO` no la
  ve; si intenta consultar el endpoint `GET /pos/reports/cash`, el guard de permisos responde
  **403 «No tienes permiso para supervisor en pos»** (el 403 genérico de permisos del ERP).

### 10.2 Filtros

| Filtro | Qué hace |
|---|---|
| **Desde / Hasta** | Rango de fechas (`YYYY-MM-DD`), **inclusivo** en ambos extremos, por la **fecha de apertura** de la sesión en el **día del tenant**. Por defecto, los últimos 7 días hasta hoy del tenant. |
| **Terminal** | Una terminal (incluidas las inactivas, si tienen sesiones en el rango) o **todas las terminales**. |
| **Cajero** | Un usuario o **Todos los cajeros**; la lista se deriva de las sesiones del rango. |

Botones **Consultar**, **Exportar CSV** y **Exportar PDF**. Si no hay datos: «Sin datos para el
rango seleccionado».

### 10.3 Qué muestra

- **Resumen:** Ventas totales, Efectivo, Esperado, Contado, Diferencia y Movimientos netos.
- **Por cajero:** sesiones, ventas totales, efectivo, esperado, contado, diferencia y
  movimientos netos de cada cajero.
- **Por método:** cantidad e importe de los cobros por método de pago presentes en el rango
  (Efectivo, Tarjeta, Transferencia, Cheque, QR, Nota de crédito, etc.).
- **Por producto:** código, artículo, cantidad y total vendidos.
- **Movimientos por tipo:** Ingreso, Egreso, Retiro y Entrega de turno, con cantidad y monto; el
  neto coincide con **Movimientos netos** (`ingresos − egresos − retiros − entregas`).

**Cómo se compone el rango**

- **Ventas totales, efectivo, por método y por producto** se calculan sobre las **facturas
  activas** de las sesiones del rango: excluyen facturas **anuladas** y la **consolidada de
  ventas menores** (no hay doble conteo).
- **Movimientos:** solo los **posteados** (`POSTED`); los **anulados** no suman.
- **Sesiones abiertas:** aportan su venta y su **esperado en vivo** (apertura + efectivo +
  movimientos netos), pero **no** tienen contado ni diferencia. El **contado** y la
  **diferencia** totales suman **solo sesiones cerradas**; si un cajero no tiene ninguna sesión
  cerrada en el rango, su contado y diferencia no se informan (se muestran «—»).
- **Por método** agrupa los cobros de las ventas; el **abono del cliente** no crea un cobro nuevo
  y no aparece como método, igual que en el arqueo.

### 10.4 Exportación CSV y PDF

- **Exportar CSV:** descarga `reporte-caja-<desde>-<hasta>.csv` (UTF-8 con BOM, separador `;` y
  coma decimal para Excel en español), con secciones **RESUMEN**, **POR CAJERO**, **POR METODO**,
  **POR PRODUCTO** y **MOVIMIENTOS**, cada una con sus encabezados y filas.
- **Exportar PDF:** descarga `reporte-caja-<desde>-<hasta>.pdf` en formato **carta**, con título
  **REPORTE DE CAJA**, cabecera con el rango y los filtros (terminal/cajero o «Todos»), totales
  generales y las tablas **POR CAJERO**, **POR MÉTODO**, **POR PRODUCTO** y **MOVIMIENTOS**.
  Incluye la nota fija: «Rango por apertura de sesión (día del tenant); to inclusivo. Ventas y
  métodos: facturas activas (sin anuladas ni consolidadas de ventas menores). Movimientos: solo
  POSTED. Sesiones CLOSED: esperado y diferencia persistidos al cierre; sesiones OPEN: esperado en
  vivo.»
- Ambas exportaciones respetan los **filtros vigentes** al pulsar el botón.

### 10.5 Límites y alcance

- El rango es por **fecha de apertura** de la sesión (`openedAt`), no por cierre ni por fecha de
  la factura: una sesión abierta el día 30 y cerrada el 31 cuenta en el **30**; una sesión que
  cruza de mes cuenta en el mes de **apertura**.
- Excluye **facturas anuladas** y la **consolidada de ventas menores**; sin doble conteo. Cada
  factura y cada movimiento pertenecen a una sola sesión.
- Los **movimientos anulados** no suman; los **posteados** sí.
- El reporte no es un estado de resultados ni reemplaza a los libros/IVA, al reporte de ventas ni
  al arqueo por sesión: los **movimientos de caja no son ventas** y no generan IVA.
- La **devolución de abono en efectivo** del POS todavía no está incluida en el esperado (queda
  para el incremento 1.3); si se usó, explíquelo al conciliar el rango.

### 10.6 Ejemplo de lectura y conteo

Rango **01/12/2026 – 07/12/2026**, terminal **Caja 1**, **Todos los cajeros**. El reporte muestra:

- **Resumen:** Ventas totales **Bs 5.000,00**; Efectivo **Bs 3.200,00**; Esperado **Bs 3.650,00**;
  Contado **Bs 3.660,00**; Diferencia **+Bs 10,00**; Movimientos netos **−Bs 50,00**.
- **Por cajero (Ana):** ventas Bs 5.000,00; efectivo Bs 3.200,00; esperado **Bs 3.650,00**
  (saldo inicial Bs 500,00 + efectivo 3.200,00 + movimientos netos −50,00); contado
  Bs 3.660,00; diferencia **+Bs 10,00** (sobrante); movimientos netos **−Bs 50,00**.
- **Por método:** efectivo Bs 3.200,00; tarjeta Bs 1.300,00; transferencia Bs 500,00. La suma
  (Bs 5.000,00) coincide con **Ventas totales** si no hubo abono del cliente; si hubo abono, la
  suma de métodos es menor porque el abono no crea un cobro (su importe sí está en las ventas).
- **Movimientos por tipo:** ingreso Bs 300,00; egreso Bs 100,00; retiro Bs 250,00; entrega de
  turno Bs 0,00. Neto = 300 − 100 − 250 = **−Bs 50,00**, que coincide con **Movimientos netos**.
- **Por producto:** cada artículo con su cantidad y total; la suma de los totales de producto
  cuadra con las ventas del rango.

**Cómo verificarlo en tres pasos**

1. **Ventas:** la suma de **Por método** (más el abono, si lo hubo) debe cuadrar con **Ventas
   totales**; los productos deben sumar lo mismo.
2. **Caja:** `esperado = saldo inicial + efectivo de ventas + movimientos netos`. La
   **diferencia** = `contado − esperado`; compárela con el Z de cada sesión cerrada.
3. **Movimientos:** el neto de **Movimientos por tipo** debe coincidir con **Movimientos netos**
   y con el efecto en el esperado. Si algo no cuadra, revise facturas anuladas, movimientos
   anulados, sesiones abiertas, devolución de abono en efectivo (fuera del esperado) y el rango
   por apertura.

---

## 11. Ventas menores (Art. 16 de la Ley 843)

El régimen de **ventas menores** permite que las ventas por debajo de un umbral no exijan una nota
fiscal individual, pero sí un **registro diario** y **una factura consolidada** por el total del
día. Es opcional y se configura por empresa.

### 11.1 Configuración

1. Vaya a `Administración → Configuración → Parametrización`.
2. En la sección **POS — Ventas menores (Bolivia)**:
   - active **Consolidar ventas menores**;
   - fije el **Umbral de venta menor** (monto en moneda base; por defecto **5,00**; la norma
     permite actualizarlo por decreto);
   - elija el **Cliente genérico (consumidor final)**: es el cliente al que se emite la factura
     consolidada y el que el POS preselecciona como consumidor final.
3. Guarde los cambios.
4. Si el interruptor está apagado, no se marcan ventas menores ni se consolida; las ventas al
   cliente genérico se emiten como factura normal con la serie legal.

> El campo **Cliente genérico (consumidor final)** aparece con el bloque de ventas menores; si no
> lo ve, active primero **Consolidar ventas menores**. Debe ser un cliente **activo** de tipo
> cliente.

### 11.2 Cómo funciona

- Una venta al **cliente genérico** cuyo total sea **inferior al umbral** se marca internamente
  como **venta menor** (`isMinorSale`): recibe una numeración de control **POS-…** mientras no se
  consolida; **no** consume la serie legal de facturación.
- La venta menor **sí registra** stock (si es directa), impuestos, pago y asiento: el régimen no
  exime de registrar la operación, solo de emitir una nota fiscal individual.
- Al cierre de la sesión, el modal **Cerrar caja** muestra el bloque **Ventas menores del día**:
  - número de ventas, total en Bs e IVA;
  - ventas **pendientes de consolidar** y su total, con el botón **Consolidar**;
  - facturas consolidadas ya generadas: «✔ Consolidada en **POS-…** (N ventas · Bs …)».
- **Consolidar** genera **una factura consolidada** del día con todas las ventas menores
  pendientes. Esa factura es **documental**:
  - no tiene líneas ni movimiento de stock propios;
  - no tiene pagos ni asiento contable propios (cada venta menor ya los registró);
  - su total y su IVA son la **suma exacta** de las ventas menores, no un recálculo;
  - no cambia los ingresos del período ni el IVA del Formulario 200;
  - se excluye del arqueo y de los conteos (el efectivo ya entró con cada venta menor).
- La consolidada se numera con las series del módulo y queda visible en **Ventas → Facturas de
  Venta** con la marca **Consolidada (N)**.

### 11.3 Errores típicos

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| «La consolidación de ventas menores está desactivada…» | El interruptor está apagado. | Actívelo en Parametrización. |
| «Configure el cliente genérico de ventas menores…» | No hay cliente genérico configurado. | Elija un cliente activo en el campo **Cliente genérico**. |
| «No hay ventas menores pendientes de consolidar en esta sesión» | Ya se consolidaron o no hubo ventas menores. | No haga nada; o cierre la caja si ya está todo consolidado. |
| Una venta al cliente genérico no se marca como menor | El total no está por debajo del umbral, el régimen está apagado o el cliente no es el genérico. | Revisar umbral, interruptor y cliente. |

---

## 12. Roles: CAJERO, POS_SUPERVISOR y administrador

| Rol | Qué puede hacer | Qué NO puede hacer |
|---|---|---|
| **`CAJERO`** (nuevo en Fase 0; ampliado en el incremento 1.1) | Operar el POS: vender, abrir/cerrar caja, consultar y cargar pedidos, ver/imprimir facturas y tickets, Corte X/Cierre Z, ver sus sesiones; devolver el abono del cliente; **registrar movimientos de caja** (Ingreso/Egreso directo; Retiro/Entrega de turno con autorización de supervisor) y **elegir la cuenta de contrapartida** (`accounts:view`); abrir **Devolver / Acreditar** (NC parcial) y **Anular**, que requieren autorización de un supervisor. | No puede autorizar anulaciones, notas de crédito (incluida la **NC parcial**), **Retiros/Entregas de turno** ni **anulación de movimientos**; no ve el arqueo ciego ni el **Reporte de caja**. El rol no concede `pos:supervisor`, `pos:cancel`, `sale-invoices:cancel` ni `sales-credit-notes:create`. Tampoco administra terminales/configuración. |
| **`POS_SUPERVISOR`** (existente; sin cambios de permisos en los incrementos 1.1 y 1.2-a) | Autorizar operaciones sensibles del POS con **sus propias credenciales** en el modal: **anular facturas**, **notas de crédito** (incluida la **NC parcial** desde el POS, acción **Devolver / Acreditar**), devoluciones sin documento de origen (anclas manual/garantía), **Retiro y Entrega de turno** y **anulación de movimientos de caja**; **ver el arqueo ciego** (esperado/desglose) y el **Reporte de caja** (permiso `pos:supervisor`). | No sustituye al administrador para configuración; para operar el POS completo (abrir/cerrar caja) necesita además `CAJERO` o el permiso `pos:edit`. |
| **`ADMIN`** | Todo el sistema (`*:*`), incluida la configuración y la autorización. | — |

> **Novedades de roles del incremento 1.1 (caja completa).** `CAJERO` suma **`accounts:view`**
> (lectura del plan de cuentas), necesario para el selector de **cuenta de contrapartida** del
> movimiento; no le da acceso a la administración de cuentas ni a `pos:supervisor`.
> `POS_SUPERVISOR` **no cambia**: con `pos:supervisor` —que ya tenía— autoriza Retiro/Entrega y
> la anulación de movimientos, ve el arqueo ciego y accede al Reporte de caja. `ADMIN` (`*:*`)
> conserva todo.
>
> **Novedades de roles del incremento 1.2-a (post-venta financiera).** Los permisos **no
> cambian**. `Devolver / Acreditar` (NC parcial) exige credenciales de un supervisor con
> **`pos:supervisor`** y **`sales-credit-notes:create`**; **Anular** exige `pos:supervisor` y
> `sale-invoices:cancel`. `CAJERO` puede abrir el modal y leer la elegibilidad, pero **no puede
> autorizar** la NC parcial con sus credenciales (403). `ADMIN` (`*:*`) conserva todo.

**Cómo se asignan**

1. **Roles:** `Administración → Acceso → Roles`. Asigne el rol `CAJERO` a los usuarios de caja; el
   `POS_SUPERVISOR` a los responsables de autorizar. Un usuario puede tener varios roles.
2. **Terminales:** en la ficha del usuario, en **TERMINALES POS ASIGNADAS**, marque las terminales
   que podrá usar y, si quiere, la **Terminal POS por defecto**.
3. **Sucursal y almacén:** asigne **Sucursal por defecto** y **Almacén por defecto** (de esa
   sucursal) al usuario; el almacén debe pertenecer a la sucursal del terminal.
4. Si concede permisos a un rol existente, el usuario debe **cerrar sesión y volver a entrar** para
   refrescarlos.

> **Límite declarado del RBAC actual (Fase 0 e incremento 1.1; no se toca en este incremento).**
> Los permisos efectivos son la **unión** del rol base legacy (`User.role`: `ADMIN` o `USER`) y
> los roles de acceso. El default de `USER` conserva permisos como `sale-invoices:cancel`,
> `sales-credit-notes:create`, `pos:delete` e `incoming-payments:create`; asignar `CAJERO` **no
> los quita**. En el POS, anular, emitir NC, autorizar Retiro/Entrega o anular un movimiento y
> ver el arqueo ciego/reporte exigen un usuario con `pos:supervisor` (que `CAJERO` no tiene), así
> que el mostrador queda cubierto; para una separación estricta **fuera del POS** hay que revisar
> la matriz/rol base (decisión de seguridad aparte). Ver capítulo 05.

**Cómo autoriza un supervisor**

- Al intentar anular, emitir una NC (total o **parcial** desde **Devolver / Acreditar**), al
  registrar un **Retiro/Entrega de turno** o al **anular un movimiento de caja**, el POS abre el
  modal de autorización (o el bloque **Autorización de supervisor**) y pide **usuario y
  contraseña** de un supervisor (no las del cajero). El sistema valida en el backend que el
  usuario esté activo y tenga el permiso requerido (`pos:supervisor` y, para anular/NC, los
  permisos del documento: `sale-invoices:cancel` o `sales-credit-notes:create`).
- El documento o movimiento queda atribuido al supervisor que autorizó y al cajero que operó; el
  motivo de la anulación/retiro/entrega queda guardado.
- Si el supervisor no tiene el permiso, el sistema responde «El usuario no tiene permisos de
  supervisor de caja» o el mensaje específico de la operación (por ejemplo «El supervisor no tiene
  permiso para generar notas de crédito»); si el cajero escribe sus propias credenciales en un
  Retiro/Entrega o anulación de movimiento, recibe 403.
- **Recomendación:** no asigne el rol de supervisor a todos los cajeros; separe quien opera y
  quien autoriza, y no comparta contraseñas.

---

## 13. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| «No tiene una terminal POS asignada» | El usuario no tiene terminal asignada. | Asigne una terminal en la ficha del usuario. |
| «No tiene permiso para usar esta terminal POS» / «…para vender en esta terminal POS» / «…para operar en esta terminal POS» | El usuario no está asignado a esa terminal. | Asígnelo en **TERMINALES POS ASIGNADAS**. |
| «El terminal ya tiene una sesión abierta» | La terminal ya tiene caja abierta (por usted u otro turno). | Use la sesión abierta o ciérrela antes de abrir otra. |
| «Debe abrir una sesión de caja antes de vender» | No hay caja abierta en la terminal. | Abra caja (§3). |
| «La sesión de caja está cerrada. Abra una nueva sesión antes de vender.» | La sesión se cerró (o la cerró otro). | Abra una nueva sesión. |
| «La sesión ya está cerrada» | Intento de cierre doble. | Refresque; la sesión ya está cerrada y el arqueo no se modifica. |
| «No se pueden registrar movimientos en una sesión cerrada» | Se intentó registrar un movimiento de caja en una sesión ya cerrada. | Abra una **nueva** sesión; los movimientos de una sesión cerrada no se registran. |
| «No se puede anular un movimiento de una sesión cerrada: el arqueo está congelado» | Se intentó anular un movimiento de una sesión cerrada. | El arqueo ya quedó fijado; no se anula. Si el error es de una venta/cobro, use anulación/NC con supervisor (§7). |
| «El movimiento ya fue anulado» | Se intentó anular dos veces el mismo movimiento. | Refresque la lista; el movimiento ya está **Anulado** y conserva su traza. |
| «La cuenta de contrapartida es obligatoria cuando la contabilidad está activa» | Contabilidad activa y no se eligió cuenta de contrapartida (o se intentó registrar por API sin ella). | Elija una **cuenta de contrapartida** válida en el modal; si no hay cuentas, pida que configuren el plan. |
| «No se pudo recuperar la cuenta de CASH del documento INCOMING_PAYMENT: …» / «No se pudo generar el asiento contable del movimiento de caja; no se registró el movimiento» | Falta el mapeo contable de la cuenta de **Caja** (`INCOMING_PAYMENT / CASH`) o el asiento no se pudo armar; el movimiento no se registró. | Configure la fila **`INCOMING_PAYMENT / CASH`** en Contabilidad → Mapeos contables; si persiste, revise el plan de cuentas y el período contable. |
| «No se pudo reversar el asiento contable del movimiento de caja; el movimiento no se anuló» | La anulación no pudo reversar el asiento (período cerrado o fallo contable); el movimiento sigue **Posteado**. | Revise el período contable y el mapeo; el movimiento no se anuló. |
| «La cuenta de contrapartida …» (no existe en esta empresa / está inactiva o bloqueada / es agrupadora / no acepta asientos automáticos / exige socio, proyecto o dimensiones) | La cuenta elegida no sirve para el asiento; el movimiento no se registró. | Elija una cuenta activa, de detalle, que acepte asientos automáticos y sin requisitos de socio/proyecto/dimensiones; si falta, pida que la creen o activen. |
| «Se requiere autorización de supervisor (usuario y contraseña) para esta operación de POS» al registrar **Retiro/Entrega** o **anular un movimiento** | La operación exige un usuario con `pos:supervisor` y no se completó la autorización. | Llame al supervisor para que escriba **su** usuario y contraseña en el modal; el cajero no puede autorizar con las suyas. |
| No aparece la pestaña **Reporte de caja** / 403 «No tienes permiso para supervisor en pos» al consultar `GET /pos/reports/cash` | El usuario no tiene `pos:supervisor` (por ejemplo `CAJERO`). | Use un usuario con rol `POS_SUPERVISOR` o un administrador. |
| No aparece el botón **Movimiento de caja** | No hay caja abierta en la terminal, o el usuario no tiene `pos:create`. | Abra caja (§3) o revise el rol; el botón solo aplica con sesión abierta. |
| No aparece **Registrar movimiento** en el detalle | La sesión está **cerrada**: el detalle es de solo lectura. | Es el comportamiento esperado; los movimientos de una sesión cerrada no se registran ni anulan. |
| No veo el esperado/desglose en mi caja abierta | **Arqueo ciego** activo y usuario sin `pos:supervisor`. | Es el comportamiento esperado: cuente y cierre; el Z publica el resultado. El supervisor sí ve el arqueo (§9). |
| «La sesión de caja (ID …) no existe» / «Sesión no encontrada» / «Movimiento de caja no encontrado» | Sesión o movimiento borrado/ajeno o terminal equivocada. | Recargue la terminal y verifique la sesión/movimiento activo. |
| «La sucursal (branchId) es obligatoria.» al registrar un movimiento | La terminal de la sesión no tiene sucursal asignada (terminal legada); el movimiento no se registra. | Asigne una **sucursal** a la terminal en **Terminales POS** y reintente. |
| «El motivo del movimiento de caja es obligatorio» / «El motivo de la anulación del movimiento es obligatorio» / «El importe del movimiento de caja debe ser mayor que cero (mínimo 0,01)» | Faltó el motivo o el importe no es mayor que cero. | Escriba el **Motivo** y un **Importe** mayor a cero antes de guardar. |
| «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar» / popup «Tipo de cambio del día requerido» | Falta la tasa del día de la moneda secundaria. | Cárguela en **Tesorería → Tipos de Cambio** y reintente; el popup ofrece el acceso directo. |
| «La venta POS requiere un almacén (warehouseId)» | El usuario no tiene almacén por defecto. | Asigne **Almacén por defecto** en la ficha del usuario (de la sucursal del terminal). |
| «El almacén no pertenece a la sucursal del documento» | El almacén por defecto es de otra sucursal. | Corrija el almacén del usuario o la sucursal del terminal. |
| No deja vender: stock insuficiente | El artículo no tiene stock disponible en el almacén para la cantidad/UoM pedida. | Verifique stock/almacén (cap. 08); use la cantidad disponible o **factura con entrega pendiente** si el stock llegará con la entrega (y coordine la entrega). |
| «El pago (Bs …) es insuficiente para el total de la venta (Bs …)» | Suma de pagos menor que el total. | Agregue un medio de pago o suba el monto. |
| «El pago (Bs …) excede el total de la venta (Bs …)…» | Escribió de más en **Monto**. | Escriba en **Monto** lo que cubre la venta y en **Recibido** lo que entregó el cliente; el cambio se calcula solo. |
| «La factura ya está anulada» / no deja anular | La factura ya fue anulada, o está **fuera del plazo** de anulación. | No la use; revise el estado en **Ventas → Facturas**. Fuera del plazo corresponde NC (§7.4). |
| «El pedido … ya está facturado (…). No se puede facturar dos veces.» | El pedido tiene factura activa o ya fue facturado. | Use la factura existente; no cargue el pedido de nuevo. |
| «El usuario no tiene permisos de supervisor de caja» / «Credenciales del supervisor inválidas» | El usuario/contraseña no existe, no está activo o no tiene rol/permiso de supervisor. | Escriba las credenciales de un `POS_SUPERVISOR` o administrador activo; si no hay, asigne el rol. |
| «El supervisor no tiene permiso para cancelar facturas» / «…para generar notas de crédito» | El supervisor existe pero no tiene el permiso del documento. | Asigne el permiso/rol correspondiente o llame a un administrador. |
| «No tiene permiso para cancelar facturas» al anular | El supervisor que autoriza no tiene `sale-invoices:cancel`. | Llame a un supervisor con ese permiso (o administrador). |
| «El documento … tiene N cobro(s) aplicado(s)… Anule primero el cobro…» / «…tiene N entrega(s) viva(s)… Devuelva la entrega…» / «…ya tiene … acreditados por nota de crédito… Anule primero esa nota de crédito…» al anular | La factura tiene un **efecto vivo** que impide anularla: cobros que no se revirtieron, una entrega viva o una NC ya emitida. | Siga el paso que indica el mensaje. En el POS la anulación revierte primero los cobros aplicados; si el bloqueo es una entrega, devuélvala en **Ventas → Devoluciones** y reintente; si es una NC, anúlela en **Ventas → Notas de Crédito**. |
| El PDF/ticket no abre | El navegador bloquea ventanas emergentes. | Permita ventanas emergentes para el dominio del ERP y repita **Imprimir ticket** / **Corte X** / **Imprimir cierre (Z)** / **Reimprimir cierre (Z)**. |
| El botón **Corte X** no aparece | No hay caja abierta en la terminal seleccionada. | Abra caja; el Corte X solo aplica con sesión abierta. |
| «No hay ventas menores pendientes de consolidar…» / la consolidación falla | Régimen apagado, cliente genérico sin configurar o nada pendiente. | Revise §11.1; si ya consolidó, no hay nada más que hacer. |
| La diferencia de caja no cuadra tras **Devolver abono** en efectivo | La devolución de abono en efectivo **todavía no** está incluida en el esperado por los movimientos de caja (limitación declarada; se corrige en el incremento 1.3). | Informe al supervisor y documente la diferencia en la observación del cierre. |
| No aparece el cliente genérico/consumidor final | El campo **Cliente genérico** no está configurado o el régimen no está activo. | Configúrelo en Parametrización (§11.1); verifique que sea un cliente activo. |
| **Devolver / Acreditar** → banner **Corrección por anulación**: «Dentro del plazo de anulación (hasta <AAAA-MM-DD>): la corrección es anular la factura. Usá el botón Anular.» y «La Nota de Crédito no se ofrece dentro de este plazo.» | La factura está dentro del plazo legal de anulación: la vía es **Anular**, no la NC. | Cierre el modal (solo ofrece **Cerrar**), pulse **Anular** en la fila y pida las credenciales del supervisor (§7.3). Si la anulación está bloqueada, el mensaje de **Anular** indica el paso que la libera. |
| Banner **No se puede acreditar** con el motivo (por ejemplo «No quedan cantidades por acreditar en esta factura.» o «La factura está anulada: no se puede emitir una nota de crédito.») | El estado de post-venta determinó que la factura no admite NC; si el motivo es el del tope de días, se muestra el mensaje del motor. | Siga el mensaje; el modal no envía la solicitud. |
| Al acreditar: «La factura <código> está dentro del plazo de anulación (hasta el <AAAA-MM-DD>, día <N> del mes siguiente a su emisión, RND 10-0016-17): dentro del plazo la corrección es la ANULACIÓN (revierte el IT); la nota de crédito aplica solo fuera de ese plazo…» | La factura está dentro del plazo (el backend revalida la regla al emitir; <N> es el día configurado, 9 por defecto). | Anule la factura con supervisor (§7.3); si el mensaje añade «La anulación no se puede ahora mismo: …», siga ese paso (por ejemplo, devolver la entrega). |
| Al acreditar: «La factura se emitió hace N días y el plazo para acreditarla es de M días (parámetro «días para la nota de crédito»). Fuera de ese plazo la devolución se registra como un ajuste manual, no como nota de crédito contra la factura.» | Pasó el tope **`creditNoteMaxDays`** (180 días por defecto; `0` = sin límite). | La NC contra esa factura ya no procede; consulte al contador para el ajuste. Si la política de la empresa cambió, revise **«Días para la nota de crédito»** en Parametrización. |
| «La factura está anulada: no se puede emitir una nota de crédito.» / «No se puede crear una nota de crédito desde una factura cancelada» | La factura está **CANCELADA** (aunque su fecha caiga dentro del plazo de anulación: el modal muestra el bloqueo, no la ruta Anular; en la lista las anuladas solo muestran **Ver/Imprimir**). | No se acredita una factura anulada; revise el estado y use la factura correcta. |
| «No quedan cantidades por acreditar en esta factura.» | Ya se acreditó (por NC activas) todo lo vendido en la factura. | No hay nada más que acreditar; si el cliente devuelve mercadería, la devolución física se gestiona en **Ventas → Devoluciones** (incremento 1.2-b la trae al POS). |
| «La cantidad solicitada para "<artículo>" (<solicitado>) supera la disponible por acreditar (<disponible>).» | La cantidad pedida excede el **Disponible** de la línea; puede que otra NC se haya emitido mientras el modal estaba abierto. | Baje la cantidad al disponible; cierre y reabra el modal para recargar las cantidades. |
| «La línea <id> no pertenece a la factura <código>.» / «La línea <id> está repetida en la solicitud.» / «La cantidad de la línea <id> debe ser un número mayor a 0.» | La solicitud de NC trae una línea ajena, repetida o una cantidad inválida (por ejemplo, el modal quedó desactualizado). | Cierre y reabra **Devolver / Acreditar**; seleccione de nuevo las líneas y cantidades. |
| «El motivo de la nota de crédito es obligatorio» | No se escribió el **motivo** al acreditar líneas. | Elija un motivo en **Motivo de la devolución o acreditación** (o **Otro** con su descripción) y reintente. |
| Validaciones del modal: «Selecciona al menos una línea con cantidad mayor a cero.» / «La cantidad a acreditar de <código> no puede superar lo disponible (<n>).» / «El motivo es obligatorio.» / `Describe el motivo cuando elegís «Otro».` / «Ingresa el usuario y la contraseña del supervisor.» | Faltó una cantidad, la cantidad excede el disponible, faltó el motivo o su descripción, o faltaron las credenciales del supervisor. | Complete lo que indica el mensaje; el backend revalida igual al enviar. |
| «Se requiere autorización de supervisor (usuario y contraseña) para esta operación de POS» (400) / «Credenciales del supervisor inválidas» (401) / «El usuario no tiene permisos de supervisor de caja» (403) / «El supervisor no tiene permiso para generar notas de crédito» (403) / «El usuario no tiene permisos de supervisor de caja o no tiene permiso para generar notas de crédito.» (403 sin mensaje) | Faltaron las credenciales, no son de un supervisor activo con `pos:supervisor`, o el supervisor no tiene `sales-credit-notes:create`; el cajero no puede autorizar con las suyas. | Llame a un `POS_SUPERVISOR` (o administrador) activo con permiso de NC; si falta el permiso, asígnelo en **Administración → Roles** (cap. 05). |
| 403 «No tienes permiso para … en pos» al abrir **Devolver / Acreditar**, leer la factura o emitir la NC | El rol no tiene `pos:view` / `pos:create`, o el supervisor no tiene `pos:supervisor` / `sales-credit-notes:create`. | Revise el rol en **Administración → Acceso → Roles** (cap. 05). El `CAJERO` puede abrir el modal y leer la elegibilidad, pero no autorizar la NC. |
| No aparece el botón **Devolver / Acreditar** en la fila | La factura está **anulada** (solo muestra **Ver/Imprimir**) o no es una factura/reserva (es un pedido). | Revise el estado y la pestaña; las anuladas no se acreditan. |

---

## 14. Checklist de cierre de caja

1. **Revise las ventas del turno** en la sesión (y las anulaciones/NC del turno, si las hubo).
2. **Movimientos de caja:** confirme que todos los **ingresos, egresos, retiros y entregas de
   turno** del turno estén registrados, con su motivo y (si corresponde) su cuenta de
   contrapartida y autorización. Si alguno se registró mal, **anúlelo con supervisor antes de
   cerrar** (§4.7): un movimiento no se edita ni se borra.
3. **Ventas menores:** si usa el régimen, abra **Cerrar caja**, revise **Ventas menores del día**
   y pulse **Consolidar** si hay pendientes; confirme que no queden ventas menores sin consolidar.
4. **Cuente el efectivo físico** del cajón (billetes y monedas) y tenga el importe a mano. Con
   **arqueo ciego** activo, cuente **sin** consultar el esperado.
5. Abra **Sesiones POS**, localice la sesión abierta de su terminal y pulse **Cerrar caja**.
6. Escriba el **saldo final contado**.
   - Con **arqueo visible**: revise el **esperado** y la **vista previa de la diferencia** antes
     de confirmar.
   - Con **arqueo ciego**: el modal solo pide **Efectivo contado** y muestra el aviso; el
     esperado y la diferencia se publican al cerrar.
7. Si la diferencia **no es cero**, identifique la causa antes de cerrar: vuelto mal dado,
   movimiento de caja faltante o mal registrado, devolución de abono en efectivo, cobro no
   registrado, conteo. Anote la explicación para el supervisor.
8. Confirme **Cerrar caja**. El sistema recalcula y persiste el arqueo; se abre el **detalle** de
   la sesión cerrada.
9. Pulse **Imprimir cierre (Z)** (primera impresión, sin sello) y guarde/archive el PDF del turno.
   Si necesita otra copia, use **Reimprimir cierre (Z)**: la copia lleva el sello
   **REIMPRESIÓN N° …** y queda trazada (§8.5).
10. Verifique en el detalle: **ventas totales**, **efectivo esperado** (con movimientos),
    **contado**, **diferencia**, **movimientos de caja** y **desglose por método**; revise
    **Impresiones**/**Reimpresiones** y la **última reimpresión**.
11. Compruebe que la sesión figura como **Cerrada** en el listado y que no queda ninguna sesión
    abierta en la terminal. Para el siguiente turno, abra una **nueva** sesión con su saldo
    inicial.
12. Si hay diferencia o alguna operación fuera de lo normal, entréguela al supervisor con el PDF
    del Z y la observación escrita. Si alguien reimprimió el Z, el sello y la traza indican quién
    y cuándo.

---

## 15. Lo que todavía no está (incremento 1.2-b, 1.3, 1.4 y Fase 2)

Para evitar expectativas equivocadas, esto **no** está disponible en la versión actual (Fase 0,
incremento 1.1 «caja completa» e incremento 1.2-a «post-venta financiera», 2026-12-16):

| Capacidad | Fase prevista |
|---|---|
| Devoluciones físicas y **cambio** desde el POS; reembolso en tarjeta desde el modal de post-venta; elección de «no reingresar stock» por línea | Incremento 1.2-b |
| Devolución de abono en efectivo incluida en el **esperado/arqueo** de caja | Incremento 1.3 |
| Crédito/fiado y pago parcial con cupo del socio y CxC | Incremento 1.3 |
| Método de pago **QR** (registro con cuenta/referencia; sin banco) | Incremento 1.3 |
| Alta rápida de cliente desde el POS | Incremento 1.3 |
| Tope de descuento por cajero y precio manual autorizado por supervisor | Incremento 1.3 |
| Terminal con almacén/serie/formato de impresión por terminal | Incremento 1.4 |
| Offline | Fase 2 |
| ESC/POS + cajón; venta en espera; lealtad/cupones/regalos; multi-moneda; QR bancario; e-facturación; verticales (restaurante/mesas, delivery) | Fase 2 / fuera de v1 |

**Lo que sí existe hoy además de lo descrito:** el POS permite **devolver el abono** del cliente
(con destino caja/banco), **anular** (dentro del plazo), **NC parcial o total** desde **Devolver /
Acreditar** (§7.4; la total, con **Seleccionar todo** si no había acreditaciones previas),
**saldo a favor** aplicable o reembolsable,
**movimientos de caja** (§4), **arqueo ciego** (§9), **Corte X / Cierre Z** con movimientos y
**reimpresión sellada** (§8) y **Reporte de caja** (§10). La devolución de abono en efectivo
todavía **no** se refleja en el esperado (ver §8.4).

> El detalle de los incrementos 1.2-b, 1.3, 1.4 y de la Fase 2 está en
> [`docs/plans/plan-pos-estandar.md`](../plans/plan-pos-estandar.md). Lo que todavía no está
> **no** debe anunciarse como disponible.

---

## 16. Para seguir

- **Guía rápida del cajero:** [`docs/guides/guia-cajero-pos.md`](../guides/guia-cajero-pos.md).
- **Ventas (facturas, FRV, anulación, NC, devoluciones, cobros):** [capítulo 06](06-ventas.md).
- **Tesorería (cobros, pagos, bancos, tasa del día):** [capítulo 10](10-tesoreria.md).
- **Usuarios, roles y permisos:** [capítulo 05](05-usuarios-roles-permisos.md).
- **Asientos contables (movimientos de caja y NC parcial, que reutiliza el asiento de NC):** [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §12 y §2.
- **Flujos de documentos (los movimientos de caja no son documentos comerciales; cadena POS → NC parcial):** [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md).
- **Plan del POS genérico estándar (Fase 0, incremento 1.1, 1.2-a y plan de los incrementos 1.2-b–1.4 / Fase 2):** [`plan-pos-estandar.md`](../plans/plan-pos-estandar.md).

---

[← Anterior: 12 · Administración](12-administracion.md) · [Volver al índice del manual](README.md)
