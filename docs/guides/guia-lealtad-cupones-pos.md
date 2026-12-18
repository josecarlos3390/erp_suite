# Guía de lealtad, cupones y regalos del POS

> **Para quién es esta guía:** para el **administrador** que deja parametrizado el programa de
> lealtad del POS y para el **cajero/supervisor** que quiere entender cómo se acumulan los puntos,
> se canjean, se aplican los cupones y se agregan los regalos. Cubre el **Incremento 2.5 «Lealtad,
> cupones y regalos»** de la fase 2 del POS genérico estándar.
>
> **Manual completo:** [capítulo 13 · POS](../user-manual/13-pos.md), sección
> [§5.14 — Lealtad, cupones y regalos](../user-manual/13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2).
> **Operación del cajero:** [guía rápida del cajero](guia-cajero-pos.md) §4.11.
> **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §20.
> **Flujos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

## 1. Qué es y qué no es

El **programa de lealtad** del POS es **parametrizable por empresa (tenant)** y agrupa tres
módulos que se activan por separado:

| Módulo | Qué hace | Interruptor |
|---|---|---|
| **Puntos** | El cliente **acumula puntos** al comprar y los **canjea** como descuento en una venta futura | `pointsEnabled` |
| **Cupones** | El cliente presenta un **código** que aplica un **descuento** (monto o porcentaje) o agrega un **regalo** | `couponsEnabled` |
| **Regalos** | Se agregan **líneas de regalo a precio 0** (por un cupón de tipo regalo o manualmente con autorización) | `giftsEnabled` |

| Hace | No hace |
|---|---|
| Se activa y parametriza **por empresa** en **Lealtad y promociones** (`/pos-loyalty`); **sin fila de configuración el programa está DESHABILITADO** (`enabled = false`) | No hay programa activo por defecto, ni puntos, ni cupones, ni regalos en una empresa que no lo configure |
| Acumula **puntos enteros** por importe y guarda cada movimiento (`PosLoyaltyMovement`); el saldo es la **suma de movimientos** | No usa una columna de saldo denormalizada; no permite **ajustes manuales de puntos** |
| Canjea puntos como **descuento comercial** (baja el ingreso y el IVA de la venta) | No genera un **cobro**, un movimiento de caja ni una cuenta contable nueva; el canje **no es plata** que entre o salga del cajón |
| Aplica **un cupón por venta** (monto, porcentaje o regalo) y **regalos manuales** (con supervisor si la configuración lo exige) | No hay cupones por producto/categoría ni varios cupones en la misma venta; no hay puntos por producto ni campañas |
| Mueve **stock y kardex** de las líneas de regalo (a costo promedio) y su costo va a **COGS/gasto** | No cambia el precio de las líneas normales ni el total por el regalo; **el regalo no altera el descuento** |
| **Anulación** y **NC** revierten la lealtad (la NC parcial de forma proporcional) | No hay lealtad en **ventas menores**, **facturas de reserva**, **pedidos/cotizaciones** ni **venta en espera** |

> **Límite de alcance:** el programa es **local** (no hay pasarela externa ni app de fidelidad), no
> hay ajuste manual de puntos, no hay historial de movimientos por cliente en la UI (sí el saldo y
> el reporte agregado) y no hay lealtad en ventas menores, facturas de reserva, pedidos,
> cotizaciones ni venta en espera. El detalle de límites está en §15.

---

## 2. Quién puede qué

**No hay permisos ni roles nuevos.** La lealtad reutiliza los permisos del POS:

| Acción | Permiso | Dónde |
|---|---|---|
| Ver la configuración, consultar cupones y el reporte, ver el saldo de puntos de un cliente | **`pos:view`** | `GET /pos/loyalty/config`, `GET /pos/loyalty/coupons`, `GET /pos/loyalty/report`, `GET /pos/loyalty/partners/:partnerId/balance` |
| Guardar la configuración y crear/editar/eliminar cupones | **`pos:edit`** | `PATCH /pos/loyalty/config`, `POST`/`PATCH`/`DELETE /pos/loyalty/coupons` |
| Calcular la vista previa (sin escribir) y aplicar cupón, puntos y regalos en la venta | **`pos:create`** | `POST /pos/loyalty/preview` y `POST /pos` |
| Autorizar un **regalo manual** cuando `manualGiftRequiresSupervisor = true` | **`pos:supervisor`** (el supervisor autorizador o el propio cajero si lo tiene; admin `*:*` pasa) | Credenciales de supervisor en la venta (`supervisor`); sin él, **403** |
| Ver la auditoría | **`audit-logs`** | **Administración → Acceso → Logs de auditoría** |

- **Cupón y puntos no exigen `pos:supervisor`**: son descuentos comerciales y **no cuentan** contra
  el tope del descuento manual del cajero (`posLineDiscountMaxPct`).
- La **configuración** y el **alta de cupones** son tarea de administración (`pos:edit`). El rol
  `CAJERO` trae `pos:edit` para operar la caja; la separación de tareas es de **proceso/pantalla**,
  no de un permiso nuevo: no asigne la administración de lealtad al cajero.
- **Auditoría:** `POS_LOYALTY_CONFIG` (`UPDATE` al guardar la configuración), `POS_COUPON`
  (`CREATE`/`UPDATE`/`DELETE` en cupones), `POS_LOYALTY_MANUAL_GIFT` (`CREATE` en cada venta con
  regalos manuales, con la lista de regalos, el motivo, el autorizador y si requería supervisor) y
  `POS_LOYALTY_REVERSAL` (`CREATE` en cada reversión por anulación o NC). Se consultan en
  **Administración → Acceso → Logs de auditoría**.

---

## 3. Activar el programa y los módulos (paso a paso)

**Ruta:** `Ventas → Punto de venta → Lealtad y promociones` (URL `/pos-loyalty`). La pantalla tiene
tres pestañas: **Configuración**, **Cupones** y **Resumen**. Entra con `pos:view`; sin `pos:edit`
queda en **modo solo lectura** y muestra el aviso **«Modo solo lectura: no tienes permiso para
editar la configuración ni los cupones.»**.

> **Sin fila de configuración el programa está apagado.** La primera vez que se abre la pantalla se
> muestran los **valores por defecto** con el switch maestro **«Programa de lealtad»** apagado. Nada
> de lealtad aparece en el POS hasta que se activa el programa y se guarda. Con el programa
> apagado, la pantalla muestra el aviso **«El programa de lealtad está apagado: las ventas del POS
> siguen funcionando igual y no se aplican puntos, cupones ni regalos.»**.

1. Abra **Lealtad y promociones** (`pos:view` para ver; `pos:edit` para editar).
2. En la pestaña **Configuración**, sección **Programa de lealtad**, active el switch maestro
   **«Programa de lealtad»** (`enabled`).
   - Si el programa queda **apagado**, el POS se ve **igual que antes**: no muestra puntos, cupón ni
     regalos, y la venta no se ve afectada. No es un error: es el comportamiento esperado.
3. Active los módulos que usará: **Puntos** (`pointsEnabled`), **Cupones** (`couponsEnabled`) y
   **Regalos** (`giftsEnabled`). Vienen activados por defecto, pero **solo tienen efecto con el
   programa maestro encendido** y con el módulo encendido correspondiente.
4. Complete las secciones **Acumulación**, **Canje** y **Cupones y regalos** (§4, §5 y §7).
5. Pulse **Guardar** (`PATCH /pos/loyalty/config`, `pos:edit`). Verá **«Configuración de lealtad
   guardada»**; la respuesta es la configuración efectiva y queda en `AuditLog` como
   **`POS_LOYALTY_CONFIG`** (`UPDATE`).
6. Recargue el POS: el POS lee `GET /pos/loyalty/config` al abrir y aplica la configuración
   vigente; el **backend es la fuente de verdad** y revalida todo en cada venta y cada vista previa.

**Etiquetas de la pantalla Configuración** (campo → texto visible):

| Sección | Campo (API) | Etiqueta en pantalla |
|---|---|---|
| **Programa de lealtad** | `enabled` | **Programa de lealtad** (switch maestro) |
| | `pointsEnabled`, `couponsEnabled`, `giftsEnabled` | **Puntos**, **Cupones**, **Regalos** |
| **Acumulación** | `accrualBasis` | **Base de acumulación** (opciones **Total de la venta (sin propina)** / **Base imponible (subtotal sin impuestos)**) |
| | `pointsPerCurrencyUnit` | **Puntos por Bs** |
| | `minPurchaseForPoints` | **Compra mínima para acumular (Bs)** |
| | `accrualRounding` | **Redondeo de puntos** (opciones **Hacia abajo (piso)** / **Al entero más cercano**) |
| | `pointsExpiryMonths` | **Vigencia de los puntos (meses)** |
| | `accrueOnCredit` | **Acumular en ventas a crédito** |
| **Canje** | `pointValue` | **Valor del punto (Bs por punto)** |
| | `minRedeemPoints` | **Puntos mínimos de canje** |
| | `redeemStepPoints` | **Paso de canje (puntos)** |
| | `maxRedeemPercent` | **Tope de canje (% de la venta)** |
| | `allowRedeemOnCredit` | **Canjear en ventas a crédito** |
| **Cupones y regalos** | `couponStackWithPoints` | **Acumular cupón con puntos** |
| | `allowManualGift` | **Permitir regalos manuales** |
| | `manualGiftRequiresSupervisor` | **Supervisor para regalos manuales** |
| | `maxGiftQtyPerLine` | **Cantidad máxima de regalo por línea** |

**Valores por defecto** (si no hay fila o si se deja un campo sin tocar; la configuración efectiva
los publica con `isDefault: true`):

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro** del programa |
| `pointsEnabled` | `true` | booleano | Módulo de **puntos** |
| `couponsEnabled` | `true` | booleano | Módulo de **cupones** |
| `giftsEnabled` | `true` | booleano | Módulo de **regalos** (manuales y de cupón) |
| `accrualBasis` | `TOTAL` | `TOTAL` \| `SUBTOTAL` | Base de acumulación (§4) |
| `pointsPerCurrencyUnit` | `1.0000` | número `0..1000` (4 decimales) | Puntos por cada Bs 1; **0 = no acumula** |
| `minPurchaseForPoints` | `0` | número `>= 0` | Compra mínima para acumular |
| `accrualRounding` | `FLOOR` | `FLOOR` \| `ROUND` | Redondeo de los puntos ganados |
| `pointsExpiryMonths` | `0` | entero `0..120` | Meses de vigencia de los puntos; **0 = no vencen** |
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

