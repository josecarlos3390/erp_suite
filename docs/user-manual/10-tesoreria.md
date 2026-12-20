# 10 · Tesorería: cobros, pagos, anticipos y conciliación

> **Tomo 2 — Operación y reportes.** Este capítulo cubre el dinero: **cobros de clientes** y **pagos a
> proveedores**, **anticipos** y su **aplicación**, **reembolsos**, **diferencias de cambio**,
> **bancos, extractos y conciliación bancaria**, y la **caja/POS**.
>
> Pantallas verificadas en UAT2. Documentos de ejemplo: **RCB-1** (cobro 100 USD), **RCB-3**
> (anticipo 50 USD), **PAG-1** (anticipo 100 USD), **PAG-2** (pago normal 400 USD). Bancos:
> **BNB / Cuenta Corriente BNB Bs**, **CAJA-BOB**, **CAJA-USD**.

---

## 1. Antes de empezar

### 1.1 Permisos

| Pantalla | Permiso | Acciones |
|----------|---------|----------|
| Pagos Recibidos (cobros) | `incoming-payments` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Pagos Efectuados | `outgoing-payments` | `view`, `create`, `edit`, `confirm`, `cancel` |
| Bancos | `banks` | `view` (+ alta/edición según rol) |
| Extractos bancarios | `bank-statements` | `view`, `create`, `edit`, `delete` |
| Reconciliaciones | `bank-reconciliations` | `view`, `create`, `edit`, `delete` |
| Monedas | `currencies` | `view`, `create`, `edit` |
| Tipos de cambio | `exchange-rates` | `view`, `create`, `edit` (y `delete` para eliminar una tasa) |
| POS (terminales y sesiones) | `pos` | `view`, `create`, `edit`, `delete` |
| Contingencia offline (configuración, cola local, ventas de contingencia) | `pos` | `view` (ver), `create` (vender en contingencia, sincronizar, descartar), `edit` (configurar); supervisor: `pos:supervisor` (+ `sales:price-override` para aceptar el snapshot). **Sin permisos nuevos** (§5.10) |

> **Devolver abono** usa **`incoming-payments:create`** (también desde el POS). En el POS con
> destino **Caja (efectivo)** exige **caja abierta** y crea el movimiento **Reembolso de abono**
> (`REFUND`); no agrega un permiso nuevo ni requiere `pos:supervisor`. Por **Transferencia
> (banco)** no crea movimiento de caja.

### 1.2 Regla del tipo de cambio

- La moneda base es **BOB**. La moneda secundaria (UAT2: **USD**) exige **tasa del día**.
- **Si falta la tasa de hoy**, el sistema **bloquea la operación** y redirige a **Tesorería → Tipos de
  Cambio** con el aviso «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar».
- La tasa se guarda por **fecha**. Un documento usa la tasa de **su** fecha, no la de hoy (pagos,
  facturas, notas). Puede cargarse a mano, por **Asignación masiva** (rango de fechas) o **Importar
  serie**.
- **Responsable de tasas:** la tasa del día la carga un usuario o rol del **área contable/tesorería**
  con los permisos existentes **`exchange-rates:create`** (cargar) y **`exchange-rates:edit`**
  (corregir), más **`exchange-rates:view`** (leer); **no hay permiso ni rol nuevo** por el cobro
  multi-moneda. La **tasa del par/día** es la que usa el POS para cobrar en divisa (§5.9): una tasa
  por par y día, sin tasa de compra/venta separadas.
- **El POS y la tasa:** el POS **no se bloquea** porque falte la tasa del día: opera en **moneda
  local** y valida la tasa **solo** para los pagos en **divisa** (según la política
  `TODAY`/`LATEST`). El resto del ERP conserva su regla de tasa del día (§5.9).

![Tipos de cambio](img/10-tipos-cambio-lista.png)

---

## 2. Cobros de clientes (Pagos Recibidos)

### 2.1 Registrar un cobro

1. **Tesorería → Pagos Recibidos → + Nuevo Pago**.
2. Cabecera: **Fecha**, **F. Contab.**, **Cliente** (obligatorio; si el cobro viene de una factura, el
   cliente es el de la factura y no se cambia), **Referencia** (nº de transferencia, cheque, etc.) y
   **Notas**. Si la empresa está en modo sucursal, la **Sucursal** se exige.
3. En la pestaña **Detalle → Métodos de pago**, use **+ Agregar método** para cargar el cobro. Cada
   método tiene:
   - **Método** (obligatorio): Efectivo, Transferencia, Cheque, QR o Tarjeta.
   - **Banco** y **Cuenta** (caja o cuenta bancaria).
   - Según el método: **Nº Cheque**, **Fecha cheque**, **Fecha vencimiento**, **Fecha depósito**.
   - **Monto**, **Referencia** y **Notas**.
   - **Aplicar anticipo** (opcional): si el cliente ya tenía un anticipo, se elige aquí.
4. Si el cobro **no** se aplica a facturas concretas, marque **«Es un anticipo (no se asigna a
   facturas específicas)»**. Queda como saldo a favor.
5. Guarde y **Confirme**. El cobro se **postea** (asiento de caja/banco contra CxC o anticipo).

![Lista de pagos recibidos](img/10-cobros-lista.png)

![Detalle de un cobro](img/10-cobro-detalle.png)

![Líneas y aplicación del cobro](img/10-cobro-lineas.png)

### 2.2 Aplicar un cobro a facturas

En la pestaña **Detalle** del cobro encontrará tres bloques:

- **Métodos de pago** (total de métodos contra el total del documento; si no coinciden, la pantalla
  marca la **Diferencia**).
- **Distribución por cuenta contable** (líneas contables del cobro).
- **Asignación a facturas**, con las pestañas **Manual**, **Facturas pendientes** y **Notas de
  débito**; a la derecha se ve **Importe disponible / Asignado / Total**.

La asignación distribuye el importe entre una o varias facturas del cliente. Cada aplicación:

- reduce el **saldo** de la factura y aumenta el **aplicado** del cobro;
- genera el asiento de aplicación (CxC contra el cobro/anticipo);
- queda registrada como **conciliación** (visible y reversible).

La cabecera del cobro muestra **MONTO / APLICADO / SALDO** (o **ANTICIPO** cuando es un anticipo).
Cuando el saldo llega a cero el cobro queda totalmente aplicado.

### 2.3 Ver y revertir aplicaciones

Desde la lista, en la fila del cobro: **⋯ → Aplicaciones del abono**.

![Aplicaciones del abono](img/10-cobro-aplicaciones.png)

El diálogo muestra cada conciliación (**factura, importe, fecha, estado**) y el botón **Quitar
conciliación**. Al quitarla:

- se **revierte el asiento de aplicación**;
- el saldo **vuelve al abono**;
- la factura vuelve a quedar **como si no tuviera pago**;
- la conciliación **no se borra**: queda marcada como **revertida**, con **quién y cuándo**.

### 2.4 Reembolsar un abono (devolver el dinero al cliente)

Cuando el cliente tiene un **anticipo/saldo a favor** y pide el dinero:

1. En la lista de cobros, fila del abono: **⋯ → Devolver abono**.
2. Complete **Importe a devolver** y **Destino del dinero**: **Caja (efectivo)** o **Transferencia
   (banco)**.
3. Confirme con **Devolver**. Se genera el **asiento del reembolso** por el importe indicado
   (**Dr Anticipo de clientes / Cr Caja** si el destino es efectivo, o **Cr Banco** si es
   transferencia); el abono reduce su saldo.

> El reembolso **no borra** el cobro original: sale dinero de caja/banco contra el anticipo del
> cliente.

> **Reembolso desde el POS (Incremento 1.2-b, post-venta física y reembolsos).** El mismo
> **Devolver abono** existe en el POS; su efecto en el **arqueo** depende del destino:
> - **Caja (efectivo):** exige **caja abierta** en la terminal. El reembolso se registra como
>   movimiento **Reembolso de abono** (`REFUND`) en la sesión abierta, **baja el esperado**
>   (`… − retiros − entregas − reembolsos`) y se ve en el detalle de la sesión, en el **Corte X**,
>   en el **Cierre Z** y en el **Reporte de caja** (5 tipos de movimiento). El asiento es el
>   **mismo** del reembolso del abono (Dr Anticipo de clientes / Cr Caja): el movimiento **no
>   genera un segundo asiento**, solo lo enlaza; con contabilidad inactiva, el movimiento afecta
>   igual el arqueo. **No se anula desde caja** (el saldo a favor ya se devolvió al cliente).
>   El reembolso y el movimiento se crean **en la misma transacción**: si la sesión no está
>   abierta, el usuario no está asignado a la terminal o el movimiento no se puede crear, **no se
>   reembolsa** (el abono y su asiento no cambian).
> - **Transferencia (banco):** no crea movimiento de caja ni afecta el arqueo de la sesión POS
>   (el asiento va contra Banco).
> - **Desde Tesorería → Pagos Recibidos** (sin sesión POS): el comportamiento no cambia; no hay
>   movimiento de caja ni efecto en el arqueo.
> - **En tarjeta:** no está implementado; los destinos son Caja (efectivo) o Transferencia.

