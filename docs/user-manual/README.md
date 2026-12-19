# Manual de Usuario — ERP Suite

Este manual está escrito para **usuarios finales** del ERP: personas que configuran la empresa, cargan maestros y operan el día a día. No presupone conocimientos de programación ni de bases de datos.

La documentación se organiza en **dos tomos**:

| Tomo | Contenido | Capítulos |
|------|-----------|-----------|
| **Tomo 1 — Configuración y maestros** (este tomo) | Todo lo que hay que dejar listo **antes** de operar: acceso al sistema, centro de configuración, contabilidad e impuestos, socios y artículos, usuarios y permisos. | [`01-primeros-pasos.md`](01-primeros-pasos.md) · [`02-centro-de-configuracion.md`](02-centro-de-configuracion.md) · [`03-contabilidad-e-impuestos.md`](03-contabilidad-e-impuestos.md) · [`04-maestros.md`](04-maestros.md) · [`05-usuarios-roles-permisos.md`](05-usuarios-roles-permisos.md) |
| **Tomo 2 — Operación diaria y reportes** | El ciclo operativo completo: ventas, compras, inventario, producción, tesorería, contabilidad/reportes, administración y **POS/caja**. | [`06-ventas.md`](06-ventas.md) · [`07-compras.md`](07-compras.md) · [`08-inventario.md`](08-inventario.md) · [`09-produccion.md`](09-produccion.md) · [`10-tesoreria.md`](10-tesoreria.md) · [`11-contabilidad-y-reportes.md`](11-contabilidad-y-reportes.md) · [`12-administracion.md`](12-administracion.md) · [`13-pos.md`](13-pos.md) |

> **Alcance de este tomo.** Todas las pantallas, campos y mensajes fueron verificados contra el entorno de UAT con la empresa **Comercial UAT2 S.R.L.** (tenant `default`). Las capturas son reales. Si una función no existe en la interfaz, no se documenta; si algo depende de una configuración que no está activa en el entorno, se indica expresamente.

---

## 1. Cómo entrar al sistema

1. Abra el navegador (Chrome, Edge o Firefox actualizados) en la dirección que le haya indicado su administrador. En el entorno de UAT es **http://localhost:4200**.
2. Aparece la pantalla **«Seleccionar empresa»** con las empresas (tenants) disponibles. Haga clic en la tarjeta de la empresa, por ejemplo **Comercial UAT2 S.R.L.** (`default`). Puede filtrar con el buscador «Buscar empresa...».
3. Escriba su **Usuario** y **Contraseña** y pulse **Acceder**.

![Pantalla de selección de empresa](img/01-login-empresa.png)

![Formulario de credenciales](img/02-login-credenciales.png)

Credenciales de ejemplo del entorno de UAT (no usar en producción):

| Usuario | Contraseña | Perfil |
|---------|-----------|--------|
| `admin` | `admin123` | Administrador |
| `vendedor1` | `Vendedor123` | Usuario (vendedor) |
| `comprador1` | `Comprador123` | Usuario (comprador) |

> **Importante:** si la empresa tiene **moneda secundaria** configurada (en UAT2, USD), el sistema exige que exista la **tasa de cambio del día** (USD → BOB) antes de dejar operar. Si no existe, después de iniciar sesión el sistema lo lleva a **Tesorería → Tipos de Cambio** con el aviso «Bloqueo del sistema: Debes configurar el tipo de cambio USD → BOB para hoy antes de operar». Esto es normal: cargue la tasa del día y el resto del sistema se desbloquea (ver capítulo 2).

---

## 2. Convenciones de este manual

- **Rutas de menú** se escriben como `Sección → Opción` (por ejemplo, `Datos Maestros → Partners`). El menú lateral se llama **barra de navegación** o **sidebar**.
- Cada capítulo indica, cuando aplica, el **permiso** necesario (por ejemplo `items:create`) y el **rol** que lo tiene en el entorno de UAT. Si no tiene el permiso, el menú puede no mostrar la opción y la URL responde con un aviso de permisos.
- **Capturas:** están en [`img/`](img/). Se tomaron a 1600 px de ancho con los datos reales de UAT2. Puede ampliarlas haciendo clic sobre la imagen.
- Los recuadros **«Nota»**, **«Advertencia»** y **«Error típico»** resaltan lo que suele salir mal y cómo resolverlo.
- Los estados **«no disponible»** significan que la función no está implementada o no está habilitada en el entorno y por eso no se documenta paso a paso.

