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

> **La cuenta de tránsito/clearing de los gastos de importación no es una cuarta fuente del
> artículo, del socio ni del mapeo**: vive en el **tipo de gasto de importación**
> (`LandedCostType.clearingAccountId`, **opcional**; ver **§2.5**). La cuenta de **gasto** del tipo
> se elige en ese mismo maestro y es la que se captura (o determina) en la línea de la factura de
> servicio. Ninguna de las dos se configura en `AccountMapping` ni en la ficha del artículo.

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

### 2.5 Cuenta de **tránsito/clearing** de gastos de importación (tipos de gasto)

> **Cuándo aplica.** Solo a **gastos de importación** (flete, seguro, aduana, agente, etc.) que se
> facturan en una **Factura de Compra de servicio** y se capitalizan después con un **Precio de
> Entrega (PDE)**. Es **opcional** (opt-in por tipo de gasto): sin cuenta de tránsito, el circuito
> es el de siempre (**FCP Dr gasto · PDE Cr gasto**). No confundir con el **almacén transitorio**
> (es un almacén operativo, no una cuenta) ni con la **provisión estimada** (implementada en T1216;
> ver **§2.10**).

**Qué es.** Una **cuenta puente de balance** (modelo SAP B1 *Landed Costs Allocation Account*;
 Dynamics 365 *Clearing account* por tipo de costo) que recibe el **débito** de la factura del gasto
 y devuelve el **crédito** cuando el Precio de Entrega capitaliza ese gasto a Inventario o COGS. Al
 aplicar el PDE, la cuenta de tránsito queda en **cero** y el costo de importación **no pasa por
 resultado**: se capitaliza (o va a COGS). Sin ella, la factura del gasto debita la cuenta de gasto
 (resultado) y el PDE la acredita al capitalizar.

**Dónde se configura.** En **Configuración → Tipos de Gasto de Importación** (`/landed-cost-types`),
 en el campo **«Cuenta de tránsito / clearing (opcional)»** de cada tipo (alta y edición; la lista
 muestra la columna **«Cuenta de tránsito / clearing»**, con `código — nombre` o «—»). El selector
 ofrece las cuentas de la empresa; para **quitarla** se usa el botón **«Quitar selección»** del
 selector (el formulario envía `clearingAccountId: null`). No se configura en **Mapeos contables**,
 ni en la ficha del artículo, ni en el proveedor: es un dato del **tipo de gasto**.

**Requisitos de la cuenta** (el API responde **400** accionable si no se cumplen):

- existe en la empresa (tenant), está **activa**, **no bloqueada** y es **de detalle** (imputable);
- es **distinta** de la cuenta de gasto del tipo (`accountId`);
- su naturaleza es **ASSET o LIABILITY** (cuenta de balance; p. ej. «Mercaderías en Tránsito»). No
  puede ser INCOME, EXPENSE, COST ni EQUITY: una cuenta de resultado reconocería el gasto en cada
  paso y rompería el puente.
- la cuenta de **gasto** del tipo (`accountId`) debe ser de resultado **EXPENSE o COST** (lo validan
  el alta/edición por API **y** la importación CSV; antes solo se comprobaba que existiera,
  estuviera activa y fuera de detalle).

**Ruteo sin ambigüedad.** Dos tipos **activos** que comparten la misma cuenta de gasto deben
 declarar la **misma** cuenta de tránsito/clearing (o ninguno). Si uno tiene clearing y el otro no,
 o apuntan a cuentas distintas, el débito de la FCP no sabría a qué cuenta ir: el alta/edición
 responde **400** con el tipo en conflicto. Los tipos **inactivos** no se consideran para la
 ambigüedad ni rutean líneas nuevas.

**El CSV del maestro no transporta el clearing.** **Exportar CSV** e **Importar CSV** conservan la
 cabecera `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`: la importación **conserva**
 el `clearingAccountId` ya configurado de cada tipo existente y los códigos **nuevos nacen sin
 clearing**; se configura por la pantalla o el API. Un cambio de `cuentaCodigo`/`estado` por CSV no
 revalida la ambigüedad de ruteo: si deja dos tipos activos con la misma cuenta de gasto y clearing
 distinto, el motor **no elige a ciegas** y no rutea esas líneas (se conserva el comportamiento
 actual: gasto). Revise el maestro después de un CSV. La importación **sí** valida que la cuenta de
 gasto del tipo sea `EXPENSE`/`COST` (C3), pero **no** revalida la ambigüedad de ruteo.

**Flujo con clearing configurado en un tipo activo:**

| Documento / línea | Asiento | Cambia respecto de sin clearing |
|---|---|---|
| **FCP de servicio** (o FRC de servicio) cuya cuenta de gasto (capturada o determinada) es la del tipo | **Dr clearing** · Dr IVA crédito (si aplica) · Cr CxP · retenciones/descuentos/FX **iguales** | Solo la cuenta del débito principal (gasto → clearing). Importe y bases **no** cambian |
| **PDE** (recepción o FCP directa; aplicar) | Dr Inventario (lo que queda en stock) + Dr COGS (lo ya vendido) / **Cr clearing** | Solo la contrapartida (gasto → clearing); sigue en **2 o 3 líneas** |
| **NC de compra** de una línea de servicio (sin retorno de stock) | **Cr clearing** (contrapartida) | La reversa del gasto va a clearing, no a la cuenta de crédito/devolución. Si la línea de la FCP no capturó `acctCode` (artículo de servicio resuelto por su maestro), la NC **espeja el débito POSTED** de esa línea de la factura de origen (T1212, C1) |
| **Devolución de compra** | **No rutea en la práctica** | El servicio de devoluciones fija `financialReversal=false`: la devolución es **logística** (GRIR/INVENTARIO) y la reversa financiera es la **NC**. La rama financiera del builder (no usada por el servicio) sí rutea a clearing por `acctCode`/cuenta determinada y no tiene fallback por asiento POSTED |
| **Nota de Débito de compra** | **No rutea** | Es un documento sin líneas (solo cabecera): no se sabe a qué tipo de gasto corresponde. Queda **Dr PURCHASES** (límite declarado) |
| **Mercadería** (línea inventariable: Inventario, GRIR, ALLOCATION) | **No rutea** | El clearing es solo para gastos de servicio; la mercadería no se toca |
| **Tipo inactivo / sin clearing** | Igual que la FCP: Dr gasto | Una FCP nueva no rutea si el tipo no está activo o no tiene clearing |

**Histórico y cambios de configuración.** El PDE y la NC miran la **cuenta realmente debitada por
 el asiento POSTED de la FCP** (traza `purchaseInvoiceItemId`), no la configuración actual del tipo.
 Por eso:

- una **FCP histórica** que debitó **gasto** (posteada antes de configurar el clearing) hace que su
 PDE acredite **gasto** (no rompe PDE históricos ni descuadra nada);
- si el tipo se **inactiva**, o se le **cambia/quita** el clearing **después** de postear la FCP, el
 PDE y la NC **igual espejan el débito real** (clearing): el tránsito queda en cero;
- una **FCP nueva** con clearing va a clearing; el PDE que la capitalice también.

**Preview, aplicar y anular.** El asiento preliminar del PDE **DRAFT/APPLIED/CANCELLED** usa la
 cuenta `expense.accountId` persistida (la que resolvió el create/update: clearing si la FCP lo
 debitó) y comparte la ruta del asiento real: **preview = apply**. La **reversa espeja** la cuenta:
 anular el PDE debita clearing y acredita Inventario/COGS (más la reclasificación D8 si hubo parte
 vendida); anular la FCP acredita clearing y debita CxP. El clearing vuelve al estado posterior a la
 FCP (neto = gasto facturado aún no capitalizado). **Cancelar una FCP o NC con PDE aplicado sigue
 bloqueado** por las guardas de estado: primero se anula el PDE. **La anulación no reescribe** el
 asiento original: lo marca `CANCELLED` y emite el espejo `REVERSAL`.

**Reporte F4 «Importación por proyecto».** Para una línea de gasto con clearing,
 `expenses[].accountId/accountCode/accountName` muestra la cuenta **realmente acreditada** (la de
 tránsito/clearing), porque es la contrapartida del PDE. Es lo esperado y **no cambia el contrato**;
 si antes veía la cuenta de gasto en esa columna, con clearing verá la de tránsito. Los importes del
 informe (`expenseTotalBase`, `capitalizedTotal`, `cogsTotal`, `landedInInventory`,
 `inventoryValue`) no cambian.

**Qué pasa si NO se configura.** Comportamiento actual, sin cambios: la FCP debita la cuenta de
 gasto del tipo y el PDE la acredita al capitalizar. El gasto aparece en resultado desde la FCP y
 se reclasifica a Inventario/COGS al aplicar el PDE. **No hay default ni seed** que active el
 clearing: nace `null` en todos los tipos.

