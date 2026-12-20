# Guía de contingencia offline del POS (Incremento 2.9)

> **Para quién es esta guía:** para el **administrador** que habilita y parametriza la
> contingencia del POS, para el **cajero** que vende cuando se cae la red o el backend, y para el
> **supervisor** que autoriza aceptar un precio de contingencia, reasignar una venta a otra caja
> abierta o descartar una venta que no se puede sincronizar. Cubre el **Incremento 2.9 «Offline /
> contingencia»** de la Fase 2 del POS genérico estándar.
>
> **Manual completo:** [capítulo 13 · POS](../user-manual/13-pos.md), sección
> [§5.17 — Contingencia offline](../user-manual/13-pos.md#517-contingencia-offline-incremento-29-de-fase-2).
> **Operación del cajero:** [guía rápida del cajero](guia-cajero-pos.md) §4.14.
> **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §23.
> **Caja y arqueo:** [cap. 10 §5.10](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).
> **Roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md).
> **Flujos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → comprobante de contingencia → sincronización → factura POS»).

---

## 1. Qué es y qué no es la contingencia

La **contingencia offline** es un **modo explícito y manual** del POS para seguir vendiendo cuando
se cae la red o el backend. Un POS que **ya está abierto en el navegador** puede pasar a **«Modo
contingencia»**: vende **artículos simples del catálogo cacheado** a un **cliente de contingencia**
configurado, **solo en moneda local**, con **un solo pago** (**efectivo**, **tarjeta** o
**transferencia**) y **sin** lealtad, cupones, regalos, propina, delivery, crédito/abono, QR, UDF,
precio manual, descuentos manuales, kits, lote/serie, moneda extranjera ni cliente identificado.

La venta se guarda en una **cola local del navegador** y se entrega al cliente un **comprobante de
contingencia** con un código **`CONT-…`**. **Ese comprobante no es una factura.** Al volver la
conexión, la venta se **sincroniza**: el backend emite la **factura POS estándar** (la serie y
numeración correlativa de siempre) por el **mismo motor** (`createInvoice`), mueve stock y kardex,
registra el cobro en la sesión de caja, genera el asiento y la auditoría, y la venta sale de la
cola. La numeración legal no tiene huecos ni duplicados: el `CONT-…` es un código **local** de
contingencia y queda mapeado a la factura en **`PosOfflineSale`**.

**Sin fila de configuración o con el programa apagado (`enabled = false`), el POS se ve y funciona
igual que en 2.7**: no aparece el botón **«Contingencia»** ni el indicador de conexión nuevos.

| Hace | No hace |
|---|---|
| **Vende sin conexión** desde un POS ya cargado, con **catálogo cacheado** y **cola local** en el `localStorage` del navegador | No es un **offline total**: no hay **PWA ni service worker**; si se **recarga** la página sin red, el POS **no carga** (la cola y el catálogo persisten y se sincronizan al volver) |
| Vende **artículos simples** del catálogo (sin kit, sin lote/serie, sin descuento automático, con IVA resuelto) a un **cliente de contingencia** único de la empresa | No vende **kits, artículos con lote/serie, el artículo de envío de delivery, artículos no vendibles ni con descuento automático**; no hay **cliente identificado** en contingencia: siempre el cliente de contingencia |
| Admite **un solo pago** por venta: **efectivo** (con **recibido** y **vuelto**), **tarjeta** o **transferencia** (referencia opcional) | No admite **pagos mixtos, crédito (fiado), abono, QR, propina ni delivery**; no hay **lealtad** ni **descuentos** manuales o automáticos |
| Emite un **comprobante de contingencia** (`CONT-…`) que **no es factura**; la **factura** llega al **sincronizar** | No emite factura offline, no consume serie ni numeración legal al vender, no mueve stock ni caja del servidor en ese momento |
| Guarda la venta en una **cola local** (por terminal) con **`clientUuid`**; el **reenvío** es **idempotente** (no duplica factura, stock, caja ni asiento) | No sincroniza **devoluciones, notas de crédito, anulaciones, apertura/cierre de caja, movimientos, delivery, pedidos, cotizaciones, clientes ni lealtad**: eso sigue siendo **solo online** |
| **Solo moneda local**: el payload no lleva divisa; los importes van en la moneda local/base | No hay **2.7 ni 2.7-b en contingencia**: sin selector de moneda, sin vuelto en divisa, sin caja por moneda en la venta offline y **sin factura en moneda extranjera** (la contingencia factura solo en moneda local) |
| Al sincronizar: **factura estándar**, **stock/kardex**, **cobro en la sesión**, **asiento**, **auditoría** y salida de la cola | No reserva stock al vender offline; no permite **stock negativo**; puede haber **sobreventa** entre la venta y el sync (`STOCK_INSUFFICIENT`) |
| Resuelve los cambios de precio/tasa con **regla explícita**: **aceptar el snapshot con supervisor** (`PRICE_CHANGED`/`TAX_CHANGED`), **reasignar caja** (`SESSION_CLOSED`) o **descartar con supervisor** | No emite en silencio a un precio o tasa distintos del snapshot sin supervisor; no descarta en el cliente a ciegas: el **descarte se valida y audita en el servidor** |

> **Regla de oro:** la **contingencia no es una segunda facturación**. Es una **venta declarada en
> el navegador** que, al sincronizarse, se convierte en una **Factura de Venta (FVE) POS normal**
> por el mismo motor de siempre. El **`CONT-…` es un comprobante de contingencia**, no un documento
> fiscal; la única **factura** es la que emite el backend al sincronizar.

**Qué es online y qué puede ser offline.** Es **offline** vender artículos simples del catálogo
cacheado al cliente de contingencia con un pago (`/pos-contingency`) e **imprimir/guardar el
comprobante** (HTML local). Requieren **red**: configurar la contingencia, actualizar el catálogo
(`/pos-offline`), ver las ventas de contingencia del servidor, sincronizar, aceptar snapshot,
reasignar, descartar, abrir/cerrar caja, movimientos, Corte X / Cierre Z, devoluciones, NC,
anulaciones, delivery, pedidos, cotizaciones, alta de clientes, lealtad, precio manual,
descuentos, multi-moneda y QR. La **caja** es siempre online; las devoluciones/NC/anulaciones se
hacen **después** de que la factura exista (venta sincronizada).

> **Límite de alcance (2.9):** es un modo **acotado y seguro** de mostrador: cola local,
> numeración/factura diferida y conciliación al reconectar. **No** es un offline total con CxC,
> crédito, lealtad o delivery en cola (§16).

---

## 2. Quién puede qué y permisos

**No hay permisos ni roles nuevos.** La contingencia reutiliza los permisos del POS que ya existen:

| Acción | Permiso | Dónde |
|---|---|---|
| Ver la configuración, el catálogo cacheado, la cola local y las ventas de contingencia del servidor | **`pos:view`** | `GET /pos/offline/config`, `GET /pos/offline/bootstrap`, `GET /pos/offline/sales`; páginas `/pos-offline` y `/pos-contingency` |
| Guardar la configuración (habilitar, cliente, topes, antigüedad, tarjeta/transferencia) | **`pos:edit`** | `PATCH /pos/offline/config` (audita **`POS_OFFLINE_CONFIG`**) |
| Sincronizar la cola (lotes de 1 a 50 ventas) | **`pos:create`** + **terminal del request asignada al usuario** (403 si no) | `POST /pos/offline/sync` |
| Descartar una venta en conflicto | **`pos:create`** + credenciales de un **supervisor** con **`pos:supervisor`** (y motivo obligatorio) | `POST /pos/offline/sales/discard` (audita **`POS_OFFLINE_DISCARD`**) |
| **Aceptar el precio de contingencia** (snapshot) en `PRICE_CHANGED` o `TAX_CHANGED` | **`pos:create`** + **supervisor** con **`pos:supervisor` + `sales:price-override`** (o admin `*:*`) | Mismo `POST /pos/offline/sync` con `acceptSnapshotPrice: true` y `supervisor` |
| **Reasignar** una venta a la caja abierta (`SESSION_CLOSED`) | **`pos:create`** + **supervisor** con **`pos:supervisor`** (o admin `*:*`) | Mismo `POST /pos/offline/sync` con `sessionId` destino, `reassignSession: true` y `supervisor` |
| Ver la auditoría (`POS_OFFLINE_CONFIG`, `POS_OFFLINE_SYNC`, `POS_OFFLINE_DISCARD`) | **`audit-logs`** | **Administración → Acceso → Logs de auditoría** |
| Operar el POS / entrar a contingencia / cobrar en contingencia | **`pos:create`** (el `CAJERO` lo trae) + terminal asignada + caja abierta | POS (`/pos`) y `/pos-contingency` |

**Páginas nuevas:**

- **`/pos-offline` — «Contingencia offline»** (`Ventas → Punto de venta → Contingencia offline`):
  configuración, **catálogo offline (este navegador)**, **cola local (este navegador)** y **ventas
  de contingencia (servidor)**, más **reglas y límites** y **«Ir a contingencia»**. Ver y
  consultar: `pos:view`; guardar: `pos:edit`. Sin `pos:edit`, la configuración queda en **modo
  solo lectura** (`Modo solo lectura: no tienes permiso para editar la configuración de
  contingencia (pos:edit).`). El `CAJERO` conserva `pos:view`/`pos:edit` para operar la caja, pero
  la configuración es tarea de **administración** (separación de proceso/pantalla, no un permiso
  nuevo).
- **`/pos-contingency` — «POS · Contingencia offline»**: la pantalla de venta sin conexión. Está
  **fuera del sidebar**; se entra por el botón **«Contingencia»** del POS (solo visible con
  `enabled = true` y cliente configurado) y, si no hay estado de contingencia guardado, redirige a
  `/pos`.

> **Auditoría.** El `AuditLog` guarda `changes` con `kind:'document-change'`; en un `CREATE`,
> `changes.after` es el retrato plano (el `after.header` que recibe el helper se aplana) y
> `changes.before` es `null`. **`POS_OFFLINE_CONFIG`** `UPDATE` con `changes.before`/
> `changes.after`/`changes.fields` (solo los campos cambiados de los 7; **sin cambios no escribe
> fila ni auditoría**). **`POS_OFFLINE_SYNC`** `CREATE` (`entityId = PosOfflineSale.id`) con
> `changes.after`: `offlineCode`, `clientUuid`, `invoiceId`, `invoiceCode`, `total`, `soldAt`,
> `terminalId`, `sessionId`, `acceptedSnapshotPrice`, `reassignedSession`, `authorizedById`;
> `changes.reason` = `Acepta precio de contingencia (<offlineCode>)` y/o `Reasignación de sesión de
> caja (<sessionId>)` unidos con ` | `, más el `reason` opcional del sync (el POS envía además
> `Aceptación del precio de contingencia (<offlineCode>).` al aceptar y `Reasignación a la caja
> abierta (<offlineCode>).` al reasignar, que el backend añade tras ` | `). **`POS_OFFLINE_DISCARD`**
> `CREATE` con `changes.after`: `offlineCode`, `clientUuid`, `reason`, `authorizedById`,
> `terminalId`, `sessionId`, `total`, `soldAt`; `changes.reason` = motivo de descarte. La factura
> ya audita su propio `CREATE`; no se duplica. Todo se lee con **`audit-logs`** en **Administración
> → Acceso → Logs de auditoría**.

**Qué NO cambia en los roles.** El **`CAJERO`** conserva sus permisos: vende con `pos:create`,
configura con `pos:edit` solo si administración lo usa para eso (no debe), y **no** gana
`pos:supervisor`, `sales:price-override`, `credit:override`, `discounts:authorize`,
`exchange-rates:*`, `partners:create` ni `settings` en escritura. El **`POS_SUPERVISOR`** conserva
`pos:supervisor` + `sales:price-override`: puede **aceptar el snapshot**, **reasignar la caja** y
**descartar**; sin `sales:price-override` no acepta (`SUPERVISOR_FORBIDDEN`: `El supervisor no
tiene permiso para autorizar precios manuales (sales:price-override).`); sin `pos:supervisor` no
autoriza ninguna de las tres, y un usuario con solo `sales:price-override` tampoco. El **`ADMIN`**
(`*:*`) conserva todo y pasa como supervisor. **No se toca la matriz, el seed, el catálogo de
permisos ni el backfill.**

---

## 3. Antes de empezar (requisitos)

1. **Terminal asignada** al usuario y **caja abierta** en esa terminal. La contingencia **no** abre
   ni cierra caja: la venta pertenece a la **sesión abierta** cacheada al entrar (misma terminal y
   cajero). Entrar a contingencia exige caja abierta.
2. **Contingencia habilitada** en `/pos-offline`: `enabled = true` y un **cliente de contingencia**
   (`partnerId` de un socio **activo** de tipo **CLIENT** o **BOTH**). Sin cliente, el backend no
   habilita ni entrega catálogo; sin `enabled`, el POS no muestra el botón.
3. **Catálogo offline actualizado en este navegador.** Se guarda en el `localStorage` de la
   terminal y **solo se refresca con red** (`GET /pos/offline/bootstrap`, botón **«Actualizar
   catálogo»**). Entrar a contingencia **online** intenta refrescarlo; si falla y hay caché, usa la
   caché con aviso; si **no hay catálogo**, no se puede vender sin conexión. Un catálogo
   desactualizado se advierte: el **sync valida contra el presente**.
4. **La pestaña del POS abierta.** La contingencia vive en la **pestaña/SPA ya cargada**. **No hay
   service worker ni PWA**: si se **recarga** la página sin red, el POS no carga; la cola y el
   catálogo **persisten** y se sincronizan al volver.
5. **Artículos elegibles:** activos, vendibles (`canBeSold`), **no kit**, `trackingType = NONE`,
   con **IVA resuelto**, **sin descuento automático** y con precio para el cliente de contingencia
   (§6).
6. **Sin otro POS de la misma terminal con cola pendiente.** La cola y el catálogo son del
   **navegador**, por **tenant** y **terminal**; no se comparten entre equipos. No se cambia de
   terminal con cola pendiente ni se cierra caja con pendientes.
7. **Si usa contabilidad:** los mapeos de **Caja** (`INCOMING_PAYMENT / CASH`), **Banco**
   (`INCOMING_PAYMENT / BANK`), CxC, Ventas e IVA son los de siempre; no hay cuentas nuevas. El
   asiento nace al sincronizar.
8. **Hábito de caja:** si el turno va a operar sin red, **abra la caja y actualice el catálogo
   antes** de que se caiga la conexión; verifique cliente y topes; y **sincronice y revise los
   conflictos antes de cerrar**. La contingencia **no se activa sola**: si la red se cae en modo
   normal, el cajero puede intentar pasar a contingencia; sin catálogo o sin habilitar, no se
   vende offline.

---

## 4. Activación y parametrización paso a paso

### 4.1 La página «Contingencia offline» (`/pos-offline`)

**Ruta:** `Ventas → Punto de venta → Contingencia offline` (URL `/pos-offline`). Cabecera:
**«Contingencia offline»** + ayuda, botones **«Abrir POS»** y **«Guardar»** (solo con `pos:edit`;
guardando: `Guardando...`). Sin `pos:edit` se muestra el banner de **modo solo lectura**; con la
contingencia apagada, el aviso **`La contingencia offline está desactivada: el POS funciona igual
que siempre. Activa «Habilitar contingencia offline», configura el cliente de contingencia y
guarda.`** (y el error de carga `No se pudo cargar la configuración de contingencia.` +
«Reintentar»). La página tiene cinco bloques:

1. **Configuración de contingencia**: interruptor **«Habilitar contingencia offline»**, **cliente
   de contingencia**, **tope por venta (Bs)**, **máximo de ventas pendientes**, **antigüedad
   máxima (horas)**, **permitir pago con tarjeta**, **permitir pago por transferencia** y
   **«Guardar»**. Al guardar: toast **`Configuración de contingencia guardada.`** (si falla,
   `No se pudo guardar la configuración de contingencia.` o el literal del backend).
2. **Catálogo offline (este navegador)**: métricas **Generado**, **Antigüedad**, **Artículos**,
   **Truncado** (Sí/No), **Cliente de contingencia** y **Moneda local**; avisos de antigüedad
   (>24 h) y de truncado; botón **«Actualizar catálogo»** (online; `GET /pos/offline/bootstrap`) y
   nota de que se guarda en `localStorage` (sin cifrado en reposo; sin datos de tarjeta ni
   secretos). Éxito: **`Catálogo de contingencia actualizado (N artículos).`**; vacío: **`Sin
   catálogo en este navegador. Conéctate y pulsa «Actualizar catálogo».`**
3. **Cola local (este navegador)**: resumen **`N ventas pendientes en M terminales · Bs X`**;
   **«Sincronizar todas»** (si hay más de una cola de terminal y hay red); por terminal **«Sincronizar
   ahora»** y la lista compartida de ventas pendientes (acciones de §7.6). Vacío: **`No hay ventas
   de contingencia pendientes en este navegador.`**
4. **Ventas de contingencia (servidor)**: búsqueda (`Buscar por código de contingencia o
   factura...`) + filtro **Estado** (`Todos` / `Sincronizadas` / `Descartadas`) y tabla paginada
   con columnas **Código contingencia**, **Estado** (`Sincronizada`/`Descartada`), **Factura**,
   **Total**, **Vendida**, **Sincronizada**, **Terminal**, **Cajero**, **Autorizó** y **Motivo**;
   sin acciones destructivas. Vacío: **`Sin ventas de contingencia`**. `GET /pos/offline/sales`.
