# Guía de cobro multi-moneda y caja por moneda del POS

> **Para quién es esta guía:** para el **responsable de tasas / administrador** que activa y
> parametriza el cobro en moneda extranjera del POS, carga las tasas del día y define la caja por
> moneda; y para el **cajero/supervisor** que quiere entender cómo se cobra en dólares (u otra
> divisa), cómo se da el vuelto, cómo se abre y se cierra la caja con fondo y conteo por moneda, y
> qué pasa al anular o acreditar una venta cobrada en divisa. Cubre el **Incremento 2.7 «Cobro
> multi-moneda y caja por moneda»** y su continuación, el **Incremento 2.7-b «Facturación en
> moneda extranjera»** (la factura en la divisa, la CxC en moneda extranjera y la revaluación),
> ambos de la Fase 2 del POS genérico estándar. Las secciones **§1–§18** cubren el **cobro en
> divisa** con la factura en moneda local; las **§19–§30** cubren la **factura en moneda
> extranjera**.
>
> **Manual completo:** [capítulo 13 · POS](../user-manual/13-pos.md), secciones
> [§5.16 — Cobro en moneda extranjera y caja por moneda](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2)
> y §5.18 — Facturación en moneda extranjera.
> **Operación del cajero:** [guía rápida del cajero](guia-cajero-pos.md) §4.13 (cobro en divisa) y
> §4.15 (facturar en moneda extranjera).
> **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §22 (cobro en
> divisa) y §24 (facturación en moneda extranjera).
> **Caja y arqueo:** [cap. 10 §5.9](../user-manual/10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda)
> y cap. 10 §5.11 (CxC ME, revaluación y caja USD).
> **Roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md).
> **Flujos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

## 1. Qué es y qué no es

El **cobro multi-moneda** permite que el cajero **cobre una venta del POS en una moneda distinta de
la local** (por ejemplo **dólares**), entregando el **vuelto** en bolivianos o en la misma divisa,
mientras que **la factura, los totales, el IVA/IT, la lealtad, la propina, el delivery y la
contabilidad siguen en la moneda local (base)**. La divisa es un **medio de cobro**, no una segunda
facturación: **no cambia el precio, el catálogo, el total ni el impuesto** de la venta.

La **caja por moneda** completa el circuito: la sesión se abre con **fondo por moneda**, el
**arqueo** calcula un **esperado por moneda**, el cajero **cuenta billetes y monedas de cada
moneda** y el cierre publica la **diferencia por moneda** y su **equivalente total en Bs**. Los
**movimientos de caja** (ingreso, egreso, retiro, entrega de turno, etc.) también pueden
registrarse en divisa. Las **anulaciones, notas de crédito y reembolsos** se hacen siempre en
**moneda local** por el importe base.

**Sin fila de configuración o con el programa apagado (`enabled = false`), el POS se ve igual que
antes**: todo se cobra en moneda local y la caja sigue con el fondo, el esperado y el conteo en Bs.

Desde el **Incremento 2.7-b** (`foreignInvoicing = true`) el POS también puede **emitir la factura
en una divisa habilitada**, con la **CxC en moneda extranjera**, la **NC/anulación en la misma
divisa** y la **revaluación por Tesorería**. Esa parte se documenta en **§19–§30**; las secciones
§1–§18 describen el **cobro en divisa (2.7)** con la factura en moneda local, que sigue siendo el
comportamiento por defecto.

| Hace (cobro en divisa, 2.7; factura en moneda local) | No hace (en 2.7) |
|---|---|
| **Cobra en una o varias divisas** (efectivo, tarjeta, transferencia o QR) y **da vuelto** en Bs o en la moneda del pago, según la política | **En 2.7 no factura en moneda extranjera**: la factura, el IVA/IT, la contabilidad, la CxC y los libros siguen en **moneda local/base** (la factura en divisa es **2.7-b**, §19–§30) |
| Permite **pagos mixtos** (Bs + divisa, o dos divisas) si la configuración lo admite, y **efectivo extranjero con tope** en Bs | **En 2.7** no admite **crédito (fiado)** ni **abono/anticipo** en divisa: se cobran en moneda local (el crédito en la divisa de la factura es **2.7-b**, §23) |
| Lee las **tasas del módulo de tipos de cambio del ERP** (una por par y día) y **congela** la tasa del pago | No inventa tasas, no usa tasa de compra/venta ni convierte **precios/listas** (el catálogo y los precios siguen en moneda local) |
| Lleva **fondo, esperado, conteo y diferencia por moneda** en la apertura, el arqueo, el cierre, el Corte X/Z y el Reporte de caja | No **revalúa la caja** en divisa ni contabiliza diferencias por variación de tasa: la valorización al arqueo es **informativa** (tasa del día) |
| Registra **movimientos de caja en divisa** con su equivalente en Bs y su asiento en Bs | No hay **asiento en divisa** ni cuentas, `EntryType` o mapeos nuevos: el asiento se arma en Bs por el **equivalente** |
| **Anula, acredita y reembolsa en moneda local** por el importe base; el efectivo en divisa recibido **permanece en caja** | **En 2.7** no hay **reembolso en divisa** ni NC en divisa; no se revierte el efectivo extranjero "como si no hubiera entrado" (en 2.7-b la anulación, la NC y el reembolso son en la divisa, §25) |
| **Delivery** y **propina** se cobran en **moneda local**; **QR** en 2.7 va por el flujo actual (referencia, sin integración bancaria) | No hay QR dinámico (2.8, pendiente de proveedor); la facturación, CxC, NC y revaluación en moneda extranjera son **2.7-b** (§19–§30) y la contingencia offline (2.9) es otro incremento |

> **Límite de alcance (2.7):** en 2.7 la divisa es **medio de cobro** y la factura sigue en moneda
> local. La **facturación en moneda extranjera**, la CxC en divisa, la revaluación y las NC en
> divisa son el **Incremento 2.7-b**, documentado en **§19–§30**. Los límites de 2.7 están en §16 y
> los de 2.7-b en §28.

**Qué queda en moneda local y qué puede ir en divisa (cobro en divisa 2.7, con factura en moneda
local)**

| Concepto | Moneda |
|---|---|
| Precios, catálogo, descuentos, lealtad (cupón/puntos/regalo) y base de IVA | **Local** (la divisa no cambia el precio ni el impuesto) |
| **Factura** (`SaleInvoice`), totales, IVA/IT, CxC, libros, asiento de la venta | **Local/base** (`SaleInvoice.currency = base`, `exchangeRate = 1`) |
| **Cobro** (`IncomingPayment`) y su asiento (Dr Caja/Banco / Cr CxC) | **Local/base** (por el **equivalente en Bs** del pago) |
| **Detalle POS del pago** (`PosPayment`) | **Divisa** del pago + su **equivalente base** y la **tasa congelada** |
| **Movimiento de caja** (`PosCashMovement`) | Local o **divisa** (con equivalente base y asiento en Bs) |
| **Fondo, esperado, conteo y diferencia** de la sesión | **Por moneda**: local en `PosSession` y cada divisa en `PosSessionCurrency` |
| **Propina** (`tipAmount`) y **delivery** (`deliveryFee`) | **Local** |
| **Anulación, NC, devolución y reembolso** | **Local** por el importe base |
| **Reembolso del efectivo extranjero** | **No**: el efectivo en divisa permanece en caja; el reembolso se paga en Bs |
| **Impuesto calculado en divisa** | **No en 2.7**: el IVA/IT se calcula y contabiliza en Bs |

> **Con la factura en divisa (2.7-b, `foreignInvoicing = true`)** la factura, los totales, el IVA,
> los pagos, la CxC, la NC y el reembolso pasan a la **divisa** y las columnas base y el asiento
> siguen en **Bs**; ver la tabla de §19.

> **Regla de oro (2.7):** la divisa **entra y sale del cajón**, pero **la venta y la contabilidad
> viven en moneda local**. Si necesita una factura en dólares, use la **facturación en moneda
> extranjera (2.7-b, §19–§30)**. Cobrar en dólares una venta en Bs es un **medio de pago**, no una
> factura en dólares.

---

## 2. Quién puede qué y el responsable de tasas

**No hay permisos ni roles nuevos.** El cobro multi-moneda reutiliza los permisos del POS y del
módulo de tipos de cambio que ya existen:

| Acción | Permiso | Dónde |
|---|---|---|
| Ver la configuración de monedas, las tasas y el estado de cada moneda | **`pos:view`** | `GET /pos/currency/config`, `GET /pos/currency/rates`; página **Monedas y tasas** (`/pos-currency`) |
| Guardar la configuración (monedas permitidas, política de tasa, vuelto, tope, mixto, equivalente) | **`pos:edit`** | `PATCH /pos/currency/config` (audita `POS_CURRENCY_CONFIG` `UPDATE`) |
| Ver los tipos de cambio en Tesorería y en `/pos-currency` | **`exchange-rates:view`** | `GET /exchange-rates`, `GET /exchange-rates/latest`; lista de tasas |
| **Cargar** una tasa del día | **`exchange-rates:create`** | `POST /exchange-rates` (y `POST /exchange-rates/bulk`, `POST /exchange-rates/import`) desde **Tesorería → Tipos de cambio** o desde el acceso directo de `/pos-currency` |
| **Editar** una tasa | **`exchange-rates:edit`** | `PATCH /exchange-rates/:id` |
| Eliminar una tasa | **`exchange-rates:delete`** | `DELETE /exchange-rates/:id` |
| Cobrar en divisa (efectivo, no-efectivo o mixto), abrir/cerrar caja con fondo/conteo por moneda y registrar movimientos en divisa | **`pos:create`** + terminal accesible + **caja abierta** | `POST /pos`, `POST /pos-sessions/open`, `PATCH /pos-sessions/:id/close`, `POST /pos-sessions/:id/cash-movements` |
| Ver el arqueo/desglose por moneda con arqueo ciego | **`pos:supervisor`** (o `*:*`) | El cajero los ve recién en el Z al cerrar |
| Ver el **Reporte de caja** (con el desglose por moneda) | **`pos:supervisor`** (o `*:*`) | `GET /pos/reports/cash` |
| Consultar la auditoría de la configuración | **`audit-logs`** | **Administración → Acceso → Logs de auditoría** (`POS_CURRENCY_CONFIG`) |
| **Facturar en divisa** (`invoiceCurrency`), anular o acreditar una factura en divisa | **`pos:create`** + terminal accesible + **caja abierta**; supervisor **`pos:supervisor`** + `sale-invoices:cancel` (anulación) o `sales-credit-notes:create` (NC) | `POST /pos`, `POST /pos/invoices/:id/cancel`, `POST /pos/invoices/:id/credit-note` (§19–§25) |
| **Revaluar la CxC en moneda extranjera** | **`fiscal-years:edit`** (permiso existente del módulo de revaluación) | `POST /exchange-rate-adjustments/preview`, `POST /exchange-rate-adjustments/revaluate`; pantalla **Revaluación por Diferencia de Cambio** (§24) |

### El responsable de tasas

- La **tasa del día** del ERP la carga el **responsable de tasas**, un usuario o rol del **área
  contable/tesorería** al que se le asignan los permisos **existentes** **`exchange-rates:create`**
  (cargar), **`exchange-rates:edit`** (corregir) y **`exchange-rates:view`** (leer). **No se crea un
  permiso ni un rol nuevo**: se asigna a un rol existente (o a un usuario del área contable) desde
  **Administración → Acceso → Roles** (cap. 05).
- **Dónde se cargan:** en **Tesorería → Tipos de cambio** (URL `/exchange-rates`), pestaña de
  tasas: **+ Nueva tasa** (o **Asignación masiva** / **Importar serie**), con **moneda origen**
  (la divisa, p. ej. `USD`), **moneda destino** (la local, p. ej. `BOB`), **fecha** (el día del
  tenant) y **tasa** (hasta 6 decimales; p. ej. `6,96`). Hay **una tasa por par y día**.
- **Qué se le asigna al responsable:** como mínimo `exchange-rates:view` y
  `exchange-rates:create`; si además corrige tasas cargadas, `exchange-rates:edit`. Quien no tenga
  esos permisos **ve** las tasas en el POS (porque `GET /pos/currency/config` viaja con `pos:view`)
  pero **no** puede cargarlas ni editarlas.
- **En `/pos-currency`:** la pestaña **Tasas del día** muestra las tasas vigentes y, si el usuario
  tiene `exchange-rates:create`, ofrece cargar/actualizar la tasa (el alta usa **el mismo
  `POST /exchange-rates`** del ERP). Sin ese permiso, la pestaña queda **solo lectura** y enlaza a
  **Tesorería → Tipos de cambio**. La API publica `canManageRates: true` cuando el usuario tiene
  `*:*`, `exchange-rates:create` o `exchange-rates:edit`; es el dato que usa la pantalla para
  habilitar la carga.
- **El POS lee la tasa, no la inventa:** el backend resuelve la tasa con el **motor único** del
  módulo de tipos de cambio y la **congela** en el pago (`PosPayment.exchangeRate`). Si después se
  edita la tasa, el pago ya registrado **no cambia**.
- **No hay tope, aprobación ni doble firma para cargar tasas** en 2.7: el control es **de proceso**
  (quién tiene los permisos). No se agregan roles ni permisos por el cobro multi-moneda.

> **Auditoría.** Guardar la configuración de monedas deja `AuditLog` **`POS_CURRENCY_CONFIG`**
> (`UPDATE`, con `before`/`after`). Los pagos ya dejan la auditoría de la venta, y los movimientos de
> caja su propia auditoría; no se crean auditorías nuevas salvo la configuración. Los cambios de
> tasas se consultan en la auditoría del módulo de tipos de cambio. Todo se lee con **`audit-logs`**
> en **Administración → Acceso → Logs de auditoría**.

### Qué NO cambia en los roles

- El **`CAJERO`** conserva sus permisos: cobra en divisa con **`pos:create`**, opera la apertura,
> el cierre y los movimientos, y **no** gana `pos:supervisor`, `exchange-rates:*` ni `settings` en
> escritura. No configura monedas ni carga tasas: eso es de **administración / responsable de
> tasas**.
- El **`POS_SUPERVISOR`** no cambia: sigue viendo el arqueo ciego y el Reporte de caja.
- El **`ADMIN`** (`*:*`) conserva todo.
- Configurar **Monedas y tasas** (`/pos-currency`) y **Tipos de cambio** (`/exchange-rates`) es
  tarea de administración; el seed del `CAJERO` trae `pos:edit` para operar la caja, pero la
  separación es **de proceso/pantalla**, no de un permiso nuevo.

---

## 3. Antes de empezar

1. **Monedas del ERP.** El POS ofrece las monedas que **el ERP tiene activas** para el tenant:
   - la **moneda local** (`isLocalCurrency`; si no hay ninguna marcada, la que indique
     `settings.baseCurrency`), que es la moneda de la factura y de la contabilidad y **siempre** se
     permite;
   - la **moneda del sistema** (`isSystemCurrency` o `settings.foreignCurrency`; en UAT2, `USD`),
     y
   - **cualquier moneda creada** en el ERP (**Configuración/ Tesorería → Monedas**).
   Se excluyen las **unidades de índice/ajuste** (`isIndexUnit`, p. ej. `UFV`) y las monedas
   **inactivas**. El POS nunca inventa una moneda: si no está en el ERP, no se puede cobrar con ella.
2. **Tasas cargadas.** Debe existir una **tasa** en `ExchangeRate` con par **`divisa → local`** (p.
   ej. `USD → BOB`) y la fecha que pida la política (`TODAY` = hoy del tenant; `LATEST` = última con
   fecha ≤ hoy). **Sin tasa, esa divisa no se puede cobrar**, aunque la moneda local y las demás
   sigan funcionando.
3. **Configuración del POS encendida.** `enabled = true` en **Monedas y tasas** (`/pos-currency`).
   Sin fila o con `enabled = false`, el POS se comporta como antes (solo local).
4. **Caja abierta y terminal asignada.** Como toda venta del POS: el usuario tiene que estar
   asignado a la terminal y la terminal con una sesión `OPEN`.
5. **Hábito de caja:** si la empresa va a recibir efectivo en divisa, conviene decidir desde el
   principio **qué vuelto se da** (`LOCAL` o `PAYMENT`), **quién carga la tasa** y **con qué
   frecuencia** (idealmente, al abrir el día), y **qué fondo en divisa** se deja en el cajón.
6. **Facturación en divisa (2.7-b, opcional):** si va a emitir la factura en USD, además debe
   estar `enabled = true`, `foreignInvoicing = true` y al menos una **divisa facturable**
   (por defecto, todas las habilitadas no locales); ver §20.

> **La tasa es del ERP, no del POS.** El POS muestra el estado de la tasa que devuelve
> `GET /pos/currency/config` (`rateStatus`: `TODAY` / `STALE` / `MISSING`), pero **no** la edita ni
> la crea por su cuenta. Si falta, la carga el **responsable de tasas** en **Tesorería → Tipos de
> cambio**.

---

## 4. Activación y parametrización paso a paso

### 4.1 La página «Monedas y tasas» (`/pos-currency`)

**Ruta:** `Ventas → Punto de venta → Monedas y tasas` (URL `/pos-currency`). Entra con
`pos:view`; sin `pos:edit` queda en **modo solo lectura** con el aviso «Modo solo lectura: no
tienes permiso para editar la configuración de monedas (pos:edit).». Tiene tres pestañas:

- **Configuración:** el interruptor **«Habilitar cobro multi-moneda»** (`enabled`), la sección
  **Monedas permitidas** (switch **«Todas las monedas activas del ERP»** + checklist; la local
  figura como **«Boliviano (BOB) — moneda local (siempre permitida)»** y cada divisa como
  `Nombre (CÓDIGO)`; vacío = todas), **Política de tasa** (**«Tasa del día (TODAY)»** / **«Última
  tasa registrada (LATEST)»**), **Política de vuelto** (**«Vuelto en moneda local (LOCAL)»** /
  **«Vuelto en la moneda del pago (PAYMENT)»**), **Efectivo en moneda extranjera** (switch
  **«Permitir efectivo en moneda extranjera»** + **«Tope de efectivo extranjero (Bs)»**),
  **Pagos mixtos** (switch **«Permitir pagos mixtos en distintas monedas»**) y **Mostrar
  equivalente** (switch **«Mostrar equivalente en moneda local»**), con el botón **«Guardar
  configuración»** (toast **«Configuración de monedas guardada»**; si falla, **«No se pudo guardar
  la configuración de monedas.»** o el literal del backend).
- **Tasas del día:** tabla **Moneda** | **Tasa (→ BOB)** | **Fecha** | **Estado** | **Acción**,
  con estados **«Hoy»** (`TODAY`), **«Vencida»** (`STALE`) o **«Sin tasa»** (`MISSING`), y la
  acción **«Cargar tasa»** (si no hay tasa de hoy y el usuario tiene `exchange-rates:create`) o
  **«Actualizar tasa»** (si la tasa de hoy ya existe y tiene `exchange-rates:edit`): input **«Tasa
  de hoy (USD → BOB)»** + **«Guardar tasa»** / **«Cancelar»** (toasts **«Tasa de USD registrada»**
  / **«Tasa de USD actualizada»**). Botón **«Tipos de cambio»** (título «Abrir Configuración →
  Tipos de cambio (responsable de tasas)») que lleva a `/exchange-rates`.
  Incluye la nota: «El responsable de las tasas es el usuario con los permisos
  exchange-rates:create / exchange-rates:edit (área contable). El POS lee la tasa vigente; no la
  inventa. Si ya existe la tasa de hoy, se actualiza con exchange-rates:edit.».
