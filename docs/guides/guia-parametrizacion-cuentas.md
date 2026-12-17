# Guía de parametrización de cuentas contables

> **Para quién es esta guía.** Para quien **decide y carga las cuentas**: el implementador y el
> contador del cliente. Responde una sola pregunta, la que más asientos torcidos produce:
> **«¿esta cuenta se configura aquí o allá?»**
>
> **No es** la guía de asientos (esa es [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md),
> que dice **cómo** se arma el asiento de cada documento) ni la del orden de alta del tenant (esa es
> [`guia-implementacion-configuracion.md`](guia-implementacion-configuracion.md), que dice **en qué
> orden** se enciende cada cosa). Esta dice **qué cuenta va en cada campo y por qué**.

---

## 1. La regla que resuelve el 90 % de las dudas

Antes de cargar una cuenta, pregúntese **qué la haría cambiar**:

| Pregunta | Si la respuesta es «sí»… | Dónde se configura |
|---|---|---|
| ¿Cambiaría si cambio **el producto**? | la cuenta depende del bien | **Artículo** (o su grupo / su almacén) |
| ¿Cambiaría si cambio **el cliente o el proveedor**? | la cuenta depende del socio | **Ficha del socio** |
| ¿No cambia con **ninguno** de los dos? | es una cuenta del **documento** | **Mapeos contables** |

Ejemplos que no dejan duda:

- **Inventario**, **costo de ventas**, **ingreso por ventas**, **compras**, **contrapartida de un
  ajuste de inventario** → cambian con el producto ⇒ **artículo**.
- **Cuentas por cobrar / por pagar**, **anticipos** → cambian con el socio ⇒ **socio**.
- **Banco**, **caja**, **IVA débito**, **IVA crédito**, **redondeos**, **descuento global** ⇒
  **mapeos contables**.

---

## 2. Los tres orígenes, medidos en el motor

El motor decide el origen por el **rol contable** (`entryType`), no por la pantalla. Estas son las
tres tablas, tal como están declaradas en
`backend-erp/src/common/accounting-entry-types.ts`:

### 2.1 Cuentas de **artículo** (`ENTRY_TYPE_TO_ITEM_FIELD`)

| Rol | Campo del maestro | Dónde aparece en el asiento |
|---|---|---|
| `INVENTORY` | `inventoryAccountId` | Debe al entrar mercadería, haber al salir |
| `COGS` | `cogsAccountId` | Debe del costo en factura/entrega; haber al devolverse |
| `SALES_REVENUE` | `salesRevenueAccountId` | Haber del ingreso en la factura (¡también en la reserva!) |
| `PURCHASES` | `purchaseAccountId` | Debe de la compra |
| `PRICE_VARIANCE` | `priceVarianceAccountId` | Diferencia entre costo de compra y costo real |
| `SALES_RETURN` | `returnAccountId` | Debe de la devolución de venta |
| `PURCHASE_RETURN` | `returnAccountId` | Haber de la devolución de compra |
| `SALES_CREDIT` | `salesCreditAccountId` | Debe que revierte el ingreso en la NC |
| `PURCHASE_CREDIT` | `purchaseCreditAccountId` | Haber que revierte la compra en la NC |
| `GRIR` | `grirAccountId` | Haber de la recepción; debe de la factura que la cierra |
| **`INVENTORY_OFFSET`** | **`inventoryOffsetAccountId`** | Haber del **sobrante**: «Compensación de Inventario» |
| **`INVENTORY_OFFSET_EXIT`** | **`inventoryOffsetExitAccountId`** | Debe de la **merma**: «Mermas y Desperdicios» |
| `WIP` / `WIP_VARIANCE` | `wipAccountId` / `wipVarianceAccountId` | Producción en proceso y su variación |
| `SCRAP` | `scrapAccountId` | Desperdicio de una orden de producción |
| `ALLOCATION` | `allocationAccountId` | Cuenta de reparto |
| `EXCHANGE_DIFFERENCE` | `exchangeDiffAccountId` | Diferencia de cambio en flujos con artículo (respaldo; para cobros/pagos, revaluación y asientos automáticos ver §2.4) |
| `STOCK_REVALUATION_INCREASE` / `_DECREASE` | `stockRevaluationAccountId` / `stockRevaluationOffsetAccountId` | Revalorización de inventario |
| `SALES_DISCOUNT` / `PURCHASE_DISCOUNT` | `salesDiscountAccountId` / `purchaseDiscountAccountId` | Descuentos de línea |