5. **Reglas y límites** (resumen de qué es y qué no es) + **«Ir a contingencia»** (si hay estado de
   contingencia navega a `/pos-contingency`; si no, avisa y va a `/pos`).

### 4.2 Configuración: campos, defaults y reglas

Una **fila por empresa** (`PosOfflineConfig`). `GET /pos/offline/config` (`pos:view`) devuelve la
configuración efectiva (defaults si no hay fila), `isDefault: true` cuando no hay fila guardada,
`partner` (`{id, code, name}` o `null`) y `serverTime`. `PATCH /pos/offline/config` (`pos:edit`) es
un **upsert parcial** y devuelve la misma forma.

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro**. En `false` (o sin fila) el POS queda **igual que en 2.7** y el bootstrap responde 400 |
| `partnerId` | `null` | socio **activo** **CLIENT** o **BOTH** | **Cliente de contingencia** único por empresa; **obligatorio para habilitar** |
| `maxOfflineSaleAmount` | `0` | número `>= 0`, ≤2 decimales; **0 = sin tope** | **Tope por venta** en moneda local, sobre `totals.total` |
| `maxPendingSales` | `50` | entero `1..500` | **Tope de cola local** por terminal (pendientes/conflictos en este navegador) |
| `maxOfflineAgeHours` | `72` | entero `0..720`; **0 = sin límite** | **Antigüedad máxima** al sincronizar (`ahora − soldAt`); vencida → `EXPIRED` |
| `allowCard` | `true` | booleano | ¿Se admite **tarjeta**? |
| `allowTransfer` | `true` | booleano | ¿Se admite **transferencia**? El **efectivo** siempre |

**Validaciones de la configuración** (400; el backend revalida; la página valida la forma antes de
guardar):

| Regla inválida | Mensaje |
|---|---|
| Booleano con valor que no es booleano | `El campo <campo> debe ser booleano.` |
| `partnerId` inexistente, inactivo o no numérico | `El cliente de contingencia no existe o no está activo.` |
| `partnerId` que no es cliente | `El cliente de contingencia debe ser un cliente (CLIENT o BOTH).` |
| `enabled: true` sin `partnerId` | `Para habilitar la contingencia hay que configurar el cliente de contingencia.` |
| `maxOfflineSaleAmount` negativo, no numérico, con más de 2 decimales o fuera de rango | `El tope por venta debe ser un número mayor o igual a 0 con máximo 2 decimales.` |
| `maxPendingSales` no entero o fuera de `1..500` | `El máximo de ventas pendientes debe ser un entero entre 1 y 500.` |
| `maxOfflineAgeHours` no entero o fuera de `0..720` | `La antigüedad máxima debe ser un entero entre 0 y 720 horas.` |

Los **campos desconocidos** del body se ignoran. El socio se valida cuando se toca `partnerId` o
cuando se enciende la contingencia. Un `PATCH` **sin cambios** no escribe fila ni auditoría. La
configuración vive en **Contingencia offline** (`/pos-offline`); no es un ajuste de Parametrización.

### 4.3 Catálogo offline (este navegador)

`GET /pos/offline/bootstrap` (`pos:view`) exige `enabled = true` (400 `La contingencia offline no
está habilitada en el POS.`) y `partnerId` (400 `Falta configurar el cliente de contingencia.`).
Devuelve `generatedAt`, `serverTime`, `config` (con `partner`), `partner` (`{id, code, name}`),
`localCurrency` (`{code, name, symbol, decimals}`), `taxIndicators[]` de los indicadores **IVA
activos** (`id`, `code`, `name`, `rate`, `isInclusive`, `calculationMethod`, `taxType`,
`isZeroRated`), `items[]` (`id`, `code`, `barcode`, `name`, `unitName`, `price`, `taxIndicatorId`,
`taxRate`, `isInclusive`, `calculationMethod`, `trackStock`, `isService`), `itemCount`,
`truncated`, `omitted` (omitidos por pricing roto) y `excluded` (candidatos fuera por descuento
automático o sin IVA resuelto).

**Reglas del catálogo offline** (las resuelve el backend con los motores únicos; el POS no
recalcula la elegibilidad):

- Artículos **`canBeSold`**, **activos**, **no kit**, **`trackingType = NONE`**; se excluye el
  **artículo de servicio de envío** configurado en Delivery (`deliveryFeeItemId`).
- Con **indicador fiscal IVA resuelto** (`taxIndicatorId != null` y activo en la lista de
  indicadores IVA).
- **Sin descuento automático vigente**: si el motor resuelve `discountPct` o `discountAmt`, el
  artículo queda **fuera** (`excluded`).
- Con **precio resuelto** para el **cliente de contingencia**; `price` es el `linePrice` del
  snapshot con `pricePosCartLine` (cantidad 1, sin descuentos); `taxIndicatorId`, `taxRate`,
  `isInclusive` y `calculationMethod` son los del `lineTax` resuelto. `trackStock` =
  inventariable (`canBeInventoried`) con tracking `NONE`; `isService` = no inventariable.
- **Tope 500 artículos**: se recorre el catálogo ordenado por **`code`** hasta juntar **500
  elegibles**; si hay más, el siguiente elegible marca **`truncated: true`**. Un artículo que falla
  el pricing se **omite** (`omitted`); no rompe el bootstrap.
- El catálogo se guarda en `localStorage` con la clave `pos.offline.v1.<tenantId>.catalog`.

**Antigüedad y aviso.** La página muestra **Generado**, **Antigüedad** (`hace X min` / `hace X h` /
`hace X días`), **Artículos**, **Truncado**, **Cliente de contingencia** y **Moneda local**; advierte
si tiene **más de 24 horas** (`El catálogo de contingencia tiene más de 24 horas: actualízalo
cuando tengas conexión.`) o si quedó **truncado** (`El catálogo supera los 500 artículos: se
guardaron los primeros 500 ordenados por código.`). Si la actualización falla y hay caché, se usa
la caché con aviso (`No se pudo actualizar el catálogo de contingencia; se usa el catálogo guardado
(hace …).`). El precio/tasa se valida **al sincronizar** contra el presente.

**Actualizar el catálogo:** con red, abra `/pos-offline` (o entre a contingencia estando online:
la preparación refresca el bootstrap) → **Catálogo offline (este navegador)** → **«Actualizar
catálogo»** → verifique **Generado**, **Antigüedad**, **Artículos** y **Truncado**. Si el programa
está deshabilitado o falta el cliente, el POS muestra el literal del backend y no guarda catálogo.

### 4.4 La cola local y las ventas de contingencia

- **Cola local (este navegador):** ventas `PENDING` y en `CONFLICT` de la terminal. Claves:
  `pos.offline.v1.<tenantId>.<terminalId>.queue` (cola de ventas), `…<terminalId>.seq`
  (`{date:'YYYYMMDD', last:number}`) y `pos.offline.v1.<tenantId>.contingency` (estado de la
  contingencia: terminal, cajero y sesión). La cola es **por terminal**; el catálogo es **por
  tenant**.
- **Ventas de contingencia (servidor):** `GET /pos/offline/sales` (`pos:view`) pagina las ventas
  ya registradas en `PosOfflineSale` (estado `SYNCED` o `DISCARDED`), con `page`, `limit` (1..100;
  por defecto 20), filtros `status`, `terminalId`, `from`, `to` y búsqueda por
  `offlineCode`/`invoiceCode`; orden `syncedAt desc nulls last, id desc`. Muestra código de
  contingencia, estado, factura, total, vendida, sincronizada, terminal, cajero, quién autorizó y
  el motivo si fue descartada. **No tiene acciones destructivas.** Validaciones: estado inválido →
  400 `El estado debe ser SYNCED o DISCARDED.`; fecha mal formada → 400 `La fecha from debe tener
  el formato YYYY-MM-DD.`; rango invertido → 400 `La fecha "from" no puede ser posterior a "to".`.

### 4.5 Ejemplo de parametrización

Para una tienda que quiere operar sin red con ventas de hasta Bs 500 y hasta 25 pendientes:

| Campo | Valor | Motivo |
|---|---|---|
| `enabled` | `true` | Habilita el botón **«Contingencia»** y el bootstrap |
| `partnerId` | «Consumidor final contingencia» (CLIENT activo) | Todas las ventas offline van a ese cliente; sin cupo ni lealtad |
| `maxOfflineSaleAmount` | `500,00` | Una venta de **Bs 500,00** se acepta; **Bs 500,01** o más se bloquea en el POS y el backend responde `LIMIT_EXCEEDED` |
| `maxPendingSales` | `25` | La cola de la terminal admite hasta **25** ventas pendientes; la 26.ª se bloquea en el POS |
| `maxOfflineAgeHours` | `4` | Una venta de hace más de 4 horas al sincronizar queda `EXPIRED` (solo se descarta con supervisor) |
| `allowCard` | `true` | Se admite **tarjeta** (un solo pago, sin vuelto) |
| `allowTransfer` | `true` | Se admite **transferencia** (referencia opcional) |

---

## 5. Arquitectura: catálogo, cola local, `CONT-…`, `clientUuid` e idempotencia

La contingencia tiene **tres piezas** que conviven:

1. **Catálogo cacheado** (`pos.offline.v1.<tenantId>.catalog`): la foto del catálogo elegible con
   precio y tasa del **snapshot**, generada por el backend con `pricePosCartLine` y
   `resolveLineTaxIndicator` (motor único). La UI offline calcula con el mismo espejo FE
   (`calcLineWithIndicator`) y **sin descuentos**.
2. **Cola local** (`pos.offline.v1.<tenantId>.<terminalId>.queue`): las ventas declaradas en este
   navegador, con estado local `PENDING` o `CONFLICT` (el `SYNCED` sale de la cola). Cada venta
   lleva **`offlineCode`** (`CONT-…`), `clientUuid`, snapshot de líneas/totales/pago, `soldAt`,
   `sessionId`, `cashierId`/`cashierName`, `terminalId`, `partnerId`/`partnerName`, `attempts`,
   `lastError`/`conflict` y la traza local de aceptación/reasignación. La cola y la secuencia son
   del **tenant + terminal**; el estado de contingencia es del tenant.
3. **`PosOfflineSale`** (servidor): la fila que **mapea** la venta de contingencia con su
   resultado. Se crea en la **misma transacción** que la factura cuando se sincroniza
   (`status = SYNCED`, `invoiceId`, `invoiceCode`, `total`, `currency`, `soldAt`, `syncedAt`,
   `payload`, `cashierId`, `authorizedById`, `reason`) o se crea como `DISCARDED` cuando se
   descarta con supervisor (sin factura, `syncedAt: null`). Tiene los únicos
   **`@@unique([tenantId, clientUuid])`** y **`@@unique([tenantId, offlineCode])`**.

**El código `CONT-…`.** Lo genera el **cliente** al cobrar: `CONT-<terminalCode>-<YYYYMMDD>-<seq
4>` (p. ej. `CONT-CAJA1-20261219-0001`); el `terminalCode` se sanea a `[A-Z0-9-]`, la fecha es la
**local del navegador** y la secuencia del día se **persiste** en `localStorage` (`seq`). El
backend acepta `^CONT-[A-Z0-9][A-Z0-9-]{2,60}$`; si no cumple → `El código de contingencia no
tiene un formato válido (CONT-…).`. Si la secuencia supera **9999**, el POS no permite cobrar:
**`Se agotó la numeración de contingencia del día.`** El `CONT-…` es **solo un código local de
contingencia**: no es numeración fiscal ni consume la serie de facturas. Al sincronizar, la factura
recibe su **serie y número correlativos de siempre** y el `offlineCode` queda en `PosOfflineSale`
(y en la traza).

**El `clientUuid`.** Es un **UUID único por venta** (`crypto.randomUUID()`, con respaldo
`crypto.getRandomValues`/`Math.random` si el navegador no lo trae). Es la **clave de idempotencia**
(8..64 caracteres). Reenviar una venta ya sincronizada devuelve **`SYNCED`** con la **misma
factura** e **`idempotent: true`**, sin duplicar factura, stock, caja ni asiento. Reenviar una
descartada devuelve **`CONFLICT` `DISCARDED`**. Un `offlineCode` ya usado por **otro** `clientUuid`
devuelve **`CONFLICT` `OFFLINE_CODE_DUPLICATED`** (`El código de contingencia ya está registrado
para otra venta.`).

**Idempotencia y transacción.** La fila `PosOfflineSale` se crea **dentro de la transacción** de
`createInvoice` (4.º argumento opcional `offline`: `clientUuid`, `offlineCode`, `soldAt`,
`terminalId`, `sessionId`, `reassigned`, `acceptedSnapshotPrice`, `authorizedById`, `reason`,
`payload`, `expectedTotals`): si cualquier paso falla, **revierte todo** (no hay factura, ni stock,
ni cobro, ni asiento a medias). Si dos envíos concurrentes chocan por `clientUuid`, el sync captura
el P2002, busca la fila existente y devuelve **`SYNCED` `idempotent: true`**; si el choque es por
`offlineCode` de otro `clientUuid`, devuelve `OFFLINE_CODE_DUPLICATED`. El `payload` guarda la
venta declarada **saneada**: se eliminan `supervisor`, `password` y `supervisorPassword` en
cualquier nivel; las credenciales del **supervisor no se persisten**.

**Lo que NO se guarda en el navegador:** datos de tarjeta (ni número, ni CVV, ni vencimiento), ni
credenciales de supervisor, ni el detalle de la cuenta bancaria. En la venta offline de tarjeta o
transferencia solo se guarda el **método**, el importe y, si el cajero lo escribe, la
**referencia** (máx. 100). Ver §14.

---

## 6. El catálogo y los artículos que se pueden vender offline

**Qué entra.** El backend arma el catálogo en `GET /pos/offline/bootstrap` con las reglas de §4.3:
activos, vendibles, simples (no kit, sin lote/serie), con **IVA resuelto** y **sin descuento
automático**, con precio para el cliente de contingencia, excluido el artículo de envío de
delivery. Se ordena por **`code`** y se corta en **500** artículos (`truncated`).

| Artículo | ¿Entra? | Motivo |
|---|---|---|
| Simple, activo, vendible, IVA 13 % resuelto, sin descuento | **Sí** | Es el caso de uso de la contingencia |
| Con **lote o serie** (`trackingType != NONE`) | **No** | Offline no se asignan lotes/series |
| **Kit** o compuesto | **No** | No se expande ni descuenta stock de componentes |
| **No vendible** (`canBeSold = false`) o inactivo | **No** | No se puede vender |
| **Artículo de servicio de envío** configurado en Delivery | **No** | Excluido del catálogo de contingencia |
| Con **descuento automático vigente** (oferta, grupo, acuerdo) | **No** (`excluded`) | El snapshot no puede reproducir el descuento |
| **Sin indicador fiscal IVA resuelto** (o indicador no IVA) | **No** (`excluded`) | Sin tasa IVA no se calcula el impuesto |
| **Sin precio** para el cliente de contingencia (dato roto) | **No** (`omitted`) | El bootstrap no se rompe por un artículo |
| **Servicio** no inventariable, con IVA resuelto y sin descuento | **Sí** | Línea de servicio sin stock (`isService: true`, `trackStock: false`) |
| Más de **500** elegibles | Hasta 500, `truncated: true` | Se toman los primeros por `code` |

**Precio y tasa del snapshot.** `price` es el precio resuelto por el motor para el **cliente de
contingencia**; la tasa (`taxRate`, `isInclusive`, `calculationMethod`) es la del indicador fiscal
resuelto. **La venta offline congela ese precio y esa tasa**: el payload declara `price`,
`taxIndicatorId`, `taxRate`, `isInclusive`, `calculationMethod`, `lineSubtotal`, `taxAmount` y
`lineTotal` por línea, y `totals` (`subtotal`, `tax`, `total`). Al sincronizar, el backend
**recalcula** y compara con el presente: si el precio o el descuento cambió → `PRICE_CHANGED`; si
cambió el indicador fiscal → `TAX_CHANGED`. No es un precio «libre»: es el snapshot, y solo un
**supervisor** puede aceptarlo cuando ya no es el vigente.

**Cálculo de totales offline.** El POS calcula cada línea con `calcLineWithIndicator`, sin
descuentos (`discountPct: 0`), y arma `subtotal` (base neta), `tax` (IVA) y `total` (con IVA),
redondeando a **2 decimales**. Con **IVA 13 % incluido** (`BOLIVIA_SIN`, `isInclusive = true`) el
IVA es `total × 13 %` y la base es `total − IVA`; con **IVA agregado** (`isInclusive = false`) la
base es el precio y el total es `base + IVA` (§13).

> **No hay descuentos offline.** El catálogo excluye los artículos con descuento automático y el
> POS no ofrece descuento manual ni precio manual en contingencia. Si el cliente espera un
> descuento, no se puede dar en contingencia: véndase al precio del catálogo o vuélvase al POS
> normal cuando haya red.

---

## 7. Cómo vender en contingencia (operación)

### 7.1 Entrar a contingencia