- **Resumen:** rango **Desde**/**Hasta** (día calendario del tenant; por defecto, el mes en curso)
  y **Consultar**. Si el usuario tiene `pos:supervisor`, consulta el Reporte de caja y muestra la
  tabla **por moneda** (Apertura, Recibido, Vuelto, Reembolsos, Propinas, Movimientos, Esperado,
  Contado, Diferencia, Tasa, Equivalente Bs) con los totales en Bs; si no tiene `pos:supervisor`,
  la sección avisa **«El resumen por moneda se consulta en el Reporte de caja»** con el botón **«Ir
  a Reporte de caja»** (`/pos-sessions`, pestaña Reporte). Enlace **«Ver reporte de caja
  completo»**.

> **Con el programa apagado**, la página avisa **«El cobro multi-moneda está desactivado: el POS
> cobra solo en moneda local. Activá el interruptor maestro y guardá para ofrecer divisas.»** La
> pantalla no cambia el comportamiento de la caja hasta que se activa y guarda. Si no hay monedas
> extranjeras activas en el ERP: «No hay monedas extranjeras activas en el ERP además de la moneda
> local. Creá una en Configuración → Monedas o revisá las monedas activas.».

### 4.2 Configuración: campos, defaults y reglas

La configuración es **una fila por empresa** (`PosCurrencyConfig`). `GET /pos/currency/config`
(`pos:view`) devuelve la configuración efectiva (defaults si no hay fila) con `enabled`,
`currencyCodes`, `ratePolicy`, `changePolicy`, `allowForeignCash`, `maxForeignCashBase`,
`allowMixedPayments`, `showEquivalent`, `isDefault` (`true` = no hay fila guardada), `asOf` (hoy del
tenant, `YYYY-MM-DD`), `localCurrency: {code, name, symbol, decimals}`,
`systemCurrency: {code, name, symbol, decimals} | null`, `currencies[]` (cada moneda activa
no-index del tenant con `code`, `name`, `symbol`, `decimals`, `isLocal`, `isSystem`, `rate`,
`rateDate`, `rateStatus` y `enabledForPos`), `canManageRates`, `updatedAt` y `updatedById`
(`null` si `isDefault`). `PATCH /pos/currency/config` (`pos:edit`) es un **upsert parcial**:
`currencyCodes` **reemplaza** la lista (`[]` = todas), y la respuesta tiene la **misma forma del
GET**. Deja `AuditLog` **`POS_CURRENCY_CONFIG`** `UPDATE` con `before`/`after` (el diff de los 8
campos y `fields`, con el `kind: 'document-change'` del auditor de documentos), `action: 'UPDATE'` y
`entityId` de la fila (la que se crea si era default); un `PATCH` **sin cambios** no escribe fila de
auditoría; en el diff `maxForeignCashBase` va como **string** del `Decimal` (p. ej. `"50.5"`).
**Tipos del JSON:** `maxForeignCashBase` y `currencies[].rate` son **number** (`rate` es
`null` sin tasa); `currencies[].rateDate` es **`YYYY-MM-DD` | `null`** (día calendario de la columna
de la tasa, no ISO); `rateStatus` es `TODAY`/`STALE`/`MISSING`; `updatedById` es el `sub` del usuario
que guardó; `canManageRates` es `true` con `*:*`, `exchange-rates:create` o `exchange-rates:edit`.

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro** del cobro en moneda extranjera. En `false` (o sin fila) el POS queda igual que antes: solo local |
| `currencyCodes` | `[]` | arreglo de códigos de moneda activos, no-index y del tenant | **Subconjunto de monedas permitidas** para cobrar en el POS. Vacío = **todas** las activas no-index del ERP. La **local siempre se permite**, aunque no venga en la lista; la moneda del sistema y las creadas se habilitan marcándolas |
| `ratePolicy` | `TODAY` | `TODAY` \| `LATEST` | **Qué tasa exige** para cobrar en una divisa: `TODAY` = la **del día** del tenant; `LATEST` = la **última** con fecha `≤` hoy (puede estar vencida). Si no hay ninguna, esa divisa no se cobra |
| `changePolicy` | `LOCAL` | `LOCAL` \| `PAYMENT` | **Moneda del vuelto** del efectivo en divisa: `LOCAL` = en Bs (default); `PAYMENT` = en la **misma moneda del pago** (p. ej. si pagan en USD, vuelto en USD) |
| `allowForeignCash` | `true` | booleano | ¿Se admite **efectivo en divisa**? En `false`, la divisa solo se puede cobrar por tarjeta, transferencia o QR |
| `maxForeignCashBase` | `0` | número `>= 0` (máximo 2 decimales) | **Tope por pago en efectivo en divisa**, expresado en **Bs equivalentes**; **0 = sin tope**. Se compara `round((cashReceived ?? amount) × tasa, 2)` (el efectivo recibido valorado en Bs). Si lo supera, se rechaza con el literal de §17 |
| `allowMixedPayments` | `true` | booleano | ¿Se admiten **pagos mixtos** (varias monedas en la misma venta)? En `true`, se pueden combinar filas en Bs y en divisa; en `false`, **todos** los pagos de la venta deben usar la **misma moneda** |
| `showEquivalent` | `true` | booleano | El POS muestra el **equivalente en moneda local** (y en la moneda del pago) junto a la tasa y el vuelto. Es una ayuda de pantalla: no cambia importes, asiento ni arqueo |

**Reglas de validación de la configuración** (el backend revalida y responde **400** si algo no
cumple; la página valida la forma antes de guardar):

- `currencyCodes` debe ser un **subconjunto válido**: monedas del tenant, **activas**, **no-index**.
  Un código inexistente o inactivo → **400** `La moneda ${code} no existe o no está activa.`; una
  **unidad de índice** → **400** `La moneda ${code} es una unidad de índice y no se puede usar para
  cobrar en el POS.` La **local** se acepta siempre; los duplicados se deduplican (en mayúsculas).
- `maxForeignCashBase` debe ser un número finito `>= 0`, **`<= 999999999999.99`** y con **máximo 2
  decimales** → si no, **400** `El tope de efectivo extranjero debe ser un número mayor o igual a 0
  con máximo 2 decimales.`
- `ratePolicy` inválido → **400** `La política de tasa debe ser "TODAY" o "LATEST".`; `changePolicy`
  inválido → **400** `La política de vuelto debe ser "LOCAL" o "PAYMENT".`; un booleano no booleano
  → **400** `El campo ${field} debe ser booleano.`; `currencyCodes` que no sea una lista → **400**
  `currencyCodes debe ser una lista de códigos de moneda.`
- Los campos desconocidos del body se ignoran (no se rechaza por campo extra).
- La configuración **no exige tasa** para guardarse: se puede dejar `enabled = true` con una divisa
  sin tasa; el POS la muestra como **«Sin tasa»** y **bloquea solo el cobro en esa divisa** (la
  moneda local y las divisas con tasa siguen operando). Ver §8.

### 4.3 Tasas del día (responsable de tasas)

1. Abra **Tesorería → Tipos de cambio** (`/exchange-rates`) o entre desde **Monedas y tasas →
   Tasas del día → Tipos de cambio**.
2. Cree la tasa del día con **+ Nueva tasa**: **moneda origen** = la divisa (p. ej. `USD`), **moneda
   destino** = la local (p. ej. `BOB`), **fecha** = hoy del tenant y **tasa** (p. ej. `6,96`).
   También puede usar **Asignación masiva** (rango de fechas) o **Importar serie**.
3. Vuelva a **Monedas y tasas → Tasas del día** y recargue la página: la moneda debe figurar en
   estado **«Hoy»** (`TODAY`). También puede cargar/actualizar la tasa ahí mismo con **«Cargar
   tasa»** (si no hay tasa de hoy y tiene `exchange-rates:create`) o **«Actualizar tasa»** (si la
   tasa de hoy existe y tiene `exchange-rates:edit`), con el input **«Tasa de hoy (USD → BOB)»** y
   **«Guardar tasa»**; el alta llama a `POST /exchange-rates` y la actualización a
   `PATCH /exchange-rates/:id` con `{rate}`. Prevalidación del input: «Ingresa la tasa de hoy para
   guardar.» e «Ingresa una tasa mayor a cero con hasta 6 decimales.».
4. Si la empresa usa `ratePolicy = LATEST`, alcanza con que exista una tasa con fecha `≤` hoy: la
   moneda aparece con esa tasa y fecha, en estado **«Vencida»** (`STALE`) si no es de hoy.
5. Si la tasa falta (`MISSING`) o está vencida con política `TODAY`, **el POS sigue operando en
   moneda local** y muestra el aviso de tasa pendiente; el cobro en esa divisa queda bloqueado
   hasta que la tasa exista.

> **Una tasa por par y día.** Si carga dos veces el mismo par y la misma fecha, el ERP lo rechaza;
> para corregir una tasa del día edite la existente (`exchange-rates:edit`). Cambiar la tasa **no**
> modifica los pagos ya registrados: cada pago guarda su **tasa congelada**.

### 4.4 Ejemplo de parametrización

Empresa con moneda local **BOB** (`Bs`), moneda del sistema **USD** y una moneda creada **EUR**:

1. En **Monedas y tasas → Configuración**, active **«Habilitar cobro multi-moneda»**.
2. En **Monedas permitidas**, marque **USD** y **EUR** (BOB queda fija).
3. **Política de tasa:** `TODAY` (exige la tasa del día). **Política de vuelto:** `LOCAL` (vuelto en
   Bs). **Efectivo extranjero:** permitido. **Tope:** `500,00` Bs equivalentes. **Pagos mixtos:**
   permitidos. **Mostrar equivalente:** activo.
4. **Guardar** (deja `AuditLog` `POS_CURRENCY_CONFIG`).
5. En **Tesorería → Tipos de cambio**, cargue **USD → BOB** del día con tasa **6,96** y, si va a
   cobrar en euros, **EUR → BOB** del día.
6. En **Monedas y tasas → Tasas del día** verifique **USD — 6,96 — Hoy** y **EUR — Hoy** (columnas
   **Moneda**, **Tasa (→ BOB)**, **Fecha**, **Estado**, **Acción**).
7. Abra caja en la terminal indicando el **fondo en divisas** (p. ej. **USD 50,00**) además del
   fondo local (§9).

---

## 5. Cómo se calcula (fórmulas y redondeo)

**La tasa.** El backend resuelve `ExchangeRate(from = moneda del pago, to = moneda local)` con el
motor único del módulo de tipos de cambio:

- **`TODAY`:** exige una tasa con fecha = **hoy del tenant** (`startOfTenantDay`). Si no existe,
  **400** con el literal de §8.
- **`LATEST`:** toma la **última tasa con fecha ≤ hoy**. Si no hay ninguna, **400** con el literal
  de §8.
- **Moneda local:** tasa **1** (no consulta `ExchangeRate`).
- **La tasa se congela** en el pago (`PosPayment.exchangeRate`): editar la tasa después **no**
  cambia el pago registrado. La tasa tiene hasta **6 decimales** y el dinero **2** (redondeo
  `ROUND_HALF_UP` del motor `Money`, una sola vez por concepto).

**El importe base.** Cada pago tiene un **importe en su moneda** (`amount`) y un **importe base**
(`baseAmount`) = lo que ese pago **cubre de la venta en Bs**. La validación de la venta es
**Σ `baseAmount` de los pagos = `total` de la factura**, exacto al centavo (el efectivo puede
sobrar y devolverse como vuelto; el no-efectivo no puede exceder lo que falta).

| Caso | Lo que manda el cliente (`amount` / `cashReceived`) | `baseAmount` (Bs) | Vuelto | Efectivo que queda en caja |
|---|---|---|---|---|
| **Efectivo en Bs** | `amount` = lo **aplicado** a la venta; `cashReceived` = lo recibido (si falta, = `amount`) | lo aplicado (tasa 1) | `cashReceived − amount`, en **Bs** | lo aplicado en Bs |
| **No-efectivo en divisa** (tarjeta, transferencia, QR) | `amount` = importe **cobrado** en la divisa; sin `cashReceived` | `round(amount × tasa, 2)` | — | — (no es efectivo) |
| **Efectivo en divisa, vuelto `LOCAL`** (default) | `amount` = `cashReceived` = lo **recibido** en la divisa (p. ej. `{method:'cash', currency:'USD', amount:20, cashReceived:20}`) | lo que **falta cubrir** de la venta, acotado a `tenderedBase = round(cashReceived × tasa, 2)` | `changeBaseAmount = tenderedBase − baseAmount`; `changeCurrency = local`; `changeAmount = changeBaseAmount` (en **Bs**) | **`cashReceived`** en la divisa (entra completo); sale el vuelto en Bs |
| **Efectivo en divisa, vuelto `PAYMENT`** | `amount` = importe **aplicado** en la divisa; `cashReceived` = lo **recibido** en la divisa | `round(amount × tasa, 2)` | `changeAmount = cashReceived − amount` en la **divisa**; `changeCurrency = divisa`; `changeBaseAmount = round(changeAmount × tasa, 2)` (informativo) | **`amount`** en la divisa (lo aplicado; el vuelto sale en la misma divisa) |

- **`cashReceived`** existe solo en los pagos en **efectivo** y está en la **moneda del pago**;
  debe ser `≥` lo aplicado (si no, **400** `El efectivo recibido (${recibido}) no puede ser menor que
  el importe aplicado (${aplicado}).`). En el no-efectivo el importe es exactamente lo cobrado.
- **El efectivo en moneda local siempre da el vuelto en moneda local**, aunque `changePolicy` sea
  `PAYMENT`.
- **El vuelto en `LOCAL`** se calcula en **Bs** sobre el **equivalente de lo recibido**
  (`tenderedBase`), no sobre lo aplicado: es la forma de que el cajón cuadre (entra la divisa y sale
  el cambio en Bs). El **efectivo en divisa** que queda en caja es **todo lo recibido**. **El vuelto
  en `PAYMENT`** devuelve la **misma divisa** y deja en el cajón solo lo **aplicado** en esa divisa.
- **Cuadre y orden de las bases:** primero se fijan las bases de los **no-efectivo**, del **efectivo
  local** y del **efectivo en divisa con vuelto `PAYMENT`**; el **efectivo en divisa con vuelto
  `LOCAL`** cubre **lo que falta** (`restante = total − Σ base ya fijadas`), acotado a
  `tenderedBase`, en el orden de `payments[]`. Σ `baseAmount` de los pagos (más `advance` y
  `credit` en local) debe igualar el **total en Bs** exacto al centavo.
- **Tasa congelada y revaluación:** el pago guarda la tasa del día en que se cobró; la
  **valorización** de la divisa en el arqueo usa la **tasa del día de la consulta/cierre** y es
  **informativa** (no se contabiliza una revaluación de caja). Un pago de USD 20 cobrado a 6,96 y
  valorizado al cierre a 7,00 vale 140,00 en el arqueo aunque su base haya sido 139,20: la
  diferencia es de **valorización**, se ve en el arqueo y no es un asiento.
- **Tope de efectivo extranjero:** si un pago en efectivo en divisa supera `maxForeignCashBase` en
  Bs equivalentes, se rechaza con **400** (literal en §17). Se compara el **efectivo recibido
  valorado en Bs**: `round((cashReceived ?? amount) × tasa, 2)` contra el tope. **0 = sin tope**.
  El tope es **por pago**, no por venta; y solo aplica al **efectivo** en divisa (no al
  no-efectivo). Con `allowForeignCash = false`, todo pago en efectivo en divisa se rechaza con
  **400** `El pago en efectivo en USD no está permitido por la configuración del POS.` (la divisa
  solo se cobra por tarjeta, transferencia o QR).
- **Pagos mixtos:** con `allowMixedPayments = true` se combinan filas en Bs y en divisa (o en dos
  divisas); con `false`, **todas** las filas deben usar la **misma moneda** (si no, **400** con el
  literal de §17). El **crédito** y el **abono** solo se aceptan en **moneda local** (si no, **400**
  `El crédito y el abono solo se aceptan en la moneda local.`; no generan `PosPayment`).
- **Orden de validación** (el backend es autoritativo): primero **crédito/abono** solo en local y
  **pagos mixtos**; luego, por cada pago, la **moneda** ((1) el código debe existir en `Currency`
  del tenant, estar **activo** y **no ser de índice** → si no, `La moneda ${code} no existe o no
  está activa.`; (2) el programa debe estar **habilitado** y, si `currencyCodes` no está vacío,
  incluir el código → si no, `La moneda ${code} no está habilitada para cobrar en el POS.`);
  (3) la **tasa** según la política → si falta, el literal de §8; después el **efectivo en divisa**
  (permitido y **tope**); y al final la **Σ base** contra el total (cuadre).
- **Mensajes de cuadre (los existentes, conservados):** si sobra → **400** `El pago (Bs ${pagado})
  excede el total de la venta (Bs ${total}). Registre el vuelto en cashReceived y ajuste el monto
  imputado a la venta.`; si falta → **400** `El pago (Bs ${pagado}) es insuficiente para el total de
  la venta (Bs ${total}).`; con crédito → **400** `La suma de pagos y crédito (Bs ${declarado}) no
  coincide con el total de la venta (Bs ${total}).`
- **Mostrar equivalente:** con `showEquivalent = true`, el POS muestra el equivalente en Bs de
  cada pago, la tasa aplicada y el vuelto calculado. Es informativo: los importes que se persisten
  son los de las fórmulas de arriba.

> **El redondeo es el del motor de dinero, no el de cada pantalla.** El FE precalcula y muestra con
> las **mismas reglas** (2 decimales, mitad hacia arriba, tasa con 6 decimales); el backend es
> **autoritativo** y revalida `Σ base = total`, el vuelto, el tope y la moneda.

---

## 6. Cobrar en el POS (operación)

Con `enabled = true`, el **checkout** suma el **selector de moneda** por cada fila de pago. Con
`enabled = false` (o sin fila) el checkout se ve **igual que antes**: solo moneda local.

### 6.1 La pantalla

- **Selector de moneda en cada pago** (etiqueta accesible `Moneda del pago N`): lista la **moneda
  local** (`BOB — Boliviano (moneda local)`) y las **monedas permitidas** con tasa usable (p. ej.
  `USD — Dólar estadounidense — tasa 6,960000`); la local **siempre** está; una divisa **sin tasa
  usable** o con el efectivo extranjero deshabilitado aparece **deshabilitada** y muestra el
  motivo. El **Monto** de la fila se escribe en **la moneda elegida** (el importe aplicado a la
  venta); en el **efectivo** se escribe además lo **Recibido** en esa moneda. El POS arma el pago
  con la forma que espera el backend (§5): en efectivo en divisa con vuelto `LOCAL` envía
  **recibido = `amount` = `cashReceived`**; con vuelto `PAYMENT` envía `amount` = **aplicado** y
  `cashReceived` = **recibido**; en local y en no-efectivo, como siempre.
- **Efectivo en Bs:** `Monto` (aplicado) + `Recibido`; `Cambio` = Recibido − Monto.
- **Efectivo en divisa con vuelto `LOCAL`:** un solo campo, **`Recibido (USD)`** (lo recibido en la
  divisa); el POS muestra **`Tasa: 6,960000`** · **`Recibido: $ 20,00 = Bs 139,20`** · **`Aplicado a
  la venta: Bs 100,00`** · **`Vuelto: Bs 39,20`**. En caja queda la divisa **completa** y el vuelto
  sale en Bs.
- **Efectivo en divisa con vuelto `PAYMENT`:** **`Monto (USD)`** (aplicado) + **`Recibido (USD)`**;
  `Tasa: 6,960000`; **`Aplicado: $ 10,00 = Bs 69,60`**; **`Vuelto: USD 5,00 (Bs 34,80)`**. En caja
  queda la divisa **aplicada** (lo recibido menos el vuelto en divisa).
- **No-efectivo en divisa:** **`Monto (USD)`**; `Tasa: 6,960000` · **`Equivalente: Bs 69,60`** (si
  `showEquivalent`); el importe es exactamente lo cobrado y no hay vuelto ni movimiento de cajón.
  El **QR** sigue registrándose con **Referencia** (sin integración bancaria) y **puede cobrarse
  en divisa** como método no-efectivo: no cambia su flujo ni el asiento (el cobro se asienta en Bs
  por el equivalente).
- **Pagos mixtos:** varias filas (Bs + divisa, o dos divisas) mientras `allowMixedPayments = true`;
  con `false`, todas las filas deben estar en la **misma moneda**.
- **Totales en Bs:** **Total / Pagado / Restante** siguen en **Bs (base)** (cuando el multi-moneda
  está activo, los rótulos llevan **`(Bs)`**) y se muestra **Pagado por moneda**: p. ej. `Bs 30,40`
  y `$ 10,00 (aplicado Bs 69,60)`. **«Completar Venta»** exige que la **Σ base de los pagos =
  Total** y que el vuelto de cada efectivo sea válido (lo recibido no puede ser menor que lo
  aplicado). El efectivo puede sobrar (se devuelve como vuelto); el no-efectivo no puede exceder
  lo que falta. Si el servidor rechaza el cuadre, muestra su literal y la venta **no** se registra
  (el carrito se conserva). En pantalla, los cuadres existentes siguen siendo `El pago excede el
  total.` y `Faltan Bs 30,40 por cobrar o asignar a crédito.` (p. ej.).
- **Crédito y abono:** el selector de **Crédito (fiado)** y el **Abono del cliente** solo operan en
  **moneda local**; en la práctica el crédito y el abono no llevan selector de moneda porque **solo
  se aceptan en Bs**.
- **Propina (2.3):** sin cambios; se cobra en **Bs** con su forma de pago (`tipPaymentMethod`), y
  con pagos en divisa puede cobrarse en efectivo Bs aparte, como hoy.
- **Lealtad (2.5):** cupones, puntos y regalos siguen en **Bs (base)**; los pagos en divisa se
  aplican al total en Bs ya descontado.
- **Delivery (2.6):** sus pagos se cobran **solo en moneda local** (si se manda otra, **400** con el
  literal de §17); el modo Delivery no cambia por 2.7.
- **Aviso de tasa pendiente:** si falta la tasa del día de alguna moneda habilitada, el POS muestra
  el **chip/aviso** `Tasa del día pendiente para USD: solo se cobra en moneda local.` (con el
  código de la moneda) y, si tiene permiso, el acceso a **Monedas y tasas** (`/pos-currency`). El
  cobro en **moneda local** sigue disponible.
- **Post-venta / éxito:** el bloque **Pagos** del éxito —que se pinta **solo si hay divisa, vuelto o
  reembolso**; sin multi-moneda el éxito sigue diciendo **«Pago registrado automáticamente»**—
  muestra: local `Efectivo: Bs 100,00`; divisa `Efectivo USD 20,00 × 6,960000 = Bs 139,20`;
  `Vuelto: Bs 39,20` (o `Vuelto: 5,00 USD (Bs 34,80)`); `Total` en Bs. En el post-venta, los
  reembolsos (`isRefund`) se marcan **`Reembolso · <método>`** y en local con signo **`−`**.
  La respuesta de `POST /pos` agrega `currency` (la moneda de la factura,
  local) y `payments[]` con el detalle de cada cobro: `id`, `incomingPaymentId`, `method`
  (`CASH`/`CARD`/`BANK_TRANSFER`/`QR`), `currency`, `amount`, `exchangeRate`, `baseAmount`,
  `cashReceived`, `changeCurrency`, `changeAmount`, `changeBaseAmount`, `reference` e `isRefund`.
  `GET /pos/invoices/:id/post-sale` publica la misma lista (`payments[]`), y
  `GET /sale-invoices/:id` la agrega **solo** en facturas POS; en facturas POS legacy (sin filas
  `PosPayment`) el detalle se **deriva** de `IncomingPaymentLine` `POSTED` (`id: null`,
  `currency = SaleInvoice.currency`, `exchangeRate: 1`, `amount = baseAmount = line.amount`,
  `cashReceived/change*: null`, `reference = IncomingPayment.referenceNo`, `isRefund: false`). Las
  facturas no-POS no cambian. El detalle del pago muestra la **moneda**, la **tasa**, el **importe
  en esa moneda**, el **equivalente en Bs** y el **vuelto** (moneda e importe); el mensaje de éxito
  indica el vuelto en la moneda configurada. El **ticket/PDF** lo emite el backend (§13).

### 6.2 Pasos

1. Abra caja en la terminal (§9) y verifique el **fondo por moneda**.
2. Arme el carrito, elija cliente y, si corresponde, la **lealtad** y la **propina** (en Bs).
3. Pulse **Cobrar** y, en la fila de pago, elija la **moneda** (p. ej. **USD**).
4. Escriba el **Monto** (lo que se aplica a la venta) en esa moneda; si es **efectivo**, escriba lo
   **Recibido** en esa moneda. Revise la **tasa**, el **equivalente en Bs** y el **vuelto** que
   muestra el POS.
5. Si hace falta, agregue otra fila de pago (mixto) en Bs o en otra divisa.
6. Verifique **Total / Pagado / Restante** en Bs: **Restante = 0,00**.
7. Pulse **Completar Venta**. La factura nace en **moneda local** con su IVA y su asiento en Bs; el
   cobro se registra en base (`IncomingPayment`) y el **detalle POS** (`PosPayment`) guarda la
   divisa, la tasa, la base y el vuelto; la respuesta trae `payments[]` con ese detalle.
8. Entregue el **vuelto** en la moneda que corresponda y, si la terminal lo tiene, el **cajón** se
   abre según la configuración de impresión (2.4).

> **El cajero cobra, no configura.** El selector de moneda, la política de vuelto, el tope y la
> tasa los define **administración / el responsable de tasas**; el cajero opera con lo que el POS
> le muestra. Si una moneda no aparece o una tasa falta, no es un permiso del cajero: se pide a
> quien corresponda.

---

## 7. Ejemplos numéricos

Todos los ejemplos usan la moneda local **BOB** (`Bs`) y la divisa **USD**, con **IVA 13 %
`BOLIVIA_SIN` incluido** cuando se muestra el asiento. Los importes **en pantalla** usan coma
decimal (`Bs 100,00`); los **mensajes** del backend usan **2 decimales con punto** (`Bs 100.00`).
Los ejemplos parten del **total de la venta** (p. ej. **Bs 100,00** con IVA incluido: neto 87,00 +
IVA 13,00); no del precio de lista. Un artículo con **precio de lista 100,00** y IVA 13 %
**agregado** (precio neto) factura **113,00**: con USD 20,00 a 6,96 el vuelto pasa a ser **26,20 Bs**
y el esperado local **−26,20** (el resto de las fórmulas no cambia). Con **IVA incluido** y total
113,00 el motor `BOLIVIA_SIN` da neto 98,31 + IVA 14,69; el total y los pagos no cambian.

### 7.1 Tasa 6,96 — efectivo USD con vuelto en Bs (`changePolicy = LOCAL`)

Venta de **Bs 100,00**; el cliente paga con **USD 20,00**; tasa **6,96**; tope sin limitar:

| Concepto | Valor |
|---|---|
| Total de la venta (Bs) | 100,00 |
| Recibido (USD) | 20,00 |
| Equivalente de lo recibido (`20,00 × 6,96`) | 139,20 Bs |
| Base aplicada a la venta | **100,00 Bs** |
| Vuelto (`139,20 − 100,00`), en **Bs** | **39,20 Bs** |
| Efectivo que queda en caja | **USD 20,00** |
| Esperado local (Bs) | **−39,20** |
| Esperado en USD | **+20,00** |
| Valor total del turno (informativo, tasa 6,96) | 100,00 |

Tickets del backend (importes con **2 decimales y punto**): en **ESC/POS** el `×` se translitera a
`x` (`TOTAL: 100.00`; `Efectivo USD 20.00 x 6.960000` … `= 139.20`; `Vuelto: 39.20 Bs`); en el
**PDF** se conserva `×` (`Efectivo | 20.00 USD | × 6.960000 | = 139.20`; fila `Vuelto` `39.20 BOB`).
En la **pantalla** del POS (formato
local es-ES): `Efectivo USD 20,00 × 6,960000 = Bs 139,20`; `Vuelto: Bs 39,20`. El
pago se envía como `{method:'cash', currency:'USD', amount:20, cashReceived:20}`; el `PosPayment`
guarda `amount = 20`, `cashReceived = 20`, `baseAmount = 100`, `exchangeRate = 6.96`,
`changeCurrency = BOB`, `changeAmount = 39.20`, `changeBaseAmount = 39.20`; el `IncomingPayment`
es de **100,00 Bs**.
Comprobación: `20,00 × 6,96 = 139,20`; `139,20 − 100,00 = 39,20`; `39,20 + 100,00 = 139,20`.

### 7.2 Tasa 6,96 — efectivo USD con vuelto en USD (`changePolicy = PAYMENT`)

Venta de **Bs 69,60**; el cliente entrega **USD 15,00** y se le aplican **USD 10,00**
(`10,00 × 6,96 = 69,60`); el vuelto es de **USD 5,00** en efectivo:

| Concepto | Valor |
|---|---|
| Total de la venta (Bs) | 69,60 |
| Aplicado en USD | 10,00 |
| Recibido (USD) | 15,00 |
| Base aplicada (`10,00 × 6,96`) | **69,60 Bs** |
| Vuelto (`15,00 − 10,00`), en **USD** | **5,00 USD** |
| Equivalente del vuelto (informativo, `5,00 × 6,96`) | 34,80 Bs |
| Efectivo que queda en caja | **USD 10,00** (lo aplicado) |
| Esperado local (Bs) | **0,00** |
| Esperado en USD | **+10,00** |

En `PAYMENT` el cajón **no entrega Bs**: devuelve la misma divisa y se queda con lo aplicado.
El pago se envía como `{method:'cash', currency:'USD', amount:10, cashReceived:15}`; el
`PosPayment` guarda `amount = 15` (lo recibido), `cashReceived = 15`, `baseAmount = 69.60`,
`changeCurrency = USD`, `changeAmount = 5.00`, `changeBaseAmount = 34.80`; ticket ESC/POS:
`Efectivo USD 15.00 x 6.960000` … `= 104.40`; `Vuelto: 5.00 USD (Bs 34.80)` (en el PDF, `×`; en la
pantalla: `Vuelto: 5,00 USD (Bs 34,80)`).

### 7.3 Tasa 6,96 — no-efectivo en USD

Venta de **Bs 69,60**; el cliente paga con **tarjeta en USD 10,00**; tasa **6,96**:

| Concepto | Valor |
|---|---|
| Total de la venta (Bs) | 69,60 |
| Importe cobrado en USD (tarjeta) | 10,00 |
| Base aplicada (`10,00 × 6,96`) | **69,60 Bs** |
| Vuelto | — (no es efectivo) |
| Esperado local (Bs) | **0,00** (no entra al cajón) |
| Esperado en USD | **0,00** (no hay efectivo) |
| Desglose por método | **Tarjeta en USD 10,00** (equivalente **69,60 Bs**) |
| Esperado en Bs del desglose | 69,60 (se concilia por el método, no por el cajón) |

El mismo cálculo aplica a **transferencia** o **QR** en USD: el cobro es un `IncomingPayment` en
**Bs** por 69,60 (Dr Banco / Cr CxC), con el detalle POS en USD 10,00 y tasa 6,96.

### 7.4 Pago mixto (efectivo USD + efectivo Bs)

Venta de **Bs 100,00**; tasa **6,96**; dos filas:

1. **Efectivo USD 10,00** → `10,00 × 6,96 = 69,60` de base aplicada, **sin vuelto** (recibido
   USD 10,00; base 69,60; cambio 0,00).
2. **Efectivo Bs 40,00** recibido → se aplican **30,40** a la venta y se devuelven **9,60 Bs** de
   vuelto (base 30,40).

| Concepto | Valor |
|---|---|
| Σ base aplicada | `69,60 + 30,40 =` **100,00** = Total |
| Esperado local (Bs) | **+30,40** (`40,00 − 9,60`) |
| Esperado en USD | **+10,00** |
| Valor total (informativo) | `30,40 + 10,00 × 6,96 =` **100,00** |

Con `allowMixedPayments = false` esta venta se rechaza con **400** `La configuración no permite
pagos mixtos en distintas monedas.` (p. ej. una fila en USD y otra en Bs). En `true` se permite.

**Variante (el efectivo en divisa cubre el resto).** Venta de **Bs 100,00**, tasa **6,96**: fila
de **efectivo en Bs 50,00** (aplicado 50,00, sin vuelto) + fila de **efectivo USD 20,00** recibido.
El POS fija primero la base del efectivo local (50,00); el efectivo en divisa cubre el **restante
50,00** (`tenderedBase = 20,00 × 6,96 = 139,20`): `baseAmount = 50,00`, `changeBaseAmount = 139,20 −
50,00 = 89,20` **en Bs**; `amount = cashReceived = 20,00`. Esperado local = `50,00 − 89,20 =`
**−39,20**; esperado USD **+20,00**; valor total = `20,00 × 6,96 − 39,20 =` **100,00**. La fila de
efectivo en divisa con vuelto `LOCAL` es la que cubre lo que falta **después** de fijar las demás
bases; el orden de `payments[]` decide cuál de las filas `LOCAL` cubre el restante.

### 7.5 Tope de efectivo extranjero

Configuración con `maxForeignCashBase = 100,00` y tasa **6,96**:

- Un pago en efectivo en USD con **USD 20,00** recibidos equivale a `20,00 × 6,96 = 139,20` Bs, que
  **supera** el tope de 100,00 → **400** `El pago en efectivo en USD supera el tope permitido (Bs
  100.00).` (el tope se evalúa sobre el **efectivo recibido valorado en Bs**:
  `round((cashReceived ?? amount) × tasa, 2)`).
- Un pago en efectivo en USD con **USD 10,00** (`10,00 × 6,96 = 69,60`) **no** supera el tope:
  se acepta.
- Un pago **no-efectivo** (tarjeta) de USD 20,00 **no** está sujeto al tope: el tope es solo para
  el **efectivo en divisa**.
- Con `allowForeignCash = false`, cualquier pago en **efectivo** en USD se rechaza con **400**
  `El pago en efectivo en USD no está permitido por la configuración del POS.` (sin importar el
  monto).
- Con `maxForeignCashBase = 0` **no hay tope**.

### 7.6 Tasa 7,00

Si la tasa del día es **7,00** (por ejemplo, otro día), la misma venta da otros equivalentes:

| Caso | Total (Bs) | Pago | Base | Vuelto | Esperado |
|---|---|---|---|---|---|
| Efectivo USD exacto | 140,00 | Recibido USD 20,00 | 140,00 | 0,00 | Local 0,00; USD +20,00 |
| Efectivo USD con vuelto Bs | 100,00 | Recibido USD 20,00 (`20 × 7,00 = 140,00`) | 100,00 | **40,00 Bs** | Local −40,00; USD +20,00 |
| Efectivo USD con vuelto USD (`PAYMENT`) | 70,00 | Recibido USD 15,00; aplicado USD 10,00 | 70,00 | **5,00 USD** | Local 0,00; USD +10,00 |
| No-efectivo en USD | 140,00 | Tarjeta USD 20,00 | 140,00 | — | Sin caja; desglose Tarjeta USD 20,00 = 140,00 Bs |

Comprobación del caso con vuelto: `20,00 × 7,00 = 140,00`; `140,00 − 100,00 = 40,00`; `40,00 +
100,00 = 140,00`.

### 7.7 Cambio de tasa posterior (tasa congelada)

Un pago de **USD 20,00** cobrado el día con tasa **6,96** guarda `exchangeRate = 6,960000` y
`baseAmount = 139,20` (si cubrió 139,20). Si al día siguiente la tasa es **7,00**:

- el pago registrado **sigue** con 6,96 y su base de 139,20; **no se reescribe**;
- la **valorización** del efectivo en USD en el arqueo del día siguiente usa la tasa **7,00**
  (informativa): USD 20,00 valen 140,00 en el arqueo, con una diferencia de valorización de 0,80
  respecto de la base del pago. La **tasa de valorización** es la **exacta de hoy** si existe; si
  no, la **última `≤` hoy**; si no hay ninguna, el equivalente en Bs de esa divisa queda `null` (no
  se inventa una tasa);
- **no se genera asiento de revaluación de caja** por esa diferencia; se ve en el arqueo y se
  explica al cerrar.

> **No confundir precio con cobro.** La venta de Bs 100,00 hecha con USD 20,00 a 6,96 **no** sube
> ni baja de precio: su total, su IVA (13,00 sobre 100,00 con `BOLIVIA_SIN` incluido) y su asiento
> son los de **Bs 100,00**. La tasa solo reparte ese total entre lo que entra en divisa y el vuelto
> en Bs.

---

## 8. Falta de tasa: qué pasa y qué hacer

La tasa de cada divisa se publica en `GET /pos/currency/config` dentro de `currencies[]`:

| `rateStatus` | Significado | ¿Se cobra en esa divisa? |
|---|---|---|
| `TODAY` | Hay tasa con fecha = hoy del tenant | **Sí** |
| `STALE` | Solo hay una tasa con fecha anterior a hoy | Con `TODAY`: **no**; con `LATEST`: **sí** (usa esa) |
| `MISSING` | No hay ninguna tasa con fecha `≤` hoy | **No** (ni con `TODAY` ni con `LATEST`) |

La tasa que publica el POS es la **última** `ExchangeRate` con fecha `≤` hoy para `(code → local)`,
con `rateDate` = día del tenant de esa fila y `asOf` = hoy del tenant. La moneda local se publica
con `rate: 1`, `rateDate: asOf` y `rateStatus: TODAY`. **Se puede cobrar en una divisa** cuando
`ratePolicy = TODAY` y `rateStatus = TODAY`, o cuando `ratePolicy = LATEST` y `rateStatus` es
`TODAY` o `STALE`; con `MISSING` **nunca** (y el backend es autoritativo al cobrar, mover, abrir y
cerrar).

**Qué ve el cajero.** El POS muestra el aviso `Tasa del día pendiente para USD: solo se cobra en
moneda local.` (con el código de la moneda) cuando falta la tasa del día de una moneda habilitada.
La **moneda local** sigue operativa: la venta se puede cobrar en Bs con normalidad. En el checkout,
la opción de esa divisa queda deshabilitada o avisada.

**Qué responde el backend** si se intenta cobrar en una divisa sin tasa:

- Política **`TODAY`** y no hay tasa de hoy: **400** `No existe el tipo de cambio del día entre BOB
  y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.`
- Política **`LATEST`** y no hay ninguna tasa con fecha `≤` hoy: **400** `No hay tipo de cambio
  registrado entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar
  operaciones.`

**El POS no se bloquea por la tasa.** El `exchange-rate.guard` del frontend deja operar las rutas
del POS (`/pos`, `/pos-currency`, `/pos-delivery`, `/pos-loyalty`, `/pos/reports…`) aunque falte la
tasa del día, y los controllers del POS mantienen `@SkipExchangeRate`; la tasa se valida **solo**
para los pagos en divisa. El resto del ERP conserva su regla de tasa del día.

**Qué hacer:**

1. Si tiene `exchange-rates:create`: cargue la tasa en **Tesorería → Tipos de cambio** (o desde
   **Monedas y tasas → Tasas del día**), vuelva al POS y recargue; la divisa queda en **«Hoy»**.
2. Si no tiene permiso: pida al **responsable de tasas** que la cargue (es el usuario/rol con
   `exchange-rates:create`/`edit`); no es un permiso del cajero.
3. Mientras tanto, cobre en **moneda local**. Si la empresa acordó `LATEST`, pida que carguen la
   última tasa conocida (o use `LATEST` si la política lo permite).
4. Si la moneda no aparece en el selector: verifique que esté **activa**, que **no** sea de índice y
   que esté **marcada** en **Monedas y tasas → Configuración** (o que la lista esté vacía = todas).

---

## 9. Apertura de caja con fondo por moneda

La apertura de caja (`POST /pos-sessions/open`) acepta, además del **fondo local** de siempre
(`openingBalance`, en Bs), un **fondo en divisas** opcional por cada moneda:

```json
{
  "terminalId": 4,
  "openingBalance": 100.00,
  "foreignOpeningBalances": [
    { "currency": "USD", "amount": 20.00 }
  ]
}
```

- **`foreignOpeningBalances`** es una lista de `{currency, amount}`. Solo admite **monedas
  permitidas** por la configuración del POS y **activas** en el ERP; la moneda local no va en esta
  lista (su fondo es `openingBalance`). Las divisas que no se envían quedan con fondo **0**.
- **Validaciones:** moneda inexistente, inactiva o de índice, o no permitida por la configuración
  → los mismos literales que un pago (§5); **moneda repetida** en la lista → **400** `La moneda
  USD está repetida en la apertura.`; **la moneda local en la lista** → **400** `La moneda local
  (BOB) no se informa en los saldos por moneda.`; `amount` que no sea finito `>= 0` o con más de 2
  decimales → **400** `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2
  decimales.`
- **Dónde se guarda:** la apertura de cada divisa se persiste en `PosSessionCurrency`
  (`openingBalance` en esa moneda); la apertura local sigue en `PosSession.openingBalance` (Bs). **No
  se convierte** el fondo de divisa a Bs en la apertura: se valoriza **informativa** a la tasa
  vigente cuando se consulta el arqueo.
- **Respuesta:** la sesión actual más `currencyBalances` (la local como espejo de los campos en Bs
  y cada divisa con fondo).
- **En la pantalla:** al abrir caja aparece la sección **«Fondo en divisas (opcional)»** con las
  divisas habilitadas, una fila por divisa (selector + importe) y el botón **«Agregar divisa»**; el
  **«Saldo inicial en efectivo»** (Bs) sigue siendo obligatorio y las divisas son opcionales (0 si
  no se cargan).

**Ejemplo.** La empresa tiene BOB local y USD habilitado; se abre caja con **Bs 100,00** de fondo
local y **USD 20,00** de fondo en divisa. El esperado local arranca en **100,00** y el esperado en
USD en **20,00**; la valorización informativa del fondo en USD (a la tasa del día, p. ej. 7,00)
sería `20,00 × 7,00 = 140,00` y el valor total del cajón `100,00 + 140,00 = 240,00`.

> **El fondo en divisa no es un pago ni una venta.** No cambia las ventas totales ni la
> contabilidad: es el **efectivo inicial** del cajón en esa moneda, igual que el fondo local.

---

## 10. Arqueo, conteo y cierre por moneda

### 10.1 El esperado por moneda (fórmulas)

El **esperado por moneda** se calcula con una sola fórmula (el mismo motor del arqueo para el
detalle, el cierre, el Corte X/Z y el reporte):

- **Local (Bs):** `apertura local + efectivo local neto + propinas en efectivo (Bs) + neto de
  movimientos locales`.
  - El **efectivo local neto** sale de las filas `PosPayment` del turno **sin filtrar por estado de
    factura**: **`+cashReceived`** de los pagos en efectivo **local**, **`−changeAmount`** de los
    vueltos en moneda local (incluye el vuelto en Bs de un pago en divisa con
    `changePolicy = LOCAL`), y **`−amount`** de las filas `isRefund` con `method = CASH`. **Más** el
    **fallback legacy**: Σ `IncomingPaymentLine` `CASH` de cobros `POSTED` de facturas **activas**
    **sin** filas `PosPayment` (ventas anteriores a 2.7). Una venta **nueva** (con `PosPayment`)
    **no** se cuenta por la vía legacy: así, al mezclar ventas viejas y nuevas en una sesión abierta
    al migrar, la suma no se duplica.
  - Las **propinas en efectivo** (2.3) siguen sumando en Bs; las de tarjeta/transferencia/QR no
    entran al cajón.
  - Las filas `PosPayment` del turno cuentan **todas**, **también** las de facturas anuladas: el
    efectivo en divisa recibido **permanece** en caja y se compensa con la fila de **reembolso
    local** (`isRefund`) que crea la anulación. Las facturas **legacy** (sin `PosPayment`) solo
    cuentan su efectivo local **mientras estén activas**.
- **Cada divisa (X):** `apertura X + efectivo neto X + neto de movimientos X`.
  - El **efectivo neto X** sale de las filas `PosPayment` en efectivo: **`+cashReceived`** de los
    pagos en efectivo en **X**, **`−changeAmount`** cuando `changeCurrency = X` (vuelto en la misma
    divisa) y **`−amount`** de las filas `isRefund` (que son en moneda local: no restan a X). Si el
    vuelto es en Bs (`LOCAL`), la divisa suma **todo lo recibido** y el vuelto resta en **Bs**.
  - Los **movimientos** (`PosCashMovement` `POSTED`) con `currency = X` suman en **X** con su signo
    de siempre (ingreso `+`; egreso, retiro, entrega de turno y reembolso `−`; los anulados no
    suman). El esperado **local** solo suma los movimientos **locales**.
  - Los **no-efectivo** (tarjeta, transferencia, QR) no cambian el esperado de ninguna divisa: van
    al **desglose por método**.

**Lo que sigue igual:** `PosSession.expectedBalance` y `PosSession.difference` siguen siendo los
valores **locales (Bs)**; `totalSales` y el desglose por método conservan su significado en Bs. Las
divisas se publican aparte en **`currencyBalances`**: una fila por moneda —la **local** incluida
como espejo de los campos en Bs, y cada divisa con apertura, actividad o cierre— con
`currency`, `isLocal`, `openingBalance`, `expectedBalance`, `closingBalance`, `difference`, `rate`,
`rateDate`, `expectedBase` y `differenceBase`. `expectedBase`/`differenceBase` son el equivalente
en Bs del esperado y de la diferencia de esa moneda (la local: `rate = 1` y
`expectedBase = expectedBalance`). Todos los importes son **number**; `rate` es `number | null` y
`rateDate` es **`YYYY-MM-DD` | `null`**; en `OPEN`, `closingBalance` es `null`. En **arqueo ciego
OPEN** (cajero sin `pos:supervisor`): `expectedBalance`, `difference`, `expectedBase`,
`differenceBase`, `expectedTotalBase` y `totalDifferenceBase` = `null` en todas las filas y
`paymentBreakdown` = `[]`; `openingBalance` y `closingBalance: null` se mantienen.

**Valorización informativa en Bs.** La sesión publica **`expectedTotalBase`** =
`esperado local + Σ expectedBase de las divisas` y **`totalDifferenceBase`** = `diferencia local +
Σ differenceBase de las divisas` (solo en una sesión `CLOSED`). La **tasa de valorización** es la
**exacta de hoy** si existe; si no, la **última `≤` hoy**; si no hay ninguna, el equivalente de esa
divisa es **`null`** (no se inventa) y `totalDifferenceBase` queda `null` si una divisa con
diferencia `≠ 0` no tiene tasa. Es **informativo**: la tasa usada es la **vigente** al
consultar/cerrar (no la tasa congelada de cada pago), y **no se contabiliza** una revaluación de
caja por la diferencia de tasa. En pantalla, el detalle muestra el bloque
**«Valor total esperado en Bs»** cuando `expectedTotalBase` no es `null` y **«Diferencia total en
Bs»** cuando `totalDifferenceBase` no es `null`. Por eso dos pagos de USD 20 cobrados con tasas distintas pueden
valorizarse al cierre con la tasa del día.

### 10.2 Cómo se cuenta y se cierra

1. **Cuente el efectivo por moneda**: billetes y monedas en **Bs** y en cada **divisa** con fondo o
   actividad. Con **arqueo ciego** activo, cuente **sin** consultar el esperado (ni el local ni el
   de las divisas).
2. Abra **Sesiones POS**, localice la sesión abierta de su terminal y pulse **Cerrar caja**. En el
   detalle de la sesión, el bloque **«Saldos por moneda»** muestra la tabla **Moneda, Apertura,
   Esperado, Contado, Diferencia, Tasa, Equivalente Bs** (con arqueo ciego y sesión `OPEN`, el
   esperado y la diferencia se ocultan y queda el aviso «Arqueo ciego: el esperado y la diferencia
   se publican al cerrar la caja.»).
3. El modal pide **«Efectivo contado»** (Bs, `closingBalance`) y **«Conteo en divisas»**
   (`foreignClosingBalances`: una fila por divisa con apertura o actividad, con el campo **`Contado
   en USD`** y **`Esperado: USD 80,00`** visible solo si no es ciego; el contado es editable; si no
   se envía una divisa con actividad, se toma **0** y la diferencia se calcula igual). El POS envía
   **todas** las divisas listadas.
   Se validan: moneda permitida/activa, **repetida** → **400** `La moneda USD está repetida en el
   cierre.`, local en la lista → **400** `La moneda local (BOB) no se informa en los saldos por
   moneda.`, importe no finito/negativo/con más de 2 decimales → **400** `El importe contado en USD
   debe ser un número mayor o igual a 0 con máximo 2 decimales.` (en la **apertura** el literal es
   `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.`).
4. Con **arqueo visible**, revise antes de confirmar el **esperado por moneda** y la
   **diferencia por moneda**; con **arqueo ciego**, el modal solo pide los **contados** y muestra el
   aviso: el esperado y la diferencia se publican al cerrar.
5. Confirme **Cerrar caja** (el cierre muestra la **diferencia por moneda** —columna **Diferencia**
   de **«Saldos por moneda»**— y **«Diferencia total en Bs»** cuando el backend la publica). El
   servidor recalcula y persiste:
   - **Diferencia local** = `contado local − esperado local`; se persiste en `PosSession.difference`
     (puede ser sobrante `+` o faltante `−`).
   - **Diferencia por divisa** = `contado en la divisa − esperado en la divisa`, **en esa divisa**
     (fila `PosSessionCurrency` con `closingBalance`, `expectedBalance` y `difference`; se
     actualiza o crea por cada divisa con apertura, actividad —efectivo o movimientos— o informada
     en el cierre).
   - **`currencyBalances`**, **`expectedTotalBase`** (informativo) y **`totalDifferenceBase`**
     (informativo) = `diferencia local + Σ differenceBase`. `totalDifferenceBase` solo se publica
     en una sesión `CLOSED`.
   - La respuesta del cierre trae la sesión cerrada más `paymentBreakdown`, `tipsTotal`,
     `cashTips`, `currencyBalances`, `expectedTotalBase` y `totalDifferenceBase`.
6. Se abre el **detalle de la sesión cerrada** con `currencyBalances` y el bloque **«Saldos por
   moneda»**; imprima el **Cierre Z** (§13).

> **El cierre no reabre ni edita la sesión.** Si hay una diferencia, se explica al supervisor con
> el conteo y el arqueo. **La diferencia de caja no genera un asiento automático** (tampoco lo
> generaba antes de 2.7): el POS publica la diferencia y su equivalente en Bs; si la empresa decide
> contabilizarla, lo hace con un asiento manual en **Contabilidad → Asientos**. No hay una cuenta
> de «diferencias de caja» nueva en 2.7.

### 10.3 Arqueo ciego con varias monedas

- El **cajero** (sin `pos:supervisor`) con arqueo ciego activo **no ve** el esperado ni la
  diferencia ni el desglose **de ninguna moneda** antes de cerrar: ni el esperado local ni el de
  las divisas, ni la valorización informativa. En el detalle de la sesión abierta el esperado y el
  desglose quedan ocultos; en el modal de cierre solo captura los **contados** (local y por
  divisa).
- El **supervisor** (`pos:supervisor` o `*:*`) ve el arqueo completo: esperado local, esperado por
  divisa, valorización y desglose.
- Al **cerrar**, el Z publica el resultado (contado, esperado, diferencia y desglose por moneda),
  como con el arqueo ciego de siempre.
- **No es solo visual:** con arqueo ciego, la sesión abierta consultada por el cajero no devuelve
  el esperado ni el desglose (en la API, `expectedBalance: null`, `difference: null` y el desglose
  vacío; en `currencyBalances`, `expectedBalance`, `expectedBase`, `difference` y `differenceBase`
  van `null`; `expectedTotalBase` y `totalDifferenceBase` van `null`; `openingBalance` y
  `closingBalance: null` se mantienen), y el PDF del Corte X no los imprime. Las ventas totales,
  las propinas y los movimientos se mantienen. Una sesión `CLOSED` siempre publica lo persistido.

### 10.4 Ejemplo completo de apertura, turno y cierre (tasa 7,00)

Sesión con **Bs** local y **USD**; tasa del día **7,00**; **arqueo visible**:

| Movimiento del turno | Detalle | Esperado local | Esperado USD |
|---|---|---|---|
| **Apertura** | Bs 100,00 + USD 20,00 de fondo | 100,00 | 20,00 |
| **Venta 1** — Bs 140,00 | Efectivo USD 20,00 exacto (`20,00 × 7,00 = 140,00`), sin vuelto | 0,00 | +20,00 |
| **Venta 2** — Bs 100,00 | Efectivo USD 20,00 (`140,00`), vuelto **40,00 Bs** (`LOCAL`) | −40,00 | +20,00 |
| **Venta 3** — Bs 70,00 | Efectivo USD 15,00 (`PAYMENT`: aplicado USD 10,00; vuelto **5,00 USD**) | 0,00 | +10,00 |
| **Ingreso de caja** | USD 10,00 (equivalente `10,00 × 7,00 = 70,00`) | 0,00 | +10,00 |
| **Esperado del cierre** | — | **60,00** | **80,00** |

- **Ventas totales:** `140,00 + 100,00 + 70,00 =` **310,00 Bs**.
- **Desglose por moneda** (efectivo): en **USD** se recibieron `20,00 + 20,00 + 15,00 = 55,00` y se
  devolvieron `5,00` en USD → **neto USD 50,00** (equivalente **350,00 Bs**); en **Bs** se
  devolvieron **40,00** de vuelto (neto **−40,00**). El **Ingreso** de USD 10,00 suma **10,00 USD**
  (**70,00 Bs**) en el esperado de esa divisa.
- **Contado del cajón:** **Bs 58,00** y **USD 78,00**.
  - Diferencia local = `58,00 − 60,00 =` **−2,00 Bs**.
  - Diferencia en USD = `78,00 − 80,00 =` **−2,00 USD**.
  - **`totalDifferenceBase`** = `−2,00 + (−2,00 × 7,00) =` **−16,00 Bs**.
- **Valorización informativa:** esperado `60,00 + 80,00 × 7,00 =` **620,00 Bs**; contado
  `58,00 + 78,00 × 7,00 =` **604,00 Bs**; la diferencia de valorización (`604,00 − 620,00 = −16,00`)
  coincide con `totalDifferenceBase`.
- **`currencyBalances` del cierre** (tasa de valorización 7,00):
  - **BOB:** apertura 100,00; esperado 60,00; contado 58,00; diferencia **−2,00**; `rate 1`;
    `expectedBase` 60,00; `differenceBase` −2,00.
  - **USD:** apertura 20,00; esperado 80,00; contado 78,00; diferencia **−2,00**; `rate 7,00`;
    `expectedBase` 560,00; `differenceBase` −14,00.
  - **`expectedTotalBase`** = `60,00 + 560,00 =` **620,00**; **`totalDifferenceBase`** =
    `−2,00 + (−14,00) =` **−16,00**.

> **Si no se envía el contado de una divisa** con actividad, se toma **0** y la diferencia se
> calcula igual: en este ejemplo, omitir USD 78,00 daría una diferencia de `0 − 80,00 = −80,00 USD`
> (muy lejos de la real). El POS envía todas las divisas listadas; si usa la API directamente, envíe
> `foreignClosingBalances` completo.

### 10.5 Sesiones abiertas al migrar y ventas anteriores a 2.7 (fallback declarado)

- Las **ventas anteriores a 2.7** no tienen filas `PosPayment`: su efectivo local se sigue contando
  con la consulta actual (`IncomingPaymentLine` `CASH` de cobros `POSTED` de facturas activas de
  la sesión).
- Las **ventas nuevas** (con `PosPayment`) se cuentan por el detalle POS y **no** por la consulta
  legacy, para no duplicar.
- Una **sesión abierta al migrar** (por ejemplo la sesión 25 de UAT2) que mezcle ventas viejas y
  nuevas cuadra porque suma **ambas vías sin solaparse**. Las divisiones por moneda de las ventas
  viejas son cero (siempre fueron en Bs).
- El **arqueo ciego** y las fórmulas de ventas totales, propinas, desglose por método y
  movimientos siguen las reglas de siempre.

---

## 11. Movimientos de caja en divisa

Los movimientos de caja (`POST /pos-sessions/:id/cash-movements`) admiten una **moneda opcional**:

- **En la pantalla:** el modal de movimiento agrega el selector **`Moneda`** (local + divisas
  habilitadas con tasa; por defecto local), el **`Importe`** se escribe en esa moneda y se muestra
  la línea **`Equivalente en Bs: Bs 69,60 (tasa 6,960000)`**; la tabla de movimientos suma la
  columna **`Moneda`** y, en divisa, **`Tasa`**/`Equivalente Bs`. El **Efecto del movimiento**
  mostrado es el de la **moneda local** (el backend calcula el esperado por moneda).