> **El `PATCH` es parcial:** puede enviar solo los campos que cambia; los demás conservan su valor
> (o su default si no había fila). La respuesta y la lectura devuelven la **configuración efectiva**
> con todos los campos, `isDefault` (`true` si no hay fila; programa deshabilitado), `updatedAt`
> (ISO o `null`) y `updatedById` (o `null`).

**Validaciones de la configuración** (400; el mismo literal se muestra en la pantalla y lo devuelve
el backend):

| Campo inválido | Mensaje |
|---|---|
| `pointsPerCurrencyUnit` fuera de `0..1000` | `El multiplicador de puntos (pointsPerCurrencyUnit) debe ser un número entre 0 y 1000.` |
| `pointValue <= 0` | `El valor del punto (pointValue) debe ser un número mayor a 0.` |
| `minPurchaseForPoints < 0` | `La compra mínima para acumular (minPurchaseForPoints) debe ser un número mayor o igual a 0.` |
| `minRedeemPoints` fuera de `1..1000000` o no entero | `Los puntos mínimos de canje (minRedeemPoints) deben ser un entero entre 1 y 1000000.` |
| `redeemStepPoints` fuera de `1..1000000` o no entero | `El paso de canje (redeemStepPoints) debe ser un entero entre 1 y 1000000.` |
| `maxRedeemPercent` fuera de `1..100` | `El tope de canje (maxRedeemPercent) debe ser un número entre 1 y 100.` |
| `pointsExpiryMonths` fuera de `0..120` o no entero | `La vigencia de puntos (pointsExpiryMonths) debe ser un entero entre 0 y 120.` |
| `maxGiftQtyPerLine` fuera de `1..100` o no entero | `La cantidad máxima de regalo por línea (maxGiftQtyPerLine) debe ser un entero entre 1 y 100.` |
| `accrualBasis` distinto de `TOTAL`/`SUBTOTAL` | `La base de acumulación debe ser "TOTAL" o "SUBTOTAL".` |
| `accrualRounding` distinto de `FLOOR`/`ROUND` | `El redondeo de puntos debe ser "FLOOR" o "ROUND".` |
| Un booleano con un valor que no es booleano (p. ej. `enabled`, `pointsEnabled`, `allowManualGift`) | `El campo <campo> debe ser booleano.` (p. ej. `El campo enabled debe ser booleano.`) |

---

## 4. Acumulación de puntos

### 4.1 Cómo se calcula

La **acumulación es automática al vender** (no se envía nada en el payload): si el programa y el
módulo de puntos están activos, el cliente está **identificado** y se cumplen las condiciones, el
backend calcula:

```
base    = TOTAL  → total de la factura (después de cupón y puntos, sin propina)
          SUBTOTAL → base imponible (neto, suma de lineSubtotal)
puntos  = redondeo(base × pointsPerCurrencyUnit)
          FLOOR → Math.floor ; ROUND → al entero más cercano (mitad hacia arriba)
```

Y solo si `base >= minPurchaseForPoints`, `pointsPerCurrencyUnit > 0` y (la venta **no** es a
crédito **o** `accrueOnCredit = true`). Si los puntos resultantes son **> 0**, se crea un movimiento
**`ACCRUAL`** (`+puntos`) y se guarda `SaleInvoice.posPointsEarned`; si son 0, no se crea movimiento.

- **Cliente identificado:** `partnerId` distinto del **cliente genérico** de la empresa. Al
  consumidor final (o sin cliente) **no se le acumula**, aunque el programa esté activo.
- **Sin acumulación** en **ventas menores** (`isMinorSale`) ni en **facturas de reserva** (`isReserve`).
- **La base es la venta ya descontada:** el `TOTAL` es el total de la factura con cupón y puntos ya
  aplicados; el `SUBTOTAL` es la base imponible resultante. Un descuento de cupón o un canje reduce
  lo que se acumula (ver ejemplos).
- **Crédito:** con `accrueOnCredit = true` (default), la venta a crédito (aunque sea parcial)
  acumula igual; con `accrueOnCredit = false`, no acumula. El **canje** en crédito es otra regla
  (`allowRedeemOnCredit`, §5).
- **La propina no cuenta:** la base de acumulación es el total de la factura **sin propina**.

### 4.2 Ejemplos numéricos

Suponga el indicador de IVA por defecto de UAT (`IVA 13% SIN`, **IVA incluido**, cálculo
`BOLIVIA_SIN`): un artículo de **Bs 100,00** tiene **IVA Bs 13,00** y **neto Bs 87,00**. La venta es
de **1 unidad** y el cliente está identificado.

**Configuración de los ejemplos:** `pointsPerCurrencyUnit = 1.0000`, `minPurchaseForPoints = 0`,
`accrualRounding = FLOOR`, `pointsExpiryMonths = 0`.

| Caso | Base `TOTAL` | Puntos `TOTAL` | Base `SUBTOTAL` | Puntos `SUBTOTAL` |
|---|---|---|---|---|
| Venta Bs 100,00 sin cupón ni canje | 100,00 | **100** | 87,00 | **87** |
| Igual, con cupón `BIENVENIDA10` (10 %) → total Bs 90,00 (IVA 11,70; neto 78,30) | 90,00 | **90** | 78,30 | **78** |
| Igual, con 500 puntos canjeados (Bs 5,00) → total Bs 95,00 (IVA 12,35; neto 82,65) | 95,00 | **95** | 82,65 | **82** |
| Igual, con cupón 10 % y 500 puntos → total Bs 85,00 (IVA 11,05; neto 73,95) | 85,00 | **85** | 73,95 | **73** |

**Redondeo:** con `pointsPerCurrencyUnit = 1.5000` y base `SUBTOTAL = 87,00`: `87,00 × 1,5 = 130,50`
→ **FLOOR = 130** puntos; **ROUND = 131** puntos. Con `pointsPerCurrencyUnit = 0.5000` y `TOTAL =
100,00` → `50,00` → **50** puntos.

**Compra mínima:** con `minPurchaseForPoints = 150`:
- venta de Bs 100,00 (`TOTAL`) → `100 < 150` → **0 puntos** (no se crea movimiento);
- venta de Bs 200,00 → **200 puntos** (con rate 1, `TOTAL`).

**Multiplicador 0:** con `pointsPerCurrencyUnit = 0` no se acumula nunca (equivale a apagar la
acumulación sin apagar el módulo de canje).

**Crédito:** venta de Bs 100,00 con **Bs 40,00 a crédito** (y Bs 60,00 cobrados):
- `accrueOnCredit = true` (default): `TOTAL` → **100 puntos**;
- `accrueOnCredit = false`: **0 puntos** (la venta a crédito no acumula).

**Sin cliente identificado:** consumidor final con Bs 100,00 → **0 puntos** (no se crea movimiento).

**IVA excluido y acumulación:** base **Bs 113,00** (neto 100,00 + IVA 13,00) con cupón 10 %
(Bs 11,30) → total **Bs 101,70** (neto 90,00; IVA 11,70); con `TOTAL` y rate 1 acumula **101**
puntos (`FLOOR`); con `SUBTOTAL` (neto 90,00) acumula **90** puntos.

**Vencimiento:** con `pointsExpiryMonths = 12` y una acumulación del **2026-12-18** (día del
tenant), `expiresAt = 2027-12-18`: ese día los puntos **aún se pueden usar**; al día siguiente
(**2027-12-19**) el backend materializa el `EXPIRY` y dejan de estar disponibles. Con hoy
**2026-01-31** y `N = 1`, `expiresAt = 2026-02-28` (2026 no es bisiesto; en un año bisiesto,
29/02).

### 4.3 Vencimiento de puntos

- `pointsExpiryMonths = 0` (default): los puntos **no vencen**; la acumulación no lleva fecha de
  vencimiento.
- `pointsExpiryMonths = N` (`1..120`): cada `ACCRUAL` guarda `expiresAt` = **día calendario** de
  vencimiento (`tenantToday + N meses`, con el día recortado al último del mes destino: 31/01 + 1
  mes = 28/02 o 29/02). El vencimiento es **perezoso**: no hay un proceso que borre
  puntos; al **leer el saldo**, **canjear** o **vender**, el backend materializa los movimientos
  **`EXPIRY`** de las acumulaciones vencidas que aún no se hayan procesado, en orden **FIFO**
  (primero los puntos más antiguos), con `sourceMovementId` = id de la acumulación y clave
  `EXP:<id>` (idempotente: una acumulación vencida se procesa una sola vez).
- **El día `expiresAt` es el último día de uso:** el punto vence cuando `expiresAt < hoy` (día
  calendario del tenant); al día siguiente de `expiresAt` ya se materializa el `EXPIRY`.
- La **vista previa** calcula el saldo en **virtual**: descuenta lo vencido sin escribir el
  `EXPIRY` (no escribe nada); la materialización ocurre al consultar el **saldo**, al **canjear** o
  al **vender**.
- Si el cliente tiene puntos vencidos, aparecen descontados del saldo la próxima vez que se
  consulte (**no** se muestran como disponibles).
- Las **restauraciones por reversión** (anulación/NC) **no vencen**.
- El saldo (`GET /pos/loyalty/partners/:partnerId/balance`) publica:
  `{partnerId, partnerCode, partnerName, isIdentified, pointsAvailable, pointsExpiringSoon, expiresNextAt}`.
  `pointsExpiringSoon` es la porción del saldo que vence en los **próximos 30 días** (hoy incluido) y
  `expiresNextAt` la fecha del **próximo vencimiento con saldo vivo** (`YYYY-MM-DD`; `null` si no
  hay). `pointsAvailable` puede ser **negativo** (tras una reversión de puntos ya gastados). Un
  cliente inexistente en la empresa responde **404** `Socio no encontrado`.