1. Abra el **POS** (`/pos`) con su terminal y su **caja abierta** (§3). Con la contingencia
   habilitada, el POS muestra el **indicador de conexión** (**«En línea»** / **«Sin conexión»**) y
   el botón **«Contingencia»** (*«Pasar a modo contingencia offline: vender sin conexión con el
   catálogo cacheado»*). Con `enabled = false` (o sin cliente) **no aparece nada nuevo** y el POS
   es el de 2.7.
2. Si el POS tiene **ventas de contingencia pendientes** de la terminal, verá el banner **«N
   ventas de contingencia pendientes de sincronizar»** (singular: **«1 venta de contingencia
   pendiente de sincronizar»**) y **«Sincronizar»**. Si está online, el POS intenta sincronizar
   antes de entrar o avisa; si hay pendientes, el cambio de terminal está bloqueado con el toast
   **«Sincroniza las ventas de contingencia pendientes antes de cambiar de terminal.»**.
3. Pulse **«Contingencia»**. El POS exige **terminal y caja abierta** (si no, toast **«Abre la
   caja antes de pasar a contingencia.»**) y **catálogo**: online refresca el bootstrap; si falla y
   hay caché, usa la caché con aviso; si no hay caché, toast **«No hay catálogo de contingencia en
   este navegador: conéctate una vez y actualiza el catálogo.»** y no entra.
4. Guarda el **estado de contingencia** (terminal, sesión abierta, cajero, inicio) en
   `localStorage` y navega a **`/pos-contingency`** (**«POS · Contingencia offline»**). Sin estado
   de contingencia, `/pos-contingency` redirige a `/pos`.

> **El estado fija la sesión y el cajero.** La venta offline apunta a la **sesión abierta**
> cacheada al entrar (misma terminal y cajero). Si esa sesión se cierra desde otra pantalla o
> terminal, el sync responderá **`SESSION_CLOSED`** y habrá que reasignar o descartar (§9.3).

### 7.2 La pantalla «POS · Contingencia offline»

- **Cabecera:** **«POS · Contingencia offline»**, `Terminal: <nombre>`, **«Caja abierta»**,
  indicador de conexión, **«Ventas pendientes (N)»**, **«Sincronizar»** (deshabilitado sin red, si
  ya sincroniza o si la cola está vacía) y **«Salir de contingencia»**.
- **Banner sin conexión:** `Sin conexión: puedes seguir vendiendo en contingencia. Las ventas
  quedan en la cola de este navegador y se sincronizan al volver la conexión.`
- **Banner de pendientes:** `N venta(s) pendiente(s) de sincronizar.` + **«Ver pendientes»**.
- **Buscador de catálogo** (**«Buscar artículo»**, placeholder «Buscar por código, nombre o código
  de barras...») y **grilla** con nombre, código y precio (`Bs …`); un clic agrega **1 unidad** (no
  hay modal de producto, ni lote/serie, ni descuento, ni precio manual). Sin resultados: `Sin
  artículos que coincidan con la búsqueda.`.
- **Carrito:** **«Vaciar carrito»**, cantidad **− / +**, **«Quitar»** línea, y **Subtotal**, **IVA**
  y **Total**. Vacío: `El carrito está vacío. Agrega artículos del catálogo para cobrar en
  contingencia.`.
- **Pago:** botones **Efectivo / Tarjeta / Transferencia** según `allowCard`/`allowTransfer` (por
  defecto **Efectivo**; el efectivo siempre está). Con **Efectivo**: campo **«Recibido (Bs)»**
  (vacío = se asume el total exacto) y **«Vuelto»** calculado en Bs (no permite recibido menor que
  el total). Con **Tarjeta** o **Transferencia**: **«Referencia (opcional)»** (Nro. de voucher o
  transferencia; máx. 100).
- **Aviso de tope** por venta o de pendientes si el carrito o la cola lo superan; **«Cobrar en
  contingencia»** queda deshabilitado con tope excedido, cola llena o pago inválido. Al cobrar:
  toast **«Venta de contingencia CONT-… registrada (pendiente de sincronizar).»**, limpia el
  carrito y abre el **comprobante**.
- **«Salir de contingencia»:** con pendientes, toast **«Sincroniza las N ventas pendientes antes de
  salir de contingencia.»** y **no** sale; con cola vacía limpia el estado y navega a `/pos`.
- **Auto-sync** al volver la conexión y al montar la pantalla si está online.

### 7.3 Armar el carrito

1. Busque el artículo por **nombre, código o código de barras** en el buscador (filtra el catálogo
   cacheado; no consulta al servidor).
2. Pulse la tarjeta del artículo: se agrega **1 unidad**. Repita o use **+ / −** en el carrito.
3. Revise **Subtotal**, **IVA** y **Total**. El cálculo usa el **precio y la tasa del snapshot**
   (sin descuentos); el IVA es el del indicador del artículo (por defecto **13 %**).
4. No hay cliente que elegir: la venta va siempre al **cliente de contingencia**. No se aplican
   **puntos, cupones, regalos** ni **descuentos**; no hay **propina**, **delivery**, **QR** ni
   **crédito/abono**.

### 7.4 Pagar: un solo pago, efectivo con vuelto, tarjeta o transferencia

- **Efectivo (siempre permitido):** escriba en **«Recibido (Bs)»** lo que entrega el cliente (p.
  ej. `120,00` para un total de `100,00`). El POS muestra **«Vuelto»** = `recibido − total` (p. ej.
  `20,00`); no permite un recibido menor que el total: **`El efectivo recibido (Bs X) no puede ser
  menor que el total (Bs Y).`**; si no es un número válido: `El efectivo recibido debe ser un
  número mayor o igual que el total (Bs 100,00).`. El pago que se declara es
  `{method:'cash', amount: total, cashReceived: recibido}`; el **vuelto** se calcula al centavo
  (`round2(cashReceived − amount)`).
- **Tarjeta (si `allowCard`):** `{method:'card', amount: total, reference?}`; sin vuelto ni
  `cashReceived`. La referencia es **opcional** (máx. 100; si se excede: `La referencia no puede
  superar los 100 caracteres.`); si no se escribe, el backend guarda `card` como referencia, como
  en el POS normal.
- **Transferencia (si `allowTransfer`):** `{method:'transfer', amount: total, reference?}`; sin
  vuelto; referencia opcional.
- Si el método no está permitido, el POS lo oculta y, si se envía por API, el backend responde
  **`PAYMENT_NOT_ALLOWED`** con `El método de pago <method> no está permitido en contingencia.`
  (`card` o `transfer`). El POS puede avisar `La configuración de contingencia no permite el pago
  con tarjeta.` / `... por transferencia.`.
- **Un solo pago por venta.** No se puede mezclar efectivo + tarjeta ni agregar segunda fila. El
  importe debe ser **exactamente** el total (`amount == totals.total`, tolerancia ±0,001); si no,
  **`PAYMENT_MISMATCH`** (`El importe del pago no coincide con el total de la venta de
  contingencia.`). En efectivo, `cashReceived` debe ser numérico y `>= amount`; si no,
  `PAYMENT_MISMATCH` (`El efectivo recibido es obligatorio y debe ser un número mayor o igual al
  total.` / `El efectivo recibido no puede ser menor que el total de la venta.`). Un método que no
  sea `cash`/`card`/`transfer` o un pago mal formado también da `PAYMENT_MISMATCH` (`El método de
  pago no es válido para contingencia (efectivo, tarjeta o transferencia).`).

**Reglas del tope y de la cola (en el POS):**

- **Tope por venta** (`maxOfflineSaleAmount > 0`): si `total` lo supera, el POS **no deja cobrar**:
  **`La venta supera el tope permitido para contingencia (Bs X).`** (pantalla: `Bs 200,00`); el
  backend, por API, responde **`LIMIT_EXCEEDED`** (`La venta supera el tope permitido para
  contingencia (Bs 200.00).`). `0` = sin tope. El tope es **por venta**, no acumulado.
- **Tope de pendientes** (`maxPendingSales`, 1..500): si la cola de la terminal ya tiene ese número
  de ventas pendientes/conflictos, el POS **no deja cobrar** otra: **`Se alcanzó el máximo de N
  ventas pendientes de contingencia. Sincroniza la cola antes de registrar otra venta.`** Lo aplica
  el POS (el backend no recibe la cola).
- **Antigüedad** (`maxOfflineAgeHours`): no bloquea el cobro; se evalúa **al sincronizar**
  (`EXPIRED`, solo descartable). **Numeración**: si la secuencia diaria supera **9999**, el POS
  muestra **«Se agotó la numeración de contingencia del día.»** y no permite cobrar hasta el día
  siguiente (o cambiar de terminal).
- **Carrito vacío:** `Agrega al menos un artículo para cobrar en contingencia.`.

### 7.5 Cobrar y obtener el comprobante

Al pulsar **«Cobrar en contingencia»**: el POS valida carrito no vacío, tope por venta, tope de
pendientes, pago y vuelto, y que la contingencia siga habilitada/armada; genera el **`offlineCode`**
y el **`clientUuid`**; guarda la venta en la **cola local** como **`PENDING`** con su snapshot (si
el navegador no puede guardar: `No se pudo guardar la venta en este navegador (almacenamiento lleno
o bloqueado).` y **no** da la venta por cobrada); muestra el toast **«Venta de contingencia CONT-…
registrada (pendiente de sincronizar).»**; limpia el carrito y abre el **modal «Comprobante de
contingencia»**.

El **comprobante** se puede **«Imprimir»** (abre una ventana con el HTML autocontenido; si el
navegador la bloquea: `No se pudo abrir la ventana de impresión. Habilita las ventanas emergentes e
inténtalo de nuevo.`) o **«Cerrar»**. Para **guardar como PDF**, use **«Guardar como PDF»** en el
diálogo de impresión (el modal lo recuerda: *«Usa «Guardar como PDF» en el diálogo de impresión
para conservar una copia.»*). Si falla la impresión: `No se pudo imprimir el comprobante. Inténtalo
de nuevo.`. La venta sigue en la cola y se ve con **«Ver comprobante»**.

**Contenido del comprobante** (HTML autocontenido, sin red): título **`COMPROBANTE DE CONTINGENCIA
— no es factura`**, subtítulo **`Documento no fiscal · pendiente de facturación`**; **Código de
contingencia** (`CONT-…`), **Fecha** (`dd/mm/yyyy hh:mm` local), **Terminal**, **Cajero**, **Cliente
de contingencia**; líneas **Cant. / Descripción / P. unitario / Importe**; **Subtotal**, **IVA**,
**Total** (`Bs …`); **Pago: Efectivo** + **Recibido: Bs …** + **Vuelto: Bs …** (efectivo) o
**Pago: Tarjeta / Transferencia** + **Referencia: …** si se escribió; leyendas **`Factura pendiente
de emisión; se emitirá al sincronizar.`** y **`Este comprobante no es una factura fiscal.`**.

> **El comprobante no es un documento fiscal.** No lleva número de factura ni serie; sirve como
> constancia de la venta y del pago. La **factura** se emite recién al sincronizar; entregue el
> comprobante y, cuando la factura exista, imprima la factura desde el POS (Facturas) o desde la
> venta sincronizada.

### 7.6 Ver y gestionar «Ventas pendientes»

En `/pos-contingency` (**«Ventas pendientes (N)»**) y en la cola local de `/pos-offline` la lista
compartida muestra las ventas `PENDING` y en `CONFLICT`: **código**, estado local **`Pendiente`** /
**`Conflicto`**, hora, total, medio (**Efectivo**/**Tarjeta**/**Transferencia**) y el mensaje de
conflicto o error; resumen **`N venta(s) pendiente(s) · M conflicto(s) · Bs X`**; vacío:
**`No hay ventas pendientes.`**. Acciones por venta:

- **«Reintentar»** / **«Sincronizar ahora»**: reintenta la venta o la cola de la terminal
  (deshabilitado offline o mientras sincroniza).
- **«Ver comprobante»**: reabre el comprobante local.
- **«Aceptar precio (supervisor)»**: para `PRICE_CHANGED` / `TAX_CHANGED` (§9.2); abre el modal
  (**Usuario del supervisor**, **Contraseña**) y reenvía **esa** venta con `acceptSnapshotPrice:
  true`.
- **«Reasignar a caja abierta (supervisor)»**: para `SESSION_CLOSED` (§9.3); usa el `openSessionId`
  detectado por el servidor. Si no hay caja abierta detectada: botón deshabilitado con `No hay una
  caja abierta detectada para reasignar esta venta. Ábrela o reintenta la sincronización.`; si está
  offline, también deshabilitado.
- **«Descartar (supervisor)»**: para cualquier conflicto (§9.4); pide **Motivo del descarte**
  (obligatorio) y credenciales de supervisor; si está offline, avisa que hay que conectarse.

Los errores de supervisor (`SUPERVISOR_REQUIRED`, `SUPERVISOR_INVALID`, `SUPERVISOR_FORBIDDEN`) se
muestran en el modal (no se cierra la venta) con los literales del backend (§9.1 y §17). El modal de
supervisor tiene títulos **`Aceptar precio de contingencia`**, **`Reasignar a caja abierta`** y
**`Descartar venta de contingencia`**; botones **Cancelar** / **Autorizar** (`Verificando...`
mientras valida).

---

## 8. Sincronización

### 8.1 Cuándo y cómo se sincroniza

- **Automática:** al volver la conexión (evento `online`), al abrir el POS y al abrir o montar la
  contingencia si hay pendientes y está online. No bloquea la UI, no se repite en paralelo y un
  fallo de red **no** marca conflicto: la venta queda `PENDING` para reintentar.
- **Manual:** **«Sincronizar»** en el POS (banner de pendientes), en `/pos-contingency`, en cada
  venta (**«Reintentar»** / **«Sincronizar ahora»**) o en `/pos-offline` (**«Sincronizar ahora»**
  por terminal; **«Sincronizar todas»** si hay colas de más de una terminal y hay red).
- **Al salir o cambiar de terminal:** el POS **bloquea** salir de contingencia, cambiar de
  terminal o cerrar caja si la terminal tiene ventas pendientes en este navegador.

**Lotes.** `POST /pos/offline/sync` con `{terminalId, sales: [...]}`: `sales` entre **1 y 50**
(400 `El lote de sincronización debe tener entre 1 y 50 ventas.`). Cada venta lleva `clientUuid`,
`offlineCode`, `soldAt`, `sessionId`, `items`, `totals`, `payment` y, si aplica,
`acceptSnapshotPrice`, `reassignSession`, `supervisor`, `reason`. El request exige configuración
**habilitada** (400 `La contingencia offline no está habilitada en el POS.`) y **cliente** (400
`Falta configurar el cliente de contingencia.`; si el socio ya no está activo, 400 `El cliente de
contingencia no existe o no está activo.`); `terminalId` entero positivo (400 `La terminal POS es
obligatoria.`), existente (400 `La terminal POS no existe.`) y **asignado al actor** (403 `No tiene
permiso para vender en esta terminal POS.`); permiso **`pos:create`**.

**Respuesta.** HTTP **200** con `{serverTime, results[], summary:{synced, conflicts, errors}}`; **los
conflictos/errores de una venta no abortan el lote**:

| `status` | Forma | Significado |
|---|---|---|
| **`SYNCED`** | `{clientUuid, offlineCode, status:'SYNCED', invoiceId, invoiceCode, idempotent}` | Emitida (factura, stock, cobro, asiento, `PosOfflineSale`, auditoría) o ya sincronizada (`idempotent: true`, misma factura) |
| **`CONFLICT`** | `{clientUuid, offlineCode, status:'CONFLICT', conflict:{code, message, details?}}` | No se emitió por una regla de negocio; queda en la cola como `CONFLICT` (§9) |
| **`ERROR`** | `{clientUuid, offlineCode, status:'ERROR', message}` | Fallo inesperado de esa venta (sin stack); queda **pendiente** para reintentar; el lote sigue |

El POS aplica: `SYNCED` → quita la venta de la cola y registra el último sync; `CONFLICT` → la deja
`CONFLICT` con su conflicto y `attempts+1`; `ERROR`/red → la deja `PENDING` con `lastError` y
`attempts+1`. El resumen (`offlineSyncToast`) es **`N venta sincronizada · factura FVE-…`** (o `N
ventas sincronizadas · facturas A, B y K más`), y si quedan, **`· M conflicto pendiente`** y **`· K
venta con error`**; solo errores: **`No se pudieron sincronizar N ventas. Revisa la conexión e
inténtalo de nuevo.`**; sin nada que enviar no hay toast; offline a mano: **`Sin conexión: no se
pueden sincronizar las ventas de contingencia.`**; sync en curso: **`Ya hay una sincronización en
curso. Inténtalo de nuevo en unos segundos.`**; fallo de envío: **`No se pudo enviar la venta de
contingencia. Revisa la conexión e inténtalo de nuevo.`**; venta fuera de cola: **`La venta ya no
está en la cola local.`**.

### 8.2 Idempotencia y doble envío

- Reenviar una venta ya sincronizada (doble clic, reintento tras timeout, dos pestañas) devuelve
  **`SYNCED`** con **`idempotent: true`** y la **misma** `invoiceId`/`invoiceCode`: **no** se crea
  otra factura ni se mueve stock/cobro/asiento/auditoría dos veces.
- Dos envíos **concurrentes** de la misma venta: el unique `(tenantId, clientUuid)` hace que uno
  gane y el otro devuelva la existente como `SYNCED` `idempotent: true`.