- **`currency`** (opcional; por defecto la moneda local). Se valida como en los pagos: debe existir,
  estar **activa**, no ser de índice y estar **habilitada** por la configuración, y debe haber
  **tasa** según la política; si no, los mismos literales que un pago (§5). **No** aplican
  `allowForeignCash` ni el tope, que son de **pagos**. Los movimientos **existentes** (sin
  `currency`) son **locales**.
- **`amount`** está en esa moneda; el backend resuelve la **tasa** con la misma política que los
  pagos (`TODAY`/`LATEST`; local = 1), la **congela** (`exchangeRate`) y persiste
  **`baseAmount = round(amount × tasa, 2)`** junto con el `currency` efectivo.
- **Asiento en Bs por el equivalente:** el movimiento congela la tasa y contabiliza
  `baseAmount` con el **mismo builder** de siempre (Dr Caja / Cr contrapartida, o al revés según el
  tipo; `INCOMING_PAYMENT / CASH`). **No** hay cuentas, `EntryType` ni mapeos nuevos, y no hay
  asiento «en divisa».
- **Efecto en el arqueo:** el movimiento suma (o resta) en **su** moneda; el esperado de esa
  divisa lo incluye. El **esperado local** solo suma los movimientos **locales**. En el **Reporte
  de caja** se publica su equivalente en Bs (`movements[].amount` y `movementsNet` = `baseAmount`;
  local = `amount`).