> **Movimientos y saldo.** El saldo **siempre** es la suma de movimientos:
> `ACCRUAL` (+), `REDEMPTION` (−), `REVERSAL` (reversa de acumulación − o restauración de canje +) y
> `EXPIRY` (−). No se edita un saldo a mano ni se crea un ajuste manual: no existe un endpoint de
> ajuste de puntos.

---

## 5. Canje de puntos

### 5.1 Cómo se calcula

El canje se pide en el checkout indicando `loyaltyPointsRedeemed` (entero > 0). El backend valida,
contra la **base de la venta** (la suma de `lineTotal` de las líneas normales **antes** de cupón y
puntos, ya con descuentos manuales/automáticos):

```
valor del canje  = puntos × pointValue
máximo por %     = base × maxRedeemPercent / 100
máx. puntos      = floorStep( min( floor(base × maxRedeemPercent / 100 / pointValue), pointsAvailable ) )
                   (floorStep = redondeado hacia abajo al múltiplo de redeemStepPoints)
```

Reglas:

- **Puntos enteros**; debe ser **> 0**, **múltiplo de `redeemStepPoints`** y **≥ `minRedeemPoints`**.
- **Saldo suficiente:** no se puede canjear más que `pointsAvailable` del cliente.
- **Tope `maxRedeemPercent`:** el descuento por puntos no puede superar ese **%** de la base (y el
  máximo de puntos se informa en el error cuando se supera).
- **Cliente identificado obligatorio** para canjear (`Para canjear puntos se requiere un cliente
  identificado.`).
- **Crédito:** con `allowRedeemOnCredit = false` (default) **no** se puede canjear si la venta tiene
  algún pago a **crédito (fiado)**; con `allowRedeemOnCredit = true`, sí.
- **Cupón + puntos:** permitido solo si `couponStackWithPoints = true` **y** el cupón tiene
  `combinableWithPoints = true`; si no, el canje se rechaza con
  `El cupón no es acumulable con el canje de puntos.`.
- **La suma de descuentos nunca deja el total en 0 o negativo:** el descuento total (cupón +
  puntos) no puede superar `base − 0,01`. Si se supera:
  `El descuento total de la venta supera el importe de la venta.` (y, si el cupón solo ya cubriría
  todo, `El cupón no puede cubrir el total de la venta.`).
- El canje **no cuenta** contra el tope del descuento manual del cajero y **no** exige
  `pos:supervisor`.

`POST /pos/loyalty/preview` devuelve, sin escribir nada, el resultado de aplicar cupón y puntos a
una base: `enabled, couponCode, couponName, couponType, couponDiscount, couponGiftQty,
couponGiftItemId, couponGiftItemName, pointsRedeemed, pointsDiscount, pointsAvailable, maxPoints,
minRedeemPoints, stepPoints, totalDiscount, totalAfter`. La venta revalida con las **mismas reglas
y literales**. Sin cupón ni puntos y con el programa apagado, la vista previa responde **200 con
`enabled: false`**, cupón/puntos/descuentos en 0 y **`totalAfter = base`** (los `minRedeemPoints` y
`stepPoints` son los de la configuración efectiva). Con el programa encendido y sin cupón ni
puntos, responde `enabled: true`, ceros y el `pointsAvailable`/`maxPoints` del cliente (en
virtual). Con `base` negativa →
`La base de la venta (base) debe ser un número mayor o igual a cero.`; con `partnerId` inválido →
`El socio (partnerId) debe ser un número entero mayor a cero.`; con `hasCredit` no booleano →
`El campo hasCredit debe ser booleano.`; un socio inexistente → **404** `Socio no encontrado`. El
`maxPoints` devuelto es el máximo canjeable para esta venta (tope `%` y saldo, redondeado al paso).

### 5.2 Ejemplos numéricos

**Configuración de los ejemplos:** `pointValue = 0.0100` (100 pts = Bs 1,00),
`minRedeemPoints = 100`, `redeemStepPoints = 100`, `maxRedeemPercent = 50`,
`allowRedeemOnCredit = false`, `couponStackWithPoints = true`.

Venta de **1 artículo de Bs 100,00** (IVA incluido: IVA 13,00; neto 87,00); base = **Bs 100,00**;
**saldo del cliente: 8000 puntos** (salvo la fila que indica otro saldo):

| Puntos pedidos | Descuento | Total | IVA (13 % SIN) | Neto | Observación |
|---|---|---|---|---|---|
| 100 (mínimo) | Bs 1,00 | Bs 99,00 | Bs 12,87 | Bs 86,13 | Válido: múltiplo de 100 |
| 500 | Bs 5,00 | Bs 95,00 | Bs 12,35 | Bs 82,65 | Válido |
| 5000 | Bs 50,00 | Bs 50,00 | Bs 6,50 | Bs 43,50 | **Tope**: 50 % de Bs 100,00 |
| 5100 | — | — | — | — | Rechazado: supera el máximo (`máx. 5000 puntos`) |
| 99 | — | — | — | — | Rechazado: `Debe canjear al menos 100 puntos.` |
| 150 | — | — | — | — | Rechazado: `Los puntos a canjear deben ser múltiplos de 100.` |
| 5000 con saldo 300 | — | — | — | — | Rechazado: `No hay puntos suficientes (disponibles: 300).` |

> **Tope por porcentaje y saldo:** el máximo efectivo es el **menor** entre el tope del `%` sobre la
> base, el paso/mínimo y el saldo del cliente. Con `maxRedeemPercent = 20`, la misma venta de
> Bs 100,00 admite hasta **2000 puntos** (Bs 20,00). Si el cliente tiene 300 puntos y pide 400,
> prevalece el saldo (`No hay puntos suficientes (disponibles: 300).`).
> El orden de validación del canje es: cliente identificado → crédito → entero positivo → mínimo →
> paso → saldo suficiente → máximo permitido. Por eso, con saldo 300, pedir 5000 da
> `No hay puntos suficientes (disponibles: 300).` (el saldo se revisa antes que el tope).
> Otro caso verificado: base **Bs 113,00**, tope 50 % y punto Bs 0,01 → `floor(113 × 50 / 100 /
> 0,01) = 5650`; redondeado al paso 100, el **máximo es 5600 puntos** (Bs 56,00).

**Cupón + puntos (acumulable):** con `BIENVENIDA10` (PERCENT 10 %, base Bs 100,00 → cupón Bs 10,00)
y **500 puntos** (Bs 5,00): total **Bs 85,00** (IVA 11,05; neto 73,95). Ambos descuentos se
distribuyen entre las líneas normales y el total baja; la venta acumula sobre **Bs 85,00**
(`TOTAL`) → **85 puntos** con rate 1.

**Cupón no acumulable:** si el cupón tiene `combinableWithPoints = false` (o el tenant tiene
`couponStackWithPoints = false`), pedir cupón **y** puntos responde
`El cupón no es acumulable con el canje de puntos.`; aplique uno de los dos.

**Crédito:** venta de Bs 100,00 con un pago a crédito y 500 puntos:
- `allowRedeemOnCredit = false` → rechazo `Los puntos no se pueden canjear en ventas a crédito.`;
- `allowRedeemOnCredit = true` → canje válido (Bs 95,00; el crédito se calcula sobre el total ya
  descontado).

**Sin cliente identificado:** pedir puntos con consumidor final →
`Para canjear puntos se requiere un cliente identificado.` (el control de canje queda deshabilitado
en el POS con el motivo visible).

**Base 0 (solo regalos):** no se puede aplicar lealtad; el backend responde
`La venta debe tener al menos un artículo con importe para aplicar lealtad.`

---

## 6. Cupones

### 6.1 Campos y tipos

Un cupón es un **código único por empresa** (se normaliza a **mayúsculas**; 3 a 30 caracteres:
letras, números, guion o guion bajo) con **un tipo**:

| Tipo (`type`) | Valor (`value`) | Efecto |
|---|---|---|
| **`AMOUNT`** | monto `> 0` (Bs) | Descuenta el monto (nunca más que la base: `min(value, base)`) |
| **`PERCENT`** | porcentaje `0,01..100` | Descuenta `round2(base × value / 100)` |
| **`GIFT`** | **sin valor** (`null`) | Agrega una **línea de regalo** del artículo y cantidad indicados (no descuenta dinero) |

**Todos los campos:**

| Campo | Obligatorio | Regla |
|---|---|---|
| `code` | Sí | 3..30, `[A-Z0-9_-]`; se recorta y se guarda en **MAYÚSCULAS**; **único por empresa** |
| `name` | Sí | 1..80 caracteres |
| `description` | No | Texto libre de apoyo (si no es texto → `La descripción del cupón debe ser texto.`) |
| `type` | Sí | `AMOUNT` \| `PERCENT` \| `GIFT` |
| `value` | Según tipo | `AMOUNT`: `> 0` (Bs; se guarda con 2 decimales, mínimo útil `0,01`); `PERCENT`: `0,01..100`; `GIFT`: **no lleva valor** |
| `giftItemId` | Solo `GIFT` | Artículo activo de la empresa; solo el cupón `GIFT` admite artículo/cantidad de regalo (`Solo el cupón de regalo admite artículo y cantidad de regalo.`) |
| `giftQty` | Solo `GIFT` | Entero `1..maxGiftQtyPerLine` (default 10) |
| `minPurchase` | No | Compra mínima; `>= 0`; default **0** |
| `maxUses` | No | Usos totales máximos; entero `1..100000`; `null` = ilimitado |
| `maxUsesPerPartner` | No | Usos máximos **por cliente**; entero `1..1000`; `null` = ilimitado |
| `validFrom` | No | Día calendario `YYYY-MM-DD`; desde ese día es válido |
| `validUntil` | No | Día calendario `YYYY-MM-DD`; **inclusivo**; `validUntil >= validFrom` |
| `combinableWithPoints` | No | Default `true`; si es `false`, no se combina con canje de puntos |
| `active` | No | Default `true`; un cupón inactivo no se puede usar |

**Reglas de uso:**

- **Un cupón por venta.** No se pueden aplicar dos cupones en la misma venta.
- **La compra mínima** (`minPurchase`) y el **porcentaje** se evalúan sobre la **base** de la venta
  (líneas normales con descuentos manuales/automáticos, antes de cupón y puntos).