- Un **`offlineCode`** usado por **otro** `clientUuid` devuelve **`CONFLICT OFFLINE_CODE_DUPLICATED`**:
  esa venta no se emite; se descarta con supervisor o se corrige la causa antes de reintentar.
- Una venta **`DISCARDED`** reenviada devuelve **`CONFLICT DISCARDED`** (no se emite nunca). El
  descarte es idempotente: repetir `POST /pos/offline/sales/discard` sobre una ya descartada
  devuelve `{discarded:true, clientUuid, offlineCode, idempotent:true}`.
- La venta se guarda en `PosOfflineSale` **en la misma transacción** que la factura: no hay
  «factura sin mapeo» ni «mapeo sin factura». Si la emisión falla por otra causa, se revierte todo
  y la venta queda `PENDING`/`ERROR` para reintentar.

### 8.3 Qué valida el backend por venta (orden)

El backend procesa cada venta con el **motor único** y en este orden (el primer fallo es el
resultado). `CONFLICT` deja la venta como conflicto; `ERROR` la deja `PENDING` con `lastError` (se
reintenta). En la práctica el POS genera payloads válidos; los `ERROR` típicos son fallos
inesperados o de red.

1. **Idempotencia y duplicados**: `PosOfflineSale` por `clientUuid` → `SYNCED` `idempotent:true` /
   `DISCARDED` → `CONFLICT DISCARDED`; `offlineCode` de otro `clientUuid` →
   `OFFLINE_CODE_DUPLICATED`. Un `clientUuid` inválido (no texto de 8..64) → **`ERROR`**
   `La venta de contingencia no tiene un clientUuid válido (8 a 64 caracteres).`.
2. **Formato y fecha**: `offlineCode` debe cumplir `^CONT-[A-Z0-9][A-Z0-9-]{2,60}$` (si no,
   `INVALID_OFFLINE_CODE`); `soldAt` válido (si no, `INVALID_SOLD_AT`: `La fecha de venta de
   contingencia no es válida.`) y no futuro (> 5 min → `INVALID_SOLD_AT`: `La fecha de venta de
   contingencia no puede ser futura.`); antigüedad > `maxOfflineAgeHours` (si > 0) →
   `EXPIRED` (`details:{hours, soldAt}`).
3. **Ítems**: si `items` no es lista no vacía → **`ERROR`** `La venta de contingencia no incluye
   artículos.`; `itemId` inválido → `CONFLICT TOTALS_MISMATCH` (`Los importes o cantidades de la
   venta de contingencia no son válidos.`). Los artículos deben existir, estar activos, ser
   `canBeSold`, **simples** (no kit, `trackingType = NONE`) y no ser el de envío de delivery; si no
   → `ITEM_UNAVAILABLE` (`El artículo <code> ya no está disponible para vender.`,
   `details:{itemId, code}`). Cantidades finitas `> 0`; importes finitos `>= 0` con ≤2 decimales.
4. **Aritmética declarada (anti-tamper)**: recalcula cada línea con `calcLineWithIndicator` desde
   `price`, `taxRate`, `isInclusive`, `calculationMethod` y `quantity`, y comprueba
   `lineSubtotal`/`taxAmount`/`lineTotal` (tolerancia 0,01) y que `totals` = Σ líneas (tolerancia
   0,01) → si no, `TOTALS_MISMATCH` (`Los totales de la venta de contingencia no cuadran con sus
   líneas.`; `details:{reason:'ARITHMETIC_MISMATCH'|'INVALID_LINE'|'INVALID_TOTALS', lines?,
   declaredTotals?, computedTotals?}`; para una forma inválida, `Los importes o cantidades de la
   venta de contingencia no son válidos.`).
5. **Tope**: `maxOfflineSaleAmount > 0` y `totals.total > maxOfflineSaleAmount` →
   `LIMIT_EXCEEDED` (`La venta supera el tope permitido para contingencia (Bs <tope>).`,
   `details:{total, max}`).
6. **Pago**: método en `{cash, card, transfer}` y permitido (`allowCard`, `allowTransfer`; si no,
   `PAYMENT_NOT_ALLOWED`); `amount == totals.total` (±0,001) y, en efectivo, `cashReceived`
   numérico `>= amount` (si no, `PAYMENT_MISMATCH`); `change = round2(cashReceived − amount)`; en
   tarjeta/transferencia `cashReceived` se ignora; `reference` se recorta a 100.
7. **Precio/tasa vigentes**: `pricePosCartLine` por línea para el cliente de contingencia, sin
   descuentos, sin `taxIndicatorId` en línea y sin override; compara con lo declarado:
   - `PRICE_CHANGED` si cambió el precio de línea **o** hay descuento automático vigente **o** los
     importes de línea no coinciden (tolerancia 0,01), con `details:{lines:[…declared/current…],
     declaredTotals, currentTotals}`;
   - **precedencia**: si cambia precio/descuento → `PRICE_CHANGED` **aunque también cambie la
     tasa**; si solo cambia el indicador/tasa (id, `taxRate`, `isInclusive`, `calculationMethod`)
     → `TAX_CHANGED` **aunque los importes con IVA difieran**, con `details:{lines:[…]}`;
   - si ambos coinciden → se emite normal, sin override;
   - **`acceptSnapshotPrice: true`** solo aplica si hay `PRICE_CHANGED` o `TAX_CHANGED`: exige
     **supervisor** (`pos:supervisor` + `sales:price-override`); si el indicador declarado ya no
     existe o está inactivo → `TAX_CHANGED` con `El indicador fiscal del snapshot ya no está
     activo; no se puede aceptar el precio de contingencia.` (solo descartar). Aceptado: factura
     con `items[].priceOverride = true`, `price = declarado.price`, `priceOverrideReason =
     'Contingencia <offlineCode>: precio del snapshot'`, `taxIndicatorId = declarado.taxIndicatorId`,
     mismo `supervisor` y **sin descuentos**; `soldAt`/`offlineCode` en la traza offline. Si no
     hubo cambio, `acceptSnapshotPrice` se **ignora** y se emite normal (no pide supervisor).
8. **Sesión**: `targetSessionId = reassignSession ? sale.sessionId : (sale.sessionId ?? null)`;
   `sessionId` obligatorio (si falta → `SESSION_CLOSED`: `La venta no indica su sesión de caja.`);
   la sesión debe existir, ser de la **terminal** y estar **OPEN** (si no, `SESSION_CLOSED`:
   `La sesión de caja de la venta está cerrada; ábrela o reasígnala a la caja abierta con
   supervisor.` con `details:{sessionId, openSessionId, reason}`; `reason` `CLOSED`/`NOT_FOUND`/
   `OTHER_TERMINAL`). Con **`reassignSession: true`** se exige supervisor (`pos:supervisor`; si
   falta → `SUPERVISOR_REQUIRED`: `Reasignar la sesión de caja requiere autorización de
   supervisor.`) y `sale.sessionId` es la **caja abierta destino** (OPEN y de la terminal); si no,
   `SESSION_CLOSED`.
9. **Stock** (solo `trackStock`): almacén de la terminal (o el que resuelva `createInvoice`);
   cantidades por `itemId`; `computeStockAvailable`/`validateWarehouseStock` → si lo solicitado
   supera lo disponible, `STOCK_INSUFFICIENT` (`Stock insuficiente para sincronizar la venta:
   <code> (disponible X, solicitado Y).`, cantidades sin ceros de cola; `details.lines[]` con
   `itemId`, `code`, `available`, `requested`, `warehouseId`). **No se permite stock negativo.** Si
   `createInvoice` falla por stock, el sync lo mapea a `STOCK_INSUFFICIENT`.
10. **Emisión**: `createInvoice(tenantId, payload, createdById, offline)` con el cliente de
    contingencia, `posSessionId = targetSessionId`, `warehouseId`, `items` normales o con override,
    `payments:[{method, amount: totals.total, cashReceived (efectivo), reference}]`, `supervisor`
    (solo si se aceptó), `isReserve:false`; y `offline` con `clientUuid`, `offlineCode`, `soldAt`,
    `terminalId`, `sessionId: targetSessionId`, `reassigned`, `acceptedSnapshotPrice`,
    `authorizedById`, `reason` y el snapshot saneado. La fila `PosOfflineSale` y `POS_OFFLINE_SYNC`
    se crean **dentro de la transacción**. Si la factura emitida no coincide con los totales
    declarados → `ERROR` (`Los totales de la venta de contingencia no coinciden con la factura
    emitida.`); error de permisos de la emisión → `CONFLICT FORBIDDEN` (`No tiene permiso para
    vender en esta terminal POS.`); fallo inesperado → `ERROR` (mensaje o `Error interno al
    sincronizar la venta de contingencia.`).
11. **Resultado y auditoría**: `SYNCED` con `invoiceId`/`invoiceCode`; `POS_OFFLINE_SYNC` `CREATE`
    por venta sincronizada; `POS_OFFLINE_DISCARD` `CREATE` por descarte (sin duplicar la auditoría
    de la factura).

> **Regla de motor único:** el precio, la tasa, el stock, la factura, la caja y el asiento los
> resuelve el **mismo motor** que el POS normal. El sync **no** tiene una segunda fórmula: recalcula
> la aritmética declarada y compara contra el presente.

---

## 9. Conflictos y resolución

Un **conflicto** es una venta que el backend **no emite** por una regla de negocio: queda en la
cola local como `CONFLICT`, con su **código**, **mensaje** y **detalle**; no se pierde ni se borra.
El lote sigue con las demás. Se resuelve **reintentando** (si la causa se corrigió), **aceptando el
snapshot con supervisor**, **reasignando la caja con supervisor** o **descartando con supervisor**.
`ERROR` y los fallos de red **no** son conflicto: quedan `PENDING` y se reintentan. El POS muestra
el `conflict.message` del backend; si no viniera, usa su mensaje de respaldo por código (§17.5).

### 9.1 Tabla completa de conflictos y resultados

| Código | Mensaje (literal del backend) | Causa típica | ¿Se resuelve con supervisor? | Permiso | Resultado / qué hacer |
|---|---|---|---|---|---|
| **`PRICE_CHANGED`** | `El precio o descuento de la venta cambió desde que se tomó el snapshot; requiere autorización de supervisor para aceptar el precio de contingencia o descartar la venta.` | El precio del artículo o un descuento automático cambió entre el snapshot y el sync | **Sí** — «Aceptar precio (supervisor)» (`acceptSnapshotPrice:true`) o **descartar** | `pos:supervisor` **+** `sales:price-override` (aceptar); `pos:supervisor` (descartar) | Aceptar → factura al **precio del snapshot** (`priceOverride`, motivo `Contingencia <offlineCode>: precio del snapshot`), traza/audit; descartar → `DISCARDED` sin factura (§9.2, §9.4) |
| **`TAX_CHANGED`** | `El indicador fiscal de la venta cambió desde el snapshot; requiere supervisor para aceptar el snapshot o descartar la venta.` | El indicador fiscal del artículo cambió (tasa/`isInclusive`/`calculationMethod`/id) | **Sí**, si el indicador del snapshot **sigue activo**; si no, **solo descartar** (`El indicador fiscal del snapshot ya no está activo; no se puede aceptar el precio de contingencia.`) | `pos:supervisor` **+** `sales:price-override` (aceptar); `pos:supervisor` (descartar) | Igual que `PRICE_CHANGED`: aceptar snapshot con el indicador declarado o descartar (§9.2) |
| **`STOCK_INSUFFICIENT`** | `Stock insuficiente para sincronizar la venta: <code> (disponible X, solicitado Y).` | Al sincronizar no alcanza el stock físico del almacén (no se permite negativo) | **No** para reintentar: se **corrige el stock** (ajuste/entrada) y se pulsa **«Reintentar»**; si no se puede, **descartar con supervisor** | `pos:create` (reintentar); `pos:supervisor` (descartar) | Ajustar/ingresar stock y reintentar → `SYNCED`; o descartar → `DISCARDED` (§11) |
| **`SESSION_CLOSED`** | `La sesión de caja de la venta está cerrada; ábrela o reasígnala a la caja abierta con supervisor.` (o `La venta no indica su sesión de caja.`) | La sesión abierta cacheada se cerró (desde otra pantalla/terminal) antes del sync; o la sesión no es de la terminal / no existe | **Sí** — «Reasignar a caja abierta (supervisor)» si hay sesión `OPEN`; o **descartar** | `pos:supervisor` (reasignar y descartar) | Reasignar (`reassignSession:true`, `sessionId` destino) → factura/cobro en la sesión destino; o descartar (§9.3, §10) |
| **`ITEM_UNAVAILABLE`** | `El artículo <code> ya no está disponible para vender.` | El artículo se desactivó, dejó de ser vendible, pasó a kit/lote/serie o es el de envío de delivery | **Solo descartar** (no se puede aceptar) | `pos:supervisor` | Descartar con motivo (`DISCARDED`); no hay reintento útil. Si fue un error de datos, corregir el maestro y volver a vender online |
| **`LIMIT_EXCEEDED`** | `La venta supera el tope permitido para contingencia (Bs <tope>).` | El total enviado supera `maxOfflineSaleAmount` (p. ej. el tope se bajó después, o se llamó por API) | **Solo descartar** | `pos:supervisor` | Descartar; revisar el tope en `/pos-offline`. En el POS el tope ya bloquea el cobro |
| **`EXPIRED`** | `La venta de contingencia supera la antigüedad máxima permitida (N h).` | `ahora − soldAt` supera `maxOfflineAgeHours` (N > 0) | **Solo descartar** | `pos:supervisor` | Descartar con motivo; detalle `{hours, soldAt}`; con `0` no aplica |
| **`TOTALS_MISMATCH`** | `Los totales de la venta de contingencia no cuadran con sus líneas.` (o `Los importes o cantidades de la venta de contingencia no son válidos.` si la forma no es válida) | Tamper o corrupción: los importes declarados no coinciden con el recálculo | **Solo descartar** | `pos:supervisor` | Descartar; revisar la cola (posible edición manual del `localStorage`) y reportar |
| **`PAYMENT_MISMATCH`** | `El importe del pago no coincide con el total de la venta de contingencia.` / `El efectivo recibido es obligatorio y debe ser un número mayor o igual al total.` / `El efectivo recibido no puede ser menor que el total de la venta.` / `El método de pago no es válido para contingencia (efectivo, tarjeta o transferencia).` | El pago no coincide con el total, el efectivo recibido es menor o el pago no es válido | **Solo descartar** (o corregir la causa si es de datos) | `pos:supervisor` | Descartar; en el POS las validaciones de pago ya bloquean lo común |
| **`PAYMENT_NOT_ALLOWED`** | `El método de pago card no está permitido en contingencia.` (o `… transfer …`) | Se envió tarjeta o transferencia con `allowCard`/`allowTransfer` en `false` | **Solo descartar** | `pos:supervisor` | Descartar (o pedir habilitar el método y volver a vender online) |
| **`INVALID_SOLD_AT`** | `La fecha de venta de contingencia no es válida.` / `La fecha de venta de contingencia no puede ser futura.` | `soldAt` no es fecha válida o es futura (> 5 min adelantada) | **Solo descartar** | `pos:supervisor` | Descartar; revisar el reloj del equipo (la venta se fecha con la hora local del navegador) |
| **`INVALID_OFFLINE_CODE`** | `El código de contingencia no tiene un formato válido (CONT-…).` | El `offlineCode` no cumple `^CONT-[A-Z0-9][A-Z0-9-]{2,60}$` | **Solo descartar** | `pos:supervisor` | Descartar; no editar el código de la cola a mano |
| **`OFFLINE_CODE_DUPLICATED`** | `El código de contingencia ya está registrado para otra venta.` | Otro `clientUuid` ya usó el mismo `offlineCode` | **Solo descartar** | `pos:supervisor` | Descartar la duplicada y revisar la secuencia (dos equipos con la misma terminal) |
| **`DISCARDED`** | `La venta fue descartada con supervisor.` | La venta ya fue descartada en el servidor y se reenvía | No aplica | — | No reintentar: quitarla de la cola; no hay factura |
| **`SUPERVISOR_REQUIRED`** | `Aceptar el precio de contingencia requiere autorización de supervisor.` (aceptar) / `Reasignar la sesión de caja requiere autorización de supervisor.` (reasignar) | Se pidió aceptar o reasignar sin credenciales de supervisor | — | — | Pedir credenciales de un supervisor con el permiso; reintentar la acción |
| **`SUPERVISOR_INVALID`** | `Credenciales del supervisor inválidas` | Usuario o contraseña incorrectos, o supervisor inactivo | — | — | Reingresar credenciales; llamar a otro supervisor |
| **`SUPERVISOR_FORBIDDEN`** | `El usuario no tiene permisos de supervisor de caja` (falta `pos:supervisor`); al aceptar sin `sales:price-override`: `El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).` | El supervisor no tiene `pos:supervisor`, o le falta `sales:price-override` para aceptar | — | — | Llamar a un supervisor con el permiso o a un admin `*:*` |
| **`FORBIDDEN`** | `No tiene permiso para vender en esta terminal POS.` | `createInvoice` rechazó la emisión por terminal no asignada al actor | — | — | Verificar la terminal asignada |
| **`ERROR`** | `message` del error (sin stack): p. ej. `Error interno al sincronizar la venta de contingencia.`, `La venta de contingencia no incluye artículos.`, `La venta de contingencia no tiene un clientUuid válido (8 a 64 caracteres).`, `Los totales de la venta de contingencia no coinciden con la factura emitida.`, `La venta POS requiere un almacén (warehouseId)` | Fallo inesperado de esa venta, payload sin ítems/`clientUuid`, descuadre de la factura emitida o almacén no resoluble | No | — | La venta queda **`PENDING`** con `lastError`; **reintentar**; si persiste, avisar al supervisor y revisar los logs (`requestId`). Un `NO_ITEMS`/`INVALID_CLIENT_UUID` no se arregla reintentando: corregir la cola o descartar con supervisor |