**Cómo verificarlo y conciliar.** (1) En **Contabilidad → Asientos**, la FCP del gasto debe mostrar
**Dr cuenta de tránsito** (no la de gasto) y el PDE **Cr cuenta de tránsito** (no la de gasto).
(2) En **Informes → Reportes → «Saldos de tránsito / clearing»** (**T1215, C7/E17**; §2.9) el
informe publica, por cuenta de tránsito, saldo inicial + débitos FCP/FRC − créditos PDE/NC/devolución
= saldo final, con el **desglose por fuente** y los **movimientos con saldo corrido**; un saldo
deudor (`Pendiente`) significa «gastos de importación **facturados y aún no capitalizados**» (neto de
NC), el espejo del saldo de *allocation* de SAP («landed costs pendientes de facturar»); un saldo
acreedor (`Sobre-aplicado`) es una sobre-aplicación a revisar. El detalle del informe, sus filtros
(fecha contable `postingDate`, sucursal, cuenta explícita, proyecto), el CSV y las limitaciones
están en §2.9 y en [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §7.h. (3) Si el
saldo no vuelve a cero, revise: PDE aplicado sobre la línea trazada, NC de servicio posteada, tipo
inactivo/cambiado (el PDE igual espeja el débito real), y que la línea de la FCP sea de **servicio**
(no inventariable). También puede contrastar el saldo final con el **Mayor General** a la misma
fecha contable.

**Ejemplo ilustrativo** (cifras redondas; ver el caso medido en
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §7.e). Tipo «Flete internacional»:
 cuenta de gasto `6.1.2.01.011` y clearing `1.1.3.02.001` «Mercaderías en Tránsito». FCP del flete
 por **1.000** + IVA 13 % (**130**):

| Asiento de la FCP | Debe | Haber |
|---|---|---|
| Cuenta de tránsito `1.1.3.02.001` | 1.000,00 | — |
| IVA — Crédito Fiscal | 130,00 | — |
| Cuentas por Pagar | — | 1.130,00 |

El PDE capitaliza los **1.000**: 60 % sigue en stock y 40 % ya se vendió:

| Asiento del PDE | Debe | Haber |
|---|---|---|
| Inventario | 600,00 | — |
| Costo de Ventas (COGS) | 400,00 | — |
| Cuenta de tránsito `1.1.3.02.001` | — | 1.000,00 |

Saldo de la cuenta de tránsito tras aplicar: **1.000 − 1.000 = 0**. En resultado **no** queda gasto
por el flete: 600 al activo (Inventario) y 400 al costo de ventas. Si en lugar de aplicar el PDE se
emite una **NC** del flete por 1.000: **Dr CxP 1.130 / Cr clearing 1.000 / Cr IVA crédito 130** y el
tránsito queda en 0.

**Límites declarados.** La **provisión estimada** se implementó en su primera versión en **T1216**
(cuenta `accrualAccountId` por tipo, §2.10) y se **completó en T1217** (§2.11: **variación P&L**
opcional con `varianceAccountId` y modo homogéneo, **plantillas**, **Pedido de Compra** con copia a
la recepción, **FCP directa** con «Aplicar estimado», **reporte** con filtros/CSV/historial y **F4**
con variación); siguen como límites la **política mixta** de variación (400), el **IVA/tributos
estimados**, la **generación automática de G2** y el CSV maestro sin cuentas/plantilla; el **informe
de saldo de clearing sí está desde T1215** (§2.9; C7/E17 resuelto); la **ND de compra** no rutea; la **FCP
final nacida de una FRC** hereda el débito de su línea de FRC (`baseLineId`; C5 resuelto); la
**devolución** es logística y no rutea (la rama financiera del builder, no usada por el servicio,
no tiene fallback por asiento POSTED); el **preview de la NC en borrador** no transporta la factura
origen y no aplica el fallback por débito POSTED (C8); el
clearing es **uno por tipo** (no hay *Customs Group* separado como en
SAP); el CSV no revalida la ambigüedad (C6); y tras T1213 la **cobertura de parametrización** ya
es visible en la tarjeta de Mapeos contables (§2.7); T1214 valida las cuentas de los maestros
principales y de los asientos (§2.8); **T1215** cierra **E6–E8, E10–E16** y el informe
(§2.9/§10). El detalle contable completo, con la
comparación SAP B1 / Odoo / NetSuite / Dynamics 365, está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.e**.

### 2.6 Apertura de saldos y cierre de ejercicio: cuentas de patrimonio (T1213, E1/E2)

> **Cuándo aplica.** A la **apertura de saldos de inventario** (pantalla **Saldos iniciales**,
> `POST /api/opening-balances`), a la **apertura de ejercicio** y al **cierre de ejercicio**
> (**Finanzas → Años Fiscales** → «Generar asiento de apertura» / «Generar asiento de cierre»).
> Hasta T1212 estas eran las últimas cuentas **fijas** del motor: `3.1.4.01.001` (Saldos Iniciales)
> y `3.1.3.02.001/002` (Utilidad/Pérdida Acumulada). Desde T1213 se resuelven como **mapeos
> contables** con **fallback legado** por esos mismos códigos.

**Dónde se configuran.** En **Configuración → Mapeos contables** (`/account-mappings`), pestaña
**General**, en los documentos **Apertura / Saldos Iniciales** (`OPENING_BALANCE`) y **Cierre de
Ejercicio** (`YEAR_CLOSING`). Son **5 filas** (2 documentos × roles), todas de naturaleza
**`EQUITY`** (patrimonio):

| Documento (`documentType`) | Rol (`entryType`) | Etiqueta | Cuenta por defecto = código legado | Cuándo se usa |
|---|---|---|---|---|
| `OPENING_BALANCE` | `INVENTORY_OPENING` | Saldos iniciales de inventario | `3.1.4.01.001` «Saldos Iniciales» | **Cr** de la apertura de saldos de inventario |
| `OPENING_BALANCE` | `RETAINED_EARNINGS` | Utilidad / resultado acumulado | `3.1.3.02.001` «Utilidad Acumulada» | resultado **> 0** (Cr) de la apertura de ejercicio; **fallback** de pérdida (Dr) |
| `OPENING_BALANCE` | `ACCUMULATED_LOSS` | Pérdida acumulada | `3.1.3.02.002` «Pérdida Acumulada» | resultado **< 0** (Dr) de la apertura de ejercicio, si se resuelve |
| `YEAR_CLOSING` | `RETAINED_EARNINGS` | Utilidad / resultado acumulado | `3.1.3.02.001` «Utilidad Acumulada» | **Cr** del cierre (ganancia); se exige siempre (también con resultado 0) |
| `YEAR_CLOSING` | `ACCUMULATED_LOSS` | Pérdida acumulada | `3.1.3.02.002` «Pérdida Acumulada» | **Dr** del cierre (pérdida) |

**Orden de resolución (idéntico para las cinco filas):**

1. **Mapeo activo del tenant** (`AccountMapping(documentType, entryType)` con `isActive=true`): manda.
   La cuenta apuntada se valida: existe en la empresa, está **activa**, **no bloqueada**, es **de
   detalle** (imputable) y su naturaleza es **`EQUITY`**. Si el mapeo activo apunta a una cuenta que
   no cumple → **400 accionable** (nombra la fila, la cuenta y «Configuración → Mapeos contables»);
   **un mapeo activo roto no cae al legado**.
2. **Sin fila activa** (no existe o está desactivada) → **fallback legado**: la cuenta del plan con
   el código legado de la tabla (`3.1.4.01.001`, `3.1.3.02.001`/`002`), validada con las mismas
   reglas. Si la cuenta legada existe pero no es válida → **400 accionable**.
3. Si tampoco existe la cuenta legada → **400 accionable** del llamador, que nombra la fila de
   mapeo, el código legado y «Configuración → Mapeos contables» (en la apertura con pérdida nombra
   **ambas** filas: `ACCUMULATED_LOSS` y `RETAINED_EARNINGS`).

**Tenants existentes y nuevos.** Un tenant ya configurado **sin** estas 5 filas sigue funcionando:
cae al **código legado** (por eso la cobertura las marca **«Con cuenta legada» / `LEGADO`** y no
como faltantes). Un tenant nuevo —o que corre **Generar maestros base** / `ensure-defaults`— recibe
las 5 filas apuntando a las cuentas BO (la operación **solo crea las que faltan**). **Restaurar
Defaults** las crea y devuelve las existentes a su cuenta por defecto (acción destructiva que la
pantalla confirma). También puede crearlas a mano desde **General**: las 5 filas aparecen como
placeholders aunque no existan.

**Qué hace cada asiento (y qué no cambia):**

- **Apertura de saldos de inventario (E1):** **Dr Inventario** (cuenta de la jerarquía/mapeo del
  artículo, igual que antes) / **Cr** la cuenta resuelta de `OPENING_BALANCE / INVENTORY_OPENING`.
  Ya no se busca `3.1.4.01.001` por código; si no hay cuenta, el error es **400 accionable** (antes
  era un **409** genérico «Falta la cuenta de apertura…») y **no queda kardex ni asiento**.
  *Ejemplo:* plan con «Saldos Iniciales» en `3.5.1.01.001` y la fila apuntando allí; 10 u a 100 →
  **Dr Inventario 1.000 / Cr `3.5.1.01.001` 1.000**. Si la fila no existe (o está inactiva) y el plan
  tiene `3.1.4.01.001`, el Cr va a `3.1.4.01.001`.
- **Apertura de ejercicio (E2):** el resultado del ejercicio anterior se lleva a:
  **> 0** → **Cr** `OPENING_BALANCE / RETAINED_EARNINGS`; **< 0** → **Dr**
  `OPENING_BALANCE / ACCUMULATED_LOSS` si se resuelve (mapeo o legado `3.1.3.02.002`) y, si no,
  **fallback** a `OPENING_BALANCE / RETAINED_EARNINGS` **debitada** (conserva los planes que solo
  tienen Utilidad Acumulada); **= 0** → sin pata de resultado y sin exigir cuentas. Antes, si faltaba
  la Utilidad Acumulada, **la pata se omitía en silencio** y el asiento fallaba después con «no
  balancea»; ahora, resultado ≠ 0 sin cuenta resoluble → **400 accionable** que nombra la fila y el
  código legado.
- **Cierre de ejercicio (E2):** se ponen en cero las cuentas de resultado y el neto va a **Cr**
  `YEAR_CLOSING / RETAINED_EARNINGS` (ganancia) o **Dr** `YEAR_CLOSING / ACCUMULATED_LOSS`
  (pérdida). La cuenta de utilidad se exige **siempre** (también con resultado 0: si no hay
  movimientos de resultado se crea el asiento de comprobación D2 con una línea 0/0 en esa cuenta);
  la de pérdida solo si el resultado es negativo. Antes el error decía
  solo «No existe la cuenta 3.1.3.02.001… Genere el plan de cuentas en Parametrización →
  Contabilidad»; ahora nombra la fila (`YEAR_CLOSING / RETAINED_EARNINGS` o `… / ACCUMULATED_LOSS`),
  el código legado (`3.1.3.02.001`/`002`) y **Configuración → Mapeos contables**.
  El resto del cierre (período abierto, idempotencia, T149/T121) no cambia.

**No cambia:** el asiento de apertura de inventario sigue debitando INVENTORY por la cuenta del
artículo/almacén; balance, período, exclusiones T149/T121, idempotencia; el clearing de T1212
(§2.5), el reporte de saldo de clearing (T1215) y la provisión estimada (T1216, §2.10; no toca
apertura/cierre ni E1/E2).

**Errores típicos de estas filas:**

| Síntoma | Causa | Cómo se corrige |
|---|---|---|
| **400** «No se encontró la cuenta de contrapartida de la apertura de saldos de inventario (fila OPENING_BALANCE / INVENTORY_OPENING)…» | no hay fila activa ni cuenta legada `3.1.4.01.001` | cree la fila en **Configuración → Mapeos contables → General → Apertura / Saldos Iniciales** con una cuenta `EQUITY`, o cree la cuenta legada `3.1.4.01.001` |
| **400** «El mapeo OPENING_BALANCE / … apunta a la cuenta …, que está inactiva / es agrupadora / es de tipo EXPENSE, pero … espera EQUITY» | el mapeo activo apunta a una cuenta que no es patrimonio imputable | corrija la fila en **Mapeos contables** y elija una cuenta `EQUITY` activa, de detalle y no bloqueada |
| **400** «No se encontró la cuenta de destino del resultado de la apertura (fila OPENING_BALANCE / RETAINED_EARNINGS)…» (o la de pérdida con **ambas** filas) | resultado ≠ 0 sin mapeo activo ni cuenta legada válida (la fila inactiva no cuenta) | cree/active la fila `OPENING_BALANCE / RETAINED_EARNINGS` (y `ACCUMULATED_LOSS` si hay pérdida) o las cuentas legadas |
| **400** «No se encontró la cuenta de destino de la utilidad del cierre (fila YEAR_CLOSING / RETAINED_EARNINGS)…» | falta la cuenta de utilidad del cierre (o está inactiva/agrupadora/no es EQUITY) | configure `YEAR_CLOSING / RETAINED_EARNINGS` en **General → Cierre de Ejercicio** con una cuenta `EQUITY`, o cree `3.1.3.02.001` |
| **400** «No se encontró la cuenta de destino de la pérdida del cierre (fila YEAR_CLOSING / ACCUMULATED_LOSS)…» | el cierre da pérdida y no hay `ACCUMULATED_LOSS` (mapeo ni legado `002`) | configure `YEAR_CLOSING / ACCUMULATED_LOSS` o cree `3.1.3.02.002` |
| La pata del resultado de la apertura «desaparece» y el error habla de «no balancea» | comportamiento **anterior a T1213**; ya no ocurre: hoy falta de cuenta → **400 accionable** | si lo ve, está en una versión previa a T1213 |

### 2.7 Catálogo de roles por documento y tarjeta «Cobertura de parametrización» (T1213, E4)

**Qué resuelve.** Antes la pantalla solo conocía los roles de artículo y dibujaba placeholders de
`STOCK_ENTRY/EXIT/ADJUSTMENT`; un documento sin fila (`FIXED_ASSET`, `LANDED_COST`,
`BANK_STATEMENT`, `COMMISSION_ACCRUAL`, `PURCHASE_DEBIT_NOTE`, `SALES_DEBIT_NOTE`, la apertura y el
cierre) no se veía y no había control para crear su mapeo faltante. Desde T1213:

- **Catálogo único derivado del backend** (`GET /account-mappings/document-entry-types`): la
  pantalla pinta **todos** los documentos y roles esperados, tengan o no fila, con su etiqueta y su
  orden. No es una copia local: sale de `DEFAULT_MAPPINGS_BO` en cada llamada.
- **Categorías de la pantalla:** **Ventas** incluye ahora la **Nota de Débito Venta**
  (`SALES_DEBIT_NOTE`); **Compras** la **Nota de Débito Compra** (`PURCHASE_DEBIT_NOTE`);
  **General** reúne **Activo Fijo**, **Precio de Entrega**, **Extracto Bancario**, **Comisión por
  Venta**, **Apertura / Saldos Iniciales** y **Cierre de Ejercicio**, más cualquier documento del
  catálogo que no sea de Ventas/Compras/Inventario y los documentos viejos fuera de catálogo (no se
  pierde un mapeo personalizado).
- **Placeholders creables:** cada rol del catálogo sin fila aparece con su selector de cuenta y se
  puede crear el mapeo desde ahí (mismo flujo que los de stock); al crearlo se refresca la cobertura.
- **Tarjeta «Cobertura de parametrización»** (solo lectura; arriba del listado; **no bloquea** la
  lista: se pide en una llamada aparte y, si falla o el backend es viejo, se oculta sin toast):
  - **Roles por documento:** *Roles esperados*, *Mapeados*, *Con cuenta legada*, *Faltan por
    mapear*, *Requieren mapeo*. **«Faltan por mapear»** cuenta solo los roles que **solo** se
    resuelven por mapeo (`mappingOnly`: banco, caja, IVA, redondeos, retención, apertura/cierre,
    etc.) en estado `FALTA`, `INACTIVO` o `INVALIDO` — no los roles de artículo, socio o indicador
    de impuesto, que tienen su propio maestro.
  - **Documentos con roles faltantes:** cada faltante con su documento, rol, `DOCUMENTO / ROL`,
    estado (*Sin mapeo*, *Mapeo inactivo*, *Cuenta inválida*) y botón **«Ver en <pestaña>»** que
    lleva a la pestaña donde se configura.
  - **Cuentas en maestros:** cuántas fichas activas tienen su cuenta y cuántas faltan, con hasta
    10 ejemplos y enlace a la pantalla del maestro: **cuentas bancarias** (`accountId`), **categorías
    de activo fijo** (las tres cuentas obligatorias: activo, depreciación acumulada y gasto de
    depreciación), **tipos de retención** (cuenta de retención practicada; la de sufrida es
    opcional), **tipos de gasto de importación** (cuenta de gasto; cuántos tienen *clearing*),
    **indicadores de impuesto** (los **gravados** exigen sus dos cuentas; exentos/tasa cero no),
    **socios** (cuentas **genéricas** CxC/CxP según el tipo; las variantes M/N–M/E no se evalúan) y
    **recursos de producción** (al menos un componente de costo activo).
  - **Estados:** `MAPEADO` (mapeo activo con cuenta usable), `LEGADO` (sin fila activa, cuenta
    legada válida en apertura/cierre), `FALTA`, `INACTIVO` (fila apagada y sin legado válido),
    `INVALIDO` (mapeo activo o legado que apunta a cuenta inexistente/inactiva/bloqueada/agrupadora
    o —en apertura/cierre— de naturaleza incorrecta), `RESUELTO_POR_MAESTRO` (rol no `mappingOnly`
    sin fila; lo resuelve su maestro) y `OPCIONAL` (rol no `mappingOnly` con fila inactiva; el
    maestro resuelve igual).
  - **La tarjeta no corrige ni inventa defaults**: lee los mapeos y maestros reales (los mismos que
    usa el motor). Crear un mapeo faltante o corregir la cuenta en el maestro se hace en su
    pantalla; después se recarga la cobertura.

La cobertura **no bloquea** el guardado ni el posteo: es un autodiagnóstico. Desde **T1214** (§2.8)
los maestros principales **sí validan** la cuenta al guardar (existe, activa, no bloqueada, de
detalle y naturaleza esperada) y los asientos manuales/automáticos validan sus líneas; la cobertura
sigue siendo la foto de lo que falta, incluidas las cuentas de maestros y los huecos E6–E8/E10–E17 que
**siguen pendientes** (§10).

---

### 2.8 Validación de cuentas en maestros y asientos manuales (T1214, E3/E9)

**Qué cambia.** Hasta T1213, las cuentas que se elegían en los **maestros** (categoría de activo,
cuenta bancaria, tipo de retención, contrapartida del alta de activo) y las que llegaban a los
asientos por `persistManualJournalEntry` o por el API de asientos manuales se guardaban con poca o
ninguna validación: una cuenta agrupadora, inactiva, bloqueada, de otra empresa o de naturaleza
equivocada podía terminar en el asiento. Desde **T1214** hay una **regla única**
(`account-usage-validation.util.ts`): la cuenta debe **existir en la empresa**, ser **de detalle**
(imputable), estar **activa**, **no bloqueada** y —cuando el uso lo pide— ser de la **naturaleza**
esperada. Si no, el guardado o el posteo responde **400** con un mensaje que nombra el maestro/campo
o el asiento/línea, la cuenta y el motivo. **Sin schema, sin migración, sin cuentas ni permisos
nuevos.**

**Maestros que validan al guardar (alta y edición):**

| Maestro / campo | Cuenta que espera |
|---|---|
| **Categoría de activo** → cuenta del activo | `ASSET` |
| Categoría de activo → depreciación acumulada | `ASSET` (contra-activo) |
| Categoría de activo → gasto por depreciación | `EXPENSE` o `COST` |
| Categoría de activo → ganancia / pérdida por baja (opcionales) | `INCOME` / `EXPENSE` o `COST` |
| **Cuenta bancaria** → `accountId` | `ASSET` o `LIABILITY` (línea de crédito/sobregiro) |
| **Tipo de retención** → cuenta de retención practicada (`accountId`) | `LIABILITY` |
| Tipo de retención → retención sufrida (`receivableAccountId`, opcional) | `ASSET` |
| **Alta de activo fijo** → `contraAccountId` (opcional) | **cualquier cuenta imputable** (CxP, banco/caja o aporte); sin restricción de naturaleza |

- En una **edición parcial** solo se validan los campos que se envían; en las cuentas obligatorias
  la categoría no se puede quedar vacía (`null` → 400); en las opcionales `null` limpia.
- En **cuenta bancaria**, `accountId` vacío (`null`/`undefined`) no se valida: se usa el default del
  mapeo `INCOMING_PAYMENT/BANK` o se limpia el vínculo; un id presente sí se valida. En
  **retenciones**, si no se envía cuenta se conserva el default del mapeo.
- **Asientos manuales** (`POST/PATCH /journal-entries`): todas las líneas y sus contra-cuentas se
  validan en lote (existencia/tenant, detalle, activa, no bloqueada; **sin** exigir naturaleza: un
  asiento manual puede usar cualquier cuenta imputable) también en **borrador**; `PATCH` de un
  borrador revalida las líneas nuevas. El error nombra el asiento y la línea (p. ej. «El asiento
  manual ASI-…, línea 2: la cuenta … está inactiva»).
- **Asientos automáticos que persisten por `persistManualJournalEntry`** (activos fijos, extractos,
  conciliación, FX, landed costs, remediación, anticipos…): la misma validación central en lote antes
  de escribir, también para borradores. Un extracto bancario con cuenta inactiva responde **400** y
  el extracto sigue en `DRAFT`; no queda un asiento con una cuenta agrupadora/ajena.
- **No valida:** la **moneda** de la cuenta respecto de la línea (sigue en la validación de monedas
  / determinación) ni `requiresPartner`. **No** restringe la naturaleza en asientos manuales ni en
  `contraAccountId`. Los maestros ya guardados con cuentas inválidas no se migran: se corrigen al
  editarlos y el posteo los rechaza. Los **defaults del mapeo** de bancos/retenciones no se validan
  al guardar el maestro (se validan al postear); las cuentas de una **categoría de activo** se
  validan al guardarla y, al usarse en un asiento (alta/depreciación/baja), otra vez al postear.
- **No entra en T1214** (lo cierra **T1215**, §2.9/§10): el indicador de impuesto al guardar (E13),
  los huecos E6–E8/E10–E14, `ICE_EXPENSE` (E15), el drift de comentarios (E16) y el informe de
  saldo de clearing (E17/C7). Los mapeos siguen con el **aviso** de naturaleza (T803), sin bloquear;
  la cobertura (§2.7) los muestra.

**Qué hacer si aparece un 400 al guardar un maestro o un asiento:** lea el mensaje (nombra la cuenta
y el motivo), vaya al maestro/campo o a la línea del asiento y elija una cuenta **activa**, **de
detalle**, **no bloqueada**, de la empresa y de la naturaleza que pide la tabla. Si la cuenta estaba
inactiva o bloqueada, actívela/desbloquéela en el plan; si es agrupadora, use una hoja; si es de
otra empresa, no corresponde a este tenant. Para el alta de activo, `contraAccountId` puede ser
CxP/banco/aporte (cualquier cuenta imputable).

---

### 2.9 Informe de saldo de tránsito / clearing y hardening P2 (T1215, C7/E17 + E6–E8/E10–E16)

**El informe (C7/E17) — `GET /reports/landed-cost-clearing` y la pantalla
`/reports/landed-cost-clearing`.** Responde «cuánto gasto de importación está **facturado y todavía
no capitalizado** por cuenta de tránsito, y de dónde viene». Por cada cuenta candidata (las
`LandedCostType.clearingAccountId` de todos los estados, o una cuenta explícita por
`clearingAccountId`) publica **saldo inicial**, **débitos** (FCP/FRC), **créditos** (PDE/NC/
devolución/otros), **saldo final**, **estado** (`PENDIENTE`/`SOBREAPLICADO`/`CUADRADO`) y los
**movimientos** del período con saldo corrido. Filtros: `from`/`to` (días del tenant; filtran por
**`postingDate`**, no por la fecha del documento), `branchId`, `clearingAccountId`, `projectId`.
Solo cuentan líneas de asientos **reportables** (`POSTED`, sin reversas ni cancelaciones); el par
anulado + su reversa no existe para el informe; los asientos manuales caen en `OTRO`.
**Limitaciones:** solo descubre cuentas configuradas en algún tipo (si se quitó el clearing de
todos, consulte con `clearingAccountId`); cap de **2000** movimientos en la lista (el resumen y los
conteos son del total real); moneda base; no es un estado financiero. La pantalla está en
**Informes → Reportes**, con resumen, tablas, estados, vacío con CTA a `/landed-cost-types`, notas y
**CSV** (`saldos-clearing-<desde>-<hasta>.csv`). Detalle completo:
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.h**, manual
[`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) **§5.7** y
[`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§8.1–§8.3**.

**Hardening P2 (E6–E8, E10–E16) — qué cuenta se valida ahora y con qué decisión.** Se reutiliza el
validador central de T1214 y el patrón de cuentas capturadas (`capturedAccountIfCompatible` +
`assertAccountAcceptsCurrency`):

| Ítem | Qué se valida ahora | Decisión |
|---|---|---|
| **E6** ajuste de inventario | `acctCode` capturado del ajuste: en **INCREASE** contra `INVENTORY_OFFSET` (COST/EXPENSE/INCOME/EQUITY); en **DECREASE** contra `INVENTORY_OFFSET_EXIT` (COST/EXPENSE); moneda del ajuste | Naturaleza incompatible ⇒ **fallback** a determinación; moneda incompatible ⇒ **400** |
| **E7** ensamblaje | `kitAcctCode`/`component.acctCode` contra `INVENTORY` (ASSET); moneda de la orden | Naturaleza incompatible ⇒ fallback; moneda incompatible ⇒ **400** (implementada) |
| **E8** G2 (`STOCK_REVALUATION`) | `increaseAccountId` → **INCOME**; `decreaseAccountId` → **EXPENSE\|COST**; moneda del documento; `EXPECTED_ACCOUNT_TYPES` declara ambos roles | Incompatible ⇒ fallback; moneda incompatible ⇒ **400**; la línea guarda la cuenta efectiva |
| **E10** extracto bancario | Cuentas capturadas de líneas (alta/edición): usabilidad; al postear: cuenta del banco `ASSET\|LIABILITY`, contrapartidas libres, ITF `EXPENSE`; mapeo ITF leído con `findMappingAccountId` (activo) | 400 que nombra línea/extracto; el extracto queda en `DRAFT` |
| **E11** ajuste de conciliación | Cuentas de las líneas `assertUsableAccountingAccounts` antes de persistir, también en **DRAFT**; naturaleza libre | 400 «La línea N del ajuste de conciliación #<id> (campo accountId)» |
| **E12** cobros/pagos a cuenta | `accountId` legacy y `accountLines` (alta y edición): usabilidad; **naturaleza libre** | 400 que nombra cobro/pago y línea; antes solo existía+tenant (líneas) o no miraba activa/bloqueada (legacy) |
| **E13** indicador de impuesto al guardar | `salesAccountId` → **LIABILITY** (`TAX_OUTPUT`); `purchaseAccountId` → **ASSET** (fallback; `TAX_INPUT` sin declarar); create (DTO o precargadas del mapeo) y update (cuentas presentes no-null) | `null` limpia sin validar; exentos sin cuentas no se validan; update sin tocar cuentas no revalida |
| **E14** FX global | `resolveExchangeDifferenceAccounts`: ganancia `EXCHANGE_GAIN` → **INCOME**; pérdida `EXCHANGE_LOSS` → **EXPENSE\|COST**; histórico `EXCHANGE_DIFFERENCE` → **INCOME\|EXPENSE**; contexto con el origen (mapeo/clave de Ajustes/histórico) | Precedencia y fallback **sin cambios**; 400 accionable con la cuenta y su origen |
| **E15** `ICE_EXPENSE` | Retirado de la unión `EntryType`, de `EXPECTED_ACCOUNT_TYPES` y de la etiqueta muerta de `document-entry-types.util.ts`; el ICE sigue con `ICE_PAYABLE` (LIABILITY) | Unión `EntryType` **51 → 50** (la cifra «50» de T1213 era 51 medido; se corrige en §9); `EXPECTED_ACCOUNT_TYPES` 35 → 34; sin mapeo/migración |
| **E16** drift de comentarios | `resolveExpenseAccountIds` (mapeo exacto `LANDED_COST/PURCHASES`, sin respaldo genérico desde T248); `accounting-settings.util.ts` (mapeo del signo → Ajustes legacy → histórico) | Solo docstrings; no cambia comportamiento |

**Mensajes:** el validador central responde **400** con el contexto y la cuenta:
«<contexto>: la cuenta <código> — <nombre> es agrupadora / está inactiva / está bloqueada / es de
tipo X, pero se requiere una cuenta de tipo …» o «<contexto>: la cuenta contable <id> no existe en el
plan de cuentas de esta empresa o pertenece a otra empresa». Los contextos de T1215 nombran la
línea/documento y el campo (p. ej. «La línea 2 del extracto EXT-… (campo accountId)», «El indicador
de impuesto «IVA13» (campo salesAccountId)», «La cuenta de pérdida por diferencia de cambio (mapeo
EXCHANGE_LOSS en Configuración → Mapeos contables)»). Los mensajes de moneda capturada son los de
`assertAccountAcceptsCurrency` (cuenta configurada en una moneda que el documento no admite).
**Límites:** ver §10 y el plan §8.4 (naturaleza incompatible en E6–E8 ⇒ fallback; moneda fuera del
validador central en E10–E14; sin backfill; E13 sin `TAX_INPUT` declarado y exentos sin cuentas).
**Actualizado en T1216:** la **provisión estimada** quedó implementada en su primera versión
(cuenta `accrualAccountId` por tipo; ver **§2.10**).

### 2.10 Cuenta de provisión de costos estimados de importación (T1216)

> **Cuándo aplica.** Solo si va a capturar **costos estimados de importación** en la **Recepción de
> Compra (FRC)** (flete, seguro, aduana, agente…) para devengar el costo antes de que llegue la
> factura real. Es **opcional** (opt-in por tipo de gasto): sin `accrualAccountId`, el tipo no se
> ofrece en la recepción y nada cambia. No confundir con el **clearing** (§2.5): la **provisión** es
> «costo estimado pendiente de factura» (se acredita al devengar y se debita al regularizar); el
> **clearing** es «gasto real facturado pendiente de capitalizar».

**Qué es.** Cuenta de **pasivo (`LIABILITY`)** que se **acredita** al confirmar la recepción con
costos estimados: el **PDE estimado** (`isEstimate=true`, `status=APPLIED`) debita Inventario/COGS y
acredita esta cuenta (**Dr Inventario/COGS · Cr Provisión**). Cuando se aplica el **PDE final** con
los costos reales, el estimado se anula (Dr Provisión / Cr Inventario-COGS) y el real se aplica
contra clearing o gasto: la provisión queda en **0** y el Inventario/COGS al costo real. También se
puede anular el estimado manualmente (`POST /landed-costs/:id/cancel`, motivo): revierte el devengo.

**Dónde se configura.** En **Configuración → Tipos de Gasto de Importación** (`/landed-cost-types`),
en el campo **«Cuenta de provisión de costos estimados (opcional)»** de cada tipo (alta y edición; la
lista muestra la columna **«Cuenta de provisión de costos estimados»**, `código — nombre` o «—»). El
selector solo ofrece cuentas **`LIABILITY` activas**; para quitarla se elige la opción vacía («Sin
cuenta de provisión (no disponible para costos estimados)»), que envía `accrualAccountId: null`. No
se configura en Mapeos contables, ni en el artículo, ni en el proveedor.

**Requisitos de la cuenta** (400 accionable al guardar el tipo; el devengo revalida dentro de la
tx):

- existe en la empresa, está **activa**, **no bloqueada** y es **de detalle**;
- naturaleza **`LIABILITY`** (p. ej. «Provisión de costos estimados de importación», «Costos de
  importación por aplicar»);
- **distinta** de la cuenta de gasto del tipo (`accountId`) y de la de tránsito/clearing
  (`clearingAccountId`). Si cambia cualquiera de las tres, se revalidan las relaciones cruzadas;
- `null`/ausente = tipo no disponible para estimados (opt-out). Sin default, seed ni backfill.

**Mensajes 400:** «La cuenta de provisión de costos estimados no puede ser la misma que la cuenta de
gasto del tipo: …»; «…no puede ser la misma que la cuenta de tránsito/clearing del tipo: …»; «La
cuenta de tránsito/clearing no puede ser la misma que la cuenta de provisión de costos estimados del
tipo: …»; «La cuenta de provisión de costos estimados <código> — <nombre> es de tipo <TIPO>: la
cuenta de provisión de costos estimados debe ser una cuenta de pasivo (LIABILITY). …»; cuenta
inexistente/ajena/agrupadora/inactiva/bloqueada → 400 con «de provisión de costos estimados».

**Flujo con provisión configurada en un tipo (ejemplo: estimado 300, real 420; sin IVA):**

| Documento / línea | Asiento | Nota |
|---|---|---|
| **Confirmar recepción** (10 u @ 100 = 1.000) | Dr Inventario 1.000 / Cr GRIR (o ALLOCATION) 1.000 | asiento normal de la recepción |
| **PDE estimado** (misma transacción; `isEstimate=true`, `APPLIED`) | Dr Inventario 300 (+ Dr COGS si vendido) / **Cr Provisión 300** | valorización estimada: Inventario 1.300 (10 u @ 130) |
| **FCP real del flete** (420) | Con clearing: **Dr clearing 420** / Cr CxP. Sin clearing: Dr cuenta de gasto 420 / Cr CxP | **no cancela la provisión**; IVA a crédito como siempre |
| **Aplicar PDE final** (`isEstimate=false`, `estimateId`) | 1) anula estimado: Dr Provisión 300 / Cr Inventario (o COGS) 300 · 2) aplica real: Dr Inventario 420 (+ COGS) / **Cr clearing 420** (o Cr gasto) | **provisión 300−300=0**, **clearing 420−420=0**, Inventario 1.420 (10 u @ 142) = costo real |
| **Real menor** (300 → 180) | 1) Dr Provisión 300 / Cr Inventario 300 · 2) Dr Inventario 180 / Cr clearing 180 | Inventario 1.180 (118/u), provisión y clearing 0; la diferencia va a Inventario/COGS (no a resultado) |
| **Anular el estimado** (manual, motivo) | Dr Provisión 300 / Cr Inventario (o COGS + D8) 300 | revierte devengo y valoración (Inventario vuelve a 1.000); queda `CANCELLED` y sale del reporte |
| **Anular la recepción** con estimado APPLIED | **bloqueado** (400 «…tiene el Precio de Entrega PDE-… aplicado…») | primero se anula el estimado |
| **Recepción sin estimado / FCP directa / PDE manual** | flujo actual | sin PDE estimado ni provisión |