- **Vigencia** en **días calendario** del tenant: `validFrom` y `validUntil` son inclusivos; fuera de
  rango → `El cupón no está vigente.`. El formato debe ser `YYYY-MM-DD` (si no:
  `La vigencia del cupón no es válida: use fechas con la forma AAAA-MM-DD.`).
- **Usos:** el contador **no es una columna**: se derivan los usos de las redenciones **`ACTIVE`**
  (`PosCouponRedemption`). La lista publica `usedCount` y `remainingUses` por cupón. Al anular la
  factura o con una **NC total**, la redención pasa a `REVERSED` y el cupón **vuelve a estar
  disponible**.
- **Por cliente:** si el cupón tiene `maxUsesPerPartner`, el cliente debe estar **identificado**; al
  consumidor final se rechaza con `Para usar este cupón se requiere un cliente identificado.`. El
  conteo es de redenciones `ACTIVE` del mismo `partnerId`.
- **Cupón + puntos:** solo si `couponStackWithPoints = true` **y** el cupón es
  `combinableWithPoints`; si no, `El cupón no es acumulable con el canje de puntos.`.
- **Cupón de regalo (`GIFT`):** agrega una línea con el artículo y cantidad configurados a precio 0,
  con motivo **`Regalo con cupón <CODE>`** (el código en mayúsculas) y `giftSource = COUPON`. El regalo **no** altera el
  descuento ni el total de las líneas normales; mueve stock/kardex y su costo va a COGS/gasto (§10).
  El artículo debe estar activo y disponible; si no, `El artículo de regalo del cupón no está
  disponible.`.
- **El cupón nunca cubre el total:** el descuento de cupón (solo o con puntos) no puede dejar el
  total en 0 o negativo; si lo intenta, `El cupón no puede cubrir el total de la venta.`.

### 6.2 Ejemplos

Con una venta de **Bs 100,00** (1 artículo, IVA 13 % SIN incluido; neto 87,00) y `minPurchase = 50`:

| Cupón | Configuración | Resultado en la venta |
|---|---|---|
| `BIENVENIDA10` | `PERCENT`, `value = 10`, `minPurchase = 50` | Descuento **Bs 10,00** → total **Bs 90,00**; IVA 11,70; neto 78,30; acumula 90 pts (`TOTAL`) |
| `DESC5` | `AMOUNT`, `value = 5,00`, `minPurchase = 0` | Descuento **Bs 5,00** → total **Bs 95,00**; IVA 12,35; neto 82,65 |
| `REGALO-TAZA` | `GIFT`, artículo `TAZA`, `giftQty = 1`, `minPurchase = 50` | Agrega 1 `TAZA` a precio 0 con motivo `Regalo con cupón REGALO-TAZA`; el total sigue **Bs 100,00** |
| Compra de **Bs 40,00** con `BIENVENIDA10` (`minPurchase = 50`) | — | Rechazo: `El cupón requiere una compra mínima de Bs 50.00.` |
| `BIENVENIDA10` con `validUntil = 2026-11-30` usado el 2026-12-01 | — | Rechazo: `El cupón no está vigente.` |
| `BIENVENIDA10` desactivado (`active = false`) | — | Rechazo: `El cupón no existe o no está activo.` |
| `DESC5` con `maxUses = 2` y ya usado 2 veces | — | Rechazo: `El cupón ya alcanzó su límite de usos.` |
| `DESC5` con `maxUsesPerPartner = 1` y el mismo cliente ya lo usó | — | Rechazo: `Ya usaste este cupón el máximo de veces permitido.` |
| `DESC5` con `maxUsesPerPartner = 1` y consumidor final | — | Rechazo: `Para usar este cupón se requiere un cliente identificado.` |
| `DESC5` (`AMOUNT 5,00`) + 500 puntos | `combinableWithPoints = true` y `couponStackWithPoints = true` | Cupón Bs 5,00 + puntos Bs 5,00 → total **Bs 90,00** (IVA 11,70; neto 78,30) |
| `DESC5` + 500 puntos | `combinableWithPoints = false` (o `couponStackWithPoints = false`) | Rechazo: `El cupón no es acumulable con el canje de puntos.` |
| `CUBRE100` (`AMOUNT 100,00`) sobre Bs 100,00 | — | Rechazo: `El cupón no puede cubrir el total de la venta.` |

> **Vigencia inclusiva:** un cupón con `validFrom = 2026-12-01` y `validUntil = 2026-12-31` es
> válido el **1** y el **31 de diciembre** (hora del tenant) y deja de serlo el **1 de enero de
> 2027**. Si solo define `validFrom`, vale desde ese día en adelante; si solo define `validUntil`,
> vale hasta ese día inclusive.

### 6.3 Alta, edición, activar/desactivar y eliminar

En **Lealtad y promociones → Cupones** (`pos:view` para listar; `pos:edit` para crear/editar):