> **`SYNCED` no es conflicto.** Si un resultado llega `SYNCED`, la venta se quita de la cola aunque
> haya sido un reenvío (`idempotent: true`). Si un `CONFLICT` llega por una venta ya descartada
> (`DISCARDED`), se quita de la cola: el servidor ya no la va a emitir.

### 9.2 Aceptar el precio de contingencia (supervisor)

Con **`PRICE_CHANGED`** o **`TAX_CHANGED`** (y el indicador del snapshot activo), un **supervisor**
con **`pos:supervisor` + `sales:price-override`** (o admin `*:*`) puede autorizar la factura a los
**precios y la tasa del snapshot**:

1. Pulse **«Aceptar precio (supervisor)»**; en el modal (**Aceptar precio de contingencia**) escriba
   **Usuario del supervisor** y **Contraseña** (no las del cajero). El modal avisa: *«Ingresa las
   credenciales de un supervisor con pos:supervisor y sales:price-override. La factura se emitirá
   con los precios e impuestos del snapshot de contingencia y quedará registrada a su nombre.»*.
2. El POS reenvía **esa** venta con `acceptSnapshotPrice: true`, `supervisor` y el motivo
   (`Contingencia <offlineCode>`); si se acepta, pasa a `SYNCED` con su **factura** y sale de la
   cola.
3. La factura se emite con `items[].priceOverride = true`, `price = declarado.price`,
   `priceOverrideReason = 'Contingencia <offlineCode>: precio del snapshot'`,
   `taxIndicatorId = declarado.taxIndicatorId`, el mismo `supervisor` y **sin descuentos**;
   `soldAt`/`offlineCode` en la traza offline. `POS_OFFLINE_SYNC` guarda `acceptedSnapshotPrice:
   true`, `authorizedById` y `reason` `Acepta precio de contingencia (<offlineCode>)` (el POS envía
   además `reason` `Aceptación del precio de contingencia (<offlineCode>).`); la factura puede llevar
   su traza `priceOverrides`.
4. Sin `sales:price-override` → **`SUPERVISOR_FORBIDDEN`**; sin credenciales →
   **`SUPERVISOR_REQUIRED`**; inválidas → **`SUPERVISOR_INVALID`**. Si el indicador del snapshot
   ya no está activo → `TAX_CHANGED` (solo descartar). Si no hubo cambio de precio/tasa,
   `acceptSnapshotPrice` se ignora (no pide supervisor).

> **Regla:** sin supervisor, la venta **no** se emite a un precio o tasa distintos del vigente. El
> supervisor que acepta queda registrado (`authorizedById`); no se puede «negociar» un precio
> distinto del declarado.

### 9.3 Reasignar a la caja abierta (supervisor)

Con **`SESSION_CLOSED`** y una **caja abierta** en la terminal (`details.openSessionId`):

1. Si está offline o no hay caja abierta detectada, el botón queda deshabilitado con **`No hay una
   caja abierta detectada para reasignar esta venta. Ábrela o reintenta la sincronización.`**.
2. Pulse **«Reasignar a caja abierta (supervisor)»** y escriba **Usuario del supervisor** y
   **Contraseña** de un supervisor con **`pos:supervisor`** (o admin `*:*`). El modal avisa:
   *«Ingresa las credenciales de un supervisor con pos:supervisor. La venta se emitirá en la caja
   abierta de la terminal que elijas como destino.»*.
3. El POS reenvía **esa** venta con `sessionId` = la **caja abierta destino**,
   `reassignSession: true` y el `supervisor`.
4. Si se acepta: factura, stock, cobro y asiento en la **sesión destino**; la venta pasa a
   `SYNCED` y sale de la cola. `POS_OFFLINE_SYNC` guarda `reassignedSession: true`,
   `authorizedById` y `reason` `Reasignación de sesión de caja (<sessionId>)` (el POS envía además
   `reason` `Reasignación a la caja abierta (<offlineCode>).`); la `PosOfflineSale` queda con la
   sesión destino.
5. Si no hay caja abierta (o la sesión no está `OPEN`/no es de la terminal) → `SESSION_CLOSED`:
   abra una caja y reintente, o **descarte** con supervisor. Sin supervisor →
   `SUPERVISOR_REQUIRED`/`SUPERVISOR_FORBIDDEN`.

> **La caja original no se reabre.** El arqueo de la sesión cerrada queda congelado sin la venta;
> la reasignada entra al **esperado de la sesión destino**. Si se cobró en efectivo, el efectivo ya
> estaba en el cajón: concílielo en el cierre de la sesión destino (§10).

### 9.4 Descartar con supervisor

El **descarte** vale para cualquier conflicto que no se pueda o no se quiera resolver por las vías
anteriores (o cuando el POS/backend indica que solo se puede descartar). **No es un borrado local a
ciegas**: se valida y audita en el servidor.

1. Pulse **«Descartar (supervisor)»**. En el modal (**Descartar venta de contingencia**, aviso:
   *«Ingresa las credenciales de un supervisor con pos:supervisor y el motivo del descarte. La venta
   quedará registrada como descartada en el servidor, sin factura.»*) escriba el **Motivo del
   descarte** y las credenciales de un supervisor con **`pos:supervisor`** (o admin `*:*`). Si el
   motivo está vacío: **`El motivo del descarte es obligatorio.`**; si está offline, el POS avisa
   que hay que conectarse.
2. El POS llama `POST /pos/offline/sales/discard` con `{clientUuid, offlineCode, reason, supervisor,
   snapshot}` (`terminalId` opcional; el `snapshot` es la venta local; máx. 64 KB) y, si responde
   **200** `{discarded: true, …}` (también la creación responde 200; los conflictos son 409),
   **quita la venta de la cola** y muestra el toast **`Venta de contingencia CONT-… descartada con
   supervisor.`**.
3. En el servidor: si la venta no existía, crea `PosOfflineSale` **`DISCARDED`** (sin factura,
   `syncedAt: null`, `invoiceId: null`, con motivo, `authorizedById`, `payload` del snapshot
   saneado) y audita **`POS_OFFLINE_DISCARD`** (`CREATE`). Si ya estaba `DISCARDED`, responde
   `{discarded:true, clientUuid, offlineCode, idempotent:true}`. Si ya estaba **`SYNCED`** → **409**
   `La venta ya fue sincronizada (factura <code>); no se puede descartar.`; si el `offlineCode` es
   de otro `clientUuid` → **409** `El código de contingencia ya está registrado para otra venta.`;
   si el motivo supera 200 → **400** `El motivo del descarte no puede superar los 200 caracteres.`;
   si faltan `clientUuid`/`offlineCode` válidos → **400** `Los datos de la venta a descartar
   (clientUuid y offlineCode) son obligatorios.`; si el snapshot supera 64 KB → **400** `El
   snapshot de la venta de contingencia es demasiado grande (máximo 64 KB).`. El supervisor se
   valida **antes** que el motivo (400 sin credenciales, 401 inválidas, 403 sin `pos:supervisor`).
4. Reenviar una venta descartada devuelve **`CONFLICT DISCARDED`** (`La venta fue descartada con
   supervisor.`); no se emite nunca. El descarte **no** crea factura, no mueve stock, no toca caja
   y no genera asiento. En la lista del servidor queda **Descartada** con su motivo y autorizador
   (`authorizedByName`).

**Qué hacer según el conflicto (resumen):**

| Conflicto | Reintentar | Aceptar snapshot | Reasignar caja | Descartar |
|---|---|---|---|---|
| `PRICE_CHANGED` | **Sí**, si el precio/descuento volvió al snapshot; si no, no cambia solo | **Sí** (supervisor + `sales:price-override`) | No | **Sí** (supervisor) |
| `TAX_CHANGED` | **Sí**, si el indicador volvió al snapshot; si no, no cambia solo | **Sí** si el indicador sigue activo; si no, solo descartar | No | **Sí** (supervisor) |
| `STOCK_INSUFFICIENT` | **Sí**, tras ajustar/ingresar stock | No | No | **Sí** (supervisor) |
| `SESSION_CLOSED` | No (si la sesión sigue cerrada) | No | **Sí**, si hay caja abierta | **Sí** (supervisor) |
| `ITEM_UNAVAILABLE`, `LIMIT_EXCEEDED`, `EXPIRED`, `TOTALS_MISMATCH`, `PAYMENT_MISMATCH`, `PAYMENT_NOT_ALLOWED`, `INVALID_SOLD_AT`, `INVALID_OFFLINE_CODE`, `OFFLINE_CODE_DUPLICATED`, `FORBIDDEN` | No | No | No | **Sí** (supervisor) |
| `DISCARDED` | No | No | No | Ya está descartada: quitar de la cola |
| `ERROR` / red | **Sí** (la venta sigue `PENDING`) | No | No | Solo si persiste y el supervisor lo decide (tras el análisis) |

---

## 10. Caja, arqueo y cierre

**Regla de oro:** en contingencia **no se abre ni se cierra caja** y **no se mueven caja ni
movimientos** del servidor. El **efectivo físico entra al cajón** cuando el cliente paga, pero el
**esperado del servidor solo sube al sincronizar**. La venta pertenece a la **sesión abierta**
cacheada al entrar en contingencia (misma terminal y cajero).

| Momento | Efecto en caja |
|---|---|
| Venta offline en **efectivo** (p. ej. total 100,00; recibido 120,00; vuelto 20,00) | El cajón suma **100,00** netos (entran 120,00, salen 20,00). El **esperado del servidor no cambia** todavía |
| Venta offline con **tarjeta** o **transferencia** | No toca el cajón. El esperado no cambia. Se registrará como cobro no-efectivo al sincronizar |
| **Sincronización** de una venta en efectivo | Se emite la factura y su cobro en la **sesión destino**; el esperado de esa sesión sube **+100,00** (`+cashReceived − vuelto`). Aparece en el desglose por método |
| **Sincronización** de una venta con tarjeta/transferencia | Se registra el `IncomingPayment` (banco) y el esperado **no** cambia; aparece en el desglose por método |
| **Descarte** de una venta en conflicto | No hay factura ni cobro ni movimiento: **no** cambia el esperado de ninguna sesión |
| **Reasignación** de una venta a la sesión abierta | El esperado sube en la **sesión destino**, no en la sesión cerrada original |
| **Cierre de caja** con ventas pendientes | **Bloqueado en el POS** de este navegador; si se cierra desde otra pantalla/terminal, las pendientes quedan `SESSION_CLOSED` y se reasignan o descartan |

**El cierre se bloquea con pendientes.** En **Sesiones POS**, al pulsar **«Cerrar caja»** (o al
abrir el modal de cierre) de una terminal con **cola local pendiente en este navegador**, el POS
**bloquea** el cierre con **«Hay N ventas de contingencia pendientes de sincronizar en esta
terminal; sincronízalas antes de cerrar la caja.»** y **no abre** el modal. La cola es **del
navegador**: desde otro navegador/terminal no se ve; si alguien cierra la caja desde otra pantalla,
las pendientes quedan **`SESSION_CLOSED`** al sincronizar (§9.3) y se reasignan a la caja abierta o
se descartan con supervisor. Tampoco se cambia de terminal con cola pendiente (**«Sincroniza las
ventas de contingencia pendientes antes de cambiar de terminal.»**) ni se sale de contingencia con
pendientes (**«Sincroniza las N ventas pendientes antes de salir de contingencia.»**). Antes de
cerrar: sincronice, resuelva todos los conflictos y confirme que la cola quedó vacía.

**Efecto en el esperado, el arqueo y el desglose.**

- El **esperado** es el del servidor: apertura + efectivo cobrado + movimientos − reembolsos. Una
  venta offline **no** está en el esperado hasta que se sincroniza; **no** se inventa un esperado
  local ni se ajusta a mano.
- Al sincronizar una venta en efectivo de total **100,00** con recibido **120,00**, el cobro queda
  como efectivo de **100,00** (el vuelto es la diferencia): el esperado sube **100,00** y el
  desglose muestra **Efectivo 100,00**. La tarjeta/transferencia no toca el cajón y suma su
  importe al método.
- **Ejemplo de cierre:** apertura **200,00**; en contingencia **2 ventas en efectivo** de **100,00**
  (recibido 120,00; vuelto 20,00) y **1 con tarjeta** de **113,00**. Antes de sincronizar, el
  cierre está bloqueado. Se sincroniza: esperado = `200,00 + 100,00 + 100,00 =` **400,00**; la
  tarjeta no toca el cajón. Si se cuentan **398,00** → diferencia **−2,00**. Desglose **Efectivo
  200,00**, **Tarjeta 113,00**; ventas totales **313,00**.
- **Arqueo ciego:** el cajero no ve el esperado ni la diferencia antes de cerrar; las ventas
  sincronizadas ya están en el arqueo. Con pendientes, el cierre sigue bloqueado.
- **Sincronización tardía:** si una venta se sincroniza **después** de cerrar la sesión original,
  no se reabre el arqueo cerrado: se **reasigna** a la caja abierta (§9.3) o se descarta; el
  efectivo físico se concilia en la sesión destino, no en la cerrada.
- **Diferencias:** se investigan como siempre (vuelto, conteo, cobro no registrado, movimiento
  faltante). Si la causa es una venta de contingencia sin sincronizar, el esperado no la incluye:
  sincronícela y repita el arqueo. La diferencia de caja **no** tiene asiento automático (§12).
- **Corte X / Cierre Z:** mismos bloques; las ventas sincronizadas se ven como ventas POS normales
  en la **sesión destino**. No hay bloque «contingencia» en el X/Z; el detalle está en
  `/pos-offline` → **Ventas de contingencia** (`PosOfflineSale`).
- **Anulación y NC:** solo **online**, sobre la **factura ya emitida** (después de sincronizar) y
  con los flujos de siempre (supervisor, plazo/NC). Una venta en cola no se anula ni acredita: se
  sincroniza o se descarta; una descartada **no** tiene factura que anular.
- **Reasignación y conciliación:** la factura y el cobro quedan en la **sesión destino**; la
  cerrada original no cambia. Si la venta fue en efectivo, ese efectivo ya estaba en el cajón: al
  conciliar el cierre de la sesión destino, cuéntelo y anote la reasignación. Al final del turno
  cruce la **cola local** (vacía), **`/pos-offline` → Ventas de contingencia** (facturas y
  descartes) y el **arqueo/Z**: toda venta `SYNCED` tiene factura; toda `DISCARDED` tiene motivo y
  autorizador.

---

## 11. Stock y kardex

- **No se reserva stock offline.** La venta en contingencia **no** toca inventario hasta que se
  sincroniza; entre la venta offline y el sync **puede haber sobreventa**.
- **Al sincronizar se mueve el stock/kardex con el mismo motor** (`applyOutgoingStock` de
  `createInvoice`): la factura POS es una **FVE directa** (`isReserve: false`), descuenta el
  inventario del **almacén de la terminal** (o el que resuelva el motor) y registra el kardex al
  costo promedio, con su asiento **Dr COGS / Cr Inventario** si la contabilidad está activa.
- **No se permite stock negativo en 2.9.** Si lo solicitado supera lo disponible →
  **`STOCK_INSUFFICIENT`** (`Stock insuficiente para sincronizar la venta: <code> (disponible X,
  solicitado Y).`, `details.lines[]` con `itemId`, `code`, `available`, `requested`,
  `warehouseId`). La venta no se emite y queda en conflicto; **no** hay factura a medias.
- **Cómo se resuelve:** (a) **ajustar/ingresar stock** (entrada, ajuste o conteo; o reponer) y
  **«Reintentar»** → si ya alcanza, `SYNCED`; o (b) **descartar con supervisor** → `DISCARDED`, sin
  movimiento de stock.
- **Servicios:** `isService: true`, `trackStock: false` → no mueven stock ni kardex. **Kits, lote y
  serie** quedan fuera del catálogo. **Reasignación/descarte:** el stock se mueve en la sesión
  destino con la factura; un descarte no mueve stock. La anulación posterior revierte el stock.

**Ejemplo.** `ARROZ-1KG` con **stock disponible 1**; venta de **2 × 50,00 = 100,00** (efectivo,
recibido 120,00, vuelto 20,00). Al sincronizar, `solicitado 2 > disponible 1` →
`Stock insuficiente para sincronizar la venta: ARROZ-1KG (disponible 1, solicitado 2).` Se ingresa
**1 unidad** (disponible **2**) y **«Reintentar»** → `SYNCED`, factura **100,00**, kardex −2, stock
final **0**. Si no se repone, el supervisor **descarta** con motivo: sin factura, sin kardex y sin
asiento.

---

## 12. Contabilidad y tesorería

**Mientras la venta está en la cola local no hay asiento, ni factura, ni stock, ni caja, ni
numeración**; **al sincronizar** se emite la **factura POS estándar** por el **mismo motor**
(`createInvoice`) y, en la **misma transacción**, se crean el stock/kardex, el cobro, el asiento y
la fila `PosOfflineSale`. **No hay cuentas, `EntryType`, mapeos ni migración contable nuevos.**