- **Listado:** `GET /pos-sessions/:id/cash-movements` devuelve `movements[]` con `currency`,
  `exchangeRate` y `baseAmount` además de los campos actuales; el objeto `totals` **sigue en Bs y
  solo suma movimientos locales** (su `net` es la contribución al esperado local). Los movimientos
  en divisa se ven en cada `movement` y en el esperado por moneda. La respuesta de alta es
  `{movement}` con los campos nuevos.
- **Tipos:** los mismos de siempre (Ingreso, Egreso, Retiro, Entrega de turno, y los que el flujo
  cree) pueden registrarse en divisa. El **Reembolso de abono** (`REFUND`) de **Devolver abono**
  sigue naciendo en **moneda local**.
- **Flujo y autorización:** igual que en Bs. Ingreso/Egreso con `pos:create` + `accounts:view` (la
  contrapartida se elige en el modal); Retiro/Entrega de turno y la **anulación** de un movimiento
  exigen **supervisor** con `pos:supervisor`. La **anulación** reversa el asiento en Bs y devuelve
  el esperado de la moneda; el movimiento anulado no suma.

**Ejemplo.** **Ingreso de caja en USD 10,00** con tasa **7,00** (cambio de fondo o aporte):
`baseAmount = 70,00`; asiento **Dr Caja 70,00 / Cr contrapartida 70,00**; el esperado en USD sube
**10,00** y el esperado local **no cambia**; el reporte muestra el movimiento con su equivalente
**70,00 Bs**. Si el mismo ingreso se registrara en Bs 70,00, el esperado local subiría 70,00 y el de
USD no cambiaría: **son dos cosas distintas** y el cajón se cuenta por moneda.

> **El movimiento en divisa no convierte la venta.** Es un movimiento de caja (plata que entra o
> sale del cajón), no un cobro de factura ni un gasto en divisa. Su asiento es en Bs.

---

## 12. Anulación, nota de crédito y devolución: siempre en moneda local

> **Factura en divisa (2.7-b).** Esta sección describe la anulación, la NC y el reembolso de las
> ventas **cobradas en divisa con la factura en moneda local** (2.7). Si la factura se **emitió en
> divisa** (`foreignInvoicing = true`), la anulación, la NC y el reembolso se hacen **en la misma
> divisa**: ver **§25**.

**Regla (2.7):** los reembolsos se hacen en **moneda local** por el **importe base**. El cobro en
divisa original **permanece** en el ledger de caja (su `PosPayment` con lo recibido y el vuelto) y
la **anulación total** agrega una **fila de reembolso en local** (`PosPayment` con
`isRefund = true`, `currency = local`, `exchangeRate = 1`, `amount = baseAmount = baseAmount
original`, con el `method` del cobro original —`CASH` si fue efectivo—). Así el esperado por moneda
**cuadra físicamente**: el cajón **conserva la divisa** y **entrega Bs**; el valor total neto del
turno vuelve a cero.

> **Regla de oro del esperado:** las filas `PosPayment` del turno cuentan **todas**, **también** las
> de facturas `CANCELLED`, porque el efectivo recibido permanece en caja y se compensa con la fila
> de **reembolso local**. Las facturas **legacy** (sin `PosPayment`) solo cuentan su efectivo local
> mientras estén **activas**.

**Anulación total de una factura cobrada en divisa.** La anulación revierte la factura, el
`IncomingPayment` base, el stock/kardex, el asiento y la lealtad con los **motores existentes**
(que operan en Bs) y, por **cada fila `PosPayment` original** del mismo `saleInvoiceId`, crea una
fila `isRefund = true` en **moneda local** por el importe base original. **No** se revierte el
efectivo en divisa como si no hubiera entrado: el cajón lo conserva. Si la factura es **legacy**
(sin filas `PosPayment`), **no** hay fila de reembolso: su efectivo local deja de contar al quedar
la factura `CANCELLED` (como hasta ahora).

**Ejemplo.** Apertura: **Bs 200,00** y **USD 0,00**. Venta de **Bs 100,00** cobrada con **USD 20,00**
a **6,96** y vuelto en Bs (`LOCAL`): entra USD 20,00 y salen **39,20 Bs** de vuelto.

1. **Después de la venta:** esperado local `200,00 − 39,20 =` **160,80**; esperado USD **20,00**.
2. **Anulación total** con supervisor: se revierte la factura, el cobro, el stock, el asiento y la
   lealtad; se registra un **reembolso en local** de **100,00** (el importe base). El **efectivo en
   USD 20,00 permanece en caja**.
3. **Esperado tras la anulación:** local `160,80 − 100,00 =` **60,80**; USD **20,00**.
4. **Comprobación física:** el cajón tiene **60,80 Bs + USD 20,00**. Valorado a la tasa de 6,96:
   `60,80 + 20,00 × 6,96 = 60,80 + 139,20 =` **200,00** = la apertura. El valor total neto es
   **0**. El cliente devolvió la divisa y recibió `100,00 + 39,20 =` **139,20 Bs** por sus
   USD 20,00 (su vuelto de 39,20 más el reembolso de 100,00).

**Nota de crédito parcial / devolución.** En una NC parcial (o devolución) de una venta cobrada en
divisa, el **motor de NC sigue igual**: acredita la venta/IVA/CxC, devuelve stock si corresponde y
genera el **abono** (`IncomingPayment`) por la parte cobrada. El **reembolso en efectivo** del
abono se hace en **moneda local** con **Devolver abono** (`POST /incoming-payments/:id/refund` con
`posSessionId`), que crea el movimiento **`REFUND` local** ya existente: el esperado local baja y
la divisa **permanece**. Si no se reembolsa en efectivo, el abono queda como **saldo a favor** del
cliente (como hoy), sin efecto en caja. **Nunca** se reembolsa en divisa.

**Ejemplo (NC parcial).** Misma venta (Bs 100,00; USD 20,00; vuelto 39,20 Bs; esperado local 160,80,
USD 20,00). NC parcial de **Bs 30,00**: el motor genera un **abono** de 30,00 a favor del cliente.
Si se reembolsa en efectivo con **Devolver abono** (destino Caja, caja abierta), se registra un
movimiento **`REFUND` local de 30,00** → esperado local `160,80 − 30,00 =` **130,80**; esperado USD
**20,00**; valor total `130,80 + 20,00 × 6,96 = 130,80 + 139,20 =` **270,00** (= apertura 200,00 +
venta neta 70,00). El cajón conserva el USD 20,00. Si el abono **no** se reembolsa, el esperado
local sigue en 160,80 y el cliente conserva el saldo a favor.

**Pago mixto.** Si la venta anulada tenía parte en Bs y parte en divisa, la parte en Bs se revierte
como siempre y la parte en divisa sigue la regla anterior: el efectivo extranjero queda en caja y el
reembolso se paga en Bs por el importe base.

**Qué no se hace:**

- **No** se reembolsa en divisa (ni total ni parcialmente).
- **No** se revierte el efectivo extranjero recibido: permanece en caja y se valoriza al arqueo.
- **No** se emite NC en divisa ni se cambia la moneda de la factura: la NC es en **Bs**.
- **No** se mueve la tasa congelada del cobro original ni se recalcula el reembolso con otra tasa:
  el reembolso es por el **importe base** de la factura/NC.
- **No** hay asiento en divisa por el reembolso: la anulación/NC y el `REFUND` siguen sus motores
  en **Bs**.

---

## 13. Ticket, PDF, Corte X/Z y reporte por moneda

**Salida idéntica sin divisa.** Si la venta o la sesión **no** tuvieron pagos en divisa, el ticket,
el PDF, el Corte X, el Cierre Z, el reporte de sesión y el Reporte de caja se imprimen **igual que
en 2.6**: no aparece ningún bloque nuevo por el solo hecho de tener 2.7 activo.

**Ticket y PDF de la factura.** Los importes del **ticket ESC/POS y del PDF** van con **2 decimales
y punto** (formato del backend), mientras que la **pantalla** usa coma decimal (formato local
es-ES). Si la venta se cobró en divisa:

- **Ticket ESC/POS:** en **Pagos**, cada pago en divisa se imprime como
  `${Etiqueta} ${moneda} ${importe} x ${tasa 6 decimales}` (izquierda) y `= ${equivalente}`
  (derecha) —el `×` se **translitera a `x`** en ESC/POS—, y el vuelto como `Vuelto: ${importe}
  ${moneda}` (con `(Bs …)` si el vuelto es en otra moneda). Ejemplos (tasa 6,96): `Efectivo USD
  20.00 x 6.960000` … `= 139.20`; `Vuelto: 39.20 Bs`; `Tarjeta USD 10.00 x 6.960000` … `= 69.60`;
  con vuelto en USD: `Efectivo USD 15.00 x 6.960000` … `= 104.40`; `Vuelto: 5.00 USD (Bs 34.80)`.
  **TOTAL** sigue en **Bs** (`TOTAL: 100.00`). El efectivo local se imprime como `Efectivo:
  100.00` (importe aplicado = `baseAmount`). El ticket **no** lleva el bloque de saldos por moneda.
- **PDF de la factura:** agrega la tabla **Pagos** con **Medio | Importe | Tasa | Equivalente**:
  local `Efectivo | 100.00 BOB | — | —`; divisa `Efectivo | 20.00 USD | × 6.960000 | = 139.20`, y
  una fila **Vuelto** (`39.20 BOB`, o `5.00 USD` con `Bs 34.80` si el vuelto es en otra moneda).
  En el PDF se conserva **`×`**. Sin divisa, la sección de pagos no se agrega.
- **Pantalla del POS (éxito y post-venta):** `Efectivo: Bs 100,00`; `Efectivo USD 20,00 ×
  6,960000 = Bs 139,20`; `Vuelto: Bs 39,20` (o `Vuelto: 5,00 USD (Bs 34,80)`). El bloque **Pagos**
  se pinta solo si hay divisa, vuelto o reembolso; sin multi-moneda el éxito dice «Pago registrado
  automáticamente».
- El **Total sigue en Bs** (es una venta en moneda local). Sin divisa, el ticket y el PDF son
  **idénticos** a 2.6.

El **post-venta** (`GET /pos/invoices/:id/post-sale`, bloque **Pagos**) y `GET /sale-invoices/:id`
(solo en facturas
POS) publican `payments[]` con `id`, `incomingPaymentId`, `method`
(`CASH`/`CARD`/`BANK_TRANSFER`/`QR`), `currency`, `amount`, `exchangeRate`, `baseAmount`,
`cashReceived`, `changeCurrency`, `changeAmount`, `changeBaseAmount`, `reference` e `isRefund`
(forma aditiva; §6.1); los reembolsos (`isRefund`) se marcan **Reembolso**. Las facturas POS
legacy derivan la lista de `IncomingPaymentLine` `POSTED` (`id: null`); las no-POS no cambian.

**Corte X y Cierre Z.** Si la sesión tuvo **divisas** (fondo, actividad o cierre), el PDF y el
ESC/POS agregan el bloque **«Saldos por moneda»** (solo si hay divisas o tasas aplicadas):

- **«Saldos por moneda»**: filas por moneda (local incluida) con **Apertura**, **Esperado**,
  **Contado** y **Diferencia** (en la moneda de la fila; `—` si no aplica) y los totales
  **Esperado total (Bs)** y, en el Cierre Z, **Diferencia total (Bs)**. En el PDF es una tabla
  (Moneda | Apertura | Esperado | Contado | Diferencia) con esas filas de total; en ESC/POS cada
  moneda va en una línea (`USD: Apertura … · Esperado … · Contado … · Diferencia …`) y los totales
  aparte.
- **Tasas aplicadas**: las tasas de valorización del turno, p. ej. `1 USD = 6.960000 BOB` (**sin
  fecha**: la fecha de valorización va en `currencyBalances.rateDate`; en el PDF como fila **Tasas
  aplicadas:** del mismo bloque; en ESC/POS como línea **Tasas aplicadas**).

El bloque de arqueo conserva el **esperado local (Bs)**; el **esperado por moneda** y la
**diferencia por moneda** se publican en el bloque **«Saldos por moneda»** (con **arqueo ciego**,
el Corte X muestra solo la apertura por moneda y el desglose oculto; el Z los publica al cerrar).
Los **movimientos en divisa** se listan con su **importe en Bs** (equivalente) y su moneda
antepuesta al motivo: `5.00 USD · motivo` en el **PDF**; `5.00 USD (Bs 34.80)` en **ESC/POS**. Sin
divisa, la salida del Corte X/Cierre Z es la de 2.6.

**Reporte de sesión y Reporte de caja.** El **Reporte de caja** (`GET /pos/reports/cash`) conserva
sus campos en **Bs** (`totals`, `byCashier`, `byMethod`, `byProduct`, `movements`, `movementsNet`,
`sessions`) y agrega **`byCurrency`** (Σ del arqueo de **todas las sesiones del rango**; la local
primero, y las divisas con apertura/actividad/cierre en el rango) con `currency`, `isLocal`,
`opening`, `cashReceived`, `change`, `refunds`, `tips`,
`movements`, `expected`, `counted`, `difference`, `rate`, `rateDate`, `expectedBase` y
`differenceBase`; `expected` por moneda = apertura + `cashReceived` − `change` − `refunds` +
`tips` (solo local) + `movements` (sesiones `OPEN` en vivo; `CLOSED` = lo persistido);
`counted`/`difference` solo de sesiones `CLOSED` (`null` si no hay ninguna en esa moneda). Los
movimientos se informan por su **equivalente en Bs** (`movements[].amount` y `movementsNet` =
`baseAmount`; local = `amount`), y el **esperado local** solo suma los movimientos locales. La
exportación **CSV/PDF** agrega el bloque **«POR MONEDA»** solo si hay divisas (PDF: Moneda,
Apertura, Recibido, Vuelto, Reembolsos, Movim., Esperado, Contado, Diferencia, Tasa, Equiv. Bs;
CSV: separador `;`, coma decimal y tasa con 6 decimales y coma); sin divisa, el
reporte y su exportación son idénticos a 2.6. En pantalla, la columna/bloque **«Por moneda»**
muestra la tabla de `byCurrency` (Apertura, Recibido, Vuelto, Reembolsos, Propinas, Movimientos,
Esperado, Contado, Diferencia, Tasa, Equivalente Bs), solo si el backend publica divisas; los
totales en Bs siguen igual. El **Reporte de caja** sigue siendo de
**`pos:supervisor`**; el **Resumen** de `/pos-currency` es de `pos:view` y enlaza al reporte si el
usuario tiene el permiso.

**Desglose por moneda de la sesión (`paymentBreakdown`).** Aditivo: filas por
`(method, currency, isRefund)` con `method`, `currency`, `isLocal`, `count`, `amount` (en la
moneda de la fila: local = importe aplicado en Bs; divisa = `PosPayment.amount`, es decir, en
efectivo lo **recibido** y en no-efectivo lo **cobrado** en la divisa), `baseAmount` (en Bs; los
reembolsos van **negativos**), `tips` (propina en Bs de facturas activas en ese método; solo en
filas locales) e `isRefund`. Sin divisa, las filas y su orden son las de 2.6
(`amount === baseAmount`), más los campos nuevos. La propina se suma a la fila local no-reembolso
del método, como hoy. **Orden:** método según el enum `PaymentMethod` (`CASH`, `BANK_TRANSFER`,
`CHECK`, `QR`, `CARD`, `CREDIT_NOTE`), y dentro del método local primero, luego `currency` y
`isRefund` al final (no es orden alfabético). **Factura anulada (cambio de 2.7):** el desglose
conserva el **cobro original** (`isRefund: false`) **y** su **reembolso** (`isRefund: true`, importes
**negativos**), neto **0** en caja; antes la factura `CANCELLED` se ocultaba y el desglose quedaba
vacío. Tras anular una venta local en efectivo, `paymentBreakdown` trae dos filas `CASH` `BOB` (p.
ej. `113.00` y `−113.00`); `expected`/`totals`/`cashSales` no cambian y la propina de la anulada
sigue fuera (`tipsTotal`/`cashTips` 0, `tips` 0 en las filas). En el reporte, `byMethod` incluye
original + reembolso (`amount` neto 0, `count` 2); `totals` y `byCashier` quedan netos.

**Comprobante de entrega (delivery).** No cambia: el delivery se cobra en **moneda local** (2.7) y
su comprobante sigue siendo el de 2.6.

**Caja por moneda en la API de la sesión:** el detalle, el cierre, el PDF y el reporte usan el
**mismo motor de arqueo** extendido (`pos-session-arqueo.util.ts`): una sola fórmula por moneda para
no publicar números distintos entre pantalla, PDF, cierre y reporte. La sesión publica
`currencyBalances` (local + divisas con fondo o actividad), el desglose por moneda
(`paymentBreakdown` con `currency`, `amount` en la moneda, `baseAmount` en Bs, `count` y `tips`) y
`totalDifferenceBase` (informativo).

---

## 14. Contabilidad y caja (resumen)

**El asiento del cobro es el de siempre, en Bs.** Cada pago en divisa se registra como un
`IncomingPayment` en **moneda local/base** (`currency = local`, `exchangeRate = 1`,
`total = baseAmount`) con su línea de caja/banco por el **equivalente en Bs** y su asiento
**Dr Caja/Banco / Cr CxC**; la CxC, el `paidAmount`, el `balanceDue`, el arqueo contable y las
anulaciones **no cambian de motor**. El detalle en divisa (`PosPayment`: moneda, importe, tasa,
base, recibido y vuelto) es del **POS/tesorería**, **no** un asiento en divisa.

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Venta** (`SaleInvoice`) | ✅ Sí, como siempre | **Dr CxC / Cr Ventas + Cr IVA** por el total en **Bs**; el IVA/IT se calcula en Bs sobre la base de la venta (el cobro en divisa no cambia la base ni el impuesto) |
| **Cobro en divisa** (`IncomingPayment` + `PosPayment`) | ✅ Sí, en **Bs** | `IncomingPayment` por el **equivalente base** (`baseAmount`): **Dr Caja/Banco / Cr CxC**. El detalle POS en divisa (tasa, recibido, vuelto) **no** genera un asiento en divisa |
| **Efectivo en divisa con vuelto en Bs (`LOCAL`)** | ✅ Sí | La caja se debita por la **base aplicada** (p. ej. 100,00); el vuelto en Bs (39,20) es salida de caja, no un gasto ni un asiento aparte: el arqueo lo refleja en el esperado local |
| **Movimiento de caja en divisa** | ✅ Sí, en **Bs** | **Dr Caja / Cr contrapartida** (o al revés) por `baseAmount = round(amount × tasa, 2)`, con el mismo builder de movimientos; **sin** cuentas ni `EntryType` nuevos |
| **Anulación / NC / devolución** | ✅ Sí, con los motores existentes | Revierte la factura/cobro/asiento/stock/lealtad en **Bs**; la **anulación total** crea filas `isRefund` en **local** y el **reembolso del abono de una NC** es el movimiento **`REFUND` local** de **Devolver abono**; **no** revierte el efectivo en divisa ni genera asiento en divisa |
| **Diferencia de caja** | ❌ No automático | Se publica en el arqueo (`difference` local, diferencia por divisa y `totalDifferenceBase`); **no** hay asiento automático por diferencia de caja en 2.7 |
| **Valorización de la divisa al arqueo** | ❌ No | Es **informativa** (tasa del día); **no** se contabiliza revaluación de caja en divisa |
| **Configuración de monedas (`PosCurrencyConfig`)** | ❌ No | Solo `AuditLog` **`POS_CURRENCY_CONFIG`** (`UPDATE`); no genera asiento ni documento |

**Ejemplo contable (venta de Bs 100,00 cobrada con USD 20,00 a 6,96, vuelto 39,20 Bs).** La
factura (IVA 13 % `BOLIVIA_SIN` incluido) tiene **neto 87,00 + IVA 13,00 = 100,00**:

```
Dr CxC                                     100,00
  Cr Ventas (SALES_REVENUE)                 87,00
  Cr IVA Débito Fiscal (TAX_OUTPUT)         13,00

Por el cobro (IncomingPayment en base):
Dr Caja (INCOMING_PAYMENT / CASH)          100,00
  Cr CxC                                   100,00
```

El cuadre del cajón lo lleva el **arqueo**: entró USD 20,00 (esperado USD **+20,00**) y salió
**39,20 Bs** de vuelto (esperado local **−39,20**); el valor total del turno sube **100,00**.

**Ejemplo contable (movimiento en divisa).** Ingreso de **USD 10,00** con tasa **7,00**:
`baseAmount = 70,00`; asiento **Dr Caja 70,00 / Cr contrapartida 70,00**; el esperado en USD sube
**10,00** y el local no cambia.

**Sin cuentas, `EntryType`, mapeos ni migración contable nuevos.** El detalle completo —piezas,
fórmulas, ejemplos y límites— está en [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md)
§22 y en [cap. 10 §5.9](../user-manual/10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).

---

## 15. Buenas prácticas

1. **Un responsable de tasas claro.** Defina quién (usuario o rol del área contable) tiene
   `exchange-rates:create`/`edit` y cárguela **al abrir el día**, antes de que el POS abra caja. Si
   nadie la carga, la divisa queda bloqueada aunque la moneda local siga operando.