- **Listado:** columnas **Código**, **Nombre**, **Tipo / valor**, **Mínimo**, **Usos / restantes**,
  **Vigencia**, **Estado** (**Activo**/**Inactivo**) y acciones; búsqueda **«Buscar por código o
  nombre...»**, filtro **Estado** (**Todos**/**Activos**/**Inactivos**) y paginador. Con el
  programa apagado o sin cupones verá el estado vacío **«Sin cupones»**. Las acciones de la fila
  son **Ver**, **Editar**, **Desactivar**/**Activar** y **Eliminar**.
  `GET /pos/loyalty/coupons?search=&active=&page=&limit=` devuelve `{items, total, page, limit}`;
  `page` por defecto **1**, `limit` por defecto **20** (máx. **100**); `active` admite
  `true`/`false` (si no, `El filtro active debe ser "true" o "false".`). Cada cupón (ítem) incluye
  `id, code, name, description, type, value, giftItemId, giftItem: {id, code, name} | null, giftQty,
  minPurchase, maxUses, maxUsesPerPartner, usedCount, remainingUses, validFrom, validUntil,
  combinableWithPoints, active, createdAt, updatedAt`; `usedCount` = redenciones `ACTIVE` y
  `remainingUses` = `maxUses − usedCount` (o `null` si `maxUses` es `null`). `POST` y `PATCH`
  devuelven el ítem; `DELETE` devuelve `{id, deleted: true}`.
- **Alta:** **«+ Nuevo cupón»** abre el modal **«Nuevo cupón»** (`POST /pos/loyalty/coupons`,
  `pos:edit`); complete **Código del cupón**, **Nombre del cupón**, **Descripción (opcional)**,
  **Tipo de cupón**, **Valor (Bs)** / **Valor (%)** o **Cantidad de regalo** + **Artículo de
  regalo**, **Compra mínima (Bs)**, **Usos máximos**, **Usos máximos por cliente**, **Vigente
  desde**, **Vigente hasta (inclusive)**, **Acumulable con puntos** y **Cupón activo**; pulse
  **«Crear cupón»**. Verá **«Cupón <code> creado»** y queda en `AuditLog` **`POS_COUPON`
  `CREATE`**.
- **Edición:** **Editar** abre **«Editar cupón <code>»**; guarde con **«Guardar cupón»**
  (`PATCH /pos/loyalty/coupons/:id`); verá **«Cupón actualizado»** y queda **`POS_COUPON`
  `UPDATE`**. El código es la clave visible: si cambia, se valida de nuevo la unicidad.
- **Activar/desactivar:** **Desactivar**/**Activar** en la fila (`PATCH`); verá **«Cupón
  desactivado»** / **«Cupón activado»**. **Desactivar** impide nuevos usos
  (`El cupón no existe o no está activo.`) pero conserva el historial y los canjes.
- **Eliminar:** **Eliminar** pide confirmación (**«Eliminar cupón»**, «¿Eliminar el cupón …? Esta
  acción no se puede deshacer.») y ejecuta `DELETE /pos/loyalty/coupons/:id` (`pos:edit`),
  **`POS_COUPON` `DELETE`**; verá **«Cupón eliminado»**.
  - Si el cupón **tiene canjes registrados**, el backend responde **409**
    `El cupón ya tiene canjes registrados; desactívelo en lugar de eliminarlo.`. **No** se borra:
    desactívelo.
  - Un cupón inexistente o de otra empresa → **404** `Cupón no encontrado`.
- **Código duplicado:** **409** `Ya existe un cupón con ese código.` (comparación en mayúsculas).
- **Ver:** la acción **Ver** (o abrir la fila) muestra el cupón en **modo solo lectura**; sin
  `pos:edit` todos los cupones se abren así y el modal avisa que falta `pos:edit`.
- **Validaciones del alta/edición** (400; ver la tabla de literales en §14):
  `El código del cupón es obligatorio (3 a 30 caracteres: letras, números, guion o guion bajo).`,
  `El nombre del cupón es obligatorio (1 a 80 caracteres).`,
  `El tipo de cupón debe ser "AMOUNT", "PERCENT" o "GIFT".`,
  `El valor del cupón debe ser mayor a 0 (máximo 100 para porcentaje).`,
  `El cupón de regalo no lleva valor monetario.`,
  `El cupón de regalo requiere un artículo y una cantidad entre 1 y <max>.`,
  `El artículo de regalo del cupón no existe o no está activo.`,
  `La compra mínima del cupón (minPurchase) debe ser un número mayor o igual a 0.`,
  `Los usos máximos del cupón (maxUses) deben ser un entero entre 1 y 100000.`,
  `Los usos máximos por cliente (maxUsesPerPartner) deben ser un entero entre 1 y 1000.` y
  `La vigencia del cupón no es válida: "validUntil" debe ser posterior o igual a "validFrom".`.
  Además: `Solo el cupón de regalo admite artículo y cantidad de regalo.`,
  `La vigencia del cupón no es válida: use fechas con la forma AAAA-MM-DD.` y
  `La descripción del cupón debe ser texto.`.

> **Cambiar un cupón ya usado:** el historial de redenciones guarda el descuento aplicado en cada
> venta (`discountAmount`), no solo el cupón; editar el cupón no reescribe lo ya vendido. Aun así,
> evite cambiar el tipo/valor de un cupón vigente: cree uno nuevo y desactive el anterior.

---

## 7. Regalos

### 7.1 Dos formas de regalar

| Origen | Cómo se agrega | Motivo | Autorización |
|---|---|---|---|
| **Cupón de regalo** (`type = GIFT`) | El cupón agrega automáticamente la línea del artículo y cantidad configurados | **`Regalo con cupón <CODE>`** (código en mayúsculas) (`giftSource = COUPON`) | No exige supervisor; el cupón ya está parametrizado |
| **Regalo manual** | El cajero lo agrega en el checkout (**Agregar regalo**: artículo, cantidad y motivo) | El **motivo** que escribe el cajero (1..120 caracteres) (`giftSource = MANUAL`) | Exige **supervisor** si `manualGiftRequiresSupervisor = true` (default); con `false`, no |

Reglas comunes:

- **Cantidad:** `1..maxGiftQtyPerLine` (default **10**). El cupón de regalo también respeta ese
  máximo. Fuera de rango: `El regalo debe indicar un artículo y una cantidad entre 1 y <max>.`
  (cupón: `El cupón de regalo requiere un artículo y una cantidad entre 1 y <max>.`).
- **Lista de regalos:** en el `POST /pos`, `gifts` debe ser un arreglo; si no:
  `La lista de regalos (gifts) no es válida.`.
- **Artículo activo de la empresa:** si no existe o no está activo:
  `El artículo de regalo no existe o no está activo.` (cupón: `El artículo de regalo del cupón no
  existe o no está activo.`; si el del cupón no está disponible al vender: `El artículo de regalo
  del cupón no está disponible.`).
- **Motivo obligatorio en el regalo manual:** `1..120` caracteres (se recorta: se guarda sin
  espacios sobrantes); si falta:
  `El regalo debe indicar un motivo (1 a 120 caracteres).`.
- **Módulo de regalos:** con `giftsEnabled = false`, un regalo manual (o de cupón) responde
  `Los regalos no están habilitados.`. Con `allowManualGift = false`, un regalo manual responde
  `Los regalos manuales no están habilitados.` (el cupón de regalo sigue dependiendo de
  `giftsEnabled`).
- **Al menos una línea normal:** no se puede vender **solo regalos**. La venta debe tener al menos
  un artículo con importe; si no: `La venta debe tener al menos un artículo con importe para aplicar
  lealtad.`.
- **Una línea por regalo agregado:** puede agregar **varios** regalos (varias líneas), cada uno con
  su artículo, cantidad y motivo (los del cupón llevan `Regalo con cupón <CODE>`; recuerde que
  **solo hay un cupón por venta**).
- **El regalo no cambia el total:** la línea de regalo va a **precio 0** (`price`, `priceNet`,
  `subtotal`, `lineSubtotal`, `lineTotal`, `taxAmount` y `discountTotal` en 0). El total de la
  venta sigue siendo el de las líneas normales con sus descuentos.
- **Stock y kardex:** el regalo **mueve stock y kardex** como cualquier línea (salida del almacén
  del terminal/usuario, valorizada al **costo promedio**). Requiere stock disponible; si no lo hay,
  la venta falla como cualquier línea sin stock.
- **Contabilidad:** el costo del regalo entra en **COGS/gasto** con el motor existente; no hay
  cuenta, `EntryType` ni mapeo nuevos (§10 y [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md)
  §20).

### 7.2 Regalo manual: supervisor y auditoría

Con `manualGiftRequiresSupervisor = true` (default), para agregar un regalo manual:

1. El cajero elige el artículo, la cantidad y escribe el **motivo** en el modal de regalo.
2. Con `manualGiftRequiresSupervisor = true`, el modal pide **Usuario del supervisor** y
   **Contraseña** y el POS los envía en `supervisor` junto con la venta; el backend valida esas
   credenciales y el permiso `pos:supervisor` (el admin `*:*` pasa).
3. Si el cajero **tiene `pos:supervisor`** (por ejemplo un supervisor operando), puede escribir
   **sus propias credenciales** en el modal: no hace falta un segundo usuario. Si no las tiene,
   pida las de un supervisor. (Por API, si no se envía `supervisor`, el backend acepta al cajero
   solo si su usuario tiene `pos:supervisor`.)
4. Si no se envía `supervisor` y el cajero no tiene `pos:supervisor`, el backend responde **403**
   `Para agregar regalos manuales se requiere autorización de supervisor.`. Si sí se envían
   credenciales, se aplican los errores de autorización de supervisor del POS (400 si faltan,
   401 si son inválidas, 403 si el usuario no tiene `pos:supervisor`).
5. Cada venta con regalos manuales deja un `AuditLog` **`POS_LOYALTY_MANUAL_GIFT`** (`CREATE`) con
   la lista de regalos (`itemId`, `quantity`, `reason`, `source`), quién autorizó (`authorizedBy`) y
   si la configuración exigía supervisor.

Con `manualGiftRequiresSupervisor = false`, el regalo manual lo agrega el cajero con `pos:create`
sin pedir credenciales; igual queda auditado (`POS_LOYALTY_MANUAL_GIFT`).

> **El regalo manual no se confunde con el descuento manual.** El regalo **no** es un descuento:
> no reduce el precio de las líneas normales, no consume el tope `posLineDiscountMaxPct` y su
> autorización es solo `pos:supervisor` (no `discounts:authorize` ni `sales:price-override`).
> Tampoco es un permiso nuevo: es el mismo `pos:supervisor` de las excepciones del POS.

---

## 8. Cómo se aplica en la venta (resumen operativo)

**POS** (con el programa activo; con el programa apagado, el POS se ve igual que antes):

1. **Cliente:** al seleccionar un cliente identificado, el POS consulta su saldo
   (`GET /pos/loyalty/partners/:id/balance`) y muestra el aviso/chip **`Puntos: N`**. Sin programa o
   sin cliente identificado, no se muestra.
2. **Cupón:** escriba el **Código de cupón** y pulse **Aplicar** (o **Quitar** para retirarlo). El
   POS llama a `POST /pos/loyalty/preview` y muestra `Cupón <code>: −Bs X` o
   `Cupón <code>: Regalo <artículo> ×N`; si el backend rechaza, muestra el literal y se revierte la
   selección o se deja corregir.
3. **Puntos:** en el bloque **Canjear puntos** verá **Disponible: N puntos · Mínimo X · Paso Y ·
   Máximo Z puntos**; escriba los **Puntos a canjear** (o use los botones **−**/**+**, con
   «Restar un paso de puntos» / «Sumar un paso de puntos») y pulse **Aplicar puntos**. El canje se
   captura **separado** del descuento manual; si ya está aplicado, verá **Canje aplicado: N puntos
   −Bs X** y el botón **Quitar**. El máximo lo calcula el sistema sobre la base de la venta.
4. **Regalos:** **Agregar regalo** (**Artículo del regalo**, **Cantidad** y **Motivo del regalo**;
   la lista de regalos agregados permite quitarlos; pueden ser varios). Si
   `manualGiftRequiresSupervisor`, pida **Usuario del supervisor** y **Contraseña**. El bloque
   muestra **Regalo: <artículo> ×N — <motivo>** y, para el regalo del cupón,
   **Regalo de cupón: Regalo <artículo> ×N**; si falta la autorización verá **«Los regalos manuales
   requieren autorización de supervisor: autoriza la excepción (supervisor).»**.
5. **Totales:** el resumen separa **Descuento cupón**, **Descuento puntos** y **Regalos (0.00)**
   (`N u.`) del descuento manual; el **total de la venta baja** por cupón y puntos; la **propina**
   se calcula sobre el total ya descontado (`total + propina` = Total a pagar).
6. **Payload** de `POST /pos`: `couponCode`, `loyaltyPointsRedeemed`, `gifts: [{itemId, quantity,
   reason}]` (y `supervisor` si aplica). `loyaltyPointsRedeemed` en `null` o `0` = sin canje;
   `couponCode` vacío/`null` = sin cupón. La respuesta suma
`loyalty: {pointsEarned, pointsRedeemed, pointsDiscount, couponCode, couponDiscount, couponType,
giftsQty, pointsBalance}`; `pointsBalance` es el saldo del cliente **tras** la venta (con los
vencimientos materializados; `0` sin fila de configuración o con cliente genérico; con fila de
configuración —aunque el programa esté apagado— se publica el saldo del socio sin moverlo).
7. **Post-venta:** el modal y `GET /pos/invoices/:id/post-sale` (`getPostSale`) muestran
   **Cupón** (código), **Descuento cupón**, **Descuento puntos**, **Regalos** (`N u. (0.00)`),
   **Puntos ganados: N**, **Puntos canjeados: N** y **Saldo de puntos: N** (desde `loyalty`). El
   detalle de la factura (`GET /sale-invoices/:id`) incluye
   los campos nuevos y los ítems con `isGift`, `giftReason`, `giftSource`,
   `couponDiscountAmount` y `pointsDiscountAmount`. En `GET /sale-invoices/:id` los importes de
   cabecera `posCouponDiscountAmount`/`posPointsDiscountAmount` y los de ítem
   `couponDiscountAmount`/`pointsDiscountAmount` se normalizan a **número** (el listado conserva
   string como hasta ahora).
8. **Ticket y PDF:** con lealtad, el ticket/PDF (rollo, carta y media carta; la salida `pos-print`
   y el ticket del agente local usan los mismos datos) imprime **`Descuento cupón:`** y
   **`Descuento puntos:`** (solo si son > 0, después de `Descuento:`), las líneas de regalo
   (`Regalo: <artículo> — <motivo>`) y **`Puntos ganados:`** (solo si > 0, después de `TOTAL:`).
   Las ventas **sin lealtad** son **idénticas** a las de antes.