| Pieza | ¿Genera asiento? | Efecto contable |
|---|---|---|
| **Venta offline en la cola local** / **comprobante de contingencia** (`CONT-…`) | **No** | El comprobante **no es un documento fiscal** ni contable: no crea factura, ni asiento, ni stock, ni caja. Solo existe en el `localStorage`; no consume la serie ni genera numeración legal |
| **Venta sincronizada** (`SYNCED`) — factura `SaleInvoice` | **Sí**, con el motor de siempre | **FVE directa POS normal** (`isReserve: false`): **Dr CxC** (total) / **Cr Ventas (`SALES_REVENUE`)** (neto) + **Cr IVA Débito Fiscal (`TAX_OUTPUT`)** (IVA); si hay inventariables, **Dr COGS / Cr Inventario** al costo promedio. A nombre del **cliente de contingencia**, en la **sesión destino**, con la **serie y numeración correlativa** de siempre |
| **Cobro** | **Sí**, como `IncomingPayment` de siempre | Por el total (`amount = totals.total`): **Dr Caja** (`INCOMING_PAYMENT / CASH`) o **Dr Banco** (`INCOMING_PAYMENT / BANK`, tarjeta y transferencia) / **Cr CxC**. En efectivo, el `PosPayment` guarda `cashReceived` y el vuelto; el esperado sube el neto (`amount` = total) |
| **Aceptación del snapshot** (`PRICE_CHANGED`/`TAX_CHANGED`) | **Sí**, el mismo asiento | Factura al **precio/tasa del snapshot** con `priceOverride = true` y `priceOverrideReason = 'Contingencia <offlineCode>: precio del snapshot'`; el asiento sale de esos importes. **No** hay asiento por el precio vigente ni por la diferencia. Traza en `priceOverrides` y `POS_OFFLINE_SYNC` |
| **Reasignación de caja** (`SESSION_CLOSED`) | **Sí**, el mismo asiento | Factura, cobro y asiento en la **sesión destino**; la cerrada no se reabre ni cambia su arqueo. `reassignedSession: true`, `authorizedById` y motivo en `POS_OFFLINE_SYNC` |
| **Descarte** (`DISCARDED`) | **No** | Sin factura, stock, cobro ni asiento. `PosOfflineSale` `DISCARDED` + `AuditLog` **`POS_OFFLINE_DISCARD`**. Reenviar da `CONFLICT DISCARDED` |
| **Configuración** (`PosOfflineConfig`), catálogo, cola local | **No** | Solo `AuditLog` **`POS_OFFLINE_CONFIG`** (`UPDATE` con `before`/`after`; sin cambios no audita). **No hay asientos offline** |
| **Anulación / NC** de una factura ya sincronizada | **Sí**, con los motores de siempre | Solo **online** y **después** de sincronizar: la anulación revierte factura, cobro, stock/kardex, asiento (y lo que corresponda); la NC reutiliza el motor de NC. No hay anulación ni NC de una venta en cola |
| **Diferencia de caja** | **No automático** | El cierre publica la diferencia; si la empresa decide contabilizarla, es un asiento manual (igual que 2.7) |

**Numeración y trazabilidad.** La **factura** se numera **al sincronizar** con la serie del
terminal (o la del motor) y la numeración correlativa de siempre: **sin huecos ni duplicados**. Un
descarte **no** consume número; dos ventas sincronizadas toman números consecutivos en el orden en
que el backend las procesa. El **`offlineCode`** y el **`clientUuid`** quedan en **`PosOfflineSale`**
(`invoiceId`/`invoiceCode`, `sessionId`, `terminalId`, `cashierId`, `soldAt`, `syncedAt`, `total`,
`currency = settings.baseCurrency`, `authorizedById`, `reason`, `payload` saneado); la factura es
la venta POS normal y **no** lleva columnas ni notas nuevas. La trazabilidad vive en
`PosOfflineSale`, en `AuditLog` (`POS_OFFLINE_SYNC`, `POS_OFFLINE_DISCARD`) y en la auditoría de la
factura. **El comprobante `CONT-…` no entra a los libros de IVA/ventas ni a la serie**; la única
factura es la del backend al sincronizar.

**Fecha de la factura y notas.** La factura usa la **fecha del día del tenant al sincronizar**
(`resolveDocumentDate`), **no** el `soldAt` del snapshot; el `soldAt` queda en
`PosOfflineSale.soldAt` y en las auditorías (`POS_OFFLINE_SYNC`/`POS_OFFLINE_DISCARD`) y **no**
cambia `SaleInvoice.date`. Las `notes` de la factura son las **notas estándar de pago** (`Pago:
…`), sin cambios por offline; la trazabilidad de la contingencia vive en `PosOfflineSale` +
`AuditLog` (no se agregan notas ni columnas a `SaleInvoice`).

**Asientos (fórmulas).** Con IVA 13 % y factura directa:

```
Venta (SaleInvoice POS en moneda local, al sincronizar):
Dr CxC                                      total
  Cr Ventas (SALES_REVENUE)                 neto (base)
  Cr IVA Débito Fiscal (TAX_OUTPUT)         IVA
  [FVE directa con artículos inventariables]
  Dr COGS / Cr Inventario                   costo promedio

Cobro (IncomingPayment; uno, por el total de la factura):
Dr Caja (INCOMING_PAYMENT / CASH)           total        [efectivo]
  o Dr Banco (INCOMING_PAYMENT / BANK)      total        [tarjeta / transferencia]
  Cr CxC                                    total
```

**Ejemplos contables (detalle en §13):** efectivo con vuelto 100,00 (neto 87,00 + IVA 13,00; Dr
Caja 100,00 / Cr CxC 100,00; costo 60,00 → Dr COGS 60,00 / Cr Inventario 60,00; esperado +100,00);
tarjeta 113,00 (neto 100,00 + IVA 13,00; Dr Banco 113,00 / Cr CxC 113,00); transferencia 60,00
(neto 52,20 + IVA 7,80; Dr Banco 60,00 / Cr CxC 60,00); precio aceptado 100,00 (mismo asiento del
efectivo, `priceOverride`, **sin** asiento por la diferencia con el vigente 120,00); descarte (sin
asiento); reasignación (asiento en la sesión 42; esperado 42 = 150,00 + 100,00 = 250,00; la 41 no
cambia).

**Dimensiones automáticas (2026-12-19).** La venta en contingencia se vende **sin** proyecto ni
dimensiones: las reglas de **Configuración de Dimensiones → Automatización** (`POS_SALE`, canal
`POS`) se resuelven **al sincronizar**, con la **fecha del tenant de ese momento** (la misma que
toma la factura sincronizada), no con el `soldAt` del snapshot. La factura emitida recibe
`projectCode`/`dimension1..5` en las líneas y `projectId` de cabecera; el asiento lleva el
proyecto en todas las líneas y las dimensiones solo en las cuentas de resultado. Si un objetivo es
**obligatorio** (matriz **Obligatoriedad**) y ninguna regla lo cubre al sincronizar (o una regla
apunta a un valor inactivo), la sincronización devuelve un resultado **`ERROR`** con el mensaje del
motor y la venta queda **pendiente** (`lastError`) para **reintentar** tras corregir la
parametrización, o para **descartar** con supervisor; **no** es un `CONFLICT` de precio/stock y no
se emite factura ni asiento. El **catálogo y la cola offline no cambian**: no se piden dimensiones
al cajero. Paso a paso en
[`guia-dimensiones-automaticas.md`](guia-dimensiones-automaticas.md).

**Lo que no cambia.** Cuentas, `EntryType`, mapeos y migración contable: nada nuevo (Caja, Banco,
CxC, Ventas, IVA, COGS e Inventario de siempre; sin cuentas de contingencia, sin asiento
«offline», sin asiento por descarte ni por la diferencia de precio aceptada). IVA/IT y libros: la
factura sincronizada entra como cualquier venta POS; el comprobante no. CxC y cobros: factura del
cliente de contingencia, pagada con su `IncomingPayment`; sin crédito ni abono; la anulación
posterior revierte el cobro. Stock/kardex: se mueve al sincronizar por el almacén de la terminal.
Arqueo: fórmulas de siempre; la venta entra a la sesión destino
([cap. 10 §5.10](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre)).
Ventas: la factura sincronizada aparece en **Ventas → Facturas de Venta**; el `CONT-…` no es un
documento de Ventas.

**Límites (2.9).** Sin asientos offline ni comprobante fiscal offline; sin cuentas/`EntryType`/
mapeos nuevos; sin anulación ni NC offline (solo online sobre la factura ya sincronizada; una
descartada no tiene factura que anular); el descarte no genera asiento; sin diferencia de caja
automática; sin revaluación ni asiento en divisa (moneda local); sin descuentos, lealtad, propina,
delivery, crédito ni abono en la venta offline; sin numeración legal offline (el `CONT-…` es local,
máx. 9999/día).

> Operación: [cap. 13 §5.17](../user-manual/13-pos.md#517-contingencia-offline-incremento-29-de-fase-2).
> Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §23.
> Caja: [cap. 10 §5.10](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).
> Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → comprobante de contingencia → sincronización → factura POS»).

---

## 13. Ejemplos numéricos (IVA 13 %)

> **Cómo leer.** Con **IVA 13 % incluido** (`BOLIVIA_SIN`, `isInclusive = true`) el IVA es
> `total × 13 %` y la base es `total − IVA`; con **IVA 13 % agregado** (`isInclusive = false`) la
> base es el precio y el total es `base + IVA`. Se redondea a **2 decimales**. Artículos, códigos
> de factura y números de sesión son ilustrativos; los literales de error son los del backend.

### 13.1 Efectivo con vuelto (IVA 13 % incluido)

`ARROZ-1KG` a **50,00** (IVA 13 % incluido), 2 unidades → base **87,00** + IVA **13,00** = **100,00**;
pago `{method:'cash', amount:100,00, cashReceived:120,00}` → **vuelto 20,00**. Comprobante
`CONT-CAJA1-20261219-0001` (10:15). Sesión abierta **41**, apertura **200,00**.

Al sincronizar (sin cambios): `SYNCED`, factura **100,00**; **Dr CxC 100,00 / Cr Ventas 87,00 / Cr
IVA 13,00**; **Dr Caja 100,00 / Cr CxC 100,00**; si el costo promedio es 60,00 → **Dr COGS 60,00 /
Cr Inventario 60,00**. El cajón recibe **120,00** y entrega **20,00** de vuelto: quedan **100,00**
netos; el esperado del servidor sube **100,00** al sincronizar; desglose **Efectivo 100,00**.

### 13.2 Tarjeta (IVA 13 % agregado)

`SERV-INST` a **100,00** con IVA 13 % agregado (servicio no inventariable) → base **100,00** + IVA
**13,00** = **113,00**; pago `{method:'card', amount:113,00, reference:'OP-778812'}`. Comprobante
`CONT-CAJA1-20261219-0002`. Al sincronizar: factura **113,00**; **Dr CxC 113,00 / Cr Ventas 100,00
/ Cr IVA 13,00**; **Dr Banco 113,00 / Cr CxC 113,00**; el cajón no cambia; desglose **Tarjeta
113,00**.

### 13.3 Transferencia (IVA 13 % incluido)

`CAFE-250` a **30,00** (IVA 13 % incluido), 2 unidades → base **52,20** + IVA **7,80** = **60,00**;
pago `{method:'transfer', amount:60,00, reference:'TRF-9012'}`. Comprobante
`CONT-CAJA1-20261219-0003`. Factura **60,00**; **Dr CxC 60,00 / Cr Ventas 52,20 / Cr IVA 7,80**;
**Dr Banco 60,00 / Cr CxC 60,00**; el cajón no cambia; desglose **Transferencia 60,00**.

### 13.4 Tope, pendientes y antigüedad (`maxOfflineSaleAmount = 200,00`)

- 4 × `ARROZ-1KG` (50,00 IVA incluido) = **200,00** → **permitido** (`total > tope` es falso cuando
  son iguales).
- 2 × `SERV-INST` (113,00 c/u) = **226,00** → **rechazado**: en el POS no deja cobrar (`La venta
  supera el tope permitido para contingencia (Bs 200,00).`); por API, **`CONFLICT` `LIMIT_EXCEEDED`**
  (`La venta supera el tope permitido para contingencia (Bs 200.00).`, `details:{total:226,
  max:200}`). **Solo descartar** con supervisor.
- **Pendientes** (`maxPendingSales = 2`): con **2** ventas en la cola local, la 3.ª no se cobra
  (`Se alcanzó el máximo de 2 ventas pendientes de contingencia. Sincroniza la cola antes de
  registrar otra venta.`). El lote admite hasta **50** ventas.
- **Antigüedad** (`maxOfflineAgeHours = 72`): `soldAt` 2026-12-16 10:00 y sync 2026-12-19 10:01
  (72 h 1 min) → **`EXPIRED`** (`La venta de contingencia supera la antigüedad máxima permitida
  (72 h).`, `details:{hours:72, soldAt}`); **solo descartar**. A las 71:59 h → sincroniza normal.
  Con `0` no hay límite.

### 13.5 Conflicto de precio aceptado (`PRICE_CHANGED`, supervisor)

Snapshot `ARROZ-1KG` 50,00 × 2 = **100,00** (base 87,00; IVA 13,00); pago efectivo recibido 120,00
(vuelto 20,00); comprobante `CONT-CAJA1-20261219-0004`. Antes del sync el precio sube a **60,00**:
vigente 2 × 60,00 = **120,00** (IVA = 120,00 × 13 % = **15,60**; base **104,40**) →
**`PRICE_CHANGED`**:

- `details.lines[0].declared`: `{price:50, lineSubtotal:87,00, taxAmount:13,00, lineTotal:100,00}`;
  `details.lines[0].current`: `{price:60, discountPct:null, lineSubtotal:104,40, taxAmount:15,60,
  lineTotal:120,00}`; `details.declaredTotals` `{subtotal:87,00, tax:13,00, total:100,00}` frente a
  `currentTotals` `{subtotal:104,40, tax:15,60, total:120,00}`.
- Mensaje: `El precio o descuento de la venta cambió desde que se tomó el snapshot; requiere
  autorización de supervisor para aceptar el precio de contingencia o descartar la venta.`

**Aceptar** (supervisor con `pos:supervisor` + `sales:price-override`): `acceptSnapshotPrice:
true` → **`SYNCED`**, factura **100,00** con `priceOverride: true`, `price = 50,00`,
`priceOverrideReason: 'Contingencia CONT-CAJA1-20261219-0004: precio del snapshot'` y el mismo
indicador fiscal. Asiento: **Dr CxC 100,00 / Cr Ventas 87,00 / Cr IVA 13,00** y **Dr Caja 100,00 /
Cr CxC 100,00**; esperado **+100,00**. `POS_OFFLINE_SYNC` con `acceptedSnapshotPrice: true`,
`authorizedById` y `reason` `Acepta precio de contingencia (CONT-CAJA1-20261219-0004)`. **No** se
emite por 120,00 ni se asienta diferencia. **Descartar** con supervisor y motivo → `DISCARDED`, sin
factura ni asiento (`POS_OFFLINE_DISCARD`).

**Variante `TAX_CHANGED`.** Mismo precio 50,00 pero el artículo pasa de IVA 13 % incluido a exento
(o a IVA agregado) → **`TAX_CHANGED`** con `details.lines[]` (`declared`/`current` del indicador:
`taxIndicatorId`, `taxRate`, `isInclusive`, `calculationMethod`). Se acepta el snapshot si el
indicador declarado **sigue activo** (mismos permisos); la factura va con la tasa declarada (base
87,00, IVA 13,00, total 100,00). Si el indicador declarado **ya no está activo** → solo descartar:
`El indicador fiscal del snapshot ya no está activo; no se puede aceptar el precio de
contingencia.`

### 13.6 Descarte (`DISCARDED`) y `STOCK_INSUFFICIENT`

`CONT-CAJA1-20261219-0005`: 2 × `ARROZ-1KG` a 50,00 = **100,00** (base 87,00 + IVA 13,00), efectivo
recibido 120,00 (vuelto 20,00). Stock del almacén: **1** → `solicitado 2 > disponible 1` →
**`STOCK_INSUFFICIENT`**: `Stock insuficiente para sincronizar la venta: ARROZ-1KG (disponible 1,
solicitado 2).` con `details.lines:[{itemId, code:'ARROZ-1KG', available:1, requested:2,
warehouseId}]`.

**No se repone.** Supervisor con `pos:supervisor` y motivo `No hay stock para reponer; se devolvió
el efectivo al cliente.` → `POST /pos/offline/sales/discard` → **`DISCARDED`**: `PosOfflineSale`
`DISCARDED` (sin `invoiceId`, `syncedAt: null`, `reason`, `authorizedById`, `payload`) +
`POS_OFFLINE_DISCARD`. **Sin factura, sin stock, sin caja y sin asiento**; el esperado no sube. Si
el cajero recibió 120,00 y devolvió 100,00 más el vuelto, el cajón queda como estaba; el servidor
no registra nada. Reenviar → **`CONFLICT` `DISCARDED`** (`La venta fue descartada con
supervisor.`); descartar una ya `SYNCED` → **409** `La venta ya fue sincronizada (factura <code>);
no se puede descartar.`.