2. **Cargue solo lo que va a usar.** No hace falta habilitar todas las monedas del ERP: marque un
   **subconjunto** (p. ej. USD) y deje el resto desmarcado. Si la lista queda vacía, se habilitan
   todas las activas no-index.
3. **Decida la política de vuelto antes de abrir.** `LOCAL` (vuelto en Bs) es el default y
   concentra el cambio en bolivianos; `PAYMENT` (vuelto en la divisa) exige tener **suficiente
   efectivo en esa divisa** en el cajón para dar el cambio. Elija una y capacite al cajero.
4. **Fije un tope de efectivo extranjero** si no quiere recibir montos altos en divisa:
   `maxForeignCashBase` en **Bs equivalentes**. `0` = sin tope. Recuerde que el tope es **por pago
   en efectivo**; el no-efectivo no está sujeto.
5. **Fondo por moneda desde el inicio.** Si va a dar vuelto en USD (`PAYMENT`) o a operar con
   efectivo en divisa, cargue el **fondo en divisas** en la apertura. Sin fondo, el primer cliente
   que pague con un billete grande puede no tener vuelto en la misma divisa.
6. **Cuente por moneda, no por total.** Al cerrar, cuente **billetes y monedas de cada moneda** por
   separado. El arqueo compara **por moneda**; un error de conteo en USD no se compensa con Bs.
7. **Use arqueo ciego si quiere control de sesgo.** Con el ciego, el cajero cuenta sin ver el
   esperado (ni el local ni el de las divisas); el supervisor sí los ve. Al cerrar, el Z publica
   todo.
8. **Recuerde que en 2.7 la divisa es cobro, no facturación.** El total, el IVA, la lealtad, la
   propina y el delivery siguen en **Bs**. Si un cliente pide factura en dólares, active la
   **facturación en moneda extranjera** (2.7-b, §19–§30) y elija **«Factura en» → USD**; en una
   factura en divisa no se admite lealtad, propina ni delivery.
9. **Anule y acredite en Bs (venta 2.7) o en la divisa (factura 2.7-b).** En una venta 2.7 el
   reembolso es en moneda local por el importe base y el cajón conserva la divisa; en una factura
   en divisa el reembolso es en la **divisa** de la factura (§25). Explique al cliente cuál
   corresponde.
10. **Revise el Reporte de caja y el Resumen por moneda** al cierre del día: cobros en divisa,
    equivalente en Bs, movimientos y diferencias. Si hay una diferencia repetida en una moneda,
    revise el conteo, el vuelto y los movimientos de esa moneda.
11. **Pruebe en UAT antes de operar.** Haga una venta de prueba en divisa con vuelto en Bs, otra con
    vuelto en divisa y un cierre con conteo por moneda; confirme que el ticket, el Z y el reporte
    muestran lo esperado.
12. **No mezcle la tasa del documento con la tasa del día del cierre.** El pago guarda su tasa; el
    arqueo valoriza a la tasa del día. La diferencia de valorización se ve en el arqueo y no es un
    asiento; no la «corrija» editando tasas ni pagos.

---

## 16. Límites declarados (2.7)

- **Factura en moneda local en 2.7 (la factura en divisa es 2.7-b):** en el flujo de 2.7 la
  factura (`SaleInvoice.currency`), los totales, el IVA/IT, la CxC y los libros siguen en **moneda
  local/base** (`exchangeRate = 1`) y la moneda extranjera es **medio de cobro**. La
  **facturación en moneda extranjera** (`foreignInvoicing = true`), la CxC en moneda extranjera,
  la revaluación y la NC en divisa son el **Incremento 2.7-b** (§19–§30) y sus límites están en
  **§28**.
- **Sin crédito ni abono en divisa en el flujo de 2.7:** el **crédito (fiado)** y el
  **abono/anticipo** solo se aceptan en moneda local (**400** literal en §17). En una factura en
  divisa (2.7-b) el crédito es en la divisa si `foreignInvoiceCredit = true` (§23).
- **Delivery y propina en moneda local:** `POST /pos/deliveries`/`deliver` solo admiten pagos en
  moneda local (**400**); la propina (2.3) se cobra en Bs con su forma de pago y no se convierte a
  divisa.
- **Sin reembolsos en divisa en 2.7 (sí en 2.7-b):** en el flujo de 2.7, anulaciones, NC,
  devoluciones y reembolsos se hacen en **moneda local** por el importe base; el efectivo en divisa
  recibido **permanece** en caja (regla de §12). El **Reembolso de abono** (`REFUND`) sigue
  naciendo en local; la anulación total crea sus filas `isRefund` en local y la NC sigue generando
  un abono cuyo reembolso es el `REFUND` local. En una **factura en divisa** (2.7-b) el reembolso
  es en la **divisa** (§25).
- **Efectivo extranjero opcional:** con `allowForeignCash = false`, la divisa solo se cobra por
  tarjeta, transferencia o QR; todo pago en **efectivo** en divisa se rechaza con **400**.
- **Sin cambio de tasa por compra/venta:** se usa la **tasa del par/día** del ERP (`divisa → local`),
  la misma para todas las operaciones del día; no hay tasa de compra y de venta separadas.
- **Sin doble expresión nueva en el asiento del cobro:** el `IncomingPayment` va en base Bs como
  hoy; el detalle en divisa es de tesorería/POS, no un asiento en divisa.
- **Sin conversión de precios ni listas en 2.7:** el catálogo, los precios, los descuentos y la
  lealtad siguen en moneda local; la divisa no cambia el precio. En una **factura en divisa**
  (2.7-b) el precio local se **convierte** a la tasa (§21); no hay listas de precios en divisa.
- **Sin redondeo distinto de 2 decimales:** el dinero se redondea a 2 decimales (mitad hacia
  arriba, motor `Money`); `Currency.decimals` se respeta solo para **mostrar**.
- **Sin impuesto calculado en divisa en 2.7:** el IVA/IT se calcula en Bs sobre la base de la
  venta; en una **factura en divisa** (2.7-b) el IVA se calcula en la **divisa** con el mismo
  indicador y las columnas base se convierten a Bs (§21).
- **Sin revaluación de caja en divisa:** la valorización al arqueo es a la **tasa del día** y es
  **informativa**; la diferencia por variación de tasa se ve en el arqueo y **no se contabiliza**.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos**; **sin asiento automático por
  diferencia de caja**.
- **Salidas sin divisa idénticas a 2.6:** sin pagos en divisa, sin movimientos en divisa y sin
  fondo/cierre en divisa, el ticket, el PDF, el Corte X/Z (PDF y ESC/POS), el reporte de sesión y
  el Reporte de caja (y su CSV/PDF) salen **igual que en 2.6**; los campos nuevos de la API son
  aditivos. El bloque **«POR MONEDA»** del CSV/PDF y el bloque **«Saldos por moneda»** (con las
  **Tasas aplicadas**) del X/Z aparecen **solo si hay divisas**.
- **`exchange-rate.guard`:** el POS sigue operativo en **moneda local** aunque falte la tasa del
  día (se amplían las rutas permitidas del guard a `/pos*` y `/pos-currency`); el resto del ERP
  mantiene su regla de tasa del día; los **pagos en divisa** se bloquean hasta que haya tasa según
  `ratePolicy`. El POS muestra el aviso de tasa pendiente. El guard de `@SkipExchangeRate` de los
  controllers POS se mantiene: el POS valida la tasa **solo** para pagos en divisa.
- **Sin QR dinámico:** **2.8** (pendiente de proveedor). En 2.7 el **QR** sigue con **referencia** y
  conciliación manual; **puede cobrarse por QR en divisa** como método no-efectivo (sin cambio de
  flujo).