> **El canje de puntos no es automático:** se aplica al pulsar **Aplicar puntos** (el botón/stepper
> no guarda solo). Si cambia la base del carrito, el POS vuelve a pedir la vista previa; mientras
> esté actualizando, el checkout muestra **«Actualizando la lealtad de la venta…»** y **Completar
> Venta** queda esperando. Si no hay cliente seleccionado, verá **«Selecciona un cliente para
> aplicar la lealtad.»**. Si el código de cupón está vacío, **«Ingresa el código del cupón.»**.
> Si la venta pasa a **Factura con entrega pendiente** (reserva) o a **venta menor**, la lealtad se
> retira y se avisa con su literal (`La lealtad no está disponible en facturas de reserva.` /
> `La lealtad no está disponible en ventas menores.`); al cambiar de cliente se retiran el cupón y
> los puntos y se recarga el saldo del nuevo cliente.
> Cerrar el checkout con **Cancelar** **no** borra la lealtad: el carrito y la selección (cupón,
> puntos, regalos) se conservan y se revalidan al reabrirlo. **Vaciar** el carrito, cambiar de
> cliente, convertir a pedido/cotización, aparcar/retomar o pasar a reserva/venta menor sí retiran
> la selección.

**Qué pasa si algo falla:** si el backend rechaza la lealtad (cupón vencido, mínimo no cumplido,
saldo insuficiente, etc.), la venta **no se registra**, el checkout queda **abierto** y el carrito
**intacto**; el popup muestra el literal y se corrige o se quita la lealtad. Si la vista previa falla
por red, el POS avisa y permite reintentar; el backend revalida al confirmar.

**Venta en espera:** **no** se puede aparcar una venta con cupón, puntos o regalos. El POS lo
bloquea con el literal **`Quita el cupón, los puntos y los regalos antes de aparcar la venta.`**.
Quite la lealtad (o cobre la venta) antes de **Aparcar venta**.

**Pedidos y cotizaciones del POS:** **sin lealtad**. Los modos **«Pedido»** y **«Cotización»** no
admiten cupón, puntos ni regalos; la lealtad se aplica recién al **convertir a venta** y cobrar en
el POS (o al facturar el pedido en Ventas). Si cambia el modo con lealtad aplicada, el POS la
retira y avisa **«Los pedidos y cotizaciones no usan lealtad: se quitaron el cupón, los puntos y
los regalos.»**. Tampoco hay lealtad en **ventas menores** ni en **facturas de reserva (FRV)**.

---

## 9. El ticket, el PDF y el post-venta

- **Ticket ESC/POS y PDF** (carta, media carta y rollo): con lealtad muestran
  **`Descuento cupón:`**, **`Descuento puntos:`** (solo si > 0, tras `Descuento:`), las líneas de
  regalo (`Regalo: <artículo> — <motivo>`) y **`Puntos ganados:`** (solo si > 0, tras `TOTAL:`).
  El **total** de la factura es el ya descontado; el IVA/IT se recalcula sobre la base descontada.
  En el **ticket ESC/POS** los acentos se transliteran a ASCII y las líneas largas se parten (como
  el resto del ticket); el **PDF** conserva acentos y raya.
- El **post-venta** (`getPostSale`) publica `loyalty` y la factura con los campos nuevos; el modal
  de la venta muestra **Descuento cupón**, **Descuento puntos**, **Regalos**, **Puntos ganados** y
  **Puntos canjeados**.
- Las ventas **sin lealtad** se imprimen **igual que antes** (sin secciones nuevas).

---

## 10. Contabilidad (resumen)