**Detalle contable completo, contrato y límites:**
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.i**; manual
[`07-compras.md`](../user-manual/07-compras.md) **§9.7**; plan
[`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10**.

**Reporte (ampliado en T1217).** `GET /reports/landed-cost-provisions` y la sección **«Provisiones de
costos estimados»** en **Informes → Reportes → «Saldos de tránsito / clearing»**
(`/reports/landed-cost-clearing`) listan los PDE estimados vigentes (`isEstimate=true`, `APPLIED`)
con la cuenta de provisión real que acreditaron, el total pendiente (`pendingAmountBase`) y el
desglose por tipo (`byType`); desde T1217 la pantalla expone **filtros de Tipo de gasto y
Proyecto**, muestra el **origen** (Recepción `REC-…` o **FCP directa** `FCP-…`) y el badge «Modo
variación», agrega el **historial «Estimado vs real (regularizados)»** (`settled[]`, con `varianceMode`,
`estimatedBase`, `actualBase`, `differenceBase`, `varianceBase`), el resumen
`settledEstimates`/`settledVarianceBase` y un **CSV propio** de provisiones
(`provisiones-costos-importacion-<from>-<to>.csv`). Filtros `from`/`to`/`branchId`/`expenseTypeId`/
`projectId` (los cinco acotan pendientes **y** regularizados; en `settled[]` el tipo incluye finales
cuyo estimado o final tenga una línea del tipo). Vacío → 200 con listas vacías y la nota «No hay
provisiones de costos estimados pendientes en el filtro.». El informe no pagina (lee todo el universo
filtrado). **Límites:** ver **§2.11** y §10.

---

### 2.11 Cuenta de variación P&L, plantilla y modo variación (T1217)

> **Cuándo aplica.** Si quiere que la diferencia entre el costo **estimado** y el **real** vaya a
> **resultado** (en vez de ajustar Inventario/COGS) y que el inventario/COGS quede al **estimado**.
> Sigue siendo **opt-in por tipo de gasto**: sin `varianceAccountId` en ningún tipo del estimado rige
> el modo estándar T1216 (§2.10); si **todos** los tipos del estimado la tienen, aplica el **modo
> variación**. No se puede mezclar (unos tipos con variación y otros sin): el estimado se rechaza con
> **400**.

**Cuenta: `LandedCostType.varianceAccountId` (opcional).** Se configura en **Configuración → Tipos
de Gasto de Importación** (`/landed-cost-types`), campo **«Cuenta de variación P&L (opcional)»**
(`data-testid="landed-cost-type-variance-account"`), junto a la cuenta de provisión y a la
plantilla. El selector solo ofrece cuentas **`EXPENSE` o `COST` activas**; la opción vacía envía
`varianceAccountId: null` («Sin cuenta de variación (modo estándar)»). La lista muestra la columna
**«Cuenta de variación P&L»** (`código — nombre` o «—»). El **CSV** del maestro no transporta esta
cuenta (ni la plantilla): conserva la existente y los códigos nuevos nacen `null`/`NONE`.

**Requisitos de la cuenta** (400 accionable al guardar el tipo; se revalida dentro de la tx al crear/
aplicar el estimado):

- existe en la empresa, está **activa**, **no bloqueada** y es **de detalle**;
- naturaleza **`EXPENSE` o `COST`** (cuenta de resultado); una cuenta de activo/pasivo/ingreso/patrimonio
  no sirve;
- **distinta** de la cuenta de gasto (`accountId`), de la de tránsito/clearing (`clearingAccountId`)
  y de la de provisión (`accrualAccountId`). Si cambia cualquiera de esas cuentas, se revalidan las
  relaciones cruzadas;
- `null`/ausente = sin variación. Sin default, seed ni backfill.

**Mensajes 400:** «La cuenta de variación P&L no puede ser la misma que la cuenta de gasto del
tipo: …»; «…la misma que la cuenta de tránsito/clearing del tipo: …»; «…la misma que la cuenta de
provisión de costos estimados del tipo: …»; «La cuenta de variación P&L <código> — <nombre> es de
tipo <TIPO>: la cuenta de variación P&L debe ser de resultado de gasto o costo (EXPENSE o COST).
Elija una cuenta de resultado o deje la cuenta de variación vacía.»; cuenta
inexistente/ajena/agrupadora/inactiva/bloqueada → 400 con el contexto «de variación P&L». En el
formulario, validaciones cruzadas simétricas: la cuenta de gasto, la de tránsito/clearing y la de
provisión no pueden ser la misma que la de variación (y viceversa).

**Política homogénea (400 de mezcla).** Al crear/aplicar un estimado se miran los tipos usados:
**todos** con `varianceAccountId` → `varianceMode=true`; **ninguno** → `varianceMode=false` (modo
estándar T1216); **alguno sí y otro no** → **400** literal «Los tipos de un costo estimado deben usar
la misma política de variación: todos con cuenta de variación P&L o todos sin ella. Tipos con
variación: <codes>; sin variación: <codes>.». Cada línea del estimado guarda el **snapshot**
`LandedCostExpense.varianceAccountId` del tipo (la historia manda si el maestro cambia después).

**Flujo contable con variación (ejemplo: mercadería 10 u @ 100 = 1.000; estimado 150; real 180; sin
IVA):**

| Documento / línea | Asiento | Nota |
|---|---|---|
| **Confirmar recepción** | Dr Inventario 1.000 / Cr GRIR (o ALLOCATION) 1.000 | asiento normal de la recepción |
| **PDE estimado** (`isEstimate=true`, `APPLIED`, `varianceMode=true`) | Dr Inventario 150 / **Cr Provisión 150** | inventario 1.150 (10 u @ 115) |
| **FCP real del flete** (180) | Con clearing: Dr clearing 180 / Cr CxP (+ IVA); sin clearing: Dr gasto 180 / Cr CxP | **no toca la provisión** |
| **Aplicar PDE final** (`varianceMode=true`) | **Dr Provisión 150 + Dr Variación P&L 30 / Cr clearing (o gasto) 180** | **asiento único**; inventario sigue 1.150; variación +30; estimado queda `SETTLED` |
| **Real menor** (150 → 120) | Dr Provisión 150 / **Cr Variación P&L 30** / Cr clearing 120 | inventario sigue 1.150; variación −30; estimado `SETTLED` |
| **Real = estimado** (150) | Dr Provisión 150 / Cr clearing 150 | `varianceTotal=0`; sin línea de variación |
| **Anular el PDE final en modo variación** (motivo) | reversa del asiento **único** de regularización | el estimado `SETTLED` vuelve a **`APPLIED`** (revive como provisión); sin tocar stock/recepción/factura ni D8 |
| **Anular el estimado `SETTLED`** | **400** «El Precio de Entrega estimado <CODE> ya fue regularizado por el PDE final <FINAL>; anule primero el PDE final.» | primero se anula el final |
| **Modo estándar** (ningún tipo con `varianceAccountId`) | T1216: anula estimado + aplica real | Inventario/COGS al **costo real**; `varianceTotal=0` |

**Totales del final en modo variación:** `expenseTotalBase`/`expenseTotal` = gasto real;
`capitalizedTotal` y `cogsTotal` = los del **estimado**; `varianceTotal = actualBase − estimateBase`
(puede ser negativo o 0); `varianceMode=true`; `estimateId` del estimado; `status=APPLIED`. El
estimado queda `SETTLED` con `settledAt`/`settledById`/`settledByLandedCostId`, sin tocar su asiento
ni totales. **F4** publica `varianceTotal` y la identidad `expenseTotalBase = capitalizedTotal +
cogsTotal + varianceTotal`; los estimados (`isEstimate=true`, también `SETTLED`) siguen fuera.

**Plantilla de costo estimado por tipo.** Campo **«Plantilla de costo estimado»**
(`landed-cost-type-estimate-mode`: `NONE` = sin plantilla, `FIXED` = importe fijo en la moneda del
documento, `PERCENT_VALUE` = % del valor de la mercadería) y **valor**
(`landed-cost-type-estimate-value`, visible si el modo no es `NONE`). Validaciones (400): `FIXED`
requiere valor > 0 y ≤ 9.999.999.999,99; `PERCENT_VALUE` > 0, ≤ 100 y hasta 4 decimales; `NONE`
limpia el valor (`estimateDefaultValue=null`); `undefined` en PATCH conserva; pasar a `NONE` limpia.
Es **solo precarga**: la UI ofrece **«Agregar costos sugeridos»** en la recepción y en el Pedido de
Compra (una línea por tipo ACTIVE con provisión y plantilla ≠ `NONE` que no esté ya cargado;
`FIXED` = el valor; `PERCENT_VALUE` = `round((valor/100) × subtotal de mercadería, 2)`; descripción =
nombre del tipo; método = default del tipo; editable/borrable). El backend no calcula plantillas ni
contabiliza por ellas. Si no hay subtotal > 0, los tipos porcentuales se omiten con aviso.

**Orden de configuración (cuenta de provisión → cuenta de variación → plantilla → tipo → uso):**

1. Cree en el plan la **cuenta de provisión** `LIABILITY` (si va a estimar; §2.10);
2. cree la **cuenta de variación P&L** `EXPENSE`/`COST` (si quiere modo variación; distinta de
   gasto, clearing y provisión);
3. (opcional) defina la **plantilla** del tipo (`FIXED`/`PERCENT_VALUE`) — solo precarga;
4. configure en cada tipo de gasto las cuentas y la plantilla, y use el tipo en la recepción
   (`Costos estimados de importación` → «Agregar costos sugeridos» o a mano), en el **Pedido de
   Compra** (misma sección, se copia a la recepción) o en un **DRAFT de FCP directa**
   (**Copiar a → Precio de Entrega** → gastos estimados manuales → **Aplicar estimado**);
5. aplique el **PDE final** de la misma recepción/FCP: en modo variación el estimado queda
   `SETTLED` y la diferencia va a variación; en modo estándar se anula y el inventario queda al real.

**Errores típicos de T1217:**

| Síntoma | Causa | Solución |
|---|---|---|
| **400** al guardar el tipo por la cuenta de variación | no es `EXPENSE`/`COST` activa, de detalle, no bloqueada, o es la misma que gasto/clearing/provisión | Elija una cuenta de resultado distinta o deje la variación vacía (modo estándar) |
| **400** «Los tipos de un costo estimado deben usar la misma política de variación: …» | el estimado mezcla tipos con y sin `varianceAccountId` | dé variación a **todos** los tipos del estimado o quítesela a todos (un solo modo por estimado) |
| **400** «La línea de gasto N está trazada a una factura real…» al pulsar **Aplicar estimado** | el DRAFT tiene gastos traídos de la FCP real (p. ej. «Cargar gastos del proyecto» con traza) | quite la traza o use «Aplicar costeo»; para el estimado cargue gastos estimados **manuales** sin `purchaseInvoiceId` |
| **400** «El tipo de gasto X — Y no tiene cuenta de provisión…» / «…está inactivo…» en `apply-estimate` o en la recepción | el tipo del gasto no tiene `accrualAccountId`, está inactivo o es ajeno | configure la provisión o quite el gasto; el alta es atómica |
| **400** «El origen del Precio de Entrega ya tiene un costo estimado vigente (…): no se puede aplicar otro estimado sobre el mismo origen.» | ya hay un estimado `APPLIED` para esa recepción/FCP | use el estimado vigente o anúlelo con motivo antes de aplicar otro |
| **400** «En modo variación, el PDE final solo puede regularizar tipos ya estimados; faltan tipos o hay tipos nuevos: …» | el final en modo variación trae una línea sin tipo o un tipo que no estaba en el estimado | complete el tipo en cada gasto y use solo tipos estimados (los estimados ausentes se tratan como real 0) |
| **400** «El Precio de Entrega estimado <CODE> ya fue regularizado por el PDE final <FINAL>; anule primero el PDE final.» | intentó anular un estimado `SETTLED` | anule primero el PDE final (lo devuelve a `APPLIED`) y luego el estimado |
| **400** «…está inactivo…»/«El pedido de compra admite como máximo 50 costos estimados…»/importe ≤ 0 al guardar el PO | tipo sin provisión/inactivo, más de 50 líneas o importe inválido en `estimatedCosts` | corrija la línea; el PO no se crea/modifica a medias |
| **400** «La plantilla de costo estimado «Importe fijo» requiere un valor mayor a 0…» / «…% del valor de la mercadería…» | `estimateDefaultValue` ausente o fuera de rango para el modo | cargue un valor > 0 (y ≤ 9.999.999.999,99 fijo; ≤ 100 y ≤ 4 decimales porcentual) o pase la plantilla a `NONE` |
| No aparece **«Agregar costos sugeridos»** o está deshabilitado | ningún tipo con provisión tiene plantilla ≠ `NONE`, o (en recepción) no hay subtotal de mercadería > 0 para los porcentuales | configure la plantilla en el tipo; cargue líneas de mercadería; use «+ Agregar costo estimado» a mano |
| La **variación** no aparece o el inventario no queda al estimado | el estimado se creó en **modo estándar** (algún tipo sin `varianceAccountId`), o se anuló el PDE final | verifique que **todos** los tipos del estimado tengan cuenta de variación; el modo se congela al crear el estimado |
| El final en modo variación no cambia el inventario aunque el real sea distinto | es lo esperado: la diferencia va a variación P&L y el inventario/COGS queda al estimado | si se requiere ajustar la existencia, use una G2 manual; límite declarado |
| El estimado no aparece en pendientes y sí en «Estimado vs real (regularizados)» | el final en modo variación lo dejó `SETTLED` | es lo esperado: `SETTLED` no es pendiente; aparece en el historial (`settled[]`) |

**Referencias:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.i–§7.j**; manual
[`07-compras.md`](../user-manual/07-compras.md) **§9.7**; plan
[`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10.11**.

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
- **Cobertura de parametrización (T1213):** arriba del listado, la tarjeta homónima resume roles por
  documento y cuentas de maestros. Los documentos antes invisibles (activos fijos, precio de
  entrega, extracto bancario, comisiones, notas de débito, apertura y cierre) ya tienen tarjeta y
  placeholder creable; las etiquetas vienen del catálogo del backend. Detalle en **§2.7**.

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

> **La cuenta de tránsito/clearing no se decide aquí.** «Fijar Cuenta de Mayor según» elige de dónde
> salen las cuentas **de artículo** (inventario, COGS, ingreso, compras, contrapartidas…). La cuenta
> de tránsito/clearing de un gasto de importación es un dato del **tipo de gasto** (§2.5), no del
> artículo ni de su almacén: no se hereda del nivel del artículo y no se captura en la línea para
> elegirla (la línea captura la cuenta de **gasto** del tipo; el motor la sustituye por la de
> clearing si el tipo la tiene configurada). Tampoco es un rol de `AccountMapping`.
>
> **La apertura y el cierre tampoco se deciden aquí.** Las **5 cuentas de apertura/cierre** (E1/E2,
> §2.6) son **mapeos de documento** (`OPENING_BALANCE` / `YEAR_CLOSING`, pestaña **General**), no
> cuentas de artículo: «Fijar Cuenta de Mayor según» no las toca.

---

## 5. Orden de parametrización (con verificación en cada paso)

El orden importa: cada paso supone que el anterior está bien. **No avance sin cerrar el anterior.**

### Paso 1 — Plan de cuentas

Debe existir y tener las cuentas con su **naturaleza correcta** (`ASSET`, `LIABILITY`, `EQUITY`,
`INCOME`, `COST`, `EXPENSE`). La naturaleza no es decorativa: el sistema la usa para **avisar**
cuando un mapeo apunta a una cuenta que no corresponde al rol.

> **Verificar**: la cuenta que usará como ingreso debe ser `INCOME`; la de costo, `COST` o
> `EXPENSE`; la de inventario, `ASSET`; la de proveedores, `LIABILITY`. Si va a usar **cuenta de
> tránsito/clearing** de importación (Paso 6.b), cree una cuenta de **balance** (`ASSET` o
> `LIABILITY`), de detalle y activa, distinta de la cuenta de gasto (p. ej. «Mercaderías en
> Tránsito»).

### Paso 2 — Gestión contable

Año fiscal **abierto** y **períodos** que cubran las fechas de los documentos. Un período cerrado
detiene la contabilización con un error explícito.

### Paso 3 — Mapeos contables (**cuentas de documento**)

Cargue aquí **solo** las cuentas de documento: banco, caja, tarjeta, IVA débito, IVA crédito,
redondeos, retenciones, y las cuentas de cabecera. **No** cargue aquí cuentas de artículo: el motor
no las consulta y la pantalla se lo advierte.

Incluya, si su plan lo requiere, las **5 filas de apertura y cierre** (`OPENING_BALANCE` /
`YEAR_CLOSING`, roles `INVENTORY_OPENING`, `RETAINED_EARNINGS`, `ACCUMULATED_LOSS`) en la pestaña
**General** (§2.6). Un tenant nuevo las recibe en la plantilla; uno existente que no las tenga cae
al **código legado** (`3.1.4.01.001`, `3.1.3.02.001/002`). Si su plan no usa esos códigos, créelas
aquí con cuentas `EQUITY` activas, de detalle y no bloqueadas.

> **Verificar**: cada fila del grupo de documento tiene una cuenta y la insignia **«Se toma del
> artículo»** aparece solo donde corresponde. La cuenta de **tránsito/clearing** de importación
> **no** se carga aquí: va en el **tipo de gasto** (Paso 6.b).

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

### Paso 6.b — Tipos de gasto de importación (cuenta de gasto y clearing opcional)

Si va a usar **Precio de Entrega** (importación), cargue en **Configuración → Tipos de Gasto de
Importación** cada tipo (flete, seguro, aduana, agente…):

1. La **cuenta de gasto** (`accountId`): la cuenta de **resultado** que se debita en la FCP del
   servicio y que el PDE acredita al capitalizar (si no hay clearing). Debe existir, estar activa,
   no bloqueada y ser de detalle.
2. **Opcional — «Cuenta de tránsito / clearing»** (`clearingAccountId`): una cuenta de **balance**
   (`ASSET`/`LIABILITY`), de detalle, activa, **distinta** de la cuenta de gasto. Si la define, la
   FCP del gasto debita el clearing y el PDE lo acredita (ver §2.5). Déjela **vacía** si quiere el
   comportamiento actual (FCP Dr gasto · PDE Cr gasto).
3. **Opcional — «Cuenta de provisión de costos estimados»** (`accrualAccountId`): una cuenta de
   **pasivo (`LIABILITY`)**, de detalle, activa, no bloqueada, **distinta** de la de gasto y de la
   de tránsito/clearing. Si la define, el tipo puede usarse en los **costos estimados de
   importación** capturados en la Recepción de Compra: al confirmar se devenga **Dr Inventario/COGS
   · Cr Provisión** y el PDE final la regulariza (ver §2.10 y cap. 07 §9.7). Déjela **vacía** si no
   quiere costos estimados para ese tipo (opt-out; no hay default ni seed).
4. **Sin ambigüedad**: si dos tipos **activos** comparten la misma cuenta de gasto, deben usar la
   misma cuenta de tránsito/clearing (o ninguno). El alta/edición lo valida con **400**.
5. El **CSV** del maestro (Exportar/Importar) **no** lleva el clearing **ni** la cuenta de
   provisión: la importación conserva los que ya tenía cada tipo y los códigos nuevos nacen sin
   ellos. Configúrelos por la pantalla/API y, si importa un CSV que cambia cuentas o estados, revise
   que no queden dos tipos activos con la misma cuenta de gasto y clearing distinto (el motor no
   elige a ciegas: no rutea).

> **Verificar**: en la lista de tipos, la columna **«Cuenta de tránsito / clearing»** muestra
> `código — nombre` en los tipos que la tienen y «—» en los que no; el formulario muestra la ayuda
> «Si definís una cuenta de tránsito/clearing, las facturas de compra del gasto se debitan a esta
> cuenta y el Precio de Entrega la acredita al aplicar…». Prueba de humo: FCP de servicio del tipo
> → **Dr clearing**; PDE que capitaliza esa línea → **Cr clearing**; saldo del clearing = **0**.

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
8. **Importación con clearing** (si lo configuró) — FCP de servicio: **Dr cuenta de tránsito** (no
   la de gasto); PDE aplicado sobre esa línea: **Dr Inventario/COGS / Cr cuenta de tránsito**; el
   saldo del clearing queda en **cero** y en resultado no queda gasto por ese costo.
9. **Costos estimados de importación** (si configuró una cuenta de provisión, §2.10): recepción con
   un costo estimado → al confirmar, **Dr Inventario/COGS / Cr Provisión** (PDE estimado
   `APPLIED`); FCP real y **PDE final** con los costos reales → el estimado se anula y queda
   **provisión 0**, clearing 0 e **Inventario/COGS al costo real**; anular el estimado revierte el
   devengo. Una recepción sin estimado y una FCP directa no cambian.
10. **Apertura y cierre** — cargue un saldo inicial de inventario: **Dr Inventario / Cr** la cuenta
   de `OPENING_BALANCE / INVENTORY_OPENING` (la mapeada o, si no hay fila, la legada
   `3.1.4.01.001`); genere la apertura de ejercicio: el resultado va a
   `OPENING_BALANCE / RETAINED_EARNINGS` (ganancia) o `ACCUMULATED_LOSS` (pérdida); genere el
   cierre: el neto va a `YEAR_CLOSING / RETAINED_EARNINGS` o `ACCUMULATED_LOSS`. Si su plan usa
   otros códigos, configúrelos en **General** antes de emitir.

**Cómo se lee un asiento** (y qué se busca): que **cuadre** es lo mínimo; lo que se revisa es
**la naturaleza de cada cuenta** y que **ninguna sea de relleno**. Un asiento puede cuadrar y estar
mal.

---

### Paso 8 — Cobertura de parametrización (autodiagnóstico, T1213)

Con la parametrización cargada, abra **Configuración → Mapeos contables** (`/account-mappings`) y
lea la tarjeta **«Cobertura de parametrización»** (solo lectura; arriba del listado). No bloquea la
pantalla ni el guardado: si tarda, muestra «Cargando cobertura de parametrización…»; si falla, se
oculta.

1. **Roles por documento:** *Faltan por mapear* debería quedar en **0** (o explicar cada faltante).
   Un rol **de artículo/socio/indicador** sin fila no cuenta como faltante: lo resuelve su maestro.
   Un rol **`mappingOnly`** (banco, caja, IVA, redondeos, retención, apertura/cierre…) sin fila
   activa sí; ojo con `LEGADO`: las filas de apertura/cierre sin mapeo pero con la cuenta legada
   válida **no** son faltantes.
2. **Documentos con roles faltantes:** cada fila dice el documento, el rol, el estado (*Sin mapeo*,
   *Mapeo inactivo*, *Cuenta inválida*) y el botón **«Ver en <pestaña>»**; úselo, corrija la fila
   (o cree el mapeo en el placeholder) y vuelva a mirar la tarjeta.
3. **Cuentas en maestros:** revise los grupos con *Faltan N* (cuentas bancarias, categorías de
   activo fijo, tipos de retención, tipos de gasto de importación, indicadores de impuesto
   gravados, socios con cuentas genéricas, recursos de producción). El enlace de cada tarjeta abre
   el maestro; la nota de cada grupo dice qué se considera «configurado». Las variantes M/N–M/E de
   socios y las cuentas opcionales (clearing, retención sufrida, baja de activos) **no** se cuentan
   como faltantes: son informativas. La tarjeta **no corrige** el maestro; abra su pantalla para
   completar la cuenta. Desde **T1214** (§2.8) los maestros principales ya **no guardan** una cuenta
   agrupadora/inactiva/bloqueada/ajena ni de naturaleza incorrecta (400 accionable al guardar), y
   los asientos validan sus líneas; la cobertura no reemplaza esa validación.
4. **Cerrar el ciclo:** cuando *Faltan por mapear* sea 0 y los maestros con cuentas obligatorias
   estén completos, la parametrización contable está cubierta. Si un documento falla al
   contabilizar con un **400** que nombra una fila, vuelva aquí: la cobertura debe mostrarla en
   `FALTA`, `INACTIVO` o `INVALIDO`.

---

## 6. Qué valida el sistema, y qué solo avisa

| Mecanismo | Qué hace | Dónde se ve |
|---|---|---|
| **Sin respaldo (T248)** | si la cuenta no está en el nivel que el artículo declara, **falla** y nombra el campo a configurar | al contabilizar |
| **Aviso de naturaleza (T803)** | si el mapeo apunta a una cuenta de naturaleza equivocada para el rol, **avisa con el tipo esperado** y **permite guardar** | al crear/editar un mapeo |
| **Cuenta sugerida (T815)** | sugiere la cuenta de buena práctica para el rol, con su razón | al crear/editar un mapeo |
| **Origen del rol (T816/T817)** | dice si la cuenta es **de documento** o **de artículo**, y en este caso que el mapeo es **respaldo** | fila del mapeo |
| **Ayuda por rol (T817)** | «Cuándo se usa · Dónde aparece» | fila del mapeo |
| **Alta/edición del tipo de gasto (T1212)** | **bloquea con 400** si la cuenta de tránsito/clearing no existe en el tenant, está inactiva/bloqueada, es agrupadora, es igual a la cuenta de gasto, no es ASSET/LIABILITY, o si deja **ruteo ambiguo** entre dos tipos activos con la misma cuenta de gasto | al guardar el tipo de gasto |
| **Alta/edición del tipo de gasto — cuenta de provisión (T1216)** | **bloquea con 400** si `accrualAccountId` no existe en el tenant, está inactiva/bloqueada, es agrupadora, no es **LIABILITY**, o es igual a la cuenta de gasto o a la de tránsito/clearing (se revalida cualquiera de las tres relaciones cruzadas) | al guardar el tipo de gasto; la ayuda del campo lista solo cuentas `LIABILITY` activas (§2.10) |
| **Recepción con costos estimados (T1216)** | **bloquea con 400 atómico** si un tipo no existe/es de otro tenant, está inactivo, o **no tiene `accrualAccountId`**; `amount ≤ 0`, método inválido o más de 50 líneas → 400; si la cuenta de provisión dejó de ser usable, el devengo responde 400 y revierte todo (sin recepción, stock, asiento, PDE ni línea) | al crear/confirmar la recepción; el estimado se devenga al confirmar (PDE estimado `APPLIED`, Dr Inventario/COGS · Cr Provisión) y se regulariza al aplicar el PDE final (provisión 0, clearing 0, Inv/COGS reales) |
| **Al contabilizar con clearing (T1212)** | **bloquea con 400** si la cuenta de tránsito dejó de ser usable (inactiva/bloqueada/agrupadora/naturaleza) o no admite la moneda del documento; **no** cae en silencio a la cuenta de gasto | al confirmar FCP/FRC/NC (la devolución logística no usa clearing) |
| **Apertura/cierre paramétricos (T1213)** | **bloquea con 400** si la fila activa de `OPENING_BALANCE`/`YEAR_CLOSING` apunta a una cuenta inexistente, inactiva, bloqueada, agrupadora o que no es **`EQUITY`**; sin fila activa valida la cuenta legada; sin mapeo ni legado → **400 accionable** que nombra la fila, el código legado y «Configuración → Mapeos contables» | al abrir saldos iniciales, generar la apertura o el cierre |
| **Cobertura de parametrización (T1213)** | **solo lectura**: publica estados (`MAPEADO`/`LEGADO`/`FALTA`/`INACTIVO`/`INVALIDO`/`RESUELTO_POR_MAESTRO`/`OPCIONAL`) y faltantes de maestros; **no bloquea ni corrige** | tarjeta «Cobertura de parametrización» en `/account-mappings` |
| **Alta/edición de maestros de cuentas (T1214)** | **bloquea con 400** si la cuenta no existe en el tenant, es agrupadora, está inactiva/bloqueada o no es de la naturaleza esperada: categorías de activo (`ASSET`/`ASSET`/`EXPENSE\|COST`; baja `INCOME`/`EXPENSE\|COST`), cuentas bancarias (`ASSET\|LIABILITY`), tipos de retención (`LIABILITY`/`ASSET`) y `contraAccountId` del alta de activo (cualquier cuenta imputable) | al guardar el maestro |
| **Asientos manuales y `persistManualJournalEntry` (T1214)** | **bloquea con 400** si una línea (o contra-cuenta) usa una cuenta inexistente/ajena, agrupadora, inactiva o bloqueada; **sin** exigir naturaleza; también en borradores; nombra el asiento y la línea | al crear/editar un asiento manual o al persistir un asiento automático |

**Ninguno de estos avisos bloquea salvo el primero, los del clearing, los de apertura/cierre y las
validaciones de cuentas de maestros/asientos de T1214.** La razón: la decisión de plan de cuentas es
del negocio; el sistema informa, no sustituye al contador. En cambio, el clearing es una cuenta
**puente** que debe volver a cero, las cuentas de apertura/cierre son el destino del resultado y una
cuenta **agrupadora/inactiva/bloqueada/ajena** en un maestro o en una línea no es imputable: si no
son usables, o si el débito de la FCP no sabría a qué cuenta ir, el sistema **falla con un mensaje
accionable** en vez de dejar un saldo abierto, omitir una pata o escribir una cuenta inválida. Los
mapeos siguen con **aviso** de naturaleza (T803), no bloqueo.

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
| **400** «La cuenta de tránsito/clearing no puede ser la misma que la cuenta de gasto del tipo…» | se eligió la misma cuenta para gasto y clearing | elija una cuenta de **balance** distinta (p. ej. «Mercaderías en Tránsito») o deje el clearing vacío |
| **400** «…es de tipo INCOME/EXPENSE/EQUITY: la cuenta de tránsito/clearing debe ser de activo o pasivo…» | la cuenta puente no es de balance | use una cuenta `ASSET` o `LIABILITY` de detalle; el clearing no es una cuenta de resultado |
| **400** «La cuenta de tránsito/clearing … está bloqueada o inactiva / es agrupadora / no existe en este tenant» | la cuenta no es imputable o no es de la empresa | active/desbloquee la cuenta, elija una de detalle o cree la cuenta en el plan de la empresa |
| **400** «Ruteo ambiguo: el tipo de gasto activo X ya usa la cuenta de gasto N pero …» | dos tipos **activos** comparten cuenta de gasto y tienen clearing distinto (o uno no tiene) | use cuentas de gasto distintas, la **misma** cuenta de tránsito en ambos, o inhabilite uno de los tipos |
| La **FCP del gasto** sigue debitando la cuenta de gasto aunque configuré clearing | la FCP se posteó **antes** de configurar el clearing (histórico), el tipo está **inactivo**, la línea es **inventariable**, o el CSV dejó ruteo ambiguo (el motor no elige a ciegas) | el clearing rutea solo **FCP nuevas** de líneas de **servicio** de un tipo **ACTIVE** con clearing y sin ambigüedad; revise el tipo/estado/línea y el maestro tras un CSV |
| El **PDE** acredita la cuenta de gasto y no el clearing | la FCP de origen es histórica (debitó gasto), el gasto no está trazado a la línea de la FCP, o la línea es de mercadería | es lo esperado si la FCP debitó gasto: el PDE **espeja el débito real**. Si la FCP sí debitó clearing, revise la traza `purchaseInvoiceItemId` y que la línea sea de servicio |
| El **saldo de la cuenta de tránsito** no queda en cero | falta aplicar el PDE que capitaliza, la línea no está trazada, hay una **ND** (no rutea) o una NC de servicio sin postear (la devolución es logística y no rutea) | aplique el PDE sobre la línea trazada; emita la NC; si persiste, concilie por el mayor: débitos FCP/FRC − créditos PDE/NC (no hay reporte dedicado: E17/C7) |
| El informe **F4** muestra la cuenta de **tránsito** en la columna de cuenta del gasto | es la cuenta realmente acreditada por el PDE | es lo esperado (T1212): `expenses[].accountId/accountCode/accountName` publica clearing para esas líneas; los importes no cambian |
| **No veo el clearing en el CSV** de tipos de gasto | el CSV no transporta la cuenta de tránsito/clearing (cabecera sin cambios) | configúrelo en el formulario del tipo (campo «Cuenta de tránsito / clearing (opcional)») o por API; el CSV conserva el clearing ya configurado |
| La **NC** de un gasto con clearing no revierte contra el clearing | la línea de la FCP no capturó `acctCode`, la factura de origen no está POSTED/trazada, o la NC no es de una línea de servicio | desde T1212 la NC de servicio **espeja el débito POSTED** de la línea de la FCP; confirme la factura de gasto y que la línea no sea inventariable |
| **400** al guardar un tipo por la **cuenta de provisión** («no puede ser la misma que la cuenta de gasto / de tránsito/clearing», «…debe ser una cuenta de pasivo (LIABILITY)», «está bloqueada o inactiva / es agrupadora / no existe») | `accrualAccountId` debe ser una cuenta **LIABILITY** activa, de detalle y no bloqueada, **distinta** de `accountId` y `clearingAccountId` (T1216) | use una cuenta de pasivo distinta (p. ej. «Provisión de costos estimados de importación») o deje la provisión vacía; §2.10 |
| **400** al crear/confirmar una recepción con costos estimados («El tipo de gasto X — Y no tiene cuenta de provisión de costos estimados configurada…», «…está inactivo…», «…no existe o no pertenece a la empresa») | el tipo elegido no está ACTIVE, es de otro tenant o no tiene `accrualAccountId`; la recepción se revierte entera (sin stock, asiento ni PDE) (T1216) | configure la cuenta de provisión en **Tipos de Gasto de Importación** o quite el costo estimado de la recepción; §2.10 y cap. 07 §9.7 |
| La **provisión** no baja con la FCP real | es lo esperado: la FCP real debita clearing (si existe) o gasto; la provisión se cancela al aplicar el **PDE final** (o al anular el estimado) | aplique el PDE final con los costos reales → provisión 0, clearing 0, Inventario/COGS reales; o anule el estimado con motivo (revierte devengo y valoración) |
| No se puede **anular la recepción** con un costo estimado | hay un **PDE estimado `APPLIED`** y rige la guarda existente (`findAppliedLandedCostForReceipt`): «…tiene el Precio de Entrega PDE-… aplicado. Anule primero el Precio de Entrega.» | anule primero el PDE estimado (`/landed-costs`, acción **Anular**, motivo obligatorio) y luego la recepción; o aplique el PDE final que lo reemplaza |
| El **informe de provisiones** sale vacío aunque hubo un estimado | el estimado ya fue **reemplazado por el PDE final** o **anulado** (`CANCELLED`), o los filtros `from`/`to` (por `postingDate`), sucursal o tipo no lo alcanzan | es lo esperado: el reporte solo publica PDE estimados **vigentes** (`isEstimate=true`, `APPLIED`); revise el filtro y el estado del PDE estimado; §2.10 y cap. 11 §5.7 |
| **400** al abrir saldos iniciales nombrando `OPENING_BALANCE / INVENTORY_OPENING`, o al generar el cierre/apertura nombrando `RETAINED_EARNINGS`/`ACCUMULATED_LOSS` | no hay fila activa ni cuenta legada válida; o el mapeo/cuenta legada apunta a una cuenta inactiva, bloqueada, agrupadora o que no es `EQUITY` | cree o corrija la fila en **Configuración → Mapeos contables → General** (Apertura / Saldos Iniciales, Cierre de Ejercicio) con una cuenta `EQUITY` activa, de detalle y no bloqueada; o cree la cuenta legada (`3.1.4.01.001`, `3.1.3.02.001/002`) — §2.6 |
| La pata del resultado de la **apertura** no aparece y el error dice «no balancea» | versión anterior a T1213 (se omitía en silencio); hoy es un **400 accionable** | actualice o configure la fila `OPENING_BALANCE / RETAINED_EARNINGS` |
| La tarjeta de **cobertura** no aparece | el backend no trae los campos extendidos, la llamada falló o está cargando | es solo lectura y no bloquea: recargue; si persiste, revise la conexión/versión del backend (no afecta a la lista ni al guardado) |
| Un documento no tiene fila y no sé dónde crearla | antes solo se dibujaban placeholders de stock | desde T1213 todos los documentos del catálogo tienen tarjeta (Ventas/Compras/Inventario/**General**) y su placeholder creable; use **«Ver en <pestaña>»** de la cobertura — §2.7 |
| **400** al guardar una categoría de activo, cuenta bancaria o tipo de retención (o la contrapartida de un alta), nombrando la cuenta | la cuenta no existe en la empresa, es agrupadora, está inactiva/bloqueada o no es de la naturaleza esperada (`ASSET`/`LIABILITY`/`EXPENSE\|COST`/`INCOME`) | elija una cuenta **imputable, activa y no bloqueada** de la naturaleza que pide el maestro; vea §2.8 |
| **400** al crear/editar un asiento manual o al postear un extracto/otro asiento automático, con «El asiento manual …, línea N» | la línea o su contra-cuenta usa una cuenta agrupadora, inactiva, bloqueada, ajena o inexistente | corrija la línea; un borrador tampoco admite una cuenta inválida; §2.8 |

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
- [ ] Si usa **importación con clearing**: cada tipo de gasto tiene su cuenta de **gasto** y, si
      corresponde, una cuenta de **tránsito/clearing** de balance (`ASSET`/`LIABILITY`), de detalle,
      activa, **distinta** de la de gasto; no hay dos tipos activos con la misma cuenta de gasto y
      clearing distinto; el CSV (que no lleva clearing) se revisó tras importar.
- [ ] Si va a capturar **costos estimados de importación (T1216)**: cada tipo que se usará tiene su
      cuenta de **provisión** (`accrualAccountId`): `LIABILITY` activa, de detalle, no bloqueada,
      **distinta** de la de gasto y de la de tránsito/clearing; se probó una recepción con estimado
      → PDE estimado `APPLIED` con Dr Inventario/COGS · Cr Provisión, y un PDE final → provisión 0,
      clearing 0 e Inventario/COGS al costo real (y el reporte de provisiones lo refleja).
- [ ] Las **5 filas de apertura y cierre** (`OPENING_BALANCE` / `YEAR_CLOSING`) tienen una cuenta
      **`EQUITY`** activa, de detalle y no bloqueada —o el plan conserva los códigos legados
      `3.1.4.01.001` / `3.1.3.02.001/002`— y un saldo inicial/apertura/cierre de prueba usa la
      cuenta mapeada (o la legada).
- [ ] La tarjeta **«Cobertura de parametrización»** no marca roles de documento faltantes y los
      maestros con cuentas obligatorias pendientes (bancos, categorías de activo, retenciones,
      gastos de importación, indicadores gravados, socios, recursos) están revisados.
- [ ] Los **nueve** documentos de la **prueba de humo** se emitieron y **se leyó su asiento** (incluida
      la importación con clearing: FCP Dr clearing · PDE Cr clearing · saldo 0, y la
      apertura/cierre contra la cuenta mapeada o legada).
- [ ] Ningún asiento de la prueba tiene cuentas de «relleno» ni de naturaleza inesperada **sin
      explicación documentada**.

---

## 9. Matriz de fuentes de cuentas de los asientos automáticos (auditoría T1212)

> **Origen.** Auditoría independiente de T1212, de solo lectura
> (`%TEMP%\purchase-audit-fase2\audit-acct-report.md` §2; 33 familias, revisada contra el árbol de
> T1212). Es el **mapa de dónde sale cada cuenta** de los asientos automáticos; las líneas de
> código de la auditoría son orientativas. Resumen de reglas: (1) **socio** →
> `ACCOUNT_RECEIVABLE/PAYABLE`/anticipos del socio → `AccountMapping(documentType, entryType)` → 400;
> (2) **artículo** (20 roles `ENTRY_TYPE_TO_ITEM_FIELD`) → cuenta capturada en la línea si es
> compatible por naturaleza → cascada según `Item.accountDeterminationLevel` (matriz
> artículo-almacén → maestro → grupo → almacén) → **400 accionable**, **sin fallback al mapeo**
> (servicios: solo campos permitidos y del maestro); (3) **impuestos** →
> `TaxIndicator.salesAccountId/purchaseAccountId` → mapeo → 400; (4) **solo mapeo** (`BANK`, `CASH`,
> `CREDIT_CARD`, redondeos, IT, retenciones, pronto pago, ICE, IVA de descuento, comisiones, FX de
> signo, `DISPOSAL_*` si la categoría no lo trae) → `AccountMapping` exacto → 400, sin respaldo
> «cualquier entryType»; (5) **variantes de moneda**: cuentas de socio y Caja cambian a su hermana
> M/E y la cuenta debe admitir la moneda; `resolveAccount` exige hoja/activa/no bloqueada.
> **T1212** agrega una fuente propia del **tipo de gasto de importación**: `clearingAccountId`
> (§2.5) sustituye a la cuenta de gasto en la línea de servicio (FCP/NC) y en la
> contrapartida del PDE.

| # | Familia / documento(s) | Débito | Crédito | Fuente de la cuenta, fallback / default |
|---|---|---|---|---|
| 1 | **Factura de Venta** (FV, FRV, POS venta, final desde FRV) | CxC; COGS (por línea); descuento cabecera (`SALES_DISCOUNT`); IVA descuento (`SALES_DISCOUNT_TAX`); redondeo (`ROUNDING_EXPENSE/INCOME`); IT (`TRANSACTION_TAX`); propina: cobro (Caja/Banco/Tarjeta); **FRV:** no COGS | Ingresos por línea (`SALES_REVENUE`, bruto−ICE); IVA (`TAX_OUTPUT`); ICE (`ICE_PAYABLE`); Inventario (`INVENTORY`); IT (`TRANSACTION_TAX_PAYABLE`); propina: `SALES_REVENUE` (doc-level) | CxC: socio → mapeo `SALE_INVOICE/ACCOUNTS_RECEIVABLE`; ingreso: capt. compatible → jerarquía `SALES_REVENUE` → (sin art.) mapeo; IVA: indicador → mapeo; `SALES_DISCOUNT`: primer art. jerarquía → mapeo si no hay art.; `SALES_DISCOUNT_TAX`, `ICE_PAYABLE`, `ROUNDING_*`, IT: mapeo; COGS/INVENTORY: jerarquía; **propina**: cobro `INCOMING_PAYMENT/CASH`, `BANK` o `CREDIT_CARD` (CASH→Caja, resto→Banco) y `SALE_INVOICE/SALES_REVENUE` doc-level (no usa `acctCode` de línea) |
| 2 | **Entrega** (DV) | COGS (por línea, costo base convertido una vez) | INVENTORY | COGS: capt. compatible → jerarquía; INVENTORY: jerarquía |
| 3 | **Nota de Crédito Venta** (NCV) | `SALES_CREDIT` (devolución sobre ventas, por línea); `TAX_OUTPUT`; INVENTORY si `returnsStock`; `SALES_DISCOUNT`/`ROUNDING_*` (plug) | CxC (deuda cubierta); `ADVANCE_RECEIVABLE` (reembolsable); COGS si `returnsStock` | `SALES_CREDIT`: capt. compatible → jerarquía `salesCreditAccountId`; `TAX_OUTPUT`: indicador → mapeo; INVENTORY/COGS: jerarquía; CxC/anticipo: socio → mapeo; plug: `SALES_DISCOUNT` (primer art.) o `ROUNDING_*` mapeo |
| 4 | **Nota de Débito Venta** (NDV, sin líneas) | CxC; `SALES_DISCOUNT`/`SALES_DISCOUNT_TAX` o `ROUNDING_EXPENSE` (plug); IT (`TRANSACTION_TAX`) | `SALES_REVENUE` (doc-level); `TAX_OUTPUT`; IT pagar | CxC: socio → mapeo; ingreso/descuento: mapeo `SALES_DEBIT_NOTE/…` (sin artículos); impuesto: indicador → mapeo; redondeo/IT: mapeo |
| 5 | **Devolución Venta** (DEV) | `SALES_RETURN` (por línea); `TAX_OUTPUT`; INVENTORY (re-ingreso, excluye servicios); plug `SALES_DISCOUNT`/`ROUNDING_*` | CxC; COGS (reversa) | `SALES_RETURN`: capt. compatible → jerarquía `returnAccountId`; impuesto: indicador → mapeo; INVENTORY/COGS: jerarquía; CxC: socio → mapeo; plug: mapeo/art. |
| 6 | **Factura de Compra** (FCP directa, FRC, FC desde recepción) | Por línea: `INVENTORY` (directa) / `GRIR` (desde recepción) / `ALLOCATION` (FRC sin recepción) / `PURCHASES` (servicio no inventariable); **T1212:** servicio con tipo+clearing → **clearing**; `PRICE_VARIANCE`; `TAX_INPUT`; `PURCHASE_DISCOUNT_TAX`; FX pérdida | `PURCHASE_DISCOUNT` (descuento cabecera); CxP (total−retenciones); `WITHHOLDING_TAX_PAYABLE` (por retención); FX ganancia | Débito ppal.: capt. compatible → jerarquía `entryType` (`ALLOCATION` literal en FRC) → **T1212** clearing si es línea de servicio y la cuenta es de un tipo ACTIVE con clearing; `PURCHASE_DISCOUNT`: primer art. jerarquía → mapeo si sin art.; IVA: indicador → mapeo; `PURCHASE_DISCOUNT_TAX`: mapeo; CxP: socio → mapeo; retención: `WithholdingTaxType.accountId` → mapeo; FX: mapeo signo → (fallback art. `exchangeDiffAccountId`) → Ajustes legacy → `EXCHANGE_DIFFERENCE` |
| 7 | **Recepción de Compra** (FRC/desde FRC) | `INVENTORY` (por línea) | `GRIR` o `ALLOCATION` si la línea viene de FRC; FX ganancia/pérdida | INVENTORY: capt. compatible → jerarquía; GRIR/ALLOCATION: jerarquía; FX: mapeo signo → art. → legacy |
| 8 | **Nota de Débito Compra** (NDC, sin líneas) | `PURCHASES` (neto); `TAX_INPUT` | CxP | CxP: socio → mapeo; `PURCHASES`: mapeo `PURCHASE_DEBIT_NOTE/PURCHASES` (doc-level; **no rutea a clearing**, T1212); IVA: indicador → mapeo |
| 9 | **Nota de Crédito Compra** (NCC) | CxP; `ADVANCE_PAYABLE` (reembolsable); reversa retenciones; si retorna stock: `INVENTORY` + `PURCHASE_DISCOUNT` + `PURCHASE_CREDIT` (neto); si no: `GRIR` (FRC) o `PURCHASE_CREDIT` (**T1212:** servicio con tipo+clearing → **clearing**; sin `acctCode` → espeja débito POSTED de la FCP de origen) | `INVENTORY` (retorno stock); `GRIR`/`PURCHASE_CREDIT`/clearing (sin retorno); `TAX_INPUT`; `PURCHASE_DISCOUNT`/`PURCHASE_DISCOUNT_TAX` | CxP/anticipo: socio → mapeo; INVENTORY/PURCHASE_CREDIT/GRIR/PURCHASE_DISCOUNT: capt. compatible → jerarquía; retención: cuenta original del motor; IVA: indicador → mapeo; clearing: ruteo T1212 |
| 10 | **Devolución Compra** (sin reversa financiera: solo `GRIR`/`INVENTORY`) | `GRIR` | `INVENTORY` | jerarquía |
| 10b | **Devolución Compra** (con reversa financiera; rama del builder **no usada por el servicio**, que fija `financialReversal=false`) | CxP; `PURCHASE_DISCOUNT` (parte descuento); `PURCHASE_RETURN` neto (**T1212:** servicio sin costo + tipo+clearing → **clearing**) | `TAX_INPUT` (reversa IVA); `INVENTORY` (costo) | CxP: socio → mapeo; PURCHASE_DISCOUNT/PURCHASE_RETURN: capt. compatible → jerarquía; INVENTORY: jerarquía; IVA: indicador → mapeo; clearing: ruteo T1212 (solo si se usa esa rama) |
| 11 | **Entrada de Stock** | INVENTORY | `INVENTORY_OFFSET` | INVENTORY: jerarquía; offset: capt. compatible → jerarquía |
| 12 | **Salida de Stock** | `INVENTORY_OFFSET_EXIT` | INVENTORY | offset: capt. compatible → jerarquía; INVENTORY: jerarquía |
| 13 | **Ajuste de Stock** (INCREASE / DECREASE) | Inc: INVENTORY; Dec: `INVENTORY_OFFSET_EXIT` | Inc: `INVENTORY_OFFSET`; Dec: INVENTORY | Inc offset: capt. compatible (**`INVENTORY_OFFSET`**) → jerarquía; **Dec:** capt. compatible (**`INVENTORY_OFFSET_EXIT`**, COST/EXPENSE; **T1215 E6**) → jerarquía; capturada de otra naturaleza ⇒ fallback; moneda incompatible ⇒ 400; INVENTORY: jerarquía |
| 14 | **Traspaso de Stock** | INVENTORY destino (jerarquía por almacén destino) | INVENTORY origen (jerarquía por almacén origen) | jerarquía por almacén; sucursal por almacén |
| 15 | **Ensamblaje** (ASSEMBLE/DISASSEMBLE/CANCEL_*) | INVENTORY kit; INVENTORY componentes | INVENTORY kit; INVENTORY componentes | Capturada (`kitAcctCode`/`acctCode`) solo si es **`INVENTORY`** (ASSET) y admite la moneda de la orden (**T1215 E7**); incompatible ⇒ fallback a jerarquía; moneda incompatible ⇒ 400 |
| 16 | **Emisión Producción** | WIP (artículo fabricado) | INVENTORY componente (capt. compatible → jerarquía) | WIP: jerarquía del fabricado; INVENTORY: capt. o jerarquía componente |
| 17 | **Recibo Producción** | INVENTORY (MAIN/BYPRODUCT); `SCRAP` (merma) | WIP | destino: capt. compatible → jerarquía `INVENTORY`/`SCRAP`; WIP: jerarquía del fabricado |
| 18 | **Recursos Producción** (parte de horas) | WIP | cuenta de cada `ResourceCostComponent` | WIP: jerarquía; componentes: `accountId` del maestro del recurso (snapshot en el parte; valida existe/activa/hoja, sin naturaleza) |
| 19 | **Cierre de Producción** | WIP (si residuo acreedor) / `WIP_VARIANCE` (si deudor) | WIP / `WIP_VARIANCE` | ambos jerarquía del artículo de la orden |
| 20 | **Precio de Entrega (PDE)** | INVENTORY (parte en existencia) y/o COGS (parte ya vendida), jerarquía por art./almacén | cuenta de gasto de cada línea = capturada → tipo (`LandedCostType.accountId`) → determinación `LANDED_COST/PURCHASES`; **T1212:** si la FCP trazada debitó clearing → **clearing** | Débitos: jerarquía `INVENTORY`/`COGS`; créditos: `resolveExpenseAccountIds`; cancelación: reversa + reclasificación INVENTORY↔COGS (D8) |
| 21 | **Revalorización de Stock (G2)** | Inc: INVENTORY; Dec: `STOCK_REVALUATION_DECREASE` | Inc: `STOCK_REVALUATION_INCREASE`; Dec: INVENTORY | INVENTORY: jerarquía; contrapartida: capturada solo si es **INCOME** (`increaseAccountId`) / **EXPENSE\|COST** (`decreaseAccountId`) y admite la moneda del documento (**T1215 E8**); incompatible ⇒ jerarquía `STOCK_REVALUATION_*`; moneda incompatible ⇒ 400; la línea guarda la cuenta efectiva |
| 22 | **Cobro** (`INCOMING_PAYMENT`; también POS efectivo/tarjeta/QR) | Banco/Caja/Tarjeta (por método, neto de retención); retención sufrida; pronto pago concedido; FX pérdida | CxC (aplicado); excedente CxC; anticipo cliente; cuenta(s) capturadas (cobro a cuenta); FX ganancia | Método: `BankAccount.accountId` → mapeo `INCOMING_PAYMENT/BANK`, `CASH` o `CREDIT_CARD` (CASH con hermana M/E); retención: `WithholdingTaxType.receivableAccountId` → mapeo; pronto pago/FX: mapeo (FX signo → legacy → histórico); CxC/anticipo: socio → mapeo; a cuenta: `accountId`/`accountLines` capturados validados con el validador central (tenant/hoja/activa/no bloqueada; naturaleza libre; **T1215 E12**) |
| 23 | **Pago** (`OUTGOING_PAYMENT`) | CxP (aplicado); anticipo proveedor; pronto pago obtenido; FX pérdida; cuenta(s) capturadas | Retención saliente (cuenta del tipo → mapeo); Banco/Caja; FX ganancia | CxP/anticipo: socio → mapeo; pronto pago/FX/banco: mapeo; retención: `WithholdingTaxType.accountId` → mapeo; método: `BankAccount.accountId` → mapeo `OUTGOING_PAYMENT/BANK` o `CASH`; a cuenta: `accountId`/`accountLines` validados con el validador central (naturaleza libre; **T1215 E12**) |
| 24 | **Aplicación de anticipo** | INCOMING: `ADVANCE_RECEIVABLE`; OUTGOING: CxP | INCOMING: CxC; OUTGOING: `ADVANCE_PAYABLE` | socio → mapeo (`INCOMING_PAYMENT`/`OUTGOING_PAYMENT`) |
| 25 | **Devolución / reclasificación de anticipo** | Cliente: `ADVANCE_RECEIVABLE` / Proveedor: Caja-Banco | Cliente: Caja/Banco / Proveedor: `ADVANCE_PAYABLE` | anticipo: socio → mapeo; Caja: mapeo `INCOMING_PAYMENT/CASH` (o banco `_resolveBankAccountId` con `BankAccount.accountId` → mapeo); salida: `OUTGOING_PAYMENT` |
| 26 | **Movimiento de caja POS** (INCOME/EXPENSE/WITHDRAWAL/HANDOVER) | INCOME: Caja; resto: contrapartida | INCOME: contrapartida; resto: Caja | Caja: `resolvePosCashAccountId` = `resolveAccount('CASH', {documentType:'INCOMING_PAYMENT'})` (mapeo); contrapartida: elegida por el usuario, validada (existe/activa/hoja/`allowAutomaticEntry`/sin ejes obligatorios; **sin** naturaleza, por diseño) |
| 27 | **Activos fijos:** alta / depreciación / baja | Alta: `category.assetAccountId`; Dep.: `category.depreciationExpenseAccountId`; Baja: caja (`dto.cashAccountId`) + `category.accumulatedDepreciationAccountId` (+ pérdida `DISPOSAL_LOSS`) | Alta: `dto.contraAccountId` → mapeo `FIXED_ASSET/ACCOUNTS_PAYABLE`; Dep.: `category.accumulatedDepreciationAccountId`; Baja: `category.assetAccountId` + ganancia `DISPOSAL_GAIN` | Cuentas de **categoría** (maestro; **T1214**: validadas al guardar —`ASSET`/`ASSET`/`EXPENSE\|COST`; baja `INCOME`/`EXPENSE\|COST`); ganancia/pérdida: `category.disposalGain/LossAccountId` → mapeo `FIXED_ASSET/DISPOSAL_*` (400 accionable); `contraAccountId` capturado (**T1214**: validado como imputable del tenant, sin restringir naturaleza); `cashAccountId` validado hoja/activa (sin naturaleza) |
| 28 | **Cierre / apertura de ejercicio** | Apertura: cuentas de balance del año anterior; Cierre: cuentas de resultado | Apertura: cuentas de balance + resultado a **`OPENING_BALANCE / RETAINED_EARNINGS`** (legado `3.1.3.02.001`) o **`OPENING_BALANCE / ACCUMULATED_LOSS`** (legado `3.1.3.02.002`; si falta, fallback a `RETAINED_EARNINGS` debitada); Cierre: **`YEAR_CLOSING / RETAINED_EARNINGS`** (legado `001`, ganancia) / **`YEAR_CLOSING / ACCUMULATED_LOSS`** (legado `002`, pérdida) | Cuentas del mayor; **resultado y apertura por `AccountMapping` con fallback legado (T1213 E2)**; sin cuenta → 400 accionable. Ver §2.6 |
| 29 | **Saldos iniciales de inventario** | INVENTORY (jerarquía) | **`OPENING_BALANCE / INVENTORY_OPENING`** (legado `3.1.4.01.001` «Saldos Iniciales») | INVENTORY: jerarquía; contrapartida: mapeo activo (`EQUITY`) → fallback legado por código → **400 accionable** (antes 409; **T1213 E1**). Ver §2.6 |
| 30 | **Extracto bancario** (un asiento por línea) | Lado débito según línea: `statement.bankAccount.accountId` o contrapartida | Lado crédito según línea | Banco: `BankAccount.accountId` validado al postear (**ASSET\|LIABILITY**); contrapartida: `line.accountId` capturada validada (alta/edición/posteo; naturaleza libre) o, si `chargeType='ITF'` y no hay cuenta en la línea, `AccountMapping(BANK_STATEMENT/FINANCIAL_TRANSACTION_TAX)` activo (`findMappingAccountId`; cuenta **EXPENSE**) (**T1215 E10**); el extracto queda en DRAFT si falla |
| 31 | **Ajuste de conciliación bancaria** | Líneas del DTO (DRAFT) | Líneas del DTO (DRAFT) | `line.accountId` capturado por el usuario, validado con el validador central antes de persistir (también en DRAFT; naturaleza libre) (**T1215 E11**) |
| 32 | **Revaluación FX / remediación de tasa** (`EXCHANGE_RATE_REVALUATION`) | Cuentas monetarias revaluadas; FX pérdida neta | Cuentas monetarias revaluadas; FX ganancia neta | Cuentas revaluadas: seleccionadas (cuentas de balance en divisa); ganancia/pérdida: `AccountMapping(EXCHANGE_GAIN` / `EXCHANGE_LOSS)` global (mapeo del signo) → claves legacy de Ajustes → mapeo histórico `EXCHANGE_DIFFERENCE` (un solo sentido); cuentas validadas con naturaleza (INCOME / EXPENSE\|COST; histórico INCOME\|EXPENSE) y origen en el error (**T1215 E14**) |
| 33 | **Comisiones** (devengo y liquidación) | `COMMISSION_EXPENSE` | `COMMISSION_PAYABLE` | mapeo `COMMISSION_ACCRUAL/COMMISSION_EXPENSE` y `PAYABLE` vía `resolveAccount` (hoja/activa/moneda) |
| 34 | **PDE estimado (T1216)** — al confirmar la recepción con `estimatedCosts` o por `apply-estimate` de un DRAFT (recepción o FCP directa) | INVENTORY (parte en stock) y/o COGS (parte vendida) por el **gasto estimado** | **cuenta de provisión del tipo** (`LandedCostType.accrualAccountId`, `LIABILITY`) por cada línea estimada; el builder usa `expense.accountId` persistido (= `accrualAccountId`) | `consumo`/`expenseTypeId` → `accrualAccountId` del `LandedCostType` (validado LIABILITY activa/de detalle/no bloqueada y distinta de gasto/clearing al guardar el tipo y revalidado en el devengo); débitos de Inventario/COGS: jerarquía; el **PDE final** (`isEstimate=false`, `estimateId`) en **modo estándar** anula el estimado en la misma tx (Dr Provisión / Cr Inv-COGS) y aplica el real **Dr Inv + Dr COGS / Cr clearing o cuenta de gasto** |
| 35 | **PDE final en modo variación (T1217)** — regularización cuando **todos** los tipos estimados tienen `varianceAccountId` | **Dr Provisión** (Σ estimado por cuenta de provisión) + **Dr Variación P&L** (Σ delta > 0) | **Cr Variación P&L** (Σ \|delta\| con delta < 0) + **Cr cuentas reales** (líneas del PDE final: `expense.accountId` = clearing o gasto) | Provisión: cuenta que acreditó el estimado (`expense.accountId` = `accrualAccountId`); variación: **snapshot `LandedCostExpense.varianceAccountId`** del tipo (`LandedCostType.varianceAccountId`, EXPENSE/COST, validada al guardar el tipo y al crear/aplicar el estimado, distinta de gasto/clearing/provisión); reales: la cuenta de cada línea del final (clearing si la FCP trazada lo debitó). Un **asiento único** (`varianceTotal = actualBase − estimateBase`); **no** toca stock/kardex/recepción/FCP; inventario/COGS queda al estimado; estimado `SETTLED`; anular el final revierte el asiento y lo devuelve a `APPLIED`; anular un estimado `SETTLED` → 400; **política mixta → 400**; sin G2 automática |
| 36 | **Plantilla y Pedido de Compra (T1217)** — no generan asiento | — | — | La **plantilla** (`LandedCostType.estimateDefaultMode`/`estimateDefaultValue`) solo precarga líneas sugeridas en la UI; el **PO** (`PurchaseOrderEstimatedCost`) solo planifica (no contabiliza ni valoriza stock) y se copia como borrador editable a la recepción del pedido |

**Cobertura de defaults.** `DEFAULT_MAPPINGS_BO` tiene **96 filas** (91 + 5 de T1213) en **20
documentos** (18 + 2) y **41 entry types con fila** (38 + 3); el spec T243 sigue exigiendo **59**
pares documento/entry type y **40** entry types usados por los builders, todos con fila o fuente
(las 5 filas nuevas se resuelven con `resolveParametricAccount`, no por `resolveAccount`).
**Corrección de conteo (T1215, medido):** el union `EntryType` tenía **51** valores tras T1213
(**48 + 3**: la documentación de T1213 decía «50 = 47 + 3»; el conteo real de la unión era 51), y tras
retirar `ICE_EXPENSE` (**E15**) queda en **50** valores. No tienen fila de mapeo **9** (los 9 de
artículo: `INVENTORY`, `COGS`, `SALES_RETURN`, `PURCHASE_RETURN`, `WIP`, `WIP_VARIANCE`, `SCRAP`,
`STOCK_REVALUATION_INCREASE/_DECREASE`); `ICE_EXPENSE` ya no existe en la unión ni en
`EXPECTED_ACCOUNT_TYPES` (35 → 34 claves) ni en `ENTRY_TYPE_LABELS`. Las cuentas de artículo
tienen default de pre-carga en `DEFAULT_ACCOUNT_CODES`; `ensureMasterAccountsForTenant` siembra
artículos/grupos/almacenes/matriz y socios, pero **no** crea indicadores de impuesto, bancos,
categorías de activo, tipos de gasto ni tipos de retención (esos: seed demo o alta manual; los dos
primeros tienen fallback de mapeo, los demás son maestros obligatorios/opcionales);
`ensureAccountMappingsForTenant` crea plan + los mapeos que falten (**96** con la plantilla nueva)
+ cuentas maestras. **T1213** agrega el catálogo `document-entry-types` (derivado de la misma
plantilla: **20 documentos / 96 roles**, de los cuales **47 son `mappingOnly`** —los únicos que
cuentan como faltantes—) y la cobertura extendida (`documentos[]`, `maestros[]`) — ver §2.7.
**Smoke de lectura en `erp_test`** (`be-coverage-smoke-erp_test.log`): `96 = 91 MAPEADO + 5 LEGADO
+ 0 FALTAN` (las 5 filas de apertura/cierre aún sin fila propia → legado), `requiereMapeo: 47`;
maestros **29 / 28 configurados / 1 falta** (`indicadoresImpuesto` 3/4: falta `IVA13SIN`).

> **Lectura honesta de «¿todos los asientos usan cuentas parametrizables?».**
> **Mayoritariamente sí**: los caminos principales (ventas, compras, stock, pagos, cobros, impuestos,
> producción, comisiones, revaluación G2, desde T1212 el clearing del PDE, **desde T1213 la
> apertura y el cierre**, **desde T1214 las cuentas de maestros y los asientos**, **desde T1215
> el hardening de E6–E8/E10–E16 y el informe de clearing E17/C7**, **desde T1216 la cuenta de
> provisión por tipo** para los costos estimados y **desde T1217 la cuenta de variación P&L y la
> plantilla por tipo**) resuelven por socio / artículo /
> indicador / mapeo / tipo de gasto o cuenta validada y **fallan con 400** si falta o no es usable
> la cuenta. **No es total**: siguen como límites declarados C6 (CSV no revalida ambigüedad), C8
> (preview de NC en borrador), la ND de compra y la devolución logística no rutean a clearing, la
> **generación automática de G2**, la separación estándar/moving-average y los límites vigentes de
> la **provisión estimada** (modo variación homogéneo —sin política mixta—, sin IVA/tributos
> estimados, sin G2 automática, sin Playwright nuevo, CSV maestro sin cuentas/plantilla; **§2.10**,
> **§2.11** y [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.j.10**). La
> **cobertura (E4)** muestra el estado de mapeos y maestros, pero no los corrige. El detalle y el
> estado de cada uno están en **§10**; lo que T1213–T1217 **no** tocaron no debe leerse como
> resuelto.

## 10. Huecos, excepciones y próximos pasos (E1–E17 / C1–C8)

**Qué es esto.** La auditoría T1212 (§3–§4 del informe) inventarió **17 excepciones E1–E17** de la
parametrización y **7 hallazgos C1–C7** de la revisión del clearing; T1212 agrega un **C8**
(límite declarado: preview de NC en borrador). La tabla dice **qué quedó** tras **T1213 + T1214 +
T1215** (2026-12-21): **`RESUELTO EN T1215`** (E6–E8, E10–E17), **`RESUELTO EN T1214`** (E3/E9),
**`RESUELTO EN T1213`** (E1/E2/E4), **`RESUELTO EN T1212`**, **`PENDIENTE`** (declarado, no
implementado) o **`LÍMITE DECLARADO`** (decisión de alcance). **T1216** (mismo cierre) implementa la
**provisión estimada** en su primera versión (§2.10) y **T1217** la completa en su alcance aprobado
(§2.11; no son ítems E/C de esta tabla: son la evolución que T1212 §6 dejó para decisión del
usuario; los campos/validaciones nuevos de cuentas —`accrualAccountId`, `varianceAccountId` y la
plantilla— no alteran E1–E17/C1–C8). **C6, C8, la ND de compra, la devolución logística, la G2
automática y la separación estándar/moving-average siguen como límites declarados**; los límites
vigentes de la provisión (política mixta no permitida, sin IVA/tributos estimados, G2 automática
manual, un solo estimado por origen, CSV maestro sin cuentas/plantilla, reporte sin paginación,
sin Playwright nuevo) están en **§2.11**, en el plan §10.10 y en la guía contable §7.j.10.

| ID | Hallazgo (resumen) | Estado tras T1213 + T1214 + T1215 | Próximo paso recomendado |
|---|---|---|---|
| **E1** | Apertura de inventario contra código fijo `3.1.4.01.001` (409 si el plan no lo tiene) | **RESUELTO EN T1213**: fila `OPENING_BALANCE / INVENTORY_OPENING` (mapeo activo → legado `3.1.4.01.001` → **400 accionable**, ya no 409); sin kardex ni asiento si falla. E2E `opening-closing-parametric` | — |
| **E2** | Cierre/apertura de ejercicio con códigos fijos `3.1.3.02.001/002`; en apertura, si falta la cuenta de resultado, se omite la pata en silencio y luego falla «no balancea» | **RESUELTO EN T1213**: filas `OPENING_BALANCE`/`YEAR_CLOSING` × `RETAINED_EARNINGS`/`ACCUMULATED_LOSS` (mapeo → legado → 400); la apertura ya no omite la pata (400 accionable; pérdida sin `ACCUMULATED_LOSS` → fallback a `RETAINED_EARNINGS`); el cierre exige utilidad siempre y pérdida con resultado < 0 | — |
| **E3** | Cuentas de maestros usadas «en crudo» sin las validaciones del motor: `AssetCategory.*AccountId`, `BankAccount.accountId`, `WithholdingTaxType.accountId/receivableAccountId`, `dto.contraAccountId` | **RESUELTO EN T1214** (mismo cierre; solo backend): validador central `account-usage-validation.util.ts` aplicado al guardar `asset-categories` (`ASSET`/`ASSET`/`EXPENSE\|COST`; baja `INCOME`/`EXPENSE\|COST`), `banks` (`ASSET\|LIABILITY`), `withholding-taxes` (`LIABILITY`/`ASSET`) y `contraAccountId` del alta de activo (cualquier cuenta imputable); 400 accionable; sin schema/migración | — (E13 `tax-indicators` al guardar sigue pendiente) |
| **E4** | Cobertura de parametrización parcial: `AccountMappingsService.coverage` solo recorre roles de artículo; la pantalla de mapeos solo dibuja placeholders de `STOCK_ENTRY/EXIT/ADJUSTMENT` y no de `FIXED_ASSET`, `LANDED_COST`, `BANK_STATEMENT`, `COMMISSION_ACCRUAL`, `PURCHASE_DEBIT_NOTE`, `SALES_DEBIT_NOTE` | **RESUELTO EN T1213**: catálogo `GET /account-mappings/document-entry-types` derivado de `DEFAULT_MAPPINGS_BO`; `coverage` extendido (`documentos[]` con 7 estados, `resumenDocumentos`, `faltantesDocumentos`, `maestros[]` de 7 grupos, `resumenMaestros`), conservando `items`/`porRol`; tarjeta **«Cobertura de parametrización»** y placeholders creables para todos los documentos en `/account-mappings` | — |
| **E5** | Naturaleza de la cuenta de clearing no restringida (se aceptaba INCOME/EXPENSE/EQUITY) | **RESUELTO EN T1212 (C3)**: el maestro y el builder exigen `ASSET`/`LIABILITY` en el clearing (`LANDED_COST_CLEARING_ACCOUNT_TYPES`) y `EXPENSE`/`COST` en la cuenta de gasto (`LANDED_COST_EXPENSE_ACCOUNT_TYPES`; también en CSV) | — |
| **E6** | Ajuste de inventario DECREASE: la cuenta capturada se valida contra `INVENTORY_OFFSET` (que admite INCOME/EQUITY) también en el decremento; solo el fallback usa `INVENTORY_OFFSET_EXIT` | **RESUELTO EN T1215** (backend): el capturado del decremento se valida contra `INVENTORY_OFFSET_EXIT` (COST/EXPENSE) y el del incremento contra `INVENTORY_OFFSET`; incompatible ⇒ fallback a determinación; moneda del ajuste incompatible ⇒ **400**. `inventory.journal-builder.ts:394-406` | — |
| **E7** | Ensamblaje: `kitAcctCode`/`acctCode` capturados se usan directos (`?? resolve`), sin naturaleza/moneda | **RESUELTO EN T1215**: capturada solo si es `INVENTORY` (ASSET) y admite la moneda de la orden; incompatible ⇒ fallback; moneda incompatible ⇒ **400**. `inventory.journal-builder.ts:54-81, 710-745` | — |
| **E8** | Revalorización G2: `increaseAccountId`/`decreaseAccountId` capturados sin naturaleza/moneda | **RESUELTO EN T1215**: `INCREASE` → INCOME, `DECREASE` → EXPENSE\|COST; moneda del documento; `EXPECTED_ACCOUNT_TYPES` declara ambos roles; incompatible ⇒ fallback; moneda incompatible ⇒ **400**; la línea guarda la cuenta efectiva. `stock-revaluation.journal-builder.ts:71-104, 139-166`; `stock-revaluations.service.ts:387-420, 748-772` | — |
| **E9** | `persistManualJournalEntry` no valida cuentas; lo usan familias automáticas (activos, extractos, conciliación, FX, reclasificación D8, anticipos) | **RESUELTO EN T1214** (mismo cierre): `persistManualJournalEntry` valida en lote las cuentas de todas las líneas y contra-cuentas (existe/tenant, hoja, activa, no bloqueada; sin exigir naturaleza; también en borradores) y `POST/PATCH /journal-entries` hace lo mismo (el API de asientos manuales no pasa por el motor). Un extracto con cuenta inactiva responde 400 y queda en DRAFT. **Límite:** moneda y `requiresPartner` fuera del validador | — (E10–E14 conservan sus huecos propios) |
| **E10** | Extracto bancario: `line.accountId` capturado no se valida; el mapeo ITF se lee directo (`accountMapping.findFirst`); `statement.bankAccount.accountId` en crudo | **RESUELTO EN T1215**: cuentas capturadas validadas al crear/editar el extracto; al postear, banco `ASSET\|LIABILITY`, contrapartidas libres, ITF `EXPENSE` con `findMappingAccountId` (mapeo activo); 400 que nombra línea/extracto y el extracto queda en `DRAFT`. `bank-statements.service.ts:265-279, 377-392, 489-563` | — |
| **E11** | Ajuste de conciliación: `line.accountId` solo `@IsInt`; puede quedar un id de otro tenant en un DRAFT | **RESUELTO EN T1215**: `assertUsableAccountingAccounts` antes de persistir (también DRAFT; naturaleza libre; contexto con línea y #ajuste). `bank-reconciliation.service.ts:1348-1366` | — |
| **E12** | Cobros/pagos «a cuenta» (`accountId`/`accountLines`): validación parcial (existe+tenant; `accountId` legacy hoja pero no activa/bloqueada) | **RESUELTO EN T1215**: `accountId` legacy y `accountLines` con el validador central (tenant/hoja/activa/no bloqueada; naturaleza libre) en alta y edición (`incoming-payments.service.ts`, `outgoing-payments.service.ts`: `:1354`, `:1467`, `:1970`, `:2423` / `:1408`, `:1489`, `:1997`, `:2422`) | — |
| **E13** | Indicador de impuesto: `create/update` aceptan `salesAccountId/purchaseAccountId` sin validar (el posteo sí exige imputable) | **RESUELTO EN T1215**: al guardar, `salesAccountId` → LIABILITY (`TAX_OUTPUT`), `purchaseAccountId` → ASSET (fallback; `TAX_INPUT` sin declarar); create (DTO o precargadas) y update (cuentas presentes no-null); `null` limpia; exentos sin cuentas no se validan. `tax-indicators.service.ts:40-54, 106-118, 261-270, 311-336`. **Límite:** sin backfill y sin revalidar en update que no toca cuentas | — |
| **E14** | FX global (revaluación/remediación): cuentas de ganancia/pérdida por lectura directa de mapeos (primer activo), sin hoja/activa/naturaleza | **RESUELTO EN T1215**: `resolveExchangeDifferenceAccounts` valida las cuentas resueltas con el validador central: ganancia INCOME, pérdida EXPENSE\|COST, histórico INCOME\|EXPENSE, con el origen en el contexto; precedencia y fallback sin cambios. `exchange-difference-accounts.util.ts:28-41, 129-181` | — |
| **E15** | `ICE_EXPENSE` en la unión `EntryType` y en `EXPECTED_ACCOUNT_TYPES`, sin builder ni mapeo default (rol muerto) | **RESUELTO EN T1215**: retirado de la unión `EntryType` (51 → 50), de `EXPECTED_ACCOUNT_TYPES` (35 → 34) y de `ENTRY_TYPE_LABELS`; el ICE sigue con `ICE_PAYABLE` (LIABILITY); sin mapeo/migración | — |
| **E16** | Drift de comentarios: `resolveExpenseAccountIds` dice que si falta el mapeo `LANDED_COST/PURCHASES` cae al «genérico de PURCHASES» (desde T248 no hay respaldo genérico); `accounting-settings.util.ts` describe Ajustes→mapeo cuando el orden real es mapeo→Ajustes→histórico | **RESUELTO EN T1215** (solo docstrings, sin cambio de comportamiento): `landed-costs.service.ts:4300-4312` y `accounting-settings.util.ts:5-33` | — |
| **E17** | Sin trazabilidad PDF/CSV ni reporte del saldo de clearing pendiente de capitalizar | **RESUELTO EN T1215 (= C7)**: `GET /reports/landed-cost-clearing` (+ DTO/unit/E2E) y pantalla `/reports/landed-cost-clearing` con resumen, cuentas, movimientos con saldo corrido, estados, notas y CSV. §2.9; guía contable §7.h | — |

**Hallazgos del clearing tras T1212 (C1–C7 de la auditoría + C8 declarado en T1212):**

| ID | Hallazgo (resumen) | Estado tras T1212 |
|---|---|---|
| **C1** | NC (y devolución) de una línea de servicio con `itemId` resuelta por determinación, sin `acctCode`, no ruteaba a clearing | **RESUELTO (NC)**: la NC espeja el débito POSTED de la FCP de origen por artículo (`loadInvoiceClearingDebitsByItem`). **Devolución:** el servicio fija `financialReversal=false` (es logística; la reversa financiera es la NC) y **no rutea**; la rama financiera del builder (no usada por el servicio) rutea por `acctCode`/determinación sin fallback por asiento POSTED. **Límite declarado.** |
| **C2** | Inactivar el tipo o cambiar/quitar el clearing entre la FCP y el PDE dejaba el clearing abierto y acreditaba gasto | **RESUELTO**: el PDE (y la NC) espejan el **débito real** de la FCP POSTED (`loadPostedPurchaseLineDebits` + `postedDebitRoutedToClearing`); `clearingAccountIds` incluye tipos inactivos |
| **C3** (= E5) | El maestro no restringía la naturaleza del clearing (ni la de la cuenta de gasto del tipo) | **RESUELTO**: `ASSET`/`LIABILITY` en el clearing y `EXPENSE`/`COST` en la cuenta de gasto, en el maestro, el builder y el CSV (400 accionable) |
| **C4** | Servicio inferido por la rama (`{isServiceLine:true}` en NC; `!lineCost.gt(0)` en devolución) en vez del artículo | **RESUELTO**: la condición de servicio sale de `item.canBeInventoried` (`itemId == null` o no inventariable) en NC y devolución; la mercadería no se rutea |
| **C5** | La **FCP final nacida de una FRC** (`baseDocType='PURCHASE_RESERVE_INVOICE'`, `baseLineId`) no tiene asiento POSTED propio → el PDE acreditaba gasto y el clearing de la FRC quedaba abierto | **RESUELTO**: `loadPostedPurchaseLineDebits` hereda el débito POSTED de la línea de la FRC por `baseLineId`; `findProjectExpenses` y `resolveExpenseAccountIds` usan esa cuenta (clearing o gasto real). Test unitario dedicado en `landed-cost-clearing.util.spec.ts` |
| **C6** | La importación CSV (y datos legados) puede dejar dos tipos ACTIVE con la misma cuenta de gasto y clearing distinto; el helper lo trata como ambiguo y **no rutea** | **LÍMITE DECLARADO**: `importCsv` no revalida la ambigüedad; el motor no elige a ciegas (cae al comportamiento actual). Revisar el maestro tras importar |
| **C7** (= E17) | No hay reporte/conciliación del saldo de clearing ni aviso en el detalle del PDE de que la cuenta vino de clearing | **RESUELTO EN T1215**: informe `GET /reports/landed-cost-clearing` + pantalla `/reports/landed-cost-clearing` + CSV (§2.9). El F4 sigue publicando la cuenta real con `accountSource: 'JOURNAL'` en `project-expenses`; el detalle del PDE no agrega un aviso nuevo (la cuenta de tránsito se ve en su asiento) |
| **C8** (T1212) | El **preview de una NC en borrador** no transporta `purchaseInvoiceId` (`PreviewJournalEntryDraftDto`/`journal-entries.service`): una línea de servicio con `itemId` y sin `acctCode` puede verse en el preview contra `PURCHASE_CREDIT` (gasto) mientras la NC aplicada acredita clearing | **LÍMITE DECLARADO**: el asiento real de la NC aplicada sí espeja el débito POSTED y acredita clearing; solo el borrador/preview no aplica ese fallback |

**Estado de los incrementos (auditoría §6; T1213 cierra E1/E2/E4, T1214 cierra E3/E9, T1215 cierra
E6–E8/E10–E17):**

1. **P1 — cerrado:** el reporte de saldo de clearing (C7/E17) está en **T1215** (§2.9; guía contable
   §7.h).
2. **P2 — endurecimiento cerrado en T1215:** E6–E8 (naturaleza/moneda de capturadas; moneda
   implementada), E10–E14 (extracto, conciliación, cobros/pagos a cuenta, indicador de impuesto al
   guardar, FX global), E15 (`ICE_EXPENSE` retirado), E16 (comentarios). C4/C5 resueltos; C6 y C8
   **siguen como límites declarados**; la **ND de compra** no rutea y la **devolución** es logística
   y no rutea.
3. **Evolución — provisión estimada COMPLETA en su alcance aprobado T1216+T1217 (§2.10–§2.11):**
   T1216: `LandedCostType.accrualAccountId` (LIABILITY, opt-in por tipo), captura en la recepción
   (FRC), devengo atómico (PDE estimado `isEstimate=true`/`APPLIED`, Dr Inventario/COGS · Cr
   Provisión), PDE final que lo reemplaza (`estimateId`; provisión 0, clearing 0, Inv/COGS reales),
   anulación manual y reporte de provisiones. **T1217:** **variación P&L** opcional por tipo
   (`varianceAccountId`; modo homogéneo; estimado `SETTLED`; asiento único; reversión al anular el
   final; 400 al anular `SETTLED`), **plantillas** por tipo (solo precarga), **costos estimados en
   el Pedido de Compra** (copia a la recepción), **`apply-estimate`** (PDE estimado manual desde
   DRAFT de recepción o **FCP directa**), **reporte** con filtros UI tipo/proyecto, origen FCP
   directa, CSV propio e historial `settled[]` estimado vs real, y **F4 con `varianceTotal`**.
   **Siguen fuera (límites vigentes):** política mixta de variación (400), **IVA/tributos
   estimados**, la separación estándar/moving-average y la **generación automática de G2** desde el
   PDE (hoy G2 es manual y su lectura F4 × G2 es T1211); el CSV del maestro no transporta cuentas ni
   plantilla; reporte sin paginación; sin Playwright nuevo de T1217. Diseño final:
   [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10–§10.11**
   (límites vigentes §10.10); la propuesta histórica de T1215 queda en **§9**.
4. **Planes y guías:** [`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md)
   (T1213 §1–§6, T1214 §7, T1215 §8, provisión: propuesta §9, T1216 §10 y T1217 §10.11);
   contabilidad:
   [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.f** (T1213), **§7.g** (T1214),
   **§7.h** (T1215), **§7.i** (T1216) y **§7.j** (T1217).

**Límites finos de T1215 (declarados en el plan §8.6 y la guía contable §7.h.7).** (a) E6–E8: la
moneda de la capturada solo se chequea si el documento informa `currency` (los persistidos la
pasan; un preview de borrador sin moneda la omite, igual que ventas); **E7 no tiene E2E propio** de
capturada incompatible/moneda (unit del builder + regresión `assembly-exchange-rate`); E6/E8 moneda
solo unit; **G2**: la naturaleza de la cuenta **determinada** no se añadió a
`NATURE_CHECKED_ITEM_ENTRY_TYPES` (`account-determination.service.ts`) — E8 cubre la capturada;
`stock-adjustments`/`assembly-orders` no cambiaron (la decisión vive en el builder). (b) E13:
`purchaseAccountId` con fallback `ASSET` (`TAX_INPUT` sin declarar), exentos sin cuentas no se
validan, update sin cuentas no revalida, sin backfill. (c) E10–E14: moneda fuera del validador
central y `requiresPartner` tampoco se valida; **`outgoing-payments` no tiene E2E propio** (unit 7
casos E12; el comportamiento compartido se cubre con el E2E de `incoming-payments`); E11 DRAFT
conserva `branchId: null` en las líneas; E13 `bulkImport` hereda la validación vía create/update;
E14 histórico `EXCHANGE_DIFFERENCE` admite INCOME|EXPENSE. (d) **E16:** queda un tercer comentario con el orden viejo en
`journal-entry-core.ts:295-307` (T1029; fuera de los dos sitios auditados; no cambia
comportamiento).

**Best practices y encaje.** La comparación con **SAP Business One** (*Landed costs allocation
account* por *landed cost code*; *customs allocation account* por *Customs Group*; estimados),
**Odoo** (stock input/interim como contrapartida; sin clearing dedicado), **NetSuite** (holding
account por categoría; costo *Estimated/Actual* y re-valoración de COGS) y **Dynamics 365 Supply
Chain** (*Clearing account per cost type*, *Charge accrual account*, *variance account*) está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) **§7.e.5**, con las URLs de las
fuentes públicas.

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