> **Abono generado por una NC parcial del POS.** Cuando una NC parcial **supera la deuda
> pendiente** de una factura cobrada (total o parcialmente), lo que excede queda como **abono del
> cliente** (cobro con método **Nota de crédito**), visible en **Pagos Recibidos** y reembolsable con
> **Devolver abono** desde el propio POS (cap. 13 §5.5: en efectivo con caja abierta crea el
> movimiento **Reembolso de abono** que baja el esperado; por transferencia no afecta el arqueo) o
> desde aquí con **⋯ → Devolver abono**; también se puede aplicar como **Abono del cliente** en la
> próxima venta. Ver
> [cap. 13 §7](13-pos.md#7-facturas-y-reservas-ver-imprimir-repetir-anular-y-nc).

### 2.5 Cancelar un cobro

**⋯ → Cancelar pago** anula el cobro y revierte su asiento. Si tiene aplicaciones vivas, primero se
revierten (o el sistema lo impide). El cobro queda **Cancelado**.

### 2.6 Retenciones que el cliente practica

En la cabecera hay un bloque **Retención** (monto y **Tipo de retención**): sirve cuando el cliente
retiene IT/IUE del cobro. El sistema usa la cuenta de retención por cobrar del asiento y el cobro se
registra por el neto.

---

## 3. Pagos a proveedores (Pagos Efectuados)

### 3.1 Registrar un pago

1. **Tesorería → Pagos Efectuados → + Nuevo Pago**.
2. Cabecera: **Fecha, F. Contab., Proveedor, Referencia, Notas, Sucursal** y el bloque **Retención**
   (**Monto de retención** y **Tipo de retención**: IT 3 %, RC-IVA 13 %, etc.).
3. **Detalle**: métodos de pago, banco/cuenta, monto, referencia y, cuando corresponda, **Nº Cheque** y
   fechas. Se eligen las **facturas pendientes** del proveedor y se aplica el total.
4. Si es un **anticipo**, se registra como tal y queda con saldo a favor.
5. **Confirmar**: el pago se postea (gasto/proveedor contra caja/banco o anticipo). El asiento se
   valora con la **tasa de la fecha del pago**.

![Lista de pagos efectuados](img/10-pagos-lista.png)

![Detalle del pago](img/10-pago-detalle.png)

![Detalle del pago con sus líneas](img/10-pago-lineas.png)

### 3.2 Anticipos y aplicación

- La lista muestra **TOTAL, MÉTODO, BANCO, TIPO** (**Anticipo** / **Normal**) y **ESTADO**.
- Fila **⋯ → Aplicaciones del anticipo** muestra las conciliaciones del anticipo con facturas; se
  pueden revertir igual que en cobros.
- Si el proveedor devuelve el anticipo, se registra un **cobro** (entrada de dinero) por ese importe.

![Aplicaciones del anticipo](img/10-pago-aplicaciones.png)

### 3.3 Diferencias de cambio

- Cada pago/cobro se valoriza con la **tasa de su fecha**. Si entre la factura y el pago la tasa
  cambió, la diferencia se registra automáticamente en las cuentas de **diferencia de cambio** que
  estén mapeadas (**Mapeos contables → EXCHANGE_GAIN / EXCHANGE_LOSS**).
- Para revaluar saldos en moneda extranjera al cierre, use **Informes → Reportes → Revaluación por
  Diferencia de Cambio**: elija la **fecha de revaluación**, las **cuentas a revaluar** (si no
  selecciona ninguna, toma todas las de moneda extranjera), una **nota** y **Previsualizar**. El
  sistema propone el asiento de revaluación por la diferencia entre el saldo contable y el valor a la
  tasa de la fecha.

![Revaluación por diferencia de cambio](img/10-diferencias-cambio.png)

> Las diferencias de cambio **no se editan a mano**: se generan por la valoración del documento o por
> la revaluación de fin de período.

---

## 4. Bancos, extractos y conciliación bancaria

### 4.1 Bancos y cuentas

**Tesorería → Bancos** lista las entidades (**Código, Nombre, SWIFT/BIC, País, Cuentas**) y sus
cuentas. Ejemplo: **BNB** (Banco Nacional de Bolivia) con **Cuenta Corriente BNB Bs**; **CAJA** con
**Caja Moneda Nacional (CAJA-BOB)** y **Caja Moneda Extranjera (CAJA-USD)**.

- **+ Nuevo Banco**: código, nombre, SWIFT/BIC y país.
- **Ver Cuentas**: administra las cuentas (moneda, número, cuenta contable asociada).

![Bancos](img/10-bancos-lista.png)

### 4.2 Extractos bancarios

**Tesorería → Extractos Bancarios**. El extracto es la foto de lo que informa el banco.

1. **+ Nuevo Extracto** → **Cuenta bancaria**, **Fecha del extracto**, **Moneda**, **Inicio/Fin de
   período**, **Saldo inicial/final** y **Notas**.
2. Cargue las líneas con **Agregar Línea** o **Importar** desde **CSV/Excel** (.csv, .xlsx, .xls).
   Columnas: **# , Fecha, Descripción, Referencia, Débito, Crédito, Monto, Cuenta contable, Tipo
   cargo, Socio, Proyecto**.
3. **Crear Extracto**.

![Lista de extractos](img/10-extractos-lista.png)

### 4.3 Reconciliaciones

**Tesorería → Reconciliaciones**. La lista muestra **Cuenta bancaria, Período, Saldo extracto, Saldo
conciliado, Diferencia, Estado**; el documento compara el extracto con los registros del sistema y
permite **generar ajustes** si hace falta.

1. **+ Nueva Reconciliación** → **Cuenta bancaria**, **Extracto bancario**, **Inicio/Fin de período**,
   **Saldo inicial/final**.
2. El sistema propone los movimientos del sistema del período. Marque los que aparecen en el extracto
   (conciliados) y deje fuera los que no.
3. Los movimientos del extracto **sin registro** en el sistema generan la **diferencia**; puede
   crear el ajuste correspondiente (cargo/abono bancario) desde la misma pantalla.
4. **Crear Reconciliación**. Queda en **Borrador** hasta conciliar; la **diferencia** debe quedar en
   cero para cerrar el período.

![Reconciliaciones](img/10-conciliaciones-lista.png)

![Nueva reconciliación](img/10-conciliacion-form.png)

> **Cierre mensual:** el saldo conciliado de cada cuenta debe coincidir con el mayor de la cuenta
> bancaria. Si no coincide, revise movimientos sin conciliar y extractos incompletos.

---

## 5. Caja y POS

> **Alcance.** Esta sección resume la caja y el POS; el detalle operativo del capítulo está en
> [**13 · POS**](13-pos.md). El POS es **genérico**; están vigentes la **Fase 0** y los
> **Incrementos 1.1 «caja completa»**, **1.2-a «post-venta financiera»**, **1.2-b «post-venta
> física y reembolsos»**, **1.3-a «cobro con pago parcial, crédito/fiado y QR»**, **1.3-b «cliente
> y descuentos»**, **1.4 «terminal, roles y reportes»** (con el que se **cierra la Fase 1**) y los
> **Incrementos 2.1 «venta en espera»**, **2.2 «pedido y cotización desde el POS»**, **2.3
> «propina en el cobro»**, **2.4 «impresión y cajón»**, **2.5 «lealtad, cupones y regalos»**,
> **2.6 «delivery»** y su ampliación **2.6-b «delivery avanzado»**, **2.7 «cobro en moneda
> extranjera y caja por moneda»** y **2.7-b «facturación en moneda extranjera»**:
> **terminal con almacén, serie de facturación y formato de impresión** (opcionales, con
> precedencia), **movimientos de caja** (incluido el **Reembolso de abono** en el
> arqueo), **arqueo ciego**, **Corte X / Cierre Z** con movimientos y **reimpresión sellada**,
> **reporte de caja** (5 tipos de movimiento; filtros de **Sucursal**, **Estado de sesión** y
> **Producto**, además de fecha, terminal y cajero), **NC parcial desde el POS** (regla anular vs
> NC por plazo, **reingreso selectivo al stock** y saldo a favor), **cambio asistido**, **pago
> parcial y crédito (fiado)** con cupo del socio y **CxC** (la factura queda **Abierta (`OPEN`)**
> con saldo; el crédito **no es un cobro** ni toca el cajón), **QR** con referencia obligatoria
> (sin integración bancaria; mapeo de Banco), **Ajustes** (**Permitir pago QR** en la sección
> **POS — Pago QR** y la **Política de crédito (fiado)** en **Crédito de clientes**, la misma del
> ERP) y la **excepción de crédito** con supervisor y motivo (`credit:override`), **alta rápida
> de cliente** («+ Nuevo cliente»), **descuento manual con tope** (`posLineDiscountMaxPct`) y
> **precio manual autorizado**. La **venta en espera** (Incremento 2.1 de Fase 2) ya está
> **implementada**: permite **aparcar**, **retomar** y **descartar** carritos **sin crear factura,
> stock, caja ni asiento**; **no entra en el arqueo, el esperado, las ventas ni el reporte**, y
> cerrar caja **no la borra** (§5.3). El **pedido y la cotización desde el POS** (Incremento 2.2)
> ya están **implementados**: se guardan con caja abierta y cliente obligatorio, pero **no mueven
> la caja** (ni cobro, ni movimiento, ni arqueo); el cobro ocurre recién al **convertir a venta**
> (§5.4). La **propina en el cobro** (Incremento 2.3) ya está **implementada**: se cobra **aparte**
> del total de la factura con su **forma de pago** propia; la **propina en efectivo** entra al
> cajón y al **esperado**, y el arqueo, el Corte X/Z y el Reporte de caja la publican aparte
> (`tipsTotal`, `cashTips`, `totals.tips`, **Por método** y **Por cajero**); **Anular** la
> revierte y la **NC no** (§5.5). La **impresión y el cajón** (Incremento 2.4) ya están
> **implementados**: la terminal elige **Navegador/PDF** (`BROWSER`) o **Agente local** (`AGENT`,
> ESC/POS de rollo 58/80 mm y cajón), con formatos **rollo / carta / media carta**; el ticket, el
> Corte X y el Cierre Z salen por agente o por **PDF** (fallback si el agente falla), y el cajón
> se abre **en cada cobro** (según configuración) o **manualmente** con auditoría
> **`POS_DRAWER_OPEN`** (§5.6). La **lealtad, los cupones y los regalos** (Incremento 2.5) ya
> están **implementados**: el canje de puntos y el cupón son **descuentos**, no cobros; la
> lealtad **no es caja** ni mueve el arqueo, el efectivo esperado ni el Reporte de caja; los
> regalos mueven stock/kardex al costo (no son plata); **anular** o la **NC** revierten la
> lealtad (§5.7). El **delivery** (Incremento 2.6) ya está **implementado**: en **prepago** el
> cobro se registra en la **sesión de creación** y en **contra entrega (COD)** **al entregar** en
> la sesión abierta (el repartidor rinde el efectivo a caja); la **propina al repartidor** es
> **informativa** y queda **fuera del arqueo**; la **anulación prepago** (no entregado o cancelar,
> con supervisor) saca la factura del arqueo; el **reporte de delivery** es aparte y **no** es el
> Reporte de caja (§5.8). La ampliación **2.6-b «delivery avanzado»** (apagada por defecto) suma
> la **propina real** (también **fuera del arqueo**: la cobra el repartidor en efectivo al
> entregar), la **reserva de stock en COD** (no toca caja: es disponible de inventario) y la
> **comisión de la app** (informativa, no es caja); la **tarifa por distancia** es parte del envío
> y se cobra como el resto del reparto (§5.12). **Imprimir y abrir el cajón no cambia importes, arqueo ni
> asientos.** El **cobro en moneda extranjera y la caja por moneda** (Incremento 2.7) ya están
> **implementados**: el POS cobra en divisa (efectivo, no-efectivo o mixto) con **vuelto en Bs o en
> la divisa**; la **factura y la contabilidad siguen en moneda local**; la caja se abre, se cuenta y
> se cierra **por moneda** (`currencyBalances`, `expectedTotalBase` y `totalDifferenceBase`), los
> **movimientos** pueden ser en divisa (asiento en Bs por su equivalente) y las **anulaciones/NC**
> reembolsan en **moneda local** (la divisa permanece en caja). La **valorización al arqueo es
> informativa** (tasa del día) y **no** hay revaluación de caja ni asiento automático por diferencia
> (§5.9). La **facturación en moneda extranjera (2.7-b)** —factura en la divisa, CxC ME,
> revaluación por Tesorería y anulación/NC/reembolso en la divisa— se documenta en §5.11. Quedan
> **fuera de esta edición (Fase 2 o límites
> declarados)**:
> la devolución física de una **FRV** desde el POS (se registra en **Ventas → Devoluciones**), el
> reembolso en **tarjeta**, la pantalla combinada de cambio/venta automática, y lo de **Fase 2**
> que falta (**2.8 QR bancario**, e-facturación, **2.10 verticales**); la **contingencia offline
> (2.9)** se documenta en §5.10.
> **Zebra/ZPL no** está implementado: una Zebra que solo hable ZPL se imprime por el driver/PDF.
> Ver [`plan-pos-estandar.md`](../plans/plan-pos-estandar.md).

> **Habilitadores previos a Fase 2 (no es un incremento de Fase 1).** Dos cambios transversales
> del POS que tocan la tesorería:
>
> - **Cuentas del POS explícitas.** El POS **no tiene plan de cuentas propio**: la **Caja** es el
>   mapeo **`INCOMING_PAYMENT / CASH`** de **Configuración → Mapeos contables** (no un ajuste del
>   POS ni de la terminal), el **Banco/QR** es **`INCOMING_PAYMENT / BANK`**, la **CxC** del fiado
>   es la del socio (o el mapeo `ACCOUNTS_RECEIVABLE`), y el ingreso/IVA/devoluciones salen del
>   artículo y del indicador de impuesto. El **modal de movimiento** muestra la **Cuenta de Caja**
>   resuelta por el backend (`GET /pos/config.cashAccount`) y avisa si falta el mapeo; la
>   **contrapartida** se elige ahí. En **Ajustes → POS** hay una sección informativa **POS —
>   Cuentas contables** con el enlace a **Mapeos contables** (el POS no tiene plan de cuentas
>   propio). La Caja es **una sola por empresa**: el mapeo no distingue terminal ni caja física.
> - **Excepciones solo por supervisor.** Toda excepción del POS (crédito sobre cupo, descuento
>   manual sobre el tope y precio manual) exige un **autorizador supervisor**: **`pos:supervisor`
>   + el permiso específico** (`credit:override`, `discounts:authorize` o
>   `sales:price-override`; el admin `*:*` pasa). Un vendedor con solo el permiso específico
>   recibe **403** y debe pedir credenciales de supervisor. Detalle en
>   [cap. 13 §12](13-pos.md#12-roles-cajero-pos_supervisor-y-administrador) y en la
>   [guía de parametrización de cuentas](../guides/guia-parametrizacion-cuentas.md) §3.

### 5.1 Terminales y sesiones de caja

- **Ventas → Punto de venta → Terminales POS**: alta y edición de terminales con **código,
  nombre, sucursal, estado, usuarios asignados** y, opcionalmente, **almacén**, **serie de
  facturación** (`SALE_INVOICE`), **formato de impresión** (**Por defecto (rollo)**, **Rollo**,
  **Carta** o **Media carta**) y la sección **Impresión y cajón** (**transporte**
  `BROWSER`/`AGENT`, **impresora**, **impresora del cajón**, **URL del agente**, **ancho del
  rollo** 58/80, **copias** 1..3, **cajón** y **apertura en cada cobro**; §5.6). La **sucursal**
  del documento es siempre la del terminal; la **precedencia** es:
  **almacén** del terminal si está definido (si no, el del usuario/seleccionado), **serie** del
  terminal si está definida (si no, la del motor de series; la **venta menor** conserva `POS-`) y
  **formato** del terminal si está definido (si no, rollo), aplicado al **ticket** y al **Corte X
  / Cierre Z** (y a la cotización/pedido del POS). Un terminal **sin** configuración nueva se
  comporta como en la Fase 0; el almacén
  y la serie se validan contra la sucursal. La terminal **no define cuentas contables**: la Caja y
  el Banco/QR salen de los mapeos `INCOMING_PAYMENT / CASH` y `INCOMING_PAYMENT / BANK` (el POS no
  tiene plan de cuentas propio ni por caja física). La **impresión** por defecto sigue siendo
  **PDF** desde el navegador; con **transporte `AGENT`** el rollo ESC/POS va por el **agente
  local**, y el **cajón** (si está habilitado) se abre **siempre** por el agente (§5.6). La
  lista muestra la configuración efectiva, incluido el **transporte**
  de impresión (**«Navegador / PDF»** o **«Agente local»**). Los usuarios se asignan en la ficha
  del usuario (**TERMINALES POS ASIGNADAS**); al
  crear un terminal, el creador queda asignado. El detalle está en [cap. 13 §2](13-pos.md#2-terminales-pos).
- **Ventas → Punto de venta → Sesiones POS**: **Terminal, Usuario, Apertura, Cierre, Saldo inicial,
  Saldo final, Estado, Facturas** y las columnas **Esperado** y **Diferencia** (en sesiones
  abiertas ambas son **«—»** porque el arqueo aún no está cerrado; en cerradas se muestran los
  valores persistidos). **Abrir caja** inicia una sesión con el saldo inicial; al cerrar se
  declara el saldo final contado y el sistema calcula **esperado**, **contado**, **diferencia** y
  **desglose por método de pago**, con el efecto de los **movimientos de caja** y el contador de
  impresiones del Z (`reprintCount`).
- En **Sesiones POS**, el **detalle** de la sesión se abre haciendo **clic en su fila** (también
  en las abiertas; los botones de la fila hacen su acción propia: **Cerrar caja** y **Corte X** en
  una abierta; **Ver detalle** en una cerrada). El **detalle** muestra ventas totales, efectivo
  esperado, contado, diferencia, **movimientos de caja** (Ingreso, Egreso, Retiro, Entrega de
  turno y **Reembolso de abono**) y desglose por método; en una **abierta** ofrece **Registrar
  movimiento**, **Corte X** y, por fila posteada, **Anular movimiento** —salvo en el **Reembolso
  de abono** (`REFUND`), que no se anula desde caja y muestra «No se anula desde caja»— (además
  del botón **Movimiento de caja** del POS); en una **cerrada** ofrece **Imprimir cierre (Z)** o
  **Reimprimir cierre (Z)** según si ya se imprimió, con **sello de reimpresión** desde la 2.ª
  impresión. Tras cerrar, se abre el detalle de la sesión. El **esperado en vivo** de una abierta
  se ve en el Corte X, en el modal de cierre y en su detalle. Si hubo **propina**, el detalle
  expone en su **API** `tipsTotal` (Σ de la propina de las facturas activas del turno) y
  `cashTips` (Σ de la propina en efectivo) y el **desglose por método** incluye la propina en su
  **Monto**; el **PDF del Corte X/Cierre Z** los imprime como **Propinas:** y **Propinas en
  efectivo:**. La **pantalla** del detalle no tiene una fila «Propinas» aparte (§5.5).
- **Reporte de caja:** en **Sesiones POS**, pestaña **Reporte de caja**, visible solo para quien
  tiene `pos:supervisor` o `*:*` (endpoint `GET /pos/reports/cash`). Filtros **Desde/Hasta**
  (día del tenant, por apertura de sesión, `to` inclusivo), **Sucursal**, **Terminal**, **Cajero**,
  **Estado de sesión** (**Todas las sesiones** / **Abiertas** / **Cerradas**) y **Producto**; totales **por
  cajero**, **por método de pago** y **por producto**; resumen de **movimientos por tipo**
  (**Ingreso**, **Egreso**, **Retiro**, **Entrega de turno** y **Reembolso de abono**; el neto
  descuenta los reembolsos); exportación **CSV** y **PDF**, que reflejan los filtros vigentes.
  El filtro **Producto** acota las sesiones a las que tienen una factura activa con una línea de
  ese artículo: **Ventas totales** = facturas activas que lo contienen; **Efectivo** = sus cobros
  `CASH` posteados **+ la propina en efectivo** de esas facturas; **Por método** = todos los
  cobros posteados de esas facturas **+ la propina**; **Por producto**
  = solo la fila del artículo; **Movimientos** = los de esas sesiones; **Esperado/Contado/
  Diferencia** = de la **sesión completa** (con Producto, **Por producto** no tiene por qué igualar
  **Ventas totales**). **Sucursal** filtra por la sucursal **actual** del terminal de la sesión y
  **Estado de sesión** por `OPEN`/`CLOSED`; ambos restringen todas las secciones y conservan la
  fórmula (contado/diferencia solo de `CLOSED`; `CLOSED` con esperado persistido). **Por método**
  agrupa los cobros de las ventas —efectivo, tarjeta, transferencia y **QR**— **más la propina en
  el método de su forma de pago** (`Monto` = cobros + propina; en CSV/PDF/API, columna
  **Propinas**); el **abono del cliente** no crea un cobro nuevo y el **crédito (fiado)** no es un cobro,
  así que ninguno de los dos aparece como método (su importe sí está en las ventas totales). El
  **esperado** de caja sigue sumando **solo efectivo** (cobros + **propina en efectivo**):
  **QR**, transferencia, tarjeta, abono y crédito no entran al cajón. **Límites:** no hay filtro
  dedicado por método de pago (el desglose
  **Por método** ya lo muestra) ni drill-down/reimpresión desde el reporte (para el detalle o el
  Z, abra la sesión en **Sesiones POS**).
- **Arqueo ciego:** si está activo (Ajustes → POS, `Administración → Configuración →
  Parametrización`), el cajero no ve el **esperado**, la **diferencia** ni el **desglose por
  método** de una sesión abierta (ni en pantalla ni en API/PDF); el supervisor sí. El cierre del
  cajero muestra solo **Efectivo contado**; al cerrar, el Z publica contado, esperado y
  diferencia. Ver [cap. 13 §9](13-pos.md#9-arqueo-ciego).

![Sesiones de caja](img/10-pos-sesiones.png)

> La captura es **anterior a la Fase 0 y al Incremento 1.1**: la tabla actual muestra además
> **Esperado**, **Diferencia** y el contador de reimpresiones del Z; las acciones de la sesión
> permiten **Corte X**, **Registrar movimiento** o **Imprimir/Reimprimir cierre (Z)** según el
> estado, y la pantalla incluye la pestaña **Reporte de caja** para supervisores.

### 5.2 Punto de venta

**Ventas → Punto de venta → POS** es la pantalla de venta rápida: búsqueda de artículos o lectura
de código de barras, carrito, unidad de medida, descuento de línea, lote/serie, cliente (o
**consumidor final** por defecto si está configurado), medios de pago y emisión del documento.
Requiere una **sesión de caja abierta** en la terminal. El POS usa las mismas reglas de stock,
precio, impuestos, contabilidad, cobros y permisos que el resto del sistema.

> **Dimensiones y proyecto automáticos (2026-12-19).** El cajero **no captura** proyecto ni
> dimensiones: las reglas de **Configuración de Dimensiones → Automatización** completan
> `projectId`/`projectCode` y `dimension1..5` al vender (por ítem, grupo, canal `POS`/`APP`,
> terminal, app externa, sucursal, almacén, socio o proyecto), también en la factura en divisa y
> en el delivery. **No cambia la caja, el arqueo, el esperado ni los pagos**; el asiento lleva el
> proyecto en todas las líneas y las dimensiones solo en las cuentas de resultado. La NC del POS
> hereda las dimensiones de la factura. Si un objetivo es obligatorio y falta, la venta se rechaza
> antes de crear factura, stock, caja o asiento. Ver
> [guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md) y
> [cap. 13 §5.20](13-pos.md#520-dimensiones-automáticas-proyecto-y-dimensiones-15).

- **Tipo de factura:** **Factura directa** (FVE; mueve inventario y la entrega es inmediata) o
  **Factura con entrega pendiente** (FRV; no mueve inventario; se entrega después con una
  **Entrega**). La FRV es la factura final de ese circuito: no hay una FVE posterior.
- **Pagos (pago parcial, QR y crédito):** medios **Efectivo** (con **Recibido** y **Cambio**),
  **Tarjeta**, **Transferencia**, **QR**, **Abono del cliente** y **Crédito (fiado)**; se pueden
  **mezclar**. El checkout muestra siempre **Total**, **Pagado**, **A crédito** y **Restante**; no
  se confirma si **Pagado + A crédito ≠ Total** (mensajes «Faltan Bs X por cobrar o asignar a
  crédito.» / «El pago excede el total.»). Un **pago parcial** deja el resto a **crédito** (o lo
  cobra con otro medio): **Crédito (fiado)** es la parte de la venta que queda en **CxC** y **no
  es un cobro**; la factura nace **Abierta (`OPEN`)** con saldo pendiente. Detalle en
  [cap. 13 §5](13-pos.md#5-vender).
- **Crédito (fiado), cupo y política:** solo para un **cliente identificado y activo** (no para el
  **consumidor final**, ni cliente inactivo o bloqueado). La venta se registra con **Crédito
  (fiado)** y el checkout muestra el panel **Cupo del cliente** (**Cupo, Consumido, Disponible,
  Política**, más el **A crédito** actual) tomado de `GET /credit/partners/:id`, con las **mismas
  fórmulas** que el ERP. La **política del tenant** (`SystemSettings.creditPolicyMode`, la misma
  de **Parametrización → Crédito de clientes**) es **`off`** (Desactivada: sin control; con o sin
  cupo el POS avisa y no inventa un cupo), **`warn`** (Avisar: avisa y permite) o **`block`**
  (Bloquear: rechaza si el crédito excede el cupo disponible). Con **`block`** y exceso, el
  checkout pide **Autorización de excepción**: **Motivo de la excepción** obligatorio + **Usuario
  del supervisor** y **Contraseña** de un supervisor con **`pos:supervisor`** **+**
  **`credit:override`** (o un administrador `*:*`), y se confirma con **Autorizar excepción
  (supervisor)**; queda `AuditLog` **`CREDIT_OVERRIDE`**. Un vendedor con solo `credit:override`
  (sin `pos:supervisor`) recibe **403** y debe pedir credenciales de supervisor. El **crédito no
  toca el cajón** y **no es un cobro**; el saldo pendiente
  se cobra después en **Tesorería → Pagos Recibidos** (cap. 10 §2), no desde el POS en este
  incremento.
- **Alta rápida de cliente («+ Nuevo cliente»):** junto al selector de cliente del POS (barra de
  búsqueda), crea un socio mínimo en el maestro con **Nombre / Razón social** y **NIT / Documento**
  obligatorios y **Teléfono** y **Email** opcionales; al guardar, el cliente queda **seleccionado**
  en la venta.
  Usa `POST /pos/customers` con **`pos:create`** (el cajero no necesita `partners:create`), delega
  en el maestro (tipo cliente, **cuentas CxC/anticipo por defecto**, condición Contado e indicador
  de impuesto por defecto) y **no** edita la ficha ni captura cupo, cuentas, tipo o condiciones.
  Duplicado por NIT/documento → **409** `Ya existe un cliente con el documento/NIT <nit>: <code> —
  <name>` (no crea). Deja `AuditLog` `CREATE`/`Partner`. Detalle en
  [cap. 13 §5](13-pos.md#5-vender).
- **Descuento manual con tope:** el **descuento automático** del motor de precios (grupos,
  acuerdos, listas) **no cuenta** contra el tope; el **manual** de línea (el `%` o monto que
  captura el cajero) se compara con el ajuste **Tope de descuento manual por cajero (%)**
  (`posLineDiscountMaxPct`, `0..100`, **0 por defecto** → todo descuento manual exige supervisor).
  Sobre el tope, el checkout activa **«Autorización de excepción»** de un supervisor con
  **`pos:supervisor`** y **`discounts:authorize`** (motivo **opcional**, «Motivo del descuento
  (opcional)»); sin autorización la venta no se completa (403) y las credenciales del cajero
  responden 403. Un vendedor con solo `discounts:authorize` (sin `pos:supervisor`, p. ej. un
  `USER` con la matriz legacy marcada) **tampoco autoriza**: recibe **403** y debe pedir
  credenciales de supervisor. El descuento baja la base y el IVA se calcula sobre el neto; el total baja; la
  **autorización no cambia el asiento** y queda en `AuditLog` (`discountOverrides`: líneas, `%`
  manual, tope, motivo y autorizador). Solo existe descuento **manual de línea**; el POS no captura
  descuento de cabecera. Detalle en [cap. 13 §5](13-pos.md#5-vender).
- **Precio manual autorizado:** el campo de precio queda **bloqueado** para el cajero; el botón
  **«Cambiar precio (supervisor)»** pide **Nuevo precio** (> 0), **Motivo del precio manual**
  (obligatorio) y, si quien captura no tiene **`pos:supervisor` + `sales:price-override`**
  (admin `*:*`), las credenciales de un supervisor que tenga **ambos**; con ambos basta el motivo.
  Un vendedor con `sales:price-override` pero **sin `pos:supervisor` no autoriza**: recibe **403**
  y debe pedir credenciales de supervisor. Sin `priceOverride` el `price` se ignora y manda el
  motor; con `priceOverride` sin autorizador supervisor → **403**; sin motivo → **400**. El precio autorizado se aplica a la
  línea, subtotal, IVA, total y **asiento de venta**; el ticket/PDF muestra el precio autorizado.
  El **kardex/COGS** de la FVE directa sigue al costo promedio (la cantidad no cambia). El
  **descuento automático** de esa línea deja de aplicarse (un descuento manual capturado sí se
  calcula sobre el precio autorizado). La traza **precio original → precio autorizado, motivo y
  autorizador** queda en `AuditLog`
  (`priceOverrides`), **sin columnas nuevas** en la factura. Un **mismo supervisor** puede
  autorizar crédito, descuento y precio en la misma venta; si le falta un permiso, 403 nombrando el
  permiso. Detalle en [cap. 13 §5](13-pos.md#5-vender).
- **Propina en el cobro (Incremento 2.3 de Fase 2):** en el checkout, el cajero registra la
  **propina** como monto único (`tipAmount`, editable o botones **5 % / 10 % / 15 % / Sin
  propina**) con su **forma de pago** (**Efectivo**, **Tarjeta**, **Transferencia** o **QR**) y el
  resumen **Total venta / Propina / Total a pagar**. **Se cobra aparte del total de la factura**:
  los pagos siguen cubriendo exactamente el total de la venta; la propina **no** crea un cobro ni
  `PaymentReconciliation`, no mueve `paidAmount`/`balanceDue`/CxC y **no** integra la base de IVA
  ni el total fiscal. No se admite en **ventas a crédito**, **facturas de reserva** ni **ventas
  menores**. La **propina en efectivo** suma al **esperado**; la cobrada por tarjeta,
  transferencia o **QR** se concilia por su método; la **API**, el **CSV** y el **PDF** la publican
  aparte (`tipsTotal`/`cashTips`/`tips`); en la pantalla, el **Efectivo**, el **Esperado** y el
  **Monto** por método ya la incluyen (sin fila/columna «Propinas» aparte). **Anular** la
  revierte; la **NC no**. Detalle en
  [cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2) y **§5.5**.
- **QR:** método **QR** con **Referencia \*** obligatoria (N° de operación; se guarda **recortada**
  en el cobro; vacía o solo espacios se rechaza) y el aviso «QR: el POS registra el pago con su
  referencia; no hay integración bancaria ni
  confirmación automática de la acreditación. La conciliación es manual.». Contablemente usa el
  **mapeo de Banco** (`INCOMING_PAYMENT / BANK`, el mismo de la transferencia; **sin cuenta QR
  propia**) y la conciliación con el banco es **manual**. El **arqueo** no cambia: solo suma
  efectivo; el **reporte de caja** lo muestra en **Por método**. Se controla con el ajuste
  **Permitir pago QR** (`posQrEnabled`, activado por defecto): si se desactiva, el POS no ofrece
  QR y el backend rechaza.
- **Post-venta (Devolver / Acreditar):** en la pestaña **Facturas** del POS, sobre una factura o
  reserva **activa**, la acción **Devolver / Acreditar** abre la **NC parcial** (líneas y
  cantidades, motivo, **«Reingresar al stock»** por línea y autorización de supervisor). La regla
  de plazo es la del ERP: **dentro del plazo de anulación** (por defecto hasta el día 9 del mes
  siguiente) corresponde **Anular**; **fuera del plazo** —y dentro de `creditNoteMaxDays`, 180
  días por defecto, `0` = sin límite— corresponde la **Nota de Crédito**. La NC parcial reutiliza
  el motor de NC (mismo asiento e IVA; el POS no tiene asiento propio). En una **FVE directa**,
  cada línea inventariable trae **«Reingresar al stock»** (marcada por defecto): si se desmarca,
  la NC **acredita igual** pero **no devuelve stock** de esa línea; servicios/no inventariables y
  **FRV** dicen **«No aplica»** (la NC de una FRV **no mueve stock**; la devolución física de la
  FRV se registra en **Ventas → Devoluciones**). Si la NC supera la deuda pendiente (factura
  cobrada total o parcialmente), lo que excede queda como **saldo a favor** del cliente: un
  **abono** visible en **Tesorería → Pagos Recibidos** y reembolsable con **Devolver abono** (o
  aplicable como **Abono del cliente** en la próxima venta). Cuando la NC genera saldo a favor,
  el resultado ofrece **«Iniciar cambio (nueva venta)»** para un **cambio asistido** (NC + venta
  nueva con **Abono del cliente** y la diferencia por los medios del POS; no hay pantalla
  combinada ni venta automática). Detalle en
  [cap. 13 §7](13-pos.md#7-facturas-y-reservas-ver-imprimir-repetir-anular-y-nc).
- **Movimientos de caja:** **Movimiento de caja** en el POS con caja abierta (o **Registrar
  movimiento** en el detalle de la sesión): **Ingreso**, **Egreso**, **Retiro** y **Entrega de
  turno**, con **importe**, **motivo** obligatorio, **cuenta de contrapartida** (obligatoria con
  contabilidad activa), referencia y observaciones. Con contabilidad activa, el modal muestra la
  **Cuenta de Caja (mapeo INCOMING_PAYMENT / CASH)** que resuelve el backend
  (`GET /pos/config.cashAccount`) y aclara que **la Caja no se elige ahí**: el selector es para la
  **contrapartida**; si falta el mapeo, avisa «Falta el mapeo de Caja (INCOMING_PAYMENT / CASH) en
  Configuración → Mapeos contables; el movimiento no se podrá registrar.» y el backend rechaza el
  alta (rollback). **Retiro y Entrega de turno** exigen
  autorización de supervisor; **Ingreso/Egreso** los registra el cajero. Un movimiento no se
  edita ni se borra: se **anula** solo con la caja abierta, motivo y supervisor; los anulados
  conservan traza y no afectan el arqueo. El quinto tipo, **Reembolso de abono** (`REFUND`), **no
  se registra desde el formulario**: lo crea **Devolver abono** con destino **Caja (efectivo)** y
  caja abierta; **baja el esperado** y **no se anula desde caja** (el saldo a favor ya se devolvió
  al cliente). Con destino **Transferencia (banco)** no hay movimiento ni efecto en el arqueo.
- **Ticket:** se pide con `POST /pos/print-jobs` y sale en el **formato del terminal** (**Rollo**,
  **Carta** o **Media carta**; si no define formato, **rollo**). Con **transporte `AGENT`** y
  formato rollo, el POS manda **bytes ESC/POS** al **agente local** y muestra **«Ticket enviado a
  la impresora»**; con **`BROWSER`** o formato **carta/media carta**, abre el **PDF** en una
  pestaña (se imprime con el driver). Si el agente falla, se abre el **PDF equivalente** con el
  aviso **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**; la venta no se
  bloquea. El PDF **carta** también está disponible desde la factura y **Ventas → Documentos**.
- **Impresión y cajón (Incremento 2.4 de Fase 2):** la terminal elige por dónde imprime el rollo
  (**Navegador / PDF** o **Agente local ESC/POS** de 58/80 mm) y si tiene **cajón**. Con cajón
  habilitado, el cajón se abre **en cada cobro** si la terminal tiene **Abrir el cajón en cada
  cobro**, y **siempre** con el botón manual **«Abrir cajón»** (requiere caja abierta); cada
  apertura ordenada se audita como **`POS_DRAWER_OPEN`** y no genera asiento. La
  **impresión/cajón no cambia importes, IVA, stock ni arqueo**; la configuración está en
  **Terminales POS → Impresión y cajón** (§5.6, [cap. 13 §5.13](13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2)).
- **Venta en espera (Incremento 2.1 de Fase 2):** el cajero puede **aparcar** el carrito,
  **retomarlo** o **descartarlo** (§5.3). Aparcar **no crea factura ni movimiento de caja, no
  mueve stock ni consume numeración y no reserva stock**; la venta nace recién al retomar y
  completar con el flujo normal del POS. **No entra en el arqueo, el esperado, las ventas ni el
  reporte de caja**, y cerrar caja **no borra** las ventas en espera. TTL en Ajustes → POS
  (`posParkedSaleTtlMinutes`, 5–10080 min; default 1440); detalle en
  [cap. 13 §5.10](13-pos.md#510-venta-en-espera-aparcar-retomar-y-descartar).
- **Pedido y cotización desde el POS (Incremento 2.2 de Fase 2):** el cajero puede **guardar un
  pedido o una cotización** en el mostrador (con caja abierta y cliente obligatorio) y después
  **convertirlos a venta**; el pedido y la cotización **no mueven la caja** (no hay cobro, ni
  movimiento de caja, ni ingreso en el arqueo ni en el Reporte de caja) y no generan asiento. El
  **cobro** (efectivo, tarjeta, transferencia, QR, abono o crédito) se registra recién al
  **convertir a venta** en el POS, que recién entonces impacta caja, arqueo y reporte como
  cualquier venta. Detalle en [cap. 13 §5.11](13-pos.md#511-pedidos-y-cotizaciones-desde-el-pos)
  y §5.4.
- **Corte X / Cierre Z:** con caja abierta, **Corte X** (en la cabecera del POS o en el detalle)
  muestra ventas, esperado en vivo, **movimientos** y desglose, con contado/diferencia **«—»**;
  es repetible y no lleva sello. Al cerrar, **Cierre Z** fija contado, esperado y diferencia e
  incluye los movimientos; **ambos** salen en el **formato del terminal** (**Rollo**, **Carta** o
  **Media carta**; sin formato configurado, **rollo**): con **agente local** y rollo van a la
  impresora (**«Corte X enviado a la impresora»** / **«Cierre Z enviado a la impresora»**), si no
  se abre el **PDF**; si el agente falla, se abre el PDF con el aviso de fallback (§5.6). La
  **reimpresión** desde la 2.ª impresión lleva sello
  (**REIMPRESIÓN N° … — fecha/hora — usuario**). El esperado de caja es **saldo inicial +
  efectivo imputado a las ventas + propina en efectivo + ingresos − egresos − retiros − entregas − reembolsos de
  abono** (solo movimientos posteados; los anulados no suman; no incluye tarjeta, transferencia,
  abono, **QR ni crédito (fiado)**). Un **Reembolso de abono** en efectivo **baja el esperado**;
  el reembolso por transferencia no afecta el arqueo. Las ventas totales son las no anuladas, sin
  la consolidada de ventas menores y **sin propina**. Si hubo **propina**, el **PDF** del X/Z
  muestra **Propinas:** y **Propinas en efectivo:**, y el desglose agrega la columna **Propinas**
  con el **Monto** = cobros + propina (§5.5).
- **Contabilidad de los movimientos:** con contabilidad activa, cada movimiento exige cuenta de
  contrapartida y genera un asiento posteado (**Ingreso:** Dr Caja / Cr contrapartida;
  **Egreso/Retiro/Entrega:** Dr contrapartida / Cr Caja); si falta la cuenta o el mapeo de Caja,
  o el asiento falla, **el movimiento no se registra**. La cuenta de **Caja** sale del mapeo
  `INCOMING_PAYMENT / CASH` (la misma que el modal muestra como «Cuenta de Caja»); es **una sola
  por empresa** (no distingue terminal ni caja física) y el POS no tiene un plan de cuentas
  propio. Con contabilidad inactiva es solo
  operativo (afecta el arqueo, sin asiento). El **Reembolso de abono** (`REFUND`) no genera un
  asiento propio: **enlaza** el asiento del reembolso del abono (Dr Anticipo de clientes / Cr
  Caja o Banco); si la contabilidad está inactiva, el movimiento igual afecta el arqueo. No es
  una venta ni una compra: **no genera IVA ni entra a libros**. Detalle en
  [cap. 13 §4](13-pos.md#4-movimientos-de-caja) y
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §12.

> **Pendiente (no disponible aún; resto de Fase 2 o límites declarados):** la devolución física de
> una **FRV** desde el POS (se registra en **Ventas → Devoluciones**), el **reembolso en tarjeta**
> desde el POS, la **pantalla combinada de cambio/venta automática** (el cambio es asistido) y lo
> previsto para **Fase 2** que falta (**2.8 QR bancario**, e-facturación, **2.10 verticales**);
> la **contingencia offline (2.9)** ya está implementada (§5.10); la **facturación en moneda
> extranjera (2.7-b)** ya está implementada (§5.11): factura en la divisa, CxC ME, revaluación por
> Tesorería y anulación/NC/reembolso en la divisa. La **impresión ESC/POS y el cajón** (2.4) ya están implementados
> (§5.6); **Zebra/ZPL no** (por driver/PDF). Con el **Incremento 1.4** la **Fase 1** queda **cerrada**;
> la **venta en espera** (2.1) ya está implementada y **no afecta la caja** (§5.3), y el **pedido y
> la cotización del POS** (2.2) tampoco mueven la caja: el cobro es al convertirlos a venta (§5.4);
> la **lealtad, los cupones y los regalos** (2.5) **no son caja** (§5.7); y el **delivery** (2.6)
> se cobra en **prepago** en la sesión de creación y en **contra entrega** al entregar en la sesión
> abierta, con la propina al repartidor **fuera del arqueo** (§5.8). El **cobro en divisa y la caja
> por moneda** (2.7) se rigen por §5.9: la divisa es **medio de cobro**, la factura y el asiento
> siguen en Bs, y el arqueo suma un **esperado por moneda** con valorización informativa.
> El detalle está en el [capítulo 13](13-pos.md) y en el plan.

> **Límites declarados:** el reembolso **en efectivo** desde el POS exige **caja abierta** (si no,
> solo **Transferencia**, que no afecta el arqueo); el movimiento **Reembolso de abono** (`REFUND`)
> **no se anula desde caja**; el reembolso por transferencia no crea movimiento; la **devolución
> física de una FRV** se registra en **Ventas → Devoluciones** (el POS no la crea); **no hay
> reembolso en tarjeta**; y el **cambio** es asistido (NC + venta nueva, sin neteo ni venta
> automática). La **entrega de turno** se registra como movimiento con autorización de supervisor
> (sin flujo aparte de aceptación del receptor). El **reporte de caja** usa rango por **apertura**
> de la sesión. La NC parcial desde el POS **no mueve stock en una FRV** (la mercadería salió por
> la entrega). El **crédito (fiado)** no es un método de cobro ni genera asiento ni toca el
> arqueo: deja la factura **Abierta (`OPEN`)** con saldo en CxC y se cobra después desde **Cobros**
> (Tesorería → Pagos Recibidos); el POS no cobra el saldo de una factura emitida, no crea ni edita
> cupos ni la ficha del socio (el **alta rápida** solo crea el mínimo: nombre/NIT/teléfono/email),
> no genera un anticipo nuevo y no ofrece financiación en cuotas
> (los términos de pago son los de la factura/ERP). El **QR** no tiene integración bancaria ni
> cuenta contable propia (mapeo de Banco) y su conciliación es manual. La política `warn` no
> bloquea y `off` no evalúa el cupo. **Toda excepción (crédito, descuento sobre el tope y precio
> manual) exige un autorizador supervisor** (`pos:supervisor` + el permiso específico; el admin
> `*:*` pasa): un vendedor con solo el permiso específico (sin `pos:supervisor`) recibe **403** y
> debe pedir credenciales de supervisor. La excepción de crédito exige **supervisor + motivo** y queda
> auditada; la migración de datos de 1.4 backfillea `credit:override`, `discounts:authorize` y
> `sales:price-override` en los `POS_SUPERVISOR` existentes y las publica en `/roles`; si en un
> tenant migrado faltara alguna, re-siembre o use un administrador `*:*`. El **tope de
> descuento manual** (`posLineDiscountMaxPct`) es **por empresa (tenant)**, no por cajero
> individual, y **0 por defecto** implica que todo descuento manual exige supervisor; solo existe
> descuento **manual de línea** (no hay descuento manual de cabecera en el POS) y el automático del
> motor no cuenta contra el tope. El **precio manual** exige **motivo** y **`pos:supervisor` +
> `sales:price-override`** (admin `*:*` pasa); un vendedor con solo `sales:price-override` no
> autoriza (403); el cajero no lo fija por UI ni por API; la traza (precio original → autorizado, motivo y
> autorizador) y la del descuento sobre el tope viven en `AuditLog` (sin columnas nuevas en la
> factura) y **no cambian el asiento**.
>
> **Propina (2.3):** es un **ingreso de la empresa** (no un pasivo, no se reparte entre el
> personal) y **se cobra aparte** del total de la factura: no integra `total`, `paidAmount`,
> `balanceDue`, CxC, IVA ni `Ventas totales`. Solo la **propina en efectivo** entra al cajón y al
> **esperado**; la de tarjeta, transferencia o **QR** se concilia por su método. **Anular** la
> factura revierte la propina; la **NC no**. No se admite en **ventas a crédito**, **facturas de
> reserva** ni **ventas menores**; no hay tope, motivo, propina por ítem, ajuste ni interruptor por
> empresa; no se captura fuera del POS ni en pedidos/cotizaciones. Sin cuenta, `EntryType` ni mapeo
> nuevos. Detalle en §5.5 y [cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2).
>
> **Cuentas del POS y una sola Caja por empresa:** la **Caja** del POS es el mapeo
> `INCOMING_PAYMENT / CASH` (la misma cuenta que el modal muestra como «Cuenta de Caja»; no se
> elige en el modal, que solo elige la **contrapartida**); una sola cuenta por empresa, sin
> distinción de terminal ni caja física. El **Banco/QR** es `INCOMING_PAYMENT / BANK`. El POS **no
> tiene un plan de cuentas propio**. Si falta el mapeo de Caja, la cuenta de contrapartida o el
> asiento, **el movimiento no se registra** (rollback). La autorización de un supervisor **no
> cambia el asiento**; el detalle está en la
> [guía de parametrización de cuentas](../guides/guia-parametrizacion-cuentas.md) §3.
>
> La **configuración del terminal** (almacén/serie/formato) es **opcional** y no cambia la
> **sucursal** del documento ni el **asiento/libros**: solo el **almacén del kardex** de la venta
> y la **numeración de la serie configurada** (la **serie legal** sigue siendo la de
> `SALE_INVOICE`; la **venta menor** conserva `POS-`). No hay migración destructiva; los
> documentos históricos no cambian. El **Reporte de caja** no tiene filtro dedicado por método de
> pago ni drill-down/reimpresión desde el reporte; los filtros nuevos no cambian las fórmulas de
> ventas/esperado/desglose (siguen excluyendo anuladas y consolidadas; `CLOSED` usa el esperado
> persistido y contado/diferencia solo de `CLOSED`).
>
> **Venta en espera (2.1):** aparcar **no reserva stock**; retomar **consume** la venta en espera
> (no se retoma dos veces) y, si no se completa la venta, el carrito queda en el POS y se puede
> volver a aparcar; la autorización de supervisor de precio/descuento **no se guarda** y se pide
> de nuevo al cobrar; no hay edición de una venta en espera (se retoma y se modifica en el
> carrito); no hay purga automática de vencidas/descartadas/retomadas (quedan como historia); una
> venta en espera pertenece a una **terminal** y a un **cajero** (salvo supervisor de la misma
> terminal); la lista se refresca al abrir/operar (sin polling); el **TTL es por empresa** (no por
> terminal ni cajero); sin compresión de carrito. Cerrar caja **no borra** las ventas en espera ni
> las suma al arqueo, esperado, ventas o reporte; al completar la venta retomada, recién entonces
> se registra como cualquier venta del POS. Sin vínculo factura↔venta en espera;
> aparcar/retomar/descartar **no generan asiento** (el `AuditLog` de la venta en espera es
> trazabilidad).

### 5.3 Venta en espera y cierre de caja

El **Incremento 2.1 de Fase 2** agrega la **venta en espera** del POS: el cajero puede **aparcar**
el carrito actual (cliente y líneas) y **retomarlo** después, o **descartarlo**; el detalle
operativo está en [cap. 13 §5.10](13-pos.md#510-venta-en-espera-aparcar-retomar-y-descartar). Para
la caja y la tesorería, la regla es una sola: **mientras está en espera no es una venta**.

| Pregunta | Respuesta |
|---|---|
| ¿Aparcar crea factura, cobro o movimiento de caja? | **No.** Tampoco mueve stock/kardex, ni consume serie/numeración, ni reserva stock, ni genera asiento |
| ¿Entra en el **arqueo** (esperado, contado, diferencia) del turno? | **No.** No hay cobro ni movimiento de caja; el arqueo y el reporte de caja **no cambian** |
| ¿Entra en las **ventas totales** de la sesión o del **Reporte de caja**? | **No.** Solo se registra cuando la venta se crea al **retomar y completar** (`POST /pos`) |
| ¿Cerrar caja **borra** las ventas en espera? | **No.** Quedan en la terminal para cuando el cajero vuelva a abrir; no se suman al turno cerrado |
| Si retomo y **completo** la venta, ¿se registra? | **Sí**, como cualquier venta del POS: caja/cobros, stock/kardex (FVE), serie, asiento, IVA, CxC si hay crédito y reporte, con las reglas de §5.2 y del cap. 13 |
| ¿Dónde se configura el vencimiento? | Ajustes → POS, sección **POS — Ventas en espera**, **«Vencimiento de ventas en espera (minutos)»** (`posParkedSaleTtlMinutes`, 5–10080; default 1440 = 24 h; requiere `settings:edit`); `GET /pos/config.parkedSaleTtlMinutes` |
| ¿Aparcar exige caja abierta? | **Sí**, como vender («Abre la caja para aparcar una venta.»). Retomar y descartar no la exigen en el backend, pero el POS se usa con caja abierta |
| ¿Hay vínculo entre la factura y la venta en espera? | **No** hay columnas ni referencia en la factura; el `AuditLog` de la venta en espera (alta, retomada/descartada) es trazabilidad y no asiento |

**Error típico:** creer que una venta en espera «cuenta» en el turno. No cuenta: si el turno cierra
con ventas en espera, el arqueo, las ventas totales y el reporte son los mismos que sin ellas. Al
volver a abrir caja en la terminal, el cajero puede retomarlas (si no vencieron) y completarlas; el
cobro y la factura quedan en la sesión en que se **completan**. Las vencidas desaparecen de la
lista y no se pueden retomar («La venta en espera expiró.»).

### 5.4 Pedidos y cotizaciones del POS: no mueven la caja

El **Incremento 2.2 de Fase 2** agrega el **pedido** y la **cotización** desde el POS: el cajero
elige el modo **«Pedido»** o **«Cotización»**, arma el carrito y lo guarda en **Ventas** (con
numeración de pedido o cotización); el detalle operativo está en
[cap. 13 §5.11](13-pos.md#511-pedidos-y-cotizaciones-desde-el-pos). Para la caja y la tesorería la
regla es la misma que la de la venta en espera: **guardar el pedido o la cotización no es cobrar**.

| Pregunta | Respuesta |
|---|---|
| ¿Guardar un pedido o una cotización crea factura, cobro o movimiento de caja? | **No.** Tampoco mueve stock físico/kardex (el **pedido** compromete existencia, `stockCommitted`, como todo pedido de Ventas; la **cotización** actualiza `stockQuoted`, referencial), ni consume serie de factura, ni genera asiento |
| ¿Exige caja abierta? | **Sí**, como vender: sin sesión abierta del cajero en la terminal, el backend responde **409** con el mensaje correspondiente (pedido o cotización) y el POS deshabilita el botón con su tooltip |
| ¿Entra en el **arqueo** (esperado, contado, diferencia) del turno? | **No.** No hay cobro ni movimiento de caja; el arqueo y el **Reporte de caja** no cambian |
| ¿Entra en las **ventas totales** de la sesión o del **Reporte de caja**? | **No.** Solo se registra cuando el pedido se **convierte a venta** y se cobra (`POST /pos` con `orderId`), en la sesión en que se cobra |
| ¿Cerrar caja **borra** los pedidos o cotizaciones del POS? | **No.** Quedan en la terminal y en Ventas; no se suman al turno cerrado. El pedido/cotización no pertenece a la sesión de caja para fines de arqueo |
| Si convierto el pedido o la cotización a **venta**, ¿se registra? | **Sí**, como cualquier venta del POS: caja/cobros, stock/kardex (FVE directa), serie, asiento, IVA, CxC si hay crédito y reporte, con las reglas de §5.2 y del cap. 13. El cobro queda en la sesión en que se **completa** la venta |
| ¿Puedo cobrar un anticipo o parte del pedido/cotización desde el POS? | **No en este incremento**: el pedido y la cotización no registran pagos ni consumen abono; el cobro es al convertir a venta |
| ¿Qué pasa con el **vencimiento** de la cotización? | Es **informativo**: la lista del POS muestra «Vence»/«Vencida»; no bloquea la conversión y no mueve caja ni asiento |
| ¿Hay vínculo entre la factura y el pedido origen? | **Sí** para trazabilidad: la factura enlaza `orderId` y `orderItemId` (y el pedido actualiza su progreso); no hay un segundo cobro ni un segundo asiento |

**Error típico:** creer que guardar un pedido «compromete» el efectivo o la venta del turno. No:
el pedido y la cotización no tocan la caja ni el arqueo; el cobro y la factura nacen recién al
**convertir a venta**, en la sesión en que se cobra.

> Si su empresa no usa POS, estas pantallas pueden estar sin datos; no afectan la operatoria del
> resto de los módulos.

---

### 5.5 Propina en la caja: arqueo, Corte X/Z y reporte de caja

La **propina en el cobro** (Incremento 2.3 de Fase 2) se registra en el checkout del POS como un
**importe único** (`tipAmount`) con su **forma de pago** (**Efectivo**, **Tarjeta**,
**Transferencia** o **QR**) y **se cobra aparte del total de la factura**. Para la caja y la
tesorería la regla es una sola: **la propina no es una venta ni un cobro**; se publica **aparte**
y solo la **propina en efectivo** toca el cajón. El detalle operativo está en
[cap. 13 §5.12](13-pos.md#512-propina-en-el-checkout-incremento-23-de-fase-2).

| Pregunta | Respuesta |
|---|---|
| ¿La propina entra en **Ventas totales** / `salesTotal`? | **No.** `totalSales`/`salesTotal` sigue siendo Σ `total` de las facturas activas, **sin** propina. La propina se publica aparte: `tipsTotal`/`cashTips` en la API del arqueo y `totals.tips`/`byCashier.tips`/`byMethod[].tips` en la API del reporte, además del **CSV** y del **PDF** |
| ¿La propina cambia los pagos, la CxC o el saldo del socio? | **No.** Los pagos de la venta siguen cubriendo exactamente el total de la factura; la propina no crea `IncomingPayment` ni `PaymentReconciliation`, no mueve `paidAmount`/`balanceDue` ni la CxC, y **no** integra la base de IVA |
| ¿Qué propina entra al **efectivo esperado**? | **Solo la propina en efectivo** (`cashTips`): `esperado = apertura + efectivo imputado + cashTips + movimientos netos`. La propina por **tarjeta**, **transferencia** o **QR** no toca el cajón y se concilia por su método |
| ¿Qué pasa en el **Corte X / Cierre Z**? | El **PDF** muestra **Propinas:** y **Propinas en efectivo:** cuando las hubo, y el desglose agrega la columna **Propinas** (en rollo, **Prop.**) con el **Monto** = cobros + propina; el **efectivo esperado** ya incluye la propina en efectivo. En la **pantalla** del detalle/cierre no hay una fila «Propinas» aparte: el esperado y el **Monto** del desglose ya la incluyen |
| ¿Qué pasa en el **Reporte de caja**? | `totals.tips` = Σ propina de las facturas activas del alcance; `byCashier.tips` por cajero; **Por método** suma la propina a su método (`byMethod[].tips`); **Efectivo** (`cashSales`) incluye `cashTips`; **Ventas totales** sigue sin propina. El **CSV** y el **PDF** muestran **Propinas** y agregan la columna **Propinas** en la tabla por cajero y en **Por método** (CSV `POR CAJERO`/`POR METODO`; PDF `POR MÉTODO`); la **pantalla** no tiene fila/columna «Propinas» aparte: el **Efectivo**, el **Esperado** y el **Monto** por método ya la incluyen |
| ¿Dónde veo la propina **en pantalla**? | En las pantallas de **Sesiones POS** y del **Reporte de caja** no hay una fila/columna «Propinas»: el **efectivo esperado** (y el **Efectivo** del reporte) ya suman la propina en efectivo, **Ventas totales** no la incluye y el **Monto** por método la incluye. El detalle aparte (`tipsTotal`/`cashTips`/`tips`) se ve en el **PDF del Corte X/Cierre Z**, en el **CSV/PDF** del reporte y en la **API** |
| ¿Qué pasa al **anular** la factura? | La factura queda **CANCELADA**, se revierte el asiento completo (incluida la propina) y la propina **deja de contar** en el arqueo y en el reporte (también la de efectivo) |
| ¿Qué pasa con una **Nota de Crédito** (parcial o total, POS o Ventas)? | La **propina no se revierte**: sigue en la factura, en el arqueo y en el reporte. Solo la **anulación** la revierte |
| ¿Hay un movimiento de caja o un asiento aparte por la propina? | **No.** La propina no crea un movimiento de caja; su asiento son **dos líneas dentro del asiento de la factura** (Dr cuenta de cobro del medio / Cr `SALES_REVENUE`), sin CxC, IVA, ICE ni COGS ([`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §18) |

**Fórmulas (las mismas del arqueo)**

- `tipsTotal` = Σ `tipAmount` de las **facturas activas** del turno (excluye anuladas y la
  consolidada de ventas menores). En el JSON de la API, `tipsTotal` y `cashTips` viajan como
  **cadena decimal** (Prisma `Decimal`).
- `cashTips` = Σ `tipAmount` de las facturas activas con `tipPaymentMethod = CASH`.
- **Efectivo imputado (`cashSales`)** = Σ líneas `CASH` de cobros `POSTED` sobre las facturas
  activas **+ `cashTips`**.
- **Esperado (`expectedBalance`)** = `apertura + cashSales + movimientos netos` (movimientos
  `POSTED`; los `REVERSED` no suman). La propina en efectivo entra por `cashTips`.
- **Desglose por método (`paymentBreakdown`)** = importe de **cobros + propinas** de cada método;
  la propina se agrupa por su forma de pago: **Efectivo** (`CASH`), **Tarjeta** (`CARD`),
  **Transferencia** (`BANK_TRANSFER`) o **QR** (`QR`). (En contabilidad, la tarjeta, la
  transferencia y el QR se debitan a la cuenta de **Banco**; el efectivo, a **Caja**.)
- **Reporte de caja:** `totals.tips`, `byCashier.tips`; `byMethod` con el importe de
  `cobros + propinas` por método y `byMethod[].tips`; `cashSales` con `cashTips`; `salesTotal`
  **sin** propina. El `expected` usa la fórmula de siempre (apertura + `cashSales` + movimientos
  netos). En pantalla, la tabla **Por método** muestra **Monto** (cobros + propina) y **Por
  cajero** **Efectivo** (con la propina en efectivo). La **Cantidad** de **Por método** suma las
  líneas de cobro **más una por cada factura con propina** en ese medio (el `count` de la fila).
- **Límite del reporte:** el arreglo `sessions[]` **no** agrega un campo `tips` por sesión; la
  propina se publica en `totals.tips`, `byCashier[].tips` y `byMethod[].tips` (y en `sessions[]`
  solo los datos de sesión de siempre). La propina por sesión sale del detalle/arqueo de la
  sesión.

**Ejemplo**

- Saldo inicial: **Bs 100,00**.
- Ventas del turno: **Bs 200,00**, cobradas **Bs 150,00 en efectivo** y **Bs 50,00 con tarjeta**.
- Propina del turno: **Bs 20,00 en efectivo** (de una venta; no cambia **Ventas totales** ni los
  cobros).
- Movimientos: **Ingreso** Bs 50,00; **Egreso** Bs 20,00; **Reembolso de abono** Bs 30,00
  (neto +Bs 0,00 = 50 − 20 − 30).
- **Ventas totales** = Bs 200,00; **Propinas** = Bs 20,00; **Propinas en efectivo** = Bs 20,00
  (en el **PDF** del X/Z y en el **CSV/PDF/API** del reporte).
- **Efectivo esperado** = 100,00 + 150,00 + 20,00 + 50,00 − 20,00 − 30,00 = **Bs 270,00** (no
  suma los Bs 50,00 de tarjeta).
- **Desglose por método:** efectivo Bs 170,00 (150,00 de cobros + 20,00 de propina); tarjeta
  Bs 50,00. En pantalla, la columna **Monto** muestra esos importes (con la propina incluida).
- Si la propina de Bs 20,00 se hubiera cobrado con **Tarjeta**: **Propinas** = Bs 20,00,
  **en efectivo** = Bs 0,00, **Efectivo esperado** = Bs 250,00 y **Tarjeta** = Bs 70,00.
- Si la factura con la propina en efectivo se **anula**: **Ventas totales**, **Propinas** y
  **en efectivo** bajan; el esperado deja de incluir esos Bs 20,00.

**Error típico:** sumar la propina a **Ventas totales** o esperar que la propina por **tarjeta**
o **QR** infle el cajón. No: la propina va **aparte** (`tipsTotal`/`cashTips`/`tips` en PDF, CSV
y API), y solo la **efectivo** entra al esperado. Tampoco la revierte una **NC**: para devolver
la propina hay que **anular** la factura.

---

### 5.6 Impresión y cajón: Corte X/Z y auditoría de aperturas

La **impresión y el cajón** (Incremento 2.4 de Fase 2) permiten que la terminal imprima el
**ticket**, el **Corte X**, el **Cierre Z** y la **prueba** por **PDF/navegador** (`BROWSER`) o
por el **agente local** (`AGENT`, **ESC/POS** de rollo **58/80 mm**), y que el **cajón** se abra
**en cada cobro** o **manualmente**. Para la caja y la tesorería la regla es una sola: **imprimir
y abrir el cajón no cambian importes, arqueo, ventas ni asientos**; el detalle operativo está en
[cap. 13 §5.13](13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2) y la instalación del
agente en la [guía del agente de impresión](../guides/guia-agente-impresion-pos.md).

| Pregunta | Respuesta |
|---|---|
| ¿Imprimir el ticket, el Corte X o el Cierre Z cambia el **arqueo**, las ventas o el **asiento**? | **No.** El contenido es el mismo del PDF (un solo generador de datos); imprimir es solo la salida. No hay asiento, ni movimiento de caja, ni cambio de importes/IVA/stock |
| ¿Qué **formatos** hay? | **Rollo**, **Carta** y **Media carta** (`ROLLO`/`CARTA`/`MEDIA_CARTA`; sin formato, **rollo**), para ticket, Corte X, Cierre Z, cotización y pedido. **Carta** y **media carta** salen **siempre por PDF**; el **rollo** sale por el **agente** (si `printTransport = AGENT`) o por **PDF** (`BROWSER`). El PDF rollo sigue en **80 mm**; el ancho **58/80** aplica solo al ESC/POS. La media carta mide **396×612 pt** |
| ¿El **cajón** cambia el arqueo o crea un movimiento de caja? | **No.** El cajón es un periférico: el **efectivo esperado** sigue siendo la fórmula de §5.5 (apertura + efectivo imputado + propina en efectivo + movimientos netos). Abrir el cajón no suma ni resta; no genera asiento ni movimiento |
| ¿Cuándo se abre el cajón? | **Automático en cada cobro** si la terminal tiene **cajón** (`drawerEnabled`) y **Abrir el cajón en cada cobro** (`drawerOnEverySale`, activado por defecto), tras `POST /pos` exitoso; **manual** siempre con el botón **«Abrir cajón»** (requiere sesión **abierta**; deshabilitado con «Abre la caja para abrir el cajón» si no la hay). **Sin cajón** no hay botón ni apertura. Se abre **en cada cobro** según configuración, no solo en efectivo |
| ¿Por dónde se abre el cajón si la terminal imprime por **navegador/PDF**? | **Siempre por el agente local**: el navegador no puede mandar el pulso ESC/POS. `drawerEnabled` es independiente de `printTransport`; con cajón habilitado, el POS usa `printAgentUrl` para `/drawer` aunque el ticket/X/Z salgan por PDF/driver |
| ¿Qué pasa si el **agente o la impresora fallan**? | El POS **no bloquea** la venta ni el cierre: abre el **PDF equivalente** y avisa **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**; en el cajón avisa **«No se pudo abrir el cajón: <motivo>»** y conserva el éxito de la venta. El ticket/X/Z se puede reimprimir después |
| ¿Cómo se **audita**? | Cada apertura **ordenada por el backend** queda en `AuditLog` como **`POS_DRAWER_OPEN`**, acción **`CREATE`**, `entityId: invoiceId ?? 0`, con `changes.after: { terminalId, terminalCode, sessionId, source, invoiceId, printerName, drawerPrinterName }` (`changes.kind: 'document-change'`, `changes.before: null`, `changes.fields`) y motivo **«Apertura de cajón por cobro»** (`source: 'sale'`) o **«Apertura manual de cajón»** (`source: 'manual'`) en **`changes.reason`**. Se audita la **intención** (la orden); el **éxito físico** del pulso lo reporta el agente al navegador y **no se audita aparte**. Es **trazabilidad**, no un asiento |
| ¿Qué errores devuelve el backend? | **400** `La terminal no tiene cajón configurado.`; **409** `Abre la caja para abrir el cajón.`; **400** `La terminal no abre el cajón automáticamente en cada cobro.` (`source: 'sale'` con `drawerOnEverySale = false`); **404** `La factura no es una factura del POS de esta terminal.` (factura ajena o de otra sesión). En impresión: **400** `La factura (invoiceId) es obligatoria para imprimir un ticket.` / `La sesión (sessionId) es obligatoria para imprimir el Corte X.` / `La sesión (sessionId) es obligatoria para imprimir el Cierre Z.`; **409** `El Corte X requiere una sesión abierta.` / `El cierre Z requiere una sesión cerrada.`; **404** `La factura no es una factura del POS de esta terminal.` (ticket) y `La sesión no es una sesión del POS de esta terminal.` (Corte X/Z de otra terminal) |
| ¿Quién puede imprimir y abrir el cajón? | **`pos:create`** + terminal accesible (como el resto del POS), **sin permiso ni rol nuevos**. Configurar la terminal (incluida la sección **Impresión y cajón**) es `pos:create`/`pos:edit` en **Terminales POS**; la auditoría `POS_DRAWER_OPEN` se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría** |
| ¿Y **Zebra/ZPL**? | El agente habla **ESC/POS**; una Zebra que solo hable **ZPL** se imprime por **`BROWSER`** (driver/PDF rollo). No hay ZPL en 2.4; si el cajón cuelga de una Zebra ZPL, el pulso ESC/POS no lo abre (validar con hardware real) |

**Fórmulas y alcance.** El arqueo, el esperado y el desglose por método **no cambian**:

- **Corte X / Cierre Z:** los mismos datos y fórmulas de §5.2 y §5.5; el formato y el transporte
  son solo presentación. El **Corte X** exige sesión **abierta** (se repite mientras siga
  abierta; de una cerrada se imprime el Cierre Z); el **Cierre Z** exige sesión **cerrada** (409
  si no). La reimpresión conserva el sello
  **REIMPRESIÓN N° … — fecha/hora — usuario** y el contador de impresiones.
- **Auditoría:** `POS_DRAWER_OPEN` se guarda en la misma operación que valida y ordena la
  apertura; el `entityId` es la factura del cobro (`invoiceId`) o `0` en la apertura manual. Si
  el agente falla después, la intención queda auditada y el POS avisa; no hay un segundo registro
  del pulso físico. La auditoría no altera el arqueo.
- **Reporte de caja:** no cambia por imprimir ni por abrir el cajón; no hay campos nuevos de
  impresión/cajón. El **Reporte de caja** sigue siendo de `pos:supervisor`.

**Error típico:** creer que abrir el cajón «cuadra» o «descuadra» la caja, o que una impresión
fallida bloquea el cobro. No: el cajón no toca el arqueo y la impresión nunca bloquea la venta;
si falla, se abre el PDF y se avisa. La trazabilidad de las aperturas es `POS_DRAWER_OPEN`
(auditoría), no un movimiento de caja.

---

### 5.7 Lealtad, cupones y regalos: no son caja

La **lealtad, los cupones y los regalos** (Incremento 2.5 de Fase 2) se aplican **dentro de la
factura del POS**, pero **no son caja**: no abren ni cierran caja, no crean movimientos de caja,
no cambian el **efectivo esperado** ni el **Reporte de caja**. El detalle operativo está en
[cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2) y la
parametrización en la [guía de lealtad, cupones y regalos](../guides/guia-lealtad-cupones-pos.md).

| Pregunta | Respuesta |
|---|---|
| ¿El **canje de puntos** o el **cupón** mueven la caja o el arqueo? | **No.** Son **descuentos comerciales**: bajan el total de la factura, su ingreso y su IVA. **No** crean un cobro (`IncomingPayment`), un movimiento de caja ni un asiento aparte; **no** tocan el **efectivo esperado** ni el desglose por método. El canje es un **descuento**, no un cobro |
| ¿Los **puntos acumulados** son caja, un pasivo o un movimiento? | **No.** La acumulación es solo un movimiento de lealtad (`PosLoyaltyMovement`); **no genera asiento**, no toca caja ni CxC y no es un pasivo contabilizado en esta versión |
| ¿El **regalo** sale del cajón o es un cobro? | **No.** Es una **línea a precio 0**: mueve **stock/kardex al costo promedio** y su costo va a **COGS/gasto**; no es un cobro ni un movimiento de caja. El regalo **no** cambia el total de la factura |
| ¿Cambia el **Reporte de caja**? | **No.** No hay campos, columnas ni filtros nuevos de lealtad; sigue siendo de `pos:supervisor` y con las mismas fórmulas. Para la lealtad hay un **reporte propio** (`GET /pos/loyalty/report`, `pos:view`; `Lealtad y promociones → Resumen`) que cuenta **facturas no anuladas** y redenciones `ACTIVE`: no es caja ni reemplaza al Reporte de caja |
| ¿La **lealtad** cambia el **arqueo** de la sesión? | **No.** Las **ventas totales** y el **efectivo esperado** reflejan el **total ya descontado** de la factura; el descuento de cupón/puntos no entra como cobro ni como movimiento. Los regalos no suman al esperado por ser regalo |
| ¿**Anular** o **acreditar** revierte la lealtad? | **Sí**, en los movimientos de lealtad: la **anulación** y la **NC total** revierten **todos** los puntos ganados, restauran los canjeados y liberan el cupón; la **NC parcial** revierte/restaura solo la **parte proporcional** (`floor(puntos × ratio)`) y libera el cupón con `ratio = 1`. El arqueo vuelve a moverse por la **factura/NC** (como siempre), no por los puntos |
| ¿Dónde se audita? | En **Administración → Acceso → Logs de auditoría** (`audit-logs`): `POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT` y `POS_LOYALTY_REVERSAL`; la configuración se edita en **Lealtad y promociones** (`pos:edit`) |

**Ejemplo.** Venta de **Bs 100,00** (IVA 13 % SIN incluido) con cupón `BIENVENIDA10` (10 % = Bs
10,00) y **500 puntos** canjeados (Bs 5,00): el **total de la factura** queda en **Bs 85,00**
(IVA 11,05; neto 73,95) y el cliente paga **Bs 85,00** por los medios de siempre (por ejemplo,
efectivo). El **efectivo esperado** sube **Bs 85,00**, no Bs 100,00; los **Bs 15,00** de descuento
**no son plata** que entre o salga del cajón y no se registran como movimiento de caja. Si el
regalo era una `TAZA` (costo promedio Bs 20,00), su salida baja el stock y suma Bs 20,00 a
COGS/gasto, sin afectar la caja. Si luego se **anula** la factura, el arqueo deja de contar la
venta (como cualquier anulación) y la lealtad revierte puntos y cupón; no hay un movimiento de
caja de puntos.

> **Regla de oro:** la lealtad es un **descuento comercial** (cupón/puntos) o una **entrega a
> costo** (regalo), no un medio de pago. Cobra el **total ya descontado** con los medios de
> siempre y no registres puntos, cupones ni regalos como movimientos de caja.

---

### 5.8 Delivery: cobro contra entrega, prepago y arqueo

El **delivery** (Incremento 2.6 de Fase 2) es un **reparto del POS** que se cobra por **prepago**
(pagado al pedir) o **contra entrega (COD)**; su factura es una **venta POS normal** (ítems +
**línea de servicio de envío**), y el **reporte de delivery** es un reporte **por reparto** que
**no** es el Reporte de caja. El detalle operativo está en
[cap. 13 §5.15](13-pos.md#515-delivery-incremento-26-de-fase-2) y la parametrización en la
[guía de delivery](../guides/guia-delivery-pos.md). Las cuatro funciones opcionales del
**Incremento 2.6-b** (propina real, reserva de stock COD, tarifa por distancia y canal externo /
apps) y su efecto en el arqueo están en **§5.12**.

| Pregunta | Respuesta |
|---|---|
| ¿Cuándo entra el cobro a la caja en **prepago**? | **Al crear** el reparto, en la **sesión abierta de creación** (`PENDING`): la factura POS se emite en ese momento y el cobro (efectivo/tarjeta/transferencia/QR) se registra como cualquier venta del POS. El arqueo de esa sesión lo incluye: el efectivo suma al **esperado** y el resto va al desglose por método |
| ¿Cuándo entra el cobro en **contra entrega (COD)**? | **Al entregar**, en la **sesión abierta** del cajero/terminal en ese momento (`POST /pos/deliveries/:id/deliver`). Al crear el reparto **no** hay factura, cobro ni stock; solo una estimación. El cobro del entregado es el que entra al arqueo (efectivo → **esperado**; tarjeta/transferencia/QR → desglose) |
| ¿Qué pasa con el **efectivo que cobra el repartidor**? | El POS registra el **cobro al entregar** en la sesión abierta y el arqueo lo incluye; el **repartidor rinde el efectivo a caja** (supuesto operativo declarado). El reparto **no** crea un movimiento de caja propio ni una cuenta aparte: es el cobro de la factura POS. Si el reparto sigue **En camino**, su cobro **no** está en el arqueo |
| ¿Qué pasa si el **total cambia** antes de entregar un COD? | El backend **recalcula** el total al entregar con el motor vigente; si cambió, actualiza `subtotal/tax/total` del reparto y exige que los `payments` sumen el **total nuevo** (`Los pagos deben sumar el total de la venta (Bs <total>).`). El arqueo y la factura toman el **total recalculado** |
| ¿La **propina al repartidor** entra al arqueo o a la factura? | **No.** Es **informativa**: no integra el total, los pagos, la factura, el asiento ni el arqueo (se asume efectivo para el repartidor). Queda en el reparto (`courierTipAmount`) y en el **reporte de delivery** (`courierTips`); no es un cobro ni un movimiento de caja. **No confundir** con la **propina del cajero** (§5.5), que sí entra al arqueo cuando es en efectivo |
| ¿La **propina real** (`courierTipReal = true`, 2.6-b) entra al arqueo? | **No.** Se cobra **en efectivo, directamente al repartidor, al entregar**; no integra `total`, `payments`, factura, IVA, asiento ni arqueo; al crear queda `PENDING`, al entregar `PAID` y al no entregar/cancelar `VOID`; `PAID` no se revierte. El reporte agrega `courierTipsPaid` y `courierTipsPending` (§5.12) |
| ¿La **reserva de stock COD** (`reserveStockOnCod = true`, 2.6-b) afecta la caja? | **No.** Es un compromiso de **disponible** (`PosDeliveryStockReservation` `ACTIVE` → `CONSUMED`/`RELEASED`): al crear el COD baja `stockAvailable`; al entregar se consume y la factura registra el cobro; al anular/no entregar se libera. No es cobro, movimiento de caja ni asiento (§5.12) |
| ¿La **comisión de la app** (2.6-b) es caja o venta? | **No.** `commissionAmount = round2((subtotal + tax) × appCommissionPct / 100)` es **informativa**: no integra `total`, pagos, factura, asiento ni arqueo; el reporte la publica en `byChannel` y `commissionAmount`, y `salesTotal` sigue siendo el total de los repartos entregados (§5.12) |
| ¿La **tarifa por distancia** (2.6-b) es caja? | Es **envío**: `deliveryFee = feeZona + distanceSurcharge` (`max(0, km − distanceBaseKm) × distanceFeePerKm`; envío gratis ⇒ 0). Se cobra como el resto del reparto (prepago al crear; COD al entregar) y entra al arqueo por el total de la factura si el pago es efectivo. El re-precio del COD usa la distancia guardada (§5.12) |
| ¿La **anulación prepago** (no entregado o cancelar) cambia el arqueo? | **Sí**: se anula la factura con supervisor (`pos:supervisor` + `sale-invoices:cancel`), se revierten los cobros y la factura `CANCELLED` **sale del arqueo** (efectivo, desglose y ventas). Si la sesión de creación ya estaba cerrada, la anulación **no reabre** el arqueo cerrado; el efectivo devuelto se maneja como en cualquier anulación (cap. 13 §7.3). Si la anulación falla, el reparto **no** cambia de estado |
| ¿Un **COD no entregado o cancelado** mueve la caja? | **No**: no hubo factura, cobro ni stock; no hay nada que revertir en el arqueo ni movimiento de caja |
| ¿Hay **Corte X/Z** específico de delivery? | **No.** El Corte X y el Cierre Z son los de la caja (sesión) y no cambian de fórmulas. Para el reparto use el **reporte de delivery** (`GET /pos/delivery/report`), que es **por reparto** y no reemplaza al Reporte de caja |
| ¿El **reporte de delivery** es el Reporte de caja? | **No.** El de delivery es de `pos:view`, **por reparto**, con `totals` (`deliveries`, `pending`, `preparing`, `onTheWay`, `delivered`, `notDelivered`, `cancelled`, `salesTotal`, `deliveryFees`, `courierTips`; con 2.6-b también `courierTipsPaid`, `courierTipsPending` y `commissionAmount`), `byCourier`, `byZone` y (2.6-b) `byChannel`; `salesTotal`/`deliveryFees`/`courierTips` suman **solo** los `DELIVERED` y `byCourier`/`byZone` incluyen los **no cancelados**. El **Reporte de caja** sigue siendo de `pos:supervisor`, por sesión, con sus filtros de sucursal, estado de sesión y producto |
| ¿Quién puede ver y operar el delivery? | **Ver** el reporte, el listado, el detalle y el comprobante: `pos:view` (sin sesión). **Crear/despachar/entregar/no entregado/cancelar**: `pos:create` + terminal accesible + **caja abierta**. **Anular la factura prepago**: supervisor con `pos:supervisor` + `sale-invoices:cancel`. **No hay permiso nuevo** |

**Ejemplo (COD).** Reparto de 1 × `CAFE` de **Bs 100,00** con envío **Bs 10,00** (zona Centro),
total **110,00**, propina al repartidor **5,00**:

1. **Al crear** (COD) no hay cobro: el arqueo de la sesión **no** cambia; el reparto queda
   `PENDING` con la estimación de 110,00.
2. Al **entregar** con **efectivo 110,00** en la sesión abierta: la factura (100,00 + envío 10,00)
   y su cobro entran a esa sesión; el **efectivo esperado** sube **110,00** (y **Ventas totales**
   también). La **propina de 5,00** no suma al esperado, ni al total, ni a la factura: se informa
   en el reparto y en `courierTips`.
3. Si el reparto se hubiera **marcado no entregado** desde **En camino** (COD), no habría factura
   ni cobro: nada cambia en el arqueo.
4. En el **reporte de delivery** del día: `delivered = 1`, `salesTotal = 110,00`, `deliveryFees =
   10,00`, `courierTips = 5,00`; el **Reporte de caja** muestra la venta de 110,00 en la sesión en
   que se entregó.

**Ejemplo (prepago y anulación).** Reparto prepago de 2 × `TAZA` (Bs 50,00) con envío **10,00**:
total **110,00**, pagado en **efectivo** al crear:

1. **Al crear**: la factura y el cobro se registran en la **sesión de creación**; el **efectivo
   esperado** sube **110,00**; el reparto queda `PENDING` con su factura. Al **entregar** no se
   mueve la caja otra vez.
2. Si se **cancela** (o **no se entrega**) con supervisor: se anula la factura y se revierten los
   cobros; la venta `CANCELLED` **sale del arqueo** (el esperado baja 110,00) y el reparto queda
   `CANCELLED`/`NOT_DELIVERED`. En el **reporte de delivery** cuenta en `cancelled`/`notDelivered`,
   pero **no** en `salesTotal`, `deliveryFees` ni `courierTips`.

**Cobros y arqueo: lo que no cambia.** El **desglose por método** (efectivo, tarjeta,
transferencia, QR), el **esperado** (solo efectivo + propina en efectivo del cajero, si la hubo),
el **arqueo ciego**, el **Corte X/Z**, el **Reporte de caja** y sus filtros siguen con las mismas
fórmulas y permisos. El delivery **no** crea movimientos de caja propios, cuentas ni mapeos: el
cobro es el de la factura POS; el envío es una línea de servicio con su IVA y la propina al
repartidor queda fuera de la caja.

> **Regla de oro:** en **prepago** el cobro entra a la caja **cuando se crea** el reparto; en
> **contra entrega** entra **cuando se entrega** (en la sesión abierta de ese momento). La
> **propina al repartidor** no es plata de la empresa: no va al arqueo ni a la factura. Si un
> reparto COD no se entrega, no hay cobro que revertir; si un prepago se anula, la venta sale del
> arqueo con su anulación.

---

### 5.9 Cobro en divisa y caja por moneda

El **cobro multi-moneda** (Incremento 2.7 de Fase 2) permite que el POS cobre una venta en una
**moneda distinta de la local** (p. ej. USD) con **vuelto en Bs o en la divisa**, y que la caja se
abra, se cuente y se cierre **por moneda**. La **divisa es medio de cobro**: la **factura, los
totales, el IVA/IT, la CxC, la lealtad, la propina, el delivery y la contabilidad siguen en moneda
local/base**. El detalle operativo está en
[cap. 13 §5.16](13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2),
la parametrización y los ejemplos en la
[guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md) y la contabilidad en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §22.

| Pregunta | Respuesta |
|---|---|
| ¿Quién carga la tasa del día? | El **responsable de tasas** (usuario/rol del área contable) con **`exchange-rates:create`/`edit`** y **`exchange-rates:view`**, en **Tesorería → Tipos de cambio** (`/exchange-rates`). **No hay permiso ni rol nuevos**; la tasa es del módulo `ExchangeRate` del ERP y el POS **la lee** (no la inventa). En **Monedas y tasas** (`/pos-currency`) se ve y se puede cargar si el usuario tiene el permiso (`canManageRates`); sin permiso queda en solo lectura. **Una tasa por par y día** (`divisa → local`), con la fecha del día del tenant |
| ¿La factura se emite en divisa? | **En 2.7 no**: la `SaleInvoice` sigue en **moneda local** (`currency = local`, `exchangeRate = 1`); precios, descuentos, lealtad, IVA/IT y contabilidad en Bs. La divisa solo es **medio de cobro**. Con **2.7-b** activo (`foreignInvoicing = true`) la factura se emite en la divisa: ver **§5.11** |
| ¿Qué pasa si falta la tasa del día? | El **POS sigue operativo en moneda local** (el guard de tasa no bloquea las rutas del POS y los controllers mantienen `@SkipExchangeRate`); los **pagos en divisa** se bloquean según `ratePolicy`: `TODAY` exige la tasa de hoy; `LATEST` usa la última `≤` hoy; `MISSING` nunca. El POS muestra el aviso `Tasa del día pendiente para USD: solo se cobra en moneda local.` y el backend responde con el literal de tasa faltante: `No existe el tipo de cambio del día entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` (`TODAY`) o `No hay tipo de cambio registrado entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` (`LATEST`) (§6) |
| ¿Cómo entra el cobro a la caja? | Cada pago no-crédito/no-abono se registra como **`IncomingPayment` en base Bs** por su **equivalente** (`baseAmount`, `currency = local`, `exchangeRate = 1`) con su asiento **Dr Caja/Banco / Cr CxC**; el **detalle en divisa** (`PosPayment`: moneda, importe, tasa congelada, recibido y vuelto) es de tesorería/POS, **no** un asiento en divisa. El **efectivo en divisa** que queda en caja: **todo lo recibido** si el vuelto es en Bs (`LOCAL`), o lo **aplicado** si el vuelto es en la divisa (`PAYMENT`) |
| ¿Cómo se calcula el **esperado por moneda**? | **Local (Bs)** = apertura local + `+cashReceived` de efectivo local − `−changeAmount` de vuelto en local − `−amount` de filas `isRefund` `CASH` de las filas `PosPayment` del turno (sin filtrar por estado de factura) + **fallback legacy** (`IncomingPaymentLine` `CASH` de cobros `POSTED` de facturas activas **sin** `PosPayment`) + propinas en efectivo + neto de movimientos locales. **Divisa X** = apertura X + `+cashReceived` de efectivo en X − `−changeAmount` cuando `changeCurrency = X` − `−amount` de filas `isRefund` (que son locales: no restan a X) + neto de `PosCashMovement` `POSTED` con `currency = X`. La sesión publica `currencyBalances` (local + divisas) y `expectedTotalBase` |
| ¿Cómo se **cuenta y cierra**? | El cierre (`PATCH /pos-sessions/:id/close`) recibe `closingBalance` (contado local) y `foreignClosingBalances` (contado por divisa; si falta una con actividad se toma **0** y la diferencia se calcula; el POS envía todas). `PosSession.difference` = `contado local − esperado local`; cada fila de divisa se guarda en **`PosSessionCurrency`** con `closingBalance`, `expectedBalance` y `difference` en su moneda; `totalDifferenceBase` = `diferencia local + Σ diferencia divisa × tasa de valorización` (solo en `CLOSED`). En la pantalla se ven **«Saldos por moneda»** (con la columna **Diferencia** por moneda y **«Valor total esperado en Bs»**) y **«Diferencia total en Bs»** (esta última solo si el backend la publica). Validaciones: `La moneda USD está repetida en la apertura.` / `La moneda USD está repetida en el cierre.`, `La moneda local (BOB) no se informa en los saldos por moneda.`, `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` (apertura) e `El importe contado en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` (cierre). Con **arqueo ciego**, el cajero solo captura los contados y no ve esperados ni diferencias (local ni por moneda); el supervisor sí; el Z los publica |
| ¿Cómo se **valoriza** la divisa al arqueo? | A la **tasa de valorización** = exacta de hoy si existe; si no, la última `≤` hoy; si no hay ninguna, `null`. El equivalente en Bs (`expectedBase`, `differenceBase`, `expectedTotalBase`, `totalDifferenceBase`) es **informativo** y **no se contabiliza**: no hay revaluación de caja ni asiento por variación de tasa. En el X/Z se publica el bloque **«Saldos por moneda»** con las **«Tasas aplicadas»** (`1 USD = 6.960000 BOB`) |
| ¿Los **movimientos** pueden ser en divisa? | **Sí**: `POST /pos-sessions/:id/cash-movements` acepta `currency`; `amount` en esa moneda, tasa resuelta y congelada, `baseAmount = round(amount × tasa, 2)` persistido; el asiento va en **Bs** por `baseAmount` (mismo builder, `INCOMING_PAYMENT / CASH`, sin cuentas ni `EntryType` nuevos). El movimiento suma en **su** moneda en el esperado; el **esperado local solo suma movimientos locales**; `GET .../cash-movements` mantiene `totals` en Bs y solo locales. El `REFUND` de **Devolver abono** sigue en local |
| ¿La **anulación / NC / devolución** reembolsa en divisa? | **No**: siempre en **moneda local** por el **importe base**. La **anulación total** revierte factura, `IncomingPayment`, stock/kardex, asiento y lealtad con los motores en Bs y crea, por cada `PosPayment` original, una fila **`isRefund = true` en local** (`amount = baseAmount = baseAmount original`); el **efectivo en divisa permanece en caja** y el valor total neto vuelve a la apertura. La **NC** sigue generando un **abono**; su reembolso en efectivo es el movimiento **`REFUND` local** de **Devolver abono** (`POST /incoming-payments/:id/refund` + `posSessionId`), que baja el esperado local y deja la divisa. Si no se reembolsa, queda saldo a favor. La anulación de una factura **legacy** (sin `PosPayment`) no crea fila de reembolso: su efectivo local deja de contar al anularse |
| ¿Hay **asiento por la diferencia de caja**? | **No automático** (tampoco en Bs). El cierre publica `difference` local, la diferencia por divisa y `totalDifferenceBase`; si la empresa decide contabilizarla, es un **asiento manual**. El único asiento del cierre/arqueo es el de cada `PosCashMovement` (y su reversa) y el de los cobros/reembolsos por sus motores |
| ¿**Delivery** y **propina** se cobran en divisa? | **No**: el delivery solo admite pagos en **moneda local** (**400**); la propina (2.3) se cobra en **Bs** con su forma de pago y no se convierte. Con pagos en divisa, la propina puede cobrarse en efectivo Bs aparte, como hoy |
| ¿Quién puede qué? | **Ver** la configuración, las tasas y el arqueo: `pos:view` (el arqueo ciego y el Reporte de caja siguen con `pos:supervisor`); **configurar** monedas: `pos:edit`; **cobrar**, abrir/cerrar y mover caja: `pos:create` + terminal accesible + caja abierta; **cargar/editar tasas**: `exchange-rates:create`/`edit`; **auditar**: `audit-logs` (`POS_CURRENCY_CONFIG`). Sin permisos nuevos |
| ¿Sin divisa, la caja cambia? | **No**: sin pagos, movimientos ni fondos/cierres en divisa, el POS, el arqueo, el X/Z, el reporte y su CSV/PDF salen **igual que en 2.6**; los campos nuevos de la API son aditivos. El bloque **«POR MONEDA»** del CSV/PDF y los bloques **«Saldos por moneda»** y **«Tasas aplicadas»** del X/Z aparecen solo si hay divisas |
| ¿Las sesiones abiertas al migrar cuadran? | **Sí**: las ventas anteriores a 2.7 (sin `PosPayment`) se siguen contando por la consulta legacy de efectivo local; las nuevas por `PosPayment`; una sesión abierta al migrar suma ambas vías **sin doble conteo** (las nuevas ya no se cuentan por la vía legacy) |

**Ejemplo (cobro).** Venta de **Bs 100,00** (IVA 13 % `BOLIVIA_SIN` incluido: neto 87,00 + IVA
13,00); tasa **USD → BOB 6,96**; el cliente paga con **USD 20,00** y vuelto en Bs (`LOCAL`):
`20,00 × 6,96 = 139,20`; base aplicada **100,00**; vuelto **39,20 Bs**; el cajón suma **USD 20,00**
y resta **39,20 Bs** → esperado local **−39,20**, esperado USD **+20,00**, valor total **+100,00**.
El `IncomingPayment` es de **100,00 Bs** (Dr Caja 100,00 / Cr CxC 100,00); el `PosPayment` guarda
USD 20,00, tasa 6,96, base 100,00, vuelto 39,20 Bs.

**Ejemplo (apertura, turno y cierre con tasa 7,00).** Apertura: **Bs 100,00 + USD 20,00**. Turno:
venta de **140,00** con USD 20,00 exacto; venta de **100,00** con USD 20,00 y vuelto 40,00 Bs;
venta de **70,00** con USD 15,00 (`PAYMENT`: aplicado USD 10,00, vuelto 5,00 USD); **Ingreso** de
USD 10,00 (equivalente 70,00). Esperado: local **60,00** (`100,00 − 40,00`), USD **80,00**
(`20 + 20 + 20 + 10 + 10`); ventas totales **310,00**; `expectedTotalBase` = `60,00 + 80,00 × 7,00 =`
**620,00**. Contado: **Bs 58,00** y **USD 78,00** → diferencia local **−2,00**, diferencia USD
**−2,00**; `totalDifferenceBase` = `−2,00 + (−2,00 × 7,00) =` **−16,00**. El detalle completo está
en la [guía de cobro multi-moneda](../guides/guia-multimoneda-pos.md) §10.4.

**Ejemplo (anulación).** Apertura **Bs 200,00**; venta de **Bs 100,00** con **USD 20,00** a 6,96 y
vuelto 39,20 Bs → esperado local **160,80**, USD **20,00**. Anulación total con supervisor: se
revierte la factura, el cobro, el stock, el asiento y la lealtad; se crea la fila `isRefund` local
de **100,00**; el **efectivo en USD 20,00 permanece en caja** → esperado local `160,80 − 100,00 =`
**60,80**, USD **20,00**; valor total `60,80 + 20,00 × 6,96 =` **200,00** = la apertura (valor
neto **0**). El cliente recibe en Bs el reembolso (100,00) más el vuelto que ya tenía (39,20).

**Cobros y arqueo: lo que no cambia.** Las fórmulas de **ventas totales**, **propinas**
(`tipsTotal`/`cashTips`), **desglose por método** en Bs, **arqueo ciego**, **Corte X/Z**,
**Reporte de caja** (`totals`, `byCashier`, `byMethod`, `byProduct`, `movements`, `sessions`) y
sus permisos siguen con el mismo significado en Bs; el reporte agrega `byCurrency` y el bloque
**«POR MONEDA»** en CSV/PDF solo si hay divisas. El **desglose por moneda** de la sesión
(`paymentBreakdown`) y los campos nuevos de la API son **aditivos**. La caja **no** crea cuentas,
`EntryType` ni mapeos nuevos: la divisa se asienta por su **equivalente en Bs**.

`byCurrency` es el **arqueo de todas las sesiones del rango** (no de una sola): `counted` y
`difference` suman solo las `CLOSED` y son `null` si no hay ninguna `CLOSED` en esa moneda.
**Tipos del JSON:** `rate` y `maxForeignCashBase` son **number** (`rate` es `null` sin tasa),
`rateDate` es **`YYYY-MM-DD`**; los importes de `currencyBalances` son number y, en **arqueo ciego
OPEN**, `expectedBalance`/`difference`/`expectedBase`/`differenceBase` son `null` en todas las filas,
`expectedTotalBase`/`totalDifferenceBase` son `null` y `paymentBreakdown` es `[]` (se conservan
`openingBalance` y `closingBalance: null`).

**Factura anulada en el desglose (cambio de 2.7).** `paymentBreakdown` y `byMethod` conservan el
**cobro original** (`isRefund: false`) **y** su **reembolso** (`isRefund: true`, importes negativos):
neto **0** en caja y `expected`/`totals`/`cashSales` sin cambio; antes la factura `CANCELLED` se
ocultaba. Tras anular una venta local en efectivo hay dos filas `CASH` `BOB` (p. ej. `113.00` y
`−113.00`); la propina de la anulada sigue fuera (`tipsTotal`/`cashTips` 0). El orden es por método
según el enum `PaymentMethod` (`CASH`, `BANK_TRANSFER`, `CHECK`, `QR`, `CARD`, `CREDIT_NOTE`) y,
dentro del método, local primero, `currency` y `isRefund` al final.

> **Regla de oro:** la **divisa entra y sale del cajón**, pero **la venta y la contabilidad viven
> en moneda local**. El arqueo se cuadra **por moneda** (el conteo de USD no se compensa con Bs) y
> la valorización en Bs es **informativa** (tasa del día). La anulación/NC **no** devuelve la
> divisa: el cajón la conserva y entrega Bs. Sin tasa del día, el POS sigue cobrando en Bs.

**Límites declarados (2.7).**

- **Factura en moneda local en 2.7 (la factura en divisa es 2.7-b):** en este flujo la factura,
  la CxC y la contabilidad siguen en moneda local/base; la **facturación en moneda extranjera**
  (factura en la divisa, CxC ME, revaluación y NC/reembolso en la divisa) es el **Incremento
  2.7-b**, documentado en **§5.11** y en la [guía de moneda extranjera](../guides/guia-multimoneda-pos.md)
  §19–§30.
- **Sin crédito ni abono en divisa:** solo en moneda local (**400** `El crédito y el abono solo se
  aceptan en la moneda local.`).
- **Delivery y propina en moneda local:** el delivery rechaza pagos en divisa (**400** `El delivery
  solo admite pagos en la moneda local.`); la propina se cobra en Bs.
- **Sin reembolsos en divisa:** siempre en local por el importe base; el efectivo en divisa
  permanece en caja.
- **Sin revaluación de caja** (valorización informativa a la tasa del día) y **sin asiento
  automático por diferencia de caja**.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos**; **sin cambio de tasa por
  compra/venta** (una tasa del par/día) y **sin conversión de precios/listas**.
- **Sin QR dinámico** (2.8, pendiente de proveedor; el QR sigue con referencia y puede cobrarse en
  divisa como no-efectivo). La **contingencia offline (2.9)** es otro incremento (§5.10).
- **Tope solo para efectivo en divisa y por pago** (`maxForeignCashBase` en Bs equivalentes;
  `0` = sin tope); el no-efectivo no está sujeto. El efectivo extranjero puede deshabilitarse
  (`allowForeignCash = false`).
- **Fallback legacy declarado:** ventas anteriores a 2.7 por la consulta actual de efectivo local;
  nuevas por `PosPayment`; sin doble conteo en sesiones abiertas al migrar.
- **El resumen de `/pos-currency`** depende de lo que publique el backend; si no hay agregado, la
  página enlaza al **Reporte de caja** (que sí trae el desglose por moneda).

---

### 5.10 Contingencia offline: caja, arqueo y cierre

La **contingencia offline** (Incremento 2.9 de Fase 2) permite vender desde un POS ya abierto
cuando se cae la red o el backend, con un **catálogo cacheado**, un **cliente de contingencia**,
**moneda local** y **un solo pago** (efectivo, tarjeta o transferencia). La venta queda en una
**cola local** del navegador con un **comprobante de contingencia** (`CONT-…`) que **no es
factura**; al volver la conexión se **sincroniza** y el backend emite la **factura POS estándar**
(misma serie y numeración, stock, cobro, asiento y auditoría). Para tesorería, la regla es:

> **Regla de oro:** en contingencia **no se abre ni se cierra caja** y **no se registran
> movimientos de caja**; el efectivo físico **entra al cajón** cuando el cliente paga, pero el
> **esperado del servidor solo sube cuando la venta se sincroniza**. La venta pertenece a la
> **sesión abierta** cacheada al entrar en contingencia; si esa sesión se cierra antes del sync,
> la venta queda en conflicto **`SESSION_CLOSED`** y se **reasigna** a la caja abierta con
> supervisor o se **descarta**.

El detalle operativo está en
[cap. 13 §5.17](13-pos.md#517-contingencia-offline-incremento-29-de-fase-2) y la
[guía del cajero §4.14](../guides/guia-cajero-pos.md#414-vender-sin-conexión-contingencia); la
parametrización, los conflictos y los ejemplos en la
[guía de contingencia offline](../guides/guia-offline-pos.md); la contabilidad en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §23.

| Pregunta | Respuesta |
|---|---|
| ¿Qué es y qué no es? | Un **modo explícito y manual** del POS para vender **sin red** desde la **pestaña ya cargada**: artículos simples del catálogo cacheado, cliente de contingencia, moneda local, un pago (efectivo con vuelto, tarjeta o transferencia). **No** es offline total ni PWA: sin **service worker**, si se recarga la página sin red el POS no carga (la cola y el catálogo persisten y se sincronizan al volver). **No** hay lealtad, crédito/abono, QR, propina, delivery, descuentos, precio manual, kits, lote/serie ni divisa en contingencia |
| ¿La venta offline es una venta del turno? | **Todavía no**: en la cola local es un **comprobante no fiscal**, sin factura ni cobro en el servidor. **No** suma a ventas totales, esperado, desglose ni reporte hasta **sincronizarse**. Al sincronizarse entra como una **venta POS normal** en la **sesión destino** |
| ¿Cuándo sube el **esperado**? | **Solo al sincronizar**. Una venta en **efectivo** de total **100,00** (recibido 120,00; vuelto 20,00) deja **100,00** netos en el cajón desde la venta, pero el **esperado del servidor** sube **+100,00** recién cuando el sync registra la factura y su cobro. **Tarjeta** y **transferencia** no tocan el cajón; al sincronizarse suman su importe al **desglose por método** (no al esperado). Un **descarte** no cambia el esperado |
| ¿La venta en efectivo entra completa al cajón? | El cajón recibe lo **recibido** y entrega el **vuelto**: neto = `recibido − vuelto = total`. En el servidor, el cobro es un `IncomingPayment` por el **total** (el `PosPayment` guarda `cashReceived` y el vuelto); el esperado sube el **total** y el desglose muestra **Efectivo = total** |
| ¿Puedo **cerrar la caja** con ventas pendientes? | **No desde este navegador**: en **Sesiones POS**, al pulsar **«Cerrar caja»** (o abrir el modal) de una terminal con **cola local pendiente en este navegador**, el POS **bloquea** el cierre con **«Hay N ventas de contingencia pendientes de sincronizar en esta terminal; sincronízalas antes de cerrar la caja.»** y no abre el modal. La cola es **del navegador**: desde otro navegador no se ve |
| ¿Y si alguien cierra la caja desde **otra pantalla u otra terminal**? | Las ventas pendientes quedan en conflicto **`SESSION_CLOSED`** al sincronizar (`La sesión de caja de la venta está cerrada; ábrela o reasígnala a la caja abierta con supervisor.`). Se **reasignan** a la **caja abierta** de la terminal con supervisor (**`pos:supervisor`**) o se **descartan** con supervisor |
| ¿Cómo se **reasigna**? | El supervisor pulsa **«Reasignar a caja abierta (supervisor)»** en la venta en conflicto. El POS reenvía la venta con `sessionId` = la **caja abierta destino**, `reassignSession: true` y el supervisor. La factura, el stock, el cobro y el asiento se registran en la **sesión destino**; la **sesión cerrada original no se reabre** ni cambia su arqueo. La `PosOfflineSale` queda con la sesión destino y `POS_OFFLINE_SYNC` marca `reassignedSession: true`, `authorizedById` y motivo (`Reasignación de sesión de caja (<id>)`). Sin caja abierta (`openSessionId: null`) no hay destino: ábrala y reasigne, o descarte |
| ¿Y si la venta se **descarta**? | **No hay factura, ni stock, ni cobro, ni asiento**: `PosOfflineSale` `DISCARDED` + `AuditLog` **`POS_OFFLINE_DISCARD`** (motivo y autorizador). **No** cambia el esperado de ninguna sesión. El descarte se hace **online** con supervisor (`pos:supervisor`), motivo (1..200) y credenciales; si la venta ya se sincronizó, el servidor responde **409** y no se descarta. Si el cajero ya había recibido efectivo y lo devolvió al cliente, el cajón queda como estaba: el servidor no registra ese movimiento |
| ¿Cómo se **concilia** la diferencia? | El esperado es el del servidor: no incluye una venta que aún no se sincronizó. Si el cajón tiene más efectivo que el esperado, busque una **venta offline pendiente** y sincronícela; si la sesión original se cerró y la venta se **reasignó**, el efectivo se cuenta y se concilia en la **sesión destino**. Una diferencia real se investiga como siempre (vuelto, conteo, cobro no registrado, movimiento faltante). **Sin asiento automático por diferencia de caja** |
| ¿Qué pasa con el **Corte X / Cierre Z** y el **Reporte de caja**? | Mismos bloques y fórmulas: las ventas sincronizadas se ven como ventas POS normales en la **sesión destino** (efectivo al esperado y al método; tarjeta/transferencia al método). El X/Z **no** tiene un bloque «contingencia»; el detalle de las ventas de contingencia (código `CONT-…`, factura, estado, autorizador) está en `/pos-offline` → **Ventas de contingencia** (`PosOfflineSale`). Una venta en cola o descartada **no** aparece en el reporte |
| ¿**Arqueo ciego** con contingencia? | Igual: el cajero no ve esperado ni diferencia antes de cerrar; las ventas ya sincronizadas están en el arqueo. Con pendientes en este navegador, el cierre sigue **bloqueado** |
| ¿**Stock**? | Offline **no se reserva**; al sincronizar se mueve con el mismo motor (`createInvoice` → FVE directa). Si no alcanza el stock físico → `STOCK_INSUFFICIENT` (se ajusta/ingresa stock y se reintenta, o se descarta con supervisor). No se permite stock negativo |
| ¿**Anulación / NC** de una venta de contingencia? | Solo **online** y sobre la **factura ya sincronizada**, con los flujos de siempre (supervisor, plazo/NC) y su efecto normal en el arqueo (la anulación revierte el cobro y saca la factura; la NC reembolsa con `REFUND` local si se paga en efectivo). Una venta en cola no se anula ni acredita: se sincroniza o se descarta; una descartada no tiene factura que anular |
| ¿Quién puede qué? | **Ver** configuración, catálogo, cola local y ventas de contingencia: **`pos:view`**; **configurar** la contingencia: **`pos:edit`**; **vender, sincronizar y descartar**: **`pos:create`** (sync con el `terminalId` asignado al actor); **aceptar el snapshot**: supervisor con **`pos:supervisor` + `sales:price-override`**; **reasignar/descartar**: supervisor con **`pos:supervisor`** (admin `*:*` pasa). **Sin permisos ni roles nuevos**; el **Reporte de caja** y el arqueo ciego siguen con `pos:supervisor`. Auditoría: `POS_OFFLINE_CONFIG`, `POS_OFFLINE_SYNC`, `POS_OFFLINE_DISCARD` con `audit-logs` |

**Ejemplo completo de turno con contingencia.** Apertura **Bs 200,00**. Se cae la red y el cajero
entra a contingencia. Vende:

1. **2 ventas en efectivo de Bs 100,00** cada una (recibido 120,00; vuelto 20,00): el cajón suma
   **100,00** netos por cada una.
2. **1 venta con tarjeta de Bs 113,00**: no toca el cajón.

Antes de sincronizar, el POS **bloquea el cierre de caja** (`Hay 3 ventas de contingencia
pendientes de sincronizar en esta terminal; sincronízalas antes de cerrar la caja.`). Vuelve la
red y se **sincronizan** las 3: facturas POS reales, 2 cobros en efectivo de 100,00 y 1 con
tarjeta de 113,00 en la sesión abierta. Entonces:

- **Esperado** = `200,00 + 100,00 + 100,00 =` **400,00** (la tarjeta no suma al cajón).
- **Ventas totales** = `100,00 + 100,00 + 113,00 =` **313,00**.
- **Desglose**: **Efectivo 200,00** (2 × 100,00), **Tarjeta 113,00**.
- Si se cuentan **398,00** → **diferencia −2,00** (faltante); se investiga y se anota para el
  supervisor.

**Ejemplo de reasignación.** Apertura de la sesión **41**: **200,00**; venta en efectivo de
**100,00** (recibido 120,00; vuelto 20,00). La sesión **41** se cierra desde otra pantalla antes
del sync; se abre la **42** con **150,00**. Al sincronizar: **`SESSION_CLOSED`**
(`details:{sessionId:41, openSessionId:42}`). El supervisor reasigna a la 42: la factura de 100,00
y su cobro entran a la **sesión 42** → esperado **42** = `150,00 + 100,00 =` **250,00**; la
**sesión 41** queda en 200,00 y **no** se reabre. El efectivo de esa venta ya estaba en el cajón:
cuéntelo en la sesión 42 y anote la reasignación.

**Conciliación de cierre (checklist de contingencia):**

1. En `/pos-contingency` (**«Ventas pendientes»**) o `/pos-offline` (**Cola local**), la cola de la
   terminal debe quedar **vacía**: ventas **sincronizadas** o **descartadas**.
2. Revise cada conflicto y su resolución: `STOCK_INSUFFICIENT` (repuso stock y **reintentó**),
   `PRICE_CHANGED`/`TAX_CHANGED` (**aceptó el snapshot** con supervisor o descartó),
   `SESSION_CLOSED` (reasignó a la caja abierta o descartó), resto (descartado con supervisor y
   motivo).
3. En `/pos-offline` → **Ventas de contingencia**: toda venta **`SYNCED`** tiene su **factura**
   (`invoiceCode`); toda **`DISCARDED`** tiene **motivo** y **autorizador**; ninguna venta quedó
   fuera.
4. El **esperado** de la sesión incluye las ventas sincronizadas (efectivo) y el desglose por
   método a tarjeta/transferencia; las **descartadas** no suman. Si hubo **reasignación**, el
   esperado está en la **sesión destino**.
5. Revise la **diferencia** de caja y su explicación; no hay asiento automático por la diferencia.
6. Revise la auditoría **`POS_OFFLINE_CONFIG`**, **`POS_OFFLINE_SYNC`** y **`POS_OFFLINE_DISCARD`**
   en **Administración → Acceso → Logs de auditoría** (`audit-logs`) si necesita la traza de quién
   autorizó una aceptación, una reasignación o un descarte.

**Límites declarados (2.9).**

- **Sin apertura/cierre de caja ni movimientos offline:** la contingencia no abre ni cierra caja y
  no registra movimientos; la venta pertenece a la sesión abierta cacheada.
- **Esperado solo al sincronizar:** una venta en la cola local no suma al esperado, ventas
  totales, desglose ni reporte; el **efectivo físico** ya está en el cajón.
- **Cierre bloqueado con pendientes en este navegador:** la cola no se comparte entre equipos; si
  la caja se cierra desde otra pantalla/terminal, las ventas quedan `SESSION_CLOSED` y se
  reasignan o descartan.
- **Reasignación con supervisor:** la sesión cerrada original no se reabre; la factura y el cobro
  van a la caja abierta destino.
- **Descarte con supervisor:** no genera factura, stock, caja ni asiento; el cajón físico se
  maneja en el mostrador (devolución del efectivo) y no se registra como movimiento.
- **Sin asiento por diferencia de caja** (tampoco por la contingencia) y **sin asiento offline**:
  el asiento nace al sincronizar con la factura.
- **Sin PWA/service worker** (recargar sin red deja el POS sin cargar) y **sin cifrado en reposo**:
  la cola y el catálogo viven en claro en `localStorage`; sin datos de tarjeta ni credenciales de
  supervisor persistidas; la cola no se borra sola.
- **Dimensiones automáticas:** la venta offline se vende **sin** proyecto/dimensiones y se
  resuelven **al sincronizar**, cuando se emite la factura POS (fecha y contexto de ese momento);
  no cambia caja ni arqueo. Si un objetivo obligatorio no se cumple o una regla apunta a un valor
  inactivo, la sincronización devuelve `ERROR` con el mensaje del motor y la venta queda **pendiente**
  (`lastError`) para reintentar o descartar con supervisor; no se emite factura ni asiento
  ([guía de dimensiones automáticas](../guides/guia-dimensiones-automaticas.md)).
- **Sin QR dinámico (2.8) ni verticales (2.10);** la facturación en moneda extranjera (2.7-b)
  está implementada pero **fuera de la contingencia**: offline se factura solo en moneda local y
  la factura en divisa no se emite sin conexión.

---

### 5.11 Facturación en moneda extranjera: CxC ME, revaluación, caja USD y cierre

La **facturación en moneda extranjera** (Incremento 2.7-b de Fase 2) permite que el POS emita la
**factura en una divisa habilitada** (p. ej. **USD**), con la **tasa congelada** de la política
vigente. Es la continuación del **cobro en divisa** (§5.9): en 2.7 la divisa era solo **medio de
cobro** y la factura seguía en Bs; con 2.7-b la **divisa es también la moneda de la factura**, del
IVA, de la CxC, de la NC y del reembolso. Se activa y parametriza por empresa en **Monedas y
tasas** (`/pos-currency`, sección **«Facturación en moneda extranjera»**) y está **apagada por
defecto** (`foreignInvoicing = false`): sin ella el POS y su tesorería quedan igual que en 2.9.
El detalle operativo está en [cap. 13 §5.18](13-pos.md#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2),
la parametrización y los ejemplos en la
[guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §19–§30 y la contabilidad en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §24.

**Lo que cambia para tesorería:**

- **Factura:** `SaleInvoice.currency = divisa`, `exchangeRate = tasa`, importes e IVA en la
  divisa y **columnas base en Bs** (`subtotalInBaseCurrency`, `taxInBaseCurrency`,
  `totalInBaseCurrency`, `totalDiscountInBaseCurrency`, por `buildDocumentHeaderData`). El asiento
  se arma en **Bs (base)** y cuadrado (**Dr CxC / Cr Ventas + IVA**; **Dr COGS / Cr Inventario**
  si es FVE directa), con los motores existentes.
- **Cobros:** cada pago real (efectivo, tarjeta, transferencia o QR) es un **`IncomingPayment` en
  la divisa** (`currency = divisa`, `exchangeRate = tasa`, `total` en la divisa), con asiento **Dr
  Caja/Banco / Cr CxC** por su **equivalente base** (`round(total × tasa, 2)`). El **detalle POS**
  (`PosPayment`) guarda la moneda, la tasa congelada, el recibido, el vuelto y la base; el efectivo
  con **vuelto en la divisa** deja en caja lo **aplicado** (`recibido − vuelto`). El vuelto en USD
  **no** es un asiento ni un gasto: es salida de caja en la divisa.
- **Crédito en divisa (CxC ME):** con `foreignInvoiceCredit = true`, cliente identificado y un solo
  pago a crédito, la factura queda con **saldo en la divisa** (`balanceDue` USD; `status`
  `OPEN`/`PARTIAL`) y **CxC en moneda extranjera**. No hay cobro ni asiento por el crédito; el
  **cupo** se evalúa en **Bs** sobre `totalInBaseCurrency` (misma política y excepción de
  supervisor del crédito local). El cobro posterior del saldo es un `IncomingPayment` en USD.
- **Caja:** el efectivo en USD entra/sale del cajón **en USD**; `PosSessionCurrency` lleva el saldo
  de la divisa; el **esperado local (Bs) no se altera** por efectivo en divisa; `totalSales` suma
  el **equivalente base** de las facturas en divisa (`totalInBaseCurrency`). Una factura a crédito
  en USD **no** suma efectivo: el saldo es CxC ME.
- **Anulación/NC/reembolso en la divisa:** la anulación total crea filas `isRefund` **en la
  divisa** por el importe aplicado (bajan el esperado de la divisa); la NC se emite en la divisa
  y, si la factura estaba cobrada, genera un **abono en la divisa**; **Devolver abono** en efectivo
  registra el movimiento `REFUND` **en la divisa** (baja el esperado de la divisa). **No** hay
  reembolso en Bs de una factura en divisa.
- **Revaluación:** la CxC en moneda extranjera se revalúa al cierre con el módulo **existente**
  **Revaluación por Diferencia de Cambio** (`fiscal-years:edit`); no hay código ni cuentas nuevas.

| Pregunta | Respuesta |
|---|---|
| ¿La factura se emite en divisa? | **Sí, con 2.7-b activo** (`foreignInvoicing = true`). `SaleInvoice.currency = divisa` (p. ej. USD), `exchangeRate = tasa` congelada, importes e IVA en la **divisa**, columnas base en **Bs**. Sin 2.7-b (o con `foreignInvoicing = false`) la factura sigue en **moneda local** como en 2.7 (§5.9) |
| ¿Qué requisitos tiene? | Programa de monedas `enabled = true`; `foreignInvoicing = true`; al menos una **divisa facturable** (`foreignInvoiceCurrencies`; vacío = todas las habilitadas no locales) y con **tasa** según `ratePolicy` (`TODAY`/`LATEST`); **caja abierta** y terminal asignada. Para crédito en divisa: `foreignInvoiceCredit = true` |
| ¿Cómo se calcula la CxC en moneda extranjera? | Es el **saldo de la factura en la divisa**: `SaleInvoice.balanceDue` en USD (`OPEN`/`PARTIAL`). La factura con IVA en divisa se asienta en **Bs** (base) a la tasa congelada; el **cupo** se mide en Bs (`totalInBaseCurrency`) |
| ¿El cupo y la política de crédito cambian? | **No**: es el mismo `CreditService.assertDocumentCredit`, con la exposición en **moneda base** (una factura en USD aporta su saldo convertido a Bs con la tasa congelada; una en Bs queda igual). La excepción sigue con supervisor (`pos:supervisor` + `credit:override`) y motivo, auditada `CREDIT_OVERRIDE` |
| ¿Cómo se cobra el saldo en USD? | Con un **`IncomingPayment` en USD** (Tesorería → Pagos Recibidos o el cobro del POS), aplicado a la factura. Asiento **Dr Caja/Banco / Cr CxC** por el equivalente base a la tasa del cobro; si la tasa difiere de la de la factura, el motor de cobros registra la **diferencia de cambio** contra `EXCHANGE_GAIN`/`EXCHANGE_LOSS` (mapeos existentes), como en cualquier CxC en moneda extranjera |
| ¿Cómo se **revalúa** la CxC en moneda extranjera? | Con **Informes → Reportes → Revaluación por Diferencia de Cambio** (`POST /exchange-rate-adjustments/preview` y `/revaluate`; permiso **`fiscal-years:edit`**). Elija la **Fecha de revaluación**, opcionalmente las **Cuentas a revaluar** (sin selección: las cuentas monetarias de balance con saldo en la moneda del sistema) y una **Nota**; **Previsualizar** y **Confirmar y generar asiento** |
| ¿Qué cuentas usa la revaluación? | Las de siempre: la **cuenta de balance** (p. ej. CxC) contra **`EXCHANGE_GAIN`** (ganancia) o **`EXCHANGE_LOSS`** (pérdida), resueltas por los **Mapeos Contables** (respaldo: claves anteriores de Ajustes y, al final, `EXCHANGE_DIFFERENCE`). **Sin cuentas, `EntryType` ni mapeos nuevos** |
| ¿La revaluación toca las CxC en Bs o la caja? | **No**. Solo suma las líneas de asientos en la **moneda del sistema** (USD) de asientos POSTED no revertidos; las CxC de facturas en moneda local están en Bs y **no** entran. La **caja en divisa no se revalúa**: su valorización al arqueo es informativa y no se contabiliza |
| ¿Cuándo se genera el asiento de revaluación? | Al **Confirmar y generar asiento**: es un asiento **manual** de Tesorería (`sourceDocumentType = EXCHANGE_RATE_REVALUATION`, fecha de revaluación, glosa «Revaluación diferencia de cambio al <fecha>» si no se escribe nota), en **Bs** y cuadrado. Si no hay diferencias (`count 0`) no hay asiento; si falta tasa para la fecha → **400** (`EXCHANGE_RATE_REQUIRED`) |
| ¿El cierre de caja con una factura USD a crédito suma efectivo en USD? | **No**: el saldo USD es **CxC ME**, no efectivo. El esperado en USD no sube por el crédito; `totalSales` sí suma su equivalente base (`totalInBaseCurrency`) |
| ¿Cómo se anula o acredita una factura en USD? | Con las mismas rutas y supervisor del POS: la **anulación total** revierte en Bs y registra `isRefund` **en USD** por el importe aplicado (baja el esperado USD); la **NC** se emite en USD y su **abono** es en USD; **Devolver abono** en efectivo crea el movimiento `REFUND` **en USD**. **Nunca** se reembolsa en Bs una factura en divisa |
| ¿Qué pasa con la tasa del cobro si cambió desde la factura? | La factura conserva su tasa congelada y su base; el cobro guarda la tasa del día y su base. La diferencia entre ambas la registra el motor de cobros como **diferencia de cambio** (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`); el saldo remanente se revalúa al cierre |
| ¿Hay diferencia de caja automática o revaluación de caja? | **No**: igual que en 2.7. La valorización del efectivo en divisa al arqueo es **informativa** (tasa del día) y la diferencia de caja (local o por moneda) **no** tiene asiento automático; si la empresa la contabiliza, es un asiento manual |
| ¿Quién puede qué? | **Ver** configuración, tasas, arqueo y reportes: `pos:view`; **configurar** la facturación en divisa: `pos:edit`; **facturar/cobrar/anular/acreditar** con caja abierta: `pos:create` + supervisor (`pos:supervisor` + `sale-invoices:cancel` / `sales-credit-notes:create`); **crédito**: `credit:override` para la excepción; **revaluar**: `fiscal-years:edit`; **auditar**: `audit-logs` (`POS_CURRENCY_CONFIG`, `CREDIT_OVERRIDE`, auditoría de la venta/anulación/NC). **Sin permisos nuevos** |
| ¿Sin factura en divisa, cambia algo? | **No**: sin facturas en divisa, la caja, el arqueo, el X/Z, el reporte y su CSV/PDF salen igual que en 2.9; los campos nuevos de la API son aditivos |

**Ejemplo — turno con una venta USD en efectivo y una factura USD a crédito.** Apertura: **Bs
200,00** y **USD 0,00**. Tasa del día **6,96**.

1. **Venta USD 4,02** (1 × `CAFE` de 28,00 Bs, IVA 13 % incluido) cobrada en **efectivo USD 5,00**
   con **vuelto 0,98 USD**: `IncomingPayment` en USD 4,02 → asiento **Dr Caja 27,98 / Cr CxC
   27,98**; `totalSales` suma **27,98 Bs**; el efectivo en USD deja `+5,00 − 0,98 =` **+4,02** en
   el esperado de la divisa; el esperado local sigue en **200,00**.
2. **Venta USD 4,02 a crédito** (cliente identificado, cupo en base 27,98 ≤ disponible): sin
   `PosPayment` ni `IncomingPayment`; el esperado USD **sigue 4,02**; `totalSales` suma otros
   **27,98** (acumulado **55,96**); la **CxC ME** queda en **4,02 USD** (`balanceDue`).

| Concepto | Local (Bs) | USD |
|---|---|---|
| Apertura | 200,00 | 0,00 |
| Recibido en efectivo (venta 1) | — | 5,00 |
| Vuelto en USD (venta 1) | — | −0,98 |
| Reembolsos | — | 0,00 |
| **Esperado** | **200,00** | **4,02** |
| Contado | 200,00 | 4,02 |
| **Diferencia** | **0,00** | **0,00** |

- `totalSales` = **55,96 Bs** (27,98 + 27,98 de las dos facturas USD); valorización informativa
  del esperado USD a 6,96: **27,98 Bs**.
- La factura a crédito no puso billetes en el cajón: sus **4,02 USD** son **CxC ME**.
- Si la tasa al cierre es **7,00**, la revaluación de esa CxC da `4,02 × 7,00 = 28,14` frente a
  27,98 de valor contable → **+0,16** de ganancia: **Dr CxC 0,16 / Cr `EXCHANGE_GAIN` 0,16**. La
  caja en USD **no** se revalúa (sigue a valorización informativa del arqueo).

**Revaluación paso a paso.**

1. **Antes:** tenga cargada la **tasa** del par `USD → BOB` para la fecha de revaluación (o una
   anterior; el módulo toma la última `≤` la fecha) y, si corresponde, los **mapeos**
   `EXCHANGE_GAIN`/`EXCHANGE_LOSS` en **Configuración → Mapeos contables** (la pantalla avisa si
   faltan). Permiso: **`fiscal-years:edit`**.
2. Abra **Informes → Reportes → Revaluación por Diferencia de Cambio**.
3. Escriba la **Fecha de revaluación**, las **Notas (opcional)** y, si quiere acotar, elija
   **Cuentas a revaluar** (sin selección: cuentas monetarias de balance detectadas). Pulse
   **Previsualizar**.
4. Revise la tabla: **Código**, **Cuenta**, **Moneda**, **Saldo**, **Tasa orig.**, **Tasa
   actual**, **Diferencia** y el badge **Ganancia** / **Pérdida**; los totales **Ganancia total** y
   **Pérdida total**. La CxC USD de la factura POS a crédito aparece con su saldo (**4,02 USD**).
5. Pulse **Confirmar y generar asiento**. Verá «Asiento <código> generado — N cuentas revaluadas,
   ganancia X, pérdida Y» y el enlace **Ver asiento →**. El asiento queda en **Bs**, con la glosa
   de revaluación y `sourceDocumentType = EXCHANGE_RATE_REVALUATION`; la factura en USD no cambia.
6. Si no hay diferencias, la pantalla dice «Sin diferencias de cambio para las cuentas
   seleccionadas en esa fecha.» y no se genera asiento. Si falta tasa, el backend responde **400**
   `No existe tipo de cambio registrado de USD a BOB para la fecha <día>. Registre la tasa en
   Configuración > Tipos de Cambio o elija una fecha con tasa vigente.` (código
   `EXCHANGE_RATE_REQUIRED`).
7. Verifique las CxC en **Bs**: no cambian. La revaluación solo toma saldos en la moneda del
   sistema (USD).

**Límites declarados (2.7-b).**

- **La factura en divisa solo aplica a la venta en línea con artículos simples:** sin lealtad,
  propina, delivery, factura de reserva, pedido, kit, lote/serie, UDF ni precio/descuento manual;
  los descuentos automáticos del motor sí aplican.
- **Una sola moneda por factura:** pagos, CxC, NC y reembolso en la **divisa**; sin pagos ni vuelto
  en Bs ni en otra divisa; sin `advance` en el pago.
- **Precios locales convertidos:** no hay listas de precios en divisa; el redondeo por unidad y la
  base pueden diferir céntimos (declarado).
- **Crédito en divisa opcional** (`foreignInvoiceCredit`), cliente identificado, un solo pago a
  crédito; cupo en Bs (equivalente base).
- **Revaluación manual** con el módulo existente (`fiscal-years:edit`); **sin revaluación
  automática ni de caja**; no revalúa CxC en Bs.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos**; el asiento se arma en **Bs
  (base)**.
- **Sin reembolso en Bs** de una factura en divisa: la anulación, la NC y el reembolso son en la
  divisa.
- **Sin factura en divisa offline** (la contingencia 2.9 sigue en moneda local), ni en delivery,
  pedidos o reservas.
- **Configuración apagada por defecto** (`foreignInvoicing = false`): sin ella, la tesorería y la
  caja quedan igual que en 2.9.

> Manual: [cap. 13 §5.18 — Facturación en moneda extranjera](13-pos.md#518-facturación-en-moneda-extranjera-incremento-27-b-de-fase-2).
> Guía: [guía de moneda extranjera](../guides/guia-multimoneda-pos.md) §19–§30 (precios convertidos, pagos en la divisa, crédito/CxC ME, revaluación, anulación/NC y errores).
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §24.
> Revaluación (regla general): §3.3 de este capítulo.

---

### 5.12 Delivery avanzado: propina real, reserva de stock y arqueo

El **Incremento 2.6-b** agrega cuatro opciones al delivery (§5.8), **apagadas por defecto** y
parametrizadas en **Delivery** (`/pos-delivery`): **propina real al repartidor**
(`courierTipReal`), **reserva de stock en repartos COD** (`reserveStockOnCod`), **tarifa por
distancia** (`distanceFeeEnabled`, `distanceBaseKm`, `distanceFeePerKm`) y **canal externo /
apps** con comisión informativa (`externalChannelsEnabled`, `appCommissionPct`). Para tesorería la
regla es:

> **Regla de oro:** ninguna de las cuatro funciones cambia el arqueo por sí misma. La **propina
> real** la cobra el **repartidor en efectivo al entregar** y queda **fuera** de la caja; la
> **reserva de stock COD** es un compromiso de **disponible**, no de caja; la **comisión de la app**
> es **informativa**; la **tarifa por distancia** es parte del **envío** y del total de la factura,
> y se cobra como el resto del reparto (prepago al crear o COD al entregar). Con los interruptores
> apagados, el delivery y su arqueo son los de 2.6.

| Pregunta | Respuesta |
|---|---|
| ¿La **propina real** entra al arqueo o a los pagos? | **No**. Con `courierTipReal = true`, la propina (`courierTipAmount > 0`) se cobra **en efectivo, directamente al repartidor, al entregar**; **no** integra `total`, `payments`, factura, IVA, asiento ni arqueo; **no** se cobra en prepago; el cliente la entrega al repartidor. Al crear queda `PENDING`, al entregar `PAID` (+ `courierTipPaidAt`) y al no entregar/cancelar `VOID`; `PAID` no se revierte |
| ¿Cambia el **esperado de caja** por la propina real? | **No**. El esperado de la sesión suma solo el cobro del reparto (efectivo/tarjeta/transferencia/QR por el total de la factura) como en 2.6. La propina real es dinero que pasa del cliente al repartidor, **fuera del cajón** y fuera de `payments`; no hay tarjeta, transferencia ni liquidación centralizada |
| ¿La **reserva de stock** en COD afecta la caja o el arqueo? | **No**. Con `reserveStockOnCod = true`, al crear un COD se reserva el stock (`PosDeliveryStockReservation` `ACTIVE`, suma a `stockCommitted`) y baja `stockAvailable`, pero **no** hay cobro, movimiento de caja ni asiento. Al entregar, la reserva se consume y la **factura** registra el cobro como cualquier reparto (en la sesión abierta); al anular/no entregar, la reserva se libera y no hay cobro |
| ¿La **comisión de la app** entra a la caja, al total o al arqueo? | **No**. `commissionAmount = round2((subtotal + tax) × appCommissionPct / 100)` es **informativa**: no integra `total`, pagos, factura, asiento ni arqueo; se muestra en el comprobante, el detalle y el reporte (`byChannel`, `commissionAmount`). El cobro del reparto APP es el del total de la factura (prepago al crear o COD al entregar), como en 2.6 |
| ¿La **tarifa por distancia** es caja? | Es **envío**: `deliveryFee` = tarifa de la zona + `distanceSurcharge` (`max(0, km − distanceBaseKm) × distanceFeePerKm`; envío gratis ⇒ 0). Se factura con la línea de servicio de envío y se cobra como el resto del reparto: en **prepago** entra al arqueo de la sesión de creación (si es efectivo) y en **COD** al entregar. El re-precio del COD usa la distancia guardada; si el total cambia, los pagos deben ajustarse |
| ¿Qué pasa con el **Corte X/Z y el Reporte de caja**? | Siguen igual que en 2.6 (más los bloques por moneda de 2.7 si hay divisas): no hay `corte X/Z` específico de delivery. El **arqueo** no cambia por 2.6-b; el detalle del reparto y el **Reporte de delivery** publican los campos nuevos (propina real pagada/pendiente, distancia/recargo, canal/app/comisión) |
| ¿Qué publica el **Reporte de delivery** (`GET /pos/delivery/report`)? | Además de los campos de 2.6: por repartidor y en totales **`courierTipsPaid`** (Σ propina real pagada, `PAID`) y **`courierTipsPending`** (Σ propina real pendiente, `PENDING`), conservando `courierTips` (informativa/total entregado); **`commissionAmount`** total y **`byChannel`** (`POS`/`APP`) con `deliveries`, `delivered`, `salesTotal`, `commissionAmount`. `salesTotal` **no** incluye la comisión y **no** incluye la propina real |
| ¿El **comprobante de entrega** cambia? | Sí, de forma aditiva: meta `Distancia: <km> km` y, si corresponde, `Recargo por distancia (incluido en envío): Bs X`; `Canal` (`Mostrador` / `App externa`), `App externa`, `Ref. pedido externo` y `Comisión app (informativa): Bs X` en un reparto APP; fila `Propina al repartidor (cobrada en efectivo por el repartidor): Bs X` (`PAID`), `Propina al repartidor (a cobrar en efectivo al entregar): Bs X` (`PENDING`), `Propina al repartidor (anulada): Bs X` (`VOID`) o `Propina al repartidor: Bs X` (`INFO`) y `Estado de la propina` (`Pendiente de cobro`/`Pagada al repartidor`/`Anulada`/`Informativa`). **No** genera asiento, stock ni caja y **no** reemplaza la factura |
| ¿Quién puede qué? | Sin permisos ni roles nuevos: configurar los interruptores/campos es **`pos:edit`** (`PATCH /pos/delivery/config`, `POS_DELIVERY_CONFIG`); crear/entregar/anular con reserva, distancia o canal APP es **`pos:create`** + caja abierta; la anulación prepago sigue con **`pos:supervisor` + `sale-invoices:cancel`**; el reporte con `pos:view` |
| ¿Sin 2.6-b cambia algo? | **No** en comportamiento ni arqueo: con los interruptores en `false` (default) el delivery y la caja son los de 2.6. Los campos nuevos de la API son aditivos (`0`/`false`/`[]`, `byChannel` con los repartos no cancelados) y el comprobante agrega la línea `Canal: Mostrador`; el resto es idéntico |

**Ejemplo — turno con un COD de 110,00 y propina real de 5,00.** Apertura **Bs 100,00**. Reparto
COD de 1 × `CAFE` (100,00) + envío Centro (10,00) = **110,00**, `courierTipReal = true`, propina
**5,00** (el `CAFE` tiene stock 5; `reserveStockOnCod = true`):

1. **Crear el reparto:** reserva de stock `ACTIVE` por 1 (`stockAvailable` baja), propina
   `PENDING`, sin cobro ni arqueo (COD). El esperado sigue en **100,00**.
2. **Entregar:** el cajero cobra **110,00** en efectivo; la factura (110,00) y su cobro entran a la
   sesión abierta; la reserva se consume (`CONSUMED`); el reparto queda `DELIVERED` con propina
   `PAID`. El **esperado** de caja sube **110,00** → **210,00**; la propina real de **5,00** la
   cobra el repartidor en efectivo y **no** aparece en el esperado (`payments` solo 110,00).
3. **Reporte de delivery:** `salesTotal = 110,00`, `deliveryFees = 10,00`, `courierTips = 5,00`,
   `courierTipsPaid = 5,00`, `courierTipsPending = 0,00`; por repartidor: `courierTipsPaid = 5,00`.
4. Si el reparto se hubiera **anulado** o marcado **No entregado** antes de entregar: reserva
   `RELEASED` (el disponible vuelve), propina `PENDING` → `VOID`, **sin cobro** y el esperado
   sigue en **100,00**.

**Ejemplo — tarifa por distancia y canal APP.** Con `distanceFeeEnabled = true`,
`distanceBaseKm = 5`, `distanceFeePerKm = 2,00`, zona Centro 10,00; reparto **8 km** de 1 × `CAFE`
(100,00): recargo `(8 − 5) × 2,00 = 6,00`; envío **16,00**; total **116,00**. Si además es
`channel = APP` con `appCommissionPct = 10,00`: comisión informativa
`(subtotal 100,92 + IVA 15,08) × 10 % =` **11,00**. Al entregar, el cajero cobra **116,00** (entra
al arqueo si es efectivo); la comisión de **11,00** no es caja, no suma a `salesTotal` y solo se
informa en el reporte (`byChannel` APP, `commissionAmount 11,00`). El envío de 16,00 se factura con
la línea de servicio de envío, con el IVA del artículo de envío.

**Límites declarados (2.6-b).**

- **Propina real: solo efectivo directo al repartidor**; fuera del arqueo, de `payments`, de la
  factura, del IVA y del asiento; no se revierte una `PAID`; `PENDING` → `VOID`.
- **Reserva de stock COD: opcional y solo COD**; es disponible de inventario (`stockCommitted`), no
  caja ni asiento; prepago no reserva; si el físico no alcanza al entregar, falla la entrega y la
  reserva se restaura `ACTIVE`.
- **Tarifa por distancia: opcional**; la distancia la escribe el cajero (sin mapa/geolocalización);
  envío gratis ⇒ recargo 0; el re-precio del COD usa la distancia guardada y la configuración
  vigente.
- **Canal externo / apps: registro manual, sin integración automática**; la comisión es informativa
  y no es caja; con `externalChannelsEnabled = false` no se admite `APP`.
- **Sin `corte X/Z` específico de delivery**, **sin cuentas ni `EntryType` nuevos** y **sin asiento
  por diferencia de caja**; con los interruptores apagados, todo queda como en 2.6.

> Manual: [cap. 13 §5.19 — Delivery avanzado](13-pos.md) y [§5.15 — Delivery](13-pos.md#515-delivery-incremento-26-de-fase-2).
> Guía: [guía de delivery](../guides/guia-delivery-pos.md) §21–§27.
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §25.

---

## 6. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| «Debes configurar el tipo de cambio USD → BOB para hoy antes de operar» | Falta la tasa del día. | Cárguela en **Tesorería → Tipos de Cambio** (o Asignación masiva). |
| El cobro no puede aplicarse a la factura | El cliente de la factura no coincide o la factura está cerrada/anulada. | Verifique el cliente y el estado de la factura; use el cobro del cliente correcto. |
| No deja cancelar el cobro | Tiene aplicaciones vivas. | Revierta las aplicaciones (**⋯ → Aplicaciones del abono**) y luego cancele. |
| El pago quedó con saldo a favor | Es un anticipo o el importe superó la deuda. | Aplíquelo a otra factura o reembólselo según corresponda. |
| La diferencia de conciliación no baja a cero | Hay movimientos del extracto sin registrar o registros que no están en el extracto. | Cree el ajuste que falta o marque correctamente los conciliados. |
| El extracto no importa | Formato/columnas del archivo no coinciden. | Use la plantilla del propio importador (.csv/.xlsx) y revise encabezados. |
| El asiento del pago no coincide con el de la factura | Tasa de la fecha del pago distinta a la de la factura. | Es normal si hubo variación: la diferencia va a cuentas de diferencia de cambio. Verifique el mapeo. |
| La sesión POS no abre | Terminal inactiva, usuario sin terminal asignada o sin permiso `pos`. | Active la terminal, asígnela al usuario y asigne el permiso/rol. |
| El terminal POS no deja vender | Usuario sin almacén por defecto, almacén de otra sucursal, caja cerrada o falta la tasa del día. | Asigne almacén de la sucursal del terminal, abra caja y cargue la tasa (cap. 13). |
| «La terminal POS tiene configurado el almacén "…"; la venta debe usar ese almacén.» | Se intentó vender con un almacén distinto al configurado en la terminal. | Use el **almacén de la terminal** (el POS lo toma solo); si la línea trae otro, quítelo o cambie la terminal (cap. 13 §2). |
| Al guardar un terminal: «El almacén "…" pertenece a la sucursal …» / «La serie "…" pertenece a la sucursal …» / «… está inactiva …» / «… no es de facturación (tipo …)» | El almacén o la serie configurados son de otra sucursal, están inactivos o la serie no es `SALE_INVOICE`. | Elija un almacén de la sucursal del terminal y una serie `SALE_INVOICE` global o de la sucursal; o deje el campo vacío (precedencia por defecto). |
| «La serie de facturación del terminal» no se aplica a una venta menor | Es el comportamiento esperado: la **venta menor** (Art. 16, consumidor final bajo el umbral) conserva la numeración `POS-` y no usa la serie del terminal. | No cambie la terminal por este caso; la venta menor se numera con `POS-` hasta consolidarse (cap. 13 §11). |
| En el Reporte de caja no aparece un filtro por **método de pago** / no se puede abrir la sesión desde el reporte | Son límites declarados del 1.4: el desglose **Por método** muestra todos los métodos y el detalle/reimpresión se hace en **Sesiones POS**. | Lea la fila del método en **Por método**; para el detalle, abra la sesión en **Sesiones POS** (cap. 13 §10). |
| No se puede cerrar la sesión: «La sesión ya está cerrada» | Cierre doble o la sesión la cerró otro usuario. | Refresque; el arqueo ya quedó fijado y no se modifica. |
| «No se pueden registrar movimientos en una sesión cerrada» / «No se puede anular un movimiento de una sesión cerrada…» | La sesión ya se cerró: el arqueo está congelado. | Abra una nueva sesión; los movimientos de una sesión cerrada no se registran ni se anulan. |
| «La cuenta de contrapartida es obligatoria cuando la contabilidad está activa» / «No se pudo recuperar la cuenta de CASH…» | Contabilidad activa y falta la cuenta de contrapartida o el mapeo contable de Caja (`INCOMING_PAYMENT / CASH`). | Elija una cuenta de contrapartida válida; si falta el mapeo, configure la fila `INCOMING_PAYMENT / CASH` en Configuración → Mapeos contables. |
| Aviso en el modal **«Falta el mapeo de Caja (INCOMING_PAYMENT / CASH) en Configuración → Mapeos contables; el movimiento no se podrá registrar.»** / no se ve la **Cuenta de Caja** | Contabilidad activa y el mapeo `INCOMING_PAYMENT / CASH` falta, está **inactivo** o su cuenta no sirve; el backend publica `cashAccount: null`. | Configure o reactive **`INCOMING_PAYMENT / CASH`** en **Configuración → Mapeos contables** (cuenta activa, de detalle, que acepte asientos automáticos); el aviso no bloquea el envío, pero el backend rechazará el movimiento. |
| «Se requiere autorización de supervisor…» al registrar Retiro/Entrega o anular un movimiento | La operación exige un usuario con `pos:supervisor`. | Llame al supervisor para que autorice con sus credenciales (cap. 13 §4). |
| 403 «No tienes permiso para supervisor en pos» / no aparece la pestaña **Reporte de caja** | El usuario no tiene `pos:supervisor`. | Use un usuario con rol `POS_SUPERVISOR` o un administrador. |
| El reembolso no descuenta del abono correcto | Se eligió otro cobro/abono. | Repita **Devolver abono** desde la fila correcta. |
| «Abrí una caja para devolver efectivo desde el POS; si no, devolvé por transferencia.» | Se eligió **Caja (efectivo)** en **Devolver abono** del POS sin caja abierta. | Abra caja en el POS (cap. 13 §3) o reembolse por **Transferencia (banco)**. |
| «No se puede imputar un reembolso a una sesión cerrada» / «El reembolso por transferencia no afecta la caja de la sesión POS» | Se intentó imputar un reembolso a una sesión POS cerrada, o una transferencia a la sesión POS (por API). | Reembolse con caja **abierta** si es efectivo, o por **Transferencia (banco)** sin imputar a la sesión. Desde **Pagos Recibidos** no hay movimiento de caja. |
| «Los reembolsos de abono no se anulan desde caja: el saldo a favor ya se devolvió al cliente.» | Se intentó anular un movimiento **Reembolso de abono** (`REFUND`). | No se anula: el importe sigue restando en el esperado. Si fue un error, avise al supervisor. |
| El reembolso en efectivo del POS no aparece en el arqueo | Se hizo por **Transferencia** (no crea movimiento), sin caja abierta o desde **Pagos Recibidos** (sin sesión POS). | En efectivo con caja abierta debe figurar como **Reembolso de abono** en el detalle/X/Z de la sesión; si falta, avise al supervisor. |
| No deja acreditar: «La factura … está dentro del plazo de anulación (hasta …)… Corresponde ANULARLA» | La factura todavía está dentro del plazo legal de anulación: la corrección es anularla, no acreditarla. | Use **Anular** en la factura (con supervisor) desde el POS o desde Ventas → Facturas (cap. 13 §7.3). |
| No deja acreditar: «La factura se emitió hace … días y el plazo para acreditarla es de … días (parámetro «días para la nota de crédito»)» | Pasó el tope configurable `creditNoteMaxDays` (180 días por defecto; `0` = sin límite). | La NC contra esa factura ya no procede; el ajuste se registra de otra forma (consulte al contador) o revise el parámetro si la política de la empresa cambió. |
| El cliente queda con **saldo a favor** después de una NC parcial | La factura estaba cobrada y la NC **superó la deuda pendiente**; lo que excedió se convirtió en abono. | Reembólselo con **Devolver abono** (cap. 13 §5.5) o aplíquelo como **Abono del cliente** en la próxima venta; el abono es visible en **Pagos Recibidos**. |
| «La suma de pagos y crédito (Bs X) no coincide con el total de la venta (Bs Y).» (o en pantalla «Faltan Bs X por cobrar o asignar a crédito.» / «El pago excede el total.») | **Pagado + A crédito ≠ Total**: falta cobrar o asignar a crédito, o se excedió el total. | Ajuste los montos o pulse **Asignar restante a crédito**; el checkout no confirma hasta que **Pagado + A crédito = Total**. |
| «El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.» (en pantalla: «El crédito requiere un cliente identificado; no está disponible para el consumidor final.») | Se intentó vender a crédito al **consumidor final** o sin cliente. | Elija un **cliente identificado y activo** (no el genérico) o cobre la venta completa con otros medios; el consumidor final no accede a crédito. |
| «El cliente no está activo: no se puede vender a crédito.» / «El socio "…" está bloqueado para operaciones.» / «… venció el AAAA-MM-DD y ya no puede operar.» (en pantalla: «El cliente no está activo; el crédito no está disponible.» / «El cliente está bloqueado; el crédito no está disponible.») | El cliente del crédito está **inactivo**, **bloqueado** o fuera de vigencia. | Elija un cliente activo o cobre con otros medios; regularice la ficha del socio en **Datos Maestros → Partners** (cap. 04). |
| «El pago QR requiere una referencia para conciliar.» | Faltó la **Referencia** del pago QR (N° de operación) o quedó en blanco / solo espacios. | Escriba la referencia en **Referencia \*** y reintente; el POS no envía el pago QR sin ella. |
| «El pago QR está deshabilitado en la configuración del POS.» (o el botón **QR** no aparece) | El ajuste **Permitir pago QR** (`posQrEnabled`) está desactivado en **Ajustes → POS**. | Actívelo en **Administración → Configuración → Parametrización**, sección **POS — Pago QR** (requiere `settings:edit`), o cobre con otro medio. |
| «El motivo de la excepción de crédito es obligatorio» / «La excepción de crédito requiere autorización de supervisor con motivo (pos:supervisor + credit:override).» / «El supervisor no tiene permiso para autorizar excepciones de crédito (credit:override).» | Con política `block` y exceso de cupo, falta el **motivo** o las credenciales de un supervisor con **`pos:supervisor` + `credit:override`**; o el vendedor intentó autoautorizar sin ser supervisor. | Complete **Motivo de la excepción** y pida a un supervisor con **`pos:supervisor` + `credit:override`** (o un administrador `*:*`) que autorice con **Autorizar excepción (supervisor)**; vea cap. 13 §5.6 y cap. 05. |
| «El cliente supera su límite de crédito: no se puede crear …» (con límite, consumo, disponible y exceso) | La política del tenant es **`block`** y el crédito excede el **cupo disponible** del cliente. | Cobre una parte mayor, reduzca el crédito, registre el cobro que libera cupo o pida la **autorización de excepción** (motivo + supervisor con `pos:supervisor` + `credit:override`). |
| «El descuento manual de la línea <n> (<pct>%) supera el tope del cajero (<cap>%): requiere autorización de supervisor (pos:supervisor + discounts:authorize).» | El descuento manual superó el tope y no lo autorizó un **supervisor** con `pos:supervisor` + `discounts:authorize` (un vendedor con solo `discounts:authorize` tampoco autoriza). | Pida credenciales de un supervisor con `pos:supervisor` + `discounts:authorize` (o admin `*:*`) o baje el descuento al tope. |
| «La línea <n> pide un precio manual y su usuario no es supervisor (pos:supervisor + sales:price-override); requiere autorización de supervisor.» | Un vendedor sin **`pos:supervisor` + `sales:price-override`** intentó fijar el precio (por API o sin credenciales de supervisor). | Pida credenciales de un supervisor con `pos:supervisor` + `sales:price-override` (o admin `*:*`); el cajero no fija precios por UI ni por API. |
| «No se pudo recuperar la cuenta de BANK del documento INCOMING_PAYMENT…» al cobrar por **QR** | Falta el mapeo contable de **Banco** (`INCOMING_PAYMENT / BANK`), que el QR comparte con la transferencia. | Configure la fila `INCOMING_PAYMENT / BANK` en **Configuración → Mapeos contables**; la venta no se registra si el asiento falla. |
| La factura del POS queda **Abierta** con **saldo pendiente** y no se cobra desde el POS | El checkout cobró una parte y el resto quedó **a crédito (fiado)**: el crédito **no es un cobro** y no se cobra en el POS en este incremento. | Cobre el saldo en **Tesorería → Pagos Recibidos** (cap. 10 §2): **+ Nuevo Pago**, aplíquelo a la factura; o corríjalo con anulación/NC (cap. 13 §7). La factura y el aging lo muestran en **CxC**. |
| Se cree que el **QR** ya acreditó en el banco | El POS **registra** el pago con su referencia; **no hay integración bancaria ni confirmación automática**. | Concilie manualmente con el **extracto bancario** (cap. 10 §4); el reporte de caja lo muestra en **Por método → QR**. |
| «Abre la caja para aparcar una venta.» | No hay caja abierta en la terminal al pulsar **Aparcar venta**. | Abra caja en la terminal (cap. 13 §3); retomar y descartar no exigen caja abierta en el backend. |
| El arqueo o el reporte de caja no incluyen una venta en espera | Es el comportamiento esperado: mientras está en espera **no es una venta** (no hay factura, cobro ni movimiento de caja). | Complete la venta retomada (o cierre y reabra caja y retómela si no venció); recién al completarla se registra en caja, ventas y reporte (cap. 13 §5.10). |
| «La venta en espera ya fue retomada.» / «La venta en espera fue descartada.» / «La venta en espera expiró.» | La venta en espera cambió de estado o venció por TTL. | Refresque la lista; la venta ya no está disponible. Si expiró, vuelva a armar el carrito. |
| «No se puede retomar la venta en espera porque estos artículos ya no están disponibles para la venta: <códigos>.» (409) / «No se pudo cargar: <código>» | Al retomar, uno o más artículos ya no están disponibles. Con el 409 la venta en espera **sigue ACTIVE** (todo-o-nada), el POS no reemplaza su carrito (conserva el que tenía) y refresca la lista; si el carrito se cargó y una línea no se pudo resolver, la omite con «No se pudo cargar». | No hay retomar parcial: venda el resto con una venta nueva y descarte la venta en espera original, o descártela y rearme el carrito antes de cobrar. |
| Se guardó un pedido o una cotización desde el POS y el **arqueo** o el **Reporte de caja** no lo incluyen | Es el comportamiento esperado: el pedido y la cotización **no son ventas** ni cobros; no crean movimiento de caja, ni ingreso, ni asiento. Solo la **conversión a venta** (cobro en el POS) impacta caja y reporte. | Complete la venta convirtiendo el pedido o la cotización en el POS; recién entonces se registra en la sesión en que se cobra (cap. 13 §5.11). |
| No se puede cobrar un **anticipo** ni parte del pedido/cotización desde el POS | Límite declarado de 2.2: el pedido y la cotización no registran pagos ni consumen abono; el cobro (total o parcial, con crédito o abono) es al **convertir a venta** en el POS. | Convierta el pedido o la cotización a venta y cobre en el checkout con los medios de siempre; el crédito deja saldo en CxC como cualquier venta. |
| «Solo un supervisor puede ver las ventas en espera de otros cajeros.» (403) / «La venta en espera pertenece a otro cajero: solo un supervisor puede operarla.» (403) | Se activó «Ver de otros cajeros» sin `pos:supervisor`, o se intentó operar la venta en espera de otro cajero sin ser supervisor. | Use un usuario `POS_SUPERVISOR` o un administrador `*:*`; el cajero ve, retoma y descarta solo las suyas de la terminal actual. |
| Cerré caja y no encuentro las ventas en espera de otro turno | La venta en espera pertenece a su **terminal y al cajero** que la aparcó; solo la ve, retoma o descarta ese cajero o un **supervisor** de la misma terminal. | Consulte con el cajero que la aparcó o con un `POS_SUPERVISOR`; no se ve desde otra terminal. |
| La **propina en efectivo** no está en el esperado o el arqueo no cuadra por la propina | El **efectivo esperado** sí incluye la propina en efectivo (`cashTips`); la de **tarjeta**, **transferencia** o **QR** no entra al cajón. La propina de una factura **anulada** deja de contar. | Revise la **forma de pago de la propina** y que la factura esté **activa**; el **PDF del Corte X/Z** muestra **Propinas:** y **Propinas en efectivo:**, y la API del detalle publica `tipsTotal`/`cashTips`; en pantalla el esperado y el **Monto** del desglose ya la incluyen (§5.5). |
| La propina no aparece en **Ventas totales** o en `salesTotal` | Es el comportamiento esperado: **Ventas totales** es Σ `total` **sin** propina; la propina se publica aparte (`tipsTotal`/`cashTips` en la API del arqueo; `totals.tips`/`byCashier.tips` en la del reporte) y en **Por método** (CSV/PDF/API). | Mire **Propinas** en el **PDF del Corte X/Z** o en el **CSV/PDF/API** del reporte; en pantalla, el **Efectivo** y el **Monto** por método ya la incluyen (§5.5). |
| La **NC** no revirtió la propina; o al anular una factura con propina el esperado bajó | Es el comportamiento esperado: la **NC no revierte la propina** (solo la anulación); la **anulación** revierte el asiento completo y saca la factura del arqueo, incluida la propina en efectivo. | Si corresponde devolver la propina, **anule** la factura (dentro del plazo, con supervisor). Al anular, verifique que la propina ya no figure en **Propinas** del PDF/CSV/API (§5.5). |
| No se puede registrar la propina en una venta a **crédito**, **reserva** o **venta menor** | Está **prohibida** en los tres casos: el checkout deshabilita el bloque con el motivo y el backend responde 400 («La propina no se admite en ventas a crédito.» / «…en facturas de reserva.» / «…en ventas menores.»). | Quite la propina o la restricción; complete la venta sin propina (cap. 13 §5.12). |
| Al cobrar una propina con **tarjeta**, **transferencia** o **QR** el asiento falla | Falta el mapeo de **Banco** (`INCOMING_PAYMENT / BANK`), que usan la tarjeta, la transferencia y el QR (la propina en efectivo usa `INCOMING_PAYMENT / CASH`). La propina se debita a la cuenta de cobro de su forma de pago. | Configure la fila del mapeo que falte en **Configuración → Mapeos contables**; el detalle está en [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §18. |
| El POS muestra **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** | El agente local no está, no responde o la impresora falló; el POS abrió el **PDF equivalente**. La venta no se bloqueó | Imprima el PDF; revise el agente (`/health`, `/printers`), la URL/puerto de la terminal y el origen CORS; detalle en [cap. 13 §5.13](13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2) y en la [guía del agente](../guides/guia-agente-impresion-pos.md) |
| **«No se pudo abrir el cajón: <motivo>»** | El agente o la impresora del cajón fallaron, o el cajón no está conectado; la venta quedó **exitosa** | La apertura ordenada pudo quedar auditada (`POS_DRAWER_OPEN`); revise la impresora del cajón (`drawerPrinterName`), el agente y el hardware; use **«Abrir cajón»** o el cajón manual si aplica |
| No aparece **«Abrir cajón»** en el POS / **400** `La terminal no tiene cajón configurado.` | La terminal no tiene **La terminal tiene cajón** (`drawerEnabled`) | Habilite el cajón en **Terminales POS → Impresión y cajón**; el botón y la apertura automática dependen de esa configuración |
| **«Abrir cajón»** deshabilitado con «Abre la caja para abrir el cajón» / **409** `Abre la caja para abrir el cajón.` | No hay sesión **OPEN** del usuario en la terminal | Abra caja (§5.1); el cajón (automático y manual) exige sesión abierta |
| **400** `La terminal no abre el cajón automáticamente en cada cobro.` | Se pidió apertura automática (`source: 'sale'`) en una terminal con `drawerOnEverySale = false` | Active **Abrir el cajón en cada cobro** en la terminal o use **«Abrir cajón»** manual |
| **404** `La factura no es una factura del POS de esta terminal.` al abrir el cajón o imprimir el ticket | La factura no es del POS de esa terminal, o no pertenece a la sesión abierta | Use la factura de la venta de esa terminal/sesión; no reutilice una factura ajena |
| **409** `El cierre Z requiere una sesión cerrada.` al imprimir el Cierre Z | Se pidió `cierre-z` para una sesión aún abierta | Cierre la caja (§5.1) y recién entonces imprima el Z |
| **409** `El Corte X requiere una sesión abierta.` al imprimir el Corte X | Se pidió `corte-x` para una sesión cerrada (ajuste de 2.4: el Corte X solo aplica a la caja abierta; de una cerrada se imprime el Cierre Z) | Abra caja y saque el Corte X; para una sesión cerrada use **Imprimir/Reimprimir cierre (Z)** |
| **400** `La factura (invoiceId) es obligatoria para imprimir un ticket.` / `La sesión (sessionId) es obligatoria para imprimir el Corte X.` / `La sesión (sessionId) es obligatoria para imprimir el Cierre Z.` | Faltó el identificador que exige el trabajo de impresión | Use el flujo del POS (manda el `invoiceId`/`sessionId`); si prueba por API, envíelo |
| **404** `La sesión no es una sesión del POS de esta terminal.` al imprimir Corte X/Z | La sesión no existe en esa terminal (o es de otra terminal/empresa) | Imprima desde la terminal/sesión correcta (el POS trabaja con la terminal activa) |
| No se puede imprimir el ticket/X/Z por **agente** y sale por **PDF** | La terminal está en **`BROWSER`**, el formato es **carta/media carta**, o el agente falló (fallback) | Es el comportamiento esperado: carta/media carta siempre van por PDF; para rollo ESC/POS, configure **Agente local (ESC/POS)** y verifique el agente |
| El cajón no se abre con una **Zebra ZPL** | La Zebra ZPL no interpreta el pulso ESC/POS del cajón | Use una impresora compatible ESC/POS o la opción del driver; no hay ZPL en 2.4 |
| La **auditoría** no muestra todas las aperturas de cajón | Se consulta `POS_DRAWER_OPEN` en **Administración → Acceso → Logs de auditoría** (requiere `audit-logs`); se registra la apertura **ordenada** por el backend, no el éxito físico del pulso | Busque el evento `POS_DRAWER_OPEN` con `source` `sale`/`manual` y el motivo; si el agente falló después, la intención consta y el POS mostró el aviso |
| El **efectivo esperado** no baja por un **canje de puntos** o un **cupón** | Es el comportamiento esperado: el cupón y el canje son **descuentos comerciales**, no cobros; la factura entra en la caja por su **total ya descontado** y los puntos/cupones no se registran como movimiento de caja | No registre la lealtad como movimiento de caja; revise el **Reporte de lealtad** (`Lealtad y promociones → Resumen`) para puntos, cupones y regalos (§5.7) |
| El **Reporte de caja** no muestra puntos, cupones ni regalos | Es el comportamiento esperado: el reporte de caja **no cambia** por la lealtad y no tiene campos nuevos; la lealtad tiene su **reporte propio** (`GET /pos/loyalty/report`, `pos:view`) | Use **Lealtad y promociones → Resumen** para la lealtad y el **Reporte de caja** para la caja; no son el mismo reporte (§5.7, [cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2)) |
| Un **regalo** no aparece como cobro ni en **Por método** | Es el comportamiento esperado: el regalo es una **línea a precio 0** que mueve stock/kardex al costo y su costo va a COGS/gasto; no es un cobro ni un movimiento de caja | No lo registre como pago; verifique el stock/kardex y el asiento (`ACCOUNTING_ENTRIES_GUIDE.md` §20) |
| La **lealtad no revirtió** al anular o acreditar, o el saldo de puntos no cambia | La reversión corre en el **motor**: la **anulación** y la **NC total** revierten todo (puntos ganados, canje restaurado, cupón liberado); la **NC parcial** revierte/restaura de forma proporcional y no libera el cupón hasta `ratio = 1`; el saldo puede quedar negativo si el cliente ya gastó los puntos | Revise la factura/NC y el `AuditLog` **`POS_LOYALTY_REVERSAL`**; la lealtad no mueve la caja por sí misma (§5.7) |
| El **canje de puntos** o el **cupón** no se pueden usar en una venta a **crédito**, **reserva** o **venta menor**, o el regalo manual pide supervisor | Son reglas del programa: la lealtad no está disponible en ventas menores ni en facturas de reserva; el canje en crédito depende de `allowRedeemOnCredit` (default `false`); el regalo manual pide supervisor si `manualGiftRequiresSupervisor` está activo | Ajuste la venta o la configuración en **Lealtad y promociones**; los literales están en [cap. 13 §5.14](13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2) y en la [guía de lealtad](../guides/guia-lealtad-cupones-pos.md) §14 |
| El **efectivo esperado** no sube cuando creé un reparto **contra entrega** | Es el comportamiento esperado: en **COD** no hay cobro al crear; el cobro se registra **al entregar** en la sesión abierta (§5.8) | Entregue el reparto en **«Entregar reparto»** con caja abierta; recién entonces la factura y su cobro entran al arqueo. En **prepago** el cobro entra al crear |
| El **efectivo esperado** no incluye el reparto **entregado** | La entrega se hizo en otra sesión/terminal, o sin caja abierta no se pudo entregar (`Abre la caja para registrar la entrega.`), o el cobro se registró por otro medio (tarjeta/transferencia/QR) | Revise la sesión en que se entregó (el reparto guarda la sesión de creación; el cobro COD va a la sesión abierta al entregar) y el medio del cobro; reabra/verifique la sesión de la entrega (§5.8) |
| La **propina al repartidor** no aparece en el arqueo, en el total de la factura ni en **Ventas totales** | Es el comportamiento esperado: es **informativa**; no integra total, pagos, factura, asiento ni arqueo (se asume efectivo para el repartidor) | Mírela en el reparto (`courierTipAmount`), en el **Comprobante de entrega** (si `> 0`) y en el **reporte de delivery** (`courierTips`); no la registre como cobro ni movimiento de caja (§5.8) |
| El **reporte de delivery** no coincide con el Reporte de caja o no incluye un reparto **cancelado** en sus totales | Son reportes distintos: el de delivery es **por reparto**; `salesTotal`/`deliveryFees`/`courierTips` suman solo los **Entregados** y `byCourier`/`byZone` excluyen los **Cancelados**. El de caja es por sesión y de `pos:supervisor` | Use **Delivery → Resumen** (`GET /pos/delivery/report`) para el reparto y el **Reporte de caja** para la caja; no hay `corte X/Z` de delivery (§5.8) |
| **409** `Abre la caja para registrar el delivery.` / `Abre la caja para registrar la entrega.` | No hay sesión `OPEN` del usuario en la terminal al crear el reparto o al entregar | Abra caja (§5.1); crear, despachar, entregar, no entregado y cancelar exigen caja abierta; listar, ver, reportar y comprobante no (§5.8) |
| **400** `Los pagos deben sumar el total de la venta (Bs <total>).` en un reparto **COD** al entregar | El total se recalculó al entregar (cambió un precio o promoción) y los pagos quedaron con el total anterior, o los pagos no suman el total | Ajuste los pagos al **total recalculado** que muestra el modal **«Entregar reparto»**; el arqueo y la factura toman ese total (§5.8) |
| El reparto **prepago** se canceló o quedó **No entregado** y la factura salió del arqueo, pero el efectivo devuelto no está en la sesión abierta | La anulación revierte los cobros y saca la venta `CANCELLED` del arqueo; si la sesión de creación ya estaba cerrada, la anulación **no reabre** el arqueo cerrado y el efectivo devuelto se maneja como en cualquier anulación | Verifique la factura `CANCELLED` y el arqueo de la sesión de creación; si la sesión estaba cerrada, registre/explique la devolución según el procedimiento de anulación (cap. 13 §7.3) y avise al supervisor (§5.8) |
| **403/401** al marcar **No entregado** o **Cancelar** un reparto **prepago** | Falta la **Autorización de supervisor** o el supervisor no tiene `pos:supervisor` + `sale-invoices:cancel`; si la anulación falla, el reparto **no** cambia de estado | Llame a un supervisor con `pos:supervisor` + `sale-invoices:cancel` (o admin `*:*`) y reintente; lea el mensaje del motor de anulación (§5.8) |
| No aparece el **Reporte de caja** para el cajero o no se ve el **reporte de delivery** | El Reporte de caja sigue siendo de `pos:supervisor`; el **reporte de delivery** usa `pos:view` (`GET /pos/delivery/report`) y **no** es el Reporte de caja ni un permiso nuevo | Use un `POS_SUPERVISOR`/admin para el Reporte de caja y el **Resumen** de **Delivery** con `pos:view` para el reparto (§5.8) |
| La venta en divisa no se puede cobrar: **400** `No existe el tipo de cambio del día entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` (o el literal de `LATEST`: `No hay tipo de cambio registrado entre BOB y USD…`) | No hay tasa para `USD → BOB` según la política del POS (`TODAY` exige hoy; `LATEST` la última `≤` hoy) | Cargue la tasa en **Tesorería → Tipos de cambio** (o pida al responsable de tasas, `exchange-rates:create`); mientras tanto cobre en **moneda local** (§5.9) |
| El POS avisa `Tasa del día pendiente para USD: solo se cobra en moneda local.` | Falta la tasa del día de una moneda habilitada; no es un permiso ni un error del POS | Cargue la tasa del día o cobre en Bs; la moneda local sigue operando (§5.9) |
| **400** `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` | `maxForeignCashBase` (en Bs equivalentes) y el efectivo recibido valorado en Bs lo supera | Reduzca el efectivo en divisa, complete con otro medio o revise el tope en **Monedas y tasas → Configuración** (§5.9) |
| **400** `La configuración no permite pagos mixtos en distintas monedas.` | `allowMixedPayments = false` y la venta mezcla monedas | Use una sola moneda en los pagos o pida habilitar **Pagos mixtos** (§5.9) |
| **400** `El crédito y el abono solo se aceptan en la moneda local.` | Se intentó vender a crédito o aplicar abono con una divisa | Cobre el crédito/abono en **Bs**; la venta a crédito sigue en moneda local (§5.9) |
| **400** `La moneda USD no está habilitada para cobrar en el POS.` / `La moneda XXX no existe o no está activa.` | La moneda no está en el subconjunto de la configuración, no existe o está inactiva | Habilite la moneda en **Monedas y tasas → Configuración** o use una moneda activa (§5.9) |
| El **efectivo esperado local** bajó por una venta en divisa | Es el comportamiento esperado con vuelto en Bs (`LOCAL`): entró la divisa y salió el vuelto en Bs | Revise el vuelto y el conteo de Bs; con vuelto en la divisa (`PAYMENT`) el esperado local no baja (§5.9) |
| El **efectivo esperado en USD** no coincide con lo recibido | Con `PAYMENT` se descontó el vuelto en USD (queda lo aplicado); con `LOCAL` queda todo lo recibido en USD | Revise `changeCurrency`/`changeAmount` de cada pago y el desglose por moneda (§5.9) |
| La **diferencia total en Bs** no coincide con la suma de las diferencias | Se valoriza a la tasa del día (informativa): `diferencia local + Σ diferencia divisa × tasa`; la tasa de cada pago puede ser distinta de la de cierre | Revise la tasa de valorización del cierre; la diferencia local y la de cada divisa son las que comparan contra el conteo (§5.9) |
| El cierre pide contado de una divisa con actividad o **400** `La moneda USD está repetida en el cierre.` / `La moneda local (BOB) no se informa en los saldos por moneda.` | La divisa tiene fondo o actividad; o se repitió una moneda / se incluyó la local en la lista | Escriba el contado por divisa (0 si no hay); no incluya la local en `foreignClosingBalances`; una fila por moneda (§5.9) |
| Una **anulación** o **NC** de una venta en divisa deja el esperado en USD distinto de cero | Es el comportamiento esperado: la divisa **permanece** en caja y el reembolso es en **local** (fila `isRefund` en la anulación total; movimiento `REFUND` local en el reembolso del abono de la NC) | Verifique la fila `isRefund`/el movimiento `REFUND` y el esperado de la divisa; el valor total neto debe volver al de la apertura (§5.9) |
| La **diferencia de caja** no aparece en la contabilidad | No hay asiento automático por diferencia de caja (tampoco en Bs); el cierre solo publica `difference` local, la diferencia por divisa y `totalDifferenceBase` | Si la empresa quiere contabilizarla, registre un **asiento manual**; el control del turno es el arqueo por moneda y su PDF (§5.9) |
| El **Reporte de caja** no muestra las divisas | El bloque **«POR MONEDA»** (CSV/PDF) y `byCurrency` aparecen **solo si hay divisas** en el rango; sin divisa el reporte es idéntico a 2.6 | Verifique que la sesión tenga pagos/movimientos/fondos en divisa; revise `byCurrency` o el PDF (§5.9) |
| Una **sesión anterior a 2.7** no cuadra con la nueva fórmula | Es el **fallback** declarado: ventas viejas por `IncomingPaymentLine` `CASH` de facturas activas; nuevas por `PosPayment`; una sesión que mezcla suma ambas sin doble conteo | Revise el conteo y los movimientos; no cambie la fórmula ni registre un movimiento de ajuste sin explicación (§5.9) |
| El **arqueo no incluye la propina real** o el esperado no sube por ella | Es el comportamiento esperado: la propina real (`courierTipReal = true`) la cobra el **repartidor en efectivo al entregar**; no integra `payments`, total, factura, asiento ni arqueo | Revise el estado en el reparto (`PENDING`/`PAID`/`VOID`) y el reporte (`courierTipsPaid`/`courierTipsPending`); no la registre como cobro ni movimiento de caja (§5.12) |
| El **esperado de caja** no cambia al crear un reparto COD con `reserveStockOnCod = true` | Es el comportamiento esperado: la reserva de stock es un compromiso de **disponible** (`stockAvailable`), no un cobro ni un movimiento de caja | El cobro del COD entra al arqueo **al entregar**; la reserva se consume al facturar o se libera al anular/no entregar (§5.12) |
| La **comisión de la app** no está en el arqueo ni en el Reporte de caja | Es **informativa** por diseño: no integra total, pagos, factura, asiento ni arqueo; `salesTotal` no la incluye | Consúltela en el **reporte de delivery** (`byChannel`, `commissionAmount`) y en el comprobante (§5.12) |
| El **envío** de un reparto con tarifa por distancia no coincide con la tarifa de la zona | Con `distanceFeeEnabled = true`, `deliveryFee` = tarifa de la zona **+ `distanceSurcharge`** (`max(0, km − distanceBaseKm) × distanceFeePerKm`; envío gratis ⇒ 0); el re-precio del COD usa la distancia guardada | Revise **Distancia (km)**, `distanceBaseKm`/`distanceFeePerKm` y el recargo en el detalle/comprobante; si el total cambió al entregar, ajuste los pagos (§5.12) |
| La factura se emitió en **USD** y la CxC no aparece en la revaluación | La revaluación toma solo líneas de asientos en la **moneda del sistema** (USD); la CxC de una factura en Bs no entra. Verifique la **fecha de revaluación**, la **tasa** de esa fecha y las cuentas revaluables (`fiscal-years:edit`) | Revise la pantalla **Revaluación por Diferencia de Cambio** y la cuenta de CxC de la factura USD; la CxC en Bs no se revalúa (§5.11) |
| **400** `No existe tipo de cambio registrado de USD a BOB para la fecha <día>. Registre la tasa en Configuración > Tipos de Cambio o elija una fecha con tasa vigente.` al revaluar | No hay tasa del par `USD → BOB` con fecha ≤ la fecha de revaluación | Cargue la tasa del día en **Tesorería → Tipos de cambio** o elija otra fecha de revaluación (§5.11) |
| La revaluación previsualiza pero no deja **Confirmar y generar asiento**; avisa «Cuentas de diferencia de cambio sin configurar» | Faltan los mapeos `EXCHANGE_GAIN` y/o `EXCHANGE_LOSS` en **Configuración → Mapeos contables** | Configure los dos mapeos del signo en **Mapeos Contables** (el respaldo `EXCHANGE_DIFFERENCE` no distingue ganancia de pérdida) (§5.11, §3.3) |
| Al cerrar caja con una factura **USD a crédito**, el esperado en USD no la incluye | Es el comportamiento esperado: el saldo USD es **CxC ME**, no efectivo del cajón; el esperado en USD solo suma recibido − vuelto − reembolsos + movimientos en USD | Cobre el saldo en Tesorería (Pagos Recibidos) y revalúe la CxC al cierre; no es un faltante de caja (§5.11) |
| Una **anulación/NC** de una factura en **USD** deja el esperado en USD distinto de lo esperado | En 2.7-b el reembolso y la NC son en **USD**: la anulación total crea `isRefund` en USD por el importe aplicado y el abono se reembolsa con `REFUND` en USD (baja el esperado de la divisa) | Verifique la fila `isRefund`/movimiento `REFUND` en USD y el desglose por moneda; no hay reembolso en Bs de una factura en divisa (§5.11) |
| La **tasa del cobro** de una factura USD difiere de la de la factura | La factura conserva su tasa congelada; el cobro guarda la tasa del día; la diferencia va a **diferencia de cambio** (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`), como en cualquier CxC en moneda extranjera | Revise el asiento del cobro y la revaluación del saldo; es el comportamiento esperado (§5.11) |
| Un pago en **Bs** de una factura USD es rechazado | En una factura en divisa **todos** los pagos son en la divisa de la factura: `Los pagos de una factura en moneda extranjera deben ser en su moneda.` | Cobre en USD (efectivo, tarjeta, transferencia, QR o crédito si está habilitado); no hay vuelto ni reembolso en Bs en una factura en divisa (§5.11) |
| **`Hay N ventas de contingencia pendientes de sincronizar en esta terminal; sincronízalas antes de cerrar la caja.`** al pulsar **Cerrar caja** | La terminal tiene **cola local de contingencia pendiente en este navegador**; el POS bloquea el cierre y no abre el modal | Sincronice en `/pos-contingency` o `/pos-offline` y resuelva los conflictos; el cierre se habilita con la cola vacía (§5.10) |
| El **esperado** no incluye una venta de contingencia recién cobrada sin red | La venta offline está en la **cola local** y el **esperado del servidor solo sube al sincronizar** | Sincronice; verifique que la venta quedó `SYNCED` con su factura; luego cuente y cierre (§5.10) |
| El cajón tiene **más efectivo** que el esperado tras una contingencia | Hay ventas offline en efectivo sin sincronizar (o una venta reasignada a otra caja) | Sincronice las pendientes; si la sesión original se cerró, reasigne a la caja abierta con supervisor y concilie el efectivo en la **sesión destino** (§5.10) |
| Una venta de contingencia quedó en conflicto **`SESSION_CLOSED`** | La sesión abierta cacheada se cerró antes del sync (desde otra pantalla/terminal) o la sesión no es de la terminal | **Reasignar a caja abierta (supervisor)** si hay sesión `OPEN` (la factura y el cobro van a la sesión destino; la cerrada no se reabre), o **descartar** con supervisor (§5.10, cap. 13 §5.17) |
| El **descarte** de una venta de contingencia no cambia el arqueo ni genera asiento | Es el comportamiento esperado: una venta `DISCARDED` no tiene factura, ni cobro, ni stock, ni asiento; solo `PosOfflineSale` `DISCARDED` + `POS_OFFLINE_DISCARD` | Si el cajero recibió efectivo y lo devolvió al cliente, el cajón queda como estaba; no registre un movimiento por el descarte (§5.10) |
| La venta de contingencia **reasignada** no aparece en el arqueo de la sesión donde se vendió | La sesión original estaba cerrada; la factura y el cobro se registran en la **sesión abierta destino** | Revise el arqueo/Z de la **sesión destino** y anote la reasignación; la sesión cerrada no se reabre ni cambia (§5.10) |
| La **diferencia de caja** o el **descarte** de contingencia no aparecen en la contabilidad | No hay asiento automático por diferencia de caja ni asiento por descarte; el asiento (y el cobro) nacen al **sincronizar** la factura | Si la empresa contabiliza la diferencia, use un asiento manual; el descarte solo deja `POS_OFFLINE_DISCARD` (§5.10, `ACCOUNTING_ENTRIES_GUIDE.md` §23) |
| El **Reporte de caja** no muestra una venta de contingencia | Una venta en la cola local o descartada **no** es venta ni cobro; la sincronizada entra como venta POS normal en la **sesión destino** | Sincronice la venta; el detalle de las ventas de contingencia está en `/pos-offline` → **Ventas de contingencia** (`PosOfflineSale`), no en el Reporte de caja (§5.10) |
| La **anulación / NC** de una venta de contingencia no se puede hacer sin red | Es el comportamiento esperado: anulación y NC son **solo online** y sobre la **factura ya sincronizada**; una venta en cola se sincroniza o se descarta | Sincronice primero; luego anule o acredite con los flujos y permisos de siempre (supervisor, plazo/NC) (§5.10) |
| La **auditoría** de contingencia no aparece | Se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría**: `POS_OFFLINE_CONFIG` (configuración), `POS_OFFLINE_SYNC` (ventas sincronizadas) y `POS_OFFLINE_DISCARD` (descartes) | Busque el evento por su tipo; asigne `audit-logs` si el usuario no lo tiene (§5.10, cap. 05) |

---

## 7. Checklist de cierre de tesorería

1. Todos los cobros y pagos del período **posteados** (sin borradores).
2. Anticipos **aplicados** o reembolsados; sin saldos a favor sin explicación.
3. **Aplicaciones** revisadas: sin conciliaciones duplicadas ni facturas mal aplicadas.
4. **Extractos bancarios** cargados y **reconciliaciones** con diferencia **0**.
5. **Sesiones de caja** cerradas con su arqueo: **esperado** (con movimientos), **contado**,
   **diferencia**, **desglose por método** y **movimientos de caja** revisados; Z impreso o
   reimpreso con su sello y archivado (cap. 13). Si la empresa lo usa, revise el **Reporte de
    caja** del período (por cajero, método y producto) con los filtros de **Sucursal**, **Estado
    de sesión** y **Producto**; exporte CSV/PDF con los filtros vigentes (cap. 13 §10). Verifique
    también que el mapeo **`INCOMING_PAYMENT / CASH`** (cuenta de **Caja** del POS) esté activo y
    que, con contabilidad activa, el modal de movimiento muestre la **Cuenta de Caja**. Las
    **ventas en espera** del POS **no se suman** al arqueo, a las ventas ni al reporte, y cerrar
    caja **no las borra**: si el turno cierra con ventas en espera, quedan para el siguiente turno
    de la terminal (cap. 13 §5.10). Si hubo **propina**, verifique en el **PDF del Z** que
    **Propinas:** y **Propinas en efectivo:** cuadren con el esperado (la propina en efectivo
    suma; la de tarjeta/transferencia/QR no) y que **Ventas totales** no la incluya; el
    **CSV/PDF/API** del reporte de caja publica `totals.tips` y la propina en **Por método**
    (§5.5). En pantalla no hay fila/columna «Propinas» aparte: el **Efectivo**, el **Esperado** y
    el **Monto** por método ya la incluyen. Si la empresa usa **cobro en divisa**, verifique en el
    detalle/X/Z el **esperado por moneda**, el **contado por divisa**, la **diferencia por moneda**
    y su equivalente en Bs (`totalDifferenceBase`): el conteo de USD no se compensa con Bs y la
    valorización es informativa (tasa del día). Revise que las **anulaciones/NC** de ventas en
    divisa hayan dejado el reembolso en **local** y la divisa en caja (§5.9).
    Si la empresa usa **contingencia offline**, confirme que **la cola local de contingencia de
    este navegador quedó vacía**: las ventas **sincronizadas** ya están en el **esperado** de la
    sesión destino (efectivo al esperado; tarjeta/transferencia al desglose) y tienen su factura;
    las **descartadas** no suman (solo `POS_OFFLINE_DISCARD`); si hubo **reasignación** con
    supervisor, el esperado está en la **caja abierta destino** y la sesión cerrada original no se
    reabrió. No se cierra caja con pendientes en este navegador (el POS lo bloquea). El
    **comprobante de contingencia** `CONT-…` no es factura: la factura es la que emitió el sync.
    Revise `/pos-offline` → **Ventas de contingencia** y la auditoría `POS_OFFLINE_SYNC`/
    `POS_OFFLINE_DISCARD` (§5.10 y cap. 13 §5.17).
6. **Impresión y cajón:** verifique que el ticket y el Z salieron por el transporte configurado
   (agente ESC/POS o PDF/driver) y que, si hubo fallo, quedó el PDF equivalente y el aviso; el
   formato (rollo/carta/media carta) no cambia importes ni sello. Si la empresa usa cajón,
   revise la **auditoría de aperturas** `POS_DRAWER_OPEN` (automáticas `sale` y manuales
   `manual`, con su motivo y factura) en **Administración → Acceso → Logs de auditoría**; recuerde
   que se audita la apertura ordenada y que **abrir el cajón no cambia el arqueo** (cap. 13
   §5.13 y §5.6). Si la empresa usa **lealtad**, recuerde que **no es caja**: el canje y el cupón
   son descuentos, los regalos mueven stock a costo y **el arqueo y el Reporte de caja no
   cambian** por la lealtad; revise el **Reporte de lealtad** aparte (`Lealtad y promociones →
   Resumen`) y, si hubo anulación/NC, que la lealtad se haya revertido (§5.7). Si la empresa usa
   **delivery**, revise los repartos del turno en **Delivery → Repartos**: el **prepago** ya está
   en el arqueo de su **sesión de creación**; el **contra entrega** entra **al entregar** en la
   sesión abierta (un reparto **En camino** sin entregar no tiene su cobro en el arqueo) y el
   repartidor **rinde el efectivo** a caja; la **propina al repartidor** es informativa y queda
   **fuera del arqueo** y de la factura; si un reparto prepago se **canceló o no se entregó**, la
   factura `CANCELLED` sale del arqueo y los cobros se revirtieron; el **reporte de delivery**
   (totales, por repartidor y por zona) se revisa aparte del Reporte de caja y **no** hay
   `corte X/Z` de delivery (§5.8). Con el **delivery avanzado (2.6-b, §5.12)**: la **propina real**
   no entra al arqueo (la cobra el repartidor en efectivo al entregar) y las `PENDING` de repartos
   no entregados/cancelados quedan `VOID`; la **reserva de stock en COD** se consume al entregar
   (`CONSUMED`) o se libera al anular/no entregar (`RELEASED`), sin tocar la caja; la **comisión de
   la app** es informativa y no suma a `salesTotal`; la **tarifa por distancia** integra el envío
   facturado (recargo `distanceSurcharge`) y se cobra como el resto del reparto.
7. **Diferencia de cambio**: revaluación de fin de período ejecutada y revisada (si aplica). La
   **valorización de la caja en divisa** al arqueo es **informativa** y no entra en la revaluación
   de fin de período (no se contabiliza revaluación de caja); la **diferencia de caja** (local o
   por moneda) tampoco tiene asiento automático (§5.9). Con **facturas en moneda extranjera**
   (2.7-b), revise que las **CxC ME** (p. ej. saldos USD de facturas POS a crédito) estén incluidas
   en la **Revaluación por Diferencia de Cambio** (`fiscal-years:edit`) y que las **CxC en Bs**
   sigan sin tocarse; que el **cupo** de crédito se haya medido en Bs; y que la caja en USD cuadre
   por moneda sin incluir las facturas a crédito como efectivo (§5.11).
8. Saldos de bancos y caja contra el **Balance de comprobación** (cap. 11).

---

[← Anterior: 09 · Producción](09-produccion.md) · [Volver al índice del Tomo 2](indice-tomo-2.md) · [Siguiente: 11 · Contabilidad y reportes →](11-contabilidad-y-reportes.md)