El **canje de puntos** y el **descuento de cupón** son **descuentos comerciales**: **no** se crea
cuenta, `EntryType`, mapeo ni asiento aparte; **baja el ingreso y el IVA** de la venta sobre la base
descontada (el asiento es el neto de la factura; **`total = base − cupón − puntos`** exacto, con
`subtotal`/`tax` calculados por línea con el motor). El recálculo cubre **IVA incluido o
excluido** y los métodos `STANDARD` y `BOLIVIA_SIN` (`neto + IVA = total`; con tasa 0, neto =
importe e IVA 0). Ejemplo con **IVA excluido**: base **Bs 113,00** (neto 100,00 + IVA 13,00) y
cupón 10 % (Bs 11,30) → total **Bs 101,70**, neto **Bs 90,00**, IVA **Bs 11,70**; el asiento es
Dr CxC 101,70 / Cr Ventas 90,00 + Cr IVA 11,70. El **regalo** es una **línea a precio 0** que
mueve **stock/kardex al costo promedio** y cuyo costo va a **COGS/gasto** con el motor existente. La
**acumulación de puntos no genera asiento** (solo el movimiento `ACCRUAL`). La **anulación** y la
**NC** revierten la lealtad y el motor existente revierte stock, COGS y asiento (las líneas de
regalo incluidas). Ejemplos de asiento con y sin lealtad en
[`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §20.

---

## 11. Anulación y Nota de Crédito

**La lealtad se revierte** de forma idempotente en el **motor** (cubre POS y Ventas):

| Corrección | Puntos ganados | Puntos canjeados | Cupón | Stock/COGS/asiento |
|---|---|---|---|---|
| **Anular** la factura (POS o Ventas, con supervisor dentro del plazo) | Se revierten **todos** (`REVERSAL` −`posPointsEarned`) | Se **restauran todos** (`REVERSAL` +`posPointsRedeemed`) | La redención pasa a **`REVERSED`**: el cupón **vuelve a estar disponible** | Los revierte el motor existente (incluidas las líneas de regalo) |
| **NC total** (ratio = 1) | Se revierten **todos** | Se restauran **todos** | Se **restaura** (redención `REVERSED`) | Los revierte el motor de NC (incluidas las líneas de regalo) |
| **NC parcial** (ratio < 1) | Se revierte **solo la parte proporcional** | Se restaura **solo la parte proporcional** | **No** se restaura (solo con `ratio ≥ 1`) | Los revierte el motor de NC según las líneas acreditadas |

**Fórmula de la NC parcial:**

```
ratio              = min(1, Σ total de NC no anuladas / total de la factura)
ganados a revertir = floor(posPointsEarned   × ratio)
canje a restaurar  = floor(posPointsRedeemed × ratio)   (nunca más que lo canjeado)
```

Cada NC crea **solo el delta** contra lo ya revertido/restaurado (claves idempotentes
`NC:<id>:ACCRUAL` / `NC:<id>:REDEEM`, además de las de anulación `CANCEL:<invoiceId>:ACCRUAL` /
`CANCEL:<invoiceId>:REDEEM` y las de vencimiento `EXP:<accrualId>`). La reversión **no se duplica**
aunque la anulación/NC se reintente. Si la factura **no tiene lealtad**, la reversión es un
**no-op** y **no deja** `AuditLog` `POS_LOYALTY_REVERSAL`.

**El saldo puede quedar negativo** si el cliente ya gastó los puntos que se le revierten (por
ejemplo, ganó 85 puntos en una venta, los canjeó en otra y luego se anula la primera): el sistema
lo **permite** y lo declara; no hay un piso en cero.

Cada reversión deja `AuditLog` **`POS_LOYALTY_REVERSAL`** (`CREATE`) con
`{invoiceId, creditNoteId, ratio, earnedReversed, redeemedRestored, couponRestored}` en `after`.

**Ejemplo:** venta de Bs 100,00 con cupón `BIENVENIDA10` (Bs 10,00), **500 puntos canjeados**
(Bs 5,00) y **85 puntos ganados** (TOTAL, rate 1), total Bs 85,00:
- **Anular** o **NC total**: se revierten los 85 ganados, se restauran los 500 canjeados y el cupón
  se libera (redención `REVERSED`).
- **NC parcial de Bs 42,50** (ratio = 42,50 / 85,00 = **0,5**): se revierten `floor(85 × 0,5) = 42`
  puntos ganados y se restauran `floor(500 × 0,5) = 250` puntos canjeados; el cupón **no** se
  restaura. Una segunda NC hasta completar el total lleva el ratio a 1 y recién entonces restaura
  el cupón (y el resto de puntos).

---

## 12. Reporte de lealtad

**Dónde:** **Lealtad y promociones → Resumen** en la UI, o
`GET /pos/loyalty/report?from=YYYY-MM-DD&to=YYYY-MM-DD` (`pos:view`). En la pestaña **Resumen**
elija **Desde** y **Hasta** y pulse **Consultar**: la pantalla propone **desde el día 1 del mes
hasta hoy**. El rango se evalúa por **día calendario del tenant** (mismos parámetros y validación
que el reporte de caja): el endpoint sin parámetros usa **hoy** para ambos; `to` es **inclusivo**;
un rango invertido responde
`El rango de fechas es inválido: "<from>" es posterior a "<to>"`. Cuenta **facturas no anuladas**
del rango:

```
{
  from, to,
  totals: {
    invoicesWithLoyalty, pointsEarned, pointsRedeemed,
    couponsUsed, couponDiscount, pointsDiscount,
    giftsQty, giftsCost
  },
  byCoupon: [
    { couponId, code, name, type, uses, discount, giftQty }
  ]
}
```

- `invoicesWithLoyalty`: facturas del rango con alguna marca de lealtad (puntos ganados/canjeados,
  cupón o regalos).
- `pointsEarned` / `pointsRedeemed`: Σ `posPointsEarned` / Σ `posPointsRedeemed` de las facturas
  no anuladas del rango.
- `couponsUsed` / `couponDiscount` / `pointsDiscount`: redenciones **`ACTIVE`** y descuentos de
  cupón/puntos de las facturas no anuladas.
- `giftsQty` / `giftsCost`: Σ de **cantidades** de las líneas de regalo y Σ de su **costo total**
  (`totalCost` de cada línea, redondeado a centavos) en el rango.
- `byCoupon`: detalle por cupón con **usos** (`uses`), **descuento** (`discount`) y **unidades de
  regalo** (`giftQty`), sobre redenciones **`ACTIVE`**, ordenado por **usos descendente** y
  **código ascendente**.
- **En la UI:** **Totales del rango** muestra **Facturas con lealtad**, **Puntos ganados**,
  **Puntos canjeados**, **Cupones usados**, **Descuento cupón**, **Descuento puntos**, **Regalos**
  (en unidades) y **Costo de regalos**; la tabla **Por cupón** muestra **Código**, **Cupón**,
  **Tipo**, **Usos**, **Descuento** y **Regalos**.

> **No es un reporte de caja.** La lealtad **no es caja**: el reporte de caja no cambia y el
> efectivo esperado no se mueve por puntos ni cupones (el canje es un **descuento**, no un cobro);
> ver [cap. 10 §5.7](../user-manual/10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja).
> El reporte de lealtad es **agregado** (no muestra el historial de movimientos por cliente).

---

## 13. Buenas prácticas

1. **Empiece con el programa apagado y una prueba controlada.** Active el programa, cargue un
   cupón de prueba y haga una venta de mostrador antes de comunicarlo a los cajeros. Con el
   programa apagado, el POS no cambia.
2. **Defina una política de puntos sostenible:** `pointsPerCurrencyUnit`, `minRedeemPoints`,
   `redeemStepPoints`, `maxRedeemPercent` y `pointValue` se relacionan. Con el default
   (1 punto/Bs, 100 pts = Bs 1, tope 50 %) el canje máximo es el **50 %** de la venta. Si sube
   `pointValue`, revise el tope: el valor del punto y el tope definen cuánto puede descontar un
   cliente.
3. **Use `FLOOR`** (default) si quiere que el cliente nunca reciba un punto de más por redondeo;
   use `ROUND` solo si su política lo prevé y pruébelo con ejemplos.
4. **Vigencia de puntos:** si define `pointsExpiryMonths`, comunique a los clientes que los puntos
   vencen y que el vencimiento se aplica **al consultar/canjear/vender** (no hay aviso automático ni
   cron). Con `0` no vencen.
5. **Cupones:** use **códigos cortos y memorizables**, con `maxUses`/`maxUsesPerPartner` cuando sean
   promociones acotadas, y **desactive** los cupones usados en lugar de eliminarlos (un cupón con
   canjes no se puede eliminar).
6. **Regalos:** el regalo **mueve stock y cuesta** (COGS). Defina `maxGiftQtyPerLine` y, si el
   regalo manual representa riesgo, mantenga `manualGiftRequiresSupervisor = true`. El motivo del
   regalo manual ayuda a auditar por qué salió mercadería a precio 0.
7. **No permita lealtad en ventas menores, reservas, pedidos, cotizaciones ni venta en espera**:
   el sistema ya lo bloquea; no prometa a los cajeros que se puede.
8. **Capacite al cajero en el orden de la venta:** cliente → artículos → cupón/puntos/regalos →
   totales → cobro. La lealtad se aplica **antes** de calcular la propina y de completar la venta.
9. **Revise el reporte de lealtad** por rango (Resumen) y la **auditoría**
   (`POS_LOYALTY_CONFIG`, `POS_COUPON`, `POS_LOYALTY_MANUAL_GIFT`, `POS_LOYALTY_REVERSAL`) cuando
   haya diferencias o reclamos.
10. **No edite cupones vigentes ya usados** si puede evitarlo: cree uno nuevo y desactive el
    anterior; el historial de cada redención conserva el descuento aplicado.

---

## 14. Errores típicos y literales

Los mensajes son los literales del backend (**400** salvo el 403, 404 y 409 indicados). En la
pantalla se muestran tal cual.

### 14.1 Configuración

| Mensaje | Causa | Qué hacer |
|---|---|---|
| `El multiplicador de puntos (pointsPerCurrencyUnit) debe ser un número entre 0 y 1000.` | `pointsPerCurrencyUnit` fuera de rango | Corrija el valor (`0..1000`) |
| `El valor del punto (pointValue) debe ser un número mayor a 0.` | `pointValue <= 0` | Escriba un valor mayor a 0 (default `0.0100`) |
| `La compra mínima para acumular (minPurchaseForPoints) debe ser un número mayor o igual a 0.` | `minPurchaseForPoints < 0` | Corrija el valor (`>= 0`) |
| `Los puntos mínimos de canje (minRedeemPoints) deben ser un entero entre 1 y 1000000.` | `minRedeemPoints` inválido | Use un entero `1..1000000` |
| `El paso de canje (redeemStepPoints) debe ser un entero entre 1 y 1000000.` | `redeemStepPoints` inválido | Use un entero `1..1000000` |
| `El tope de canje (maxRedeemPercent) debe ser un número entre 1 y 100.` | `maxRedeemPercent` inválido | Use un número `1..100` |
| `La vigencia de puntos (pointsExpiryMonths) debe ser un entero entre 0 y 120.` | `pointsExpiryMonths` inválido | Use un entero `0..120` (0 = no vencen) |
| `La cantidad máxima de regalo por línea (maxGiftQtyPerLine) debe ser un entero entre 1 y 100.` | `maxGiftQtyPerLine` inválido | Use un entero `1..100` |
| `La base de acumulación debe ser "TOTAL" o "SUBTOTAL".` | `accrualBasis` inválido | Use `TOTAL` o `SUBTOTAL` |
| `El redondeo de puntos debe ser "FLOOR" o "ROUND".` | `accrualRounding` inválido | Use `FLOOR` o `ROUND` |
| `El campo <campo> debe ser booleano.` (p. ej. `El campo enabled debe ser booleano.`) | Un campo booleano recibió un valor que no es booleano | Envíe `true` o `false` |

### 14.2 Cupones (alta/edición/eliminación)

| Mensaje | Causa | Qué hacer |
|---|---|---|
| `El código del cupón es obligatorio (3 a 30 caracteres: letras, números, guion o guion bajo).` | Código vacío, corto/largo o con caracteres inválidos | Use 3..30 caracteres `[A-Z0-9_-]` |
| `El nombre del cupón es obligatorio (1 a 80 caracteres).` | Nombre vacío o demasiado largo | Escriba 1..80 caracteres |
| `La descripción del cupón debe ser texto.` | `description` no es texto | Envíe texto o déjelo vacío |
| `El tipo de cupón debe ser "AMOUNT", "PERCENT" o "GIFT".` | Tipo inválido | Elija monto, porcentaje o regalo |
| `El valor del cupón debe ser mayor a 0 (máximo 100 para porcentaje).` | `AMOUNT <= 0`, o `PERCENT` fuera de `0,01..100` | Use `> 0` en `AMOUNT` (mínimo útil `0,01`, porque se guarda con 2 decimales) y `0,01..100` en `PERCENT` |
| `El cupón de regalo no lleva valor monetario.` | Se envió `value` en un cupón `GIFT` | Deje `value` vacío/null |
| `Solo el cupón de regalo admite artículo y cantidad de regalo.` | Se envió `giftItemId`/`giftQty` en un cupón `AMOUNT`/`PERCENT` | Quite esos campos o use un cupón `GIFT` |
| `El cupón de regalo requiere un artículo y una cantidad entre 1 y <max>.` | Falta `giftItemId`/`giftQty` o la cantidad está fuera de rango | Elija artículo y cantidad `1..maxGiftQtyPerLine` |
| `El artículo de regalo del cupón no existe o no está activo.` | El artículo del regalo no es de la empresa o está inactivo | Elija un artículo activo |
| `La compra mínima del cupón (minPurchase) debe ser un número mayor o igual a 0.` | `minPurchase < 0` | Corrija el valor (`>= 0`) |
| `Los usos máximos del cupón (maxUses) deben ser un entero entre 1 y 100000.` | `maxUses` inválido | Use un entero `1..100000` o déjelo vacío (ilimitado) |
| `Los usos máximos por cliente (maxUsesPerPartner) deben ser un entero entre 1 y 1000.` | `maxUsesPerPartner` inválido | Use un entero `1..1000` o déjelo vacío (ilimitado) |
| `La vigencia del cupón no es válida: "validUntil" debe ser posterior o igual a "validFrom".` | `validUntil < validFrom` | Corrija las fechas (inclusivas) |
| `La vigencia del cupón no es válida: use fechas con la forma AAAA-MM-DD.` | `validFrom`/`validUntil` no tienen formato de día calendario | Use `YYYY-MM-DD` (p. ej. `2026-12-31`) |
| `El filtro active debe ser "true" o "false".` | `active` del listado no es booleano (`true`/`false`) | Use `active=true` o `active=false` (o omita el filtro) |
| **409** `Ya existe un cupón con ese código.` | Código repetido en la empresa | Use otro código o edite el existente |
| **409** `El cupón ya tiene canjes registrados; desactívelo en lugar de eliminarlo.` | Se intentó eliminar un cupón con redenciones | **Desactívelo** (`active = false`) |
| **404** `Cupón no encontrado` | Cupón inexistente o de otra empresa | Refresque la lista |

### 14.3 En la venta (cupón, puntos, regalos y prohibiciones)

| Mensaje | Causa | Qué hacer |
|---|---|---|
| `El programa de lealtad no está habilitado.` | Se envió lealtad con el programa apagado | Active el programa en **Lealtad y promociones** o quite la lealtad de la venta |
| `La lealtad no está disponible en ventas menores.` | La venta es una **venta menor** (Art. 16) | Complete una venta normal o quite la lealtad |
| `La lealtad no está disponible en facturas de reserva.` | La factura es de **reserva** (entrega pendiente/FRV) | Use factura directa o quite la lealtad |
| `Los puntos no están habilitados.` | Se pidió canjear puntos con `pointsEnabled = false` | Active **Puntos** o quite el canje |
| `Los cupones no están habilitados.` | Se aplicó un cupón con `couponsEnabled = false` | Active **Cupones** o quite el cupón |
| `Los regalos no están habilitados.` | Se agregó un regalo (manual o de cupón) con `giftsEnabled = false` | Active **Regalos** o quite el regalo |
| `El cupón no existe o no está activo.` | Código inexistente, de otra empresa o cupón inactivo | Revise el código o active el cupón |
| `El cupón no está vigente.` | Fuera de `validFrom`..`validUntil` (día calendario del tenant) | Use un cupón vigente |
| `El cupón requiere una compra mínima de Bs <min>.` | La base de la venta no alcanza `minPurchase`; `<min>` se muestra con 2 decimales (p. ej. `Bs 50.00`) | Suba la compra o quite el cupón |
| `El cupón ya alcanzó su límite de usos.` | Se alcanzó `maxUses` (usos `ACTIVE`) | Use otro cupón |
| `Ya usaste este cupón el máximo de veces permitido.` | El cliente alcanzó `maxUsesPerPartner` | Use otro cupón |
| `Para usar este cupón se requiere un cliente identificado.` | Cupón con `maxUsesPerPartner` y cliente genérico | Seleccione un cliente identificado |
| `El cupón no es acumulable con el canje de puntos.` | `couponStackWithPoints = false` o `combinableWithPoints = false` | Aplique cupón **o** canje, no ambos |
| `El artículo de regalo del cupón no está disponible.` | El artículo del cupón `GIFT` no está activo/disponible al vender | Revise el artículo del cupón o quite el cupón |
| `El cupón no puede cubrir el total de la venta.` | El descuento del cupón cubriría todo el total | Baje el valor/mínimo del cupón o quite el cupón |
| `Para canjear puntos se requiere un cliente identificado.` | Se pidió canje sin cliente identificado (consumidor final) | Seleccione un cliente identificado |
| `Los puntos no se pueden canjear en ventas a crédito.` | Venta con pago a crédito y `allowRedeemOnCredit = false` | Cobre sin crédito, quite el canje o active `allowRedeemOnCredit` |
| `La cantidad de puntos a canjear debe ser un número entero mayor a cero.` | Puntos `<= 0` o no enteros | Escriba un entero positivo |
| `Debe canjear al menos <min> puntos.` | Menos que `minRedeemPoints` | Canjee el mínimo o más |
| `Los puntos a canjear deben ser múltiplos de <step>.` | No es múltiplo de `redeemStepPoints` | Ajuste a un múltiplo del paso |
| `No hay puntos suficientes (disponibles: <n>).` | Pide más que el saldo del cliente | Baje los puntos o consulte el saldo |
| `Los puntos a canjear superan el máximo permitido para esta venta (máx. <max> puntos).` | Supera el tope de `maxRedeemPercent` sobre la base | Baje los puntos al máximo informado |
| `El descuento total de la venta supera el importe de la venta.` | Cupón + puntos superan la base | Reduzca cupón/puntos |
| `La lista de regalos (gifts) no es válida.` | `gifts` no es un arreglo en el `POST /pos` | Envíe `gifts` como arreglo (o `null`/vacío si no hay regalos) |
| `Los regalos manuales no están habilitados.` | `allowManualGift = false` | Active **Regalos manuales** o quite el regalo |
| `El regalo debe indicar un artículo y una cantidad entre 1 y <max>.` | Regalo manual sin artículo o cantidad fuera de rango | Elija artículo y cantidad `1..maxGiftQtyPerLine` |
| `El regalo debe indicar un motivo (1 a 120 caracteres).` | Faltó el motivo del regalo manual | Escriba un motivo de 1..120 caracteres |
| `El artículo de regalo no existe o no está activo.` | Artículo del regalo manual inexistente/inactivo | Elija un artículo activo |
| `La venta debe tener al menos un artículo con importe para aplicar lealtad.` | La venta solo tiene regalos (base 0) | Agregue al menos un artículo con precio |
| **403** `Para agregar regalos manuales se requiere autorización de supervisor.` | `manualGiftRequiresSupervisor = true` y no se autorizó | Pida credenciales de un supervisor con `pos:supervisor` |
| **404** `Socio no encontrado` | Saldo de puntos de un socio inexistente o de otra empresa | Verifique el cliente |

> **Orden de las prohibiciones (el mismo del backend):** cuando coinciden varias, evalúa en este
> orden: **payload** → **programa apagado** → **venta menor** → **reserva** → **módulos apagados**
> (cupón → puntos → regalos) → **base** (`base > 0`; si no, «al menos un artículo con importe») →
> **cupón** (existe/activo → vigente → compra mínima → usos totales → si es por cliente: cliente
> identificado → usos por cliente → si es `GIFT`: artículo del regalo → cantidad; si es
> `AMOUNT`/`PERCENT`: valor → cupón que cubriría el total) → **puntos** (cliente identificado →
> crédito → entero positivo → mínimo → paso → saldo suficiente → máximo permitido → acumulación
> con cupón → descuento total cupón+puntos) → **regalos** (si el cupón es `GIFT`: módulo de
> regalos → artículo → cantidad; manuales: `gifts` arreglo → artículo/cantidad → motivo →
> regalo manual habilitado → artículo activo) → **supervisor 403** (regalo manual). Si el mensaje
> no es el que esperaba, quite la condición que lo dispara y reintente.

### 14.4 Vista previa, saldo y reporte

| Mensaje | Causa | Qué hacer |
|---|---|---|
| `La base de la venta (base) debe ser un número mayor o igual a cero.` | `POST /pos/loyalty/preview` con `base` negativa o no numérica | Envíe una base ≥ 0; el POS usa la base del carrito |
| `El socio (partnerId) debe ser un número entero mayor a cero.` | Vista previa o consulta con `partnerId` inválido | Seleccione un cliente identificado o envíe un entero > 0 |
| `El campo hasCredit debe ser booleano.` | `hasCredit` de la vista previa no es booleano | Envíe `true` o `false` |
| **404** `Socio no encontrado` | Socio inexistente o de otra empresa (vista previa, saldo o venta) | Verifique el cliente; recargue el POS |
| `El filtro active debe ser "true" o "false".` | Listado de cupones con `active` inválido | Use `true`/`false` u omita el filtro |
| `El rango de fechas es inválido: "<from>" es posterior a "<to>"` | Reporte de lealtad con `from` posterior a `to` | Corrija el rango; `to` es inclusivo y por defecto ambos son hoy |

### 14.5 Avisos y toasts del POS (pantalla)

| Aviso | Causa | Qué hacer |
|---|---|---|
| `Selecciona un cliente para aplicar la lealtad.` | Se intentó aplicar cupón o puntos sin cliente seleccionado | Seleccione un cliente identificado (el consumidor final no acumula ni canjea) |
| `Ingresa el código del cupón.` | **Aplicar** con el campo **Código de cupón** vacío | Escriba el código |
| `Los regalos manuales requieren autorización de supervisor: autoriza la excepción (supervisor).` | Hay regalos manuales y la configuración exige supervisor, pero la venta no tiene uno activo (p. ej. cambió el cliente) | Autorice la excepción con credenciales de un supervisor con `pos:supervisor` |
| `Actualizando la lealtad de la venta…` | La vista previa está en curso | Espere; **Completar Venta** se habilita con la lealtad actualizada |
| `La lealtad de la venta no está actualizada: vuelve a aplicar el cupón o los puntos.` | Cambió la base del carrito y la vista previa quedó obsoleta | Reaplique el cupón/puntos (o quite la lealtad) |
| `No se pudo aplicar la lealtad de la venta.` / `Actualizando la lealtad de la venta; intenta de nuevo.` | Falló la vista previa (red) o se intentó confirmar mientras actualizaba | Reintente; el carrito se conserva |
| `Los pedidos y cotizaciones no usan lealtad: se quitaron el cupón, los puntos y los regalos.` | Cambió el modo a **Pedido** o **Cotización** con lealtad aplicada | Es el comportamiento esperado: la lealtad se retiró; se aplica al convertir a venta |
| `La lealtad no está disponible en facturas de reserva.` / `La lealtad no está disponible en ventas menores.` | Cambió el tipo de factura a **reserva** o la venta pasó a **venta menor** con lealtad aplicada | Es el comportamiento esperado: la lealtad se retiró y se avisó |
| `Quita el cupón, los puntos y los regalos antes de aparcar la venta.` | **Aparcar venta** con lealtad aplicada | Quite la lealtad (o cobre la venta) y vuelva a aparcar |

---

## 15. Límites declarados

- **Sin pasarela externa ni app de fidelidad:** el programa es local al POS/ERP.
- **Sin ajuste manual de puntos:** no hay endpoint ni pantalla para sumar/restar puntos a mano; los
  movimientos nacen de ventas, reversiones y vencimientos.
- **Sin puntos por producto ni campañas:** la acumulación es por importe (`TOTAL`/`SUBTOTAL`).
- **Sin cupones por producto/categoría:** solo monto, porcentaje o regalo, con mínimo y usos.
- **Un cupón por venta.**
- **Sin historial de movimientos por cliente en la UI:** se ve el **saldo** (con próximos
  vencimientos) y el **reporte agregado**; el detalle de movimientos no tiene pantalla propia.
- **Sin lealtad en pedidos, cotizaciones, ventas menores, facturas de reserva ni venta en espera.**
- **Sin lealtad fuera del POS** (Ventas no captura cupón/puntos/regalos; la reversión por anulación
  o NC sí corre en el motor).
- **Sin reparto de puntos ni registro de cliente en la venta en espera.**
- **Sin cambio de política contable:** cupón/puntos = menor ingreso/IVA; regalo = costo en
  COGS/gasto; acumulación sin asiento; sin cuentas ni `EntryType` nuevos.
- **Migración aditiva** (`pos_loyalty`): tablas y columnas nuevas con default 0; sin tocar
  documentos históricos. **No hay ZPL** ni cambios a los incrementos 2.1–2.4.
- **Límite de precisión:** los puntos son enteros y el dinero se maneja al centavo (`Decimal`); las
  fechas de vigencia/vencimiento son **días calendario** del tenant.

---

## 16. Para seguir

- **Capítulo 13 · POS:** [§5.14 — Lealtad, cupones y regalos](../user-manual/13-pos.md#514-lealtad-cupones-y-regalos-incremento-25-de-fase-2).
- **Guía rápida del cajero:** [§4.11 — Puntos, cupones y regalos en el cobro](guia-cajero-pos.md#411-puntos-cupones-y-regalos-en-el-cobro).
- **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §20.
- **Flujos de documentos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) «POS → lealtad, cupones y regalos».
- **Tesorería:** [cap. 10 §5.7](../user-manual/10-tesoreria.md#57-lealtad-cupones-y-regalos-no-son-caja).
- **Usuarios, roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md).
- **Ventas (descuentos y regalo en la factura/ticket):** [cap. 06 §7.3](../user-manual/06-ventas.md#73-descuentos-de-cabecera-y-de-línea) y [§13](../user-manual/06-ventas.md#13-pdf-e-impresión).
- **Centro de ayuda de la aplicación:** tema **`pos-loyalty`** («Lealtad, cupones y regalos»).