**Variante con reintento.** Si el supervisor ingresa una entrada de **1** unidad (disponible **2**)
y el cajero pulsa **«Reintentar»** → `SYNCED`: factura 100,00, kardex −2, stock final 0, esperado
+100,00.

### 13.7 Reasignación de caja (`SESSION_CLOSED`, supervisor)

Sesión **41** abierta con apertura **200,00**; venta `CONT-CAJA1-20261219-0006` a las 11:05: 2 ×
`ARROZ-1KG` = **100,00**, efectivo recibido 120,00 (vuelto 20,00). Antes de sincronizar, la sesión
**41** se cierra desde otra pantalla; luego se abre la **42** con apertura **150,00**. Sync →
**`SESSION_CLOSED`**: `La sesión de caja de la venta está cerrada; ábrela o reasígnala a la caja
abierta con supervisor.`, `details:{sessionId:41, openSessionId:42, reason:'CLOSED'}`.

El supervisor con `pos:supervisor` pulsa **«Reasignar a caja abierta (supervisor)»**; el POS envía
`sessionId: 42`, `reassignSession: true`, `supervisor`. → **`SYNCED`**: factura **100,00** (base
87,00 + IVA 13,00) en la **sesión 42**; stock −2; **Dr Caja 100,00 / Cr CxC 100,00**; esperado
sesión 42 = `150,00 + 100,00 =` **250,00**; la sesión **41** queda en 200,00 y **no** se reabre.
`PosOfflineSale.sessionId = 42`; `POS_OFFLINE_SYNC` con `reassignedSession: true`,
`authorizedById` y `reason` `Reasignación de sesión de caja (42)`.

Si no hay caja abierta (`details.openSessionId = null`): el botón queda deshabilitado (`No hay una
caja abierta detectada para reasignar esta venta. Ábrela o reintenta la sincronización.`); abra una
caja y reasigne, o **descarte** con supervisor (sin factura, stock, caja ni asiento;
`POS_OFFLINE_DISCARD`). Sin supervisor → `SUPERVISOR_REQUIRED` (`Reasignar la sesión de caja
requiere autorización de supervisor.`).

### 13.8 Otras validaciones (solo descartar)

- **`TOTALS_MISMATCH`:** `lineTotal: 90,00` y `totals.total: 90,00` para 2 × 50,00 IVA incluido
  (lo correcto es 100,00): el recálculo da 87,00 + IVA 13,00 = 100,00 ≠ 90,00 →
  `Los totales de la venta de contingencia no cuadran con sus líneas.`.
- **`ITEM_UNAVAILABLE`:** artículo desactivado antes del sync → `El artículo ARROZ-1KG ya no está
  disponible para vender.` (`details:{itemId, code}`).
- **`INVALID_SOLD_AT`:** `soldAt` > 5 min en el futuro → `La fecha de venta de contingencia no
  puede ser futura.`; revise el reloj del equipo.
- **`INVALID_OFFLINE_CODE`:** código editado en `localStorage` que no cumple el regex →
  `El código de contingencia no tiene un formato válido (CONT-…).`; no edite la cola a mano.
- **`OFFLINE_CODE_DUPLICATED`:** dos ventas con el mismo `offlineCode` y distinto `clientUuid` (dos
  equipos con la misma terminal) → `El código de contingencia ya está registrado para otra venta.`;
  descarte la duplicada y revise la secuencia.
- **`PAYMENT_MISMATCH`:** `amount` distinto del total (p. ej. 90,00 contra 100,00) o efectivo con
  `cashReceived` menor que `amount` (80,00 contra 100,00) → `PAYMENT_MISMATCH`; el POS ya bloquea
  recibido < total.

---

## 14. Seguridad y almacenamiento local

**Dónde vive la información.** La cola, la secuencia y el catálogo viven en el **`localStorage`**
del navegador de la terminal, bajo claves con prefijo y namespace:

| Clave | Contenido |
|---|---|
| `pos.offline.v1.<tenantId>.catalog` | Catálogo cacheado: `{generatedAt, config, partner, localCurrency, taxIndicators, items, truncated, itemCount, omitted?}` |
| `pos.offline.v1.<tenantId>.<terminalId>.queue` | Cola local de la terminal: ventas `PENDING`/`CONFLICT` con su snapshot |
| `pos.offline.v1.<tenantId>.<terminalId>.seq` | Secuencia diaria del `CONT-…`: `{date:'YYYYMMDD', last:number}` |
| `pos.offline.v1.<tenantId>.contingency` | Estado de la contingencia: `{terminalId, terminalCode?, terminalName, sessionId, cashierId, cashierName, startedAt}` |

**Alcance y aislamiento.** El **catálogo** es **por tenant**; la **cola** y la **secuencia** son
**por tenant + terminal**; el estado de contingencia es por tenant. En un mismo navegador pueden
convivir datos de distintos tenants y terminales sin mezclarse (claves namespaced). La cola **no**
se comparte entre equipos: otro navegador/PC de la misma terminal **no ve** las ventas pendientes
(el bloqueo de cierre de caja es del navegador; el backend responde `SESSION_CLOSED` si la caja se
cierra desde otro sitio).

**Sin cifrado en reposo (declarado).** La cola y el catálogo se guardan **en claro** en el
`localStorage`: cualquiera con acceso al perfil del navegador o a las herramientas de desarrollo
puede leerlos o **editarlos**. Por eso:

- **No se guardan datos de tarjeta** (ni número, ni CVV, ni vencimiento, ni pista): solo el
  **método** (`card`) y, si el cajero la escribió, la **referencia** (máx. 100).
- **No se guardan credenciales de supervisor**: el `supervisor` viaja en el request del sync o del
  descarte y **no** se persiste en `PosOfflineSale.payload` ni en el snapshot de la cola (el
  backend sanea `supervisor`, `password` y `supervisorPassword` en cualquier nivel); solo se guarda
  `authorizedById`.
- **El backend no confía en el navegador (anti-tamper):** recalcula líneas y totales
  (`TOTALS_MISMATCH`), valida el formato del `offlineCode`, la fecha (`INVALID_SOLD_AT`), la
  antigüedad (`EXPIRED`), el tope (`LIMIT_EXCEEDED`), el pago (`PAYMENT_MISMATCH`), el precio y la
  tasa vigentes (`PRICE_CHANGED`/`TAX_CHANGED`) y el stock (`STOCK_INSUFFICIENT`). Lo que sale de
  la regla exige **supervisor**; nada se descarta sin validarlo en el servidor.
- **Responsabilidad del equipo:** use un **perfil de navegador dedicado** a la caja, con bloqueo
  de pantalla, sin extensiones ajenas, y no comparta el equipo con cuentas personales. Cierre
  sesión al terminar el turno (los datos del `localStorage` siguen hasta que se borren o se
  sincronice la cola).

**Límites y limpieza.** La cola admite hasta **`maxPendingSales`** (1..500; default 50) ventas por
terminal; el lote de sync, hasta **50**; el catálogo, hasta **500** artículos (`truncated`).
`reference` ≤ 100; `reason` del descarte 1..200; `reason` opcional del sync ≤ 200; `offlineCode`
cumple el regex (8..66 caracteres); `clientUuid` 8..64; el `snapshot` del descarte ≤ **64 KB**. El
POS **tolera JSON corrupto** (edita/trunca): descarta/avisa y reconstruye; **nunca rompe el POS**.
Si la cola queda ilegible, avise al supervisor: esas ventas pueden requerir descarte/conteo manual.
Al sincronizar (`SYNCED`) o descartar (`DISCARDED`) la venta **sale de la cola**; la cola **no se
borra sola** por cerrar sesión ni caja. **No borre los datos del navegador ni el `localStorage`**
con ventas pendientes: se perderían (no hay respaldo en el servidor); si el equipo se reemplaza o
se limpia, **sincronice primero**. El `localStorage` tiene cuota (~5 MB por origen): si está lleno
o bloqueado, la escritura falla y el POS avisa (`No se pudo guardar la venta en este navegador
(almacenamiento lleno o bloqueado).`, `No se pudo guardar el catálogo en este navegador
(almacenamiento lleno o bloqueado).`).

**Multi-usuario y multi-pestaña.** La cola es de la **terminal**, no del cajero; quien sincronice
la terminal envía lo que está en la cola. El estado de contingencia fija el **cajero** de la venta
(`cashierId`/`cashierName`) al entrar. Evite abrir **dos pestañas** de POS en contingencia en la
misma terminal: la secuencia `CONT-…` y el estado se comparten en `localStorage` y podrían chocar
(`OFFLINE_CODE_DUPLICATED`) o pisarse; si le pasa, sincronice y revise la cola. Al cambiar de
cajero en la misma terminal, **cierre la contingencia** (con la cola vacía) y vuelva a entrar para
que el estado guarde el cajero correcto. **No hay PWA ni service worker**; sin cifrado, firma local
ni almacén seguro: el control real es el anti-tamper, la autorización de supervisor y la auditoría.

---

## 15. Buenas prácticas

**Antes de la caída:** configure y pruebe la contingencia con red (cliente, topes, antigüedad,
tarjeta/transferencia) y **actualice el catálogo** en el navegador de la caja (verifique fecha/hora
y truncado); **abra la caja** antes de que se caiga la red; deje la **pestaña del POS abierta**
(no hay PWA: recargar sin red deja el POS sin cargar); capacite al cajero en el límite (solo
artículos simples, cliente de contingencia, un solo pago, sin descuentos/lealtad/crédito/QR/
delivery).

**Durante la contingencia:** venda solo lo que el catálogo muestra y al **precio del catálogo**
(no prometa descuentos ni precios especiales); cobre **un solo pago** y revise el **vuelto** o la
**referencia**; entregue el **comprobante de contingencia** impreso o en PDF y explique que **no es
la factura**; **no cierre la caja, no cambie de terminal y no recargue la página** con pendientes;
**no borre los datos del navegador** ni el `localStorage` (no use modo incógnito para la caja); si
un artículo no aparece, **no lo venda a mano** (puede estar fuera de la elegibilidad: lote/serie,
kit, descuento automático, sin IVA resuelto, artículo de envío).

**Al volver la conexión:** sincronice (automático o **«Sincronizar»**) y verifique el resumen;
**revise y resuelva los conflictos** antes de cerrar (`STOCK_INSUFFICIENT` → reponga/ajuste y
reintente, o descarte; `PRICE_CHANGED`/`TAX_CHANGED` → el supervisor acepta el snapshot o descarta;
`SESSION_CLOSED` → reasigne a la caja abierta o descarte; el resto → descarte con supervisor);
**no descarte para «limpiar»** una venta que se puede resolver (el descarte no genera factura ni
ingreso; si el cliente desistió, documente el motivo y devuelva el dinero fuera del sistema: el
descarte no toca la caja del servidor); **cruce la cola con las facturas y el arqueo** (toda
`SYNCED` tiene factura; toda `DISCARDED` tiene motivo y autorizador); **cierre la caja solo con la
cola vacía** y después de revisar el Z; **audite** en **Administración → Acceso → Logs de
auditoría** (`POS_OFFLINE_CONFIG`, `POS_OFFLINE_SYNC`, `POS_OFFLINE_DISCARD`) y en `/pos-offline` →
**Ventas de contingencia (servidor)**.

---

## 16. Límites declarados (2.9)

- **Solo pestaña POS ya cargada; sin PWA ni service worker.** Si se recarga sin red, el POS no
  carga; sin catálogo cacheado no se vende; el catálogo desactualizado se advierte y el sync valida
  contra el presente.
- **Catálogo acotado:** activos, vendibles, no kit, tracking `NONE`, IVA resuelto, sin descuento
  automático, con precio para el cliente de contingencia y excluido el artículo de envío de
  delivery; **hasta 500** por `code` (`truncated`).
- **Un solo cliente de contingencia por empresa** (CLIENT/BOTH activo): sin cliente identificado,
  crédito, cupo, CxC, abono ni lealtad en contingencia.
- **Moneda local únicamente:** sin 2.7 en contingencia; sin vuelto en divisa ni caja por moneda; **tampoco se factura en moneda extranjera (2.7-b)**: la factura en divisa es **solo online** y la contingencia emite la FVE directa en moneda local.
- **Un solo pago:** efectivo (con recibido/vuelto), tarjeta o transferencia (referencia opcional).
  **Sin pagos mixtos, crédito, abono, QR, propina ni delivery**: tampoco las opciones del
  **delivery avanzado (2.6-b)** (propina real, reserva de stock COD, tarifa por distancia, canal
  externo / apps).
- **Sin descuentos, precio manual, lealtad, cupones, regalos, UDF, kits, lote/serie ni cliente
  identificado** en contingencia.
- **Caja:** offline no se abre/cierra caja ni se mueven movimientos; la venta pertenece a la sesión
  abierta cacheada; **no se cierra caja con pendientes** (bloqueo en el POS de este navegador); si
  se cierra desde otra pantalla/terminal → `SESSION_CLOSED` (reasignar o descartar); no se cambia
  de terminal con cola pendiente.
- **Stock:** no se reserva offline; se mueve al sincronizar; sin stock negativo; sobreventa posible
  entre venta y sync (`STOCK_INSUFFICIENT`); se resuelve ajustando stock y reintentando o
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
- **Sin asientos offline:** el asiento nace al sincronizar con el motor de la factura; sin cuentas,
  `EntryType`, mapeos ni migración contable nuevos; el descarte no genera asiento.
- **Sin devoluciones, NC ni anulaciones offline:** solo online y sobre la factura ya sincronizada;
  una venta en cola se sincroniza o se descarta; una descartada no tiene factura que anular.
- **Dimensiones automáticas:** no se capturan offline; se resuelven **al sincronizar** con la fecha
  del tenant de ese momento y el contexto (`POS_SALE`, canal `POS`). Si un objetivo obligatorio no
  se cumple (o una regla apunta a un valor inactivo), la sincronización devuelve `ERROR` con el
  mensaje del motor y la venta queda pendiente (`lastError`) para reintentar o descartar con
  supervisor; no se emite factura ni asiento y no es un `CONFLICT` de precio/stock. El offline no
  añade proyecto ni dimensiones a la cola ni al comprobante
  ([guía de dimensiones automáticas](guia-dimensiones-automaticas.md)).
- **Sin cifrado en reposo:** cola y catálogo en claro en `localStorage`; sin datos de tarjeta; sin
  credenciales de supervisor persistidas; anti-tamper y supervisor en el backend; la cola es del
  navegador y no se borra sola.
- **Sin auto-sync destructivo:** se sincroniza al volver online / abrir el POS / manual; los
  conflictos quedan visibles y no se descartan solos.
- **Sin QR dinámico (2.8), sin e-facturación ni verticales (2.10).** La **facturación en moneda
  extranjera (2.7-b)** está implementada pero **fuera de la contingencia**: offline se factura solo
  en moneda local y la factura en divisa necesita conexión.
- **Una terminal, un navegador:** dos equipos con la misma terminal pueden chocar en la secuencia
  `CONT-…` (`OFFLINE_CODE_DUPLICATED`); la cola local no se comparte. Evite el uso simultáneo.

---

## 17. Errores, validaciones y literales

Los literales del **backend** son la fuente de verdad; los importes de los mensajes van con **2
decimales y punto** (`Bs 200.00`), mientras la pantalla usa coma (`Bs 200,00`). El POS muestra el
mensaje del backend tal cual; si un conflicto no trae `message`, usa un respaldo por código
(§17.5). La tabla completa de conflictos y su resolución está en §9.1.

### 17.1 Configuración (`GET`/`PATCH /pos/offline/config`)

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| **400** `El campo <campo> debe ser booleano.` | Un booleano (`enabled`, `allowCard`, `allowTransfer`) llegó con otro tipo | Envíe `true`/`false`; la página usa interruptores |
| **400** `El cliente de contingencia no existe o no está activo.` | `partnerId` inexistente, inactivo o no numérico | Elija un socio activo CLIENT/BOTH |
| **400** `El cliente de contingencia debe ser un cliente (CLIENT o BOTH).` | El socio elegido es proveedor u otro tipo | Use un cliente (CLIENT o BOTH) |
| **400** `Para habilitar la contingencia hay que configurar el cliente de contingencia.` | `enabled: true` sin `partnerId` | Configure primero el cliente y guarde |
| **400** `El tope por venta debe ser un número mayor o igual a 0 con máximo 2 decimales.` | `maxOfflineSaleAmount` inválido | Tope `>= 0` con hasta 2 decimales; `0` = sin tope |
| **400** `El máximo de ventas pendientes debe ser un entero entre 1 y 500.` | `maxPendingSales` no entero o fuera de rango | Entero 1..500 (default 50) |
| **400** `La antigüedad máxima debe ser un entero entre 0 y 720 horas.` | `maxOfflineAgeHours` no entero o fuera de rango | Entero 0..720 (default 72; `0` = sin límite) |
| **403** al guardar | Falta `pos:edit` | Use un usuario con `pos:edit`; la página queda en solo lectura |
| Banner `La contingencia offline está desactivada: el POS funciona igual que siempre. Activa «Habilitar contingencia offline», configura el cliente de contingencia y guarda.` | `enabled = false` o sin fila | Active **«Habilitar contingencia offline»**, configure el cliente y guarde; recargue el POS |
| `No se pudo cargar la configuración de contingencia.` / `No se pudo guardar la configuración de contingencia.` | Falló la carga/guardado | Pulse **Reintentar** / revise conexión y permisos; si persiste, vea el literal del backend |
| Un `PATCH` sin cambios no deja auditoría | Comportamiento esperado | Solo los cambios reales dejan `POS_OFFLINE_CONFIG` |