---

## 3. Cómo está organizado el sistema

La barra lateral agrupa las funciones por módulos. Al hacer clic en un grupo se despliegan sus opciones; el grupo activo queda resaltado.

| Grupo del menú | Qué contiene (resumen) |
|----------------|------------------------|
| **Dashboard** y **Alertas** | Panel de inicio y avisos del sistema. |
| **Trabajo** | Borradores y bandeja de aprobaciones. |
| **Informes** | Reportes, retenciones sufridas/practicadas, consultas personalizadas y salud del tenant. |
| **Ventas** | Cotizaciones, pedidos, entregas, facturas, devoluciones, notas de crédito/débito, POS y comisiones. |
| **Compras** | Cotizaciones, solicitudes, órdenes, recibos, facturas, devoluciones, notas y precios de entrega. |
| **Finanzas** | Asientos contables, plan de cuentas, mapeos contables, años fiscales y activos fijos. |
| **Tesorería** | Pagos recibidos/efectuados, bancos, extractos, conciliaciones, monedas y tipos de cambio. |
| **Producción** | Órdenes, emisiones/recibos, recetas (BOM), centros de trabajo, recursos y rutas. |
| **Inventario** | Stock, traspasos, entradas/salidas, ajustes, revalorización, tomas, lotes, series, guías y maestros de almacén. |
| **Datos Maestros** | Usuarios, empleados, cargos, partners, grupos de partners, sucursales y proyectos. |
| **Catálogo Comercial** | Precios, listas, precios especiales, unidades de medida, grupos de artículos y motivos de devolución. |
| **Ecommerce** | Pedidos web, promociones, reseñas, tienda, contenido y biblioteca de medios. |
| **Carga Masiva** | Plantillas de importación de maestros (artículos, partners, stock inicial, etc.). |
| **Administración** | Parametrización, centro de configuración, series, impuestos, retenciones, condiciones de pago, permisos, roles, auditoría y automatización. |

![Barra de navegación con un grupo desplegado](img/04-menu-lateral.png)

---

## 4. Roles de los capítulos de este tomo

| Capítulo | Para qué sirve | Permisos habituales |
|----------|----------------|---------------------|
| [01 — Primeros pasos](01-primeros-pasos.md) | Entrar, navegar, cambiar contraseña, apariencia y ayuda. | Cualquier usuario activo. |
| [02 — Centro de configuración](02-centro-de-configuracion.md) | Puesta en marcha, empresa, sucursales, almacenes, monedas, tasas, gestiones, series, unidades, marcas, precios, pagos y bancos. | Administrador (configuración). |
| [03 — Contabilidad e impuestos](03-contabilidad-e-impuestos.md) | Plan de cuentas, mapeos, maestros base, impuestos, retenciones y diferencia de cambio. | Administrador / contador. |
| [04 — Maestros](04-maestros.md) | Clientes y proveedores, artículos, producción, vendedores/compradores, proyectos y activos fijos. | Administrador / encargado de maestros. |
| [05 — Usuarios, roles y permisos](05-usuarios-roles-permisos.md) | Altas de usuarios, roles, matriz de permisos, sucursal y buenas prácticas de seguridad. | Administrador. |

---

## Tomo 2 — Operación y reportes

El **Tomo 2** documenta el ciclo operativo completo sobre la empresa **Comercial UAT2 S.R.L.** (tenant `default`, sucursal `SUC-01 Casa Matriz`): ventas, compras, inventario, producción, tesorería, contabilidad/reportes, administración y **POS/caja**. Todas las pantallas, campos, mensajes y capturas fueron verificados en el entorno de UAT; cuando una función no existe o no es accesible con las credenciales del tenant, se declara expresamente en el capítulo.