- **Contingencia offline (2.9):** es un incremento aparte, ya implementado; se documenta en la
  [guía de contingencia offline](guia-offline-pos.md) y en
  [cap. 13 §5.17](../user-manual/13-pos.md#517-contingencia-offline-incremento-29-de-fase-2). En
  2.7 el POS sigue trabajando en línea y la contingencia no cambia la caja por moneda; la
  contingencia **no factura en moneda extranjera** (sigue en moneda local).
- **Tope solo para efectivo en divisa y por pago:** el no-efectivo no tiene tope; el tope es por
  pago (no por venta) y en **Bs equivalentes**; `0` = sin tope.
- **Valorización sin tasa:** si no hay tasa de valorización para una divisa (ni la de hoy ni una
  anterior), su equivalente en Bs queda **`null`** (no se inventa) y `totalDifferenceBase` queda
  `null` si esa divisa tiene diferencia `≠ 0`.
- **Fallback legacy declarado:** las ventas anteriores a 2.7 se siguen contando por la consulta
  actual de efectivo local; las nuevas por `PosPayment`; una sesión abierta al migrar suma ambos
  sin doble conteo (§10.5).
- **Resumen de `/pos-currency`:** el resumen por moneda del rango depende de lo que publique el
  backend; si no publica un agregado, la página enlaza al **Reporte de caja** (que sí trae el
  desglose por moneda).
- **Diferencia de caja sin asiento automático:** el POS publica `difference` local, la diferencia
  por divisa y `totalDifferenceBase`; no hay un asiento de diferencia de caja (tampoco en Bs). Si
  la empresa lo requiere, se registra manualmente.

---

## 17. Errores, validaciones y literales

Los literales de los mensajes del **backend** usan **2 decimales con punto** cuando incluyen un
importe (`Bs 100.00`); los importes **en pantalla** usan coma decimal (`Bs 100,00`). El POS muestra
el mensaje del backend tal cual. Esta sección cubre el **cobro en divisa (2.7)**; los errores de la
**facturación en moneda extranjera (2.7-b)** están en **§29**.

### 17.1 Cobro (pagos en divisa)

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| **400** `El crédito y el abono solo se aceptan en la moneda local.` | Se envió una fila de **crédito (fiado)** o **abono** con `currency` distinta de la local | Cobre el crédito/abono en **Bs**; quite el selector de moneda de esa fila o deje la local |
| **400** `La moneda USD no está habilitada para cobrar en el POS.` | La moneda existe y está activa, pero **no** está en el subconjunto `currencyCodes` de la configuración | Habilite la moneda en **Monedas y tasas → Configuración** (o deje la lista vacía = todas) y guarde |
| **400** `La moneda XXX no existe o no está activa.` | El código no es una moneda del tenant, está **inactiva** o es de otra empresa | Cree/active la moneda en el ERP o use una moneda activa; el POS no inventa monedas |
| **400** `La moneda UFV es una unidad de índice y no se puede usar para cobrar en el POS.` | El código es una **unidad de índice/ajuste** (`isIndexUnit`), no una moneda transaccional | Use una moneda transaccional activa; las unidades de índice no se ofrecen para cobrar |
| **400** `No existe el tipo de cambio del día entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` | Política **`TODAY`** y no hay tasa con fecha = hoy para `USD → BOB` | Cargue la tasa del día en **Tesorería → Tipos de cambio** (o pida al responsable de tasas) y reintente; o cobre en moneda local |
| **400** `No hay tipo de cambio registrado entre BOB y USD. Regístrelo en Configuración > Tipos de Cambio antes de realizar operaciones.` | Política **`LATEST`** y no existe ninguna tasa con fecha `≤` hoy para `USD → BOB` | Cargue una tasa para el par `USD → BOB` (hoy o anterior); o cobre en moneda local |
| **400** `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` | Un pago en **efectivo** en divisa supera `maxForeignCashBase` (en Bs equivalentes) | Reduzca el efectivo recibido en divisa, complete con otro medio o pida revisar el tope en **Monedas y tasas → Configuración** |
| **400** `El pago en efectivo en USD no está permitido por la configuración del POS.` | `allowForeignCash = false` y se intentó cobrar en **efectivo** en divisa | Cobre la divisa por tarjeta, transferencia o QR, o pida habilitar **Efectivo extranjero** |
| **400** `La configuración no permite pagos mixtos en distintas monedas.` | `allowMixedPayments = false` y la venta tiene pagos en **monedas distintas** | Use una sola moneda en todos los pagos o pida habilitar **Pagos mixtos** |
| **400** `El delivery solo admite pagos en la moneda local.` | Se envió un pago en divisa en un reparto de delivery | Cobre el delivery en **Bs**; el modo Delivery no admite divisa (2.7). El importe del pago del delivery conserva su literal `El importe del pago debe ser un número mayor a cero con hasta 2 decimales.` |
| **400** `La moneda USD está repetida en la apertura.` | La apertura de caja repite una divisa en `foreignOpeningBalances` | Deje una sola fila por moneda en el **Fondo en divisas** |
| **400** `La moneda USD está repetida en el cierre.` | El cierre repite una divisa en `foreignClosingBalances` | Envíe una sola fila por moneda en el **contado por divisa** |
| **400** `La moneda local (BOB) no se informa en los saldos por moneda.` | Se incluyó la moneda local en `foreignOpeningBalances` o `foreignClosingBalances` | El fondo y el contado local van en `openingBalance` / `closingBalance`; la lista de divisas es solo para las **extranjeras** |
| **400** `El importe del fondo en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` (apertura) / **400** `El importe contado en USD debe ser un número mayor o igual a 0 con máximo 2 decimales.` (cierre) | El fondo o contado informado para una divisa es negativo, no numérico o tiene más de 2 decimales | Escriba un importe `>= 0` con hasta 2 decimales en la apertura y en el cierre |
| **400** `El pago (Bs <pagado>) excede el total de la venta (Bs <total>). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.` / `El pago (Bs <pagado>) es insuficiente para el total de la venta (Bs <total>).` / `La suma de pagos y crédito (Bs <declarado>) no coincide con el total de la venta (Bs <total>).` | La **Σ base** de los pagos no cuadra con el **total** en Bs: un no-efectivo excede lo que falta, faltan pagos o el crédito no cuadra | Ajuste los importes: **Restante = 0,00**; el efectivo puede sobrar (se devuelve como vuelto), el no-efectivo no |
| **400** `El pago QR requiere una referencia para conciliar.` | Un pago **QR** (en Bs o en divisa) salió sin **Referencia** | Escriba el N° de operación en **Referencia**; el QR en divisa mantiene su referencia obligatoria |
| **400** `El efectivo recibido debe ser un número mayor o igual a 0 con máximo 2 decimales.` / `El efectivo recibido (90.00) no puede ser menor que el importe aplicado (100.00).` | El recibido no es válido (no numérico, negativo o con más de 2 decimales) o no cubre lo aplicado | Escriba el **Recibido** en la moneda del pago; lo recibido debe ser `≥` lo aplicado. Ambos importes del literal van con **2 decimales y punto** |
| El selector de moneda **no aparece** | El programa está apagado (`enabled = false` o sin fila) o no hay monedas habilitadas | Active **«Habilitar cobro multi-moneda»** en **Monedas y tasas → Configuración** (`pos:edit`) y recargue el POS |
| Una divisa aparece **deshabilitada** o con el aviso de tasa | No hay tasa disponible para esa moneda según `ratePolicy` (`rateStatus` = `STALE` con `TODAY`, o `MISSING`) | Cargue la tasa del día o cambie la política a `LATEST` si la empresa lo admite; la moneda local sigue disponible |
| El POS muestra `Tasa del día pendiente para USD: solo se cobra en moneda local.` | Falta la tasa del día de una moneda habilitada; no es un error de permisos | Cargue la tasa (`exchange-rates:create`) o pida al responsable; mientras tanto cobre en **Bs** |
| **403** al guardar la configuración o al cargar una tasa | Falta `pos:edit` (configuración) o `exchange-rates:create`/`edit` (tasas) | Use un usuario con el permiso que corresponda; **no hay permiso nuevo** para 2.7 (§2) |
| **400** `Los saldos por moneda deben ser una lista de {currency, amount}.` | El body de apertura/cierre trae `foreignOpeningBalances`/`foreignClosingBalances` que no es una lista de `{currency, amount}` | Envíe un arreglo con objetos `{currency, amount}` (el POS lo arma solo) |

### 17.2 Configuración, tasas y arqueo

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| **400** al guardar la configuración: `La política de tasa debe ser "TODAY" o "LATEST".` / `La política de vuelto debe ser "LOCAL" o "PAYMENT".` / `El campo <campo> debe ser booleano.` / `currencyCodes debe ser una lista de códigos de moneda.` | Un valor de la configuración no es del tipo/dominio admitido | Corrija el campo que nombra el mensaje; la página valida la forma antes de enviar y el backend revalida |
| **400** al guardar la configuración: `El tope de efectivo extranjero debe ser un número mayor o igual a 0 con máximo 2 decimales.` | `maxForeignCashBase` negativo, no numérico, con más de 2 decimales o mayor a `999999999999.99` | Escriba un tope `>= 0` con hasta 2 decimales; `0` = sin tope |
| **400** al guardar una moneda: `La moneda XXX no existe o no está activa.` / `La moneda UFV es una unidad de índice y no se puede usar para cobrar en el POS.` | La lista `currencyCodes` incluye una moneda inexistente/inactiva o una unidad de índice | Marque solo monedas activas y transaccionales del ERP; la local se acepta siempre |
| La tasa **no aparece** en **Tasas del día** o queda en **«Sin tasa»** | La moneda está **inactiva**, es **de índice** (`isIndexUnit`), no es del tenant, o el par cargado no es `divisa → local` (p. ej. se cargó `BOB → USD`) | Active la moneda, verifique que no sea de índice y cargue la tasa con **origen = divisa** y **destino = local** |
| Cargué la tasa pero el POS sigue avisando tasa pendiente | La tasa se cargó con **otra fecha** (ayer), la política es `TODAY`, o la pantalla no se recargó | Cargue la tasa de **hoy** o use `LATEST`; recargue el POS y **Tasas del día** |
| Una tasa que ya cargué no se puede cargar de nuevo el mismo día | Hay **una tasa por par y día**: el ERP rechaza el duplicado | Use **«Actualizar tasa»** (edita la tasa de hoy con `exchange-rates:edit` → `PATCH /exchange-rates/:id`); no cree un duplicado |
| El cierre pide contado de una divisa que no tuve | La divisa tiene **fondo o actividad** en la sesión; el POS lista todas las divisas de la sesión | Escriba el **contado** de esa divisa (puede ser `0,00`); si omite una, se toma **0** y la diferencia se calcula |
| La **diferencia total en Bs** no coincide con la suma de las diferencias | Se valoriza a la **tasa del día** (informativa): `diferencia local + Σ diferencia divisa × tasa del día`; la tasa de cada pago puede ser distinta de la del cierre | Revise la tasa del día del cierre y la valorización; la diferencia **local** y la de cada divisa son las que comparan contra el conteo |
| El **efectivo esperado local** bajó por una venta en divisa con vuelto en Bs | Es el comportamiento esperado (`LOCAL`): entró la divisa y salió el **vuelto en Bs**; el esperado local resta el vuelto | Revise el vuelto y el conteo de Bs; si el vuelto fue en la divisa (`PAYMENT`), el esperado local no baja |
| El **efectivo esperado en USD** no coincide con lo recibido | Se descontó el **vuelto en USD** (`PAYMENT`): queda en caja solo lo **aplicado**; o el vuelto fue en Bs (`LOCAL`): queda todo lo recibido en USD | Revise `changeCurrency`/`changeAmount` de cada pago; el desglose por moneda lo muestra |
| Una sesión **anterior a 2.7** no cuadra con la nueva fórmula | Las ventas viejas no tienen `PosPayment`; se cuentan por el **fallback** (`IncomingPaymentLine` `CASH` de cobros `POSTED` de facturas activas) y las nuevas por `PosPayment`, sin doble conteo | Es el comportamiento esperado (§10.5); si hay diferencia, revise el conteo y los movimientos de la sesión |
| No se puede **anular** un movimiento en divisa o la anulación falla | El movimiento está en una sesión **cerrada** o falta la autorización de **supervisor** (`pos:supervisor`) | Anule antes de cerrar, con credenciales de supervisor; un movimiento de sesión cerrada no se anula |
| La **anulación** o la **NC** de una venta cobrada en divisa deja el esperado en USD distinto de cero | Es el comportamiento esperado: el **efectivo en divisa permanece en caja** y el reembolso se registra en **local**; el cajón conserva la divisa | Verifique la fila `isRefund` local (anulación total) o el movimiento `REFUND` local (reembolso del abono de la NC) y el esperado USD; el valor total neto debe volver al de la apertura (§12) |
| No encuentro el **efectivo recibido en divisa** en el arqueo | El `PosPayment` en efectivo suma `+cashReceived` en su moneda y `−changeAmount` en la moneda del vuelto; el arqueo lo publica en `currencyBalances` | Revise el detalle de pagos de la venta (moneda, recibido, vuelto) y el desglose por moneda de la sesión |
| La **auditoría** no muestra el cambio de monedas | La configuración deja `POS_CURRENCY_CONFIG` (`UPDATE`) y se consulta con `audit-logs` en **Administración → Acceso → Logs de auditoría** | Busque el evento `POS_CURRENCY_CONFIG` con `before`/`after`; los cambios de tasas están en la auditoría del módulo de tipos de cambio |
| **400** `La zona horaria del tenant no permite resolver el día de la tasa.` | El tenant no tiene una zona horaria válida y no se puede determinar el «hoy» para la tasa | Configure la zona horaria del tenant en **Configuración**; sin ella no se resuelve la tasa del día (la moneda local sigue operando) |

### 17.3 Validaciones del formulario (pantalla)

La página **Monedas y tasas** y el **checkout** validan la forma antes de enviar con sus propios
mensajes; el **backend revalida** y es autoritativo (si un texto de pantalla difiere del literal
del backend, prevalece el del backend en la respuesta de error).

| Dónde | Mensaje / texto |
|---|---|
| Configuración: sin monedas marcadas y «Todas las monedas activas del ERP» apagado | `Elige al menos una moneda o marca «Todas las monedas activas del ERP».` |
| Configuración: tope inválido | `El tope de efectivo extranjero debe ser un número mayor o igual a 0 con máximo 2 decimales.` (mismo literal del backend) |
| Tasas del día: sin importe | `Ingresa la tasa de hoy para guardar.` |
| Tasas del día: importe inválido | `Ingresa una tasa mayor a cero con hasta 6 decimales.` |
| Tasas del día: no hay tasa de hoy que actualizar (con `exchange-rates:edit` sin `create`) | `No hay una tasa de hoy para actualizar. Para cargar la tasa de hoy necesitas el permiso exchange-rates:create.` |
| Tasas del día: falla el guardado | Toast de error `No se pudo guardar la tasa.` (o el literal del backend) |
| Resumen: rango vacío | `Elige el rango de fechas (desde y hasta).` |
| Carga fallida de la página | `No se pudo cargar la configuración de monedas.` / `No se pudo cargar el resumen por moneda.` |
| Página apagada | `El cobro multi-moneda está desactivado: el POS cobra solo en moneda local. Activá el interruptor maestro y guardá para ofrecer divisas.` |
| Página sin `pos:edit` | `Modo solo lectura: no tienes permiso para editar la configuración de monedas (pos:edit).` |
| Tasas sin `exchange-rates:create`/`edit` | `No tienes permiso para cargar ni actualizar tasas (exchange-rates:create / exchange-rates:edit): la tabla es de solo lectura.` |
| Tasas sin divisas activas en el ERP | `No hay monedas extranjeras activas en el ERP además de la moneda local. Creá una en Configuración → Monedas o revisá las monedas activas.` |
| Checkout: efectivo recibido menor que lo aplicado | `El efectivo recibido (90.00) no puede ser menor que el importe aplicado (100.00).` (mismo literal del backend, con los importes del caso, 2 decimales) |
| Checkout: sobra pago / falta cubrir | `El pago excede el total.` / `Faltan Bs 30,40 por cobrar o asignar a crédito.` (mensajes existentes del checkout; el backend tiene sus propios literales de cuadre en §17.1) |
| Checkout: divisa sin tasa usable o efectivo extranjero deshabilitado | La opción del selector aparece **deshabilitada** con el motivo (tasa pendiente / efectivo no permitido) |
| Guardar configuración | Toast `Configuración de monedas guardada`; si falla, `No se pudo guardar la configuración de monedas.` o el literal del backend |
| Cargar / actualizar tasa | Toasts `Tasa de USD registrada` / `Tasa de USD actualizada` (con el código de la moneda) |
| Arqueo ciego en el detalle de la sesión `OPEN` | `Arqueo ciego: el esperado y la diferencia se publican al cerrar la caja.` (y se ocultan esperado/diferencia en «Saldos por moneda») |
| Resumen sin `pos:supervisor` | Aviso de que requiere `pos:supervisor` y enlace `Ir a Reporte de caja` (`/pos-sessions`, pestaña Reporte); con `pos:supervisor`, tabla **por moneda** + enlace `Ver reporte de caja completo` |

Los literales de negocio (cobro, configuración, tasa, apertura/cierre, anulación) están en §17.1 y
§17.2 y son los mismos que devuelve el backend.

---

## 18. Para seguir

- **Facturación en moneda extranjera (2.7-b):** **§19–§30** de esta misma guía (configuración,
  precios convertidos, pagos en la divisa, crédito/CxC ME, revaluación, anulación/NC en divisa,
  caja, ticket/PDF, límites y errores); manual: cap. 13 §5.18; cajero §4.15; contabilidad §24;
  tesorería §5.11.
- **Manual completo:** [cap. 13 §5.16 — Cobro en moneda extranjera y caja por moneda](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2).
- **Guía del cajero:** [§4.13 — Cobrar en dólares/divisa, caja por moneda y devolución en Bs](guia-cajero-pos.md#413-cobrar-en-dólaresdivisa-caja-por-moneda-y-devolución-en-bs).
- **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §22.
- **Caja y tesorería:** [cap. 10 §5.9 — Cobro en divisa y caja por moneda](../user-manual/10-tesoreria.md#59-cobro-en-divisa-y-caja-por-moneda).
- **Ventas:** [cap. 06 §7.1 y §10](../user-manual/06-ventas.md) (factura y contabilidad en moneda local; cobro en divisa como medio de pago; anulación/NC en local).
- **Roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md) (responsable de tasas, `pos:view`/`edit`/`create`, auditoría `POS_CURRENCY_CONFIG`).
- **Flujos de documentos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → pago en divisa»).
- **Tips de cambio del ERP:** [cap. 10 §1.2](../user-manual/10-tesoreria.md#12-regla-del-tipo-de-cambio) y [cap. 02](../user-manual/02-centro-de-configuracion.md) (monedas y tasas).

---


---

## 19. Facturación en moneda extranjera (Incremento 2.7-b): qué es y qué cambia

La **facturación en moneda extranjera** es la segunda mitad del programa de monedas del POS. Con
`foreignInvoicing = true` en **Monedas y tasas** (`/pos-currency`), el POS puede emitir la
**factura** (`SaleInvoice`) en una **divisa habilitada** (p. ej. **USD**), con la **tasa congelada**
de la política vigente (`ratePolicy`), **CxC en moneda extranjera** cuando la venta queda a crédito,
**NC y anulación en la misma divisa** y **revaluación por el módulo existente de Tesorería**
(`exchange-rate-adjustments`). La divisa deja de ser solo un **medio de cobro** (2.7): ahora es
también la **moneda del documento**.

**Por defecto, apagado.** Sin fila de configuración o con `foreignInvoicing = false`, el POS queda
**idéntico** al de 2.7/2.9: se cobra en divisa como en 2.7 y la factura sigue en moneda local.
La facturación en divisa se **activa y parametriza por empresa**; cada campo nuevo tiene su default
apagado y la página `/pos-currency` los muestra en la sección **«Facturación en moneda extranjera»**.

| Hace | No hace |
|---|---|
| Emite la **factura en la divisa** elegida (`SaleInvoice.currency = divisa`, `exchangeRate = tasa`), con los **totales, el subtotal y el IVA en divisa** y las **columnas base en Bs** (`*InBaseCurrency`, por `buildDocumentHeaderData(docTotalsDivisa, tasa)`) | No emite **dos facturas** ni cambia la moneda de una factura ya emitida; no usa listas de precios en divisa: **convierte el precio local** |
| **Convierte los precios** con el motor POS: `precioUnitDivisa = round2((brutoLocal / quantity) / tasa)` y recalcula la línea con `calcLineWithIndicator` en la divisa; los **descuentos automáticos** del motor (lista, grupo, oferta) se reflejan en el precio convertido | No admite **precio manual** (`priceOverride`) ni **descuento manual** de línea en una factura en divisa; no admite **lealtad** (cupones, puntos, regalos), **propina**, **delivery**, **factura de reserva**, ni artículos con **kit, lote/serie, UDF u `orderItemId`** |
| Acepta **pagos solo en la divisa de la factura** (efectivo con vuelto en la divisa, tarjeta, transferencia, QR y mixto en la misma divisa) y, si `foreignInvoiceCredit = true`, un **pago a crédito** en la divisa | No acepta pagos en moneda local ni en otra divisa, ni **cambio en Bs**, ni `advance` (abono/anticipo) en el pago; la propina y el delivery siguen en **moneda local** |
| Registra la **CxC en moneda extranjera** (`balanceDue` en la divisa) y evalúa el **cupo de crédito sobre el equivalente en Bs** (`totalInBaseCurrency`), con las mismas reglas de bloqueo y **excepción de supervisor** del crédito local | No cambia el motor de crédito ni el cupo en Bs: el cupo, la política y la excepción siguen siendo los mismos (`CreditService.assertDocumentCredit`) |
| **Anula y acredita en la divisa**: la anulación total reversa con los motores existentes y registra el **reembolso en la divisa** (`PosPayment isRefund`); la **NC total/parcial** acredita en la divisa y su abono/`REFUND` también es en la divisa | No reembolsa en Bs una factura en divisa ni convierte el reembolso a otra moneda; no genera asientos en divisa: el asiento se arma en **Bs (base)** |
| **Revalúa la CxC en moneda extranjera** con el módulo existente **Revaluación por Diferencia de Cambio** (Tesorería/Informes), sin código nuevo | No revalúa automáticamente ni revalúa la **caja** (la valorización del arqueo sigue siendo informativa); no crea cuentas, `EntryType` ni mapeos nuevos |
| En caja, el efectivo en divisa entra/sale **en la divisa** (esperado USD, vuelto USD, cierre), y `totalSales` suma el **equivalente base** de la factura (`totalInBaseCurrency`) | No altera el **esperado local** por efectivo en divisa; no asienta diferencias de caja ni valoriza la divisa como revaluación |
| Muestra la **divisa y la tasa** en el ticket, el PDF, el post-venta y el X/Z; el **post-venta** y `payments` viajan en la divisa | No hay **offline** con factura en divisa (la contingencia 2.9 sigue en moneda local), ni factura en divisa en pedidos/cotizaciones, delivery o reservas |

**Qué queda en moneda local y qué va en divisa (con 2.7-b activo).**

| Concepto | Moneda |
|---|---|
| Factura (`SaleInvoice`): `currency`, `exchangeRate`, `subtotal`, `tax`, `total`, `totalDiscount`; precios unitarios de las líneas | **Divisa** de la factura (p. ej. `USD`) |
| Columnas base de la factura: `subtotalInBaseCurrency`, `taxInBaseCurrency`, `totalInBaseCurrency`, `totalDiscountInBaseCurrency`; asiento contable; COGS/kardex | **Base (Bs)** a la tasa congelada |
| Pagos (`PosPayment`, `IncomingPayment`) | **Divisa** de la factura (importe en divisa + `baseAmount` en Bs) |
| CxC y saldo (`SaleInvoice.balanceDue`, `paidAmount`, `status`); cobros reales (`IncomingPayment`) | **Divisa** de la factura (la CxC en moneda extranjera se revalúa por Tesorería) |
| Anulación total, NC total/parcial, abono y reembolso (`isRefund`) | **Divisa** de la factura |
| Reembolso del efectivo extranjero | **En la divisa** (2.7-b); ya no se reembolsa en Bs una factura en divisa |
| **Lealtad, propina, delivery, factura de reserva, precio/descuento manual** | **No se admiten** en la factura en divisa (siguen en moneda local por el flujo 2.7) |
| Impuesto (IVA/IT) de la factura | Se **calcula en la divisa** (mismo indicador de la línea) y las columnas base se convierten a Bs |
| Contabilidad: cuentas, `EntryType`, mapeos, asiento de revaluación | **Base (Bs)**; **sin cuentas ni `EntryType` nuevos** |
| Caja: fondo, esperado, conteo y diferencia | **Por moneda**: local en `PosSession` y la divisa en `PosSessionCurrency` |

> **No confundir 2.7 con 2.7-b.** En **2.7** (cobro en divisa) la factura es en **Bs** y la divisa
> solo entra y sale del cajón; en **2.7-b** (factura en divisa) la factura, el IVA, la CxC y la NC
> viven en la **divisa** y el asiento se arma en **Bs**. Las dos cosas conviven: una empresa puede
> facturar en Bs y cobrar en USD (2.7), o facturar en USD (2.7-b) y cobrar en USD.

---

## 20. Quién puede qué, requisitos y configuración de 2.7-b

**No hay permisos ni roles nuevos.** La facturación en divisa reutiliza los permisos del POS, de
tesorería y de revaluación que ya existen:

| Acción | Permiso | Dónde |
|---|---|---|
| Ver la configuración de facturación en divisa | **`pos:view`** | `GET /pos/currency/config` (campos nuevos); página **Monedas y tasas** (`/pos-currency`) |
| Guardar la facturación en divisa (`foreignInvoicing`, `foreignInvoiceCurrencies`, `foreignInvoiceCredit`) | **`pos:edit`** | `PATCH /pos/currency/config` (audita `POS_CURRENCY_CONFIG`) |
| Facturar en divisa | **`pos:create`** + terminal accesible + **caja abierta** | `POST /pos` con `invoiceCurrency` |
| Anular o acreditar una factura en divisa | **`pos:create`** + supervisor con **`pos:supervisor`** y **`sale-invoices:cancel`** (anulación) o los permisos de NC del POS, como hoy | `POST /pos/invoices/:id/cancel`, `POST /pos/invoices/:id/credit-note` |
| Crédito en divisa | **`pos:create`** + cliente identificado; excepción de cupo con supervisor **`pos:supervisor` + `credit:override`** y motivo | `POST /pos` (pago `credit`); auditoría `CREDIT_OVERRIDE` como hoy |
| Revaluar la CxC en moneda extranjera | **`fiscal-years:edit`** (permiso existente del módulo de revaluación) | `/exchange-rate-adjustments/preview`, `/exchange-rate-adjustments/revaluate`; pantalla **Revaluación por Diferencia de Cambio** |
| Consultar la auditoría | **`audit-logs`** | **Administración → Acceso → Logs de auditoría** (`POS_CURRENCY_CONFIG`, `CREDIT_OVERRIDE`, anulaciones/NC) |

- **Auditoría:** guardar la configuración deja el mismo `AuditLog` **`POS_CURRENCY_CONFIG`**
  (`UPDATE`) con `before`/`after`/`fields`, ahora con los **tres campos nuevos**; un `PATCH` sin
  cambios **no** escribe auditoría. La excepción de crédito deja **`CREDIT_OVERRIDE`** como en la
  venta local. La anulación/NC deja la auditoría de la venta y la del documento.
- **El `CAJERO`** conserva sus permisos: factura en divisa con `pos:create`, cobra y opera la caja
  por moneda; **no** gana `pos:edit`, `pos:supervisor`, `credit:override` ni `fiscal-years:edit`.
- El **ADMIN** (`*:*`) conserva todo; el **POS_SUPERVISOR** sigue viendo arqueo ciego, reporte y
  autorizando excepciones; la revaluación es del área contable/tesorería (`fiscal-years:edit`).

### 20.1 Requisitos para facturar en divisa

1. **Monedas y tasas activas.** El programa de monedas (`enabled = true`) con la(s) divisa(s)
   habilitadas en `currencyCodes` (o la lista vacía = todas las activas no-index) y una **tasa**
   para el par `divisa → local` según `ratePolicy` (`TODAY` = tasa de hoy del tenant; `LATEST` =
   última con fecha ≤ hoy). **Sin tasa, la divisa no se puede facturar** (400 accionable).
2. **Programa y facturación habilitados.** El programa de monedas (`enabled = true`) y
   `foreignInvoicing = true` en la sección **«Facturación en moneda extranjera»** de
   `/pos-currency`, con al menos una **divisa facturable** (por defecto, todas las divisas
   habilitadas no locales; puede marcar un subconjunto en `foreignInvoiceCurrencies`). Si el
   programa está apagado o no hay divisas habilitadas, `foreignInvoicing = true` se rechaza con
   **400** `Para facturar en moneda extranjera se necesita al menos una divisa habilitada.`. Con la
   facturación apagada, un `POST /pos` con `invoiceCurrency` de divisa → **400** `La facturación en
   moneda extranjera no está habilitada.`.
3. **Crédito en divisa (opcional).** `foreignInvoiceCredit = true` solo si quiere admitir
   **fiado** en la divisa de la factura; además exige **cliente identificado**.
4. **Caja abierta y terminal asignada.** Como toda venta POS: el usuario debe estar asignado a la
   terminal y la terminal con una sesión `OPEN`.
5. **Nada especial en el catálogo.** La factura en divisa usa los mismos artículos, precios,
   listas, acuerdos, promociones e indicadores de impuesto del POS local; no hay listas de precios
   en divisa ni artículos en divisa.

> **La tasa la carga el responsable de tasas** (`exchange-rates:create`/`edit`) y el POS la
> **congela** en la factura (`SaleInvoice.exchangeRate`) y en sus pagos. Si la tasa cambia después,
> la factura y sus totales en divisa **no** cambian; el valor en Bs de la CxC se ajusta por la
> **revaluación** (§24), no por editar la factura.

### 20.2 Configuración: campos nuevos (`PosCurrencyConfig`)

La misma fila por empresa (`PosCurrencyConfig`) y los mismos endpoints
(`GET`/`PATCH /pos/currency/config`) de 2.7; los campos son **aditivos** (migración
`pos_foreign_invoicing`):

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `foreignInvoicing` | `false` | booleano | **Habilita facturar en divisa**. En `false` el POS queda igual que en 2.7/2.9: la factura es siempre en moneda local |
| `foreignInvoiceCurrencies` | `[]` | arreglo de códigos ISO de **3 letras**, en mayúsculas, sin duplicados, **sin la local** y **subconjunto de las divisas habilitadas** | **Divisas facturables**. Vacío = **todas** las divisas habilitadas no locales (`currencyCodes` o, si vacío, las activas no-index del ERP). Lo que no esté aquí (y habilitado) no se puede facturar |
| `foreignInvoiceCredit` | `false` | booleano | **Permite crédito (fiado) en la divisa de la factura** (CxC ME). Si `true` sin `foreignInvoicing` efectivo `true` → 400 |

- **La página `/pos-currency`** agrega la sección **«Facturación en moneda extranjera»** (se
  muestra cuando hay divisas habilitadas no locales): switch **«Habilitar facturación en moneda
  extranjera»** (`foreignInvoicing`), subtítulo **«Divisas facturables»** con el checklist
  (`foreignInvoiceCurrencies`; solo divisas habilitadas no locales; la casilla se rotula
  `Nombre (CÓDIGO)` y, si la divisa no está habilitada en «Monedas permitidas», agrega
  `— no habilitada en Monedas permitidas`; vacío = todas), switch **«Permitir crédito (fiado) en
  moneda extranjera»** (`foreignInvoiceCredit`), bloque **«Límites de la factura en moneda
  extranjera»** y **«Guardar configuración»** (mismo botón, toasts y aviso de solo lectura de 2.7).
- **Ayudas de la sección:** el switch de facturación explica `Encendido, el checkout del POS ofrece
  «Factura en»: moneda local (por defecto) o una de las divisas facturables. La factura queda en la
  divisa con la tasa congelada; la caja lleva el saldo por moneda.`; las divisas facturables
  aclaran `Vacío = todas las divisas habilitadas no locales. Solo se pueden facturar las divisas
  habilitadas en «Monedas permitidas»; si desmarcás una allí, quitála también de acá antes de
  guardar.`; el crédito aclara `El crédito se evalúa contra el cupo del cliente en Bs (equivalente
  a la tasa de la factura) y deja la cuenta por cobrar en la divisa. Requiere cliente identificado;
  no aplica al consumidor final.`. Si `foreignInvoicing` está apagado y no hay divisas facturables,
  la página avisa `Para facturar en moneda extranjera se necesita al menos una divisa habilitada.`.
- **Defaults apagados:** si no hay fila o `foreignInvoicing = false`, la sección existe pero no
  cambia el checkout ni la venta.
- **Validaciones del `PATCH`** (400; el backend revalida y la página valida la forma antes de
  guardar):

| Regla inválida | Mensaje |
|---|---|
| `foreignInvoicing = true` sin el programa habilitado o sin ninguna divisa habilitada/facturable | `Para facturar en moneda extranjera se necesita al menos una divisa habilitada.` |
| `foreignInvoiceCurrencies` no es una lista de códigos de moneda | `foreignInvoiceCurrencies debe ser una lista de códigos de moneda.` |
| `foreignInvoiceCurrencies` incluye una divisa **no habilitada** en el POS | `La moneda <CODE> no está habilitada en el POS.` |
| `foreignInvoiceCurrencies` incluye la **moneda local** | `La moneda local no se puede elegir como moneda de facturación en moneda extranjera.` |
| `currencyCodes` deja fuera una divisa de `foreignInvoiceCurrencies` | `La moneda <CODE> está configurada para facturación pero no está habilitada en el POS.` (se prefiere el 400 a limpiar la lista en silencio) |
| `foreignInvoiceCredit = true` sin `foreignInvoicing` efectivo `true` | `El crédito en moneda extranjera requiere habilitar la facturación en moneda extranjera.` |
| Un booleano nuevo con valor que no es booleano | `El campo <campo> debe ser booleano.` (el mismo literal de 2.7) |

- **Forma del JSON:** los campos nuevos viajan en `GET /pos/currency/config` y en la respuesta del
  `PATCH` (aditivos a la forma de 2.7: `isDefault`, `asOf`, `localCurrency`, `currencies[]`,
  `canManageRates`, `updatedAt`, `updatedById`, etc.). `foreignInvoiceCurrencies` es un arreglo de
  strings; el resto de los campos nuevos, booleanos. En la auditoría `POS_CURRENCY_CONFIG`, el
  diff incluye los campos nuevos.
- **Ejemplo de parametrización** (empresa con `USD` activo y tasa del día **6,96**):

| Campo | Valor |
|---|---|
| `enabled` | `true` |
| `currencyCodes` | `["USD"]` |
| `ratePolicy` | `TODAY` |
| `changePolicy` | `LOCAL` (no aplica a la factura en divisa: el vuelto es en la divisa) |
| `allowForeignCash` | `true` |
| `maxForeignCashBase` | `0,00` (sin tope) o el tope por pago en Bs equivalentes |
| `allowMixedPayments` | `true` |
| `foreignInvoicing` | `true` |
| `foreignInvoiceCurrencies` | `["USD"]` (o vacío = todas las habilitadas no locales) |
| `foreignInvoiceCredit` | `true` (si se admite fiado en USD) |

Con esta configuración, una empresa puede facturar en **BOB** (flujo local de 2.7/2.9, sin cambio) o
en **USD** (flujo 2.7-b) desde el mismo checkout eligiendo **«Factura en»**.

---

## 21. Precios convertidos: fórmula, ejemplos y redondeo

**No hay listas de precios en divisa.** La factura en divisa parte de la **misma venta local** que
el motor POS resolvería para el mismo cliente y carrito (misma jerarquía de precios: acuerdo, grupo,
lista, oferta; mismo impuesto; sin descuento manual), y **convierte** el precio de cada línea a la
tasa congelada.

**Fórmula por línea** (motor único POS + Ventas):

```
lc          = pricePosCartLine(...)             // línea local: precio, descuento automático, indicador, IVA
brutoLocal  = lc.priceBase − lc.discountTotal   // SIN IVA; lc.priceBase = precio base × cantidad
precioUnitDivisa = round2( (brutoLocal / quantity) / tasa )
lineaDivisa = calcLineWithIndicator({
                price: precioUnitDivisa, quantity,
                taxRate, isInclusive, calculationMethod   // el MISMO indicador de la línea local
              })
subtotal/tax/total de la factura = Σ líneaDivisa (redondeo Money, 2 decimales)
base        = buildDocumentHeaderData(docTotalsDivisa, tasa)
              → subtotalInBaseCurrency, taxInBaseCurrency, totalInBaseCurrency, totalDiscountInBaseCurrency
```

- **`round2`** es el redondeo de dinero del ERP (**2 decimales, mitad hacia arriba**, motor
  `Money`). La tasa tiene hasta **6 decimales** y se congela en la factura.
- **La divisa se calcula por unidad y se multiplica por la cantidad:** el precio unitario en la
  factura queda en divisa (p. ej. **28,00 Bs ÷ 6,96 = 4,02 USD**) y la línea se recalcula con ese
  precio unitario. Por eso el total en divisa puede diferir **céntimos** del total en Bs: el
  redondeo es **por unidad**, no sobre el total en Bs.
- **Los descuentos automáticos del motor** (lista, grupo, oferta) **sí aplican**: ya vienen en
  `lc.discountTotal` y por eso bajan el `brutoLocal` convertido. **No** se admiten **descuento
  manual** de línea ni **precio manual** en una factura en divisa (400; §29).
- **Las columnas base** salen de `buildDocumentHeaderData(docTotalsDivisa, tasa)` (el mismo motor
  de totales de Ventas): cada total en divisa se lleva a Bs a la tasa congelada. No es la suma de
  las bases por línea: puede diferir en **un centavo** (ver ejemplo de dos líneas).
- **El IVA/IT de la factura se calcula en la divisa** con el mismo indicador (`taxRate`,
  `isInclusive`, `calculationMethod`) de la línea local; no hay un impuesto «en Bs» separado. Las
  columnas base son la conversión del neto/IVA/total en divisa.

### 21.1 Ejemplo 1 — un artículo de 28,00 Bs (IVA 13 % incluido) a tasa 6,96

Artículo `CAFE` de **Bs 28,00** con IVA 13 % **incluido** (`BOLIVIA_SIN`), cantidad **1**, tasa
**6,96**:

| Paso | Cálculo | Resultado |
|---|---|---|
| Línea local (motor) | `priceBase 28,00`, descuento 0 → neto **24,36** + IVA **3,64** = **28,00** | `brutoLocal = 28,00` |
| Precio unitario en divisa | `round2(28,00 / 1 / 6,96) = round2(4,022988…)` | **4,02 USD** |
| Línea en divisa | `calcLineWithIndicator({price: 4,02; qty: 1; IVA 13 % incl.})` | neto **3,50** + IVA **0,52** = **4,02 USD** |
| Factura | `currency = USD`, `exchangeRate = 6,96`, `subtotal 3,50`, `tax 0,52`, `total 4,02` | **4,02 USD** |
| Columnas base | `buildDocumentHeaderData({subtotal 3,50; tax 0,52; total 4,02}, 6,96)` | subtotal **24,36** + IVA **3,62** = total **27,98 Bs** |

- **Se declara la diferencia:** la línea local costaba **28,00 Bs** y la base de la factura en
  divisa da **27,98 Bs** (2 céntimos menos) porque `4,02 USD × 6,96 = 27,9792 → 27,98` y el IVA en
  base se calcula sobre el neto en divisa (`3,50 × 6,96 = 24,36`; `0,52 × 6,96 = 3,6192 → 3,62`). No
  es un error: es el **redondeo por unidad** de la conversión.
- **Cuadre:** `24,36 + 3,62 = 27,98` = `totalInBaseCurrency`; `3,50 + 0,52 = 4,02` = `total`.

### 21.2 Ejemplo 2 — tres unidades de 28,00 Bs: el redondeo por unidad se acumula

Artículo `CAFE` de **Bs 28,00** (IVA 13 % incluido), cantidad **3**, tasa **6,96**:

| Concepto | Local (Bs) | Factura en divisa | Base (Bs) |
|---|---|---|---|
| Precio unitario | 28,00 | **4,02 USD** | — |
| Subtotal (neto) | 73,08 | **10,49 USD** | **73,01** |
| IVA 13 % | 10,92 | **1,57 USD** | **10,93** |
| **Total** | **84,00** | **12,06 USD** | **83,94** |

- `precioUnitDivisa = round2(28,00 / 6,96) = 4,02`; `3 × 4,02 = 12,06 USD`; la línea en divisa da
  neto **10,49** + IVA **1,57** = **12,06**.
- Base: `10,49 × 6,96 = 73,0104 → 73,01`; `1,57 × 6,96 = 10,9272 → 10,93`; `12,06 × 6,96 =
  83,9376 → 83,94`. Frente a los **84,00 Bs** locales hay **0,06 Bs** menos: **el redondeo del
  precio unitario se repite en cada unidad** (no se convierte el total de 84,00 Bs).
- `12,06 × 6,96 = 83,94` = `totalInBaseCurrency`; `73,01 + 10,93 = 83,94`.

### 21.3 Ejemplo 3 — dos líneas: la base se calcula sobre los totales de la factura

Carrito: 1 × `CAFE` (**28,00 Bs**) + 1 × `TAZA` (**100,00 Bs**), ambos con IVA 13 % incluido, tasa
**6,96**:

| Línea | Local (Bs) | Precio unitario divisa | Neto USD | IVA USD | Total USD | Base neto | Base IVA | Base total |
|---|---|---|---|---|---|---|---|---|
| `CAFE` | 28,00 | 4,02 | 3,50 | 0,52 | 4,02 | 24,36 | 3,62 | 27,98 |
| `TAZA` | 100,00 | 14,37 | 12,50 | 1,87 | 14,37 | 87,00 | 13,02 | 100,02 |
| **Factura** | 128,00 | — | **16,00** | **2,39** | **18,39** | **111,36** | **16,63** | **127,99** |

- **Totales de la factura (divisa):** `subtotal 16,00`, `tax 2,39`, `total 18,39`,
  `totalDiscount 0`.
- **Columnas base:** `subtotalInBaseCurrency 111,36` (`16,00 × 6,96`), `taxInBaseCurrency 16,63`
  (`2,39 × 6,96 = 16,6344`), `totalInBaseCurrency 127,99` (`18,39 × 6,96 = 127,9944`).
- **Declaración:** la suma de las bases por línea daría **111,36 + 16,64 = 128,00**, un centavo más
  que el total base de la factura (**127,99**), porque la base se calcula con
  `buildDocumentHeaderData` sobre los **totales de la factura** y no sumando base por línea. El
  documento publica las columnas base de la factura; la diferencia de un centavo es de redondeo.

### 21.4 Tasa, impuesto y descuentos automáticos

- **Tasa congelada:** la factura guarda `exchangeRate = tasa`; sus pagos guardan la misma tasa. Si
  la tasa cambia después, la factura en divisa **no se reescribe**; el valor en Bs de una CxC en
  divisa se ajusta por **revaluación** (§24).
- **Sin tasa:** si no hay tasa vigente para la divisa según `ratePolicy` → **400** con el literal
  de tasa (el mismo de 2.7, §8/§29); la moneda local y las demás divisas siguen disponibles.
- **Sin impuesto aparte:** el IVA de la factura se calcula **en la divisa** con el indicador de la
  línea local; no se calcula el IVA en Bs ni se agrega un segundo impuesto.
- **Descuentos automáticos:** un artículo de **28,00 Bs** con un **10 % automático** (lista/grupo)
  queda en `brutoLocal = 28,00 − 2,80 = 25,20 Bs`; `precioUnitDivisa = round2(25,20 / 6,96) =
  round2(3,620689…) = 3,62 USD`; la línea en divisa se recalcula con **3,62 USD** (neto **3,15** +
  IVA **0,47** = **3,62 USD**). El descuento automático queda **embebido en el precio convertido**:
  la factura en divisa persiste **`totalDiscount = 0`** y las líneas **`discountPct = null`,
  `discountAmt = null`, `discountTotal = 0`** (no se envía un `discountPct` manual; el descuento
  ya se reflejó al convertir el bruto local).
- **Descuento manual / precio manual:** su presencia en una factura en divisa se rechaza con 400
  (§29) — no hay precio manual convertido.

---

## 22. Pagos en la divisa de la factura

Con una factura en divisa, **todos los pagos se hacen en la moneda de la factura**. `payment.currency`
debe ser la **divisa** de la factura; si falta o es otra (local u otra divisa) → **400**
`Los pagos de una factura en moneda extranjera deben ser en su moneda.`. **No** hay pagos en Bs ni
en otra divisa, ni **cambio en Bs**.

**Medios admitidos:**

| Medio | Cómo se cobra en 2.7-b |
|---|---|
| **Efectivo** (`cash`) | `amount` = importe **aplicado** en la divisa; `cashReceived` = lo **recibido** en la divisa, `≥ amount` (si no, el literal de recibido menor de siempre); **vuelto = `cashReceived − amount`, en la divisa**; `changeCurrency = divisa`. El efectivo **siempre** da vuelto en la divisa (no aplica `changePolicy` de 2.7: **no** hay vuelto en Bs) |
| **Tarjeta** (`card`) | `amount` en la divisa (sin `cashReceived`); no entra al cajón |
| **Transferencia** (`transfer`) | `amount` en la divisa; no entra al cajón |
| **QR** (`qr`) | `amount` en la divisa + **`reference`** obligatoria (`El pago QR requiere una referencia para conciliar.`); no entra al cajón |
| **Crédito** (`credit`) | Solo si `foreignInvoiceCredit = true`; **un solo pago a crédito por venta**; **cliente identificado**; `amount > 0`; no genera `PosPayment` (ver §23) |
| **Mixto** | Varios medios **de la misma divisa** (p. ej. efectivo USD + tarjeta USD): **siempre permitidos** en una factura en divisa. `allowMixedPayments` de 2.7 **no aplica** aquí (todas las filas están en la misma moneda: la de la factura) |

- **Cuadre:** la suma de los importes de todos los pagos (incluido el pago a crédito) debe igualar
  el **total de la factura en la divisa**, exacto al centavo. Los literales de cuadre usan la
  **divisa** (`USD 4.02`, 2 decimales y punto):
  - `La suma de pagos y crédito (USD 4.02) no coincide con el total de la venta (USD 4.02).`
  - `El pago (USD 5.00) excede el total de la venta (USD 4.02). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.`
  - `El pago (USD 3.00) es insuficiente para el total de la venta (USD 4.02).`
- **Método e importe inválidos:** un método que no sea `cash`, `card`, `transfer`, `qr` o `credit`
  → **400** `El método de pago de la factura en moneda extranjera no es válido.`; un importe que no
  sea un número `≥ 0` con hasta 2 decimales → **400** `El importe del pago debe ser un número mayor
  o igual a 0 con máximo 2 decimales.`. El efectivo recibido no puede ser menor que lo aplicado:
  `El efectivo recibido (5.00) no puede ser menor que el importe aplicado (4.02).`.
- **Tope de efectivo extranjero:** siguen aplicando `allowForeignCash` y `maxForeignCashBase` de
  2.7, **por pago**, sobre el **importe aplicado valorado en Bs** = `round(amount × tasa, 2)` (el
  **aplicado**, no lo recibido; con `maxForeignCashBase = 0` no hay tope). Con
  `allowForeignCash = false`, todo pago en efectivo en la divisa se rechaza con el literal de 2.7
  (`El pago en efectivo en USD no está permitido por la configuración del POS.`). El no-efectivo no
  está sujeto al tope.
- **Sin `advance` (abono/anticipo):** una factura en divisa no admite `advance` en el pago → **400**
  `La factura en moneda extranjera no admite pagos con abono del cliente.`. El abono que nace de
  una **NC** en divisa sí es en la divisa (§25).
- **Base de cada pago:** `baseAmount = round2(amount × tasa)` (el importe **aplicado** en la
  divisa, no lo recibido). El vuelto reduce el efectivo que queda en el cajón en la divisa, no en
  Bs.
- **Sin crédito habilitado:** un pago `credit` con `foreignInvoiceCredit = false` → **400**
  `El crédito en moneda extranjera no está habilitado.`.
- **Efectivo recibido: el vuelto es en la divisa.** A diferencia de 2.7 (`changePolicy = LOCAL`),
  la factura en divisa **no entrega Bs**: el cajón entrega la diferencia en la misma divisa.

### 22.1 Ejemplo — efectivo USD con vuelto en USD

Factura en **USD** de **4,02** (1 × `CAFE` de 28,00 Bs a 6,96; §21.1), tasa **6,96**; el cliente
paga con **USD 5,00** en efectivo:

| Concepto | Valor |
|---|---|
| Total de la factura | **4,02 USD** (= 27,98 Bs base) |
| Recibido (`cashReceived`) | **5,00 USD** |
| Aplicado (`amount`) | **4,02 USD** |
| Vuelto (`5,00 − 4,02`), en **USD** | **0,98 USD** |
| `changeCurrency` | **USD** |
| `baseAmount` del pago (`round2(4,02 × 6,96)`) | **27,98 Bs** |
| Equivalente del vuelto (`0,98 × 6,96`, informativo) | 6,82 Bs |
| Esperado en USD de la sesión | **+4,02 USD** (lo aplicado; entra 5,00 y sale 0,98) |
| Esperado local (Bs) | **sin cambio** (no hay movimiento local) |

El pago viaja como `{method: 'cash', currency: 'USD', amount: 4.02, cashReceived: 5.00}`. El
`cashReceived` es lo recibido en la divisa; el `changeAmount = 0,98` se calcula en la divisa.

### 22.2 Ejemplo — mixto en USD (efectivo + tarjeta)

Factura en **USD** de **18,39** (1 × `CAFE` de 28,00 Bs + 1 × `TAZA` de 100,00 Bs; §21.3), tasa
**6,96**; el cliente paga **efectivo USD 10,00** y **tarjeta USD 8,39**:

| Pago | Importe (USD) | `baseAmount` (Bs) | ¿Caja? |
|---|---|---|---|
| Efectivo | 10,00 (recibido 10,00; vuelto 0,00) | 69,60 | **Sí** → esperado USD **+10,00** |
| Tarjeta | 8,39 | 58,39 (`8,39 × 6,96 = 58,3944 → 58,39`) | No |
| **Total** | **18,39** = total de la factura | **127,99** (= `totalInBaseCurrency`) | Esperado USD **+10,00** |

El pago mixto en la misma divisa está **siempre permitido** en una factura en divisa;
`allowMixedPayments` de 2.7 **no aplica** (todas las filas están en la moneda de la factura).
Pagar en **Bs** o en otra divisa (p. ej. EUR) se rechaza siempre con `Los pagos de una factura en
moneda extranjera deben ser en su moneda.`.

### 22.3 Ejemplo — tope de efectivo extranjero en una factura en divisa

Con `allowForeignCash = true` y `maxForeignCashBase = 100,00` Bs equivalentes:

- Factura en **USD** de **18,39** (tasa 6,96) con pago en **efectivo USD 18,39** (importe
  **aplicado**): `round(18,39 × 6,96, 2) = 127,99` Bs > tope de **100,00** → **400** `El pago en
  efectivo en USD supera el tope permitido (Bs 100.00).`. El tope se evalúa sobre lo **aplicado**,
  no sobre lo recibido: entregar USD 20,00 y devolver 1,61 de vuelto no cambia el tope (sigue
  siendo 18,39 aplicados = 127,99 Bs). Ajuste: aplicar como máximo USD 14,36 en efectivo
  (`14,36 × 6,96 = 99,95 Bs`) y el resto por tarjeta, o subir el tope.
- Un pago **no-efectivo** (tarjeta) de USD 20,00 **no** está sujeto al tope.
- Con `allowForeignCash = false`, cualquier pago en **efectivo** en la divisa → **400**
  `El pago en efectivo en USD no está permitido por la configuración del POS.`.

---

## 23. Crédito en divisa y CxC en moneda extranjera

**Crédito (fiado) en la divisa de la factura.** Con `foreignInvoiceCredit = true`, el checkout
ofrece el pago **Crédito** y la factura en divisa puede quedar con **saldo** (`balanceDue` en la
divisa); si `foreignInvoiceCredit = false`, un pago `credit` en una factura en divisa → **400**
`El crédito en moneda extranjera no está habilitado.`.

Reglas del crédito en 2.7-b (las mismas del crédito local, con el importe evaluado en base):

| Regla | Detalle |
|---|---|
| **Cliente identificado** | El crédito (fiado) exige un **cliente identificado**; no está disponible para el consumidor final → **400** `El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.` |
| **Un solo pago a crédito** | `Solo se permite un pago a crédito por venta.` (no se admite más de una fila `credit`); el importe del crédito es `> 0` |
| **Cuadre** | Σ pagos (incluido el crédito) = **total de la factura en la divisa** |
| **Cupo en Bs (base)** | `CreditService.assertDocumentCredit` evalúa la venta sobre el **equivalente en moneda base** del total (`totalInBaseCurrency`) porque el **cupo está en Bs**. El cupo disponible, la política de crédito y las reglas de bloqueo son las de siempre |
| **Excepción de supervisor** | Si el cupo o la política bloquean, la venta se autoriza con **supervisor** (`pos:supervisor` + `credit:override`) y **`creditOverrideReason`**, igual que en local; deja auditoría **`CREDIT_OVERRIDE`** |
| **Saldo de la factura** | `SaleInvoice.paidAmount`/`balanceDue` en la **divisa**; `status` = `CLOSED` si queda pagada, `OPEN`/`PARTIAL` si queda saldo (como el POS local). La factura nace con `balanceDue` en la divisa |
| **CxC en moneda extranjera (CxC ME)** | El saldo de una factura en divisa es la **CxC ME**: p. ej. `balanceDue = 4,02 USD` de una factura USD. El asiento de la factura registra la CxC en **Bs** (base) con la tasa congelada, y las líneas del asiento en la divisa son las que permiten revaluarla (§24) |
| **Cobros reales** | `IncomingPayment` **solo por los cobros reales** (efectivo, tarjeta, transferencia, QR), en la **divisa**; el pago a crédito **no** genera `PosPayment` ni `IncomingPayment` (como en local). El saldo se cobra después con los cobros de Tesorería o en otra venta, como cualquier CxC |
| **Caja** | La factura a crédito **no mueve caja** por el saldo: el efectivo solo entra si hay un pago real en efectivo. Si el POS se cierra con una factura USD a crédito, el saldo USD queda como **CxC**, no como efectivo de caja |

### 23.1 Ejemplo — venta a crédito en USD y cupo en base

Factura en **USD** de **4,02** (1 × `CAFE` de 28,00 Bs a 6,96), `totalInBaseCurrency = 27,98 Bs`,
cliente identificado con cupo disponible de **50,00 Bs**:

| Concepto | Valor |
|---|---|
| Total de la factura | **4,02 USD** |
| Equivalente base (`totalInBaseCurrency`) | **27,98 Bs** |
| Cupo disponible del cliente | 50,00 Bs → `27,98 ≤ 50,00` → **cabe** |
| Pago | `{method: 'credit', currency: 'USD', amount: 4.02}` |
| `SaleInvoice.currency` / `exchangeRate` | `USD` / `6,96` |
| `SaleInvoice.total` / `balanceDue` | **4,02 USD** / **4,02 USD** |
| `SaleInvoice.paidAmount` | **0,00 USD** |
| `SaleInvoice.status` | **`OPEN`** (con saldo) |
| `PosPayment` | **ninguno** (el crédito no es un cobro real) |
| `IncomingPayment` | **ninguno** (no hay cobro) |
| Asiento | **Dr CxC 27,98 Bs** / **Cr Ventas 24,36** + **Cr IVA 3,62** (base, a la tasa 6,96); COGS / Inventario por el costo en base |
| CxC ME | **4,02 USD** (el saldo de la factura en la divisa) |

- **Si el cupo fuera menor que 27,98 Bs** (p. ej. **20,00 Bs**): `assertDocumentCredit` bloquea la
  venta con el literal de cupo del POS; se resuelve con **supervisor** (`pos:supervisor` +
  `credit:override`) y `creditOverrideReason`, o cambiando la forma de pago (p. ej. tarjeta USD).
  La excepción deja `CREDIT_OVERRIDE` en la auditoría, como en la venta local.
- **Cobro posterior del saldo:** cuando el cliente paga los 4,02 USD, el cobro (`IncomingPayment`)
  es en **USD** y su asiento es **Dr Caja/Banco 27,98 Bs / Cr CxC 27,98 Bs** (a la tasa del
  cobro); el saldo baja a 0,00 USD y la factura pasa a `CLOSED`. La diferencia de cambio entre la
  tasa de la factura y la del cobro la resuelve el motor de cobros (cuentas de diferencia de
  cambio), como en cualquier CxC en moneda extranjera.
- **Revaluación del saldo:** al cierre, la CxC en USD de 4,02 entra en la **Revaluación por
  Diferencia de Cambio** (§24).

---

## 24. Revaluación de la CxC en moneda extranjera (módulo existente de Tesorería)

**No hay motor nuevo.** La CxC en moneda extranjera de las facturas POS en divisa se revalúa con el
módulo **ya existente** de **Revaluación por Diferencia de Cambio**
(`POST /exchange-rate-adjustments/preview` y `POST /exchange-rate-adjustments/revaluate`; pantalla
**Informes → Reportes → Revaluación por Diferencia de Cambio**), el mismo que revalúa las CxC en
divisa del resto del ERP. La factura de 2.7-b solo **alimenta** ese módulo: su asiento se registra
en la divisa de la factura (`currency = divisa`, `exchangeRate = tasa`) con la CxC en la moneda del
sistema (p. ej. USD), y las columnas base en Bs.

**Qué hace el módulo (resumen):**

- Toma las **cuentas monetarias de balance** (activo/pasivo, de detalle, `currencyMode`
  `SYSTEM`/`MULTI`/`SPECIFIC`; por defecto la CxC en moneda extranjera) y **no** las de resultado,
  impuestos ni cuentas padre.
- Suma el **saldo en la moneda del sistema** (p. ej. USD) de las líneas de asientos **POSTED y no
  revertidos**, con su valor contable en moneda local (incluidos los ajustes de revaluación ya
  contabilizados). Calcula la **tasa original** implícita del saldo (`valor contable / saldo USD`)
  y la **tasa actual** de la fecha de revaluación: la del par `USD → BOB` con fecha ≤ la fecha
  pedida (o la inversa si no hay directa).
- **Diferencia por cuenta** = `saldo USD × tasa actual − valor contable en Bs`; redondeada a 2
  decimales. Si es **positiva** es **ganancia** (se **debe** a la cuenta de activo/pasivo y se
  **acredita** la cuenta de ganancia); si es **negativa** es **pérdida** (se **acredita** la cuenta
  de activo/pasivo y se **debe** la de pérdida). La compensación se hace contra la cuenta de
  ganancia (`EXCHANGE_GAIN`) o de pérdida (`EXCHANGE_LOSS`) resuelta por los **Mapeos Contables**
  (respaldo: claves anteriores de Ajustes y, al final, el mapeo histórico `EXCHANGE_DIFFERENCE`).
- `preview` **no persiste**: devuelve `date`, `currentRate`, `totalGain`, `totalLoss`, `count`,
  `details[]` (`accountId`, `accountCode`, `accountName`, `currency`, `balance`, `originalRate`,
  `currentRate`, `difference`, `isGain`) y `accountsStatus`.
- `revaluate` genera el **asiento manual de revaluación** (moneda base, `exchangeRate =
  currentRate`, `sourceDocumentType = 'EXCHANGE_RATE_REVALUATION'`, fecha de la revaluación, glosa
  «Revaluación diferencia de cambio al <fecha>» si no se escribe una nota) y devuelve
  `journalEntryId`, `journalEntryCode`, `totalGain`, `totalLoss`, `lineCount`, `details[]`.

**La CxC en Bs no se toca.** La revaluación suma solo las líneas de asientos en la **moneda del
sistema** (p. ej. USD). Las CxC de facturas en moneda local (todas las de 2.7, y las ventas
normales en Bs) están en Bs y **no** entran en el cálculo. Tampoco se revalúa la **caja** en
divisa: la valorización del arqueo sigue siendo informativa y no se contabiliza.

### 24.1 Ejemplo — CxC USD de 4,02 revaluada de 6,96 a 7,00

Factura POS en **USD** de **4,02** a crédito, tasa **6,96** (`totalInBaseCurrency 27,98`). El
asiento de la factura deja la CxC en **4,02 USD** con valor contable **27,98 Bs** (tasa original
**6,96**). Al cierre, la **tasa de revaluación** es **7,00**:

| Cuenta | Saldo USD | Tasa original | Tasa actual | Valor a 6,96 | Valor a 7,00 | Diferencia | Signo |
|---|---|---|---|---|---|---|---|
| CxC cliente | 4,02 | 6,9600 | 7,0000 | 27,98 | `4,02 × 7,00 = 28,14` | **0,16** | **Ganancia** |

- `preview`: `count 1`, `totalGain 0,16`, `totalLoss 0,00`, `details[0] = { balance: 4.02,
  originalRate: 6.96, currentRate: 7, difference: 0.16, isGain: true }`.
- `revaluate`: asiento **Dr CxC (cliente) 0,16** / **Cr Ganancia por diferencia de cambio
  (EXCHANGE_GAIN) 0,16**, en **Bs**, con fecha de revaluación. El saldo de la CxC queda valorado a
  28,14 Bs; la factura en USD **no** cambia (sigue en 4,02 USD).
- Si la tasa hubiera **bajado** (p. ej. 6,90: `4,02 × 6,90 = 27,74`, diferencia **−0,24**), sería
  **pérdida**: **Dr Pérdida por diferencia de cambio (EXCHANGE_LOSS) 0,24** / **Cr CxC 0,24**.
- Si la tasa no cambió (misma 6,96), la diferencia es `0,00` y la cuenta no se lista (`count 0`).

**Permisos y pantalla.** La revaluación exige **`fiscal-years:edit`** (permiso existente; no se
crea un permiso nuevo). Se opera en **Informes → Reportes → Revaluación por Diferencia de Cambio**:
**Fecha de revaluación**, **Notas (opcional)**, **Cuentas a revaluar** (opcional; sin selección
toma las cuentas revaluables), **Previsualizar** y **Confirmar y generar asiento**; muestra
**Ganancia total**, **Pérdida total** y el resultado con enlace **Ver asiento →**. Si faltan las
cuentas de ganancia/pérdida, la pantalla lo avisa y el asiento puede previsualizarse pero no
confirmarse hasta configurarlas en **Mapeos Contables**.

**Límites de la revaluación (heredados del módulo):** es **manual y por fecha** (no automática ni
periódica); requiere una **tasa** para la fecha (si no hay, **400** con el literal de tipos de
cambio); no revalúa cuentas de resultado, impuestos, cuentas padre ni las CxC en Bs; no revalúa la
**caja**; no cambia la factura en divisa ni sus totales en divisa.

---

## 25. Anulación, nota de crédito y reembolso en la divisa

Para una factura emitida en divisa, **anular y acreditar se hace en la misma divisa**. Las rutas,
permisos y la autorización de supervisor son las mismas del POS:

- **Anulación total:** `POST /pos/invoices/:id/cancel` (supervisor con `pos:supervisor` +
  `sale-invoices:cancel`), dentro del plazo de anulación del ERP.
- **Nota de Crédito total o parcial:** `POST /pos/invoices/:id/credit-note` (supervisor con
  `pos:supervisor` + `sales-credit-notes:create`), líneas y cantidades como en la NC local.

**Anulación total de una factura en divisa.**

1. Se revierte la factura con los **motores existentes**: se cancelan los cobros aplicados
   (`IncomingPayment`), se anula la factura (`stock/kardex`, asiento, CxC en la divisa) y se
   revierten los hooks que correspondan.
2. Se registran las **filas de reembolso en la divisa**: una fila `PosPayment` con
   **`isRefund = true`** por cada `PosPayment` original de la factura, con el **mismo método** y en
   la **moneda de la factura** (`currency = divisa`). El importe del reembolso es el **aplicado en
   la divisa** (y su `baseAmount` en Bs a la tasa congelada); la **referencia** de la fila es
   `Reembolso <divisa> <importe>` (p. ej. `Reembolso USD 4.02`).
   - **Efectivo:** la fila `isRefund` **baja el esperado de la divisa** (`PosSessionCurrency`) — el
     cajón devuelve los billetes de la divisa. **No** hay reembolso en Bs.
   - **Tarjeta, transferencia o QR:** la fila `isRefund` queda en su medio; **no** mueve el
     efectivo del cajón.
3. **La CxC en moneda extranjera se revierte en la divisa** (el saldo `balanceDue` de la factura
   anulada deja de existir) y el asiento de reversión lo hace el motor de anulación en **Bs
   (base)**. **No** se emite reembolso en moneda local.

**Ejemplo de anulación total (efectivo USD).** Factura en USD de **4,02** (1 × `CAFE` de 28,00 Bs a
6,96; §21.1), cobrada con **USD 5,00** recibidos y **vuelto 0,98 USD**: el `PosPayment` original
deja un efecto en caja de `5,00 − 0,98 =` **+4,02 USD**; el esperado USD de la sesión es **4,02**.
La anulación total:

1. Revierte la factura (stock/kardex, asiento en Bs, CxC) y cancela el `IncomingPayment`.
2. Crea la fila `isRefund` en **USD 4,02** (método `CASH`).
3. Esperado USD: `4,02 − 4,02 =` **0,00**; el esperado local **no cambia**. El cajón recibió 5,00,
   devolvió 0,98 de vuelto y 4,02 de reembolso: **neto 0,00 USD**.
4. El comprobante/post-venta muestra el reembolso en **USD** (`Reembolso · Efectivo`); nunca se
   convierte a Bs.

**Nota de Crédito total o parcial en divisa.**

- El motor de NC (`SalesCreditNotesService.createFromInvoice`) emite la NC en la **divisa de la
  factura**: `SalesCreditNote.currency = divisa`, con sus importes en divisa y las columnas base en
  Bs a la tasa. Acredita ingreso, IVA y CxC en **divisa** (CxC ME en USD) y devuelve stock si
  corresponde (reingreso selectivo de la FVE directa), como en la NC local.
- Si la factura estaba **impaga o parcialmente pagada**, la NC reduce primero la **deuda en la
  divisa** (`balanceDue` en USD). Si la NC **supera la deuda** (factura cobrada), la parte que
  excede queda como **saldo a favor (abono) en la divisa**: `IncomingPayment` en la divisa, método
  **Nota de crédito** (`CREDIT_NOTE`), `isAdvance`. La respuesta de la NC publica `advance` con el
  saldo a favor en la divisa.
- **Reembolso del abono en divisa:** **Devolver abono** (con caja abierta) registra el reembolso en
  la **divisa** — movimiento/`isRefund` en la divisa, que **baja el esperado de la divisa** —; no se
  convierte a Bs. En el desglose por moneda (`paymentBreakdown`) el reembolso aparece con
  `isRefund` y signo negativo, y la factura anulada conserva el cobro original y su reembolso
  (neto 0 en caja).
- **Un solo movimiento por NC:** la NC **no** crea un segundo asiento: usa el motor de NC de Ventas
  (§2 de [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md)) y su abono/reembolso enlaza
  el asiento del abono, como en local.
- **El saldo a favor en divisa** se puede aplicar en una venta **en la misma divisa** o devolver en
  la divisa; no se aplica como abono en Bs.

**Ejemplo de NC parcial en divisa.** Factura en USD de **18,39** (1 × `CAFE` 28,00 Bs + 1 × `TAZA`
100,00 Bs a 6,96; §21.3), cobrada en efectivo USD 18,39 (esperado USD **+18,39**). Se emite una
**NC parcial** por la línea `CAFE`: **4,02 USD** (neto 3,50 + IVA 0,52; base 27,98 Bs). La factura
pasa a saldo 0 y la NC genera un **abono en USD 4,02**:

- Si el abono se **reembolsa en efectivo** en la divisa: fila de reembolso en **USD 4,02** →
  esperado USD `18,39 − 4,02 =` **14,37**; el esperado local no cambia.
- Si el abono **no se reembolsa**, queda como **saldo a favor en USD** del cliente (aplicable a una
  próxima venta en USD o devuelto en USD); el esperado USD sigue en **18,39**.
- Si la factura hubiera estado **a crédito** (impaga), la NC reduce la **CxC en USD** en 4,02 y no
  genera abono.

**Qué no cambia:** no se reembolsa en Bs una factura en divisa (antes 2.7 lo hacía porque la factura
era en Bs); no se recalcula la tasa ni se cambia la moneda de la factura; no hay cuentas,
`EntryType` ni mapeos nuevos; el asiento de reversión/NC se arma en **Bs (base)**.

---

## 26. Caja por moneda, arqueo y cierre con facturas en divisa

La caja por moneda es la de 2.7; la factura en divisa **solo cambia qué moneda tiene el cobro**:

- **`PosPayment`:** `currency = divisa`, `amount` en la divisa, `exchangeRate = tasa` y
  `baseAmount = round2(amount × tasa)` en Bs. El **crédito** no genera `PosPayment` (ni
  `IncomingPayment`) hasta que se cobre.
- **`PosSessionCurrency`:** el saldo por moneda de la sesión. El efectivo en divisa **entra al
  cajón en la divisa**: `esperado divisa = apertura divisa + recibido en divisa − vuelto en divisa
  − reembolsos en divisa + movimientos en divisa` (la fórmula única de
  `pos-session-arqueo.util.ts`); el **vuelto es en la divisa** (no hay vuelto en Bs en una factura
  en divisa).
- **`expectedBalance` local (Bs):** **no** lo altera el efectivo en divisa (regla 2.7: la caja
  local solo suma movimientos locales). Un pago en efectivo de una factura USD **no** cambia el
  esperado local.
- **`PosSession.totalSales`:** suma el **equivalente base** de la factura en divisa
  (`totalInBaseCurrency`, p. ej. **27,98**), no el total en divisa (**4,02**). Las facturas en
  moneda local siguen sumando su `total`.
- **Arqueo, cierre, Corte X/Z y reporte:** usan el **mismo motor** (`pos-session-arqueo.util.ts`);
  `currencyBalances`, `paymentBreakdown` y `byCurrency` incluyen la divisa; el cierre con
  `foreignClosingBalances` de la divisa funciona como en 2.7 (contado en USD, diferencia en USD,
  equivalente en Bs a la tasa de valorización). La **valorización** del efectivo en divisa al
  arqueo sigue siendo **informativa** (a la tasa del día) y **no** se contabiliza.
- **Factura a crédito en divisa:** si el POS se cierra con una factura USD a crédito, el saldo USD
  queda como **CxC en moneda extranjera**, **no** como efectivo en caja: el esperado en USD no
  sube por el crédito, `totalSales` sí suma su base y la CxC se revalúa por Tesorería (§24).
- **Anulación/reembolso en divisa:** bajan el esperado de la divisa (efectivo) o dejan la fila
  `isRefund` en su método; no tocan el esperado local; si la factura se anula y ya no queda
  actividad en la divisa, el saldo esperado de la divisa vuelve al de apertura (o a cero si no
  había fondo).
- **Revaluación de caja:** no hay; la diferencia por variación de tasa entre la tasa del cobro y la
  del cierre se ve en la **valorización** del arqueo (informativa) y no genera asiento. La
  **revaluación contable** es la de la CxC (§24), no la de la caja.

### 26.1 Ejemplo — turno con una venta USD en efectivo y una venta USD a crédito

Apertura: **Bs 200,00** y **USD 0,00**. Tasa del día **6,96**. Movimientos:

1. **Venta USD 4,02** (1 × `CAFE` de 28,00 Bs) cobrada en **efectivo USD 5,00** con **vuelto
   0,98 USD**. Efecto en caja: `+5,00 − 0,98 =` **+4,02 USD**. `totalSales` suma la base
   **27,98 Bs**. Esperado local: **200,00** (sin cambio); esperado USD: **+4,02**.
2. **Venta USD 4,02** a **crédito** (cliente identificado, cupo en base 27,98 ≤ disponible): no hay
   `PosPayment`; esperado USD **sigue 4,02**; `totalSales` suma **27,98 Bs** más (acumulado
   **55,96**); la CxC ME queda en **4,02 USD** (`balanceDue` de la factura).

**Comprobación al cierre (sin movimientos de caja en divisa):**

| Concepto | Local (Bs) | USD |
|---|---|---|
| Apertura | 200,00 | 0,00 |
| Recibido en efectivo de la venta 1 | — | 5,00 |
| Vuelto de la venta 1 | — | −0,98 |
| Reembolsos | — | 0,00 |
| **Esperado** | **200,00** | **4,02** |
| Contado | 200,00 | 4,02 |
| **Diferencia** | **0,00** | **0,00** |

- `totalSales` de la sesión = **55,96 Bs** (27,98 + 27,98 de las dos facturas USD).
- Valorización informativa del esperado USD a la tasa del día: `4,02 × 6,96 =` **27,98 Bs**.
- La factura a crédito no puso billetes en el cajón: sus 4,02 USD son **CxC ME** y se cobran por
  Tesorería; si al cierre la tasa cambió, se revalúa la CxC (§24), no la caja.
- En el **Reporte de caja**, `byCurrency` muestra la fila `USD` con `opening`, `cashReceived`
  (5,00), `change` (0,98), `refunds` (0,00), `expected` (4,02), `rate` (6,96) y `expectedBase`
  (27,98), además de la fila local `BOB`. El desglose por método incluye la venta en efectivo y la
  a crédito no suma al cajón.

---

## 27. Ticket, PDF, post-venta y reportes en divisa

**Sin factura en divisa, la salida es idéntica a la de 2.7/2.9.** Cuando la factura está en divisa
(p. ej. USD), el ticket ESC/POS, el PDF de la factura, el post-venta, la NC y el Corte X/Z muestran
la **divisa** y la **tasa**:

- **Ticket ESC/POS de la factura:** imprime **`Moneda: USD`** (la moneda de la factura), el
  **`Subtotal`/`IVA`/`TOTAL`** en la divisa (p. ej. `TOTAL: 4.02`) y la fila **`Total en BOB:`**
  con el equivalente base (`27.98`). En **`Pagos`** muestra el **importe aplicado** por medio
  (p. ej. `Efectivo: 4.02`, `Tarjeta: 4.02`) y **`Vuelto: 0.98 USD`** si hay vuelto (con recibido
  USD 5,00); a diferencia de 2.7, el pago de la factura en divisa **no** se imprime como
  `Efectivo USD 20.00 × 6.960000 = 139.20`. Los importes siguen con **2 decimales y punto**.
- **PDF de la factura:** muestra la moneda de la factura con la fila **`Tipo de cambio`**
  (`1 USD = 6.9600 BOB`), **`Total en BOB:`** (`27.98`) y el bloque **`Pagos`** con
  `importe USD × tasa = equivalente` y la fila `Vuelto`. Sin divisa, el PDF es el de siempre.
- **Post-venta (`GET /pos/invoices/:id/post-sale`) y `payments[]`:** los importes viajan en la
  **divisa** de la factura (`currency = divisa`); la respuesta incluye `exchangeRate`,
  `totalInBaseCurrency` y `balanceDue` en la divisa, y `payments[]` con `currency = divisa`,
  `amount`, `exchangeRate`, `baseAmount`, `cashReceived`, `changeCurrency = divisa`,
  `changeAmount` y `reference`. El **éxito** y el **post-venta** del POS muestran los importes en
  la divisa, y el post-venta agrega **`Tasa de cambio`** (`6,960000`) y **`Total en Bs`**
  (`Bs 27,98`) junto al `Total` en USD; los reembolsos se marcan `Reembolso · <método>` en la
  divisa.
- **Pantalla de éxito:** muestra el importe grande en la divisa (`USD 4,02`) y debajo
  `Tasa 6,960000 · Referencia en Bs 27.98`; con crédito, `A crédito: USD 4,02 · Saldo pendiente:
  USD 4,02`; en pagos, `Efectivo USD 5,00 × 6,960000 = Bs 34,80` (efectivo: **recibido × tasa**,
  como el ticket) y `Vuelto USD 0,98`. En el **checkout** el resumen usa `Subtotal`, `IVA`,
  `Total (USD)`, `Tasa de cambio` y `Referencia en Bs`, y el vuelto se muestra `Vuelto: USD 0.98`.
- **Corte X / Cierre Z y Reporte de caja:** `byCurrency`/`currencyBalances` incluyen la divisa y
  su equivalente en Bs a la tasa de valorización; `totalSales` y los totales en Bs suman el
  **equivalente base** de las facturas en divisa (`totalInBaseCurrency`). El bloque **«Saldos por
  moneda»** y las **Tasas aplicadas** aparecen igual que en 2.7 cuando hay divisas.
- **NC / anulación:** la NC se emite en la divisa y su PDF muestra la divisa; la anulación y su
  reembolso se muestran en la divisa (nunca convertidos a Bs).
- **Comprobante de entrega (delivery):** no cambia; el delivery sigue en **moneda local** (2.7-b no
  factura delivery en divisa).

> **Regla de formato:** los **mensajes del backend** usan 2 decimales con punto (`Bs 27.98`,
  `USD 4.02`); la **pantalla** usa coma decimal (`Bs 27,98`, `USD 4,02`); el **ticket/PDF** usa 2
> decimales y punto.

---

## 28. Límites declarados (2.7-b)

- **Solo Modo Venta en línea y artículos simples.** La factura en divisa se emite desde la venta
  normal del POS (en línea). No admite **kit**, **lote/serie**, **UDF**, **`orderItemId`**, ni
  **factura de reserva**, **delivery**, **pedido** ni **cotización**.
- **Sin lealtad, propina ni delivery.** Una factura en divisa no admite **cupones, puntos ni
  regalos**, ni **propina del cajero**, ni **delivery**. Cualquiera de esos campos presentes en el
  payload → **400**.
- **Sin precio manual ni descuento manual.** No se admite `priceOverride` ni descuento manual de
  línea; los **descuentos automáticos** del motor (lista, grupo, oferta) sí aplican y se reflejan
  en el precio convertido.
- **Sin listas de precios en divisa.** El precio se toma del **precio local** del motor y se
  convierte con la tasa congelada; no hay precios, promociones ni acuerdos expresados en divisa.
- **Redondeo por unidad.** El precio unitario se redondea a 2 decimales en la divisa y la línea se
  recalcula con ese precio; el total en divisa puede diferir **céntimos** del total en Bs. La base
  se calcula con `buildDocumentHeaderData` sobre los totales de la factura y puede diferir en un
  centavo de la suma de bases por línea (§21).
- **Una sola moneda por factura.** Todos los pagos, la CxC, la NC y el reembolso son en la
  **divisa de la factura**; no se admiten pagos en Bs ni en otra divisa, ni vuelto en Bs, ni
  reembolso en Bs. No hay `advance` en el pago de una factura en divisa.
- **Crédito en divisa opcional.** Solo con `foreignInvoiceCredit = true`, **cliente identificado**,
  **un solo pago a crédito**; el **cupo** se evalúa sobre el **equivalente en Bs**
  (`totalInBaseCurrency`); el cupo/política/excepción son los mismos del crédito local.
- **Revaluación manual por Tesorería.** No hay revaluación automática ni de la **caja**; la CxC en
  moneda extranjera se revalúa con el módulo existente **Revaluación por Diferencia de Cambio**
  (`fiscal-years:edit`). La valorización del efectivo en divisa al arqueo sigue siendo informativa
  y no se contabiliza.
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos.** El asiento de la factura, del
  cobro, de la NC y de la anulación se arma en **Bs (base)**; la revaluación usa el asiento manual
  existente.
- **Contingencia offline (2.9):** no factura en divisa; la contingencia sigue siendo **solo en
  moneda local** (guía de contingencia offline y cap. 13 §5.17). Un POS que factura en divisa
  necesita estar **en línea**.
- **Configuración:** por defecto apagada (`foreignInvoicing = false`); sin fila o apagada, el POS
  queda igual que en 2.9. `foreignInvoiceCurrencies` es un **subconjunto** de las monedas
  habilitadas no locales (vacío = todas las habilitadas no locales); no incluye la local, no tiene
  duplicados y usa códigos de 3 letras en mayúsculas.
- **Tasa:** misma política `TODAY`/`LATEST` de 2.7, una tasa por par y día; sin tasa vigente la
  divisa no se puede facturar; la tasa se congela en la factura y en sus pagos.
- **Salidas sin divisa idénticas:** sin factura en divisa, el ticket, el PDF, el post-venta y el
  reporte salen igual que en 2.9; los campos nuevos de la API son aditivos.

---

## 29. Errores, validaciones y literales de 2.7-b

Los literales del **backend** usan **2 decimales con punto** cuando incluyen un importe; los
importes **en pantalla** usan coma decimal. El POS muestra el mensaje del backend tal cual.

### 29.1 Configuración (`PATCH /pos/currency/config`)

| Situación | Mensaje (400) |
|---|---|
| `foreignInvoicing = true` sin el programa habilitado o sin ninguna divisa habilitada/facturable | `Para facturar en moneda extranjera se necesita al menos una divisa habilitada.` |
| `foreignInvoiceCurrencies` no es una lista de códigos de moneda | `foreignInvoiceCurrencies debe ser una lista de códigos de moneda.` |
| `foreignInvoiceCurrencies` con la moneda local | `La moneda local no se puede elegir como moneda de facturación en moneda extranjera.` |
| `foreignInvoiceCurrencies` con una moneda inexistente o inactiva | `La moneda <CODE> no existe o no está activa.` (literal existente de 2.7) |
| `foreignInvoiceCurrencies` con una unidad de índice (`UFV`) | `La moneda <CODE> es una unidad de índice y no se puede usar para cobrar en el POS.` (literal existente) |
| `currencyCodes` deja fuera una divisa configurada para facturación | `La moneda <CODE> está configurada para facturación pero no está habilitada en el POS.` (p. ej. `La moneda USD está configurada para facturación pero no está habilitada en el POS.`) |
| `foreignInvoiceCurrencies` con una divisa que no queda habilitada para cobrar (`enabled = false`, o `currencyCodes` no la incluye) | `La moneda <CODE> no está habilitada en el POS.` (p. ej. `La moneda USD no está habilitada en el POS.`) |
| `foreignInvoiceCredit = true` sin `foreignInvoicing` efectivo | `El crédito en moneda extranjera requiere habilitar la facturación en moneda extranjera.` |
| Un booleano nuevo que no es booleano | `El campo <campo> debe ser booleano.` |

> **Orden del `PATCH`:** tipos booleanos → forma de `foreignInvoiceCurrencies` → moneda local →
> moneda inexistente/inactiva → unidad de índice → `currencyCodes` deja fuera una configurada →
> divisa que no queda habilitada → `foreignInvoiceCredit` sin `foreignInvoicing` → `foreignInvoicing`
> sin divisa facturable.

### 29.2 Factura en divisa (restricciones y tasa)

| Situación | Mensaje (400) |
|---|---|
| Facturación apagada (`foreignInvoicing = false` o `enabled = false`) y `POST /pos` con `invoiceCurrency` de divisa | `La facturación en moneda extranjera no está habilitada.` |
| Divisa inexistente o inactiva / unidad de índice | `La moneda <CODE> no existe o no está activa.` / `La moneda <CODE> es una unidad de índice y no se puede usar para cobrar en el POS.` |
| Divisa no facturable (no habilitada o fuera de `foreignInvoiceCurrencies`) | `La moneda <CODE> no está habilitada para facturar en el POS.` (p. ej. `La moneda EUR no está habilitada para facturar en el POS.`) |
| Factura en divisa con **lealtad, propina o delivery** | `La factura en moneda extranjera no admite lealtad, propina ni delivery.` |
| Factura en divisa con **precio manual o descuento manual** | `La factura en moneda extranjera no admite precio manual ni descuentos manuales.` |
| Factura en divisa con **factura de reserva** | `La factura en moneda extranjera no admite factura de reserva.` |
| Factura en divisa con **pedido de venta** (`orderId`/`orderItemId`) | `La factura en moneda extranjera no admite pedidos de venta.` |
| Factura en divisa con **kit** | `La factura en moneda extranjera no admite kits.` |
| Factura en divisa con **lote o número de serie** | `La factura en moneda extranjera no admite lote ni número de serie.` |
| Factura en divisa con **campos personalizados (UDF)** | `La factura en moneda extranjera no admite campos personalizados.` |
| Sin tasa vigente para la divisa | El literal de tasa de 2.7 (§17.1/§8): `No existe el tipo de cambio del día entre BOB y USD. …` / `No hay tipo de cambio registrado entre BOB y USD. …` |
| `invoiceCurrency` igual a la moneda local (o vacío) | **No es error:** se sigue el flujo local intacto |

> **Orden de las validaciones:** el backend valida primero que la facturación esté habilitada y la
> divisa sea facturable; luego las restricciones v1 (lealtad/propina/delivery, precio/descuento
> manual, reserva, pedido, kit, lote/serie, campos personalizados); después la tasa vigente y, al
> final, los pagos y el cuadre. El POS **oculta/bloquea** antes de enviar lo que no se admite y
> muestra el literal del backend si algo llega igual.

### 29.3 Pagos, crédito y anulación/NC en divisa

| Situación | Mensaje (400) |
|---|---|
| Pago sin moneda o en una moneda distinta de la factura | `Los pagos de una factura en moneda extranjera deben ser en su moneda.` |
| Método de pago no admitido en factura en divisa | `El método de pago de la factura en moneda extranjera no es válido.` |
| Importe de pago negativo, no numérico o con más de 2 decimales | `El importe del pago debe ser un número mayor o igual a 0 con máximo 2 decimales.` |
| Pago `advance` (abono del cliente) | `La factura en moneda extranjera no admite pagos con abono del cliente.` |
| Pago a crédito con `foreignInvoiceCredit = false` | `El crédito en moneda extranjera no está habilitado.` |
| Más de un pago a crédito | `Solo se permite un pago a crédito por venta.` |
| Crédito sin cliente identificado / consumidor final | `El crédito (fiado) requiere un cliente identificado; no está disponible para el consumidor final.` |
| Crédito con importe cero | `El importe a crédito debe ser mayor a cero.` (validación de pantalla y del backend) |
| Pago en efectivo en divisa con `allowForeignCash = false` | `El pago en efectivo en USD no está permitido por la configuración del POS.` |
| Pago en efectivo en divisa que supera `maxForeignCashBase` | `El pago en efectivo en USD supera el tope permitido (Bs 100.00).` |
| Pagos mixtos en la misma divisa | **No es error:** se permiten siempre; `allowMixedPayments` de 2.7 no aplica a la factura en divisa |
| QR sin referencia | `El pago QR requiere una referencia para conciliar.` |
| QR deshabilitado en el POS (`qrEnabled = false`) | `El pago QR está deshabilitado en la configuración del POS.` |
| `cashReceived` menor que lo aplicado | `El efectivo recibido (5.00) no puede ser menor que el importe aplicado (4.02).` (2 decimales y punto; importes del caso) |
| Pagos que exceden el total en la divisa | `El pago (USD 5.00) excede el total de la venta (USD 4.02). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.` |
| Pagos que no alcanzan el total en la divisa | `El pago (USD 3.00) es insuficiente para el total de la venta (USD 4.02).` |
| Σ pagos y crédito distinta del total en la divisa | `La suma de pagos y crédito (USD 4.02) no coincide con el total de la venta (USD 4.02).` |
| Crédito que excede el cupo o política bloqueada | El literal de cupo/crédito del POS local; se autoriza con supervisor + `credit:override` y motivo |
| Anulación/NC sin supervisor o sin permiso | `El usuario no tiene permisos de supervisor de caja` / `Credenciales del supervisor inválidas` / `El supervisor no tiene permiso para cancelar facturas` / `El supervisor no tiene permiso para generar notas de crédito` |
| Revaluación sin tasa para la fecha | `No existe tipo de cambio registrado de USD a BOB para la fecha <día>. Registre la tasa en Configuración > Tipos de Cambio o elija una fecha con tasa vigente.` (código `EXCHANGE_RATE_REQUIRED`) |

**Validaciones de pantalla del checkout en divisa** (el backend revalida; el FE muestra su literal):
`La factura en moneda extranjera no admite lealtad, propina ni delivery.`,
`La factura en moneda extranjera no admite precio manual ni descuentos manuales.`,
`La factura en moneda extranjera no admite factura de reserva.`,
`La factura en moneda extranjera no admite pedidos de venta.`,
`La factura en moneda extranjera no admite lote ni número de serie.`,
`La factura en moneda extranjera no admite campos personalizados.`,
`La factura en moneda extranjera no admite pagos con abono del cliente.`,
`El importe a crédito debe ser mayor a cero.`,
`Faltan USD 0,98 por cobrar o asignar a crédito.`,
`El pago (USD 5.00) excede el total de la venta (USD 4.02). Registre el vuelto en cashReceived y ajuste el monto imputado a la venta.`,
`El pago (USD 3.00) es insuficiente para el total de la venta (USD 4.02).`,
`La suma de pagos y crédito (USD 4.02) no coincide con el total de la venta (USD 4.02).`
y `El pago QR requiere una referencia para conciliar.`.

---

## 30. Para seguir (2.7-b)

- **Cobro en divisa (2.7):** [§1–§18 de esta guía](#1-qué-es-y-qué-no-es) y
  [cap. 13 §5.16](../user-manual/13-pos.md#516-cobro-en-moneda-extranjera-y-caja-por-moneda-incremento-27-de-fase-2).
- **Facturación en moneda extranjera en el manual:**
  [cap. 13 §5.18](../user-manual/13-pos.md) (operación completa) y
  [guía rápida del cajero §4.15](guia-cajero-pos.md) (operación del cajero).
- **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §24 (asiento de la
  factura en divisa, cobro, CxC ME, revaluación y NC/anulación).
- **Caja, CxC y revaluación:** [cap. 10 §5.11](../user-manual/10-tesoreria.md) y [cap. 10
  §3.3](../user-manual/10-tesoreria.md#33-diferencias-de-cambio).
- **Ventas:** [cap. 06 §7.4](../user-manual/06-ventas.md#74-moneda-tasa-y-lista-de-precios).
- **Contingencia offline:** [guía de contingencia offline](guia-offline-pos.md) (no factura en
  divisa).
- **Flujos de documentos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → factura en
  moneda extranjera»).
- **Roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md).

---

*Última actualización: 2026-12-19 — Incrementos 2.7 «Cobro multi-moneda y caja por moneda» y
2.7-b «Facturación en moneda extranjera» de la Fase 2 del POS.*
