# 13 · POS: punto de venta, caja y tickets

> **Tomo 2 — Operación y reportes.** Este capítulo documenta el **POS genérico estándar** del
> ERP en su **Fase 0**, los **Incrementos 1.1 «caja completa»**, **1.2-a «post-venta financiera
> (NC parcial desde el POS)»**, **1.2-b «post-venta física y reembolsos»**, **1.3-a «cobro con
> pago parcial, crédito/fiado y QR»**, **1.3-b «cliente y descuentos»** y **1.4 «terminal, roles
> y reportes»** (con el que se **cierra la Fase 1**), y los **Incrementos 2.1 «Venta en espera»**
> (con el que **arranca la Fase 2**), **2.2 «Pedido y cotización desde el POS»**, **2.3 «Propina
> en el cobro»**, **2.4 «Impresión y cajón»**, **2.5 «Lealtad, cupones y regalos»**, **2.6
> «Delivery»** y su ampliación **2.6-b «Delivery avanzado»**, **2.7 «Cobro en moneda extranjera y
> caja por moneda»**, **2.7-b «Facturación en moneda extranjera»** y **2.9 «Offline /
> contingencia»**: terminales **con almacén, serie de facturación y formato de impresión** (opcionales, con
> precedencia), apertura y cierre de caja, **movimientos de caja** (incluido el **Reembolso de
> abono** en el arqueo), venta, **factura directa** y **factura con entrega pendiente**, **pago
> parcial**, **crédito (fiado)** con **cupo** y política y **excepción autorizada por supervisor**,
> **QR** con referencia, **alta rápida de cliente** («+ Nuevo cliente»), **descuento manual de
> línea con tope** y **precio manual autorizado**, pedidos, facturas y reservas, **anular vs NC
> por plazo**, **NC parcial** (líneas y cantidades, motivo, supervisor y saldo a favor),
> **reingreso selectivo al stock** («Reingresar al stock» por línea), **cambio asistido**,
> **venta en espera** (aparcar, retomar y descartar el carrito, con vencimiento configurable y
> **sin factura, stock, caja ni asiento** hasta completar la venta), **pedido y cotización desde
> el POS** (modos **«Vender» / «Pedido» / «Cotización»**, guardar con nota y validez, lista
> **«Pedidos y cotizaciones»**, convertir a pedido y a venta e imprimir; **sin factura, stock,
> caja ni asiento** hasta facturar), **propina en el cobro** (monto único editable o con botones
> rápidos **5 % / 10 % / 15 % / Sin propina**, **forma de pago de la propina** Efectivo / Tarjeta
> / Transferencia / QR, **Total venta / Propina / Total a pagar**, cobrada **aparte** del total de
> la factura; no se admite en ventas a crédito, reservas ni ventas menores), **Corte X** y **Cierre Z**
> con reimpresión sellada, **arqueo ciego**, **reporte de caja** con filtros de **sucursal,
> terminal, cajero, estado de sesión y producto**, ventas menores y los roles del cajero y del
> supervisor, y la **lealtad, cupones y regalos** (programa de lealtad **parametrizable por
> empresa**: puntos por importe que se acumulan al vender y se canjean como descuento, cupones de
> monto/porcentaje/regalo con vigencia y usos, y regalos manuales con supervisor; se revierte con
> la anulación o la NC), y el **delivery** (programa **parametrizable por empresa** y **apagado por
> defecto**: zonas y tarifas, pedido mínimo, envío gratis desde, artículo de servicio de envío con
> su IVA, repartidores propios, pago **prepago** o **contra entrega**, cadena de estados, entrega y
> cobro COD, no entregado/cancelación con supervisor en prepago, propina al repartidor informativa,
> comprobante y reporte; §5.15).
>
> **Alcance de esta edición.** La **Fase 1** quedó **cerrada** con el **Incremento 1.4** y la
> **Fase 2 está en curso**: los **Incrementos 2.1 «Venta en espera»** (§5.10), **2.2 «Pedido y
> cotización desde el POS»** (§5.11), **2.3 «Propina en el cobro»** (§5.12), **2.4 «Impresión y
> cajón»** (§5.13), **2.5 «Lealtad, cupones y regalos»** (§5.14), el **2.6 «Delivery»** (§5.15) y
> su ampliación **2.6-b «Delivery avanzado»** (§5.19), el **2.7 «Cobro en moneda extranjera y caja
> por moneda»** (§5.16), su ampliación **2.7-b «Facturación en moneda extranjera»** (§5.18) y el
> **2.9 «Offline / contingencia»** (§5.17) ya están implementados.
> Quedan **fuera de la versión actual (resto de Fase 2 o
> límites declarados)**: la devolución física de una **FRV** desde el POS (se registra en
> **Ventas → Devoluciones**), el reembolso en **tarjeta** desde el POS, la pantalla combinada de
> cambio con cálculo de diferencia y venta automática (el cambio es **asistido**), y lo previsto
> para el resto de **Fase 2**: **2.8 QR bancario** (pendiente de proveedor), e-facturación y
> **2.10 Verticales**. La **impresión y el cajón** (2.4) añaden dos transportes por
> terminal (**`BROWSER`**: PDF por el driver del sistema/navegador; **`AGENT`**: agente local que
> recibe **ESC/POS** de rollo 58/80 mm y abre el cajón), los formatos **rollo / carta / media
> carta**, el cajón **automático en cada cobro o manual** y el **fallback al PDF** cuando el
> agente falla; **sin ZPL**, sin cambio de importes, asientos, stock ni arqueo.
> La **lealtad** (2.5) es **opcional y parametrizable por empresa**: sin configurarla o con el
> programa apagado, el POS se ve **igual que antes**; con el programa activo suma puntos, cupones
> y regalos (líneas a precio 0) y los revierte con la **anulación** o la **NC**. No hay pasarela
> externa, app de fidelidad, ajuste manual de puntos, puntos por producto ni cupones por
> producto/categoría (§5.14).
> El **delivery** (2.6) es **opcional y parametrizable por empresa**: sin configurarlo o con el
> programa apagado, el POS se ve **igual que antes**; con el programa activo suma el **modo
> Delivery** (zonas y tarifas, pedido mínimo, envío gratis, artículo de servicio de envío con su
> IVA, repartidores propios, pago **prepago** o **contra entrega**, cadena de estados, entrega y
> cobro COD, no entregado/cancelación con supervisor en prepago, propina al repartidor
> informativa, comprobante y reporte). La ampliación **2.6-b «Delivery avanzado»** (§5.19) suma,
> apagadas por defecto: **propina real** al repartidor (efectivo directo al entregar), **reserva de
> stock en COD**, **tarifa por distancia** y **canal externo / apps** con comisión informativa. No
> hay **integración automática** con apps de terceros, TMS, notificaciones, rutas optimizadas,
> maestro de direcciones, entregas parciales ni `SalesOrder`/`DeliveryOrder` del ERP: el reparto
> vive en el POS y la factura es la venta POS estándar (§5.15, §5.19).
> El **cobro en moneda extranjera y la caja por moneda** (2.7) es **opcional y parametrizable por
> empresa**: sin configurarlo o con el programa apagado, el POS se ve **igual que antes**; con el
> programa activo suma el **selector de moneda** en el cobro (efectivo, no-efectivo o mixto), el
> **vuelto en Bs o en la divisa**, el **tope de efectivo extranjero**, el **fondo, esperado,
> conteo y diferencia por moneda**, los **movimientos en divisa** y la **valorización informativa**
> del arqueo. En 2.7 la **divisa es medio de cobro**: la factura, los totales, el IVA/IT, la
> lealtad, la propina, el delivery y la contabilidad siguen en **moneda local**. La
> **facturación en moneda extranjera** (2.7-b, §5.18) —opcional y apagada por defecto— suma la
> factura en la divisa, la CxC en moneda extranjera, la anulación/NC y el reembolso en la divisa y
> la revaluación por el módulo existente de Tesorería; sin revaluación de caja ni asiento por
> diferencia de caja (§5.16, §5.18).
> La **propina** (2.3) es un **ingreso de la empresa**: **no se reparte** entre el personal, no
> tiene **tope ni motivo**, no se captura **por ítem**, no se admite en **pedidos ni cotizaciones**
> (no cobran) ni **fuera del POS** (**Ventas**), y no tiene un **interruptor por empresa**: está
> disponible siempre en el checkout del POS (§5.12).
> La **contingencia offline** (2.9) es un **modo explícito y manual** del POS para seguir vendiendo
> cuando se cae la red o el backend: un POS **ya abierto en el navegador** vende **artículos
> simples del catálogo cacheado** a un **cliente de contingencia** configurado, **solo en moneda
> local** y con **un solo pago** (efectivo, tarjeta o transferencia). La venta se guarda en una
> **cola local** del navegador (`localStorage`) y el cliente recibe un **comprobante de
> contingencia** (`CONT-…`), que **no es una factura**; al volver la conexión se **sincroniza** y el
> backend emite la **factura POS estándar** (misma serie y numeración correlativa, mismo motor
> `createInvoice`), mueve stock/kardex, registra el cobro en la caja, el asiento y la auditoría. No
> hay **PWA ni service worker**: si se recarga la página sin red, el POS no carga; la cola y el
> catálogo persisten en el navegador y se sincronizan al volver. No es un offline total: sin
> lealtad, crédito/abono, QR, propina, delivery, descuentos, precio manual, kits, lote/serie,
> moneda extranjera ni cliente identificado en contingencia (§5.17).
> Las **dimensiones automáticas** (2026-12-19) son una capacidad transversal: las reglas de
> **Configuración de Dimensiones → Automatización** completan **Proyecto** y **Dimensiones 1..5**
> de la venta POS **sin que el cajero las capture** (por ítem, grupo, canal, terminal, app
> externa, sucursal, almacén, socio o proyecto). La venta en **divisa**, el **delivery** y la
> contingencia **offline** (al sincronizar) pasan por el mismo motor; la NC del POS hereda las
> dimensiones de la factura. El detalle está en §5.20 y en la
> [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md).
> El **QR** se registra con referencia y cuenta de **Banco**, **sin integración bancaria**
> (conciliación manual); el POS no cobra el saldo de una factura con crédito (se cobra en
> Cobros), no crea anticipos nuevos y no ofrece financiación en cuotas. No use lo que todavía no
> está como si existiera; el detalle está en
> [`docs/plans/plan-pos-fase2.md`](../plans/plan-pos-fase2.md) y
> [`docs/plans/plan-pos-estandar.md`](../plans/plan-pos-estandar.md).
>
> **Capturas.** Las capturas de este capítulo no se regeneraron en los lotes de Fase 0,
> incrementos 1.1, 1.2-a, 1.2-b, 1.3-a, 1.3-b y 1.4 ni en los Incrementos 2.1, 2.2, 2.3, 2.4, 2.5,
> 2.6, 2.7 y 2.9. Las capturas de
> capítulos anteriores (por ejemplo la de sesiones en el capítulo 10) pueden mostrar la interfaz
> previa —etiquetas «Normal»/«Reserva», la tabla de sesiones sin las columnas **Esperado** y
> **Diferencia** o sin los movimientos y la reimpresión, el formulario de terminal sin **Almacén**,
> **Serie de facturación**, **Formato de impresión** (con **Media carta**) ni la sección
> **Impresión y cajón** (transporte, impresora, URL del agente, ancho del rollo, copias y cajón),
> o el POS sin **«Aparcar venta»** ni **«En espera (N)»**, sin los modos **«Vender» / «Pedido» /
> «Cotización»** ni **«Pedidos y cotizaciones»**, sin el botón **«Abrir cajón»**, o el checkout
> sin el bloque **Propina** ni los controles de **lealtad** (chip de puntos, cupón, canje de puntos
> y regalos), sin el modo **«Delivery»** ni el modal **«Datos de entrega»**, sin el **selector de
> moneda** del checkout ni la página **Monedas y tasas**, o sin las páginas
> **Lealtad y promociones** y **Delivery**, ni las páginas **Contingencia offline** y **POS ·
> Contingencia offline**, ni el botón **«Contingencia»** y el indicador de conexión del POS—. Los
> textos, botones y columnas descritos aquí son los vigentes;
> cuando no hay una captura actual se indica.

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
- **Cobros:** cada pago real se registra como cobro (Efectivo, Tarjeta, Transferencia, **QR** o
  Abono del cliente) y se aplica a la factura; los pagos se pueden **mezclar**. El **crédito
  (fiado)** **no es un cobro**: es la parte de la venta que queda en **CxC** (la factura nace
  **Abierta (`OPEN`)** con saldo pendiente).
- **Pago parcial y crédito (fiado):** el cajero puede cobrar una **parte** y asignar el
  **restante a Crédito (fiado)**; el checkout muestra siempre **Total**, **Pagado**, **A crédito**
  y **Restante**, y no confirma si **Pagado + A crédito ≠ Total**. El crédito solo se ofrece a un
  **cliente identificado y activo** (nunca al **consumidor final** ni a un cliente
  inactivo/bloqueado); el panel **Cupo del cliente** muestra **Cupo, Consumido, Disponible,
  Política y A crédito** (de `GET /credit/partners/:partnerId`, las mismas fórmulas que el ERP). La política
  del tenant (`off`/`warn`/`block`) decide si se avisa o se bloquea; con `block` y exceso, un
  supervisor con **`credit:override`** puede autorizar la excepción con **motivo obligatorio**
  (queda auditada como `CREDIT_OVERRIDE`). El saldo pendiente se cobra después en **Tesorería →
  Pagos Recibidos** (§5.6).
- **QR:** método de pago con **referencia obligatoria** (N° de operación; se guarda en el cobro).
  El POS **registra** el pago, **no confirma la acreditación bancaria** (no hay integración
  bancaria; la conciliación es manual) (§5.7). Contablemente usa el **mapeo de Banco**
  (`INCOMING_PAYMENT / BANK`), el mismo de la transferencia; el **arqueo** no cambia.
- **Caja:** el turno se abre con un **saldo inicial** y se cierra con el **efectivo contado**; el
  sistema calcula **esperado**, **diferencia** y **desglose por método de pago**. El **esperado**
  suma **solo el efectivo**: tarjeta, transferencia, **QR**, abono y **crédito (fiado)** no tocan
  el cajón. La **propina en efectivo** (2.3) **sí** entra al cajón y al esperado; la propina
  cobrada por tarjeta, transferencia o **QR** no (§5.12, §8.4).
- **Movimientos de caja:** entradas y salidas de efectivo **ajenas a la venta** del turno
  (**Ingreso**, **Egreso**, **Retiro** y **Entrega de turno**) que se registran en la sesión
  abierta y ajustan el **esperado**; un movimiento no se edita ni se borra, se **anula** con
  motivo y supervisor. El **Reembolso de abono** (`REFUND`) es el quinto tipo: no se registra
  desde el formulario, lo crea el sistema al confirmar **Devolver abono** con destino
  **Efectivo** y caja abierta; **baja el esperado** y **no se anula desde caja** (§4.1, §5.5).
- **Post-venta financiera (Devolver / Acreditar):** sobre una factura o reserva **activa** de la
  pestaña **Facturas** se puede emitir una **Nota de Crédito parcial** (líneas y cantidades,
  motivo y autorización de supervisor). La regla de plazo es la del ERP: **dentro del plazo de
  anulación** (por defecto hasta el día 9 del mes siguiente) corresponde **Anular**; **fuera del
  plazo** corresponde la **NC** (con el tope configurable de días). La NC reutiliza el motor de
  NC (mismo asiento e IVA; no hay asiento propio del POS); si la NC **supera la deuda pendiente**
  (factura cobrada), lo que excede queda como **saldo a favor** del cliente, reembolsable con
  **Devolver abono** o aplicable como **Abono del cliente** (§7.4).
- **Post-venta física y reembolsos:** en una **FVE directa**, cada línea **inventariable** trae
  la casilla **«Reingresar al stock»** (marcada por defecto). Si se desmarca, la NC **acredita
  igual** (importe, IVA, deuda y saldo a favor) pero **no devuelve stock** de esa línea; en
  **servicios** y en **FRV** la casilla dice **«No aplica»**. La **devolución física de una
  FRV** no se hace desde el POS: se registra en **Ventas → Devoluciones**. Cuando la NC genera
  **saldo a favor**, el resultado ofrece **«Iniciar cambio (nueva venta)»**: es un **cambio
  asistido** (NC + venta nueva cobrada con **Abono del cliente** y la diferencia por los medios
  del POS), no una pantalla combinada (§7.4).
- **Arqueo ciego (opcional):** si se activa en Ajustes → POS (`Administración → Configuración →
  Parametrización`), el cajero no ve el esperado, la
  diferencia ni el desglose por método antes de contar y cerrar; el supervisor sí.
- **Terminal (almacén, serie, formato, impresión y cajón):** cada terminal puede fijar,
  **opcionalmente**, su **almacén** (solo de su sucursal), su **serie de facturación**
  (`SALE_INVOICE`), su **formato de impresión** (**Rollo**, **Carta** o **Media carta**) y su
  configuración de **impresión y cajón** (transporte **Navegador/PDF** o **Agente local**,
  impresora, impresora del cajón, URL del agente, ancho del rollo 58/80, copias, cajón y apertura
  en cada cobro). Si no los define, rige la precedencia de siempre: **almacén** del usuario o el
  seleccionado en el POS, **serie** del motor de numeración, **formato** rollo y transporte
  **Navegador/PDF** sin cajón. La **sucursal** del documento es siempre la del terminal, y la
  **venta menor** (Art. 16) conserva su numeración `POS-` sin usar la serie del terminal (§2).
- **Reporte de caja:** en **Sesiones POS**, totales del rango por cajero, método de pago y
  producto, con resumen de movimientos por tipo (**5 tipos**, incluido **Reembolso de abono**) y
  exportación CSV/PDF (solo supervisores). Filtros **Desde/Hasta**, **Sucursal**, **Terminal**,
  **Cajero**, **Estado de sesión** y **Producto**; CSV/PDF respetan los filtros vigentes. **Por
  método** muestra el **QR**; el **crédito (fiado)** no es un cobro y no aparece como método (§10).
- **Venta en espera (2.1):** el cajero puede **aparcar** el carrito actual (con su cliente y sus
  líneas) y **retomarlo** después, o **descartarlo**. Aparcar **no crea factura, ni movimiento de
  caja, ni asiento, ni mueve stock/kardex, ni consume serie/numeración, ni reserva stock**: la
  venta nace recién al **retomar** y **completar** con el flujo normal del POS (que revalida
  precios, stock, cupo, series y contabilidad). La venta en espera pertenece a la **terminal** y
  al **cajero** que la aparcó; un supervisor puede ver, retomar y descartar las de otros cajeros
  de la **misma terminal** («Ver de otros cajeros»). Tiene **vencimiento configurable**
  (`posParkedSaleTtlMinutes`). Detalle en §5.10.
- **Pedido y cotización desde el POS (2.2):** el cajero elige el **modo** en la barra del POS
  (**«Vender»** / **«Pedido»** / **«Cotización»**) y guarda el carrito como **pedido** o
  **cotización** de Ventas (con **nota** opcional y, en la cotización, **«Válida hasta»**
  opcional). Crear el pedido o la cotización **no crea factura, ni mueve stock/kardex, ni cobra
  caja, ni consume serie de factura, ni genera asiento** (la cotización sí actualiza
  `stockQuoted`, regla de Ventas). La lista **«Pedidos y cotizaciones»** muestra los documentos
  originados en el POS de la **terminal activa** y permite **«Convertir a venta»**,
  **«Convertir a pedido»** (cotización) e **«Imprimir»** (PDF). La venta nace recién al
  **convertir a venta** por el camino único `POST /pos`; el pedido o la cotización queda en
  **Ventas** con su numeración. Detalle en §5.11.
- **Propina en el cobro (2.3):** en el checkout, el cajero puede dejar una **propina** como un
  **monto único editable** (`tipAmount`, por defecto **0**) o con los botones rápidos
  **5 % / 10 % / 15 % / Sin propina** (calculan `round(total de la venta × %)`), y elegir su
  **forma de pago** (**Efectivo**, por defecto; **Tarjeta**; **Transferencia**; **QR**). El resumen muestra
  **Total venta**, **Propina** y **Total a pagar** (`total + propina`); el aviso dice
  **«La propina se cobra aparte del total de la venta y se registra con su forma de pago.»** y,
  con Efectivo, **«Recibes Bs X de propina en efectivo.»**. La propina **se cobra aparte**: los pagos
  de la venta siguen cubriendo **exactamente el total de la factura** (y el crédito/abono como
  hoy); no entra en `SaleInvoice.total`, `paidAmount`, `balanceDue`, `PaymentReconciliation`, CxC
  ni en el saldo del socio. Se **acredita a ingresos por ventas** y se **debita a la cuenta de
  cobro del medio** en el mismo asiento de la factura; **no** integra la base de IVA ni el total
  fiscal. Se **deshabilita** (con el motivo visible) en ventas a **crédito**, **facturas de
  reserva** y **ventas menores**, y el backend las rechaza con 400. **Anular** revierte el asiento
  (incluida la propina); la **NC** **no** revierte la propina. Sin permiso nuevo: la registra y
  edita el cajero con `pos:create` antes de completar la venta. Detalle en §5.12.
- **Impresión y cajón (2.4):** cada terminal elige **cómo** imprime el rollo: **`BROWSER`**
  (por defecto; **PDF** al driver del sistema/navegador, sirve para cualquier impresora USB,
  Bluetooth o de red y para **Zebra por su driver**) o **`AGENT`** (agente local en la PC de
  caja que recibe **bytes ESC/POS en crudo** de rollo **58** u **80** mm y abre el **cajón**).
  El **formato** del ticket, del Corte X y del Cierre Z (también de la cotización y del pedido
  del POS) es el del terminal: **Rollo**, **Carta** o **Media carta** (sin formato, **rollo**);
  **carta** y **media carta** salen **siempre por PDF/navegador**, aunque el transporte sea
  `AGENT`, porque el agente solo imprime rollo ESC/POS. Con cajón habilitado, el cajón se abre
  **en cada cobro** si la terminal lo configura, y **siempre** con el botón manual **«Abrir
  cajón»**; cada apertura se audita (`POS_DRAWER_OPEN`). Si el agente falla o no está, el POS
  **no bloquea** la venta: abre el **PDF equivalente** y avisa (§5.13). El **ZPL** no está
  implementado: una Zebra que solo hable ZPL se imprime por `BROWSER` (driver/driver PDF).
- **Delivery avanzado (2.6-b):** cuatro opciones opcionales y apagadas por defecto en **Delivery**:
  **propina real al repartidor** (`courierTipReal`: se cobra en efectivo directamente al repartidor
  al entregar; `PENDING` → `PAID`/`VOID`; fuera de total, pagos, factura, asiento y arqueo),
  **reserva de stock en COD** (`reserveStockOnCod`: reserva los artículos inventariables al crear,
  baja `stockAvailable`; se consume al entregar o se libera al anular/no entregar), **tarifa por
  distancia** (`distanceFeeEnabled`: `zona + max(0, km − distanceBaseKm) × distanceFeePerKm`;
  envío gratis ⇒ 0) y **canal externo / apps** (`externalChannelsEnabled`: `channel = APP`, app,
  referencia y comisión informativa; registro manual, sin integración). Detalle en §5.19.
- **Facturación en moneda extranjera (2.7-b):** con `foreignInvoicing = true` el POS emite la
  **factura en una divisa habilitada** (p. ej. USD) con la **tasa congelada**, importes e IVA en la
  divisa y columnas base en Bs; convierte los precios locales por unidad (`28,00 Bs ÷ 6,96 = 4,02
  USD`), cobra **solo en la divisa** (efectivo con vuelto en USD, tarjeta, transferencia, QR y
  mixto en USD), admite **crédito en divisa** con cupo en Bs si `foreignInvoiceCredit = true`, y
  **anula/acredita/reembolsa en la divisa**. La CxC en moneda extranjera se revalúa con el módulo
  existente de Tesorería. Solo aplica a la venta en línea con artículos simples: sin lealtad,
  propina, delivery, precio/descuento manual, reserva, kit, lote/serie ni UDF. Detalle en §5.18.
- **Contingencia offline (2.9):** un **modo explícito y manual** del POS para seguir vendiendo
  cuando se cae la red o el backend, desde un POS **ya cargado en el navegador**: catálogo
  cacheado de **artículos simples**, **cliente de contingencia**, **moneda local**, **un solo
  pago** (efectivo con vuelto, tarjeta o transferencia), **cola local** en `localStorage` y
  **comprobante de contingencia** `CONT-…` (**no es factura**). Al sincronizar se emite la
  **factura POS estándar** (serie y numeración correlativa de siempre), se mueven stock/kardex,
  se registra el cobro en la sesión y se generan asiento y auditoría. Requiere **caja abierta** y
  **catálogo actualizado**; **sin PWA/service worker** (si se recarga sin red, el POS no carga).
  Los conflictos se resuelven por venta: reintentar, **aceptar el snapshot con supervisor**
  (`PRICE_CHANGED`/`TAX_CHANGED`), **reasignar a la caja abierta** (`SESSION_CLOSED`) o
  **descartar con supervisor**; `ERROR`/red dejan la venta pendiente. **No** es un offline total:
  sin lealtad, crédito/abono, QR, propina, delivery, descuentos, precio manual, kits, lote/serie,
  moneda extranjera ni cliente identificado. Detalle en §5.17.

**Rutas del menú:** `Ventas → Punto de venta`:

| Opción | URL | Para qué |
|---|---|---|
| **POS** | `/pos` | Vender y cobrar; abrir caja, Corte X, consultar facturas/pedidos. |
| **Terminales POS** | `/pos-terminals` | Alta y edición de terminales (código, nombre, sucursal, estado, **almacén**, **serie de facturación**, **formato de impresión** e **impresión y cajón**: transporte, impresora, agente, ancho del rollo, copias y cajón). |
| **Sesiones POS** (pantalla **Sesiones de Caja**) | `/pos-sessions` | Abrir/cerrar caja, ver detalle, Corte X/Cierre Z, movimientos de caja, ventas menores y pestaña **Reporte de caja** (supervisores). |
| **Contingencia offline** | `/pos-offline` | Configurar la contingencia (habilitar, cliente de contingencia, topes, antigüedad, tarjeta/transferencia), **actualizar el catálogo offline** de este navegador, ver la **cola local** y las **ventas de contingencia** del servidor. |
| **POS · Contingencia offline** | `/pos-contingency` | Vender sin conexión (fuera del sidebar; se entra por el botón **«Contingencia»** del POS con caja abierta y catálogo cacheado): catálogo, carrito, pago, comprobante, cola y conflictos. |

> **Cómo abrir el detalle de una sesión.** En **Sesiones POS**, haga clic en la fila de la sesión
> (o púlsela con Enter) para abrir su detalle: arqueo, desglose, **movimientos de caja**,
> **Corte X** y **Cierre Z**. Los botones de la fila hacen su acción propia: en una sesión
> **abierta**, **Cerrar caja** abre el cierre y **Corte X** imprime el corte sin cerrar; en una
> **cerrada**, **Ver detalle**.

> **No confunda el POS con el módulo de ventas.** La factura, la nota de crédito y el cobro que
> nacen en el POS quedan en los mismos listados y reportes que los documentos creados desde
> **Ventas → Documentos** y **Tesorería → Pagos Recibidos**. Una venta con parte a **crédito
> (fiado)** deja la factura **Abierta (`OPEN`)** con **saldo pendiente** en CxC; ese saldo se cobra en
> **Tesorería → Pagos Recibidos** (no desde el POS en este incremento). La venta con entrega pendiente se
> completa después en el módulo de ventas. La **NC parcial** ya se emite desde el POS en la
> pestaña **Facturas** (§7.4), con **reingreso selectivo al stock** en la FVE directa. La
> **devolución física de una FRV** (la mercadería que salió por la **Entrega**) **no** se crea
> desde el POS: se registra en **Ventas → Devoluciones** (cap. 06). El **cambio** desde el POS
> es **asistido** (acreditar y luego hacer una venta nueva, §7.4); no hay un documento de cambio
> ni una pantalla combinada que calcule la diferencia. Los **movimientos de caja** no son ventas
> ni compras: afectan el **arqueo** de la sesión y el **reporte de caja** y, con contabilidad
> activa, generan su asiento de Caja contra la contrapartida (§4). El **Reembolso de abono**
> (`REFUND`) se enlaza con el asiento del reembolso del abono y **no genera un segundo asiento**.
>
> **Pedidos y cotizaciones del POS.** Un **pedido** o una **cotización** creados desde el POS son
> documentos de **Ventas** (mismos `SalesOrder` / `SalesQuotation`, con su numeración y sucursal)
> y se ven en **Ventas → Documentos** como cualquier otro; su **origen POS** (sesión/terminal y
> cajero) queda grabado en el documento. El cajero los lista, imprime y convierte desde el POS por
> **«Pedidos y cotizaciones»** (`/pos`) sin ganar permisos de Ventas; las pantallas de Ventas
> siguen con sus permisos. La **factura** nace al convertir a venta y mueve stock y asiento una
> sola vez; el pedido no genera un asiento propio. Ver §5.11 y el [capítulo 06](06-ventas.md).

### 1.2 Requisitos para operar

Antes de abrir caja y vender, verifique:

| Requisito | Qué debe existir | Dónde se configura |
|---|---|---|
| **Rol** | `CAJERO` para operar (incluye `accounts:view`, necesario para elegir la **cuenta de contrapartida** de los movimientos de caja, y `partners:view`, que usa el **panel de cupo**); `POS_SUPERVISOR` (o un administrador) para autorizar anulaciones, notas de crédito (incluida la **NC parcial** de **Devolver / Acreditar**), **Retiros/Entregas de turno**, **anulación de movimientos**, **excepciones de crédito (fiado) con motivo** (`pos:supervisor` + `credit:override`), **descuentos manuales sobre el tope** (`pos:supervisor` + `discounts:authorize`) y **precios manuales** (`pos:supervisor` + `sales:price-override`), y para ver el **arqueo ciego** y el **Reporte de caja**. **Toda excepción exige un autorizador supervisor** (`pos:supervisor` + el permiso específico; admin `*:*` pasa); un vendedor con solo el permiso específico no autoriza (403). | Administración → Acceso → Roles y ficha del usuario (cap. 05). |
| **Terminal asignada** | Una terminal POS activa de la sucursal, asignada al usuario; el POS solo muestra las terminales asignadas (los administradores ven todas las activas, pero para abrir caja deben estar asignados). La terminal puede tener **almacén**, **serie de facturación**, **formato de impresión** e **impresión y cajón** configurados (opcionales, §2 y §5.13). | Datos Maestros → Usuarios → **TERMINALES POS ASIGNADAS**; y Ventas → Punto de venta → Terminales POS. |
| **Sucursal y almacén** | El usuario debe tener **sucursal** y **almacén por defecto**. El almacén del POS es el **del terminal** si está configurado; si no, el **almacén por defecto del usuario** (o el que se seleccione). En ambos casos debe pertenecer a la **sucursal del terminal**. | Ficha del usuario; Ventas → Punto de venta → Terminales POS; Datos Maestros → Sucursales/Almacenes. |
| **Caja abierta** | Una **sesión** abierta en la terminal (saldo inicial en efectivo). También es **obligatoria para «Devolver abono» con destino Efectivo** (sin caja abierta, el reembolso solo se puede hacer por **Transferencia**, que no afecta el arqueo), para **aparcar una venta en espera** (como para vender; retomar y descartar no la exigen en el backend), para **guardar un pedido o una cotización** y **convertir una cotización en pedido** (como para vender) y para **entrar a la contingencia offline** (la venta offline pertenece a la sesión abierta cacheada; §5.17). | POS (botón **Abrir caja**) o Sesiones POS. |
| **Tasa del día** | Si la empresa tiene moneda secundaria (por ejemplo USD), la **tasa de cambio del día** debe estar cargada. Sin ella el sistema bloquea la operación. La **venta en espera** no la exige al aparcar, retomar ni descartar (no valora nada); al completar la venta retomada sí se exige, como en cualquier venta. El **pedido y la cotización del POS** sí la exigen al **guardarse** y al **convertirse** (sus `POST` están bajo el guard de tasa del día, igual que el alta de pedidos y cotizaciones en Ventas); **listar, imprimir y ver** no la exigen. | Tesorería → Tipos de Cambio (cap. 10). |
| **Series** | La serie de facturación **del terminal** si está configurada; si no, la vigente para la fecha que resuelve el sistema. Sin serie no se puede emitir la factura (la **venta menor** usa numeración de control `POS-` hasta consolidarse, ver §11). | Ventas → Punto de venta → Terminales POS; Administración → Configuración → Series de numeración (cap. 02). |
| **Clientes y artículos** | Cliente activo (o el **consumidor final** configurado); artículos activos y vendibles; lote/serie si el artículo los maneja. Para **crédito (fiado)**: un **cliente identificado y activo** (no el consumidor final) con **límite de crédito (cupo)** en su ficha (si no tiene cupo, el POS lo advierte y no inventa un cupo). | Datos Maestros → Partners/Artículos (cap. 04); **Límite de crédito** en la ficha del socio. |
| **Alta rápida de cliente (opcional)** | El botón **«+ Nuevo cliente»** está disponible para quien puede vender (`pos:create`); crea el socio mínimo en el maestro (nombre/razón social, NIT/documento, teléfono y email; cuentas CxC/anticipo por defecto). No requiere `partners:create` y no edita la ficha. | POS, junto al selector de cliente (barra de búsqueda, pestaña Productos) (§5.1). |
| **Ventas menores (opcional)** | Si su empresa usa el régimen del Art. 16: consolidación activada, umbral y **cliente genérico**. | Administración → Configuración → Parametrización (ver §11). |
| **Venta en espera (opcional)** | Ajuste **Vencimiento de ventas en espera (minutos)** (`posParkedSaleTtlMinutes`, `5..10080`; **1440 por defecto** = 24 h) y una terminal asignada. El TTL es por empresa; los cambios aplican a las ventas nuevas. | Administración → Configuración → Parametrización, sección **POS — Ventas en espera** (§5.8); `GET /pos/config.parkedSaleTtlMinutes`. |
| **Cobro en moneda extranjera (opcional)** | Programa activado y parametrizado en **Monedas y tasas** (`/pos-currency`): monedas permitidas, política de tasa (`TODAY`/`LATEST`), política de vuelto (`LOCAL`/`PAYMENT`), efectivo extranjero y tope, pagos mixtos y equivalente. La **tasa** del par `divisa → local` la carga el **responsable de tasas** (`exchange-rates:create`/`edit`) en **Tesorería → Tipos de cambio**; sin tasa, el POS sigue en moneda local y solo se bloquea esa divisa. Si va a dar vuelto en la misma divisa o recibir efectivo extranjero, cargue el **fondo en divisas** en la apertura. | Ventas → Punto de venta → **Monedas y tasas** (`/pos-currency`, `pos:edit`); Tesorería → **Tipos de cambio** (`/exchange-rates`); [guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md). |
| **Contingencia offline (opcional)** | Programa **apagado por defecto** en **Contingencia offline** (`/pos-offline`): `enabled`, **cliente de contingencia** (socio CLIENT/BOTH activo, obligatorio para habilitar), **tope por venta** (`maxOfflineSaleAmount`, 0 = sin tope), **máximo de ventas pendientes** (`maxPendingSales`, 1..500, default 50), **antigüedad máxima** (`maxOfflineAgeHours`, 0..720, default 72; 0 = sin límite), **permitir tarjeta** y **permitir transferencia** (efectivo siempre). Requiere **caja abierta**, **terminal asignada** y **catálogo actualizado en este navegador** (botón **«Actualizar catálogo»**, online). **No admite** lealtad, crédito/abono, QR, propina, delivery, descuentos, precio manual, kits, lote/serie, moneda extranjera ni cliente identificado. | Ventas → Punto de venta → **Contingencia offline** (`/pos-offline`, `pos:edit`); [guía de contingencia offline](../guides/guia-offline-pos.md). |
| **Pedido y cotización (opcional)** | Un **cliente seleccionado** (socio de tipo cliente y **activo**) y una **sesión de caja abierta** en la terminal, igual que para vender. La **nota** es opcional (máx. **120** caracteres) y la **validez** de la cotización es opcional (`YYYY-MM-DD`, no anterior a la fecha de la cotización) e **informativa**. **No hay un ajuste nuevo** en 2.2. | POS, modos **«Pedido»** y **«Cotización»** (§5.11). |
| **Propina en el cobro (opcional)** | **Caja abierta** en la terminal, como para vender. **No hay un ajuste nuevo ni un interruptor por empresa** en 2.3: la propina está **siempre disponible** en el checkout del POS. El **monto** es editable (≥ 0, hasta **2 decimales**) y la **forma de pago** es **Efectivo** (por defecto), **Tarjeta**, **Transferencia** o **QR** (obligatoria solo si la propina es > 0). No se admite en **ventas a crédito**, **facturas de reserva** ni **ventas menores** (§5.12). | POS, **Finalizar Venta** → bloque **Propina** (§5.12). |
| **Impresión y cajón (opcional)** | Para el **rollo ESC/POS** y el **cajón** (2.4): **Node.js ≥ 18** en la PC de caja, el **agente local** `pos-print-agent/` corriendo (por defecto `http://127.0.0.1:17890`), la impresora **instalada en el sistema** con su nombre exacto y el **origen del navegador** permitido en el agente. La terminal se configura con **transporte**, impresora, impresora del cajón, URL del agente, ancho del rollo (58/80), copias (1..3), **cajón** y **apertura en cada cobro**; **sin hardware**, use `--dry-run` (modo emulador) y **«Probar impresión»**. Sin esta configuración, la impresión sigue siendo **PDF/driver** (carta, media carta o rollo) y no hay cajón. **No hay permiso ni ajuste nuevo de empresa**: se configura en la terminal. | Ventas → Punto de venta → **Terminales POS** → sección **Impresión y cajón** (§2 y §5.13); [guía del agente de impresión](../guides/guia-agente-impresion-pos.md). |
| **Contabilidad (si está activa)** | Plan de cuentas con la cuenta de **Caja** mapeada (**`INCOMING_PAYMENT / CASH`**, la misma que usa el efectivo cobrado en el POS y que el modal de movimiento muestra como **Cuenta de Caja**), la cuenta de **Banco** (**`INCOMING_PAYMENT / BANK`**, para tarjeta, transferencia y **QR**), la cuenta de **CxC** del socio y cuentas de contrapartida válidas. Sin el mapeo de Caja o Banco, el cobro o el movimiento se rechaza. El POS **no tiene plan de cuentas propio**: la Caja es **una sola por empresa** (no por terminal/caja física). | **Configuración → Mapeos contables** / Plan de cuentas; [guía de parametrización de cuentas](../guides/guia-parametrizacion-cuentas.md) §3. |
| **Arqueo ciego (opcional)** | Interruptor **Arqueo ciego** apagado por defecto; si se activa, el cajero no ve el esperado hasta cerrar. | Administración → Configuración → Parametrización, sección **POS — Arqueo ciego** (§9). |
| **QR (opcional)** | Ajuste **Permitir pago QR** activado (por defecto); si se desactiva, el POS no ofrece **QR** y el backend rechaza el pago. La **referencia** (N° de operación) es obligatoria en el checkout. | Administración → Configuración → Parametrización, sección **POS — Pago QR** (§5.8). |
| **Crédito (fiado): política** | La **política de crédito del tenant** (`off`/`warn`/`block`) que ya existe en el ERP: **Desactivada** (sin control), **Avisar** (avisa y permite) o **Bloquear** (rechaza si el crédito excede el cupo). Si el cliente no tiene cupo o la política está `off`, el POS lo advierte y permite. | Administración → Configuración → Parametrización, sección **Crédito de clientes** → **Modo** (§5.8). |
| **Descuento manual (opcional)** | Ajuste **Tope de descuento manual por cajero (%)** (`posLineDiscountMaxPct`, `0..100`; **0 por defecto** = todo descuento manual exige supervisor). Sobre el tope, el cajero pide a un supervisor con `pos:supervisor` + `discounts:authorize`; el descuento automático del motor no cuenta. | Administración → Configuración → Parametrización, sección **POS — Descuento manual** (§5.8). |
| **Precio manual (opcional)** | Lo autoriza un **autorizador supervisor**: `pos:supervisor` **+** `sales:price-override` (o admin `*:*`); un vendedor con solo `sales:price-override` no autoriza (403). El **Motivo del precio manual** es obligatorio y el precio debe ser > 0. El cajero no puede fijarlo por UI ni por API. | POS: **«Cambiar precio (supervisor)»** (§5.3); roles en cap. 05. |

> **Almacén, serie y formato del POS.** El terminal puede fijar **almacén**, **serie de
> facturación** y **formato de impresión** (§2); si los define, el POS los usa. Si no, valen el
> **almacén por defecto del usuario** (o el seleccionado en el POS), la **serie del motor** y el
> formato **rollo**. La sucursal del documento es siempre la del terminal. Si el usuario no tiene
> almacén o el almacén configurado no pertenece a la sucursal del terminal, la venta se rechaza:
> corrija la terminal o la ficha del usuario antes de operar.

### 1.3 Permisos que se usan

| Pantalla / acción | Permiso |
|---|---|
| POS, terminales, sesiones (ver/operar) | `pos` con `view`, `create`, `edit` |
| Abrir/cerrar caja | `pos:create` / `pos:edit` |
| Vender | `pos:create` |
| **Aparcar, retomar y descartar una venta en espera** (propias, en la terminal actual) | `pos:create` (listar/ver: `pos:view`). El `CAJERO`, el `POS_SUPERVISOR` y el admin lo tienen. Aparcar exige **caja abierta** en la terminal; retomar y descartar **no** la exigen en el backend. Descartar **no es anulación fiscal** y no requiere `pos:cancel`; **no hay permiso nuevo** (§5.10, §12) |
| **Ver, retomar o descartar ventas en espera de otros cajeros** | Solo un **supervisor de la terminal**: `pos:supervisor` (o admin `*:*`) + `pos:create` para retomar/descartar; toggle **«Ver de otros cajeros»** (ámbito terminal actual). Sin `pos:supervisor`: 403 `Solo un supervisor puede ver las ventas en espera de otros cajeros.`; si es de otro cajero: 403 `La venta en espera pertenece a otro cajero: solo un supervisor puede operarla.` |
| Configurar **Vencimiento de ventas en espera (minutos)** | `settings` (escritura): `posParkedSaleTtlMinutes` (`5..10080`; default `1440`) |
| **Guardar un pedido** (modo «Pedido») y **guardar una cotización** (modo «Cotización») | `pos:create` + **caja abierta** del cajero en la terminal + **cliente seleccionado**. La **autorización de excepción** (descuento manual sobre el tope o precio manual) exige el mismo **autorizador supervisor** que la venta: `pos:supervisor` + `discounts:authorize` / `sales:price-override` (o admin `*:*`); si falta, 403 con los literales de la venta (§5.3, §5.11). **No hay permiso nuevo** |
| **Listar y ver «Pedidos y cotizaciones»** del POS de la terminal activa | `pos:view` (`GET /pos/sales-docs`; solo documentos originados en el POS de esa terminal) |
| **Convertir a pedido / a venta** una cotización o cargar un pedido POS | `pos:create` + **caja abierta**. El listado, el PDF y la conversión **cotización → pedido** van por `/pos` (sin exigir permisos de Ventas). La **carga del pedido al carrito** usa `GET /sales-orders/:id`, que exige `sales-orders:view` (el `CAJERO` ya lo trae); un rol armado solo con `pos:*` no podrá cargar el pedido |
| **Imprimir** un pedido o una cotización del POS (PDF) | `pos:view` (`GET /pos/sales-docs/:type/:id/pdf`); sin exigir `sales-orders:view` / `sales-quotations:view` |
| **Imprimir ticket, Corte X, Cierre Z y probar impresión** (ESC/POS por el agente o PDF por el navegador, con fallback) | `pos:create` + terminal accesible (`POST /pos/print-jobs`). En modo `AGENT`, el POS manda además los bytes al agente local. El **formato** lo decide la terminal. **No hay permiso nuevo** |
| **Abrir el cajón** (automático en el cobro y botón manual **«Abrir cajón»**) | `pos:create` + terminal accesible + **sesión `OPEN`** del usuario en la terminal (`POST /pos/drawer/open`); luego el POS manda el pulso al agente. Con cajón deshabilitado el botón no se muestra y la API responde 400. **No hay permiso nuevo** |
| **Configurar impresión y cajón de la terminal** (transporte, impresora, impresora del cajón, URL del agente, ancho del rollo, copias, cajón, apertura en cada cobro) | `pos`: `create`/`edit` en **Terminales POS** (los mismos permisos de la terminal; **no hay permiso nuevo**). La tarea es de administración; el `CAJERO` no debe configurarla |
| Ver la **auditoría de aperturas de cajón** (`POS_DRAWER_OPEN`) | `audit-logs` en **Administración → Acceso → Logs de auditoría**; es la traza de las aperturas ordenadas (automáticas y manuales) |
| **Pago parcial y crédito (fiado)** | `pos:create` + `partners:view` (para el **panel de cupo**; el `CAJERO` ya lo trae). Dentro del cupo, o con política `off`/`warn`, no requiere supervisor; con política `block` y exceso de cupo exige la **excepción** (fila siguiente). El crédito no se ofrece al consumidor final ni a un cliente inactivo/bloqueado |
| **Autorizar excepción de crédito (fiado)** | `pos:create` + un **autorizador supervisor**: **`pos:supervisor`** **y** **`credit:override`** (o admin `*:*`), más **Motivo de la excepción** obligatorio. Un vendedor con solo `credit:override` (sin `pos:supervisor`) recibe **403** y debe pedir credenciales de supervisor. El `CAJERO` **no** tiene `credit:override` y no puede autorizar con sus credenciales. Queda `AuditLog` **`CREDIT_OVERRIDE`** |
| **Alta rápida de cliente («+ Nuevo cliente»)** | `pos:create` (endpoint `POST /pos/customers`). El `CAJERO` **no** necesita ni recibe `partners:create`; el POS no edita el maestro. Solo captura nombre/razón social, NIT/documento, teléfono y email (§5.1) |
| **Descuento manual dentro del tope** | `pos:create`; no requiere supervisor si el descuento **manual** de la línea no supera el tope (`posLineDiscountMaxPct`). El descuento automático del motor no cuenta contra el tope |
| **Autorizar descuento manual sobre el tope** | `pos:create` + un **autorizador supervisor**: **`pos:supervisor`** **y** **`discounts:authorize`** (o admin `*:*`); **Motivo del descuento (opcional)**. Un vendedor con solo `discounts:authorize` (p. ej. `USER` con la matriz legacy) recibe **403** y debe pedir supervisor. El `CAJERO` no tiene `discounts:authorize` y no puede autorizar con sus credenciales (403). Queda `AuditLog` (`discountOverrides`: líneas, `%` manual, tope, motivo si vino y autorizador) |
| **Cambiar precio (precio manual autorizado)** | `pos:create` + un **autorizador supervisor**: **`pos:supervisor`** **y** **`sales:price-override`** (o admin `*:*`), **Nuevo precio** > 0 y **Motivo del precio manual obligatorio**. Un vendedor con solo `sales:price-override` recibe **403** y debe pedir supervisor; el checkout pide credenciales salvo que el usuario tenga ambos. El `CAJERO` no tiene `sales:price-override` y no puede fijar el precio por UI ni por API. Queda `AuditLog` (`priceOverrides`: precio original resuelto → precio autorizado, motivo y autorizador) |
| **Cobrar con QR** | `pos:create` + ajuste **Permitir pago QR** activo; la **Referencia** (N° de operación) es obligatoria. No agrega un permiso nuevo |
| **Registrar o editar la propina en el checkout** | `pos:create`; **sin permiso nuevo** ni cambio de matriz/seed: la registra y edita el cajero en el checkout antes de completar la venta. El backend revalida las prohibiciones (crédito, reserva, venta menor) y las validaciones. La **anulación** y la **NC** siguen con las reglas y permisos de hoy (§5.12, §12) |
| **Configurar el programa de lealtad** (switch maestro, módulos, acumulación, canje, cupones y regalos) | `pos:edit` en **Lealtad y promociones** (`/pos-loyalty`): `PATCH /pos/loyalty/config`. Ver la configuración: `pos:view` (`GET /pos/loyalty/config`). **No hay permiso nuevo**; la tarea es de administración (§5.14) |
| **Crear, editar, activar/desactivar y eliminar cupones** | `pos:edit` (`POST`/`PATCH`/`DELETE /pos/loyalty/coupons`). Listar y consultar: `pos:view` (`GET /pos/loyalty/coupons`). Eliminar un cupón con canjes responde **409** (desactivarlo). **No hay permiso nuevo** (§5.14) |
| **Consultar el saldo de puntos de un cliente y el reporte de lealtad** | `pos:view`: `GET /pos/loyalty/partners/:partnerId/balance` y `GET /pos/loyalty/report` (`from`/`to`). El reporte es **agregado**; no muestra el historial de movimientos por cliente (§5.14) |
| **Aplicar cupón, canjear puntos y agregar regalos en la venta** (y **vista previa**) | `pos:create`: `POST /pos/loyalty/preview` y `POST /pos` con `couponCode`, `loyaltyPointsRedeemed` y `gifts`. **Cupón y puntos no exigen `pos:supervisor`** ni cuentan contra el tope del descuento manual del cajero (`posLineDiscountMaxPct`). **No hay permiso nuevo** |
| **Autorizar un regalo manual** | `pos:create` + **`pos:supervisor`** cuando `manualGiftRequiresSupervisor = true` (default): credenciales de un supervisor en la venta (`supervisor`) o el propio cajero si tiene `pos:supervisor`; si falta, **403** `Para agregar regalos manuales se requiere autorización de supervisor.`. **No hay permiso nuevo** (§5.14) |
| **Ver la auditoría de lealtad** (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`, `POS_LOYALTY_REVERSAL`) | `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| **Configurar el programa de delivery** (switch maestro, políticas prepago/COD, requisitos, mínimo, envío gratis, artículo de servicio de envío, propina al repartidor, minutos prometidos) | `pos:edit` en **Delivery** (`/pos-delivery`): `PATCH /pos/delivery/config`. Ver la configuración: `pos:view` (`GET /pos/delivery/config`). **No hay permiso nuevo**; la tarea es de administración (§5.15) |
| **Crear, editar, activar/desactivar y eliminar zonas y repartidores** | `pos:edit` (`POST`/`PATCH`/`DELETE /pos/delivery/zones` y `/pos/delivery/couriers`). Listar y consultar: `pos:view`. Eliminar una zona o un repartidor con repartos responde **409** (desactivarlo). **No hay permiso nuevo** (§5.15) |
| **Crear un reparto, avanzar estados (`Preparar` / `En camino`), entregar, marcar no entregado y cancelar** | `pos:create` + **terminal accesible** + **sesión `OPEN`** del usuario en la terminal. Crear, avanzar, entregar, no entregado y cancelar exigen caja abierta (409 si no); listar, ver, reportar y descargar el comprobante **no** la exigen. **No hay permiso nuevo** (§5.15) |
| **Anular la factura prepago** al marcar no entregado o cancelar un reparto | `pos:create` + credenciales de un **supervisor** con **`pos:supervisor`** y **`sale-invoices:cancel`** (flujo de anulación del POS). Si la anulación falla, el reparto **no** cambia de estado (§5.15) |
| **Ver el listado/detalle de repartos, el reporte de delivery y el Comprobante de entrega** | `pos:view`: `GET /pos/deliveries`, `GET /pos/deliveries/:id`, `GET /pos/delivery/report`, `GET /pos/deliveries/:id/receipt` (sin sesión). El reporte no es el Reporte de caja (que sigue siendo de `pos:supervisor`) (§5.15) |
| **Ver la auditoría de delivery** (`POS_DELIVERY`, `POS_DELIVERY_CONFIG`) | `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| **Ver la configuración de monedas, las tasas y el estado de cada moneda** | `pos:view`: `GET /pos/currency/config`, `GET /pos/currency/rates`; página **Monedas y tasas** (`/pos-currency`). Sin permiso de tasas, el POS igual lee las tasas vía `GET /pos/currency/config` |
| **Configurar el cobro en moneda extranjera** (monedas permitidas, política de tasa, vuelto, efectivo extranjero y tope, pagos mixtos, equivalente) | `pos:edit` en **Monedas y tasas** (`/pos-currency`): `PATCH /pos/currency/config`. Ver: `pos:view`. **No hay permiso nuevo**; la tarea es de administración (§5.16) |
| **Cargar/editar las tasas del día** (responsable de tasas) | **`exchange-rates:create`** (cargar) / **`exchange-rates:edit`** (corregir) / **`exchange-rates:view`** (leer), permisos **existentes**; se asignan a un usuario o rol del **área contable/tesorería**. Se cargan en **Tesorería → Tipos de cambio** (`/exchange-rates`) y, si el usuario tiene el permiso, desde **Monedas y tasas → Tasas del día** (`canManageRates`). **No hay permiso ni rol nuevos** (§5.16) |
| **Cobrar en divisa, abrir/cerrar caja con fondo y conteo por moneda y registrar movimientos en divisa** | `pos:create` + **terminal accesible** + **caja abierta**: `POST /pos`, `POST /pos-sessions/open`, `PATCH /pos-sessions/:id/close`, `POST /pos-sessions/:id/cash-movements` (§5.16) |
| **Ver la auditoría de la configuración de monedas** (`POS_CURRENCY_CONFIG`) | `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| **Ver la configuración de contingencia, el catálogo cacheado, la cola local y las ventas de contingencia** | `pos:view`: `GET /pos/offline/config`, `GET /pos/offline/bootstrap`, `GET /pos/offline/sales`; páginas **Contingencia offline** (`/pos-offline`) y **POS · Contingencia offline** (`/pos-contingency`). **No hay permiso nuevo** (§5.17) |
| **Configurar la contingencia offline** (habilitar, cliente de contingencia, topes, antigüedad, tarjeta/transferencia) | `pos:edit` en **Contingencia offline** (`/pos-offline`): `PATCH /pos/offline/config` (audita `POS_OFFLINE_CONFIG`). Ver: `pos:view`. **No hay permiso nuevo**; la tarea es de administración (§5.17) |
| **Vender en contingencia y sincronizar la cola** (lotes de hasta 50 ventas) | `pos:create` + **terminal asignada al actor** para el `terminalId` del sync (`POST /pos/offline/sync`); en el POS, entrar a contingencia exige **caja abierta** y **catálogo** cacheado. La venta va al **cliente de contingencia** (§5.17) |
| **Aceptar el precio de contingencia** (snapshot) en `PRICE_CHANGED`/`TAX_CHANGED`, **reasignar** la venta a la caja abierta (`SESSION_CLOSED`) y **descartar** una venta en conflicto | `pos:create` + credenciales de un **supervisor**: **`pos:supervisor` + `sales:price-override`** para aceptar el snapshot; **`pos:supervisor`** para reasignar y descartar (o admin `*:*`). El descarte exige **motivo** (1..200). **No hay permiso nuevo** (§5.17) |
| **Ver la auditoría de contingencia** (`POS_OFFLINE_CONFIG`, `POS_OFFLINE_SYNC`, `POS_OFFLINE_DISCARD`) | `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| Ver el **panel de cupo** del cliente | `partners:view` (solo lectura; `GET /credit/partners/:partnerId`); el `CAJERO` ya lo trae |
| Configurar **Permitir pago QR**, la **política de crédito (fiado)** y el **tope de descuento manual** | `settings` (escritura): Parametrización, `posQrEnabled`, `creditPolicyMode` (`off`/`warn`/`block`) y `posLineDiscountMaxPct` (`0..100`; default `0`) |
| Anular desde el POS (dentro del plazo) | `pos:create` + credenciales de un supervisor con `pos:supervisor` y `sale-invoices:cancel` |
| **Devolver / Acreditar** (NC parcial desde el POS, con o sin reingreso de stock por línea) | `pos:create` + credenciales de un supervisor con `pos:supervisor` y `sales-credit-notes:create`; el `CAJERO` no la ejecuta. El checkbox **«Reingresar al stock»** no añade permisos: viaja como `restock` en la misma solicitud |
| **Devolución física de una FRV** | **No se hace desde el POS**: se registra en **Ventas → Devoluciones** (`sales-returns`, fuera del POS) |
| **Devolver abono** (reembolso de un abono/saldo a favor) | `incoming-payments:create` (el rol `CAJERO` ya lo trae: `incoming-payments` ver/crear). Con destino **Efectivo** exige **caja abierta** y que el usuario esté **asignado a la terminal** de la sesión; con destino **Transferencia** no crea movimiento de caja |
| Configurar plazo de anulación y días de la NC | `settings` (escritura): Parametrización, sección **Anulación y notas de crédito** |
| Terminales POS (administrar, incluidos **Almacén**, **Serie de facturación**, **Formato de impresión** y la sección **Impresión y cajón**) | `pos`: `view` para ver la lista/ficha, `create` para crear, `edit` para editar y `delete` para eliminar/inactivar. `CAJERO` trae `view/create/edit` (para operar la caja); la tarea de configurar el terminal es de administración y no un permiso nuevo |
| Ventas menores (configurar) | `settings` (escritura) |
| Registrar movimiento de caja (Ingreso/Egreso) | `pos:create` + `accounts:view` (para elegir la cuenta de contrapartida). El **Reembolso de abono** (`REFUND`) **no** se registra desde este formulario: lo crea **Devolver abono** |
| Retiro / Entrega de turno y anulación de un movimiento | `pos:create` + credenciales de un supervisor con `pos:supervisor`. Un **Reembolso de abono** (`REFUND`) **no se anula** desde caja: el saldo a favor ya se devolvió al cliente |
| Ver el esperado/desglose con **arqueo ciego** activo | `pos:supervisor` (o `*:*`); el cajero los ve recién en el Z al cerrar |
| **Reporte de caja** | `pos:supervisor` (o `*:*`); `CAJERO` no ve la pestaña y el endpoint responde 403 «No tienes permiso para supervisor en pos» |
| Configurar **Arqueo ciego** | `settings` (escritura) |

> Si una opción no aparece o una acción responde «No tienes permiso para … en …» (el 403 genérico
> del guard, por ejemplo «No tienes permiso para supervisor en pos»), revise el rol y los permisos
> en **Administración → Acceso → Roles** (cap. 05). Pedir que el usuario cierre sesión y vuelva a
> entrar refresca los permisos.

> **`credit:override` (1.3-a), `discounts:authorize` y `sales:price-override` (1.3-b); catálogo y
> backfill (1.4).** Son **autorizaciones por rol** que el seed agrega al `POS_SUPERVISOR` (además
> de `pos:supervisor`). Con el **Incremento 1.4** las tres se **publican en el catálogo de
> `/roles`** (`GET /permissions/catalog`), así que se ven y se asignan desde **Administración →
> Acceso → Roles** (`PUT /roles/:id` con `permissions`); la pantalla de roles conserva los
> permisos del rol que no estén en el catálogo. El catálogo incluye también **`pos:supervisor`**
> (desde 1.1) y, desde 1.4, **`pos:cancel`** y **`returns:manual`**/**`returns:replacement`**
> (ya estaban en el `POS_SUPERVISOR` del seed) para poder asignarlos desde **Roles**. **No se
> otorgan al `CAJERO` ni al rol base `USER`**; el admin `*:*` las tiene. La migración de datos del 1.4 **backfillea** los roles
> existentes: agrega al `POS_SUPERVISOR` (de sistema) las tres si faltan, y al `CAJERO`
> `accounts:view` y `partners:view` si faltan; **nunca** agrega `pos:supervisor` ni las tres al
> `CAJERO`, y no toca otros roles ni `USER`. En tenants migrados, verifique en **Roles** que el
> `POS_SUPERVISOR` muestre las tres casillas; si faltara alguna, re-siembre el tenant o use un
> administrador `*:*`. Ver cap. 05.

> **Lealtad, cupones y regalos (2.5):** **no agrega permiso, rol, seed, backfill ni cambio de
> matriz**. `pos:view` lee la configuración, los cupones, el saldo y el reporte; `pos:edit`
> configura el programa y administra los cupones; `pos:create` calcula la vista previa y aplica
> cupón/puntos/regalos; el **regalo manual** exige `pos:supervisor` solo si
> `manualGiftRequiresSupervisor` está activo (`*:*` pasa). La auditoría
> (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`, `POS_LOYALTY_REVERSAL`) se lee
> con `audit-logs`. La pantalla **Lealtad y promociones** (`/pos-loyalty`) es tarea de
> administración (§5.14, §12).

> **Delivery (2.6):** **no agrega permiso, rol, seed, backfill ni cambio de matriz**. `pos:view`
> lee la configuración, las zonas, los repartidores, el listado/detalle de repartos, el reporte y
> el comprobante; `pos:edit` configura el programa y administra zonas y repartidores; `pos:create`
> (con terminal accesible y **caja abierta**) crea repartos, avanza estados, entrega, marca no
> entregado y cancela; la **anulación de la factura prepago** exige `supervisor` con
> `pos:supervisor` + `sale-invoices:cancel`. La auditoría (`POS_DELIVERY`, `POS_DELIVERY_CONFIG`)
> se lee con `audit-logs`. La página **Delivery** (`/pos-delivery`) es tarea de administración
> (§5.15, §12).

> **Delivery avanzado (2.6-b):** **no agrega permiso, rol, seed ni cambio de matriz**. `pos:view`
> lee la configuración y el reporte; `pos:edit` configura los interruptores y campos nuevos
> (`PATCH /pos/delivery/config`, auditoría `POS_DELIVERY_CONFIG`); `pos:create` + terminal + caja
> abierta crea/entrega/anula con reserva de stock, distancia o canal APP; la anulación prepago
> sigue con `pos:supervisor` + `sale-invoices:cancel`. El `CAJERO` conserva sus permisos y no gana
> `pos:supervisor` ni `pos:edit` para configurar; la página **Delivery** es de administración
> (§5.15, §5.19, §12).

> **Cobro en moneda extranjera y caja por moneda (2.7):** **no agrega permiso, rol, seed, backfill
> ni cambio de matriz**. `pos:view` lee la configuración, las tasas y el estado de cada moneda
> (`GET /pos/currency/config`, `GET /pos/currency/rates`); `pos:edit` configura las monedas
> (`PATCH /pos/currency/config`, audita `POS_CURRENCY_CONFIG`); `pos:create` (con terminal
> accesible y caja abierta) cobra en divisa, abre/cierra caja con fondo y conteo por moneda y
> registra movimientos en divisa. **La tasa del día es del responsable de tasas**, con los permisos
> existentes **`exchange-rates:create`/`edit`/`view`** (se asignan a un usuario o rol del área
> contable); **sin permiso de tasas, el POS igual lee las tasas** vía `GET /pos/currency/config`
> (`pos:view`) y la página `/pos-currency` queda en solo lectura. El **POS no se bloquea por la
> tasa**: el `exchange-rate.guard` del frontend permite las rutas del POS (`/pos*` y
> `/pos-currency`) y los controllers mantienen `@SkipExchangeRate`; el POS opera en moneda local y
> bloquea solo los pagos en divisa hasta que haya tasa según la política (`TODAY`/`LATEST`). La
> auditoría **`POS_CURRENCY_CONFIG`** se lee con `audit-logs`. La página **Monedas y tasas**
> (`/pos-currency`) y la carga de tasas son tarea de administración / responsable de tasas
> (§5.16, §12).

> **Facturación en moneda extranjera (2.7-b):** **no agrega permiso, rol, seed ni cambio de
> matriz**. `pos:view` lee la configuración; `pos:edit` la guarda (`PATCH /pos/currency/config`,
> `POS_CURRENCY_CONFIG` con los campos nuevos); `pos:create` factura en divisa y anula/acredita
> con supervisor (`pos:supervisor` + `sale-invoices:cancel` / `sales-credit-notes:create`) y la
> excepción de crédito usa `pos:supervisor` + `credit:override` (auditoría `CREDIT_OVERRIDE`);
> **revaluar** la CxC en moneda extranjera usa **`fiscal-years:edit`** (permiso existente del
> módulo de revaluación). El `CAJERO` conserva sus permisos y no gana `pos:edit`,
> `pos:supervisor` ni `fiscal-years:edit` (§5.18, §12).

> **Contingencia offline (2.9):** **no agrega permiso, rol, seed, backfill ni cambio de
> matriz**. `pos:view` lee la configuración, el catálogo cacheado, la cola local y las ventas de
> contingencia (`GET /pos/offline/config`, `GET /pos/offline/bootstrap`, `GET
> /pos/offline/sales`); `pos:edit` configura la contingencia (`PATCH /pos/offline/config`,
> audita `POS_OFFLINE_CONFIG`); `pos:create` **vende en contingencia** y **sincroniza** (`POST
> /pos/offline/sync`, con el `terminalId` asignado al actor) y **descarta** (`POST
> /pos/offline/sales/discard`). Las resoluciones que cambian la venta exigen **supervisor**:
> **aceptar el snapshot** (`acceptSnapshotPrice`) pide **`pos:supervisor` + `sales:price-override`**;
> **reasignar** (`reassignSession`) y **descartar** piden **`pos:supervisor`** (admin `*:*` pasa).
> La auditoría **`POS_OFFLINE_CONFIG`**, **`POS_OFFLINE_SYNC`** y **`POS_OFFLINE_DISCARD`** se lee
> con `audit-logs`. Las páginas **Contingencia offline** (`/pos-offline`) y **POS · Contingencia
> offline** (`/pos-contingency`) son la configuración (administración) y la operación de
> contingencia (cajero); el `CAJERO` conserva `pos:view`/`pos:edit`/`pos:create` y **no gana**
> `pos:supervisor` ni `sales:price-override`. Con `enabled = false` (o sin fila) el POS queda
> **igual que en 2.7** (§5.17, §12).

---

## 2. Terminales POS

**Ruta:** `Ventas → Punto de venta → Terminales POS` (`/pos-terminals`).

El terminal es el **puesto de caja** (físico o lógico). Su ficha tiene:

| Campo | Qué es |
|---|---|
| **Código** | Identificador único (se guarda en mayúsculas; mínimo 2 caracteres). No se cambia una vez creado. |
| **Nombre** | Nombre visible del puesto (por ejemplo «Caja 1»). |
| **Sucursal** | Sucursal a la que pertenece el terminal. **Obligatoria**; los documentos POS nacen en esta sucursal. |
| **Almacén** | **Opcional.** Selector con **«Sin almacén (usar el del usuario)»** y los **almacenes activos de la sucursal del terminal**. Si se deja vacío, el POS usa el **almacén del usuario** o el seleccionado en la pantalla. Ayuda: «Solo almacenes activos de la sucursal del terminal.» |
| **Serie de facturación** | **Opcional.** Selector con **«Serie automática (motor)»** y las series `SALE_INVOICE` **activas** de la sucursal del terminal o **globales**. Si se deja vacía, la venta usa la serie que resuelve el motor de numeración. Ayuda: «Series SALE_INVOICE activas de la sucursal del terminal o globales.». La **venta menor** (Art. 16) conserva su numeración `POS-` y no usa esta serie. |
| **Formato de impresión** | **Opcional.** **Por defecto (rollo)**, **Rollo**, **Carta** o **Media carta** (en la API, `ROLLO`, `CARTA`, `MEDIA_CARTA` o `null`). Define el formato del **ticket de venta**, del **Corte X / Cierre Z** y de la **cotización y el pedido** del POS. Ayuda: «Formato del ticket de venta, de Corte X / Cierre Z y de los documentos POS (pedido / cotización).». Si queda en «Por defecto (rollo)», el formato es **rollo**. |
| **Estado** | **Activo** o **Inactivo**. Un terminal inactivo no se ofrece para operar. |
| **Usuarios asignados** | Usuarios que pueden abrir caja y vender en el terminal. Se gestionan en la ficha del usuario (**TERMINALES POS ASIGNADAS**); al crear un terminal, el creador queda asignado automáticamente para que el puesto nazca usable. |

**Sección «Impresión y cajón» (Incremento 2.4 de Fase 2).** Campos nuevos de la ficha del
terminal (todos opcionales; los valores por defecto reproducen el comportamiento anterior):

| Campo | Qué es |
|---|---|
| **Transporte de impresión** | **Navegador / PDF (driver del sistema)** (por defecto; `BROWSER`) o **Agente local (ESC/POS)** (`AGENT`). Decide quién imprime el rollo: el navegador (PDF al driver) o el agente local (bytes ESC/POS de rollo 58/80 y cajón). Carta y media carta van siempre por PDF/navegador. |
| **Impresora (nombre en el sistema)** | **Opcional.** Nombre exacto de la impresora en el sistema operativo (el que lista `GET /printers` del agente). Vacío = **impresora predeterminada**. Máximo 100 caracteres. |
| **Impresora del cajón (opcional)** | **Opcional.** Impresora a la que se manda el pulso del cajón. Vacío = **la misma** que la impresora del ticket (o la predeterminada). Máximo 100 caracteres. |
| **URL del agente local** | **Opcional.** URL `http(s)` del agente (por ejemplo `http://127.0.0.1:17890`). Vacío = `null` y el backend usa **`http://127.0.0.1:17890`**. Máximo 200 caracteres. |
| **Ancho del rollo** | **Opcional.** **80 mm** (por defecto) o **58 mm**. Aplica **solo** al rollo **ESC/POS** del agente (58 mm = 32 columnas; 80 mm = 48). El **PDF rollo** sigue en 80 mm. |
| **Copias** | **Opcional.** Entero **1..3**; por defecto **1**. Copias que el POS pide al agente para el rollo ESC/POS. |
| **La terminal tiene cajón** | Activa el **cajón** (`drawerEnabled`, desactivado por defecto): muestra **«Abrir cajón»** en el POS y permite la apertura automática en cada cobro. |
| **Abrir el cajón en cada cobro** | `drawerOnEverySale`, **activado** por defecto; se deshabilita si **La terminal tiene cajón** está apagado. Con cajón habilitado, abre el cajón automáticamente al completar cada venta; el botón manual sigue disponible siempre. |

El formulario incluye además el botón **«Probar impresión»** (visible **solo en edición**, no en
alta ni en vista de solo lectura): manda una prueba con la configuración **guardada** del
terminal; si el transporte es `AGENT` y el formato es rollo usa el agente, y si falla abre el PDF
de prueba con el aviso de fallback (§5.13).

**Precedencia (regla).** La configuración del terminal es **opcional** y convive con la de la
Fase 0; el orden es siempre el mismo:

1. **Sucursal:** la **del terminal**, obligatoria. El documento nace en esa sucursal y la venta
   no la cambia.
2. **Almacén:** el **del terminal** si está definido; si no, el **almacén del usuario** o el que
   se seleccione en el POS. Si el terminal tiene almacén configurado, el backend **rechaza** una
   venta que intente usar otro almacén. El almacén debe pertenecer a la sucursal del terminal.
3. **Serie de facturación:** la **del terminal** si está definida; si no, la que resuelve el
   **motor de series**. La **venta menor** (Art. 16: consumidor final por debajo del umbral)
   **conserva su numeración `POS-`** y **no** usa la serie del terminal.
4. **Formato de impresión:** el **del terminal** si está definido (**Rollo**, **Carta** o
   **Media carta**); si no, **rollo**. Aplica al **ticket de venta**, al **Corte X / Cierre Z** y
   a la **cotización y el pedido** del POS (el backend usa el formato del terminal si no se le
   pasa uno; el POS se lo pasa). **Carta** y **media carta** salen siempre por **PDF/navegador**.
5. **Impresión y cajón:** el **transporte** del terminal (`BROWSER` si no se configura) decide
   si el rollo sale por el **agente**, con la **impresora**, **ancho del rollo** y **copias** de
   la terminal; el **cajón** solo existe si la terminal tiene `drawerEnabled`, y se abre en cada
   cobro si además tiene `drawerOnEverySale`. La **URL del agente** es la de la terminal o
   `http://127.0.0.1:17890`. Sin configuración, el comportamiento es el de la Fase 1: PDF/driver,
   formato rollo y sin cajón.

**Validaciones.** La configuración se valida en el servidor al guardar el terminal y otra vez al
vender:

- **Almacén de otra sucursal** → la pantalla muestra «El almacén seleccionado no pertenece a la
  sucursal del terminal.» y el servidor rechaza el guardado con un error que nombra el campo
  (**Almacén**) y la sucursal. La serie **puede ser global**; si es de otra sucursal, la pantalla
  muestra «La serie seleccionada no pertenece a la sucursal del terminal.».
- **Serie de otra sucursal**, **inactiva** o de un **tipo** distinto de facturación de venta →
  error que nombra la **serie**; los **400** del backend se muestran con su mensaje tal cual.
- **Cambiar la sucursal** de un terminal que ya tiene almacén o serie configurados y que no
  pertenecen a la nueva sucursal → error; al cambiar la sucursal, la pantalla **limpia** el
  almacén/serie que ya no pertenecen a ella y puede volver a elegirlos. El servidor revalida la
  pertenencia al guardar.
- **Sin configuración** (almacén, serie y formato vacíos) → comportamiento de la **Fase 0**:
  almacén del usuario/seleccionado, serie del motor y formato rollo. No hace falta tocar los
  terminales existentes.
- **Configuración guardada que dejó de ser válida:** si al editar el terminal el almacén o la
  serie guardados están inactivos o ya no pertenecen a su sucursal, el formulario **bloquea el
  guardado** y muestra «El almacén guardado ya no está activo o no es de la sucursal del
  terminal: elige otro o «Sin almacén (usar el del usuario)».» / «La serie guardada ya no está
  activa o no es de la sucursal del terminal: elige otra o «Serie automática (motor)».». Elija un
  valor vigente (o el valor por defecto) antes de guardar.
- **Impresión y cajón (2.4):** el servidor valida y responde **400** con su literal si:
  - el transporte no es `BROWSER` ni `AGENT` → **«El transporte de impresión debe ser "BROWSER" o
    "AGENT".»**;
  - el formato no es `ROLLO`, `CARTA` ni `MEDIA_CARTA` → **«El formato de impresión debe ser
    "ROLLO", "CARTA" o "MEDIA_CARTA".»**;
  - el ancho no es 58 ni 80 → **«El ancho de papel debe ser 58 u 80 mm.»**;
  - las copias no son un entero 1..3 → **«Las copias deben ser un entero entre 1 y 3.»**;
  - la impresora (o la del cajón) supera 100 caracteres → **«El nombre de la impresora no puede
    superar los 100 caracteres.»**;
  - la URL del agente no es `http(s)` válida → **«La URL del agente de impresión debe ser http(s)
    válida.»**; si supera 200 caracteres → **«La URL del agente de impresión no puede superar los
    200 caracteres.»**.
  El formulario puede mostrar además la validación en el campo; los **400** del backend se
  muestran con su mensaje tal cual. Dejar **URL del agente** vacía la limpia (`null` ⇒ valor
  efectivo `http://127.0.0.1:17890`); **impresora** y **impresora del cajón** vacías las limpian
  (predeterminada / la misma).

> **La terminal ya puede imprimir por ESC/POS (2.4), pero el PDF sigue siendo el transporte
> base.** Con **transporte `BROWSER`** (por defecto) el terminal elige el **formato** (rollo,
> carta o media carta) del PDF y no hay impresora física configurada; con **transporte `AGENT`**
> el rollo (58/80) se manda por el **agente local**; el **cajón** (si está habilitado) se abre
> **siempre** por el agente, aunque el transporte sea `BROWSER`. El agente
> **no** imprime carta/media carta ni habla ZPL: esos casos van por **PDF/driver** (`BROWSER` o
> fallback). El **almacén** configurado es el que usa el POS para el stock/kardex de la venta;
> **no** cambia la sucursal del documento ni la contabilidad (§5 y cap. 05). La configuración de
> impresión y cajón **no** cambia importes, IVA, stock ni arqueo.

**Crear un terminal**

1. Pulse **+ Nuevo terminal**.
2. Complete **Código**, **Nombre** y **Sucursal**.
3. En la sección **Configuración de venta e impresión**, si corresponde, configure **Almacén**
   (de esa sucursal; o **Sin almacén (usar el del usuario)**), **Serie de facturación** (serie
   `SALE_INVOICE` activa; o **Serie automática (motor)**) y **Formato de impresión** (**Por
   defecto (rollo)**, **Rollo**, **Carta** o **Media carta**). Son opcionales; el formulario
   muestra un **banner** con la regla de precedencia y la ayuda de cada campo.
4. En la sección **Impresión y cajón**, si va a usar impresora térmica ESC/POS o cajón, configure
   **Transporte de impresión** (**Agente local (ESC/POS)**), **Impresora (nombre en el sistema)**,
   **Impresora del cajón (opcional)**, **URL del agente local**, **Ancho del rollo** (**80 mm** o
   **58 mm**), **Copias** (1..3), **La terminal tiene cajón** y **Abrir el cajón en cada cobro**.
   Son opcionales (por defecto, **Navegador / PDF (driver del sistema)**, 80 mm, 1 copia y sin
   cajón). Guarde y, ya en edición, use **«Probar impresión»** (§5.13 y la
   [guía del agente de impresión](../guides/guia-agente-impresion-pos.md)).
5. Guarde (**Crear terminal**). El creador queda asignado al terminal.
6. Para habilitar a otros cajeros, abra su ficha en **Datos Maestros → Usuarios** y marque el
   terminal en **TERMINALES POS ASIGNADAS** (y, si corresponde, **Terminal POS por defecto**).
7. Si el terminal es para un turno, abra caja con ese terminal (ver §3).

**Editar, desactivar o eliminar**

- Desde la lista, **Ver** abre la ficha en modo lectura; **Editar** habilita los cambios.
- Puede cambiar **Nombre**, **Sucursal**, **Estado**, **Almacén**, **Serie de facturación**,
  **Formato de impresión** y toda la sección **Impresión y cajón** (transporte, impresora,
  impresora del cajón, URL del agente, ancho del rollo, copias, cajón y apertura en cada cobro).
  Dejar un campo vacío (en la API, `null`) lo **limpia** y vuelve a la precedencia anterior. Si
  cambia la **Sucursal**, el almacén y la serie configurados deben pertenecer a la nueva sucursal;
  si no, el sistema rechaza el cambio con un error que nombra el campo y la sucursal. En edición
  está disponible **«Probar impresión»** con la configuración guardada del terminal.
- **Usuarios asignados:** la edición del terminal puede seguir enviando `userIds` (reemplaza las
  asignaciones); la forma habitual de asignar cajeros es la ficha del usuario (§1.2).
- **Eliminar**: si el terminal tiene sesiones, el sistema lo **inactiva** en lugar de borrarlo
  (conserva la trazabilidad); si no tiene sesiones, lo elimina.
- El plan contratado puede limitar la cantidad de terminales activas; si el alta se rechaza por
  ese motivo, desactive una o consulte con el administrador.

**La lista muestra la configuración efectiva:** columnas **Código**, **Nombre**, **Sucursal**,
**Almacén** (nombre, o **«Del usuario»** si el terminal no lo fija), **Serie** (código/nombre, o
**«Automática»** si no la fija), **Formato** (**«Rollo»**, **«Carta»** o **«Media carta»**, con
**«Rollo (por defecto)»** cuando el terminal no fija formato), **Transporte** (**«Navegador /
PDF»** o **«Agente local»**), **Estado** y acciones. Así se ve de un vistazo con qué almacén,
serie, formato y transporte opera cada caja; la sección **Impresión y cajón** se edita en la
ficha.

**Errores típicos del terminal**

| Síntoma | Causa | Qué hacer |
|---|---|---|
| «No tiene una terminal POS asignada» al entrar al POS | El usuario no tiene ninguna terminal asignada. | Asigne una terminal en la ficha del usuario (**TERMINALES POS ASIGNADAS**). |
| Al abrir caja: «No tiene permiso para usar esta terminal POS» | El usuario no está asignado a esa terminal. | Asigne el usuario a la terminal; si es administrador, recuerde que abrir caja también exige asignación. |
| «Ya existe un terminal con el código "…"» | Código repetido en la empresa. | Use otro código. |
| El terminal no aparece para vender | Está **Inactivo** o no está asignado al usuario. | Actívelo y asígnelo. |
| Al guardar un **Almacén**: «El almacén "<código> (<nombre>)" pertenece a la sucursal <sucursal del almacén>; el terminal es de la sucursal <sucursal del terminal>. Seleccione un almacén de la sucursal del terminal.» | El almacén elegido es de otra sucursal. | Elija un almacén de la **sucursal del terminal** o deje **Sin almacén (usar el del usuario)**. |
| Al guardar un **Almacén**: «El almacén "<código> (<nombre>)" está inactivo: no se puede configurar como almacén del terminal.» / «… no tiene sucursal asignada …» / «El almacén (ID <id>) no existe en este tenant.» | El almacén está inactivo, sin sucursal o no existe. | Elija un almacén **activo** con sucursal; recargue la pantalla si el maestro cambió. |
| Al guardar una **Serie**: «La serie "<código>" pertenece a la sucursal <sucursal de la serie>; el terminal es de la sucursal <sucursal del terminal>. Use una serie global o de la sucursal del terminal.» | La serie es de otra sucursal. | Use una serie **global** o de la sucursal del terminal, o deje **Serie automática (motor)**. |
| Al guardar una **Serie**: «La serie "<código>" está inactiva: no se puede configurar en el terminal.» / «… no es de facturación (tipo <tipo>) …» / «La serie de facturación (ID <id>) no existe en este tenant.» | La serie está inactiva, no es `SALE_INVOICE` o no existe. | Elija una serie `SALE_INVOICE` **activa** de la sucursal o global; o deje **Serie automática (motor)**. |
| Al cambiar la **Sucursal** de un terminal con almacén/serie de la sucursal anterior | El almacén o la serie configurados no pertenecen a la nueva sucursal. | La pantalla **limpia** el almacén/serie incompatibles al cambiar la sucursal; vuelva a elegirlos o déjelos vacíos. El servidor rechaza el cambio con los mismos mensajes si la configuración persiste. |
| «La sucursal (ID <id>) no existe en este tenant.» al guardar el terminal | La sucursal indicada no existe en la empresa. | Seleccione una sucursal válida (la lista solo ofrece las de la empresa). |
| «El terminal debe tener una sucursal para configurar un almacén.» / «El terminal no tiene sucursal: la serie "<código>" pertenece a la sucursal <sucursal>; asigne una sucursal al terminal o use una serie global.» | El terminal no tiene sucursal (dato legado) y se intentó configurar almacén o una serie de sucursal. | Asigne una **Sucursal** al terminal o use una serie global; guarde y repita la configuración. |
| Al editar un terminal cuyo **almacén** guardado quedó inactivo o cambió de sucursal: «El almacén guardado ya no está activo o no es de la sucursal del terminal: elige otro o «Sin almacén (usar el del usuario)».» | El almacén configurado ya no es válido para la sucursal del terminal (se inactivó o cambió de sucursal); el formulario **bloquea el guardado**. | Elija un almacén activo de la sucursal o **Sin almacén (usar el del usuario)** y guarde. |
| Al editar un terminal cuya **serie** guardada quedó inactiva o cambió de sucursal: «La serie guardada ya no está activa o no es de la sucursal del terminal: elige otra o «Serie automática (motor)».» | La serie configurada ya no es válida para la sucursal del terminal; el formulario **bloquea el guardado**. | Elija una serie `SALE_INVOICE` activa (global o de la sucursal) o **Serie automática (motor)** y guarde. |
| Al guardar la terminal: «El transporte de impresión debe ser "BROWSER" o "AGENT".» / «El formato de impresión debe ser "ROLLO", "CARTA" o "MEDIA_CARTA".» / «El ancho de papel debe ser 58 u 80 mm.» / «Las copias deben ser un entero entre 1 y 3.» / «El nombre de la impresora no puede superar los 100 caracteres.» / «La URL del agente de impresión debe ser http(s) válida.» / «La URL del agente de impresión no puede superar los 200 caracteres.» | Un dato de **Impresión y cajón** es inválido (transporte, formato, ancho, copias, largo del nombre o URL del agente). | Corrija el campo que nombra el mensaje; el **400** del backend se muestra tal cual. La **URL** vacía se guarda como `null` (efectivo `http://127.0.0.1:17890`); impresora vacía = predeterminada. |
| 400 de validación de la API de impresión/cajón: «El terminal (terminalId) debe ser un entero positivo.» / «El tipo de trabajo de impresión debe ser "ticket", "corte-x", "cierre-z" o "test".» / «El formato de impresión debe ser "rollo", "carta" o "media-carta".» / «La factura (invoiceId) debe ser un entero positivo.» / «La sesión (sessionId) debe ser un entero positivo.» / «El origen de la apertura de cajón debe ser "manual" o "sale".» | La petición por API trae un tipo o valor fuera de forma (kind, format, terminalId, invoiceId, sessionId o source). | Use el flujo del POS; si prueba por API, envíe los tipos y valores admitidos. El backend responde **400** `VALIDATION_ERROR` con el literal del campo |
| **«Probar impresión»** responde «No se pudo imprimir en la impresora: se abrió el PDF para imprimir.» | El agente no está corriendo, la URL/puerto no coincide, el origen no está permitido o la impresora falló; el formulario abrió el **PDF de prueba** (fallback) | Verifique el agente (`/health`, `/printers`), `printAgentUrl`, el origen CORS y el nombre de la impresora; el detalle está en la [guía del agente](../guides/guia-agente-impresion-pos.md) §12 |
| No se ve el botón **«Probar impresión»** | Solo se muestra en **edición** de la terminal | Abra **Editar** en la terminal; guarde la configuración y pulse **«Probar impresión»** |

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

El **Reembolso de abono** (`REFUND`) es el quinto tipo de movimiento, pero **no se registra a
mano**: lo crea el sistema al confirmar **Devolver abono** con destino **Efectivo** y caja
abierta (§5.5). **Baja el esperado** de la sesión abierta, se lista como cualquier movimiento
(con la referencia y el motivo que el sistema arma) y **no se anula desde caja** (§4.7), porque
el saldo a favor ya se devolvió al cliente. Su asiento es el del reembolso del abono: el
movimiento **no genera un segundo asiento** (§4.8).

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
| **Reembolso de abono** (`REFUND`) | **− importe** | Sale efectivo del cajón para devolver al cliente un **abono/saldo a favor** (por ejemplo, el generado por una NC parcial). **No** se elige en el formulario: lo crea **Devolver abono** con destino **Efectivo** y caja abierta (§5.5). | No se registra a mano; nace con el reembolso, que confirma quien tiene `incoming-payments:create`. **No se anula desde caja.** |

> **El tipo `REFUND` no aparece en el selector «Tipo» del modal de movimiento.** El formulario
> registra **Ingreso**, **Egreso**, **Retiro** o **Entrega de turno**. Si necesita devolver un
> abono en efectivo, use **Devolver abono**; el movimiento resultante se ve en la lista, en el
> Corte X, en el Cierre Z y en el Reporte de caja. Con destino **Transferencia** no hay
> movimiento de caja ni efecto en el arqueo. Si se intenta registrar un `REFUND` como movimiento
> manual por API, el backend responde **400 «Los reembolsos de abono no se registran como
> movimiento manual de caja: se generan al devolver el abono desde el POS»**.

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
| **Cuenta de Caja (mapeo INCOMING_PAYMENT / CASH)** | **No se elige**: la resuelve el backend | Cuenta contable de la **Caja** que usa el asiento y que publica `GET /pos/config` (`cashAccount`); sale del mapeo **`INCOMING_PAYMENT / CASH`** de **Configuración → Mapeos contables**. El modal la muestra como texto informativo: **«Cuenta de Caja (mapeo INCOMING_PAYMENT / CASH): `<código>` — `<nombre>`»**. **No** se elige en el selector de contrapartida. Con contabilidad inactiva no se usa y el modal indica «Contabilidad inactiva: la cuenta de Caja no se usa.». |
| **Cuenta de contrapartida** | **Obligatoria si la contabilidad está activa**; opcional si no lo está | Cuenta contable del plan contra la que se contabiliza el movimiento: es la **otra** pata del asiento (la **Caja** no se elige acá; la pone el mapeo `INCOMING_PAYMENT / CASH`). El selector requiere `accounts:view`, que el rol `CAJERO` incluye. Con contabilidad inactiva no se exige y no se genera asiento. |
| **Referencia** | No | N° de recibo, depósito, voucher o documento que respalda la operación. |
| **Observaciones** | No | Detalle adicional (por ejemplo, quién recibe una entrega de turno, o el detalle de un gasto). |
| **Autorización de supervisor** | **Obligatoria en Retiro y Entrega de turno** | Bloque **Autorización de supervisor** con **Usuario del supervisor** y **Contraseña**; el formulario no envía el alta sin ese supervisor. Para Ingreso/Egreso la pantalla no la pide (el backend también acepta credenciales de supervisor y las registra como **autorizador**). |

- **Cuenta de Caja y mapeo faltante:** si la contabilidad está **activa**, el modal muestra la **Cuenta de Caja** resuelta; la ayuda de **Cuenta de contrapartida** aclara que la Caja no se elige ahí («Cuenta contable contra la que se registra este movimiento (contrapartida). La cuenta de Caja no se elige acá: sale del mapeo INCOMING_PAYMENT / CASH de Configuración → Mapeos contables.»). Si el mapeo no existe, está **inactivo** o la cuenta no sirve, el backend publica `cashAccount: null` y el modal muestra el aviso **«Falta el mapeo de Caja (INCOMING_PAYMENT / CASH) en Configuración → Mapeos contables; el movimiento no se podrá registrar.»** (el aviso no bloquea el envío: el backend devuelve el error real y el movimiento no se registra). El aviso solo aplica con contabilidad activa; inactiva, no hay asiento que armar (§4.8).
- Con el arqueo visible (modo normal o usuario supervisor), el modal muestra **Esperado actual**,
  **Efecto del movimiento** y **Esperado resultante** antes de guardar. Con **arqueo ciego**
  activo y usuario sin `pos:supervisor`, muestra el aviso «Arqueo ciego: el esperado se publica
  al cerrar la caja» y no muestra el esperado ni el efecto. En ambos casos el servidor recalcula
  y persiste el arqueo: la pantalla no es la fuente de verdad.
- Si la contabilidad está activa y falta la cuenta de contrapartida (o el mapeo de Caja, o falla
  el asiento), **el movimiento no se registra**; el error se muestra en el modal (§4.8).

**Campos del movimiento que crea «Devolver abono».** El sistema arma el `REFUND` sin pasar por
el formulario: **Tipo** «Reembolso de abono»; **Importe** = lo reembolsado; **Motivo**
`Reembolso de abono <código del abono>`; **Referencia** = código del abono; **Cuenta de
contrapartida** vacía (no la elige el cajero: el asiento es el del reembolso); **Usuario** = quien
confirma el reembolso; **Autorizador** vacío (no hay autorización de caja: lo autoriza la
devolución del saldo). El movimiento queda **Posteado** y ligado al asiento del reembolso si la
contabilidad está activa.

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
- El **Reembolso de abono** (`REFUND`) no lo registra el cajero desde el modal: nace de
  **Devolver abono** con caja abierta y destino Efectivo. Por eso **no** tiene «Anular
  movimiento» en el detalle ni acepta anulación por API (§4.7).

### 4.4 Cómo registrar un movimiento

**Desde el POS (caja abierta)**

1. Con **Caja abierta**, pulse **Movimiento de caja** en la pantalla del POS.
2. Elija el **Tipo** (Ingreso, Egreso, Retiro o Entrega de turno).
3. Escriba el **Importe** y el **Motivo**.
4. Si la contabilidad está activa, revise la **Cuenta de Caja (mapeo INCOMING_PAYMENT / CASH)** que
   muestra el modal y elija la **Cuenta de contrapartida** (la Caja no se elige ahí); complete
   **Referencia** y **Observaciones** si aplica. Si el modal avisa que falta el mapeo de Caja, no
   se podrá registrar: pida que lo configuren en **Configuración → Mapeos contables**.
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
           + propina en efectivo (cashTips)
           + ingresos − egresos − retiros − entregas − reembolsos
```

- Solo suman los movimientos **posteados** (`POSTED`); los **anulados** (`REVERSED`) no suman.
- Los **reembolsos de abono** (`REFUND`) **restan** del esperado y no se anulan desde caja: si
  se registró mal un reembolso, avise al supervisor; no hay «Anular movimiento» para él.
- El **efectivo imputado a las ventas** son las líneas de cobro en efectivo de cobros posteados
  aplicados a las ventas activas del turno; **no** incluye tarjeta, transferencia, **QR**, abono
  del cliente ni **crédito (fiado)**. El vuelto no se suma. La **propina en efectivo** (2.3) se
  suma **aparte**, como `cashTips`; la propina cobrada por tarjeta, transferencia o **QR** no toca
  el cajón.
- El **desglose por método de pago** sigue siendo el de los cobros de las ventas (efectivo,
  tarjeta, transferencia y **QR**; el abono del cliente no crea un cobro nuevo y el **crédito
  (fiado)** no es un cobro: ninguno aparece como método), **más la propina en el método de su
  forma de pago**. Los movimientos de caja se muestran
  **aparte**, con su total por tipo y su **neto** (`ingresos − egresos − retiros − entregas −
  reembolsos`).

**Ejemplo**

- Saldo inicial: **Bs 1.000,00**.
- Ventas del turno: **Bs 2.000,00**, cobradas **Bs 1.200,00** en efectivo y **Bs 800,00** con
  tarjeta.
- Movimientos registrados: **Ingreso** Bs 200,00; **Egreso** Bs 50,00; **Retiro** Bs 300,00;
  **Entrega de turno** Bs 100,00; **Reembolso de abono** Bs 80,00 (neto = 200 − 50 − 300 − 100 −
  80 = **−Bs 330,00**).
- **Esperado** = 1.000,00 + 1.200,00 + 200,00 − 50,00 − 300,00 − 100,00 − 80,00 = **Bs 1.870,00**.
- **Ventas totales** = Bs 2.000,00 (no cambian por los movimientos).
- Si se **anula** el Egreso de Bs 50,00 (por error), deja de sumar:
  esperado = 1.000,00 + 1.200,00 + 200,00 − 300,00 − 100,00 − 80,00 = **Bs 1.920,00**.
- Si contó **Bs 1.860,00**: **diferencia** = 1.860,00 − 1.870,00 = **−Bs 10,00** (faltante).
- **Desglose por método** (ventas): efectivo Bs 1.200,00; tarjeta Bs 800,00. **Movimientos:**
  ingreso Bs 200,00; egreso Bs 50,00; retiro Bs 300,00; entrega Bs 100,00; reembolso de abono
  Bs 80,00; neto −Bs 330,00.

> El **listado** de sesiones abiertas muestra «—» en esperado y diferencia (no hay arqueo
> cerrado); el **detalle** de la abierta, el **Corte X**, el **modal de cierre** y el **Z**
> publican el mismo esperado con los movimientos. En **arqueo ciego**, el cajero no ve el
> esperado ni el desglose antes de cerrar (§9).

### 4.6 Lista y estados

El detalle de la sesión lista los movimientos con **tipo, importe, motivo, cuenta de
contrapartida, usuario que registra, autorizador (si lo hubo), referencia, estado** y la traza de
anulación cuando corresponde. El **tipo** puede ser **Ingreso**, **Egreso**, **Retiro**,
**Entrega de turno** o **Reembolso de abono** (`REFUND`, el que crea **Devolver abono** en
efectivo).

| Estado | Significado |
|---|---|
| **Posteado** (`POSTED`) | Movimiento vigente: suma o resta en el esperado. |
| **Anulado** (`REVERSED`) | Movimiento anulado con motivo y supervisor: **no** suma en el esperado, conserva su traza (quién, cuándo, motivo) y **queda en la lista**. |

Un movimiento **no se edita ni se borra**: si se registró mal, se anula y, si hace falta, se
registra uno nuevo correcto. Los movimientos anulados se muestran con estado **Anulado**. La
excepción es el **Reembolso de abono** (`REFUND`): **no se anula desde caja** (nace Posteado y
así queda; el saldo a favor ya se devolvió al cliente).

En el detalle, la fila del `REFUND` muestra **«No se anula desde caja»** en la columna de
acciones (no hay botón **Anular movimiento**) y, cuando la sesión tiene algún reembolso, se ve la
nota: «El reembolso de abono en efectivo lo registra el POS al devolver un abono con caja
abierta: baja el efectivo esperado y no se anula desde caja.».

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

- **No se anula un Reembolso de abono (`REFUND`).** La fila no ofrece **Anular movimiento** y la
  API rechaza la anulación con **400 «Los reembolsos de abono no se anulan desde caja: el saldo
  a favor ya se devolvió al cliente.»**. Su importe sigue restando en el esperado. Si cree que
  el reembolso fue un error, avise al supervisor: no se corrige con «Anular movimiento».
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
  cobrado en el POS). **El modal muestra la cuenta de Caja resuelta** (`GET /pos/config.cashAccount`);
  el cajero no la elige: el selector del modal es para la **contrapartida**. El asiento se registra
  con `sourceDocumentType = POS_CASH_MOVEMENT` y `sourceDocumentId = movement.id`.
- **Una sola cuenta de Caja por empresa.** El mapeo `INCOMING_PAYMENT / CASH` no distingue
  terminal ni caja física: todos los movimientos y cobros en efectivo de la empresa usan esa
  cuenta. El POS no tiene un plan de cuentas propio ni cuentas por terminal; el detalle por
  caja/sesión vive en el arqueo y en el reporte de caja, no en el plan de cuentas.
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

> **Reembolso de abono: un solo asiento.** El asiento es el del **reembolso del abono**
> (motor de `incoming-payments`, `sourceDocumentType = ADVANCE_REFUND`), que ya existe cuando el
> reembolso se hace desde el POS o desde Tesorería. El movimiento de caja `REFUND` **no genera un
> segundo asiento**: solo **enlaza** el existente (`journalEntryId`). Si la contabilidad está
> **inactiva**, el movimiento se registra igual y **afecta el arqueo**, con `journalEntryId`
> vacío. Con destino **Transferencia** no hay movimiento de caja ni efecto en el arqueo (el
> asiento del reembolso va contra Banco).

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
- **Devolver abono en efectivo:** exige **caja abierta**; el reembolso se registra como
  **Reembolso de abono** (`REFUND`) en la sesión abierta y **baja el esperado**. No se crea
  desde el formulario de movimiento ni se anula desde caja. Con **Transferencia** no hay
  movimiento de caja ni efecto en el arqueo. Sin caja abierta, el POS no permite devolver
  efectivo (sí transferencia); desde **Tesorería → Pagos Recibidos** el reembolso no cambia su
  comportamiento (sin sesión POS, sin movimiento de caja).
- **Reembolso en tarjeta:** no está implementado; desde **Devolver abono** los destinos son
  **Efectivo** y **Transferencia**.
- La anulación de un movimiento solo procede con la sesión **abierta**; cerrada la sesión, el
  arqueo está congelado.

---

## 5. Vender

El recorrido es: **cliente → artículos → carrito → tipo de factura y pagos → completar → imprimir**.

> **Cuentas contables del POS: el POS no tiene cuentas propias.** Vende con la **Sale Invoice**
> normal (§5.4) y sus cuentas son las de siempre: **Caja** = mapeo
> **`INCOMING_PAYMENT / CASH`** (efectivo cobrado, movimientos de caja, reembolso de abono en
> efectivo); **Banco** = mapeo **`INCOMING_PAYMENT / BANK`** (transferencia y **QR**); **CxC** =
> cuenta del **socio** (o el mapeo `ACCOUNTS_RECEIVABLE` como respaldo) para la venta a crédito
> (factura **Abierta**, §5.6); e **ingreso**, **IVA débito** y **devolución/descuento** = las
> cuentas del **artículo** (`SALES_REVENUE`, `SALES_CREDIT`, `SALES_RETURN`) y del **indicador de
> impuesto** (`TAX_OUTPUT`). La **terminal** no define cuentas (solo almacén, serie y formato, §2)
> y el POS **no tiene un plan de cuentas propio** ni por caja física: la Caja es **una sola por
> empresa**. Detalle y dónde se configura cada una:
> [guía de parametrización de cuentas](../guides/guia-parametrizacion-cuentas.md) §3.

**Almacén, serie y formato del terminal.** Antes de vender, el POS resuelve la configuración de
la terminal siguiendo la precedencia de §2:

- **Almacén:** si el terminal tiene **almacén** configurado, el POS lo usa y lo **bloquea** (no
  hay selector de almacén en el POS; el payload usa el de la terminal y el backend rechaza la
  venta con otro almacén). En la cabecera/nota del POS se muestra **«Almacén de la terminal:
  <nombre>»** (solo lectura). Si el terminal no define almacén, se usa el **almacén del usuario**
  y se muestra su nombre.
- **Serie de facturación:** si el terminal tiene **serie** configurada, las facturas de venta
  (FVE/FRV) se numeran con ella; si no, con la que resuelve el motor de series. La **venta
  menor** (Art. 16) conserva su numeración **`POS-`** y no consume la serie del terminal.
- **Formato de impresión:** el **ticket** (tras completar la venta y en **Ver/Imprimir** de
  Facturas/Reserva) y los PDF de **Corte X / Cierre Z** (incluida la reimpresión) salen en el
  formato del terminal (**Rollo**, **Carta** o **Media carta**) o, si no tiene formato
  configurado, en **rollo**; con **transporte `AGENT`** y rollo, el ticket/X/Z se imprimen por el
  **agente local** (§5.13).

El POS recalcula el almacén de la terminal al cambiar de terminal. Si ve un almacén distinto al de
su ficha, es el configurado en la terminal; si no corresponde, pida que lo corrijan en
**Terminales POS** (el servidor vuelve a validar la pertenencia a la sucursal al vender).

**Validaciones en la venta (las hace el backend, no solo la pantalla):**
- Si la terminal tiene **almacén** configurado y la venta intenta usar otro:
  «La terminal POS tiene configurado el almacén "<código> (<nombre>)"; la venta debe usar ese
  almacén.». Si una **línea** trae otro almacén: «La línea <n> pide el almacén (ID <id>); la
  terminal POS tiene configurado el almacén "<código> (<nombre>)" y la venta debe usar ese
  almacén.».
- Si la terminal **no** tiene almacén configurado, se mantiene el comportamiento anterior: el
  almacén del usuario/seleccionado es obligatorio (si falta: «La venta POS requiere un almacén
  (warehouseId)») y la línea puede sobrescribirlo.
- **Serie:** si la terminal tiene serie y **no** es venta menor, se pide al motor de series la
  serie configurada; el motor valida tenant, tipo, vigencia, fechas y sucursal (si falla,
  responde su 400 y la venta no se registra). La **venta menor** no usa la serie del terminal:
  conserva `POS-`. Sin serie configurada, se usa el motor de series actual.
- **Sucursal:** el documento nace en la **sucursal de la terminal** (la de la sesión); el
  terminal manda sobre cualquier sucursal del payload.

### 5.1 Cliente y consumidor final

- Si en **Ajustes** está configurado el **cliente genérico (consumidor final)**, el POS lo
  preselecciona al abrir. Puede cambiarlo por otro cliente en cualquier momento.
- Si no hay cliente genérico configurado, el POS exige elegir un cliente antes de cobrar.
- El cliente debe estar **activo** y ser **cliente**; un cliente bloqueado o fuera de vigencia no
  puede operar.
- **Crédito (fiado):** solo para un **cliente identificado y activo**. El **consumidor final**
  (cliente genérico) **no accede a crédito**: el botón **Crédito (fiado)** no se ofrece y el
  backend rechaza la venta a crédito sin un cliente identificado. Un cliente inactivo, bloqueado o
  fuera de vigencia tampoco accede: el POS lo avisa y el backend lo rechaza. El cupo del cliente
  se define en su ficha (**Límite de crédito**); si no tiene cupo o la política del tenant está
  `off`, el POS lo advierte y **no inventa un cupo** (§5.6).
- **Cuenta de CxC del crédito:** el saldo del fiado queda en la **cuenta por cobrar del socio**
  (`receivableAccountId`); si el socio no la tiene, se usa el mapeo **`ACCOUNTS_RECEIVABLE`** de
  **Configuración → Mapeos contables**. El POS **no tiene una CxC propia** ni un plan de cuentas
  paralelo: es la misma Cuentas por Cobrar del resto del ERP (§5, nota de cuentas del POS).
- Para ventas a un cliente que no existe: use **«+ Nuevo cliente»** en el POS (alta rápida, abajo).
  El POS crea el socio mínimo en el maestro y lo deja **seleccionado** en la venta; el resto de la
  ficha (cupo, cuentas, tipo, condiciones) se edita en **Datos Maestros → Partners** (cap. 04).
- El **consumidor final** se configura en `Administración → Configuración → Parametrización`,
  sección **POS — Ventas menores (Bolivia)**, en **Cliente genérico (consumidor final)**, junto al
  interruptor **Consolidar ventas menores** (ver §11). Ese mismo cliente es el que usa el régimen
  de ventas menores.

#### Alta rápida de cliente: «+ Nuevo cliente»

Si el cliente no existe, no hace falta salir del POS:

1. Pulse **«+ Nuevo cliente»**, junto al selector de cliente (barra de búsqueda del POS, pestaña
   **Productos**). El botón se ofrece a quien puede vender en el POS (`pos:create`); el `CAJERO`
   lo tiene y **no** necesita `partners:create`.
2. En el modal **«Nuevo cliente»** complete:
   - **Nombre / Razón social** (obligatorio; 2 a 200 caracteres).
   - **NIT / Documento** (obligatorio; hasta 30 caracteres en pantalla y en el backend).
   - **Teléfono** (opcional; hasta 30 caracteres).
   - **Email** (opcional; formato de correo válido, hasta 120 caracteres).
   Solo se capturan esos cuatro datos: **no** se cargan cupo, cuentas, tipo de socio ni condiciones
   de pago. El modal lo explica: «Se crea en el maestro de socios con sus cuentas por defecto;
   desde el POS solo se capturan estos datos y no se edita el maestro.»
3. Pulse **Crear cliente**. El POS llama a `POST /pos/customers` con el **tenant del usuario de la
   sesión** (nunca el del cuerpo) y el socio se crea en el **maestro de socios**: tipo **cliente**,
   cuentas **CxC/anticipo por defecto**, condición de pago **Contado** e indicador de impuesto por
   defecto, con las validaciones y el correlativo del maestro. Es un socio normal para el resto del
   ERP.
4. Al guardar, el modal se cierra, el cliente nuevo queda **seleccionado** en la venta (se
   recargan sus abonos y su cupo, si aplica) y verá el aviso **«Cliente <nombre> creado y
   seleccionado»**. El carrito **no se pierde** (los artículos se conservan); al cambiar de
   cliente se recalculan los precios y se invalidan las excepciones y los precios manuales, como
   en cualquier cambio de cliente (§5.3).
5. Si ya existe un cliente con ese NIT/documento, el POS **no lo crea** y el modal muestra
   `Ya existe un cliente con el documento/NIT <nit>: <code> — <name>` (respuesta **409**); el
   modal **no se cierra** y el carrito se conserva. Busque y seleccione al cliente existente o
   corrija el documento.

**Validaciones y errores del alta rápida.** En pantalla: «El nombre o razón social es obligatorio
(mínimo 2 caracteres).», «El nombre o razón social no puede superar 200 caracteres.», «El NIT /
documento es obligatorio.», «El NIT / documento no puede superar 30 caracteres.», «El teléfono no
puede superar 30 caracteres.» y «El email no tiene un formato válido.». Del backend: `El nombre
del cliente es obligatorio y debe tener entre 2 y 200 caracteres.`, `El documento/NIT del cliente
es obligatorio`, `El documento/NIT del cliente no puede superar los 30 caracteres.`, `El teléfono
del cliente no puede superar los 30 caracteres.`, `El correo electrónico del cliente no es
válido.` y `El correo electrónico del cliente no puede superar los 120 caracteres.`. Un campo de
más en el cuerpo (por ejemplo `creditLimit` o `type`) se rechaza por la lista blanca del
`ValidationPipe` (400): **solo viajan los cuatro campos**.

**Lo que el alta rápida NO hace:** no edita la ficha del socio, no carga cupo, cuentas, condiciones
ni tipo, no concede `partners:create` al cajero y no crea un «cliente POS» paralelo: el socio nace
en el maestro y se edita en **Datos Maestros → Partners** (cap. 04). Deja `AuditLog`
`CREATE`/`Partner` (la fila de auditoría se escribe fuera de la transacción del socio: límite
declarado).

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
   - **Aparcar** el carrito (con su cliente y líneas) para retomarlo después, o **descartar** una
     venta en espera (§5.10);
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

> **Cuentas que definen los artículos del carrito.** El ingreso (`SALES_REVENUE`), el IVA débito
> (`TAX_OUTPUT`) y la devolución/descuento (`SALES_CREDIT`, `SALES_RETURN`) de la venta POS salen
> de las cuentas del **artículo** (en el nivel de su «Fijar Cuenta de Mayor según») y del
> **indicador de impuesto**; la Caja y el Banco, de los mapeos `INCOMING_PAYMENT / CASH` y
> `INCOMING_PAYMENT / BANK`; la CxC, del socio. El POS **no tiene cuentas propias**: no se
> parametrizan en el carrito ni en Ajustes POS ([guía de parametrización de cuentas](../guides/guia-parametrizacion-cuentas.md) §3).

### 5.3 Descuento de línea y precio manual

El **descuento automático** lo resuelve el motor de precios (grupos, acuerdos, listas y ofertas) y
se prellena en la línea cuando corresponde; **no** se toca en este incremento. El cajero puede
capturar un **descuento manual** (`%` o monto) y, con autorización de supervisor, fijar un **precio
manual**. Los dos tienen reglas de autorización y traza en auditoría.

#### Descuento manual: tope y autorización

- **Dónde se captura:** en el modal del artículo, campo **Descuento** (`%` o **Monto**); el
  descuento automático del motor se prellena cuando corresponde. El POS distingue el **automático**
  (lo puso el motor de precios) del **manual** (lo teclea el cajero): el automático **no cuenta**
  contra el tope, no muestra aviso de tope y el POS **no** lo envía como manual (`discountPct` /
  `discountAmt` / `discountTotal`); el backend resuelve el automático.
- **Tope:** ajuste **Tope de descuento manual por cajero (%)** (`posLineDiscountMaxPct`, `0..100`,
  **0 por defecto**; §5.8). El POS lo lee de `GET /pos/config` (`lineDiscountMaxPct`). El modal del
  producto y el carrito muestran **«Tope de descuento manual: X%»**; el tope es **por empresa
  (tenant)**, no por cajero individual (límite declarado).
- **Dentro del tope:** el descuento manual se aplica sin autorización.
- **Sobre el tope:** el modal del producto avisa **«Requiere autorización de supervisor»**; la
  línea del carrito lleva el mismo aviso y, junto a los totales, el carrito muestra **«Hay
  descuentos manuales por encima del tope configurado (X%): requieren autorización de un
  supervisor con pos:supervisor + discounts:authorize.»**. En el checkout se activa el bloque
  **«Autorización de excepción»** con el mismo aviso, el campo **«Motivo del descuento
  (opcional)»**, **Usuario del supervisor** y **Contraseña**; se confirma con **«Autorizar
  excepción (supervisor)»** y, al
  lograrlo, aparece **«Excepción autorizada por <usuario>.»**. **Completar Venta** queda
  **deshabilitado** hasta autorizar (o hasta que no haya descuento sobre el tope).
- **Quién autoriza:** un supervisor con **`pos:supervisor`** **y** **`discounts:authorize`** (o un
  administrador `*:*`); el **motivo es opcional**. El backend revalida credenciales y permiso al
  confirmar la venta; las credenciales del cajero responden **403** (el `CAJERO` no tiene
  `pos:supervisor` ni `discounts:authorize`). **Un vendedor que solo tenga `discounts:authorize`
  (sin `pos:supervisor`, por ejemplo un rol base `USER` con la matriz legacy marcada) tampoco
  autoriza**: recibe **403** y debe pedir credenciales de supervisor. Sin autorización, la venta
  **no se completa** (403). El aviso de la pantalla no sustituye la validación del servidor: si el
  backend rechaza la autorización, el popup muestra el error, el checkout sigue abierto y el
  carrito se conserva.
- **Cómo se mide:** el **% efectivo** del descuento manual de la línea: el `%` capturado o, si es
  por importe, `monto ÷ (precio base × cantidad) × 100`, acotado al bruto; se compara con el tope
  (la pantalla compara el importe en centavos con 1 centavo de tolerancia por redondeo; el backend
  recalcula el `%` efectivo y lo compara con el tope con tolerancia `1e-9`). Con tope **0**,
  cualquier descuento manual mayor que 0 exige supervisor. Si varias líneas lo exceden, el backend
  las traza todas y el rechazo reporta la de mayor `%`.
- **Mensajes del backend:** `El descuento manual de la línea <n> (<pct>%) supera el tope del cajero
  (<cap>%): requiere autorización de supervisor (pos:supervisor + discounts:authorize).` (la línea
  `n` es 1-based; es el rechazo cuando no hay supervisor o el vendedor no es supervisor con el
  permiso); si el supervisor existe pero no tiene el permiso: `El supervisor no tiene permiso para
  autorizar descuentos manuales sobre el tope (discounts:authorize).`; si las credenciales no son
  de un supervisor: `El usuario no tiene permisos de supervisor de caja`. Validaciones: `La línea
  <n>: el descuento porcentual (discountPct) debe estar entre 0 y 100.`, `La línea <n>: el
  descuento por monto no puede ser negativo.` y `La línea <n>: el descuento (Bs <monto>) supera el
  bruto de la línea (Bs <bruto>).`
- **Traza (auditoría):** la venta deja en `AuditLog` (evento `CREATE`, `entityType` factura o
  reserva) `changes.after.discountOverrides`: por línea, `lineNum`, `itemCode`, `descuentoPct`,
  `topePct`, `motivo` si vino y `autorizadoPor`; y un `changes.reason` con el resumen. La
  autorización **no cambia el asiento**: el descuento manual afecta base/IVA/total como cualquier
  descuento de línea.
- **Límites:** solo existe el descuento **manual de línea**; el POS **no** tiene un descuento
  manual de cabecera nuevo (el descuento de cabecera de los documentos del ERP no se captura en el
  POS); el automático no se toca y no cuenta contra el tope. Un POS viejo que envíe el descuento
  automático como si fuera manual lo cuenta como manual (límite declarado).

#### Precio manual autorizado: «Cambiar precio (supervisor)»

- **El precio está bloqueado para el cajero:** en el carrito la línea muestra el precio **solo
  lectura** (no hay campo de precio editable) y el modal del artículo avisa «Precio de lista del
  sistema (solo lectura).». Para fijar otro precio está el botón **«Cambiar precio (supervisor)»**
  en la línea.
- **Modal «Precio manual (supervisor)»:** muestra **«Precio original: Bs X»** (el precio **por
  unidad** que habría aplicado el motor antes del cambio: en una línea con descuento automático, el
  precio base por unidad menos ese descuento; en una con descuento manual, el precio base, porque
  el descuento manual corre aparte) y, si la línea ya tiene precio manual, **«Precio autorizado
  actual: Bs Y»**; pide
  **«Nuevo precio»** (número > 0), **«Motivo del precio manual»** (obligatorio) y, si el usuario
  que captura no puede autorizar por sí mismo (`pos:supervisor` **+** `sales:price-override`; el
  admin `*:*` pasa), **Usuario del supervisor** y **Contraseña** (con ambos permisos solo se pide
  el motivo). Se confirma con **«Aplicar precio»**.
  Validaciones en pantalla: «El nuevo precio debe ser mayor que 0.», «El motivo del precio manual
  es obligatorio.» e «Ingresa usuario y contraseña del supervisor.».
- **Quién autoriza:** un **autorizador supervisor**: **`pos:supervisor`** **y**
  **`sales:price-override`** (o un administrador `*:*`), sea con sus credenciales o siendo el
  propio usuario que opera el POS (por ejemplo un supervisor que vende, que solo escribe el
  motivo). **Un vendedor con `sales:price-override` pero sin `pos:supervisor` no autoriza**: el
  backend le responde **403** y debe pedir credenciales de supervisor. El motivo es
  **obligatorio**. El cajero no tiene `sales:price-override` y **no** puede fijar el precio ni por
  UI ni por API.
- **Reglas del backend:** sin `priceOverride` el `price` que envíe la pantalla **se ignora** y
  manda el motor de precios (un cajero no puede fijar un precio arbitrario por API). Con
  `priceOverride: true`, el motivo falta → **400** `La línea <n> pide un precio manual sin motivo:
  el cambio de precio exige motivo.`; el precio no es un número > 0 → **400** `La línea <n> pide
  un precio manual, pero el precio debe ser un número mayor a cero.`; el vendedor no tiene
  `pos:supervisor` + `sales:price-override` y no hay supervisor → **403** `La línea <n> pide un
  precio manual y su usuario no es supervisor (pos:supervisor + sales:price-override); requiere
  autorización de supervisor.`; el supervisor no tiene el permiso → **403** `El supervisor no
  tiene permiso para autorizar precios manuales (sales:price-override).`
- **Efecto:** el **precio autorizado** se aplica a la línea y a **subtotal, IVA, total y asiento de
  venta**; el **kardex/COGS** de una FVE directa se mueve por la cantidad y el **costo promedio**,
  como siempre (el precio de venta no cambia el costo). Si la línea lleva además un descuento
  manual, el descuento se calcula **sobre el precio autorizado**. Con `priceOverride`, el precio
  autorizado es el precio unitario final: el
  **descuento automático** de esa línea **deja de aplicarse** (el POS lo limpia al fijar el
  precio y no lo envía en el payload); un **descuento manual** capturado sí se calcula sobre el
  precio autorizado. El ticket/PDF muestra el **precio unitario autorizado**.
- **Traza visible y auditoría:** la línea queda con el badge **«Precio manual autorizado»** y la
  traza **«Precio autorizado: Bs X (original: Bs Y) · Motivo: …»**, que también se ve en el
  resumen del checkout; el **original** visible (por unidad) es el mismo precio que audita el
  backend como `precioOrigen`. En `AuditLog` (evento `CREATE` de la venta) queda
  `changes.after.priceOverrides`: por línea, `precioOrigen` (el precio resuelto por el motor),
  `precioAplicado` (el autorizado), `motivo` y `autorizadoPor`; y un `changes.reason` con el
  resumen. **No hay columnas nuevas** en la factura: la traza vive en `AuditLog`.
- **Límite:** el precio manual **no** se conserva entre ventas ni cambia el precio del artículo:
  aplica solo a la línea de esa venta. Volver a editar el precio exige de nuevo el motivo y, si
  su usuario no puede autorizarlo por sí mismo (`pos:supervisor` + `sales:price-override`),
  las credenciales del supervisor (el POS prellena las ya capturadas en la venta).

#### Un mismo supervisor para todas las excepciones de la venta

Una venta puede necesitar hasta **tres** excepciones: **crédito** (`credit:override`, con motivo
obligatorio), **descuento manual sobre el tope** (`discounts:authorize`, motivo opcional) y
**precio manual** (`sales:price-override`, motivo obligatorio). **Toda excepción exige un
autorizador supervisor**: **`pos:supervisor`** **+** el permiso específico de esa excepción (el
administrador `*:*` pasa). Un **vendedor con solo el permiso específico** (sin `pos:supervisor`,
por ejemplo un `USER` al que la matriz legacy le marcó `discounts:authorize`) **no autoriza**:
recibe **403** y debe pedir credenciales de supervisor. La regla vale igual si la venta trae
`supervisor` (se validan sus credenciales y se le exigen **ambos**) que si el vendedor intenta
autoautorizarse por API.

Un **mismo supervisor** con `pos:supervisor` puede autorizar las tres: el POS envía un único
`supervisor` con sus credenciales y el backend las valida **una vez**; si la venta necesita más de
una, exige **cada** permiso. Si al supervisor le falta uno, responde **403 nombrando el permiso**
(por ejemplo `discounts:authorize` o `sales:price-override`) y el checkout sigue abierto con el
carrito intacto. Si sus credenciales no son de un supervisor (sin `pos:supervisor`), responde
**403** «El usuario no tiene permisos de supervisor de caja».

La **autorización está atada al valor**: cambiar el descuento manual (o la cantidad/precio que
cambie el `%` de un descuento por monto) invalida la autorización de descuento; cambiar el monto a
crédito invalida la de crédito; cambiar de cliente invalida cupo, excepción de crédito,
autorización de descuento y los precios manuales de las líneas; volver a editar un precio manual
exige de nuevo el motivo y, si su usuario no tiene el permiso, las credenciales del supervisor
(el POS prellena las que ya se capturaron en la venta). Si el precio manual ya capturó
supervisor, el checkout reutiliza esas credenciales (prellena usuario y contraseña) para
autorizar crédito o descuento. Si el supervisor activo se pierde (por ejemplo al cambiar de
cliente), el checkout muestra el bloque **«Autorización de excepción»** con el aviso «El precio
manual requiere autorización de supervisor: ingresa de nuevo las credenciales del supervisor que
lo autorizó.» hasta que se vuelva a autorizar.

> **Nota técnica (API): solo un supervisor autoriza.** Si la venta **no** trae `supervisor`, el
> backend evalúa al **vendedor** con la misma regla: necesita **`pos:supervisor`** **y** el
> permiso específico (`credit:override`, `discounts:authorize` o `sales:price-override`; `*:*`
> pasa). Un vendedor con solo el permiso específico recibe **403** y debe pedir credenciales de
> supervisor. **El checkout del POS** pide credenciales de supervisor **siempre** para el
> **crédito** y el **descuento sobre el tope**; para el **precio manual** pide el motivo y las
> credenciales **salvo que el usuario pueda autorizar por sí mismo** (`pos:supervisor` **+**
> `sales:price-override`; p. ej. un administrador o un supervisor que opera el POS). La validez
> real la comprueba el backend al confirmar.

> **Contabilidad y arqueo.** El descuento manual y el precio autorizado cambian el **total** de la
> venta (y por tanto lo que se cobra); **no** agregan un asiento ni una cuenta: la venta sigue
> siendo una **Sale Invoice** normal por el total resultante (precio autorizado y descuento
> aplicados) y el IVA se calcula sobre la base neta; en la FVE directa el **kardex/COGS** sigue al
> **costo promedio** (la cantidad no cambia). La autorización no cambia el asiento: solo deja traza
> en `AuditLog`. Detalle en
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §14.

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

En **Métodos de Pago** puede agregar uno o varios medios. El checkout muestra siempre los totales
**Total**, **Pagado**, **A crédito** y **Restante**: **Pagado** es la suma de los medios que mueven
dinero (efectivo, tarjeta, transferencia, **QR** y abono del cliente), **A crédito** es la parte
que queda fiada y **Restante = Total − Pagado − A crédito**. El botón **Completar Venta** solo se
habilita cuando **Pagado + A crédito = Total**. El **Total** ya incluye los **descuentos de línea**
(automáticos o manuales) y los **precios manuales autorizados** de §5.3; el descuento manual sobre
el tope exige, además, la autorización del checkout.

> **La propina no es un medio de pago de la venta (2.3).** La propina se registra en el bloque
> **Propina** con su **forma de pago propia** (**Efectivo**, **Tarjeta**, **Transferencia** o
> **QR**) y se cobra **aparte** del total de la factura. Los pagos de la venta siguen cubriendo
> **exactamente el Total** (`Pagado + A crédito = Total`); la propina **no** se agrega a las
> filas de **Métodos de Pago**, no cambia **Total**, **Pagado**, **A crédito**, **Restante** ni el
> **Cambio**, y no crea un cobro (`IncomingPayment`) ni una aplicación. El cliente paga
> `Total + Propina`. Detalle en §5.12.

| Medio | Qué pide | Notas |
|---|---|---|
| **Efectivo** | **Monto** y **Recibido** | Si el cliente entrega más que el monto imputado, la diferencia se muestra como **Cambio** y se registra el vuelto; el monto imputado a la venta no cambia. |
| **Tarjeta** | **Monto** y **Referencia** (opcional) | La referencia es el número de voucher/operación; se guarda en el cobro. |
| **Transferencia** | **Monto** y **Referencia** (opcional) | La referencia es el número de transferencia/comprobante. |
| **QR** | **Monto** y **Referencia \*** (obligatoria) | N° de operación; el POS **registra** el pago y **no confirma la acreditación bancaria** (sin integración; conciliación manual). Solo se ofrece si **Permitir pago QR** está activo (§5.7). |
| **Abono del cliente** | **Monto** y **Abono con saldo** | Solo aparece si el cliente tiene anticipos con saldo. Consume el saldo del abono; no crea un cobro nuevo. |
| **Crédito (fiado)** | **Monto** o **Asignar restante a crédito** | **No es un cobro**: es la parte de la venta que queda en **CxC**. Solo para un **cliente identificado y activo** (no consumidor final) y si no hay ya una fila de crédito (§5.6). |

**Reglas de los pagos**

- **Pagado + A crédito = Total.** Si falta, la pantalla muestra «Faltan Bs X por cobrar o asignar a
  crédito.»; si se pasa, «El pago excede el total.». El botón **Completar Venta** no se habilita
  hasta que la igualdad se cumple.
- **Pago insuficiente:** agregue otro medio, suba el monto o asigne el restante a **Crédito
  (fiado)** (si el cliente puede; §5.6).
- **Pago excedido:** si escribe de más en **Monto**, el sistema rechaza la venta. Para el vuelto,
  escriba el importe que cubre la venta en **Monto** y lo que entregó el cliente en **Recibido**;
  la diferencia se calcula como **Cambio**.
- Los pagos se pueden **mezclar** (por ejemplo efectivo + tarjeta + QR + abono + crédito). Quite
  una línea con el botón de quitar si se equivocó.
- En tarjeta, transferencia y **QR**, la **referencia** viaja al cobro y se ve en **Tesorería →
  Pagos Recibidos**; en **QR** es obligatoria para poder conciliar. El POS no envía un pago QR sin
  referencia.
- **Pago parcial:** cobre una parte con cualquiera de los medios y asigne el resto a **Crédito
  (fiado)**; la factura queda **Abierta (`OPEN`)** con saldo (§5.6). El **crédito no aparece como pagado**
  (**Pagado** solo suma lo cobrado).
- **Sin financiación en cuotas:** el POS no ofrece planes de cuotas ni genera un anticipo nuevo;
  los términos de pago son los de la factura/ERP y el abono del cliente solo aplica un anticipo
  existente.
- Se puede **devolver el abono** del cliente desde el POS con **Devolver abono** (si el rol lo
  permite). Elija el **Importe a devolver** y el **Destino del dinero**: **Caja (efectivo)** o
  **Transferencia (banco)**.
  - **Efectivo:** exige **caja abierta**. El reembolso se registra en la sesión abierta como un
    movimiento **Reembolso de abono** (`REFUND`) y **baja el esperado** (§4.1, §4.5, §8.4). Si
    no hay caja abierta, el POS **no** permite devolver efectivo; puede usar transferencia. El
    movimiento `REFUND` **no se anula desde caja** (§4.7) y **no genera un segundo asiento**
    (§4.8). El reembolso y el movimiento se crean **en la misma transacción**: si la sesión no
    está abierta, la terminal no es del usuario o el movimiento no se puede crear, **no se
    reembolsa** (no se descuenta el saldo del abono ni se genera el asiento).
  - **Transferencia:** no crea movimiento de caja y **no afecta el arqueo** de la sesión (el
    asiento del reembolso va contra Banco).
  - **Desde Tesorería → Pagos Recibidos → ⋯ → Devolver abono** el comportamiento no cambia: sin
    sesión POS no se crea movimiento de caja.
  - El **saldo a favor** generado por una **NC parcial** (§7.4) se reembolsa por esta misma vía
    o se aplica como **Abono del cliente** en la próxima venta.

### 5.6 Venta a crédito (fiado): cupo, política y excepción

Una venta a **crédito (fiado)** es una venta en la que una parte del total queda **pendiente de
pago** del cliente. El POS no crea un documento distinto: emite la misma **FVE directa** o **FRV**
y deja la factura **Abierta (`OPEN`)** con **saldo pendiente** en **CxC**. El crédito **no es un método de
cobro**: no crea un cobro, **no aparece como Pagado** y **no toca el cajón ni el arqueo**; se
**cobra después** desde **Tesorería → Pagos Recibidos** (no desde el POS en este incremento).

**Quién puede comprar a crédito**

- Solo un **cliente identificado y activo**: **no** el **consumidor final** (cliente genérico), ni
  un cliente **inactivo**, **bloqueado** o fuera de vigencia. A esos clientes el botón **Crédito
  (fiado)** no se les ofrece y el aviso lo explica:
  - «El crédito requiere un cliente identificado; no está disponible para el consumidor final.»
  - «El cliente no está activo; el crédito no está disponible.»
  - «El cliente está bloqueado; el crédito no está disponible.»

  Si se intenta por API, el backend responde «El crédito (fiado) requiere un cliente identificado;
  no está disponible para el consumidor final.», «El cliente no está activo: no se puede vender a
  crédito.» o los mensajes del socio bloqueado/vencido («El socio "…" está bloqueado para
  operaciones.» / «… venció el AAAA-MM-DD y ya no puede operar.»).
- El **cupo** del cliente es su **Límite de crédito** en la ficha del socio (cap. 04). El panel
  **Cupo del cliente** del checkout muestra **Cupo**, **Consumido**, **Disponible**, **Política** y
  **A crédito** (lo fiado en esta venta); si el socio no tiene cupo, **Cupo** y **Disponible**
  dicen **«Sin límite»**. Los números salen de `GET /credit/partners/:partnerId` (permiso
  `partners:view`), con las **mismas fórmulas** que el resto del ERP; el POS **no** calcula el
  cupo por su cuenta.
- La **política del tenant** (`SystemSettings.creditPolicyMode`) decide cómo actuar cuando el
  crédito excede el cupo; es la **misma** política del ERP (**Parametrización → Crédito de
  clientes → Modo**), no una segunda política (§5.8).

**Política de crédito: qué hace el POS**

| Situación | Aviso en el checkout | ¿Permite completar? |
|---|---|---|
| El crédito está **dentro del cupo** | «El crédito está dentro del cupo disponible.» | **Sí** |
| El cliente **no tiene cupo** configurado (`Límite de crédito` vacío) | «Sin cupo configurado / política desactivada: el POS no inventa un cupo; el fiado se registra sin control.» | **Sí**: sin límite no hay contra qué medir; la decisión de configurar cupo/política es de la empresa |
| Política **Desactivada (`off`)** | Igual que el caso anterior (el POS no evalúa el cupo) | **Sí** |
| Política **Avisar (`warn`)** y el crédito excede el cupo | «El crédito excede el cupo disponible (Bs X). La política es “avisar”: se permite.» | **Sí**; el backend deja la alerta `CREDIT_LIMIT` y el exceso registrado |
| Política **Bloquear (`block`)** y el crédito excede el cupo | «El crédito excede el cupo disponible (Bs X). La política es “bloquear”: se requiere autorización de un supervisor con pos:supervisor + credit:override.» | **No** hasta que un supervisor autorice la **excepción** con motivo |
| Política `block`, exceso y **excepción autorizada** | «Excepción autorizada por <usuario>.» | **Sí**; queda `AuditLog` **`CREDIT_OVERRIDE`** |

> La política **`warn` no bloquea** y **`off` no evalúa** el cupo. El POS **no inventa un cupo**:
> si el cliente no tiene **Límite de crédito**, avisa y permite aunque la política sea `warn` o
> `block`. Si el cupo existe y la política es `block`, el exceso se bloquea salvo autorización.

**Cómo cobrar en partes y asignar el restante a crédito**

1. Elija un **cliente identificado y activo** (no el consumidor final). Agregue los artículos y
   pulse **Cobrar** para abrir **Finalizar Venta**.
2. En **Métodos de Pago** el checkout abre con **Efectivo** por el **Total**. Baje su **Monto** a
   la parte que el cliente **paga** (o quite la fila) y agregue otros medios si corresponde
   (Tarjeta, Transferencia, **QR** o Abono del cliente). El total **Pagado** se actualiza.
3. Pulse **Crédito (fiado)** para agregar la fila del crédito. **Al abrir el checkout el POS
   precarga Efectivo por el Total:** si pulsa **Crédito (fiado)** con ese efectivo por defecto como
   único pago, el POS **reemplaza el efectivo por el crédito** y la venta queda **100 % a
   crédito**. Para una venta **mixta**, baje primero el **Efectivo** a la parte que el cliente paga
   y agregue **Crédito (fiado)** (toma el restante), o agregue el crédito (queda por el Total) y
   baje el **Monto** a fiar; luego agregue los otros medios por el restante. Escriba el **Monto** a
   fiar o use **Asignar restante a crédito** (lleva a la fila de crédito lo que falta para igualar
   el **Total**). Solo se permite **un** pago a crédito por venta; si el monto queda en 0, la
   pantalla avisa «El monto a crédito debe ser mayor que 0.». El aviso «No hay saldo restante para
   asignar a crédito.» aparece cuando la venta ya está cubierta por una **combinación** de pagos
   que no es el efectivo por defecto solo (por ejemplo, Efectivo + Tarjeta por el Total).
4. Revise los totales: **Total**, **Pagado**, **A crédito** y **Restante**. **Completar Venta**
   solo se habilita cuando **Pagado + A crédito = Total**; si falta, verá «Faltan Bs X por cobrar o
   asignar a crédito.»; si se pasa, «El pago excede el total.».
5. Mire el panel **Cupo del cliente**: **Cupo**, **Consumido**, **Disponible**, **Política** y **A
   crédito**. Si la política es `block` y el crédito excede el **Disponible**, siga con la
   **autorización de excepción** (abajo). Si está dentro del cupo, o la política es `off`/`warn`
   (o el cliente no tiene cupo), el checkout avisa según la tabla y permite continuar.
6. Pulse **Completar Venta**. En el éxito, si hubo crédito, el modal muestra **«A crédito: Bs X ·
   Saldo pendiente: Bs X»** (el total de la venta sigue visible arriba) en lugar de «Pago
   registrado automáticamente». La factura queda **Abierta (`OPEN`)** con saldo pendiente.

**Autorización de excepción (supervisor + motivo)**

Cuando la política es **`block`** y el crédito excede el cupo disponible, el checkout muestra el
bloque **«Autorización de excepción»**:

> El **mismo bloque** se activa también cuando hay un **descuento manual por encima del tope**
> (§5.3): en ese caso pide **«Motivo del descuento (opcional)»** y las mismas credenciales. Si la
> venta reúne **varias** excepciones (crédito, descuento y/o precio manual), un **mismo
> supervisor** puede cubrirlas todas y el backend exige los permisos de cada una; si le falta
> alguno, responde 403 nombrando el permiso (§5.3).

- **Regla visible en el bloque:** «Toda excepción la autoriza un **supervisor**: `pos:supervisor` +
  el permiso específico (`credit:override`, `discounts:authorize` o `sales:price-override`). El
  vendedor sin `pos:supervisor` no autoriza aunque tenga el permiso específico; el admin `*:*` sí
  (ingresa sus propias credenciales).» El aviso del crédito añade: «Ingresa el motivo y las
  credenciales de un supervisor con `pos:supervisor` + `credit:override`.»
- **Motivo de la excepción** (obligatorio; por ejemplo «compra autorizada por gerencia — cliente
  estratégico»).
- **Usuario del supervisor** y **Contraseña** de un usuario con **`pos:supervisor`** **y**
  **`credit:override`** (o un administrador `*:*`). Se piden **siempre** supervisor y motivo,
  también al administrador: no hay atajo de «solo motivo».
- Botón **Autorizar excepción (supervisor)**, que se habilita recién cuando están completos
  **Motivo de la excepción**, **Usuario del supervisor** y **Contraseña**. Mientras no se
  autorice, **Completar Venta** sigue deshabilitado. El cajero **no** tiene `credit:override` y
  no puede autorizar con sus credenciales. **Un vendedor con `credit:override` pero sin
  `pos:supervisor` tampoco autoriza**: recibe **403** y debe pedir credenciales de supervisor (la
  excepción ya no admite autoautorización por API).
- Al pulsar **Autorizar excepción (supervisor)** con el motivo y las credenciales completos,
  aparece **«Excepción autorizada por <usuario>.»** y se habilita **Completar Venta**; la validez
  real de las credenciales y del permiso la comprueba el **backend al confirmar**. Si el backend
  rechaza la excepción (credenciales, permiso o motivo), el popup muestra el error, la autorización
  local se invalida y el borrador (motivo/usuario) se conserva. La operación queda auditada en
  `AuditLog` como
  **`CREDIT_OVERRIDE`** (con el supervisor que autoriza, la factura, el motivo y los números del
  cupo).
- **La autorización está atada al monto a crédito:** si lo cambia, quita la fila de crédito o
  cambia el cliente, la excepción deja de valer y debe autorizarla de nuevo (el motivo y el
  usuario quedan escritos en el borrador).
- El botón no se habilita si falta el motivo o alguna credencial (la pantalla también tiene la
  guarda «La excepción requiere motivo y credenciales de supervisor.»). Al confirmar, si el
  supervisor no tiene el permiso, el backend responde «El supervisor no tiene permiso para
  autorizar excepciones de crédito (credit:override).»; si faltó el motivo, «El motivo de la
  excepción de crédito es obligatorio»; y si el motivo viaja sin permiso, «La excepción de
  crédito requiere autorización de supervisor con motivo (pos:supervisor + credit:override).». El
  error se muestra en el popup
  **«No se pudo completar la venta»** y el checkout queda abierto con el carrito intacto para
  corregir o completar la autorización.

> **El override no cambia la contabilidad ni el arqueo:** la venta se registra con el asiento
> normal y el crédito sigue siendo saldo en CxC. Solo agrega la traza de auditoría del motivo y
> del supervisor.
>
> **Nota técnica (API): solo un supervisor autoriza.** `POST /pos` admite `creditOverrideReason`
> **sin** `supervisor` solo si el propio vendedor es supervisor (**`pos:supervisor`** y
> **`credit:override`**, o `*:*`); un vendedor con solo `credit:override` recibe **403** y debe
> pedir credenciales de supervisor. El **checkout del POS** exige **siempre** motivo +
> credenciales de supervisor; la regla nueva cierra la autoautorización por API.

**Qué queda en la factura, la CxC y el arqueo**

- **Factura:** nace **Abierta (`OPEN`)** con `paidAmount` = lo cobrado y `balanceDue` = lo fiado;
  aparece **Abierta** en **Ventas → Documentos** (y con **Pagado** menor que el total). Es una
  factura activa normal: las acciones de la pestaña **Facturas** del POS (**Ver/Imprimir**,
  **Repetir venta**, **Devolver / Acreditar**, **Anular**) siguen las reglas de §7. El POS **no**
  cobra el saldo de una factura ya emitida en este incremento.
- **CxC:** el saldo queda en **CxC** y en el aging; el socio refleja lo facturado y lo cobrado.
  El crédito **no crea un cobro** (`IncomingPayment`) ni una aplicación; la factura sigue con
  saldo.
- **Abono del cliente + crédito:** si una parte se paga con **Abono del cliente** y el resto queda
  a crédito, `paidAmount` incluye el abono aplicado, `balanceDue` es **solo lo fiado** y el cupo
  consume **solo lo fiado**; el abono se aplica una sola vez (no crea un cobro nuevo) y el crédito
  no crea nada.
- **Arqueo:** el **esperado** de caja **no cambia** por el crédito; solo suma el **efectivo**
  cobrado. El **crédito no aparece como método** en el reporte de caja (no es un cobro), pero el
  importe de la venta sí está en las **ventas totales**.
- **Contabilidad:** la venta se contabiliza por el **total** (Dr CxC / Cr Ventas + IVA) y cada
  pago real por su cobro (Dr Caja/Banco / Cr CxC); el abono del cliente aplica el anticipo (Dr
  Anticipo de clientes / Cr CxC); el crédito **no genera asiento aparte**. El IVA y los libros no
  cambian por el crédito. Detalle en
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §13.

**Cómo se cobra después el saldo pendiente**

1. Vaya a **Tesorería → Pagos Recibidos** (cap. 10 §2).
2. Registre el cobro (**+ Nuevo Pago**) del cliente y **aplíquelo a la factura** con saldo
   (pestaña **Asignación a facturas**).
3. El cobro se postea (Dr Caja/Banco / Cr CxC) y reduce el saldo de la factura y la CxC del
   socio.

El POS **no** cobra el saldo de una factura emitida en este incremento; eso se hace en **Cobros**
(o se corrige con anulación/NC según §7). Mientras el saldo esté pendiente, la factura figura
**Abierta** y el cupo del cliente sigue consumido.

**Límites de 1.3-a (crédito)**

- **Consumidor final** y clientes **inactivos/bloqueados**: sin crédito.
- El POS **no crea ni edita cupos** ni la ficha del socio; el cupo se carga en la ficha del socio
  (**Límite de crédito**). El **alta rápida de cliente** («+ Nuevo cliente», §5.1) solo crea el
  mínimo en el maestro (nombre, NIT/documento, teléfono y email) y no permite editar la ficha ni
  capturar cupo, cuentas, tipo o condiciones.
- **No** se genera un anticipo nuevo desde el POS: el **Abono del cliente** solo aplica un
  anticipo existente; los anticipos se crean en **Cobros**.
- **No** hay financiación en cuotas desde el POS: los términos de pago son los de la factura/ERP.
- La política **`warn` no bloquea** y **`off` no controla**; si el cliente no tiene cupo, el POS
  avisa y no inventa uno.
- El crédito **no es un método de cobro** y no se muestra como **Pagado**; no toca caja, arqueo ni
  reporte por método.
- **Sin migración de esquema** en 1.3-a (se usan `SaleInvoice.paidAmount`/`balanceDue`/estado,
  `Partner.creditLimit` y el motor de crédito existente).

### 5.7 Pago con QR

**QR** es un medio de pago **registrado**: el POS anota el cobro con su **referencia** y la
contabilidad lo asienta contra **Banco**; **no hay integración bancaria** y el POS **no confirma**
que el banco haya acreditado el dinero. La conciliación con el extracto es **manual**.

**Cómo cobrar con QR**

1. En **Métodos de Pago** pulse **QR**. Si el botón no aparece, el ajuste **Permitir pago QR**
   está desactivado (§5.8) y verá «El pago QR está deshabilitado en la configuración del POS.».
2. Escriba el **Monto** y la **Referencia \*** (N° de operación / referencia; es **obligatoria**).
   El campo tiene el placeholder «N° de operación / referencia». Se guarda **recortada** (sin
   espacios sobrantes) en el cobro. Si falta o queda en blanco (solo espacios), la pantalla avisa
   «El pago QR requiere una referencia para conciliar.» y el backend responde igual.
3. Puede agregar **más de un pago QR** (cada uno con su referencia) o mezclarlo con otros medios.
4. Lea el aviso: **«QR: el POS registra el pago con su referencia; no hay integración bancaria ni
   confirmación automática de la acreditación. La conciliación es manual.»**
5. Complete la venta. El pago queda como cobro con método **QR** y la referencia se ve en
   **Tesorería → Pagos Recibidos**.

**Qué hace y qué no hace el QR**

- **Cobro:** es un **Incoming Payment** con `PaymentMethod.QR` y `referenceNo` = la referencia
  capturada (recortada); se aplica a la factura con `PaymentReconciliation` como cualquier cobro.
- **Contabilidad:** se asienta como **Dr Banco / Cr CxC**; la cuenta sale del **mapeo de Banco**
  (`INCOMING_PAYMENT / BANK`), el mismo de la transferencia. **No hay cuenta contable QR propia**
  en 1.3-a. Si falta el mapeo de Banco, el asiento falla y la venta no se registra.
- **Arqueo:** el **esperado** sigue sumando **solo efectivo**; un pago QR **no** entra ni sale del
  cajón y **no** cambia el esperado, la diferencia ni el conteo. El **reporte de caja** lo muestra
  en **Por método → QR**.
- **Conciliación:** con el extracto del banco (cap. 10 §4), de forma **manual**, usando la
  referencia y el importe. El POS no confirma la acreditación ni marca el pago como conciliado.
- **Devoluciones:** el QR **no** es un destino de reembolso; **Devolver abono** admite **Caja
  (efectivo)** o **Transferencia (banco)** (§5.5).

**Límites de 1.3-a (QR):** sin integración bancaria, sin pasarela, sin confirmación automática ni
conciliación automática; sin cuenta contable QR propia (mapeo de Banco); la referencia es
obligatoria y la conciliación manual; el ajuste **Permitir pago QR** puede desactivar el método
(el POS deja de ofrecerlo y el backend lo rechaza).

### 5.8 Ajustes POS: tope de descuento manual, pago QR, política de crédito, cuentas contables y venta en espera

Los ajustes se administran en `Administración → Configuración → Parametrización` (URL `/settings`;
requieren `settings` en escritura). El POS lee `lineDiscountMaxPct`, `qrEnabled`, `creditPolicyMode`,
`cashAccount` y `parkedSaleTtlMinutes` de `GET /pos/config`.

**POS — Descuento manual** (nueva sección; en la pantalla va después de **POS — Pago QR** y antes
de **POS — Cantidades**)

- **Tope de descuento manual por cajero (%)** (`posLineDiscountMaxPct`; número `0..100`; **0 por
  defecto**). La ayuda explica: «0 = todo descuento manual exige supervisor; el descuento
  automático de listas/acuerdos no cuenta contra el tope.»
- **Qué mide:** el descuento **manual** de la línea que teclea el cajero (`%` o monto, §5.3); el
  **automático** del motor de precios (grupos, acuerdos, listas) **no cuenta** contra el tope.
- **Tope 0 (default):** cualquier descuento manual mayor que 0 exige autorización de supervisor
  con `pos:supervisor` + `discounts:authorize`.
- **Tope mayor que 0:** el descuento manual que no lo supera pasa sin supervisor; si lo supera, el
  checkout pide la autorización del supervisor (motivo opcional).
- **Alcance:** el tope es **por empresa (tenant)**, no por cajero individual; el nombre «por
  cajero» describe que mide el descuento manual del cajero (límite declarado, ampliable).
- **Ayuda de la sección:** un aviso recuerda que, por encima del tope, el checkout pide
  **autorización de supervisor** con permiso para autorizar descuentos (`discounts:authorize`) y el
  motivo es opcional; y que el **precio manual** de una línea es solo para un supervisor con
  `sales:price-override`, exige motivo y se autoriza desde el carrito con «Cambiar precio
  (supervisor)». Rige la regla de §12: el autorizador debe ser **supervisor** (`pos:supervisor` +
  el permiso específico; `*:*` pasa); un vendedor con solo el permiso específico no autoriza (403).
- **Lectura:** `GET /pos/config` publica **`lineDiscountMaxPct`**; el backend vuelve a evaluar el
  tope en cada venta (la pantalla no es la fuente de verdad). Se guarda con el mismo `PUT
  /settings` y requiere `settings` en escritura.

**POS — Pago QR** (nueva sección)

- **Permitir pago QR** (interruptor, setting `posQrEnabled`, **activado por defecto**). La ayuda
  indica que el QR usa el **mapeo de Banco**, exige **referencia** en el checkout y **no tiene
  integración bancaria** (conciliación manual).
- **Activado:** el checkout ofrece el botón **QR**.
- **Desactivado:** el POS **no** ofrece QR y el backend rechaza un pago QR con «El pago QR está
  deshabilitado en la configuración del POS.».

**Política de crédito (fiado):** es la **misma política del ERP**, en la sección **Crédito de
clientes** → **Modo** (`creditPolicyMode`); **no** es una segunda política ni se duplica. Sus
opciones son:

| Opción del selector | Valor | Comportamiento en el POS |
|---|---|---|
| **Desactivado (no comprobar)** | `off` | Sin control: el POS no evalúa el cupo; avisa que no hay cupo/política y permite |
| **Aviso (permite y registra)** | `warn` | Si el crédito excede el cupo, avisa y **permite**; el backend registra la alerta `CREDIT_LIMIT` |
| **Bloqueo (rechaza; autorización con motivo)** | `block` | Si el crédito excede el cupo, **bloquea** hasta que un supervisor con `pos:supervisor` + `credit:override` autorice la excepción con motivo |

En la sección **POS — Pago QR** se muestra una **nota** que remite a **Crédito de clientes**: la
política que aplica el POS es esa, no una copia. El **default** de la política es **Desactivado
(`off`)**. La ayuda de **Crédito de clientes → Modo** explica que `off` no cambia nada, `warn`
avisa y registra, y `block` rechaza salvo autorización con motivo.

**POS — Cuentas contables** (nueva sección, informativa; en la pantalla va después de **POS —
Ventas en espera**)

- No tiene campos editables: **explica** que **el POS no tiene un plan de cuentas propio** y que las
  cuentas se configuran en **Configuración → Mapeos contables** (`/account-mappings`).
- La ayuda de la sección dice: «El POS no tiene un plan de cuentas propio: usa los mapeos
  contables. La cuenta de Caja se toma de INCOMING_PAYMENT / CASH; el resto de las cuentas de la
  venta, el IVA y las devoluciones, de los mapeos de SALE_INVOICE, SALES_CREDIT_NOTE y
  SALES_RETURN.»
- El aviso muestra: «**Cuentas contables del POS:** se configuran en **Configuración → Mapeos
  contables**; Caja = `INCOMING_PAYMENT / CASH`; Banco/QR = `INCOMING_PAYMENT / BANK`; CxC =
  `ACCOUNTS_RECEIVABLE`; ingresos/IVA/devoluciones = `SALE_INVOICE` / `SALES_CREDIT_NOTE` /
  `SALES_RETURN`. El POS no tiene un plan de cuentas propio.». Si el usuario tiene permiso para
  ver la pantalla de mapeos (`account-mappings:view`), aparece el enlace **«Ir a Mapeos
  contables»**; sin ese permiso queda el texto.
- **No cambia ningún ajuste ni setting:** la sección es solo una ayuda y un acceso directo. La
  **Caja** concreta que verá el cajero en el modal de movimiento es la que publica
  `GET /pos/config.cashAccount` (resuelta del mapeo `INCOMING_PAYMENT / CASH`; `null` si falta o la
  contabilidad está inactiva).
- **Qué cuenta sale de dónde:** la **Caja** y el **Banco/QR** de los mapeos
  `INCOMING_PAYMENT / CASH` y `INCOMING_PAYMENT / BANK`; la **CxC** del socio (o el mapeo
  `ACCOUNTS_RECEIVABLE`); el **ingreso**, el **IVA débito** y la **devolución/descuento** de las
  cuentas del artículo y del indicador de impuesto (los mapeos de `SALE_INVOICE`,
  `SALES_CREDIT_NOTE` y `SALES_RETURN` son el respaldo documental). Detalle:
  [guía de parametrización de cuentas](../guides/guia-parametrizacion-cuentas.md) §3.

**POS — Ventas en espera** (nueva sección en 2.1; en la pantalla va después de **POS — Cantidades**
y antes de **POS — Cuentas contables**)

- **Vencimiento de ventas en espera (minutos)** (`posParkedSaleTtlMinutes`; entero `5..10080`;
  **1440 por defecto** = 24 h; 10080 = 7 días). La ayuda explica: «Tiempo que una venta aparcada
  queda disponible antes de vencer. 1440 = 24 horas; rango 5–10080 (7 días). Al vencer desaparece
  de la lista y no se puede retomar.».
- **Alcance:** el TTL es **por empresa (tenant)**, no por terminal ni por cajero. El vencimiento
  (`expiresAt`) se calcula al aparcar (`ahora + TTL`); los cambios de TTL aplican a las ventas
  **nuevas** y las ya aparcadas conservan su vencimiento.
- **Lectura y guardado:** `GET /pos/config` publica **`parkedSaleTtlMinutes`**; el backend aplica
  el rango al leer y al guardar (`PUT /settings`; fuera de rango → 400). Se guarda con `settings`
  en escritura.
- **Sin cron:** al vencer, la venta desaparece de la lista y no se puede retomar; el vencimiento se
  resuelve al listar, retomar o descartar. Las vencidas, descartadas y retomadas quedan como
  **historia** (sin purga en 2.1).
- **Operación:** cómo se aparca, retoma y descarta una venta en espera está en §5.10.

> **Después de cambiar los ajustes**, recargue el POS para que tome la configuración vigente
> (`GET /pos/config`). Los cambios los aplica el backend en cada venta: la pantalla no es la
> fuente de verdad.
>
> La **política de crédito** se configura en **Crédito de clientes** (con `settings:edit`); el POS
> no permite crear ni editar cupos (el alta rápida de cliente solo crea el mínimo, §5.1). El
> **arqueo ciego** y las **ventas menores** tienen sus propias secciones (§9 y §11).
>
> **Lo que NO se configura en Ajustes POS:** el **almacén**, la **serie de facturación**, el
> **formato de impresión** (Rollo/Carta/Media carta) y la **impresión y cajón** del terminal no son
> ajustes del tenant: se configuran por terminal en **Ventas → Punto de venta → Terminales POS**
> (§2, §5.13). La **lealtad** tampoco se configura aquí: tiene su propia pantalla, **Lealtad y
> promociones** (`/pos-loyalty`, `pos:view`/`pos:edit`, §5.14), con su switch maestro y su
> parametrización de acumulación, canje, cupones y regalos. Las **cuentas contables** del POS tampoco se
> editan aquí: se configuran en **Configuración → Mapeos contables** y en los maestros
> (socio/artículo); la sección **POS — Cuentas contables** solo informa y enlaza. El **Centro de
> ayuda** de la aplicación
> incluye los temas del POS (introducción, terminales, caja/reporte, **«Venta en espera»**
> (`pos-parked-sales`), **«Pedidos y cotizaciones desde el POS»** (`pos-sales-docs`), **«Propina
> en el cobro»** (`pos-tips`), **«Impresión y cajón»** (`pos-printing`), **«Lealtad, cupones y
> regalos»** (`pos-loyalty`) y **«Roles y permisos del POS (quién puede qué)»**); la ayuda de la
> pantalla de terminales resume la precedencia, las
> validaciones y la sección **Impresión y cajón**, y la del reporte los filtros y su límite (sin
> drill-down).
>
> **Pedido y cotización desde el POS (2.2):** **no agregan ajustes nuevos**. Usan el mismo **tope de
> descuento manual** (`posLineDiscountMaxPct`) y las mismas **autorizaciones de excepción** que la
> venta; la **validez** de la cotización se captura por documento (**«Válida hasta»**, §5.11) y es
> informativa, no un ajuste del tenant.
>
> **Lealtad, cupones y regalos (2.5):** **no agregan ajustes a Parametrización** ni un permiso
> nuevo. La configuración vive en **Lealtad y promociones** (`/pos-loyalty`, `pos:edit`; ver
> §5.14); el POS la lee de `GET /pos/loyalty/config` y el backend la revalida en cada venta. Sin
> fila de configuración o con el programa apagado, el POS se ve igual que antes.

### 5.9 Completar la venta e imprimir

1. Pulse **Cobrar** en el carrito para abrir **Finalizar Venta**.
2. Revise el **Resumen** (líneas, subtotal, IVA, total), el **Tipo de factura** y los **Métodos de
   Pago**; verifique **Total**, **Pagado**, **A crédito** y **Restante** (§5.5). Si hay **descuento
   manual sobre el tope**, confirme que la autorización del bloque **«Autorización de excepción»**
   está completa; si hay **precio manual autorizado**, el resumen muestra el precio autorizado y
   el descuento de la línea (§5.3).
   Si va a dejar **propina**, complétela en el bloque **Propina** (monto editable o botones
   rápidos **5 % / 10 % / 15 % / Sin propina**, **Forma de pago de la propina** y **Total a
   pagar**; §5.12). La propina es **aparte** del total de la venta y no cambia **Pagado**,
   **A crédito**, **Restante** ni el vuelto.
3. Si corresponde, complete los campos personalizados de cabecera que la empresa haya definido.
4. Pulse **Completar Venta**.
5. Si la venta se registra, aparece **¡Venta Exitosa!** con el **código de la factura** y el
   importe. Si no hubo crédito, el pago queda registrado automáticamente; si una parte quedó a
   **crédito (fiado)**, el modal muestra **«A crédito: Bs X · Saldo pendiente: Bs X»** (el total
   de la venta sigue visible arriba) y el saldo queda en CxC para cobrarlo en **Cobros** (§5.6).
   El modal **¡Venta Exitosa!** no cambia por la propina: muestra el código y el **total de la
   venta** (sin propina).
   **Cajón automático:** si la terminal tiene **cajón** habilitado (`drawerEnabled`) y **abrir el
   cajón en cada cobro** (`drawerOnEverySale`), el POS abre el cajón en este paso con
   `POST /pos/drawer/open` (`source: 'sale'`, con el `invoiceId`) y el pulso al agente. **No
   bloquea la venta ni el diálogo de éxito**: si falla, se conserva el éxito y se muestra
   **«No se pudo abrir el cajón: <motivo>»** (§5.13). Se abre **en cada cobro** según la
   configuración (no solo en efectivo). Si no hay cajón o no está configurado, no pasa nada.
6. Pulse **Imprimir ticket** para imprimir el ticket de la factura/FRV en el **formato del
   terminal** (**Rollo**, **Carta** o **Media carta**; si no define formato, **rollo**); o
   **Nueva Venta** para limpiar el carrito y empezar otro cliente.

- **Cómo se imprime el ticket:** el POS pide `POST /pos/print-jobs` con `kind: 'ticket'`, el
  `invoiceId` y el `terminalId`. En **transporte `AGENT`** y formato **rollo**, el backend devuelve
  **bytes ESC/POS** y el POS los manda al agente local (con `printerName`, `dataBase64` y
  `copies`); el éxito muestra **«Ticket enviado a la impresora»**. En **transporte `BROWSER`** (o
  con formato **carta** o **media carta**, que siempre van por PDF) el POS abre el **PDF** en una
  pestaña del navegador; si el navegador bloquea la ventana, permita ventanas emergentes para el
  dominio del ERP.
- **Fallback:** si el agente no está o falla, o el backend responde error, el POS **no bloquea**:
  reconsulta en modo navegador (`forceBrowser: true`) y **abre el PDF equivalente** con el aviso
  **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**. La venta ya quedó
  registrada; el ticket se puede reimprimir después desde la factura.
- El PDF **carta** de la factura/FRV sigue disponible desde la factura y desde **Ventas →
  Documentos**; el ticket del POS usa el **formato del terminal** (o **rollo** por defecto).
- Si una línea lleva **precio manual autorizado**, el ticket/PDF muestra su **precio unitario
  autorizado**; el **descuento de línea** (manual o automático) se ve en el detalle. La traza de
  quién autorizó, el precio original, el motivo y el tope queda en `AuditLog`; la factura no tiene
  columnas nuevas para esa traza (§5.3).
- Si la venta llevó **propina**, el **ticket/PDF** (carta, media carta y rollo) muestra
  **«Propina:»** y **«Total a pagar:»** (`total + propina`) **aparte** del total fiscal: el
  **total de la factura** sigue siendo el de la venta, sin propina, y la propina no integra la
  base de IVA. Con propina **0**, el PDF no cambia (§5.12). El ticket ESC/POS del agente tiene el
  mismo contenido en ASCII (acentos transliterados).
- El modal **Devolver / Acreditar** (post-venta) muestra **Propina** (con su forma de pago) y
  **Total a pagar** cuando la factura tiene propina; sin propina se ve como hasta ahora (§5.12).
- Si la venta falla, el POS muestra un **popup «No se pudo completar la venta»** con el mensaje
  del servidor (por ejemplo, stock insuficiente, tipo de cambio faltante, sesión cerrada, almacén
  inválido, crédito bloqueado por cupo, descuento manual sobre el tope sin autorización, precio
  manual sin motivo, propina en venta a crédito/reserva/venta menor o propina inválida, o
  supervisor sin permiso). El checkout queda **abierto** y
  el carrito **intacto** para corregir; no se pierde la venta. Si es la tasa del día, el popup
  ofrece ir a **Tipos de Cambio**.

---

### 5.10 Venta en espera: aparcar, retomar y descartar

**Qué es.** El cajero puede **aparcar** el carrito actual (con su cliente y sus líneas) y
**retomarlo** después, sin perderlo si atiende a otro cliente; también puede **descartarlo**.
Aparcar **no es vender**: no crea factura, ni movimiento de caja, ni asiento, ni mueve
stock/kardex, ni consume serie/numeración, y **no reserva stock**. La venta se crea recién al
**retomar** y **completar** con el flujo normal del POS (§5.9), que revalida precios, stock, cupo,
series y contabilidad.

| Hace | No hace |
|---|---|
| Guarda el carrito (cliente, líneas, descuentos, precio manual y su motivo, total estimado, nota, terminal, cajero y vencimiento) | Crear factura, cobro, movimiento de caja, asiento ni documento comercial |
| Lo muestra en **«En espera (N)»** y en el modal **«Ventas en espera»** | Mover stock/kardex, consumir serie/numeración ni reservar stock |
| Permite **retomarlo** (consume la venta en espera) o **descartarlo** | Sumar al arqueo, al esperado, a las ventas del día ni al Reporte de caja |
| **Reconstruye** el carrito con cliente, líneas, descuentos y precio manual | Guardar la autorización de supervisor de precio/descuento (se pide de nuevo al cobrar) |
| Respeta la **terminal** y el **cajero**; un supervisor ve las de otros cajeros de su terminal | Verse fuera de su terminal (el POS trabaja sobre la terminal activa), editarse como venta en espera ni retomarse dos veces |

**Dónde está (UI).**

- **Carrito:** botón **«Aparcar venta»** (en el drawer del carrito, en su propia fila sobre
  **Vaciar** / **Cobrar**), visible con `pos:create` y **deshabilitado** si el carrito está vacío,
  no hay caja abierta o hay una operación en curso; sin caja abierta el tooltip dice «Abre la caja
  para aparcar una venta» y, si se intenta, el POS avisa «Debe abrir una sesión de caja antes de
  aparcar una venta».
- **Cabecera del POS:** botón **«En espera (N)»**, junto a las pestañas Productos/Facturas,
  visible con `pos:view`; N es el contador de las ventas en espera **propias** en la terminal
  actual (el badge usa siempre el alcance propio, también para un supervisor). Con N = 0 abre
  igual el modal, vacío.
- **Modales:** **«Aparcar venta»** y **«Ventas en espera»**.

#### Aparcar una venta

1. Arme el carrito con el cliente y los artículos (§5.1, §5.2). Para aparcar se exige una
   **sesión de caja abierta** del cajero en la terminal, **como para vender**: sin ella el backend
   responde **409** `Abre la caja para aparcar una venta.` y el POS no envía la solicitud.
   **No se puede aparcar una venta con cupón, puntos o regalos**: la venta en espera no guarda
   lealtad; el POS lo bloquea con el literal **`Quita el cupón, los puntos y los regalos antes de
   aparcar la venta.`** (quite la lealtad y vuelva a intentar, o cobre la venta; §5.14).
2. Pulse **«Aparcar venta»**. Se abre el modal **«Aparcar venta»** con el resumen: **cliente**,
   **N ítems**, **Total estimado**, el campo **«Nota (opcional)»** (hasta **120** caracteres, con
   contador), el aviso **«No se crea factura ni se mueve stock/caja; la venta queda en espera para
   retomarla.»**, el aviso de que **la autorización de supervisor no se guarda** (se pedirá de
   nuevo al retomar/cobrar) y la línea **«La venta vence en <TTL> (configurable en Ajustes →
   POS).»**. Botones **«Aparcar»** y **«Cancelar»**.
3. Pulse **«Aparcar»** (`POST /pos/parked-sales` con la terminal activa). El POS muestra **«Venta
   en espera guardada»** (con ` — vence <fecha/hora>` si el backend lo devuelve), **vacía el
   carrito** (el **cliente seleccionado se conserva**), limpia pagos, precio manual, descuentos
   autorizados y excepciones, y actualiza el contador. Si el backend rechaza, el error se muestra
   **dentro del modal** (no se cierra) y el carrito se conserva.
4. **Qué guarda:** el cliente (o consumidor final), las líneas con su **artículo, cantidad, precio,
   descuento automático y manual, precio manual con su motivo, lote/serie, campos personalizados
   de línea, UoM, almacén e indicador de impuesto** del carrito, el **total estimado** (solo
   referencia: se guarda redondeado a 2 decimales y **no se recalcula con impuestos**; el total
   real se calcula al vender), la **nota**, la **terminal**, el **cajero** que la aparcó y el
   **vencimiento**. **No se guarda la autorización de supervisor** (precio/descuento): si la línea
   la requiere, se pide de nuevo al cobrar (§5.3). Tampoco guarda pagos, abonos, propina ni los
   campos personalizados de **cabecera**.

**Validaciones al aparcar (backend, además de la pantalla):** carrito con **al menos un artículo**
y **hasta 200**; cada línea con artículo existente y disponible, cantidad > 0, precio ≥ 0,
descuento `%` entre 0 y 100 y descuento que no supere el bruto, precio manual > 0 y con motivo,
campos personalizados como objeto; **nota** de hasta 120 caracteres (tras recortar); **total
estimado** ≥ 0 y finito; cliente existente en la empresa y de tipo cliente; terminal existente y
accesible. Literales en la tabla de errores.

#### La lista «En espera (N)» y «Ventas en espera»

- El botón **«En espera (N)»** abre el modal **«Ventas en espera»**. Muestra las ventas en espera
  **ACTIVE y no vencidas** del ámbito: por defecto, las **suyas** en la **terminal actual**
  (`GET /pos/parked-sales?terminalId=<id>&scope=mine`, que devuelve un array plano).
- Existe además `GET /pos/parked-sales/:id` (detalle: la misma fila con `lines` completo y las
  trazas `consumedAt`/`consumedByUserId`/`discardedAt`/`discardedByUserId`); la lista del POS usa
  `GET /pos/parked-sales`.
- Cada fila muestra: **hora** (`createdAt`), **cliente** (o **«Consumidor final»**), **N ítems**
  (las líneas del carrito, `linesCount`), **total estimado**, **vencimiento** (`Vence: dd/mm HH:mm`; si el backend
  devolviera una vencida: `Venció: …` y la etiqueta **Vencida**), **nota** (`Nota: …`) si la hay
  y el **cajero** («Cajero: <nombre>», o `Cajero #<id>` si no viniera el nombre; se muestra cuando
  el ámbito es de terminal o la fila es de otro cajero), con las acciones **«Retomar»** y
  **«Descartar»** y el botón **«Cerrar»** al pie.
- **Vacío:** «No hay ventas en espera en esta terminal.».
- **«Ver de otros cajeros»** (solo con `pos:supervisor` o `*:*`): cambia a
  `scope=terminal` y muestra las ventas en espera de **todos los cajeros de la misma terminal**,
  incluida la del usuario; permite retomarlas y descartarlas. El modal aclara **«Solo terminal
  actual»**: no se ven ventas en espera de **otras terminales**. Sin `pos:supervisor`, el backend
  responde **403** `Solo un supervisor puede ver las ventas en espera de otros cajeros.`.
- La lista se refresca al abrir el modal y al operar (aparcar, retomar, descartar); si la carga
  falla, se avisa con **Reintentar**; **no hay polling en tiempo real** ni aviso automático si
  otro cajero aparca o retoma.
- **No hay purga**: las vencidas, descartadas y retomadas quedan como **historia** en la base y no
  se muestran en la lista (en 2.1 no hay borrado automático).

#### Retomar una venta en espera

1. Pulse **«Retomar»** en la fila. Si el carrito del POS tiene artículos, pide confirmación
   (**«¿Reemplazar el carrito?»**): **«Ya hay un carrito con N ítems: se reemplazará por la venta
   en espera. ¿Continuar?»** (con «1 ítem» en singular); botones **«Sí, retomar»** / **«Cancelar»**.
   Si cancela, no se llama al backend y el carrito actual queda intacto.
2. El POS llama a `POST /pos/parked-sales/:id/resume`. El backend **consume** la venta en espera de
   forma **atómica** (`ACTIVE → CONSUMED`; si dos usuarios retoman a la vez, gana uno) y devuelve
   el registro con sus líneas; el POS muestra **«Venta en espera retomada»** y **reconstruye el
   carrito**:
   - **cliente** de la venta en espera; si ya no existe o no está activo, el POS usa el
     **consumidor final** (o deja la venta **sin cliente** si no hay genérico configurado) y
     avisa: `El cliente <nombre> de la venta en espera ya no está activo; se usó el consumidor
     final.` / `No se pudo cargar el cliente <nombre> de la venta en espera; se usó el consumidor
     final.` (o la variante `; la venta queda sin cliente.`); al seleccionarlo se recargan
     abonos, cupo y precios;
   - **líneas** con artículo, cantidad, precio, descuento automático/manual, precio manual con su
     motivo y precio original, lote/serie y demás datos guardados; los precios se **revalidan con
     el motor de precios** como una venta nueva y el **descuento automático lo vuelve a resolver
     el motor**; se limpian pagos y excepciones (la venta retomada no arrastra el pedido de origen
     de cabecera) y el tipo de factura vuelve a **Factura directa**;
   - **si el retomar responde 200 pero una línea no se pudo resolver** (el artículo ya no existe,
     está inactivo o no es vendible), el POS la **omite** con el aviso `No se pudo cargar:
     <código>` (varios códigos separados por coma) y sigue con las demás; si no se pudo cargar
     **ninguna** línea, el carrito queda vacío, se muestra el error en el modal y se refresca la
     lista/contador (el backend ya consumió la venta en espera).
3. **Si al retomar un artículo ya no está disponible**, el backend responde **409**
   `No se puede retomar la venta en espera porque estos artículos ya no están disponibles para la
   venta: <c1>, <c2>.` y **no consume** la venta en espera (**sigue `ACTIVE`**: el retomar es
   **todo-o-nada**). El POS muestra el mensaje en el modal, **no reemplaza su carrito** (conserva
   el que tenía) y refresca la lista/contador. El cuerpo del error trae además
   `unavailableItems` (`itemId`, `itemCode`, `itemName`, `reason`: `NOT_FOUND` o `NOT_SELLABLE`).
   **No hay retomar parcial**: si quiere vender el resto, ármelo como una **venta nueva** y
   **descarte** la venta en espera original; si no, descártela y rearme el carrito.
4. **La autorización de supervisor no se guarda**: si una línea llevaba **precio manual** o
   **descuento manual sobre el tope**, el checkout la pide de nuevo al cobrar (§5.3). La venta en
   espera solo guarda el precio manual y su motivo; no el supervisor que lo autorizó.
5. Complete la venta como cualquier otra (§5.9): **precios, stock, cupo, series, contabilidad y
   pagos se revalidan al completar**; el **total real** se recalcula (el total estimado de la
   venta en espera es solo una referencia). Ahí recién nace la **factura** (FVE o FRV), el
   movimiento de stock, la numeración, el cobro, el asiento y el registro en caja/reporte.
6. **La venta en espera ya quedó consumida**: no se puede retomar dos veces. Si no completa la
   venta, el carrito queda en el POS y puede modificarlo y **volver a aparcarlo** (se crea una
   venta en espera nueva) o vaciarlo.

#### Descartar una venta en espera

1. Pulse **«Descartar»** en la fila. El POS pide confirmación:
   **«¿Descartar la venta en espera de <cliente>? No se crea factura ni se mueve stock.»**.
2. Al confirmar (botón **«Sí, descartar»**; la ventana se titula **«¿Descartar la venta en
   espera?»**), el POS llama a `DELETE /pos/parked-sales/:id`: la venta en espera pasa a
   **DISCARDED** y desaparece de la lista; el POS avisa **«Venta en espera descartada»**. **No crea
   factura, no mueve stock ni caja y no genera asiento**; **no es una anulación fiscal** (no hay
   factura que anular), así que **no requiere `pos:cancel`** ni supervisor: usa **`pos:create`** y
   cada cajero descarta **las suyas**; las de otro cajero, solo un supervisor de la terminal. Queda
   como **historia** (no se borra de la base).

#### Si la venta ya no está: retomada, descartada o vencida

Si la venta en espera cambió de estado entre que se listó y que se intenta operar, el backend
responde **409**, el POS muestra el mensaje (banner en el modal y toast de error), **conserva el
carrito que tuviera** y **refresca la lista y el contador**:

| Situación | Mensaje (backend) | Qué hacer |
|---|---|---|
| Ya fue retomada (por usted u otro) | `La venta en espera ya fue retomada.` | Refresque; la venta ya se cargó en otro carrito. No se retoma dos veces |
| Fue descartada (al retomarla o consultarla) | `La venta en espera fue descartada.` | Refresque; la venta ya no está disponible |
| Ya fue descartada (al intentar descartarla de nuevo) | `La venta en espera ya fue descartada.` | Refresque; la venta ya no está disponible |
| Venció (TTL) | `La venta en espera expiró.` | Refresque; vuelva a armar el carrito (no se puede retomar) |
| No existe / es de otra empresa | `La venta en espera no existe.` (404) | Refresque la terminal |

#### Vencimiento (TTL)

- **Ajuste:** `Ajustes → POS → POS — Ventas en espera → «Vencimiento de ventas en espera
  (minutos)»` (`posParkedSaleTtlMinutes`): **default 1440** (24 h), rango **5–10080** (7 días);
  `GET /pos/config.parkedSaleTtlMinutes`. Se edita con `settings` en escritura (§5.8).
- **Al aparcar** se fija `expiresAt = ahora + TTL`. Una venta aparcada **vence a los N minutos**;
  al vencer **desaparece de la lista** y **no se puede retomar** (`La venta en espera expiró.`).
- **Los cambios de TTL aplican a las ventas nuevas**; las ya aparcadas conservan su vencimiento.
  El TTL es **por empresa (tenant)**, no por terminal ni por cajero.
- **Sin cron:** la expiración se resuelve **al listar, retomar o descartar** (marca `EXPIRED`); no
  hay proceso periódico ni purga: las filas vencidas, descartadas y retomadas quedan como
  **historia** en 2.1 (declarado).

#### Alcance y permisos

| Acción | Permiso | Alcance |
|---|---|---|
| **Aparcar** una venta en espera | `pos:create` + **caja abierta** del cajero en la terminal | Crea la venta en espera en la **terminal** del cajero, a su nombre |
| **Listar/ver** ventas en espera | `pos:view` | Por defecto, **las propias de la terminal actual**; con `pos:supervisor` (o `*:*`), **las de todos los cajeros de la misma terminal** («Ver de otros cajeros») |
| **Retomar** una venta en espera | `pos:create` | Las **propias**; las de otro cajero, un **supervisor** de la misma terminal. **No** exige caja abierta en el backend |
| **Descartar** una venta en espera | `pos:create` (no `pos:cancel`; no es anulación fiscal) | Las **propias**; las de otro cajero, un **supervisor** de la misma terminal. **No** exige caja abierta en el backend |
| Configurar el **TTL** | `settings` (escritura) | `posParkedSaleTtlMinutes` |

- **Misma terminal:** una venta en espera pertenece a la **terminal** y al **cajero** que la
  aparcó; el contador, la lista y las acciones trabajan sobre la **terminal activa**. Para operar
  una venta en espera de otra terminal hay que **cambiar primero a esa terminal** (si el usuario
  está asignado a ella; un administrador `*:*` ve todas las activas); si el usuario no está
  asignado y no es admin, el backend responde 403 `No tiene permiso para operar en esta terminal
  POS`. El cajero puede retomar/descartar solo las suyas; un supervisor (`pos:supervisor`/`*:*`)
  ve, retoma y descarta las de la **misma terminal**.
- **Sin permiso nuevo:** no se agrega un permiso al catálogo, al seed ni a la matriz; `CAJERO`,
  `POS_SUPERVISOR` y el admin ya tienen `pos:create`/`pos:view` (§12). **Descartar no es anulación
  fiscal**: no pide `pos:cancel` (que sigue siendo el permiso de anular facturas).

#### Caja, cierre y contabilidad

- **Aparcar no toca la caja:** no crea factura ni cobro ni movimiento de caja; **no entra en el
  arqueo** (esperado, contado, diferencia), en las **ventas del día** ni en el **Reporte de caja**.
  **Cerrar caja no borra las ventas en espera**: quedan en la terminal para cuando el cajero vuelva
  a abrir; el turno cerrado no las suma (cap. 10 §5.3).
- **Al completar la venta retomada**, recién entonces se registra como **cualquier venta del POS**:
  caja/cobros, stock/kardex (FVE), serie, asiento, IVA, CxC si hay crédito y reporte de caja (con
  las reglas de §5.4 a §5.9). El cobro queda en la **sesión en que se completa** la venta. Aparcar,
  retomar y descartar **no exigen la tasa del día**; completar la venta sí (como cualquier venta).
- **Contabilidad:** aparcar, retomar y descartar **no generan asiento**. La venta retomada se
  contabiliza con el **flujo normal** (`POST /pos`) y las reglas ya documentadas (descuento/precio
  manual/crédito/QR). No hay columnas nuevas en la factura; **no hay vínculo** entre la factura y
  la venta en espera (la factura no referencia el carrito aparcado). El `AuditLog` de la venta en
  espera (`POS_PARKED_SALE`: `CREATE` al aparcar, `UPDATE` al retomar, `CANCEL` al descartar, con
  motivo `Descarte de venta en espera`) es **trazabilidad**, no asiento (guía contable §16).

#### Errores y validaciones

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| `Abre la caja para aparcar una venta.` (409) | No hay sesión de caja **abierta** del cajero en la terminal al aparcar. | Abra caja (§3) y vuelva a aparcar; retomar y descartar no la exigen |
| No aparece **«Aparcar venta»** o está deshabilitado | Carrito vacío, sin caja abierta, operación en curso o el usuario no tiene `pos:create`. | Agregue artículos, abra caja y revise el rol |
| `La venta en espera debe tener al menos un artículo.` (400) | Carrito vacío al aparcar (por API). | Agregue al menos un artículo |
| `La venta en espera no puede superar los 200 artículos.` (400) | El carrito supera 200 líneas. | Divida la venta en dos o quite líneas |
| `La nota de la venta en espera no puede superar los 120 caracteres.` (400; en pantalla, antes de enviar: `La nota no puede superar 120 caracteres.`) | La nota (tras recortar) supera 120 caracteres. | Acorte la nota |
| `El total estimado de la venta en espera debe ser un número mayor o igual a cero.` (400) | Total estimado negativo o no finito (por API). | Envíe un total válido; el POS lo calcula del carrito |
| `La línea N: la cantidad debe ser un número mayor a cero.` / `La línea N: el precio debe ser un número mayor o igual a cero.` / `La línea N: el descuento porcentual (discountPct) debe estar entre 0 y 100.` / `La línea N: el descuento por monto no puede ser negativo.` / `La línea N: el descuento no puede superar el bruto de la línea.` / `La línea N pide un precio manual sin motivo: el cambio de precio exige motivo.` / `La línea N pide un precio manual, pero el precio debe ser un número mayor a cero.` / `La línea N: el precio manual (priceOverride) debe ser booleano.` / `La línea N: el descuento automático (autoDiscount) debe ser booleano.` / `La línea N: los campos personalizados deben ser un objeto.` / `La línea N: el artículo (itemId) debe ser un entero mayor a cero.` / `La línea N: <campo> debe ser un entero positivo.` / `La línea N: el precio original debe ser un número mayor o igual a cero.` / `La línea N: la línea debe ser un objeto.` (400) | Línea inválida en la solicitud. | Corrija la línea en el carrito; el backend revalida al aparcar |
| `Las líneas de la venta en espera deben ser un arreglo.` / `Cada línea de la venta en espera debe ser un objeto.` / `La nota de la venta en espera debe ser texto.` / `El total estimado de la venta en espera excede el máximo permitido.` / `El terminal (terminalId) debe ser un entero positivo.` / `El cliente (partnerId) debe ser un entero positivo.` / `El identificador de la venta en espera debe ser un entero positivo.` (400) | Forma o tipo de la solicitud inválida (por API). | Envíe la forma esperada; el POS no produce estos casos |
| `El artículo <code> no está disponible para la venta.` (400; plural `Los artículos <c1>, <c2> no están disponibles para la venta.`) | Una o más líneas usan un artículo no vendible (inactivo/no disponible). | Quite o reemplace la línea; recargue el POS si el artículo cambió de estado |
| `El artículo 999 no existe en este tenant.` / `Los artículos 999, 998 no existen en este tenant.` (400) | La línea referencia un artículo inexistente o de otra empresa. | Corrija el artículo; el carrito no debe traer artículos ajenos |
| `El cliente (ID N) no existe en este tenant.` / `El socio (ID N) no es un cliente válido para el POS.` (400) | El cliente de la venta en espera no existe o no es un cliente. | Seleccione un cliente activo o use el consumidor final |
| `No se puede retomar la venta en espera porque estos artículos ya no están disponibles para la venta: <c1>, <c2>.` (409; `code: POS_PARKED_SALE_ITEMS_UNAVAILABLE`, `unavailableItems`) | Al retomar, uno o más artículos ya no están disponibles; la venta en espera **sigue `ACTIVE`** (todo-o-nada), el POS no reemplaza su carrito y refresca la lista. | Venda el resto con una **venta nueva** y **descarte** la venta en espera original, o descártela y rearme el carrito; no hay retomar parcial |
| `La venta en espera ya fue retomada.` / `La venta en espera fue descartada.` / `La venta en espera ya fue descartada.` / `La venta en espera expiró.` (409) | La venta en espera cambió de estado o venció. | Refresque la lista; si expiró, vuelva a armar el carrito |
| `La venta en espera ya no está activa.` (409, fallback de carrera extrema) | Estado no accionable que no se clasifica en los anteriores; no ocurre en la operación normal. | Refresque la lista; la venta ya no está disponible |
| `La venta en espera no existe.` (404) | La venta no existe o es de otra empresa. | Refresque la lista |
| `Solo un supervisor puede ver las ventas en espera de otros cajeros.` (403) | Se pidió `scope=terminal` sin `pos:supervisor`. | Use un `POS_SUPERVISOR` o un administrador `*:*` |
| `La venta en espera pertenece a otro cajero: solo un supervisor puede operarla.` (403) | Se intentó retomar o descartar la venta en espera de otro cajero sin `pos:supervisor`. | Pida a un supervisor de la misma terminal que la opere |
| `No tiene permiso para operar en esta terminal POS` (403) / `Terminal no encontrado` (404) | El usuario no está asignado a la terminal o la terminal no existe/es de otra empresa. | Asigne la terminal al usuario (**TERMINALES POS ASIGNADAS**); verifique que exista y sea de la empresa |
| `Ámbito (scope) inválido: use "mine" o "terminal".` (400) / `Falta el parámetro terminalId (entero positivo) en la consulta de ventas en espera.` (400) | Parámetros de la consulta inválidos (por API). | Use `scope=mine` o `scope=terminal` y un `terminalId` válido |
| `No hay ventas en espera en esta terminal.` | Estado vacío (no es un error). | Aparque una venta o active «Ver de otros cajeros» (requiere `pos:supervisor`) |
| `No se pudo cargar: <código>` / `No se pudo cargar ninguna línea de la venta en espera…` | Ruta defensiva: el retomar devolvió 200 pero una o todas las líneas no se pudieron resolver (artículo inexistente, inactivo o no vendible). | Revise el carrito; el backend ya consumió la venta en espera. Reemplace las líneas o vuelva a armar la venta |
| `No se pudo guardar la venta en espera.` / `No se pudo retomar la venta en espera.` / `No se pudo descartar la venta en espera.` | Fallback del POS si la respuesta de error no trae mensaje del backend (red, sesión o error inesperado). | Reintente; si persiste, revise la conexión/sesión. Al aparcar o retomar con error, el carrito se conserva |

#### Límites declarados de 2.1

- Aparcar **no reserva stock**: otra venta puede usar el mismo stock mientras la venta está en
  espera; al completar se revalida.
- Retomar **consume** la venta en espera (no se retoma dos veces); si no se completa la venta, el
  carrito queda en el POS y se puede volver a aparcar (nuevo registro).
- La **autorización de supervisor** de precio/descuento **no se guarda**: se pide de nuevo al
  cobrar.
- **No hay edición** de una venta en espera como tal: se retoma y se modifica en el carrito.
- **No hay purga automática** de vencidas, descartadas ni retomadas: quedan como historia.
- Una venta en espera pertenece a **una terminal** y a **un cajero** (salvo supervisor de la misma
  terminal); el ámbito del POS es la **terminal activa** (para otra, cambie de terminal).
- La lista se refresca **al abrir/operar** (sin polling en tiempo real).
- El **TTL es por empresa** (no por terminal ni por cajero).
- **No hay compresión de carrito** ni producto/servicio no vendible.
- **Sin E2E UI completo de Fase 2**: se agrega el spec nuevo (`e2e/pos-parked-sales-ui.spec.ts`,
  no ejecutado en el lote; lo corre el root) y se corren los dirigidos; los gates completos al
  cierre de Fase 2. **Capturas no regeneradas.**
- **Sin vínculo** factura↔venta en espera y **sin columnas nuevas** en la factura.

---

### 5.11 Pedidos y cotizaciones desde el POS

**Qué es.** El POS puede tomar en el mostrador un **pedido** o una **cotización** y convertirlos
después en venta. En la barra del POS se elige el **modo de venta** —**«Vender»** (lo de siempre),
**«Pedido»** o **«Cotización»**— y el carrito se guarda como documento de **Ventas** (un
`SalesOrder` o un `SalesQuotation` con su numeración y sucursal). Crear el pedido o la cotización
**no es vender**: no crea factura, ni mueve stock/kardex, ni cobra o mueve caja, ni consume serie
de factura, ni genera asiento (la cotización sí actualiza `stockQuoted`, regla de Ventas). La venta
nace recién al **convertir a venta** por el camino único `POST /pos`.

| Hace | No hace |
|---|---|
| Guarda el carrito como **pedido** o **cotización** (cliente, líneas, precios, descuentos y precio manual del carrito, nota y, en la cotización, validez) | Crear factura, cobro, movimiento de caja, stock/kardex, serie de factura ni asiento |
| Crea un **documento de Ventas** con su numeración (`SALES_ORDER` / `SALES_QUOTATION`) y **origen POS** | Crear kardex o mover stock físico: el **pedido** compromete existencia (`stockCommitted`, como cualquier pedido de Ventas) y la **cotización** solo actualiza `stockQuoted` (referencial, no bloquea stock) |
| Lo muestra en **«Pedidos y cotizaciones»** de la terminal y en **Ventas → Documentos** | Guardar la autorización de supervisor de precio/descuento (se pide de nuevo al convertir a venta) |
| Permite **«Convertir a venta»** (cargar el pedido al carrito), **«Convertir a pedido»** (cotización) e **«Imprimir»** | Editar el pedido o la cotización desde el POS, cobrar un anticipo o hacer conversión parcial |
| La **cotización** vence de forma **informativa** (`validUntil`) | Bloquear la conversión por vencimiento (el motor re-precio) |

**Dónde está (UI).**

- **Barra del POS:** selector segmentado **«Vender»** / **«Pedido»** / **«Cotización»**
  (`aria-pressed`; grupo «Modo de venta»; por defecto **Vender**) con el icono de ayuda **«Modo
  Pedido y Cotización»** (tema `pos-sales-docs`). **«En espera (N)»**, **«Aparcar venta»** y
  **«Asignar lotes/series»** se muestran **solo en modo Vender** (el pedido y la cotización no
  llevan lote/serie); el resto del carrito (Vaciar, descuento, cambiar precio con supervisor)
  sigue igual. El modo no cambia si hay una operación en curso.
- **Botón «Pedidos y cotizaciones»** en la barra del POS (visible con `pos:view`; tooltip «Pedidos
  y cotizaciones guardados desde el POS de la terminal activa»): abre el modal **«Pedidos y
  cotizaciones»**.
- **Carrito (`pos-cart-drawer`):** el botón primario cambia según el modo: **«Cobrar <total>»**
  (Vender), **«Guardar pedido»** (Pedido) o **«Guardar cotización»** (Cotización). Con el carrito
  **vacío** no se muestra la barra de acciones (se ve «El carrito está vacío» / «Toca un producto
  para agregarlo», como en Vender); con artículos, el botón de guardar está **deshabilitado** si
  hay una operación en curso, no hay **caja abierta** o no hay **cliente**; el tooltip explica por
  qué: «Abre la caja para guardar un pedido» / «Abre la caja para guardar una cotización» o
  «Selecciona un cliente para guardar el pedido» / «Selecciona un cliente para guardar la
  cotización». Habilitado, explica qué hace: «Guardar el carrito como pedido (no crea factura ni
  mueve stock ni caja)» / «Guardar el carrito como cotización (no crea factura ni mueve stock ni
  caja)».
- **Modales:** **«Guardar pedido»** / **«Guardar cotización»** y **«Pedidos y cotizaciones»**.

**Modos de venta**

- **«Vender»:** el flujo de siempre (cobro, «Cobrar», «Aparcar venta», «En espera (N)»; §5).
- **«Pedido»:** el carrito se guarda como pedido de venta; el botón primario es **«Guardar
  pedido»**.
- **«Cotización»:** el carrito se guarda como cotización; el botón primario es **«Guardar
  cotización»** y el modal suma **«Válida hasta (opcional)»**.
- Al salir de **Vender** se limpian los **pagos** y la **excepción de crédito** (un pedido o una
  cotización no lleva pagos). Al **convertir a venta**, el modo vuelve a **«Vender»**.

**Guardar un pedido o una cotización**

1. Elija el **cliente** en el POS (§5.1). Para guardar es **obligatorio** un cliente seleccionado
   (socio de tipo cliente y **activo**): si no hay ninguno, el botón de guardar está deshabilitado
   con el tooltip «Selecciona un cliente para guardar el pedido» / «…la cotización» y, si se
   intenta por otra vía, el POS avisa «Selecciona un cliente para guardar el pedido.» / «…la
   cotización.». El **consumidor final** configurado cuenta como cliente seleccionado si el POS lo
   tiene seleccionado.
2. Arme el carrito (artículos, cantidades, descuentos y precio manual; §5.2, §5.3). Se exige
   **caja abierta** en la terminal, como para vender: sin ella el backend responde **409**
   `Abre la caja para guardar un pedido.` / `Abre la caja para guardar una cotización.` y el POS
   avisa «Abre la caja para guardar un pedido» / «Abre la caja para guardar una cotización». Si no
   hay terminal seleccionada, avisa «Seleccione una terminal antes de guardar un pedido» /
   «Seleccione una terminal antes de guardar una cotización».
3. Pulse **«Guardar pedido»** o **«Guardar cotización»**. Se abre el modal **«Guardar pedido»** /
   **«Guardar cotización»** con el resumen: **Cliente** (o «Consumidor final»), **Artículos**
   («N ítems»; «1 ítem» en singular), **Total estimado** (`Bs <total>`, el total actual del
   carrito; el definitivo lo recalcula el backend), el aviso de alcance y el aviso de que la
   autorización de supervisor no se guarda:
   - Pedido: **«No se crea factura ni se mueve stock ni caja; el pedido queda en Ventas para
     convertirlo a venta.»**
   - Cotización: **«No se crea factura ni se mueve stock ni caja; la cotización queda en Ventas
     para convertirla a pedido o venta.»**
   - Aviso común: **«La autorización de supervisor de precio o descuento no se guarda: al convertir
     la venta se pedirá de nuevo si corresponde.»**
4. Escriba la **Nota (opcional)** (hasta **120** caracteres, con contador «n/120»; si se pasa, «La
   nota no puede superar 120 caracteres.») y, en una **cotización**, la **Válida hasta
   (opcional)** (`date`, mínimo el **hoy del tenant**, con botón para limpiarla; si es anterior a
   la fecha de la cotización, «La validez de la cotización no puede ser anterior a la fecha de la
   cotización.», el mismo literal del backend).
5. Si el carrito tiene una **excepción** que exige supervisor —descuento manual sobre el tope
   (`posLineDiscountMaxPct`), o **precio manual** de un usuario que no puede autorizarlo por sí
   mismo—, el modal muestra el bloque **Autorización de excepción** con las **mismas reglas que la
   venta**: la autoriza un **supervisor** con `pos:supervisor` + `discounts:authorize` o
   `sales:price-override` (el admin `*:*` pasa); un vendedor con solo el permiso específico no
   autoriza. Un usuario con `pos:supervisor` + `sales:price-override` (o admin `*:*`) autoriza su
   propio precio manual sin pedir credenciales; el descuento sobre el tope pide siempre credenciales
   de supervisor. Complete **Usuario del supervisor** y **Contraseña** (y el **Motivo del descuento
   (opcional)** si hay descuento sobre el tope) y pulse **«Autorizar excepción (supervisor)»**; se
   muestra «Excepción autorizada por <usuario>.». El bloque recuerda la regla («Toda excepción la
   autoriza un supervisor») y, con descuento sobre el tope, muestra el aviso «Hay descuentos
   manuales por encima del tope configurado (<tope>%): requieren autorización de un supervisor con
   pos:supervisor + discounts:authorize.»; si el precio manual quedó sin supervisor, «El precio
   manual requiere autorización de supervisor: ingresa de nuevo las credenciales del supervisor
   que lo autorizó. Debe tener pos:supervisor + sales:price-override.». Si falta la autorización,
   el POS no envía y avisa «La excepción requiere credenciales de supervisor.»; los 403/400 de
   supervisor son los mismos de la venta (§5.3). La autorización **no se guarda** en el documento:
   se revalida al convertir a venta.
6. Pulse **«Guardar pedido»** / **«Guardar cotización»** en el pie (o **«Cancelar»**). Mientras se
   envía, el botón muestra «Guardando pedido...» / «Guardando cotización...» y se bloquea el doble
   clic; si el backend rechaza (400/403/409), el error se muestra **dentro del modal**, que **no se
   cierra**, y el carrito se conserva (si es un 401/403 de supervisor, se invalida la autorización
   local para volver a autorizarla).
7. Al guardar: el modal se cierra, el **carrito se vacía** (el **cliente seleccionado se
   conserva**), se limpian pagos, precio manual, descuentos autorizados, excepciones, campos
   personalizados, pedido origen y tipo de factura; el POS avisa con un **toast** **«Pedido
   <código> guardado»** / **«Cotización <código> guardada»** y refresca la lista de documentos si
   está abierta (y la pestaña **Facturas → Pedidos** si está visible). El **modo se conserva** para
   guardar otro documento seguido. La venta **no** se crea: el documento queda en **Ventas** (misma
   numeración y sucursal) y en **«Pedidos y cotizaciones»**.

**Qué guarda y qué valida el backend**

- **Pedido** (`POST /pos/orders`): crea un `SalesOrder` por el motor de Ventas (numeración
  `SALES_ORDER`, sucursal y almacén del motor; `warehouseId` efectivo de la terminal/usuario), con
  `posSessionId`/`posTerminalId` de la sesión/terminal actuales y `createdById` = cajero; `notes` =
  nota (recortada; vacía ⇒ `null`) y `customerRef` opcional. Las líneas traen artículo, cantidad,
  precio, descuentos, precio manual con motivo, indicador de impuesto, almacén, UoM y campos
  personalizados. **No** crea factura, stock/kardex, caja, serie de factura ni asiento. Deja
  `AuditLog` del motor de Ventas (`CREATE`, con la traza de excepciones de precio/descuento como en
  la venta).
- **Cotización** (`POST /pos/quotations`): igual que el pedido y además `validUntil` opcional
  (`YYYY-MM-DD`; si viene, **no anterior** a la fecha de la cotización → 400 `La validez de la
  cotización no puede ser anterior a la fecha de la cotización.`); crea un `SalesQuotation` con
  numeración `SALES_QUOTATION`, **actualiza `stockQuoted`** (regla de Ventas) y es el **único**
  documento que acepta `validUntil` (el pedido no). Su referencia de cliente (`customerRef`) se
  guarda como `referenceNo`, la única referencia de cliente del modelo de cotización.
- **Validaciones comunes:** cliente existente en el tenant, de tipo cliente y **activo**; **1 a
  200** líneas (vacío: `El pedido debe tener al menos un artículo.` / `La cotización debe tener al
  menos un artículo.`); artículo existente y vendible; cantidad > 0; precio ≥ 0; descuento `%`
  0–100 y no mayor que el bruto; precio manual > 0 y con motivo; nota hasta 120; y las reglas de
  excepción de supervisor de la venta (§5.3). Los literales exactos de error están en la tabla de
  esta sección y en §13.
- **Stock y pedido:** el pedido **no mueve stock físico/kardex** (no crea movimiento de
  inventario), pero como **todo pedido de Ventas** **compromete existencia**: suma
  `stockCommitted` y baja el **disponible** (`stockPhysical + stockOrdered − stockCommitted`)
  mientras está abierto; se libera al **entregarlo** o al facturarlo como **venta directa**
  (FVE), y al **cerrarlo o cancelarlo** (en una **FRV** con entrega pendiente sigue comprometido
  hasta la entrega). Con el ajuste
  `validateStockOnSalesOrder` desactivado (por defecto), el alta del pedido **no valida** stock
  (regla de Ventas); con el ajuste activo, sí. La **cotización** solo actualiza `stockQuoted`
  (referencial; no bloquea stock). La **conversión cotización → pedido** valida stock disponible,
  impuestos y precios con el motor de Ventas; la **factura** revalida el stock y mueve el kardex
  al convertir a venta.
- **Auditoría:** la creación del pedido y de la cotización queda en `AuditLog` (`CREATE` del motor
  de Ventas); tanto el **pedido** como la **cotización** POS agregan en `changes.after` la traza de
  las excepciones de precio/descuento (`priceOverrides`/`discountOverrides`) con su `reason`
  legible (mismo formato de 1.3-b); es **trazabilidad**, no asiento.

**La lista «Pedidos y cotizaciones»**

Pulse **«Pedidos y cotizaciones»** en la barra del POS (requiere `pos:view`). El modal **«Pedidos y
cotizaciones»** muestra los documentos **originados en el POS** (`posSessionId != null`) de la
**terminal activa**, pedidos y cotizaciones mezclados, **más recientes primero**
(`GET /pos/sales-docs?terminalId&type=all&limit=20`; el POS pide `limit=20`, máximo del backend
**50**). El modal aclara **«Solo terminal actual · últimos 20 documentos»**. Si no hay terminal
seleccionada, avisa «Seleccione una terminal para ver los pedidos y las cotizaciones» y no abre.

- **Carga:** «Cargando pedidos y cotizaciones...». Si falla: **«No se pudieron cargar los pedidos y
  las cotizaciones.»** y botón **«Reintentar»**.
- **Vacío:** **«No hay pedidos ni cotizaciones del POS en esta terminal.»**.
- **Cada fila** muestra: **tipo** (**Pedido** / **Cotización**), **código**, **fecha**
  (`dd/mm/aaaa`), **total** (`Bs <total>`), **cliente** (o «Consumidor final»), **estado**
  (pedido: Abierto / Confirmado / Cancelado / Cerrado; cotización: Borrador / Enviada / Abierta /
  Parcial / **Convertida en pedido** / Cancelada / Cerrada), el **vencimiento** de la cotización
  (**«Vence: dd/mm/aaaa»** o la etiqueta **«Vencida»**), y en el pedido el tag **«Facturado»**
  (`invoiceStatus=FULL`) o **«Facturado parcial»** (`PARTIAL`).
- **Acciones por fila:** **«Convertir a venta»** (primaria), **«Convertir a pedido»** e
  **«Imprimir»**; al pie **«Cerrar»**. **«Convertir a pedido» solo se pinta en las filas de
  cotización** (en los pedidos no aparece) y, en una cotización no convertible, se muestra
  **deshabilitado** con su tooltip. Una sola acción por vez por fila (doble clic bloqueado) y el
  modal completo queda bloqueado mientras hay una acción en curso. Los tooltips de
  las acciones habilitadas explican qué hacen: «Convertir la cotización en pedido y cargarla al
  carrito», «Cargar el pedido al carrito para cobrarlo», «Crear un pedido con todas las líneas de
  la cotización» e «Imprimir el PDF del documento».
- **Quién puede convertir:** las acciones de conversión se habilitan con `pos:create`; sin él, el
  botón queda deshabilitado con el tooltip **«No tienes permiso para convertir documentos del
  POS»**. **«Imprimir»** sigue disponible con `pos:view`.
- **Si la lista falla al operar** (409/403), el mensaje del backend se muestra como **banner sobre
  la lista** y se refresca la lista; la fila se desbloquea. La lista se refresca al abrirla, al
  guardar un documento y al operar (convertir a pedido, 409). Al cambiar de terminal, la lista se
  cierra y se descarta lo cargado.
- **No hay polling ni filtros** en 2.2: la lista es de la terminal activa y de los últimos 20
  documentos.

**Convertir a venta (pedido o cotización)**

1. En **«Pedidos y cotizaciones»**, pulse **«Convertir a venta»** en la fila. La acción está
   **deshabilitada con tooltip** cuando no aplica:
   - **Pedido ya facturado** (`invoiceStatus` `FULL`/`PARTIAL`): **«El pedido ya está facturado»**.
   - **Pedido cancelado o cerrado**: **«El pedido no se puede facturar»**.
   - **Cotización**: **«La cotización está anulada»** (anulada), **«La cotización está cerrada»**
     (cerrada) o **«La cotización ya fue convertida en pedido»** (`ORDERED`/`PARTIAL`). Una
     cotización **vencida** sí se puede convertir (el motor re-precio).
   - **Otro estado no convertible**: **«La cotización no se puede convertir en pedido»**.
   - Sin `pos:create`: **«No tienes permiso para convertir documentos del POS»**.
2. Si el carrito tiene artículos, el POS pide confirmación: título **«¿Reemplazar el carrito?»**,
   mensaje «Tu carrito tiene N artículos. ¿Reemplazarlo con los de la cotización <código>?» (o
   «…con los del pedido <código>?»; con «1 artículo» en singular), botones **«Sí, convertir a
   venta»** (cotización) / **«Sí, cargar pedido»** (pedido) y **«Cancelar»**. Si cancela, no se
   llama al backend y el carrito actual queda intacto.
3. **Pedido:** el POS carga el pedido al carrito con `GET /sales-orders/:id` (cantidades
   **pendientes**, mismo camino que **Cargar un pedido**, §6), fija el cliente del pedido, enlaza
   **`orderId`** (la factura se enlazará al pedido), limpia pagos y excepciones previas, y deja el
   tipo de factura en directa (el cajero puede cambiarlo en el checkout). Si el pedido ya tiene
   factura activa, el POS lo bloquea con «El pedido <código> ya está facturado (...). No se puede
   facturar dos veces.» y refresca la lista.
4. **Cotización:** primero el POS llama a `POST /pos/quotations/:id/to-order` (convierte **todas**
   las líneas en **un** pedido por el motor de Ventas; todo-o-nada) y luego carga el pedido
   resultante al carrito como en el paso 3. Si la conversión falla (409/403), muestra el mensaje
   del backend, refresca la lista y conserva el carrito.
5. Al cargar: cierra la lista, el **modo vuelve a «Vender»**, cambia a **Productos**, abre el
   **carrito** y avisa: **«Pedido cargado — completa la venta para facturarlo»** o, si vino de una
   cotización, **«Cotización convertida en pedido <código> — completa la venta para facturarla»**.
6. Complete el cobro como cualquier venta (§5.4, §5.5, §5.9): la **factura** nace por el **camino
   único** `POST /pos` con el `orderId`; el asiento se registra **una sola vez** y el stock se mueve
   **una sola vez** (en la **FVE directa** al facturar; en la **FRV**, al entregar) y el pedido
   actualiza su progreso (facturado/entregado). La **cotización** ya quedó **Cerrada** (el motor de
   Ventas la cierra al quedar todas sus líneas pedidas) y no se vuelve a convertir.

**Convertir a pedido (solo cotización)**

1. En **«Pedidos y cotizaciones»**, pulse **«Convertir a pedido»** en una cotización. Se
   deshabilita con tooltip si no es convertible: **«La cotización está anulada»**, **«La
   cotización está cerrada»**, **«La cotización ya fue convertida en pedido»** o **«No tienes
   permiso para convertir documentos del POS»**.
2. El POS llama a `POST /pos/quotations/:id/to-order` con la terminal activa y el almacén efectivo.
   Reutiliza el **motor de conversión de Ventas** (el mismo de **Copiar a → Pedido de venta**):
   crea **un pedido con todas las líneas**, valida stock/impuestos/precios y las reglas del pedido,
   actualiza el estado de la cotización (queda **Cerrada** si se pidió todo) y recalcula
   `stockQuoted` por la regla de Ventas; el pedido nace con `posSessionId`/`posTerminalId`
   actuales, `createdById` = cajero y `quotationId` = la cotización. **Todo-o-nada**; **sin factura
   ni asiento**.
3. Aviso **«Cotización convertida en pedido <código>»** y la lista se refresca: la fila del
   **pedido** aparece (mismo listado) y la cotización queda **Cerrada** (sin nueva conversión). El
   pedido se puede convertir a venta desde esa fila. Si ese pedido se **cancela** en Ventas (sin
   entregas ni facturas), la cotización se **reabre** a **Abierta**, recupera su `stockQuoted` y se
   puede volver a convertir (regla del motor de Ventas).
4. Si falla (409/403), se muestra el mensaje del backend como banner y toast, y se refresca; el
   carrito no se toca.

**Imprimir**

- **«Imprimir»** en la fila pide `GET /pos/sales-docs/:type/:id/pdf?terminalId=<id>` y abre el PDF
  en una pestaña nueva (misma pauta que **Imprimir ticket**). Reutiliza el **mismo generador de
  PDF** que Ventas (`pedido-<código>.pdf` / `cotizacion-<código>.pdf`, `Content-Disposition:
  inline`); acepta `?format=rollo|carta|media-carta` (por defecto **carta**), como el PDF de
  Ventas; exige `pos:view`
  y **no** `sales-orders:view`/`sales-quotations:view`. Solo aplica a documentos **originados en
  el POS de la terminal activa**; para otro documento, 404.
- Si falla la generación: toast **«No se pudo generar el PDF del documento»**. Si no hay terminal
  seleccionada: «Seleccione una terminal antes de imprimir el documento.».
- La impresión de **pedidos y cotizaciones** sigue siendo **PDF desde el navegador** (no pasa por
  el agente ESC/POS): el PDF usa el membrete/formatos de Ventas y el **formato del terminal**
  (`?format=rollo|carta|media-carta`). Con el 2.4 el **ticket, el Corte X y el Cierre Z** pueden
  salir por el **agente local** ESC/POS (§5.13); los documentos de pedido/cotización no.

**Vencimiento de la cotización**

- **«Válida hasta (opcional)»** (`validUntil`, `YYYY-MM-DD`, no anterior a la fecha de la
  cotización): es **informativo**. La lista del POS lo muestra como **«Vence: dd/mm/aaaa»** y, si
  ya pasó respecto del **hoy del tenant**, la etiqueta **«Vencida»**.
- **No bloquea** la conversión ni cambia el estado: una cotización vencida se puede convertir en
  pedido o en venta y el **motor de Ventas re-precio** como ya hace con cualquier cotización
  vencida. No reserva stock ni genera asiento.

**Caja, cierre y contabilidad**

- **Guardar no toca la caja:** no crea factura, cobro ni movimiento de caja; **no entra** en el
  arqueo (esperado, contado, diferencia), en las **ventas del día** ni en el **Reporte de caja**.
  Cerrar caja no los borra: el pedido/cotización queda en la terminal y en Ventas.
- **El cobro es al convertir:** recién al convertir a venta y cobrar en el POS se registra la
  factura, el cobro, el arqueo, el reporte, el stock/kardex (FVE), la serie, el asiento, el IVA y
  la CxC si hay crédito; el cobro queda en la **sesión en que se completa** la venta. Los `POST`
  de **guardar** pedido/cotización y de **convertir** exigen la **tasa del día** como cualquier
  alta de Ventas (si la empresa tiene moneda secundaria y falta la tasa, el backend responde con el
  error de tasa del día); **listar, imprimir y ver** no la exigen.
- **Contabilidad:** crear el pedido/cotización **no genera asiento**; la factura que nace al
  convertir a venta sigue el **asiento único de venta** (FVE directa o FRV). El pedido enlaza
  `orderId`/`orderItemId` y actualiza su progreso, sin un segundo asiento. La cotización mantiene
  `stockQuoted` (referencial, regla de Ventas). La guía contable está en
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §17.

**Alcance y permisos**

| Acción | Permiso | Alcance |
|---|---|---|
| **Guardar pedido / cotización** | `pos:create` + **caja abierta** + **cliente seleccionado** | Documento con origen POS en la **terminal** activa; excepciones con `pos:supervisor` + `discounts:authorize` / `sales:price-override` |
| **Listar** «Pedidos y cotizaciones» | `pos:view` | Solo documentos originados en el POS de la **terminal activa**; últimos 20 (máx. backend 50) |
| **Imprimir** pedido/cotización | `pos:view` | Solo documentos POS de la terminal activa; PDF de Ventas |
| **Convertir a venta / a pedido** | `pos:create` + **caja abierta** | La carga del pedido usa `GET /sales-orders/:id` (`sales-orders:view`; el `CAJERO` lo trae); la lista, el PDF y `to-order` van por `/pos` |
| **Excepciones** (descuento sobre el tope / precio manual) | `pos:create` + **autorizador supervisor** (`pos:supervisor` + `discounts:authorize` / `sales:price-override`, o `*:*`) | Mismas reglas que la venta; la autorización no se guarda y se revalida al convertir |

- **Sin permiso nuevo:** no se agrega un permiso al catálogo, al seed, a la matriz ni al backfill;
  `CAJERO`, `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`. **El cajero no gana
  permisos de Ventas**: `sales-quotations:*` no se le concede y las pantallas de Ventas siguen con
  su matriz; los documentos POS se gestionan en **«Pedidos y cotizaciones»** (endpoints `/pos`).
- **Misma terminal:** la lista y las acciones trabajan sobre la **terminal activa**; para otra,
  cambie de terminal (si el usuario no está asignado y no es admin, el backend responde 403 «No
  tiene permiso para operar en esta terminal POS»; terminal inexistente: 404 «Terminal no
  encontrado»).

**Errores y validaciones**

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| No aparece **Guardar pedido / Guardar cotización** o está deshabilitado | Carrito vacío, sin caja abierta, sin cliente seleccionado u operación en curso; si además el usuario no tiene `pos:create`, el backend rechaza el guardado con 403 («No tienes permiso para … en pos»). | Agregue artículos, abra caja, seleccione un cliente y revise el rol; lea el tooltip del botón |
| `Abre la caja para guardar un pedido.` / `Abre la caja para guardar una cotización.` (409; en pantalla «Abre la caja para guardar un pedido» / «…una cotización») | No hay sesión de caja **abierta** del cajero en la terminal al guardar. | Abra caja (§3) y vuelva a guardar |
| `Abre la caja para convertir la cotización en pedido.` (409) | No hay sesión de caja abierta al convertir una cotización en pedido. | Abra caja (§3) |
| `Selecciona un cliente para guardar el pedido.` / `Selecciona un cliente para guardar la cotización.` (en pantalla) | No hay un cliente seleccionado. | Seleccione un cliente activo (o cree el mínimo con «+ Nuevo cliente», §5.1); el consumidor final configurado cuenta si está seleccionado |
| `El cliente (ID N) no existe en este tenant.` / `El socio (ID N) no es un cliente válido para el POS.` / `El cliente (ID N) no está activo.` (400) | El cliente del pedido/cotización no existe, no es cliente o está inactivo (por API o porque la ficha cambió mientras el POS estaba abierto). | Seleccione un cliente activo; recargue el POS si la ficha cambió |
| `El cliente (partnerId) debe ser un entero positivo.` / `El terminal (terminalId) debe ser un entero positivo.` (400) | Forma inválida de la solicitud (por API). | Envíe el id numérico correcto; el POS no produce estos casos |
| `La validez de la cotización no puede ser anterior a la fecha de la cotización.` (400; también en pantalla) | La **Válida hasta** es anterior a la fecha de la cotización (o tiene formato inválido). | Corrija la fecha o deje el campo vacío |
| `La validez de la cotización debe ser un texto con la forma AAAA-MM-DD.` / `La fecha del documento debe ser un texto con la forma AAAA-MM-DD.` (400) / `La fecha "<valor>" no es un día válido; se espera el día del tenant con la forma AAAA-MM-DD.` / `… no es un día válido del calendario; se espera el día del tenant (AAAA-MM-DD).` (400) | Formato de fecha inválido (por API). | Envíe una fecha `YYYY-MM-DD` válida |
| `La nota del pedido no puede superar los 120 caracteres.` / `La nota de la cotización no puede superar los 120 caracteres.` (400; en pantalla, antes de enviar: `La nota no puede superar 120 caracteres.`) / `La nota del pedido debe ser texto.` / `La nota de la cotización debe ser texto.` (400) | La **Nota (opcional)** (tras recortar) supera 120 caracteres o no es texto (por API). | Acorte la nota |
| `La referencia del cliente (customerRef) no puede superar los 60 caracteres.` / `La referencia del cliente (customerRef) debe ser texto.` (400) | La referencia del cliente (opcional, por API) supera 60 caracteres o no es texto. | Acorte la referencia; el POS no captura este campo |
| `La excepción requiere credenciales de supervisor.` (en pantalla) | El carrito tiene precio manual o descuento sobre el tope y no hay autorización de supervisor. | Autorice la excepción con un supervisor (§5.3) o baje el descuento al tope / quite el precio manual |
| `El pedido debe tener al menos un artículo.` / `La cotización debe tener al menos un artículo.` (400) | Carrito vacío al guardar (por API). | Agregue al menos un artículo |
| `Las líneas del pedido deben ser un arreglo.` / `Las líneas de la cotización deben ser un arreglo.` (400) | El campo `lines` no es un arreglo (por API). | Envíe un arreglo de líneas |
| `El pedido no puede superar los 200 artículos.` / `La cotización no puede superar los 200 artículos.` (400) | El carrito supera 200 líneas. | Divida el documento en dos o quite líneas |
| `El artículo <código> no está disponible para la venta.` / `Los artículos <c1>, <c2> no están disponibles para la venta.` (400) / `El artículo 999 no existe en este tenant.` / `Los artículos 999, 998 no existen en este tenant.` (400) | Una línea usa un artículo inexistente o no vendible. | Quite o reemplace la línea; recargue el POS si el artículo cambió de estado |
| `La línea N: la línea debe ser un objeto.` / `La línea N: el artículo (itemId) debe ser un entero mayor a cero.` / `La línea N: la cantidad debe ser un número mayor a cero.` / `…el precio debe ser un número mayor o igual a cero.` / `…el descuento porcentual (discountPct) debe estar entre 0 y 100.` / `…el descuento por monto no puede ser negativo.` / `…el descuento (Bs …) supera el bruto de la línea (Bs …).` / `La línea N: el precio manual (priceOverride) debe ser booleano.` / `La línea N: el descuento automático (autoDiscount) debe ser booleano.` / `La línea N pide un precio manual sin motivo: el cambio de precio exige motivo.` / `La línea N pide un precio manual, pero el precio debe ser un número mayor a cero.` / `La línea N: el precio original debe ser un número mayor o igual a cero.` / `La línea N: los campos personalizados deben ser un objeto.` / `La línea N: <campo> debe ser un entero positivo.` y demás validaciones de línea (400) | Línea inválida en la solicitud (mismos literales de la venta y de la venta en espera; §5.10). | Corrija la línea en el carrito; el backend revalida al guardar |
| `El descuento manual de la línea <n> (<pct>%) supera el tope del cajero (<cap>%): requiere autorización de supervisor (pos:supervisor + discounts:authorize).` / `La línea <n> pide un precio manual y su usuario no es supervisor (pos:supervisor + sales:price-override); requiere autorización de supervisor.` (403) / `Se requiere autorización de supervisor (usuario y contraseña) para esta operación de POS` (400) / `Credenciales del supervisor inválidas` (401) / `El usuario no tiene permisos de supervisor de caja` (403) / `El supervisor no tiene permiso para autorizar descuentos manuales sobre el tope (discounts:authorize).` / `El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).` (403) | Excepción sin autorizador supervisor válido (mismas reglas y literales que la venta; §5.3). | Pida las credenciales de un `POS_SUPERVISOR` con `pos:supervisor` + `discounts:authorize` / `sales:price-override` (o admin `*:*`); la autorización no se guarda en el documento |
| `La terminal POS tiene configurado el almacén "<código> (<nombre>)"; el pedido debe usar ese almacén.` / `…; la cotización debe usar ese almacén.` / `La línea N pide el almacén (ID X); la terminal POS tiene configurado el almacén "…" y el pedido debe usar ese almacén.` / `…y la cotización debe usar ese almacén.` (400) | Se intentó guardar con un almacén distinto al configurado en la terminal (por API o con una línea que lo sobrescribe). | Use el **almacén de la terminal** (el POS lo toma solo); si la línea trae otro, quítelo o cambie la configuración de la terminal (§2) |
| `El pedido POS requiere un almacén (warehouseId)` / `La cotización POS requiere un almacén (warehouseId)` (400) / `El almacén (warehouseId) debe ser un entero positivo.` (400) | La terminal no tiene almacén configurado y el usuario no tiene almacén por defecto, o el `warehouseId` no es válido (por API). | Asigne **Almacén por defecto** en la ficha del usuario (de la sucursal del terminal) o configure el **Almacén** en la terminal (§2) |
| `La sucursal (branchId) es obligatoria.` (400) | Ni la terminal ni el usuario tienen sucursal; el documento no puede nacer. | Asigne **Sucursal por defecto** al usuario o sucursal a la terminal (§2) |
| `La cotización no es una cotización del POS de esta terminal.` (404) | Se intentó convertir una cotización que no nació en el POS de esa terminal (o es de otra terminal/empresa). | Convierta solo cotizaciones que figuren en **«Pedidos y cotizaciones»** de la terminal activa; use la pantalla de Ventas para las demás |
| `La cotización está anulada y no se puede convertir en pedido.` / `La cotización está cerrada y no se puede convertir en pedido.` / `La cotización ya fue convertida en pedido.` / `La cotización no tiene artículos para convertir en pedido.` (409) | La cotización no es convertible: anulada, cerrada, ya convertida (`ORDERED`/`PARTIAL` o con pedidos previos) o sin líneas. En la lista el botón se deshabilita antes con el tooltip «La cotización está anulada» / «La cotización está cerrada» / «La cotización ya fue convertida en pedido». | No la convierta de nuevo; si necesita otro pedido, créelo desde el POS o en Ventas. Si el pedido que la consumió se **cancela** en Ventas, la cotización se reabre y se puede volver a convertir |
| `La cotización está anulada` / `La cotización está cerrada` / `La cotización ya fue convertida en pedido` (tooltip de **Convertir a venta** / **Convertir a pedido**) | La cotización no es convertible: anulada, cerrada o ya convertida (`ORDERED`/`PARTIAL`). | No la convierta de nuevo; si necesita otro pedido, créelo desde el POS o en Ventas |
| `El pedido ya está facturado` / `El pedido no se puede facturar` (tooltip de **Convertir a venta**) | El pedido tiene factura (`FULL`/`PARTIAL`) o está cancelado/cerrado. | Use la factura existente o no lo cargue |
| `El pedido <código> ya está facturado (...). No se puede facturar dos veces.` | El pedido tiene una factura activa; el POS bloquea la carga. | Use la factura existente; no cargue el pedido de nuevo |
| `No se puede facturar un pedido cancelado` (400, `POST /pos` con `orderId`) | Se intentó cobrar un pedido cancelado. | No lo facture; use otro pedido o una venta nueva |
| `Stock disponible insuficiente para "<artículo>": disponible X, solicitado Y` / `Cantidad excede lo disponible` (400, conversión cotización → pedido) | La conversión reutiliza el motor de Ventas, que valida el stock disponible y las cantidades pendientes de la cotización. | Reponga stock o reduzca la cantidad; si es una cotización, ajuste sus líneas en Ventas |
| `Stock insuficiente para "<artículo>": disponible X, solicitado Y` (400; solo si el ajuste `validateStockOnSalesOrder` está activo) | El pedido del POS valida stock al guardarse porque la empresa activó esa validación de Ventas. | Reponga stock o reduzca la cantidad; o pida revisar el ajuste `validateStockOnSalesOrder` |
| `El documento no es un documento del POS de esta terminal.` (404) / `El tipo de documento debe ser "order" o "quotation".` (400) / `El identificador del documento debe ser un entero positivo.` (400) | Se pidió el PDF de un documento que no nació en el POS de esa terminal, con un tipo inválido o con un id inválido. | Imprima solo desde **«Pedidos y cotizaciones»** de la terminal activa; use Ventas para los demás documentos |
| `Falta el parámetro terminalId (entero positivo) en la consulta de pedidos y cotizaciones del POS.` / `Tipo de documento inválido: use "all", "order" o "quotation".` / `El límite (limit) debe ser un entero positivo.` (400) | Parámetros inválidos de `GET /pos/sales-docs` (por API). | Use `terminalId` válido, `type` = `all`, `order` o `quotation`, y `limit` entero positivo; un `limit` mayor que **50** se acota a **50** (no da error) |
| `No tienes permiso para convertir documentos del POS` (tooltip) | El usuario no tiene `pos:create`. | Pida el rol con `pos:create` (§12) |
| `No hay pedidos ni cotizaciones del POS en esta terminal.` | Estado vacío (no es un error). | Guarde un pedido o una cotización desde el POS, o cambie a la terminal donde se crearon |
| `No se pudieron cargar los pedidos y las cotizaciones.` | Falló la carga de la lista (red, sesión o terminal). | Pulse **Reintentar**; si persiste, revise la conexión/sesión |
| `Seleccione una terminal antes de guardar un pedido.` / `Seleccione una terminal antes de guardar una cotización.` / `Seleccione una terminal antes de convertir el documento.` / `Seleccione una terminal antes de convertir la cotización.` / `Seleccione una terminal antes de imprimir el documento.` (en pantalla) | No hay una terminal seleccionada en el POS (el aviso de apertura de modal/lista va sin punto y los de acción con punto). | Seleccione la terminal activa en la barra del POS y repita la acción |
| `No se pudo guardar el pedido.` / `No se pudo guardar la cotización.` / `No se pudo convertir la cotización en pedido.` / `No se pudo convertir el documento en venta.` / `Error al cargar el pedido` | Fallback del POS si la respuesta de error no trae mensaje del backend. | Reintente; el modal o la lista conservan el estado; si persiste, revise la conexión/sesión. Al guardar, el carrito se conserva |
| `No se pudo generar el PDF del documento` | Falló la generación/descarga del PDF. | Reintente; si persiste, revise la conexión o pida el PDF desde Ventas (si tiene permiso) |
| `Terminal no encontrado` (404) / `No tiene permiso para operar en esta terminal POS` (403) | La terminal no existe o es de otra empresa, o el usuario no está asignado a ella. | Asigne la terminal (**TERMINALES POS ASIGNADAS**) y verifique que exista y sea de la empresa |

**Límites declarados de 2.2**

- **Sin cobro ni anticipo** en el pedido ni en la cotización: el cobro (efectivo, tarjeta,
  transferencia, QR, abono o crédito) es al **convertir a venta** en el POS.
- **Sin edición desde el POS:** el pedido se edita en **Ventas** (documento, con permisos de
  Ventas) o se ajusta al cargarlo al carrito para convertirlo a venta (cantidades del carrito); la
  cotización no se edita desde el POS.
- **Sin conversión parcial** desde el POS: `to-order` convierte **todas** las líneas en **un**
  pedido; la carga al carrito usa las cantidades pendientes y el checkout factura lo que se cobre
  (la factura parcial se refleja en `invoiceStatus` del pedido).
- **Vencimiento informativo:** no bloquea ni cambia el estado; el motor re-precio al convertir.
- **Lista acotada:** solo documentos **originados en el POS** de la **terminal activa** y
  **recientes** (20 por defecto, máx. 50); sin filtros, sin búsqueda ni polling en 2.2.
- **Sin edición del carrito desde la lista:** para cambiar líneas, cargue el pedido al carrito.
- **Sin impresión ESC/POS de pedidos/cotizaciones:** se imprimen por **PDF** (formato del
  terminal) desde el navegador; el **ticket, Corte X y Cierre Z** sí pueden ir por el **agente
  local** desde el **2.4** (§5.13).
- **Sin cambios de RBAC de Ventas:** la matriz y las pantallas de Ventas no cambian.
- **Tasa del día:** guardar un pedido/cotización y convertir exigen la **tasa del día** (sus
  `POST` están bajo el guard de tasa, igual que el alta de Ventas); **listar, imprimir y ver** no.
- **Traza de excepciones:** las excepciones de precio/descuento del carrito quedan en el
  `AuditLog CREATE` del **pedido** o de la **cotización** (`priceOverrides`/`discountOverrides` y
  `reason` legible, como en la venta); es trazabilidad, no asiento.
- **El pedido no mueve stock físico, pero sí compromete existencia** (`stockCommitted`, como todo
  pedido de Ventas; se libera al entregarlo o facturarlo como venta directa y al cerrarlo o
  cancelarlo; en una FRV sigue comprometido hasta la entrega); con `validateStockOnSalesOrder`
  activo valida stock al guardarse. La **conversión cotización →
  pedido** valida stock, impuestos y precios; la **factura** revalida el stock y mueve el kardex
  una sola vez; la **cotización** mantiene `stockQuoted` (referencial).
- **Un rol armado solo con `pos:*`** (sin `sales-orders:view`) puede listar, imprimir y convertir a
  pedido, pero **no cargar el pedido al carrito** (la carga usa `GET /sales-orders/:id`); el
  `CAJERO` del seed ya trae `sales-orders:view`.
- **Sin E2E UI completo de Fase 2**: se agrega el spec nuevo (`e2e/pos-sales-docs-ui.spec.ts`, no
  ejecutado en el lote; lo corre el root) y se corren los dirigidos. **Capturas no regeneradas.**

---

### 5.12 Propina en el checkout (Incremento 2.3 de Fase 2)

**Qué es.** La **propina** es un importe que el cliente deja al personal. En el POS se registra
como **un solo importe** (`tipAmount`) **sobre el total de la venta** (con IVA incluido) y con su
**forma de pago propia** (`tipPaymentMethod`: **Efectivo**, **Tarjeta**, **Transferencia** o
**QR**; por defecto **Efectivo**). **Se cobra aparte del total de la factura**: los pagos de la
venta siguen cubriendo **exactamente el total de la factura**; el cliente paga `Total + Propina`.
La propina es **ingreso de la empresa** (no un pasivo) y **no se reparte** entre el personal en
2.3. Se registra en la misma factura del POS: no hay un documento comercial aparte.

| Hace | No hace |
|---|---|
| Registra la propina en el checkout como **importe único**, con botones rápidos **5 % / 10 % / 15 % / Sin propina** y **forma de pago** propia | Cambiar el **total de la factura**, su IVA, su base imponible ni los libros |
| Muestra **Total venta**, **Propina** y **Total a pagar** (`total + propina`) | Crear un **cobro** (`IncomingPayment`), una `PaymentReconciliation`, un `DocumentLink` ni mover `paidAmount`, `balanceDue` o el saldo del socio |
| Suma la propina a la cuenta de cobro de su medio (**Caja** para efectivo; **Banco** para tarjeta, transferencia y QR) y la acredita a **ingresos por ventas** en el asiento de la factura | Tocar **CxC**, IVA, ICE, IT o COGS; no crea cuenta, `EntryType` ni mapeo nuevo |
| La **propina en efectivo** entra al cajón y al **esperado**; la de tarjeta/transferencia/QR se concilia por su método | Entrar en el arqueo por otro medio que no sea **efectivo** |
| Se imprime aparte en el **ticket/PDF** (**Propina:** y **Total a pagar:**) y en el modal **Devolver / Acreditar** (post-venta) | Cambiar el **PDF con propina 0** (se ve igual que antes) |

**Dónde está (UI).**

- **Bloque Propina** dentro de **Finalizar Venta** (checkout), en la misma pantalla donde se
  eligen **Tipo de factura** y **Métodos de Pago**.
- **Monto de la propina:** campo **«Monto de la propina (Bs)»**, editable, con **0** por defecto;
  admite hasta **2 decimales** y no puede ser negativo. Junto al campo están los botones rápidos
  **5 %**, **10 %**, **15 %** y **Sin propina** (con descripciones «Calcular el 5 % del total de
  la venta» / «…10 %…» / «…15 %…» y «Quitar la propina (queda en 0)»): calculan el porcentaje sobre
  el **total de la venta** redondeado al centavo y llevan el resultado al campo; después el monto
  se puede **editar a mano** (el botón no se «fija»).
- **Forma de pago de la propina:** selector **Efectivo** (por defecto), **Tarjeta**,
  **Transferencia** o **QR**. Se muestra cuando la propina es mayor que 0. La propina **no pide
  una referencia propia** (no crea un cobro): la **Referencia** es la del pago de la venta si se
  cobra por tarjeta, transferencia o **QR** (en QR es obligatoria, §5.7).
- **Resumen:** **Total venta** (el total de la factura, sin propina), **Propina** y **Total a
  pagar** (`total + propina`). Debajo se muestra el aviso
  **«La propina se cobra aparte del total de la venta y se registra con su forma de pago.»**; con
  **Efectivo**, además, **«Recibes Bs X de propina en efectivo.»**. También verá el recordatorio
  **«Los pagos de la venta siguen cubriendo el total de la venta; el vuelto no cambia.»**.
- **Post-venta (Devolver / Acreditar):** el modal **Devolver / Acreditar** muestra **Propina**
  (con su forma de pago entre paréntesis) y **Total a pagar** cuando `tipAmount > 0`; sin propina
  se ve como hasta ahora. El modal **¡Venta Exitosa!** no cambia (muestra el total de la venta).
- El **bloque Propina** queda **deshabilitado con su motivo visible** cuando no se admite
  (venta a crédito, factura de reserva o venta menor; ver «Cuándo no se admite»). Mientras la
  restricción esté activa, la propina **efectiva** es **0** y **no se envía** en el payload; si la
  restricción se quita en el mismo checkout, el monto que siga en el campo vuelve a contar.

**Cómo se calcula y qué se envía**

- **Base del cálculo:** el **total de la venta** (el mismo que muestra **Total venta**, con
  descuentos y precio manual ya aplicados). Los botones calculan `round(total × pct, 2)`; el
  importe final es el que quede en el campo (editable).
- **Total a pagar** = `total de la venta + propina`. Es el importe que paga el cliente; el
  **vuelto** y la validación de pagos siguen calculándose contra el **total de la venta**, no
  contra el Total a pagar.
- **Payload de `POST /pos`:** `tipAmount` (número ≥ 0, hasta 2 decimales) y `tipPaymentMethod`
  (`cash` | `card` | `transfer` | `qr`, solo si `tipAmount > 0`). Si la propina es **0**, el
  método se ignora y no se envía (o se envía `null`).
- **Reset:** la propina arranca en **0** y **Efectivo** cada vez que se abre **Finalizar Venta**,
  al **completar** la venta o pulsar **Nueva Venta**, al **vaciar** el carrito, al **cambiar de
  modo** (**Pedido** / **Cotización**), al **aparcar** una venta, al **cargar un pedido** y al
  **repetir una venta**. La **venta en espera** y el **pedido/cotización** no guardan propina.

**Cuándo no se admite**

La propina se **deshabilita en el checkout** (con el motivo visible) y el **backend responde 400**
con el mismo literal si la solicitud la incluye igual:

| Situación | Motivo / mensaje (checkout y backend) |
|---|---|
| La venta tiene **algún pago a crédito** (`credit`), aunque sea parcial | **«La propina no se admite en ventas a crédito.»** |
| La factura es **de reserva** (**Factura con entrega pendiente** / FRV, `isReserve = 'Y'`) | **«La propina no se admite en facturas de reserva.»** |
| Es una **venta menor** (Art. 16, `isMinorSale`) | **«La propina no se admite en ventas menores.»** |

Si coinciden dos o tres restricciones, el motivo que se muestra sigue el orden **crédito →
reserva → venta menor** (el mismo del backend).

El **Abono del cliente** (anticipo) **no** es crédito: una venta pagada con **Abono del cliente**
(y, si queda saldo, con efectivo u otro medio) **sí** admite propina. Solo el pago **Crédito
(fiado)** la prohíbe.

No hay **tope** ni **motivo** obligatorio; no hay propina **por ítem**; no se captura en
**pedidos ni cotizaciones** (no cobran) ni **fuera del POS** (**Ventas**).

**Validaciones**

- **Mismos literales en pantalla y en el backend (400):** **«La propina (tipAmount) debe ser un
  número mayor o igual a cero.»**, **«La propina no puede tener más de dos decimales.»**, **«La
  propina requiere indicar la forma de pago (cash, card, transfer o qr).»** y **«La forma de pago
  de la propina no es válida: use cash, card, transfer o qr.»**. En pantalla el error se muestra
  en el campo y bloquea **Completar Venta**; el backend revalida los mismos casos (monto ≥ 0,
  hasta 2 decimales, método obligatorio y válido si hay propina).
- Si `tipAmount` no viene, vale **0**; si vale **0**, el método se ignora (se persiste `null`);
  un método en blanco con propina > 0 cuenta como faltante.
- El backend evalúa las **prohibiciones** después de conocer `isReserve`, `hasCredit` y
  `isMinorSale`; una propina en esos casos se rechaza con 400 y la venta **no se registra** (el
  checkout queda abierto y el carrito intacto, como cualquier error de §5.9).

**Qué guarda y qué no**

- La factura guarda `tipAmount` y `tipPaymentMethod` (`CASH`, `CARD`, `BANK_TRANSFER` o `QR`;
  `null` si no hay propina). El **total de la factura** (`SaleInvoice.total`), `paidAmount`,
  `balanceDue` y la **CxC** **no** cambian por la propina.
- La propina **no** crea `IncomingPayment`, `PaymentReconciliation` ni `DocumentLink`; no se aplica
  a la factura ni mueve el saldo del socio. Los pagos reales + el crédito siguen cuadrando
  **exactamente** contra el total de la factura (§5.5).
- La respuesta de `POST /pos` devuelve `tipAmount`, `tipPaymentMethod` y `totalToPay` (`total +
  propina`, solo de **presentación**); `tipPaymentMethod` viaja como el **enum persistido en
  MAYÚSCULAS** (`CASH`, `CARD`, `BANK_TRANSFER`, `QR`). `GET /pos/invoices/:id/post-sale`
  (`getPostSale`) devuelve `tipAmount` y `tipPaymentMethod` (enum persistido, que el modal muestra
  como **Efectivo**, **Tarjeta**, **Transferencia** o **QR**) en la factura para que el modal
  **Devolver / Acreditar** (post-venta) muestre **Propina** y **Total a pagar**.

**Contabilidad**

- La propina agrega **dos líneas al mismo asiento de la factura** (no hay asiento aparte): **débito**
  a la cuenta de cobro del medio de la propina (**Caja** `INCOMING_PAYMENT / CASH` para efectivo;
  **Banco** `INCOMING_PAYMENT / BANK` para tarjeta, transferencia y **QR**, con la misma resolución
  que los cobros) y **crédito** a
  **ingresos por ventas** (`SALES_REVENUE` del mapeo; en líneas de servicio con cuenta capturada,
  el crédito de la propina va a la cuenta de ingresos del mapeo), por `tipAmount`, con descripción
  **`Factura Venta <código> — Propina`**.
- **No** toca CxC, IVA, ICE, **IT** ni COGS; la propina **no** integra la base de IVA ni el total
  de la venta. El **IT (3 %)** se calcula sobre el **total de la factura**, **no** sobre `total +
  propina`. El asiento **cuadra**: débitos = créditos = `total + tipAmount` (la parte de la venta
  sigue igual y las dos líneas de propina se compensan entre sí).
- **Sin cuenta, `EntryType` ni mapeo nuevo**; sin backfill de cuentas. Los llamadores de
  **Ventas** (`sale-invoices`) pasan propina **0** y no cambian. El **análisis del asiento** está
  en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §18.

**Arqueo, Corte X/Z y reporte de caja**

- El arqueo de la sesión publica `tipsTotal` (Σ `tipAmount` de las facturas **activas** del turno)
  y `cashTips` (Σ de la propina con `tipPaymentMethod = CASH`). **Ventas totales** sigue siendo
  Σ `total` **sin** propina.
- **Efectivo esperado** = apertura + efectivo imputado (cobros CASH + **`cashTips`**) + movimientos
  netos. La **propina en efectivo** entra al esperado; la de tarjeta, transferencia o **QR** **no**
  (se ve en su método). El **desglose por método** incluye la propina en el método que
  corresponde (el importe del método = cobros + propinas).
- El **PDF** del **Corte X** y del **Cierre Z** muestra **Propinas:** y **Propinas en efectivo:**
  (y la columna **Propinas** del desglose) y el esperado incluye la propina en efectivo. La
  **pantalla** del detalle/cierre **no** agrega una fila «Propinas» aparte: el efectivo esperado
  y el **Monto** por método ya la incluyen. El **Reporte de caja** publica `totals.tips`,
  `byCashier.tips`, `byMethod[].tips` y `cashSales` con la propina en efectivo en su **API**, su
  **CSV** y su **PDF**; en la pantalla del reporte no hay columna «Propinas» aparte (el
  **Efectivo**, el **Esperado** y el **Monto** por método ya la incluyen). **Ventas totales** y
  `salesTotal` siguen **sin** propina. Detalle en §8.4, §10.3 y
  [cap. 10 §5.5](10-tesoreria.md#55-propina-en-la-caja-arqueo-corte-xz-y-reporte-de-caja).

**Anulación vs Nota de Crédito**

| Corrección | ¿Revierte la propina? | Qué pasa |
|---|---|---|
| **Anular** la factura (con supervisor, dentro del plazo; §7.3) | **Sí** | La anulación revierte el asiento **completo** (incluidas las líneas de propina) y los cobros aplicados; la factura pasa a **CANCELADA** y deja de contar en el arqueo (la propina en efectivo ya no suma). |
| **Nota de Crédito** parcial o total (POS o Ventas; §7.4) | **No** | La NC acredita importes, IVA y CxC de la venta; la propina **no se revierte** y sigue en la factura, en el arqueo y en el reporte. Regla: la propina corresponde al servicio ya prestado; solo la anulación la revierte. |

**Permisos**

**No hay permiso nuevo** ni cambios de matriz, seed, backfill o catálogo: la propina la registra y
edita el **cajero** en el checkout con **`pos:create`** antes de completar la venta. **Anular** y
**NC** siguen con las reglas y permisos de hoy (§12); el reporte y el arqueo, con los actuales
(`pos:supervisor` para el reporte y el arqueo ciego). **No hay ajuste nuevo ni interruptor por
empresa**: la propina está **siempre disponible** en el checkout del POS.

**Ejemplo**

Venta POS de **Bs 113,00** (neto Bs 100,00 + IVA 13 % Bs 13,00), con **Bs 113,00 en efectivo** y
una **propina de Bs 11,30 (10 %)** en **efectivo**:

- **Total venta** Bs 113,00; **Propina** Bs 11,30; **Total a pagar** Bs 124,30. Los pagos de la
  venta cubren Bs 113,00 (no Bs 124,30); la propina se cobra aparte.
- **Asiento de la factura:** Dr CxC 113,00 / Cr Ventas 100,00 + Cr IVA 13,00; y por la propina:
  **Dr Caja 11,30 / Cr Ventas 11,30**. Débitos 124,30 = créditos 124,30.
- **Cobro de la venta (efectivo):** Dr Caja 113,00 / Cr CxC 113,00.
- **Arqueo del turno:** `tipsTotal` Bs 11,30; `cashTips` Bs 11,30; el **efectivo esperado** suma
  Bs 113,00 + Bs 11,30 = **Bs 124,30** (más el saldo inicial y los movimientos). **Ventas
  totales** = Bs 113,00.
- **Ticket/PDF:** muestra **Propina:** 11.30 y **Total a pagar:** 124.30 (el PDF formatea los
  importes con punto decimal); el total de la factura sigue siendo Bs 113,00.

Si la propina de Bs 11,30 se cobrara con **Tarjeta**, el asiento sería **Dr Banco 11,30 / Cr
Ventas 11,30** (la tarjeta comparte el mapeo de Banco con la transferencia y el QR) y el
**efectivo esperado** no subiría (seguiría en Bs 113,00); la propina aparecería en el método
**Tarjeta**.

**Límites declarados de 2.3**

- **No se reparte** entre el personal: es ingreso de la empresa; no hay cuenta de pasivo,
  `EntryType` ni mapeo nuevos.
- **Sin tope, sin motivo y sin propina por ítem:** es un monto único sobre el total de la venta.
- **Sin propina en ventas a crédito, facturas de reserva ni ventas menores.**
- **Sin propina fuera del POS** (**Ventas** no la captura) y **sin propina en pedidos ni
  cotizaciones** (no cobran; la propina se registra al convertirlos a venta).
- **Sin ajuste ni interruptor por empresa:** la propina está siempre disponible en el checkout.
- **La NC no revierte la propina**; solo la **anulación** de la factura la revierte.
- **Sin reembolso de la propina por una vía propia:** se revierte con la anulación de la factura;
  no hay un documento ni un movimiento de caja específico de propina.
- **Sin `totalToPay` en el arqueo/reporte:** la propina se publica aparte (`tipsTotal`/
  `cashTips` en el PDF/API del arqueo y `tips` en el CSV/PDF/API del reporte), nunca sumada a
  **Ventas totales** / `salesTotal`.

---

### 5.13 Impresión y cajón (Incremento 2.4 de Fase 2)

**Qué es.** El POS puede imprimir el **ticket**, el **Corte X**, el **Cierre Z** y una **prueba
de impresión** de dos maneras elegidas **por terminal**; el **cajón**, si la terminal lo tiene
habilitado, se abre **siempre por el agente local** (aunque se imprima por PDF):

| Transporte (`printTransport`) | Qué hace | Cuándo usarlo |
|---|---|---|
| **`BROWSER`** (**Navegador / PDF**, por defecto) | Genera el **PDF** y lo abre en el navegador; se imprime desde allí al **driver del sistema** (USB, Bluetooth o red) | Cualquier impresora; **carta** y **media carta**; **Zebra por su driver** (si solo habla ZPL); cuando no se usa impresora térmica ESC/POS |
| **`AGENT`** (**Agente local (ESC/POS)**) | El backend arma **bytes ESC/POS en crudo** (rollo **58** u **80** mm) y el POS los manda al **agente local** (`pos-print-agent/`), que imprime y abre el **cajón** | Impresora térmica **compatible ESC/POS** de rollo 58/80 mm, con o sin cajón |

El **agente local** es un proceso Node sin dependencias que corre en la PC de caja
(`http://127.0.0.1:17890` por defecto) y habla **ESC/POS**; su instalación, opciones, orígenes
CORS, modo emulador (`--dry-run`), verificación y límites están en la
[guía del agente de impresión](../guides/guia-agente-impresion-pos.md).

| Hace | No hace |
|---|---|
| Imprime el ticket, el Corte X, el Cierre Z y la prueba por **ESC/POS de rollo** (agente) o por **PDF** (navegador) | Cambiar **importes**, IVA, total, propina, stock/kardex, arqueo ni asientos: el contenido es el mismo del PDF (un solo generador de datos); imprimir no crea asiento |
| Abre el **cajón** por el agente cuando la terminal lo tiene habilitado (en cada cobro y con el botón manual) | Abrir el cajón si la terminal no tiene cajón, o sin sesión abierta, o en una terminal con `drawerOnEverySale = false` si es automático |
| **Audita** cada apertura ordenada (`POS_DRAWER_OPEN`) con su `source`, `invoiceId`, sesión, terminal y motivo | Auditar el éxito **físico** del pulso (lo reporta el agente al navegador); no hay un segundo registro por el pulso |
| Cae al **PDF** equivalente y avisa si el agente falla o no está; **no bloquea** la venta ni el diálogo de éxito | Imprimir **ZPL** (Zebra nativa), imprimir **carta/media carta** por ESC/POS, ni reintentar/encolar trabajos |
| Imprime el ticket con el **botón** existente (no automático al cobrar); el **cajón** sí es automático según la configuración | Auto-imprimir el ticket al completar la venta |

**Regla de transporte y modo.** El backend decide el **modo** en `POST /pos/print-jobs`
(`pos:create` + terminal accesible):

| Situación | Modo | Resultado |
|---|---|---|
| Terminal `BROWSER` (o sin configurar) | `browser` | PDF del documento/prueba (en el formato del terminal) |
| Terminal `AGENT` + formato efectivo **rollo** + `kind` `ticket`, `corte-x`, `cierre-z` o `test` | `agent` | `bytesBase64` ESC/POS (rollo 58/80) y el POS llama al agente |
| Terminal `AGENT` + formato **carta** o **media carta** | `browser` | PDF (el agente solo imprime rollo ESC/POS) |
| `forceBrowser: true` (fallback o forzado) | `browser` | PDF del documento/prueba |
| El agente falla o no está en modo `agent` | **fallback** | El POS reconsulta con `forceBrowser: true`, abre el PDF y avisa |

**Dónde está (UI).**

- **Configuración de la terminal:** `Ventas → Punto de venta → Terminales POS` → editar →
secciones **Configuración de venta e impresión** (formato de impresión) y **Impresión y cajón**
  (transporte, impresora, impresora del cajón, URL del agente, ancho del rollo, copias, cajón y
  apertura en cada cobro) — campos en §2. El botón **«Probar impresión»** está en edición.
- **POS:** botón **«Abrir cajón»** en la cabecera/barra, visible si la terminal activa tiene
  **La terminal tiene cajón**; deshabilitado con el tooltip **«Abre la caja para abrir el cajón»**
  si no hay sesión abierta.
- **Ticket:** **Imprimir ticket** en **¡Venta Exitosa!** y **Ver/Imprimir** en la factura/reserva
  (§5.9, §7.1).
- **Corte X / Cierre Z:** **Corte X** y **Imprimir cierre (Z)** / **Reimprimir cierre (Z)**
  (§8.2, §8.3, §8.5).
- **Ayuda:** tema **«Impresión y cajón»** (`pos-printing`) del Centro de ayuda.

**Configuración por terminal (resumen).** Los campos y valores están en §2:
`printTransport` (**Navegador / PDF** por defecto, o **Agente local (ESC/POS)**),
`printerName` (vacío = predeterminada), `drawerPrinterName` (vacío = la misma),
`printAgentUrl` (por defecto `http://127.0.0.1:17890`), `paperWidth` (**80 mm** por defecto o
**58 mm**; solo ESC/POS), `printCopies` (**1..3**; por defecto 1), `drawerEnabled` (desactivado
por defecto) y `drawerOnEverySale` (activado por defecto; deshabilitado si no hay cajón). El
**formato de impresión** (`printFormat`) admite **Rollo**, **Carta** y **Media carta** (sin
formato, **rollo**).

**«Probar impresión».** En edición del terminal, el botón **«Probar impresión»** manda
`POST /pos/print-jobs` con `{ kind: 'test', terminalId }` usando la configuración **guardada** de
la terminal. Si el modo es `agent`, el POS manda la prueba al agente y, si falla, reintenta con
`forceBrowser: true` y abre el **PDF de prueba**; los avisos son **«Prueba de impresión enviada»**
o **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** (si el backend falla y
tampoco se puede el PDF forzado: **«No se pudo probar la impresión: <motivo>»**). La prueba dice
**«PRUEBA DE IMPRESIÓN»** (en ESC/POS, `PRUEBA DE IMPRESION`) e incluye terminal/código,
fecha/hora del tenant, formato, ancho, copias y línea de corte. El botón está en la pantalla de
edición de la terminal (`pos:edit`; crear exige `pos:create`; **no** aparece en alta ni en vista
de solo lectura); el endpoint `print-jobs` exige `pos:create` + terminal accesible y **no exige
la tasa del día**.

**`POST /pos/print-jobs` (`pos:create`, terminal accesible; no exige la tasa del día).** Cuerpo:
`{ terminalId, kind: 'ticket'|'corte-x'|'cierre-z'|'test', invoiceId?, sessionId?, format?, forceBrowser? }`.

- `format` omitido ⇒ el `printFormat` de la terminal (`null` ⇒ `rollo`). `forceBrowser: true` ⇒
  siempre `browser`.
- **`ticket`:** exige `invoiceId` (**400** `La factura (invoiceId) es obligatoria para imprimir un
  ticket.` si falta); la factura debe ser del tenant y originada en una sesión de esa terminal (si
  no, **404** `La factura no es una factura del POS de esta terminal.`). Incluye las **facturas
  de reserva (FRV) originadas en el POS** de la terminal (`SaleInvoice.isReserve = 'Y'`). Lleva
  los mismos datos que el ticket/PDF (empresa, líneas, totales, propina, pagos, etc.).
- **`corte-x`:** exige `sessionId` (**400** `La sesión (sessionId) es obligatoria para imprimir el
  Corte X.` si falta) y una sesión **`OPEN`** de esa terminal; si la sesión no está abierta,
  **409** `El Corte X requiere una sesión abierta.`; título **Corte X**. **`cierre-z`:** exige
  `sessionId` (**400** `La sesión (sessionId) es obligatoria para imprimir el Cierre Z.` si falta)
  y una sesión **`CLOSED`**; si no, **409** `El cierre Z requiere una sesión cerrada.`; título
  **Cierre Z**. Sesión ajena o de otra terminal → **404** `La sesión no es una sesión del POS de
  esta terminal.`. Los datos son los del reporte de sesión PDF (`getSessionReport`).
- **`test`:** sin documento; ticket de prueba.
- **Respuesta:** `{ mode: 'agent'|'browser', kind, format, paperWidth: 58|80, copies, printerName,
  agentUrl, mime, filename, bytesBase64?, pdfBase64? }`. `agentUrl` es `printAgentUrl` de la
  terminal o **`http://127.0.0.1:17890`**. En modo `agent`: `bytesBase64` (ESC/POS),
  `mime: 'application/octet-stream'` y `filename` `ticket-<código>.escpos` /
  `corte-x-<idSesión>.escpos` / `cierre-z-<idSesión>.escpos` / `prueba-<código terminal>.escpos`.
  En modo `browser`: `pdfBase64` y `filename` `ticket-<código>.pdf` / `corte-x-<idSesión>.pdf` /
  `cierre-z-<idSesión>.pdf` / `prueba-<código terminal>.pdf`.

**Formatos y PDF.** `PosPrintFormat` suma **`MEDIA_CARTA`** (`ROLLO | CARTA | MEDIA_CARTA`); el
formato aplica al ticket, al Corte X, al Cierre Z, a la cotización y al pedido. El PDF
`PdfFormat` suma **`media-carta`** (media carta = **396×612 pt**; `rollo` sigue **80 mm**;
`carta` = **Letter**). `paperWidth` **58**/**80** aplica **solo** al rollo **ESC/POS**; el PDF
rollo sigue en 80 mm. `GET /pos/sales-docs/:type/:id/pdf`, `GET /pos-sessions/:id/report/pdf`,
`GET /sale-invoices/:id/pdf`, `GET /sale-reserve-invoices/:id/pdf`, `GET /sales-orders/:id/pdf` y
`GET /sales-quotations/:id/pdf` aceptan `format=rollo|carta|media-carta`: los PDF de documentos
(facturas, reservas, pedidos, cotizaciones y documentos POS) usan **carta** por defecto;
`GET /pos-sessions/:id/report/pdf` usa el **formato de la terminal** (o **rollo** si no tiene) y
lo respeta si se le pasa `format`; un `format` inválido en ese endpoint responde **400**
`Formato de reporte inválido: "<valor>". Use "rollo", "carta" o "media-carta".`. La **cotización
y el pedido** del POS imprimen por navegador con el formato de la terminal
(`GET /pos/sales-docs/...`).

**ESC/POS (solo rollo, por el agente).** Inicialización `1B 40`; texto **ASCII** (acentos, `ñ` y
`—` se transliteran; el PDF conserva acentos); negrita `1B 45 01/00`; alineación `1B 61 00/01/02`;
**58 mm = 32 columnas**, **80 mm = 48**; salto de línea `\n`; avance `1B 64 03`; **corte**
`1D 56 42 00` (o `1D 56 41 00`); **cajón** `1B 70 00 19 FA` (5 bytes). El **ticket** lleva
empresa (nombre, NIT, dirección/teléfono si hay), «TICKET / FACTURA POS», `Nro`, fecha/hora del
tenant, moneda, cliente, líneas (cantidad × nombre, importe; `Descuento` si aplica), `Subtotal`,
`Descuento` (si hay), `IVA` (si hay), `TOTAL`, `Propina` y `Total a pagar` solo si
`tipAmount > 0`, medios de pago (`Pagos` o «Sin cobros registrados») y `¡Gracias!` (en ESC/POS,
`!Gracias!` tras transliterar); si la moneda del documento no es la base, agrega `Total en <base>`.
El
**Corte X** y el **Cierre Z** llevan empresa, título (`CORTE X` / `CIERRE Z`),
terminal/cajero/sesión y fechas, apertura, ventas (`totalSales`), efectivo imputado, propinas
(`tipsTotal`/`cashTips` si > 0), desglose por método, movimientos por tipo y neto,
esperado/contado/diferencia y, en el Z, `Cierre` y —si aplica— quién cerró (`Cerró`). **Copias:**
el backend devuelve
`copies` (1..3 desde la terminal) y el POS las pasa al agente (`POST <agentUrl>/print` con
`{ printerName, dataBase64, copies }`).

**Ticket, Corte X y Cierre Z en el POS.**

- **Ticket** (`kind: 'ticket'`; botón **Imprimir ticket** y **Ver/Imprimir** de la factura):
  modo `agent` → el POS manda `bytesBase64` al agente y muestra **«Ticket enviado a la
  impresora»**; modo `browser` → abre el PDF en una pestaña (como antes); si el agente falla,
  **fallback** a PDF con el aviso de fallback.
- **Corte X** (`kind: 'corte-x'`; cabecera del POS o fila de la sesión abierta): mismo flujo; en
  modo `agent`, éxito **«Corte X enviado a la impresora»**; si falla, PDF + aviso. Si el Corte X
  no se puede generar, **«No se pudo generar el Corte X»**.
- **Cierre Z** (`kind: 'cierre-z'`; detalle de la sesión cerrada, primera impresión o
  reimpresión): mismo flujo; en modo `agent`, éxito **«Cierre Z enviado a la impresora»**; si
  falla, PDF + aviso. Si el Z no se puede generar, **«No se pudo generar el cierre Z»**. La
  **reimpresión** conserva el sello (**REIMPRESIÓN N° … — fecha/hora — usuario**) y el contador
  (§8.5); el formato no cambia importes ni sello.
- **Fallback (todos):** si el agente no está o falla, o el backend responde error, el POS **no
  bloquea** la operación: reconsulta `forceBrowser: true` y **abre el PDF equivalente** con el
  aviso **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**. Si la ventana
  está bloqueada, permita ventanas emergentes.

**Cajón: automático y manual.**

- **El cajón se abre siempre por el agente local** (el navegador no puede enviar el pulso): aunque
  el **transporte de impresión** sea **`BROWSER`** (PDF/driver), si la terminal tiene
  `drawerEnabled` el POS llama al agente para el pulso; `printAgentUrl` es la URL que se usa.
- **Con cajón:** la terminal tiene **La terminal tiene cajón** (`drawerEnabled`). **Abrir el
  cajón en cada cobro** (`drawerOnEverySale`, activado por defecto) hace que, tras `POST /pos`
  exitoso, el POS llame a `POST /pos/drawer/open` con `{ terminalId, source: 'sale', invoiceId }`
  y luego al agente. **No bloquea** la venta ni el diálogo de éxito; si falla, se conserva el
  éxito y se muestra **«No se pudo abrir el cajón: <motivo>»** (`<motivo>` es el mensaje del
  backend —terminal sin cajón, caja cerrada, apertura automática desactivada, factura ajena— o del
  agente —no conecta, no responde en 8 s, error HTTP—). Se abre **en cada cobro** según
  la configuración, no solo en efectivo.
- **Manual:** botón **«Abrir cajón»** (visible con `drawerEnabled`; deshabilitado con tooltip
  **«Abre la caja para abrir el cajón»** si no hay sesión abierta); llama a
  `POST /pos/drawer/open` con `{ terminalId, source: 'manual' }` y luego al agente. Avisos:
  **«Cajón abierto»** o **«No se pudo abrir el cajón: <motivo>»**; no bloquea nada.
- **Sin cajón:** el botón no se muestra y el backend rechaza la apertura. La impresora del
  cajón es `drawerPrinterName` o, si está vacía, `printerName` (o la predeterminada).

**`POST /pos/drawer/open` (`pos:create`, terminal accesible; no exige la tasa del día).** Cuerpo:
`{ terminalId, source?: 'manual'|'sale', invoiceId?: number }` (`source` por defecto `manual`; en
`manual` el `invoiceId` se ignora).

| Situación | Respuesta |
|---|---|
| `drawerEnabled = false` | **400** `La terminal no tiene cajón configurado.` |
| Sin sesión **`OPEN`** del usuario en la terminal | **409** `Abre la caja para abrir el cajón.` |
| `source = 'sale'` y `drawerOnEverySale = false` | **400** `La terminal no abre el cajón automáticamente en cada cobro.` |
| `source = 'sale'` sin `invoiceId`, o factura que no es del POS de la terminal en la sesión abierta | **404** `La factura no es una factura del POS de esta terminal.` |

Respuesta: `{ ok: true, source, sessionId, invoiceId: number|null, printerName,
drawerPrinterName, agentUrl, pulseMs: 50 }`. El POS manda al agente `POST /drawer` con
`{ printerName: drawerPrinterName ?? printerName }` (sin `pulseMs`: el agente usa el pulso
estándar `1B 70 00 19 FA`, 50 ms de encendido y 500 ms de apagado; el agente admite
`pulseMs` 20..200 por API).

**Auditoría de aperturas (`POS_DRAWER_OPEN`).** Cada apertura **ordenada por el backend** queda
en `AuditLog`: `entityType: 'POS_DRAWER_OPEN'`, acción **`CREATE`**, `entityId: invoiceId ?? 0`,
con `changes.after: { terminalId, terminalCode, sessionId, source, invoiceId, printerName,
drawerPrinterName }` (y `changes.kind: 'document-change'`, `changes.before: null`,
`changes.fields` con esos campos) y motivo **`Apertura de cajón por cobro`** (`source = 'sale'`) o
**`Apertura manual de cajón`** (`source = 'manual'`) en **`changes.reason`**. Se audita la
**intención** (la apertura ordenada); el **éxito físico** del pulso lo reporta el agente al
navegador y **no se audita aparte**. Si el agente falla después de auditar, la intención queda
registrada y el POS avisa del error. La auditoría **no es un asiento contable**: no mueve
importes, arqueo ni stock.

**Permisos.** **No hay permiso ni rol nuevos.** `POST /pos/print-jobs` y `POST /pos/drawer/open`
usan **`pos:create`** + terminal accesible (como el resto del POS); **configurar** la terminal
(incluida la sección **Impresión y cajón**) sigue en **Terminales POS** con `pos:create`/
`pos:edit` (la tarea es de administración, no una concesión nueva al cajero); **«Probar
impresión»** se usa desde el formulario de la terminal; la **auditoría** `POS_DRAWER_OPEN` se
consulta en **Administración → Acceso → Logs de auditoría** (`audit-logs`). Ver §12 y
[cap. 05](05-usuarios-roles-permisos.md).

**Ejemplo.** Terminal **Caja 1** con `printTransport = AGENT`, `printerName = "POS-80"`,
`printFormat = ROLLO`, `paperWidth = 80`, `printCopies = 1`, `drawerEnabled = true`,
`drawerOnEverySale = true`, `printAgentUrl = "http://127.0.0.1:17890"`:

- Al cobrar una venta, `POST /pos` la registra; el POS llama a `POST /pos/drawer/open`
  (`source: 'sale'`, `invoiceId`) y el backend responde `ok: true` con `pulseMs: 50` y audita
  `POS_DRAWER_OPEN`; el POS manda el pulso al agente y abre el cajón (**«Cajón abierto»** o
  aviso de error; la venta sigue exitosa).
- Al pulsar **Imprimir ticket**, `POST /pos/print-jobs` devuelve `mode: 'agent'`,
  `filename: "ticket-<código>.escpos"`, `bytesBase64` y `copies: 1`; el POS lo manda al agente y
  muestra **«Ticket enviado a la impresora»**.
- Si se apaga el agente, **Imprimir ticket** reconsulta con `forceBrowser: true`, abre el PDF y
  muestra **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**; la venta no
  se bloquea.
- Con `printFormat = MEDIA_CARTA`, el ticket/X/Z salen por **PDF media carta** (`browser`) aunque
  el transporte sea `AGENT`; con `printFormat = CARTA`, por **PDF carta**.

**Límites declarados de 2.4.**

- **Zebra/ZPL:** el agente habla **ESC/POS**; una Zebra que solo hable **ZPL** se imprime por
  `BROWSER` (driver del sistema, PDF rollo). **No se implementa ZPL** en 2.4.
- **Cajón:** requiere una impresora **compatible ESC/POS** (o la opción del driver); si el cajón
  está conectado a una Zebra ZPL, el pulso ESC/POS no lo abrirá: validar con hardware real.
- **Sin hardware en el repositorio:** no hay impresora ni cajón; el agente se prueba con
  **`--dry-run`** (escribe `.bin`) y **el spool real no se probó sin hardware** (ver la
  [guía del agente](../guides/guia-agente-impresion-pos.md)).
- **Sin carta/media carta por ESC/POS** y **sin auto-impresión del ticket** al cobrar (el cajón
  sí es automático según configuración). **Sin ZPL**, sin cola/reintentos, sin impresión
  parcial, sin enrutamiento a varios agentes; la auditoría registra la intención de apertura, no
  el éxito físico del pulso.
- **Sin cambios de importes, IVA, stock, arqueo ni asientos** por imprimir o abrir el cajón:
  ticket/X/Z son los mismos datos del PDF; el cajón es un periférico. Sin permiso, rol, ajuste
  de empresa, migración de documentos ni dato fiscal nuevo (la migración de 2.4 es **aditiva**:
  campos nuevos de `PosTerminal` y `MEDIA_CARTA` en el formato; sin tocar documentos históricos).
- **Sin cambio en `POST /pos`:** la venta no espera a la impresora ni al cajón; si el agente
  falla, la venta ya quedó registrada.

---

### 5.14 Lealtad, cupones y regalos (Incremento 2.5 de Fase 2)

**Qué es.** Un **programa de lealtad parametrizable por empresa** que agrupa tres módulos
opcionales: **puntos** (se acumulan al vender y se canjean como descuento), **cupones** (código
que aplica un descuento de monto/porcentaje o agrega un regalo) y **regalos** (líneas a **precio
0**, por cupón o manuales con autorización). Todo se configura en **Lealtad y promociones**
(`/pos-loyalty`); **sin fila de configuración el programa está DESHABILITADO** (`enabled = false`
por defecto) y el POS se ve **igual que antes**. No hay pasarela externa ni app de fidelidad, no
hay ajuste manual de puntos y no hay lealtad en ventas menores, reservas, pedidos, cotizaciones ni
venta en espera.

| Hace | No hace |
|---|---|
| Se **activa y parametriza por empresa** (switch maestro, módulos, acumulación, canje, cupones y regalos) | No viene activo por defecto; sin configurar no hay puntos, cupones ni regalos |
| **Acumula puntos enteros** por importe (base `TOTAL` o `SUBTOTAL`), con `FLOOR`/`ROUND`, mínimo, vigencia y crédito; guarda cada movimiento (`PosLoyaltyMovement`) | No usa saldo denormalizado (el saldo es la **suma de movimientos**); no permite ajustes manuales; no hay puntos por producto ni campañas |
| **Canjea puntos** como **descuento comercial** (baja ingreso e IVA de la venta) con mínimo, paso y tope `%` | No crea **cobro**, movimiento de caja ni cuenta contable; no es plata del cajón; no exige `pos:supervisor` |
| Aplica **un cupón por venta** (monto, porcentaje o regalo) con mínimo, vigencia, usos totales y por cliente y acumulación con puntos | No hay cupones por producto/categoría ni dos cupones en la misma venta; no se elimina un cupón con canjes |
| Agrega **regalos manuales** (con supervisor si la configuración lo exige) y **regalos por cupón**; mueve **stock y kardex** al costo y su costo va a **COGS/gasto** | El regalo **no** cambia el total ni el descuento; no hay venta **solo de regalos**; no hay cuentas ni `EntryType` nuevos |
| **Anulación** y **NC** revierten la lealtad (la NC parcial, proporcional) y restauran el cupón | No hay lealtad en pedidos, cotizaciones, ventas menores, facturas de reserva ni venta en espera |

**Dónde está (UI).**

- **Página «Lealtad y promociones»** (`Ventas → Punto de venta → Lealtad y promociones`, URL
  `/pos-loyalty`; `pos:view` para ver, `pos:edit` para configurar; sin `pos:edit` queda en **modo
  solo lectura** con el aviso «Modo solo lectura: no tienes permiso para editar la configuración ni
  los cupones.»). Pestañas **Configuración**, **Cupones** y **Resumen**:
  - **Configuración:** sección **Programa de lealtad** (switch maestro **«Programa de lealtad»** y
    switches **Puntos**, **Cupones**, **Regalos**), sección **Acumulación** (**Base de
    acumulación**, **Puntos por Bs**, **Compra mínima para acumular (Bs)**, **Redondeo de puntos**,
    **Vigencia de los puntos (meses)**, **Acumular en ventas a crédito**), sección **Canje** (**Valor
    del punto (Bs por punto)**, **Puntos mínimos de canje**, **Paso de canje (puntos)**, **Tope de
    canje (% de la venta)**, **Canjear en ventas a crédito**) y sección **Cupones y regalos**
    (**Acumular cupón con puntos**, **Permitir regalos manuales**, **Supervisor para regalos
    manuales**, **Cantidad máxima de regalo por línea**) + **Guardar**.
  - **Cupones:** listado (columnas **Código**, **Nombre**, **Tipo / valor**, **Mínimo**, **Usos /
    restantes**, **Vigencia**, **Estado** y acciones) con búsqueda, filtro **Estado** y paginador;
    **«+ Nuevo cupón»** y modal **«Nuevo cupón»** / **«Editar cupón <código>»**; **Ver**,
    **Editar**, **Activar/Desactivar** y **Eliminar** (el 409 de un cupón con canjes se muestra con
    su literal).
  - **Resumen:** **Desde** / **Hasta** (propone del día 1 del mes a hoy) + **Consultar**; **Totales
    del rango** (**Facturas con lealtad**, **Puntos ganados**, **Puntos canjeados**, **Cupones
    usados**, **Descuento cupón**, **Descuento puntos**, **Regalos**, **Costo de regalos**) y
    tabla **Por cupón** (**Código**, **Cupón**, **Tipo**, **Usos**, **Descuento**, **Regalos**),
    desde `GET /pos/loyalty/report`.
  - **Avisos:** con el programa apagado la pantalla dice **«El programa de lealtad está apagado:
    las ventas del POS siguen funcionando igual y no se aplican puntos, cupones ni regalos.»**; las
    ventas no se ven afectadas (el POS se ve como hasta ahora).
- **POS** (con `GET /pos/loyalty/config` activo):
  - Al seleccionar un **cliente identificado**, chip/aviso **`Puntos: N`** (saldo de
    `GET /pos/loyalty/partners/:id/balance`); sin programa o sin cliente identificado no se muestra.
  - **Bloque «Lealtad, cupones y regalos»** en el checkout (con la etiqueta **Programa activo**);
    sin programa el checkout se ve **igual que hoy**.
  - **Cupón:** sección **Cupón** con campo **«Código de cupón»**, **Aplicar** y **Quitar**;
    mostrando `Cupón <code>: −Bs X` o `Cupón <code>: Regalo <artículo> ×N`.
  - **Puntos:** sección **Canjear puntos** con **Disponible: N puntos · Mínimo X · Paso Y · Máximo
    Z puntos**, campo **«Puntos a canjear»**, botones **−**/**+** («Restar un paso de puntos» /
    «Sumar un paso de puntos»), **Aplicar puntos** y **Quitar**; al aplicar,
    **Canje aplicado: N puntos −Bs X**. El canje se captura separado del descuento manual y **no se
    aplica hasta pulsar Aplicar puntos**.
  - **Regalos:** sección **Regalos** con **Agregar regalo** (modal con **Artículo del regalo**,
    **Cantidad** y **Motivo del regalo**; lista de regalos agregados; quitar; varios). Muestra
    **Regalo: <artículo> ×N — <motivo>** y **Regalo de cupón: Regalo <artículo> ×N**. Si
    `manualGiftRequiresSupervisor`, pide **Usuario del supervisor** y **Contraseña** (mismo
    patrón/modal de las excepciones; viajan en `supervisor`). El modal avisa que el regalo va a
    precio 0, no cambia el total y mueve stock/costo.
  - **Totales:** **Descuento cupón**, **Descuento puntos** y **Regalos (0.00)** (`N u.`) separados
    del descuento manual; el total baja; la **propina** se calcula sobre el total ya descontado y
    **Total a pagar** = `total + propina`.
  - **Conservar o retirar:** cerrar el checkout con **Cancelar** conserva la selección (al reabrir
    se revalida contra la base); **Vaciar** el carrito, cambiar de cliente, convertir a
    pedido/cotización, aparcar/retomar o pasar a reserva/venta menor la retiran.
  - **Post-venta:** en **¡Venta Exitosa!** y en el post-venta verá **Cupón** (código), **Descuento
    cupón**, **Descuento puntos**, **Regalos (0.00)** / **Regalos** (`N u. (0.00)`), **Puntos
    ganados: N**, **Puntos canjeados: N** y **Saldo de puntos: N** (desde
    `loyalty`/`getPostSale`).
- **Ticket/PDF** (rollo, carta y media carta) y **`pos-print`**: con lealtad muestran
  **`Descuento cupón:`** y **`Descuento puntos:`** (solo si son > 0, después de `Descuento:`), las
  líneas de regalo (`Regalo: <artículo> — <motivo>`) y **`Puntos ganados:`** (solo si > 0, después
  de `TOTAL:`); sin lealtad, la salida es **idéntica** a la de antes. En el **ticket ESC/POS** los
  acentos se transliteran a ASCII y las líneas largas se parten (como el resto del ticket); el
  **PDF** conserva acentos y raya.
- **Ayuda:** tema **`pos-loyalty`** («Lealtad, cupones y regalos») del Centro de ayuda (icono de
  ayuda junto al título de la página).

**Configuración (parametrización completa).** La configuración es **una fila por empresa**
(`PosLoyaltyConfig`); `GET /pos/loyalty/config` (`pos:view`) devuelve la configuración efectiva
(defaults si no hay fila) con `isDefault` (`true` si no hay fila), `updatedAt` (ISO o `null`) y
`updatedById` (o `null`); `PATCH /pos/loyalty/config` (`pos:edit`) es un **upsert parcial** y deja
`AuditLog` **`POS_LOYALTY_CONFIG` `UPDATE`**. Con el **programa apagado** (`enabled = false`) el
POS no muestra controles de lealtad y la venta sin lealtad no cambia.

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro** del programa |
| `pointsEnabled` | `true` | booleano | Módulo de **puntos** |
| `couponsEnabled` | `true` | booleano | Módulo de **cupones** |
| `giftsEnabled` | `true` | booleano | Módulo de **regalos** (manuales y de cupón) |
| `accrualBasis` | `TOTAL` | `TOTAL` \| `SUBTOTAL` | Base de acumulación (§ «Puntos») |
| `pointsPerCurrencyUnit` | `1.0000` | número `0..1000` (4 decimales) | Puntos por Bs 1; **0 = no acumula** |
| `minPurchaseForPoints` | `0` | número `>= 0` | Compra mínima para acumular |
| `accrualRounding` | `FLOOR` | `FLOOR` \| `ROUND` | Redondeo de puntos ganados |
| `pointsExpiryMonths` | `0` | entero `0..120` | Meses de vigencia; **0 = no vencen** |
| `accrueOnCredit` | `true` | booleano | ¿Acumula en ventas a **crédito (fiado)**? |
| `pointValue` | `0.0100` | número `> 0` (4 decimales) | Bs por punto al canjear (100 pts = Bs 1 con el default) |
| `minRedeemPoints` | `100` | entero `1..1000000` | Mínimo de puntos a canjear |
| `redeemStepPoints` | `100` | entero `1..1000000` | Paso de canje (múltiplos) |
| `maxRedeemPercent` | `50` | número `1..100` | Tope del canje (**%** sobre la base de la venta) |
| `allowRedeemOnCredit` | `false` | booleano | ¿Se puede canjear en ventas a **crédito**? |
| `couponStackWithPoints` | `true` | booleano | ¿Un cupón puede combinarse con canje de puntos? |
| `allowManualGift` | `true` | booleano | ¿Se permiten regalos manuales? |
| `manualGiftRequiresSupervisor` | `true` | booleano | ¿El regalo manual exige autorización de supervisor? |
| `maxGiftQtyPerLine` | `10` | entero `1..100` | Máximo de unidades de un regalo (manual o de cupón) |

**Validaciones de la configuración** (400; mismo literal en pantalla y backend):

- `El multiplicador de puntos (pointsPerCurrencyUnit) debe ser un número entre 0 y 1000.`
- `El valor del punto (pointValue) debe ser un número mayor a 0.`
- `La compra mínima para acumular (minPurchaseForPoints) debe ser un número mayor o igual a 0.`
- `Los puntos mínimos de canje (minRedeemPoints) deben ser un entero entre 1 y 1000000.`
- `El paso de canje (redeemStepPoints) debe ser un entero entre 1 y 1000000.`
- `El tope de canje (maxRedeemPercent) debe ser un número entre 1 y 100.`
- `La vigencia de puntos (pointsExpiryMonths) debe ser un entero entre 0 y 120.`
- `La cantidad máxima de regalo por línea (maxGiftQtyPerLine) debe ser un entero entre 1 y 100.`
- `La base de acumulación debe ser "TOTAL" o "SUBTOTAL".`
- `El redondeo de puntos debe ser "FLOOR" o "ROUND".`
- `El campo <campo> debe ser booleano.` (p. ej. `El campo enabled debe ser booleano.`)

**Puntos: acumulación, saldo y vencimiento.**

- **Saldo = suma de movimientos** (`PosLoyaltyMovement`): `ACCRUAL` (+), `REDEMPTION` (−),
  `REVERSAL` (reversa de acumulación − o restauración de canje +) y `EXPIRY` (−). Nunca se edita un
  saldo a mano; **no hay ajuste manual de puntos**. Cada movimiento de reversión/vencimiento lleva
  `reversalKey` único para idempotencia (`EXP:<acumulación>`, `CANCEL:<factura>:ACCRUAL`,
  `CANCEL:<factura>:REDEEM`, `NC:<NC>:ACCRUAL`, `NC:<NC>:REDEEM`).
- **Acumulación automática al vender** (no hay payload de acumulación): si `enabled && pointsEnabled`,
  el cliente está **identificado** (`partnerId` distinto del **cliente genérico** de la empresa),
  `base >= minPurchaseForPoints`, `pointsPerCurrencyUnit > 0` y (la venta no es a crédito **o**
  `accrueOnCredit = true`), entonces `puntos = FLOOR|ROUND(base × pointsPerCurrencyUnit)` con
  `base = TOTAL` (total de la factura, ya con cupón/puntos, **sin propina**) o
  `base = SUBTOTAL` (base imponible). Si `puntos > 0` se crea `ACCRUAL` y se guarda
  `SaleInvoice.posPointsEarned`; si es 0, no hay movimiento. **Nunca** en ventas menores ni en
  reservas; sin cliente identificado no acumula.
  `FLOOR` = `Math.floor`; `ROUND` = al entero más cercano (**mitad hacia arriba**).
- **Ejemplo (IVA 13 % SIN incluido):** artículo de **Bs 100,00** (IVA 13,00; neto 87,00), cliente
  identificado, `pointsPerCurrencyUnit = 1.0000`, `FLOOR`: `TOTAL` → **100 puntos**; `SUBTOTAL` →
  **87 puntos**. Con cupón 10 % (total Bs 90,00; neto 78,30) → **90** / **78** puntos; con 500
  puntos canjeados (total Bs 95,00; neto 82,65) → **95** / **82** puntos. Con
  `pointsPerCurrencyUnit = 1.5000` y `SUBTOTAL = 87,00`: `130,50` → **FLOOR 130**, **ROUND 131**.
  Con `minPurchaseForPoints = 150`, una venta de Bs 100,00 no acumula; una de Bs 200,00 acumula
  200 (`TOTAL`). Con `pointsPerCurrencyUnit = 0` no acumula.
- **Vencimiento perezoso:** con `pointsExpiryMonths > 0`, cada `ACCRUAL` guarda `expiresAt` (día
  calendario del tenant, `tenantToday + N meses`). Al **leer el saldo**, **canjear** o **vender**,
  el backend materializa los `EXPIRY` de las acumulaciones vencidas no procesadas en orden
  **FIFO** (`sourceMovementId` = la acumulación; `EXP:<id>`). Las **restauraciones por reversión no
  vencen**. Con `0` los puntos no vencen. **El día `expiresAt` es el último día de uso:** el punto
  vence cuando `expiresAt < hoy` (día calendario del tenant). La **vista previa** calcula el saldo
  en **virtual** (descuenta lo vencido sin escribir `EXPIRY`; no escribe nada); la materialización
  ocurre al **consultar el saldo**, **canjear** o **vender**.
- **Consulta:** `GET /pos/loyalty/partners/:partnerId/balance` (`pos:view`) devuelve
  `{partnerId, partnerCode, partnerName, isIdentified, pointsAvailable, pointsExpiringSoon,
  expiresNextAt: string|null}`: `isIdentified` = no es el cliente genérico; `pointsExpiringSoon` =
  porción del saldo que vence en los **próximos 30 días** (hoy incluido); `expiresNextAt` = próximo
  vencimiento con saldo vivo (`YYYY-MM-DD` o `null`); `pointsAvailable` puede ser **negativo** tras
  una reversión de puntos ya gastados. Materializa vencimientos; **404** `Socio no encontrado`.

**Canje de puntos.**

- Se pide en el checkout con `loyaltyPointsRedeemed` (entero > 0). Se valida sobre la **base** de
  la venta (suma de `lineTotal` de líneas normales con descuentos manuales/automáticos, **antes**
  de cupón y puntos): `descuento = puntos × pointValue`; el descuento por puntos no puede superar
  **`maxRedeemPercent` %** de la base; el mínimo es `minRedeemPoints`, el paso es
  `redeemStepPoints` y no se puede canjear más que el saldo.
  `maxPoints = floorStep(min(floor(base × maxRedeemPercent / 100 / pointValue), pointsAvailable))`
  (redondeado hacia abajo al múltiplo de `redeemStepPoints`).
- **Cliente identificado obligatorio**; **en crédito** solo si `allowRedeemOnCredit = true`
  (default `false`); **con cupón** solo si `couponStackWithPoints = true` y el cupón es
  `combinableWithPoints`.
- **La suma de cupón + puntos nunca deja el total en 0 o negativo** (máximo `base − 0,01`).
- **Orden de validación:** cliente identificado → crédito → entero positivo → mínimo → paso → saldo
  suficiente → máximo permitido (por eso, con saldo 300, pedir 5000 da `No hay puntos suficientes
  (disponibles: 300).`).
- **Ejemplo (base Bs 100,00, `pointValue = 0.0100`, mínimo 100, paso 100, tope 50 %):** 100 puntos
  → Bs 1,00 de descuento (total Bs 99,00); 500 puntos → Bs 5,00 (total Bs 95,00); máximo **5000
  puntos** → Bs 50,00 (total Bs 50,00). Pedir 99, 150 o 5100 puntos, o más que el saldo, se
  rechaza con su literal (tabla de errores de esta sección y §13).

**Cupones.**

- **Campos:** `code` (único por empresa, mayúsculas, 3..30 `[A-Z0-9_-]`), `name` (1..80),
  `description?` (texto), `type` (`AMOUNT` | `PERCENT` | `GIFT`), `value` (`AMOUNT` `> 0` en Bs, se
  guarda con 2 decimales; `PERCENT` `0.01..100`; `GIFT` **null**), `giftItemId?`/`giftQty?` (solo `GIFT`; `giftQty` `1..maxGiftQtyPerLine`),
  `minPurchase` (default 0), `maxUses?` (`1..100000`; `null` = ilimitado), `maxUsesPerPartner?`
  (`1..1000`; `null` = ilimitado), `validFrom?`/`validUntil?` (días calendario `YYYY-MM-DD`;
  `validUntil` **inclusivo**; `validUntil >= validFrom`), `combinableWithPoints` (default `true`),
  `active` (default `true`). El `code` se recorta y se guarda en **MAYÚSCULAS**; `giftItemId`/`giftQty`
  solo valen en `GIFT` (`Solo el cupón de regalo admite artículo y cantidad de regalo.`); la
  descripción no textual → `La descripción del cupón debe ser texto.`; fecha con formato inválido →
  `La vigencia del cupón no es válida: use fechas con la forma AAAA-MM-DD.`.
- **Un cupón por venta.** Usos = redenciones **`ACTIVE`** (`PosCouponRedemption`), derivados: la
  lista publica `usedCount` y `remainingUses`; anular o una **NC total** pasan la redención a
  **`REVERSED`** y el cupón vuelve a estar disponible.
- **Vigencia por día calendario del tenant; `minPurchase` y `PERCENT` sobre la base.**
  `AMOUNT` = `min(value, base)`; `PERCENT` = `round2(base × value / 100)`; `GIFT` agrega una línea
  del artículo con su cantidad a precio 0, motivo **`Regalo con cupón <CODE>`** (código en
  mayúsculas) y
  `giftSource = COUPON`, sin alterar el total.
- **Acumulación con puntos:** `couponStackWithPoints` del tenant **y** `combinableWithPoints` del
  cupón; si alguno es `false`, no se combinan.
- **Endpoints:** `GET /pos/loyalty/coupons` (`pos:view`; `search?`, `active?`, `page?`, `limit?` →
  `{items, total, page, limit}`, `page` default **1**, `limit` default **20**, máx. **100**; `active`
  inválido → `El filtro active debe ser "true" o "false".`); cada ítem trae `id, code, name,
  description, type, value, giftItemId, giftItem {id, code, name}|null, giftQty, minPurchase,
  maxUses, maxUsesPerPartner, usedCount, remainingUses, validFrom, validUntil,
  combinableWithPoints, active, createdAt, updatedAt` (`usedCount` = redenciones `ACTIVE`;
  `remainingUses` = `maxUses − usedCount` o `null`). `POST /pos/loyalty/coupons`,
  `PATCH /pos/loyalty/coupons/:id`, `DELETE /pos/loyalty/coupons/:id` (`pos:edit`; `DELETE`
  devuelve `{id, deleted: true}`); auditoría **`POS_COUPON`** (`CREATE`/`UPDATE`/`DELETE`).
- **Eliminar:** con canjes registrados → **409** `El cupón ya tiene canjes registrados;
  desactívelo en lugar de eliminarlo.` (desactivar en su lugar). Código duplicado → **409**
  `Ya existe un cupón con ese código.`; inexistente o de otra empresa → **404** `Cupón no
  encontrado`.
- **Ejemplos:** `BIENVENIDA10` (`PERCENT 10`, `minPurchase 50`) sobre Bs 100,00 → Bs 10,00 de
  descuento (total Bs 90,00; IVA 11,70; neto 78,30); `DESC5` (`AMOUNT 5,00`) → Bs 5,00 (total
  Bs 95,00); `REGALO-TAZA` (`GIFT`, `TAZA`, `giftQty 1`) → agrega 1 `TAZA` a precio 0 y el total
  sigue en Bs 100,00. Un cupón con `maxUses = 2` usado dos veces → `El cupón ya alcanzó su límite
  de usos.`; con `maxUsesPerPartner = 1`, el mismo cliente → `Ya usaste este cupón el máximo de
  veces permitido.`, y el consumidor final → `Para usar este cupón se requiere un cliente
  identificado.`; fuera de vigencia → `El cupón no está vigente.`; inactivo → `El cupón no existe
  o no está activo.`.

**Regalos.**

- **Líneas a precio 0** (`SaleInvoiceItem`: `isGift = true`, `giftReason`, `giftSource`
  `COUPON` | `MANUAL`; `price`, `priceNet`, `subtotal`, `lineSubtotal`, `lineTotal`, `taxAmount` y
  `discountTotal` en 0). **Mueven stock y kardex** como cualquier línea (salida del almacén al
  **costo promedio**) y su costo va a **COGS/gasto** con el motor existente; **no** hay cuenta ni
  `EntryType` nuevos. El regalo **no** cambia el total ni el descuento.
- **Cupón `GIFT`:** artículo y cantidad del cupón; motivo `Regalo con cupón <code>`;
  `giftSource = COUPON`. Si el artículo no está disponible: `El artículo de regalo del cupón no
  está disponible.`.
- **Manual:** `POST /pos` con `gifts: [{itemId, quantity, reason}]` (`1..maxGiftQtyPerLine`;
  motivo `1..120`; artículo activo de la empresa). `gifts` no arreglo →
  `La lista de regalos (gifts) no es válida.`. Con `allowManualGift = false` →
  `Los regalos manuales no están habilitados.`. Si `manualGiftRequiresSupervisor = true` (default)
  hace falta un **supervisor autorizado**: `body.supervisor` con `pos:supervisor` (credenciales)
  que el backend valida con la autorización de supervisor de la casa (400 si faltan, 401 si son
  inválidas, 403 si el usuario no tiene `pos:supervisor`) **o** el propio cajero si tiene
  `pos:supervisor`; en el POS el modal pide **Usuario del supervisor** y **Contraseña**, y un
  cajero que tenga `pos:supervisor` puede usar **sus propias credenciales** (no hace falta un
  segundo usuario). Si no se envía `supervisor` y el cajero no lo es → **403** `Para agregar regalos
  manuales se requiere autorización de supervisor.`. Cada venta con regalos manuales deja
  `AuditLog` **`POS_LOYALTY_MANUAL_GIFT` `CREATE`** con la lista de regalos (`itemId`, `quantity`,
  `reason`, `source`), `authorizedBy` y `requiresSupervisor`. **Sin permiso nuevo.**
- **Al menos una línea normal:** no se puede vender solo regalos; sin base:
  `La venta debe tener al menos un artículo con importe para aplicar lealtad.`.
- **Varios regalos:** se pueden agregar varios (varias líneas), cada uno con su artículo,
  cantidad y motivo; el cupón de regalo solo puede ser el **único** cupón de la venta.

**Reglas, prohibiciones y topes (cualquier payload de lealtad).**

El backend revalida todo en cada venta y en la vista previa; los literales son **los mismos** en
pantalla y en la API. Tabla de errores:

| Situación | Mensaje (400 salvo indicación) |
|---|---|
| Programa apagado (`enabled = false`) | `El programa de lealtad no está habilitado.` |
| Venta menor (Art. 16) | `La lealtad no está disponible en ventas menores.` |
| Factura de reserva (FRV / entrega pendiente) | `La lealtad no está disponible en facturas de reserva.` |
| Módulo de puntos apagado | `Los puntos no están habilitados.` |
| Módulo de cupones apagado | `Los cupones no están habilitados.` |
| Módulo de regalos apagado | `Los regalos no están habilitados.` |
| Cupón inexistente/inactivo | `El cupón no existe o no está activo.` |
| Cupón fuera de vigencia | `El cupón no está vigente.` |
| Cupón con compra mínima no alcanzada | `El cupón requiere una compra mínima de Bs <min>.` |
| Cupón agotado (`maxUses`) | `El cupón ya alcanzó su límite de usos.` |
| Cupón agotado para el cliente (`maxUsesPerPartner`) | `Ya usaste este cupón el máximo de veces permitido.` |
| Cupón por cliente sin cliente identificado | `Para usar este cupón se requiere un cliente identificado.` |
| Cupón + puntos no acumulables | `El cupón no es acumulable con el canje de puntos.` |
| Artículo de regalo del cupón no disponible | `El artículo de regalo del cupón no está disponible.` |
| El cupón cubriría todo el total | `El cupón no puede cubrir el total de la venta.` |
| Canje sin cliente identificado | `Para canjear puntos se requiere un cliente identificado.` |
| Canje en crédito con `allowRedeemOnCredit = false` | `Los puntos no se pueden canjear en ventas a crédito.` |
| Puntos a canjear no enteros o `<= 0` | `La cantidad de puntos a canjear debe ser un número entero mayor a cero.` |
| Menos que `minRedeemPoints` | `Debe canjear al menos <min> puntos.` |
| No múltiplo de `redeemStepPoints` | `Los puntos a canjear deben ser múltiplos de <step>.` |
| Saldo insuficiente | `No hay puntos suficientes (disponibles: <n>).` |
| Supera el tope del `%` sobre la base | `Los puntos a canjear superan el máximo permitido para esta venta (máx. <max> puntos).` |
| Cupón + puntos superan la base | `El descuento total de la venta supera el importe de la venta.` |
| `gifts` no es arreglo (`POST /pos`) | `La lista de regalos (gifts) no es válida.` |
| Regalo manual con `allowManualGift = false` | `Los regalos manuales no están habilitados.` |
| Regalo sin artículo o cantidad fuera de rango | `El regalo debe indicar un artículo y una cantidad entre 1 y <max>.` |
| Regalo manual sin motivo | `El regalo debe indicar un motivo (1 a 120 caracteres).` |
| Artículo de regalo inexistente/inactivo | `El artículo de regalo no existe o no está activo.` |
| Venta sin artículo con importe (solo regalos) | `La venta debe tener al menos un artículo con importe para aplicar lealtad.` |
| Regalo manual sin autorización de supervisor | **403** `Para agregar regalos manuales se requiere autorización de supervisor.` |
| Saldo de socio inexistente | **404** `Socio no encontrado` |
| Base de la vista previa negativa | `La base de la venta (base) debe ser un número mayor o igual a cero.` |
| `partnerId` inválido en la vista previa | `El socio (partnerId) debe ser un número entero mayor a cero.` |
| `hasCredit` no booleano en la vista previa | `El campo hasCredit debe ser booleano.` |
| Rango de fechas del reporte invertido | `El rango de fechas es inválido: "<from>" es posterior a "<to>"`. |
| Cupón `AMOUNT`/`PERCENT` con artículo/cantidad de regalo | `Solo el cupón de regalo admite artículo y cantidad de regalo.` |
| Fecha de vigencia con formato inválido | `La vigencia del cupón no es válida: use fechas con la forma AAAA-MM-DD.` |
| Descripción de cupón no textual | `La descripción del cupón debe ser texto.` |
| `active` inválido en el listado de cupones | `El filtro active debe ser "true" o "false".` |
| Booleano con valor no booleano en configuración | `El campo <campo> debe ser booleano.` |

**Orden de validación (el backend evalúa en este orden):** payload → **programa apagado** →
**venta menor** → **reserva** → **módulos apagados** (cupón → puntos → regalos) → **base**
(`base > 0`; si no, «al menos un artículo con importe») → **cupón** (existe/activo → vigente →
compra mínima → usos totales → si es por cliente: cliente identificado → usos por cliente; si es
`GIFT`: artículo del regalo → cantidad; si es `AMOUNT`/`PERCENT`: valor → cupón que cubriría el
total) → **puntos** (cliente identificado → crédito → entero positivo → mínimo → paso → saldo
suficiente → máximo permitido → acumulación con cupón → descuento total cupón+puntos) →
**regalos** (si el cupón es `GIFT`: módulo de regalos → artículo → cantidad; manuales: `gifts`
arreglo → artículo/cantidad → motivo → regalo manual habilitado → artículo activo) →
**supervisor 403** (regalo manual).

**Topes y límites de importe:** `maxRedeemPercent` (`1..100`, default 50) acota el descuento por
puntos al `%` de la base; `minRedeemPoints`/`redeemStepPoints` acotan el mínimo y el paso;
`minPurchase` y `minPurchaseForPoints` acotan la compra; `maxUses`/`maxUsesPerPartner` acotan los
usos del cupón; `maxGiftQtyPerLine` acota la cantidad de cada regalo; el descuento total de
cupón + puntos nunca deja el total en `<= 0` (máximo `base − 0,01`); el canje nunca supera el
saldo del cliente. **Cupón y puntos no cuentan contra el tope del descuento manual del cajero**
(`posLineDiscountMaxPct`) ni exigen `pos:supervisor`.

**Reparto de los descuentos y totales.** El descuento de cupón y el de puntos se **distribuyen
entre las líneas normales** (proporcional al `lineTotal` de cada línea tras descuentos
automáticos/manuales; reparto por **mayor resto al centavo**; **los regalos no reciben
descuento**); el total a repartir `D = cupón + puntos` es `<= base − 0,01` y se separa en cupón y
puntos de forma proporcional, persistiéndose en `SaleInvoiceItem.couponDiscountAmount` y
`SaleInvoiceItem.pointsDiscountAmount` (Decimal(14,2), default 0). El descuento manual sigue en
`discountPct`/`discountAmt`; el `discountTotal` de la línea es el total (auto + manual + cupón +
puntos). **`SaleInvoice.total = base − cupón − puntos` exacto**; el **`subtotal`/`tax` y el
asiento** salen del **motor único** existente (`calcLineWithIndicator`/`pricePosSaleLine`) por
línea, con la **tasa, el método** (`calculationMethod`) **e `isInclusive`** del indicador sobre el
importe ya descontado (`grossTotal`): cubre **IVA incluido o excluido** con `STANDARD` y
`BOLIVIA_SIN` (`neto + IVA = total`; tasa 0 → neto = importe, IVA 0); el `priceNet` de la línea es el **neto
efectivo por unidad** tras la lealtad. La base de evaluación del cupón/puntos es la suma de
`lineTotal` de las líneas normales **antes** de cupón/puntos. En la cabecera:
`posCouponId`, `posCouponCode`, `posCouponDiscountAmount`, `posPointsRedeemed`,
`posPointsDiscountAmount`, `posPointsEarned`.

**Payload y respuesta de la venta.** `POST /pos` suma los campos `couponCode` (vacío/`null` = sin
cupón), `loyaltyPointsRedeemed` (`null`/`0` = sin canje) y `gifts: [{itemId, quantity, reason}]`
(y `supervisor` si el regalo manual lo exige); **no** hay un campo de acumulación (es automática).
La respuesta agrega `loyalty: {pointsEarned, pointsRedeemed, pointsDiscount, couponCode,
couponDiscount, couponType, giftsQty, pointsBalance}`: `pointsBalance` es el saldo del cliente
**tras** la venta (con vencimientos materializados; `0` sin fila de configuración o con cliente genérico) y
`totalToPay = total + propina` (el `total` ya es el descontado).

**Vista previa (`POST /pos/loyalty/preview`, `pos:create`, `@SkipExchangeRate`).** Cuerpo:
`{partnerId, base, couponCode?, pointsToRedeem?, hasCredit?}`. **No escribe nada**; devuelve
`{enabled, couponCode, couponName, couponType, couponDiscount, couponGiftQty, couponGiftItemId,
couponGiftItemName, pointsRedeemed, pointsDiscount, pointsAvailable, maxPoints, minRedeemPoints,
stepPoints, totalDiscount, totalAfter}` y aplica **las mismas reglas y literales** que la venta.
`maxPoints` = máximo canjeable para la venta (tope `%` y saldo, redondeado al paso). Con el
programa apagado y sin cupón ni puntos, responde **200 con ceros** (`enabled: false`) y
`totalAfter = base`; `minRedeemPoints`/`stepPoints` son los de la configuración efectiva; con el
programa encendido y sin cupón ni puntos devuelve `enabled: true` y el saldo/máximo del cliente
(virtual). Errores:
`La base de la venta (base) debe ser un número mayor o igual a cero.`,
`El socio (partnerId) debe ser un número entero mayor a cero.`,
`El campo hasCredit debe ser booleano.` y **404** `Socio no encontrado`, más los de cupón/puntos/
stacking.

**Contabilidad.** El **cupón** y los **puntos** son **descuentos comerciales**: la venta se
contabiliza con el asiento de siempre por la base **neta descontada**, con **menor ingreso y menor
IVA** (no hay cuenta de descuento ni `EntryType` nuevo). El **regalo** es una línea a precio 0:
mueve **stock/kardex al costo promedio** (Dr COGS / Cr Inventario) con el motor existente, sin
ingreso. La **acumulación no genera asiento**. La **anulación** y la **NC** revierten asiento y
stock (incluidas las líneas de regalo). El análisis y los ejemplos están en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §20.

**Anulación vs Nota de Crédito.** La reversión se hookea en el **motor** (cubre POS y Ventas) y es
**idempotente**:

| Corrección | Puntos ganados | Puntos canjeados | Cupón | Auditoría |
|---|---|---|---|---|
| **Anular** la factura (con supervisor, dentro del plazo; §7.3) | `REVERSAL` −`posPointsEarned` (todo) | `REVERSAL` +`posPointsRedeemed` (todo) | Redención **`REVERSED`**: cupón reutilizable | `POS_LOYALTY_REVERSAL` `CREATE` |
| **NC total** (`ratio = 1`) | Se revierten todos | Se restauran todos | Redención **`REVERSED`** | `POS_LOYALTY_REVERSAL` `CREATE` |
| **NC parcial** (`ratio < 1`) | `floor(posPointsEarned × ratio)` (delta contra lo ya revertido) | `floor(posPointsRedeemed × ratio)` (nunca más que lo canjeado) | **No** se restaura (solo `ratio >= 1`) | `POS_LOYALTY_REVERSAL` `CREATE` |

`ratio = min(1, Σ total de NC no anuladas / total de la factura)`; cada NC crea solo el **delta**
contra lo ya revertido (`NC:<id>:ACCRUAL` / `NC:<id>:REDEEM`). **El saldo puede quedar negativo** si
el cliente ya gastó los puntos que se le revierten: se **permite** (no hay piso en cero). El
`AuditLog` **`POS_LOYALTY_REVERSAL`** (`CREATE`) guarda en `after`: `invoiceId`, `creditNoteId`,
`ratio`, `earnedReversed`, `redeemedRestored` y `couponRestored`. Stock, COGS y asiento los revierte
el **motor existente** (las líneas de regalo incluidas). Si la factura **no tiene lealtad**, la
reversión es un **no-op** y **no deja** `POS_LOYALTY_REVERSAL`.

**Reporte de lealtad.** `GET /pos/loyalty/report?from=YYYY-MM-DD&to=YYYY-MM-DD` (`pos:view`) →
`{from, to, totals: {invoicesWithLoyalty, pointsEarned, pointsRedeemed, couponsUsed, couponDiscount,
pointsDiscount, giftsQty, giftsCost}, byCoupon: [{couponId, code, name, type, uses, discount,
giftQty}]}`. Cuenta **facturas no anuladas** del rango (día calendario del tenant; mismos
parámetros y validación que el reporte de caja: por defecto `from`/`to` = **hoy**, `to` **inclusivo**,
invertido → `El rango de fechas es inválido: "<from>" es posterior a "<to>"`).
`giftsQty` = Σ cantidades de líneas de regalo; `giftsCost` = Σ `totalCost` de las líneas de regalo
(redondeado a centavos); `byCoupon` se arma sobre redenciones **`ACTIVE`**, ordenado por **usos
descendente** y **código ascendente**. En la UI está en **Lealtad y promociones → Resumen**. **No es
un reporte de caja**:
la lealtad no toca el arqueo ni el efectivo esperado (ver
[cap. 10 §5.7](10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja)).

**Permisos y auditoría.** **No hay permiso ni rol nuevos**: ver la lealtad y el saldo/reporte usa
`pos:view`; configurar y administrar cupones usa `pos:edit`; aplicar lealtad y la vista previa usa
`pos:create`; el regalo manual exige `pos:supervisor` solo cuando la configuración lo pide. La
auditoría (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`, `POS_LOYALTY_REVERSAL`)
se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría**. El `CAJERO`
conserva sus permisos y no gana `pos:supervisor` ni `settings` en escritura; la tarea de
configurar la lealtad es de administración (§12).

**Ejemplo completo.** Empresa con `enabled = true`, `pointsPerCurrencyUnit = 1.0000`,
`accrualBasis = TOTAL`, `FLOOR`, `minPurchaseForPoints = 0`, `pointsExpiryMonths = 0`,
`pointValue = 0.0100`, `minRedeemPoints = 100`, `redeemStepPoints = 100`, `maxRedeemPercent = 50`,
`allowRedeemOnCredit = false`, `couponStackWithPoints = true`, `allowManualGift = true`,
`manualGiftRequiresSupervisor = true`, `maxGiftQtyPerLine = 10`. Cliente con **800 puntos**;
artículo de **Bs 100,00** (IVA 13 % SIN: IVA 13,00; neto 87,00):

1. Se selecciona el cliente → el POS muestra **`Puntos: 800`**.
2. Se aplica el cupón **`BIENVENIDA10`** (`PERCENT 10`, `minPurchase 50`, `combinableWithPoints
   true`): **Descuento cupón −Bs 10,00**; la vista previa devuelve `totalAfter` Bs 90,00.
3. Se canjean **500 puntos**: **Descuento puntos −Bs 5,00**; total de la venta **Bs 85,00**
   (IVA 11,05; neto 73,95).
4. Se agrega un **regalo manual** `TAZA` × 1 con motivo «Cortesía por compra»; el POS pide
   credenciales de supervisor (un cajero con `pos:supervisor` puede usar las suyas); **Regalos
   (0.00)**; el
   total sigue **Bs 85,00**.
5. Se cobra Bs 85,00 (sin propina). La factura guarda `posCouponCode = 'BIENVENIDA10'`,
   `posCouponDiscountAmount = 10,00`, `posPointsRedeemed = 500`,
   `posPointsDiscountAmount = 5,00` y `posPointsEarned = 85`; la salida `loyalty` devuelve
   `pointsEarned: 85`, `pointsRedeemed: 500`, `pointsDiscount: 5,00`, `couponDiscount: 10,00`,
   `giftsQty: 1` y `pointsBalance: 385` (800 − 500 + 85).
6. **Asiento:** Dr CxC 85,00 / Cr Ventas 73,95 + Cr IVA 11,05; **Dr COGS / Cr Inventario** por el
   costo promedio de la `TAZA` regalada; el cobro en efectivo se registra aparte como **Incoming
   Payment** (Dr Caja / Cr CxC). La acumulación de 85 puntos **no** genera asiento.
7. **Ticket/PDF:** `Descuento cupón: 10.00`, `Descuento puntos: 5.00`, `Regalo: TAZA — Cortesía
   por compra` y `Puntos ganados: 85`.
8. Si luego se **anula** la factura: se revierten los 85 puntos ganados, se restauran los 500
   canjeados (saldo 800), el cupón vuelve a estar disponible y la factura `CANCELLED` deja de
   contar en el arqueo, en el reporte y en los libros.

**Límites declarados de 2.5.**

- **Sin pasarela externa ni app de fidelidad.** Programa local al POS/ERP.
- **Sin ajuste manual de puntos** (no hay endpoint ni pantalla para sumar/restar a mano) y **sin
  historial de movimientos por cliente en la UI** (sí saldo, próximos vencimientos y reporte
  agregado).
- **El saldo de puntos puede quedar negativo** tras una reversión (anulación/NC) si el cliente ya
  gastó los puntos que se le revierten; se **permite** y se declara (no hay piso en cero).
- **Sin puntos por producto/campaña** (solo base por importe) y **sin cupones por
  producto/categoría** (solo monto/porcentaje/regalo, mínimo y usos); **un cupón por venta**.
- **Sin lealtad en pedidos, cotizaciones, ventas menores, facturas de reserva ni venta en espera**
  (el POS bloquea aparcar con cupón/puntos/regalos: `Quita el cupón, los puntos y los regalos antes
  de aparcar la venta.`).
- **Sin lealtad fuera del POS** (Ventas no captura cupón/puntos/regalos; la reversión por
  anulación/NC sí corre en el motor).
- **Sin ZPL** y **sin cambios a los incrementos 2.1–2.4**; **sin cuentas ni `EntryType` nuevos**;
  migración `pos_loyalty` **aditiva**.

### 5.15 Delivery (Incremento 2.6 de Fase 2)

**Qué es.** Un **programa opcional y parametrizable por empresa** para **repartir pedidos con
reparto propio** desde la caja: el cajero arma el carrito, toma los **datos de entrega**, elige la
**zona** (que fija la **tarifa**), la **política de pago** (**contra entrega** o **prepago**) y el
**repartidor**, y el reparto recorre una **cadena de estados** hasta quedar **entregado**, **no
entregado** o **cancelado**. Se configura en **Delivery** (`/pos-delivery`); **sin fila de
configuración el programa está DESHABILITADO** (`enabled = false` por defecto) y el POS se ve
**igual que antes**: no aparece el modo Delivery. La factura del reparto es una **venta POS normal**
(ítems + **línea de servicio de envío**) que aparece en **Ventas**; **no** se generan
`SalesOrder`/`DeliveryOrder` del ERP.

> **Ampliación 2.6-b «Delivery avanzado» (§5.19).** Cuatro funciones **opcionales y apagadas por
> defecto** en la misma configuración: **propina real al repartidor** (`courierTipReal`), **reserva
> de stock en repartos COD** (`reserveStockOnCod`), **tarifa por distancia** (`distanceFeeEnabled`,
> `distanceBaseKm`, `distanceFeePerKm`) y **canal externo / apps** con comisión informativa
> (`externalChannelsEnabled`, `appCommissionPct`). No agregan permisos ni cuentas; la factura del
> reparto sigue siendo la FVE directa POS normal. Detalle en §5.19.

| Hace | No hace |
|---|---|
| Se **activa y parametriza por empresa** (switch maestro, políticas de pago, requisitos de entrega, mínimo, envío gratis, artículo de servicio de envío, propina al repartidor y minutos prometidos) | No viene activo por defecto; sin configurar no hay modo Delivery, ni zonas, ni repartidores |
| Administra **zonas con tarifa** (globales o por sucursal) y **repartidores propios** (lista interna del POS) | No hay repartidores terceros, integración automática con apps externas (el canal APP de 2.6-b es registro manual, §5.19), TMS, rutas optimizadas ni notificaciones WhatsApp/SMS |
| Calcula el **envío** con la tarifa de la zona y el **envío gratis desde** un umbral; valida el **pedido mínimo** y exige un **artículo de servicio de envío** cuando el envío es `> 0` | No hay **reserva de stock** en contra entrega salvo la opción **2.6-b** (`reserveStockOnCod`, §5.19); sin ella se revalida al entregar. No hay cupones de envío gratis |
| Cobra **prepago** (factura, stock, asiento y cobro **al crear**) o **contra entrega** (factura, stock, asiento y cobro **al entregar**), con **pago único** repartido en medios (efectivo, tarjeta, transferencia o QR) | No admite **crédito (fiado)** ni **anticipos/abonos** en el reparto; no hay **entregas parciales** ni reintentos: un reparto = una factura |
| Lleva una **cadena estricta de estados** (`PENDING → PREPARING → ON_THE_WAY → DELIVERED / NOT_DELIVERED`; `CANCELLED` desde `PENDING` o `PREPARING`) y audita cada paso | No se reabre un reparto `CANCELLED` ni `NOT_DELIVERED`; no se salta `PREPARING` para salir a la calle |
| Emite un **Comprobante de entrega** (PDF) y un **reporte de delivery** por rango (totales, por repartidor y por zona) | El comprobante **no reemplaza la factura**; el reporte es **por reparto** (no por factura) y **no** es el Reporte de caja |
| Permite **propina al repartidor informativa** (no integra total, pagos, factura, asiento ni arqueo) | No hay **propina del cajero** (2.3) en el modo Delivery; la propina al repartidor es informativa y se asume en efectivo para el repartidor. Con **2.6-b** (`courierTipReal = true`) es **propina real**: se cobra en efectivo directamente al repartidor al entregar y **sigue sin integrar** total, pagos, factura, asiento ni arqueo (§5.19) |

**Dónde está (UI).**

- **Página «Delivery»** (`Ventas → Punto de venta → Delivery`, URL `/pos-delivery`; `pos:view` para
  ver, `pos:edit` para editar; sin `pos:edit` queda en **modo solo lectura**). Pestañas
  **Configuración**, **Zonas**, **Repartidores**, **Repartos** y **Resumen**:
  - **Configuración:** secciones **Programa de delivery** (switch **«Habilitar delivery»**),
    **Políticas de pago** (**«Permitir pago anticipado (prepago)»**, **«Permitir pago contra
    entrega (COD)»**, **«Política por defecto»** con **«Contra entrega (COD)»** / **«Pagado al
    pedir (prepago)»**), **Datos de entrega** (**«Exigir teléfono»**, **«Exigir dirección»**,
    **«Exigir referencia»**, **«Exigir repartidor para despachar»**), **Tarifas** (**«Pedido mínimo
    (Bs)»**, **«Envío gratis desde (Bs)»**, **«Artículo de servicio de envío»**) y **Repartidor y
    tiempo** (**«Permitir propina al repartidor»**, **«Minutos prometidos por defecto»**) +
    **Guardar**. Con el programa apagado la página avisa **«El delivery está deshabilitado: el POS
    no muestra el modo Delivery y las ventas del mostrador siguen funcionando igual.»**.
  - **Zonas:** tabla **Nombre**, **Sucursal**, **Tarifa**, **Activa**, **Orden**; **«+ Nueva
    zona»** y modal **«Nueva zona»** / **«Editar zona»** (Nombre, Sucursal o **«Todas las
    sucursales»**, Tarifa (Bs), Activa, Orden); **Eliminar** con confirmación (el 409 se muestra
    con su literal).
  - **Repartidores:** tabla **Nombre**, **Teléfono**, **Activo**; **«+ Nuevo repartidor»** y modal
    **«Nuevo repartidor»** / **«Editar repartidor»**; **Eliminar**.
  - **Repartos:** listado con filtros **Estado** (Todos, Pendiente, En preparación, En camino,
    Entregado, No entregado, Cancelado), **Desde**, **Hasta** y buscador **«Buscar por código,
    cliente, teléfono o dirección...»**; acciones por fila (**Ver detalle**, **Comprobante** y las
    transiciones); detalle con ítems, zona, referencia, notas, motivos e **invoice** asociado.
  - **Resumen:** rango **Desde**/**Hasta** + tarjetas **Repartos**, **Pendientes**, **En
    preparación**, **En camino**, **Entregados**, **No entregados**, **Cancelados**, **Ventas**,
    **Envíos** y **Propinas**, y tablas **Por repartidor** y **Por zona** (`GET
    /pos/delivery/report`).
- **POS — modo «Delivery»** (junto a **«Vender» / «Pedido» / «Cotización»**; visible solo si `GET
  /pos/delivery/config` está `enabled`):
  - Mismo catálogo, carrito y cliente; botón primario **«Continuar con delivery»** en vez de
    **«Cobrar»**; sin **«Aparcar venta»** ni **«Asignar lotes/series»**; sin lealtad canjeable ni
    propina de cajero.
  - Modal **«Datos de entrega»**: **Datos de entrega** (**Dirección de entrega**, **Teléfono de
    contacto**, **Referencia**) y **Entrega** (**Zona de envío**, **Repartidor (opcional)**,
    **Hora prometida**, **Política de pago**, **Propina al repartidor (opcional)**,
    **Notas de entrega (opcional)**); totales **Subtotal**, **Envío** (o **Envío (gratis)**, con
    valor **Gratis**) y **Total**; botón **«Crear reparto»** (COD) o **«Cobrar y crear reparto»**
    (prepago, con bloque **Pagos**: Efectivo, Tarjeta, Transferencia, QR, **Agregar pago** /
    **Quitar pago**). Sin carrito: **`Agrega al menos un artículo antes de crear un reparto.`**;
    sin caja: botón deshabilitado con tooltip **`Abre la caja para crear un reparto`**.
  - **No confundir «Subtotal» del modal con `subtotal` del API:** en el modal **«Datos de entrega»**,
    **Subtotal** = **base de ítems con IVA incluido** (Σ `lineTotal` del carrito, **sin envío**); en
    el **listado/detalle** y la **factura**, `subtotal` = **neto sin IVA** (con `tax` y `total`;
    `total = subtotal + tax`), y el **reporte** publica `salesTotal` = Σ `total` (no `subtotal`).
    `(subtotal + tax) − deliveryFee` = base de ítems con IVA cuando el envío facturado es la tarifa
    (artículo de envío con IVA **incluido** o **exento**; con IVA **excluido**, el envío facturado
    es `deliveryFee` + su IVA). **Son dos conceptos distintos, no un defecto.**
  - Al crear: aviso **«Reparto DEL-000001 creado»**, el carrito se limpia y el reparto queda
    listado.
  - **«Repartos»** (modal del modo Delivery): listado del terminal (hoy; filtro de estado) con
    Código, Cliente, Dirección, Zona, Total, Estado, Repartidor y Hora prometida; acciones
    **Preparar**, **En camino**, **Entregar**, **No entregado**, **Cancelar** y **Comprobante**.
  - Modales: **«Entregar reparto»** (**Total a cobrar**, **Propina al repartidor (opcional)**,
    pagos, **Registrar entrega**; en prepago: **«El reparto ya está pagado: solo se registra la
    entrega y la factura <código> queda como está.»**), **«En camino»** (select **Repartidor** +
    **Confirmar**), **«No entregado»** (**Motivo de no entrega**, **Propina al repartidor
    (opcional)** si prepago, **Autorización de supervisor** solo si prepago, **Marcar no
    entregado**) y **«Cancelar reparto»** (**Motivo de cancelación**, supervisor solo si prepago,
    **Cancelar reparto**).
  - Avisos de éxito: **«Reparto creado»** (o **«Reparto DEL-000001 creado»**), **«Reparto
    actualizado»**, **«Entrega registrada»**, **«Reparto no entregado»** y **«Reparto cancelado»**;
    **«Comprobante»** abre/descarga el PDF sin aviso de éxito (si falla: **`No se pudo generar el
    comprobante de entrega.`**); los errores muestran el **literal del backend**.
- **Comprobante:** PDF **«Comprobante de entrega»** (`GET /pos/deliveries/:id/receipt?format=…`),
  desde el POS o desde la lista de repartos.
- **Ayuda:** tema **`pos-delivery`** («Delivery») del Centro de ayuda.

**Configuración (parametrización completa).** Una **fila por empresa** (`PosDeliveryConfig`);
`GET /pos/delivery/config` (`pos:view`) devuelve la configuración efectiva (defaults si no hay
fila) con `isDefault`, `updatedAt`, `updatedById` y `deliveryFeeItem: {id, code, name} | null`;
`PATCH /pos/delivery/config` (`pos:edit`) es un **upsert parcial** y deja `AuditLog`
**`POS_DELIVERY_CONFIG` `UPDATE`**. Con `enabled = false` el POS no muestra el modo Delivery y la
venta de mostrador no cambia.

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro** del delivery |
| `allowPrepaid` | `true` | booleano | ¿Se admite **pagado al pedir** (prepago)? |
| `allowCashOnDelivery` | `true` | booleano | ¿Se admite **pago contra entrega** (COD)? |
| `defaultPolicy` | `COD` | `PREPAID` \| `COD` | Política que propone el POS; debe estar permitida (si no, se usa la permitida) |
| `requirePhone` | `true` | booleano | ¿Exige **teléfono de contacto**? |
| `requireAddress` | `true` | booleano | ¿Exige **dirección de entrega**? |
| `requireReference` | `false` | booleano | ¿Exige **referencia**? |
| `requireCourier` | `true` | booleano | ¿Exige **repartidor** para pasar a **En camino**? |
| `minOrderAmount` | `0.00` | número `>= 0` (2 decimales) | **Pedido mínimo** sobre la base de ítems (sin envío); **0 = sin mínimo** |
| `freeDeliveryOver` | `0.00` | número `>= 0` (2 decimales) | **Envío gratis** si la base de ítems `>=` el umbral; **0 = sin envío gratis** |
| `deliveryFeeItemId` | `null` | artículo activo, vendible y **no inventariable** | **Artículo de servicio de envío** con el que se factura la tarifa; obligatorio si el envío resultante es `> 0` |
| `courierTipEnabled` | `true` | booleano | ¿Se admite **propina al repartidor** (informativa)? |
| `defaultPromisedMinutes` | `45` | entero `0..480` | Minutos que el POS suma a la hora actual para proponer la **hora prometida** |

**Validaciones de la configuración** (400; el backend revalida con estos literales; la página
valida la forma antes de guardar con mensajes propios, ver
[guía de delivery](../guides/guia-delivery-pos.md) §18.6):

| Regla inválida | Mensaje |
|---|---|
| `allowPrepaid` y `allowCashOnDelivery` **ambas en `false`** | `Debe habilitar al menos una política de pago (pago anticipado o contra entrega).` |
| `defaultPolicy` distinto de `PREPAID`/`COD` | `La política de pago por defecto debe ser "PREPAID" o "COD".` |
| `minOrderAmount` negativo, no numérico o con más de 2 decimales | `El pedido mínimo (minOrderAmount) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| `freeDeliveryOver` negativo, no numérico o con más de 2 decimales | `El umbral de envío gratis (freeDeliveryOver) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| `defaultPromisedMinutes` fuera de `0..480` o no entero | `Los minutos prometidos por defecto (defaultPromisedMinutes) deben ser un entero entre 0 y 480.` |
| `deliveryFeeItemId` inexistente, inactivo, no vendible o inventariable | `El artículo de envío debe ser un artículo de servicio activo, vendible y no inventariable.` |
| Un booleano con valor que no es booleano (p. ej. `enabled`) | `El campo <campo> debe ser booleano.` |

La política por defecto debe estar permitida (si no lo está, el backend usa la permitida).

**Zonas, tarifas, mínimo y envío gratis.**

- **Zonas** (`PosDeliveryZone`): `name` (1..60), `branchId?` (`null` = **todas las sucursales**; si
  viene, sucursal del tenant; la respuesta agrega `branchName?`), `fee` (`>= 0`), `active` (default
  `true`), `sortOrder` (default `0`). **Nombre único por empresa y sucursal/sucursal global** →
  **409** `Ya existe una zona de
  envío con ese nombre.`. CRUD `/pos/delivery/zones` (`pos:view`/`pos:edit`); `DELETE` solo si
  ningún reparto la referencia → si no, **409** `La zona tiene repartos registrados; desactívela en
  lugar de eliminarla.`. La zona se guarda por `zoneId` con **snapshot `zoneName`** (renombrar o
  cambiar la tarifa no altera los repartos ya creados). La zona debe estar **activa**, ser del
  tenant y **de la sucursal del terminal (o global)** → si no, **400** `La zona de envío no existe
  o no está activa.`. Otras validaciones: `name` 1..60 → `El nombre de la zona es obligatorio y
  debe tener entre 1 y 60 caracteres.`; `fee` `>= 0` con hasta 2 decimales → `La tarifa de la zona
  debe ser un número mayor o igual a 0 con hasta 2 decimales.`; `sortOrder` entero `0..9999` → `El
  orden de la zona (sortOrder) debe ser un entero entre 0 y 9999.`; `branchId` inexistente → `La
  sucursal de la zona no existe.`; zona inexistente → **404** `Zona de envío no encontrada`.
- **Fórmulas:** `base = Σ lineTotal de los ítems (sin envío)`; `free = freeDeliveryOver > 0 && base
  >= freeDeliveryOver`; `fee = free ? 0 : feeZona`; el envío se factura con el **artículo de
  servicio de envío** (§ «Artículo de envío»). El **pedido mínimo** se evalúa sobre la **base de
  ítems** (`base < minOrderAmount` → **400** `El pedido mínimo para delivery es Bs <min>.`), y el
  **envío gratis** también **antes del envío** (el envío no ayuda a alcanzar el umbral).
- **Ejemplo** (`minOrderAmount = 30,00`, `freeDeliveryOver = 150,00`, zona **Centro** = 10,00,
  zona **Norte** = 15,00, artículo de envío con IVA 13 % incluido): 1 × `CAFE` (Bs 100,00) por
  **Centro** → envío 10,00, total **110,00**; por **Norte** → envío 15,00, total **115,00**; 2 ×
  `CAFE` (200,00) por **Centro** → envío **gratis**, total **200,00**; 1 × `CAFE` + 1 × `TAZA`
  (150,00) → envío **gratis** (borde: 150,00 alcanza), total **150,00**; base 149,99 → envío 10,00,
  total **159,99**; base 25,00 → **400** por mínimo (borde: 30,00 cumple). `minOrderAmount = 0` → sin
  mínimo; `freeDeliveryOver = 0` → **nunca** hay envío gratis; una zona con tarifa `0,00` cobra
  envío 0 sin marcar `freeDelivery`. **Los importes de los mensajes se escriben con 2 decimales y
  punto** (`Bs 30.00`, `Bs 30.50`, `Bs 30.55`; p. ej. `El pedido mínimo para delivery es Bs
  30.00.`); los importes **en pantalla** (totales, tablas y PDF) van en **formato local es-ES**
  (`Bs 30,00`, `Bs 1.005,12`). **Cuándo hay línea de envío:** solo si `fee > 0`; con envío gratis por umbral o tarifa de
  zona `0` **no** se agrega línea de envío a la factura ni se envía `deliveryFee` (`deliveryFee =
  0`). `POST /pos` admite `deliveryFee: {itemId, amount}` **solo** para el artículo configurado
  (no exige `enabled = true`; `amount` `0..100000` con hasta 2 decimales —si no, **400** `El
  importe del envío debe ser un número entre 0 y 100000 con hasta 2 decimales.`—); `amount = 0`
  agrega una línea de servicio de importe 0, y el flujo de delivery no la manda cuando el envío es
  0.

**Artículo de servicio de envío y su IVA.** El envío se factura como una **línea de servicio**
dentro de la factura del reparto: precio = **tarifa**, cantidad 1, sin descuentos, **sin stock**,
al final, con `SaleInvoiceItem.isDeliveryFee = true`; su nombre en ticket/PDF es el del artículo
(p. ej. «Envío»). El artículo (`deliveryFeeItemId`) debe ser **activo, vendible y no inventariable**
(servicio), y **su indicador de IVA** decide el tratamiento: con IVA 13 % **incluido**, la tarifa
es el importe final (base 100 + envío 10 → subtotal 95,70, IVA 14,30, total **110,00**); con IVA
**excluido**, la tarifa es el neto y la factura le suma su IVA (envío 10,00 + IVA 1,30 → total
**111,30**); **exento** → sin IVA en el envío (subtotal 97,00, IVA 13,00, total **110,00**). Sin
artículo configurado y envío `> 0` → **400** `El envío requiere configurar el artículo de servicio
de envío.`; al guardar la configuración con un artículo que no sea servicio activo, vendible y no
inventariable → **400** `El artículo de envío debe ser un artículo de servicio activo, vendible y
no inventariable.`.

**Políticas de pago y momento de facturación.**

| | **Contra entrega (COD)** | **Prepago (pagado al pedir)** |
|---|---|---|
| **Cobro** | Al **entregar** (modal **Entregar reparto**) | Al **crear** (bloque **Pagos**) |
| **Pagos en el alta** | **No** → `Los pagos se registran al entregar en un reparto contra entrega.` | **Obligatorios**: deben sumar el total → `Los pagos deben sumar el total de la venta (Bs <total>).` |
| **Factura POS** | Se crea **al entregar** | Se crea **al crear**; el reparto nace `PENDING` con `saleInvoiceId` |
| **Stock/kardex** | **Sin reserva** salvo `reserveStockOnCod` (2.6-b, §5.19); se revalida y descuenta **al entregar** | Se mueve **al crear** |
| **Asiento** | **Al entregar** | **Al crear** |
| **Cobro/arqueo** | **Al entregar**, en la **sesión abierta** de ese momento | **Al crear**, en la **sesión de creación** |
| **Totales** | **Estimación** al crear; se **recalculan al entregar** | Los de la **factura** |
| **Si se cancela o no se entrega** | **Nada que revertir** | Se **anula la factura** con supervisor (revierte pagos, stock/kardex, asiento y lealtad) |

- **Medios admitidos:** solo **efectivo, tarjeta, transferencia o QR** (sin crédito ni
  anticipo/abono); si no → **400** `El delivery solo admite pagos en efectivo, tarjeta,
  transferencia o QR.`. La **propina del cajero** (2.3) no aplica en delivery.
- **Política pedida no habilitada:** `El pago anticipado no está habilitado.` / `El pago contra
  entrega no está habilitado.`. **Programa apagado:** `El delivery no está habilitado.`.
- **Sin pago parcial ni crédito:** los medios se reparten en `payments` y deben sumar exactamente
  el total; el reparto no admite `credit` ni abono.

**Cliente, datos de entrega, repartidores y propina.**

- **Cliente identificado y activo** obligatorio: el consumidor final (cliente genérico) no se admite
  → **400** `El delivery requiere un cliente identificado.`; socio inexistente → **404** `Socio no
  encontrado`.
- **Datos de entrega:** si `requireAddress` → `La dirección de entrega es obligatoria.` (3..200);
  si `requirePhone` → `El teléfono de contacto es obligatorio para el delivery.` (5..30); si
  `requireReference` → `La referencia de entrega es obligatoria.` (1..120); `notes` ≤ 240. La
  `promisedAt` se valida al crear: inválida → `La hora prometida no es válida.`; no futura →
  `La hora prometida debe ser futura.`. El modal **«Datos de entrega»** valida la forma con
  mensajes propios (largos, propina, QR; [guía de delivery](../guides/guia-delivery-pos.md) §18.6)
  y el backend revalida con estos literales. **Las direcciones son texto** (no hay maestro de
  direcciones).
- **Repartidores** (`PosCourier`): `name` (1..60), `phone?` (≤ 30), `active` (default `true`);
  **nombre único por empresa** → **409** `Ya existe un repartidor con ese nombre.`; `DELETE` solo
  si no tiene repartos → **409** `El repartidor tiene repartos registrados; desactívelo en lugar de
  eliminarlo.`; **solo activos** se asignan al crear o al despachar. Con `requireCourier = true`,
  `ON_THE_WAY` sin repartidor → **400** `Debe asignar un repartidor antes de despachar.` (se puede
  asignar en el alta con `courierId` o en la transición **En camino**). Validaciones: nombre vacío
  o de más de 60 → `El nombre del repartidor es obligatorio y debe tener entre 1 y 60 caracteres.`;
  teléfono de más de 30 → `El teléfono del repartidor no puede superar los 30 caracteres.`;
  repartidor inexistente → **404** `Repartidor no encontrado`; repartidor inactivo o ajeno al
  tenant al asignar → **400** `El repartidor no existe o no está activo.`.
- **Propina al repartidor:** `courierTipAmount` (`0..100000`, ≤ 2 decimales); inválida → **400**
  `La propina al repartidor debe ser un número mayor o igual a cero.`; con `courierTipEnabled =
  false` y `> 0` → **400** `La propina al repartidor no está habilitada.`. Es **informativa**: no
  integra `total`, `payments`, factura, asiento ni arqueo (se asume efectivo para el repartidor);
  se puede editar al entregar o al marcar no entregado. La **propina del cajero** (2.3) no aplica.

**Artículos y reglas del carrito.** Solo artículos **inventariables, activos, vendibles, sin
lote/serie (`trackingType = NONE`) y que no sean kits** → si no, **400** `El delivery solo admite
artículos inventariables simples (sin lote, serie ni kit).`; artículo inexistente → **404**
`Artículo <id> no encontrado`. **1..100 líneas** → fuera de rango: **400** `El delivery debe tener
entre 1 y 100 líneas.`; cantidad no positiva → **400** `La línea <n>: la cantidad debe ser un
número mayor a cero.`. Snapshot validado
(`itemId, code, name, quantity, price, discountPct?, discountAmt?, discountTotal, taxIndicatorId?,
uomId?, lineTotal`). **Descuento manual de línea** permitido con el mismo motor y tope
(`posLineDiscountMaxPct` + excepción de supervisor como en `POST /pos`): la excepción se pide en el
alta o al entregar un COD con `supervisor` y `discountOverrideReason`; **sin `priceOverride`, sin
UDF, sin `orderId`**. **Sin lealtad canjeable** (no cupón, puntos ni regalos); **sí acumulación
automática** de puntos si el programa de lealtad está activo y el cliente identificado, porque la
factura es una venta POS normal.

**Estados y transiciones** (`PosDeliveryStatus`; auditadas en `AuditLog` **`POS_DELIVERY`**
`CREATE`/`UPDATE`; `after: {from, to, courierId?, courierName?, invoiceId?, reason?, attempts?,
cancelledInvoice?}`):

| Estado | Significado | Terminal |
|---|---|---|
| `PENDING` | Creado, aún no se prepara | No |
| `PREPARING` | En preparación | No |
| `ON_THE_WAY` | Despachado, en camino (con repartidor si `requireCourier`) | No |
| `DELIVERED` | Entregado y facturado | **Sí** |
| `NOT_DELIVERED` | No entregado (`attempts++`) | **Sí** |
| `CANCELLED` | Cancelado antes de salir a la calle | **Sí** |

- **Permitidas:** `PENDING → PREPARING`; `PREPARING → ON_THE_WAY` (con `courierId` opcional y
  `dispatchedAt`); `ON_THE_WAY → DELIVERED | NOT_DELIVERED`; `PENDING|PREPARING → CANCELLED`.
  **`PENDING → ON_THE_WAY` no** (cadena estricta). Transición inválida → **409** `Transición de
  reparto no permitida: <actual> → <pedida>.`.
- **`POST /pos/deliveries/:id/status`** (`pos:create`, terminal accesible, sesión abierta → si no,
  **409** `Abre la caja para registrar el delivery.`): body `{status: 'PREPARING'|'ON_THE_WAY',
  courierId?}`; `courierId` se acepta en cualquiera de las dos transiciones (repartidor **activo**)
  y `dispatchedAt` se sella solo al pasar a `ON_THE_WAY`. `PENDING|PREPARING → CANCELLED` va por
  `/cancel`; `ON_THE_WAY → DELIVERED` por `/deliver`; `ON_THE_WAY → NOT_DELIVERED` por
  `/not-delivered`.

**Crear el reparto** (`POST /pos/deliveries`, `pos:create` + terminal accesible + **sesión abierta**
→ si no, **409** `Abre la caja para registrar el delivery.`). Acepta `terminalId?` y
`posSessionId?` (**al menos uno**; con `posSessionId` la sesión debe estar `OPEN`, ser del usuario y
corresponder a la terminal —si no, `La sesión de caja no corresponde a la terminal indicada.`—; sin
`posSessionId` se toma la sesión `OPEN` del usuario en la terminal indicada), `courierId?`
(repartidor activo) y, si un descuento manual supera el tope, `supervisor` +
`discountOverrideReason`. **Orden de validación:** delivery habilitado → cliente identificado →
política permitida → terminal/sesión → sucursal → zona → repartidor → datos de entrega → propina →
artículos y precio (mínimo, envío gratis, tarifa y artículo de envío) → excepción de descuento →
pagos (prepago). **Respuestas:** el alta (`POST /pos/deliveries`) responde **201**; `status`,
`deliver`, `not-delivered` y `cancel` responden **200**. En **COD** no admite `payments`, no crea
factura, no mueve stock/kardex, no genera
asiento ni cobros; guarda la **estimación** con el mismo motor (`subtotal/tax/total`), estado
`PENDING`, `saleInvoiceId = null`. En **PREPAID** exige `payments` que sumen el total estimado y
crea la **factura POS** con el motor existente (ítems + `deliveryFee` si `fee > 0` + `payments`);
si la factura falla, **no** queda reparto; el reparto nace `PENDING` con `saleInvoiceId` y los
totales de la factura.

**Entregar** (`POST /pos/deliveries/:id/deliver`, `pos:create`, terminal accesible y **sesión
abierta** → si no, **409** `Abre la caja para registrar la entrega.`). Solo desde `ON_THE_WAY` →
**400** `Solo se puede entregar un reparto en camino.`.
- **COD:** body `{payments, courierTipAmount?}` (y `supervisor` + `discountOverrideReason` si al
  re-preciar un descuento manual supera el tope); **recalcula el total** con el motor vigente
  (precio efectivo del socio + `pricePosSaleLine` + indicador del snapshot + descuento manual
  original; re-evalúa el **envío** gratis/tarifa con la configuración y la zona vigentes; el
  **pedido mínimo no se re-exige** al entregar). Si cambió respecto de `delivery.total`, actualiza
  `deliveryFee`/`freeDelivery`/`subtotal`/`tax`/`total` del reparto y exige que los `payments`
  sumen el total nuevo (`Los pagos deben sumar el total de la venta (Bs <total>).`); crea la
  **factura POS** en la sesión abierta actual (ítems del snapshot + `deliveryFee` solo si
  `fee > 0` + pagos, sin lealtad canjeable ni propina de cajero); `DELIVERED`, `deliveredAt`,
  `saleInvoiceId`, totales = factura. **Ejemplo de recálculo:** si el `CAFE` (Bs 100,00) sube a
  **Bs 110,00** antes de entregar, el total pasa de **110,00** a **120,00** (subtotal **104,40**,
  IVA **15,60**); los pagos deben sumar **120,00** (`Los pagos deben sumar el total de la venta (Bs
  120.00).`).
- **PREPAID:** sin pagos; la factura ya existe; solo `DELIVERED`/`deliveredAt` (y
  `courierTipAmount` si viene); `saleInvoiceId` intacto.

**No entregado y cancelación.**

- **No entregado** (`POST /pos/deliveries/:id/not-delivered`, `pos:create` + terminal accesible +
  **sesión abierta** → si no, **409** `Abre la caja para registrar el delivery.`): solo
  desde `ON_THE_WAY` → **400** `Solo se puede marcar no entregado un reparto en camino.`; `reason`
  obligatorio 3..120 → **400** `El motivo de no entrega es obligatorio (3 a 120 caracteres).`;
  `attempts++`; `NOT_DELIVERED`, `notDeliveredAt`. **COD:** no había factura/stock/cobro → nada que
  revertir. **PREPAID:** cancela la factura con el flujo POS de anulación (exige `supervisor` con
  `pos:supervisor` + `sale-invoices:cancel`; body `{reason, supervisor: {username, password},
  courierTipAmount?}`; los errores de supervisor son los de siempre); la anulación revierte pagos,
  stock/kardex, asiento y lealtad; **si la anulación falla, el reparto no cambia de estado**. Audit
  `POS_DELIVERY` `UPDATE` con `reason`, `invoiceId` y `cancelledInvoice`.
- **Cancelar** (`POST /pos/deliveries/:id/cancel`, `pos:create` + terminal accesible + **sesión
  abierta** → si no, **409** `Abre la caja para registrar el delivery.`): desde `PENDING` o
  `PREPARING` → **400** `Solo se puede cancelar un reparto pendiente o en preparación.`; `reason`
  obligatorio 3..120 → **400** `El motivo de cancelación es obligatorio (3 a 120 caracteres).`;
  `CANCELLED`, `cancelledAt`. **COD:** sin efectos. **PREPAID:** misma anulación con supervisor.
  Audit `POS_DELIVERY` `UPDATE`. Un reparto `CANCELLED` o `NOT_DELIVERED` **no se reabre**.

**Propina al repartidor (informativa).** No integra `total`, pagos, factura, asiento ni arqueo; se
asume **en efectivo** para el repartidor. Ejemplo: total **110,00**, propina **5,00** → el cliente
paga **110,00**, el repartidor recibe **5,00** por fuera del cobro; factura, asiento y arqueo siguen
en **110,00**; el reporte publica `courierTips = 5,00`.

**Listado y detalle.** `GET /pos/deliveries?terminalId=&status=&from=&to=&courierId=&search=&page=&limit=`
(`pos:view`; sin sesión): `from`/`to` por **día calendario del tenant** de `createdAt`, default
**hoy**; `search` por código, cliente, teléfono o dirección; orden `createdAt desc, id desc`;
`{items, total, page, limit}` (`page` default **1**, `limit` default **20**, máx. **100**); cada
ítem con `id, code, status, paymentPolicy, partner:{id, code,
name}, contactPhone, shipToAddress, zoneName, deliveryFee, freeDelivery, subtotal, tax, total,
courierId, courierName, courierTipAmount, promisedAt, attempts, createdAt, dispatchedAt,
deliveredAt, invoiceId, invoiceCode?` (`subtotal` = **neto sin IVA**, `tax` = IVA y `total` =
neto + IVA; no es la base de ítems del modal, ver «No confundir…» arriba); `GET
/pos/deliveries/:id` (`pos:view`) devuelve el detalle con `items` (snapshot), `zoneId`,
`reference`, `notes`, `notDeliveredReason`, `cancelledReason`, `invoice: {id, code, total,
status} | null`.

**Comprobante** (`GET /pos/deliveries/:id/receipt?format=carta|rollo|media-carta`, `pos:view`, sin
sesión; default **`carta`**; archivo `comprobante-entrega-<código>`): PDF **`COMPROBANTE DE
ENTREGA`** con empresa, `DEL-…`, fecha, estado (etiqueta visible), cliente (nombre, código,
teléfono, dirección, referencia), zona, repartidor, hora prometida, fecha de entrega, ítems y línea
**Envío** (si `deliveryFee > 0`), **Subtotal** (neto sin IVA; no la base de ítems del modal, ver
«No confundir…» arriba), **IVA**, **Envío** (o **Envío: Gratis** si
`freeDelivery = true`; se omite si el envío es 0 y no es gratis), **TOTAL**, política de pago,
**Propina al repartidor** solo si `> 0`, nota de firma/recibido y las aclaraciones de que la
propina es informativa y de que el comprobante no reemplaza la factura (`Factura <código>` si
existe); con `saleInvoiceId` referencia la factura. Si falla su generación: **`No se pudo generar
el comprobante de entrega.`**. **No reemplaza la factura** ni genera asiento, stock o caja.

**Reporte de delivery.** `GET /pos/delivery/report?from&to` (`pos:view`; sin sesión;
`@SkipExchangeRate`; mismos parámetros/validación que caja: default **hoy**, `to` **inclusivo**, por
**día calendario del tenant** de `createdAt`; invertido → `El rango de fechas es inválido: "<from>"
es posterior a "<to>"`):

- `totals`: `deliveries`, `pending`, `preparing`, `onTheWay`, `delivered`, `notDelivered`,
  `cancelled`, `salesTotal`, `deliveryFees`, `courierTips`;
- `byCourier`: `[{courierId, courierName, delivered, notDelivered, salesTotal, courierTips}]`;
- `byZone`: `[{zoneId, zoneName, deliveries, delivered, salesTotal}]`.

`salesTotal`/`deliveryFees`/`courierTips` = suma sobre repartos **`DELIVERED`**
(`total`/`deliveryFee`/`courierTipAmount`); `salesTotal` es el **total con IVA** y el reporte **no**
publica `subtotal` ni `tax` (ese desglose está en el listado/detalle y la factura); `byCourier` y
`byZone` incluyen **todos los repartos no
cancelados** del rango (excluyen solo `CANCELLED`: cuentan `PENDING`, `PREPARING`, `ON_THE_WAY`,
`DELIVERED` y `NOT_DELIVERED`). Un reparto **sin repartidor** aparece en `byCourier` con
`{courierId: null, courierName: null}` al final; la zona siempre está (obligatoria al crear). Es un
reporte **por reparto** (no por factura), **no** es el Reporte de caja y **no** genera asiento. En
la UI: **Delivery → Resumen**.

**Contabilidad y tesorería.** La factura del reparto es una **Factura de Venta (FVE) POS normal**:
ítems inventariables + **línea de servicio de envío** con el **IVA del artículo configurado**
(ingreso por servicio); **prepago** = asiento, stock y cobro **al crear**; **COD** = asiento, stock
y cobro **al entregar**; **anulación prepago** = reversa completa (pagos, stock/kardex, asiento y
lealtad); **COD no entregado o cancelado** = **sin asiento**; **propina al repartidor** =
informativa, **sin asiento**; **sin cuentas ni `EntryType` nuevos**. La acumulación automática de
puntos, si aplica, **no genera asiento**. El detalle está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §21 y
[cap. 10 §5.8](10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).

**Almacén de la factura.** El reparto no pide almacén propio: la factura se emite con el **almacén
de la terminal** si lo tiene configurado o, si no, con el **almacén por defecto del usuario →
sucursal → tenant**, igual que la venta de mostrador (§2 y §5). El stock de los ítems se descuenta
del almacén efectivo de esa factura (prepago al crear; COD al entregar).

**Permisos y auditoría.** **No hay permiso ni rol nuevos**: `pos:view` (configuración, zonas,
repartidores, listado, detalle, reporte, comprobante); `pos:edit` (configuración, zonas,
repartidores); `pos:create` + terminal accesible + sesión abierta (crear, transiciones, entregar,
no entregado, cancelar); la anulación de la factura prepago usa `supervisor` con
`sale-invoices:cancel` (flujo existente). La auditoría (`POS_DELIVERY`, `POS_DELIVERY_CONFIG`) se
consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría**. El `CAJERO` conserva
sus permisos y no gana `pos:supervisor` ni `sale-invoices:cancel`; la configuración y los maestros
de delivery son tarea de administración (§12).

**Ejemplo completo (COD).** Configuración de esta sección (`enabled = true`, `allowPrepaid = true`,
`allowCashOnDelivery = true`, `defaultPolicy = COD`, `requirePhone = true`, `requireAddress =
true`, `requireReference = false`, `requireCourier = true`, `minOrderAmount = 30,00`,
`freeDeliveryOver = 150,00`, artículo `ENVIO` con IVA 13 % incluido, `courierTipEnabled = true`,
`defaultPromisedMinutes = 45`); zona **Centro** (10,00); repartidor **Luis Pérez**; cliente
identificado **Ana**; 1 × `CAFE` de **Bs 100,00**:

1. En el POS, modo **Delivery**, con Ana seleccionada y el `CAFE` en el carrito → **«Continuar con
   delivery»** → modal **«Datos de entrega»**: Dirección «Av. Principal 123», Teléfono
   «700-00001», Zona **Centro**, Repartidor **Luis Pérez**, Hora prometida (ahora + 45 min),
   Política **Contra entrega (COD)**, Propina al repartidor **5,00**, Notas «Tocar timbre».
   Totales del modal: **Subtotal 100,00** (base de ítems con IVA), **Envío 10,00**, **Total
   110,00**.
2. **«Crear reparto»**: nace **`DEL-000001`** en `PENDING` con `subtotal 95,70` (neto), `tax 14,30`,
   `total 110,00` y `deliveryFee 10,00` (estimados) y la propina informativa. **No** hay factura,
   stock, asiento ni cobro.
3. **Preparar** (`PENDING → PREPARING`) y **En camino** (`PREPARING → ON_THE_WAY`, repartidor Luis
   Pérez; `dispatchedAt`).
4. **Entregar**: el cajero registra **Efectivo 110,00** y confirma la propina **5,00**. Se recalcula
   el total (sigue 110,00), se crea la **factura POS** con `CAFE` 100,00 + **Envío** 10,00, stock
   de `CAFE` descontado, asiento y cobro en la sesión abierta; el reparto queda **`DELIVERED`** con
   `deliveredAt` y `saleInvoiceId`.
5. **Asiento** (IVA 13 % incluido): **Dr CxC 110,00** / **Cr Ventas 95,70** + **Cr IVA 14,30**;
   **Dr COGS / Cr Inventario** por el costo promedio del `CAFE`; el cobro en efectivo es un
   **Incoming Payment** aparte (Dr Caja / Cr CxC). La propina de 5,00 **no** genera asiento ni
   arqueo.
6. **Reporte** del día: `delivered = 1`, `salesTotal = 110,00`, `deliveryFees = 10,00`,
   `courierTips = 5,00`; **Luis Pérez**: `delivered = 1`, `salesTotal = 110,00`, `courierTips =
   5,00`; **Centro**: `deliveries = 1`, `delivered = 1`, `salesTotal = 110,00`.
7. **Comprobante**: «Comprobante de entrega» de `DEL-000001` con ítems, envío, totales (`Subtotal
   95,70` neto + `IVA 14,30` + `Envío 10,00` = `TOTAL 110,00`), política COD, propina 5,00 y la
   referencia a la factura.
   (El **Subtotal** del comprobante y de la factura es el **neto sin IVA**; la base de ítems con
   IVA es la del modal, **100,00**; `(95,70 + 14,30) − 10,00 = 100,00`.)

**Ejemplo completo (prepago y anulación).** 2 × `TAZA` (Bs 50,00) = base **100,00** (con IVA), zona
Centro (10,00), artículo `ENVIO`; el modal muestra **Subtotal 100,00** + **Envío 10,00** = **Total
110,00** y la factura publica `subtotal 95,70` (neto), `tax 14,30` y `total 110,00`. El cajero elige
**Pagado al pedir (prepago)**, registra **Efectivo 110,00** y pulsa **«Cobrar y crear reparto»**:

1. Se crea la **factura POS** (2 × TAZA + Envío 10,00) en la sesión de creación; stock de las 2
   `TAZA` descontado; asiento (Dr CxC 110,00 / Cr Ventas 95,70 + Cr IVA 14,30; Dr COGS / Cr
   Inventario); cobro 110,00 en efectivo; el arqueo de esa sesión sube **110,00**. El reparto queda
   `PENDING` con `saleInvoiceId`.
2. **Preparar** y **En camino**; **Entregar** (prepago): no se piden pagos; solo `DELIVERED` y
   `deliveredAt`; la factura y el arqueo no cambian.
3. **Si se cancela** en `PENDING`/`PREPARING` (o se marca **no entregado** desde `ON_THE_WAY`) con
   motivo «Cliente canceló el pedido» y credenciales de un supervisor con `pos:supervisor` +
   `sale-invoices:cancel`: se **anula la factura** (revierte cobros, stock/kardex, asiento y
   lealtad); el reparto queda `CANCELLED` (o `NOT_DELIVERED`, con `attempts = 1`). La venta
   anulada **sale del arqueo**. Si la anulación falla, el reparto **no** cambia de estado.
4. En el **reporte** de ese día el reparto `CANCELLED` cuenta en `cancelled` y en `deliveries`,
   pero **no** en `salesTotal`, `deliveryFees`, `courierTips` ni en `byCourier`/`byZone`.

**Límites declarados de 2.6.**

- **Reparto propio:** lista interna de repartidores; **sin integración automática** con apps de
  terceros (el canal APP de 2.6-b es **registro manual**, §5.19), TMS, optimización de rutas,
  seguimiento en vivo ni notificaciones (WhatsApp/SMS/email).
- **Direcciones como texto:** no hay maestro de direcciones ni geolocalización; la cobertura es la
  **zona** que elige el cajero.
- **Reserva de stock en COD: opcional (2.6-b).** Con `reserveStockOnCod = false` (default), igual
  que 2.6: se revalida al entregar y, si el stock no alcanza, la entrega falla y el reparto sigue
  `ON_THE_WAY` (corrija o marque no entregado). Con `true`, el COD **reserva** al crear
  (`PosDeliveryStockReservation` `ACTIVE`), baja el `stockAvailable`, se consume al facturar o se
  libera al anular/no entregar (§5.19).
- **Solo artículos inventariables simples:** sin lote, serie, kit, servicios (salvo la línea de
  envío), UDF ni `priceOverride`.
- **Sin lealtad canjeable** (sí acumulación automática), **sin propina del cajero** y **propina al
  repartidor informativa** por defecto o **real** (efectivo directo al entregar) con
  `courierTipReal = true` (§5.19).
- **No genera `SalesOrder` ni `DeliveryOrder` del ERP:** el reparto vive en el POS y la factura es
  la `SaleInvoice` estándar.
- **Un reparto = una factura:** sin entregas parciales ni reintentos; `NOT_DELIVERED` es terminal y
  `attempts` solo cuenta el intento fallido; `CANCELLED`/`NOT_DELIVERED` no se reabren.
- **Cobro contra entrega con pago único** (sin crédito ni anticipo), **precios estimados en COD**
  que se recalculan al entregar y **envío gratis evaluado sobre la base de ítems antes del envío**.
- **El comprobante no reemplaza la factura**; el reporte es **por reparto** (no por factura) y
  **no es el Reporte de caja**; **sin `corte X/Z` específico de delivery** y **sin cuentas ni
  `EntryType` nuevos**.
- **La anulación del reparto prepago usa la anulación de factura del POS** (dentro del plazo y con
  las reglas de hoy); **sin NC** desde el reparto.

---

### 5.16 Cobro en moneda extranjera y caja por moneda (Incremento 2.7 de Fase 2)

**Qué es.** Un **programa opcional y parametrizable por empresa** para **cobrar una venta del POS
en una moneda distinta de la local** (p. ej. **dólares**) y para **llevar la caja por moneda**:
el cajero elige la **moneda del pago**, entrega el **vuelto** en **Bs** o en la **misma divisa**, y
la sesión se **abre, cuenta y cierra por moneda**. La **divisa es el medio de cobro**: la
**factura, los totales, el IVA/IT, la lealtad, la propina, el delivery y la contabilidad siguen en
**moneda local (base)**; la factura **no** se emite en dólares. Se configura en **Monedas y tasas**
(`/pos-currency`); **sin fila de configuración o con el programa apagado (`enabled = false`)** el
POS se ve **igual que antes**: todo en moneda local y la caja con fondo, esperado y conteo en Bs.

| Hace | No hace |
|---|---|
| **Cobra en una o varias divisas** (efectivo, tarjeta, transferencia o QR) y da **vuelto en Bs o en la moneda del pago** según la política (`LOCAL`/`PAYMENT`) | No **factura en moneda extranjera**: la factura, el IVA/IT, la CxC, la lealtad, la propina, el delivery y la contabilidad siguen en **moneda local/base** (`currency = local`, `exchangeRate = 1`) |
| Admite **pagos mixtos** (Bs + divisa, o dos divisas) si la configuración lo permite, y **efectivo extranjero** con **tope en Bs equivalentes** (o lo deshabilita) | No admite **crédito (fiado)** ni **abono/anticipo** en divisa: solo en moneda local (**400**); no hay reembolso en divisa |
| Lee las **tasas del ERP** (una por par y día), **congela** la tasa en el pago y resuelve la política `TODAY`/`LATEST`; si falta la tasa, **solo se bloquea esa divisa** (la local sigue) | No inventa tasas, no usa tasa de compra/venta ni convierte **precios/listas**; no calcula impuesto en divisa ni convierte la factura |
| Lleva **fondo, esperado, conteo y diferencia por moneda** (`currencyBalances`, `expectedTotalBase`, `totalDifferenceBase`), con **arqueo ciego** y **valorización informativa** a la tasa del día | No **revalúa la caja** ni contabiliza diferencias por variación de tasa; **no hay asiento automático por diferencia de caja** |
| Registra **movimientos de caja en divisa** con su equivalente en Bs y su asiento en Bs | No hay **asiento en divisa** ni cuentas, `EntryType` o mapeos nuevos |
| **Anula, acredita y reembolsa en moneda local** por el importe base; el efectivo en divisa recibido **permanece en caja** | No hay **reembolso en divisa** ni NC en divisa; no se revierte el efectivo extranjero "como si no hubiera entrado" |
| **Delivery** y **propina** se cobran en **moneda local**; **QR** sigue con referencia y **puede cobrarse en divisa** como no-efectivo | No hay QR dinámico (**2.8**, pendiente de proveedor), ni offline (**2.9**), ni facturación/CxC/revaluación/NC en divisa (**2.7-b**) |

**Dónde está (UI).**

- **Página «Monedas y tasas»** (`Ventas → Punto de venta → Monedas y tasas`, URL `/pos-currency`;
  `pos:view` para ver, `pos:edit` para editar; sin `pos:edit` queda en **modo solo lectura** con el
  aviso «Modo solo lectura: no tienes permiso para editar la configuración de monedas (pos:edit).»):
  - **Configuración:** **«Habilitar cobro multi-moneda»** (`enabled`), **Monedas permitidas** (switch
    **«Todas las monedas activas del ERP»** + checklist; la local figura como «Boliviano (BOB) —
    moneda local (siempre permitida)» y cada divisa como `Nombre (CÓDIGO)`), **Política de tasa**
    (**«Tasa del día (TODAY)»** / **«Última tasa registrada (LATEST)»**), **Política de vuelto**
    (**«Vuelto en moneda local (LOCAL)»** / **«Vuelto en la moneda del pago (PAYMENT)»**), **Efectivo
    en moneda extranjera** (switch **«Permitir efectivo en moneda extranjera»** + **«Tope de
    efectivo extranjero (Bs)»**), **Pagos mixtos** (switch **«Permitir pagos mixtos en distintas
    monedas»**) y **Mostrar equivalente** (switch **«Mostrar equivalente en moneda local»**), con
    **«Guardar configuración»** (toast **«Configuración de monedas guardada»**; error «No se pudo
    guardar la configuración de monedas.» o el literal del backend). Con el programa apagado avisa
    **«El cobro multi-moneda está desactivado: el POS cobra solo en moneda local. Activá el
    interruptor maestro y guardá para ofrecer divisas.»**
  - **Tasas del día:** tabla **Moneda** | **Tasa (→ BOB)** | **Fecha** | **Estado** | **Acción**
    (**«Hoy»**, **«Vencida»** o **«Sin tasa»**), con **«Cargar tasa»** (`exchange-rates:create`) o
    **«Actualizar tasa»** (`exchange-rates:edit`) sobre el input **«Tasa de hoy (USD → BOB)»** +
    **«Guardar tasa»** / **«Cancelar»** (toasts **«Tasa de USD registrada»** / **«Tasa de USD
  actualizada»**), la nota del **responsable de tasas**, el botón **«Tipos de cambio»** (abre
  `/exchange-rates`) y el aviso
    de solo lectura sin permiso de tasas. Sin divisas activas: «No hay monedas extranjeras activas
    en el ERP además de la moneda local. Creá una en Configuración → Monedas o revisá las monedas
    activas.»
  - **Resumen:** rango **Desde**/**Hasta** (día calendario del tenant; por defecto, el mes en
    curso) + **Consultar**; con `pos:supervisor`, tabla **por moneda** (Apertura, Recibido, Vuelto,
    Reembolsos, Propinas, Movimientos, Esperado, Contado, Diferencia, Tasa, Equivalente Bs) y
    totales en Bs; sin `pos:supervisor`, aviso y enlace **«Ir a Reporte de caja»**; enlace **«Ver
    reporte de caja completo»**.
  - **Ayuda:** tema **`pos-currency`** («Monedas y tasas») del Centro de ayuda, referenciado desde
    el checkout, la caja, las sesiones, el arqueo ciego, el reporte, el post-venta y los roles.
- **POS — checkout** (con `enabled = true`): **selector de moneda** en cada fila de pago (etiqueta
  accesible `Moneda del pago N`; opciones `BOB — Boliviano (moneda local)`, `USD — Dólar
  estadounidense — tasa 6,960000`; una divisa sin tasa usable o con efectivo extranjero
  deshabilitado aparece deshabilitada con el motivo). **Efectivo en Bs:** `Monto` + `Recibido` y
  `Cambio`. **Efectivo en divisa con vuelto `LOCAL`:** un solo campo **`Recibido (USD)`**; el POS
  muestra `Tasa: 6,960000` · `Recibido: $ 20,00 = Bs 139,20` · `Aplicado a la venta: Bs 100,00` ·
  `Vuelto: Bs 39,20`. **Efectivo en divisa con vuelto `PAYMENT`:** **`Monto (USD)`** y
  **`Recibido (USD)`**; `Aplicado: $ 10,00 = Bs 69,60`; `Vuelto: USD 5,00 (Bs 34,80)`. **No
  efectivo en divisa:** **`Monto (USD)`**; `Tasa: 6,960000` · `Equivalente: Bs 69,60` (si
  `showEquivalent`). **Pagos mixtos**: **Total / Pagado / Restante (Bs)** (+ **A crédito**) con
  **Pagado por moneda** (p. ej. `Bs 30,40` y `$ 10,00 (aplicado Bs 69,60)`), y el **chip/aviso de
  tasa pendiente** (`Tasa del día pendiente para USD: solo se cobra en moneda local.`) con acceso a
  **Monedas y tasas** si tiene permiso.
- **Apertura de caja:** **«Saldo inicial en efectivo»** (Bs) + sección **«Fondo en divisas
  (opcional)»** con filas divisa + importe (**«Agregar divisa»**; opciones = divisas habilitadas
  con tasa usable).
- **Detalle/arqueo/cierre:** bloque **«Saldos por moneda»** (Moneda, Apertura, Esperado, Contado,
  Diferencia, Tasa, Equivalente Bs) tras el resumen en Bs; con arqueo ciego y sesión `OPEN` se
  ocultan esperado/diferencia y queda «Arqueo ciego: el esperado y la diferencia se publican al
  cerrar la caja.»; en el cierre, **«Efectivo contado»** (Bs) + **«Conteo en divisas»** (una fila
  por divisa con apertura/actividad: campo **`Contado en USD`** y **`Esperado: USD 80,00`** visible
  solo si no es ciego; contado editable),
  la **diferencia por moneda** (columna **Diferencia** de **«Saldos por moneda»**), **«Diferencia
  total en Bs»** y **«Valor total esperado en Bs»**; `currencyBalances` en detalle y PDF;
  reimpresión X/Z.
- **Movimientos de caja:** selector **`Moneda`** (local + divisas habilitadas con tasa; default
  local), **`Importe`** en la moneda y **`Equivalente en Bs: Bs 69,60 (tasa 6,960000)`**; la tabla
  agrega columna **`Moneda`** y, en divisa, **`Tasa`**/`Equivalente Bs`; el efecto sobre el esperado
  mostrado es el de la moneda local; mismo flujo y supervisor.
- **Post-venta / éxito:** bloque **Pagos** con **moneda, tasa, importe en esa moneda, equivalente en
  Bs y vuelto** (local `Efectivo: Bs 100,00`; divisa `Efectivo USD 20,00 × 6,960000 = Bs 139,20`;
  `Vuelto: Bs 39,20` o `Vuelto: 5,00 USD (Bs 34,80)`), que se pinta **solo si hay divisa, vuelto o
  reembolso** (sin multi-moneda el éxito dice «Pago registrado automáticamente»); los reembolsos
  (`isRefund`) se marcan **`Reembolso · <método>`** y en local con signo **`−`**; el detalle del pago
  trae `payments[]` con `currency`, `amount`, `exchangeRate`,
  `baseAmount`, `cashReceived`, `changeCurrency`, `changeAmount`, `changeBaseAmount` y `reference`
  (`reference` = la del payload recortada; efectivo sin referencia → `Recibido: <cashReceived ??
  amount>`; no-efectivo sin referencia → el método en minúsculas: `card`, `transfer`, `qr`).
- **Reporte de caja y de sesión:** tabla/bloque **«Por moneda»** con `byCurrency` (Apertura,
  Recibido, Vuelto, Reembolsos, Propinas, Movimientos, Esperado, Contado, Diferencia, Tasa,
  Equivalente Bs) y bloque **«POR MONEDA»** en CSV/PDF, solo si el backend publica divisas; los
  totales en Bs siguen igual.

**Configuración (parametrización completa).** Una **fila por empresa** (`PosCurrencyConfig`);
`GET /pos/currency/config` (`pos:view`) devuelve la configuración efectiva (defaults si no hay
fila) con `isDefault` (`true` = no hay fila guardada), `asOf` (hoy del tenant), `localCurrency`,
`systemCurrency`, `currencies[]` (cada moneda activa no-index del tenant con `code`, `name`,
`symbol`, `decimals`, `isLocal`, `isSystem`, `rate`, `rateDate`, `rateStatus`, `enabledForPos`),
`canManageRates`, `updatedAt` y `updatedById`; `GET /pos/currency/rates` (`pos:view`) devuelve
`asOf`, `ratePolicy`, `changePolicy`, `localCurrency`, `systemCurrency` y `currencies[]` para
refrescar. `PATCH /pos/currency/config` (`pos:edit`) es un **upsert parcial** (`currencyCodes`
**reemplaza** la lista; `[]` = todas), devuelve la misma forma del GET y deja `AuditLog`
**`POS_CURRENCY_CONFIG`** `UPDATE` con `before`/`after` (diff de los 8 campos y `fields`, con el
`kind: 'document-change'` del auditor de documentos) y `entityId` de la fila (la que se crea si era
default); en el diff de auditoría `maxForeignCashBase` va como **string** del `Decimal` (p. ej.
`"50.5"`). **Tipos del JSON:** `maxForeignCashBase` y `currencies[].rate` son **number** (`rate` es
`null` sin tasa); `currencies[].rateDate` es **`YYYY-MM-DD` | `null`** (día calendario de la columna
de la tasa, no ISO); `rateStatus` es `TODAY`/`STALE`/`MISSING`; `asOf` es el hoy del tenant
(`YYYY-MM-DD`); `updatedById` es el `sub` del usuario que guardó; `canManageRates` es `true` con
`*:*`, `exchange-rates:create` o `exchange-rates:edit`. Un `PATCH` sin cambios no escribe fila de
auditoría.

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro**. En `false` (o sin fila) el POS queda igual que antes: solo local |
| `currencyCodes` | `[]` | arreglo de códigos de moneda **activos, no-index y del tenant** | **Subconjunto de monedas permitidas**; vacío = **todas** las activas no-index del ERP. La **local siempre se permite**; la del sistema y las creadas se habilitan marcándolas |
| `ratePolicy` | `TODAY` | `TODAY` \| `LATEST` | Tasa exigida: `TODAY` = la del **día** del tenant (si no, **400**); `LATEST` = la **última con fecha ≤ hoy** (puede estar vencida). Sin tasa, esa divisa no se cobra |
| `changePolicy` | `LOCAL` | `LOCAL` \| `PAYMENT` | Moneda del **vuelto** del efectivo en divisa: `LOCAL` = en **Bs** (default); `PAYMENT` = en la **misma divisa** del pago |
| `allowForeignCash` | `true` | booleano | ¿Se admite **efectivo en divisa**? En `false`, la divisa solo se cobra por tarjeta, transferencia o QR (**400** en efectivo) |
| `maxForeignCashBase` | `0` | número `>= 0`, `<= 999999999999.99`, máximo 2 decimales | **Tope por pago en efectivo en divisa** en **Bs equivalentes**; **0 = sin tope**. Se compara `round((cashReceived ?? amount) × tasa, 2)` |
| `allowMixedPayments` | `true` | booleano | ¿Pagos **mixtos** (varias monedas en la venta)? En `false`, todos los pagos en la **misma moneda** |
| `showEquivalent` | `true` | booleano | El POS muestra **equivalente en Bs**, tasa y vuelto. Ayuda de pantalla: no cambia importes, asiento ni arqueo |

**Validaciones de la configuración** (400; el backend revalida; la página valida la forma antes de
guardar):

| Regla inválida | Mensaje |
|---|---|
| Moneda inexistente o inactiva en `currencyCodes` | `La moneda ${code} no existe o no está activa.` |
| Moneda de índice (`isIndexUnit`, p. ej. UFV) en `currencyCodes` | `La moneda ${code} es una unidad de índice y no se puede usar para cobrar en el POS.` |
| `ratePolicy` fuera de `TODAY`/`LATEST` | `La política de tasa debe ser "TODAY" o "LATEST".` |
| `changePolicy` fuera de `LOCAL`/`PAYMENT` | `La política de vuelto debe ser "LOCAL" o "PAYMENT".` |
| Un booleano con valor que no es booleano | `El campo <campo> debe ser booleano.` |
| `currencyCodes` que no es una lista | `currencyCodes debe ser una lista de códigos de moneda.` |
| `maxForeignCashBase` negativo, no numérico, con más de 2 decimales o mayor a `999999999999.99` | `El tope de efectivo extranjero debe ser un número mayor o igual a 0 con máximo 2 decimales.` |

Los **campos desconocidos** del body se ignoran; los **duplicados** de `currencyCodes` se
deduplican en mayúsculas. La configuración **no exige tasa** para guardarse: se puede dejar una
divisa en **«Sin tasa»** y el POS bloquea solo su cobro. **El `CAJERO` no configura** (aunque el
seed le traiga `pos:edit` para operar la caja): la página es de administración. En la pantalla, si
**«Todas las monedas activas del ERP»** está apagado y no hay ninguna marcada, la prevalidación
dice **«Elige al menos una moneda o marca «Todas las monedas activas del ERP».»**; en **Tasas del
día**, sin importe o con importe inválido: **«Ingresa la tasa de hoy para guardar.»** e
**«Ingresa una tasa mayor a cero con hasta 6 decimales.»**; y sin permiso de tasas: **«No tienes
permiso para cargar ni actualizar tasas (exchange-rates:create / exchange-rates:edit): la tabla es
de solo lectura.»**.

**Responsable de tasas.** La **tasa del día** la carga el **responsable de tasas** —usuario o rol
del **área contable/tesorería** con **`exchange-rates:create`** (cargar), **`exchange-rates:edit`**
(corregir) y **`exchange-rates:view`** (leer)— en **Tesorería → Tipos de cambio**
(`/exchange-rates`): **+ Nueva tasa** con **origen = divisa** (p. ej. `USD`), **destino = local**
(p. ej. `BOB`), **fecha = hoy del tenant** y **tasa** (hasta 6 decimales; p. ej. `6,96`); también
**Asignación masiva** o **Importar serie**. Hay **una tasa por par y día**. En **Monedas y tasas →
Tasas del día** se ve el **estado** de cada moneda y, con `exchange-rates:create` (o `edit`), se
puede cargar/actualizar la tasa con el mismo `POST /exchange-rates`; **sin ese permiso, solo
lectura** (enlace a Tesorería). La API publica `canManageRates: true` si el usuario tiene `*:*`,
`exchange-rates:create` o `exchange-rates:edit`. **No se crean permisos ni roles nuevos**: el
responsable de tasas se asigna con los permisos existentes desde **Administración → Roles** o en la
ficha del usuario. El POS **lee** la tasa y la **congela** en el pago; editar la tasa después **no**
cambia los pagos ya registrados. La página muestra la nota: **«El responsable de las tasas es el
usuario con los permisos exchange-rates:create / exchange-rates:edit (área contable). El POS lee
la tasa vigente; no la inventa. Si ya existe la tasa de hoy, se actualiza con
exchange-rates:edit.»**.

**Tasas: estado y falta de tasa.** La tasa publicada por moneda es la **última** `ExchangeRate` con
fecha `≤` hoy para `(code → local)`, con `rateDate` y `rateStatus`:

| `rateStatus` | Significado | ¿Se cobra en esa divisa? |
|---|---|---|
| `TODAY` | Hay tasa del día del tenant | **Sí** |
| `STALE` | Solo hay una tasa anterior a hoy | Con `TODAY`: **no**; con `LATEST`: **sí** |
| `MISSING` | No hay ninguna tasa con fecha `≤` hoy | **No** (ni `TODAY` ni `LATEST`) |

La moneda local se publica con `rate: 1`, `rateDate = asOf` y `rateStatus: TODAY`. **El POS no se
bloquea por la tasa:** el `exchange-rate.guard` del frontend deja operar las rutas del POS
(`/pos`, `/pos-currency`, `/pos-delivery`, `/pos-loyalty`, `/pos/reports…`) y los controllers
mantienen `@SkipExchangeRate`; la tasa se valida **solo** para los pagos en divisa. El resto del
ERP conserva su regla de tasa del día. Si falta la tasa de una moneda habilitada, el POS muestra
`Tasa del día pendiente para USD: solo se cobra en moneda local.` y **la moneda local sigue
operativa**. Al intentar cobrar en una divisa sin tasa:

- **`TODAY`** y no hay tasa de hoy → **400** `No existe el tipo de cambio del día entre BOB y USD.
  Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.`
- **`LATEST`** y no hay ninguna con fecha `≤` hoy → **400** `No hay tipo de cambio registrado entre
  BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.`

**Cómo se cobra en divisa (fórmulas).** Cada pago tiene un **importe en su moneda** y un **importe
base** (`baseAmount`) = lo que cubre de la venta en Bs; la venta exige **Σ `baseAmount` de los
pagos = `total` en Bs**, exacto al centavo. La tasa se resuelve con el **motor único**
(`ExchangeRate(from = divisa, to = local)`; local = 1), se **congela** en `PosPayment.exchangeRate`
(6 decimales) y el dinero se redondea a **2 decimales** con `ROUND_HALF_UP` (motor `Money`).

| Caso | Lo que se envía | `baseAmount` (Bs) | Vuelto |
|---|---|---|---|
| **Efectivo en Bs** | `amount` = aplicado; `cashReceived` = recibido (si falta, = `amount`) | lo aplicado (tasa 1) | `cashReceived − amount`, en **Bs** |
| **No-efectivo en divisa** (tarjeta/transferencia/QR) | `amount` = cobrado en la divisa | `round(amount × tasa, 2)` | — |
| **Efectivo en divisa, vuelto `LOCAL`** (default) | `amount` = `cashReceived` = lo **recibido** en la divisa | lo que **falta cubrir** (`restante`), acotado a `tenderedBase = round(cashReceived × tasa, 2)`; se fija **después** de las demás bases | `changeBaseAmount = tenderedBase − baseAmount`; `changeCurrency = local`; `changeAmount = changeBaseAmount` (**Bs**) |
| **Efectivo en divisa, vuelto `PAYMENT`** | `amount` = **aplicado** en la divisa; `cashReceived` = **recibido** | `round(amount × tasa, 2)` | `changeAmount = cashReceived − amount` (**divisa**); `changeCurrency = divisa`; `changeBaseAmount = round(changeAmount × tasa, 2)` (informativo) |

- **El efectivo local siempre da el vuelto en local**, aunque `changePolicy = PAYMENT`.
- **Orden de las bases:** primero se fijan los **no-efectivo**, el **efectivo local** y el
  **efectivo en divisa con vuelto `PAYMENT`**; el **efectivo en divisa con vuelto `LOCAL`** cubre
  **lo que falta** (`restante = total − Σ base ya fijadas`), acotado a `tenderedBase`, en el orden
  de `payments[]`. El efectivo en divisa `LOCAL` entra **completo** al cajón y el vuelto sale en Bs.
- **`cashReceived`** debe ser `≥` lo aplicado: si no, **400** `El efectivo recibido (${recibido})
  no puede ser menor que el importe aplicado (${aplicado}).`
- **Cuadre:** si sobra → **400** `El pago (Bs ${pagado}) excede el total de la venta (Bs ${total}).
  Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.`; si falta → **400**
  `El pago (Bs ${pagado}) es insuficiente para el total de la venta (Bs ${total}).`; con crédito →
  **400** `La suma de pagos y crédito (Bs ${declarado}) no coincide con el total de la venta (Bs
  ${total}).`
- **Tope de efectivo extranjero:** si `maxForeignCashBase > 0` y
  `round((cashReceived ?? amount) × tasa, 2)` lo supera → **400** `El pago en efectivo en USD
  supera el tope permitido (Bs 100.00).` (**0** = sin tope; por pago; solo efectivo en divisa).
  Con `allowForeignCash = false`, todo pago en efectivo en divisa → **400** `El pago en efectivo
  en USD no está permitido por la configuración del POS.`
- **Pagos mixtos:** con `allowMixedPayments = false` y pagos de **más de una moneda** → **400** `La
  configuración no permite pagos mixtos en distintas monedas.`
- **Crédito y abono:** solo en **moneda local**; si traen otra moneda → **400** `El crédito y el
  abono solo se aceptan en la moneda local.` No generan `PosPayment`.
- **Orden de validación** (el backend es autoritativo): primero **crédito/abono** solo en local y
  **pagos mixtos**; luego, por cada pago, la **moneda** (1) existencia/activa/no-index →
  `La moneda ${code} no existe o no está activa.`; (2) habilitada por la configuración →
  `La moneda ${code} no está habilitada para cobrar en el POS.`; (3) **tasa** según la política →
  literal de arriba; después el **efectivo en divisa** (permitido y **tope**); y al final la
  **Σ base** contra el total (cuadre).
- **Delivery:** `POST /pos/deliveries` y `deliver` aceptan **solo** pagos en moneda local; con otra
  moneda → **400** `El delivery solo admite pagos en la moneda local.` Los pagos del delivery
  generan `PosPayment` con `currency = local` (aditivo; salida sin cambio).
- **Propina (2.3):** sin cambios; se cobra en **Bs** con su forma de pago y no se convierte a
  divisa; con pagos en divisa puede cobrarse en efectivo Bs aparte, como hoy.
- **Lealtad (2.5):** cupones, puntos y regalos siguen en **Bs (base)**; los pagos en divisa se
  aplican al total en Bs ya descontado.
- **QR:** en 2.7 sigue con **Referencia** obligatoria y conciliación manual; **puede cobrarse en
  divisa** como método no-efectivo (sin cambio de flujo ni asiento; se asienta en Bs por el
  equivalente).

**Ejemplos numéricos (tasa 6,96 y 7,00).**

- **A — efectivo USD con vuelto en Bs (`LOCAL`), tasa 6,96.** Venta de **Bs 100,00**; el cliente
  entrega **USD 20,00**: `20,00 × 6,96 = 139,20`; `baseAmount = 100,00`; vuelto
  `139,20 − 100,00 =` **39,20 Bs**; en caja queda **USD 20,00**; esperado local **−39,20**;
  esperado USD **+20,00**; valor total **100,00**. Ticket ESC/POS (2 decimales con punto; el `×` se
  translitera a `x`): `TOTAL: 100.00`; `Efectivo USD 20.00 x 6.960000` … `= 139.20`; `Vuelto: 39.20
  Bs`. En el **PDF**: `Efectivo | 20.00 USD | × 6.960000 | = 139.20`. En pantalla:
  `Efectivo USD 20,00 × 6,960000 = Bs 139,20`; `Vuelto: Bs 39,20`.
- **B — efectivo USD con vuelto en USD (`PAYMENT`), tasa 6,96.** Venta de **Bs 69,60**; el cliente
  entrega **USD 15,00** y se aplican **USD 10,00** (`10,00 × 6,96 = 69,60`): `baseAmount = 69,60`;
  `changeAmount = 5,00 USD`; `changeBaseAmount = 34,80` (informativo); en caja quedan **USD 10,00**;
  esperado local **0,00**; esperado USD **+10,00**. Ticket ESC/POS: `Efectivo USD 15.00 x 6.960000`
  … `= 104.40`; `Vuelto: 5.00 USD (Bs 34.80)`. En pantalla: `Vuelto: 5,00 USD (Bs 34,80)`.
- **C — no-efectivo en USD, tasa 6,96.** Venta de **Bs 69,60** con **tarjeta en USD 10,00**:
  `baseAmount = 69,60`; sin vuelto ni caja; desglose **Tarjeta en USD 10,00** (equivalente 69,60
  Bs); el `IncomingPayment` es de **69,60 Bs** (Dr Banco / Cr CxC).
- **D — pago mixto, tasa 6,96.** Venta de **Bs 100,00**: **efectivo USD 10,00** (recibido; cubre
  `69,60`, sin vuelto) + **efectivo Bs 40,00** recibido (aplicado **30,40**, vuelto **9,60 Bs**):
  Σ base `69,60 + 30,40 = 100,00`; esperado local **+30,40**; esperado USD **+10,00**; valor total
  `30,40 + 10,00 × 6,96 = 100,00`. Variante: **efectivo Bs 50,00** aplicado + **efectivo USD 20,00**
  recibido → la fila en divisa cubre el restante **50,00**; `changeAmount = 139,20 − 50,00 =
  89,20` Bs; esperado local `50,00 − 89,20 = −39,20`; esperado USD **+20,00**; valor total
  **100,00**.
- **E — tope y moneda.** Con `maxForeignCashBase = 100,00`, un efectivo en USD 20,00 recibido
  (`139,20` Bs) se rechaza: `El pago en efectivo en USD supera el tope permitido (Bs 100.00).`;
  USD 10,00 (`69,60`) se acepta; un pago con tarjeta de USD 20,00 no está sujeto al tope. Una
  moneda no habilitada responde `La moneda USD no está habilitada para cobrar en el POS.`; si no
  existe o está inactiva, `La moneda XXX no existe o no está activa.`; una unidad de índice,
  `La moneda UFV es una unidad de índice y no se puede usar para cobrar en el POS.`
- **F — tasa 7,00.** Venta de **Bs 140,00** con **USD 20,00** exacto: `20,00 × 7,00 = 140,00`; base
  140,00; sin vuelto; esperado USD **+20,00**; local **0,00**. Venta de **Bs 100,00** con **USD
  20,00**: `140,00` recibidos; base 100,00; vuelto **40,00 Bs**; esperado local **−40,00**; USD
  **+20,00**.

**Cómo se registra (respuesta y post-venta).** `POST /pos` conserva todos los campos actuales y
agrega `currency` (la moneda de la factura = local) y `payments[]` con el detalle de cada pago
no-crédito/no-abono: `id`, `incomingPaymentId`, `method` (`CASH`/`CARD`/`BANK_TRANSFER`/`QR`),
`currency`, `amount` (en la moneda: no-efectivo el cobrado; efectivo el **recibido**),
`exchangeRate`, `baseAmount`, `cashReceived`, `changeCurrency`, `changeAmount`,
`changeBaseAmount`, `reference` e `isRefund`. La `reference` del detalle es la del pago; en efectivo
sin referencia, `Recibido: <cashReceived>`; en no-efectivo sin referencia, el método en minúsculas;
en QR, la referencia recortada. `GET /pos/invoices/:id/post-sale` publica la misma lista
(`payments[]`); `GET /sale-invoices/:id` la agrega **solo** en facturas POS (`posSessionId != null`);
las facturas POS **legacy** (sin filas `PosPayment`) derivan el detalle de `IncomingPaymentLine`
`POSTED` (`id: null`, `currency = SaleInvoice.currency`, `exchangeRate: 1`, `amount = baseAmount =
line.amount`, `cashReceived/change*: null`, `reference = IncomingPayment.referenceNo`,
`isRefund: false`); las no-POS no cambian. La **factura sigue en moneda local** (`currency =
local`, `exchangeRate = 1`); cada pago en divisa es un **`IncomingPayment` en base Bs** por su
`baseAmount` (con línea, aplicación, `paidAmount` y asiento como hoy).

**Apertura de caja con fondo por moneda.** `POST /pos-sessions/open` acepta, además de
`openingBalance` (fondo local, Bs), `foreignOpeningBalances?: [{currency, amount}]` (solo monedas
permitidas y activas; la local no va en la lista; las divisas omitidas quedan en 0). La apertura de
cada divisa se guarda en `PosSessionCurrency` (solo divisas; la local sigue en `PosSession`). **No
se convierte** el fondo de divisa a Bs en la apertura: se valoriza informativa al consultar el
arqueo. Validaciones: moneda inexistente/inactiva/no permitida → literales de pago; **repetida** →
**400** `La moneda USD está repetida en la apertura.`; **local en la lista** → **400** `La moneda
local (BOB) no se informa en los saldos por moneda.`; importe no finito, negativo o con más de 2
decimales → **400** `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2
decimales.` La respuesta es la sesión actual + `currencyBalances`.

**Arqueo, conteo y cierre por moneda.** El **esperado por moneda** usa una sola fórmula (el motor
único del arqueo para detalle, cierre, X/Z y reporte):

- **Local (Bs)** = `apertura local + efectivo local neto + propinas en efectivo (Bs) + neto de
  movimientos locales`. El **efectivo local neto** = Σ filas `PosPayment` del turno (**sin filtrar
  por estado de factura**): `+cashReceived` de efectivo local, `−changeAmount` de vueltos en local
  (incluye el vuelto en Bs de pagos en divisa `LOCAL`), `−amount` de filas `isRefund` con
  `method = CASH`; **más** el **fallback legacy**: Σ `IncomingPaymentLine` `CASH` de cobros
  `POSTED` de facturas **activas sin** `PosPayment` (ventas anteriores a 2.7). Las filas
  `PosPayment` del turno cuentan **todas**, también las de facturas anuladas (el efectivo en divisa
  permanece y se compensa con la fila de reembolso local); las legacy solo mientras estén activas.
- **Cada divisa X** = `apertura X + efectivo neto X + neto de movimientos X`: `+cashReceived` de
  efectivo en X, `−changeAmount` cuando `changeCurrency = X`, `−amount` de filas `isRefund` (que
  son locales: no restan a X) y `+` neto con signo de `PosCashMovement` `POSTED` con `currency = X`.
  El esperado local solo suma los movimientos locales; los no-efectivo no cambian el esperado de
  ninguna moneda (van al desglose por método).
- **Campos y valorización:** `PosSession.expectedBalance` y `PosSession.difference` siguen siendo
  los **locales (Bs)**. La sesión publica **`currencyBalances`** (la local como espejo + cada
  divisa con apertura/actividad/cierre) con `currency`, `isLocal`, `openingBalance`,
  `expectedBalance`, `closingBalance`, `difference`, `rate`, `rateDate`, `expectedBase` y
  `differenceBase`; **`expectedTotalBase`** = `esperado local + Σ expectedBase` y
  **`totalDifferenceBase`** (solo `CLOSED`) = `diferencia local + Σ differenceBase`. La tasa de
  valorización es la **exacta de hoy** si existe; si no, la **última `≤` hoy**; si no hay ninguna,
  el equivalente es **`null`** (no se inventa) y `totalDifferenceBase` queda `null` si una divisa
  con diferencia `≠ 0` no tiene tasa. Es **informativo**: no se contabiliza revaluación de caja.

`PATCH /pos-sessions/:id/close` recibe `closingBalance` (contado local) y
`foreignClosingBalances?: [{currency, amount}]` (contado por divisa; por cada divisa con apertura,
actividad o informada: `closing = informado ?? 0`; `expected` y `difference = closing − expected`
en su moneda). Duplicado → **400** `La moneda USD está repetida en el cierre.`; local en la lista →
**400** `La moneda local (BOB) no se informa en los saldos por moneda.`; importe inválido →
**400** `El importe contado en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.`
(en la apertura es `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2
decimales.`). `PosSession.difference` = `contado local − esperado local`; se actualizan/crean
las filas `PosSessionCurrency` (`expectedBalance`, `closingBalance`, `difference`). La respuesta
trae la sesión cerrada + `paymentBreakdown` + `tipsTotal` + `cashTips` + `currencyBalances` +
`expectedTotalBase` + `totalDifferenceBase`. **El cierre no genera asiento automático por la
diferencia de caja** (tampoco en Bs): el POS publica la diferencia y su equivalente; si la empresa
decide contabilizarla, es un asiento manual.

**Arqueo ciego con varias monedas.** Con **arqueo ciego** activo, el **cajero** (sin
`pos:supervisor`) **no ve** el esperado ni la diferencia ni el desglose **de ninguna moneda** antes
de cerrar: en la sesión `OPEN`, `expectedBalance`, `expectedBase`, `difference` y `differenceBase`
van `null` en `currencyBalances`, `expectedTotalBase` y `totalDifferenceBase` van `null`, y el
desglose queda vacío (`openingBalance` y `closingBalance: null` se mantienen); en el modal de
cierre solo captura los **contados** (local y por divisa); el PDF del Corte X no imprime esperados
ni desglose. El **supervisor** (`pos:supervisor` o `*:*`) ve el arqueo completo. Al **cerrar**, el
Z publica el resultado (`CLOSED` siempre publica lo persistido). Ventas totales, propinas y
movimientos se mantienen.

**Ejemplo de cierre (tasa 7,00).** Apertura **Bs 100,00 + USD 20,00**; venta de **140,00** con USD
20,00 exacto; venta de **100,00** con USD 20,00 y vuelto **40,00 Bs**; venta de **70,00** con USD
15,00 (`PAYMENT`: aplicado USD 10,00, vuelto **5,00 USD**); **Ingreso** de USD 10,00 (equivalente
70,00). **Esperado local = 60,00** (`100,00 − 40,00`); **esperado USD = 80,00** (`20 + 20 + 20 + 10
+ 10`); ventas totales **310,00**. Contado **Bs 58,00** y **USD 78,00**: diferencia local
**−2,00**; diferencia USD **−2,00**; `totalDifferenceBase` = `−2,00 + (−2,00 × 7,00) =`
**−16,00**; `expectedTotalBase` = `60,00 + 80,00 × 7,00 =` **620,00**. `currencyBalances`: BOB
(apertura 100,00; esperado 60,00; contado 58,00; diferencia −2,00; `expectedBase` 60,00;
`differenceBase` −2,00) y USD (apertura 20,00; esperado 80,00; contado 78,00; diferencia −2,00;
tasa 7,00; `expectedBase` 560,00; `differenceBase` −14,00). El desglose por moneda
(`paymentBreakdown`, filas por `(method, currency, isRefund)` con `amount` en la moneda,
`baseAmount` en Bs, `count`, `tips` e `isRefund`; reembolsos con `amount = baseAmount` negativos;
`tips` solo en filas locales —0 en divisas—; orden por **método según el enum `PaymentMethod`**
`CASH`, `BANK_TRANSFER`, `CHECK`, `QR`, `CARD`, `CREDIT_NOTE`, y dentro del método local primero,
`currency` y `isRefund` al final; en arqueo ciego OPEN la lista va vacía)
muestra en efectivo USD: recibido `20+20+15 = 55,00`, vuelto `5,00`, neto **50,00** (equivalente
350,00 Bs), más el movimiento de USD 10,00 (70,00 Bs).

**Factura anulada en el desglose (cambio de 2.7).** El desglose conserva el **cobro original**
(`isRefund: false`) **y** su **reembolso** (`isRefund: true`, `amount`/`baseAmount` **negativos**):
neto **0** en caja. Antes de 2.7 una factura `CANCELLED` se ocultaba y `paymentBreakdown` quedaba
vacío; ahora `GET /pos-sessions/:id` tras anular una venta local en efectivo devuelve **dos filas
`CASH` `BOB`** (p. ej. `113.00` y `−113.00`), `expected`/`totals`/`cashSales` **no cambian** (neto
0) y la propina de la factura anulada sigue fuera (`tipsTotal`/`cashTips` 0; las filas de pago no
llevan propina: `tips` 0). En el reporte, `byMethod` incluye original + reembolso (`amount` neto 0,
`count` 2); `totals` y `byCashier` quedan netos.

**Sesiones abiertas al migrar (fallback declarado).** Las ventas anteriores a 2.7 no tienen
`PosPayment`: su efectivo local se sigue contando con la consulta actual (`IncomingPaymentLine`
`CASH` de cobros `POSTED` de facturas activas). Las nuevas se cuentan por `PosPayment` y **no** por
la vía legacy; una sesión abierta al migrar (p. ej. la sesión 25 de UAT2) que mezcle ventas viejas
y nuevas suma **ambas vías sin solaparse**; las divisiones por moneda de las ventas viejas son
cero.

**Movimientos de caja en divisa.** `POST /pos-sessions/:id/cash-movements` acepta `currency?`
(default local): moneda permitida y activa; tasa resuelta y congelada; `baseAmount = round(amount ×
tasa, 2)` persistido; asiento en **Bs** por `baseAmount` con el mismo builder (`INCOMING_PAYMENT /
CASH`, sin cuentas ni `EntryType` nuevos); el movimiento suma en **su** moneda en el esperado y el
**esperado local solo suma los locales**. `GET .../cash-movements` devuelve `movements[]` con
`currency`, `exchangeRate` y `baseAmount`; `totals` **sigue en Bs y solo suma locales**; la
respuesta de alta es `{movement}`. **No** aplican `allowForeignCash` ni el tope (son de pagos). El
**`REFUND`** de **Devolver abono** sigue en **moneda local**. La anulación de un movimiento en
divisa reversa el asiento en Bs y devuelve el esperado de su moneda; los anulados no suman.

**Anulación, NC y devolución: siempre en moneda local.**

- **Regla:** los reembolsos se hacen en **moneda local** por el **importe base**. El cobro en
  divisa original **permanece** en el ledger de caja (su `PosPayment` con lo recibido y el vuelto)
  y la **anulación total** agrega, por cada `PosPayment` original, una fila **`isRefund = true` en
  local** (`currency = local`, `exchangeRate = 1`, `amount = baseAmount = baseAmount original`,
  `method` del cobro original —`CASH` si fue efectivo—). El cajón **conserva la divisa** y
  **entrega Bs**; el valor total neto del turno vuelve a cero.
- **Anulación total:** revierte factura, `IncomingPayment` base, stock/kardex, asiento y lealtad
  con los motores existentes (en Bs) y deja las filas `isRefund` locales. **No** revierte el
  efectivo en divisa. Una factura **legacy** (sin `PosPayment`) no crea fila de reembolso: su
  efectivo local deja de contar al quedar `CANCELLED`.
- **NC parcial/total y devolución:** el motor de NC sigue igual (acredita venta/IVA/CxC, devuelve
  stock si corresponde y genera un **abono** `IncomingPayment`); el **reembolso en efectivo** del
  abono es el movimiento **`REFUND` local** de **Devolver abono** (`POST
  /incoming-payments/:id/refund` + `posSessionId`), que baja el esperado local y deja la divisa en
  caja. Si no se reembolsa, queda **saldo a favor**. **Nunca** se reembolsa en divisa.
- **Ejemplo (anulación).** Apertura **Bs 200,00**, USD 0,00. Venta de **Bs 100,00** con **USD
  20,00** a 6,96 y vuelto **39,20 Bs** → esperado local **160,80**, USD **20,00**. Anulación total
  con supervisor: se revierte la factura, el cobro, el stock, el asiento y la lealtad; se crea la
  fila `isRefund` local de **100,00**; el **efectivo en USD 20,00 permanece** → esperado local
  `160,80 − 100,00 =` **60,80**; USD **20,00**; valor total `60,80 + 20,00 × 6,96 =` **200,00** =
  la apertura (valor neto **0**). El cliente recibe `100,00 + 39,20 =` **139,20 Bs** por sus
  USD 20,00. **NC parcial** de Bs 30,00 reembolsada en efectivo: `REFUND` local de 30,00 →
  esperado local **130,80**; USD **20,00**; valor total **270,00** (= apertura 200,00 + venta neta
  70,00).
- **Pago mixto:** la parte en Bs se revierte como siempre; la parte en divisa sigue la regla: el
  efectivo extranjero queda en caja y el reembolso se paga en Bs por el importe base.

**Ticket, PDF, Corte X/Z y reportes.**

- **Ticket ESC/POS y PDF de la factura:** los importes del ticket/PDF van con **2 decimales y
  punto** (los de la pantalla, con coma). Con pagos en divisa, **Pagos** muestra cada pago con su
  moneda, importe, tasa con 6 decimales y equivalente, y el **vuelto** en Bs o en la divisa. En el
  **ticket ESC/POS** el `×` se translitera a **`x`** (ASCII) y la tasa y el `=` van en la misma
  línea a izquierda/derecha: `Efectivo USD 20.00 x 6.960000` … `= 139.20`; `Vuelto: 39.20 Bs`;
  `Tarjeta USD 10.00 x 6.960000` … `= 69.60`; con vuelto en USD: `Efectivo USD 15.00 x 6.960000` …
  `= 104.40`; `Vuelto: 5.00 USD (Bs 34.80)`. El **PDF** conserva **`×`** y agrega la tabla **Pagos**
  (Medio | Importe | Tasa | Equivalente) con `Efectivo | 20.00 USD | × 6.960000 | = 139.20` y la
  fila **Vuelto** (`39.20 BOB` o `5.00 USD` con `Bs 34.80`); la sección **Pagos** se agrega **solo
  si hay pago en divisa**. En el **ticket** el efectivo local se imprime `Efectivo: 100.00` (importe
  aplicado) y el **TOTAL** sigue en Bs (`TOTAL: 100.00`); el ticket **no** lleva el bloque de
  saldos por moneda. En pantalla: `Efectivo USD 20,00 × 6,960000 = Bs 139,20`; `Vuelto: Bs 39,20`.
  Sin divisa, el ticket y el PDF son **idénticos** a 2.6.
- **Corte X y Cierre Z:** con divisas (fondo, actividad o cierre) agregan el bloque **«Saldos por
  moneda»** (filas por moneda con Apertura, Esperado, Contado y Diferencia; totales **Esperado
  total (Bs)** y, en el Z, **Diferencia total (Bs)**) y las **Tasas aplicadas** (`1 USD = 6.960000
  BOB`, **sin fecha**: la fecha de valorización va en `currencyBalances.rateDate`; en el PDF como
  fila **Tasas aplicadas:** del bloque y en ESC/POS como línea **Tasas aplicadas**). Con arqueo
  ciego, el Corte X muestra solo la apertura por moneda y no publica esperados ni desglose; el Z los
  publica al cerrar. Los movimientos en divisa se listan con su moneda antepuesta al motivo
  (`5.00 USD · motivo` en el PDF; `5.00 USD (Bs 34.80)` en ESC/POS) y su importe en Bs. Sin divisa,
  la salida es la de 2.6.
- **Reporte de caja:** conserva sus campos en Bs (`totals`, `byCashier`, `byMethod`, `byProduct`,
  `movements`, `movementsNet`, `sessions`) y agrega **`byCurrency`** (Σ del arqueo de **todas las
  sesiones del rango**: la local + las divisas con apertura/actividad/cierre en el rango) con
  `currency`, `isLocal`, `opening`, `cashReceived`,
  `change`, `refunds`, `tips`, `movements`, `expected`, `counted`, `difference`, `rate`,
  `rateDate`, `expectedBase` y `differenceBase`; `counted`/`difference` solo de sesiones `CLOSED`
  (`null` si no hay ninguna en esa moneda). Los movimientos se informan por su **equivalente en
  Bs** (`movements[].amount` y `movementsNet` = `baseAmount`); `totals.cashSales`/`expected` y
  `byCashier.expected` son el efectivo/esperado **local**; `byMethod` está en Bs (incluye
  reembolsos con signo negativo y, por cada factura anulada, el cobro original y su reembolso:
  neto 0, `count` 2; orden por método según el enum `PaymentMethod`, y dentro del método local
  primero, `currency` y `isRefund`); `totals` y `byCashier` quedan netos. El **CSV/PDF** agrega el bloque
  **«POR MONEDA»** solo si hay divisas (PDF: Moneda, Apertura, Recibido, Vuelto, Reembolsos,
  Movim., Esperado, Contado, Diferencia, Tasa, Equiv. Bs; CSV: separador `;`, coma decimal y tasa
  con 6 decimales y coma); sin divisa, el reporte y su exportación son idénticos a 2.6. Sigue siendo
  de **`pos:supervisor`**; el **Resumen** de `/pos-currency` es de `pos:view` y enlaza al reporte si
  el usuario tiene el permiso.

**Contabilidad y tesorería.** La **factura** y su asiento siguen en **Bs** (Dr CxC / Cr Ventas +
IVA); cada pago en divisa es un **`IncomingPayment` en base Bs** por su equivalente (Dr Caja/Banco /
Cr CxC); el **detalle en divisa** (`PosPayment`) es de tesorería/POS y **no** un asiento en divisa;
los **movimientos en divisa** se asientan en Bs por `baseAmount`; la **anulación total** revierte
factura y cobro en Bs y crea filas `isRefund` locales; la **NC** reembolsa con el `REFUND` local.
**Sin cuentas, `EntryType`, mapeos ni migración contable nuevos**, **sin revaluación de caja** (la
valorización al arqueo es informativa) y **sin asiento automático por diferencia de caja**. El
detalle está en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §22 y en
[cap. 10 §5.9](10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda); la parametrización y los
ejemplos en la [guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md).

**Permisos y auditoría.** **No hay permiso ni rol nuevos**: `pos:view` (configuración, tasas de
lectura, listados, arqueo/reportes), `pos:edit` (configuración de monedas), `pos:create` (cobrar,
movimientos, sesión) y **`exchange-rates:create`/`edit`/`view`** para el **responsable de tasas**
(ya existen; se asignan a un rol o usuario del área contable). La auditoría nueva es
**`POS_CURRENCY_CONFIG`** (`UPDATE` con `before`/`after`), que se consulta con `audit-logs` en
**Administración → Acceso → Logs de auditoría**; los pagos ya auditan la venta y los movimientos
su auditoría. El `CAJERO` conserva sus permisos y no gana `pos:supervisor`, `exchange-rates:*` ni
`settings` en escritura: la página **Monedas y tasas** y la carga de tasas son de
administración/responsable de tasas (§12).

**Límites declarados de 2.7.**

- **Factura en moneda local en 2.7 (la factura en divisa es 2.7-b):** en este flujo la factura
  (`SaleInvoice.currency`), los totales, el IVA/IT, la CxC, los libros, la lealtad y la revaluación
  siguen en **moneda local/base** (`exchangeRate = 1`). La **facturación en moneda extranjera**
  (factura en la divisa, CxC ME, revaluación y NC/reembolso en la divisa) es el **Incremento
  2.7-b**, documentado en **§5.18**.
- **Sin crédito ni abono en divisa:** solo en moneda local (**400** literal).
- **Delivery y propina en moneda local:** el delivery solo admite pagos en Bs (**400**); la
  propina se cobra en Bs.
- **Sin reembolsos en divisa:** siempre en local por el importe base; el efectivo en divisa
  permanece en caja.
- **Sin cambio de tasa por compra/venta** (una tasa del par/día del ERP), **sin conversión de
  precios/listas**, **sin redondeo distinto de 2 decimales** (`Currency.decimals` solo para
  mostrar) y **sin impuesto calculado en divisa**.
- **Sin revaluación de caja en divisa** (valorización informativa a la tasa del día; la diferencia
  por variación de tasa se ve en el arqueo y no se contabiliza) y **sin asiento automático por
  diferencia de caja**.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos**; el detalle en divisa no es un
  asiento en divisa.
- **`exchange-rate.guard`:** el POS sigue operativo en moneda local aunque falte la tasa del día
  (rutas `/pos*` y `/pos-currency` permitidas); el resto del ERP mantiene su regla; los pagos en
  divisa se bloquean según `ratePolicy`; el POST mantiene `@SkipExchangeRate`.
- **Sin QR dinámico (2.8)**; el QR sigue con referencia y puede cobrarse en divisa como
  no-efectivo. La **contingencia offline (2.9)** se documenta en §5.17.
- **Tope solo para efectivo en divisa y por pago**; `0` = sin tope; el no-efectivo no está sujeto.
- **Fallback legacy declarado** para sesiones abiertas al migrar (§ «Sesiones abiertas al migrar»).
- **Resumen de `/pos-currency`:** depende de lo que publique el backend; si no hay agregado, la
  página enlaza al **Reporte de caja**.

---

### 5.17 Contingencia offline (Incremento 2.9 de Fase 2)

**Qué es.** Un **modo explícito y manual** del POS para **seguir vendiendo cuando se cae la red o
el backend**, desde un POS **ya abierto en el navegador**. El cajero pasa a **«Modo contingencia»**,
vende **artículos simples del catálogo cacheado** a un **cliente de contingencia** configurado,
**solo en moneda local**, con **un solo pago** (**efectivo** con vuelto, **tarjeta** o
**transferencia**), y la venta queda en una **cola local** del navegador con un **comprobante de
contingencia** (`CONT-…`). **Ese comprobante no es una factura.** Al volver la conexión, la venta
se **sincroniza**: el backend emite la **factura POS estándar** (la serie y numeración correlativa
de siempre) por el **mismo motor** (`createInvoice`), mueve stock/kardex, registra el cobro en la
sesión, genera el asiento y la auditoría, y la venta sale de la cola. Se configura en
**Contingencia offline** (`/pos-offline`); **sin fila o con `enabled = false`** el POS se ve y
funciona **igual que en 2.7** (no aparece el botón **«Contingencia»** ni el indicador de conexión).

| Hace | No hace |
|---|---|
| Vende **sin conexión** desde un POS ya cargado, con **catálogo cacheado** y **cola local** en `localStorage` | No es un **offline total** ni **PWA/service worker**: si se **recarga** la página sin red, el POS **no carga** (la cola y el catálogo persisten y se sincronizan al volver) |
| Vende **artículos simples** del catálogo (sin kit, sin lote/serie, con IVA resuelto, sin descuento automático) al **cliente de contingencia** | No vende **kits, artículos con lote/serie, no vendibles, con descuento automático ni sin IVA resuelto**; no hay **cliente identificado** en contingencia: siempre el cliente de contingencia |
| Admite **un solo pago** por venta: **efectivo** (con recibido y vuelto), **tarjeta** o **transferencia** (referencia opcional) | No admite **pagos mixtos, crédito (fiado), abono, QR, propina, delivery, lealtad (puntos/cupones/regalos), descuentos, precio manual, UDF, kits, lote/serie ni moneda extranjera** |
| Emite un **comprobante de contingencia** `CONT-…` (**no es factura**); la **factura** llega al sincronizar | No emite factura offline, no consume la serie ni la numeración legal al vender, no mueve stock ni caja del servidor en ese momento |
| Guarda la venta en una **cola local** (por terminal) con **`clientUuid`**; el reenvío es **idempotente** | No sincroniza devoluciones, NC, anulaciones, apertura/cierre de caja, movimientos, delivery, pedidos, cotizaciones, clientes ni lealtad: eso es **solo online** |
| Solo **moneda local**: el payload no lleva divisa; los importes van en la moneda local/base | No hay **2.7 en contingencia**: sin selector de moneda, sin vuelto en divisa, sin caja por moneda en la venta offline |
| Al sincronizar: **factura estándar**, **stock/kardex**, **cobro en la sesión**, **asiento**, **auditoría** y salida de la cola | No reserva stock al vender; no permite **stock negativo**; puede haber **sobreventa** entre la venta y el sync (`STOCK_INSUFFICIENT`) |
| Resuelve los cambios con regla explícita: **aceptar el snapshot con supervisor**, **reasignar la caja** o **descartar con supervisor** | No emite en silencio a un precio/tasa distintos del snapshot; no descarta en el cliente a ciegas: el descarte se valida y audita en el servidor |

> **Regla de oro:** la **contingencia no es una segunda facturación**. Es una **venta declarada en
> el navegador** que al sincronizarse se convierte en una **FVE POS normal** por el mismo motor. El
> `CONT-…` es un **comprobante de contingencia**, no un documento fiscal; la única **factura** es
> la que emite el backend al sincronizar.

**Dónde está (UI).**

- **Página «Contingencia offline»** (`Ventas → Punto de venta → Contingencia offline`, URL
  `/pos-offline`; `pos:view` para ver, `pos:edit` para guardar; sin `pos:edit` queda en **modo
  solo lectura**):
  - **Configuración:** **«Habilitar contingencia offline»** (`enabled`), **cliente de contingencia**
    (selector de socios **CLIENT/BOTH activos**; obligatorio para habilitar; aviso si falta),
    **tope por venta (Bs)** (`maxOfflineSaleAmount`, 0 = sin tope), **máximo de ventas
    pendientes** (`maxPendingSales`, 1..500), **antigüedad máxima (horas)**
    (`maxOfflineAgeHours`, 0..720; 0 = sin límite), **Permitir pago con tarjeta** (`allowCard`),
    **Permitir pago por transferencia** (`allowTransfer`; el efectivo siempre) y **«Guardar»**.
  - **Catálogo offline (este navegador):** estado del catálogo cacheado (fecha/hora de
    generación, cantidad de artículos, antigüedad **`hace X min` / `hace X h` / `hace X días`**,
    aviso de **desactualizado** si tiene **más de 24 h**, y si quedó **truncado**), botón
    **«Actualizar catálogo»** (online; `GET /pos/offline/bootstrap`) y aviso de que el catálogo
    se guarda en el `localStorage` del navegador.
  - **Cola local (este navegador):** ventas **pendientes** y **en conflicto** de la terminal
    (código `CONT-…`, hora, total, estado, mensaje de conflicto), **«Sincronizar ahora»**,
    **«Ver comprobante»** y las acciones de conflicto; resumen de pendientes.
  - **Ventas de contingencia (servidor):** tabla paginada de `GET /pos/offline/sales` (código de
    contingencia, estado **Sincronizada**/**Descartada**, factura, total, vendida, sincronizada,
    terminal, cajero, autorizó y motivo si fue descartada), filtros de **estado** y **búsqueda**;
    sin acciones destructivas. Debajo, las reglas y límites y el enlace a la ayuda `pos-offline`.
- **POS** (con `enabled = true` y cliente configurado): **indicador de conexión** (**«En línea»**
  / **«Sin conexión»**) y botón **«Contingencia»**. Con pendientes: banner **«N ventas de
  contingencia pendientes de sincronizar»** + **«Sincronizar»** (si online). Con la terminal
  actual con cola: bloquea el **cambio de terminal** (toast **«Sincroniza las ventas de
  contingencia pendientes antes de cambiar de terminal.»**). Auto-sync al volver online y al
  cargar el POS (silencioso; toast con resultado si hubo ventas).
- **`/pos-contingency` — «POS · Contingencia offline»** (fuera del sidebar; se entra por
  **«Contingencia»**; sin estado de contingencia redirige a `/pos`): cabecera con terminal,
  **«Caja abierta»**, indicador, pendientes, **«Sincronizar»** y **«Salir de contingencia»**;
  buscador y grilla del catálogo; carrito (cantidad **+ / −**, quitar; **Subtotal**, **IVA**,
  **Total**); **pago** (método **Efectivo / Tarjeta / Transferencia** según `allowCard`/`allowTransfer`,
  por defecto **Efectivo**; con Efectivo, **«Recibido»** y **«Vuelto»** calculado, sin permitir
  recibido menor que el total; con tarjeta/transferencia, **«Referencia»** opcional); aviso de
  tope; **«Cobrar en contingencia»**; **modal «Comprobante de contingencia»** (**«Imprimir»**,
  **«Cerrar»**; para guardar una copia, «Guardar como PDF» en el diálogo de impresión);
  **«Ventas pendientes»** (código, hora, total, estado; **«Reintentar»** /
  **«Sincronizar ahora»**, **«Ver comprobante»**, **«Aceptar precio (supervisor)»**, **«Reasignar
  a caja abierta (supervisor)»**, **«Descartar (supervisor)»**); **modal de supervisor**
  (usuario y contraseña); y resultado de sync (toast/resumen, p. ej. **«N ventas sincronizadas ·
  factura FVE-…»** y conflictos restantes).

**Requisitos y preparación.**

1. **Terminal asignada** al usuario y **caja abierta** en esa terminal. La contingencia **no** abre
   ni cierra caja: la venta pertenece a la **sesión abierta** cacheada al entrar (misma terminal y
   cajero). Entrar a contingencia sin caja abierta → toast **«Abre la caja antes de pasar a
   contingencia.»**.
2. **Contingencia habilitada** con **cliente de contingencia** (socio activo CLIENT/BOTH). Sin
   `enabled`, el botón no aparece; sin cliente, el backend no entrega catálogo.
3. **Catálogo actualizado en este navegador** (solo se refresca con red): entrar online intenta
   refrescarlo; si falla y hay caché, usa la caché con aviso; si **no hay caché** → toast **«No
   hay catálogo de contingencia en este navegador: conéctate una vez y actualiza el catálogo.»**.
4. **La pestaña del POS abierta:** **sin PWA ni service worker**; si se recarga sin red, el POS no
   carga (cola y catálogo persisten y se sincronizan al volver). Un catálogo desactualizado se
   advierte y el sync valida contra el presente.
5. **Artículos elegibles** (ver «Catálogo offline»).
6. **Sin cambio de terminal con cola pendiente** y **sin cierre de caja con pendientes**.
7. **Contabilidad:** los mapeos de siempre (Caja, Banco, CxC, Ventas, IVA); el asiento nace al
   sincronizar. **Hábito:** caja abierta y catálogo actualizado **antes** de que se caiga la red;
   sincronizar y revisar conflictos **antes** de cerrar.

**Parametrización (configuración).** Una fila por empresa (`PosOfflineConfig`);
`GET /pos/offline/config` (`pos:view`) devuelve la configuración efectiva (defaults si no hay
fila) con `isDefault` (`true` = no hay fila guardada), `partner` (`{id, code, name}` o `null`),
`serverTime` y campos. `PATCH /pos/offline/config` (`pos:edit`) es un **upsert parcial** y devuelve
la misma forma.

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro**. En `false` (o sin fila) el POS queda igual que en 2.7 |
| `partnerId` | `null` | socio **activo** CLIENT o BOTH | **Cliente de contingencia** único por empresa; **obligatorio para habilitar** |
| `maxOfflineSaleAmount` | `0` | número `>= 0`, hasta 2 decimales; **0 = sin tope** | **Tope por venta** en moneda local, sobre `totals.total` |
| `maxPendingSales` | `50` | entero `1..500` | **Tope de cola local** por terminal (pendientes/conflictos en este navegador) |
| `maxOfflineAgeHours` | `72` | entero `0..720`; **0 = sin límite** | **Antigüedad máxima** de la venta al sincronizar (`ahora − soldAt`); vencida → `EXPIRED` |
| `allowCard` | `true` | booleano | ¿Se admite **tarjeta**? |
| `allowTransfer` | `true` | booleano | ¿Se admite **transferencia**? El **efectivo** siempre |

**Validaciones de la configuración** (400; el backend revalida):

| Regla inválida | Mensaje |
|---|---|
| `partnerId` inexistente o inactivo | `El cliente de contingencia no existe o no está activo.` |
| `partnerId` que no es cliente | `El cliente de contingencia debe ser un cliente (CLIENT o BOTH).` |
| `enabled: true` sin `partnerId` | `Para habilitar la contingencia hay que configurar el cliente de contingencia.` |
| `maxOfflineSaleAmount` inválido | `El tope por venta debe ser un número mayor o igual a 0 con máximo 2 decimales.` |
| `maxPendingSales` fuera de `1..500` | `El máximo de ventas pendientes debe ser un entero entre 1 y 500.` |
| `maxOfflineAgeHours` fuera de `0..720` | `La antigüedad máxima debe ser un entero entre 0 y 720 horas.` |

Un `PATCH` **sin cambios no audita**. La configuración no exige otro ajuste de Parametrización:
vive en **Contingencia offline** (`/pos-offline`).

**Catálogo offline (bootstrap).** `GET /pos/offline/bootstrap` (`pos:view`) exige `enabled = true`
(400 `La contingencia offline no está habilitada en el POS.`) y `partnerId` (400 `Falta configurar
el cliente de contingencia.`). Devuelve `generatedAt`, `serverTime`, `config`, `partner`,
`localCurrency` (`{code, name, symbol, decimals}`), `taxIndicators[]` (`id`, `code`, `name`,
`rate`, `isInclusive`, `calculationMethod`, `taxType`, `isZeroRated`), `items[]` (`id`, `code`,
`barcode`, `name`, `unitName`, `price`, `taxIndicatorId`, `taxRate`, `isInclusive`,
`calculationMethod`, `trackStock`, `isService`), `itemCount`, `truncated` y `omitted` (si algún
artículo se omitió por un dato roto). **Reglas del catálogo** (las resuelve el backend con los
motores únicos): artículos **`canBeSold`**, **activos**, **no kit**, **`trackingType = NONE`**,
con **indicador fiscal IVA resuelto** (`taxIndicatorId != null`, `taxType = IVA`), **sin
descuento automático vigente** (si el motor resuelve `discountPct`/`discountAmt`, queda fuera) y
con **precio resuelto** para el cliente de contingencia; `price` = `linePrice` del snapshot
(`pricePosCartLine` cantidad 1, sin descuentos); `taxIndicatorId`/`taxRate`/`isInclusive`/
`calculationMethod` = `lineTax` resuelto; `trackStock` = inventariable con tracking `NONE`;
`isService` = no inventariable. **Tope 500 artículos** por `code` (`truncated: true` si hay más).
El catálogo se guarda en `pos.offline.v1.<tenantId>.catalog`.

**Arquitectura y almacenamiento local.** Tres piezas:

1. **Catálogo cacheado:** `pos.offline.v1.<tenantId>.catalog` (por **tenant**).
2. **Cola local:** `pos.offline.v1.<tenantId>.<terminalId>.queue` (por **tenant + terminal**),
   secuencia diaria `…<terminalId>.seq` (`{date:'YYYYMMDD', last:number}`) y estado de
   contingencia `pos.offline.v1.<tenantId>.contingency` (`{terminalId, terminalName, sessionId,
   cashierId, cashierName, startedAt}`). La UI tolera **JSON corrupto** (descarta/avisa y
   reconstruye; nunca rompe el POS).
3. **`PosOfflineSale`** (servidor): mapea la venta de contingencia a su resultado. Se crea en la
   **misma transacción** que la factura cuando se sincroniza (`status = SYNCED`, `invoiceId`,
   `invoiceCode`, `total`, `currency`, `soldAt`, `syncedAt`, `payload`), o como `DISCARDED`
   cuando se descarta (sin factura). Únicos: **`(tenantId, clientUuid)`** y **`(tenantId,
   offlineCode)`**.

**El código `CONT-…`.** Lo genera el **cliente** al cobrar: `CONT-<terminalCode>-<YYYYMMDD>-<seq
4>` (p. ej. `CONT-CAJA1-20261219-0001`), con la secuencia del día persistida. El backend acepta
`^CONT-[A-Z0-9][A-Z0-9-]{2,60}$` (si no → `INVALID_OFFLINE_CODE`). Si la secuencia supera
**9999** → **«Se agotó la numeración de contingencia del día.»** Es **solo un código local de
contingencia**: no consume la serie de facturas; al sincronizar la factura recibe su número
correlativo y el `offlineCode` queda en `PosOfflineSale` (y en la traza). **El `clientUuid`** es
un UUID único por venta (`crypto.randomUUID()`, con respaldo): es la **clave de idempotencia**.
Reenviar una venta sincronizada devuelve **`SYNCED`** con la misma factura e **`idempotent:
true`**; una descartada devuelve **`CONFLICT DISCARDED`**; un `offlineCode` de otro `clientUuid`
devuelve **`CONFLICT OFFLINE_CODE_DUPLICATED`**. La fila `PosOfflineSale` se crea en la
**transacción** de `createInvoice` (4.º argumento opcional `offline`): si algo falla, revierte
todo; una carrera de duplicado la captura el sync y devuelve la existente. El `payload` guarda
la venta declarada **sin secretos**: el `supervisor` **no se persiste**. **No se guardan datos de
tarjeta** (ni número, CVV ni vencimiento) ni credenciales de supervisor.

**Flujo de venta offline.**

1. **Entrar:** con caja abierta y catálogo, pulse **«Contingencia»** en el POS → guarda el estado
   y navega a `/pos-contingency`. Con pendientes, el POS puede sincronizar antes o avisar; el
   cambio de terminal con cola está bloqueado.
2. **Armar el carrito:** busque por nombre/código/código de barras en el catálogo cacheado y
   pulse el artículo (agrega 1). Ajuste cantidades con **+ / −** o quite líneas. Revise
   **Subtotal** (base neta), **IVA** y **Total**; el cálculo usa el precio y la tasa del snapshot
   (sin descuentos, con `calcLineWithIndicator`).
3. **Pagar (un solo pago):**
   - **Efectivo:** escriba **«Recibido»**; el POS muestra **«Vuelto»** = `recibido − total` y no
     permite recibido menor que el total. Se declara `{method:'cash', amount: total,
     cashReceived: recibido}`.
   - **Tarjeta** (`allowCard`): `{method:'card', amount: total, reference?}`; sin vuelto.
     **Transferencia** (`allowTransfer`): `{method:'transfer', amount: total, reference?}`; sin
     vuelto. La **referencia es opcional** (máx. 100).
   - El importe debe ser exactamente el total (tolerancia ±0,001); si no, `PAYMENT_MISMATCH`.
   - **Tope por venta:** si `total > maxOfflineSaleAmount` (con tope > 0) el POS **no deja
     cobrar**; por API el backend responde `LIMIT_EXCEEDED`. **Tope de pendientes:** con
     `maxPendingSales` ventas ya en la cola de la terminal, el POS no deja cobrar otra.
4. **«Cobrar en contingencia»:** valida, genera `offlineCode` y `clientUuid`, guarda la venta en
   la cola local como **`PENDING`** (snapshot de líneas, totales, pago, `soldAt`, sesión y
   cajero), muestra **«Venta de contingencia CONT-… registrada (pendiente de sincronizar).»**,
   limpia el carrito y abre el **comprobante**.
5. **Comprobante** (modal **«Comprobante de contingencia»**): título **`COMPROBANTE DE CONTINGENCIA
   — no es factura`** y subtítulo **`Documento no fiscal · pendiente de facturación`**; **Código de
   contingencia**, **Fecha**, **Terminal**, **Cajero**, **Cliente de contingencia**; ítems
   **Cant. / Descripción / P. unitario / Importe**; **Subtotal**, **IVA** y **Total**; **Pago**
   (Efectivo/Tarjeta/Transferencia, con **Recibido** y **Vuelto** si es efectivo, o **Referencia**
   si es tarjeta/transferencia y se escribió); leyendas **`Factura pendiente de emisión; se
   emitirá al sincronizar.`** y **`Este comprobante no es una factura fiscal.`**. **«Imprimir»**
   abre una ventana con el HTML autocontenido; **«Cerrar»** cierra el modal (para una copia,
   «Guardar como PDF» en el diálogo de impresión). **No es documento fiscal**: no lleva número de
   factura ni serie; imprima/guarde el comprobante y, cuando la factura exista, imprima la factura.
6. **Salir / cambiar:** **«Salir de contingencia»** con pendientes → toast **«Sincroniza las N
   ventas pendientes antes de salir de contingencia.»** y no sale; con cola vacía limpia el
   estado y navega a `/pos`. No se cambia de terminal con cola pendiente.

**Sincronización.** Cuándo: **automática** al volver la conexión (`online`), al abrir el POS y al
abrir/montar la contingencia si hay pendientes y está online (no bloquea la UI, no se repite en
paralelo; un fallo de red **no** marca conflicto); **manual** con **«Sincronizar»**,
**«Reintentar»**/**«Sincronizar ahora»** o en `/pos-offline` (**«Sincronizar ahora»**, que puede
recorrer todas las colas del tenant en este navegador). El POS bloquea salir, cambiar de terminal
o cerrar caja con pendientes.

`POST /pos/offline/sync` (`pos:create`) envía `{terminalId, sales:[…]}` en **lotes de hasta 50**
(1..50; si no, 400 `El lote de sincronización debe tener entre 1 y 50 ventas.`). Exige
configuración habilitada y cliente (400), `terminalId` existente y **asignado al actor** (403 `No
tiene permiso para vender en esta terminal POS.`). Responde **HTTP 200** `{serverTime, results[],
summary:{synced, conflicts, errors}}`; **los conflictos/errores de una venta no abortan el lote**:

| `status` | Forma | Significado |
|---|---|---|
| **`SYNCED`** | `{clientUuid, offlineCode, status:'SYNCED', invoiceId, invoiceCode, idempotent}` | Emitida (factura, stock, cobro, asiento, `PosOfflineSale`, auditoría) o ya sincronizada (`idempotent: true`, misma factura) |
| **`CONFLICT`** | `{clientUuid, offlineCode, status:'CONFLICT', conflict:{code, message, details?}}` | No se emitió por una regla de negocio; queda en la cola como `CONFLICT` (§ «Conflictos y resolución») |
| **`ERROR`** | `{clientUuid, offlineCode, status:'ERROR', message}` | Fallo inesperado de esa venta (sin stack); queda **pendiente** para reintentar; el lote sigue |

El POS aplica: `SYNCED` → quita la venta de la cola y registra el último sync; `CONFLICT` → la deja
`CONFLICT` con su conflicto y `attempts+1`; `ERROR`/red → la deja `PENDING` con `lastError` y
`attempts+1`. El resumen se muestra en un toast/modal (ventas sincronizadas con su factura,
conflictos restantes). **Idempotencia:** reenviar una venta ya sincronizada (doble clic, timeout,
dos pestañas) devuelve `SYNCED` `idempotent: true` con la **misma** factura, sin duplicar factura,
stock, cobro, asiento ni auditoría; dos envíos concurrentes los resuelve el unique `(tenantId,
clientUuid)` (uno gana y el otro devuelve la existente); una venta `DISCARDED` reenviada devuelve
`CONFLICT DISCARDED`, y repetir el discard devuelve `{discarded:true, clientUuid,
idempotent:true}`.

**Orden de validación por venta en el backend** (motor único; el primer fallo es el conflicto):

1. **Idempotencia/duplicados:** `PosOfflineSale` por `clientUuid` (`SYNCED` → `SYNCED`
   `idempotent:true`; `DISCARDED` → `CONFLICT DISCARDED`); `offlineCode` de otro `clientUuid` →
   `OFFLINE_CODE_DUPLICATED`.
2. **Formato/fecha:** `offlineCode` válido (`INVALID_OFFLINE_CODE`); `soldAt` válido y no futuro
   (> ahora + 5 min → `INVALID_SOLD_AT`); antigüedad > `maxOfflineAgeHours` (si > 0) → `EXPIRED`
   (`details:{hours, soldAt}`).
3. **Ítems:** no vacío; existentes, activos, `canBeSold`, simples → si no, `ITEM_UNAVAILABLE`
   (`details:{itemId, code}`); cantidades finitas > 0; importes finitos >= 0 con ≤2 decimales.
4. **Aritmética declarada (anti-tamper):** recalcula cada línea con `calcLineWithIndicator` y
   comprueba `lineSubtotal`/`taxAmount`/`lineTotal` (tolerancia 0,01) y que `totals` = Σ líneas →
   si no, `TOTALS_MISMATCH`.
5. **Tope:** `totals.total > maxOfflineSaleAmount` (si > 0) → `LIMIT_EXCEEDED`
   (`details:{total, max}`).
6. **Pago:** método en `{cash, card, transfer}` y permitido (`allowCard`, `allowTransfer`; si no,
   `PAYMENT_NOT_ALLOWED`); `amount == totals.total` (±0,001) y, en efectivo, `cashReceived >=
   amount` → si no, `PAYMENT_MISMATCH`; `change = round2(cashReceived − amount)`; en
   tarjeta/transferencia `cashReceived` se ignora; `reference` se recorta a 100.
7. **Precio/tasa vigentes:** `pricePosCartLine` por línea para el cliente de contingencia, sin
   descuentos, sin `taxIndicatorId` en línea y sin override; compara con lo declarado:
   `PRICE_CHANGED` (precio, descuento automático o importes de línea distintos) o `TAX_CHANGED`
   (indicador fiscal distinto) con `details.lines[]` (declarado vs vigente); **precedencia**: si
   cambia precio/descuento → `PRICE_CHANGED` aunque también cambie la tasa; si solo cambia el
   indicador/tasa → `TAX_CHANGED` aunque los importes con IVA difieran. **`acceptSnapshotPrice:
   true`** solo aplica si hay `PRICE_CHANGED`/`TAX_CHANGED`: exige supervisor (`pos:supervisor` +
   `sales:price-override`); si el indicador declarado ya no existe o está inactivo → `TAX_CHANGED`
   (solo descartar). Aceptado: factura con `items[].priceOverride = true`, `price = declarado`,
   `priceOverrideReason = 'Contingencia <offlineCode>: precio del snapshot'`,
   `taxIndicatorId = declarado`, mismo `supervisor` y **sin descuentos**; `soldAt`/`offlineCode`
   en la traza offline. Si no hubo cambio, se ignora y se emite normal (no pide supervisor).
8. **Sesión:** `targetSessionId = reassignSession ? sale.sessionId : (sale.sessionId ?? null)`;
   `sessionId` obligatorio (si falta, `SESSION_CLOSED`); la sesión debe ser de la **terminal** y
   estar **OPEN** (si no, `SESSION_CLOSED` con `details:{sessionId, openSessionId, reason}`); con
   `reassignSession: true` se exige supervisor (`pos:supervisor`) y `sale.sessionId` es la **caja
   abierta destino** (OPEN y de la terminal).
9. **Stock** (solo `trackStock`): almacén de la terminal (o el que resuelva `createInvoice`);
   cantidades por `itemId`; `computeStockAvailable`/`validateWarehouseStock` → si lo solicitado
   supera lo disponible, `STOCK_INSUFFICIENT` (`details.lines[]` con `itemId`, `code`,
   `available`, `requested`, `warehouseId`). **No se permite stock negativo.**
10. **Emisión:** `createInvoice(tenantId, payload, createdById, offline)` con el cliente de
    contingencia, `posSessionId = targetSessionId`, `items` normales o con override,
    `payments:[{method, amount: totals.total, cashReceived (efectivo), reference}]`, `supervisor`
    (solo si se aceptó), `isReserve:false`; y `offline` con `clientUuid`, `offlineCode`, `soldAt`,
    `terminalId`, `sessionId: targetSessionId`, `reassigned`, `authorizedById`, `reason` y el
    snapshot. La `PosOfflineSale` se crea **dentro de la transacción**.
11. **Resultado/auditoría:** `SYNCED` con `invoiceId`/`invoiceCode`; `POS_OFFLINE_SYNC` `CREATE`
    por venta sincronizada; `POS_OFFLINE_DISCARD` `CREATE` por descarte (sin duplicar la auditoría
    de la factura).

**Conflictos y resolución.** Un **conflicto** es una venta que el backend **no emite** por una
regla: queda en la cola como `CONFLICT`, con su código, mensaje y detalle; no se pierde ni se
borra. El lote sigue. Se resuelve reintentando (si la causa se corrigió), **aceptando el snapshot
con supervisor**, **reasignando la caja con supervisor** o **descartando con supervisor**.
`ERROR` y los fallos de red **no** son conflicto: quedan `PENDING` y se reintentan.

| Código | Mensaje (literal del backend) | Causa típica | Resolución / permiso | Resultado |
|---|---|---|---|---|
| **`PRICE_CHANGED`** | `El precio o descuento de la venta cambió desde que se tomó el snapshot; requiere autorización de supervisor para aceptar el precio de contingencia o descartar la venta.` | Cambió el precio o un descuento automático entre el snapshot y el sync | **Aceptar** (supervisor con `pos:supervisor` + `sales:price-override`) o **descartar** (`pos:supervisor`) | Aceptar → factura al **precio del snapshot** (`priceOverride`, motivo `Contingencia <offlineCode>`), traza/audit; descartar → `DISCARDED` sin factura |
| **`TAX_CHANGED`** | `El indicador fiscal de la venta cambió desde el snapshot; requiere supervisor para aceptar el snapshot o descartar la venta.` | Cambió el indicador fiscal (tasa/`isInclusive`/`calculationMethod`/id) | **Aceptar** si el indicador del snapshot **sigue activo** (`pos:supervisor` + `sales:price-override`); si no, **solo descartar** (`El indicador fiscal del snapshot ya no está activo; no se puede aceptar el precio de contingencia.`) | Igual que `PRICE_CHANGED`; solo descartar si el indicador ya no está activo |
| **`STOCK_INSUFFICIENT`** | `Stock insuficiente para sincronizar la venta: <code> (disponible X, solicitado Y).` | Al sincronizar no alcanza el stock físico (no se permite negativo) | **Reintentar** tras ajustar/ingresar stock (`pos:create`); o **descartar** (`pos:supervisor`) | Reintentar → `SYNCED`; descartar → `DISCARDED` |
| **`SESSION_CLOSED`** | `La sesión de caja de la venta está cerrada; ábrela o reasígnala a la caja abierta con supervisor.` (o `La venta no indica su sesión de caja.`); `details:{sessionId, openSessionId, reason}` con `reason` `CLOSED`/`NOT_FOUND`/`OTHER_TERMINAL` | La sesión abierta cacheada se cerró antes del sync, o la sesión no es de la terminal / no existe | **Reasignar** a la caja abierta (`pos:supervisor`) si hay sesión `OPEN`; o **descartar** (`pos:supervisor`) | Reasignar (`reassignSession:true`, `sessionId` destino) → factura/cobro en la sesión destino; o descartar |
| **`ITEM_UNAVAILABLE`** | `El artículo <code> ya no está disponible para vender.` | El artículo se desactivó, dejó de ser vendible o pasó a kit/lote/serie | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; corregir el maestro y volver a vender online |
| **`LIMIT_EXCEEDED`** | `La venta supera el tope permitido para contingencia (Bs <tope>).` | El total enviado supera `maxOfflineSaleAmount` | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; revisar el tope |
| **`EXPIRED`** | `La venta de contingencia supera la antigüedad máxima permitida (N h).` | `ahora − soldAt` supera `maxOfflineAgeHours` (N > 0) | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; detalle `{hours, soldAt}`; con `0` no aplica |
| **`TOTALS_MISMATCH`** | `Los totales de la venta de contingencia no cuadran con sus líneas.` (o `Los importes o cantidades de la venta de contingencia no son válidos.` si la forma no es válida; `details.reason` `ARITHMETIC_MISMATCH`/`INVALID_LINE`/`INVALID_TOTALS`) | Tamper o corrupción: los importes declarados no coinciden con el recálculo | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; revisar la cola (posible edición del `localStorage`) |
| **`PAYMENT_MISMATCH`** | `El importe del pago no coincide con el total de la venta de contingencia.` / `El efectivo recibido es obligatorio y debe ser un número mayor o igual al total.` / `El efectivo recibido no puede ser menor que el total de la venta.` / `El método de pago no es válido para contingencia (efectivo, tarjeta o transferencia).` | El pago no coincide con el total, el efectivo recibido es menor o el pago no es válido | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; en el POS las validaciones de pago ya bloquean lo común |
| **`PAYMENT_NOT_ALLOWED`** | `El método de pago card no está permitido en contingencia.` (o `… transfer …`) | Se envió tarjeta/transferencia con `allowCard`/`allowTransfer` en `false` | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; o habilitar el método y volver a vender online |
| **`INVALID_SOLD_AT`** | `La fecha de venta de contingencia no es válida.` / `La fecha de venta de contingencia no puede ser futura.` | `soldAt` inválido o futuro (> ahora + 5 min) | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; revisar el reloj del equipo |
| **`INVALID_OFFLINE_CODE`** | `El código de contingencia no tiene un formato válido (CONT-…).` | `offlineCode` no cumple `^CONT-[A-Z0-9][A-Z0-9-]{2,60}$` | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; no editar la cola a mano |
| **`OFFLINE_CODE_DUPLICATED`** | `El código de contingencia ya está registrado para otra venta.` | Otro `clientUuid` ya usó el mismo `offlineCode` | **Solo descartar** (`pos:supervisor`) | `DISCARDED`; revisar la secuencia/terminal compartida |
| **`DISCARDED`** | `La venta fue descartada con supervisor.` | La venta ya se descartó y se reenvía | No aplica | No reintentar: quitarla de la cola; no habrá factura |
| **`SUPERVISOR_REQUIRED`** | `Aceptar el precio de contingencia requiere autorización de supervisor.` (aceptar) / `Reasignar la sesión de caja requiere autorización de supervisor.` (reasignar) | Se pidió aceptar/reasignar sin credenciales de supervisor | — | Pedir credenciales a un supervisor con el permiso; reintentar |
| **`SUPERVISOR_INVALID`** | `Credenciales del supervisor inválidas` | Credenciales inválidas o supervisor inactivo | — | Reingresar credenciales; llamar a otro supervisor |
| **`SUPERVISOR_FORBIDDEN`** | `El usuario no tiene permisos de supervisor de caja` (falta `pos:supervisor`); al aceptar sin `sales:price-override`: `El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).` | Al supervisor le falta `pos:supervisor`, o `sales:price-override` para aceptar | — | Llamar a un supervisor con el permiso o a un admin `*:*` |
| **`FORBIDDEN`** | `No tiene permiso para vender en esta terminal POS.` | `createInvoice` rechazó la emisión por terminal no asignada al actor | — | Verificar la terminal asignada |
| **`ERROR`** | `message` del error (sin stack): p. ej. `Error interno al sincronizar la venta de contingencia.`, `La venta de contingencia no incluye artículos.`, `La venta de contingencia no tiene un clientUuid válido (8 a 64 caracteres).`, `Los totales de la venta de contingencia no coinciden con la factura emitida.` | Fallo inesperado de esa venta, payload sin ítems/`clientUuid` o descuadre de la factura emitida | No | Queda **`PENDING`** con `lastError`; **reintentar**; si persiste, avisar al supervisor y revisar los logs (`requestId`). Un `NO_ITEMS`/`INVALID_CLIENT_UUID` no se arregla reintentando: corregir la cola o descartar con supervisor |

**Aceptar el precio de contingencia (supervisor).** Con `PRICE_CHANGED` o `TAX_CHANGED` (y el
indicador del snapshot activo), pulse **«Aceptar precio (supervisor)»**, escriba usuario y
contraseña de un supervisor con **`pos:supervisor` + `sales:price-override`** (o admin `*:*`). El
POS reenvía **esa** venta con `acceptSnapshotPrice: true` y `supervisor`; si el backend acepta, la
venta pasa a `SYNCED` con su factura. La factura va con `items[].priceOverride = true`, `price =
declarado.price`, `priceOverrideReason = 'Contingencia <offlineCode>: precio del snapshot'`,
`taxIndicatorId = declarado.taxIndicatorId`, el mismo `supervisor` y **sin descuentos**; `soldAt`
y `offlineCode` quedan en la traza offline. `POS_OFFLINE_SYNC` guarda `acceptedSnapshotPrice:
true` y `authorizedById` (el POS envía además `reason` `Aceptación del precio de contingencia
(<offlineCode>).`); la factura puede llevar su traza `priceOverrides` en la auditoría. Sin
`sales:price-override` → **`SUPERVISOR_FORBIDDEN`**; sin credenciales → **`SUPERVISOR_REQUIRED`**;
inválidas → **`SUPERVISOR_INVALID`**. Si no hubo cambio, `acceptSnapshotPrice` se ignora (no pide
supervisor). **Sin supervisor, la venta no se emite a un precio o tasa distintos del vigente.**

**Reasignar a la caja abierta (supervisor).** Con **`SESSION_CLOSED`** y una caja abierta en la
terminal (`details.openSessionId`; si está offline el botón queda deshabilitado con aviso), pulse
**«Reasignar a caja abierta (supervisor)»**, escriba credenciales de un supervisor con
**`pos:supervisor`** (o admin `*:*`). El POS reenvía **esa** venta con `sessionId` = la caja
abierta destino, `reassignSession: true` y el `supervisor`. Si se acepta: factura, stock, cobro y
asiento en la **sesión destino**; la venta pasa a `SYNCED` y sale de la cola; `POS_OFFLINE_SYNC`
guarda `reassignedSession: true`, `authorizedById` y motivo; la `PosOfflineSale` queda con la
sesión destino. Sin caja abierta (o sesión no `OPEN`/no de la terminal) → `SESSION_CLOSED`: abra
una caja y reintente, o descarte. **La caja original no se reabre**: su arqueo queda congelado sin
la venta; la reasignada entra al esperado de la **sesión destino**.

**Descartar con supervisor.** Para cualquier conflicto que no se pueda o no se quiera resolver
(el descarte se valida y audita en el servidor; **no es un borrado local a ciegas**): pulse
**«Descartar (supervisor)»**, escriba un **motivo** obligatorio y credenciales de un supervisor con
**`pos:supervisor`** (o admin `*:*`); si está offline, el POS avisa que hay que conectarse. El POS
llama `POST /pos/offline/sales/discard` con `{clientUuid, offlineCode, reason, supervisor,
snapshot?}` (`pos:create`) y, si responde `discarded: true`, **quita la venta de la cola**. En el
servidor: si no existía, crea `PosOfflineSale` **`DISCARDED`** (sin factura, `syncedAt: null`, con
motivo, `authorizedById` y `payload` del snapshot) y audita **`POS_OFFLINE_DISCARD`** (`CREATE`);
si ya estaba `DISCARDED`, `{discarded:true, clientUuid, idempotent:true}`; si ya estaba
**`SYNCED`** → **409** `La venta ya fue sincronizada (factura <code>); no se puede descartar.`; si
el `offlineCode` es de otro `clientUuid` → **409** `El código de contingencia ya está registrado
para otra venta.`; sin motivo o > 200 → **400** `El motivo del descarte es obligatorio.` El
descarte **no** crea factura, no mueve stock, no toca caja y no genera asiento; reenviar la venta
da **`CONFLICT DISCARDED`**. **El `ERROR`/red** deja `PENDING`: se reintenta; solo si persiste y
el supervisor lo decide se descarta.

**Caja, arqueo y cierre.** En contingencia **no se abre ni se cierra caja** y **no se mueven caja
ni movimientos** del servidor. El **efectivo físico entra al cajón** cuando el cliente paga, pero
el **esperado del servidor solo sube al sincronizar**. La venta pertenece a la **sesión abierta**
cacheada al entrar (misma terminal y cajero).

- **Efectivo** (p. ej. total 100,00; recibido 120,00; vuelto 20,00): el cajón suma **100,00**
  netos; el esperado **no cambia** hasta sincronizar. Al sincronizar, el cobro entra a la
  **sesión destino** y el esperado sube **+100,00**; desglose **Efectivo 100,00**. Con **tarjeta**
  o **transferencia** el cajón no cambia; al sincronizar se registra el `IncomingPayment` (banco)
  y el esperado **no** cambia (desglose por método). Un **descarte** no cambia el esperado.
- **Cierre bloqueado con pendientes:** en **Sesiones POS**, al pulsar **«Cerrar caja»** (o abrir
  el modal) de una terminal con **cola local pendiente en este navegador**, el POS lo **bloquea**
  con **«Hay N ventas de contingencia pendientes de sincronizar en esta terminal; sincronízalas
  antes de cerrar la caja.»** y no abre el modal. La cola es **del navegador**: desde otro
  navegador no se ve; si alguien cierra la caja desde otra pantalla/terminal, las pendientes
  quedan **`SESSION_CLOSED`** y se reasignan o descartan. Tampoco se cambia de terminal con cola
  (toast) ni se sale de contingencia con pendientes (toast).
- **Reasignación:** la factura y el cobro quedan en la **sesión destino**; la cerrada original no
  cambia. Si la venta fue en efectivo, ese efectivo ya estaba en el cajón: al conciliar el cierre
  de la sesión destino, cuéntelo y anote la reasignación para el supervisor.
- **Ejemplo de cierre (efectivo):** apertura **200,00**; en contingencia 2 ventas de **100,00**
  en efectivo (recibido 120,00; vuelto 20,00) y 1 con tarjeta de **113,00**. Antes de sincronizar,
  el cierre está bloqueado. Se sincroniza: esperado = `200,00 + 100,00 + 100,00 =` **400,00**; la
  tarjeta no toca el cajón. Si se cuentan **398,00** → diferencia **−2,00**. Desglose **Efectivo
  200,00**, **Tarjeta 113,00**; ventas totales **313,00**.
- **Corte X / Cierre Z:** mismos bloques de siempre; las ventas sincronizadas se ven como ventas
  POS normales. No hay bloque «contingencia» en el X/Z; el detalle está en `/pos-offline` →
  **Ventas de contingencia** (`PosOfflineSale`). **Arqueo ciego:** igual (el cajero no ve esperado
  ni diferencia antes de cerrar; con pendientes el cierre sigue bloqueado).
- **Conciliación:** al final del turno cruce la cola local (vacía), `/pos-offline` → Ventas de
  contingencia (facturas y descartes) y el arqueo/Z. Toda venta `SYNCED` tiene factura; toda
  `DISCARDED` tiene motivo y autorizador. Una diferencia de caja se investiga como siempre; si la
  causa es una venta sin sincronizar, el esperado no la incluye: sincronícela y repita el arqueo.
  **Sin asiento automático por diferencia de caja** (igual que 2.7).
- **Anulación y NC:** solo **online**, sobre la **factura ya emitida** (después de sincronizar) y
  con los flujos de siempre. Una venta en cola no se anula ni acredita: se sincroniza o se
  descarta; una descartada no tiene factura que anular.

**Stock y kardex.** **No se reserva stock offline** (puede haber sobreventa entre la venta y el
sync). **Al sincronizar se mueve el stock/kardex con el mismo motor** (`createInvoice` → FVE
directa, `applyOutgoingStock`): descuenta el inventario del **almacén de la terminal** (o el que
resuelva el motor) y registra el kardex al costo promedio, con **Dr COGS / Cr Inventario** si la
contabilidad está activa. **No se permite stock negativo**: si lo solicitado supera lo disponible
→ `STOCK_INSUFFICIENT` (detalle por línea). Se resuelve **ajustando/ingresando stock y
reintentando** o **descartando con supervisor**. Los servicios (`trackStock: false`) no mueven
stock; los kits, lote y serie quedan fuera del catálogo. **Ejemplo:** stock disponible **1**;
venta de **2 × 50,00** (100,00) → `Stock insuficiente para sincronizar la venta: ARROZ-1KG
(disponible 1, solicitado 2).`; se ingresa **1** unidad (disponible **2**) y **«Reintentar»** →
`SYNCED`, kardex −2, stock final **0**; o se descarta (sin kardex ni asiento).

**Contabilidad y tesorería.** **Mientras la venta está en la cola no hay asiento, ni factura, ni
stock, ni caja, ni numeración**; **al sincronizar** se emite la **factura POS estándar** por el
mismo motor y, en la **misma transacción**, se crean stock/kardex, cobro, asiento y
`PosOfflineSale`. **El comprobante de contingencia no es un documento fiscal** (no lleva serie ni
número de factura, no entra a libros) y **no hay asientos offline**. **No hay cuentas, `EntryType`,
mapeos ni migración contable nuevos.** La **numeración es correlativa y sin huecos ni duplicados**
en la serie de facturas: el `CONT-…` es local y no consume número; un descarte no consume número.
Asiento de la venta sincronizada (FVE directa, IVA 13 %): **Dr CxC** (total) / **Cr Ventas
(`SALES_REVENUE`)** (neto) + **Cr IVA Débito Fiscal (`TAX_OUTPUT`)** (IVA); **Dr COGS / Cr
Inventario** al costo promedio; cobro: **Dr Caja** (`INCOMING_PAYMENT / CASH`, efectivo) o **Dr
Banco** (`INCOMING_PAYMENT / BANK`, tarjeta/transferencia) / **Cr CxC** por el total. La
**aceptación del snapshot** usa el mismo asiento al precio/tasa declarados (`priceOverride` y
`authorizedById` en la traza; no hay asiento por la diferencia con el vigente); la
**reasignación** asienta en la sesión destino; el **descarte** no genera asiento (solo
`POS_OFFLINE_DISCARD`). La **anulación/NC** posteriores usan los motores de siempre. La **fecha
de la factura** es la **del día del tenant al sincronizar** (`resolveDocumentDate`), **no** el
`soldAt` del snapshot: el `soldAt` queda en `PosOfflineSale.soldAt` y en las auditorías y no
cambia `SaleInvoice.date`; las `notes` de la factura son las **notas estándar de pago** (`Pago:
…`), sin cambios por offline. `POST /pos/offline/sync` y `POST /pos/offline/sales/discard`
responden **HTTP 200** (la creación del descarte también; los conflictos son 409). Detalle y
ejemplos en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §23 y
[cap. 10 §5.10](10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).

**Ejemplos numéricos (IVA 13 %; detalle completo en la [guía de contingencia offline](../guides/guia-offline-pos.md) §13).**

- **A — efectivo con vuelto:** 2 × `ARROZ-1KG` a 50,00 IVA incluido = **100,00** (base 87,00 + IVA
  13,00); recibido 120,00 → vuelto **20,00**; factura 100,00, **Dr Caja 100,00 / Cr CxC 100,00**,
  esperado **+100,00** (desglose Efectivo 100,00). **B — tarjeta:** `SERV-INST` 100,00 + IVA 13 %
  agregado = **113,00** (base 100,00 + IVA 13,00); **Dr Banco 113,00 / Cr CxC 113,00**; el cajón no
  cambia. **C — transferencia:** 2 × `CAFE-250` a 30,00 IVA incluido = **60,00** (base 52,20 + IVA
  7,80); **Dr Banco 60,00 / Cr CxC 60,00**.
- **D — tope 200,00:** 4 × 50,00 = 200,00 pasa; 2 × 113,00 = **226,00** → `LIMIT_EXCEEDED` (`La
  venta supera el tope permitido para contingencia (Bs 200.00).`), solo descartar. **E — precio
  aceptado:** snapshot 100,00 (50,00 × 2); vigente 60,00 × 2 = 120,00 → `PRICE_CHANGED`; supervisor
  acepta → factura **100,00** con `priceOverride` (motivo `Contingencia CONT-CAJA1-20261219-0002:
  precio del snapshot`), asiento igual que A, sin asiento por la diferencia (20,00).
- **F — descarte:** venta 100,00 con stock 1 → `STOCK_INSUFFICIENT` (`disponible 1, solicitado 2`);
  supervisor descarta con motivo → `DISCARDED` + `POS_OFFLINE_DISCARD`, sin factura/stock/caja/
  asiento. **G — reasignación:** sesión 41 (200,00) cerrada y 42 abierta (150,00) → `SESSION_CLOSED`;
  supervisor reasigna a la 42 → factura 100,00; esperado 42 = **250,00**; la 41 no cambia. **H —
  vencida/tamper:** 72 h 1 min → `EXPIRED`; totales 90,00 en vez de 100,00 → `TOTALS_MISMATCH`;
  `soldAt` futuro → `INVALID_SOLD_AT`; artículo desactivado → `ITEM_UNAVAILABLE`; solo descartar.

**Seguridad y almacenamiento local.** El catálogo es **por tenant**; la cola y la secuencia son
**por tenant + terminal**; el estado de contingencia es por tenant. La cola **no se comparte entre
equipos**: otro navegador no ve las pendientes (el bloqueo de cierre es del navegador; el backend
responde `SESSION_CLOSED` si se cierra desde otro sitio). **Sin cifrado en reposo:** la cola y el
catálogo se guardan **en claro** en `localStorage`; cualquiera con acceso al perfil o a las
herramientas de desarrollo puede leerlos o editarlos. Por eso **no se guardan datos de tarjeta**
(solo método y, si viene, la referencia) ni credenciales de supervisor (el `supervisor` no se
persiste; solo `authorizedById`), y **el backend no confía en el navegador**: recalcula líneas y
totales, valida código/fecha/antigüedad/tope/pago, precio y tasa vigentes y stock; lo que sale de
la regla exige **supervisor** y el descarte se valida en el servidor. **Límites:** cola hasta
`maxPendingSales` (1..500; default 50) por terminal; lote hasta 50; catálogo hasta 500
(`truncated`); `reference` ≤ 100; `reason` ≤ 200; `offlineCode` ≤ 61; `clientUuid` UUID (8..64);
`localStorage` con cuota del navegador (~5 MB por origen). La cola **no se borra sola** al cerrar
sesión ni caja: **no borre los datos del navegador ni el `localStorage`** con ventas pendientes
(no hay respaldo en el servidor); sincronice antes de limpiar o cambiar de equipo. Evite **dos
pestañas** de POS en contingencia en la misma terminal (la secuencia y el estado se comparten en
`localStorage`: posible `OFFLINE_CODE_DUPLICATED`); al cambiar de cajero, cierre la contingencia
(cola vacía) y vuelva a entrar. **Sin PWA ni service worker**; sin cifrado, firma local ni
almacén seguro: el control real es el anti-tamper, la autorización de supervisor y la auditoría.

**Permisos y auditoría.** **No hay permiso ni rol nuevos**: `pos:view` (configuración, bootstrap,
listado, cola local), `pos:edit` (configuración), `pos:create` (vender en contingencia,
sincronizar, descartar) y supervisor con `pos:supervisor` + `sales:price-override` para aceptar
el snapshot (o `pos:supervisor` para reasignar/descartar; admin `*:*` pasa). Las páginas
`/pos-offline` y `/pos-contingency` son la configuración (administración) y la operación
(cajero); el `CAJERO` conserva sus permisos y no gana `pos:supervisor` ni
`sales:price-override`. Auditoría: **`POS_OFFLINE_CONFIG`** (configuración; sin cambios no
audita), **`POS_OFFLINE_SYNC`** (por venta sincronizada: `offlineCode`, `clientUuid`, `invoiceId`,
`invoiceCode`, `total`, `soldAt`, `terminalId`, `sessionId`, `acceptedSnapshotPrice`,
`reassignedSession`, `authorizedById` y motivo si hubo aceptación o reasignación) y
**`POS_OFFLINE_DISCARD`** (por descarte: motivo y autorizador). Se leen con `audit-logs` en
**Administración → Acceso → Logs de auditoría**. La auditoría de la contingencia no duplica la de
la factura; los eventos usan el helper de auditoría de la casa.

**Límites declarados de 2.9.**

- **Solo pestaña POS ya cargada; sin PWA/service worker:** si se recarga sin red, el POS no carga;
  sin catálogo cacheado no se vende; el catálogo desactualizado se advierte y el sync valida
  contra el presente.
- **Catálogo acotado:** activos, vendibles, no kit, tracking `NONE`, IVA resuelto, sin descuento
  automático, con precio para el cliente de contingencia, hasta **500** por `code` (`truncated`).
- **Un solo cliente de contingencia por empresa** (CLIENT/BOTH activo): sin cliente identificado,
  crédito, cupo, CxC, abono ni lealtad en contingencia.
- **Moneda local únicamente:** sin 2.7 en contingencia; sin vuelto en divisa ni caja por moneda.
- **Un solo pago:** efectivo (con recibido/vuelto), tarjeta o transferencia (referencia opcional).
  **Sin pagos mixtos, crédito, abono, QR, propina ni delivery.**
- **Sin descuentos, precio manual, lealtad, cupones, regalos, UDF, kits, lote/serie ni cliente
  identificado.**
- **Caja:** offline no se abre/cierra caja ni se mueven movimientos; la venta pertenece a la
  sesión abierta cacheada; **no se cierra caja con pendientes** (bloqueo en el POS de este
  navegador); si se cierra desde otra pantalla/terminal → `SESSION_CLOSED` (reasignar o
  descartar); no se cambia de terminal con cola pendiente.
- **Stock:** no se reserva offline; se mueve al sincronizar; sin stock negativo; sobreventa
  posible entre venta y sync (`STOCK_INSUFFICIENT`); se resuelve ajustando stock y reintentando o
  descartando.
- **Precios/tasas:** snapshot congelado; si cambia el precio/descuento o el indicador fiscal hay
  conflicto; sin supervisor no se emite a un precio/tasa distinto del vigente; solo se acepta el
  **snapshot** (no un precio arbitrario).
- **Conflictos:** por venta, sin abortar el lote; `ERROR`/red → `PENDING` y reintento; el descarte
  se valida y audita en el servidor (no es borrado local).
- **Idempotencia:** `clientUuid` único por tenant; reenvío → `SYNCED` con la misma factura
  (`idempotent: true`); sin duplicar factura/stock/caja/asiento; `PosOfflineSale` en la misma
  transacción que la factura.
- **Numeración:** el `CONT-…` es local (secuencia diaria del navegador; máx. 9999/día); no consume
  la serie de facturas; la factura se numera al sincronizar, correlativa y sin huecos/duplicados;
  el comprobante de contingencia no es documento fiscal.
- **Sin asientos offline:** el asiento nace al sincronizar con el motor de la factura; sin
  cuentas, `EntryType`, mapeos ni migración contable nuevos; el descarte no genera asiento.
- **Sin devoluciones, NC ni anulaciones offline:** solo online y sobre la factura ya sincronizada;
  una venta en cola se sincroniza o se descarta; una descartada no tiene factura que anular.
- **Sin cifrado en reposo:** cola y catálogo en claro en `localStorage`; sin datos de tarjeta; sin
  credenciales de supervisor persistidas; anti-tamper y supervisor en el backend; la cola es del
  navegador y no se borra sola.
- **Sin auto-sync destructivo:** se sincroniza al volver online / abrir el POS / manual; los
  conflictos quedan visibles y no se descartan solos.
- **Sin QR dinámico (2.8), sin e-facturación ni verticales (2.10);** la **facturación en moneda
  extranjera (2.7-b)** está implementada pero **fuera de la contingencia** (offline factura solo en
  moneda local). **Sin capturas regeneradas** en 2.9. Las **guías** con la
  parametrización paso a paso y ejemplos ampliados están en la
  [guía de contingencia offline](../guides/guia-offline-pos.md), [guía del cajero §4.14](../guides/guia-cajero-pos.md#414-vender-sin-conexión-contingencia),
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §23 y
  [cap. 10 §5.10](10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).

---

### 5.18 Facturación en moneda extranjera (Incremento 2.7-b de Fase 2)

**Qué es.** La continuación del **cobro multi-moneda (2.7)**: con `foreignInvoicing = true` en
**Monedas y tasas**, el POS puede emitir la **factura** (`SaleInvoice`) **en una divisa habilitada**
(p. ej. **USD**), con la **tasa congelada** de la política vigente (`ratePolicy`), la **CxC en
moneda extranjera** cuando queda saldo, la **NC y la anulación en la misma divisa** y la
**revaluación por el módulo existente de Tesorería** (`exchange-rate-adjustments`). En 2.7 la
divisa era solo **medio de cobro** y la factura seguía en moneda local; con 2.7-b la **divisa es
también la moneda del documento**.

**Apagado por defecto.** Sin fila de configuración o con `foreignInvoicing = false`, el POS se ve
**igual que en 2.9**: la factura sigue en moneda local y, si el cobro multi-moneda está activo, se
cobra en divisa como en 2.7. La facturación en divisa se **activa y parametriza por empresa** y
cada campo nuevo tiene su default apagado.

| Hace | No hace |
|---|---|
| Emite la **factura en la divisa** elegida (`currency = divisa`, `exchangeRate = tasa`), con **subtotal, IVA y total en la divisa** y las **columnas base en Bs** (`*InBaseCurrency`); el **precio local se convierte** a la tasa (p. ej. **28,00 Bs ÷ 6,96 = 4,02 USD**) | No emite dos facturas ni cambia la moneda de una factura ya emitida; **no usa listas de precios en divisa**: convierte el precio local |
| Acepta **pagos solo en la divisa de la factura**: efectivo con **vuelto en la divisa**, tarjeta, transferencia, QR y mixto en la misma divisa; **crédito** si `foreignInvoiceCredit = true` | No acepta pagos en **Bs** ni en otra divisa; no da **vuelto en Bs**; no admite `advance` (abono del cliente) en el pago; no admite **propina**, **delivery** ni **lealtad** en la factura en divisa |
| Registra la **CxC en moneda extranjera** (`balanceDue` en la divisa) y evalúa el **cupo en Bs** (`totalInBaseCurrency`), con la excepción de supervisor del crédito de siempre | No cambia el motor de crédito ni el cupo en Bs; no revalúa automáticamente |
| **Anula, acredita y reembolsa en la divisa**: anulación total con `isRefund` en la divisa; NC total/parcial y su abono/`REFUND` en la divisa | No reembolsa en Bs una factura en divisa; no crea cuentas, `EntryType` ni mapeos nuevos: el asiento se arma en **Bs (base)** |
| **Revalúa la CxC en moneda extranjera** con el módulo existente **Revaluación por Diferencia de Cambio** (`fiscal-years:edit`) | No revalúa la **caja** (la valorización del arqueo sigue siendo informativa) ni lo hace de forma automática |
| Lleva la **caja por moneda** en la divisa (esperado USD, vuelto USD, cierre) y suma el **equivalente base** de la factura a `totalSales` | No altera el **esperado local** por efectivo en divisa; no asienta diferencias de caja |
| Muestra la **divisa y la tasa** en ticket, PDF, post-venta y X/Z | No hay **offline** con factura en divisa (la contingencia 2.9 sigue en moneda local); no hay factura en divisa en delivery, pedidos ni reservas |

**Dónde está (UI).**

- **Página «Monedas y tasas»** (`Ventas → Punto de venta → Monedas y tasas`, `/pos-currency`;
  `pos:view`/`pos:edit`): sección **«Facturación en moneda extranjera»** (se muestra cuando hay
  divisas habilitadas no locales):
  - Switch **«Habilitar facturación en moneda extranjera»** (`foreignInvoicing`). Ayuda: «Encendido,
    el checkout del POS ofrece «Factura en»: moneda local (por defecto) o una de las divisas
    facturables. La factura queda en la divisa con la tasa congelada; la caja lleva el saldo por
    moneda.».
  - **«Divisas facturables»**: checklist con `Nombre (CÓDIGO)`; solo las divisas habilitadas en
    **Monedas permitidas**; una no habilitada se ve con el sufijo **«— no habilitada en Monedas
    permitidas»**; vacío = todas las divisas habilitadas no locales. Ayuda: «Vacío = todas las
    divisas habilitadas no locales. Solo se pueden facturar las divisas habilitadas en «Monedas
    permitidas»; si desmarcás una allí, quitála también de acá antes de guardar.».
  - Switch **«Permitir crédito (fiado) en moneda extranjera»** (`foreignInvoiceCredit`). Ayuda: «El
    crédito se evalúa contra el cupo del cliente en Bs (equivalente a la tasa de la factura) y deja
    la cuenta por cobrar en la divisa. Requiere cliente identificado; no aplica al consumidor
    final.».
  - Bloque **«Límites de la factura en moneda extranjera»** con los límites v1 (solo venta en
    línea con artículos simples; precios locales convertidos; pagos solo en la divisa; cupo en Bs;
    revaluación por Tesorería; anulación/NC y reembolso en la divisa).
  - **«Guardar configuración»** (mismo botón y toasts de 2.7); el `PATCH /pos/currency/config`
    audita **`POS_CURRENCY_CONFIG`** con los campos nuevos.
- **POS — checkout** (con `foreignInvoicing` y divisas facturables con tasa):
  - **Selector «Factura en»** (etiqueta accesible **`Factura en`**): **«Moneda local (BOB)»** por
    defecto y cada divisa facturable con su tasa (`USD — Dólar estadounidense (tasa 6,960000)`); una
    divisa sin tasa usable aparece **deshabilitada** con **«sin tasa vigente»**. Al elegir una
    divisa aparece la nota **«Factura en USD: sin lealtad, propina, delivery ni descuentos
    manuales; los precios locales se convierten a la tasa.»**.
  - Con la factura en divisa, el **Resumen** y los totales pasan a la **divisa** (**`Subtotal`**,
    **`IVA`**, **`Total (USD)`**, **`Tasa de cambio`** (`6,960000`) y **`Referencia en Bs`**
    (`Bs 27.98`) = total × tasa); se **ocultan/deshabilitan** lealtad
    (cupón, puntos, regalos), propina, delivery y precio/descuento manual; se muestra el **recargo /
    descuento automático** que el motor haya aplicado (el descuento automático sí se convierte).
  - **Pagos:** las filas usan la **divisa de la factura**; **Efectivo** con **`Monto (USD)`** y
    **`Recibido (USD)`** y **`Vuelto: USD 0.98`**; **Tarjeta**, **Transferencia** y **QR** (con **Referencia** obligatoria); y
    **Crédito (fiado)** solo si `foreignInvoiceCredit = true` y hay **cliente identificado**. No hay
    opción de pago en Bs ni **Abono del cliente**. La barra valida Σ importes (incluido crédito) =
    total en USD; si falta, muestra **`Faltan USD 0,98 por cobrar o asignar a crédito.`** (importe
    del caso).
  - **Al cobrar:** el payload de `POST /pos` lleva `invoiceCurrency = divisa` y `payments[].currency
    = divisa` con los importes en divisa; el efectivo con `amount` aplicado y `cashReceived`
    recibido en la divisa. La respuesta trae `currency` (divisa), `exchangeRate`,
    `totalInBaseCurrency` y `balanceDue` (en la divisa), y `payments[]` con la moneda de la factura.
  - **Post-venta / éxito / anulación / NC:** los importes se muestran en la **divisa**; el reembolso
    se muestra en la divisa (`Reembolso · Efectivo` en USD) y el post-venta trae `payments[]` con
    `currency = divisa`, `exchangeRate` y `baseAmount`; la ANULACIÓN y la NC se hacen en la misma
    divisa (§ «Anulación y NC»).
- **Ayuda:** tema **`pos-currency`** (la sección «Facturación en moneda extranjera» se agrega a su
  ayuda) y referencia desde el checkout.
- **Comprobante/ticket/PDF:** el ticket y el PDF de la factura muestran **`Moneda: USD`**, el
  **`TOTAL`** en la divisa y la fila **`Total en BOB:`** con el equivalente base; el Corte X/Z y el
  Reporte de caja llevan la divisa en «Saldos por moneda» y en «Por moneda».

**Requisitos y configuración (`PosCurrencyConfig`).** La misma fila por empresa y los mismos
endpoints (`GET`/`PATCH /pos/currency/config`) de 2.7; la migración `pos_foreign_invoicing` agrega
tres campos:

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `foreignInvoicing` | `false` | booleano | **Habilita facturar en divisa**. En `false` el POS queda igual que en 2.9 |
| `foreignInvoiceCurrencies` | `[]` | códigos ISO de 3 letras en mayúsculas, sin duplicados, sin la local, **subconjunto de las divisas habilitadas** | **Divisas facturables**; vacío = todas las divisas habilitadas no locales (`currencyCodes` o, si vacío, las activas no-index del ERP) |
| `foreignInvoiceCredit` | `false` | booleano | **Crédito (fiado) en la divisa de la factura** (CxC ME); exige `foreignInvoicing` efectivo `true` |

- **Requisitos:** `enabled = true` (programa de monedas) + `foreignInvoicing = true` + al menos una
  **divisa facturable** y con **tasa** para el par `divisa → local` según `ratePolicy` (`TODAY` =
  hoy del tenant; `LATEST` = última ≤ hoy). Sin tasa, la divisa no se factura; la local y las demás
  siguen disponibles. **Caja abierta** y terminal asignada para cobrar.
- **Validaciones del `PATCH`** (400; el backend revalida y la página pre-valida con los mismos
  literales):

| Regla inválida | Mensaje |
|---|---|
| `foreignInvoicing = true` sin el programa habilitado o sin divisa habilitada/facturable | `Para facturar en moneda extranjera se necesita al menos una divisa habilitada.` |
| `foreignInvoiceCurrencies` no es una lista de códigos | `foreignInvoiceCurrencies debe ser una lista de códigos de moneda.` |
| `foreignInvoiceCurrencies` incluye una divisa no habilitada en el POS | `La moneda <CODE> no está habilitada en el POS.` |
| `foreignInvoiceCurrencies` incluye la moneda local | `La moneda local no se puede elegir como moneda de facturación en moneda extranjera.` |
| `currencyCodes` deja fuera una divisa de `foreignInvoiceCurrencies` | `La moneda <CODE> está configurada para facturación pero no está habilitada en el POS.` |
| `foreignInvoiceCredit = true` sin `foreignInvoicing` efectivo | `El crédito en moneda extranjera requiere habilitar la facturación en moneda extranjera.` |
| Un booleano nuevo con valor no booleano | `El campo <campo> debe ser booleano.` |

- **Auditoría:** `POS_CURRENCY_CONFIG` (`UPDATE`, `before`/`after`/`fields`) incluye los campos
  nuevos; sin cambios no audita. **No hay permisos ni roles nuevos**: `pos:view`, `pos:edit`,
  `pos:create`, `pos:supervisor`, `sale-invoices:cancel`, `sales-credit-notes:create`,
  `credit:override` y, para revaluar, `fiscal-years:edit`.
- **Ejemplo de parametrización:** `enabled = true`; `currencyCodes = ["USD"]`; `ratePolicy = TODAY`;
  `allowForeignCash = true`; `maxForeignCashBase = 0,00`; `allowMixedPayments = true`;
  `foreignInvoicing = true`; `foreignInvoiceCurrencies = ["USD"]` (o `[]` = todas las habilitadas
  no locales); `foreignInvoiceCredit = true`; tasa USD → BOB del día **6,96**.

**Precios convertidos y totales.** La factura en divisa parte de la **misma venta local** que
resolvería el motor POS para el mismo cliente/carrito (misma jerarquía de precios e impuesto, sin
descuento manual) y **convierte el precio por unidad**:

```
brutoLocal = lc.priceBase − lc.discountTotal         (sin IVA; descuentos automáticos incluidos)
precioUnitDivisa = round2( (brutoLocal / quantity) / tasa )
línea en divisa = calcLineWithIndicator({ price: precioUnitDivisa, quantity,
                                          taxRate, isInclusive, calculationMethod })
subtotal/tax/total factura = Σ líneas en divisa (2 decimales)
base = buildDocumentHeaderData(docTotalsDivisa, tasa) → *InBaseCurrency
```

- **Ejemplo 1 (un artículo).** `CAFE` de **Bs 28,00** con IVA 13 % **incluido** (`BOLIVIA_SIN`),
  cantidad 1, tasa **6,96**: `round2(28,00 / 6,96) =` **4,02 USD**; la línea en divisa da neto
  **3,50** + IVA **0,52** = **4,02 USD**. La factura persiste `currency = USD`, `exchangeRate =
  6,96`, `subtotal 3,50`, `tax 0,52`, `total 4,02`; las columnas base dan `subtotalInBaseCurrency
  24,36`, `taxInBaseCurrency 3,62`, `totalInBaseCurrency 27,98`. **Se declara:** la línea local
  era 28,00 Bs y la base da 27,98 Bs (2 céntimos menos) por el **redondeo por unidad**.
- **Ejemplo 2 (tres unidades).** 3 × `CAFE` (28,00 Bs, IVA 13 % incl.): precio unitario **4,02
  USD**; línea **12,06 USD** (neto **10,49** + IVA **1,57**); base **73,01 + 10,93 = 83,94 Bs**
  (frente a 84,00 Bs locales: 0,06 Bs menos: el redondeo del unitario se repite por unidad).
- **Ejemplo 3 (dos líneas).** 1 × `CAFE` (28,00 Bs) + 1 × `TAZA` (100,00 Bs), ambos IVA 13 %
  incluido: `CAFE` → **4,02 USD** (3,50 + 0,52); `TAZA` → **14,37 USD** (12,50 + 1,87); totales de
  la factura **16,00 + 2,39 = 18,39 USD**; columnas base `subtotalInBaseCurrency 111,36`,
  `taxInBaseCurrency 16,63`, `totalInBaseCurrency 127,99`. La base se calcula sobre los **totales
  de la factura** (`buildDocumentHeaderData`), no sumando bases por línea (la suma por línea daría
  128,00: un centavo de redondeo; se declara).
- **Descuentos automáticos:** sí aplican (lista/grupo/oferta): bajan `brutoLocal` y por tanto el
  precio convertido. **Precio manual y descuento manual de línea:** no se admiten (400). **No hay
  listas de precios en divisa.**
- **Tasa:** congelada en la factura y en sus pagos; si luego cambia, la factura no se reescribe (la
  CxC en divisa se revalúa por Tesorería, § «Revaluación»). Sin tasa vigente → 400 con el literal
  de tipos de cambio de 2.7.

**Pagos en la divisa de la factura.** Todos los pagos van en la **divisa de la factura**; si un
pago falta de moneda o usa otra moneda → **400** `Los pagos de una factura en moneda extranjera
deben ser en su moneda.`.

| Medio | Regla en una factura en divisa |
|---|---|
| **Efectivo** (`cash`) | `amount` = **aplicado** en la divisa; `cashReceived` = **recibido** en la divisa (`≥ amount`, si no: `El efectivo recibido (5.00) no puede ser menor que el importe aplicado (4.02).`); **vuelto = recibido − aplicado, en la divisa** (`changeCurrency = divisa`); `baseAmount = round2(aplicado × tasa)`; `changeBaseAmount = round2(vuelto × tasa)` (informativo). **El vuelto es siempre en la divisa** (no aplica `changePolicy = LOCAL` de 2.7; no hay vuelto en Bs) |
| **Tarjeta** (`card`), **Transferencia** (`transfer`), **QR** (`qr`) | `amount` en la divisa; el QR exige **`reference`** (`El pago QR requiere una referencia para conciliar.`); no entran al cajón; `baseAmount = round2(amount × tasa)` |
| **Crédito** (`credit`) | Solo si `foreignInvoiceCredit = true` (si no: `El crédito en moneda extranjera no está habilitado.`), **un solo pago a crédito** (`Solo se permite un pago a crédito por venta.`), **cliente identificado** (`El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.`), importe `> 0`; **no** genera `PosPayment` ni `IncomingPayment` (ver «Crédito en divisa»). |
| **Mixto** | Varios medios **de la misma divisa** (p. ej. efectivo USD + tarjeta USD): **siempre permitidos** en una factura en divisa; `allowMixedPayments` de 2.7 **no aplica** (todas las filas están en la moneda de la factura) |
| **Abono del cliente** (`advance`) | **No admitido** en factura en divisa: `La factura en moneda extranjera no admite pagos con abono del cliente.` |

- **Cuadre:** Σ importes (incluido el crédito) = **total de la factura en la divisa**, exacto al
  centavo. Literales con la divisa: `La suma de pagos y crédito (USD 4.02) no coincide con el total
  de la venta (USD 4.02).`; `El pago (USD 5.00) excede el total de la venta (USD 4.02). Registre el
  vuelto en cashReceived y ajuste el monto imputado a la venta.`; `El pago (USD 3.00) es
  insuficiente para el total de la venta (USD 4.02).`.
- **Tope de efectivo extranjero:** `allowForeignCash` y `maxForeignCashBase` de 2.7 siguen
  aplicando **por pago**, sobre el **importe aplicado** valorado en Bs = `round(amount × tasa, 2)`
  (el aplicado, **no** lo recibido); con `allowForeignCash = false`: `El pago en efectivo en USD no
  está permitido por la configuración del POS.`; si supera el tope: `El pago en efectivo en USD
  supera el tope permitido (Bs 100.00).`. El no-efectivo no está sujeto.
- **Ejemplo — efectivo con vuelto en USD.** Factura de **4,02 USD** (1 × `CAFE` de 28,00 Bs a
  6,96); el cliente entrega **USD 5,00**: aplicado **4,02**, **vuelto 0,98 USD**, `baseAmount
  27,98 Bs`, esperado USD **+4,02** (entra 5,00 y sale 0,98). El pago viaja como `{method: 'cash',
  currency: 'USD', amount: 4.02, cashReceived: 5.00}`.
- **Ejemplo — mixto en USD.** Factura de **18,39 USD** (1 × `CAFE` + 1 × `TAZA`): **efectivo USD
  10,00** (`baseAmount 69,60`, esperado USD +10,00) + **tarjeta USD 8,39** (`baseAmount 58,39`, sin
  caja); Σ = 18,39 = total; base total = **127,99** (`totalInBaseCurrency`).

**Crédito en divisa y CxC en moneda extranjera.** Con `foreignInvoiceCredit = true` y **cliente
identificado**, la factura en divisa puede quedar a **crédito (fiado)**:

- El **cupo** y la **política de crédito** son los de siempre; la venta se evalúa sobre el
  **equivalente en moneda base** del total (`totalInBaseCurrency`) porque el cupo está en **Bs**.
  Si el cupo o la política bloquean, se autoriza con **supervisor** (`pos:supervisor` +
  `credit:override`) y `creditOverrideReason`, igual que en local; deja auditoría **`CREDIT_OVERRIDE`**.
- `SaleInvoice.paidAmount`/`balanceDue` quedan en la **divisa**; `status` = `OPEN`/`PARTIAL` con
  saldo, `CLOSED` si queda pagada. La **CxC en moneda extranjera (CxC ME)** es ese `balanceDue` en
  la divisa (p. ej. **4,02 USD**). El pago a crédito **no** genera `PosPayment` ni `IncomingPayment`;
  los cobros reales sí (en la divisa).
- **Ejemplo.** Factura de **4,02 USD** (`totalInBaseCurrency = 27,98 Bs`) a crédito con cupo
  disponible **50,00 Bs** (`27,98 ≤ 50,00`): `balanceDue = 4,02 USD`, `paidAmount = 0,00`,
  `status = OPEN`; asiento **Dr CxC 27,98 Bs** / **Cr Ventas 24,36** + **Cr IVA 3,62** (en base a la
  tasa 6,96; COGS / Inventario por el costo en base); **CxC ME = 4,02 USD**. Si el cupo fuera
  **20,00 Bs** (menor que 27,98), la venta se bloquea y se autoriza con supervisor o se cambia la
  forma de pago. Al cobrar el saldo (4,02 USD) el `IncomingPayment` es en USD y su asiento en Bs
  (`Dr Caja/Banco / Cr CxC` a la tasa del cobro); la factura pasa a `CLOSED`.
- **Revaluación.** La CxC en USD se revalúa con el módulo existente **Revaluación por Diferencia de
  Cambio** (`Informes → Reportes → Revaluación por Diferencia de Cambio`; `POST
  /exchange-rate-adjustments/preview` y `/revaluate`; permiso `fiscal-years:edit`). Toma las
  cuentas monetarias de balance en la moneda del sistema (USD), calcula `saldo USD × tasa actual −
  valor contable en Bs` y genera el **asiento manual de revaluación** en Bs (`sourceDocumentType =
  EXCHANGE_RATE_REVALUATION`, glosa «Revaluación diferencia de cambio al <fecha>» si no se escribe
  nota). **No toca las CxC en Bs** ni la caja. Ejemplo: CxC USD **4,02** a tasa original **6,96**
  (valor 27,98 Bs); al cierre la tasa es **7,00** → `4,02 × 7,00 = 28,14`; diferencia **+0,16**
  (ganancia) → **Dr CxC 0,16 / Cr Ganancia por diferencia de cambio (EXCHANGE_GAIN) 0,16**; si la
  tasa baja (6,90: 27,74; −0,24) es pérdida → **Dr EXCHANGE_LOSS 0,24 / Cr CxC 0,24**. Los mapeos
  `EXCHANGE_GAIN`/`EXCHANGE_LOSS` y su orden de respaldo son los del módulo (Mapeos Contables). El
  detalle y la pantalla están en [cap. 10 §5.11](10-tesoreria.md) y en la
  [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §24.

**Anulación, Nota de Crédito y reembolso en la divisa.** Las rutas, permisos y supervisor son los
de siempre (`POST /pos/invoices/:id/cancel` y `/credit-note`); para una factura en divisa el
resultado es **en la divisa**:

- **Anulación total:** revierte la factura con los motores existentes (cobros, stock/kardex,
  asiento, CxC) y registra una fila **`PosPayment isRefund = true`** por cada `PosPayment` original,
  con su método y en la **divisa** por el importe aplicado. **Efectivo:** baja el esperado de la
  divisa; **tarjeta/transferencia/QR:** fila `isRefund` en su medio (sin caja). **No** hay reembolso
  en Bs. Ejemplo: factura USD 4,02 cobrada con 5,00 y vuelto 0,98 (esperado USD +4,02); al anular,
  reembolso USD 4,02 → esperado USD **0,00**; el cajón neto queda en 0.
- **NC total o parcial:** el motor de NC emite la NC en la **divisa** (`currency = divisa`),
  acredita ingreso, IVA y CxC en divisa, devuelve stock si corresponde (reingreso selectivo) y
  reduce el `balanceDue` en USD. Si la NC supera la deuda (factura cobrada), la parte excedente
  queda como **abono en la divisa** (`IncomingPayment`, método Nota de crédito, `isAdvance`); el
  resultado publica `advance` en la divisa. **Devolver abono** en efectivo reembolsa en la divisa
  (baja el esperado de la divisa); en el desglose por moneda el reembolso aparece con `isRefund`.
  Ejemplo: factura USD 18,39 cobrada en efectivo; NC parcial por la línea `CAFE` **4,02 USD** →
  abono USD 4,02; reembolsado en efectivo → esperado USD `18,39 − 4,02 = 14,37`. Si la factura está
  a crédito, la NC reduce la CxC en USD y no genera abono.

**Caja por moneda, arqueo y cierre.** La caja por moneda es la de 2.7:

- `PosPayment` con `currency = divisa`, `amount` en la divisa (en **efectivo**, lo **recibido**),
  `exchangeRate = tasa` y `baseAmount` en Bs (= `round2(aplicado × tasa)`); el **efectivo** entra y
  sale del cajón **en la divisa** (vuelto en la divisa);
  `PosSessionCurrency` lleva el saldo de la divisa; el **esperado local (Bs) no cambia** por
  efectivo en divisa.
- `PosSession.totalSales` suma el **equivalente base** de cada factura en divisa
  (`totalInBaseCurrency`), no el total en divisa.
- **Factura a crédito:** no mueve caja; al cerrar, el saldo USD es **CxC ME**, no efectivo.
- El cierre con `foreignClosingBalances` de la divisa funciona como en 2.7; `paymentBreakdown` y
  `byCurrency` incluyen la divisa. **Ejemplo:** apertura Bs 200,00 / USD 0,00; venta USD 4,02
  cobrada con 5,00 (vuelto 0,98 USD) → esperado local **200,00**, esperado USD **4,02**,
  `totalSales` +**27,98 Bs** (base); si además hay una venta USD 4,02 a crédito, `totalSales` suma
  otros 27,98 (acumulado 55,96) y el esperado USD sigue **4,02** (el crédito es CxC).

**Ticket, PDF, post-venta y reportes.** Con factura en divisa, el ticket ESC/POS muestra **`Moneda:
USD`**, el **`Subtotal`/`IVA`/`TOTAL`** en la divisa (`TOTAL: 4.02`) y la fila **`Total en BOB:`**
con el equivalente base (`27.98`); en **`Pagos`** muestra el importe **aplicado** por medio
(`Efectivo: 4.02`) y **`Vuelto: 0.98 USD`** si hay vuelto (con recibido USD 5,00) —no el formato
`Efectivo USD … × tasa = …` de 2.7—. El PDF muestra la moneda con la fila **`Tipo de cambio`**
(`1 USD = 6.9600 BOB`), **`Total en BOB:`** (`27.98`) y el bloque **`Pagos`** con
`importe USD × tasa = equivalente` y la fila `Vuelto`. El **post-venta** (`GET /pos/invoices/:id/post-sale`) y
`GET /sale-invoices/:id` (facturas POS) publican `currency`, `exchangeRate`,
`totalInBaseCurrency`, `balanceDue` y `payments[]` en la divisa (en efectivo, `amount` es lo
**recibido** y el aplicado es `amount − changeAmount` o `baseAmount / exchangeRate`); el
**éxito** y el post-venta en pantalla muestran los importes en USD; el post-venta agrega
**`Tasa de cambio`** (`6,960000`) y **`Total en Bs`** (`Bs 27,98`) junto al `Total` en USD; la NC
y el reembolso se muestran en USD. El **Corte X/Z** y el **Reporte de caja** agregan la divisa en
«Saldos por moneda»/«Por moneda» y los totales en Bs suman el equivalente base. Sin factura en
divisa, la salida es idéntica a 2.9.

**Contabilidad y tesorería (resumen).** El asiento de la factura en divisa se arma con los motores
existentes y queda en **Bs (base)** a la tasa congelada: **Dr CxC (base)** / **Cr Ventas (base)** +
**Cr IVA Débito Fiscal (base)**; **Dr COGS / Cr Inventario** por el costo en base; el cobro real
(`IncomingPayment` en la divisa) es **Dr Caja/Banco / Cr CxC** por su equivalente base; la NC y la
anulación usan sus motores (en Bs); la revaluación es el asiento manual de Tesorería. **Sin
cuentas, `EntryType`, mapeos ni migración contable nuevos.** El detalle está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §24 y en
[cap. 10 §5.11](10-tesoreria.md).

**Permisos y auditoría.** **No hay permisos ni roles nuevos.** `pos:view` (configuración, tasa en
lectura, listados, arqueo, reportes), `pos:edit` (configuración), `pos:create` (facturar, cobrar,
anular/NC en divisa con supervisor), `pos:supervisor` + `sale-invoices:cancel` /
`sales-credit-notes:create` / `credit:override`; `fiscal-years:edit` para revaluar. Auditoría:
**`POS_CURRENCY_CONFIG`** (campos nuevos), **`CREDIT_OVERRIDE`** (excepción de crédito), la
auditoría de la venta/anulación/NC y la del asiento. El `CAJERO` conserva sus permisos y no gana
`pos:edit`, `pos:supervisor` ni `fiscal-years:edit`.

**Límites declarados de 2.7-b.**

- **Solo Modo Venta en línea y artículos simples:** sin kit, lote/serie, UDF, `orderItemId`,
  factura de reserva, delivery, pedido ni cotización.
- **Sin lealtad, propina ni delivery** en la factura en divisa; **sin precio manual ni descuento
  manual** (los descuentos **automáticos** del motor sí aplican).
- **Sin listas de precios en divisa:** el precio local se convierte; el **redondeo por unidad**
  puede diferir céntimos del total en Bs y la base puede diferir un centavo de la suma por línea.
- **Una sola moneda por factura:** pagos, CxC, NC y reembolso en la **divisa**; sin pagos ni vuelto
  en Bs ni en otra divisa; sin `advance` en el pago.
- **Crédito en divisa opcional** (`foreignInvoiceCredit`), cliente identificado, un solo pago a
  crédito; **cupo en Bs** (equivalente base); cupo/política/excepción los de siempre.
- **Revaluación manual** por el módulo de Tesorería (`fiscal-years:edit`); sin revaluación
  automática ni de la **caja** (valorización del arqueo informativa).
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos**; asiento en Bs (base).
- **Contingencia offline (2.9):** no factura en divisa; sigue en moneda local (§5.17).
- **Sin QR dinámico (2.8) ni e-facturación/verticales (2.10).**
- **Configuración apagada por defecto** (`foreignInvoicing = false`): sin ella el POS es el de 2.9.
- **Salidas sin divisa idénticas** a 2.9; los campos nuevos de la API son aditivos.

**Errores típicos de 2.7-b.**

| Situación | Mensaje (400 salvo indicación) |
|---|---|
| `POST /pos` con `invoiceCurrency` de divisa y facturación apagada | `La facturación en moneda extranjera no está habilitada.` |
| Divisa no facturable (no habilitada o fuera de `foreignInvoiceCurrencies`) | `La moneda <CODE> no está habilitada para facturar en el POS.` |
| Factura en divisa con lealtad, propina o delivery | `La factura en moneda extranjera no admite lealtad, propina ni delivery.` |
| Factura en divisa con precio manual o descuento manual | `La factura en moneda extranjera no admite precio manual ni descuentos manuales.` |
| Factura en divisa con reserva / pedido / kit / lote o serie / UDF | `La factura en moneda extranjera no admite factura de reserva.` / `… no admite pedidos de venta.` / `… no admite kits.` / `… no admite lote ni número de serie.` / `… no admite campos personalizados.` |
| Pago en moneda distinta de la factura | `Los pagos de una factura en moneda extranjera deben ser en su moneda.` |
| Pago con abono del cliente (`advance`) | `La factura en moneda extranjera no admite pagos con abono del cliente.` |
| Crédito en divisa deshabilitado | `El crédito en moneda extranjera no está habilitado.` |
| Más de un pago a crédito | `Solo se permite un pago a crédito por venta.` |
| Crédito sin cliente identificado | `El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.` |
| Efectivo en divisa no permitido / sobre el tope | `El pago en efectivo en USD no está permitido por la configuración del POS.` / `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` |
| Recibido menor que lo aplicado | `El efectivo recibido (5.00) no puede ser menor que el importe aplicado (4.02).` |
| Cuadre de pagos en la divisa | `El pago (USD 3.00) es insuficiente para el total de la venta (USD 4.02).` / `El pago (USD 5.00) excede el total de la venta (USD 4.02). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.` / `La suma de pagos y crédito (USD 4.02) no coincide con el total de la venta (USD 4.02).` |
| Configuración de facturación inválida | Las de la tabla de «Requisitos y configuración» (mismos literales) |
| Sin tasa vigente para la divisa | Literal de tipos de cambio de 2.7 (`No existe el tipo de cambio del día entre BOB y USD. …` / `No hay tipo de cambio registrado entre BOB y USD. …`) |
| Revaluación sin tasa para la fecha | `No existe tipo de cambio registrado de USD a BOB para la fecha <día>. Registre la tasa en Configuración > Tipos de Cambio o elija una fecha con tasa vigente.` (código `EXCHANGE_RATE_REQUIRED`) |
| Anulación/NC sin supervisor o sin permiso | `El usuario no tiene permisos de supervisor de caja` / `Credenciales del supervisor inválidas` / `El supervisor no tiene permiso para cancelar facturas` / `El supervisor no tiene permiso para generar notas de crédito` |
| Pantalla: falten importes o no haya tasa | `Faltan USD 0,98 por cobrar o asignar a crédito.` / una divisa sin tasa se ofrece deshabilitada con `sin tasa vigente` |

**Para seguir con 2.7-b:** [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §19–§30;
[guía del cajero](../guides/guia-cajero-pos.md) §4.15; [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
§24; [cap. 10 §5.11](10-tesoreria.md); [cap. 06 §7.4](06-ventas.md#74-moneda-tasa-y-lista-de-precios);
[`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md).

---

### 5.19 Delivery avanzado (Incremento 2.6-b de Fase 2)

**Qué es.** La ampliación del **delivery** (§5.15) con cuatro funciones **opcionales y apagadas
por defecto**, todas en la misma fila `PosDeliveryConfig` y con la página **Delivery**
(`/pos-delivery`): **propina real al repartidor** (`courierTipReal`), **reserva de stock en
repartos COD** (`reserveStockOnCod`), **tarifa por distancia** (`distanceFeeEnabled` con
`distanceBaseKm`/`distanceFeePerKm`) y **canal externo / apps de delivery** con comisión
informativa (`externalChannelsEnabled`, `appCommissionPct`). **Sin fila o con los interruptores en
`false`, el delivery es idéntico al de 2.6** y los campos nuevos de la API son aditivos. No hay
permisos ni roles nuevos.

| Hace | No hace |
|---|---|
| **Propina real** (`courierTipReal = true`): la propina se cobra **en efectivo, directamente al repartidor, al entregar**; al crear nace `PENDING`, al entregar `PAID` (+ `courierTipPaidAt`), al no entregar/cancelar `VOID` | No integra **total, pagos, factura, IVA, asiento ni arqueo**; no se cobra en prepago; solo **efectivo** directo (sin tarjeta/transferencia ni liquidación centralizada); `PAID` no se revierte |
| **Reserva de stock en COD** (`reserveStockOnCod = true`): al crear un reparto COD reserva los artículos inventariables del carrito en su almacén y **baja el disponible**; se refleja en `stockAvailable` | No es un documento ni un asiento; no mueve el stock **físico** ni el kardex hasta la factura; no reserva en prepago; no toca caja; no hay doble reserva |
| **Tarifa por distancia** (`distanceFeeEnabled = true`): recargo por km sobre la tarifa de la zona, `max(0, km − distanceBaseKm) × distanceFeePerKm`; se guarda `distanceKm`/`distanceSurcharge` y se recalcula al entregar | No hay mapa, geolocalización ni optimización de rutas: la distancia la escribe el cajero (`> 0`, `<= 9999`, 2 decimales); envío gratis ⇒ recargo 0; el mínimo y `freeDeliveryOver` no cambian |
| **Canal externo / apps** (`externalChannelsEnabled = true`): registra a mano un reparto de una app (`channel = APP`, `externalApp`, `externalOrderRef`) y calcula una **comisión informativa** (`appCommissionPct`) | **No hay integración automática** con apps de terceros (ni API, webhooks ni importación): la comisión **no** integra total, factura, pagos, asiento ni arqueo; no cambia la factura del reparto |

**Configuración (campos nuevos).**

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `courierTipReal` | `false` | booleano | **Propina real al repartidor** (§ «Propina real») |
| `reserveStockOnCod` | `false` | booleano | **Reserva de stock en repartos COD** (§ «Reserva de stock») |
| `distanceFeeEnabled` | `false` | booleano | **Tarifa por distancia** (§ «Tarifa por distancia») |
| `distanceBaseKm` | `5` | `>= 0`, `<= 9999`, hasta 2 decimales | **Km incluidos** en la tarifa de la zona |
| `distanceFeePerKm` | `0,00` | `>= 0`, hasta 2 decimales | **Bs por km extra**; con la tarifa encendida debe ser `> 0` |
| `externalChannelsEnabled` | `false` | booleano | Habilita **canal externo / apps** (`channel = APP`) |
| `appCommissionPct` | `0,00` | `0..100`, hasta 2 decimales | **% de comisión informativa** sobre `(subtotal + tax)`; `0` = sin comisión |

- **Página Delivery → Configuración:** switch **«Propina real al repartidor»**, switch **«Reservar
  stock en repartos COD»**, sección **«Tarifa por distancia»** con el switch **«Habilitar tarifa
  por distancia»** y los campos **«Km base incluidos»** y **«Bs por km extra»**, y sección
  **«Canales externos / apps»** con el switch **«Habilitar canales externos / apps»** y el campo
  **«Comisión de apps (%)»**. Mismo `PATCH /pos/delivery/config` (`pos:edit`) y misma auditoría
  **`POS_DELIVERY_CONFIG`**; sin cambios no audita.
- **Validaciones (400):** `La tarifa por distancia necesita un importe por kilómetro mayor a cero.`
  (con la tarifa encendida y `distanceFeePerKm = 0`); rangos y 2 decimales de `distanceBaseKm`,
  `distanceFeePerKm` y `appCommissionPct`; booleanos con `El campo <campo> debe ser booleano.`.
- **Formulario del reparto:** **«Distancia (km)»** (ayuda «Obligatoria con tarifa por distancia.
  Base … km y Bs … por km extra.» y «Recargo estimado: Bs …») cuando la tarifa por distancia está
  habilitada; **«Canal del reparto»** (**Mostrador (POS)** / **App externa**), **«App externa»**/
  `externalApp` y **«Referencia del pedido (opcional)»**/`externalOrderRef` cuando los canales
  externos están habilitados; la leyenda de la propina cambia a **«Propina real: se cobra en
  efectivo al repartidor al entregar; no integra el total, los pagos, la factura ni el arqueo.»**
  si es real (si no, «Informativa: no integra el total, los pagos ni el arqueo; se entrega al
  repartidor.»). En el **detalle**: `Canal`, `App externa`, `Referencia del pedido`, `Distancia`
  y las filas `Recargo por distancia` y `Comisión app (informativa)`; el modal de datos muestra
  `Recargo por distancia` y `Comisión app (informativa)`.

**Propina real (`courierTipReal = true`).** Con `courierTipAmount > 0`:

- **Al crear:** `courierTipStatus = PENDING`; si la propina es `0` (o `courierTipReal = false`) →
  `INFO`. **Al entregar:** con propina `> 0` y la propina real encendida en la **config vigente**
  (o el reparto ya nació `PENDING`/`PAID`) → `PAID` + `courierTipPaidAt = ahora`; si al entregar
  la propina real se deja en **0** (venía `PENDING`) → **`VOID`**; un reparto `INFO` con la
  config real apagada sigue `INFO` (no se cobra retroactivamente). **Al no entregar o cancelar:**
  si estaba `PENDING` → `VOID`; una `PAID` **no se revierte**. Estados: `INFO` · `PENDING` ·
  `PAID` · `VOID`.
- La propina real **no** integra `total`, `payments`, la factura, el IVA, el asiento ni el arqueo;
  no se cobra en el prepago; el cliente la entrega **en efectivo al repartidor** al recibir.
- **Comprobante/PDF:** fila `Propina al repartidor (cobrada en efectivo por el repartidor): Bs X`
  (`PAID`), `Propina al repartidor (a cobrar en efectivo al entregar): Bs X` (`PENDING`),
  `Propina al repartidor (anulada): Bs X` (`VOID`) o `Propina al repartidor: Bs X` (`INFO`); si
  hay propina, agrega la fila `Estado de la propina` (`Pendiente de cobro` / `Pagada al
  repartidor` / `Anulada` / `Informativa` en el comprobante) y la nota de que la propina real no
  integra total, factura, asiento ni arqueo. El detalle muestra el estado **Pendiente** /
  **Pagada** / **Anulada**.
- **Reporte:** `totals` agrega **`courierTipsPaid`** (Σ de propina real `PAID` de repartos
  `DELIVERED`) y **`courierTipsPending`** (Σ de propina `PENDING` no cancelada); por repartidor
  (`byCourier[]`) también se agregan `courierTipsPaid`/`courierTipsPending`; `courierTips` se
  conserva (informativa/total entregado).
- **Ejemplo:** COD de 110,00 + propina real 5,00 → al crear `PENDING`; al entregar, el cajero cobra
  110,00 y el repartidor cobra 5,00 directamente; `PAID`; factura, asiento y arqueo en 110,00; el
  reporte da `courierTipsPaid = 5,00`, `courierTipsPending = 0,00`. Si se marca no entregado antes
  de entregar: `VOID`.

**Reserva de stock en COD (`reserveStockOnCod = true`).**

- Al crear un reparto **COD** se crea una reserva **`ACTIVE`** por artículo/almacén (tabla
  **`PosDeliveryStockReservation`**: `tenantId`, `deliveryId`, `itemId`, `warehouseId`,
  `quantity`, `status` `ACTIVE`/`CONSUMED`/`RELEASED`, `createdAt`/`releasedAt`; única por
  reparto + artículo + almacén). El almacén es el **almacén efectivo del reparto** (terminal →
  usuario → sucursal → tenant; el mismo de la factura); si no hay ninguno → **400** `La reserva de
  stock requiere un almacén para el reparto.`. La cantidad se convierte a la UoM de inventario
  (`resolveQty`).
- **Cómo baja el disponible:** la reserva se suma a **`Stock.stockCommitted`**
  (`upsertStock({ deltaCommitted: q })`), así que `stockAvailable = stockPhysical + stockOrdered −
  stockCommitted` baja y lo respetan `validateWarehouseStock` (POS y delivery), el POS y
  `GET /items/:id/stock`. **`recalcCommitted` suma las reservas POS `ACTIVE`** del artículo +
  almacén para que pedidos de venta, OC y facturas no la pisen. Si el disponible no alcanza → **400**
  con el literal del motor `Stock disponible insuficiente para "<artículo>": disponible <n>,
  solicitado <m>` (sin `context`); la transacción revierte (no queda reparto, reserva ni
  movimiento).
- **Al entregar:** primero se libera el compromiso (`deltaCommitted: −q`; estado **`CONSUMED`**,
  `releasedAt = ahora`) y luego la factura (`createInvoice`) valida y mueve el **stock físico**
  usando el almacén de las reservas activas; si la factura falla, la reserva se restaura a
  **`ACTIVE`** (`releasedAt = null`, `deltaCommitted: +q`) y el error se propaga. Tras entregar:
  `stockPhysical` baja, la reserva `CONSUMED` y `stockAvailable` coherente (vuelve al disponible
  previo).
- **Al anular o no entregar:** reserva **`RELEASED`** (`releasedAt = ahora`, `deltaCommitted: −q`)
  y el disponible vuelve.
- **Prepago:** sin reserva (la factura ya movió el stock). **Sin `reserveStockOnCod`:** idéntico a
  2.6 (sin reservas). Un reparto = una factura; sin doble reserva.
- Si el stock físico no alcanza al entregar (ajuste manual posterior): la entrega falla como hoy,
  la reserva se restaura **`ACTIVE`**; corrija el stock y reintente, o anule/no entregue.
- **Ejemplo:** `CAFE` con 5 disponibles; COD por 2 → reserva `ACTIVE` 2, `stockAvailable 3`; una
  venta POS de 4 (u otro COD de 4) se bloquea por disponible; al entregar, `stockPhysical 5 → 3`,
  reserva `CONSUMED`, `stockAvailable 3`; si se anula antes, reserva `RELEASED` y disponible 5.

**Tarifa por distancia (`distanceFeeEnabled = true`).**

- `distanceKm` es **obligatoria** (`> 0`, `<= 9999`, hasta 2 decimales): si falta o es inválida →
  **400** `La distancia en km es obligatoria para calcular la tarifa por distancia.`. Con la
  tarifa apagada, enviar `distanceKm` con valor → **400** `La tarifa por distancia no está
  habilitada.`.
- **Fórmulas:** `distanceSurcharge = free ? 0 : round2(max(0, distanceKm − distanceBaseKm) ×
  distanceFeePerKm)`; `deliveryFee = free ? 0 : round2(zone.fee + distanceSurcharge)`; `total =
  base + deliveryFee` (el envío se factura con el artículo de servicio de envío, como en 2.6). El
  **envío gratis** y el **mínimo** siguen sobre la **base de ítems**; con envío gratis el recargo
  es **0**.
- Se guardan `distanceKm` y `distanceSurcharge`; el comprobante y el reporte muestran la
  **distancia** (`Distancia: 8 km`) y el **recargo** (`Recargo por distancia (incluido en
  envío): Bs 6.00`). **Al entregar (COD)** se recalcula con la **distancia guardada** y la
  zona/configuración vigentes; si cambia el envío, los pagos deben sumar el total nuevo
  (`Los pagos deben sumar el total de la venta (Bs <total>).`). Si al entregar la tarifa está
  **apagada**, el re-precio va **sin recargo** (se conserva `distanceKm` guardado); si está
  encendida y el reparto no tiene distancia guardada → **400** `La distancia en km es obligatoria
  para calcular la tarifa por distancia.`.
- **Ejemplo** (`distanceBaseKm = 5`, `distanceFeePerKm = 2,00`, zona Centro 10,00, carrito 100,00):
  3 km o 5 km → recargo **0,00**, envío **10,00**, total **110,00**; **8 km** → `(8 − 5) × 2 =`
  recargo **6,00**, envío **16,00**, total **116,00**; **12,5 km** → recargo **15,00**, envío
  **25,00**, total **125,00**; base 200,00 (envío gratis) → recargo **0,00**, envío **0,00**,
  total **200,00**. Si antes de entregar `distanceFeePerKm` pasa a 3,00 y el reparto tenía 8 km:
  recargo **9,00**, envío **19,00**, total **119,00**; pagos por 116,00 → **400**; con 119,00 se
  entrega.

**Canal externo / apps (`externalChannelsEnabled = true`).**

- `channel` = `POS` (default) o `APP` (otro valor → **400** `El canal del reparto debe ser "POS" o
  "APP".`). `channel = APP` exige `externalChannelsEnabled = true` (si no → **400** `El canal de
  apps externas no está habilitado.`) y **`externalApp`** (texto 1..60; si falta → **400** `El
  nombre de la app externa es obligatorio para el canal APP.`; si excede 60 → **400** `El nombre
  de la app externa debe tener entre 1 y 60 caracteres.`); **`externalOrderRef`** es opcional
  (<= 60; si excede → **400** `La referencia del pedido externo no puede superar los 60
  caracteres.`).
- **`commissionAmount = round2( (subtotal + tax) × appCommissionPct / 100 )`** calculada **al
  crear** con el `appCommissionPct` vigente; con `channel = POS` o pct `0` → **0**. **Informativa:**
  no integra `total`, pagos, factura, asiento ni arqueo; se muestra en el comprobante, en el
  detalle y en el **reporte** (`byChannel`, total `commissionAmount`). Al entregar se conserva el
  **snapshot** (no se recalcula).
- **Reporte:** `byChannel[]` trae `{ channel, deliveries, delivered, salesTotal,
  commissionAmount }` (todos los **no cancelados**; `salesTotal` y `commissionAmount` suman los
  `DELIVERED`; orden `APP`, `POS`); `totals.commissionAmount` = Σ de
  `byChannel[].commissionAmount`; rango vacío ⇒ `byChannel []` y los nuevos totales en `0`.
  `totals.salesTotal` y `byCourier[].salesTotal` **no** incluyen la comisión. **UI del reporte
  (pestaña «Resumen»):** totales `Propinas reales pagadas`, `Propinas reales pendientes` y
  `Comisión apps (informativa)`; `Por repartidor` con columnas `Propinas pagadas`/`Propinas
  pendientes`; tabla `Por canal` con `Canal` (`App externa` / `Mostrador (POS)`), `Repartos`,
  `Entregados`, `Ventas` y `Comisión apps (informativa)`; la tabla `Repartos` agrega `Canal`,
  `Distancia`, `Propina` y `Comisión app`, y el modal de repartos del POS muestra `Canal: App ·
  <app> · Ref. <ref>`, `Distancia: X,XX km`, `Propina: <Pendiente|Pagada|Anulada> · Bs X,XX` y
  `Comisión app (informativa): Bs X,XX`.
- **Sin integración automática** con apps de terceros: el pedido de la app se **registra a mano**
  en el POS con su referencia; no hay API, webhooks, importación ni sincronización de estados.
- **Ejemplo:** `appCommissionPct = 10,00`, reparto APP con `externalApp = "PedidosYa"`,
  `externalOrderRef = "PY-7781"`, total **110,00** (`subtotal 95,70`, `tax 14,30`): comisión =
  `(95,70 + 14,30) × 10 % =` **11,00**, informativa; la factura, el asiento y el arqueo siguen en
  **110,00**; el reporte publica `byChannel` APP y `commissionAmount 11,00`, y `salesTotal` sigue
  en **110,00**.

**Caja, contabilidad y tesorería (resumen).**

- **Propina real:** **fuera del arqueo** (la cobra el repartidor; no entra a `payments` ni al
  esperado); **sin asiento** ni IVA; `PAID` no se revierte.
- **Reserva de stock:** **no es un asiento** ni toca caja; solo disponible
  (`PosDeliveryStockReservation`); la factura del reparto se contabiliza igual que en 2.6.
- **Canal APP / comisión:** **informativa**, **sin asiento**; la factura del reparto APP es la
  **misma FVE directa POS** (ítems + línea de envío) en moneda local.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos**; el comprobante y el reporte
  publican los campos nuevos (distancia, recargo, canal, app, referencia, comisión, estado de
  propina).
- El detalle está en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §25 y
  en [cap. 10 §5.12](10-tesoreria.md).

**Permisos y auditoría.** **No hay permisos ni roles nuevos.** Configurar los interruptores y
campos nuevos usa **`pos:edit`** (`PATCH /pos/delivery/config`, `AuditLog`
**`POS_DELIVERY_CONFIG`**); crear/entregar/anular con reserva, distancia o canal APP sigue usando
**`pos:create`** + caja abierta; la anulación de la factura prepago sigue con **`pos:supervisor` +
`sale-invoices:cancel`**. El `CAJERO` conserva sus permisos.

**Límites declarados de 2.6-b.**

- **Propina real: solo efectivo y directa**; sin tarjeta/transferencia ni liquidación centralizada;
  no toca caja, factura, IVA, asiento ni arqueo; `PAID` no se revierte; `PENDING` → `VOID`.
- **Reserva COD: opcional y solo en COD**; reserva artículos inventariables del carrito en el
  almacén efectivo; trazable (`ACTIVE`/`CONSUMED`/`RELEASED`); prepago no reserva; sin doble
  reserva; si el físico no alcanza al entregar, falla la entrega y la reserva se restaura `ACTIVE`.
- **Tarifa por distancia: opcional**; `distanceKm` obligatoria (`> 0`, `<= 9999`, 2 decimales);
  sin mapa ni geolocalización; envío gratis ⇒ 0; el re-precio del COD usa la distancia guardada.
- **Canal externo / apps: registro manual, sin integración**; con `externalChannelsEnabled = false`
  no se admite `APP`; `externalApp` obligatorio; comisión informativa (no suma a `salesTotal`).
- **Defaults apagados:** con los interruptores en `false` el delivery es el de 2.6; campos nuevos
  aditivos. **Sin cuentas ni `EntryType` nuevos**; sin `SalesOrder`/`DeliveryOrder`, sin entregas
  parciales, sin reapertura, sin lealtad canjeable, sin propina del cajero y sin `corte X/Z` de
  delivery.

**Errores típicos de 2.6-b.**

| Situación | Mensaje (400 salvo indicación) |
|---|---|
| `distanceFeeEnabled = true` y `distanceFeePerKm = 0` | `La tarifa por distancia necesita un importe por kilómetro mayor a cero.` |
| `distanceFeeEnabled = true` y falta `distanceKm` o es inválida | `La distancia en km es obligatoria para calcular la tarifa por distancia.` |
| Se envía `distanceKm` con valor y `distanceFeeEnabled = false` | `La tarifa por distancia no está habilitada.` |
| Configuración: `distanceBaseKm` fuera de `0..9999` o con más de 2 decimales | `La distancia base (distanceBaseKm) debe ser un número entre 0 y 9999 con hasta 2 decimales.` |
| Configuración: `distanceFeePerKm` negativo, no numérico o con más de 2 decimales | `La tarifa por kilómetro (distanceFeePerKm) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| Configuración: `appCommissionPct` fuera de `0..100` o con más de 2 decimales | `La comisión de apps (appCommissionPct) debe ser un número entre 0 y 100 con hasta 2 decimales.` |
| `channel = APP` con `externalChannelsEnabled = false` | `El canal de apps externas no está habilitado.` |
| `channel` distinto de `POS` o `APP` | `El canal del reparto debe ser "POS" o "APP".` |
| `channel = APP` sin `externalApp` | `El nombre de la app externa es obligatorio para el canal APP.` |
| `channel = APP` con `externalApp` de más de 60 | `El nombre de la app externa debe tener entre 1 y 60 caracteres.` |
| `externalOrderRef` de más de 60 | `La referencia del pedido externo no puede superar los 60 caracteres.` |
| Reserva de stock COD sin almacén efectivo para el reparto | `La reserva de stock requiere un almacén para el reparto.` |
| Reserva COD sin disponible suficiente | `Stock disponible insuficiente …` (literal del motor de stock) |
| Re-precio al entregar con envío distinto | `Los pagos deben sumar el total de la venta (Bs <total>).` |
| Configuración con un booleano nuevo inválido | `El campo <campo> debe ser booleano.` |
| Errores del resto del delivery | Los de §5.15 (sin cambios) |

**Para seguir con 2.6-b:** [guía de delivery](../guides/guia-delivery-pos.md) §21–§27;
[guía del cajero](../guides/guia-cajero-pos.md) §4.16; [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
§25; [cap. 10 §5.12](10-tesoreria.md); [cap. 06 §7.1](06-ventas.md); [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md).

---

### 5.20 Dimensiones automáticas: proyecto y dimensiones 1..5

El POS **no pide proyecto ni dimensiones al cajero**: las reglas de **Configuración de
Dimensiones → Automatización** (pestaña **Automatización**, tipo de documento `POS_SALE` — **Venta
POS**) completan esos valores al crear la factura. La **guía paso a paso** (reglas, condiciones,
prioridad, vigencias, obligatoriedad, simulador y errores) está en
[`guia-dimensiones-automaticas.md`](../guides/guia-dimensiones-automaticas.md); el diseño y los
límites, en [`plan-dimensiones-automaticas.md`](../plans/plan-dimensiones-automaticas.md).

**Qué se completa.** En cada línea: `projectCode` y `dimension1..5`; en la cabecera: `projectId`
(proyecto). Si el objetivo es **obligatorio** (matriz **Obligatoriedad**) y queda vacío en alguna
línea, la venta se **rechaza con 400** y no queda factura, stock, caja ni asiento. Lo capturado o
rellenado antes por «Relleno automático» **prevalece**: la regla solo completa lo vacío.

**Condiciones que entiende el POS** (todas **Y**; gana la primera regla que casa por `priority`
ascendente y, en empate, `id` ascendente):

| Condición | En el POS |
|---|---|
| `itemId` / `itemGroupId` | Artículo de la línea / su **grupo o categoría**. |
| `posTerminalId` | **Terminal** de la sesión de caja. |
| `salesChannel` | **Canal**: `POS` (mostrador) o `APP` (app de delivery). |
| `externalApp` | **App externa** del reparto (texto). |
| `warehouseId`, `branchId`, `partnerId`, `projectId` | Almacén, sucursal, socio y proyecto efectivo. |

**Canal, terminal y delivery.** En mostrador el canal es **`POS`**. En un reparto de delivery el
POS pasa el canal del reparto: **`APP`** con `externalApp` si es una app externa, **`POS`** si es
reparto propio; la **terminal** sale de la sesión de caja. El cajero no elige nada de esto: lo
resuelve el backend con el contexto real de la venta (no se lee del payload público: si se envían
`salesChannel` o `externalApp` en el cuerpo de `POST /pos`, se ignoran y la venta se resuelve como
mostrador `POS`). Las reglas con canal/terminal/app solo se admiten si todos sus documentos son
`POS_SALE`.

**Divisa y contingencia.** La **factura en moneda extranjera** (`invoiceCurrency`, §5.18) resuelve
y persiste las mismas dimensiones/proyecto. La venta **offline** (§5.17) se vende sin dimensiones y
se resuelve **al sincronizar**, cuando se emite la factura POS: la fecha que cuenta es la del
documento en ese momento (limitación declarada). Si la obligatoriedad no se cumple o una regla
apunta a un valor inactivo, la sincronización devuelve `ERROR` con el mensaje del motor y la venta
queda **pendiente** (`lastError`) para reintentar tras corregir la regla o descartar con supervisor;
no se emite factura ni asiento.

**Asiento y NC.** El asiento de la venta POS lleva el **proyecto en todas** las líneas y las
**dimensiones solo en las cuentas de resultado** (ingreso, costo, gasto). La **NC** parcial del POS
creada desde la factura hereda `projectCode` y `dimension1..5` de la línea origen y su asiento los
mapea.

**Errores típicos en el POS.**

| Situación | Qué hacer |
|---|---|
| **400** `El documento requiere «Dimensión 1 — Centro de costo» (líneas 1, 2). Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.` (con una sola línea: `(línea 2)`) | La política de **Obligatoriedad** exige ese objetivo y ninguna regla lo cubre en esas líneas. Cree la regla o una *catch-all* / centro «por asignar», o desmarque la política. |
| **400** `El documento requiere «Proyecto». Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.` | Proyecto obligatorio sin `projectId` ni regla `PROJECT` que lo cubra. |
| **400** `La regla «X» apunta al centro de costo «CC-Y» de «Dimensión 1», que ya no está activo; corríjala en Configuración de Dimensiones → Automatización.` (o `… al proyecto «PRY-Y»…`) | La regla ganadora apunta a un centro de costo o proyecto inactivo/inexistente. Reactive el maestro o corrija la regla. |
| La venta no toma la dimensión esperada | Revise en **Automatización → Simulador** las condiciones (canal, terminal, grupo), la vigencia y la prioridad; recuerde que el canal en el simulador no se inventa y que lo existente no se pisa. |

**Límites.** El POS **no muestra campos de proyecto/dimensiones** al cajero y no hace falta
habilitarlos: la automatización es de parametrización. No se automatizan pedidos, cotizaciones ni
la venta en espera (son borradores); la cobertura de otros documentos queda para v1.1. Ver
[plan §7](../plans/plan-dimensiones-automaticas.md#7-límites-declarados-v1).

**Para seguir:** [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md);
[cap. 04 §5.1](04-maestros.md#51-dimensiones-y-centros-de-costo);
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) (principios y §3);
[`guia-offline-pos.md`](../guides/guia-offline-pos.md) §12; [`guia-delivery-pos.md`](../guides/guia-delivery-pos.md) §24.

---

## 6. Pedidos

La pestaña **Pedidos** del POS permite facturar pedidos de venta existentes sin salir del
mostrador. Sigue mostrando **todos** los pedidos (de Ventas y del POS) y **«Cargar pedido»**;
los pedidos y las cotizaciones **creados desde el POS** se gestionan en **«Pedidos y
cotizaciones»** (§5.11).

> **Una venta en espera no es un pedido.** La **venta en espera** (§5.10) es un **carrito
> guardado** de la terminal: no es un documento, no tiene numeración y no aparece en **Ventas →
> Documentos**. Un **pedido** sí es un documento de venta; cargarlo y facturarlo es la operación de
> esta sección. La venta en espera no se factura desde «Pedidos»: se retoma desde **«En espera
> (N)»** (§5.10). Un **pedido o una cotización creados desde el POS** sí son documentos: se listan,
> imprimen y convierten en **«Pedidos y cotizaciones»** (§5.11) y aparecen en **Ventas →
> Documentos**; desde esta pestaña también se puede **cargar** cualquier pedido.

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
- **Crear desde el POS (Incremento 2.2):** el POS **sí** crea pedidos y cotizaciones (modos
  **«Pedido»** / **«Cotización»**), que se listan, convierten e imprimen en **«Pedidos y
  cotizaciones»** (§5.11). **Cargar un pedido** desde esta pestaña y **«Convertir a venta»** desde
  la lista comparten el mismo camino (cantidades pendientes, bloqueo de pedido ya facturado,
  enlace `orderId`): la factura nace por el camino único `POST /pos` y mueve stock y asiento una
  sola vez.

---

## 7. Facturas y reservas: ver, imprimir, repetir, anular y NC

En la pestaña **Facturas** del POS puede consultar los documentos recientes, las **Facturas** (FVE)
y las **Reservas** (FRV), filtrar por cliente y buscar por código o cliente.

Las facturas y reservas **activas** muestran las acciones **Ver/Imprimir**, **Repetir venta**,
**Devolver / Acreditar** y **Anular** (icono con descripción «Anular factura (requiere
supervisor)»). Una factura **anulada** solo muestra **Ver/Imprimir**.

> **Facturas con saldo pendiente (venta a crédito).** Una factura del POS con una parte a
> **crédito (fiado)** es una factura **activa**: aparece **Abierta (`OPEN`)** en **Ventas →
> Documentos**, con **Pagado** menor que el total y **saldo pendiente** en CxC. Las acciones de la
> pestaña **Facturas** siguen las reglas de este capítulo; el saldo **no se cobra desde el POS**
> en este incremento: se cobra en **Tesorería → Pagos Recibidos** (§5.6). El crédito no es un
> cobro y no cambia el IVA ni el arqueo.

### 7.1 Ver / Imprimir

- Haga clic en la factura/reserva (o en **Ver/Imprimir**): el POS pide `POST /pos/print-jobs`
  (`kind: 'ticket'`) con el **formato del terminal** (**Rollo**, **Carta** o **Media carta**; si
  no define formato, **rollo**). Con **transporte `AGENT`** y rollo, la factura sale por la
  **impresora térmica** (**«Ticket enviado a la impresora»**); con **`BROWSER`** o formato
  carta/media carta se abre el **PDF** en una pestaña. Si el backend rechaza el ticket (por
  ejemplo, un documento que no nació en el POS de esa terminal) o el agente falla, el POS **no
  bloquea**: abre el **PDF del documento** y avisa con **«No se pudo imprimir en la impresora: se
  abrió el PDF para imprimir.»**; si tampoco se puede generar el PDF, **«No se pudo generar el
  PDF del documento»**. **No** carga el carrito ni modifica la venta en curso (§5.13).
- El PDF es el mismo documento que verá en **Ventas → Documentos**; el formato **carta** está
  disponible desde el detalle de la factura. La **cotización** y el **pedido** del POS se
  imprimen por navegador (`GET /pos/sales-docs/:type/:id/pdf?format=...`, §5.13).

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
    devuelva hoy al cliente no entra solo en el esperado de la sesión abierta: avise al
    supervisor y regístrelo en la observación del cierre. (Esto es distinto de **Devolver abono**:
    ese reembolso sí se registra como movimiento `REFUND` en la caja abierta, §8.4.)
  - La anulación revierte el asiento y, si la factura movió stock, el stock; **no se puede
    deshacer**.
  - Si la factura llevó **propina** (2.3), la anulación revierte el asiento **completo** —las
    líneas de propina incluidas— y los cobros aplicados; la factura queda **CANCELADA** y deja de
    contar en el arqueo, así que la **propina en efectivo** ya no suma en el esperado ni en el
    reporte (§5.12, §8.4).
  - Si la factura tenía **lealtad** (2.5), la anulación revierte **todos** los puntos ganados,
    **restaura todos** los canjeados y deja el **cupón reutilizable**; el asiento y el stock/COGS
    (líneas de regalo incluidas) los revierte el motor existente y la reversión de lealtad queda en
    `AuditLog` **`POS_LOYALTY_REVERSAL`** (no genera asiento; el saldo puede quedar negativo si el
    cliente ya gastó los puntos; §5.14).
  - El documento pasa a **CANCELADA**, con el usuario que la autorizó y el motivo.
- Si la factura ya estaba anulada o no cumple las reglas, el POS muestra el mensaje del servidor y
  no la anula.

### 7.4 Post-venta: acreditar parcialmente (Nota de Crédito)

La acción **Devolver / Acreditar** de la pestaña **Facturas** (o **Reserva**) emite una **Nota de
Crédito (NC) parcial** por las líneas y cantidades que se elijan. La NC **no es una anulación**:
corrige importes (CxC, ingreso, IVA) y puede dejar **saldo a favor**; la anulación (§7.3) deja la
factura sin efecto. La regla de plazo es **la misma del ERP**, no una regla nueva del POS.

Esta acción también cubre el **reingreso selectivo al stock** (casilla **«Reingresar al stock»**
por línea en una **FVE directa**) y, cuando la NC genera **saldo a favor**, ofrece **«Iniciar
cambio (nueva venta)»** en el resultado (**cambio asistido**). La **devolución física de una
FRV** no se crea aquí: se registra en **Ventas → Devoluciones**; el POS no crea esa devolución
(límite declarado).

> **Lealtad en la NC (2.5).** La **NC total** revierte **todos** los puntos ganados, restaura los
> canjeados y libera el **cupón**; la **NC parcial** revierte/restaura solo la **parte
> proporcional** (`ratio = Σ NC no anuladas / total de la factura`; `floor(puntos × ratio)`) y el
> cupón **no** se libera hasta `ratio = 1`. El stock/COGS de las líneas de regalo lo revierte el
> motor de NC según las líneas acreditadas y queda `AuditLog` **`POS_LOYALTY_REVERSAL`**; la
> reversión de lealtad no genera asiento y el saldo puede quedar negativo. Detalle en §5.14.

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
   - En una **FVE directa**, el aviso de stock dice: «La Nota de Crédito devuelve al inventario
     las líneas inventariables marcadas con “Reingresar al stock”; si lo desmarcás, la mercadería
     no vuelve al stock (se acredita igual). Los servicios no mueven stock.». En una **FRV** dice:
     «Esta es una factura con entrega pendiente (FRV): la Nota de Crédito acredita lo financiero y
     no mueve inventario; la devolución física se gestiona aparte.».
3. Si corresponde NC, elija las **líneas y cantidades** en la tabla:

   | Columna | Qué significa |
   |---|---|
   | Artículo / línea | La línea vendida (descripción, código). |
   | **Vendido** | Cantidad facturada en la línea. |
   | **Acreditado** | Lo ya acreditado por notas de crédito activas de esa línea. |
   | **Disponible** | **Vendido − Acreditado**: el techo que se puede acreditar ahora. |
   | **Cantidad a acreditar** | Lo que se va a acreditar en esta NC; puede ser **parcial**. |
   | **Importe estimado** | Estimado proporcional de la línea (`importe de la línea / cantidad × cantidad a acreditar`). |
   | **Reingresar al stock** | En una **FVE directa**, casilla por **línea inventariable**, **marcada por defecto**: si queda marcada, la NC devuelve al inventario la cantidad acreditada; si se desmarca, la NC **acredita igual** (importe, IVA, deuda y saldo a favor) pero **no devuelve stock** de esa línea. En **servicios/no inventariables** y en **FRV** la columna dice **«No aplica»**. |

   - **Seleccionar todo** marca todas las líneas con disponible y lleva la cantidad al máximo;
     **Limpiar** pone todas las cantidades en cero. También puede marcar una línea y escribir una
     cantidad **parcial** (por ejemplo 1 de 3). **Seleccionar todo** y **Limpiar** solo tocan las
     cantidades: **conservan** la marca de **«Reingresar al stock»** de cada línea.
   - Para acreditar **toda la factura**, use **Seleccionar todo** (si no había acreditaciones
     previas, cubre todas las líneas y cantidades vendidas).
   - No se puede pedir más que el **Disponible** de cada línea; las líneas sin disponible (ya
     acreditadas por completo) no se seleccionan.
   - El **importe final lo calcula el backend** con el motor de NC (por línea, con su impuesto y
     descuento). La pantalla muestra un **estimado** que puede diferir en céntimos del importe
     final; verifique el **total acreditado** en el resultado.
   - **Stock selectivo:** en una **FVE directa**, cada línea **inventariable** trae la casilla
     **«Reingresar al stock»** (marcada por defecto). **Desmárquela** cuando la mercadería **no
     vuelva al inventario** (por ejemplo, producto dañado o perecedero): la línea se **acredita
     igual** (importe, IVA, deuda y saldo a favor) pero **no hay movimiento de kardex** ni vuelve
     stock. Si queda **marcada**, la NC devuelve al inventario la **cantidad acreditada**, como
     hasta ahora. En las líneas inventariables de FVE la casilla viaja en la solicitud como
     `restock` por línea; en FRV y servicios se omite.
   - En **servicios y artículos no inventariables** la columna muestra **«No aplica»**: no mueven
     stock y no hay nada que marcar. En una **FRV** (entrega pendiente) la NC **no mueve stock en
     ningún caso**; la columna dice **«No aplica»**.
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
   **Total acreditado**. Si la NC generó **saldo a favor**, verá el **Saldo a favor generado**
   con su código e importe, el aviso de que se puede devolver con **Devolver abono** o aplicar en
   la próxima venta como **Abono del cliente**, y el botón **«Iniciar cambio (nueva venta)»**
   (**cambio asistido**, más abajo). Si **no** hubo saldo a favor (factura **impaga** o NC que
   solo cubrió la deuda pendiente), el resultado indica «La Nota de Crédito redujo la deuda de la
   factura; no generó saldo a favor.» y **no** ofrece el botón de cambio. Use **Imprimir NC**
   para abrir el **PDF de la NC en formato rollo** (el formato carta de la NC está en **Ventas →
   Notas de Crédito**), o **Cerrar**. La lista de facturas y los **abonos del cliente** se
   refrescan.

**Qué pasa con el stock**

| Documento | Stock al acreditar |
|---|---|
| **Factura directa (FVE)** | La NC **devuelve al inventario** las líneas **inventariables** que tengan marcada la casilla **«Reingresar al stock»** (movimiento al costo; kardex) por la **cantidad acreditada**. Si la casilla se **desmarca**, la NC **acredita igual** (importe, IVA, deuda y saldo a favor) pero **no mueve stock ni kardex** de esa línea. El modal avisa: «La Nota de Crédito devuelve al inventario las líneas inventariables marcadas con “Reingresar al stock”; si lo desmarcás, la mercadería no vuelve al stock (se acredita igual). Los servicios no mueven stock.» |
| **Factura con entrega pendiente (FRV)** | La NC **no mueve stock** en ningún caso: la mercadería salió por la **entrega**, no por la factura; la columna **«Reingresar al stock»** dice **«No aplica»**. El modal avisa: «Esta es una factura con entrega pendiente (FRV): la Nota de Crédito acredita lo financiero y no mueve inventario; la devolución física se gestiona aparte.». La devolución física de la FRV se registra en **Ventas → Devoluciones** (ancla la **entrega**); **no** se crea desde el POS. |
| **Servicios y artículos no inventariables** | **No mueven stock** en ningún caso; **«Reingresar al stock»** dice **«No aplica»** y no hay casilla que marcar. |

El **reingreso selectivo** aplica solo a la **FVE directa**: la casilla **«Reingresar al stock»**
existe por cada línea **inventariable** y viene **marcada por defecto**; se desmarca cuando la
mercadería **no vuelve al inventario** (por ejemplo, producto dañado o perecedero), y la NC
**acredita igual** sin movimiento de kardex. En **servicios/no inventariables** y en **FRV** no
hay casilla: dice **«No aplica»** y no se mueve stock. La **devolución física de una FRV** no se
crea desde el POS: se registra en **Ventas → Devoluciones** (límite declarado).

**Asientos e IVA**

- La NC parcial **reutiliza el motor y el asiento de la Nota de Crédito de Venta**: mismo
  tratamiento de IVA (IVA — Débito Fiscal), CxC e ingreso. **No hay un asiento propio del POS**.
- La NC —parcial o total, del POS o de Ventas— **no revierte la propina** (2.3): acredita
  importes, IVA y CxC de la venta, pero la propina sigue en la factura, en el arqueo y en el
  reporte. Solo la **anulación** de la factura (§7.3) revierte la propina. Regla: la propina
  corresponde al servicio ya prestado (§5.12).
- Lo acreditado revierte el ingreso, el IVA y la CxC cubierta; la parte de una factura **ya
  cobrada** va a **Anticipo Clientes** (saldo a favor). El asiento completo está en
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §2.
- La NC **no entra a los libros de compras**; entra al libro de ventas/IVA como cualquier NC. El
  efecto se ve en **Ventas → Notas de Crédito** y en los reportes.

**Saldo a favor: reembolsarlo o aplicarlo**

- Si la factura estaba **impaga** (sin cobros), la NC **solo reduce la deuda** (CxC).
- Si la NC **supera la deuda pendiente** (factura cobrada total o parcialmente), la parte que
  excede esa deuda queda como **saldo a favor** del cliente: el motor crea un **abono**
  (`IncomingPayment`, método **Nota de crédito** / `CREDIT_NOTE`, `isAdvance`) por la parte
  reembolsable. Ese abono se ve en **Tesorería → Pagos Recibidos**, en los abonos del cliente y
  en el selector **Abono del cliente** del POS.
- **Reembolsarlo:** con el cliente seleccionado en el POS, pulse **Devolver abono** (§5.5) y elija
  importe y destino: **Caja (efectivo)** exige **caja abierta** y registra en la sesión el
  movimiento **Reembolso de abono** (`REFUND`), que **baja el esperado**; **Transferencia
  (banco)** no crea movimiento ni afecta el arqueo. Si no hay caja abierta, el POS no permite
  devolver efectivo (sí transferencia). El `REFUND` **no se anula desde caja** (§4.7) y **no
  genera un segundo asiento**: enlaza el asiento del reembolso del abono (§4.8). También puede
  devolverlo desde **Tesorería → Pagos Recibidos → ⋯ → Devolver abono** (cap. 10 §2.4): desde
  esa pantalla, sin sesión POS, no se crea movimiento de caja.
- **Aplicarlo:** en la próxima venta, agregue el medio **Abono del cliente** y elija el abono;
  consume el saldo sin crear un cobro nuevo.
- En el resultado de la NC el saldo a favor se muestra como **«Saldo a favor generado: <código>
  por Bs <importe>»**, con la indicación de que se puede devolver con **Devolver abono** o
  aplicar en la próxima venta como **Abono del cliente**.

**Cambio asistido: acreditar y vender de nuevo**

Cuando el cliente **cambia** mercadería, el POS no tiene una pantalla que calcule la diferencia
ni emite una venta automática: hace un **cambio asistido** con **dos documentos** —la **Nota de
Crédito** de lo devuelto y una **venta nueva** de lo reemplazado—.

1. **Acredite lo devuelto** con **Devolver / Acreditar** (NC parcial o total, con el stock
   selectivo que corresponda), como se describe arriba. Si la factura está **dentro del plazo de
   anulación**, la vía no es la NC: **anule** (§7.3) y haga después una venta nueva normal.
2. En el resultado de la NC, si se generó **saldo a favor**, pulse **«Iniciar cambio (nueva
   venta)»**. El modal se cierra, queda seleccionado el **cliente de la factura** (se recargan
   sus abonos), el POS pasa a la pestaña **Productos** con el buscador enfocado y listo para
   agregar los artículos de reemplazo. Si el carrito ya tenía líneas, el POS pide confirmación
   («¿Vaciar el carrito para iniciar el cambio?», botones «Sí, vaciar e iniciar cambio» /
   «Cancelar»); si cancela, no cambia nada.
3. Agregue los **artículos de reemplazo** al carrito (el POS fija **Factura directa**).
4. Pulse **Cobrar**. En **Métodos de Pago** agregue **Abono del cliente** y elija el abono
   (aplica el saldo a favor). Si la venta nueva cuesta **más**, cobre la **diferencia** con
   efectivo, tarjeta o transferencia; si cuesta **menos** y sobra saldo, reembolse el excedente
   con **Devolver abono** (en efectivo exige caja abierta; transferencia si no).
5. Complete la venta. El POS muestra: «Cambio: agregá los artículos de reemplazo y cobrá con
   Abono del cliente; la diferencia se cobra o se devuelve con los medios del POS.».

- **Sin saldo a favor** (factura impaga o NC que solo cubrió la deuda pendiente): el resultado
  dice «La Nota de Crédito redujo la deuda de la factura; no generó saldo a favor.» y **no**
  ofrece **«Iniciar cambio (nueva venta)»**. El cambio se hace como una **venta nueva** normal,
  sin abono previo.
- **No hay neteo automático ni venta automática**: el cajero elige los reemplazos, cobra y, si
  sobra saldo, lo devuelve. Es un **límite declarado** del cambio asistido.
- La **devolución física** de la mercadería de una **FRV** sigue su circuito en **Ventas →
  Devoluciones**; el POS no la crea.

### 7.5 Límites de esta versión

- **Devolución física de una FRV:** no se crea desde el POS; se registra en **Ventas →
  Devoluciones** (ancla la **entrega**). En una **FRV** la NC parcial **no mueve stock** y la
  columna **«Reingresar al stock»** dice **«No aplica»**.
- **Reembolso en tarjeta:** no está implementado. **Devolver abono** admite **Caja (efectivo)**
  o **Transferencia (banco)**; en efectivo exige **caja abierta** (sin ella, solo transferencia).
- **Cambio:** es **asistido** (NC + venta nueva cobrada con **Abono del cliente** y la diferencia
  por los medios del POS). **No** hay pantalla combinada que calcule la diferencia antes de
  vender ni venta automática. Si la factura estaba impaga no hay saldo a favor: la NC redujo la
  deuda y el cambio se hace como venta nueva normal.
- **Transferencia:** el reembolso por transferencia **no crea movimiento de caja** ni afecta el
  arqueo de la sesión POS.
- **No se anula un `REFUND` desde caja** (§4.7): el saldo a favor ya se devolvió al cliente. La
  fila no muestra **Anular movimiento** y la API rechaza la anulación.
- **Servicios:** las devoluciones, acreditaciones y cambios de **servicios o artículos no
  inventariables** **no mueven stock**; la columna **«Reingresar al stock»** dice **«No aplica»**.
- **No se anula una NC desde el POS**: la anulación de notas de crédito se hace en **Ventas →
  Notas de Crédito**, con sus reglas.
- **Efectivo devuelto por una anulación:** la anulación revierte el cobro y el asiento, pero no
  registra la salida de efectivo del cajón; si la venta se cobró en una sesión ya cerrada, esa
  devolución no entra sola en el esperado de la sesión abierta (§7.3).
- **Propina:** no se revierte con la **NC** (parcial o total); solo la **anulación** de la
  factura revierte el asiento completo y saca la propina del arqueo y del reporte (§5.12). No hay
  reembolso de propina por una vía propia.
- **Lealtad:** la **anulación** y la **NC** revierten la lealtad en sus movimientos (la **NC
  total** y la anulación, todo y liberan el cupón; la **NC parcial**, de forma proporcional y sin
  liberar el cupón hasta `ratio = 1`); no hay asiento ni movimiento de caja por la reversión y el
  saldo puede quedar negativo si el cliente ya gastó los puntos. Un cupón con canjes **no se
  elimina** (se desactiva). Detalle en §5.14.
- **Delivery (2.6):** el reparto **no** es un documento de Ventas ni genera `SalesOrder`/
  `DeliveryOrder`: vive en el POS y su factura es la venta POS normal. Un reparto = una factura
  (sin entregas parciales ni reintentos); `NOT_DELIVERED` y `CANCELLED` son terminales y no se
  reabren; el prepago se anula con la **anulación de factura** del POS (con supervisor y dentro del
  plazo), no con NC; el COD no reserva stock; no hay `corte X/Z` de delivery ni cuentas ni
  `EntryType` nuevos. Con **2.6-b** (opcional, apagado por defecto): **propina real** cobrada en
  efectivo directo al repartidor al entregar (fuera de total, pagos, factura, asiento y arqueo);
  **reserva de stock** en COD (`reserveStockOnCod`, disponible que se consume al facturar o se
  libera al anular/no entregar); **tarifa por distancia** (recargo sobre la zona, envío gratis ⇒
  0); y **canal externo / apps** con comisión informativa (registro manual, sin integración
  automática). Detalle en §5.15 y §5.19.
- **Cobro en moneda extranjera (2.7):** en el flujo de 2.7 la **factura, los totales, el IVA/IT,
  la CxC y la contabilidad siguen en moneda local**; el **crédito y el abono** solo se aceptan en
  moneda local; el **delivery** y la **propina** se cobran en moneda local; **no hay reembolso en
  divisa** (el efectivo extranjero permanece en caja y el reembolso se paga en Bs); **no hay
  cambio de tasa por compra/venta** ni conversión de precios/listas; **no hay revaluación de caja**
  (la valorización al arqueo es informativa) ni **asiento automático por diferencia de caja**; no
  hay cuentas ni `EntryType` nuevos. El **QR** sigue con referencia (sin integración bancaria;
  puede cobrarse en divisa como no-efectivo) y **no hay QR dinámico** (2.8). Detalle en §5.16.
- **Facturación en moneda extranjera (2.7-b):** la factura, el IVA, la CxC, la NC y el reembolso
  son en la **divisa** de la factura; los pagos, solo en esa divisa (efectivo con vuelto en USD);
  el crédito en divisa es opcional (`foreignInvoiceCredit`) y el **cupo se evalúa en Bs**; solo
  **venta en línea con artículos simples** (sin lealtad, propina, delivery, precio/descuento
  manual, reserva, kit, lote/serie ni UDF); no hay listas de precios en divisa (precio local
  convertido); la CxC en moneda extranjera se **revalúa** con el módulo existente de Tesorería (no
  automática ni de caja); la contingencia offline (2.9) **no factura en divisa**. Detalle en
  §5.18.
- **Contingencia offline (2.9):** un POS ya cargado puede venderse sin red con el **catálogo
  cacheado** y la **cola local**; el **comprobante de contingencia** `CONT-…` **no es factura** y
  la factura nace al sincronizar. **Sin PWA/service worker** (recargar sin red deja el POS sin
  cargar); **un solo pago** (efectivo, tarjeta o transferencia), **moneda local**, **cliente de
  contingencia**, sin lealtad, crédito, QR, propina, delivery, descuentos ni precio manual; el
  **stock** y la **caja** se concilian al sincronizar (no hay reserva offline ni stock negativo).
  **No hay asientos offline**; los conflictos se resuelven por venta (reintentar, aceptar el
  snapshot con supervisor, reasignar la caja con supervisor o descartar con supervisor). Detalle
  en §5.17.
- **No hay campo de observaciones** en el modal: el detalle va en el motivo **«Otro»** (el
  contrato no envía `notes`).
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
| **Ventas totales** | Ventas no anuladas del turno, en vivo (sin la consolidada de ventas menores y **sin propina**: la propina se publica aparte en **Propinas**). | Las mismas, congeladas al cierre. |
| **Propinas** | `tipsTotal` (Σ `tipAmount` de las facturas activas del turno) y `cashTips` (Σ de la propina en **efectivo**); el PDF los muestra como **Propinas:** y **Propinas en efectivo:**. | Los mismos, congelados al cierre. |
| **Efectivo esperado** | En vivo con la fórmula de §8.4 (apertura + efectivo de ventas + **propina en efectivo** + ingresos − egresos − retiros − entregas − reembolsos; solo movimientos posteados). | El persistido al cierre, con la misma fórmula. |
| **Contado** | **«—»** (no hay conteo). | El saldo final que declaró al cerrar. |
| **Diferencia** | **«—»**. | `contado − esperado`. |
| **Desglose por método** | Los métodos con cobro propio de las ventas activas: efectivo, tarjeta, transferencia y **QR**, **más la propina en el método que corresponde** (el importe del método = cobros + propinas). El PDF agrega la columna **Propinas** (en rollo, **Prop.**). El **abono del cliente** no crea un cobro nuevo y **el crédito (fiado) no es un cobro**: ninguno aparece como método. | El mismo desglose, congelado. |
| **Movimientos de caja** | Los **posteados** de la sesión (Ingreso, Egreso, Retiro, Entrega de turno y **Reembolso de abono**), con su total por tipo y su **neto**; los anulados no suman. | Los mismos, congelados; los anulados no suman. |
| **Reimpresión** | Repetible mientras la sesión siga abierta; **sin sello** y sin tocar el contador del Z. | La **1.ª impresión** no lleva sello; desde la **2.ª** lleva **«REIMPRESIÓN N° … — fecha/hora — usuario»** (§8.5). |
| **Botón** | **Corte X** (cabecera del POS o fila de la sesión abierta en Sesiones POS). | **Imprimir cierre (Z)** o **Reimprimir cierre (Z)** en el detalle de la sesión cerrada (§8.5). |

> **En el listado de Sesiones POS**, una sesión **abierta** muestra **«—»** en **Esperado** y
> **Diferencia** (la lista publica el arqueo persistido y la sesión aún no está cerrada); una
> sesión **cerrada** muestra los importes y el contador de impresiones del Z. El esperado **en
> vivo** de una abierta se ve en el **Corte X**, en el modal de cierre y en el detalle (si está
> abierto), salvo con **arqueo ciego** para un cajero (§9).

> **Formato e impresión del Corte X y del Cierre Z (Incremento 2.4).** Salen en el **formato de
> impresión del terminal** (**Rollo**, **Carta** o **Media carta**); si el terminal no tiene
> formato configurado, **rollo**. `GET /pos-sessions/:id/report/pdf` y
> `POST /pos/print-jobs` usan el formato del terminal cuando la petición no les pasa uno
> (`CARTA` → carta; `MEDIA_CARTA` → media-carta; `ROLLO` o sin formato → rollo); si la petición
> pasa `format=rollo|carta|media-carta`, se respeta (otro valor → **400**). El POS le pasa el
> formato del terminal. Con **transporte `AGENT`** y formato **rollo**, el X/Z se imprimen por el
> **agente local** (**«Corte X enviado a la impresora»** / **«Cierre Z enviado a la impresora»**);
> con **carta** o **media carta** salen siempre por **PDF**; si el agente falla, se abre el **PDF
> equivalente** y se avisa **«No se pudo imprimir en la impresora: se abrió el PDF para
> imprimir.»** (fallback; la caja **no** se bloquea). El formato y el transporte **no** cambian
> importes, arqueo ni fórmulas: es solo la presentación. El **ticket de venta** sigue la misma
> regla (§5.9, §5.13).

### 8.2 Cómo obtener un Corte X

1. Con la caja abierta, pulse **Corte X** en la cabecera del POS o en la fila de la sesión
   abierta en **Sesiones POS**; también está en el detalle de la sesión abierta (que se abre
   haciendo clic en su fila).
2. El corte se imprime en el **formato del terminal** (**Rollo**, **Carta** o **Media carta**;
   sin formato configurado, **rollo**): con **agente local** y rollo va a la impresora térmica
   (**«Corte X enviado a la impresora»**); si no, se abre el **PDF**; si el agente falla, se abre
   el PDF con el aviso de fallback. El corte **no** cierra la caja ni bloquea el turno. Si no se
   puede generar, **«No se pudo generar el Corte X»**.
3. El PDF muestra las ventas del turno, el efectivo esperado, los **movimientos de caja** (con
   totales por tipo —ingresos, egresos, retiros, entregas y **reembolsos**— y su neto; la fila
   del movimiento sale como **«Reembolso de abono»** si lo hubo), el desglose por método y, en la
   parte de conteo, **«—»** en contado y diferencia. Si hubo **propina**, el PDF muestra
   **Propinas:** y **Propinas en efectivo:**, el desglose agrega la columna **Propinas** y el
   esperado ya la incluye cuando se cobró en efectivo (§5.12).
4. Se puede repetir las veces que haga falta; el X **no** lleva sello ni mueve el contador de
   impresiones del Z.
5. Con **arqueo ciego** activo y un usuario sin `pos:supervisor`, el X **oculta el esperado y el
   desglose** y muestra la nota «Arqueo ciego: el esperado se publica al cerrar»; **los
   movimientos de caja se siguen mostrando**, incluido el **Reembolso de abono**, y **Propinas**
   (total y en efectivo) se mantiene igual que **Ventas totales**. El supervisor ve el X
   completo (§9).

### 8.3 Cómo cerrar la caja (Cierre Z)

1. Entre a `Ventas → Punto de venta → Sesiones POS`.
2. Localice la sesión **abierta** de su terminal (o filtre por terminal). Puede abrir su detalle
   haciendo clic en la fila.
3. Pulse **Cerrar caja** en la fila de la sesión (o en la acción que la pantalla ofrezca para la
   sesión abierta).
4. En el modal **Cerrar caja**:
   - **con arqueo visible** (modo normal o usuario con `pos:supervisor`), verá las **ventas
     totales**, el **efectivo esperado** y una **vista previa de la diferencia** (**«Diferencia
     (contado − esperado)»**) con el saldo que está capturando; el **efectivo esperado** ya incluye
     la **propina en efectivo** y **ventas totales** no la incluye (§5.12);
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
   esperado**, **saldo final contado**, **diferencia**, **movimientos de caja** (incluido el
   **Reembolso de abono**), **facturas** y **desglose por método de pago**. Con arqueo ciego, el
   cierre publica contado, esperado y diferencia (política por defecto; §9.4).
   Si hubo **propina**, la API del detalle publica `tipsTotal` y `cashTips`; el esperado incluye la
   propina en efectivo y el **Monto** del desglose por método ya la incluye. El **PDF del Z**
   muestra **Propinas:** y **Propinas en efectivo:** y la columna **Propinas** en el desglose
   (§5.12, §8.4). La **pantalla** del detalle no tiene una fila «Propinas» aparte.
7. Pulse **Imprimir cierre (Z)** (o **Reimprimir cierre (Z)**) para imprimir el cierre en el
   **formato del terminal** (**Rollo**, **Carta** o **Media carta**; sin formato configurado,
   **rollo**): con **agente local** y rollo va a la impresora térmica (**«Cierre Z enviado a la
   impresora»**); si no, se abre el **PDF**; si el agente falla, se abre el PDF con el aviso de
   fallback. Si no se puede generar, **«No se pudo generar el cierre Z»**. El Z muestra el contado
   y la diferencia que en el X aparecían como «—», además de los movimientos y, si hubo propina,
   **Propinas:** y **Propinas en efectivo:**. La primera impresión no lleva sello; las
   siguientes, sí (§8.5).

**Reglas del cierre**

- Una sesión cerrada **no se reabre** ni se edita. Para un nuevo turno se abre una **nueva**
  sesión con su saldo inicial.
- **Doble cierre:** si intenta cerrar dos veces (o dos personas a la vez), solo la primera cierra;
  la segunda recibe «La sesión ya está cerrada» y **no** pisa el arqueo. Refresque la pantalla.
- El cierre de caja **no** anula ventas ni cobros: si detecta un error, use anulación/NC con
  supervisor según las reglas de §7, o anule el movimiento de caja con supervisor (§4.7). Un
  **Reembolso de abono** (`REFUND`) **no** se anula desde caja.
- **Con contingencia offline (2.9):** no se puede **cerrar caja con ventas de contingencia
  pendientes en este navegador** (el POS bloquea con «Hay N ventas de contingencia pendientes de
  sincronizar en esta terminal; sincronízalas antes de cerrar la caja.»); las ventas offline **no
  están en el esperado hasta que se sincronizan**. Si la sesión se cierra desde otra
  pantalla/terminal con ventas pendientes, estas quedan **`SESSION_CLOSED`** y se **reasignan**
  (a la caja abierta, con supervisor) o se **descartan** con supervisor. Tampoco se cambia de
  terminal con cola pendiente. Ver §5.17.
- Después de cerrar, los botones de la sesión cambian: ya no se cierra de nuevo ni se registran
  o anulan movimientos; se **ve el detalle** y se **imprime o reimprime el cierre (Z)**.

### 8.4 Cómo se calculan el esperado, la diferencia y el desglose

**Fórmulas (con movimientos de caja)**

- **Ventas totales** = suma de las ventas **no anuladas** de la sesión. No incluye la factura
  **consolidada de ventas menores** (es documental y no representa una venta nueva) ni las
  facturas **anuladas**. Es Σ `total` de las facturas, **sin propina**: la propina se publica
  aparte en `tipsTotal`/`cashTips`.
- **Efectivo esperado** = `saldo inicial + efectivo imputado a las ventas de la sesión +
  propina en efectivo + ingresos − egresos − retiros − entregas − reembolsos`. Solo cuentan los
  movimientos **posteados**; los **anulados** no suman.
  - El **efectivo imputado** es lo que el cliente pagó en efectivo y se aplicó a esas ventas; el
    **vuelto** no se suma (se registra en el cobro y el monto imputado es el que cubre la venta).
  - **No** incluye tarjeta, transferencia, **QR**, **abono del cliente** ni **crédito (fiado)**.
    Una venta cobrada con el abono del cliente deja el cajón intacto; una venta con parte a
    crédito solo suma al esperado la parte cobrada **en efectivo**.
  - **Sí** incluye los **movimientos de caja** posteados: ingresos suman; egresos, retiros,
    entregas y **reembolsos de abono** (`REFUND`) restan. Los anulados no suman.
  - **Sí** incluye la **devolución de abono en efectivo** hecha desde el POS con **caja abierta**:
    se registra como **Reembolso de abono** (`REFUND`) en la sesión y **resta** del esperado. Si
    el reembolso se hizo por **Transferencia**, no hay movimiento de caja ni efecto en el arqueo.
    Si se hizo desde **Tesorería → Pagos Recibidos** (sin sesión POS), tampoco hay movimiento.
- **Propinas:** el arqueo publica `tipsTotal` (Σ `tipAmount` de las facturas **activas** del
  turno) y `cashTips` (Σ de la propina con `tipPaymentMethod = CASH`). El **efectivo imputado**
  que entra al esperado es `Σ cobros CASH POSTED + cashTips`; la propina cobrada por **tarjeta**,
  **transferencia** o **QR** **no** entra al cajón. Una factura **anulada** o **consolidada de
  ventas menores** no aporta propina. **Ventas totales** sigue siendo Σ `total` **sin** propina.
- **Diferencia** = `contado − esperado`, redondeada a centavos. Si contó **más** que el esperado,
  la diferencia es **sobrante**; si contó **menos**, es **faltante**.
- **Desglose por método** = importes de los cobros aplicados a las ventas activas de la sesión,
  agrupados por método (efectivo, tarjeta, transferencia y **QR**), **más la propina en el método
  de su forma de pago**: el importe de cada método es `cobros + propinas` de ese método y la
  **Cantidad** suma las líneas de cobro más una por cada factura con propina en ese medio. El
  **abono del cliente** se aplica contra un anticipo existente y no crea un cobro nuevo; el
  **crédito (fiado)** no es un cobro (es saldo en CxC). Ninguno de los dos aparece como método del
  desglose (su importe sí está en las ventas totales). Los **movimientos de caja** se muestran
  **aparte**, con su total por tipo y su neto. El desglose **no** es el arqueo del cajón por sí
  solo: el cajón se cuadra contra el **efectivo esperado**; los demás métodos sirven para
  conciliar tarjeta, transferencia y **QR**.
- **Una sola fórmula:** el listado, el detalle, el Corte X, el Cierre Z y el cierre usan la misma
  fórmula; el servidor la recalcula al registrar y al cerrar.
- **Con cobro en moneda extranjera (2.7):** las fórmulas anteriores siguen siendo las del
  **esperado local (Bs)** y `PosSession.expectedBalance`/`difference` conservan ese significado.
  Cada divisa tiene su **esperado por moneda** (apertura + efectivo neto en esa divisa + neto de
  movimientos en esa divisa) que se publica en **`currencyBalances`** junto al **equivalente en Bs**
  informativo (`expectedTotalBase`, `totalDifferenceBase`), valorizado a la **tasa del día**; el
  efectivo en divisa con vuelto en Bs (`LOCAL`) **resta el vuelto en Bs** del esperado local y suma
  **todo lo recibido** en la divisa; el vuelto en la misma divisa (`PAYMENT`) deja **lo aplicado**.
  El efectivo de ventas **anteriores a 2.7** (sin `PosPayment`) se sigue contando por el
  **fallback legacy** de `IncomingPaymentLine` `CASH` de cobros `POSTED` de facturas activas; las
  nuevas por `PosPayment` (sin doble conteo). La **valorización no se contabiliza** y el cierre
  **no genera asiento por la diferencia**. Detalle en §5.16 y [cap. 10 §5.9](10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).
- **Con contingencia offline (2.9):** el **esperado del servidor solo sube al sincronizar**; una
  venta offline en la cola local **no** suma a ventas totales, esperado ni desglose. Al
  sincronizarse, la factura y su cobro entran a la **sesión destino** (la sesión abierta cacheada
  o la reasignada con supervisor): una venta en **efectivo** de total 100,00 (recibido 120,00,
  vuelto 20,00) suma **+100,00** al esperado y **Efectivo 100,00** al desglose; una de
  **tarjeta/transferencia** no toca el cajón y suma su importe al método. Un **descarte** no suma.
  Ver §5.17 y [cap. 10 §5.10](10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).

> **Nota de alcance.** El **Reembolso de abono** (`REFUND`) **no se anula desde caja** (§4.7): su
> importe sigue restando en el esperado. Si necesita devolver efectivo sin caja abierta, el POS no
> lo permite (puede usar transferencia). El reembolso por transferencia no afecta el arqueo.

**Ejemplo**

- Saldo inicial: Bs 100,00.
- Ventas del turno: Bs 200,00 cobrados Bs 150,00 en efectivo y Bs 50,00 con tarjeta.
- Propina del turno: **Bs 20,00 en efectivo** (ventas con propina; no cambia **Ventas totales**
  ni los cobros).
- Movimientos: **Ingreso** Bs 50,00; **Egreso** Bs 20,00; **Reembolso de abono** Bs 30,00
  (neto +Bs 0,00 = 50 − 20 − 30).
- **Ventas totales** = Bs 200,00.
- **Propinas** = Bs 20,00; **en efectivo** = Bs 20,00.
- **Efectivo esperado** = 100,00 + 150,00 + 20,00 (propina en efectivo) + 50,00 − 20,00 − 30,00 =
  **Bs 270,00** (no suma los Bs 50,00 de tarjeta).
- Si contó Bs 268,00: **diferencia** = 268,00 − 270,00 = **−Bs 2,00** (faltante).
- **Desglose de ventas**: efectivo Bs 150,00 + propina Bs 20,00 = **Bs 170,00**; tarjeta
  Bs 50,00.
- **Movimientos**: ingreso Bs 50,00; egreso Bs 20,00; reembolso de abono Bs 30,00; neto
  +Bs 0,00.

**Variante con QR y crédito.** Si en el turno se agregaran una venta de **Bs 100,00** cobrada con
**Bs 60,00 en efectivo** y **Bs 40,00 a crédito (fiado)**, y otra venta de **Bs 40,00** cobrada
**por QR**:

- **Ventas totales** pasarían de Bs 200,00 a **Bs 340,00** (el crédito es parte de la venta).
- El **efectivo esperado** sumaría **Bs 60,00 más** (solo el efectivo de la venta a crédito): el
  **QR** de Bs 40,00 y el **crédito** de Bs 40,00 **no** entran al cajón. Pasaría de Bs 270,00 a
  **Bs 330,00**.
- El **desglose por método** sumaría **QR Bs 40,00**; el **crédito no aparece** como método (no es
  un cobro).
- La factura con crédito queda **Abierta (`OPEN`)** con saldo de Bs 40,00 en CxC; el reporte de caja lo
  incluye en ventas totales y **no** en **Por método**.

### 8.5 Reimpresión del Cierre Z y sello

- **Formato:** el Corte X, el Cierre Z y la reimpresión de este se generan en el **formato
  de impresión del terminal** (**Rollo**, **Carta** o **Media carta**; sin formato configurado,
  **rollo**). Con **agente local** y rollo se imprimen por el agente; con **carta** o **media
  carta** salen por **PDF**; si el agente falla, se abre el PDF con el aviso de fallback. El
  formato y el transporte no alteran los importes ni el sello; la reimpresión conserva su sello
  (**REIMPRESIÓN N° … — fecha/hora — usuario**) y el contador de impresiones.
- **Corte X:** se puede volver a generar mientras la sesión siga abierta; **no** lleva sello ni
  mueve el contador de impresiones del Z.
- **Cierre Z:** se imprime desde el detalle de la sesión cerrada. La **primera impresión** usa el
  botón **Imprimir cierre (Z)** y **no** lleva sello; las siguientes usan **Reimprimir cierre
  (Z)** y llevan el **sello de reimpresión** en el PDF:
  **«REIMPRESIÓN N° 1 — dd/MM/yyyy HH:mm — usuario»** en la 2.ª impresión, **N° 2** en la 3.ª, y
  así sucesivamente. El sello lo dibuja el PDF del backend; la pantalla no lo simula.
  La **impresión ordenada** cuenta una vez en `reprintCount`; el **fallback** `forceBrowser: true`
  de esa misma impresión **no vuelve a contar** ni a auditar: reutiliza el contador y reproduce el
  sello ya incrementado.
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
| **Detalle de sesión abierta** | Oculta **Efectivo esperado**, **Diferencia** y **Desglose por método de pago**; mantiene **Ventas totales**, **Saldo final contado: —** y los **movimientos de caja** (incluido **Reembolso de abono**), con el aviso de arqueo ciego. | Ve todo el detalle. |
| **Listado de Sesiones POS** | Abiertas: **«—»** en Esperado y Diferencia (igual para todos); cerradas: valores persistidos. | Igual (los valores de una sesión cerrada se publican). |
| **Modal de cierre** | El bloque de arqueo muestra **solo «Efectivo contado»** y el aviso «Arqueo ciego: el esperado y la diferencia se publican al cerrar la caja»; oculta **Ventas totales**, **Efectivo esperado** y **Diferencia (contado − esperado)**. | Ve todo como antes. |
| **Corte X (PDF)** | Oculta esperado y desglose; nota «Arqueo ciego: el esperado se publica al cerrar»; **mantiene los movimientos de caja** (incluido **Reembolso de abono**) y **Propinas** (total y en efectivo), igual que **Ventas totales**. | X completo. |
| **Detalle de sesión cerrada / Cierre Z** | **Ve contado, esperado, diferencia, desglose y movimientos**: el Z publica el resultado. | Igual. |
| **Reporte de caja** | No tiene acceso (exige `pos:supervisor`; §10). | Ve el reporte. |

> **No es solo visual.** Con arqueo ciego, la sesión abierta consultada por un usuario sin
> `pos:supervisor` devuelve `expectedBalance: null` y `paymentBreakdown: []` (y `difference:
> null`); el PDF del Corte X no imprime el esperado ni el desglose. **Mantiene** `totalSales`,
> `tipsTotal`/`cashTips` y
> los movimientos (incluido el **Reembolso de abono**, que el cajero ve en el detalle y en el X
> como movimiento registrado, igual que en el incremento 1.1). El Z de una sesión cerrada y su
> detalle son completos.
>
> **Con cobro en moneda extranjera (2.7):** con arqueo ciego, en la sesión `OPEN` el cajero
> tampoco ve el esperado ni la diferencia **de las divisas** (`expectedBalance`, `expectedBase`,
> `difference` y `differenceBase` van `null` en `currencyBalances`; `expectedTotalBase` y
> `totalDifferenceBase` van `null`; `openingBalance` y `closingBalance: null` se mantienen); en el
> modal de cierre solo captura los **contados** (local y por divisa). El supervisor ve el arqueo
> completo (local y por moneda) y el PDF del Corte X no imprime esperados ni desglose de ninguna
> moneda; el Z los publica al cerrar. Ver §5.16.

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

> **Con contingencia offline (2.9):** con la caja en **arqueo ciego**, el cajero sigue sin ver el
> esperado ni la diferencia; las ventas sincronizadas ya están en el arqueo del servidor. Si la
> terminal tiene **ventas de contingencia pendientes en este navegador**, el cierre está
> **bloqueado** antes de abrir el modal: sincronice (y resuelva los conflictos) primero (§5.17).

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
  qué los anuló); el **Reembolso de abono** (`REFUND`) queda con su referencia y motivo, no se
  anula desde caja y se ve en el detalle y en el X aunque el arqueo esté ciego. Las ventas
  conservan su anulación/NC con supervisor.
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
| **Sucursal** | Una sucursal o **Todas las sucursales**. Filtra las sesiones por la **sucursal** a la que pertenecen (la del terminal de la sesión). |
| **Terminal** | Una terminal (incluidas las inactivas, si tienen sesiones en el rango) o **Todas las terminales**. |
| **Cajero** | Un usuario o **Todos los cajeros**; la lista se deriva de las sesiones del rango. |
| **Estado de sesión** | **Todas las sesiones**, **Abiertas** o **Cerradas**. Restringe el reporte a sesiones `OPEN` o `CLOSED`; con **Todas las sesiones** entran ambas. |
| **Producto** | Un artículo o **Todos los artículos**. Acota las ventas y los cobros a las facturas que **contienen ese artículo** (ver §10.3 y §10.5). |

Botones **Consultar**, **Exportar CSV** y **Exportar PDF**. Si no hay datos: «Sin datos para el
rango seleccionado». Junto al rango se muestra el **resumen de filtros aplicados**: «Del X al Y ·
Sucursal: … · Estado: … · Terminal: … · Cajero: … · Producto: …».

### 10.3 Qué muestra

- **Resumen:** en pantalla, **Ventas totales**, **Efectivo**, **Esperado**, **Contado**,
  **Diferencia** y **Movimientos netos**. La **API**, el **CSV** y el **PDF** agregan **Propinas**
  (`totals.tips`); el **Efectivo** y el **Esperado** ya incluyen la propina en efectivo.
- **Por cajero:** en pantalla, las columnas **Cajero**, **Sesiones**, **Ventas**, **Efectivo**,
  **Esperado**, **Contado**, **Diferencia** y **Mov. netos**. La **API**, el **CSV** y el **PDF**
  agregan `byCashier.tips` y la columna **Propinas**; el **Efectivo** y el **Esperado** del cajero
  ya la incluyen.
- **Por moneda (solo si hay divisas en el rango; 2.7):** la API agrega **`byCurrency`** (local +
  divisas con apertura/actividad/cierre) con **Apertura, Recibido, Vuelto, Reembolsos, Propinas,
  Movimientos, Esperado, Contado, Diferencia, Tasa y Equivalente Bs**; `expected` = apertura +
  recibido − vuelto − reembolsos + propinas (solo local) + movimientos; `counted`/`difference` solo
  de sesiones `CLOSED` (`null` si no hay ninguna en esa moneda). En pantalla se muestra como
  columna/bloque **«Por moneda»**; el **CSV/PDF** agrega el bloque **«POR MONEDA»** solo si hay
  divisas. Los totales en Bs (`Ventas totales`, `Efectivo`, `Esperado`, `Contado`, `Diferencia`,
  movimientos) siguen siendo los **locales**; los movimientos en divisa se informan por su
  **equivalente en Bs** (`movements[].amount` y `movementsNet` = `baseAmount`). Sin divisa, el
  reporte y su exportación son **idénticos** a 2.6. Detalle en §5.16.
- **Por método:** cantidad e importe de los cobros por método de pago presentes en el rango
  (Efectivo, Tarjeta, Transferencia, Cheque, **QR**, Nota de crédito, etc.), **más la propina en
  el método de su forma de pago** (el importe del método = cobros + propinas). En pantalla la
  tabla muestra **Método**, **Cantidad** y **Monto** (con la propina incluida); la **API**, el
  **CSV** y el **PDF** agregan `byMethod[].tips` y la columna **Propinas**. La **Cantidad** suma
  las líneas de cobro más **una por cada factura con propina** en ese medio. El **QR** del POS
  aparece como **QR**. El **crédito (fiado)** **no es un cobro** y **no aparece como método** (su
  importe sí está en las **ventas totales**); el **abono del cliente** tampoco crea un cobro nuevo.
- **Por producto:** código, artículo, cantidad y total vendidos.
- **Movimientos por tipo:** **Ingreso**, **Egreso**, **Retiro**, **Entrega de turno** y
  **Reembolso de abono**, con cantidad y monto; el neto coincide con **Movimientos netos**
  (`ingresos − egresos − retiros − entregas − reembolsos`). El reporte publica los **cinco
  tipos**; el **Reembolso de abono** (`REFUND`) es el que crea **Devolver abono** en efectivo
  con caja abierta. La pantalla muestra la ayuda «Ingresos, egresos, retiros, entregas de turno
  y reembolsos de abono registrados en el rango.».

**Cómo se compone el rango**

- **Ventas totales, efectivo, por método y por producto** se calculan sobre las **facturas
  activas** de las sesiones del rango: excluyen facturas **anuladas** y la **consolidada de
  ventas menores** (no hay doble conteo). **Ventas totales** y `salesTotal` **no** incluyen la
  propina; la propina se publica en **Propinas** (`totals.tips`, `byCashier.tips`) y en
  **Por método** (`byMethod[].tips`) en la **API**, el **CSV** y el **PDF**; en pantalla el
  **Efectivo**, el **Esperado** y el **Monto** por método ya la incluyen, sin fila/columna
  «Propinas» aparte.
- **Propinas:** `totals.tips` = Σ `tipAmount` de las facturas activas del alcance; `byCashier.tips`
  = lo mismo por cajero. **Efectivo** (`cashSales`) incluye la propina cobrada en **efectivo**
  (`cashTips`); la propina en tarjeta, transferencia o **QR** no toca el cajón. La propina
  **anulada** (factura `CANCELLED`) queda fuera, igual que la venta.
- **Movimientos:** solo los **posteados** (`POSTED`); los **anulados** no suman.
- **Reembolsos de abono:** los movimientos `REFUND` **restan** en el neto y en el esperado,
  igual que un egreso; los de una sesión cerrada se conservan y **no se anulan desde caja**.
- **Propinas en el esperado:** el esperado usa la misma fórmula del arqueo: apertura + efectivo
  imputado (**cobros `CASH` + propina en efectivo**) + movimientos netos. La propina en efectivo
  de una factura **activa** suma; la de una factura anulada, no.
- **Sesiones abiertas:** aportan su venta y su **esperado en vivo** (apertura + efectivo imputado
  + **propina en efectivo** + movimientos netos), pero **no** tienen contado ni diferencia. El **contado** y la
  **diferencia** totales suman **solo sesiones cerradas**; si un cajero no tiene ninguna sesión
  cerrada en el rango, su contado y diferencia no se informan (se muestran «—»).
- **Por método** agrupa los cobros de las ventas; el **abono del cliente** no crea un cobro nuevo
  y no aparece como método, igual que en el arqueo. El **crédito (fiado)** tampoco: la factura con
  saldo está en las ventas totales y en CxC, no en los cobros por método.
- **Propinas en pantalla:** la pantalla del reporte **no** agrega una fila/columna «Propinas»; el
  **Efectivo**, el **Esperado** y el **Monto** por método ya incluyen la propina que corresponde.
  El detalle aparte (`totals.tips`, `byCashier.tips`, `byMethod[].tips`) está en la **API**, el
  **CSV** y el **PDF**, y en el **PDF del Corte X/Cierre Z** de la sesión.

**Filtros y alcance (semántica)**

- **Sucursal (`branchId`):** incluye las sesiones cuyo **terminal** pertenece (hoy) a esa
  sucursal; restringe **todas** las secciones: sesiones, por cajero, por método, por producto,
  movimientos y totales.
- **Terminal (`terminalId`) y Cajero (`userId`):** restringen las sesiones por terminal/usuario,
  igual que antes; los filtros se combinan entre sí.
- **Estado de sesión (`status`):** `OPEN` o `CLOSED`; restringe todas las secciones. El
  **contado** y la **diferencia** siguen sumando **solo sesiones cerradas**; con **Abiertas** no
  hay contado ni diferencia (se muestran «—»).
- **Producto (`itemId`):** las **sesiones incluidas** son las que tienen al menos una **factura
  activa** (no anulada y no consolidada de venta menor) con una línea de ese artículo. Con el
  filtro:
  - **Ventas totales** = suma del total de las facturas activas que **contienen** el artículo.
  - **Efectivo** = líneas de cobro **CASH posteadas** de esas facturas **+ la propina en efectivo
    (`cashTips`) de esas facturas**; **Propinas** = Σ `tipAmount` de esas facturas.
  - **Por método** = cobros **POSTED** de esas facturas (todos los métodos de la factura, no solo
    del artículo), **más la propina en el método que corresponde**.
  - **Por producto** = **solo la fila del artículo pedido** (cantidad y total de sus líneas).
  - **Sesiones** = las que tienen al menos una venta del artículo.
  - **Movimientos** y **Movimientos netos** = movimientos **POSTED** de esas sesiones.
  - **Esperado, Contado y Diferencia** = de la **sesión completa** (el arqueo no se puede
    atribuir a un artículo): en `OPEN`, apertura + efectivo **total** de la sesión + **propina en
    efectivo total de la sesión** + movimientos; en `CLOSED`, lo persistido al cierre.
  Por eso, con **Producto** filtrado, el total de **Por producto** es la porción del artículo y
  **no** tiene por qué igualar **Ventas totales**; y el **Esperado** no tiene por qué igualar
  apertura + Efectivo + Movimientos netos. La nota del PDF/CSV lo aclara.
- **Ids inválidos o ajenos:** un `branchId`, `terminalId`, `userId` o `itemId` inexistente o de
  otro tenant **no** es error: las consultas llevan el tenant y el reporte sale **vacío** (como
  hasta ahora con terminal/cajero). Responde **400** solo un formato/fecha/rango inválido o un
  filtro con tipo/valor no permitido (por ejemplo `status` distinto de `OPEN|CLOSED`).

### 10.4 Exportación CSV y PDF

- **Exportar CSV:** descarga `reporte-caja-<desde>-<hasta>.csv` (UTF-8 con BOM, separador `;` y
  coma decimal para Excel en español), con secciones **RESUMEN**, **POR CAJERO**, **POR METODO**,
  **POR PRODUCTO** y **MOVIMIENTOS**, cada una con sus encabezados y filas. **RESUMEN** agrega la
  fila **Propinas** (y **Efectivo cobrado** incluye la propina en efectivo); **POR CAJERO** agrega
  la columna **Propinas** entre **Ventas** y **Efectivo** (`Cajero;Código usuario;Sesiones;Ventas;
  Propinas;Efectivo;Esperado;Contado;Diferencia;Movimientos netos`); **POR METODO** tiene las
  columnas **Método**, **Cantidad**, **Propinas** y **Monto** (Monto = cobros + propina).
- **Exportar PDF:** descarga `reporte-caja-<desde>-<hasta>.pdf` en formato **carta**, con título
  **REPORTE DE CAJA**, cabecera con el rango y los **filtros aplicados** (**Sucursal**,
  **Terminal**, **Cajero**, **Estado sesión** y **Artículo**; o «Todos»/«Todas»), totales
  generales (con **Propinas:** y **Efectivo cobrado:**) y las tablas **POR CAJERO** (columna
  **Propinas**), **POR MÉTODO** (columnas **Método**, **Cantidad**, **Propinas**, **Monto**),
  **POR PRODUCTO** y **MOVIMIENTOS**.
  Incluye la nota fija (alcance, filtros y exclusiones): «Rango por apertura de sesión (día del
  tenant); to inclusivo. Filtros: sucursal (terminal actual de la sesión), terminal, cajero,
  estado de sesión y artículo. Ventas y métodos: facturas activas (sin anuladas ni consolidadas
  de ventas menores); con artículo, solo las facturas que lo contienen y las sesiones con al
  menos una venta de ese artículo (la sección POR PRODUCTO queda con ese artículo). Propinas
  (Fase 2.3): se cobran aparte del total de la factura y se muestran en su método (Monto = cobros
  + propina); Efectivo incluye la propina en efectivo y «Propinas» es el total del alcance.
  Movimientos: solo POSTED. Sesiones CLOSED: esperado y diferencia persistidos al cierre;
  sesiones OPEN: esperado en vivo (apertura + efectivo total de la sesión, con la propina en
  efectivo, + movimientos). Esperado, contado y diferencia son siempre de la sesión completa, no
  de un artículo.»
- Ambas exportaciones respetan los **filtros vigentes** al pulsar el botón: el archivo (CSV/PDF)
  contiene exactamente lo mismo que muestra la pantalla para esos filtros (Sucursal, Terminal,
  Cajero, Estado de sesión y Producto), con los mismos totales y secciones.

### 10.5 Límites y alcance

- El rango es por **fecha de apertura** de la sesión (`openedAt`), no por cierre ni por fecha de
  la factura: una sesión abierta el día 30 y cerrada el 31 cuenta en el **30**; una sesión que
  cruza de mes cuenta en el mes de **apertura**.
- Excluye **facturas anuladas** y la **consolidada de ventas menores**; sin doble conteo. Cada
  factura y cada movimiento pertenecen a una sola sesión.
- Los **movimientos anulados** no suman; los **posteados** sí.
- Los **reembolsos de abono** (`REFUND`) restan en **Movimientos netos** y en el **esperado**;
  están incluidos en los **cinco tipos** del reporte y no se anulan desde caja.
- El reporte no es un estado de resultados ni reemplaza a los libros/IVA, al reporte de ventas ni
  al arqueo por sesión: los **movimientos de caja no son ventas** y no generan IVA.
- **Ventas de contingencia offline (2.9):** una venta en la cola local **no** aparece en el
  reporte (aún no es factura ni cobro); **al sincronizarse** entra como una venta POS normal en
  la **sesión destino** (efectivo al esperado y al método; tarjeta/transferencia al método). Un
  **descarte** no suma. El detalle de las ventas de contingencia (código `CONT-…`, factura,
  estado, autorizador) está en `/pos-offline` → **Ventas de contingencia** (`PosOfflineSale`), no
  en el Reporte de caja (§5.17).
- **Con filtro de Producto**, las ventas y cobros se acotan a las facturas que contienen ese
  artículo, pero el **esperado/contado/diferencia** y los **movimientos** son de la **sesión
  completa**; por eso **Por producto** no tiene por qué igualar **Ventas totales** (ver §10.3).
- **Sucursal:** el filtro usa la sucursal **actual** del terminal de la sesión; si un terminal se
  reasignó de sucursal, sus sesiones históricas cuentan en la sucursal actual.
- **Sin filtro dedicado por método de pago:** no hay un selector «Método» en el reporte; el
  desglose **Por método** ya muestra todos los métodos presentes (Efectivo, Tarjeta,
  Transferencia, QR, etc.). Para analizar un método, lea su fila en **Por método**.
- **Sin drill-down ni reimpresión desde el reporte:** el reporte no abre la sesión ni reimprime
  su Corte X/Cierre Z. Para el detalle de una sesión, su arqueo o la reimpresión del Z, vaya a
  **Sesiones POS** y abra la sesión (o use su detalle, §8).
- **Propina en el reporte:** la propina se publica **aparte** (`totals.tips`, `byCashier.tips`,
  `byMethod[].tips`) en la **API**, el **CSV** y el **PDF** y se incluye en **Por método** y en el
  **Efectivo** cuando es en efectivo; **no** se suma a **Ventas totales** (`salesTotal`) ni a
  **Por producto**. **En la pantalla del reporte no hay una fila/columna «Propinas» aparte**: el
  **Efectivo**, el **Esperado** y el **Monto** por método ya la incluyen. Con **Producto**
  filtrado, **Propinas** (API/CSV/PDF) es la de las facturas activas que contienen el artículo;
  **Efectivo** incluye las propinas en efectivo de esas facturas; **Esperado/Contado/Diferencia**
  siguen siendo de la sesión completa.
- El **reembolso por transferencia** no crea movimiento de caja ni afecta el arqueo; no aparece
  en **Movimientos por tipo**.
- El **crédito (fiado)** no es un cobro: las facturas con saldo están en **Ventas totales** y en
  CxC, pero **no** en **Por método** ni en **Efectivo/Esperado** del cajón. El **QR** sí aparece
  en **Por método** (es un cobro), pero **no** altera el **Esperado** (solo suma el efectivo).
- El reporte **no** desglosa el saldo pendiente de las facturas a crédito ni reemplaza al aging:
  para la cartera use **CxC / aging** (cap. 11).

### 10.6 Ejemplo de lectura y conteo

Rango **01/12/2026 – 07/12/2026**, terminal **Caja 1**, **Todos los cajeros**. El reporte muestra
(en pantalla; el **CSV/PDF** y la **API** agregan **Propinas** donde se indica):

- **Resumen:** Ventas totales **Bs 5.000,00**; Efectivo **Bs 3.200,00**; Esperado **Bs 3.575,00**;
  Contado **Bs 3.585,00**; Diferencia **+Bs 10,00**; Movimientos netos **−Bs 125,00**.
- **Por cajero (Ana):** ventas Bs 5.000,00; efectivo Bs 3.200,00; esperado **Bs 3.575,00**
  (saldo inicial Bs 500,00 + efectivo 3.200,00 + movimientos netos −125,00); contado
  Bs 3.585,00; diferencia **+Bs 10,00** (sobrante); movimientos netos **−Bs 125,00**.
- **Por método:** efectivo Bs 3.200,00; tarjeta Bs 1.300,00; transferencia Bs 500,00. La suma
  (Bs 5.000,00) coincide con **Ventas totales** si no hubo abono del cliente; si hubo abono, la
  suma de métodos es menor porque el abono no crea un cobro (su importe sí está en las ventas).
  Si hubiera ventas con **QR**, aparecería la fila **QR**; si hubiera ventas con **crédito
  (fiado)**, la suma de métodos sería menor que las ventas totales y el crédito **no** tendría
  fila (no es un cobro).
- **Movimientos por tipo:** ingreso Bs 300,00; egreso Bs 100,00; retiro Bs 250,00; entrega de
  turno Bs 0,00; reembolso de abono Bs 75,00. Neto = 300 − 100 − 250 − 0 − 75 = **−Bs 125,00**,
  que coincide con **Movimientos netos**.
- **Propinas (API/CSV/PDF):** si el rango incluyera una propina de **Bs 40,00 en efectivo**,
  **Propinas** = Bs 40,00, **Efectivo** pasaría a **Bs 3.240,00** y el **Esperado** a Bs 3.615,00
  (con la misma apertura y movimientos); **Ventas totales** seguiría en **Bs 5.000,00** y
  **Por método** sumaría la propina en **Efectivo**. Si esa propina se hubiera cobrado con
  **tarjeta**, **Efectivo** y **Esperado** no cambiarían y la propina se vería en la fila
  **Tarjeta**.
- **Por producto:** cada artículo con su cantidad y total; la suma de los totales de producto
  cuadra con las ventas del rango.

**Cómo verificarlo en tres pasos**

1. **Ventas:** la suma de **Por método** (más el abono, si lo hubo) debe cuadrar con **Ventas
   totales**; los productos deben sumar lo mismo. Si hubo **propina**, **Por método** incluye la
   propina en su método: réstela para volver a **Ventas totales** (la propina se ve aparte en
   **Propinas** del **CSV/PDF/API**).
2. **Caja:** `esperado = saldo inicial + efectivo de ventas + movimientos netos`. La
   **diferencia** = `contado − esperado`; compárela con el Z de cada sesión cerrada. Con propina,
   el **efectivo de ventas** incluye la **propina en efectivo** (`cashTips`).
3. **Movimientos:** el neto de **Movimientos por tipo** debe coincidir con **Movimientos netos**
   y con el efecto en el esperado. Si algo no cuadra, revise facturas anuladas, movimientos
   anulados, sesiones abiertas, reembolsos de abono (ya restan en el neto) y el rango por
   apertura.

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
  consolida; **no** consume la serie legal de facturación **ni la serie configurada en el
  terminal** (§2).
- El **consumidor final no accede a crédito (fiado)**: una venta al cliente genérico no puede
  llevar parte a crédito. El POS no ofrece **Crédito (fiado)** para ese cliente y el backend lo
  rechaza; el régimen de ventas menores (Art. 16) no se mezcla con saldo en CxC.
- La venta menor **sí registra** stock (si es directa), impuestos, pago y asiento: el régimen no
  exime de registrar la operación, solo de emitir una nota fiscal individual.
- Una venta menor **no admite propina**: el checkout deshabilita el bloque **Propina** con el
  motivo **«La propina no se admite en ventas menores.»** y el backend rechaza la solicitud con
  400; cobre la venta (sin propina) o use una factura normal (§5.12).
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
| **`CAJERO`** (nuevo en Fase 0; ampliado en 1.1, 1.3-a y 1.3-b; **sin cambios de permisos en 1.4, los habilitadores previos a Fase 2, el 2.1, el 2.2, el 2.3, el 2.4, el 2.5 ni el 2.6 de Fase 2**) | Operar el POS: vender, abrir/cerrar caja, consultar y cargar pedidos, ver/imprimir facturas y tickets (por agente local ESC/POS o PDF), Corte X/Cierre Z, abrir el cajón (automático en cada cobro o manual), ver sus sesiones; **devolver el abono del cliente** (`incoming-payments:create`; en efectivo con caja abierta crea el `REFUND`; por transferencia no afecta el arqueo); **registrar movimientos de caja** (Ingreso/Egreso directo; Retiro/Entrega de turno con autorización de supervisor) y **elegir la cuenta de contrapartida** (`accounts:view`), **no** la cuenta de Caja (la pone el mapeo `INCOMING_PAYMENT / CASH`); **cobrar con pago parcial** y **QR** (referencia obligatoria; sin integración bancaria); **vender a crédito (fiado)** consultando el **panel de cupo** (`partners:view`) y, con política `block` y exceso, pedir la **autorización de excepción** a un supervisor; **crear el cliente mínimo** con **«+ Nuevo cliente»** (`pos:create`; sin `partners:create` y sin editar el maestro); **capturar descuento manual de línea dentro del tope** (`posLineDiscountMaxPct`; el automático no cuenta) y, si lo supera, pedir la **autorización de excepción** a un supervisor; abrir **Devolver / Acreditar** (NC parcial, con o sin **«Reingresar al stock»**) y **Anular**, que requieren autorización de un supervisor; **aparcar, retomar y descartar sus ventas en espera** en la terminal actual (`pos:create`; listar/ver con `pos:view`; descartar no es anulación fiscal y no requiere `pos:cancel`); **guardar pedidos y cotizaciones** desde el mostrador (modos **«Pedido»** / **«Cotización»**, con caja abierta y cliente obligatorio) y **listarlos, imprimirlos y convertirlos** en **«Pedidos y cotizaciones»** (`pos:create` para guardar/convertir; `pos:view` para listar/imprimir; **sin permiso nuevo y sin ganar permisos de Ventas**: no recibe `sales-quotations:*` y las pantallas de Ventas conservan su matriz); **registrar y editar la propina del checkout** (`pos:create`; **sin permiso nuevo**, §5.12) antes de completar la venta; **aplicar cupón, canjear puntos y agregar regalos** en el cobro (`pos:create`; **sin permiso nuevo**, §5.14), pidiendo autorización de supervisor para el **regalo manual** cuando la configuración lo exige; ver la **configuración de lealtad** (`pos:view`). Opera con la **configuración del terminal** (almacén, serie, formato) que administración haya definido; no la edita como parte de su operación. | No puede autorizar anulaciones, notas de crédito (incluida la **NC parcial**), **Retiros/Entregas de turno** ni **anulación de movimientos**; **no** autoriza **excepciones de crédito**, **descuentos manuales sobre el tope** ni **precios manuales** (no tiene `credit:override`, `discounts:authorize` ni `sales:price-override`, y tampoco `pos:supervisor`); no ve el arqueo ciego, ni el **Reporte de caja** (los filtros nuevos del reporte no agregan permisos), ni las **ventas en espera de otros cajeros** (solo las suyas de la terminal actual). Tampoco anula un **Reembolso de abono** (`REFUND`): no tiene botón y la API lo rechaza. El rol no concede `pos:supervisor`, `pos:cancel`, `sale-invoices:cancel`, `sales-credit-notes:create`, `credit:override`, `discounts:authorize`, `sales:price-override` ni `partners:create`. Tampoco administra la configuración del POS ni la de **lealtad** ni la de **delivery** (aunque el seed le traiga `pos:edit` para operar la caja, la pantalla **Lealtad y promociones** y la página **Delivery** son tarea de administración; §5.14, §5.15). En **2.6** opera el reparto con `pos:create` y caja abierta (crear, preparar, en camino, entregar, no entregado, cancelar); la **anulación de la factura prepago** exige supervisor. |
| **`POS_SUPERVISOR`** (existente; sin cambios en 1.1, 1.2-a, 1.2-b, **1.4**, los habilitadores previos a Fase 2, el **2.1**, el **2.2**, el **2.3**, el **2.4**, el **2.5** ni el **2.6 de Fase 2**; **suma `credit:override` en 1.3-a** y **`discounts:authorize` + `sales:price-override` en 1.3-b**) | Autorizar operaciones sensibles del POS con **sus propias credenciales**: **anular facturas**, **notas de crédito** (incluida la **NC parcial** desde el POS, acción **Devolver / Acreditar**, con o sin reingreso de stock), devoluciones sin documento de origen (anclas manual/garantía), **Retiro y Entrega de turno** y **anulación de movimientos de caja** (salvo un `REFUND`, que no se anula); **autorizar excepciones de crédito (fiado)** con **motivo obligatorio** (`pos:supervisor` + **`credit:override`**); **autorizar descuentos manuales sobre el tope** con **motivo opcional** (`pos:supervisor` + **`discounts:authorize`**) y **precios manuales** con **motivo obligatorio** (`pos:supervisor` + **`sales:price-override`**); **ver el arqueo ciego** (esperado/desglose) y el **Reporte de caja** con todos sus filtros (permiso `pos:supervisor`); **ver, retomar y descartar las ventas en espera de otros cajeros de la misma terminal** (permiso `pos:supervisor`, toggle «Ver de otros cajeros»; ámbito terminal actual). Esas **mismas autorizaciones** de descuento y precio valen al **guardar un pedido o una cotización** desde el POS y al **convertir a venta** (la excepción se revalida al convertir). **Toda excepción exige un autorizador supervisor** (`pos:supervisor` + el permiso específico; el admin `*:*` pasa); el `POS_SUPERVISOR` reúne ambos y es el autorizador que la operación espera. En **2.3** no cambia nada: la propina la registra el cajero con `pos:create`, y **Anular** (que revierte la propina) y **Devolver / Acreditar** (que no la revierte) siguen con las credenciales y permisos de siempre (§5.12). En **2.5** tampoco cambia el catálogo: **autoriza los regalos manuales** cuando `manualGiftRequiresSupervisor` está activo (`pos:supervisor`, sin permiso nuevo), y **Anular** / **Devolver / Acreditar** (que ahora revierten también la lealtad) siguen con las credenciales y permisos de siempre (§5.14). En **2.6** tampoco cambia el catálogo: **autoriza la anulación de la factura prepago** al marcar no entregado o cancelar un reparto (`pos:supervisor` + `sale-invoices:cancel`), y la operación del reparto la hace el cajero con `pos:create` (§5.15). | No sustituye al administrador para la configuración del POS ni del terminal; para operar el POS completo (abrir/cerrar caja) necesita además `CAJERO` o el permiso `pos:edit`. Tampoco anula un **Reembolso de abono** (`REFUND`) desde caja. En tenants existentes, la **migración de datos de 1.4** le backfillea `credit:override`, `discounts:authorize` y `sales:price-override` si faltaban; en un tenant sin migrar, re-siembre o use un admin `*:*` (ver nota siguiente). |
| **`ADMIN`** | Todo el sistema (`*:*`), incluida la configuración, la autorización y **`credit:override`**, **`discounts:authorize`** y **`sales:price-override`** (puede autorizar excepciones de crédito y precios manuales con motivo, y descuentos sobre el tope con motivo opcional). El comodín `*:*` **pasa la regla de supervisor** en todas las excepciones. | — |

**Guía «quién puede qué» (operación → quién → cómo)**

| Operación | Quién la hace | Permiso / cómo |
|---|---|---|
| Vender, cobrar (efectivo, tarjeta, transferencia, QR, abono, pago parcial), crear cliente mínimo, descuento manual dentro del tope | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` (+ `partners:view` para el cupo, `incoming-payments:create` para abonar/Devolver abono) |
| **Registrar o editar la propina** en el checkout (monto, % rápidos y forma de pago) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create`; **sin permiso nuevo** (§5.12). Se deshabilita en ventas a crédito, facturas de reserva y ventas menores; el backend lo revalida (400). Anular y NC, como hoy |
| **Aplicar cupón, canjear puntos y agregar regalos** en el cobro | **Cajero** (`CAJERO`) o quien opere el POS; el **regalo manual** con autorización de supervisor si la configuración lo exige | `pos:create` (`POST /pos/loyalty/preview` y `POST /pos`); **sin permiso nuevo** (§5.14). Cupón y puntos **no** exigen `pos:supervisor` ni cuentan contra el tope del descuento manual; el **regalo manual** exige `pos:supervisor` cuando `manualGiftRequiresSupervisor = true` (403 si falta). Ver el saldo de puntos, la configuración y el reporte: `pos:view` |
| **Configurar el programa de lealtad y administrar cupones** (switch maestro, módulos, acumulación, canje, cupones y regalos; alta/edición/activar/eliminar cupones) | **Administración** del POS | Pantalla **Lealtad y promociones** (`/pos-loyalty`): `pos:edit` para guardar la configuración y crear/editar/eliminar cupones; `pos:view` para consultar. **Sin permiso nuevo**; la tarea es de proceso/UI (el seed del `CAJERO` trae `pos:edit` para operar la caja, pero la configuración no es su operación) |
| **Ver el reporte de lealtad** (`Resumen`) | **Administración** o quien tenga el permiso del POS | `GET /pos/loyalty/report` con `pos:view`; **no** es el Reporte de caja (que sigue siendo de `pos:supervisor`) ni un permiso nuevo |
| **Autorizar un regalo manual** | **Supervisor** (`POS_SUPERVISOR`) o admin `*:*`; el cajero si tiene `pos:supervisor` | `pos:supervisor` (credenciales en `supervisor` o la propia sesión del cajero que lo tiene); **sin permiso nuevo** (§5.14) |
| **Consultar la auditoría de lealtad** (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`, `POS_LOYALTY_REVERSAL`) | Supervisor o administrador con acceso a auditoría | `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| **Configurar el delivery** (programa, políticas prepago/COD, requisitos, mínimo, envío gratis, artículo de envío, propina, minutos prometidos) y **administrar zonas y repartidores** | **Administración** del POS | Pantalla **Delivery** (`/pos-delivery`): `pos:edit` para guardar la configuración y crear/editar/eliminar zonas y repartidores; `pos:view` para consultar. **Sin permiso nuevo**; no es un ajuste de Parametrización ni del terminal (el seed del `CAJERO` trae `pos:edit` para operar la caja, pero la configuración no es su operación) |
| **Crear un reparto, prepararlo, despacharlo, entregarlo, marcarlo no entregado y cancelarlo** | **Cajero** (`CAJERO`) o quien opere el POS; el **prepago** que se anula pide **supervisor** | `pos:create` + **caja abierta** en la terminal + terminal accesible; **COD** se cobra al entregar (medios del POS); **prepago** se cobra al crear; la **anulación de la factura prepago** (no entregado o cancelar) exige `pos:supervisor` + `sale-invoices:cancel`. **Sin permiso nuevo** (§5.15) |
| **Autorizar la anulación de la factura prepago** de un reparto (no entregado o cancelar) | **Supervisor** (`POS_SUPERVISOR`) o admin `*:*`; el cajero si tiene `pos:supervisor` | Credenciales de supervisor en `supervisor` con `pos:supervisor` + `sale-invoices:cancel`; si la anulación falla, el reparto **no** cambia de estado (§5.15) |
| **Ver el reporte de delivery y el Comprobante de entrega** | **Cajero** o **administración** con `pos:view` | `GET /pos/delivery/report` y `GET /pos/deliveries/:id/receipt`; **no** es el Reporte de caja y **no** agrega permiso; el reporte de caja sigue siendo de `pos:supervisor` |
| **Consultar la auditoría de delivery** (`POS_DELIVERY`, `POS_DELIVERY_CONFIG`) | Supervisor o administrador con acceso a auditoría | `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| **Ver la configuración de monedas, las tasas y el estado de cada moneda**; **configurar el cobro multi-moneda** | **Administración / administración del POS** | Pantalla **Monedas y tasas** (`/pos-currency`): `pos:view` para ver, `pos:edit` para guardar la configuración (`PATCH /pos/currency/config`). **Sin permiso nuevo**; el seed del `CAJERO` trae `pos:edit` para operar la caja, pero la configuración es de administración (§5.16) |
| **Cargar/editar la tasa del día** (responsable de tasas) | **Responsable de tasas**: usuario o rol del **área contable/tesorería** con `exchange-rates:create`/`edit` (y `exchange-rates:view` para leer); el admin `*:*` pasa | **Tesorería → Tipos de cambio** (`/exchange-rates`): `POST /exchange-rates` / `PATCH /exchange-rates/:id`; en **Monedas y tasas → Tasas del día** el botón **Cargar/Actualizar tasa** aparece solo con `exchange-rates:create`/`edit` (`canManageRates`). **Sin permiso ni rol nuevos** (§5.16) |
| **Cobrar en divisa, abrir/cerrar caja con fondo y conteo por moneda y registrar movimientos en divisa** | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + terminal accesible + **caja abierta** (`POST /pos`, `POST /pos-sessions/open`, `PATCH /pos-sessions/:id/close`, `POST /pos-sessions/:id/cash-movements`); la **anulación total** de una venta cobrada en divisa exige `supervisor` con `pos:supervisor` + `sale-invoices:cancel` (flujo existente). **Sin permiso nuevo** (§5.16) |
| **Consultar la auditoría de la configuración de monedas** (`POS_CURRENCY_CONFIG`) | Supervisor o administrador con acceso a auditoría | `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| Abrir y cerrar caja, Corte X, Cierre Z, imprimir/reimprimir ticket (por **agente ESC/POS** o **PDF**) y **«Probar impresión»** | **Cajero** (`CAJERO`) o quien opere el POS; **«Probar impresión»** desde el formulario de la terminal | `pos:create` / `pos:edit`; la impresión usa `pos:create` + terminal accesible (`POST /pos/print-jobs`); si el agente falla, **fallback al PDF** y aviso. **Sin permiso nuevo** |
| **Abrir el cajón** (automático en cada cobro, según la terminal, y botón manual **«Abrir cajón»**) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + terminal accesible + **sesión abierta** (`POST /pos/drawer/open`); el POS manda el pulso al agente (`drawerPrinterName ?? printerName`). Cada apertura ordenada se audita como **`POS_DRAWER_OPEN`**. **Sin permiso nuevo** |
| Registrar **Ingreso** u **Egreso** de caja | **Cajero** | `pos:create` + `accounts:view` (la **Caja** la pone el mapeo `INCOMING_PAYMENT / CASH`; el cajero elige la **contrapartida**) |
| **Anular** una factura dentro del plazo | **Supervisor** (o admin) | Credenciales de un usuario con `pos:supervisor` + `sale-invoices:cancel` |
| **Devolver / Acreditar** (NC parcial) y **Devolver abono** | Supervisor para la NC; cajero para el abono | NC: `pos:supervisor` + `sales-credit-notes:create`; abono: `incoming-payments:create` (efectivo exige caja abierta) |
| **Retiro / Entrega de turno** y **anular un movimiento** de caja | **Supervisor** | Credenciales de un usuario con `pos:supervisor` (un `REFUND` no se anula) |
| **Crédito sobre el cupo** (política `block`) | **Solo Supervisor** (o admin `*:*`) | `pos:supervisor` + `credit:override` + **motivo obligatorio**; un vendedor con solo `credit:override` recibe **403** y debe pedir supervisor |
| **Descuento manual sobre el tope** | **Solo Supervisor** (o admin `*:*`) | `pos:supervisor` + `discounts:authorize` (motivo opcional); un vendedor con solo `discounts:authorize` (p. ej. `USER` con la matriz legacy) recibe **403** |
| **Precio manual** | **Solo Supervisor** con `pos:supervisor` + `sales:price-override` (o admin `*:*`) | `pos:supervisor` + `sales:price-override` + **motivo obligatorio**; un vendedor con solo `sales:price-override` recibe **403**; el checkout pide credenciales salvo que el usuario tenga ambos |
| **Aparcar, retomar y descartar una venta en espera** propia | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` (listar/ver: `pos:view`); aparcar exige **caja abierta** en la terminal; descartar **no** es anulación fiscal (**no** pide `pos:cancel`); sin permiso nuevo |
| Ver, retomar o descartar **ventas en espera de otros cajeros** (misma terminal) | **Solo Supervisor** (`POS_SUPERVISOR`) o admin `*:*` | `pos:supervisor` + `pos:create`; toggle «Ver de otros cajeros» (ámbito terminal actual); una venta en espera no se ve desde otra terminal |
| **Guardar un pedido o una cotización** desde el POS (modos **«Pedido»** / **«Cotización»**) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + **caja abierta** en la terminal + **cliente seleccionado**; crear **no** factura ni mueve stock/caja ni genera asiento; las excepciones de descuento/precio exigen el **autorizador supervisor** con `pos:supervisor` + `discounts:authorize` / `sales:price-override` (mismas reglas que la venta) |
| **Listar, imprimir y convertir** pedidos y cotizaciones **originados en el POS** (`«Pedidos y cotizaciones»`) | **Cajero** (`CAJERO`) o quien opere el POS | `pos:view` para listar e imprimir; `pos:create` para convertir a pedido/venta; **sin permisos nuevos ni de Ventas**: los endpoints `/pos` hacen el listado, la impresión y `to-order`, y la carga del pedido usa `GET /sales-orders/:id` (`sales-orders:view`, que el `CAJERO` ya trae); la terminal activa acota la lista |
| Convertir una **cotización** del POS en **pedido** o cargar un pedido POS al carrito | **Cajero** (`CAJERO`) o quien opere el POS | `pos:create` + **caja abierta**; **cotización → pedido** por el motor de Ventas (`to-order`, todo-o-nada); **pedido → venta** carga el pedido al carrito y cobra por el camino único `POST /pos` |
| Configurar el **vencimiento de ventas en espera** (TTL) | Administrador o rol con `settings` en escritura | Ajustes → POS, sección **POS — Ventas en espera**: `posParkedSaleTtlMinutes` (default 1440; rango 5–10080) |
| Ver el **arqueo ciego** y el **Reporte de caja** con sus filtros | **Supervisor** o admin | `pos:supervisor` (el `CAJERO` recibe 403) |
| Configurar el **terminal** (almacén, serie de facturación, formato e **impresión y cajón**: transporte, impresora, impresora del cajón, URL del agente, ancho del rollo, copias, cajón, apertura en cada cobro) | Administración del POS | Pantalla **Terminales POS**: crear exige `pos:create` y editar `pos:edit` (los mismos permisos del POS; **no hay un permiso nuevo**). El seed de `CAJERO` trae `pos:create/edit` para operar la caja, así que la separación «quién configura el terminal» es **de proceso/UI**, no de un permiso nuevo: no asigne esa tarea al cajero |
| Ver la **auditoría de aperturas de cajón** (`POS_DRAWER_OPEN`) | Supervisor o administrador con acceso a auditoría | `audit-logs` en **Administración → Acceso → Logs de auditoría**; traza de la apertura **ordenada** (automática `sale` y manual `manual`), no un asiento |
| Configurar **Ajustes POS** (arqueo ciego, ventas menores, QR, crédito, tope de descuento, vencimiento de ventas en espera) | Administrador o rol con `settings` en escritura | Parametrización (`settings:edit`) |
| Configurar las **cuentas contables** que usa el POS (Caja, Banco/QR, CxC, ingresos, IVA, devoluciones) | Administrador / contador | **Configuración → Mapeos contables** (`/account-mappings`) y maestros (socio/artículo); **no** se configura en Ajustes POS ni en la terminal y el POS no tiene plan de cuentas propio |

> **El incremento 1.4 no eleva al `CAJERO`.** No gana `pos:supervisor`, `credit:override`,
> `discounts:authorize`, `sales:price-override`, `partners:create` ni `settings` en escritura.
> El **Reporte de caja** sigue siendo de supervisor y sus filtros nuevos no agregan permisos; la
> configuración del terminal no agrega un permiso nuevo (crear/editar el terminal usa
> `pos:create`/`pos:edit`, que el seed del `CAJERO` ya trae para operar la caja; la separación de
> tareas es de proceso/UI). El **cajero** opera con la configuración que administración definió
> y, cuando la operación lo exige, pide autorización al supervisor (tabla anterior).

> **Novedades de roles de los habilitadores previos a Fase 2 (mapeos explícitos y solo
> supervisor).** Los **permisos no cambian** (el seed y el backfill de 1.4 siguen igual:
> `POS_SUPERVISOR` conserva `pos:supervisor` + `credit:override` + `discounts:authorize` +
> `sales:price-override`; `CAJERO` no tiene ninguno). Lo que cambia es la **regla de
> autorización de excepciones**: toda excepción —crédito sobre cupo (`credit:override`),
> descuento manual sobre el tope (`discounts:authorize`) y precio manual
> (`sales:price-override`)— exige un **autorizador supervisor** con **`pos:supervisor` + el
> permiso específico** (el admin `*:*` pasa). Si la venta trae `supervisor`, se validan sus
> credenciales y se le exigen ambos; si no, el vendedor solo autoriza si tiene `pos:supervisor` +
> el permiso específico. Un vendedor **con solo el permiso específico** (p. ej. un rol base `USER`
> con `discounts:authorize` marcado en la matriz legacy) recibe **403** y debe pedir credenciales
> de supervisor. `CAJERO` no autoriza ninguna. El **checkout** pide supervisor para crédito y
> descuento **siempre**; para el **precio manual** pide supervisor salvo que el usuario tenga
> `pos:supervisor` + `sales:price-override`. La nota de RBAC legacy se actualiza: el hueco de
> autoautorización por API queda **cerrado por el backend**; se mantiene la recomendación de no
> marcar `discounts:authorize` en `USER` para POS.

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
>
> **Novedades de roles del incremento 1.2-b (post-venta física y reembolsos).** Los permisos
> **no cambian**. La casilla **«Reingresar al stock»** viaja como `restock` en la misma NC parcial
> y la sigue autorizando un supervisor con `pos:supervisor` y `sales-credit-notes:create`.
> **«Devolver abono»** usa **`incoming-payments:create`** (que el `CAJERO` ya trae): con destino
> **Caja (efectivo)** exige caja abierta y crea el movimiento `REFUND`; con **Transferencia
> (banco)** no crea movimiento. El `REFUND` **no se anula desde caja** (ni con `pos:supervisor`).
> La **devolución física de una FRV** sigue en **Ventas → Devoluciones** (`sales-returns`, fuera
> del POS); el POS no concede `returns:manual`/`returns:replacement` al `CAJERO`. El **cambio**
> es asistido (NC + venta nueva). `ADMIN` (`*:*`) conserva todo.
>
> **Novedades de roles del incremento 1.3-a (cobro con pago parcial, crédito/fiado y QR).**
> `POS_SUPERVISOR` **suma `credit:override`** (autorización de excepciones de crédito con
> **motivo**); el seed lo registra en el rol y el backend lo exige junto con `pos:supervisor`
> cuando la política es `block` y el crédito excede el cupo. **`CAJERO` no tiene `credit:override`**
> (sí `partners:view`, que usa el panel de cupo): puede vender a crédito dentro del cupo, pero no
> autorizar la excepción. El **override** exige **siempre motivo + supervisor** y queda auditado en
> `AuditLog` **`CREDIT_OVERRIDE`** (supervisor que autoriza, factura, motivo y números del cupo).
> El **QR** usa `pos:create` y el ajuste **`posQrEnabled`** (no agrega permisos); la **política de
> crédito** (`creditPolicyMode`) se edita con `settings:edit`. `ADMIN` (`*:*`) conserva todo.
>
> **Novedades de roles del incremento 1.3-b (cliente y descuentos).**
> `POS_SUPERVISOR` **suma `discounts:authorize`** (autoriza un **descuento manual de línea que
> supera el tope**; el motivo es opcional) y **`sales:price-override`** (autoriza un **precio
> manual**; el motivo es obligatorio), además de `credit:override` y lo previo. **`CAJERO` no
> tiene** `discounts:authorize` ni `sales:price-override`: puede capturar descuentos manuales
> **dentro del tope**, pero no autorizar el exceso ni fijar precios (ni por UI ni por API). El
> **alta rápida de cliente** («+ Nuevo cliente») usa el endpoint POS acotado `POST /pos/customers`
> con **`pos:create`**: el `CAJERO` **no** recibe `partners:create` ni puede editar el maestro.
> Las autorizaciones de descuento y precio quedan en `AuditLog` (`discountOverrides` /
> `priceOverrides`) y **no cambian el asiento**. Un **mismo supervisor** con `pos:supervisor`
> puede autorizar en la misma venta crédito, descuento y precio; si le falta un permiso, el
> backend responde **403 nombrando el permiso**. `ADMIN` (`*:*`) conserva todo. Sin migración ni
> cambio de esquema.
>
> **Novedades de roles del incremento 1.4 (terminal, roles y reportes).** La configuración del
> terminal (**almacén**, **serie de facturación** y **formato de impresión**) **no agrega
> permisos**: se administra en **Terminales POS** sobre la ficha del terminal. El **Reporte de
> caja** sigue exigiendo **`pos:supervisor`** y los filtros nuevos (**Sucursal**, **Estado de
> sesión** y **Producto**) no agregan permiso. El **1.4** **publica en el catálogo de `/roles`**
> las tres autorizaciones **`credit:override`**, **`discounts:authorize`** y
> **`sales:price-override`** (antes no se mostraban) y una **migración de datos** las
> **backfillea** en los `POS_SUPERVISOR` existentes; también agrega `accounts:view` y
> `partners:view` al `CAJERO` si faltan. **El `CAJERO` no gana** `pos:supervisor`,
> `credit:override`, `discounts:authorize`, `sales:price-override` ni `partners:create`, y no ve
> el reporte; el backfill **nunca** se los agrega. `ADMIN` (`*:*`) conserva todo. Las
> descripciones de `CAJERO` y `POS_SUPERVISOR` se actualizan en el seed y en el backfill (este
> último solo si estaban vacías o eran la descripción vieja por defecto; una personalizada se
> respeta).
>
> **Novedades de roles del Incremento 2.1 de Fase 2 (venta en espera).** **Los permisos no
> cambian**: no hay permiso nuevo en el catálogo, el seed, el backfill ni la matriz; `CAJERO`,
> `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`. **Aparcar, retomar y descartar**
> usan **`pos:create`** (listar/ver: `pos:view`); aparcar exige **caja abierta** en la terminal y
> retomar/descartar no la exigen en el backend. **Descartar no es anulación fiscal**: no pide
> `pos:cancel` (que sigue siendo el de anular facturas). Cada cajero ve, retoma y descarta **lo
> suyo en la terminal actual**; un **supervisor** (`pos:supervisor` o `*:*`) puede ver, retomar y
> descartar lo de **otros cajeros de la misma terminal** (`scope=terminal`, toggle «Ver de otros
> cajeros»); una venta en espera no se ve ni se retoma desde otra terminal. El TTL se configura
> con `settings:edit` (`posParkedSaleTtlMinutes`). `ADMIN` (`*:*`) conserva todo.
>
> **Novedades de roles del Incremento 2.2 de Fase 2 (pedido y cotización desde el POS).** **Los
> permisos no cambian**: no hay permiso nuevo en el catálogo, el seed, el backfill ni la matriz;
> `CAJERO`, `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`. **Guardar** un pedido
> (`POST /pos/orders`) o una cotización (`POST /pos/quotations`) usa **`pos:create`** (con **caja
> abierta** y **cliente seleccionado**); **listar e imprimir** (`GET /pos/sales-docs`,
> `GET /pos/sales-docs/:type/:id/pdf`) usa **`pos:view`**; **convertir** (`POST
> /pos/quotations/:id/to-order` y la carga del pedido al carrito) usa **`pos:create`**. **El cajero
> no gana permisos de Ventas**: no se le concede `sales-quotations:*` ni escritura de
> `sales-orders`, y las pantallas de Ventas siguen con sus permisos; los documentos POS se listan,
> imprimen y convierten por los endpoints **`/pos`**. La **carga del pedido al carrito** usa
> `GET /sales-orders/:id`, que exige `sales-orders:view` (el `CAJERO` del seed ya lo trae; un rol
> armado solo con `pos:*` no cargará el pedido). Las **excepciones** del carrito (descuento manual
> sobre el tope y precio manual) siguen exigiendo el **autorizador supervisor** (`pos:supervisor` +
> `discounts:authorize` o `sales:price-override`; el admin `*:*` pasa) y la autorización se revalida
> al convertir a venta. `CAJERO` sigue sin `pos:supervisor`, `credit:override`,
> `discounts:authorize`, `sales:price-override`, `partners:create` ni `settings` en escritura.
> Detalle operativo en §5.11.
>
> **Novedades de roles del Incremento 2.3 de Fase 2 (propina en el cobro).** **Los permisos no
> cambian**: no hay permiso nuevo en el catálogo, el seed, el backfill ni la matriz; `CAJERO`,
> `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`. **Registrar o editar la propina**
> en el checkout usa **`pos:create`** y la hace el **cajero** antes de completar la venta; **no**
> requiere `pos:supervisor` ni `credit:override`/`discounts:authorize`/`sales:price-override`.
> **Anular** una factura con propina (que revierte la propina) sigue exigiendo `pos:supervisor` +
> `sale-invoices:cancel`, y **Devolver / Acreditar** (la NC **no** revierte la propina) sigue
> exigiendo `pos:supervisor` + `sales-credit-notes:create`. El **Reporte de caja** y el arqueo
> ciego mantienen `pos:supervisor`. La propina **no** agrega ajuste, permiso ni interruptor por
> empresa. `CAJERO` sigue sin `pos:supervisor`, `credit:override`, `discounts:authorize`,
> `sales:price-override`, `partners:create` ni `settings` en escritura. Detalle operativo en
> §5.12.
>
> **Novedades de roles del Incremento 2.4 de Fase 2 (impresión y cajón).** **Los permisos no
> cambian**: no hay permiso ni rol nuevos en el catálogo, el seed, el backfill ni la matriz;
> `CAJERO`, `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`. **Imprimir** (ticket,
> Corte X, Cierre Z, prueba) usa **`pos:create`** + terminal accesible (`POST /pos/print-jobs`), y
> **abrir el cajón** (automático en cada cobro o botón manual **«Abrir cajón»**) usa **`pos:create`**
> + terminal accesible + **sesión abierta** (`POST /pos/drawer/open`). **Configurar** la
> impresión/cajón de la terminal (transporte, impresora, impresora del cajón, URL del agente,
> ancho del rollo, copias, cajón y apertura en cada cobro) sigue en **Terminales POS** con
> `pos:create`/`pos:edit` y es tarea de administración; **«Probar impresión»** se usa desde el
> formulario de la terminal. Cada apertura **ordenada** de cajón queda en `AuditLog`
> **`POS_DRAWER_OPEN`**, que se consulta con **`audit-logs`**; es trazabilidad, no un asiento.
> `CAJERO` sigue sin `pos:supervisor`, `credit:override`, `discounts:authorize`,
> `sales:price-override`, `partners:create` ni `settings` en escritura. Detalle operativo en
> §5.13.
>
> **Novedades de roles del Incremento 2.5 de Fase 2 (lealtad, cupones y regalos).** **Los
> permisos no cambian**: no hay permiso ni rol nuevos en el catálogo, el seed, el backfill ni la
> matriz; `CAJERO`, `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`. **Ver** la
> configuración, los cupones, el saldo de puntos y el reporte de lealtad usa **`pos:view`**;
> **configurar** el programa y **crear/editar/eliminar** cupones usa **`pos:edit`**; **aplicar**
> cupón, canjear puntos y agregar regalos (y la vista previa) usa **`pos:create`**. **Cupón y
> puntos no exigen `pos:supervisor`** ni cuentan contra el tope del descuento manual del cajero; el
> **regalo manual** exige **`pos:supervisor`** cuando `manualGiftRequiresSupervisor = true`
> (default): credenciales de supervisor en `supervisor` o el propio cajero si tiene
> `pos:supervisor`; si falta, **403** `Para agregar regalos manuales se requiere autorización de
> supervisor.` (sin permiso nuevo). **Anular** y **Devolver / Acreditar** —que ahora revierten
> también la lealtad— siguen con `pos:supervisor` + `sale-invoices:cancel` /
> `sales-credit-notes:create`; el Reporte de caja y el arqueo ciego mantienen `pos:supervisor`.
> La auditoría (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`,
> `POS_LOYALTY_REVERSAL`) se consulta con `audit-logs`. `CAJERO` sigue sin `pos:supervisor`,
> `credit:override`, `discounts:authorize`, `sales:price-override`, `partners:create` ni
> `settings` en escritura; la configuración de lealtad es tarea de administración (la pantalla
> exige `pos:edit`, que el seed del cajero trae para operar la caja, pero no es su operación).
> Detalle operativo en §5.14 y
> [guía de lealtad](../guides/guia-lealtad-cupones-pos.md).
>
> **Novedades de roles del Incremento 2.6 de Fase 2 (delivery).** **Los permisos no cambian**: no
> hay permiso ni rol nuevos en el catálogo, el seed, el backfill ni la matriz; `CAJERO`,
> `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`/`pos:edit`. **Ver** la
> configuración, las zonas, los repartidores, el listado/detalle de repartos, el reporte y el
> comprobante usa **`pos:view`**; **configurar** el programa y **crear/editar/eliminar** zonas y
> repartidores usa **`pos:edit`**; **crear** el reparto, **avanzar estados**, **entregar**, **marcar
> no entregado** y **cancelar** usan **`pos:create`** + terminal accesible + **caja abierta**
> (409 si no). La **anulación de la factura prepago** (no entregado o cancelar) exige un
> **supervisor** con **`pos:supervisor` + `sale-invoices:cancel`** (flujo existente); los errores de
> supervisor son los de siempre y, si la anulación falla, el reparto **no** cambia de estado. La
> auditoría (`POS_DELIVERY` `CREATE`/`UPDATE` y `POS_DELIVERY_CONFIG` `UPDATE`) se consulta con
> `audit-logs`. La página **Delivery** (`/pos-delivery`) y los maestros de zonas/repartidores son
> tarea de administración (el seed del `CAJERO` trae `pos:edit` para operar la caja, pero no debe
> usarlo para configurar el delivery). `CAJERO` sigue sin `pos:supervisor`, `sale-invoices:cancel`,
> `credit:override`, `discounts:authorize`, `sales:price-override`, `partners:create` ni `settings`
> en escritura. Detalle operativo en §5.15 y
> [guía de delivery](../guides/guia-delivery-pos.md).
>
> **Novedades de roles del Incremento 2.7 de Fase 2 (cobro multi-moneda y caja por moneda).**
> **Los permisos no cambian**: no hay permiso ni rol nuevos en el catálogo, el seed, el backfill ni
> la matriz; `CAJERO`, `POS_SUPERVISOR` y el admin conservan `pos:create`/`pos:view`/`pos:edit`.
> **Ver** la configuración, las tasas y el estado de cada moneda usa **`pos:view`** (`GET
> /pos/currency/config`, `GET /pos/currency/rates`); **configurar** monedas, política de tasa,
> vuelto, tope, mixto y equivalente usa **`pos:edit`** (`PATCH /pos/currency/config`, con
> `AuditLog` **`POS_CURRENCY_CONFIG`** `UPDATE`); **cobrar en divisa**, **abrir/cerrar caja** con
> fondo y conteo por moneda y **registrar movimientos en divisa** usan **`pos:create`** + terminal
> accesible + **caja abierta**. **La tasa del día es del responsable de tasas**, con los permisos
> existentes **`exchange-rates:create`** (cargar), **`exchange-rates:edit`** (corregir) y
> **`exchange-rates:view`** (leer), asignables a un rol o usuario del área contable desde
> **Administración → Roles** o en la ficha del usuario; **no es un permiso del cajero** y el POS
> igual lee la tasa vía `/pos/currency/config`. El **POS no se bloquea por la tasa**: el
> `exchange-rate.guard` del frontend permite las rutas del POS (`/pos*` y `/pos-currency`) y los
> controllers mantienen `@SkipExchangeRate`; el POS opera en **moneda local** y **bloquea solo los
> pagos en divisa** hasta que haya tasa según la política (`TODAY`/`LATEST`), con el aviso «Tasa
> del día pendiente para USD: solo se cobra en moneda local.»; el resto del ERP conserva su regla
> de tasa del día. La página **Monedas y tasas** (`/pos-currency`), la carga de tasas y la
> configuración de monedas son tarea de administración / responsable de tasas (el seed del
> `CAJERO` trae `pos:edit` para operar la caja, pero no debe usarlo para configurar monedas; la
> separación es de proceso/UI, no de un permiso nuevo). `CAJERO` sigue sin `pos:supervisor`,
> `exchange-rates:*`, `credit:override`, `discounts:authorize`, `sales:price-override`,
> `partners:create` ni `settings` en escritura; el **Reporte de caja** y el **arqueo ciego**
> mantienen `pos:supervisor`. Detalle operativo en §5.16 y
> [guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md).
>
> **Novedades de roles del Incremento 2.9 de Fase 2 (contingencia offline).** **Los permisos no
> cambian**: no hay permiso ni rol nuevos en el catálogo, el seed, el backfill ni la matriz.
> **Ver** la configuración, el catálogo cacheado, la cola local y las ventas de contingencia usa
> **`pos:view`** (`GET /pos/offline/config`, `GET /pos/offline/bootstrap`, `GET
> /pos/offline/sales`; páginas **Contingencia offline** `/pos-offline` y **POS · Contingencia
> offline** `/pos-contingency`); **configurar** la contingencia (habilitar, cliente, topes,
> antigüedad, tarjeta/transferencia) usa **`pos:edit`** (`PATCH /pos/offline/config`, con
> `AuditLog` **`POS_OFFLINE_CONFIG`**); **vender en contingencia**, **sincronizar** la cola
> (`POST /pos/offline/sync`, con el `terminalId` asignado al actor) y **descartar** (`POST
> /pos/offline/sales/discard`) usan **`pos:create`**. Las resoluciones que cambian la venta exigen
> **supervisor**: **aceptar el snapshot** (`acceptSnapshotPrice`) pide **`pos:supervisor` +
> `sales:price-override`**; **reasignar** (`reassignSession`) y **descartar** piden
> **`pos:supervisor`** (o admin `*:*`). La página `/pos-offline` es de administración (el seed del
> `CAJERO` trae `pos:edit` para operar la caja, pero no debe usarlo para configurar la
> contingencia; la separación es de proceso/UI, no de un permiso nuevo). El `CAJERO` sigue sin
> `pos:supervisor`, `sales:price-override`, `credit:override`, `discounts:authorize`,
> `exchange-rates:*`, `partners:create` ni `settings` en escritura; el **Reporte de caja** y el
> **arqueo ciego** mantienen `pos:supervisor`. La auditoría **`POS_OFFLINE_CONFIG`**,
> **`POS_OFFLINE_SYNC`** y **`POS_OFFLINE_DISCARD`** se lee con `audit-logs`. Detalle operativo en
> §5.17 y [guía de contingencia offline](../guides/guia-offline-pos.md).
>
> **Novedades de roles del Incremento 2.6-b de Fase 2 (delivery avanzado).** **Los permisos no
> cambian**: no hay permiso ni rol nuevos. **Ver** la configuración, los repartos y el reporte usa
> **`pos:view`**; **configurar** los interruptores y campos nuevos (`courierTipReal`,
> `reserveStockOnCod`, `distanceFeeEnabled`, `distanceBaseKm`, `distanceFeePerKm`,
> `externalChannelsEnabled`, `appCommissionPct`) usa **`pos:edit`** (`PATCH /pos/delivery/config`,
> auditoría **`POS_DELIVERY_CONFIG`**); **crear/despachar/entregar/anular** un reparto con reserva
> de stock, distancia o canal APP usa **`pos:create`** + terminal accesible + **caja abierta**; la
> **anulación de la factura prepago** sigue con **`pos:supervisor` + `sale-invoices:cancel`**. El
> `CAJERO` conserva sus permisos y no gana `pos:supervisor` ni `pos:edit` para configurar; la
> página **Delivery** es de administración / supervisor. Detalle operativo en
> [cap. 13 §5.19](13-pos.md#519-delivery-avanzado-incremento-26-b-de-fase-2) y en la
> [guía de delivery](../guides/guia-delivery-pos.md) §21–§27.
>
> **Novedades de roles del Incremento 2.7-b de Fase 2 (facturación en moneda extranjera).** **Los
> permisos no cambian**: no hay permiso ni rol nuevos. **Ver** la configuración de facturación y
> las tasas usa **`pos:view`**; **configurar** la facturación en divisa usa **`pos:edit`**
> (`PATCH /pos/currency/config`, `POS_CURRENCY_CONFIG` con los campos nuevos); **facturar en
> divisa**, **anular/acreditar** y **reembolsar** usan **`pos:create`** y la autorización de
> **supervisor** de siempre (`pos:supervisor` + `sale-invoices:cancel` / `sales-credit-notes:create`);
> la **excepción de crédito** usa `pos:supervisor` + `credit:override` (auditoría
> `CREDIT_OVERRIDE`). **Revaluar** la CxC en moneda extranjera usa **`fiscal-years:edit`** (el
> permiso existente de **Revaluación por Diferencia de Cambio**). El `CAJERO` sigue sin
> `pos:supervisor`, `credit:override`, `sale-invoices:cancel`, `sales-credit-notes:create` ni
> `fiscal-years:edit`; la configuración y la revaluación son de administración / tesorería.
> Detalle operativo en §5.18 y [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §20,
> §24.
>
> **Backfill y catálogo (1.4) — cómo verificar.**> **Backfill y catálogo (1.4) — cómo verificar.** La migración de datos del 1.4 es **aditiva e
> idempotente**: en cada tenant agrega a `POS_SUPERVISOR` (solo roles de sistema) las tres
> autorizaciones si faltan, y a `CAJERO` `accounts:view`/`partners:view` si faltan; **no** toca
> otros roles ni `USER`. En **Administración → Acceso → Roles**, al editar `POS_SUPERVISOR` deben
> verse **`credit:override`**, **`discounts:authorize`** y **`sales:price-override`** (ahora están
> en el catálogo) y `pos:supervisor`; **no** se asignan al `CAJERO` ni a `USER`. Si en un tenant
> migrado faltara alguna, re-siembre el tenant o use un administrador `*:*` (que las tiene por
> `*:*`). La pantalla de roles conserva además cualquier permiso del rol que no esté en el
> catálogo. Las descripciones visibles en **Roles** son las del seed: `CAJERO` «Cajero de
> mostrador: …» y `POS_SUPERVISOR` «Supervisor de caja: …» (texto íntegro en el cap. 05 §2).
>
> **Nota de matriz.** `discounts:authorize` es además el permiso del tope de descuento de
> cabecera y **figura en la matriz legacy de `Permisos`** (módulo **Descuentos** → acción
> **AUTORIZAR**), que solo edita los roles base `ADMIN`/`USER`; si se marca en el rol base `USER`,
> todos los usuarios con ese rol base (incluido un cajero) tendrían `discounts:authorize` en el POS
> — pero **ya no alcanza para autorizar**: desde los habilitadores previos a Fase 2 el backend
> exige además **`pos:supervisor`**, que `USER` no tiene, así que la petición por API recibe
> **403** y debe pedirse credenciales de supervisor. El hueco de autoautorización por API queda
> **cerrado por el backend**; **se mantiene la recomendación de no marcarlo en `USER`** para POS.
> El seed no lo trae en `USER`. `sales:price-override` y `credit:override` no están en la matriz
> legacy (sí en `/roles` desde 1.4). Ver cap. 05 §2.3.

**Cómo se asignan**

1. **Roles:** `Administración → Acceso → Roles`. Asigne el rol `CAJERO` a los usuarios de caja; el
   `POS_SUPERVISOR` a los responsables de autorizar. Un usuario puede tener varios roles.
2. **Terminales:** en la ficha del usuario, en **TERMINALES POS ASIGNADAS**, marque las terminales
   que podrá usar y, si quiere, la **Terminal POS por defecto**.
3. **Sucursal y almacén:** asigne **Sucursal por defecto** y **Almacén por defecto** (de esa
   sucursal) al usuario; el almacén debe pertenecer a la sucursal del terminal.
4. Si concede permisos a un rol existente, el usuario debe **cerrar sesión y volver a entrar** para
   refrescarlos.
5. **`credit:override` (1.3-a), `discounts:authorize` y `sales:price-override` (1.3-b; catálogo y
   backfill en 1.4):** edítelos en **Administración → Acceso → Roles** → `POS_SUPERVISOR`: las
   tres aparecen en el catálogo y la migración 1.4 las backfillea en los `POS_SUPERVISOR`
   existentes; verifique que estén marcadas. **No** las asigne al `CAJERO` ni al rol base `USER`
   (elevaría al cajero). Si falta alguna, re-siembre el tenant o use un administrador `*:*`.
6. **Terminal (1.4 y 2.4):** configure **Almacén**, **Serie de facturación** y **Formato de
   impresión** (**Rollo**, **Carta** o **Media carta**) en **Ventas → Punto de venta →
   Terminales POS**; si usa impresora térmica **ESC/POS** o **cajón**, configure también la
   sección **Impresión y cajón** (transporte, impresora, impresora del cajón, URL del agente,
   ancho del rollo, copias, cajón y apertura en cada cobro) y use **«Probar impresión»** en
   edición. Si no los configura, el terminal conserva el comportamiento de la Fase 0 (almacén del
   usuario, serie del motor, formato rollo y transporte **Navegador/PDF** sin cajón); la
   configuración es opcional. Detalle en §2, §5.13 y la
   [guía del agente de impresión](../guides/guia-agente-impresion-pos.md).
7. **Lealtad y promociones (2.5):** configure el programa en **Ventas → Punto de venta → Lealtad
   y promociones** (`/pos-loyalty`), con `pos:edit` (ver `pos:view`). No es un ajuste de
   Parametrización ni del terminal y no agrega permisos: active el switch maestro, los módulos,
   la acumulación, el canje, los cupones y los regalos, y guarde. Para dar soporte al cajero,
   recuerde que **cupón y puntos no piden supervisor** y que el **regalo manual** sí lo pide si
   `manualGiftRequiresSupervisor` está activo. Detalle en §5.14 y la
   [guía de lealtad, cupones y regalos](../guides/guia-lealtad-cupones-pos.md).
8. **Delivery (2.6):** configure el programa en **Ventas → Punto de venta → Delivery**
    (`/pos-delivery`) con `pos:edit` (ver `pos:view`): active **«Habilitar delivery»**, las
   **políticas de pago**, los **requisitos**, el **mínimo**, el **envío gratis desde**, el
   **artículo de servicio de envío** y la **propina/minutos**; luego cargue las **zonas** y los
   **repartidores**. No es un ajuste de Parametrización ni del terminal y no agrega permisos. Para
   dar soporte al cajero, recuerde que **crear/despachar/entregar** exige caja abierta y que la
   **anulación de la factura prepago** (no entregado o cancelar) exige supervisor con
    `pos:supervisor` + `sale-invoices:cancel`. Detalle en §5.15 y la
    [guía de delivery](../guides/guia-delivery-pos.md).
9. **Contingencia offline (2.9):** configure el programa en **Ventas → Punto de venta →
   Contingencia offline** (`/pos-offline`) con `pos:edit` (ver `pos:view`): active **«Habilitar
   contingencia»**, elija el **cliente de contingencia** (socio CLIENT/BOTH activo), fije el
   **tope por venta**, el **máximo de ventas pendientes**, la **antigüedad máxima** y si se
   admiten **tarjeta** y **transferencia**; guarde y **actualice el catálogo** en el navegador de
   la caja (botón **«Actualizar catálogo»**). No es un ajuste de Parametrización ni del terminal y
   no agrega permisos. Para dar soporte al cajero, recuerde que la contingencia exige **caja
   abierta**, **catálogo cacheado** y **pestaña del POS abierta** (sin PWA), que el **comprobante
   `CONT-…` no es factura**, que **aceptar el snapshot** exige `pos:supervisor` +
   `sales:price-override`, que **reasignar/descartar** exigen `pos:supervisor` y que **no se
   cierra caja con pendientes**. Detalle en §5.17 y la
   [guía de contingencia offline](../guides/guia-offline-pos.md).

> **Límite declarado del RBAC actual (Fase 0, incrementos 1.1, 1.2-a, 1.2-b, 1.3-a, 1.3-b, 1.4,
> habilitadores previos a Fase 2 y 2.1, 2.2, 2.3, 2.4 y 2.5 de Fase 2; la unión no se toca).**
> Los permisos efectivos son la **unión** del rol base legacy (`User.role`: `ADMIN` o `USER`) y
> los roles de acceso. El default de `USER` conserva permisos como `sale-invoices:cancel`,
> `sales-credit-notes:create`, `pos:delete` e `incoming-payments:create`; asignar `CAJERO` **no
> los quita** (`pos:delete` es el permiso que exige eliminar/inactivar un terminal; crear/editar
> la ficha del terminal usa `pos:create`/`pos:edit`, que `CAJERO` ya trae). En el POS, anular,
> emitir NC, autorizar Retiro/Entrega o anular un movimiento y
> ver el arqueo ciego/reporte exigen un usuario con `pos:supervisor` (que `CAJERO` no tiene), así
> que el mostrador queda cubierto; la **excepción de crédito** exige además `credit:override` +
> motivo, el **descuento sobre el tope** `discounts:authorize` y el **precio manual**
> `sales:price-override` + motivo, **siempre con un autorizador supervisor** (`pos:supervisor`
> + el permiso específico; `*:*` pasa). Un `USER` al que se le haya marcado
> `discounts:authorize` en la matriz legacy **no** autoriza: sin `pos:supervisor` recibe 403 (el
> hueco de autoautorización por API queda cerrado por el backend). Ninguno de los tres permisos
> está en `CAJERO`; los tienen el `POS_SUPERVISOR` del seed y `ADMIN`. El panel de cupo solo lee
> (`partners:view`), el QR no
> agrega permiso y el alta rápida usa `pos:create` sin conceder `partners:create`. Para una
> separación estricta **fuera del POS** hay que revisar la matriz/rol base (decisión de seguridad
> aparte). La **venta en espera** (2.1) **no agrega permiso**: aparcar, retomar y descartar usan
> `pos:create`, y listar/ver `pos:view`; el **supervisor de la terminal** (`pos:supervisor` o
> `*:*`) ve, retoma y descarta las de otros cajeros de la **misma terminal** (ámbito terminal
> actual), y **descartar no requiere `pos:cancel`** (no es anulación fiscal). El **pedido y la
> cotización del POS** (2.2) tampoco agregan permiso: **guardar** y **convertir** usan
> `pos:create` (con caja abierta y cliente seleccionado) y **listar e imprimir** `pos:view`; el
> listado, la impresión y `to-order` van por `/pos` (sin permisos de Ventas), y la **carga del
> pedido al carrito** usa `GET /sales-orders/:id` (`sales-orders:view`, que el `CAJERO` ya trae);
> el cajero no gana `sales-quotations:*` ni escritura de Ventas y la matriz de Ventas no cambia.
> Las excepciones de descuento/precio del pedido/cotización siguen exigiendo `pos:supervisor` + el
> permiso específico. La **propina en el cobro** (2.3) tampoco agrega permiso: la registra y
> edita el **cajero** en el checkout con `pos:create`; **anular** (que revierte la propina) y la
> **NC** (que no la revierte) siguen con las reglas de hoy (`pos:supervisor` +
> `sale-invoices:cancel` / `sales-credit-notes:create`), y el reporte/arqueo ciego mantienen
> `pos:supervisor`. La **impresión y el cajón** (2.4) tampoco agregan permiso: imprimir usa
> `pos:create` + terminal accesible y abrir el cajón exige además sesión abierta; configurar la
> terminal sigue siendo `pos:create`/`pos:edit` en **Terminales POS** (tarea de administración) y
> la auditoría `POS_DRAWER_OPEN` se lee con `audit-logs`. La **lealtad, cupones y regalos** (2.5)
> tampoco agregan permiso ni rol: **ver** configuración/cupones/saldo/reporte usa `pos:view`;
> **configurar** y **administrar cupones** usa `pos:edit`; **aplicar** cupón, puntos y regalos (y
> la vista previa) usa `pos:create`; **cupón y puntos no piden `pos:supervisor`** ni cuentan
> contra el tope del descuento manual, y el **regalo manual** pide `pos:supervisor` solo cuando
> `manualGiftRequiresSupervisor` lo exige. **Anular** y **Devolver / Acreditar** (que revierten la
> lealtad) mantienen `pos:supervisor` + `sale-invoices:cancel` / `sales-credit-notes:create`. La
> auditoría de lealtad (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`,
> `POS_LOYALTY_REVERSAL`) se lee con `audit-logs`. El `CAJERO` no gana `pos:supervisor` ni
> `settings` en escritura. Ver capítulo 05 y §5.14.

**Cómo autoriza un supervisor**

- **Lealtad (2.5):** la única operación de lealtad que pide supervisor es el **regalo manual**
  cuando `manualGiftRequiresSupervisor = true` (default). El cajero escribe el motivo y, si no
  tiene `pos:supervisor`, el POS pide credenciales de un supervisor con `pos:supervisor` (o usa
  la sesión del propio cajero si lo tiene); si falta, **403** `Para agregar regalos manuales se
  requiere autorización de supervisor.`. **Aplicar cupón, canjear puntos y quitar el cupón no
  piden supervisor**; **Anular** (que revierte puntos y cupón) y **Devolver / Acreditar** (que
  revierte la lealtad según el ratio) siguen con las credenciales de siempre.
- Al intentar anular, emitir una NC (total o **parcial** desde **Devolver / Acreditar**), al
  registrar un **Retiro/Entrega de turno**, al **anular un movimiento de caja**, al **autorizar
  una excepción de crédito** (política `block` + exceso de cupo), al **autorizar un descuento
  manual sobre el tope** (§5.3) o al **cambiar un precio (supervisor)** (§5.3; el POS pide
  credenciales de supervisor salvo que el usuario que captura pueda autorizar por sí mismo, es
  decir `pos:supervisor` + `sales:price-override`), o al **guardar un pedido o una cotización**
  con esas excepciones y al **convertir a venta** (§5.11), el
  POS abre el modal/bloque de autorización y pide **usuario y contraseña** de un supervisor (no
  las del cajero). El sistema valida en el backend que el usuario esté activo y tenga el permiso requerido
  (`pos:supervisor` y, para anular/NC, los permisos del documento: `sale-invoices:cancel` o
  `sales-credit-notes:create`; para la **excepción de crédito**, además **`credit:override`**; para
  el **descuento sobre el tope**, **`discounts:authorize`**; para el **precio manual**,
  **`sales:price-override`**). La **excepción de crédito** pide **siempre motivo + supervisor**,
  también al administrador; el **precio manual** pide **siempre motivo**, y credenciales de
  supervisor salvo que el usuario que lo autoriza tenga `pos:supervisor` + `sales:price-override`
  (por ejemplo un administrador o un supervisor que opera el POS); el descuento sobre el tope pide
  **usuario y contraseña** y el motivo es **opcional**. **Toda excepción exige un autorizador
  supervisor** (`pos:supervisor` + el permiso específico; `*:*` pasa): un vendedor con solo el
  permiso específico (sin `pos:supervisor`) recibe 403 y debe pedir credenciales de supervisor.
  Un **mismo supervisor** puede cubrir varias excepciones de la misma
  venta; si le falta un permiso, el backend responde 403 nombrando el permiso. **«Devolver abono»
  no pide credenciales de supervisor**: lo confirma quien tiene `incoming-payments:create`; en
  efectivo exige caja abierta. Un `REFUND` **no se anula** desde caja, así que no hay autorización
  que lo revierta. Para **ver, retomar o descartar ventas en espera de otros cajeros** no se piden
  credenciales de supervisor: la operación la hace un usuario que **tenga `pos:supervisor`** (o
  `*:*`) en la **misma terminal** (§5.10); el cajero opera las suyas sin autorización.
- El documento o movimiento queda atribuido al supervisor que autorizó y al cajero que operó; el
  motivo de la anulación/retiro/entrega y de la **excepción de crédito** queda guardado (esta
  última en `AuditLog` **`CREDIT_OVERRIDE`**). El descuento sobre el tope y el precio manual quedan
  en `AuditLog` (`discountOverrides` / `priceOverrides`, dentro del evento `CREATE` de la venta, y
  en el del **pedido** o la **cotización** creados desde el POS) con las líneas, el `%` manual o el
  par precio original → autorizado, el tope, el motivo y el autorizador. La autorización no se
  guarda en el documento: se revalida al convertir a venta.
- Si el supervisor no tiene el permiso, el sistema responde «El usuario no tiene permisos de
  supervisor de caja» o el mensaje específico de la operación (por ejemplo «El supervisor no tiene
  permiso para generar notas de crédito», «El supervisor no tiene permiso para autorizar
  excepciones de crédito (credit:override).», «El supervisor no tiene permiso para autorizar
  descuentos manuales sobre el tope (discounts:authorize).» o «El supervisor no tiene permiso para
  autorizar precios manuales (sales:price-override).»). Si la venta **no** trae `supervisor`, el
  vendedor sin `pos:supervisor` recibe **403** con el literal de la excepción:
  «La excepción de crédito requiere autorización de supervisor con motivo (pos:supervisor +
  credit:override).», «El descuento manual de la línea <n> (<pct>%) supera el tope del cajero
  (<cap>%): requiere autorización de supervisor (pos:supervisor + discounts:authorize).» o «La
  línea <n> pide un precio manual y su usuario no es supervisor (pos:supervisor +
  sales:price-override); requiere autorización de supervisor.». Si el cajero escribe sus propias
  credenciales en un Retiro/Entrega, en una anulación de movimiento o en una excepción de crédito,
  descuento o precio, recibe 403.
- **Recomendación:** no asigne el rol de supervisor a todos los cajeros; separe quien opera y
  quien autoriza, y no comparta contraseñas.

**Cómo autoriza un supervisor en la contingencia (2.9).**

- **Aceptar el precio de contingencia** (`PRICE_CHANGED` / `TAX_CHANGED`): exige un supervisor con
  **`pos:supervisor` + `sales:price-override`** (o admin `*:*`). El cajero abre **«Aceptar precio
  (supervisor)»**, escribe usuario y contraseña del supervisor y el POS reenvía esa venta con
  `acceptSnapshotPrice: true` y `supervisor`; si faltan credenciales → `SUPERVISOR_REQUIRED`; si
  son inválidas → `SUPERVISOR_INVALID`; si al supervisor le falta `sales:price-override` (o
  `pos:supervisor`) → `SUPERVISOR_FORBIDDEN`. La factura sale al **precio/tasa del snapshot**
  (`priceOverride`, motivo `Contingencia <offlineCode>`) y el `AuditLog` **`POS_OFFLINE_SYNC`**
  guarda `acceptedSnapshotPrice: true` y `authorizedById`.
- **Reasignar a la caja abierta** (`SESSION_CLOSED`): exige supervisor con **`pos:supervisor`** (o
  admin `*:*`). El POS reenvía la venta con `sessionId` destino, `reassignSession: true` y
  `supervisor`; `POS_OFFLINE_SYNC` guarda `reassignedSession: true`, `authorizedById` y motivo.
- **Descartar** una venta en conflicto: exige supervisor con **`pos:supervisor`** (o admin `*:*`)
  y un **motivo** obligatorio (1..200). El POS llama `POST /pos/offline/sales/discard`; la venta
  queda `DISCARDED` en `PosOfflineSale` y `POS_OFFLINE_DISCARD` (`CREATE`) guarda motivo y
  autorizador. El descarte no crea factura, no mueve stock ni caja y no genera asiento.
- Un **cajero** (`CAJERO`) no tiene `pos:supervisor` ni `sales:price-override`: no acepta
  snapshot, no reasigna y no descarta por sí mismo; debe pedir credenciales de un supervisor. Un
  usuario con solo `sales:price-override` (sin `pos:supervisor`) tampoco autoriza. El `CAJERO`
  conserva `pos:view`/`pos:edit`/`pos:create` para operar y sincronizar.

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
| Aviso en el modal **«Falta el mapeo de Caja (INCOMING_PAYMENT / CASH) en Configuración → Mapeos contables; el movimiento no se podrá registrar.»** / no se ve la **Cuenta de Caja** | Contabilidad activa y el mapeo `INCOMING_PAYMENT / CASH` falta, está **inactivo** o su cuenta no sirve; el backend publica `cashAccount: null`. | Configure o reactive la fila **`INCOMING_PAYMENT / CASH`** en **Configuración → Mapeos contables** (cuenta activa, de detalle, que acepte asientos automáticos); recargue el POS. El aviso no bloquea el envío, pero el backend rechazará el movimiento. |
| «No se pudo recuperar la cuenta de CASH del documento INCOMING_PAYMENT: …» / «No se pudo generar el asiento contable del movimiento de caja; no se registró el movimiento» | Falta el mapeo contable de la cuenta de **Caja** (`INCOMING_PAYMENT / CASH`) o el asiento no se pudo armar; el movimiento no se registró. | Configure la fila **`INCOMING_PAYMENT / CASH`** en Configuración → Mapeos contables; si persiste, revise el plan de cuentas y el período contable. |
| «No se pudo reversar el asiento contable del movimiento de caja; el movimiento no se anuló» | La anulación no pudo reversar el asiento (período cerrado o fallo contable); el movimiento sigue **Posteado**. | Revise el período contable y el mapeo; el movimiento no se anuló. |
| «La cuenta de contrapartida …» (no existe en esta empresa / está inactiva o bloqueada / es agrupadora / no acepta asientos automáticos / exige socio, proyecto o dimensiones) | La cuenta elegida no sirve para el asiento; el movimiento no se registró. | Elija una cuenta activa, de detalle, que acepte asientos automáticos y sin requisitos de socio/proyecto/dimensiones; si falta, pida que la creen o activen. |
| «Se requiere autorización de supervisor (usuario y contraseña) para esta operación de POS» al registrar **Retiro/Entrega** o **anular un movimiento** | La operación exige un usuario con `pos:supervisor` y no se completó la autorización. | Llame al supervisor para que escriba **su** usuario y contraseña en el modal; el cajero no puede autorizar con las suyas. |
| No aparece la pestaña **Reporte de caja** / 403 «No tienes permiso para supervisor en pos» al consultar `GET /pos/reports/cash` | El usuario no tiene `pos:supervisor` (por ejemplo `CAJERO`). | Use un usuario con rol `POS_SUPERVISOR` o un administrador. |
| En el **Reporte de caja** no hay filtro por **método de pago**, ni se puede abrir la sesión o reimprimir desde el reporte | Son **límites declarados** del 1.4: no hay selector de método (el desglose **Por método** ya lo muestra) ni drill-down/reimpresión desde el reporte. | Lea la fila del método en **Por método**; para el detalle o la reimpresión, abra la sesión en **Sesiones POS** (§8, §10). |
| Con **Producto** filtrado, **Por producto** no coincide con **Ventas totales**, y **Esperado** no coincide con apertura + Efectivo + Movimientos netos | Es el comportamiento esperado: con **Producto**, **Por producto** es solo la porción del artículo, mientras que **Ventas totales** son las facturas que lo contienen y **Esperado/Contado/Diferencia** son de la **sesión completa** (el arqueo no se puede atribuir a un artículo). | Use **Ventas totales** para las facturas que contienen el artículo y **Esperado** para el arqueo de la sesión; la nota del PDF/CSV lo aclara (§10.3). |
| Una sesión aparece en una **Sucursal** distinta de la que se abrió | El filtro **Sucursal** usa la sucursal **actual** del terminal de la sesión; si el terminal se reasignó de sucursal, sus sesiones históricas cuentan en la sucursal actual. | Revise a qué sucursal pertenece hoy el terminal de la sesión; para el histórico por sucursal de origen, use el detalle de la sesión. |
| La venta falla por la **serie del terminal** (inactiva, vencida o de otra sucursal al momento de vender) | El motor de series valida vigencia/tipo/sucursal al vender; si la serie configurada dejó de ser válida, rechaza la venta con su 400 y no se registra. | Corrija la **Serie de facturación** del terminal en **Terminales POS** (o déjela en **Serie automática (motor)**) y reintente. |
| No aparece el botón **Movimiento de caja** | No hay caja abierta en la terminal, o el usuario no tiene `pos:create`. | Abra caja (§3) o revise el rol; el botón solo aplica con sesión abierta. |
| No aparece **Registrar movimiento** en el detalle | La sesión está **cerrada**: el detalle es de solo lectura. | Es el comportamiento esperado; los movimientos de una sesión cerrada no se registran ni anulan. |
| No veo el esperado/desglose en mi caja abierta | **Arqueo ciego** activo y usuario sin `pos:supervisor`. | Es el comportamiento esperado: cuente y cierre; el Z publica el resultado. El supervisor sí ve el arqueo (§9). |
| «La sesión de caja (ID …) no existe» / «Sesión no encontrada» / «Movimiento de caja no encontrado» | Sesión o movimiento borrado/ajeno o terminal equivocada. | Recargue la terminal y verifique la sesión/movimiento activo. |
| «La sucursal (branchId) es obligatoria.» al registrar un movimiento | La terminal de la sesión no tiene sucursal asignada (terminal legada); el movimiento no se registra. | Asigne una **sucursal** a la terminal en **Terminales POS** y reintente. |
| «El motivo del movimiento de caja es obligatorio» / «El motivo de la anulación del movimiento es obligatorio» / «El importe del movimiento de caja debe ser mayor que cero (mínimo 0,01)» | Faltó el motivo o el importe no es mayor que cero. | Escriba el **Motivo** y un **Importe** mayor a cero antes de guardar. |
| «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar» / popup «Tipo de cambio del día requerido» | Falta la tasa del día de la moneda secundaria. | Cárguela en **Tesorería → Tipos de Cambio** y reintente; el popup ofrece el acceso directo. |
| «La venta POS requiere un almacén (warehouseId)» | La terminal no tiene almacén configurado y el usuario no tiene almacén por defecto. | Asigne **Almacén por defecto** en la ficha del usuario (de la sucursal del terminal) o configure el **Almacén** en la terminal (§2). |
| «El almacén no pertenece a la sucursal del documento» | El almacén es de otra sucursal. | Corrija el almacén del usuario, el de la terminal o la sucursal del terminal. |
| «La terminal POS tiene configurado el almacén "<código> (<nombre>)"; la venta debe usar ese almacén.» / «La línea <n> pide el almacén (ID <id>); la terminal POS tiene configurado el almacén "<código> (<nombre>)" y la venta debe usar ese almacén.» | Se intentó vender (por API o con una línea que sobrescribe el almacén) con un almacén distinto al configurado en la terminal. | Use el **almacén de la terminal** (el POS lo toma solo); si la línea trae otro almacén, quítelo o cambie la configuración de la terminal en **Terminales POS**. |
| Al guardar un terminal: «El almacén "…" pertenece a la sucursal …; el terminal es de la sucursal …. Seleccione un almacén de la sucursal del terminal.» / «La serie "…" pertenece a la sucursal …; el terminal es de la sucursal …. Use una serie global o de la sucursal del terminal.» | El almacén o la serie configurados son de otra sucursal. | Elija un almacén de la sucursal del terminal y una serie global o de esa sucursal; al cambiar la sucursal, la pantalla limpia los incompatibles. |
| Al guardar un terminal: «El almacén "…" está inactivo…» / «La serie "…" está inactiva…» / «La serie "…" no es de facturación (tipo …)…» / «El almacén (ID …) no existe en este tenant.» / «La serie de facturación (ID …) no existe en este tenant.» | El almacén o la serie elegidos no existen, están inactivos o la serie no es `SALE_INVOICE`. | Elija un **almacén activo** de la sucursal y una **serie `SALE_INVOICE` activa** (de la sucursal o global); o deje el campo vacío para usar la precedencia por defecto. |
| Al editar un terminal: «El almacén guardado ya no está activo o no es de la sucursal del terminal: elige otro o «Sin almacén (usar el del usuario)».» / «La serie guardada ya no está activa o no es de la sucursal del terminal: elige otra o «Serie automática (motor)».» | El almacén o la serie guardados dejaron de ser válidos para la sucursal del terminal; el formulario **bloquea el guardado**. | Elija otro almacén/serie vigentes o los valores por defecto; el servidor revalida al guardar. |
| No deja vender: stock insuficiente | El artículo no tiene stock disponible en el almacén para la cantidad/UoM pedida. | Verifique stock/almacén (cap. 08); use la cantidad disponible o **factura con entrega pendiente** si el stock llegará con la entrega (y coordine la entrega). |
| «El pago (Bs …) es insuficiente para el total de la venta (Bs …)» | Suma de pagos menor que el total. | Agregue un medio de pago o suba el monto. |
| «El pago (Bs …) excede el total de la venta (Bs …)…» | Escribió de más en **Monto**. | Escriba en **Monto** lo que cubre la venta y en **Recibido** lo que entregó el cliente; el cambio se calcula solo. |
| «Faltan Bs X por cobrar o asignar a crédito.» / «El pago excede el total.» (validación del checkout) o «La suma de pagos y crédito (Bs X) no coincide con el total de la venta (Bs Y).» (backend) | **Pagado + A crédito ≠ Total**. | Ajuste los montos o pulse **Asignar restante a crédito**; **Completar Venta** se habilita recién cuando **Pagado + A crédito = Total**. |
| «El crédito requiere un cliente identificado; no está disponible para el consumidor final.» (en pantalla) / «El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.» (backend) | Se intentó vender a crédito al **consumidor final** o sin cliente identificado. | Elija un **cliente identificado y activo** (no el genérico) o cobre el total con otros medios; el consumidor final no accede a crédito (§5.6). |
| «El cliente no está activo; el crédito no está disponible.» / «El cliente está bloqueado; el crédito no está disponible.» (en pantalla) / «El cliente no está activo: no se puede vender a crédito.» / «El socio "…" está bloqueado para operaciones.» / «… venció el AAAA-MM-DD y ya no puede operar.» (backend) | El cliente del crédito está **inactivo**, **bloqueado** o fuera de vigencia. | Elija un cliente activo o cobre con otros medios; regularice la ficha del socio en **Datos Maestros → Partners** (cap. 04). |
| «El monto a crédito debe ser mayor que 0.» (en pantalla) / «El importe a crédito debe ser mayor a cero.» (backend) | La fila **Crédito (fiado)** quedó en cero. | Escriba un **Monto** mayor a cero o use **Asignar restante a crédito**. |
| «No hay saldo restante para asignar a crédito.» (toast) | Se pulsó **Crédito (fiado)** cuando la venta ya estaba cubierta por una **combinación** de pagos (por ejemplo, Efectivo + Tarjeta por el Total). Con el **efectivo por defecto** como único pago, el POS lo **reemplaza** por el crédito (venta 100 % a crédito) en vez de avisar. | No hace falta crédito: complete con los medios ya cargados o reduzca un pago para dejar **Restante**. |
| «No se pudo consultar el cupo del cliente; el POS no bloquea: el backend validará el crédito al confirmar.» | Falló la consulta del panel de cupo (`GET /credit/partners/:id`). El checkout **no bloquea** por ese error. | Puede continuar: el backend valida el cupo al confirmar la venta; si el problema persiste, revise la conexión o los permisos (`partners:view`) y recargue el POS. |
| «Solo se permite un pago a crédito.» (en pantalla) / «Solo se permite un pago a crédito por venta.» (backend) | Se intentó agregar una segunda fila de **Crédito (fiado)**. | Deje **una** sola fila de crédito y sume ahí todo lo fiado; el resto se cobra con otros medios. |
| «El pago QR requiere una referencia para conciliar.» | Faltó la **Referencia \*** del pago **QR** (o quedó en blanco / solo espacios). | Escriba el N° de operación en **Referencia \***; el POS no envía el cobro sin ella y el backend la recorta y rechaza si queda vacía. |
| «El pago QR está deshabilitado en la configuración del POS.» / no aparece el botón **QR** | El ajuste **Permitir pago QR** (`posQrEnabled`) está desactivado. | Actívelo en **Ajustes → POS**, sección **POS — Pago QR** (§5.8), o cobre con otro medio. |
| «El motivo de la excepción de crédito es obligatorio» / «La excepción de crédito requiere autorización de supervisor con motivo (pos:supervisor + credit:override).» / «La excepción requiere motivo y credenciales de supervisor.» | Con política `block` y exceso de cupo, faltó el **Motivo de la excepción**, las credenciales del supervisor, o el vendedor intentó autoautorizar sin ser supervisor (`pos:supervisor` + `credit:override`). | Complete **Motivo de la excepción**, **Usuario del supervisor** y **Contraseña** y pulse **Autorizar excepción (supervisor)**; se piden **siempre** ambos (§5.6). Un vendedor con solo `credit:override` debe pedir credenciales de supervisor. |
| «El supervisor no tiene permiso para autorizar excepciones de crédito (credit:override).» | El supervisor existe (tiene `pos:supervisor`) pero su rol **no tiene `credit:override`**. Si no tuviera `pos:supervisor`, el mensaje sería «El usuario no tiene permisos de supervisor de caja». | Llame a un `POS_SUPERVISOR` con `credit:override` o a un administrador `*:*`; la migración 1.4 lo backfillea en los `POS_SUPERVISOR` existentes; si faltara, re-siembre o use el admin. Vea §12 y cap. 05. |
| «El cliente supera su límite de crédito: no se puede crear …» (con límite, consumo, disponible y exceso) | La política es **`block`** y el crédito excede el **cupo disponible** del cliente; se confirmó sin autorización de excepción. | Cobre una parte mayor, reduzca el crédito, registre el cobro que libera cupo o pida la **autorización de excepción** (motivo + supervisor con `pos:supervisor` + `credit:override`). |
| «Ya existe un cliente con el documento/NIT <nit>: <code> — <name>» (409, en el modal «Nuevo cliente») | Ya existe un socio con ese NIT/documento en la empresa; el POS **no** crea el cliente. | Busque y seleccione al cliente existente o corrija el documento; no se crea un duplicado. |
| «El documento/NIT del cliente es obligatorio» / «El NIT / documento es obligatorio.» | Faltó el NIT/documento en «+ Nuevo cliente». | Complete **NIT / Documento** (§5.1). |
| «El nombre del cliente es obligatorio y debe tener entre 2 y 200 caracteres.» / «El nombre o razón social es obligatorio (mínimo 2 caracteres).» | Falta el nombre/razón social o no tiene entre 2 y 200 caracteres. | Complete **Nombre / Razón social**. |
| «El NIT / documento no puede superar 30 caracteres.» (pantalla) / «El documento/NIT del cliente no puede superar los 30 caracteres.» (backend) / «El teléfono del cliente no puede superar los 30 caracteres.» / «El correo electrónico del cliente no es válido.» (o «… no puede superar los 120 caracteres.») | Un dato del alta rápida excede el largo admitido o el email no tiene formato válido. | Acorte el dato o corrija el email; **Teléfono** y **Email** son opcionales. |
| No aparece **«+ Nuevo cliente»** | El usuario no tiene `pos:create` (el `CAJERO` lo trae). | Asigne un rol con `pos:create`; el alta rápida usa `POST /pos/customers` y no requiere `partners:create`. |
| «No se pudo crear el cliente. Intenta de nuevo.» en el modal **«Nuevo cliente»** | Falló la llamada al servidor (red, sesión o error inesperado); el mensaje del backend no vino. | Reintente; si persiste, revise la conexión/sesión o el log del servidor. El carrito se conserva. |
| «El descuento manual de la línea <n> (<pct>%) supera el tope del cajero (<cap>%): requiere autorización de supervisor (pos:supervisor + discounts:authorize).» | El descuento **manual** de la línea supera `posLineDiscountMaxPct` y se confirmó sin un **autorizador supervisor** (`pos:supervisor` + `discounts:authorize`). | Pida la **Autorización de excepción** a un supervisor con `pos:supervisor` + `discounts:authorize` (motivo opcional) o baje el descuento al tope. Un vendedor con solo `discounts:authorize` (p. ej. `USER` con la matriz legacy) **no autoriza**: debe pedir credenciales de supervisor. El descuento automático no cuenta contra el tope. |
| «El supervisor no tiene permiso para autorizar descuentos manuales sobre el tope (discounts:authorize).» | El supervisor existe (tiene `pos:supervisor`) pero su rol no tiene `discounts:authorize`. Si no tuviera `pos:supervisor`, el mensaje sería «El usuario no tiene permisos de supervisor de caja». | Llame a un `POS_SUPERVISOR` con `discounts:authorize` o a un administrador `*:*`; la migración 1.4 lo backfillea en los `POS_SUPERVISOR` existentes; si faltara, re-siembre o use el admin (§12). |
| «La línea <n>: el descuento porcentual (discountPct) debe estar entre 0 y 100.» / «La línea <n>: el descuento por monto no puede ser negativo.» / «La línea <n>: el descuento (Bs <monto>) supera el bruto de la línea (Bs <bruto>).» | El descuento manual de la línea es inválido (fuera de rango o mayor que el bruto). | Corrija el `%` o el **Monto** del descuento; el backend revalida al confirmar. |
| «La línea <n> pide un precio manual sin motivo: el cambio de precio exige motivo.» | Se pidió `priceOverride` sin **Motivo del precio manual** (o el motivo quedó en blanco). | Complete **Motivo del precio manual** en «Cambiar precio (supervisor)»; el motivo es obligatorio. |
| «La línea <n> pide un precio manual, pero el precio debe ser un número mayor a cero.» | El **Nuevo precio** no es un número > 0. | Escriba un precio mayor que 0. |
| «La línea <n> pide un precio manual y su usuario no es supervisor (pos:supervisor + sales:price-override); requiere autorización de supervisor.» | Un usuario sin **`pos:supervisor` + `sales:price-override`** intentó fijar el precio (por API o sin las credenciales de un supervisor). | Llame a un supervisor con `pos:supervisor` + `sales:price-override` (o admin `*:*`); un vendedor con solo `sales:price-override` no autoriza y el cajero no puede fijar precios por UI ni por API. |
| «El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).» | El supervisor existe (tiene `pos:supervisor`) pero su rol no tiene `sales:price-override`. Si no tuviera `pos:supervisor`, el mensaje sería «El usuario no tiene permisos de supervisor de caja». | Llame a un `POS_SUPERVISOR` con `sales:price-override` o a un administrador `*:*`; la migración 1.4 lo backfillea en los `POS_SUPERVISOR` existentes; si faltara, re-siembre o use el admin (§12). |
| No se puede editar el precio de la línea (el cajero lo ve solo lectura) | Es el comportamiento esperado: el precio está bloqueado para el cajero. | Use **«Cambiar precio (supervisor)»** con **Nuevo precio**, **Motivo del precio manual** y supervisor (§5.3). |
| Con descuento sobre el tope, **Completar Venta** sigue deshabilitado o no aparece «Excepción autorizada por <usuario>.» | Falta la autorización del descuento o alguna credencial/motivo requerido; o cambió el descuento/cliente y la autorización se invalidó. | Complete **Usuario del supervisor**, **Contraseña** y, si corresponde, **Motivo del descuento (opcional)** y pulse **Autorizar excepción (supervisor)**; si cambió el valor, vuelva a autorizar (§5.3). |
| «Hay descuentos manuales por encima del tope: autoriza la excepción (supervisor).» (aviso al intentar completar) / «La excepción requiere credenciales de supervisor.» | Se intentó confirmar con un descuento manual sobre el tope sin la autorización activa o sin las credenciales del supervisor. | Autorice la excepción en el checkout con **Usuario del supervisor** y **Contraseña** (el motivo es opcional) o baje el descuento al tope (§5.3). |
| «El precio manual requiere autorización de supervisor: vuelve a autorizarlo en la línea o autoriza la excepción.» (aviso) / «El precio manual requiere autorización de supervisor: ingresa de nuevo las credenciales del supervisor que lo autorizó.» (bloque del checkout) | Hay una línea con precio manual y ya no hay un supervisor activo para la venta (por ejemplo al cambiar de cliente). | Vuelva a aplicar el precio con **«Cambiar precio (supervisor)»** o complete la **«Autorización de excepción»** con las credenciales del supervisor; el motivo del precio manual sigue siendo obligatorio (§5.3). |
| Popup **«No se pudo completar la venta»** con el mensaje del servidor (cupo, consumidor final, cliente inactivo, QR deshabilitado, descuento sobre el tope, precio manual sin motivo, supervisor sin permiso) | El backend rechazó la venta; el checkout queda **abierto** y el carrito **intacto**. | Lea el mensaje del popup, corrija (cliente, monto, referencia, autorización) y reintente; no se perdió la venta. |
| «No se pudo recuperar la cuenta de BANK del documento INCOMING_PAYMENT…» al cobrar por **QR** | Falta el mapeo contable de **Banco** (`INCOMING_PAYMENT / BANK`), que el QR comparte con la transferencia; la venta no se registra. | Configure la fila `INCOMING_PAYMENT / BANK` en **Configuración → Mapeos contables**; el QR no tiene cuenta contable propia. |
| La factura con crédito quedó **Abierta** con **saldo pendiente** y no se cobra desde el POS | El crédito **no es un cobro** y el POS no cobra el saldo de una factura emitida en este incremento. | Cobre el saldo en **Tesorería → Pagos Recibidos** aplicándolo a la factura (cap. 10 §2), o corríjalo con anulación/NC (§7). La factura y el aging lo muestran en CxC. |
| El importe a crédito **no aparece en Pagos Recibidos** ni en **Por método** | Es el comportamiento esperado: el crédito no crea un cobro; queda como **saldo en CxC** hasta que se cobre. | Verifique el saldo en la factura y en CxC; cóbrelo con un cobro en **Tesorería → Pagos Recibidos**. |
| No aparece el botón **Crédito (fiado)** | El cliente es el **consumidor final**, está inactivo/bloqueado, o ya hay una fila de crédito. | Elija un cliente identificado y activo; si ya hay una fila de crédito, sume el importe ahí (solo se permite una). |
| «La factura ya está anulada» / no deja anular | La factura ya fue anulada, o está **fuera del plazo** de anulación. | No la use; revise el estado en **Ventas → Facturas**. Fuera del plazo corresponde NC (§7.4). |
| «El pedido … ya está facturado (…). No se puede facturar dos veces.» | El pedido tiene factura activa o ya fue facturado. | Use la factura existente; no cargue el pedido de nuevo. |
| «El usuario no tiene permisos de supervisor de caja» / «Credenciales del supervisor inválidas» | El usuario/contraseña no existe, no está activo o no tiene rol/permiso de supervisor. | Escriba las credenciales de un `POS_SUPERVISOR` o administrador activo; si no hay, asigne el rol. |
| «El supervisor no tiene permiso para cancelar facturas» / «…para generar notas de crédito» | El supervisor existe pero no tiene el permiso del documento. | Asigne el permiso/rol correspondiente o llame a un administrador. |
| «No tiene permiso para cancelar facturas» al anular | El supervisor que autoriza no tiene `sale-invoices:cancel`. | Llame a un supervisor con ese permiso (o administrador). |
| «El documento … tiene N cobro(s) aplicado(s)… Anule primero el cobro…» / «…tiene N entrega(s) viva(s)… Devuelva la entrega…» / «…ya tiene … acreditados por nota de crédito… Anule primero esa nota de crédito…» al anular | La factura tiene un **efecto vivo** que impide anularla: cobros que no se revirtieron, una entrega viva o una NC ya emitida. | Siga el paso que indica el mensaje. En el POS la anulación revierte primero los cobros aplicados; si el bloqueo es una entrega, devuélvala en **Ventas → Devoluciones** y reintente; si es una NC, anúlela en **Ventas → Notas de Crédito**. |
| El PDF/ticket no abre | El navegador bloquea ventanas emergentes. | Permita ventanas emergentes para el dominio del ERP y repita **Imprimir ticket** / **Corte X** / **Imprimir cierre (Z)** / **Reimprimir cierre (Z)**. |
| **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** | El agente local no está, no responde o la impresora falló; el POS abrió el **PDF equivalente** (fallback). En el ticket, el `POST /pos/print-jobs` también pudo fallar y el POS cayó al PDF de la factura. La venta no se bloqueó | Imprima el PDF; revise el agente (`/health`, `/printers`), la **URL del agente**, el **origen CORS** y el nombre de la impresora; detalle en §5.13 y en la [guía del agente](../guides/guia-agente-impresion-pos.md) §12 |
| **«No se pudo generar el ticket de la venta»** / **«No se pudo generar el PDF del documento»** | Falló la impresión y tampoco se pudo generar el PDF de respaldo | Reintente; revise la conexión/sesión y que la factura exista; el carrito/venta no se altera |
| **«Ticket enviado a la impresora»** y el ticket no contiene acentos | Es el comportamiento del rollo **ESC/POS** (ASCII; acentos transliterados) | Use **Navegador/PDF** si necesita acentos; el contenido es el mismo (§5.13) |
| No se ve el botón **«Probar impresión»** / no aparece la sección **Impresión y cajón** | El botón solo se muestra en **edición** de la terminal (no en alta ni en vista de solo lectura); la sección **Impresión y cajón** está en la ficha del terminal | Abra **Editar** en **Terminales POS**; configure, guarde y pulse **«Probar impresión»** (§2, §5.13) |
| Al guardar la terminal: «El transporte de impresión debe ser "BROWSER" o "AGENT".» / «El formato de impresión debe ser "ROLLO", "CARTA" o "MEDIA_CARTA".» / «El ancho de papel debe ser 58 u 80 mm.» / «Las copias deben ser un entero entre 1 y 3.» / «El nombre de la impresora no puede superar los 100 caracteres.» / «La URL del agente de impresión debe ser http(s) válida.» / «La URL del agente de impresión no puede superar los 200 caracteres.» | Un dato de la sección **Impresión y cajón** es inválido (transporte, formato, ancho, copias, largo del nombre o URL) | Corrija el campo que nombra el mensaje; el **400** del backend se muestra tal cual. URL vacía ⇒ `null` (efectivo `http://127.0.0.1:17890`); impresora vacía ⇒ predeterminada |
| El formato **Media carta** no sale por el agente / sale por PDF | Es el comportamiento esperado: **carta** y **media carta** van **siempre por PDF/navegador**; el agente solo imprime **rollo** ESC/POS | Use **Navegador/PDF** para media carta; para rollo ESC/POS use formato **Rollo** y transporte **Agente local (ESC/POS)** |
| No aparece el botón **«Abrir cajón»** | La terminal activa no tiene **La terminal tiene cajón** (`drawerEnabled`) | Habilite el cajón en **Terminales POS** (§2, §5.13) |
| **«Abrir cajón»** deshabilitado con «Abre la caja para abrir el cajón» | No hay sesión abierta en la terminal | Abra caja (§3); el cajón automático y el manual exigen sesión abierta |
| **«No se pudo abrir el cajón: <motivo>»** | El agente o la impresora del cajón fallaron, o el cajón no está conectado; la venta quedó exitosa (si fue automático) | Revise la impresora (`drawerPrinterName`), el agente y el hardware; la apertura ordenada pudo quedar auditada (`POS_DRAWER_OPEN`); use **«Abrir cajón»** o el cajón manual si aplica (§5.13) |
| **400** `La terminal no tiene cajón configurado.` | Se pidió abrir el cajón en una terminal sin cajón | Habilite **La terminal tiene cajón** en la terminal |
| **409** `Abre la caja para abrir el cajón.` | No hay sesión **OPEN** del usuario en la terminal | Abra caja (§3); el cajón se abre con caja abierta |
| **400** `La terminal no abre el cajón automáticamente en cada cobro.` | Se pidió `source: 'sale'` con `drawerOnEverySale = false` | Active **Abrir el cajón en cada cobro** o use **«Abrir cajón»** manual |
| **404** `La factura no es una factura del POS de esta terminal.` (cajón o ticket) | La factura no es del POS de esa terminal o no pertenece a la sesión abierta | Use la factura de la venta de esa terminal/sesión (las **reservas POS** sí se imprimen como ticket; una factura ajena o no POS cae al PDF cuando aplica) |
| **404** `La sesión no es una sesión del POS de esta terminal.` | El Corte X/Z se pidió para una sesión de otra terminal/empresa | Imprima desde la terminal/sesión correcta |
| **409** `El cierre Z requiere una sesión cerrada.` | Se pidió `cierre-z` para una sesión aún abierta | Cierre la caja (§8.3) y recién entonces imprima el Z |
| **409** `El Corte X requiere una sesión abierta.` | Se pidió `corte-x` para una sesión cerrada (ajuste de 2.4: el Corte X solo aplica a la caja abierta; de una cerrada se imprime el Cierre Z) | Abra caja y saque el Corte X; para la sesión cerrada use **Imprimir/Reimprimir cierre (Z)** |
| **400** `La factura (invoiceId) es obligatoria para imprimir un ticket.` / `La sesión (sessionId) es obligatoria para imprimir el Corte X.` / `La sesión (sessionId) es obligatoria para imprimir el Cierre Z.` | Faltó el identificador que exige el trabajo de impresión | Use el flujo del POS (manda `invoiceId`/`sessionId`); si prueba por API, envíelo |
| **«No se pudo generar el Corte X»** / **«No se pudo generar el cierre Z»** | El backend y el PDF de respaldo fallaron | Reintente; si persiste, revise la sesión, la conexión y el log del servidor |
| No se puede imprimir el ticket/X/Z por **agente** y sale por **PDF** | La terminal está en **`BROWSER`**, el formato es **carta/media carta**, o el agente falló (fallback) | Es el comportamiento esperado: carta/media carta siempre van por PDF; para rollo ESC/POS, configure **Agente local (ESC/POS)** y verifique el agente |
| El cajón no se abre con una **Zebra ZPL** | La Zebra ZPL no interpreta el pulso ESC/POS del cajón | Use una impresora compatible ESC/POS o la opción del driver; no hay ZPL en 2.4 (§5.13) |
| La **auditoría** no muestra todas las aperturas de cajón | Se consulta `POS_DRAWER_OPEN` en **Administración → Acceso → Logs de auditoría** (requiere `audit-logs`); se registra la apertura **ordenada** por el backend, no el éxito físico del pulso | Busque el evento `POS_DRAWER_OPEN` con `source` `sale`/`manual`, el motivo y la factura; si el agente falló después, la intención consta y el POS avisó |
| El botón **Corte X** no aparece | No hay caja abierta en la terminal seleccionada. | Abra caja; el Corte X solo aplica con sesión abierta. |
| «No hay ventas menores pendientes de consolidar…» / la consolidación falla | Régimen apagado, cliente genérico sin configurar o nada pendiente. | Revise §11.1; si ya consolidó, no hay nada más que hacer. |
| «Abrí una caja para devolver efectivo desde el POS; si no, devolvé por transferencia.» | Se eligió **Caja (efectivo)** en **Devolver abono** sin una sesión abierta en la terminal. El POS no llama al API y deja el modal abierto. | Abra caja (§3) y repita el reembolso en efectivo, o cambie el destino a **Transferencia (banco)** (no afecta el arqueo). |
| La diferencia de caja no cuadra tras **Devolver abono** en efectivo | El reembolso en efectivo **sí** baja el esperado como movimiento **Reembolso de abono** (`REFUND`); si no aparece en la sesión, probablemente se hizo por **Transferencia** (no crea movimiento) o sin caja abierta, o desde **Tesorería → Pagos Recibidos** (sin sesión POS). | Revise el destino del reembolso y la sesión: en efectivo debe figurar el `REFUND` en el detalle/X/Z; si falta, avise al supervisor. Un `REFUND` no se anula desde caja. |
| «La propina no se admite en ventas a crédito.» / «La propina no se admite en facturas de reserva.» / «La propina no se admite en ventas menores.» (aviso del checkout o 400 del backend) | La propina está **prohibida** en ese tipo de venta: hay un pago a **crédito (fiado)** (aunque sea parcial), la factura es **de reserva** (entrega pendiente) o es una **venta menor**. El checkout deshabilita el bloque con el motivo; si la solicitud la envía igual, el backend la rechaza y la venta no se registra. | Quite la propina (o el pago a crédito si corresponde), cambie a factura directa si la empresa lo permite, o complete la venta sin propina; el carrito se conserva (§5.12). |
| `La propina (tipAmount) debe ser un número mayor o igual a cero.` / `La propina no puede tener más de dos decimales.` / `La propina requiere indicar la forma de pago (cash, card, transfer o qr).` / `La forma de pago de la propina no es válida: use cash, card, transfer o qr.` — **los mismos literales en pantalla y en el backend (400)** | La propina no es un número ≥ 0, tiene más de dos decimales, le falta la forma de pago (con monto > 0, o quedó en blanco) o el método no es `cash`, `card`, `transfer` ni `qr`. En pantalla, el error se muestra en el campo y bloquea **Completar Venta**. | Escriba un monto ≥ 0 con hasta dos decimales y elija **Efectivo**, **Tarjeta**, **Transferencia** o **QR** cuando la propina sea mayor que 0; si la propina es 0, el método se ignora (§5.12). |
| No aparece el bloque **Propina** o está deshabilitado | Hay un pago a **crédito**, la factura es **de reserva** o es una **venta menor** (el motivo se muestra junto al bloque). | Es el comportamiento esperado: quite la propina o la restricción; no es un permiso (§5.12). |
| La **propina en efectivo** no está en el **esperado** o el turno no cuadra por la propina | La propina en efectivo **sí** suma al esperado (apertura + efectivo imputado + `cashTips` + movimientos netos); la de **tarjeta**, **transferencia** o **QR** no. La propina de una factura **anulada** deja de contar. | Revise la **forma de pago de la propina**, que la factura esté **activa** y que la sesión sea la del turno; el **PDF del Corte X/Cierre Z** muestra **Propinas:** y **Propinas en efectivo:**, y la API del detalle publica `tipsTotal`/`cashTips` (§8.4, §10.3). En pantalla el esperado y el **Monto** por método ya la incluyen. |
| La **Nota de Crédito** no revirtió la propina | Es el comportamiento esperado: la NC acredita venta/IVA/CxC, pero **no** revierte la propina; solo la **anulación** de la factura la revierte. | Si corresponde devolver también la propina, anule la factura (dentro del plazo, con supervisor) en lugar de emitir NC (§5.12, §7.3, §7.4). |
| La propina no aparece en **Ventas totales** / `salesTotal` | Es el comportamiento esperado: **Ventas totales** es Σ `total` **sin** propina; la propina se publica aparte en **Propinas** (`tipsTotal`, `cashTips`, `totals.tips`) y en **Por método**. | Mire **Propinas** en el Corte X/Z y en el **Reporte de caja**; **Por método** incluye la propina en su método (§8.4, §10.3). |
| No aparece el cliente genérico/consumidor final | El campo **Cliente genérico** no está configurado o el régimen no está activo. | Configúrelo en Parametrización (§11.1); verifique que sea un cliente activo. |
| **Devolver / Acreditar** → banner **Corrección por anulación**: «Dentro del plazo de anulación (hasta <AAAA-MM-DD>): la corrección es anular la factura. Usá el botón Anular.» y «La Nota de Crédito no se ofrece dentro de este plazo.» | La factura está dentro del plazo legal de anulación: la vía es **Anular**, no la NC. | Cierre el modal (solo ofrece **Cerrar**), pulse **Anular** en la fila y pida las credenciales del supervisor (§7.3). Si la anulación está bloqueada, el mensaje de **Anular** indica el paso que la libera. |
| Banner **No se puede acreditar** con el motivo (por ejemplo «No quedan cantidades por acreditar en esta factura.» o «La factura está anulada: no se puede emitir una nota de crédito.») | El estado de post-venta determinó que la factura no admite NC; si el motivo es el del tope de días, se muestra el mensaje del motor. | Siga el mensaje; el modal no envía la solicitud. |
| Al acreditar: «La factura <código> está dentro del plazo de anulación (hasta el <AAAA-MM-DD>, día <N> del mes siguiente a su emisión, RND 10-0016-17): dentro del plazo la corrección es la ANULACIÓN (revierte el IT); la nota de crédito aplica solo fuera de ese plazo…» | La factura está dentro del plazo (el backend revalida la regla al emitir; <N> es el día configurado, 9 por defecto). | Anule la factura con supervisor (§7.3); si el mensaje añade «La anulación no se puede ahora mismo: …», siga ese paso (por ejemplo, devolver la entrega). |
| Al acreditar: «La factura se emitió hace N días y el plazo para acreditarla es de M días (parámetro «días para la nota de crédito»). Fuera de ese plazo la devolución se registra como un ajuste manual, no como nota de crédito contra la factura.» | Pasó el tope **`creditNoteMaxDays`** (180 días por defecto; `0` = sin límite). | La NC contra esa factura ya no procede; consulte al contador para el ajuste. Si la política de la empresa cambió, revise **«Días para la nota de crédito»** en Parametrización. |
| «La factura está anulada: no se puede emitir una nota de crédito.» / «No se puede crear una nota de crédito desde una factura cancelada» | La factura está **CANCELADA** (aunque su fecha caiga dentro del plazo de anulación: el modal muestra el bloqueo, no la ruta Anular; en la lista las anuladas solo muestran **Ver/Imprimir**). | No se acredita una factura anulada; revise el estado y use la factura correcta. |
| «No quedan cantidades por acreditar en esta factura.» | Ya se acreditó (por NC activas) todo lo vendido en la factura. | No hay nada más que acreditar; si el cliente devuelve mercadería de una **FRV**, la devolución física se registra en **Ventas → Devoluciones** (el POS no la crea). |
| «La cantidad solicitada para "<artículo>" (<solicitado>) supera la disponible por acreditar (<disponible>).» | La cantidad pedida excede el **Disponible** de la línea; puede que otra NC se haya emitido mientras el modal estaba abierto. | Baje la cantidad al disponible; cierre y reabra el modal para recargar las cantidades. |
| «La línea <id> no pertenece a la factura <código>.» / «La línea <id> está repetida en la solicitud.» / «La cantidad de la línea <id> debe ser un número mayor a 0.» | La solicitud de NC trae una línea ajena, repetida o una cantidad inválida (por ejemplo, el modal quedó desactualizado). | Cierre y reabra **Devolver / Acreditar**; seleccione de nuevo las líneas y cantidades. |
| «El motivo de la nota de crédito es obligatorio» | No se escribió el **motivo** al acreditar líneas. | Elija un motivo en **Motivo de la devolución o acreditación** (o **Otro** con su descripción) y reintente. |
| Validaciones del modal: «Selecciona al menos una línea con cantidad mayor a cero.» / «La cantidad a acreditar de <código> no puede superar lo disponible (<n>).» / «El motivo es obligatorio.» / `Describe el motivo cuando elegís «Otro».` / «Ingresa el usuario y la contraseña del supervisor.» | Faltó una cantidad, la cantidad excede el disponible, faltó el motivo o su descripción, o faltaron las credenciales del supervisor. | Complete lo que indica el mensaje; el backend revalida igual al enviar. |
| «Se requiere autorización de supervisor (usuario y contraseña) para esta operación de POS» (400) / «Credenciales del supervisor inválidas» (401) / «El usuario no tiene permisos de supervisor de caja» (403) / «El supervisor no tiene permiso para generar notas de crédito» (403) / «El usuario no tiene permisos de supervisor de caja o no tiene permiso para generar notas de crédito.» (403 sin mensaje) | Faltaron las credenciales, no son de un supervisor activo con `pos:supervisor`, o el supervisor no tiene `sales-credit-notes:create`; el cajero no puede autorizar con las suyas. | Llame a un `POS_SUPERVISOR` (o administrador) activo con permiso de NC; si falta el permiso, asígnelo en **Administración → Roles** (cap. 05). |
| 403 «No tienes permiso para … en pos» al abrir **Devolver / Acreditar**, leer la factura o emitir la NC | El rol no tiene `pos:view` / `pos:create`, o el supervisor no tiene `pos:supervisor` / `sales-credit-notes:create`. | Revise el rol en **Administración → Acceso → Roles** (cap. 05). El `CAJERO` puede abrir el modal y leer la elegibilidad, pero no autorizar la NC. |
| No aparece el botón **Devolver / Acreditar** en la fila | La factura está **anulada** (solo muestra **Ver/Imprimir**) o no es una factura/reserva (es un pedido). | Revise el estado y la pestaña; las anuladas no se acreditan. |
| «El reembolso por transferencia no afecta la caja de la sesión POS» | Se envió `posSessionId` a **Devolver abono** con destino **Transferencia** (por API); el reembolso por transferencia no crea movimiento de caja. | No impute una transferencia a la sesión POS: reembolse sin `posSessionId` (el POS ya no lo envía para transferencia). No hay movimiento que anular. |
| «No se puede imputar un reembolso a una sesión cerrada» | Se intentó registrar un **Reembolso de abono** en una sesión POS **cerrada** (por ejemplo, con una terminal que cambió de sesión). | Use la caja **abierta** de la terminal para el reembolso en efectivo, o reembolse por **Transferencia**; desde **Tesorería → Pagos Recibidos** no se imputa a la sesión. |
| «Los reembolsos de abono no se registran como movimiento manual de caja: se generan al devolver el abono desde el POS» | Se intentó registrar un movimiento de tipo **Reembolso de abono** (`REFUND`) desde el formulario o por API (el selector no lo ofrece; la API lo rechaza). | No se registra a mano: use **Devolver abono** con destino **Caja (efectivo)** y caja abierta; el `REFUND` lo crea el sistema en la misma operación del reembolso. |
| «Sesión de caja no encontrada» / 403 «No tiene permiso para operar en esta terminal POS» al reembolsar en efectivo | La sesión POS no existe o es de otro tenant, o el usuario no está asignado a la terminal de la sesión. | Verifique la terminal/sesión abierta y la asignación del usuario (**TERMINALES POS ASIGNADAS**); recargue el POS. |
| «Los reembolsos de abono no se anulan desde caja: el saldo a favor ya se devolvió al cliente.» | Se intentó anular un movimiento **Reembolso de abono** (`REFUND`) desde caja (la fila no ofrece el botón; la API rechaza la anulación). En la pantalla puede verse el aviso «Los reembolsos de abono no se anulan desde caja; se devuelven desde el POS con «Devolver abono».» | No se anula: el saldo a favor ya se devolvió y el importe sigue restando en el esperado. Si el reembolso fue un error, avise al supervisor; no hay «Anular movimiento» para un `REFUND`. |
| «El importe a devolver debe ser mayor a 0» / «El importe (…) excede el saldo del anticipo (…)» / «El anticipo no tiene saldo disponible» / «Solo se puede devolver un anticipo posteado» / «El pago no es un anticipo: solo el saldo a favor del cliente se devuelve» | El importe de **Devolver abono** no es válido, supera el saldo del abono o el documento no es un anticipo posteado con saldo. | Corrija el importe al saldo disponible; recargue los abonos del cliente; si el saldo cambió, cierre y reabra **Devolver abono**. |
| No aparece el botón **Iniciar cambio (nueva venta)** en el resultado de la NC | La factura estaba **impaga** (la NC solo redujo la deuda y no generó saldo a favor). | Es el comportamiento esperado: el mensaje dice «La Nota de Crédito redujo la deuda de la factura; no generó saldo a favor.»; haga una **venta nueva** normal con los reemplazos. |
| El cambio no calcula la diferencia antes de vender | El POS no tiene pantalla combinada de cambio ni venta automática: el cambio es **asistido** (NC + venta nueva con **Abono del cliente** y la diferencia por los medios del POS). | Siga el recorrido de **Cambio asistido** (§7.4): acredite, pulse **Iniciar cambio (nueva venta)**, agregue los reemplazos, cobre con **Abono del cliente** y la diferencia; si sobra saldo, **Devolver abono**. |
| «Abre la caja para aparcar una venta.» (409) al pulsar **Aparcar venta** | No hay sesión de caja abierta del cajero en la terminal. | Abra caja (§3); retomar y descartar no exigen caja abierta en el backend. |
| No aparece **«Aparcar venta»** o está deshabilitado | Carrito vacío, sin caja abierta, operación en curso o el usuario no tiene `pos:create`. | Agregue artículos, abra caja y revise el rol (§5.10). |
| «El artículo <código> no está disponible para la venta.» / «Los artículos <c1>, <c2> no están disponibles para la venta.» al aparcar | Una o más líneas usan un artículo no vendible. | Quite o reemplace la línea (§5.10). |
| «No se puede retomar la venta en espera porque estos artículos ya no están disponibles para la venta: <códigos>.» (409) | Al retomar, un artículo ya no está disponible; la venta en espera **sigue ACTIVE** (el retomar es todo-o-nada) y el POS no reemplaza su carrito. | Revise los artículos; venda el resto con una venta nueva y **descarte** la venta en espera original, o descártela y rearme el carrito (§5.10). |
| «La venta en espera ya fue retomada.» / «La venta en espera fue descartada.» / «La venta en espera ya fue descartada.» / «La venta en espera expiró.» (409) | La venta en espera cambió de estado o venció por TTL; el POS conserva su carrito y refresca la lista y el contador. | Refresque; si expiró, vuelva a armar el carrito; no se retoma dos veces (§5.10). |
| «No se pudo cargar: <código>» / «No se pudo cargar ninguna línea de la venta en espera…» | El retomar devolvió 200 pero una o todas las líneas no se pudieron resolver (artículo inexistente, inactivo o no vendible); el backend ya consumió la venta en espera. | Revise el carrito; reemplace las líneas o rearme la venta. |
| «Solo un supervisor puede ver las ventas en espera de otros cajeros.» (403) / «La venta en espera pertenece a otro cajero: solo un supervisor puede operarla.» (403) | Se pidió «Ver de otros cajeros» o se operó la venta en espera de otro cajero sin `pos:supervisor`. | Use un `POS_SUPERVISOR` o admin `*:*` de la **misma terminal**; el cajero solo opera las suyas (§5.10, §12). |
| «La venta en espera no existe.» (404) / «No hay ventas en espera en esta terminal.» | La venta no existe o es de otra empresa, o es el estado vacío del ámbito actual. | Refresque la lista; si esperaba la de otro cajero, active «Ver de otros cajeros» (requiere `pos:supervisor`). |
| «No tiene permiso para operar en esta terminal POS» (403) / «Terminal no encontrado» (404) | El usuario no está asignado a la terminal o la terminal no existe/es de otra empresa. | Asigne la terminal (**TERMINALES POS ASIGNADAS**) y verifique que exista y sea de la empresa. |
| «La venta en espera debe tener al menos un artículo.» / «La venta en espera no puede superar los 200 artículos.» / «La nota de la venta en espera no puede superar los 120 caracteres.» (400) y demás validaciones de línea/cliente/total | Solicitud inválida al aparcar (por API o desde el modal). | Corrija el carrito, la nota o el cliente; literales completos en §5.10. |
| No aparece **«Guardar pedido» / «Guardar cotización»** o está deshabilitado | Carrito vacío, sin caja abierta, sin cliente seleccionado, operación en curso o falta `pos:create`. | Agregue artículos, abra caja (§3), seleccione un cliente y revise el rol; lea el tooltip (§5.11). |
| «Abre la caja para guardar un pedido.» / «Abre la caja para guardar una cotización.» (409) / «Abre la caja para convertir la cotización en pedido.» (409) | No hay caja abierta en la terminal al guardar un pedido/cotización o al convertir la cotización en pedido. | Abra caja (§3); la caja no es necesaria para listar, imprimir ni convertir un pedido a venta (sí para cobrarlo). |
| «La validez de la cotización no puede ser anterior a la fecha de la cotización.» (400) | La **Válida hasta** es anterior a la fecha de la cotización. | Corrija la fecha o déjela vacía (§5.11). |
| «La cotización está anulada y no se puede convertir en pedido.» / «La cotización está cerrada y no se puede convertir en pedido.» / «La cotización ya fue convertida en pedido.» / «La cotización no tiene artículos para convertir en pedido.» (409) | La cotización no es convertible (anulada, cerrada, ya convertida o sin líneas). En la lista el botón se deshabilita con su tooltip. | No la convierta de nuevo; si necesita otro pedido, créelo desde el POS o en Ventas (§5.11). |
| «La cotización no es una cotización del POS de esta terminal.» (404) / «El documento no es un documento del POS de esta terminal.» (404) | Se intentó convertir o imprimir un documento que no nació en el POS de la terminal activa. | Use solo documentos de **«Pedidos y cotizaciones»** de la terminal activa; para los demás, Ventas (§5.11). |
| «No hay pedidos ni cotizaciones del POS en esta terminal.» / «No se pudieron cargar los pedidos y las cotizaciones.» | Estado vacío (no es error) o fallo de carga de la lista. | Guarde un documento desde el POS o cambie de terminal; si falló la carga, pulse **Reintentar** (§5.11). |
| «No se pudo guardar el pedido.» / «No se pudo guardar la cotización.» / «No se pudo convertir la cotización en pedido.» / «No se pudo convertir el documento en venta.» / «No se pudo generar el PDF del documento» | Fallback del POS si el backend no envía mensaje, o fallo de la generación del PDF. | Reintente; al guardar, el modal queda abierto y el carrito se conserva; si persiste, revise la conexión/sesión (§5.11). |
| «No se puede facturar un pedido cancelado» (400) / «Stock disponible insuficiente para \"<artículo>\": disponible X, solicitado Y» / «Cantidad excede lo disponible» (400) | Se intentó cobrar un pedido cancelado, o la conversión cotización → pedido no tiene stock/cantidad suficiente. | No facture un pedido cancelado; reponga stock o ajuste la cantidad (§5.11). |
| No aparecen los controles de **lealtad** en el POS (ni chip de puntos, ni cupón, ni canje, ni regalos) | El **programa de lealtad** está apagado (`enabled = false`) o no hay fila de configuración; sin programa el POS se ve **igual que antes** | Actívelo en **Lealtad y promociones** (`/pos-loyalty`, `pos:edit`) con el switch maestro y guarde; recargue el POS (§5.14). No es un error ni un permiso |
| **400** `El programa de lealtad no está habilitado.` | Se envió cupón/puntos/regalo con el programa apagado (por API o con el POS desactualizado) | Active el programa o quite la lealtad; recargue el POS (§5.14) |
| **400** `La lealtad no está disponible en ventas menores.` / `La lealtad no está disponible en facturas de reserva.` | La venta es **venta menor** (Art. 16) o **factura de reserva** (entrega pendiente/FRV) | Quite la lealtad o venda con factura directa/normal; el backend la rechaza igual (§5.14) |
| **400** `Los puntos no están habilitados.` / `Los cupones no están habilitados.` / `Los regalos no están habilitados.` | El módulo respectivo está apagado en la configuración | Active el módulo en **Lealtad y promociones** o quite el cupón/puntos/regalo (§5.14) |
| **400** `El cupón no existe o no está activo.` / `El cupón no está vigente.` | Código mal escrito, cupón inactivo o fuera de `validFrom`/`validUntil` (día calendario del tenant; `validUntil` inclusivo) | Corrija el código, active el cupón o use uno vigente (§5.14, [guía de lealtad](../guides/guia-lealtad-cupones-pos.md) §6) |
| **400** `El cupón requiere una compra mínima de Bs <min>.` | La base de la venta no alcanza `minPurchase` | Suba la compra o quite el cupón |
| **400** `El cupón ya alcanzó su límite de usos.` / `Ya usaste este cupón el máximo de veces permitido.` / `Para usar este cupón se requiere un cliente identificado.` | Se agotó `maxUses`, el cliente agotó `maxUsesPerPartner` o el cupón exige cliente identificado y está el consumidor final | Use otro cupón, otro cliente o seleccione un cliente identificado |
| **400** `El cupón no es acumulable con el canje de puntos.` | `couponStackWithPoints = false` o el cupón tiene `combinableWithPoints = false` | Aplique **cupón o canje**, no ambos |
| **400** `El cupón no puede cubrir el total de la venta.` / `El descuento total de la venta supera el importe de la venta.` | El descuento de cupón (solo o con puntos) dejaría el total en `<= 0` | Baje el valor del cupón o los puntos; el total nunca queda en 0 |
| **400** `Para canjear puntos se requiere un cliente identificado.` | Se pidió canje con consumidor final / sin cliente | Seleccione un cliente identificado |
| **400** `Los puntos no se pueden canjear en ventas a crédito.` | La venta tiene pago a **crédito (fiado)** y `allowRedeemOnCredit = false` (default) | Cobre sin crédito, quite el canje o active **Canjear en crédito** en la configuración |
| **400** `La cantidad de puntos a canjear debe ser un número entero mayor a cero.` / `Debe canjear al menos <min> puntos.` / `Los puntos a canjear deben ser múltiplos de <step>.` | El canje no es entero positivo, no llega a `minRedeemPoints` o no es múltiplo de `redeemStepPoints` | Escriba un entero positivo, ≥ mínimo y múltiplo del paso (default 100) |
| **400** `No hay puntos suficientes (disponibles: <n>).` | El canje pide más que el saldo del cliente | Baje los puntos o consulte el saldo (`Puntos: N`) |
| **400** `Los puntos a canjear superan el máximo permitido para esta venta (máx. <max> puntos).` | El canje supera `maxRedeemPercent` % de la base (default 50 %) | Baje los puntos al máximo informado; el tope es sobre la **base** de la venta |
| **400** `Los regalos manuales no están habilitados.` | `allowManualGift = false` | Active **Regalos manuales** o quite el regalo |
| **400** `El regalo debe indicar un artículo y una cantidad entre 1 y <max>.` / `El regalo debe indicar un motivo (1 a 120 caracteres).` / `El artículo de regalo no existe o no está activo.` | Regalo manual sin artículo, con cantidad fuera de `1..maxGiftQtyPerLine`, sin motivo o con artículo inactivo | Complete el artículo, la cantidad, el motivo y use un artículo activo |
| **400** `El artículo de regalo del cupón no está disponible.` | El artículo de un cupón `GIFT` no está activo/disponible al vender | Revise el artículo del cupón o desactive/quite el cupón |
| **400** `La lista de regalos (gifts) no es válida.` | `gifts` no es un arreglo en el `POST /pos` | Envíe `gifts` como arreglo (o vacío/null si no hay regalos) |
| **400** `La venta debe tener al menos un artículo con importe para aplicar lealtad.` | La venta solo tiene regalos (base 0) | Agregue al menos un artículo con precio; no se vende solo de regalos |
| **403** `Para agregar regalos manuales se requiere autorización de supervisor.` | `manualGiftRequiresSupervisor = true` (default) y la venta no trae credenciales de un supervisor con `pos:supervisor` (ni el cajero tiene `pos:supervisor`) | Pida a un supervisor con `pos:supervisor` que autorice el regalo con sus credenciales; o active `manualGiftRequiresSupervisor = false` si su política lo permite |
| **400/409/404 de cupones** `El código del cupón es obligatorio (3 a 30 caracteres: letras, números, guion o guion bajo).` / `El nombre del cupón es obligatorio (1 a 80 caracteres).` / `El tipo de cupón debe ser "AMOUNT", "PERCENT" o "GIFT".` / `El valor del cupón debe ser mayor a 0 (máximo 100 para porcentaje).` / `El cupón de regalo no lleva valor monetario.` / `El cupón de regalo requiere un artículo y una cantidad entre 1 y <max>.` / `El artículo de regalo del cupón no existe o no está activo.` / `La compra mínima del cupón (minPurchase) debe ser un número mayor o igual a 0.` / `Los usos máximos del cupón (maxUses) deben ser un entero entre 1 y 100000.` / `Los usos máximos por cliente (maxUsesPerPartner) deben ser un entero entre 1 y 1000.` / `La vigencia del cupón no es válida: "validUntil" debe ser posterior o igual a "validFrom".` / **409** `Ya existe un cupón con ese código.` / **409** `El cupón ya tiene canjes registrados; desactívelo en lugar de eliminarlo.` / **404** `Cupón no encontrado` | Datos inválidos al crear/editar un cupón, código duplicado, intento de eliminar un cupón con canjes o cupón inexistente | Corrija el campo que nombra el mensaje; si ya tiene canjes, **desactívelo** (`active = false`) en lugar de eliminarlo (§5.14 y [guía de lealtad](../guides/guia-lealtad-cupones-pos.md) §6 y §14) |
| **400/409/404 de cupones (nuevos)** `Solo el cupón de regalo admite artículo y cantidad de regalo.` / `La vigencia del cupón no es válida: use fechas con la forma AAAA-MM-DD.` / `La descripción del cupón debe ser texto.` / `El filtro active debe ser "true" o "false".` | Artículo/cantidad de regalo en un cupón que no es `GIFT`, fecha mal formada, descripción no textual o `active` inválido en el listado | Corrija el campo que nombra el mensaje (`giftItemId`/`giftQty` solo en `GIFT`; fechas `YYYY-MM-DD`; `active` como `true` o `false`) |
| Al guardar la configuración de lealtad: `El multiplicador de puntos (pointsPerCurrencyUnit) debe ser un número entre 0 y 1000.` / `El valor del punto (pointValue) debe ser un número mayor a 0.` / `La compra mínima para acumular (minPurchaseForPoints) debe ser un número mayor o igual a 0.` / `Los puntos mínimos de canje (minRedeemPoints) deben ser un entero entre 1 y 1000000.` / `El paso de canje (redeemStepPoints) debe ser un entero entre 1 y 1000000.` / `El tope de canje (maxRedeemPercent) debe ser un número entre 1 y 100.` / `La vigencia de puntos (pointsExpiryMonths) debe ser un entero entre 0 y 120.` / `La cantidad máxima de regalo por línea (maxGiftQtyPerLine) debe ser un entero entre 1 y 100.` / `La base de acumulación debe ser "TOTAL" o "SUBTOTAL".` / `El redondeo de puntos debe ser "FLOOR" o "ROUND".` | Un campo de la configuración está fuera de rango o tiene un valor no admitido | Corrija el campo que nombra el mensaje; la tabla de rangos y defaults está en §5.14 |
| Al guardar la configuración de lealtad: `El campo <campo> debe ser booleano.` (p. ej. `El campo enabled debe ser booleano.`) | Un campo booleano recibió un valor que no es booleano | Envíe `true` o `false` |
| **400** `La base de la venta (base) debe ser un número mayor o igual a cero.` | La vista previa (`POST /pos/loyalty/preview`) recibió `base` negativa | Envíe una base ≥ 0; el POS usa la base del carrito |
| **400** `El socio (partnerId) debe ser un número entero mayor a cero.` / `El campo hasCredit debe ser booleano.` | La vista previa recibió `partnerId` inválido o `hasCredit` no booleano | Envíe un entero > 0 y un booleano; el POS los arma solo |
| **400** `El rango de fechas es inválido: "<from>" es posterior a "<to>"` | El reporte de lealtad recibió `from` posterior a `to` | Corrija el rango; `to` es inclusivo y por defecto ambos son hoy |
| **403** `No tienes permiso para … en pos` al abrir **Lealtad y promociones**, guardar la configuración o crear un cupón | El rol no tiene `pos:view` / `pos:edit` | Asigne el permiso en **Administración → Acceso → Roles** (cap. 05); el `CAJERO` trae `pos:view`/`pos:create`/`pos:edit`, pero la configuración es tarea de administración |
| **404** `Socio no encontrado` al consultar el saldo de puntos (`GET /pos/loyalty/partners/:id/balance`) | El socio no existe o es de otra empresa | Verifique el cliente; recargue el POS |
| No se puede **aparcar** una venta con cupón, puntos o regalos | El POS bloquea la venta en espera con lealtad: **`Quita el cupón, los puntos y los regalos antes de aparcar la venta.`** | Quite cupón, puntos y regalos (o cobre la venta) antes de **Aparcar venta** (§5.10, §5.14) |
| **«Selecciona un cliente para aplicar la lealtad.»** (toast) | Se intentó aplicar cupón o puntos sin cliente seleccionado | Seleccione un cliente identificado; el consumidor final no acumula ni canjea |
| **«Ingresa el código del cupón.»** (toast) | **Aplicar** con el campo **Código de cupón** vacío | Escriba el código |
| **«Los regalos manuales requieren autorización de supervisor: autoriza la excepción (supervisor).»** (aviso del checkout) | Hay regalos manuales y la configuración exige supervisor, pero la venta no tiene un supervisor activo (p. ej. cambió el cliente) | Autorice la excepción con credenciales de un supervisor con `pos:supervisor` |
| **«Actualizando la lealtad de la venta…»** / **«La lealtad de la venta no está actualizada: vuelve a aplicar el cupón o los puntos.»** | La vista previa está en curso o quedó obsoleta tras cambiar la base del carrito | Espere o reaplique el cupón/puntos; **Completar Venta** espera a que la lealtad esté al día |
| **«Los pedidos y cotizaciones no usan lealtad: se quitaron el cupón, los puntos y los regalos.»** (toast) | Cambió el modo a **Pedido** o **Cotización** con lealtad aplicada | La lealtad se retira; se aplica al convertir a venta |
| **«La lealtad no está disponible en facturas de reserva.»** / **«La lealtad no está disponible en ventas menores.»** (toast al cambiar el tipo o el carrito) | Cambió el tipo a **Factura con entrega pendiente** o la venta pasó a venta menor con lealtad aplicada | La lealtad se retira y se avisa; vuelva a factura directa/venta normal para aplicarla |
| La **lealtad no revierte** al anular o acreditar, o el saldo de puntos no cambia | La reversión corre en el **motor** al anular la factura o emitir la NC; la **NC parcial** revierte de forma proporcional (`floor(puntos × ratio)`) y solo restaura el cupón con `ratio ≥ 1`; el saldo puede quedar negativo si el cliente ya gastó los puntos | Revise la factura/NC y el `AuditLog` **`POS_LOYALTY_REVERSAL`** (`earnedReversed`, `redeemedRestored`, `couponRestored`); detalle en §5.14 y [guía de lealtad](../guides/guia-lealtad-cupones-pos.md) §11 |
| El **reporte de lealtad** no coincide con el Reporte de caja o no incluye una factura anulada | Son reportes distintos: el de lealtad cuenta **facturas no anuladas** del rango y redenciones `ACTIVE`; la lealtad **no es caja** y no mueve el arqueo ni el efectivo esperado | Use **Lealtad y promociones → Resumen** (o `GET /pos/loyalty/report`) para puntos/cupones/regalos y el **Reporte de caja** para la caja; ver [cap. 10 §5.7](10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja) |
| No aparece el modo **Delivery** en el POS | El programa de delivery está apagado o no configurado (`enabled = false`); no es un permiso | Active **«Habilitar delivery»** en **Delivery → Configuración** (`pos:edit`), guarde y recargue el POS (§5.15) |
| **400** `El delivery no está habilitado.` al crear un reparto | Se llamó al alta con el programa apagado (por API o con la configuración cambiada) | Active el programa en **Delivery → Configuración**; el POS oculta el modo mientras está apagado |
| **409** `Abre la caja para registrar el delivery.` / **409** `Abre la caja para registrar la entrega.` | No hay sesión `OPEN` del usuario en la terminal al crear el reparto o al entregar | Abra caja en la terminal (§3); crear, avanzar, entregar, no entregado y cancelar exigen caja abierta (listar, ver, reportar y comprobante no) |
| **400** `El delivery requiere un cliente identificado.` / **404** `Socio no encontrado` | Se eligió el consumidor final o no hay cliente; o el socio no existe en la empresa | Seleccione un **cliente identificado y activo**; el delivery no se ofrece al consumidor final |
| **400** `La dirección de entrega es obligatoria.` / `El teléfono de contacto es obligatorio para el delivery.` / `La referencia de entrega es obligatoria.` / `La hora prometida no es válida.` / `La hora prometida debe ser futura.` | Falta un dato exigido por la configuración (`requireAddress`/`requirePhone`/`requireReference`) o la hora prometida no es válida/futura | Complete el dato en **«Datos de entrega»** o corrija la hora prometida; los requisitos se cambian en **Delivery → Configuración → Datos de entrega** |
| **400** `La zona de envío no existe o no está activa.` | La zona elegida está inactiva, es de otra sucursal o de otra empresa; o se borró | Elija una zona **activa** de la sucursal del terminal (o global) o pida que la activen/creen en **Delivery → Zonas** |
| **400** `El pedido mínimo para delivery es Bs <min>.` | La base de ítems (sin envío) no alcanza el **pedido mínimo** configurado | Agregue ítems hasta alcanzar el mínimo o pida revisar **«Pedido mínimo (Bs)»** en **Delivery → Configuración → Tarifas**; el envío no cuenta para el mínimo |
| **400** `El envío requiere configurar el artículo de servicio de envío.` / `El artículo de envío no es el configurado para la terminal.` / `El envío no está configurado.` | El envío resultante es `> 0` y falta el artículo de servicio de envío, o se envió un `deliveryFee` con un artículo distinto | Configure un artículo **activo, vendible y no inventariable** en **«Artículo de servicio de envío»**; no envíe `deliveryFee` por API con otro artículo (§5.15, §5) |
| **400** `El delivery solo admite artículos inventariables simples (sin lote, serie ni kit).` | El carrito tiene un artículo con lote/serie, un kit, un servicio o un artículo inactivo/no vendible | Quite la línea o use un artículo **inventariable simple**; la línea de envío es la única de servicio |
| **400** `El delivery debe tener entre 1 y 100 líneas.` / `La línea <n>: la cantidad debe ser un número mayor a cero.` | El reparto quedó sin líneas o con más de 100, o una cantidad no es positiva | Arme el carrito con 1 a 100 líneas y cantidades mayores a cero (§5.15) |
| **404** `Artículo <id> no encontrado` / `Reparto no encontrado` / `Zona de envío no encontrada` / `Repartidor no encontrado` | El artículo, el reparto, la zona o el repartidor no existen en la empresa (o el reparto es de otra empresa) | Recargue el POS/la lista y use registros de su empresa; no reutilice IDs de otra terminal/empresa (§5.15) |
| **400** `El terminal (terminalId) debe ser un entero positivo.` / `La sesión de caja no corresponde a la terminal indicada.` / `El artículo del delivery no es válido.` | El alta no indicó terminal/sesión válida, la sesión es de otra terminal o una línea no trae un `itemId` positivo | Envíe `terminalId` o `posSessionId` de la terminal del reparto y líneas con artículos reales; el POS lo hace solo (§5.15) |
| **400** `El reparto prepago ya está pagado; no se registran pagos al entregar.` / `El reparto no tiene factura asociada.` | Se enviaron pagos en la entrega de un reparto prepago, o el reparto prepago no tiene su factura | No envíe pagos al entregar un prepago (ya está pagado); si falta la factura, revise el alta del reparto y avise al supervisor (§5.15) |
| **400** `El importe del pago debe ser un número mayor a cero con hasta 2 decimales.` / `El importe del envío debe ser un número entre 0 y 100000 con hasta 2 decimales.` | Un importe de pago o de envío no es positivo/válido o tiene más de 2 decimales | Corrija el importe (2 decimales máx.); en el POS se captura desde los campos del modal (§5.15) |
| **400** `El repartidor no existe o no está activo.` | Se asignó un repartidor inactivo o ajeno a la empresa (alta o transición) | Elija un repartidor **activo** de la lista; si ya tiene repartos, no lo elimine: desactívelo (§5.15) |
| **400** configuración inválida (`El campo <campo> debe ser booleano.`, `La política de pago por defecto debe ser "PREPAID" o "COD".`, `Debe habilitar al menos una política de pago (pago anticipado o contra entrega).`, `El pedido mínimo (minOrderAmount) debe ser un número mayor o igual a 0 con hasta 2 decimales.`, `El umbral de envío gratis (freeDeliveryOver) debe ser un número mayor o igual a 0 con hasta 2 decimales.`, `Los minutos prometidos por defecto (defaultPromisedMinutes) deben ser un entero entre 0 y 480.`, `El artículo de envío debe ser un artículo de servicio activo, vendible y no inventariable.`) | Un dato de la configuración o de un maestro de delivery no cumple la regla (por API; la página valida la forma antes con sus propios textos, [guía de delivery](../guides/guia-delivery-pos.md) §18.6) | Corrija el campo que nombra el mensaje en **Delivery → Configuración/Zonas/Repartidores** (§5.15, §3) |
| **400** `El estado solicitado debe ser "PREPARING" o "ON_THE_WAY".` / `El estado del reparto no es válido.` | Se pidió una transición con un estado distinto de `PREPARING`/`ON_THE_WAY` (o un estado inexistente) | Use **Preparar** (`PREPARING`) o **En camino** (`ON_THE_WAY`); entregar/no entregado/cancelar van por sus propias acciones (§5.15) |
| **400** `Los pagos se registran al entregar en un reparto contra entrega.` | Se enviaron `payments` en el alta de un reparto **COD** | Quite los pagos al crear (COD) y cóbrelos en **«Entregar reparto»**; o elija **prepago** si cobra al pedir |
| **400** `Los pagos deben sumar el total de la venta (Bs <total>).` | Los pagos (prepago al crear o COD al entregar) no suman el total; en COD, si el total se recalculó al entregar, los pagos deben ajustarse | Sume exactamente el **Total** que muestra el modal; en COD, si el precio cambió, use el total recalculado |
| **400** `El delivery solo admite pagos en efectivo, tarjeta, transferencia o QR.` | Se intentó pagar el reparto con **crédito (fiado)** o **abono/anticipo** | Use efectivo, tarjeta, transferencia o QR; el reparto no admite crédito ni anticipo |
| **400** `El pago anticipado no está habilitado.` / `El pago contra entrega no está habilitado.` | Se pidió una política que la empresa no admite | Elija una política permitida (o pida a administración habilitarla en **Delivery → Configuración → Políticas de pago**) |
| **400** `La propina al repartidor debe ser un número mayor o igual a cero.` / `La propina al repartidor no está habilitada.` | La propina al repartidor es negativa/no numérica, o se envió con `courierTipEnabled = false` | Escriba un importe `>= 0` con hasta 2 decimales o deje 0; si la empresa no permite propina, no la capture |
| **409** `Transición de reparto no permitida: <actual> → <pedida>.` | Se intentó una transición fuera de la cadena (p. ej. `PENDING → ON_THE_WAY`, o reabrir un terminal) | Siga la cadena **Preparar → En camino → Entregar / No entregado**; cancele solo desde `PENDING`/`PREPARING` (§5.15) |
| **400** `Debe asignar un repartidor antes de despachar.` | `requireCourier = true` y se intentó pasar a **En camino** sin repartidor | Asigne un repartidor **activo** en el alta o en la transición **En camino**; o desactive **«Exigir repartidor para despachar»** |
| **400** `Solo se puede entregar un reparto en camino.` / `Solo se puede marcar no entregado un reparto en camino.` | El reparto no está en `ON_THE_WAY` | Avance a **En camino** antes de entregar/marcar no entregado; un reparto terminal no se reabre |
| **400** `Solo se puede cancelar un reparto pendiente o en preparación.` | El reparto ya está **En camino** (o es terminal) | Un reparto en camino se marca **No entregado** con su motivo; no se cancela |
| **400** `El motivo de no entrega es obligatorio (3 a 120 caracteres).` / `El motivo de cancelación es obligatorio (3 a 120 caracteres).` | Falta el motivo o no tiene entre 3 y 120 caracteres | Escriba un motivo de 3 a 120 caracteres; queda en el reparto y en el `AuditLog` |
| **403** / **401** al anular la factura prepago de un reparto (no entregado o cancelar) | El supervisor no tiene `pos:supervisor` + `sale-invoices:cancel`, o las credenciales son inválidas; si la anulación falla, el reparto **no** cambia de estado | Llame a un supervisor con **`pos:supervisor` + `sale-invoices:cancel`** (o admin `*:*`) y reintente; revise el mensaje del motor de anulación (plazo, período, cobros) |
| El reparto prepago quedó **No entregado/Cancelado** pero la factura sigue activa | La anulación no procedió: el reparto **no** debió cambiar de estado. Si quedó inconsistente, revise el `AuditLog` (`POS_DELIVERY`) y la factura | Verifique que la anulación se completó (factura `CANCELLED`); si no, anule desde **Ventas → Facturas** con las reglas de §7.3 y avise al supervisor |
| El **efectivo esperado** no sube al crear un reparto COD o no incluye la entrega | En **COD** no hay cobro al crear: el cobro se registra **al entregar** en la sesión abierta; en **prepago** el cobro se registra **al crear** en la sesión de creación | Cobre al entregar (COD) o al crear (prepago); revise que la entrega se haya hecho con caja abierta y la sesión sea la del turno (§5.15, [cap. 10 §5.8](10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo)) |
| La **propina al repartidor** no aparece en el arqueo ni en el total de la factura | Es el comportamiento esperado: es **informativa**; no integra total, pagos, factura, asiento ni arqueo (se asume efectivo para el repartidor) | Mírela en el reparto (`courierTipAmount`), en el **Comprobante de entrega** (si `> 0`) y en el **reporte de delivery** (`courierTips`); no la registre como cobro ni movimiento de caja |
| El **reporte de delivery** no coincide con el Reporte de caja o no incluye un reparto cancelado en sus totales | Son reportes distintos: el de delivery es **por reparto**, cuenta `salesTotal`/`deliveryFees`/`courierTips` solo de los `DELIVERED` y excluye los `CANCELLED` de `byCourier`/`byZone`; el de caja es por sesión y de `pos:supervisor` | Use **Delivery → Resumen** para el reparto y el **Reporte de caja** para la caja; §5.15 y [cap. 10 §5.8](10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo) |
| El **«Subtotal» del modal «Datos de entrega»** no coincide con el `subtotal` del listado/detalle o de la factura | Son **dos conceptos**: el modal muestra la **base de ítems con IVA incluido** (Σ `lineTotal`, sin envío); el API publica `subtotal` = **neto sin IVA** + `tax` + `total`; el reporte suma `total` en `salesTotal` y no publica `subtotal` | Use el modal para el **total a cobrar** y el listado/factura para el **desglose fiscal**; `(subtotal + tax) − deliveryFee` = base de ítems con IVA (con envío con IVA incluido o exento). No es un defecto (§5.15) |
| En **COD** el stock no baja al crear el reparto o el artículo aparece sin stock al entregar | Límite declarado: en COD **no hay reserva de stock**; el stock se revalida y descuenta **al entregar**. Si no alcanza, la entrega falla y el reparto sigue `ON_THE_WAY` | Reponga stock y reintente la entrega, o marque **No entregado** con su motivo; use **prepago** si necesita descontar stock al pedir |
| No aparece **«Distancia (km)»** o **«Canal del reparto»** en el modal, o **400** `El canal de apps externas no está habilitado.` / `La tarifa por distancia no está habilitada.` | La opción está apagada en la configuración de **Delivery** (o se envió distancia con la tarifa apagada); **no es un permiso** | Pida a administración activar **«Tarifa por distancia»** o **«Canales externos / apps»** en **Delivery → Configuración** (`pos:edit`, `POS_DELIVERY_CONFIG`) (§5.19) |
| **400** `La distancia en km es obligatoria para calcular la tarifa por distancia.` | La tarifa por distancia está encendida y falta `distanceKm` o es inválida (`<= 0`, `> 9999`, más de 2 decimales) | Escriba la **Distancia (km)** con un número mayor a 0 y hasta 2 decimales (§5.19) |
| **400** `La tarifa por distancia necesita un importe por kilómetro mayor a cero.` al guardar la configuración | Se encendió la tarifa por distancia con **Bs por km extra = 0** | Cargue un importe por km mayor a 0 en **Delivery → Configuración** y guarde (§5.19) |
| **400** `Stock disponible insuficiente …` al crear un reparto COD (con `reserveStockOnCod = true`) | La reserva de stock COD está activa y el disponible no alcanza | Reduzca la cantidad, elija otro artículo con stock o pida revisar el inventario; la reserva **baja el `stockAvailable`** al crear (§5.19) |
| No se puede vender por el POS un artículo reservado por un reparto COD | Es el comportamiento esperado: la reserva **baja el disponible**; el POS la respeta | Entregue o anule/no entregue el reparto para consumir o liberar la reserva (§5.19) |
| **400** `El canal de apps externas no está habilitado.` / falta **App** con `channel = APP` | Se eligió **Canal: APP** con los canales externos apagados, o falta `externalApp` (1..60) / la referencia supera 60 | Use **Canal: POS** o pida habilitar los canales externos; escriba la **App** y acorte la referencia (§5.19) |
| La **propina real** queda **Pendiente** o pasa a **Anulada**; el arqueo no la incluye | La propina real (`courierTipReal = true`) se marca **Pagada** al entregar; al no entregar/cancelar queda **Anulada** (no se cobra); siempre queda **fuera del arqueo** (la cobra el repartidor en efectivo) | Revise el estado en el detalle; no la registre como cobro ni movimiento de caja; una **Pagada** no se revierte (§5.19, [cap. 10 §5.12](10-tesoreria.md)) |
| La **comisión de la app** no suma al total, a la factura ni al arqueo | Es **informativa** por diseño (`appCommissionPct`): no integra total, pagos, factura, asiento ni arqueo | Consúltela en el comprobante, el detalle y el **reporte** (`byChannel`, `commissionAmount`) (§5.19) |
| No encuentro un **pedido** ni una **entrega** del reparto en **Ventas → Pedidos / Entregas** | Es el comportamiento esperado: el reparto **vive en el POS** y **no genera `SalesOrder` ni `DeliveryOrder`** del ERP; su factura es la venta POS normal y sí aparece en **Ventas → Facturas de Venta** | Busque la **factura** en **Ventas → Facturas de Venta** y el reparto en **Delivery → Repartos** (o en el modal **«Repartos»** del POS) |
| El **comprobante** no reemplaza la factura o no se encuentra la factura desde el reparto | El **Comprobante de entrega** es un PDF de entrega/firma y **no** sustituye la factura; con `saleInvoiceId` la referencia | Para el documento fiscal use la **factura** (`invoiceCode`/`invoiceId`); el comprobante se descarga con **«Comprobante»** (`GET /pos/deliveries/:id/receipt`) |
| No aparece el **selector de moneda** en el cobro o el POS no ofrece divisas | El programa está apagado (`enabled = false` o sin fila) o no hay monedas permitidas; **no es un permiso** | Active **«Habilitar cobro multi-moneda»** en **Monedas y tasas → Configuración** (`pos:edit`) y marque las monedas; guarde y recargue el POS (§5.16) |
| La página **Monedas y tasas** muestra el aviso «El cobro multi-moneda está desactivado: el POS cobra solo en moneda local…» | `enabled = false` (o sin fila) | Active el interruptor y guarde; mientras tanto el POS cobra solo en moneda local |
| El POS muestra `Tasa del día pendiente para USD: solo se cobra en moneda local.` | Falta la tasa del día de una moneda habilitada; no es un error de permisos | Cargue la tasa (`exchange-rates:create`) o pida al responsable; la moneda local sigue operando (§5.16) |
| **400** `No existe el tipo de cambio del día entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` | Política **`TODAY`** y no hay tasa con fecha = hoy para `USD → BOB` | Cargue la tasa del día en **Tesorería → Tipos de cambio** o pida al responsable de tasas; o cobre en Bs (§5.16) |
| **400** `No hay tipo de cambio registrado entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` | Política **`LATEST`** y no hay ninguna tasa con fecha `≤` hoy para `USD → BOB` | Cargue una tasa para el par `USD → BOB`; o cobre en Bs (§5.16) |
| **400** `La moneda USD no está habilitada para cobrar en el POS.` | La moneda existe y está activa, pero no está en `currencyCodes` (o el programa está apagado) | Habilite la moneda en **Monedas y tasas → Configuración** (o deje la lista vacía = todas) y guarde (§5.16) |
| **400** `La moneda XXX no existe o no está activa.` | El código no es una moneda del tenant, está inactiva o es de otra empresa | Use una moneda activa del ERP; el POS no inventa monedas (§5.16) |
| **400** `La moneda UFV es una unidad de índice y no se puede usar para cobrar en el POS.` | La moneda es una unidad de índice/ajuste (`isIndexUnit`), no transaccional | Use una moneda transaccional activa; las unidades de índice no se ofrecen para cobrar (§5.16) |
| **400** `El crédito y el abono solo se aceptan en la moneda local.` | Se intentó vender a crédito o aplicar un abono con una divisa | Cobre el crédito/abono en **Bs**; la venta a crédito sigue en moneda local (§5.6, §5.16) |
| **400** `El pago en efectivo en USD no está permitido por la configuración del POS.` | `allowForeignCash = false` y se intentó cobrar en efectivo en divisa | Cobre la divisa por tarjeta, transferencia o QR, o pida habilitar **Permitir efectivo en moneda extranjera** (§5.16) |
| **400** `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` | El efectivo recibido en divisa valorado en Bs (`round((cashReceived ?? amount) × tasa, 2)`) supera `maxForeignCashBase` | Reduzca el efectivo en divisa, complete con otro medio o pida revisar **Tope de efectivo extranjero (Bs)** (`0` = sin tope) (§5.16) |
| **400** `La configuración no permite pagos mixtos en distintas monedas.` | `allowMixedPayments = false` y la venta tiene pagos en más de una moneda | Use una sola moneda en todos los pagos o pida habilitar **Permitir pagos mixtos en distintas monedas** (§5.16) |
| **400** `El delivery solo admite pagos en la moneda local.` | Se envió un pago en divisa en un reparto de delivery | Cobre el delivery en **Bs**; el modo Delivery no admite divisa en 2.7 (§5.15, §5.16) |
| **400** `El efectivo recibido debe ser un número mayor o igual a 0 con máximo 2 decimales.` / `El efectivo recibido (20.00) no puede ser menor que el importe aplicado (20.02).` | El **Recibido** en efectivo es inválido (no numérico, negativo o con más de 2 decimales) o menor que lo aplicado | Escriba un **Recibido** `>= 0`, con hasta 2 decimales, que cubra lo aplicado; el POS precalcula y bloquea (§5.16) |
| **400** `El pago (Bs <pagado>) excede el total de la venta (Bs <total>). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.` / `El pago (Bs <pagado>) es insuficiente para el total de la venta (Bs <total>).` / `La suma de pagos y crédito (Bs <declarado>) no coincide con el total de la venta (Bs <total>).` | La **Σ base** de los pagos no cuadra con el **total** en Bs (sobra un no-efectivo, faltan pagos o el crédito no cuadra) | Ajuste los importes hasta **Restante = 0,00**; el efectivo puede sobrar (se devuelve como vuelto), el no-efectivo no (§5.16). En pantalla: `El pago excede el total.` / `Faltan Bs X por cobrar o asignar a crédito.` |
| **400** `La moneda USD está repetida en la apertura.` / `La moneda USD está repetida en el cierre.` | La apertura o el cierre repite una divisa | Deje una sola fila por moneda en **Fondo en divisas** / **Conteo en divisas** (§5.16) |
| **400** `La moneda local (BOB) no se informa en los saldos por moneda.` | Se incluyó la moneda local en `foreignOpeningBalances` o `foreignClosingBalances` | El fondo y el contado local van en **Saldo inicial en efectivo** / **Efectivo contado**; la lista de divisas es solo de extranjeras (§5.16) |
| **400** `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` (apertura) / **400** `El importe contado en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` (cierre) / **400** `Los saldos por moneda deben ser una lista de {currency, amount}.` | El fondo o contado de una divisa es negativo, no numérico o con más de 2 decimales; o la lista de saldos no tiene la forma `{currency, amount}` | Escriba un importe `>= 0` con hasta 2 decimales en la apertura y en el cierre; el POS arma la lista (§5.16) |
| **400** al guardar la configuración: `La política de tasa debe ser "TODAY" o "LATEST".` / `La política de vuelto debe ser "LOCAL" o "PAYMENT".` / `El campo <campo> debe ser booleano.` / `currencyCodes debe ser una lista de códigos de moneda.` / `El tope de efectivo extranjero debe ser un número mayor o igual a 0 con máximo 2 decimales.` / `La moneda XXX no existe o no está activa.` / `La moneda UFV es una unidad de índice y no se puede usar para cobrar en el POS.` | Un valor de la configuración no cumple la regla; la página valida la forma antes de guardar y el backend revalida | Corrija el campo que nombra el mensaje en **Monedas y tasas → Configuración** (§5.16) |
| En **Tasas del día**: «Ingresa la tasa de hoy para guardar.» / «Ingresa una tasa mayor a cero con hasta 6 decimales.» / «No tienes permiso para cargar ni actualizar tasas (exchange-rates:create / exchange-rates:edit): la tabla es de solo lectura.» | El input de la tasa está vacío o inválido, o el usuario no tiene el permiso de tasas | Escriba una tasa `> 0` con hasta 6 decimales; para cargar/actualizar pida el permiso al administrador (`exchange-rates:create`/`edit`) o cargue en **Tesorería → Tipos de cambio** (§5.16) |
| La tasa se cargó pero la moneda sigue en **«Vencida»** o **«Sin tasa»** | La tasa se cargó con otra fecha (ayer) y la política es `TODAY`; o el par cargado no es `divisa → local`; o no se recargó la pantalla | Cargue la tasa de **hoy** con **origen = divisa** y **destino = local**; si ya existe la de hoy use **«Actualizar tasa»**; recargue (§5.16) |
| El cierre no deja confirmar: falta el contado de una divisa o aparece **400** de moneda | La divisa tiene fondo o actividad en la sesión; o se repitió una moneda / se incluyó la local | Escriba el **contado** de cada divisa (0 si no hay); una fila por moneda y sin la local en **Conteo en divisas** (§5.16) |
| El **efectivo esperado local** bajó por una venta en divisa, o el **esperado en USD** no coincide con lo recibido | Con vuelto en Bs (`LOCAL`), entró la divisa completa y salió el vuelto en Bs (resta del esperado local); con vuelto en la divisa (`PAYMENT`), se descontó el vuelto en USD (queda lo aplicado) | Revise el vuelto y el conteo; el desglose por moneda y `currencyBalances` lo muestran (§5.16) |
| La **diferencia total en Bs** (`totalDifferenceBase`) no coincide con la suma de las diferencias | Se valoriza a la **tasa del día** (informativa): `diferencia local + Σ diferencia divisa × tasa`; la tasa de cada pago puede ser distinta de la de cierre | Revise la tasa de valorización; la diferencia local y la de cada divisa comparan contra el conteo (§5.16) |
| La **anulación** o la **NC** de una venta cobrada en divisa deja el esperado en USD distinto de cero, o la diferencia de caja no aparece en la contabilidad | Es el comportamiento esperado: la divisa **permanece** en caja y el reembolso es en **local** (fila `isRefund` en la anulación total; movimiento `REFUND` local en el reembolso del abono de la NC). La diferencia de caja **no** tiene asiento automático | Verifique la fila `isRefund`/el movimiento `REFUND` y el esperado de la divisa; el valor total neto debe volver al de la apertura. Si la empresa contabiliza la diferencia, use un **asiento manual** (§5.16) |
| El **Reporte de caja** no muestra las divisas o el bloque **«POR MONEDA»** | `byCurrency` y el bloque **«POR MONEDA»** (CSV/PDF) aparecen solo si hay divisas en el rango; sin divisa el reporte es idéntico a 2.6 | Verifique que la sesión tenga pagos, movimientos o fondos en divisa; revise la tabla **Por moneda** o el PDF (§5.16, §10.3) |
| Una **sesión anterior a 2.7** no cuadra con la nueva fórmula | Es el **fallback** declarado: las ventas viejas (sin `PosPayment`) se cuentan por `IncomingPaymentLine` `CASH` de facturas activas; las nuevas por `PosPayment`; una sesión que mezcla suma ambas sin doble conteo | Revise el conteo y los movimientos; no registre ajustes sin explicación (§5.16) |
| La **auditoría** no muestra el cambio de monedas | La configuración deja `POS_CURRENCY_CONFIG` (`UPDATE` con `before`/`after`) y se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría**; los cambios de tasas están en la auditoría del módulo de tipos de cambio | Busque `POS_CURRENCY_CONFIG`; asigne `audit-logs` si el usuario no lo tiene (§5.16) |
| **400** `La zona horaria del tenant no permite resolver el día de la tasa.` | El tenant no tiene una zona horaria válida y no se puede determinar el «hoy» de la tasa | Configure la zona horaria del tenant en **Configuración**; la moneda local sigue operando (§5.16) |
| Al cobrar con **Factura en** una divisa: **400** `La facturación en moneda extranjera no está habilitada.` / `La moneda USD no está habilitada para facturar en el POS.` | La facturación en divisa está apagada, o la divisa no está habilitada / no está en `foreignInvoiceCurrencies` | Active **Facturación en moneda extranjera** en **Monedas y tasas** y marque la divisa en **Divisas facturables**; o facture en moneda local (§5.18) |
| **400** `La factura en moneda extranjera no admite lealtad, propina ni delivery.` / `… no admite precio manual ni descuentos manuales.` / `… no admite factura de reserva.` / `… no admite pedidos de venta.` / `… no admite kits.` / `… no admite lote ni número de serie.` / `… no admite campos personalizados.` | El carrito de una factura en divisa lleva algo que el alcance v1 no admite | Quite la lealtad/propina/delivery/precio manual/descuento manual o el artículo no simple; o facture en moneda local (los descuentos automáticos sí se admiten) (§5.18) |
| **400** `Los pagos de una factura en moneda extranjera deben ser en su moneda.` / `La factura en moneda extranjera no admite pagos con abono del cliente.` | Un pago de la factura en divisa está en Bs u otra divisa, o se agregó **Abono del cliente** | Pague todo en la divisa de la factura; quite el abono (no se admite en la factura en divisa) (§5.18) |
| **400** `El crédito en moneda extranjera no está habilitado.` / `El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.` / `Solo se permite un pago a crédito por venta.` | Crédito en divisa con la opción apagada, sin cliente identificado o con más de una fila a crédito | Active **Permitir crédito (fiado) en moneda extranjera** (`pos:edit`), seleccione un cliente identificado o cobre al contado; deje un solo pago a crédito (§5.18) |
| **400** `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` / `El pago en efectivo en USD no está permitido por la configuración del POS.` | El efectivo recibido en USD supera `maxForeignCashBase` (en Bs equivalentes) o `allowForeignCash = false` | Reciba menos efectivo USD y complete con tarjeta/transferencia/QR, o pida revisar el tope; con efectivo deshabilitado, cobre la divisa por otro medio (§5.18) |
| **400** `El efectivo recibido (5.00) no puede ser menor que el importe aplicado (4.02).` / `El pago (USD 3.00) es insuficiente para el total de la venta (USD 4.02).` / `El pago (USD 5.00) excede el total de la venta (USD 4.02). …` / `La suma de pagos y crédito (USD 4.02) no coincide con el total de la venta (USD 4.02).` | El recibido no cubre lo aplicado o la Σ de pagos/crédito no cuadra con el total **en la divisa** | Ajuste el Recibido (≥ aplicado) y la Σ de pagos al total en USD; puede sobrar solo efectivo (vuelto en USD) (§5.18) |
| Al anular o acreditar una factura en USD: el esperado USD no vuelve a cero o el reembolso no aparece | En 2.7-b el reembolso y la NC son **en la divisa**; la anulación total crea `isRefund` en USD y la NC genera abono en USD | Verifique la fila `isRefund`/abono en USD y el desglose por moneda; el esperado local no cambia por esas filas (§5.18) |
| La CxC en USD no aparece en la revaluación o no cuadra | La revaluación toma las cuentas monetarias de balance con saldo en la moneda del sistema (USD) de asientos POSTED; la CxC en Bs no entra | Revise las cuentas revaluables, la fecha de revaluación y los mapeos `EXCHANGE_GAIN`/`EXCHANGE_LOSS`; la CxC en Bs no se revalúa (§5.18) |
| No aparece el botón **«Contingencia»** ni el indicador de conexión | La contingencia está apagada (`enabled = false` o sin fila) o falta el cliente de contingencia; **no es un permiso** | Active **«Habilitar contingencia offline»** y configure el **cliente de contingencia** en **Contingencia offline** (`/pos-offline`, `pos:edit`); guarde y recargue el POS (§5.17) |
| Al entrar a contingencia: **«Abre la caja antes de pasar a contingencia.»** | No hay sesión de caja abierta en la terminal | Abra la caja en el POS (§3); la venta offline pertenece a la sesión abierta cacheada (§5.17) |
| Al entrar a contingencia: **«No hay catálogo de contingencia en este navegador: conéctate una vez y actualiza el catálogo.»** | Este navegador no tiene catálogo cacheado | Conéctese, abra `/pos-offline` y pulse **«Actualizar catálogo»**; sin red no se puede vender (§5.17) |
| El POS bloquea el cambio de terminal con **«Sincroniza las ventas de contingencia pendientes antes de cambiar de terminal.»** | La terminal actual tiene cola local pendiente en este navegador | Sincronice (y resuelva los conflictos) antes de cambiar de terminal; o descarte con supervisor (§5.17) |
| **«Sincroniza las N ventas pendientes antes de salir de contingencia.»** | Se intentó **«Salir de contingencia»** con ventas pendientes | Sincronice la cola o descarte con supervisor; con la cola vacía puede salir (§5.17) |
| Al cerrar caja: **«Hay N ventas de contingencia pendientes de sincronizar en esta terminal; sincronízalas antes de cerrar la caja.»** | La terminal tiene cola local pendiente en este navegador | Sincronice y resuelva los conflictos; el cierre se bloquea hasta que la cola quede vacía (§5.17, §8.3) |
| **«Se agotó la numeración de contingencia del día.»** | La secuencia diaria `CONT-…` superó **9999** | Espere al día siguiente o use otra terminal; no edite la secuencia salvo que administración lo indique (§5.17) |
| **400** `La contingencia offline no está habilitada en el POS.` / `Falta configurar el cliente de contingencia.` | Se llamó al bootstrap/sync con la contingencia apagada o sin `partnerId` | Active y configure la contingencia en `/pos-offline`; el POS oculta el botón mientras está apagada (§5.17) |
| **400** `El cliente de contingencia no existe o no está activo.` / `El cliente de contingencia debe ser un cliente (CLIENT o BOTH).` / `Para habilitar la contingencia hay que configurar el cliente de contingencia.` | El cliente de contingencia es inválido, inactivo o no es un cliente; o se habilitó sin cliente | Elija un socio **activo CLIENT/BOTH** y guarde; sin cliente no se habilita (§5.17) |
| **400** `El tope por venta debe ser un número mayor o igual a 0 con máximo 2 decimales.` / `El máximo de ventas pendientes debe ser un entero entre 1 y 500.` / `La antigüedad máxima debe ser un entero entre 0 y 720 horas.` | Un valor de la configuración de contingencia no cumple el rango | Corrija el campo que nombra el mensaje en **Contingencia offline → Configuración** (`0` = sin tope / sin límite) (§5.17) |
| **400** `El lote de sincronización debe tener entre 1 y 50 ventas.` | El lote de sync llegó vacío o con más de 50 ventas | El POS arma lotes de hasta 50; si llama por API, respete el rango (§5.17) |
| **403** `No tiene permiso para vender en esta terminal POS.` al sincronizar | El `terminalId` del request no está asignado al usuario | Use la terminal asignada; revise **TERMINALES POS ASIGNADAS** (§5.17) |
| Una venta en conflicto queda en la cola con su código (`PRICE_CHANGED`, `TAX_CHANGED`, `STOCK_INSUFFICIENT`, `SESSION_CLOSED`, `ITEM_UNAVAILABLE`, `LIMIT_EXCEEDED`, `EXPIRED`, `TOTALS_MISMATCH`, `PAYMENT_MISMATCH`, `PAYMENT_NOT_ALLOWED`, `INVALID_SOLD_AT`, `INVALID_OFFLINE_CODE`, `OFFLINE_CODE_DUPLICATED`, `DISCARDED`) | El backend no emitió la venta por una regla de negocio; el detalle está en el mensaje y `details` | Revise la tabla completa de conflictos en §5.17: reintentar (tras corregir stock), **aceptar el snapshot** / **reasignar** / **descartar** con supervisor según el código; el lote sigue con las demás |
| **`PRICE_CHANGED`** capturado al sincronizar | Cambió el precio o un descuento automático entre el snapshot y el sync | **«Aceptar precio (supervisor)»** con `pos:supervisor` + `sales:price-override` (emite al precio del snapshot con `priceOverride`) o **descartar** con supervisor (§5.17) |
| **`TAX_CHANGED`** capturado al sincronizar | Cambió el indicador fiscal del artículo | **«Aceptar precio (supervisor)»** si el indicador del snapshot sigue activo (`pos:supervisor` + `sales:price-override`); si ya no está activo → solo **descartar** (`El indicador fiscal del snapshot ya no está activo; no se puede aceptar el precio de contingencia.`) (§5.17) |
| **`STOCK_INSUFFICIENT`** al sincronizar | Al sincronizar no alcanza el stock físico del almacén (no se permite negativo) | Ingrese/ajuste stock y pulse **«Reintentar»** → `SYNCED`; o **descartes** con supervisor (§5.17, §11) |
| **`SESSION_CLOSED`** al sincronizar | La sesión abierta cacheada se cerró antes del sync (desde otra pantalla/terminal) o la sesión no es de la terminal | **«Reasignar a caja abierta (supervisor)»** si hay sesión `OPEN`; si no hay caja abierta, ábrala y reasigne, o **descarte** con supervisor (§5.17, §8.3) |
| **`SESSION_CLOSED`** `La venta no indica su sesión de caja.` | La venta en la cola no tiene `sessionId` | Descartar con supervisor; la venta offline se guardó sin sesión (§5.17) |
| **`ITEM_UNAVAILABLE`** `El artículo <code> ya no está disponible para vender.` | El artículo se desactivó o pasó a kit/lote/serie antes del sync | Solo **descartar** con supervisor; corregir el maestro y volver a vender online (§5.17) |
| **`LIMIT_EXCEEDED`** `La venta supera el tope permitido para contingencia (Bs <tope>).` / **`EXPIRED`** `La venta de contingencia supera la antigüedad máxima permitida (N h).` | El total supera el tope configurado (p. ej. el tope se bajó después) o la venta supera la antigüedad máxima | Solo **descartar** con supervisor; revise el tope o la antigüedad en `/pos-offline` (§5.17) |
| **`TOTALS_MISMATCH`** `Los totales de la venta de contingencia no cuadran con sus líneas.` / **`PAYMENT_MISMATCH`** / **`PAYMENT_NOT_ALLOWED`** / **`INVALID_SOLD_AT`** / **`INVALID_OFFLINE_CODE`** / **`OFFLINE_CODE_DUPLICATED`** | Tamper/corrupción de la cola, pago inválido o método no permitido, fecha inválida/futura, código con formato inválido o duplicado | Solo **descartar** con supervisor; no edite la cola ni el `localStorage` a mano; revise el reloj del equipo, los métodos permitidos y la secuencia de la terminal (§5.17) |
| **`DISCARDED`** `La venta fue descartada con supervisor.` al reenviar | La venta ya estaba descartada en el servidor | No reintente: quítela de la cola; no habrá factura (§5.17) |
| **`SUPERVISOR_REQUIRED`** / **`SUPERVISOR_INVALID`** / **`SUPERVISOR_FORBIDDEN`** al aceptar, reasignar o descartar | Faltan credenciales de supervisor, son inválidas o el supervisor no tiene el permiso (`pos:supervisor` + `sales:price-override` para aceptar; `pos:supervisor` para reasignar/descartar) | Llame a un supervisor con el permiso o a un admin `*:*`; un cajero o un vendedor con solo el permiso específico no autoriza (§5.17) |
| **409** `La venta ya fue sincronizada (factura <code>); no se puede descartar.` | Se intentó descartar una venta `SYNCED` | Ya tiene factura: no se descarta; si corresponde, anúlela o emita NC online (§5.17) |
| **409** `El código de contingencia ya está registrado para otra venta.` / **400** `El motivo del descarte es obligatorio.` | El `offlineCode` pertenece a otro `clientUuid`, o falta el motivo (o supera 200) | Revise la cola/duplicados; descarte con supervisor la venta que corresponda y escriba un motivo de 1 a 200 caracteres (§5.17) |
| Resultado **`ERROR`** de una venta o fallo de red al sincronizar | Fallo inesperado de esa venta o corte de red; la venta queda `PENDING` | Pulse **«Reintentar»**; si persiste, avise al supervisor y revise los logs con el `requestId`; un fallo de red no marca conflicto (§5.17) |
| El **comprobante de contingencia** no tiene número de factura o no aparece en Ventas | Es el comportamiento esperado: `CONT-…` **no es documento fiscal** ni factura; la factura se emite al sincronizar | Entregue el comprobante al cliente y, cuando la venta esté `SYNCED`, imprima la **factura** desde el POS o Ventas; consulte `/pos-offline` → **Ventas de contingencia** (§5.17) |
| La factura sincronizada no coincide con el comprobante o el esperado no incluye la venta offline | El sync pudo quedar con conflicto (`PRICE_CHANGED`, `STOCK_INSUFFICIENT`, `SESSION_CLOSED`, ...) o la venta sigue pendiente; una venta descartada no tiene factura | Revise la cola y el conflicto en `/pos-contingency` o `/pos-offline`; resuélvalo o descártelo; el esperado solo sube con la venta sincronizada (§5.17) |
| No se puede **cerrar caja** o el **esperado** no cuadra con el efectivo contado tras una contingencia | La venta offline no está en el esperado hasta sincronizar; o se cerró la sesión original y la venta se reasignó a la caja abierta | Sincronice primero; si la sesión original se cerró, reasigne a la caja abierta con supervisor y concilie el efectivo en la sesión destino; una venta descartada no suma (§5.17) |
| La venta offline se cobró en **efectivo** y el cajón tiene más efectivo que el esperado | El esperado del servidor no sube hasta sincronizar | Sincronice la venta: el cobro entra a la sesión destino y el esperado sube el total (recibido − vuelto); luego cuente y cierre (§5.17) |

---

## 14. Checklist de cierre de caja

1. **Revise las ventas del turno** en la sesión (y las anulaciones/NC del turno, si las hubo).
   Identifique las ventas **con crédito (fiado)**: son facturas **Abiertas** con saldo en CxC y
   **no** suman al efectivo esperado; queden pendientes para cobrarlas en **Cobros** (no desde el
   POS). Las ventas con **QR** están en el desglose por método, pero **no** en el cajón.
   Las ventas con **descuento manual** o **precio manual autorizado** quedan trazadas en
   `AuditLog` (líneas, `%`/tope, precio original → autorizado, motivo y autorizador): si hay una
   diferencia o un reclamo, el supervisor puede revisar quién autorizó y por qué; el descuento y el
   precio cambian el total y por tanto lo cobrado, no el arqueo por sí mismos.
   Revise también las ventas **con propina**: la propina es **aparte** del total de la factura y
   se cobra por su forma de pago (**Efectivo**, **Tarjeta**, **Transferencia** o **QR**); la
   **propina en efectivo** suma al esperado y la de los demás medios se concilia por su método
   (§5.12). La propina **no** está en **Ventas totales**; el **PDF del Corte X/Cierre Z** muestra
   **Propinas:** y **Propinas en efectivo:** y el **Monto** del desglose la incluye en su método.
   En la **pantalla** del detalle/cierre no hay una fila «Propinas» aparte; la API expone
   `tipsTotal`/`cashTips`.
   Revise también las ventas **con lealtad**: **Descuento cupón** y **Descuento puntos** ya
   bajaron el total y el IVA, el **canje** no es un cobro, y los **regalos** van a precio 0 pero
   **mueven stock y cuestan** (COGS). La **lealtad no cambia el arqueo ni el efectivo esperado**
   (puntos y cupones son descuentos, no plata): para verla use **Lealtad y promociones →
   Resumen** (§5.14) y el **Reporte de caja** sigue sin cambios
   ([cap. 10 §5.7](10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja)).
2. **Ventas en espera y pedidos/cotizaciones del POS:** abra **«En espera (N)»** y revise las ventas
   en espera de la terminal. Las que no se van a cobrar, **descártelas**; las que se retomarán,
   déjelas para cuando vuelva a abrir (si no vencen). **No se suman** al arqueo, al esperado, a las
   ventas del turno ni al reporte, y **cerrar caja no las borra**; el cierre no cambia por ellas. Si
   retoma y completa una venta, recién entonces se registra como cualquier venta del POS (§5.10,
   cap. 10 §5.3). Los **pedidos y cotizaciones del POS** (§5.11) tampoco se suman al arqueo ni al
   reporte y no se borran al cerrar; revise en **«Pedidos y cotizaciones»** los que quedaron
   pendientes de convertir a venta (el cobro y la factura se registran al convertirlos y cobrarlos).
3. **Repartos de delivery:** revise en **Delivery → Repartos** (o en **«Repartos»** del modo
   Delivery) los repartos del turno/terminal: los que quedaron **En camino** sin entregar, los
   **No entregados** con su motivo y los **Cancelados**. El **prepago** ya impactó el arqueo en la
   **sesión en que se creó**; el **COD** impacta **al entregar** en la sesión abierta (un reparto en
   camino sin entregar **no** tiene su cobro en el arqueo). La **propina al repartidor** es
   informativa y **no** entra al arqueo ni a la factura. Revise el **reporte de delivery** (totales,
   por repartidor y por zona) aparte del Reporte de caja: los repartos **no** tienen `corte X/Z`
   propio (§5.15, [cap. 10 §5.8](10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo)).
4. **Cobro en divisa y caja por moneda:** si la empresa usa el cobro multi-moneda, revise en el
   detalle/bloque **«Saldos por moneda»** el **esperado por moneda**, el **contado por divisa**, la
   **diferencia por moneda** y su equivalente en Bs (`totalDifferenceBase`); el conteo de una
   divisa **no se compensa** con Bs y la valorización es informativa (tasa del día). Confirme que
   las **anulaciones/NC** de ventas cobradas en divisa dejaron el reembolso en **local** (fila
   `isRefund` / movimiento `REFUND`) y la divisa en caja. Las ventas **anteriores a 2.7** se
   cuentan por el fallback legacy; las nuevas por `PosPayment` (sin doble conteo). La diferencia de
   caja **no** tiene asiento automático (§5.16,
   [cap. 10 §5.9](10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda)).
5. **Movimientos de caja:** confirme que todos los **ingresos, egresos, retiros y entregas de
   turno** del turno estén registrados, con su motivo y (si corresponde) su cuenta de
   contrapartida y autorización. Revise también los **reembolsos de abono** (`REFUND`): los crea
   **Devolver abono** en efectivo con caja abierta y **no se anulan** desde caja (§4.7). Si un
   movimiento normal se registró mal, **anúlelo con supervisor antes de cerrar**: un movimiento no
   se edita ni se borra.
6. **Ventas menores:** si usa el régimen, abra **Cerrar caja**, revise **Ventas menores del día**
   y pulse **Consolidar** si hay pendientes; confirme que no queden ventas menores sin consolidar.
7. **Cuente el efectivo físico** del cajón (billetes y monedas de **cada moneda**: Bs y las
   divisas con fondo o actividad) y tenga los importes a mano. Con **arqueo ciego** activo, cuente
   **sin** consultar el esperado (ni el local ni el de las divisas).
8. Abra **Sesiones POS**, localice la sesión abierta de su terminal y pulse **Cerrar caja**.
9. Escriba el **saldo final contado**.
   - Con **arqueo visible**: revise el **esperado** y la **vista previa de la diferencia** antes
     de confirmar (y, si hay divisas, el bloque **«Saldos por moneda»**).
   - Con **arqueo ciego**: el modal solo pide **Efectivo contado** y el **Conteo en divisas**, y
     muestra el aviso; el esperado y la diferencia se publican al cerrar.
   - Con **divisas**: además del contado local, escriba el **Conteo en divisas** (una fila por
     divisa con apertura o actividad; el contado de una divisa omitida se toma **0**).
10. Si la diferencia **no es cero**, identifique la causa antes de cerrar: vuelto mal dado,
   movimiento de caja faltante o mal registrado, reembolso de abono en efectivo no registrado
   (debe figurar como **Reembolso de abono**), **propina en efectivo** no cobrada o cobrada por
   otro medio (la propina en efectivo debe figurar en el esperado y en **Propinas en efectivo:**
   del PDF del X/Z; la de tarjeta/transferencia/QR no entra al cajón), cobro no registrado,
   conteo. Con **divisas**, revise la **diferencia por moneda** (el faltante de USD no se compensa
   con un sobrante de Bs) y el vuelto en Bs de los pagos en divisa con `LOCAL`. Anote la
   explicación para el supervisor.
11. Confirme **Cerrar caja**. El sistema recalcula y persiste el arqueo (local y por moneda); se
    abre el **detalle** de la sesión cerrada.
12. Pulse **Imprimir cierre (Z)** (primera impresión, sin sello) y guarde/archive el PDF del turno.
    El Z sale en el **formato del terminal** (**Rollo**, **Carta** o **Media carta**; sin formato
    configurado, **rollo**): con **agente local** y rollo va a la impresora térmica (**«Cierre Z
    enviado a la impresora»**); si no, se abre el **PDF**; si el agente falla, se abre el PDF con el
    aviso de fallback (§5.13). Si necesita otra copia, use **Reimprimir cierre (Z)**: la copia
    lleva el sello **REIMPRESIÓN N° …** y queda trazada (§8.5).
13. **Impresión y cajón:** confirme que el ticket y el Z salieron por el transporte configurado o,
    si falló, que quedó el **PDF equivalente** y el aviso (la caja **no** se bloquea). Si la
    terminal tiene cajón, revise en **Administración → Acceso → Logs de auditoría** las aperturas
    **`POS_DRAWER_OPEN`** del turno (**«Apertura de cajón por cobro»** automáticas y **«Apertura
    manual de cajón»** manuales, con su factura y terminal): es **trazabilidad**, no un movimiento
    de caja; **abrir el cajón no cambia el arqueo ni el esperado** (§5.13, cap. 10 §5.6).
14. Verifique en el detalle: **ventas totales**, **efectivo esperado** (con movimientos,
    incluidos los **reembolsos de abono**), **contado**, **diferencia**, **movimientos de caja**
    y **desglose por método** (efectivo, tarjeta, transferencia y **QR**; el crédito y el abono no
    aparecen como método). Si hubo propina, revise en el **PDF del Z** **Propinas:** y
    **Propinas en efectivo:** y que el esperado incluya la propina en efectivo (en pantalla, el
    esperado y el **Monto** del desglose ya la incluyen; no hay una fila «Propinas» aparte).
    Con **divisas**, revise el bloque **«Saldos por moneda»** (apertura, esperado, contado,
    diferencia, tasa y equivalente Bs), la **diferencia total en Bs** (`totalDifferenceBase`) y
    que los movimientos en divisa figuren con su moneda; en el **PDF del Z**, el bloque
    **«Saldos por moneda»** con las **Tasas aplicadas**. Revise **Impresiones**/**Reimpresiones** y
    la **última reimpresión**.
15. Compruebe que la sesión figura como **Cerrada** en el listado y que no queda ninguna sesión
    abierta en la terminal. Para el siguiente turno, abra una **nueva** sesión con su saldo
    inicial.
16. Si hay diferencia o alguna operación fuera de lo normal, entréguela al supervisor con el PDF
    del Z y la observación escrita. Si alguien reimprimió el Z, el sello y la traza indican quién
    y cuándo.
17. **Contingencia offline (2.9):** si el turno operó sin red, abra **«Ventas pendientes»** en
    `/pos-contingency` (o la **cola local** en `/pos-offline`) y **sincronice** antes de cerrar:
    la cola debe quedar **vacía**. Revise cada conflicto y resuélvalo (reintentar tras reponer
    stock, **aceptar el snapshot** con supervisor, **reasignar** a la caja abierta o **descartar**
    con supervisor y motivo); no cierre caja con ventas pendientes (el POS lo bloquea). Verifique
    que cada venta `SYNCED` tenga su **factura** (el comprobante `CONT-…` **no** es factura) y que
    el **esperado** incluya las ventas en efectivo sincronizadas (el esperado solo sube al
    sincronizar); una venta reasignada entra a la **sesión destino**, no a la cerrada. Revise
    `/pos-offline` → **Ventas de contingencia** (facturas, descartes, autorizadores) y la
    auditoría `POS_OFFLINE_SYNC`/`POS_OFFLINE_DISCARD`. Si el equipo se reemplaza o se limpia el
    navegador, **sincronice primero** (§5.17).

18. **Facturación en moneda extranjera (2.7-b):** si el turno facturó en divisa, revise que el
    **esperado en USD** cuadre (recibido − vuelto en USD − reembolsos en USD + movimientos en USD)
    y que el **esperado local** no se haya movido por ese efectivo; que las **ventas totales**
    incluyan el **equivalente base** de esas facturas (`totalInBaseCurrency`); que una factura a
    **crédito en USD** no haya sumado efectivo (es **CxC ME**); y que las anulaciones/NC en USD
    tengan su reembolso/abono en **USD**. Cuente los billetes de USD por separado y cierre la
    divisa con su **contado**; la valorización en Bs es informativa (§5.18).
19. **Delivery avanzado (2.6-b):** si el turno usó alguno de los interruptores nuevos, revise:
    **propina real** → las `PAID` (cobradas en efectivo por el repartidor) no están en el arqueo
    ni en `payments` y las `PENDING` de repartos no entregados/cancelados quedaron `VOID`;
    **reserva de stock COD** → los repartos entregados la consumieron (`CONSUMED`) y los
    anulados/no entregados la liberaron (`RELEASED`), con el disponible coherente; **tarifa por
    distancia** → el envío facturado incluye `distanceSurcharge` y el re-precio del COD cuadró con
    los pagos; **canal APP** → la comisión (`commissionAmount`) quedó solo informativa en el
    reporte (`byChannel`), sin sumar a `salesTotal` ni al arqueo (§5.19, cap. 10 §5.12).

---

## 15. Lo que todavía no está (Fase 2 y límites declarados)

Con el **Incremento 1.4** queda **cerrada la Fase 1** del POS genérico estándar y la **Fase 2 está
en curso**: los **Incrementos 2.1 «Venta en espera»** (§5.10), **2.2 «Pedido y cotización desde
el POS»** (§5.11), **2.3 «Propina en el cobro»** (§5.12), **2.4 «Impresión y cajón»** (§5.13),
el **2.5 «Lealtad, cupones y regalos»** (§5.14), el **2.6 «Delivery»** (§5.15) y su ampliación
**2.6-b «Delivery avanzado»** (§5.19), el **2.7 «Cobro en moneda extranjera y caja por moneda»**
(§5.16), su ampliación **2.7-b «Facturación en moneda extranjera»** (§5.18) y el **2.9 «Offline /
contingencia»** (§5.17) ya están implementados. Para evitar expectativas
equivocadas, esto **no** está disponible en la
versión actual (Fase 0, incrementos 1.1 «caja completa», 1.2-a «post-venta financiera», 1.2-b
«post-venta física y reembolsos», 1.3-a «cobro con pago parcial, crédito/fiado y QR», 1.3-b
«cliente y descuentos», 1.4 «terminal, roles y reportes», 2.1 «venta en espera», 2.2 «pedido y
cotización desde el POS», 2.3 «propina en el cobro», 2.4 «impresión y cajón», 2.5 «lealtad,
cupones y regalos», 2.6 «delivery», 2.6-b «delivery avanzado», 2.7 «cobro en moneda extranjera y
caja por moneda», 2.7-b «facturación en moneda extranjera» y 2.9 «contingencia offline»):

| Capacidad | Estado / alternativa |
|---|---|
| **Devolución física de una FRV** desde el POS | No se crea desde el POS: se registra en **Ventas → Devoluciones** (ancla la **entrega**). El POS solo acredita lo financiero |
| **Reembolso en tarjeta** desde el POS | No implementado; **Devolver abono** admite **Caja (efectivo)** o **Transferencia (banco)** |
| **Pantalla combinada de cambio** que calcule la diferencia antes de vender y emita una **venta automática** | No implementada: el cambio es **asistido** (NC + venta nueva con **Abono del cliente** y la diferencia por los medios del POS) |
| **Anular una NC** desde el POS | No; la anulación de NC se hace en **Ventas → Notas de Crédito** |
| **Botón «NC total»** directo (sin elegir líneas) | No hay uno aparte: la **NC total** se logra con **Seleccionar todo** en **Devolver / Acreditar** (si no había acreditaciones previas) |
| **Anular un movimiento `REFUND`** desde caja | No: el saldo a favor ya se devolvió al cliente; no hay «Anular movimiento» ni acepta la API |
| **Devolver abono en efectivo sin caja abierta** | No desde el POS; use **Transferencia (banco)** o abra caja |
| **Integración bancaria del QR** (confirmación automática de la acreditación, conciliación automática) | No existe: el POS **registra** el pago con su referencia y la conciliación es **manual** con el extracto. El QR usa el **mapeo de Banco**; **no** hay cuenta contable QR propia |
| **Cobrar desde el POS el saldo pendiente** de una factura con crédito | No en este incremento: se cobra en **Tesorería → Pagos Recibidos** aplicándolo a la factura (cap. 10 §2) |
| **Edición de la ficha del socio, cupos y datos completos** desde el POS | No: el POS solo **crea el mínimo** con «+ Nuevo cliente» (nombre/NIT/teléfono/email, sin cupo, cuentas, tipo ni condiciones) y **no** edita el maestro; el cupo (**Límite de crédito**) y el resto de la ficha se editan en **Datos Maestros → Partners** (cap. 04) |
| **Anticipo nuevo o financiación en cuotas** desde el POS | No: **Abono del cliente** solo aplica un anticipo existente; los anticipos se crean en **Cobros** y los términos de pago son los de la factura/ERP |
| **Devolución de un pago QR** | No: **Devolver abono** admite **Caja (efectivo)** o **Transferencia (banco)**; el QR no es un destino de reembolso |
| **Política `warn` que bloquee** | No: `warn` avisa y **permite**; bloquea **`block`**; `off` **no evalúa** el cupo |
| **Tope de descuento por cajero individual** | No: el ajuste **Tope de descuento manual por cajero (%)** (`posLineDiscountMaxPct`) es **por empresa (tenant)**; el nombre describe que mide el descuento manual del cajero. Ampliable en un incremento futuro |
| **Descuento manual de cabecera desde el POS** | No: el POS solo captura descuento **manual de línea**; el descuento de cabecera de los documentos del ERP (cotizaciones/pedidos/facturas) no se captura en el POS y su política (`headerDiscountMaxPct`) es aparte |
| **Columnas de auditoría del precio manual en la factura** | No: el precio original (resuelto), el autorizado, el motivo y el autorizador quedan en `AuditLog` (`priceOverrides`); no se agregan columnas a la factura. El ticket/PDF muestra el precio autorizado |
| **Edición del maestro de socios desde el POS** | No: el alta rápida solo crea el mínimo; editar la ficha, el cupo o las cuentas se hace en **Datos Maestros → Partners** |
| **Filtro dedicado por método de pago** en el Reporte de caja | No se implementó: el desglose **Por método** ya muestra todos los métodos presentes (Efectivo, Tarjeta, Transferencia, QR, etc.); no hay un selector «Método» |
| **Drill-down y reimpresión desde el Reporte de caja** | No: el reporte no abre la sesión ni reimprime su Corte X/Cierre Z; para el detalle o la reimpresión, abra la sesión en **Sesiones POS** |
| **Plan de cuentas propio del POS, o cuentas por terminal / caja física** | No: el POS usa el **plan de cuentas de la empresa** y los mapeos/maestros de siempre. La **Caja** es **una sola por empresa** (mapeo `INCOMING_PAYMENT / CASH`); la **terminal** no define cuentas (solo almacén, serie y formato). Ver §4.2 y la [guía de parametrización de cuentas](../guides/guia-parametrizacion-cuentas.md) §3 |
| **Autoautorización de excepciones sin supervisor** (crédito, descuento sobre el tope o precio manual) | No: toda excepción exige un **autorizador supervisor** (`pos:supervisor` + el permiso específico; admin `*:*` pasa). Un vendedor con solo el permiso específico (p. ej. `USER` con `discounts:authorize` en la matriz legacy) recibe **403** y debe pedir credenciales de supervisor (§12) |
| **Migración destructiva** | No: en 1.3-a/1.3-b no hubo migración; en 1.4 las migraciones son **aditivas** (columnas opcionales de configuración del terminal y backfill de permisos de roles de sistema), sin tocar documentos históricos ni roles ajenos; en 2.3 la migración `pos_tips` es **aditiva** (`SaleInvoice.tipAmount` con default 0 y `tipPaymentMethod` nullable), sin backfill de cuentas ni cambios en documentos históricos; en 2.4 la migración `pos_printing_drawer` es **aditiva** (campos opcionales de impresión/cajón en `PosTerminal` y `MEDIA_CARTA` en `PosPrintFormat`), sin tocar documentos históricos ni cuentas |
| **E2E UI nuevo** en 1.3-a, 1.3-b y 1.4 | No: la cobertura de UI de estos incrementos es Karma; no se agrega un E2E de interfaz nuevo en estos lotes |
| **E2E UI de Fase 2 completo** | No: en 2.1 se agrega un spec Playwright nuevo (`e2e/pos-parked-sales-ui.spec.ts`), en 2.2 otro (`e2e/pos-sales-docs-ui.spec.ts`), en 2.3 otro (`e2e/pos-tips-ui.spec.ts`) y en 2.4 otro (`e2e/pos-printing-ui.spec.ts`); no ejecutados en los lotes, los corre el root, y se corren los dirigidos; los gates completos (backend `test:e2e`, `e2e:functional` y `e2e:mobile`) al cierre de Fase 2. **Capturas no regeneradas** |
| **Impresión ESC/POS y cajón** | **Implementados en el Incremento 2.4 de Fase 2** (§5.13): dos transportes por terminal (**`BROWSER`** PDF/driver por defecto y **`AGENT`** ESC/POS de rollo 58/80 por el agente local), formatos **Rollo / Carta / Media carta**, **«Probar impresión»**, **cajón** automático en cada cobro o manual con auditoría **`POS_DRAWER_OPEN`**, y **fallback al PDF** si el agente falla. **Sin ZPL** (Zebra por driver/PDF) y **sin hardware en el repo** (pruebas con `--dry-run`; el spool real no se probó sin hardware). Límites en §5.13 |
| **ZPL (Zebra nativa) y cajón colgado de una Zebra ZPL** | **No en 2.4**: el agente habla **ESC/POS**; una Zebra que solo hable ZPL se imprime por **`BROWSER`** (driver/PDF rollo) y el pulso ESC/POS no abre un cajón conectado a una Zebra ZPL (validar con hardware real) |
| **Auto-impresión del ticket al cobrar, cola de impresión, reintentos y enrutamiento a varios agentes** | **No en 2.4**: el ticket se imprime con el botón (el **cajón** sí es automático según la terminal); si el agente/impresora falla, se abre el **PDF** y se avisa (no hay cola persistente ni reintento); un `printAgentUrl` por terminal |
| **Contingencia offline** | **Implementada en el Incremento 2.9 de Fase 2** (§5.17): modo **explícito y manual** del POS para vender **sin red** desde la **pestaña ya cargada**, con **catálogo cacheado** (artículos simples, hasta 500), **cliente de contingencia**, **moneda local**, **un solo pago** (efectivo con vuelto, tarjeta o transferencia), **cola local** en `localStorage` (`CONT-…`, `clientUuid`), **comprobante de contingencia** que **no es factura**, **sincronización idempotente** por lotes de hasta 50, **conflictos** con regla explícita (`PRICE_CHANGED`, `TAX_CHANGED`, `STOCK_INSUFFICIENT`, `SESSION_CLOSED`, `ITEM_UNAVAILABLE`, `LIMIT_EXCEEDED`, `EXPIRED`, `TOTALS_MISMATCH`, `PAYMENT_MISMATCH`, `INVALID_SOLD_AT`, `INVALID_OFFLINE_CODE`, `OFFLINE_CODE_DUPLICATED`, `DISCARDED`, `SUPERVISOR_*`, `ERROR`), **factura POS estándar al sincronizar** (mismo motor `createInvoice`, stock/kardex, cobro en la sesión, asiento y auditoría), **aceptar el snapshot / reasignar / descartar con supervisor** y **cierre de caja bloqueado con pendientes**. Límites en §5.17 y en la [guía de contingencia offline](../guides/guia-offline-pos.md) |
| **Offline total, PWA y service worker** | **No en 2.9** (límites declarados): solo la **pestaña del POS ya cargada**; si se recarga sin red, el POS no carga (la cola y el catálogo persisten y se sincronizan al volver). Sin app instalable, sin cacheo de rutas/assets ni sincronización en segundo plano |
| **Offline para devoluciones, NC, anulaciones, caja, delivery, pedidos, cotizaciones, clientes, lealtad, descuentos, precio manual, multi-moneda ni QR** | **No en 2.9**: esas operaciones son **solo online**; la contingencia vende **artículos simples** al **cliente de contingencia** en **moneda local**, con **un solo pago** y **sin** lealtad, cupón, regalo, propina, delivery, crédito/abono, QR, descuento, precio manual, kit, lote/serie ni UDF. Las devoluciones/NC/anulaciones se hacen **online** y sobre la **factura ya sincronizada**; una venta en cola se sincroniza o se descarta |
| **Offline con reserva de stock, stock negativo o emisión a un precio/tasa distintos sin supervisor** | **No en 2.9**: **no se reserva stock** offline (puede haber sobreventa; `STOCK_INSUFFICIENT` al sincronizar, resuelto ajustando stock y reintentando o descartando) y **no se permite stock negativo**; si cambió el precio/descuento o el indicador fiscal → `PRICE_CHANGED`/`TAX_CHANGED`: solo un supervisor con `pos:supervisor` + `sales:price-override` puede **aceptar el snapshot** (la factura va al precio/tasa declarados con `priceOverride`), o se descarta. Sin supervisor no se emite a un precio distinto del vigente |
| **Asientos, numeración fiscal o factura offline; comprobante de contingencia como documento fiscal** | **No en 2.9**: **no hay asientos offline**; el `CONT-…` es un **comprobante de contingencia** que **no es factura** ni consume serie; la **factura** se numera **al sincronizar**, correlativa y sin huecos/duplicados, con el motor de siempre (asiento de la factura + cobro, stock/kardex y COGS); sin cuentas, `EntryType`, mapeos ni migración contable nuevos; el **descarte** no genera asiento (solo `POS_OFFLINE_DISCARD`) |
| **Cifrado en reposo de la cola/catálogo, datos de tarjeta o credenciales de supervisor en el navegador** | **No en 2.9** (límites declarados): cola y catálogo viven **en claro** en `localStorage` por tenant/terminal; **sin datos de tarjeta** (solo método y referencia opcional) y **sin credenciales de supervisor** persistidas; el backend es anti-tamper (recalcula totales, precio/tasa, valida stock/fecha/tope/pago) y exige supervisor y auditoría. La cola **no se borra sola**: no limpie el navegador con pendientes |
| **Dos equipos o dos pestañas en contingencia sobre la misma terminal** | **No soportado en 2.9**: la cola y la secuencia `CONT-…` son del **navegador** (`localStorage`), no se comparten entre equipos; dos pestañas/equipos con la misma terminal pueden chocar (`OFFLINE_CODE_DUPLICATED`) y pisarse el estado. Evite el uso simultáneo; una terminal, un navegador de caja |
| **Venta en espera** | **Implementada en el Incremento 2.1 de Fase 2** (§5.10): aparcar, retomar y descartar carritos con TTL configurable (`posParkedSaleTtlMinutes`); **sin factura, stock, caja, numeración ni asiento** hasta completar la venta. Límites en §5.10 |
| **Reserva de stock al aparcar, retomar parcial, edición de una venta en espera, purga automática y vínculo factura↔venta en espera** | **No en 2.1** (límites declarados): aparcar **no reserva stock**; retomar es todo-o-nada y **consume** la venta en espera (si un artículo no está disponible: 409 y la venta **sigue ACTIVE**; se descarta y se rearma, o se vende el resto con una venta nueva y se descarta la original); no se edita como venta en espera (se retoma y modifica en el carrito); las vencidas/descartadas/retomadas quedan como historia; la factura no referencia la venta en espera |
| **Lealtad, cupones y regalos** | **Implementados en el Incremento 2.5 de Fase 2** (§5.14): programa **parametrizable por empresa** (switch maestro + módulos de **Puntos**, **Cupones** y **Regalos**, **desactivado por defecto**), **acumulación** por importe (`TOTAL`/`SUBTOTAL`, `FLOOR`/`ROUND`, mínimo, vigencia y crédito), **canje** como descuento (valor del punto, mínimo, paso y tope `%`), **cupones** de monto/porcentaje/regalo con vigencia y usos (totales y por cliente), **regalos** manuales (con supervisor) y de cupón a precio 0 con stock/kardex/COGS, **reporte** y **reversión** por anulación/NC. Límites en §5.14 y en la [guía de lealtad](../guides/guia-lealtad-cupones-pos.md) |
| **Pasarela externa, app de fidelidad, ajuste manual de puntos, puntos por producto/campaña, cupones por producto/categoría e historial de movimientos por cliente en la UI** | **No en 2.5** (límites declarados): el programa es **local**; el saldo es la suma de movimientos y no hay ajuste manual; la acumulación es por importe; los cupones son de monto/porcentaje/regalo con mínimo y usos; la UI muestra saldo, próximos vencimientos y reporte agregado, no el detalle de movimientos por cliente |
| **Lealtad en pedidos, cotizaciones, venta en espera, ventas menores o facturas de reserva** | **No**: no hay lealtad en esos casos (el POS bloquea aparcar con cupón/puntos/regalos: `Quita el cupón, los puntos y los regalos antes de aparcar la venta.`); la lealtad se aplica al vender en el POS |
| **Lealtad fuera del POS (Ventas)** | **No se captura** cupón/puntos/regalo en **Ventas**; la **reversión** por anulación o NC sí corre en el **motor** (cubre POS y Ventas) |
| **Cuentas, `EntryType` o mapeos nuevos por lealtad** | **No**: cupón y puntos = **menor ingreso/IVA** (asiento neto); regalo = **COGS/gasto** por costo con stock/kardex a costo; acumulación **sin asiento** (ver [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §20) |
| **Delivery** | **Implementado en el Incremento 2.6 de Fase 2** (§5.15): programa **parametrizable por empresa** (switch maestro, políticas **prepago/COD**, requisitos, mínimo, **envío gratis desde**, **artículo de servicio de envío** con su IVA, repartidores propios y minutos prometidos), **zonas con tarifa**, **cadena de estados** `PENDING → PREPARING → ON_THE_WAY → DELIVERED / NOT_DELIVERED` y `CANCELLED`, **entrega y cobro COD** en la sesión abierta, **anulación prepago con supervisor**, **propina al repartidor informativa**, **Comprobante de entrega** y **reporte de delivery**. Límites en §5.15 y en la [guía de delivery](../guides/guia-delivery-pos.md) |
| **Delivery: reparto propio, apps de terceros/TMS, rutas optimizadas, notificaciones y maestro de direcciones** | **No en 2.6** (límites declarados): repartidores **propios** (lista interna), direcciones **como texto**, sin notificaciones WhatsApp/SMS/email, sin TMS ni seguimiento en vivo |
| **Delivery: reserva de stock en COD, entregas parciales, reintentos y reapertura** | **No en 2.6**: en **COD no hay reserva de stock** (se revalida al entregar); un reparto = una factura; `NOT_DELIVERED` y `CANCELLED` son terminales y no se reabren (`attempts` cuenta el intento fallido) |
| **Delivery: artículos no simples, lealtad canjeable y propina del cajero** | **No en 2.6**: solo artículos **inventariables simples** (sin lote/serie/kit/servicio/UDF/`priceOverride`); **sin** cupón, canje de puntos ni regalos (sí **acumulación automática** de puntos); **sin** propina del cajero; propina al repartidor **informativa** |
| **Delivery: `SalesOrder`/`DeliveryOrder` del ERP, cuentas o `EntryType` nuevos y `corte X/Z` propio** | **No**: el reparto vive en el POS y su factura es la **`SaleInvoice` POS normal** (ítems + línea de servicio de envío) que aparece en **Ventas**; **no** genera pedido ni entrega del ERP, **no** hay cuentas ni `EntryType` nuevos y **no** hay `corte X/Z` de delivery (ver [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §21 y [cap. 10 §5.8](10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo)) |
| **Delivery avanzado (2.6-b)** | **Implementado en el Incremento 2.6-b de Fase 2** (§5.19): **propina real al repartidor** (`courierTipReal`: efectivo directo al entregar; `PENDING` → `PAID`/`VOID`; fuera de total, pagos, factura, asiento y arqueo), **reserva de stock en COD** (`reserveStockOnCod`: `PosDeliveryStockReservation` `ACTIVE` → `CONSUMED`/`RELEASED`, baja `stockAvailable`; no es asiento ni caja), **tarifa por distancia** (`distanceFeeEnabled`/`distanceBaseKm`/`distanceFeePerKm`: recargo `max(0, km − base) × Bs/km`; envío gratis ⇒ 0; re-precio al entregar) y **canal externo / apps** (`externalChannelsEnabled`/`appCommissionPct`: `channel = APP`, `externalApp`, `externalOrderRef`, comisión informativa; registro manual, sin integración automática). **Opcionales y apagadas por defecto** (con los interruptores en `false` el delivery es el de 2.6); sin permisos, cuentas ni `EntryType` nuevos. Límites en §5.19 y en la [guía de delivery](../guides/guia-delivery-pos.md) §25 |
| **Delivery avanzado: propina real con tarjeta/transferencia, liquidación centralizada, reversa de una `PAID`, o propina real en caja/factura/IVA** | **No en 2.6-b**: la propina real es **solo efectivo directo al repartidor** al entregar; no integra total, pagos, factura, IVA, asiento ni arqueo; `PAID` no se revierte; `PENDING` → `VOID` |
| **Delivery avanzado: reserva de stock en prepago o doble reserva; reserva como asiento, cuenta o documento** | **No en 2.6-b**: solo reserva en **COD**; prepago no reserva (la factura ya movió el stock); un reparto = una factura; la reserva es un compromiso de disponible (`stockCommitted`/`stockAvailable`), no un asiento ni una cuenta; si el físico no alcanza al entregar, la entrega falla y la reserva se restaura `ACTIVE` |
| **Delivery avanzado: mapa/geolocalización/ruta o distancia automática; reserva con tarifa por distancia apagada** | **No en 2.6-b**: la distancia la escribe el cajero (`> 0`, `<= 9999`, 2 decimales); sin mapa ni optimización; con `distanceFeeEnabled = false` no se cobra recargo y enviar `distanceKm` con valor → 400 |
| **Delivery avanzado: integración automática con apps (API, webhooks, importación) o comisión en el total/asiento/caja** | **No en 2.6-b**: el reparto `channel = APP` se **registra a mano** con `externalApp`/`externalOrderRef`; sin integración automática; la comisión es **informativa** (no integra total, pagos, factura, asiento ni arqueo; no suma a `salesTotal`) |
| **Cobro en moneda extranjera y caja por moneda** | **Implementado en el Incremento 2.7 de Fase 2** (§5.16): la **divisa es medio de cobro**; la factura, el IVA/IT, la CxC, la lealtad, la propina, el delivery y la contabilidad siguen en **moneda local**; cobro en efectivo/no-efectivo/mixto con **vuelto en Bs (`LOCAL`) o en la divisa (`PAYMENT`)**; **fondo, esperado, conteo y diferencia por moneda** (`currencyBalances`, `expectedTotalBase`, `totalDifferenceBase`); **movimientos en divisa** (asiento en Bs por su equivalente); **anulación total** con reembolso en **local** (la divisa permanece en caja) y **NC** que reembolsa con el `REFUND` local; tasa del ERP congelada en el pago; valorización del arqueo **informativa**. Límites en §5.16 y en la [guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md) |
| **Facturación en moneda extranjera (2.7-b)** | **Implementada en el Incremento 2.7-b de Fase 2** (§5.18): factura en la divisa con tasa congelada, precios locales convertidos por unidad, totales/IVA en divisa y columnas base en Bs, pagos solo en la divisa (efectivo con vuelto en USD, tarjeta, transferencia, QR, mixto), crédito en divisa con cupo en Bs, CxC ME, anulación/NC y reembolso en la divisa, caja por moneda y revaluación con el módulo existente de Tesorería. Límites en §5.18 y en la [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §28 |
| **Factura en divisa: lealtad, propina, delivery, precio/descuento manual, reserva, pedido, kit, lote/serie o UDF** | **No en 2.7-b**: solo venta en línea con artículos simples; los **descuentos automáticos** del motor sí aplican. Cualquiera de esos campos → 400 con su literal (§5.18) |
| **Factura en divisa con pagos en Bs, vuelto en Bs, `advance` o crédito sin habilitar** | **No en 2.7-b**: todos los pagos, el vuelto, la CxC, la NC y el reembolso son en la **divisa**; sin `advance` en el pago; crédito solo con `foreignInvoiceCredit = true`, cliente identificado y un solo pago a crédito; el cupo se evalúa en Bs (`totalInBaseCurrency`) (§5.18) |
| **Revaluación automática o de caja, asiento en divisa, cuentas o `EntryType` nuevos** | **No en 2.7-b**: la CxC en moneda extranjera se revalúa **manualmente** con el módulo existente **Revaluación por Diferencia de Cambio** (`fiscal-years:edit`); la valorización del efectivo en divisa al arqueo es **informativa**; el asiento se arma en **Bs (base)**; sin cuentas, `EntryType` ni mapeos nuevos |
| **Factura en divisa offline, en delivery, en pedidos o en reservas** | **No**: la contingencia offline (2.9) sigue en **moneda local**; el delivery (2.6/2.6-b), los pedidos y las reservas facturan en moneda local |
| **Crédito, abono y reembolso en divisa en el flujo 2.7 (factura local); delivery y propina en divisa** | **No en 2.7**: crédito y abono solo en moneda local (**400**); delivery y propina en **Bs** (**400** en delivery); los reembolsos son en **moneda local** por el importe base (el efectivo en divisa permanece en caja); no hay reembolso en divisa. Con la factura en divisa (2.7-b) el crédito, la CxC, la NC y el reembolso son en la divisa (§5.18) |
| **Revaluación de caja, asiento en divisa y asiento por diferencia de caja** | **No**: la valorización al arqueo es **informativa** (tasa del día) y no se contabiliza; el detalle en divisa (`PosPayment`) es de tesorería/POS, no un asiento en divisa; el cierre **no** genera asiento automático por la diferencia de caja (si se contabiliza, es asiento manual); sin cuentas ni `EntryType` nuevos |
| **Tasa de compra/venta, impuesto en divisa y redondeo distinto de 2 decimales** | **No en 2.7** (en 2.7-b el precio local se convierte a la divisa y el IVA se calcula en la divisa, §5.18): una tasa del par/día del ERP; en el flujo 2.7 el catálogo, los precios, los descuentos y la lealtad siguen en moneda local y el IVA/IT se calcula en Bs; el dinero se redondea a 2 decimales (`ROUND_HALF_UP`) |
| **Tope para no-efectivo, tope por venta, tope en la configuración y efectivo extranjero sin control** | El tope (`maxForeignCashBase`) es **solo para efectivo en divisa**, **por pago** y en **Bs equivalentes** (`0` = sin tope); el no-efectivo no está sujeto; `allowForeignCash = false` deshabilita todo efectivo en divisa |
| **QR bancario / pasarela** | Fase 2: el QR se registra con referencia y conciliación manual |
| **E-facturación** | Fuera de v1 |
| **Verticales** (restaurante/mesas, talleres) | Fase 2 / fuera de v1 |
| **Pedido y cotización desde el POS** | **Implementado en el Incremento 2.2 de Fase 2** (§5.11): modos **«Vender» / «Pedido» / «Cotización»**, guardar con nota y validez, lista **«Pedidos y cotizaciones»**, convertir a pedido/venta e imprimir; **sin factura, stock, caja, numeración de factura ni asiento** hasta convertir a venta. Límites en §5.11 |
| **Propina en el cobro** | **Implementada en el Incremento 2.3 de Fase 2** (§5.12): monto único (`tipAmount`) o botones **5 % / 10 % / 15 % / Sin propina**, **forma de pago de la propina** (**Efectivo / Tarjeta / Transferencia / QR**), **Total venta / Propina / Total a pagar**, cobrada **aparte** del total de la factura; asiento (Dr Caja/Banco / Cr Ingresos), arqueo (`tipsTotal`/`cashTips`), Corte X/Z, reporte de caja (`tips`), CSV/PDF y ticket/PDF. Límites en §5.12 |
| **Reparto de la propina entre el personal (cuenta de pasivo)** | **No en 2.3** (límite declarado): la propina es **ingreso de la empresa** y se acredita a `SALES_REVENUE`; no se reparte ni se crea cuenta o mapeo nuevo |
| **Tope, motivo o propina por ítem** | **No en 2.3**: es un monto único sobre el total de la venta, sin tope ni motivo; no hay propina por línea |
| **Propina en venta a crédito, factura de reserva o venta menor** | **No**: prohibida en los tres casos (checkout deshabilitado con motivo y 400 del backend: «La propina no se admite en ventas a crédito.» / «…en facturas de reserva.» / «…en ventas menores.») |
| **Propina fuera del POS (Ventas) o en pedidos/cotizaciones** | **No en 2.3**: solo se captura en el checkout del POS; el pedido y la cotización no cobran (la propina se registra al convertirlos a venta) |
| **Ajuste o interruptor por empresa para la propina** | **No en 2.3** (límite declarado): la propina está **siempre disponible** en el checkout del POS; no hay setting nuevo |
| **Reembolso de la propina por una vía propia** | **No**: se revierte con la **anulación** de la factura; la **NC** no la revierte. No hay documento ni movimiento de caja específico de propina |
| **Cobro o anticipo en el pedido o la cotización del POS** | **No en 2.2** (límite declarado): el pedido y la cotización no registran pagos ni consumen abono; el cobro (total o parcial, con crédito o abono) es al **convertir a venta** en el POS |
| **Edición del pedido o la cotización desde el POS, conversión parcial desde el POS y vencimiento bloqueante** | **No en 2.2** (límites declarados): el pedido se edita en **Ventas** (o se ajusta en el carrito al convertirlo); `to-order` convierte **todas** las líneas en **un** pedido; la **validez** de la cotización es **informativa** (no bloquea; el motor re-precio) |
| **Lista del POS con filtros/búsqueda/polling, edición del carrito desde la lista o impresión ESC/POS de pedidos/cotizaciones** | **No en 2.2** (límites declarados): la lista es de la **terminal activa** y de los documentos POS recientes (20 por defecto, máx. 50), sin filtros ni polling; la impresión de **pedidos y cotizaciones** es **PDF** (formato del terminal). El **2.4** agrega ESC/POS para **ticket, Corte X y Cierre Z** (§5.13), no para pedidos/cotizaciones |
| **Cambios de RBAC de Ventas o permisos nuevos por 2.2** | **No**: `pos:create`/`pos:view` cubren guardar, listar, imprimir y convertir; el cajero **no gana** permisos de Ventas (`sales-quotations:*` ni escritura de `sales-orders`) y la matriz/pantallas de Ventas no cambian. La carga del pedido al carrito usa `GET /sales-orders/:id` (`sales-orders:view`, que el `CAJERO` ya trae) |
| **Vínculo del pedido POS con la factura** | **Sí**: la factura enlaza `orderId`/`orderItemId` y actualiza el progreso del pedido (`invoiceStatus`, `deliveredQty`/`invoicedQty`, `openQty`); no hay un segundo asiento ni doble stock |

**Lo que sí existe hoy además de lo descrito:** el POS permite **cobrar en partes** (**pago
parcial**), **vender a crédito (fiado)** a un cliente identificado y activo con **cupo** y
**política** (`off`/`warn`/`block`) —la factura queda **Abierta** con saldo en CxC y la excepción
con `block` se autoriza con **motivo + supervisor** (`pos:supervisor` + `credit:override`),
auditada como `CREDIT_OVERRIDE`—, **crear un cliente nuevo** con **«+ Nuevo cliente»** (alta rápida con nombre/
NIT/teléfono/email; el cliente queda seleccionado; no edita el maestro ni carga cupo), **capturar
descuento manual de línea con tope** (`posLineDiscountMaxPct`, 0 por defecto; sobre el tope exige
supervisor con `pos:supervisor` + `discounts:authorize`, motivo opcional; el automático no cuenta; traza en
`AuditLog`), **cambiar un precio con autorización de supervisor** («Cambiar precio (supervisor)»;
`pos:supervisor` + `sales:price-override` + **motivo obligatorio**; el precio autorizado va al total, IVA y asiento de
venta; el kardex/COGS sigue al costo promedio; traza en `AuditLog`; un mismo supervisor cubre
crédito, descuento y precio), **cobrar con
QR** con **referencia obligatoria** y aviso de **sin integración
bancaria** (mapeo de Banco, conciliación manual), **devolver el abono** del cliente
(**Caja (efectivo)** con caja abierta → movimiento `REFUND` que baja el esperado; **Transferencia
(banco)** sin movimiento), **anular** (dentro del plazo), **NC parcial o total** desde **Devolver
/ Acreditar** (§7.4; la total, con **Seleccionar todo** si no había acreditaciones previas),
**reingreso selectivo al stock** por línea (**«Reingresar al stock»** en FVE inventariable),
**saldo a favor** aplicable o reembolsable, **cambio asistido** (**«Iniciar cambio (nueva
venta)»**), **movimientos de caja** (§4), **arqueo ciego** (§9), **Corte X / Cierre Z** con
movimientos (incluido **Reembolso de abono**) y **reimpresión sellada** (§8) y **Reporte de caja**
(§10). Con el **Incremento 1.4** se agregan: **terminal con almacén, serie de facturación y
formato de impresión** opcionales y con precedencia (§2), **formato del terminal** en el ticket y
en el Corte X / Cierre Z (§5.9 y §8), **Reporte de caja** con filtros de **Sucursal**, **Estado de
sesión** y **Producto** (además de Desde/Hasta, Terminal y Cajero), con CSV/PDF que reflejan los
filtros (§10), la **guía de roles «quién puede qué»** (§12), el **catálogo de `/roles`** con
`credit:override`, `discounts:authorize` y `sales:price-override` y el **backfill** de esos
permisos en los `POS_SUPERVISOR` existentes (sin elevar al `CAJERO`). **Antes de la Fase 2** se
agregaron dos **habilitadores** (no son un incremento de Fase 1): (1) **mapeos contables
explícitos**: el modal de movimiento muestra la **Cuenta de Caja** resuelta (`GET
/pos/config.cashAccount`, mapeo `INCOMING_PAYMENT / CASH`), avisa si falta el mapeo y aclara que
la contrapartida se elige ahí; **Ajustes → POS** y **Mapeos contables** explican que el POS no
tiene plan de cuentas propio y qué roles usa; (2) **autorización de excepciones solo por
supervisor**: toda excepción exige `pos:supervisor` + el permiso específico (admin `*:*` pasa);
un vendedor con solo el permiso específico recibe 403. El **asiento no cambia** por estos
habilitadores. La **Fase 1** queda **cerrada**; la **Fase 2 está en curso** con el **Incremento
2.1 «Venta en espera»** implementado: **aparcar, retomar y descartar** el carrito (con nota y
vencimiento configurable, `posParkedSaleTtlMinutes`), **sin crear factura, stock, caja ni
asiento** hasta completar la venta; la venta retomada se registra como cualquier venta del POS
(§5.10). Con el **Incremento 2.2 «Pedido y cotización desde el POS»** el cajero **guarda un pedido
o una cotización** (modos **«Pedido» / «Cotización»**, con nota y validez), los **lista, imprime y
convierte** en **«Pedidos y cotizaciones»**, y la **factura** nace al convertir a venta por el
camino único `POST /pos`; crear el pedido/cotización **no crea factura, stock, caja ni asiento**
(§5.11). Con el **Incremento 2.3 «Propina en el cobro»** el checkout suma la propina (monto único o
botones **5 % / 10 % / 15 % / Sin propina**, **forma de pago de la propina**, **Total venta /
Propina / Total a pagar**), cobrada **aparte** del total de la factura, con su asiento (Dr
Caja/Banco / Cr Ingresos), arqueo (`tipsTotal`/`cashTips`), Corte X/Z, reporte de caja
(`tips`), CSV/PDF y ticket/PDF; **anular** revierte la propina y la **NC** no; ventas a crédito,
reservas y ventas menores no la admiten (§5.12). Con el **Incremento 2.4 «Impresión y cajón»** la
terminal elige **Navegador/PDF** o **Agente local ESC/POS** (rollo 58/80 mm, con agente local en
la PC de caja) y **formatos Rollo / Carta / Media carta**; **«Probar impresión»** valida la
configuración; el **ticket, Corte X y Cierre Z** salen por agente o PDF con **fallback**;
el **cajón** se abre **en cada cobro** (si la terminal lo configura) o **manualmente** con
auditoría **`POS_DRAWER_OPEN`**; **sin ZPL** (Zebra por driver) y **sin cambio de importes,
asientos, stock ni arqueo** (§5.13). Con el **Incremento 2.5 «Lealtad, cupones y regalos»** el
POS suma un **programa de lealtad opcional y parametrizable**: **puntos** que se acumulan al
vender y se canjean como descuento, **cupones** de monto/porcentaje/regalo con vigencia y usos,
y **regalos** (por cupón o manuales con supervisor) a precio 0 que mueven stock/kardex y su costo
va a COGS; **anulación** y **NC** revierten la lealtad y el cupón vuelve a estar disponible,
con **reporte** propio y **auditoría** (`POS_LOYALTY_CONFIG`, `POS_COUPON`,
`POS_LOYALTY_MANUAL_GIFT`, `POS_LOYALTY_REVERSAL`); **sin permiso ni rol nuevos** y **sin cambios
en el arqueo ni en el Reporte de caja** (§5.14). Con el **Incremento 2.6 «Delivery»** el POS suma
un **programa de delivery opcional y parametrizable**: **zonas** con tarifa, **pedido mínimo**,
**envío gratis desde**, **artículo de servicio de envío** con su IVA, **repartidores propios**,
pago **prepago** o **contra entrega**, cadena de estados, **entrega y cobro COD** en la sesión
abierta, **no entregado/cancelación** con anulación de la factura prepago y supervisor, **propina
al repartidor informativa**, **Comprobante de entrega** y **reporte de delivery**; **sin permiso ni
rol nuevos**, sin `SalesOrder`/`DeliveryOrder` del ERP y sin cuentas ni `EntryType` nuevos (§5.15).
Con el **Incremento 2.6-b «Delivery avanzado»** el POS suma, **apagadas por defecto**: la
**propina real** al repartidor (efectivo directo al entregar; fuera del arqueo, la factura y el
asiento), la **reserva de stock en COD** (disponible que se consume al facturar o se libera al
anular/no entregar; no es asiento ni caja), la **tarifa por distancia** (recargo sobre la tarifa de
la zona; envío gratis ⇒ 0) y el **canal externo / apps** con **comisión informativa** (registro
manual, sin integración automática); **sin permiso ni rol nuevos**, sin cuentas ni `EntryType`
nuevos (§5.19). Con el **Incremento 2.7 «Cobro en moneda extranjera y caja por
moneda»** el POS suma el cobro en **divisa como medio de pago** (la factura, el IVA/IT, la CxC y
la contabilidad siguen en **moneda local**), el **vuelto en Bs o en la divisa**, el **fondo,
esperado, conteo y diferencia por moneda**, los **movimientos en divisa**, la **anulación/NC con
reembolso en moneda local** y la **valorización informativa** del arqueo; **sin permiso ni rol
nuevos**, sin cuentas ni `EntryType` nuevos y sin revaluación de caja ni asiento por diferencia
(§5.16). Con el **Incremento 2.7-b «Facturación en moneda extranjera»** el POS suma la factura en
divisa, la CxC ME, la anulación/NC en divisa, la caja por moneda con factura en divisa y la
revaluación con el módulo existente de Tesorería; **sin permiso ni rol nuevos**, sin cuentas ni
`EntryType` nuevos y sin revaluación de caja (§5.18). Con el **Incremento 2.9 «Offline /
contingencia»** el POS suma la **contingencia
explícita**: catálogo cacheado de artículos simples, cliente de contingencia, cola local con
`CONT-…`/`clientUuid`, comprobante **no fiscal**, sincronización idempotente por lotes,
conflictos con regla explícita, factura POS estándar al sincronizar (stock, caja, asiento y
auditoría) y bloqueo del cierre con pendientes; **sin permiso ni rol nuevos**, sin cuentas ni
`EntryType` nuevos y sin PWA/service worker (§5.17). El resto de la Fase 2 (**2.8 QR bancario**,
pendiente de proveedor; e-facturación; **2.10 Verticales**) sigue planificado.

> El detalle de la Fase 1 y de la Fase 2 está en
> [`docs/plans/plan-pos-estandar.md`](../plans/plan-pos-estandar.md) y
> [`docs/plans/plan-pos-fase2.md`](../plans/plan-pos-fase2.md). Lo que todavía no está **no** debe
> anunciarse como disponible.

---

## 16. Para seguir

- **Guía rápida del cajero:** [`docs/guides/guia-cajero-pos.md`](../guides/guia-cajero-pos.md).
- **Guía del agente local de impresión (instalación, opciones, CORS, emulador, Zebra/ZPL y seguridad):** [`docs/guides/guia-agente-impresion-pos.md`](../guides/guia-agente-impresion-pos.md).
- **Venta en espera (Incremento 2.1 de Fase 2):** [§5.10](#510-venta-en-espera-aparcar-retomar-y-descartar) de este capítulo y [cap. 10 §5.3](10-tesoreria.md#53-venta-en-espera-y-cierre-de-caja).
- **Pedido y cotización desde el POS (Incremento 2.2 de Fase 2):** [§5.11](#511-pedidos-y-cotizaciones-desde-el-pos) de este capítulo, [cap. 06 §3](06-ventas.md#3-cotizaciones), [cap. 06 §4](06-ventas.md#4-pedidos-de-venta) y [cap. 10 §5.4](10-tesoreria.md#54-pedidos-y-cotizaciones-del-pos-no-mueven-la-caja).
- **Propina en el cobro (Incremento 2.3 de Fase 2):** [§5.12](#512-propina-en-el-checkout-incremento-23-de-fase-2) de este capítulo, [cap. 10 §5.5](10-tesoreria.md#55-propina-en-la-caja-arqueo-corte-xz-y-reporte-de-caja) y [cap. 06 §7](06-ventas.md#7-facturas-de-venta).
- **Impresión y cajón (Incremento 2.4 de Fase 2):** [§5.13](#513-impresión-y-cajón-incremento-24-de-fase-2) de este capítulo, [cap. 10 §5.6](10-tesoreria.md#56-impresión-y-cajón-corte-xz-y-auditoría-de-aperturas), [cap. 06 §13](06-ventas.md#13-pdf-e-impresión) y la [guía del agente de impresión](../guides/guia-agente-impresion-pos.md).
- **Lealtad, cupones y regalos (Incremento 2.5 de Fase 2):** [§5.14](#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2) de este capítulo, [guía de lealtad, cupones y regalos](../guides/guia-lealtad-cupones-pos.md) (parametrización paso a paso y ejemplos), [guía del cajero §4.11](../guides/guia-cajero-pos.md#411-puntos-cupones-y-regalos-en-el-cobro), [cap. 10 §5.7](10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja), [cap. 06 §7.3](06-ventas.md#73-descuentos-de-cabecera-y-de-línea) y [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §20.
- **Delivery (Incremento 2.6 de Fase 2):** [§5.15](#515-delivery-incremento-26-de-fase-2) de este capítulo, [guía de delivery](../guides/guia-delivery-pos.md) (parametrización paso a paso, ejemplos numéricos y límites), [guía del cajero §4.12](../guides/guia-cajero-pos.md#412-delivery-crear-despachar-entregar-no-entregado-y-cancelar), [cap. 10 §5.8](10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo), [cap. 06 §7](06-ventas.md#7-facturas-de-venta) y [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §21.
- **Delivery avanzado (Incremento 2.6-b de Fase 2):** [§5.19](#519-delivery-avanzado-incremento-26-b-de-fase-2) de este capítulo, [guía de delivery](../guides/guia-delivery-pos.md) §21–§27 (propina real, reserva de stock COD, tarifa por distancia, canal externo / apps, límites y errores), [guía del cajero §4.16](../guides/guia-cajero-pos.md), [cap. 10 §5.12](10-tesoreria.md), [cap. 05](05-usuarios-roles-permisos.md), [cap. 06 §7.1](06-ventas.md), [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §25 y [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md).
- **Cobro en moneda extranjera y caja por moneda (Incremento 2.7 de Fase 2):** [§5.16](#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2) de este capítulo, [guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md) (parametrización paso a paso, responsable de tasas, ejemplos numéricos con tasa 6,96 y 7,00, vuelto `LOCAL`/`PAYMENT`, pago mixto, tope, apertura/cierre/arqueo ciego, movimientos en divisa, anulación/NC, contabilidad y límites), [guía del cajero §4.13](../guides/guia-cajero-pos.md#413-cobrar-en-dólaresdivisa-caja-por-moneda-y-devolución-en-bs), [cap. 10 §5.9](10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda), [cap. 05](05-usuarios-roles-permisos.md) (responsable de tasas) y [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §22.
- **Facturación en moneda extranjera (Incremento 2.7-b de Fase 2):** [§5.18](#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2) de este capítulo, [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §19–§30 (parametrización, precios convertidos, pagos en la divisa, crédito/CxC ME, revaluación, anulación/NC, caja, límites y errores), [guía del cajero §4.15](../guides/guia-cajero-pos.md#415-facturar-en-moneda-extranjera-dólaresdivisa), [cap. 10 §5.11](10-tesoreria.md), [cap. 05](05-usuarios-roles-permisos.md), [cap. 06 §7.4](06-ventas.md#74-moneda-tasa-y-lista-de-precios), [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §24 y [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md).
- **Contingencia offline (Incremento 2.9 de Fase 2):** [§5.17](#517-contingencia-offline-incremento-29-de-fase-2) de este capítulo, [guía de contingencia offline](../guides/guia-offline-pos.md) (arquitectura, parametrización paso a paso, venta, comprobante, sincronización, conflictos con tabla y resoluciones, caja/stock/contabilidad, seguridad y almacenamiento local, límites y ejemplos numéricos con IVA 13 %), [guía del cajero §4.14](../guides/guia-cajero-pos.md#414-vender-sin-conexión-contingencia), [cap. 10 §5.10](10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre), [cap. 05](05-usuarios-roles-permisos.md) (permisos y auditorías de contingencia) y [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §23.
- **Ventas (facturas, FRV, anulación, NC, devoluciones, cobros):** [capítulo 06](06-ventas.md).
- **Tesorería (cobros, pagos, bancos, tasa del día):** [capítulo 10](10-tesoreria.md).
- **Usuarios, roles y permisos:** [capítulo 05](05-usuarios-roles-permisos.md).
- **Parametrización de cuentas (qué cuenta usa el POS y dónde se configura):** [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) §3.
- **Asientos contables (movimientos de caja, Reembolso de abono, NC parcial —que reutiliza el asiento de NC—, crédito/pago parcial/QR, descuento manual/precio manual autorizado, terminal con almacén/serie/formato, habilitadores previos a Fase 2, venta en espera, pedido/cotización —sin cambio de asiento—, propina —dos líneas en el asiento de la factura—, impresión/cajón —sin asiento ni cambio de importes—, lealtad/cupones/regalos —asiento neto y COGS del regalo—, delivery —asiento neto de la factura con el envío como servicio, propina al repartidor informativa sin asiento— y cobro en moneda extranjera —cobro en base Bs, detalle en divisa de tesorería/POS, movimientos por base, reembolso local, sin revaluación ni asiento por diferencia—):** [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §12, §13, §14, §15, §16, §17, §18, §19, §20, §21, §22 y §2.
- **Asientos contables de la contingencia offline (2.9):** [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §23 — **sin asientos offline**; la **factura POS estándar** (FVE directa) nace al sincronizar con su cobro, stock/kardex y COGS; **sin cuentas ni `EntryType` nuevos**; el descarte no genera asiento.
- **Flujos de documentos (los movimientos de caja y el `REFUND` no son documentos comerciales; la venta en espera no es un documento: la factura nace al retomar y completar; el pedido y la cotización del POS son documentos de Ventas: la factura nace al convertir a venta por `POST /pos` con `orderId`/`orderItemId`; la propina va dentro de la factura POS, cobrada aparte y sin cambiar su total fiscal; la impresión y el cajón no son documentos ni asientos: imprimen los mismos datos y el cajón solo deja auditoría `POS_DRAWER_OPEN`; la lealtad, los cupones y los regalos van dentro de la **misma factura** del POS —descuento comercial, movimiento de puntos, redención de cupón y línea de regalo a precio 0—, sin documento ni asiento propios; el **delivery** es un reparto del POS sin `SalesOrder`/`DeliveryOrder`: su factura es la venta POS normal con la línea de servicio de envío, prepago al crear y COD al entregar, con el comprobante de entrega como PDF de entrega/firma que no reemplaza la factura; el **pago en divisa** no agrega un documento comercial: la factura sigue en moneda local y el pago en divisa es un `IncomingPayment` en base Bs con detalle `PosPayment` de tesorería/POS, caja por moneda y reembolso en local; la anulación/NC los revierte; cambio asistido = NC + venta nueva; crédito/pago parcial/QR = venta + cobros; alta rápida = socio en el maestro; descuento/precio = la misma venta; terminal = solo almacén del kardex, numeración de la serie configurada y salida de impresión/cajón):** [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md).
- **Flujos de documentos de la contingencia offline (2.9):** [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) («POS → comprobante de contingencia → sincronización → factura POS») — el **comprobante `CONT-…` no es documento fiscal**; la **factura POS** nace al sincronizar con el `PosOfflineSale` de trazabilidad; el descarte queda auditado (`POS_OFFLINE_DISCARD`).
- **Plan del POS genérico estándar (Fase 0 e incrementos 1.1, 1.2-a, 1.2-b, 1.3-a, 1.3-b y 1.4; habilitadores previos a Fase 2; Fase 2 con 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.6-b, 2.7, 2.7-b y 2.9 implementados; 2.8 QR y 2.10 Verticales pendientes):** [`plan-pos-estandar.md`](../plans/plan-pos-estandar.md) y [`plan-pos-fase2.md`](../plans/plan-pos-fase2.md).
- **Centro de ayuda de la aplicación:** temas del POS `pos-intro`, `pos-checkout`, `pos-customers`, `pos-discounts`, `pos-post-sale`, `pos-parked-sales` («Venta en espera»), `pos-sales-docs` («Pedidos y cotizaciones desde el POS»), `pos-tips` («Propina en el cobro»), `pos-printing` («Impresión y cajón»), `pos-loyalty` («Lealtad, cupones y regalos»), `pos-delivery` («Delivery»), `pos-currency` («Monedas y tasas»), `pos-offline` («Contingencia offline»), `pos-sessions-terminals`, `pos-cash-movements`, `pos-blind-count`, `pos-cash-report` y `pos-roles` («Roles y permisos del POS (quién puede qué)»), más el tema de Ajustes `pos-settings` («POS: cuentas contables y autorizaciones», que incluye el vencimiento de ventas en espera y la ayuda de pedido/cotización); la ayuda de terminales resume la precedencia, las validaciones y la sección **Impresión y cajón**, la del reporte los filtros y su límite (sin drill-down), la de **Monedas y tasas** el responsable de tasas, el vuelto `LOCAL`/`PAYMENT`, el tope, la caja por moneda y la facturación en moneda extranjera (2.7-b: configuración, «Factura en», conversión, pagos, crédito/CxC, anulación/NC y límites), y la de **Contingencia offline** qué es y qué no es, activación, cliente de contingencia, límites, cómo vender, comprobante, sincronizar, conflictos y resoluciones, cierre de caja y seguridad/almacenamiento local.

---

[← Anterior: 12 · Administración](12-administracion.md) · [Volver al índice del manual](README.md)