| Capítulo | Contenido | Pantallas principales |
|----------|-----------|-----------------------|
| [**06 · Ventas**](06-ventas.md) | Cotización → pedido → entrega → **F. Reserva (FRV), la factura final** del circuito con entrega → NC/ND/devolución; venta directa sin entrega (**FV**); «Copiar a»; anulación; moneda/tasa/descuentos; **lote y serie** (asignación y consulta); servicio exento; PDF; cobros y anticipos. | Cotizaciones, Pedidos, Entregas, Facturas de venta, F. Reserva, NC/ND, Devoluciones, Pagos Recibidos |
| [**07 · Compras**](07-compras.md) | Solicitud/cotización/orden → recepción → **FRC fiscal** (IVA según indicador, exenta; **es la factura final** del circuito con recepción); compra directa sin recepción (**FCP**); NC/ND/devolución; **landed cost**; retenciones IT/RC-IVA; pagos y anticipos a proveedor. | Solicitudes, Cotizaciones, Órdenes, Recepciones, Facturas de compra, FRC, Precios de entrega, Pagos Efectuados |
| [**08 · Inventario**](08-inventario.md) | Entradas, salidas, traspasos, ajustes, conteos y revalorizaciones; **lotes y series**; **salida valorizada al costo promedio** y por qué no se edita el costo; stock por almacén, **kardex** y trazabilidad. | Entradas/Salidas, Traspasos, Ajustes, Tomas, Revalorizaciones, Lotes, Series, Kardex, Stock Valorizado |
| [**09 · Producción**](09-produccion.md) | Orden de producción (componentes, ruta/operaciones, recursos), emisión, recibo, merma, costo real vs. previsto, cierre y reapertura; **ensamblaje/desensamblaje de kits**. | Órdenes de Producción, Emisiones, Recibos, Reportes, Órdenes de Ensamblaje, Recetas (BOM) |
| [**10 · Tesorería**](10-tesoreria.md) | Cobros, pagos, anticipos, aplicaciones, reembolsos, **conciliación bancaria**, caja/POS (resumen) y **diferencias de cambio**. | Pagos Recibidos, Pagos Efectuados, Bancos, Extractos, Reconciliaciones, Tipos de Cambio |
| [**11 · Contabilidad y reportes**](11-contabilidad-y-reportes.md) | Asientos automáticos y manuales, consulta, cierre de períodos, bitácora/auditoría; **libro IVA**, **libro de retenciones practicadas** (filtros, `cuadraGl`, CSV), retenciones sufridas, **aging CxC/CxP**, estados financieros, kardex, existencias, ventas/compras, márgenes y **exportación CSV**. | Asientos contables, Años Fiscales, Logs de auditoría, Reportes |
| [**12 · Administración**](12-administracion.md) | **Backup/restore** (procedimiento del usuario/admin), **cierre de gestión**, **carga masiva/importación**, buenas prácticas y rutina de cierre mensual. | Panel super-admin, Años Fiscales, Carga Masiva, Salud del tenant |
| [**13 · POS**](13-pos.md) | **POS genérico estándar (Fase 0 + Incremento 1.1 «caja completa» + Incremento 1.2-a «post-venta financiera» + Incremento 1.2-b «post-venta física y reembolsos» + Incremento 1.3-a «cobro con pago parcial, crédito/fiado y QR» + Incremento 1.3-b «cliente y descuentos» + Incremento 1.4 «terminal, roles y reportes», que cierra la Fase 1; Fase 2 en curso: Incrementos 2.1 «venta en espera», 2.2 «pedido y cotización desde el POS», 2.3 «propina en el cobro», 2.4 «impresión y cajón», 2.5 «lealtad, cupones y regalos», 2.6 «delivery» y 2.7 «cobro en moneda extranjera y caja por moneda» y 2.9 «contingencia offline»)**: terminales **con almacén, serie de facturación y formato de impresión** (opcionales, con precedencia), apertura/cierre de caja, **movimientos de caja** (Ingreso/Egreso/Retiro/Entrega de turno y **Reembolso de abono** en el arqueo), venta, **factura directa** vs. **factura con entrega pendiente**, **pago parcial**, **crédito (fiado)** con **cupo**, política (`off`/`warn`/`block`) y **autorización de excepción** (motivo + supervisor con `pos:supervisor` + `credit:override`), **QR** con referencia obligatoria (sin integración bancaria; mapeo de Banco), **alta rápida de cliente** («+ Nuevo cliente»), **descuento manual de línea con tope** (`posLineDiscountMaxPct`; el automático no cuenta) y **precio manual autorizado** (`pos:supervisor` + `sales:price-override` + motivo, con traza en auditoría), **propina en el cobro** (monto único o botones **5 % / 10 % / 15 % / Sin propina**, **forma de pago de la propina** Efectivo/Tarjeta/Transferencia/QR, **Total venta / Propina / Total a pagar**; se cobra **aparte** del total fiscal, asiento Dr Caja/Banco / Cr Ingresos, arqueo `tipsTotal`/`cashTips` y reporte `tips`; **anular** la revierte y la **NC no**; prohibida en crédito, reserva y venta menor), **impresión y cajón** (transportes **Navegador/PDF** y **Agente local ESC/POS** de rollo 58/80, formatos **rollo/carta/media carta**, **cajón** automático en cada cobro o manual con auditoría `POS_DRAWER_OPEN`, **«Probar impresión»** y fallback al PDF; **Zebra/ZPL** por driver), **lealtad, cupones y regalos** (programa **parametrizable por empresa**, apagado por defecto: **puntos** que se acumulan al vender y se canjean como descuento —`TOTAL`/`SUBTOTAL`, `FLOOR`/`ROUND`, mínimo, vigencia y crédito, valor del punto, mínimo, paso y tope `%`—, **cupones** de monto/porcentaje/regalo con vigencia y usos totales y por cliente, **regalos** manuales con supervisor o de cupón a precio 0 con stock/kardex/COGS, **reporte** de lealtad y **reversión** por anulación/NC; sin permisos nuevos y sin tocar el arqueo), pagos mixtos/vuelto/abono, pedidos, facturas, **anular vs NC por plazo**, **NC parcial** (Devolver / Acreditar: líneas y cantidades, motivo, supervisor, **«Reingresar al stock»** por línea y saldo a favor), **cambio asistido** (NC + venta nueva con Abono del cliente), **Corte X** y **Cierre Z** con reimpresión sellada, **arqueo ciego**, **Reporte de caja** (5 tipos; QR en **Por método**; filtros de **Sucursal**, **Estado de sesión** y **Producto**, además de Desde/Hasta, Terminal y Cajero), ventas menores Art. 16, **terminal con almacén, serie de facturación y formato de impresión** (precedencia y validaciones), **formato del terminal** en ticket y Corte X / Cierre Z y la guía de **roles «quién puede qué»**; las autorizaciones `credit:override`, `discounts:authorize` y `sales:price-override` quedan en el catálogo de `/roles` y se backfillean en los `POS_SUPERVISOR` existentes. Antes de la Fase 2 se agregaron dos **habilitadores** (no son un incremento de Fase 1): la **cuenta de Caja** del POS visible en el modal de movimiento (mapeo `INCOMING_PAYMENT / CASH`; el POS no tiene plan de cuentas propio) y la **autorización de excepciones solo por supervisor** (`pos:supervisor` + el permiso específico). La **Fase 1 queda cerrada** con el 1.4. La **Fase 2 está en curso**: el **Incremento 2.1 «Venta en espera»** (aparcar, retomar y descartar carritos con vencimiento configurable, sin factura, stock, caja ni asiento hasta completar la venta), el **Incremento 2.2 «Pedido y cotización desde el POS»** (modos Vender/Pedido/Cotización, guardar con nota y validez, **«Pedidos y cotizaciones»**, convertir a pedido o a venta, imprimir; el pedido y la cotización **no crean factura, stock físico, caja ni asiento** hasta convertir a venta), el **Incremento 2.3 «Propina en el cobro»**, el **Incremento 2.4 «Impresión y cajón»**, el **Incremento 2.5 «Lealtad, cupones y regalos»**, el **Incremento 2.6 «Delivery»** (programa **parametrizable por empresa** y **apagado por defecto**: zonas y tarifas, pedido mínimo, envío gratis desde, artículo de servicio de envío con su IVA, repartidores propios, pago **prepago** o **contra entrega**, cadena de estados, entrega y cobro COD, no entregado/cancelación con anulación de la factura prepago y supervisor, propina al repartidor informativa, comprobante y reporte; **sin permiso nuevo**, sin `SalesOrder`/`DeliveryOrder` del ERP, sin reserva de stock en COD y sin cuentas ni `EntryType` nuevos) y el **Incremento 2.7 «Cobro en moneda extranjera y caja por moneda»** (la **divisa es medio de cobro**: factura, IVA/IT, CxC y contabilidad en **moneda local**; cobro en efectivo/no-efectivo/mixto con **vuelto en Bs o en la divisa**; caja con **fondo, esperado, conteo y diferencia por moneda**; movimientos en divisa; **anulación/NC con reembolso en moneda local**; **sin permiso ni rol nuevos**, sin cuentas ni `EntryType` nuevos; facturación/CxC/revaluación/NC en divisa = **2.7-b**) y la **contingencia offline** (2.9: catálogo cacheado, cliente de contingencia, cola local con `CONT-…`/`clientUuid`, comprobante **no fiscal**, sincronización idempotente con conflictos y **factura POS estándar al sincronizar**, sin PWA y sin asientos offline) ya están implementados. Siguen planificados (resto de Fase 2 o límites): devolución física de una FRV desde el POS (hoy en Ventas → Devoluciones), reembolso en tarjeta, pantalla combinada de cambio/venta automática, integración bancaria del QR, cobro del saldo a crédito desde el POS, **2.8 QR bancario** (pendiente de proveedor), e-facturación y **2.10 verticales**; de multi-moneda queda **2.7-b**. Guía de instalación del agente: [guía del agente de impresión POS](../guides/guia-agente-impresion-pos.md). | POS, Terminales POS, Sesiones POS (Reporte de caja), Parametrización (POS), Lealtad y promociones, Delivery, Monedas y tasas (`/pos-currency`), Contingencia offline (`/pos-offline`) y POS · Contingencia offline (`/pos-contingency`) |