### 17.2 Catálogo y bootstrap (`GET /pos/offline/bootstrap`)

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| **400** `La contingencia offline no está habilitada en el POS.` | `enabled = false` o sin fila | Active la contingencia en `/pos-offline` (`pos:edit`) |
| **400** `Falta configurar el cliente de contingencia.` | `enabled = true` sin `partnerId` (o socio borrado) | Configure el cliente y guarde |
| **400** `El cliente de contingencia no existe o no está activo.` | El socio configurado ya no existe o está inactivo | Elija un cliente activo y guarde |
| **403** al actualizar el catálogo / ver la cola | Falta `pos:view` o terminal no asignada | Revise el rol (cap. 05) y la terminal asignada |
| Catálogo **truncado** (`truncated: true`) / aviso `El catálogo supera los 500 artículos: se guardaron los primeros 500 ordenados por código.` | Más de **500** elegibles; se guardaron los primeros por `code` | No es un error: el resto no se vende offline; use el POS normal o reduzca el catálogo elegible |
| Un artículo no aparece en el catálogo | Kit, lote/serie, no vendible/activo, artículo de envío, descuento automático, sin IVA resuelto o sin precio (`excluded`/`omitted`) | No es un error: queda fuera por regla (§6); corrija el maestro/configuración si debe poder venderse offline |
| Sin catálogo y sin red | Nunca se actualizó en este navegador | Conéctese, abra `/pos-offline` y pulse **«Actualizar catálogo»** |
| `Sin catálogo en este navegador. Conéctate y pulsa «Actualizar catálogo».` | No hay catálogo guardado | Conéctese y actualice |
| `El catálogo de contingencia tiene más de 24 horas: actualízalo cuando tengas conexión.` | Catálogo con más de 24 h | Actualícelo; el sync valida precios/tasas contra el presente |
| `No se pudo actualizar el catálogo de contingencia; se usa el catálogo guardado (hace …).` | Falló el bootstrap y se usó la caché | Sigue vendiendo con la caché; reintente actualizar |
| `No se pudo guardar el catálogo en este navegador (almacenamiento lleno o bloqueado).` | No se pudo escribir en `localStorage` | Libere espacio del navegador o use un perfil de caja limpio |
| `No se pudo actualizar el catálogo de contingencia.` / `La respuesta del catálogo de contingencia no es válida.` | Fallo de red/servidor o forma inesperada | Reintente; si persiste, avise al supervisor (versión backend/FE) |

### 17.3 Sincronización (`POST /pos/offline/sync`)

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| **400** `El lote de sincronización debe tener entre 1 y 50 ventas.` | `sales` vacío o > 50 | El POS arma lotes de hasta 50; si llama por API, respete el rango |
| **400** `La terminal POS es obligatoria.` / `La terminal POS no existe.` | `terminalId` ausente/no entero o inexistente en el tenant | Envíe la terminal de la caja; el POS lo hace solo |
| **400** `La contingencia offline no está habilitada en el POS.` / `Falta configurar el cliente de contingencia.` / `El cliente de contingencia no existe o no está activo.` | Configuración apagada, sin cliente o cliente inactivo al momento del sync | Active/configure la contingencia (o reactive el cliente) y reintente |
| **403** `No tiene permiso para vender en esta terminal POS.` | El `terminalId` no está asignado al actor (o no tiene `pos:create`) | Use la terminal asignada; revise **TERMINALES POS ASIGNADAS** y el rol |
| Resultado **`ERROR`** con `message` | Fallo inesperado de esa venta, payload sin ítems/`clientUuid`, descuadre de la factura emitida o almacén no resoluble (sin stack) | Queda `PENDING`; pulse **«Reintentar»**; si persiste, avise al supervisor y revise los logs (`requestId`). Un `NO_ITEMS`/`INVALID_CLIENT_UUID` no se arregla reintentando: corrija la cola o descarte con supervisor |
| El lote devuelve conflictos y otras ventas `SYNCED` | Comportamiento esperado: los conflictos no abortan el lote | Revise cada conflicto (§9) y resuelva; las demás ya salieron de la cola |
| Reenviar una venta da `SYNCED` con `idempotent: true` | Ya estaba sincronizada | No es un error: misma factura, sin duplicados |
| La venta queda `PENDING` tras un fallo de red | No hubo respuesta del backend | Reintente cuando vuelva la red; no se marca conflicto |
| `No se pudo enviar la venta de contingencia. Revisa la conexión e inténtalo de nuevo.` / `No se pudieron sincronizar N ventas. Revisa la conexión e inténtalo de nuevo.` | Falló el envío del lote (red/servidor) | Reintente; las ventas siguen en la cola |
| `Ya hay una sincronización en curso. Inténtalo de nuevo en unos segundos.` / `No hay ventas de contingencia pendientes en este navegador.` / `No hay ventas pendientes.` | Sync en curso o cola vacía | Espere y reintente; el estado vacío no es un error |
| `No tienes permiso para sincronizar ventas de contingencia (pos:create).` | Falta `pos:create` | Pida el rol con `pos:create` (el `CAJERO` lo trae) |

### 17.4 Supervisor, aceptación, reasignación y descarte

| Mensaje / síntoma | Causa | Qué hacer |
|---|---|---|
| **`SUPERVISOR_REQUIRED`** `Aceptar el precio de contingencia requiere autorización de supervisor.` / `Reasignar la sesión de caja requiere autorización de supervisor.` | Se pidió aceptar o reasignar sin credenciales de supervisor | Escriba usuario y contraseña de un supervisor con el permiso; reintente |
| **`SUPERVISOR_INVALID`** `Credenciales del supervisor inválidas` | Credenciales inválidas o supervisor inactivo | Reingrese credenciales; llame a otro supervisor si persiste |
| **`SUPERVISOR_FORBIDDEN`** `El usuario no tiene permisos de supervisor de caja` | Al supervisor le falta `pos:supervisor` | Llame a un supervisor con `pos:supervisor` o a un admin `*:*` |
| **`SUPERVISOR_FORBIDDEN`** `El supervisor no tiene permiso para autorizar precios manuales (sales:price-override).` | Tiene `pos:supervisor` pero le falta `sales:price-override` al aceptar el snapshot | Llame a un supervisor con ambos permisos o a un admin `*:*` |
| **`TAX_CHANGED`** `El indicador fiscal del snapshot ya no está activo; no se puede aceptar el precio de contingencia.` | El indicador declarado ya no existe o está inactivo | **Solo descartar** con supervisor |
| **409** `La venta ya fue sincronizada (factura <code>); no se puede descartar.` | Se intentó descartar una venta `SYNCED` | No se descarta: ya tiene factura; si corresponde, anúlela/NC online |
| **409** `El código de contingencia ya está registrado para otra venta.` | El `offlineCode` pertenece a otro `clientUuid` | Revise la cola/duplicados; descarte la que corresponda con supervisor |
| **400** `El motivo del descarte es obligatorio.` / `El motivo del descarte no puede superar los 200 caracteres.` | Falta el motivo o excede 200 | Escriba un motivo de 1 a 200 caracteres |
| **400** `Los datos de la venta a descartar (clientUuid y offlineCode) son obligatorios.` / `El snapshot de la venta de contingencia es demasiado grande (máximo 64 KB).` | Faltan datos o el snapshot supera 64 KB | Envíe los datos de la venta; el POS manda el snapshot local (máx. 64 KB) |
| **400/401/403** al descartar | Sin credenciales (400), inválidas (401) o supervisor sin `pos:supervisor` (403) | Use un `POS_SUPERVISOR`/admin; el descarte se audita (`POS_OFFLINE_DISCARD`) |
| El descarte no quita la venta de la cola | El backend no confirmó `discarded: true` (sin red o error) | Reintente con red; si la venta ya estaba `SYNCED`, el servidor responde 409 y hay que quitarla de la cola como sincronizada |
| `Venta de contingencia CONT-… descartada con supervisor.` (toast) / `La venta fue descartada con supervisor.` (reenvío) | Descarte confirmado / venta ya descartada | La venta sale de la cola; no se reintenta y no habrá factura |
| `No hay una caja abierta detectada para reasignar esta venta. Ábrela o reintenta la sincronización.` | Se intentó reasignar una venta `SESSION_CLOSED` sin caja abierta en la terminal | Abra la caja y reasigne con supervisor, o descarte la venta |

### 17.5 Validaciones y avisos del POS (pantalla)

| Dónde | Mensaje / texto |
|---|---|
| POS: entrar a contingencia sin caja abierta | `Abre la caja antes de pasar a contingencia.` |
| POS: entrar sin catálogo cacheado | `No hay catálogo de contingencia en este navegador: conéctate una vez y actualiza el catálogo.` |
| POS: falla la preparación al entrar | `No se pudo entrar a contingencia. Revisa la conexión e inténtalo de nuevo.` (o el `error` que devuelva la preparación, p. ej. `No se pudo entrar a contingencia.`) |
| POS: cambiar de terminal con cola pendiente | `Sincroniza las ventas de contingencia pendientes antes de cambiar de terminal.` |
| POS: banner con pendientes | `N ventas de contingencia pendientes de sincronizar` (singular: `1 venta de contingencia pendiente de sincronizar`) + **«Sincronizar»**; indicador `En línea` / `Sin conexión`; botón `Contingencia` |
| Contingencia: sin conexión / pendientes | `Sin conexión: puedes seguir vendiendo en contingencia. Las ventas quedan en la cola de este navegador y se sincronizan al volver la conexión.` / `N venta(s) pendiente(s) de sincronizar.` + `Ver pendientes` |
| Contingencia: salir con pendientes / venta cobrada | `Sincroniza las N ventas pendientes antes de salir de contingencia.` / `Venta de contingencia CONT-… registrada (pendiente de sincronizar).` |
| Contingencia: carrito vacío / sin artículos / sin resultados | `Agrega al menos un artículo para cobrar en contingencia.` / `El carrito está vacío. Agrega artículos del catálogo para cobrar en contingencia.` / `Sin artículos que coincidan con la búsqueda.` |
| Contingencia: secuencia agotada / tope / cola llena | `Se agotó la numeración de contingencia del día.` / `La venta supera el tope permitido para contingencia (Bs 200,00).` / `Se alcanzó el máximo de N ventas pendientes de contingencia. Sincroniza la cola antes de registrar otra venta.` |
| Contingencia: recibido menor / no numérico / método no permitido / referencia larga | `El efectivo recibido (Bs 90,00) no puede ser menor que el total (Bs 100,00).` / `El efectivo recibido debe ser un número mayor o igual que el total (Bs 100,00).` / `La configuración de contingencia no permite el pago con tarjeta.` (`... por transferencia.`) / `La referencia no puede superar los 100 caracteres.` |
| Contingencia: sin conexión al sincronizar / sync en curso / venta fuera de cola | `Sin conexión: no se pueden sincronizar las ventas de contingencia.` / `Ya hay una sincronización en curso. Inténtalo de nuevo en unos segundos.` / `La venta ya no está en la cola local.` |
| Contingencia: almacenamiento lleno/bloqueado | `No se pudo guardar la venta en este navegador (almacenamiento lleno o bloqueado).` / `No se pudo guardar el catálogo en este navegador (almacenamiento lleno o bloqueado).` |
| Sesiones POS: cerrar caja con pendientes | `Hay N ventas de contingencia pendientes de sincronizar en esta terminal; sincronízalas antes de cerrar la caja.` |
| Comprobante de contingencia | Título `COMPROBANTE DE CONTINGENCIA — no es factura`; subtítulo `Documento no fiscal · pendiente de facturación`; leyendas `Factura pendiente de emisión; se emitirá al sincronizar.` y `Este comprobante no es una factura fiscal.`; campos `Código de contingencia`, `Fecha`, `Terminal`, `Cajero`, `Cliente de contingencia`, `Pago`, `Recibido`, `Vuelto`, `Referencia`; totales `Subtotal`, `IVA`, `Total`; botones `Imprimir`, `Cerrar` |
| Modal de supervisor | Títulos `Aceptar precio de contingencia` / `Reasignar a caja abierta` / `Descartar venta de contingencia`; campos `Usuario del supervisor`, `Contraseña`, `Motivo del descarte`; botones `Cancelar` / `Autorizar` |
| Página `/pos-offline` sin `pos:edit` / apagada | `Modo solo lectura: no tienes permiso para editar la configuración de contingencia (pos:edit).` / `La contingencia offline está desactivada: el POS funciona igual que siempre. Activa «Habilitar contingencia offline», configura el cliente de contingencia y guarda.` |
| Página `/pos-offline`: «Ir a contingencia» sin estado de contingencia | `Abre la contingencia desde el POS: elige terminal y caja abierta, y pulsa «Contingencia».` (y navega a `/pos`) |
| Página `/pos-offline`: falla la carga de ventas de contingencia | `No se pudieron cargar las ventas de contingencia.` |
| Sin sesión/tenant activo en este navegador | `No hay una sesión de empresa activa.` (error interno del motor local; el POS logueado siempre tiene tenant) |
| `No se pudo sincronizar la venta de contingencia.` | Mensaje de respaldo por defecto del FE si un conflicto no trae `message` ni código conocido |
| Contingencia: impresión | `No se pudo abrir la ventana de impresión. Habilita las ventanas emergentes e inténtalo de nuevo.` / `No se pudo imprimir el comprobante. Inténtalo de nuevo.` |

> **Mensajes de respaldo por código (FE).** El POS muestra `conflict.message` del backend; si un
> conflicto no trajera `message`, usa un texto de respaldo por código: `PRICE_CHANGED` → `El precio
> o descuento cambió desde que se tomó el snapshot; requiere autorización de supervisor para
> aceptar el precio de contingencia o descartar la venta.`; `TAX_CHANGED` → `El indicador fiscal
> cambió desde el snapshot; requiere supervisor para aceptar el snapshot o descartar la venta.`;
> `STOCK_INSUFFICIENT` → `Stock insuficiente para sincronizar la venta. Ajusta el stock y
> reintenta, o descarta la venta con supervisor.`; `SESSION_CLOSED` → `La sesión de caja de la
> venta está cerrada; ábrela o reasígnala a la caja abierta con supervisor.`; `ITEM_UNAVAILABLE` →
> `El artículo ya no está disponible para vender.`; `LIMIT_EXCEEDED` → `La venta supera el tope
> permitido para contingencia.`; `EXPIRED` → `La venta de contingencia supera la antigüedad máxima
> permitida.`; `TOTALS_MISMATCH` → `Los totales de la venta de contingencia no cuadran con sus
> líneas.`; `PAYMENT_MISMATCH` → `El pago de la venta de contingencia no coincide con el total.`;
> `PAYMENT_NOT_ALLOWED` → `La configuración no permite este método de pago en contingencia.`;
> `INVALID_SOLD_AT` → `La fecha de la venta de contingencia no es válida.`; `INVALID_OFFLINE_CODE`
> → `El código de contingencia no tiene un formato válido.`; `OFFLINE_CODE_DUPLICATED` → `El
> código de contingencia ya está registrado para otra venta.`; `DISCARDED` → `La venta fue
> descartada con supervisor.`; `SUPERVISOR_REQUIRED` → `Esta acción requiere autorización de
> supervisor.`; `SUPERVISOR_INVALID` → `Credenciales del supervisor inválidas.`;
> `SUPERVISOR_FORBIDDEN` → `El usuario no tiene permisos de supervisor de caja.`; `FORBIDDEN` →
> `No tiene permiso para vender en esta terminal POS.`; por defecto (código desconocido) → `No se
> pudo sincronizar la venta de contingencia.`. Si el mensaje del backend viene, **manda el del
> backend**.

---

## 18. Para seguir

- **Manual completo:** [cap. 13 §5.17 — Contingencia offline](../user-manual/13-pos.md#517-contingencia-offline-incremento-29-de-fase-2).
- **Guía del cajero:** [§4.14 — Vender sin conexión (contingencia)](guia-cajero-pos.md#414-vender-sin-conexión-contingencia).
- **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §23.
- **Caja y tesorería:** [cap. 10 §5.10 — Contingencia offline: caja, arqueo y cierre](../user-manual/10-tesoreria.md#510-contingencia-offline-caja-arqueo-y-cierre).
- **Ventas:** [cap. 06 §7.1 y §10](../user-manual/06-ventas.md) (factura al sincronizar, cliente de contingencia, sin lealtad/crédito, NC/anulación solo online, comprobante no fiscal, numeración).
- **Roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md) (`pos:view`/`edit`/`create`, `pos:supervisor` + `sales:price-override`, auditorías `POS_OFFLINE_CONFIG`/`POS_OFFLINE_SYNC`/`POS_OFFLINE_DISCARD`, páginas `/pos-offline` y `/pos-contingency`).
- **Flujos de documentos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → comprobante de contingencia → sincronización → factura POS»).
- **Ayuda de la aplicación:** tema `pos-offline` («Contingencia offline») y toques en `pos`, `pos-cash`, `pos-cash-movements`, `pos-currency`, `pos-intro`.

---

*Última actualización: 2026-12-19 — Incremento 2.9 «Offline / contingencia» de la Fase 2 del POS.*