### 2.2 Cuentas de **socio** (`ENTRY_TYPE_TO_PARTNER_FIELD`)

| Rol | Campo del socio | Dónde aparece |
|---|---|---|
| `ACCOUNTS_RECEIVABLE` | `receivableAccountId` | Debe de la factura de venta; se acredita al cobrar |
| `ACCOUNTS_PAYABLE` | `payableAccountId` | Haber de la compra; se debita al pagar |
| `ADVANCE_RECEIVABLE` | `advanceReceivableAccountId` | Anticipo que el cliente nos da |
| `ADVANCE_PAYABLE` | `advancePayableAccountId` | Anticipo que damos al proveedor |

### 2.3 Cuentas de **mapeo** (todo lo demás)

`BANK`, `CASH`, `CREDIT_CARD`, `TAX_OUTPUT`, `TAX_INPUT`, cuentas de redondeo, retenciones, y las
cuentas **de cabecera** de documento (un descuento global no tiene artículo al que pertenecer).

> **Cómo saber qué rol es cuál, sin leer el código**: en **Configuración → Mapeos contables**, cada
> fila muestra **«Cuándo se usa · Dónde aparece»** y, cuando el rol es de artículo, la insignia
> **«Se toma del artículo · respaldo»** — ese mapeo **no** es la fuente principal: en una línea de
> artículo manda la cuenta del artículo y el motor **no hace fallback automático** al mapeo
> (política sin respaldo, T248).
>
> **El POS usa cuentas de mapeo para Caja y Banco** (`INCOMING_PAYMENT / CASH` y
> `INCOMING_PAYMENT / BANK`), y para el resto de sus cuentas sigue los mismos orígenes de §1 y
> §2. El detalle por uso está en **§3**.

### 2.4 Cuentas de **diferencia de cambio** (ganancia / pérdida)

La diferencia de cambio de **cobros, pagos, revaluación y asientos manuales automáticos** no se
configura en el maestro del artículo ni en la ficha del socio: se resuelve por **mapeos contables**
con sus propios roles, en **Mapeos contables** (`/account-mappings`):

| Rol (mapeo) | Cuándo se usa |
|---|---|
| `EXCHANGE_GAIN` («Diferencia de cambio — ganancia») | Diferencia **favorable**: el asiento acredita la cuenta (ingreso) |
| `EXCHANGE_LOSS` («Diferencia de cambio — pérdida») | Diferencia **desfavorable**: el asiento debita la cuenta (gasto) |

**Orden de resolución** (el mismo en el motor de asientos, en cobros/pagos, en la revaluación por
diferencia de cambio y en la diferencia automática de los asientos manuales):