**Cómo leer el Tomo 2**

- Cada capítulo empieza por **permisos** y **condiciones previas**, sigue con los **pasos** de cada operación, muestra el **resultado esperado** y termina con **errores típicos y qué hacer**.
- Las capturas están en [`img/`](img/) con el prefijo del capítulo (`06-…` a `12-…`) y corresponden a la ejecución real del flujo en UAT2.
- El capítulo **13 (POS)** documenta la **Fase 0** y los **Incrementos 1.1 «caja completa»**, **1.2-a «post-venta financiera»**, **1.2-b «post-venta física y reembolsos»**, **1.3-a «cobro con pago parcial, crédito/fiado y QR»**, **1.3-b «cliente y descuentos»** y **1.4 «terminal, roles y reportes»** del POS genérico estándar; el **1.4 cierra la Fase 1**. Antes de la Fase 2 se agregaron dos **habilitadores** (no son un incremento de Fase 1): la **cuenta de Caja** visible en el modal de movimiento (mapeo `INCOMING_PAYMENT / CASH`) y la **autorización de excepciones solo por supervisor**; no cambian los asientos. La **Fase 2 está en curso**: el **Incremento 2.1 «Venta en espera»** (aparcar, retomar y descartar carritos, con vencimiento configurable y **sin factura, stock, caja ni asiento** hasta completar la venta), el **Incremento 2.2 «Pedido y cotización desde el POS»** (tomar un **pedido** o una **cotización** en el mostrador, verlos en **«Pedidos y cotizaciones»** y **convertirlos a venta**; **sin factura, stock físico, caja ni asiento** hasta convertir a venta), el **Incremento 2.3 «Propina en el cobro»** (monto único o botones **5 % / 10 % / 15 % / Sin propina**, **forma de pago de la propina** Efectivo/Tarjeta/Transferencia/QR, **Total venta / Propina / Total a pagar**, cobrada **aparte** del total de la factura; asiento, arqueo/Corte X/Z, reporte de caja y ticket/PDF; **anular** la revierte y la **NC no**; prohibida en ventas a crédito, reservas y ventas menores), el **Incremento 2.4 «Impresión y cajón»** (transporte **Navegador/PDF** por defecto o **Agente local ESC/POS** de rollo 58/80; formatos **rollo / carta / media carta**; **cajón** automático en cada cobro o manual con auditoría `POS_DRAWER_OPEN`; **«Probar impresión»** y fallback al PDF; **Zebra/ZPL** por driver) y el **Incremento 2.5 «Lealtad, cupones y regalos»** (programa **parametrizable por empresa** y **apagado por defecto**: **puntos** que se acumulan al vender y se canjean como descuento —base `TOTAL`/`SUBTOTAL`, `FLOOR`/`ROUND`, mínimo, vigencia y crédito; valor del punto, mínimo, paso y tope `%`—, **cupones** de monto/porcentaje/regalo con vigencia y usos totales y por cliente, **regalos** manuales con supervisor o de cupón a precio 0 con stock/kardex al costo y COGS, **reporte** y **reversión** por anulación/NC; **sin permiso nuevo** y sin cambios en el arqueo ni en el Reporte de caja) y el **Incremento 2.6 «Delivery»** (programa **parametrizable por empresa** y **apagado por defecto**: **zonas** con tarifa, **pedido mínimo**, **envío gratis desde**, **artículo de servicio de envío** con su IVA, **repartidores propios**, pago **prepago** o **contra entrega**, cadena de estados, **entrega y cobro COD**, **no entregado/cancelación** con anulación de la factura prepago y supervisor, **propina al repartidor informativa**, **Comprobante de entrega** y **reporte de delivery**; **sin permiso nuevo**, sin `SalesOrder`/`DeliveryOrder` del ERP, sin reserva de stock en COD y sin cuentas ni `EntryType` nuevos) y el **Incremento 2.7 «Cobro en moneda extranjera y caja por moneda»** (la **divisa es medio de cobro**: la **factura, el IVA/IT, la CxC, la lealtad, la propina, el delivery y la contabilidad siguen en moneda local**; **cobro en efectivo, no-efectivo o mixto** con **vuelto en Bs (`LOCAL`) o en la divisa (`PAYMENT`)**; **fondo, esperado, conteo y diferencia por moneda** con `currencyBalances`; **movimientos de caja en divisa**; **anulación total con reembolso en local** —el efectivo en divisa permanece en caja— y **NC que reembolsa en local**; **sin permiso ni rol nuevos**, sin cuentas ni `EntryType` nuevos; facturación, CxC, revaluación y NC en moneda extranjera quedan para **2.7-b**) ya están implementados. Las capturas de sesiones de capítulos anteriores pueden mostrar la interfaz previa (sin las columnas **Esperado**/**Diferencia**, movimientos ni Reporte de caja), las de terminales no muestran **Almacén**, **Serie de facturación** ni **Formato de impresión** (con Media carta) ni la sección **Impresión y cajón**, y las del POS no muestran el bloque **Propina**, el botón **Abrir cajón** ni los controles de **lealtad** (puntos, cupón, canje y regalos), ni el modo **Delivery** y el modal **«Datos de entrega»**, ni el selector de moneda del checkout, ni las páginas **Lealtad y promociones**, **Delivery**, **Monedas y tasas**, **Contingencia offline** y **POS · Contingencia offline**, ni el botón **«Contingencia»** y el indicador de conexión del POS. Lo que sigue (resto de Fase 2 y límites declarados) se detalla en [`docs/plans/plan-pos-fase2.md`](../plans/plan-pos-fase2.md) y **no** se documenta como existente.
- **Contingencia offline (Incremento 2.9 de Fase 2):** modo **explícito y manual** del POS para vender **sin red** desde la pestaña ya cargada, con **catálogo cacheado** de artículos simples (hasta 500), **cliente de contingencia**, **moneda local** y **un solo pago** (efectivo con vuelto, tarjeta o transferencia): **cola local** en `localStorage`, **comprobante de contingencia** `CONT-…` **que no es factura**, sincronización **idempotente** por lotes de 1 a 50 al volver la conexión y **factura POS estándar** (misma serie y numeración, stock, cobro, asiento y auditoría) por el mismo motor; **conflictos** con regla explícita (reintentar; **aceptar el snapshot** con supervisor; **reasignar a la caja abierta** con supervisor; **descartar** con supervisor), **cierre de caja bloqueado con pendientes** y **sin asientos offline** ni PWA/service worker. Las páginas **Contingencia offline** (`/pos-offline`) y **POS · Contingencia offline** (`/pos-contingency`), el botón **«Contingencia»**, el indicador de conexión y el **comprobante de contingencia** no tienen capturas regeneradas. Ver [cap. 13 §5.17](13-pos.md#517-contingencia-offline-incremento-29-de-fase-2) y la [guía de contingencia offline](../guides/guia-offline-pos.md).
- **Guías complementarias:** [guía rápida del cajero](../guides/guia-cajero-pos.md) (operación del mostrador, con «Imprimir y abrir el cajón» en §4.10, «Puntos, cupones y regalos en el cobro» en §4.11 y «Delivery: crear, despachar, entregar, no entregado y cancelar» en §4.12 y «Cobrar en dólares/divisa, caja por moneda y devolución en Bs» en §4.13), [guía de lealtad, cupones y regalos](../guides/guia-lealtad-cupones-pos.md) (parametrización paso a paso, ejemplos numéricos, cupones, regalos, reporte, anulación/NC y límites), [guía de delivery](../guides/guia-delivery-pos.md) (parametrización paso a paso, ejemplos numéricos de zonas/tarifas, mínimo, envío gratis, artículo de envío y su IVA, políticas prepago/COD, repartidores, cadena de estados, no entregado/cancelación, propina informativa, reporte y límites), [guía de cobro multi-moneda y caja por moneda](../guides/guia-multimoneda-pos.md) (parametrización paso a paso, responsable de tasas, ejemplos numéricos con tasa 6,96 y 7,00, vuelto `LOCAL`/`PAYMENT`, pago mixto, tope, apertura/cierre/arqueo ciego, movimientos en divisa, anulación/NC, contabilidad y límites), [guía de contingencia offline](../guides/guia-offline-pos.md) (modo contingencia, catálogo cacheado, cliente de contingencia, cola local, comprobante no fiscal, sincronización, conflictos y resoluciones, caja/stock/contabilidad, seguridad y límites) y [guía del agente de impresión POS](../guides/guia-agente-impresion-pos.md) (instalación del agente local, opciones, orígenes CORS, emulador `--dry-run`, configuración de la terminal, Zebra/ZPL, seguridad y límites).
- Los **estados** se citan tal como los muestra la interfaz (Abierta/Cerrada/Cancelada, Borrador, Posteado, Confirmado, Aplicada, Completado, etc.).
- Los permisos se citan como `módulo:acción`; el rol `ADMIN` tiene el comodín `*:*`.

**Alcance declarado del Tomo 2**

- La **restauración de la base de datos** se documenta como procedimiento técnico (no hay botón de restore en la interfaz) y el **backup desde consola** requiere el panel de super-administración o la consola del servidor.
- No se documentan como funcionales: **multas/recargos** por mora (no existe en la interfaz), la **facturación electrónica** (fuera de alcance de este tomo) y la **integración SAP B1** (módulo aparte, se cita solo donde la pantalla lo muestra).
- Las capturas se tomaron con el usuario administrador del tenant; las diferencias por **rol** se explican por permisos, no se ilustran con un segundo usuario en cada pantalla.

---

## 5. Ayuda dentro de la aplicación

- El icono **?** de la cabecera abre el **Centro de ayuda** con buscador y temas agrupados (General, Ventas, Compras, Stock, Contab., Config., Herram.). Muchas pantallas tienen además un **icono de ayuda contextual** junto al título, que abre directamente el tema relacionado.
- El atajo **Ctrl + K** abre la **búsqueda global** de partners, artículos y documentos.
- El botón con su nombre, arriba a la derecha, abre el menú de usuario: **Mi perfil** y **Cerrar sesión**.

Detalle en el capítulo [01 — Primeros pasos](01-primeros-pasos.md).

---

## 6. Si algo no coincide con este manual

La interfaz evoluciona. Si un texto, un botón o un campo no coincide con lo aquí descrito:

1. Verifique que está en la empresa correcta (arriba a la izquierda, junto al logo, se muestra la sucursal activa).
2. Compruebe su rol y permisos con el administrador (capítulo 5).
3. Abra el **Centro de ayuda** y busque el tema por su nombre.
4. Reporte la diferencia indicando capítulo, pantalla y captura de pantalla.