1. **Mapeo del signo** (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`) **activo**.
2. **Claves anteriores de Ajustes** (`exchangeRateGainAccountId`/`…LossAccountId`): solo para
   tenants que ya las tenían cargadas.
3. **Mapeo histórico `EXCHANGE_DIFFERENCE`**: **último recurso**. Tiene una sola cuenta, **de
   ingreso**, así que una pérdida podría contabilizarse como ganancia. Configurá los dos mapeos.

En la revaluación y en el asiento manual la cuenta es **global** (no hay documento de origen): si
hubiera varias filas activas del mismo rol, se toma la de menor `id`. El **Centro de configuración**
verifica esta parametrización y, si falta, enlaza a **Mapeos contables** (ya no a Parametrización →
Contabilidad).

---

## 3. POS: qué cuenta usar y dónde se configura

El **POS no tiene un plan de cuentas propio** ni cuentas por terminal, por caja física o por
sesión: usa el **mismo plan de cuentas de la empresa** y los **mismos orígenes** de §1 y §2. La
pantalla **Ajustes → POS** no parametriza cuentas; las cuentas nacen en **Configuración → Mapeos
contables** (`/account-mappings`), en la **ficha del artículo** (según su «Fijar Cuenta de Mayor
según», §4), en la **ficha del socio** y en el **indicador de impuesto**. En particular, la
**cuenta de Caja** del POS es la fila **`INCOMING_PAYMENT / CASH`** de **Mapeos contables** — no
se configura en Ajustes POS ni en la terminal.

| Uso en el POS | Rol contable | De dónde sale la cuenta | Dónde se configura |
|---|---|---|---|
| **Cobro en efectivo**; **movimientos de caja** (Ingreso, Egreso, Retiro, Entrega de turno); **Reembolso de abono** en efectivo; **devolución de efectivo** | `CASH` | Mapeo **`INCOMING_PAYMENT / CASH`** | **Mapeos contables** (`/account-mappings`), categoría **Ventas → Pago Recibido (`INCOMING_PAYMENT`)**, rol **Caja (`CASH`)** |
| **Cobro por QR** y **transferencia** | `BANK` | Mapeo **`INCOMING_PAYMENT / BANK`**; el QR **no** tiene cuenta contable propia | **Mapeos contables**, categoría **Ventas → Pago Recibido (`INCOMING_PAYMENT`)**, rol **Banco (`BANK`)** |
| **Venta a crédito (fiado)** → factura **Abierta (`OPEN`)** con saldo | `ACCOUNTS_RECEIVABLE` | Cuenta del **socio** (`receivableAccountId`); si no la tiene, el mapeo `SALE_INVOICE / ACCOUNTS_RECEIVABLE` | **Ficha del socio** (o **Mapeos contables** como respaldo) |
| **Ingreso por venta** de la factura o FRV del POS | `SALES_REVENUE` | Cuenta del **artículo** (`salesRevenueAccountId`) en el nivel que el artículo declara; la fila `SALE_INVOICE / SALES_REVENUE` es **respaldo documental** | **Artículo / grupo / almacén** (§4), no el mapeo |
| **IVA débito** de la factura o NC del POS | `TAX_OUTPUT` | **Indicador de impuesto** del artículo/documento; si no está, el mapeo `TAX_OUTPUT` | **Impuestos** (indicador) o **Mapeos contables** |
| **Devolución / descuento** que revierte el ingreso en la **NC** del POS (`SALES_CREDIT`) y en la **Devolución de Venta** (`SALES_RETURN`; la devolución física no la crea el POS: va en **Ventas → Devoluciones**) | `SALES_CREDIT` / `SALES_RETURN` | Cuenta del **artículo** (`salesCreditAccountId` / `returnAccountId`) en su nivel; los mapeos `SALES_CREDIT` y `SALES_RETURN` son **respaldo documental** | **Artículo / grupo / almacén** (§4), no el mapeo |
| **Contrapartida** de un movimiento de caja | — | La cuenta **elegida en el modal** del movimiento (activa, de detalle, de la empresa, que acepte asiento automático) | Modal **Movimiento de caja** → **Cuenta de contrapartida** |

> **La Caja no se elige en el modal.** El modal muestra la **Cuenta de Caja** que resuelve el
> backend (`GET /pos/config.cashAccount`, con la misma cuenta que usa el asiento): «**Cuenta de
> Caja (mapeo INCOMING_PAYMENT / CASH): `<código>` — `<nombre>`**». El selector **Cuenta de
> contrapartida** es para la **otra** pata del asiento; la Caja la pone el sistema.

### 3.1 Cómo verificar que el mapeo de Caja está activo

1. Abra **Configuración → Mapeos contables** (`/account-mappings`) y entre en la pestaña **Ventas**.
2. En **Pago Recibido (`INCOMING_PAYMENT`)**, revise la fila del rol **Caja (`CASH`)**:
   - tiene una **cuenta asignada** (no «Sin cuenta»);
   - la fila está **activa** (el botón dice **Desactivar**; si dice **Activar**, está desactivada y
     el motor la ignora);
   - la cuenta es **activa**, **de detalle** (no agrupadora), de la empresa y **acepta asientos
     automáticos**.
3. En el POS, con **contabilidad activa**, abra **Movimiento de caja**: el modal debe mostrar la
   **Cuenta de Caja (mapeo INCOMING_PAYMENT / CASH)** con su código y nombre. Si no la muestra y
   aparece el aviso de que falta el mapeo, vuelva al paso 1.

> La fila **`INCOMING_PAYMENT / BANK`** (rol **Banco**) se verifica igual: la usan la transferencia
> y el **QR**. La **CxC**, el **ingreso**, el **IVA débito** y la **devolución** no se verifican en
> `INCOMING_PAYMENT`: salen del socio, del indicador de impuesto y del artículo (§4).

### 3.2 Qué pasa si falta la Caja o la contrapartida

- **Sin contabilidad activa** (`accountingEnabled` desactivado): el movimiento es solo operativo
  (afecta el arqueo) y **no** exige cuenta de contrapartida ni mapeo de Caja; no se genera asiento.
  `GET /pos/config.cashAccount` devuelve `null` y el modal **no** muestra el aviso de mapeo faltante.
- **Con contabilidad activa y mapeo de Caja ausente, inactivo o con cuenta inválida**:
  `GET /pos/config.cashAccount` devuelve `null` y el modal muestra el aviso **«Falta el mapeo de
  Caja (INCOMING_PAYMENT / CASH) en Configuración → Mapeos contables; el movimiento no se podrá
  registrar.»**; si se intenta registrar, el backend rechaza con «No se pudo recuperar la cuenta
  de CASH del documento INCOMING_PAYMENT: …» y **el movimiento no se registra** (rollback
  completo: no queda el movimiento ni el asiento).
- **Falta la cuenta de contrapartida**: el modal la exige con contabilidad activa; si se intenta
  por API, el backend responde «La cuenta de contrapartida es obligatoria cuando la contabilidad
  está activa» o «La cuenta de contrapartida …» (no existe, inactiva, agrupadora, no acepta
  asientos automáticos, exige socio/proyecto/dimensiones) y **el movimiento no se registra**.
- El **Corte X**, el **Cierre Z** y el **arqueo** no generan asiento: los asientos los generan la
  venta, el cobro y cada movimiento (ver [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md)
  §12 y §14). La autorización de un supervisor (`pos:supervisor` + el permiso específico:
  `discounts:authorize`, `credit:override` o `sales:price-override`; `*:*` pasa) **no cambia el
  asiento**: solo deja traza en `AuditLog`.

> **Una sola Caja por empresa.** El mapeo `INCOMING_PAYMENT / CASH` tiene **una** cuenta por
> empresa: no distingue terminal ni caja física. Si la operación usa varios cajones, la cuenta de
> Caja sigue siendo una; el detalle por caja/sesión vive en el arqueo y el reporte de caja, no en
> el plan de cuentas. Tampoco hay un plan de cuentas propio del POS, y la **terminal** no define
> cuentas (solo almacén, serie de facturación y formato de impresión, §2 del cap. 13).

### 3.3 La pantalla de Mapeos contables, explicada

**Configuración → Mapeos contables** (`/account-mappings`) es la pantalla donde se ve y edita todo
esto. Para el POS se le agregaron ayuda y un resumen:

- **Banner «El POS no tiene un plan de cuentas propio.»** Resume qué mapeos usa el POS: **Caja** =
  `INCOMING_PAYMENT / CASH` (la toma el movimiento de caja; la contrapartida se elige en el modal),
  **Banco/QR** = `INCOMING_PAYMENT / BANK`, **CxC** de la venta a crédito = `ACCOUNTS_RECEIVABLE`,
  **ingresos** = `SALE_INVOICE / SALES_REVENUE`, **IVA** = `SALE_INVOICE / TAX_OUTPUT` y
  **devoluciones/NC** = `SALES_CREDIT_NOTE / SALES_CREDIT` y `SALES_RETURN / SALES_RETURN`. Aclara
  que **en ingresos y devoluciones manda la cuenta del artículo, en CxC la del socio y en IVA la
  del indicador de impuestos: el mapeo es el respaldo cuando la línea no trae cuenta**, y que
  **si falta el mapeo de Caja, el movimiento de caja del POS no se registra**.
- **Diagnóstico «¿De dónde sale esta cuenta?»:** sirve para los roles **de artículo** (inventario,
  costo, contrapartidas…), no para los de documento. La ayuda lo aclara y, al final de la sección,
  el bloque **«Cuentas del POS: qué mapeo usa cada una»** muestra cada rol del POS con su **cuenta
  vigente del tenant**, su **origen** («Del mapeo», «Socio primero; el mapeo es el respaldo»,
  «Artículo primero; el mapeo es el respaldo», «Indicador de impuesto primero; el mapeo es el
  respaldo») y, si no hay mapeo, **«Sin mapeo configurado»** (o la etiqueta **«Mapeo inactivo»** si
  está desactivado). Los campos del diagnóstico tienen su
  propia ayuda: **Artículo** («Artículo de prueba para resolver su cuenta por la jerarquía del
  artículo. No guarda nada.»), **Rol contable** («Solo los roles de cuenta de ARTÍCULO…»), **Almacén**
  («Opcional: filtra la matriz artículo-almacén del diagnóstico…»).
- **Filas de mapeo:** cada fila muestra **«Cuándo: … · Dónde aparece: …»** con el texto completo del
  rol (y el mismo texto en el *tooltip*); si el rol es de artículo, la insignia **«Se toma del
  artículo · respaldo»**; si un rol heredado o personalizado no está en el catálogo, lo dice
  («Rol heredado o personalizado: no tiene explicación en el catálogo…») en vez de quedar mudo. La
  descripción de las categorías **Ventas** y **General** nombra el uso del POS.
- **Controles con ayuda:** el selector de cuenta de cada fila y el botón **Activar/Desactivar**
  llevan título («Seleccionar cuenta contable para …»; «Desactivar este mapeo: la determinación lo
  ignorará» / «Activar este mapeo»). Un mapeo **inactivo** no lo toma el motor (T864): la pantalla
  lo dice y el resumen del POS lo marca **«Mapeo inactivo»**.
- **Aviso de la sospecha frecuente:** el **ingreso**, la **devolución/descuento** y la **CxC**
  dependen del **artículo**, del **indicador de impuesto** y del **socio** respectivamente; las
  filas de mapeo de `SALES_REVENUE`, `SALES_CREDIT` y `SALES_RETURN` existen como **respaldo
  documental** (el motor no hace fallback automático a ellas cuando hay línea de artículo), y la
  CxC del socio se usa antes que el mapeo. Si el mapeo no cambia el asiento de una venta, revise
  primero el nivel del artículo (§4) y el indicador de impuesto.

Para el recorrido operativo, los campos del modal y los errores:
[cap. 13 · POS §4](../user-manual/13-pos.md#4-movimientos-de-caja); para las cuentas y asientos:
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §12 y §14; para la parametrización
general: §5 de esta guía.

---

## 4. «Fijar Cuenta de Mayor según» — el campo que decide **dónde** dentro del artículo

En la ficha del artículo (sección **Contabilidad**), el selector **«Fijar Cuenta de Mayor según»**
elige **de dónde** se leen las cuentas de artículo. **Siempre manda esta configuración**; el mapeo
contable no interviene en esta decisión.

| Valor | Qué lee el motor | Qué debe cargar usted |
|---|---|---|
| **Artículo (cuentas por almacén)** | **solo** la **matriz artículo-almacén** (las tarjetas de abajo); sin fila o sin cuenta, **no contabiliza** (T959) | las cuentas en cada tarjeta de almacén del artículo |
| **Grupo de artículos** | las cuentas del **grupo** al que pertenece el artículo | las cuentas en la ficha del **grupo** |
| **Almacén** | las cuentas del **almacén de la línea del documento** | las cuentas en la ficha del **almacén** |

**Consecuencias que conviene tener claras:**

1. **Un solo lugar manda.** Si el artículo dice «Grupo», las cuentas cargadas en su maestro **no se
   leen** para esos roles. Si dice «Almacén», manda el almacén de la línea.
2. **La matriz ES la fuente** en el nivel «Artículo» (T959): la cuenta sale del par artículo-almacén y
   **no** hay respaldo al maestro del artículo. Si la fila no existe o sus cuentas están vacías, el
   documento **no se contabiliza**.
3. **No hay respaldo silencioso.** Si el nivel elegido no tiene la cuenta, el motor **falla y dice
   qué campo configurar** (política de «sin cuentas de respaldo»). Es a propósito: un asiento con una
   cuenta de relleno **cuadra y miente**.

---

## 5. Orden de parametrización (con verificación en cada paso)

El orden importa: cada paso supone que el anterior está bien. **No avance sin cerrar el anterior.**

### Paso 1 — Plan de cuentas

Debe existir y tener las cuentas con su **naturaleza correcta** (`ASSET`, `LIABILITY`, `EQUITY`,
`INCOME`, `COST`, `EXPENSE`). La naturaleza no es decorativa: el sistema la usa para **avisar**
cuando un mapeo apunta a una cuenta que no corresponde al rol.

> **Verificar**: la cuenta que usará como ingreso debe ser `INCOME`; la de costo, `COST` o
> `EXPENSE`; la de inventario, `ASSET`; la de proveedores, `LIABILITY`.

### Paso 2 — Gestión contable

Año fiscal **abierto** y **períodos** que cubran las fechas de los documentos. Un período cerrado
detiene la contabilización con un error explícito.

### Paso 3 — Mapeos contables (**cuentas de documento**)

Cargue aquí **solo** las cuentas de documento: banco, caja, tarjeta, IVA débito, IVA crédito,
redondeos, retenciones, y las cuentas de cabecera. **No** cargue aquí cuentas de artículo: el motor
no las consulta y la pantalla se lo advierte.

> **Verificar**: cada fila del grupo de documento tiene una cuenta y la insignia **«Se toma del
> artículo»** aparece solo donde corresponde.

### Paso 4 — Socios

Cuentas por cobrar / por pagar y anticipos, en la ficha del socio (o en su grupo de socios, si el
sistema usa esa herencia).

### Paso 5 — Grupos y almacenes

Si va a parametrizar por **grupo** o por **almacén**, cargue ahí las cuentas de artículo. Si va a
parametrizar por **artículo**, estos pasos son opcionales (pero útiles como red de seguridad si
cambia el nivel después).

### Paso 6 — Artículos y matriz artículo-almacén

1. Elija **«Fijar Cuenta de Mayor según»** en **cada artículo**. Es obligatorio y **no se hereda**
   de nadie (T1030: el nivel del tenant se retiró y el motor no presta el del grupo): sin él, el
   documento que use el artículo responde **400** al confirmar.
2. Cargue las cuentas en el nivel elegido.
3. Para el nivel **Artículo**, cargue la **matriz por almacén** en las tarjetas del formulario: es
   la fuente **única** desde T959; el maestro del artículo ya **no** respalda a la matriz (un artículo
   nuevo nace con la matriz vacía y no contabiliza hasta configurarla).

> **Verificar**: por cada artículo y almacén que vaya a operar, que las cuentas de `INVENTORY`,
> `COGS`, `SALES_REVENUE`, `INVENTORY_OFFSET` e `INVENTORY_OFFSET_EXIT` estén cargadas **en el nivel
> que el artículo declara**.

### Paso 7 — Prueba de humo (obligatoria)

Emita, en un ambiente de prueba, **un documento por familia** y **lea el asiento**:

1. **Factura de venta** — debe acreditar **ingreso** y **IVA débito**, debitar **costo** y
   acreditar **inventario**.
2. **Factura de reserva** (si usa reservas) — **mismas cuentas de ingreso e IVA** que la factura;
   **sin** movimiento de costo/inventario.
3. **Nota de crédito** — debe revertir **ingreso**, **IVA**, **costo** e **inventario**.
4. **Ajuste de inventario positivo** — debe acreditar la **contrapartida de sobrante**, no una
   cuenta de ventas ni de proveedores.
5. **Ajuste de inventario negativo** — debe debitar **mermas**.
6. **Cobro y pago** — caja/banco contra clientes/proveedores.
7. **Compra y su factura** — GRIR, IVA crédito y proveedores.

**Cómo se lee un asiento** (y qué se busca): que **cuadre** es lo mínimo; lo que se revisa es
**la naturaleza de cada cuenta** y que **ninguna sea de relleno**. Un asiento puede cuadrar y estar
mal.

---

## 6. Qué valida el sistema, y qué solo avisa

| Mecanismo | Qué hace | Dónde se ve |
|---|---|---|
| **Sin respaldo (T248)** | si la cuenta no está en el nivel que el artículo declara, **falla** y nombra el campo a configurar | al contabilizar |
| **Aviso de naturaleza (T803)** | si el mapeo apunta a una cuenta de naturaleza equivocada para el rol, **avisa con el tipo esperado** y **permite guardar** | al crear/editar un mapeo |
| **Cuenta sugerida (T815)** | sugiere la cuenta de buena práctica para el rol, con su razón | al crear/editar un mapeo |
| **Origen del rol (T816/T817)** | dice si la cuenta es **de documento** o **de artículo**, y en este caso que el mapeo es **respaldo** | fila del mapeo |
| **Ayuda por rol (T817)** | «Cuándo se usa · Dónde aparece» | fila del mapeo |

**Ninguno de estos avisos bloquea salvo el primero.** La razón: la decisión de plan de cuentas es del
negocio; el sistema informa, no sustituye al contador.

---

## 7. Errores típicos, con su síntoma

Los cinco salieron de medir asientos reales en este repositorio; sirven de catálogo de síntomas.

| Síntoma | Causa | Cómo se corrige |
|---|---|---|
| La **reserva** acredita **Costo de Ventas** en vez de Ingresos | la entrega arrastra su cuenta de **costo** en el dato de la línea y el motor la usaba como ingreso | el motor ya ignora una cuenta capturada cuya naturaleza no corresponde (T803); la causa de fondo es la cuenta del artículo en el nivel equivocado |
| La **reserva** no lleva **IVA** | el indicador fiscal del documento base se perdía porque otra rama lo reemplazaba | corregido (T804); si vuelve a verse, revisar el **indicador fiscal del artículo** y del socio |
| Un **sobrante de ajuste** va contra **Proveedores** | la contrapartida se leyó de un nivel del artículo que tiene una cuenta de proveedores | corregir `inventoryOffsetAccountId` **en el nivel que el artículo declara** |
| Los **ajustes** caen en **Costo de Ventas** | contrapartidas de inventario apuntando a la cuenta de costo de ventas | usar las cuentas propias: «Compensación de Inventario» y «Mermas y Desperdicios» |
| Un **mapeo** no cambia nada | el rol es **de artículo**: el mapeo es solo respaldo | configurar en el artículo/grupo/almacén |

**Y una falsa alarma que conviene conocer**: en una **NC de venta** el IVA se revierte contra una
cuenta de **IVA — Crédito Fiscal** y no contra el débito. **No es un error**: es la convención
boliviana (la NC **resta** del impuesto del período, y se separa en su propia cuenta). La posición
neta de IVA es la diferencia entre ambas. **Antes de acusar a una cuenta de estar mal, lea por qué
está ahí.**

---

## 8. Checklist de cierre

- [ ] Todas las cuentas del plan tienen su **naturaleza** correcta.
- [ ] Año fiscal abierto y períodos que cubren las fechas de operación.
- [ ] Mapeos de **documento** completos (banco, caja, IVA débito, IVA crédito, redondeos).
- [ ] Si opera **POS con contabilidad activa**: `INCOMING_PAYMENT / CASH` (Caja) y
      `INCOMING_PAYMENT / BANK` (Banco/QR) están **activos**, con cuenta válida; el modal de
      movimiento muestra la **Cuenta de Caja** y la contrapartida se elige ahí.
- [ ] Socios con sus cuentas por cobrar / pagar.
- [ ] Cada artículo tiene **«Fijar Cuenta de Mayor según»** decidido a conciencia.
- [ ] En el nivel declarado, **están** las cuentas de `INVENTORY`, `COGS`, `SALES_REVENUE`,
      `INVENTORY_OFFSET` e `INVENTORY_OFFSET_EXIT`.
- [ ] La **matriz artículo-almacén** está cargada para los pares que se van a operar (o se acepta
      conscientemente el respaldo del maestro).
- [ ] Los siete documentos de la **prueba de humo** se emitieron y **se leyó su asiento**.
- [ ] Ningún asiento de la prueba tiene cuentas de «relleno» ni de naturaleza inesperada **sin
      explicación documentada**.

---

## Anexo — Cuentas usadas en los flujos verificados de este tenant

Sirve como referencia de un plan real (códigos de `erp_db`), no como obligación:

| Uso | Cuenta |
|---|---|
| Clientes | `1.1.2.01.001` Clientes Nacionales |
| Proveedores | `2.1.1.01.001` Proveedores Nacionales |
| Inventario | `1.1.3.01.001` Mercaderías para la Venta |
| Costo de ventas | `5.1.1.01.001` Costo de Ventas |
| Ingreso por ventas | `4.1.1.01.001` Ventas de Mercadería |
| IVA débito | `2.1.2.01.001` IVA Débito Fiscal |
| IVA crédito | `1.1.6.01.001` IVA — Crédito Fiscal |
| Ajustes de inventario | `5.1.2.01.001` Compensación de Inventario |
| Mermas | `5.1.2.01.004` Mermas y Desperdicios |
| Caja | `1.1.1.01.001` Caja Moneda Nacional |
| GRIR | `2.1.4.02.001` Mercancías Recibidas no Facturadas |
| IT (impuesto a las transacciones) | `6.1.4.01.001` / `2.1.2.01.003` IT por Pagar |
