# Guía de delivery del POS

> **Para quién es esta guía:** para el **administrador** que deja parametrizado el programa de
> delivery del POS (configuración, zonas, tarifas, repartidores y artículo de envío) y para el
> **cajero/supervisor** que quiere entender cómo se crea un reparto, cómo se despacha, cómo se
> entrega y cobra contra entrega, y qué pasa cuando no se entrega o se cancela. Cubre el
> **Incremento 2.6 «Delivery»** de la Fase 2 del POS genérico estándar y su ampliación **2.6-b
> «Delivery avanzado»** (propina real al repartidor, reserva de stock en COD, tarifa por distancia
> y canal externo / apps con comisión informativa).
>
> **Manual completo:** [capítulo 13 · POS](../user-manual/13-pos.md), secciones
> [§5.15 — Delivery](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2) y §5.19 —
> Delivery avanzado (2.6-b).
> **Operación del cajero:** [guía rápida del cajero](guia-cajero-pos.md) §4.12 (delivery) y
> §4.16 (delivery avanzado).
> **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §21 (2.6) y §25
> (2.6-b).
> **Caja y arqueo:** [cap. 10 §5.8](../user-manual/10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo)
> y cap. 10 §5.12 (propina real, reserva de stock y arqueo).
> **Flujos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

## 1. Qué es y qué no es

El **delivery** del POS es un **programa opcional y parametrizable por empresa (tenant)** para
**repartir pedidos con reparto propio** desde la caja: el cajero arma el carrito, toma los datos de
entrega, elige la **zona** (que fija la **tarifa**) y la **política de pago** (**contra entrega** o
**prepago**), y el reparto recorre una **cadena de estados** hasta quedar **entregado**, **no
entregado** o **cancelado**. **Sin fila de configuración o con el programa apagado, el POS se ve
igual que antes**: no aparece el modo Delivery.

| Hace | No hace |
|---|---|
| Se **activa y parametriza por empresa** (switch maestro, políticas de pago, requisitos de entrega, mínimo, envío gratis, artículo de servicio de envío, propina al repartidor y minutos prometidos) | No viene activo por defecto; sin configurar no hay modo Delivery, ni zonas, ni repartidores |
| Administra **zonas de envío con tarifa** (globales o por sucursal) y **repartidores propios** (lista interna del POS) | No hay repartidores terceros, TMS, optimización de rutas ni notificaciones WhatsApp/SMS. Con **2.6-b** se puede **registrar a mano** un pedido de una **app externa** (`channel = APP`) con su **comisión informativa** (§24), pero **no** hay integración automática con apps |
| Calcula el **envío** con la **tarifa de la zona** y el **envío gratis desde** un umbral; valida el **pedido mínimo** y exige un **artículo de servicio de envío** cuando el envío es mayor a 0 | No hay cupones de envío gratis ni promociones de envío. Con **2.6-b** hay **tarifa por distancia** opcional (§23) y **reserva de stock opcional en COD** (§22); apagadas por defecto, el comportamiento es el de 2.6 |
| Cobra **prepago** (factura, stock, asiento y cobro **al crear**) o **contra entrega** (factura, stock, asiento y cobro **al entregar**), con **pago único** repartido en medios (efectivo, tarjeta, transferencia o QR) | No admite **crédito (fiado)** ni **anticipos/abonos** en el reparto; no hay **entregas parciales** ni reintentos: un reparto = una factura |
| Lleva una **cadena estricta de estados** (`PENDING → PREPARING → ON_THE_WAY → DELIVERED / NOT_DELIVERED`; `CANCELLED` desde `PENDING` o `PREPARING`) y audita cada paso | No se reabre un reparto `CANCELLED` ni `NOT_DELIVERED`; no se salta `PREPARING` para salir a la calle |
| Emite un **Comprobante de entrega** (PDF) y un **reporte de delivery** por rango (totales, por repartidor y por zona) | El comprobante **no reemplaza la factura**; el reporte es **por reparto** (no por factura) y **no** es el Reporte de caja |
| Permite **propina al repartidor informativa** (no integra total, pagos, factura, asiento ni arqueo) | No hay **propina del cajero** (2.3) en el modo Delivery. Con **2.6-b** (`courierTipReal = true`) la propina es **real**: se cobra en efectivo directamente al repartidor al entregar y **sigue sin integrar** total, pagos, factura, asiento ni arqueo (§21); solo efectivo y directa |
| La factura del reparto es una **venta POS normal** (ítems + **línea de servicio de envío**) que aparece en **Ventas** y sigue los motores de precio, impuesto, stock, contabilidad y cobros | **No genera `SalesOrder` ni `DeliveryOrder`** del ERP: el reparto vive en el POS; no hay reserva de stock ni entrega parcial |

> **Límite de alcance:** reparto **propio** (sin integración automática con apps de terceros ni
> rutas optimizadas); sin notificaciones; **direcciones como texto** (no hay maestro de
> direcciones); solo artículos **inventariables simples** (sin lote, serie, kit, servicio, UDF ni
> precio manual); sin lealtad **canjeable** en delivery (sí acumulación automática de puntos si el
> programa está activo y el cliente está identificado); sin propina del cajero; sin `corte X/Z`
> específico de delivery. El **2.6-b** agrega, **apagados por defecto**: propina real al
> repartidor (§21), reserva de stock en COD (§22), tarifa por distancia (§23) y canal externo /
> apps con comisión informativa (§24). El detalle está en §18 y §25.

---

## 2. Quién puede qué

**No hay permisos ni roles nuevos.** El delivery reutiliza los permisos del POS:

| Acción | Permiso | Dónde |
|---|---|---|
| Ver la configuración, las zonas, los repartidores, el listado/detalle de repartos, el reporte y el comprobante | **`pos:view`** | `GET /pos/delivery/config`, `GET /pos/delivery/zones`, `GET /pos/delivery/couriers`, `GET /pos/deliveries`, `GET /pos/deliveries/:id`, `GET /pos/delivery/report`, `GET /pos/deliveries/:id/receipt` |
| Guardar la configuración y crear/editar/eliminar zonas y repartidores | **`pos:edit`** | `PATCH /pos/delivery/config`, `POST`/`PATCH`/`DELETE /pos/delivery/zones`, `POST`/`PATCH`/`DELETE /pos/delivery/couriers` |
| Crear el reparto, avanzar estados (`PREPARING`, `ON_THE_WAY`), entregar, marcar no entregado y cancelar | **`pos:create`** + **terminal accesible** + **sesión de caja abierta** del usuario en la terminal | `POST /pos/deliveries`, `POST /pos/deliveries/:id/status`, `POST /pos/deliveries/:id/deliver`, `POST /pos/deliveries/:id/not-delivered`, `POST /pos/deliveries/:id/cancel` |
| Anular la **factura prepago** al marcar no entregado o cancelar | **`pos:create`** + credenciales de un **supervisor** con **`pos:supervisor`** y **`sale-invoices:cancel`** | Flujo de anulación de facturas del POS; el reparto **no** cambia de estado si la anulación falla |
| Ver la auditoría de delivery | **`audit-logs`** | **Administración → Acceso → Logs de auditoría** |

- **La configuración, las zonas y los repartidores son tarea de administración** (`pos:edit`). El
  seed del `CAJERO` trae `pos:edit` para operar la caja, pero no es su operación: la separación es de
  **proceso/pantalla**, no de un permiso nuevo. El cajero opera con `pos:view`/`pos:create`.
- **Caja abierta obligatoria:** crear un reparto, avanzar estados, entregar, marcar no entregado y
  cancelar exigen sesión `OPEN` del usuario en la terminal (si no hay, **409** `Abre la caja para
  registrar el delivery.` o `Abre la caja para registrar la entrega.`). **Listar, ver, reportar y
  descargar el comprobante no exigen sesión.**
- **Auditoría:** `POS_DELIVERY` (`CREATE` al crear el reparto y `UPDATE` en cada transición, con
  `after: {from, to, courierId?, courierName?, invoiceId?, reason?, attempts?}`; la anulación de la
  factura prepago deja además la auditoría de la anulación) y `POS_DELIVERY_CONFIG` (`UPDATE` al
  guardar la configuración). Se consultan con `audit-logs` en **Administración → Acceso → Logs de
  auditoría**.
- **El `CAJERO` no gana** `pos:supervisor`, `sale-invoices:cancel`, `credit:override`,
  `discounts:authorize`, `sales:price-override`, `partners:create` ni `settings` en escritura. Para
  **anular la factura prepago** llama a un supervisor con `pos:supervisor` + `sale-invoices:cancel`.

---

## 3. Activar el programa y parametrizar (paso a paso)

**Ruta:** `Ventas → Punto de venta → Delivery` (URL `/pos-delivery`). La página tiene cinco
pestañas: **Configuración**, **Zonas**, **Repartidores**, **Repartos** y **Resumen**. Entra con
`pos:view`; sin `pos:edit` queda en **modo solo lectura**.

> **Sin fila de configuración el delivery está apagado.** La primera vez que se abre la página se
> muestran los **valores por defecto** con el switch **«Habilitar delivery»** apagado. El POS **no
> muestra el modo Delivery** y las ventas de mostrador siguen igual. La página avisa: **«El delivery
> está deshabilitado: el POS no muestra el modo Delivery y las ventas del mostrador siguen
> funcionando igual.»**

1. Abra **Delivery** (`pos:view` para ver; `pos:edit` para editar).
2. En la pestaña **Configuración**, sección **Programa de delivery**, active **«Habilitar
   delivery»** (`enabled`).
3. En **Políticas de pago**, decida qué admite la empresa: **«Permitir pago anticipado (prepago)»**
   (`allowPrepaid`), **«Permitir pago contra entrega (COD)»** (`allowCashOnDelivery`) y **«Política
   por defecto»** (`defaultPolicy`, **«Contra entrega (COD)»** o **«Pagado al pedir (prepago)»**).
   **Al menos una** de las dos políticas debe quedar permitida al guardar; la política por defecto
   debe estar permitida (si no lo está, el backend usa la que sí lo esté).
4. En **Datos de entrega**, elija qué se exige: **«Exigir teléfono»** (`requirePhone`), **«Exigir
   dirección»** (`requireAddress`), **«Exigir referencia»** (`requireReference`) y **«Exigir
   repartidor para despachar»** (`requireCourier`).
5. En **Tarifas**, cargue **«Pedido mínimo (Bs)»** (`minOrderAmount`), **«Envío gratis desde
   (Bs)»** (`freeDeliveryOver`) y el **«Artículo de servicio de envío»** (`deliveryFeeItemId`). El
   artículo debe ser un **servicio activo, vendible y no inventariable** (§5).
6. En **Repartidor y tiempo**, decida si permite **«Permitir propina al repartidor»**
   (`courierTipEnabled`) y fije **«Minutos prometidos por defecto»** (`defaultPromisedMinutes`,
   default **45**; `0..480`). El POS propone la hora prometida como **ahora + esos minutos**.
7. Pulse **Guardar** (`PATCH /pos/delivery/config`, `pos:edit`). La respuesta es la configuración
   efectiva y queda en `AuditLog` como **`POS_DELIVERY_CONFIG`** (`UPDATE`).
8. Cree al menos una **zona** (pestaña **Zonas**, §4) y, si va a despachar, al menos un
   **repartidor** (pestaña **Repartidores**, §7).
9. Recargue el POS: el POS lee `GET /pos/delivery/config` al abrir; con `enabled = true` aparece el
   modo **«Delivery»**. El **backend es la fuente de verdad** y revalida todo en cada operación.

**Etiquetas de la pantalla Configuración** (campo → texto visible):

| Sección | Campo (API) | Etiqueta en pantalla |
|---|---|---|
| **Programa de delivery** | `enabled` | **Habilitar delivery** (switch maestro) |
| **Políticas de pago** | `allowPrepaid` | **Permitir pago anticipado (prepago)** |
| | `allowCashOnDelivery` | **Permitir pago contra entrega (COD)** |
| | `defaultPolicy` | **Política por defecto** (opciones **Contra entrega (COD)** / **Pagado al pedir (prepago)**) |
| **Datos de entrega** | `requirePhone` | **Exigir teléfono** |
| | `requireAddress` | **Exigir dirección** |
| | `requireReference` | **Exigir referencia** |
| | `requireCourier` | **Exigir repartidor para despachar** |
| **Tarifas** | `minOrderAmount` | **Pedido mínimo (Bs)** |
| | `freeDeliveryOver` | **Envío gratis desde (Bs)** |
| | `deliveryFeeItemId` | **Artículo de servicio de envío** (selector de artículos de servicio activos) |
| **Repartidor y tiempo** | `courierTipEnabled` | **Permitir propina al repartidor** |
| | `defaultPromisedMinutes` | **Minutos prometidos por defecto** |

**Valores por defecto** (si no hay fila o si se deja un campo sin tocar; la configuración efectiva
los publica con `isDefault: true`):

| Campo | Default | Rango / valores | Qué controla |
|---|---|---|---|
| `enabled` | `false` | booleano | **Switch maestro** del delivery |
| `allowPrepaid` | `true` | booleano | ¿Se admite **pagado al pedir** (prepago)? |
| `allowCashOnDelivery` | `true` | booleano | ¿Se admite **pago contra entrega** (COD)? |
| `defaultPolicy` | `COD` | `PREPAID` \| `COD` | Política que propone el POS; debe estar permitida (si no, se usa la permitida) |
| `requirePhone` | `true` | booleano | ¿Exige **teléfono de contacto**? |
| `requireAddress` | `true` | booleano | ¿Exige **dirección de entrega**? |
| `requireReference` | `false` | booleano | ¿Exige **referencia** (punto de referencia)? |
| `requireCourier` | `true` | booleano | ¿Exige **repartidor** para pasar a **En camino**? |
| `minOrderAmount` | `0.00` | número `>= 0` (2 decimales) | **Pedido mínimo** sobre la base de ítems (sin envío); **0 = sin mínimo** |
| `freeDeliveryOver` | `0.00` | número `>= 0` (2 decimales) | **Envío gratis** si la base de ítems `>=` el umbral; **0 = sin envío gratis** |
| `deliveryFeeItemId` | `null` | artículo activo, vendible y **no inventariable** | **Artículo de servicio de envío** con el que se factura la tarifa; obligatorio si el envío resultante es `> 0` |
| `courierTipEnabled` | `true` | booleano | ¿Se admite **propina al repartidor** (informativa)? |
| `defaultPromisedMinutes` | `45` | entero `0..480` | Minutos que el POS suma a la hora actual para proponer la **hora prometida** |

> **El `PATCH` es parcial:** puede enviar solo los campos que cambia; los demás conservan su valor
> (o su default si no había fila). La respuesta y la lectura devuelven la **configuración efectiva**
> con todos los campos, `isDefault` (`true` si no hay fila; programa deshabilitado), `updatedAt`
> (ISO o `null`), `updatedById` (o `null`) y `deliveryFeeItem: {id, code, name} | null` (el artículo
> de servicio resuelto).

**Validaciones de la configuración** (400; el backend revalida con estos literales; la página
valida la forma antes de guardar con los de §18.6):

| Campo / regla inválida | Mensaje |
|---|---|
| `allowPrepaid` y `allowCashOnDelivery` **ambas en `false`** | `Debe habilitar al menos una política de pago (pago anticipado o contra entrega).` |
| `defaultPolicy` distinto de `PREPAID`/`COD` | `La política de pago por defecto debe ser "PREPAID" o "COD".` |
| `minOrderAmount` negativo, no numérico o con más de 2 decimales | `El pedido mínimo (minOrderAmount) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| `freeDeliveryOver` negativo, no numérico o con más de 2 decimales | `El umbral de envío gratis (freeDeliveryOver) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| `defaultPromisedMinutes` fuera de `0..480` o no entero | `Los minutos prometidos por defecto (defaultPromisedMinutes) deben ser un entero entre 0 y 480.` |
| `deliveryFeeItemId` inexistente, inactivo, no vendible o inventariable | `El artículo de envío debe ser un artículo de servicio activo, vendible y no inventariable.` |
| Un booleano con valor que no es booleano (p. ej. `enabled`, `allowPrepaid`, `courierTipEnabled`) | `El campo <campo> debe ser booleano.` (p. ej. `El campo enabled debe ser booleano.`) |

---

## 4. Zonas, tarifas, mínimo y envío gratis

### 4.1 Zonas de envío

Una **zona** (`PosDeliveryZone`) es un nombre y una **tarifa** (`fee`, `>= 0`), con **sucursal**
opcional: si la sucursal queda vacía (**«Todas las sucursales»**, `branchId = null`), la zona sirve
para cualquier terminal; si se elige una sucursal, solo aplica a las terminales de esa sucursal. La
zona tiene además **«Activa»** (`active`, default `true`) y **«Orden»** (`sortOrder`, default `0`,
para ordenar el selector).

- **Pestaña Zonas:** tabla **Nombre**, **Sucursal**, **Tarifa**, **Activa**, **Orden**; **«+ Nueva
  zona»** y modal **«Nueva zona»** / **«Editar zona»** con **Nombre**, **Sucursal** (**Todas las
  sucursales** o una sucursal), **Tarifa (Bs)**, **Activa** y **Orden**; **Eliminar** con
  confirmación. La respuesta de zonas agrega `branchName?` además de `branchId?`.
- **Nombre único por empresa y sucursal/sucursal global:** repetir el nombre en el mismo ámbito
  responde **409** `Ya existe una zona de envío con ese nombre.`. Un duplicado en otra sucursal no
  choca (el nombre se repite entre sucursales).
- **Eliminar:** solo si **ningún reparto** la referencia. Si la tiene, el backend responde **409**
  `La zona tiene repartos registrados; desactívela en lugar de eliminarla.` → **desactívela**.
- **API:** `GET /pos/delivery/zones` devuelve `{items: [...]}` ordenado por **Orden**, **Nombre** e
  **id**; `POST`/`PATCH` devuelven la zona creada/editada; `DELETE` devuelve `{id, deleted: true}`.
- **Validaciones de la zona** (el formulario tiene además mensajes propios de forma, §18.6):
  `name` 1..60 → `El nombre de la zona es obligatorio y debe tener
  entre 1 y 60 caracteres.`; `fee` `>= 0` con hasta 2 decimales → `La tarifa de la zona debe ser
  un número mayor o igual a 0 con hasta 2 decimales.`; `sortOrder` entero `0..9999` → `El orden de
  la zona (sortOrder) debe ser un entero entre 0 y 9999.`; una `branchId` inexistente → `La
  sucursal de la zona no existe.`; zona inexistente → **404** `Zona de envío no encontrada`.
- **La zona se guarda por `zoneId` con snapshot `zoneName`:** si luego la renombra o cambia su
  tarifa, los repartos ya creados **conservan** su nombre y su tarifa (el importe facturado).
- **Al crear un reparto**, la zona debe estar **activa**, ser del tenant y **de la sucursal del
  terminal (o global)**; si no: **400** `La zona de envío no existe o no está activa.`.

**Ejemplo de zonas** (empresa con una sucursal `SUC-01 Casa Matriz`):

| Nombre | Sucursal | Tarifa (Bs) | Activa | Orden |
|---|---|---|---|---|
| Centro | SUC-01 Casa Matriz | 10,00 | Sí | 1 |
| Norte | SUC-01 Casa Matriz | 15,00 | Sí | 2 |
| Zona franca | Todas las sucursales | 0,00 | Sí | 3 |

### 4.2 Cómo se calcula el envío

Con el carrito ya armado, el backend calcula en este orden:

```
base   = Σ lineTotal de los ítems del carrito (SIN envío; con descuentos manuales/automáticos)
free   = freeDeliveryOver > 0  y  base >= freeDeliveryOver
fee    = free ? 0 : round2(feeZona + max(0, distanceKm − distanceBaseKm) × distanceFeePerKm)
         // el recargo por distancia solo existe con distanceFeeEnabled = true (§23)
total  = base + fee   (con el envío facturado por su artículo; ver §5 para IVA incluido/excluido)
```

1. **Zona:** obligatoria y válida (§4.1).
2. **Pedido mínimo:** si `base < minOrderAmount` → **400** `El pedido mínimo para delivery es Bs
   <min>.` (p. ej. `El pedido mínimo para delivery es Bs 30.00.`). La base es la de **ítems, sin
   envío**. Los importes de los **mensajes** se escriben con **2 decimales y punto** (`Bs 30.00`,
   `Bs 30.50`, `Bs 30.55`); los importes **en pantalla** (totales, tablas y PDF) van en **formato
   local es-ES** (`Bs 30,00`, `Bs 1.005,12`). Es la misma convención que los mensajes de 2.5: el
   backend y el POS emiten el literal con `30.00`, y la pantalla pinta los importes con coma.
3. **Envío gratis:** si `freeDeliveryOver > 0` y `base >= freeDeliveryOver`, el envío es **gratis**
   (`freeDelivery = true`, `fee = 0`). Se evalúa **sobre la base de ítems antes del envío**: el
   envío no se suma para alcanzar el umbral.
4. **Tarifa:** si no es gratis, `fee = feeZona`; con **`distanceFeeEnabled = true`** (2.6-b) se
   suma el **recargo por distancia** `max(0, distanceKm − distanceBaseKm) × distanceFeePerKm`
   (§23) y `distanceSurcharge` guarda esa parte.
5. **Artículo de envío:** si `fee > 0` y no hay `deliveryFeeItemId` configurado → **400** `El envío
   requiere configurar el artículo de servicio de envío.`.

**Ejemplo con la configuración de la guía** (`minOrderAmount = 30,00`, `freeDeliveryOver = 150,00`,
zona **Centro** = 10,00, zona **Norte** = 15,00, artículo `ENVIO` con IVA 13 % **incluido**):

| Carrito | Base | Zona | ¿Mínimo? | ¿Gratis? | Envío | Total |
|---|---|---|---|---|---|---|
| 1 × `CAFE` (Bs 100,00) | 100,00 | Centro | Sí | No (100 < 150) | 10,00 | **110,00** |
| 1 × `CAFE` (Bs 100,00) | 100,00 | Norte | Sí | No (100 < 150) | 15,00 | **115,00** |
| 2 × `CAFE` (Bs 100,00) | 200,00 | Centro | Sí | **Sí** (200 ≥ 150) | 0,00 | **200,00** |
| 1 × `CAFE` (100,00) + 1 × `TAZA` (50,00) | 150,00 | Norte | Sí | **Sí** (150 ≥ 150) | 0,00 | **150,00** |
| 1 × `CAFE` (100,00) + 1 × `TAZA` (49,99) | 149,99 | Centro | Sí | No (149,99 < 150) | 10,00 | **159,99** |
| 1 × `TAZA` (Bs 50,00) | 50,00 | Centro | Sí | No | 10,00 | **60,00** |
| 1 × artículo de **Bs 25,00** | 25,00 | Centro | **No** (25 < 30) | — | — | **400** por mínimo |

- **Bordes:** `base = 30,00` **cumple** el mínimo; `base = 29,99` lo incumple. `base = 150,00`
  **alcanza** el envío gratis; `base = 149,99` no.
- **`minOrderAmount = 0`** → no hay mínimo. **`freeDeliveryOver = 0`** → no hay envío gratis nunca
  (aunque la base sea muy alta, se cobra la tarifa de la zona). **`fee = 0` en la zona** → el envío
  cuesta 0, pero `freeDelivery` solo se marca cuando se alcanzó el umbral de envío gratis.
- **El pedido mínimo y el envío gratis se evalúan con la base del carrito**, no con el total ni con
  la propina.

**Tarifa por distancia (Incremento 2.6-b, opcional).** Con `distanceFeeEnabled = true`, la
**zona** sigue aportando su tarifa base (`fee`) y la **distancia** agrega un recargo por km a
partir de `distanceBaseKm` (default **5**): `distanceSurcharge = round2(max(0, distanceKm −
distanceBaseKm) × distanceFeePerKm)`; `deliveryFee = free ? 0 : round2(feeZona +
distanceSurcharge)`; **envío gratis ⇒ recargo 0**. `distanceKm` es **obligatoria** (número `> 0`,
`<= 9999`, hasta 2 decimales); `freeDeliveryOver` y el mínimo siguen sobre la base de ítems. Se
guarda en el reparto `distanceKm`/`distanceSurcharge` y el re-precio del COD la recalcula con la
distancia guardada y la configuración/zona vigentes. Fórmula, ejemplos numéricos y errores en
**§23**.

---

## 5. El artículo de servicio de envío y su IVA

El envío se factura como una **línea de servicio** dentro de la misma factura del reparto: **no**
hay un documento ni una cuenta contable de envío. Esa línea usa el **artículo de servicio de
envío** configurado (`deliveryFeeItemId`), y **su indicador de IVA** es el que decide el
tratamiento fiscal del envío (incluido, excluido o exento). Por eso el artículo debe ser:

- **Activo** y **vendible**;
- **No inventariable** (un **servicio**): el envío **no mueve stock ni kardex**;
- No un kit ni un artículo con lote/serie.

**Cómo crearlo (paso a paso):**

1. Vaya a **Datos Maestros → Artículos** y cree (o localice) el artículo de servicio. Por ejemplo
   **Código** `ENVIO`, **Nombre** «Envío», **Tipo de artículo**: marque **Venta** (y **Compra** si
   aplica) y **no** marque **Inventario** (es un servicio, no inventariable), **Activo**, **Vendible**
   activo, **Indicador de IVA** `IVA 13 % (BOLIVIA_SIN)` (o el que corresponda a la política de la
   empresa) y precio de lista `0` (el importe de la línea lo pone la **tarifa** de la zona, no el
   precio del artículo). Ver el capítulo [04 — Maestros](../user-manual/04-maestros.md).
2. Vuelva a **Delivery → Configuración → Tarifas** y selecciónelo en **«Artículo de servicio de
   envío»**; guarde.
3. Si su empresa tiene **contabilidad activa**, verifique que el **indicador de IVA** del artículo
   tenga su cuenta de IVA configurada (mapeo/indicador). El envío usa las cuentas de **ingreso y
   IVA de siempre**: **no** hay cuenta ni `EntryType` nuevos.

**Cómo se factura la línea de envío:**

- Precio = **tarifa** de la zona (`fee`), **cantidad 1**, **sin descuentos**, **sin stock**;
- Se agrega **al final** de la factura, con la marca `SaleInvoiceItem.isDeliveryFee = true`;
- Su importe y su IVA salen del **motor único de precios** con el indicador del artículo
  configurado; el nombre del artículo (p. ej. «Envío») es el que se ve en el ticket/PDF;
- **Cuándo hay línea de envío:** solo cuando `fee > 0`. Si el envío es **gratis** por umbral o la
  tarifa de la zona es `0`, **no** se agrega línea de envío a la factura ni se envía `deliveryFee`
  (`deliveryFee = 0`); `freeDelivery` es `true` **solo** si se alcanzó el umbral (una zona con
  tarifa `0` cobra 0 sin marcar `freeDelivery`).
- **`POST /pos` con `deliveryFee`:** el parámetro admite `{itemId, amount}` (`amount` `0..100000`
  con hasta 2 decimales; si el importe no es válido → **400** `El importe del envío debe ser un
  número entre 0 y 100000 con hasta 2 decimales.`), exige que la empresa tenga configurado el
  artículo de servicio de envío y que `itemId` sea **ese** artículo; no exige `enabled = true`.
  Un `amount = 0` se acepta y agrega una línea de servicio de importe 0 marcada `isDeliveryFee`;
  el flujo de delivery **no** la manda cuando el envío es 0. En `POST /pos` la línea de envío se
  agrega **después** de la lealtad y los regalos: **no** recibe descuento de cupón/puntos ni entra
  en la base de lealtad. La línea de envío no altera las ventas sin envío: sin `deliveryFee`, el
  `POST /pos` responde y factura **igual que antes**.

**Ejemplos con base Bs 100,00 y tarifa Bs 10,00** (cómo cambia el IVA del envío según el artículo):

| Indicador del artículo de envío | Línea de envío | Subtotal | IVA | Total |
|---|---|---|---|---|
| `BOLIVIA_SIN` / `STANDARD` con IVA 13 % **incluido** | 10,00 (neto 8,70 + IVA 1,30) | 95,70 | 14,30 | **110,00** |
| IVA 13 % **excluido** (precio neto) | 10,00 + IVA 1,30 = 11,30 | 97,00 | 14,30 | **111,30** |
| **Exento** (tasa 0) | 10,00 (neto 10,00 + IVA 0,00) | 97,00 | 13,00 | **110,00** |

> El primer caso es el de esta guía (el envío es un importe final; el total es `base + fee`). Si el
> artículo de envío tiene IVA **excluido**, la tarifa es el **precio neto** y la factura le suma su
> IVA; si está **exento**, el envío no lleva IVA. En todos los casos **`neto + IVA = total`** y el
> asiento sale del motor único.

**Errores típicos del artículo de envío:**

| Situación | Mensaje (400) |
|---|---|
| El envío resultante es `> 0` y no hay artículo configurado (o el configurado dejó de ser un servicio activo/vendible/no inventariable) | `El envío requiere configurar el artículo de servicio de envío.` |
| Al **guardar la configuración**, el artículo elegido no es un servicio activo, vendible y no inventariable | `El artículo de envío debe ser un artículo de servicio activo, vendible y no inventariable.` |
| Se envía un `deliveryFee` con un artículo distinto del configurado | `El artículo de envío no es el configurado para la terminal.` |
| Se envía `deliveryFee` sin artículo configurado en la empresa | `El envío no está configurado.` |
| `deliveryFee.amount` fuera de `0..100000` o con más de 2 decimales | `El importe del envío debe ser un número entre 0 y 100000 con hasta 2 decimales.` |

---

## 6. Políticas de pago: prepago y contra entrega

La empresa decide **qué políticas admite** y cuál es la **por defecto** (§3). El cajero elige la
política en el modal **«Datos de entrega»**; si no la elige, el backend usa la **por defecto** (o la
única permitida si la por defecto no lo está).

| | **Contra entrega (COD)** | **Prepago (pagado al pedir)** |
|---|---|---|
| **Cuándo se cobra** | Al **entregar** el reparto (modal **«Entregar reparto»**) | Al **crear** el reparto (bloque **Pagos**) |
| **Pagos en el alta** | **No** se admiten: `Los pagos se registran al entregar en un reparto contra entrega.` | **Obligatorios**: deben sumar el total estimado |
| **Factura POS** | Se crea **al entregar** | Se crea **al crear**; el reparto nace `PENDING` con `saleInvoiceId` |
| **Stock/kardex** | **No** se reserva ni se mueve al crear; se **revalida y descuenta al entregar** | Se mueve **al crear** |
| **Asiento contable** | **Al entregar** | **Al crear** |
| **Cobro y arqueo** | **Al entregar**, en la **sesión abierta** de ese momento | **Al crear**, en la **sesión de creación** |
| **Totales del reparto** | **Estimación** al crear; se **recalculan al entregar** con el motor vigente | Los de la **factura** creada |
| **Si se cancela o no se entrega** | **Nada que revertir** (no hubo factura, stock ni cobro) | Se **anula la factura** con supervisor: revierte pagos, stock/kardex, asiento y lealtad |
| **Medios admitidos** | Efectivo, tarjeta, transferencia o **QR** (sin crédito ni abono) | Efectivo, tarjeta, transferencia o **QR** (sin crédito ni abono) |

- **Sin crédito ni anticipo:** el delivery solo admite pagos en **efectivo, tarjeta, transferencia o
  QR**; si se envía otro medio → **400** `El delivery solo admite pagos en efectivo, tarjeta,
  transferencia o QR.`. La **propina del cajero** (2.3) no aplica en delivery.
- **Pago único:** los medios se reparten en `payments` (puede mezclar, por ejemplo, efectivo +
  tarjeta) y deben **sumar exactamente el total** → si no, **400** `Los pagos deben sumar el total
  de la venta (Bs <total>).`.
- **Política no habilitada:** si se pide `PREPAID` con `allowPrepaid = false` → **400** `El pago
  anticipado no está habilitado.`; si se pide `COD` con `allowCashOnDelivery = false` → **400** `El
  pago contra entrega no está habilitado.`.
- **Programa apagado:** crear un reparto con `enabled = false` → **400** `El delivery no está
  habilitado.`.

### 6.1 Ejemplo COD (contra entrega)

Configuración de la guía; cliente identificado; 1 × `CAFE` (Bs 100,00); zona **Centro** (10,00);
`minOrderAmount 30,00`; `freeDeliveryOver 150,00`; artículo `ENVIO` con IVA 13 % incluido; repartidor
**Luis Pérez**; propina al repartidor **Bs 5,00**.

1. **Crear reparto** (COD): en el modal, **Subtotal 100,00** (base de ítems con IVA) + **Envío
   10,00** = **Total 110,00**; propina 5,00 (informativa). Al crear, el reparto guarda `subtotal
   95,70` (neto), `tax 14,30`, `total 110,00`, `deliveryFee 10,00`; estado **`PENDING`**,
   `saleInvoiceId = null`. **No** hay factura, stock, asiento ni cobro.
2. **Preparar** (`PENDING → PREPARING`).
3. **En camino** (`PREPARING → ON_THE_WAY`, con repartidor **Luis Pérez**); `dispatchedAt`.
4. **Entregar**: el cajero cobra **110,00** (efectivo) y anota la propina de **5,00** para Luis.
   - Se recalcula el total con el motor vigente: sigue en **110,00**.
   - Se crea la **factura POS** en la sesión abierta: ítems + línea **Envío** 10,00; total
     **110,00**; stock de `CAFE` descontado; asiento y cobro como cualquier venta POS.
   - El reparto queda **`DELIVERED`** con `deliveredAt` y `saleInvoiceId`; `courierTipAmount =
     5,00`.
   - La **propina de 5,00 no integra** el total, los pagos, la factura, el asiento ni el arqueo.
5. En el **reporte** del día: `delivered = 1`, `salesTotal = 110,00`, `deliveryFees = 10,00`,
   `courierTips = 5,00`; por repartidor, Luis: `delivered = 1`, `salesTotal = 110,00`,
   `courierTips = 5,00`; por zona, Centro: `deliveries = 1`, `delivered = 1`, `salesTotal =
   110,00`.

> **Ojo con el «Subtotal» en este ejemplo:** el modal muestra **Subtotal 100,00** + **Envío 10,00**
> = **Total 110,00** (base de ítems con IVA), mientras el listado/detalle y la factura publican
> `subtotal 95,70` (neto sin IVA), `tax 14,30`, `total 110,00` y `deliveryFee 10,00`:
> `(95,70 + 14,30) − 10,00 = 100,00`. Son dos conceptos distintos, no un error; ver §9.2.

### 6.2 Ejemplo prepago

Configuración de la guía; 2 × `TAZA` (Bs 50,00 cada una) = base **100,00**; zona **Centro** (10,00);
artículo `ENVIO`; el cliente paga **110,00** en efectivo al pedir:

1. **Cobrar y crear reparto** (prepago): el modal muestra **Subtotal 100,00** (base de ítems con
   IVA) + **Envío 10,00** = **Total 110,00**; el cajero registra **Efectivo 110,00** en **Pagos**;
   la factura publica `subtotal 95,70` (neto), `tax 14,30`, `total 110,00` (§9.2).
2. Al crear: se emite la **factura POS** (2 × `TAZA` + **Envío** 10,00) en la **sesión de creación**;
   se descuenta el stock de las 2 `TAZA`; se registra el **cobro** de 110,00; se arma el asiento.
   El reparto queda **`PENDING`** con `saleInvoiceId` = la factura y `subtotal/tax/total` de la
   factura. El arqueo de esa sesión sube **110,00** en efectivo.
3. **Preparar** y **En camino** (con repartidor).
4. **Entregar** (prepago): **no** se piden pagos; la factura ya existe; solo se registra
   **`DELIVERED`** y `deliveredAt` (y la propina si viene). `invoiceId` queda intacto. El arqueo
   **no** vuelve a moverse.
5. Si en cambio se **cancela** en `PENDING` o `PREPARING` (o se marca **no entregado** desde
   `ON_THE_WAY`): se anula la factura con **supervisor** (`pos:supervisor` + `sale-invoices:cancel`)
   y la reversión devuelve pagos, stock/kardex, asiento y lealtad (§11).

---

## 7. Repartidores, datos de entrega, hora prometida y propina

### 7.1 Repartidores

Los **repartidores** (`PosCourier`) son una **lista interna del POS** (reparto propio): **no** hay
apps de terceros ni TMS. Campos: **Nombre** (`name`, 1..60), **Teléfono** (`phone?`, hasta 30) y
**Activo** (`active`, default `true`).

- **Pestaña Repartidores:** tabla **Nombre**, **Teléfono**, **Activo**; **«+ Nuevo repartidor»** y
  modal **«Nuevo repartidor»** / **«Editar repartidor»**; **Eliminar** con confirmación.
- **Nombre único por empresa:** duplicado → **409** `Ya existe un repartidor con ese nombre.`.
- **Eliminar:** solo si **no tiene repartos**; si tiene → **409** `El repartidor tiene repartos
  registrados; desactívelo en lugar de eliminarlo.` → **desactívelo**.
- **API:** `GET /pos/delivery/couriers` devuelve `{items: [...]}`; `POST`/`PATCH` devuelven el
  repartidor; `DELETE` devuelve `{id, deleted: true}`.
- **Solo se asignan repartidores activos** al crear o al despachar. Si `requireCourier = true`
  (default), pasar a **En camino** sin repartidor → **400** `Debe asignar un repartidor antes de
  despachar.`; el cajero puede elegirlo en la transición.
- **Ejemplo:** `Luis Pérez` (tel. 700-00001, activo) y `Ana Gómez` (tel. 700-00002, activa).

### 7.2 Cliente y datos de entrega

El reparto exige un **cliente identificado y activo**: el **consumidor final** (cliente genérico) no
se admite → **400** `El delivery requiere un cliente identificado.`; un socio inexistente →
**404** `Socio no encontrado`.

| Dato | Campo (API) | Regla | Mensaje si falta (400) |
|---|---|---|---|
| **Teléfono de contacto** | `contactPhone` | Si `requirePhone` (default `true`): 5..30 | `El teléfono de contacto es obligatorio para el delivery.` |
| **Dirección de entrega** | `shipToAddress` | Si `requireAddress` (default `true`): 3..200 | `La dirección de entrega es obligatoria.` |
| **Referencia** | `reference` | Si `requireReference`: 1..120 | `La referencia de entrega es obligatoria.` |
| **Notas** | `notes` | Opcional; hasta 240 | — |
| **Hora prometida** | `promisedAt` | Opcional; si viene, fecha/hora válida y **futura al crear** | `La hora prometida no es válida.` / `La hora prometida debe ser futura.` |

El modal **«Datos de entrega»** valida la forma con sus propios mensajes (largos, propina con
decimales o tope, QR con referencia; §18.6) y el backend revalida con los literales de la tabla.
Las **direcciones son texto**: no hay maestro de direcciones ni geolocalización. El POS propone la
**hora prometida** como **ahora + `defaultPromisedMinutes`** (45 por defecto) y el cajero puede
cambiarla; el backend valida que sea válida y futura **al crear** (al despachar no se revalida la
futuridad).

### 7.3 Propina al repartidor (informativa por defecto; real con `courierTipReal`)

- `courierTipAmount` es un importe **`0..100000`** con hasta **2 decimales**; si no es un número
  `>= 0` → **400** `La propina al repartidor debe ser un número mayor o igual a cero.`.
- Con **`courierTipEnabled = false`** y un importe `> 0` → **400** `La propina al repartidor no
  está habilitada.`.
- Es **informativa**: **no** integra el `total`, los `payments`, la factura, el asiento ni el
  arqueo; se asume **en efectivo para el repartidor** (declarado). Se guarda en el reparto
  (`courierTipAmount`, default `0`) y se puede **editar al entregar** (o al marcar no entregado).
- La propina del **cajero** (2.3) no aplica en delivery: no hay propina de la venta ni línea de
  propina en la factura.
- **Ejemplo:** total 110,00; propina 5,00 → el cliente paga **110,00** (no 115,00); el repartidor
  recibe **5,00** en efectivo (por fuera del cobro); el reparto reporta `courierTips = 5,00` y la
  factura/asiento/arqueo siguen en **110,00**.
- **Propina real (`courierTipReal = true`, Incremento 2.6-b):** con una propina `> 0`, al crear el
  reparto nace **`PENDING`** (pendiente de cobro al entregar); al **Entregar** pasa a **`PAID`**
  con `courierTipPaidAt`; al **No entregado** o **Cancelar** (si estaba `PENDING`) pasa a
  **`VOID`**. Se cobra **en efectivo, directamente al repartidor, al entregar**, y **sigue sin
  integrar** el total, los pagos, la factura, el IVA, el asiento ni el arqueo; `PAID` no se
  revierte. Estado `INFO` cuando `courierTipReal = false` o la propina es `0`. Detalle, estado y
  reporte en **§21**.

---

## 8. Artículos del reparto y reglas del carrito

- **Solo artículos inventariables simples:** activos, vendibles, **inventariables**, **sin lote ni
  serie** (`trackingType = NONE`) y **que no sean kits**. Si un ítem no cumple →
  **400** `El delivery solo admite artículos inventariables simples (sin lote, serie ni kit).`;
  artículo inexistente → **404** `Artículo <id> no encontrado`.
- **Líneas:** de **1 a 100** líneas → fuera de rango: **400** `El delivery debe tener entre 1 y
  100 líneas.`; cantidad no positiva → **400** `La línea <n>: la cantidad debe ser un número mayor
  a cero.`. Se guarda un **snapshot validado** de cada ítem
  (`itemId, code, name, quantity, price, discountPct?, discountAmt?, discountTotal,
  taxIndicatorId?, uomId?, lineTotal`) al crear el reparto; al entregar (COD) se recalcula con el
  motor vigente.
- **Descuento manual de línea:** permitido, con el **mismo motor y tope** del POS
  (`posLineDiscountMaxPct` y excepción de supervisor con `pos:supervisor` + `discounts:authorize`)
  igual que en `POST /pos`. La excepción se puede pedir en el **alta**
  (`POST /pos/deliveries` con `supervisor` y `discountOverrideReason`) y al **entregar** un COD
  (`POST /pos/deliveries/:id/deliver` con los mismos campos): al entregar se re-precio con el motor
  vigente y el tope puede volver a exigirse; el `POST /pos` que factura sigue siendo autoritativo.
  **No** hay `priceOverride` (precio manual), ni UDF, ni `orderId` (no nace de un pedido).
- **Precios:** los del motor único (precio efectivo resuelto para el socio + `pricePosSaleLine` +
  indicador + `calcLineWithIndicator`), igual que una venta POS normal.
- **Sin lealtad canjeable:** no hay cupón, canje de puntos ni regalos en delivery. La **acumulación
  automática** de puntos **sí** ocurre si el programa de lealtad está activo y el cliente está
  identificado, porque la factura del reparto es una **venta POS normal**; el canje y los regalos
  no se ofrecen en el modo Delivery. Al pasar al modo **Delivery** con lealtad aplicada en el
  carrito, el POS la retira y avisa **`El delivery no usa lealtad: se quitaron el cupón, los
  puntos y los regalos.`**.
- **Precio manual:** el delivery **no** admite precio manual (`priceOverride`) en las líneas; si
  hay una línea con precio manual, el POS avisa **`El delivery no admite precio manual en las
  líneas: quita el precio manual antes de continuar.`** y no deja continuar. El **descuento
  manual** sí se admite (con su tope y excepción, §8).
- **Propina del cajero:** no aplica en delivery (§7.3).

---

## 9. El flujo en el POS (paso a paso)

### 9.1 Modo Delivery

Con `enabled = true`, el POS muestra el modo **«Delivery»** junto a **«Vender» / «Pedido» /
«Cotización»**. En el modo Delivery:

- Se usa el **mismo catálogo, carrito y cliente** que la venta; el botón primario del carrito es
  **«Continuar con delivery»** (en vez de **«Cobrar»**).
- No se muestran **«Aparcar venta»** ni **«Asignar lotes/series»**; no hay lealtad canjeable ni
  propina de cajero.
- Si el carrito no tiene un **cliente identificado**, el POS avisa y **no deja continuar**; al
  intentar crear, el backend responde **400** `El delivery requiere un cliente identificado.`.

### 9.2 Crear el reparto

1. Seleccione un **cliente identificado y activo** (no el consumidor final).
2. Agregue al carrito los artículos permitidos (inventariables simples, sin lote/serie/kit). Con
   el carrito vacío el POS avisa **`Agrega al menos un artículo antes de crear un reparto.`** y el
   botón no crea nada; sin caja abierta, el botón queda deshabilitado con el tooltip **`Abre la
   caja para crear un reparto`**.
3. Pulse **«Continuar con delivery»**.
4. En el modal **«Datos de entrega»** complete:
   - **Datos de entrega:** **Dirección de entrega**, **Teléfono de contacto** y **Referencia**;
   - **Entrega:** **Zona de envío** (de la sucursal del terminal o global), **Repartidor
     (opcional)** (solo activos; puede asignarse después al despachar), **Hora prometida** (default
     ahora + minutos prometidos), **Política de pago** (**Contra entrega (COD)** o **Pagado al pedir
     (prepago)**), **Propina al repartidor (opcional)** (si está habilitada; es informativa) y
     **Notas de entrega (opcional)**.
5. Revise los totales: **Subtotal**, **Envío** (o **Envío (gratis)**, con el valor **Gratis**) y
   **Total**; el POS muestra el envío calculado con la configuración y las zonas, y avisa que el
   total definitivo lo confirma el backend con el artículo de envío configurado (el backend es el
   autoritativo).

   > **«Subtotal» del modal ≠ `subtotal` del API.** En el modal **«Datos de entrega»**, **Subtotal**
   > es la **base de ítems con IVA incluido** (Σ `lineTotal` del carrito, **sin envío**): es la
   > misma base con la que se evalúan el mínimo y el envío gratis. En cambio, el `subtotal` que
   > publican el **listado** y el **detalle** del reparto y la **factura** es el **neto sin IVA**,
   > acompañado de `tax` y `total` (`total = subtotal + tax`); el **reporte** publica
   > `salesTotal` = Σ `total` (no publica `subtotal`). **No es un defecto: son dos conceptos** (la
   > base comercial del carrito con impuesto vs. el neto fiscal). En el detalle/factura,
   > `(subtotal + tax) − deliveryFee` = base de ítems con IVA cuando el envío facturado es la
   > tarifa (artículo de envío con IVA **incluido** o **exento**; si el artículo de envío tiene IVA
   > **excluido**, el envío facturado es `deliveryFee` + su IVA). **Ejemplo (§6.1):** el modal
   > muestra **Subtotal 100,00** + **Envío 10,00** = **Total 110,00**; la factura y el
   > listado/detalle publican `subtotal 95,70`, `tax 14,30`, `total 110,00` y `deliveryFee 10,00`
   > → `(95,70 + 14,30) − 10,00 = 100,00`.
6. Según la política:
   - **Contra entrega (COD):** pulse **«Crear reparto»**. No hay pagos; se crea el reparto `PENDING`
     con los totales estimados.
   - **Prepago:** en el bloque **Pagos** agregue los medios (**Efectivo**, **Tarjeta**,
     **Transferencia**, **QR**) que sumen el total y pulse **«Cobrar y crear reparto»**. Se crea la
     factura y el reparto `PENDING`.
7. Al crear, el POS muestra el aviso con el código (**«Reparto DEL-000001 creado»**), **limpia el
   carrito** y el reparto queda en la lista.

**Datos del alta (API).** `POST /pos/deliveries` acepta `terminalId?` y `posSessionId?` (**al
menos uno**; con `posSessionId` la sesión debe estar `OPEN`, ser del usuario y corresponder a la
terminal —si no, `La sesión de caja no corresponde a la terminal indicada.`—; sin `posSessionId`,
se toma la **sesión `OPEN`** del usuario en la terminal indicada; si falta `terminalId`, **400**
`El terminal (terminalId) debe ser un entero positivo.`), `courierId?` (repartidor **activo**) y,
si un descuento manual supera el tope, `supervisor` + `discountOverrideReason`. La sesión abierta
se valida en la **terminal del reparto** (si no → **409** `Abre la caja para registrar el
delivery.`); no se puede crear sobre una sesión cerrada. **Orden de validación:** delivery
habilitado → cliente identificado → política permitida → terminal/sesión → sucursal → zona →
repartidor → datos de entrega → propina → artículos y precio (mínimo, envío gratis, tarifa y
artículo de envío) → excepción de descuento → pagos (prepago). **Respuestas:** el alta
(`POST /pos/deliveries`) responde **201**; `status`, `deliver`, `not-delivered` y `cancel`
responden **200**.

> Si falta un dato obligatorio, la zona no es válida, no se alcanza el mínimo o falta el artículo de
> envío, el POS muestra el **literal del backend** (los de §17) y no crea nada.

### 9.3 Ver y operar los repartos

- **Botón «Repartos»** en la barra del POS (modo Delivery): abre el modal **«Repartos»** con los
  repartos del **terminal** (hoy; filtro de estado) y las columnas/datos **Código**, **Cliente**,
  **Dirección**, **Zona**, **Total**, **Estado**, **Repartidor**, **Hora prometida**.
- **Acciones según estado:** **Preparar** (`PENDING → PREPARING`), **En camino** (`PREPARING →
  ON_THE_WAY`; si `requireCourier` y falta repartidor, pide seleccionarlo), **Entregar**
  (`ON_THE_WAY`; COD → modal de cobro; prepago → confirmación), **No entregado** (`ON_THE_WAY`;
  motivo; prepago → supervisor), **Cancelar** (`PENDING` o `PREPARING`; motivo; prepago →
  supervisor) y **Comprobante** (PDF).
- Tras cada acción la lista se refresca; los avisos de éxito son **«Reparto actualizado»**
  (Preparar/En camino), **«Reparto creado»**, **«Entrega registrada»**, **«Reparto no entregado»**
  y **«Reparto cancelado»**. **«Comprobante»** abre/descarga el PDF (no muestra un aviso de éxito;
  si falla: **`No se pudo generar el comprobante de entrega.`**).
- La **pestaña Repartos** de la página `/pos-delivery` ofrece el listado con filtros **Estado**,
  **Desde**, **Hasta** y buscador **«Buscar por código, cliente, teléfono o dirección...»**, el
  detalle y las acciones; **«Comprobante»** descarga/abre el PDF. El listado del API
  (`GET /pos/deliveries`) pagina con `page` (default **1**) y `limit` (default **20**, máx.
  **100**), ordena por `createdAt desc, id desc` y busca por código, cliente, teléfono o
  dirección.

---

## 10. Cadena de estados y transiciones

| Estado | Significado | ¿Terminal? |
|---|---|---|
| `PENDING` | Reparto creado, aún no se prepara | No |
| `PREPARING` | En preparación | No |
| `ON_THE_WAY` | Despachado, en camino (con repartidor si `requireCourier`) | No |
| `DELIVERED` | Entregado y facturado (COD: factura al entregar; prepago: ya existía) | **Sí** |
| `NOT_DELIVERED` | No entregado (intento fallido; `attempts` se incrementa) | **Sí** |
| `CANCELLED` | Cancelado antes de salir a la calle | **Sí** |

**Transiciones permitidas** (`POST /pos/deliveries/:id/status`, body `{status: 'PREPARING' |
'ON_THE_WAY', courierId?}`; `pos:create` + sesión abierta):

| Desde | Hacia | Notas |
|---|---|---|
| `PENDING` | `PREPARING` | **Preparar**; `courierId` opcional (asigna repartidor activo sin despachar) |
| `PREPARING` | `ON_THE_WAY` | **En camino**; `courierId` opcional para asignar repartidor; `dispatchedAt` |
| `PENDING` | `ON_THE_WAY` | **No permitida**: la cadena es estricta (hay que pasar por `PREPARING`) |
| `ON_THE_WAY` | `DELIVERED` | **Entregar** (`/deliver`) |
| `ON_THE_WAY` | `NOT_DELIVERED` | **No entregado** (`/not-delivered`) |
| `PENDING` o `PREPARING` | `CANCELLED` | **Cancelar** (`/cancel`) |
| `DELIVERED`, `NOT_DELIVERED`, `CANCELLED` | cualquiera | **No** se reabren ni se cambian |

- **Transición inválida** → **409** `Transición de reparto no permitida: <actual> → <pedida>.`
  (p. ej. `Transición de reparto no permitida: PENDING → ON_THE_WAY.`).
- **`ON_THE_WAY`** exige repartidor cuando `requireCourier = true` → **400** `Debe asignar un
  repartidor antes de despachar.`; el repartidor se puede asignar en el alta o en la transición, y
  debe estar **activo**.
- Cada transición escribe `AuditLog` **`POS_DELIVERY`** `UPDATE` con `after: {from, to,
  courierId?, courierName?, invoiceId?, reason?, attempts?}`; el alta deja **`POS_DELIVERY`**
  `CREATE`.

---

## 11. Entregar y cobrar contra entrega

**Entregar** (`POST /pos/deliveries/:id/deliver`, `pos:create` + terminal accesible + **sesión
abierta** → si no: **409** `Abre la caja para registrar la entrega.`):

- Solo desde **`ON_THE_WAY`**; si no → **400** `Solo se puede entregar un reparto en camino.`.
- **Contra entrega (COD):** el cuerpo lleva `{payments, courierTipAmount?}` y puede llevar
  `supervisor` + `discountOverrideReason` si al re-preciar un descuento manual supera el tope.
  1. Se **recalcula el total** con el motor vigente: precio efectivo del socio + `pricePosSaleLine`
     + indicador del snapshot (con el descuento manual original re-aplicado), y se re-evalúa el
     **envío** (gratis/tarifa) con la configuración y la zona vigentes. El **pedido mínimo no se
     re-exige** al entregar.
  2. Si el total **cambió** respecto del estimado del reparto, se actualizan `deliveryFee`,
     `freeDelivery`, `subtotal`, `tax` y `total` del reparto; los `payments` deben sumar el **total
     nuevo**; si no → **400** `Los pagos deben sumar el total de la venta (Bs <total>).`.
  3. Se crea la **factura POS** en la **sesión abierta actual** del cajero/terminal: ítems del
     snapshot + **línea de envío** (solo si `fee > 0`) + pagos; **sin lealtad canjeable ni propina
     de cajero**.
  4. El reparto queda **`DELIVERED`** con `deliveredAt`, `saleInvoiceId` y los totales de la
     factura.
- **Prepago:** el cuerpo **no** lleva pagos (si los lleva → **400** `El reparto prepago ya está
  pagado; no se registran pagos al entregar.`); la factura **ya existe** (si faltara → **400** `El
  reparto no tiene factura asociada.`); solo se registra **`DELIVERED`** y `deliveredAt` (y
  `courierTipAmount` si viene); `saleInvoiceId` queda intacto.
- **Caja abierta:** si la sesión se cerró entre el despacho y la entrega, el cajero debe **abrir
  caja** en la terminal y reintentar (el reparto sigue `ON_THE_WAY`).
- **Cambio de total en COD:** si un precio o promoción cambió entre el alta y la entrega, el cobro
  debe ajustarse al total recalculado; el reparto guarda los totales definitivos de la factura y el
  reporte cuenta esos importes.

**Ejemplo de recálculo (COD):** el reparto se creó con 1 × `CAFE` a **Bs 100,00** (envío Centro
10,00; total **110,00**). Antes de entregar, el precio vigente del `CAFE` sube a **Bs 110,00**:

- Al entregar se recalcula: base 110,00 + envío 10,00 → subtotal **104,40**, IVA **15,60**, total
  **120,00**; el reparto actualiza sus totales.
- Si el cajero envía pagos por **110,00** → **400** `Los pagos deben sumar el total de la venta (Bs
  120.00).`; con pagos que sumen **120,00** la entrega se registra y la factura sale por **120,00**.

**Medios y propina:** los `payments` pueden ser uno o varios (p. ej. **Efectivo 60,00 +
QR 50,00**); la propina al repartidor se informa aparte y **no** suma al total ni a los pagos.

---

## 12. No entregado y cancelación (con supervisor en prepago)

### 12.1 No entregado

**No entregado** (`POST /pos/deliveries/:id/not-delivered`, `pos:create` + sesión abierta):

- Solo desde **`ON_THE_WAY`**; si no → **400** `Solo se puede marcar no entregado un reparto en
  camino.`.
- **`reason`** obligatorio, **3..120** caracteres → si falta: **400** `El motivo de no entrega es
  obligatorio (3 a 120 caracteres).`.
- **`attempts`** se incrementa (`attempts++`); el reparto queda **`NOT_DELIVERED`** con
  `notDeliveredAt` y `notDeliveredReason`. Es **terminal**: no se reabre.
- **Contra entrega (COD):** no había factura, stock ni cobro → **no hay nada que revertir**.
- **Prepago:** se **anula la factura** existente con el flujo POS de anulación: el cuerpo lleva
  `{reason, supervisor: {username, password}, courierTipAmount?}`; el supervisor debe tener
  **`pos:supervisor` + `sale-invoices:cancel`**. La anulación revierte **pagos, stock/kardex,
  asiento y lealtad** (hooks 2.5). **Si la anulación falla, el reparto no cambia de estado.** El
  `AuditLog` `POS_DELIVERY` `UPDATE` guarda `reason`, `invoiceId` y `cancelledInvoice`.

### 12.2 Cancelar

**Cancelar** (`POST /pos/deliveries/:id/cancel`, `pos:create` + sesión abierta):

- Solo desde **`PENDING`** o **`PREPARING`**; si no → **400** `Solo se puede cancelar un reparto
  pendiente o en preparación.`. Para un reparto **en camino** use **No entregado** (no se cancela).
- **`reason`** obligatorio, **3..120** caracteres → si falta: **400** `El motivo de cancelación es
  obligatorio (3 a 120 caracteres).`.
- El reparto queda **`CANCELLED`** con `cancelledAt` y `cancelledReason`; es **terminal**.
- **Contra entrega (COD):** sin efectos.
- **Prepago:** la **misma anulación** de la factura con supervisor (`sale-invoices:cancel`); si la
  anulación falla, el reparto **no** cambia de estado.

### 12.3 Qué revierte cada caso

| Acción | Política | Factura | Stock/kardex | Asiento | Cobros/arqueo | Lealtad |
|---|---|---|---|---|---|---|
| **No entregado** | COD | No había | No se movió | No había | No había | No aplica |
| **No entregado** | Prepago | Se **anula** | Se **revierte** | Se **revierte** | Se **revierte** (sale del arqueo) | Se **revierte** |
| **Cancelar** (`PENDING`/`PREPARING`) | COD | No había | No se movió | No había | No había | No aplica |
| **Cancelar** (`PENDING`/`PREPARING`) | Prepago | Se **anula** | Se **revierte** | Se **revierte** | Se **revierte** | Se **revierte** |

- **Supervisor:** la anulación exige credenciales de un usuario con **`pos:supervisor` +
  `sale-invoices:cancel`** (un cajero con `pos:supervisor` puede usar las suyas). Los errores son
  los de siempre: `El usuario no tiene permisos de supervisor de caja`, `Credenciales del
  supervisor inválidas`, `El supervisor no tiene permiso para cancelar facturas`, entre otros.
- **Si la anulación falla** (factura fuera del plazo de anulación, período cerrado, etc.), el
  reparto **no cambia de estado** y el cajero ve el mensaje del motor de anulación: corrija lo que
  indique y reintente.
- **Límite declarado:** la anulación del reparto usa la **anulación de factura del POS** (dentro
  del plazo y con las reglas de hoy); no es una NC. Un reparto `NOT_DELIVERED` o `CANCELLED` no se
  reabre: si el cliente vuelve a pedir, se crea un **reparto nuevo**.

---

## 13. Comprobante de entrega

`GET /pos/deliveries/:id/receipt?format=carta|rollo|media-carta` (`pos:view`; **sin sesión**;
formato default **`carta`**). Devuelve un **PDF `COMPROBANTE DE ENTREGA`** (nombre del archivo
`comprobante-entrega-<código>`) con:

- **Empresa** (membrete), **código** `DEL-…`, **fecha** y **estado** (etiqueta visible: Pendiente,
  En preparación, En camino, Entregado, No entregado, Cancelado);
- **Cliente** (nombre, **código**, **teléfono**, **dirección**, **referencia**);
- **Zona**, **repartidor**, **hora prometida**, **fecha de entrega**, **política de pago**
  («Pago anticipado» / «Contra entrega») y **factura** (código, si existe);
- **Ítems** (snapshot) y la línea **Envío** cuando `deliveryFee > 0`;
- Totales: **Subtotal**, **IVA**, **Envío** (si `deliveryFee > 0`) o **Envío: Gratis** (si
  `freeDelivery`), **TOTAL** y **Propina al repartidor:** (solo si es `> 0`). En el comprobante y
  en la factura, **Subtotal** es el **neto sin IVA** (no la base de ítems con IVA que muestra el
  modal «Datos de entrega»; §9.2): la base con IVA se obtiene con `(Subtotal + IVA) − Envío`
  cuando el envío facturado es la tarifa (`deliveryFee`);
- **2.6-b:** con **tarifa por distancia** el comprobante muestra la meta `Distancia: 8 km` y el
  **recargo por distancia** (`Recargo por distancia (incluido en envío): Bs 6.00` si es `> 0` y no
  es envío gratis); con **canal APP** muestra `Canal` (`App externa`), `App externa`, `Ref.
  pedido externo` y la **comisión informativa** (`Comisión app (informativa): Bs X` si es `> 0`);
  con **propina real** la fila es **`Propina al repartidor (cobrada en efectivo por el
  repartidor): Bs X`** (`PAID`), **`Propina al repartidor (a cobrar en efectivo al entregar): Bs
  X`** (`PENDING`), **`Propina al repartidor (anulada): Bs X`** (`VOID`) o `Propina al
  repartidor: Bs X` (`INFO`), más `Estado de la propina`. Con `channel = POS` el comprobante agrega `Canal: Mostrador` (también con los campos
  apagados);
- **Nota de firma** (`Recibí conforme los artículos detallados. Firma del cliente: …`), la
  aclaración `La propina al repartidor es informativa: no integra el total, la factura, el asiento
  ni el arqueo.` (propina informativa) o `La propina real al repartidor se cobra en efectivo
  directamente al repartidor al entregar: no integra el total, la factura, el asiento ni el
  arqueo.` (`PENDING`/`PAID`), la nota `La comisión de la app es informativa: no integra el total,
  la factura, el pago, el asiento ni el arqueo.` (si hay comisión) y `Este comprobante de entrega
  no reemplaza la factura <código>.` (o `… de venta.` si no hay factura);
- Con `saleInvoiceId`, referencia la **factura** emitida.

El comprobante se genera desde el **POS** y desde la lista **Repartos** (**«Comprobante»**). **No
genera asiento, stock ni caja** y **no reemplaza la factura**: la factura del reparto es la venta
POS normal y se consulta en **Ventas → Facturas de Venta**. En formularios `carta`/`media-carta`
manda el PDF por el navegador; `rollo` es el formato angosto del ticket. Si falla la generación, el
POS avisa **`No se pudo generar el comprobante de entrega.`**.

---

## 14. Reporte de delivery

`GET /pos/delivery/report?from=YYYY-MM-DD&to=YYYY-MM-DD` (`pos:view`; **sin sesión**;
`@SkipExchangeRate`). Mismos parámetros y validación que el Reporte de caja: por defecto **hoy**,
`to` **inclusivo**, rango por **día calendario del tenant** de `createdAt`; rango invertido →
`El rango de fechas es inválido: "<from>" es posterior a "<to>"` (sin punto final).

**Respuesta:**

- `from`, `to`;
- `totals`: `deliveries`, `pending`, `preparing`, `onTheWay`, `delivered`, `notDelivered`,
  `cancelled`, `salesTotal`, `deliveryFees`, `courierTips`; con **2.6-b** agrega
  **`courierTipsPaid`** y **`courierTipsPending`** y **`commissionAmount`**;
- `byCourier`: `[{courierId, courierName, delivered, notDelivered, salesTotal, courierTips,
  courierTipsPaid?, courierTipsPending?}]`;
- `byZone`: `[{zoneId, zoneName, deliveries, delivered, salesTotal}]`;
- `byChannel` (**2.6-b**): `[{channel, deliveries, delivered, salesTotal, commissionAmount}]`.

**Fórmulas:**

- `deliveries` = total de repartos del rango; `pending`/`preparing`/`onTheWay`/`delivered`/
  `notDelivered`/`cancelled` = cuántos hay en cada estado.
- `salesTotal` = Σ `total` de los repartos **`DELIVERED`**; `deliveryFees` = Σ `deliveryFee` de los
  `DELIVERED`; `courierTips` = Σ `courierTipAmount` de los `DELIVERED`. El reporte **no** publica
  `subtotal` ni `tax`: `salesTotal` es Σ `total` (con IVA); el desglose neto/IVA está en el
  listado/detalle y en la factura (§9.2).
- **2.6-b:** `courierTipsPaid` = Σ de la propina **real pagada** (`courierTipStatus = PAID`) y
  `courierTipsPending` = Σ de la propina **real pendiente** (`PENDING`), por repartidor y en los
  totales; `courierTips` se conserva como la informativa/total entregado. `commissionAmount` =
  Σ de la **comisión informativa** (`commissionAmount` de los repartos; por canal en `byChannel`)
  y **no** se suma a `salesTotal`. La comisión se informa por `channel` (`POS`/`APP`).
- `byCourier` y `byZone` incluyen **todos los repartos no cancelados** del rango (`PENDING`,
  `PREPARING`, `ON_THE_WAY`, `DELIVERED` y `NOT_DELIVERED`; excluyen solo `CANCELLED`);
  `delivered`, `notDelivered`, `salesTotal` y `courierTips` de cada fila se calculan sobre esos
  repartos. Un reparto **sin repartidor** aparece en `byCourier` con
  `{courierId: null, courierName: null}` al final; la zona siempre está (es obligatoria al crear),
  y si faltara se publica `{zoneId: null, zoneName: null}`.
- El reporte es **por reparto**, no por factura; **no** es el Reporte de caja (que sigue siendo de
  `pos:supervisor`) y **no** genera asiento.

**Ejemplo (un día, terminal 4)** con la configuración de la guía:

| Código | Zona | Repartidor | Política | Base | Envío | Total | Propina | Estado |
|---|---|---|---|---|---|---|---|---|
| `DEL-000001` | Centro | Luis Pérez | COD | 100,00 | 10,00 | 110,00 | 5,00 | **Entregado** |
| `DEL-000002` | Norte | Ana Gómez | Prepago | 200,00 | 0,00 (gratis) | 200,00 | 0,00 | **Entregado** |
| `DEL-000003` | Centro | Luis Pérez | COD | 50,00 | 10,00 | 60,00 | 0,00 | **No entregado** |
| `DEL-000004` | Centro | Luis Pérez | COD | 100,00 | 10,00 | 110,00 | 0,00 | **Cancelado** |
| `DEL-000005` | Norte | Ana Gómez | Prepago | 100,00 | 15,00 | 115,00 | 0,00 | **En camino** |

**Totales:** `deliveries 5`, `pending 0`, `preparing 0`, `onTheWay 1`, `delivered 2`,
`notDelivered 1`, `cancelled 1`, `salesTotal 310,00` (110 + 200), `deliveryFees 10,00` (10 + 0),
`courierTips 5,00`.

- **Por repartidor** (no cancelados): **Luis Pérez**: `delivered 1`, `notDelivered 1`, `salesTotal
  110,00`, `courierTips 5,00`; **Ana Gómez**: `delivered 1`, `notDelivered 0`, `salesTotal 200,00`,
  `courierTips 0`.
- **Por zona** (no cancelados): **Centro**: `deliveries 2`, `delivered 1`, `salesTotal 110,00`;
  **Norte**: `deliveries 2`, `delivered 1`, `salesTotal 200,00`.
- El reparto **cancelado** (`DEL-000004`) suma en `totals.cancelled` y en `deliveries`, pero **no**
  en `salesTotal`, `deliveryFees` ni `courierTips`; tampoco en `byCourier`/`byZone`.

En la UI está en **Delivery → Resumen**: rango **Desde**/**Hasta** y tarjetas **Repartos**,
**Pendientes**, **En preparación**, **En camino**, **Entregados**, **No entregados**,
**Cancelados**, **Ventas**, **Envíos** y **Propinas**, más las tablas **Por repartidor** y **Por
zona**.

---

## 15. Contabilidad (resumen)

La factura del reparto es una **Sale Invoice (FVE) POS normal** del motor único: ítems
inventariables + **línea de servicio de envío** con el **IVA del artículo configurado**. Se
contabiliza igual que cualquier venta POS:

- **Envío:** **ingreso por servicio** con su IVA (el del artículo de envío); **no** hay cuenta ni
  `EntryType` nuevos y **no** mueve stock.
- **Prepago:** la factura (y su asiento, stock, cobro y arqueo) se genera **al crear** el reparto.
- **Contra entrega (COD):** la factura (y su asiento, stock, cobro y arqueo) se genera **al
  entregar**; al crear **no** hay asiento.
- **Anulación prepago** (no entregado o cancelado): revierte el asiento completo, stock/kardex y
  cobros por el motor de anulación existente.
- **No entregado o cancelado COD:** **sin asiento** (no hubo factura ni stock ni cobro).
- **Propina al repartidor:** **informativa, sin asiento** (ni en la factura ni en el arqueo).
- **Propina real (`courierTipReal = true`, 2.6-b):** **sin asiento** (la cobra el repartidor en
  efectivo al entregar; no integra total, pagos, factura, IVA ni arqueo).
- **Reserva de stock COD (`reserveStockOnCod = true`, 2.6-b):** **no es un asiento** (ni un
  documento): es un compromiso de disponible (`PosDeliveryStockReservation`, `ACTIVE` →
  `CONSUMED`/`RELEASED`); la factura del reparto se contabiliza igual que en 2.6, al entregar.
- **Canal APP y comisión (`externalChannelsEnabled`, 2.6-b):** la comisión es **informativa**,
  **sin asiento**; la factura del reparto APP es la **misma FVE directa POS** (ítems + envío) en
  moneda local. `channel`, `externalApp`, `externalOrderRef` y `commissionAmount` son de gestión.
- **Lealtad:** si el cliente acumula puntos por la compra, la acumulación **no** genera asiento.
- **Almacén de la factura:** el de la **terminal** si lo tiene configurado; si no, el **almacén por
  defecto del usuario → sucursal → tenant** (mismo criterio que la venta de mostrador). El delivery
  **no** pide almacén propio; el stock de los ítems se descuenta del almacén efectivo de la factura
  (prepago al crear; COD al entregar).

El detalle y los ejemplos numéricos están en [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md)
§21.

---

## 16. Caja y arqueo (resumen)

- **Prepago:** el cobro (efectivo/tarjeta/transferencia/QR) se registra en la **sesión abierta de
  creación**; el **esperado** suma solo el efectivo cobrado, como cualquier venta POS.
- **Contra entrega (COD):** el cobro se registra **al entregar** en la **sesión abierta actual** de
  la terminal; en el arqueo entra como cualquier cobro del POS. El **repartidor rinde el efectivo**
  a caja (supuesto operativo declarado): el POS registra el cobro al entregar y el efectivo que
  vuelve al cajón se maneja según el procedimiento de la empresa.
- **Propina al repartidor:** **fuera del arqueo** (informativa): no es un cobro ni un movimiento de
  caja.
- **Propina real (`courierTipReal = true`, 2.6-b):** también **fuera del arqueo**: la cobra el
  repartidor en efectivo al entregar (no entra a `payments` ni al esperado); no hay tarjeta,
  transferencia ni liquidación centralizada.
- **Reserva de stock COD (`reserveStockOnCod = true`, 2.6-b):** **no afecta la caja** (ni el
  esperado, ni `payments`, ni el arqueo); es solo disponible de inventario, que se consume al
  facturar la entrega o se libera al anular/no entregar.
- **Canal APP / comisión (2.6-b):** la comisión es **informativa**: no es un cobro ni un
  movimiento de caja ni entra al arqueo; el cobro del reparto es el de siempre (prepago al crear o
  COD al entregar) por el total de la factura.
- **Anulación prepago:** al anular la factura, la venta `CANCELLED` **sale del arqueo** (efectivo,
  desglose y ventas) y los cobros se revierten con el motor existente.
- **Sin `corte X/Z` específico de delivery:** el arqueo sigue siendo el de la caja; el delivery
  tiene su **reporte propio** (§14), que no es el Reporte de caja.

El detalle está en [cap. 10 §5.8](../user-manual/10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).

---

## 17. Buenas prácticas

1. **Configure el artículo de envío con su IVA real** y verifíquelo: el tratamiento del envío
   (incluido, excluido o exento) sale de ese indicador. Si el artículo no está activo, vendible o
   es inventariable, el envío fallará o moverá stock indebidamente.
2. **Use zonas por sucursal** cuando las tarifas cambien por sucursal; deje **Todas las sucursales**
   solo para tarifas comunes. Recuerde que el nombre es único por ámbito.
3. **No use `freeDeliveryOver` con `0` si quiere envío gratis:** `0` significa **sin envío gratis**.
   Si quiere envío siempre gratis, cree una zona con tarifa `0,00` (el envío vale 0, sin marcar
   `freeDelivery`).
4. **Piense el mínimo sobre la base de ítems:** el envío no cuenta para alcanzar el mínimo ni el
   umbral de envío gratis.
5. **Elija la política por defecto** que usan sus clientes; deje permitidas solo las que opera (por
   ejemplo, si no acepta prepago en mostrador, desactive `allowPrepaid`).
6. **Exija referencia** si las direcciones son difíciles de encontrar; es texto libre, no hay
   geolocalización.
7. **Mantenga los repartidores activos** y asígnelos al crear o al despachar; desactive en vez de
   eliminar si ya tienen repartos (el 409 lo impide).
8. **Verifique el efectivo al entregar COD:** el cobro se registra en la sesión abierta al entregar
   y el repartidor rinde el efectivo; confirme la suma de pagos antes de cerrar el modal (el
   backend rechaza si no coincide).
9. **Avise al cajero que el importe de COD se recalcula al entregar:** si un precio cambió, los
   pagos deben ajustarse al total nuevo.
10. **Protocolo de supervisor:** el prepago se anula con `pos:supervisor` + `sale-invoices:cancel`;
    si la anulación no procede (plazo, período), el reparto no cambia.
11. **Revise el reporte por repartidor y por zona** para controlar entregas fallidas y tiempos; no
    lo confunda con el Reporte de caja.
12. **La propina al repartidor es informativa:** no entra en la factura ni en el arqueo; anótela y
    entréguela en efectivo según su procedimiento interno.
13. **No prometa lo que 2.6 no hace:** sin reserva de stock en COD, sin lote/serie/kit en delivery,
    sin entregas parciales, sin lealtad canjeable, sin apps de terceros ni notificaciones.
14. **Use el comprobante de entrega para la firma** del cliente y archive la factura aparte: el
    comprobante no sustituye la factura.

---

## 18. Errores típicos y literales

Los literales de **error del backend** son **los mismos** que devuelve la API y que el POS muestra
cuando el rechazo viene del servidor. Los de las tablas §18.1–§18.4 son **400** salvo que se
indique otro código. Además, la **página y el POS validan la forma antes de enviar** con **sus
propios mensajes** (§18.6): son validaciones de cliente y el **backend revalida todo**; si el dato
llega inválido por API, responde con los literales de §18.1–§18.4. Los importes de los **mensajes**
se escriben con **2 decimales y punto** (`Bs 30.00`, `Bs 30.50`, `Bs 30.55`); los importes **en
pantalla** (totales, tablas y PDF) van en **formato local es-ES** (`Bs 30,00`, `Bs 1.005,12`).

### 18.1 Configuración, zonas, repartidores y artículo de envío

| Situación | Mensaje |
|---|---|
| Delivery apagado (`enabled = false`) al crear un reparto | `El delivery no está habilitado.` |
| Política `PREPAID` no permitida | `El pago anticipado no está habilitado.` |
| Política `COD` no permitida | `El pago contra entrega no está habilitado.` |
| Envío `> 0` sin artículo de envío configurado | `El envío requiere configurar el artículo de servicio de envío.` |
| `deliveryFee` con artículo distinto del configurado | `El artículo de envío no es el configurado para la terminal.` |
| `deliveryFee` en una empresa sin artículo configurado | `El envío no está configurado.` |
| Zona duplicada (mismo nombre y ámbito) | **409** `Ya existe una zona de envío con ese nombre.` |
| Eliminar una zona con repartos | **409** `La zona tiene repartos registrados; desactívela en lugar de eliminarla.` |
| Zona inexistente | **404** `Zona de envío no encontrada` |
| Nombre de zona vacío o de más de 60 | `El nombre de la zona es obligatorio y debe tener entre 1 y 60 caracteres.` |
| Tarifa de zona negativa, no numérica o con más de 2 decimales | `La tarifa de la zona debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| Orden de zona fuera de `0..9999` o no entero | `El orden de la zona (sortOrder) debe ser un entero entre 0 y 9999.` |
| Sucursal de zona inexistente | `La sucursal de la zona no existe.` |
| Repartidor duplicado | **409** `Ya existe un repartidor con ese nombre.` |
| Eliminar un repartidor con repartos | **409** `El repartidor tiene repartos registrados; desactívelo en lugar de eliminarlo.` |
| Repartidor inexistente | **404** `Repartidor no encontrado` |
| Nombre de repartidor vacío o de más de 60 | `El nombre del repartidor es obligatorio y debe tener entre 1 y 60 caracteres.` |
| Teléfono de repartidor de más de 30 | `El teléfono del repartidor no puede superar los 30 caracteres.` |
| Configuración: ambas políticas en `false` | `Debe habilitar al menos una política de pago (pago anticipado o contra entrega).` |
| Configuración: `defaultPolicy` inválida | `La política de pago por defecto debe ser "PREPAID" o "COD".` |
| Configuración: `minOrderAmount` inválido | `El pedido mínimo (minOrderAmount) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| Configuración: `freeDeliveryOver` inválido | `El umbral de envío gratis (freeDeliveryOver) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| Configuración: `defaultPromisedMinutes` inválido | `Los minutos prometidos por defecto (defaultPromisedMinutes) deben ser un entero entre 0 y 480.` |
| Configuración: artículo de envío inválido | `El artículo de envío debe ser un artículo de servicio activo, vendible y no inventariable.` |
| Configuración: booleano no booleano | `El campo <campo> debe ser booleano.` |

### 18.2 Crear el reparto

| Situación | Mensaje |
|---|---|
| No hay caja abierta en la terminal | **409** `Abre la caja para registrar el delivery.` |
| Falta `terminalId` (sin `posSessionId`) o no es entero positivo | `El terminal (terminalId) debe ser un entero positivo.` |
| `posSessionId` de otra terminal | `La sesión de caja no corresponde a la terminal indicada.` |
| Cliente genérico / sin cliente identificado (o inactivo) | `El delivery requiere un cliente identificado.` |
| Socio inexistente | **404** `Socio no encontrado` |
| Falta teléfono (con `requirePhone`) | `El teléfono de contacto es obligatorio para el delivery.` |
| Teléfono fuera de 5..30 | `El teléfono de contacto debe tener entre 5 y 30 caracteres.` |
| Falta dirección (con `requireAddress`) | `La dirección de entrega es obligatoria.` |
| Dirección fuera de 3..200 | `La dirección de entrega debe tener entre 3 y 200 caracteres.` |
| Falta referencia (con `requireReference`) | `La referencia de entrega es obligatoria.` |
| Referencia fuera de 1..120 | `La referencia de entrega debe tener entre 1 y 120 caracteres.` |
| Notas de más de 240 | `Las notas del delivery no pueden superar los 240 caracteres.` |
| Hora prometida inválida | `La hora prometida no es válida.` |
| Hora prometida no futura al crear | `La hora prometida debe ser futura.` |
| Zona inexistente, inactiva o de otra sucursal | `La zona de envío no existe o no está activa.` |
| Base menor que el pedido mínimo | `El pedido mínimo para delivery es Bs <min>.` |
| Sin líneas o más de 100 | `El delivery debe tener entre 1 y 100 líneas.` |
| Cantidad de línea no positiva | `La línea <n>: la cantidad debe ser un número mayor a cero.` |
| Artículo inexistente | **404** `Artículo <id> no encontrado` |
| `itemId` de línea inválido (sin id positivo) | `El artículo del delivery no es válido.` |
| Artículo no permitido (no inventariable, inactivo, no vendible, lote/serie o kit) | `El delivery solo admite artículos inventariables simples (sin lote, serie ni kit).` |
| Repartidor inexistente o inactivo | `El repartidor no existe o no está activo.` |
| `payments` en un alta COD | `Los pagos se registran al entregar en un reparto contra entrega.` |
| Medio de pago no permitido (crédito/abono) | `El delivery solo admite pagos en efectivo, tarjeta, transferencia o QR.` |
| Importe de pago no positivo o con más de 2 decimales | `El importe del pago debe ser un número mayor a cero con hasta 2 decimales.` |
| Pagos que no suman el total | `Los pagos deben sumar el total de la venta (Bs <total>).` |
| Propina negativa o no numérica | `La propina al repartidor debe ser un número mayor o igual a cero.` |
| Propina con `courierTipEnabled = false` | `La propina al repartidor no está habilitada.` |
| Descuento manual sobre el tope sin supervisor | Los literales de la excepción de descuento del POS (`§5.3`, `§5.14`) |

### 18.3 Transiciones, entrega, no entregado y cancelación

| Situación | Mensaje |
|---|---|
| Transición no permitida | **409** `Transición de reparto no permitida: <actual> → <pedida>.` |
| `status` pedido distinto de `PREPARING`/`ON_THE_WAY` | `El estado solicitado debe ser "PREPARING" o "ON_THE_WAY".` |
| Reparto inexistente | **404** `Reparto no encontrado` |
| `ON_THE_WAY` sin repartidor con `requireCourier` | `Debe asignar un repartidor antes de despachar.` |
| Repartidor inexistente/inactivo al asignar | `El repartidor no existe o no está activo.` |
| No hay caja abierta al entregar | **409** `Abre la caja para registrar la entrega.` |
| Entregar fuera de `ON_THE_WAY` | `Solo se puede entregar un reparto en camino.` |
| Se envían pagos al entregar un reparto **prepago** | `El reparto prepago ya está pagado; no se registran pagos al entregar.` |
| Reparto prepago sin factura asociada | `El reparto no tiene factura asociada.` |
| No entregado fuera de `ON_THE_WAY` | `Solo se puede marcar no entregado un reparto en camino.` |
| Motivo de no entrega vacío o fuera de 3..120 | `El motivo de no entrega es obligatorio (3 a 120 caracteres).` |
| Cancelar fuera de `PENDING`/`PREPARING` | `Solo se puede cancelar un reparto pendiente o en preparación.` |
| Motivo de cancelación vacío o fuera de 3..120 | `El motivo de cancelación es obligatorio (3 a 120 caracteres).` |
| Pagos COD que no suman el total recalculado | `Los pagos deben sumar el total de la venta (Bs <total>).` |
| Supervisor sin permiso para anular la factura prepago | `El supervisor no tiene permiso para cancelar facturas` |
| Supervisor inválido | `Credenciales del supervisor inválidas` |

### 18.4 Comprobante y reporte

| Situación | Mensaje |
|---|---|
| Reparto inexistente o de otra empresa | **404** `Reparto no encontrado` |
| Zona inexistente | **404** `Zona de envío no encontrada` |
| Repartidor inexistente | **404** `Repartidor no encontrado` |
| Rango del reporte invertido | `El rango de fechas es inválido: "<from>" es posterior a "<to>"` |

### 18.5 Avisos y toasts del POS (pantalla)

| Aviso | Cuándo |
|---|---|
| `Reparto DEL-000001 creado` | Al crear el reparto (el código es el real) |
| `Reparto actualizado` | Al **Preparar** o pasar a **En camino** |
| `Entrega registrada` | Al entregar (COD o prepago) |
| `Reparto no entregado` | Al marcar **No entregado** |
| `Reparto cancelado` | Al **Cancelar** el reparto |
| `No se pudo generar el comprobante de entrega.` | Si falla la descarga/el PDF del comprobante |
| `El delivery está deshabilitado: el POS no muestra el modo Delivery y las ventas del mostrador siguen funcionando igual.` | Página **Delivery** con el programa apagado |
| `Modo solo lectura: no tienes permiso para editar la configuración, las zonas ni los repartidores.` | Usuario sin `pos:edit` en la página |
| `No tienes permiso para operar repartos: puedes verlos y descargar el comprobante.` | Pestaña **Repartos** sin `pos:create` |

### 18.6 Validaciones del formulario (pantalla)

Son mensajes **propios del cliente** que la página `/pos-delivery` y el modal **«Datos de entrega»**
muestran al validar la forma **antes de enviar**. El **backend revalida** y, si el dato llega
inválido por API, responde con los literales de §18.1–§18.4 (p. ej. el nombre de zona vacío puede
mostrarse en pantalla como `El nombre de la zona es obligatorio.` y, si se envía por API, como `El
nombre de la zona es obligatorio y debe tener entre 1 y 60 caracteres.`).

| Pantalla / campo | Mensaje de validación (cliente) |
|---|---|
| Configuración: políticas | `Debe habilitar al menos una política de pago (prepago o contra entrega).` |
| Configuración: `minOrderAmount` | `El pedido mínimo (minOrderAmount) debe ser un número mayor o igual a cero.` |
| Configuración: `freeDeliveryOver` | `El envío gratis desde (freeDeliveryOver) debe ser un número mayor o igual a cero.` |
| Configuración: decimales del importe | `El importe no puede tener más de dos decimales.` |
| Configuración: `defaultPromisedMinutes` | `Los minutos prometidos deben ser un entero entre 0 y 480.` |
| Zonas: nombre | `El nombre de la zona es obligatorio.` / `El nombre de la zona no puede superar 60 caracteres.` |
| Zonas: tarifa | `La tarifa de envío debe ser un número mayor o igual a cero.` / `La tarifa de envío no puede tener más de dos decimales.` |
| Zonas: orden | `El orden debe ser un número entero mayor o igual a cero.` |
| Repartidores: nombre y teléfono | `El nombre del repartidor es obligatorio.` / `El nombre del repartidor no puede superar 60 caracteres.` / `El teléfono del repartidor no puede superar 30 caracteres.` |
| Datos de entrega: largos | `La dirección de entrega debe tener entre 3 y 200 caracteres.` / `El teléfono de contacto debe tener entre 5 y 30 caracteres.` / `La referencia de entrega no puede superar 120 caracteres.` / `Las notas de entrega no pueden superar 240 caracteres.` |
| Propina al repartidor | `La propina al repartidor no puede tener más de dos decimales.` / `La propina al repartidor no puede superar Bs 100000.` |
| Pagos: QR | `El pago QR requiere una referencia para conciliar.` |
| POS: sin terminal | `Seleccione una terminal antes de crear un reparto` |
| Supervisor (modal de anulación prepago) | `Ingresa usuario y contraseña del supervisor para anular la factura prepago.` |
| 2.6-b: configuración de distancia / comisión | Los mensajes de la página para `distanceBaseKm`, `distanceFeePerKm` y `appCommissionPct` (rango y 2 decimales) y `La tarifa por distancia necesita un importe por kilómetro mayor a cero.` |
| 2.6-b: distancia en el reparto | `La distancia en km es obligatoria para calcular la tarifa por distancia.` |
| 2.6-b: canal APP | `El canal de apps externas no está habilitado.` |

### 18.7 Delivery avanzado (2.6-b)

Las validaciones del backend y los efectos de los cuatro interruptores de 2.6-b están en **§26**;
los límites, en **§25**. Resumen de literales nuevos (400):

- Configuración: `La tarifa por distancia necesita un importe por kilómetro mayor a cero.` (y los
  de rango/decimales de `distanceBaseKm`, `distanceFeePerKm` y `appCommissionPct`).
- Reparto con distancia: `La distancia en km es obligatoria para calcular la tarifa por distancia.`
  · `La tarifa por distancia no está habilitada.`
- Canal externo: `El canal de apps externas no está habilitado.` · `externalApp` obligatorio con
  `channel = APP` (1..60) · `externalOrderRef` opcional (<= 60).
- Reserva COD: si no hay disponible, el literal del motor de stock (`Stock disponible insuficiente
  …`).
- Re-precio al entregar: `Los pagos deben sumar el total de la venta (Bs <total>).` (el mismo de
  2.6) si el envío con distancia cambió.

---

## 19. Límites declarados

- **Reparto propio:** lista interna de repartidores; **sin** integración automática con apps de
  terceros, TMS, optimización de rutas ni seguimiento en vivo. Con **2.6-b** se puede **registrar
  a mano** un reparto de una **app externa** (`channel = APP`, `externalApp`, `externalOrderRef`,
  comisión informativa; §24), sin API/webhooks ni importación automática.
- **Sin notificaciones** al cliente (WhatsApp/SMS/email).
- **Direcciones como texto:** no hay maestro de direcciones, geolocalización ni validación de
  cobertura por polígono (la cobertura es la **zona** que elige el cajero).
- **Reserva de stock en COD: opcional (2.6-b).** Con `reserveStockOnCod = false` (default), igual
  que 2.6: el stock se revalida al entregar. Con `true`, el COD **reserva** al crear
  (`PosDeliveryStockReservation` `ACTIVE`), baja el `stockAvailable`, se consume al facturar o se
  libera al anular/no entregar (§22); si el físico no alcanza al entregar, la entrega falla como
  hoy y la reserva se restaura `ACTIVE`.
- **Solo artículos inventariables simples:** sin lote, serie, kit, servicios (salvo la línea de
  envío), UDF ni `priceOverride`.
- **Sin lealtad canjeable** en delivery (sí acumulación automática de puntos con el programa activo
  y cliente identificado); **sin propina del cajero**; propina al repartidor **informativa** por
  defecto y **real** (efectivo directo al repartidor al entregar) con `courierTipReal = true`
  (§21).
- **No genera `SalesOrder` ni `DeliveryOrder` del ERP:** el reparto vive en el POS; la factura es la
  `SaleInvoice` estándar y aparece en Ventas.
- **Un reparto = una factura:** sin entregas parciales ni reintentos; `NOT_DELIVERED` es terminal y
  `attempts` solo cuenta el intento fallido.
- **Cobro contra entrega con pago único:** los medios se reparten en `payments`, sin crédito ni
  anticipo.
- **`CANCELLED` y `NOT_DELIVERED` no se reabren**; el comprobante **no reemplaza la factura**; el
  reporte es por reparto (no por factura).
- **Precios estimados en COD** se recalculan al entregar; si cambian, los pagos deben ajustarse.
- **El envío gratis se evalúa sobre la base de ítems antes del envío**; no hay cupones de envío
  gratis.
- **Tarifa por distancia: opcional (2.6-b).** Con `distanceFeeEnabled = true`, `distanceKm` es
  obligatoria (`> 0`, `<= 9999`, 2 decimales) y el recargo es `max(0, km − distanceBaseKm) ×
  distanceFeePerKm`; envío gratis ⇒ 0; la distancia la escribe el cajero (sin mapa/geolocalización)
  y se recalcula con la distancia guardada al entregar (§23).
- **Cambio de la reserva COD y de la propina real:** la reserva es de inventario (no toca caja ni
  asiento); la propina real es efectivo directo al repartidor (no toca caja, factura, IVA, asiento
  ni arqueo) y `PAID` no se revierte. Con los interruptores apagados, el delivery es el de 2.6.
- **Sin `corte X/Z` específico de delivery** y **sin cuentas ni `EntryType` nuevos**.

---

## 20. Para seguir

- Operación en el manual: [cap. 13 §5.15 — Delivery](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2).
- Operación del cajero: [guía rápida del cajero](guia-cajero-pos.md) §4.12.
- Asientos: [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §21.
- Caja y arqueo: [cap. 10 §5.8](../user-manual/10-tesoreria.md#58-delivery-cobro-contra-entrega-prepago-y-arqueo).
- Flujos: [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).
- Permisos y roles: [cap. 05](../user-manual/05-usuarios-roles-permisos.md) y [cap. 13 §12](../user-manual/13-pos.md#12-roles-cajero-pos_supervisor-y-administrador).
- Factura del reparto en Ventas: [cap. 06 §7 — Facturas de venta](../user-manual/06-ventas.md#7-facturas-de-venta).
- **Delivery avanzado (2.6-b):** §21–§27 de esta guía (propina real, reserva de stock en COD, tarifa por distancia, canal externo / apps y comisión informativa, límites y errores); manual: cap. 13 §5.19; cajero §4.16; contabilidad §25; tesorería §5.12.

---

## 21. Propina real al repartidor (`courierTipReal`)

Hasta 2.6 la propina al repartidor (`courierTipAmount`) era **informativa**: no integraba el total,
los pagos, la factura, el asiento ni el arqueo y se asumía en efectivo para el repartidor. El
**Incremento 2.6-b** agrega el interruptor **`courierTipReal`** (default `false`) para tratarla
como **propina real**: se cobra **en efectivo, directamente al repartidor, al entregar**, y se
**sigue sin integrar** el total, los pagos, la factura, el IVA, el asiento ni el arqueo.

| `courierTipReal` | Comportamiento |
|---|---|
| `false` (default) | **Idéntico a 2.6**: la propina es **informativa**; no se cobra por el POS ni suma a pagos/total; `courierTipStatus = INFO`; `courierTips` del reporte sigue igual |
| `true` | **Propina real**: si `courierTipAmount > 0`, al crear el reparto nace **`PENDING`**; al **Entregar** pasa a **`PAID`** con `courierTipPaidAt`; al **No entregado** o **Cancelar** (si estaba `PENDING`) pasa a **`VOID`**. El cliente la paga **en efectivo al repartidor al recibir**, fuera del cobro del POS |

**Estados de la propina (`PosDeliveryTipStatus`).**

| Estado | Significado | Cuándo |
|---|---|---|
| `INFO` | Informativa (modo 2.6) | `courierTipReal = false`, o con `courierTipReal = true` y `courierTipAmount = 0` |
| `PENDING` | Real, **pendiente de cobro** al entregar | Al crear un reparto con `courierTipReal = true` y `courierTipAmount > 0` |
| `PAID` | Real, **cobrada** en efectivo por el repartidor al entregar | Al **Entregar** con propina `> 0` y propina real (config vigente encendida, o el reparto ya nació `PENDING`/`PAID`); se sella `courierTipPaidAt` |
| `VOID` | Real, **anulada** (no se cobró) | Al **No entregado** o **Cancelar** un reparto con propina `PENDING`, o al **Entregar** dejando la propina en 0 si venía `PENDING` |

- **Al crear:** con `courierTipReal = true` y `courierTipAmount > 0` → `courierTipStatus =
  PENDING`. Si la propina es `0` (o `courierTipReal = false`) → `INFO`.
- **Al entregar:** si la propina es real (config vigente `courierTipReal = true`, o el reparto ya
  nació `PENDING`/`PAID`) y `courierTipAmount > 0` → `courierTipStatus = PAID` y
  `courierTipPaidAt = ahora` (hora del servidor). Si al entregar la propina real se deja en
  **0** (venía `PENDING`) → **`VOID`**; un reparto `INFO` con la config real apagada sigue
  `INFO` (no se cobra retroactivamente). Solo se marca **pagada** la propina que el repartidor
  cobra en efectivo al entregar; **no** se registra un pago en el POS.
- **Al no entregar o cancelar:** una propina `PENDING` pasa a **`VOID`** (no se cobró). Una propina
  **`PAID` no se revierte** (el reparto ya se entregó; declarado).
- **Cobro directo, sin caja:** la propina real **no** entra en `total`, `payments`, la factura, el
  IVA, el asiento ni el arqueo; **no** se cobra en el prepago; el cliente la entrega **en efectivo
  al repartidor** al recibir. No hay tarjeta, transferencia ni liquidación centralizada.
- **Comprobante / PDF:** fila **`Propina al repartidor (cobrada en efectivo por el repartidor):
  Bs X`** (`PAID`), **`Propina al repartidor (a cobrar en efectivo al entregar): Bs X`**
  (`PENDING`), **`Propina al repartidor (anulada): Bs X`** (`VOID`) o **`Propina al repartidor:
  Bs X`** (`INFO`); si hay propina agrega la fila `Estado de la propina` (`Pendiente de cobro` /
  `Pagada al repartidor` / `Anulada` / `Informativa` en el comprobante) y la nota de que la
  propina real no integra total, factura, asiento ni arqueo. El estado se ve también en el
  detalle del reparto (`Pendiente` / `Pagada` / `Anulada`).
- **Reporte de delivery:** en `totals` y por repartidor (`byCourier[]`) se agregan
  **`courierTipsPaid`** (Σ de propina real `PAID` de repartos `DELIVERED`) y
  **`courierTipsPending`** (Σ de propina `PENDING` no cancelada); `courierTips` se conserva como
  la propina informativa/total entregado de siempre. `byChannel[]` y `totals.commissionAmount` se
  detallan en §24.
- **UX de la configuración y del formulario:** en **Delivery → Configuración** se enciende
  **«Propina real al repartidor»**; en el modal **«Datos de entrega»** y **«Entregar reparto»** la
  leyenda de la propina cambia a **«Propina real: se cobra en efectivo al repartidor al entregar;
  no integra el total, los pagos, la factura ni el arqueo.»** (frente a «Informativa: no integra
  el total, los pagos ni el arqueo; se entrega al repartidor.»); el detalle muestra el estado de
  la propina (`Pendiente` / `Pagada` / `Anulada`).

**Ejemplo.** Reparto COD de **110,00** (1 × `CAFE` 100,00 + envío Centro 10,00), `courierTipReal =
true`, propina **5,00**:

1. Al crear: `courierTipStatus = PENDING`, `courierTipAmount = 5,00`; el `total` es **110,00**
   (sin la propina) y no hay pagos en el alta (COD).
2. **Entregar:** el cajero cobra **110,00** (efectivo) al cliente y el repartidor cobra **5,00 en
   efectivo** directamente; el reparto queda `DELIVERED` con `courierTipStatus = PAID` y
   `courierTipPaidAt`. La factura, el asiento y el arqueo siguen en **110,00**: la propina real
   **no** suma al esperado de caja (la cobra el repartidor, no el cajón).
3. **Si se marca No entregado** antes de entregar: la propina `PENDING` pasa a `VOID`; el cliente
   no debe nada por propina.
4. En el **reporte**: `courierTips = 5,00` (informativa/total entregado), `courierTipsPaid = 5,00`
   y `courierTipsPending = 0,00`; por repartidor, **Luis Pérez**: `courierTipsPaid = 5,00`. Si
   hubiera otro reparto con propina real pendiente (`PENDING`), su `courierTipsPending` lo suma.

---

## 22. Reserva de stock en repartos COD (`reserveStockOnCod`)

Hasta 2.6 el stock de un reparto **COD** no se reservaba: se revalidaba y descontaba recién al
**entregar**. El **Incremento 2.6-b** agrega el interruptor **`reserveStockOnCod`** (default
`false`) para **reservar el stock** de los artículos inventariables del carrito al **crear** el
reparto COD, de forma **real y trazable**, y reflejarla en el **stock disponible**.

| Situación | Reserva de stock |
|---|---|
| `reserveStockOnCod = false` (default) | **Idéntico a 2.6**: sin reserva; el stock se revalida y descuenta al **entregar** |
| `reserveStockOnCod = true`, reparto **COD** al crear | Se **reserva** la cantidad del carrito por artículo y almacén (el almacén efectivo del reparto): **`ACTIVE`**; el **disponible baja** en la misma transacción |
| `reserveStockOnCod = true`, reparto **prepago** | **Sin reserva**: la factura ya movió el stock al crear (igual que 2.6) |
| Al **Entregar** (COD con reserva) | Se libera el compromiso y la reserva queda **`CONSUMED`**; la **factura mueve el stock físico**; si la factura falla, la reserva se restaura **`ACTIVE`** y el `stockAvailable` es coherente |
| Al **Anular** o **No entregado** (COD con reserva) | La reserva pasa a **`RELEASED`** y el **disponible vuelve** |

**Cómo se representa y se refleja.**

- **Tabla `PosDeliveryStockReservation`**: `tenantId`,
  `deliveryId`, `itemId`, `warehouseId`, `quantity`, `status` (`ACTIVE` | `CONSUMED` |
  `RELEASED`), `createdAt`, `releasedAt`; **única por reparto + artículo + almacén** (un reparto no
  reserva dos veces el mismo artículo en el mismo almacén).
- **Stock disponible:** la reserva se suma a **`Stock.stockCommitted`** (`upsertStock({ deltaCommitted:
  q })`), así que `stockAvailable = stockPhysical + stockOrdered − stockCommitted` baja y lo
  respetan `validateWarehouseStock` (POS y delivery), el POS y `GET /items/:id/stock` (publica
  `stockAvailable`/`stockCommitted` actuales). **`recalcCommitted` suma las reservas POS `ACTIVE`**
  del artículo + almacén para que pedidos de venta, OC y facturas no la pisen. `RELEASED`/
  `CONSUMED` ya no comprometen.
- **Al crear el reparto COD:** se validan las cantidades (convertidas a UoM de inventario con
  `resolveQty`) contra el disponible y se crea la reserva **en la misma transacción**; si el
  disponible no alcanza → **400** con el literal del motor `Stock disponible insuficiente para
  "<artículo>": disponible <n>, solicitado <m>` (sin `context`; la transacción revierte: no queda
  reparto, reserva ni movimiento). La reserva **baja el `stockAvailable`** de inmediato. El
  **almacén** es el almacén efectivo del reparto (terminal → usuario → sucursal → tenant, el mismo
  de la factura); si no hay ninguno → **400** `La reserva de stock requiere un almacén para el
  reparto.`.
- **Al entregar:** primero se libera el compromiso (`deltaCommitted: −q`, estado **`CONSUMED`**,
  `releasedAt = ahora`) y luego la factura (`createInvoice`) valida y mueve el **stock físico**
  usando el almacén de las reservas activas; si la factura falla, la reserva se restaura a
  **`ACTIVE`** (`releasedAt = null`, `deltaCommitted: +q`) y el error se propaga. Tras entregar:
  `stockPhysical` baja, la reserva queda **`CONSUMED`** y `stockAvailable` es coherente.
- **Al anular / No entregado:** la reserva se marca **`RELEASED`** (`releasedAt = ahora`,
  `deltaCommitted: −q`) y el disponible vuelve.
- **Si el stock físico no alcanza al entregar** (p. ej. un ajuste manual posterior): la entrega
  falla como hoy; la reserva se restaura **`ACTIVE`**; corrija el stock y reintente, o anule/no
  entregue.
- **Un reparto = una factura; sin doble reserva.** No hay reserva para repartos prepago (la factura
  ya movió el stock) ni para 2.6 con el interruptor apagado.

**Ejemplo.** Artículo `CAFE` con **stock físico 5** y `stockAvailable 5`; `reserveStockOnCod =
true`:

1. **Crear un reparto COD** por **2 × `CAFE`** → reserva `ACTIVE` por **2**; `stockPhysical 5`;
   `stockAvailable 3`.
2. **Venta POS de 4 × `CAFE`** en la misma terminal (u otro reparto COD de 4) → **bloqueada** por
   disponible (`Stock disponible insuficiente …`): el disponible es 3.
3. **Entregar** el reparto → se libera el compromiso y la reserva queda `CONSUMED`; la factura descuenta
   `stockPhysical` a **3**; `stockAvailable` queda **3** (coherente).
4. Alternativa: **anular / no entregar** el reparto antes de entregar → reserva `RELEASED`;
   `stockAvailable` vuelve a **5** y `stockPhysical` sigue en **5**.
5. **Prepago** por 2 × `CAFE`: al crear se factura y se descuenta el físico (sin reserva); si se
   anula, la reversa devuelve el stock (como en 2.6).

> **Qué NO es la reserva:** no es un documento ni un asiento; no modifica el stock físico ni el
> kardex; no toca caja. Es un compromiso de disponible (`ACTIVE`) que se consume al facturar o se
> libera al anular/no entregar.

---

## 23. Tarifa por distancia (`distanceFeeEnabled`)

El **Incremento 2.6-b** agrega una **tarifa por distancia** opcional, además de la tarifa de la
zona: la zona sigue teniendo su **tarifa base** (`fee`) y la distancia agrega un **recargo por
kilómetro** a partir de los **km incluidos** (`distanceBaseKm`).

**Configuración** (`PosDeliveryConfig`): `distanceFeeEnabled` (default `false`),
`distanceBaseKm` (default **5**; `>= 0` y `<= 9999`, hasta 2 decimales), `distanceFeePerKm`
(default **0**; `>= 0`, hasta 2 decimales; si `distanceFeeEnabled = true` y `distanceFeePerKm = 0`
→ **400** `La tarifa por distancia necesita un importe por kilómetro mayor a cero.`).

**Fórmula:**

```
surcharge = round2( max(0, distanceKm − distanceBaseKm) × distanceFeePerKm )
deliveryFee = freeDelivery ? 0 : round2( zone.fee + surcharge )
distanceSurcharge = freeDelivery ? 0 : surcharge
total = base (ítems, sin envío) + deliveryFee   // el envío se factura con su artículo, como en 2.6
```

- **`distanceKm` obligatoria** con `distanceFeeEnabled = true`: número `> 0`, `<= 9999`, hasta 2
  decimales; si falta o es inválida → **400** `La distancia en km es obligatoria para calcular la
  tarifa por distancia.`. Con `distanceFeeEnabled = false` no se cobra recargo; si se envía
  `distanceKm` con valor y la tarifa está apagada → **400** `La tarifa por distancia no está
  habilitada.`.
- **`freeDeliveryOver` y el mínimo no cambian:** el envío gratis se evalúa sobre la **base de
  ítems antes del envío** (como en 2.6); con envío gratis, **`deliveryFee = 0` y
  `distanceSurcharge = 0`** (no se cobra distancia). El pedido mínimo sigue sobre la base de ítems.
- **Se guarda** en el reparto `distanceKm` y `distanceSurcharge`; `deliveryFee` ya incluye la zona
  más el recargo. El comprobante y el reporte **muestran la distancia y el recargo** (`Distancia:
  8 km`; `Recargo por distancia (incluido en envío): Bs 6.00` si es `> 0` y no es envío gratis).
- **Al entregar (COD)** se recalcula la tarifa con la **distancia guardada** y la **zona y
  configuración vigentes** (misma regla de 2.6: «los precios estimados en COD se recalculan al
  entregar»). Si la tarifa está **apagada** al entregar, el re-precio va **sin recargo** y
  `distanceKm` guardado se conserva; si está encendida y el reparto no tiene distancia guardada →
  **400** `La distancia en km es obligatoria para calcular la tarifa por distancia.`. Si el envío
  cambió, los **pagos deben ajustarse** al total nuevo (como hoy); si no cuadran → **400** `Los
  pagos deben sumar el total de la venta (Bs <total>).`.
- **Zonas:** `fee` sigue siendo la tarifa base de la zona; la distancia se suma **encima**.

**Ejemplo con la configuración de la guía** (`distanceFeeEnabled = true`, `distanceBaseKm = 5`,
`distanceFeePerKm = 2,00`; zona **Centro** = 10,00; `freeDeliveryOver = 150,00`; carrito de
**100,00** con IVA 13 % incluido, envío con el mismo IVA):

| `distanceKm` | Km extra (`max(0, km − 5)`) | `distanceSurcharge` | `deliveryFee` (zona 10,00 + recargo) | Total (base 100,00 + envío) |
|---|---|---|---|---|
| 3,00 | 0,00 | **0,00** | **10,00** | **110,00** |
| 5,00 | 0,00 | **0,00** | **10,00** | **110,00** |
| 8,00 | 3,00 | **6,00** | **16,00** | **116,00** |
| 12,50 | 7,50 | **15,00** | **25,00** | **125,00** |
| 2 × `CAFE` (base **200,00**, envío gratis) | — | **0,00** | **0,00** | **200,00** |

- **Bordes:** `distanceKm = 5,00` no genera recargo (los primeros 5 km están incluidos);
  `5,01` genera `0,01 × 2,00 = 0,02`; `9999` es el máximo; `0` o negativo → **400**; más de 2
  decimales → **400**.
- **Facturación del envío:** el artículo de servicio de envío se factura por **`deliveryFee`**
  (16,00 en el caso de 8 km); su IVA es el del artículo configurado, como en 2.6 (`subtotal`/`tax`
  del reparto con IVA incluido: para 116,00 → `subtotal 100,92`, `tax 15,08`).
- **Recálculo al entregar:** si al momento de entregar la configuración cambió
  (`distanceFeePerKm` de 2,00 a 3,00) y el reparto se creó con 8 km: `surcharge = 3 × 3,00 = 9,00`;
  `deliveryFee = 10,00 + 9,00 = 19,00`; total **119,00** (`subtotal 103,53`, `tax 15,47`). Si los
  pagos enviados suman 116,00 → **400** `Los pagos deben sumar el total de la venta (Bs 119.00).`;
  con pagos por 119,00 se registra la entrega y la factura sale por 119,00.

**Límites:** la distancia la **escribe el cajero** (no hay mapa, geolocalización ni cálculo de
ruta); es un número en km `> 0` y `<= 9999` con hasta 2 decimales; no optimiza rutas ni valida
cobertura.

---

## 24. Canal externo / apps de delivery (`externalChannelsEnabled`)

El **Incremento 2.6-b** permite registrar en el POS un reparto que **nació en una app externa**
(p. ej. una app de delivery), **manualmente** y con su **referencia**, para llevar su **comisión
informativa**. **No hay integración automática** con apps de terceros (pendiente de
credenciales/proveedor, igual que el QR 2.8): el pedido de la app se **registra a mano**, con la
referencia que muestra la app.

**Configuración** (`PosDeliveryConfig`): `externalChannelsEnabled` (default `false`) y
`appCommissionPct` (default **0**; `0..100`, hasta 2 decimales). Campos nuevos del reparto
(`PosDelivery`): `channel` (`POS` default | `APP`), `externalApp` (texto, 1..60),
`externalOrderRef` (opcional, <= 60), `commissionAmount` (default 0).

| Campo | Regla |
|---|---|
| `channel` | `POS` (default) o `APP`. Con `channel = APP` la configuración debe tener `externalChannelsEnabled = true`; si no → **400** `El canal de apps externas no está habilitado.` |
| `externalApp` | Obligatorio con `channel = APP` (texto 1..60); si falta (o viene vacío) → **400** `El nombre de la app externa es obligatorio para el canal APP.`; si excede 60 → **400** `El nombre de la app externa debe tener entre 1 y 60 caracteres.`; con `channel = POS` se ignora/queda vacío |
| `externalOrderRef` | Opcional con `channel = APP`, hasta 60 caracteres (`La referencia del pedido externo no puede superar los 60 caracteres.`); es la referencia del pedido en la app (se muestra en detalle/comprobante/reporte) |
| `commissionAmount` | `round2( (subtotal + tax) × appCommissionPct / 100 )` calculada **al crear** con el `appCommissionPct` vigente; con `channel = POS` o pct `0` → **0** |

- **Comisión informativa:** **no** integra el `total`, los pagos, la factura, el asiento ni el
  arqueo. Se muestra en el **comprobante** y en el **reporte** (`byChannel` y el total
  `commissionAmount`) y en el detalle del reparto.
- **Se conserva el snapshot:** al entregar (re-precio del COD) la comisión **no se recalcula**; se
  queda la calculada al crear. Si se anula/no entrega, la comisión del reparto no afecta la caja ni
  la contabilidad.
- **Reporte de delivery:** agrega **`byChannel`** (por `channel`, con repartos, entregados, ventas,
  comisión) y el total **`commissionAmount`**; el resto de los totales sigue como en 2.6 y la
  comisión **no** se suma a `salesTotal`.
- **Canal inválido:** un `channel` que no sea `POS` o `APP` → **400** `El canal del reparto debe ser "POS" o "APP".`.
- **Reporte:** `byChannel[]` trae `{ channel, deliveries, delivered, salesTotal,
  commissionAmount }` (todos los **no cancelados**; `salesTotal` y `commissionAmount` suman los
  `DELIVERED`; orden `APP`, `POS`); `totals.commissionAmount` = Σ de
  `byChannel[].commissionAmount`. Rango vacío ⇒ `byChannel []` y los nuevos totales en `0`.
  `salesTotal` y `byCourier[].salesTotal` **no** incluyen la comisión.
- **Sin integración automática:** no hay API de la app, webhooks, importación de pedidos ni
  sincronización de estados; lo que ocurre en la app se registra a mano en el POS con
  `channel = APP`, `externalApp` y `externalOrderRef`.
- La factura del reparto APP es la **misma FVE directa POS** que la de un reparto propio (ítems +
  línea de envío), en **moneda local**; la comisión no cambia el asiento.

**Ejemplo.** `externalChannelsEnabled = true`, `appCommissionPct = 10,00`; reparto **APP** con
`externalApp = "PedidosYa"`, `externalOrderRef = "PY-7781"`, carrito 1 × `CAFE` (100,00) + envío
Centro (10,00) = **total 110,00** (`subtotal 95,70`, `tax 14,30`):

1. `commissionAmount = round2((95,70 + 14,30) × 10 / 100) = round2(11,00) =` **11,00**.
2. El total sigue siendo **110,00**; la factura, el asiento y el arqueo son los de **110,00**; la
   comisión de **11,00** es **informativa**.
3. En el reporte: `byChannel` incluye `APP` con la venta y `commissionAmount 11,00`; el total
   `commissionAmount = 11,00`; `salesTotal` sigue en **110,00** (sin la comisión).
4. Si `channel = APP` con `externalChannelsEnabled = false` → **400** `El canal de apps externas
   no está habilitado.`; si falta `externalApp` → **400** `El nombre de la app externa es
   obligatorio para el canal APP.`; si excede 60 → **400** `El nombre de la app externa debe tener
   entre 1 y 60 caracteres.`; con `channel = POS` la comisión es **0**.

**Dimensiones automáticas y canal (2026-12-19).** El canal del reparto se pasa al motor de
**Configuración de Dimensiones → Automatización** al emitir la factura POS: un reparto propio va con
`salesChannel = POS`; un reparto con `channel = APP` va con `salesChannel = APP` y su `externalApp`
(el mismo de la tabla anterior), más la **terminal** de la sesión de caja. Así una regla de
`POS_SALE` con condición **Canal de venta = App de delivery** o **App externa = «PedidosYa»** se
aplica a la factura del reparto (prepago al crear; COD al entregar), y una regla con
`salesChannel = POS` se aplica al mostrador y a los repartos propios. La comisión de la app sigue
siendo **informativa** y no cambia el asiento ni la factura. El reparto **no pide dimensiones** en
su pantalla; si un objetivo obligatorio no tiene regla que lo cubra, la factura del reparto se
rechaza con el 400 del motor (prepago al crear, COD al entregar) y no queda asiento. Detalle en
[`guia-dimensiones-automaticas.md`](guia-dimensiones-automaticas.md).

---

## 25. Límites declarados (2.6-b)

- **Propina real: solo efectivo y directa al repartidor.** No hay propina real con tarjeta,
  transferencia ni liquidación centralizada; **no toca caja**, factura, IVA, asiento ni arqueo. La
  propina `PAID` **no se revierte** al anular o marcar no entregado (ya se entregó); una `PENDING`
  pasa a `VOID`. Con `courierTipReal = false` (default) todo queda como en 2.6 (informativa).
- **Reserva de stock COD: opcional y solo en COD.** Con `reserveStockOnCod = false` (default) no
  hay reserva (idéntico a 2.6). Con `true`, la reserva es de los **artículos inventariables del
  carrito** en el **almacén efectivo** del reparto; es **trazable**
  (`PosDeliveryStockReservation`: `ACTIVE` → `CONSUMED`/`RELEASED`) y se refleja en
  `stockAvailable`. Prepago no reserva (la factura ya movió); un reparto = una factura; sin doble
  reserva. Si el stock físico no alcanza al entregar (ajuste posterior), la entrega falla como hoy
  y la reserva se restaura `ACTIVE`: corrija y reintente o anule/no entregue. La reserva no es un
  documento ni un asiento y no toca caja.
- **Tarifa por distancia: opcional.** Con `distanceFeeEnabled = false` (default) no se cobra
  recargo; con `true`, `distanceKm` es **obligatoria** (`> 0`, `<= 9999`, hasta 2 decimales) y el
  recargo es `max(0, km − distanceBaseKm) × distanceFeePerKm`; **envío gratis ⇒ 0**; el mínimo y
  `freeDeliveryOver` siguen sobre la base de ítems. La distancia la escribe el cajero (sin mapa ni
  geolocalización). El re-precio al entregar usa la distancia guardada y la configuración/ zona
  vigentes; si el envío cambia, los pagos deben ajustarse.
- **Canal externo / apps: registro manual, sin integración.** Con `externalChannelsEnabled = false`
  (default) no se admite `channel = APP` (**400**). Con `true`, `APP` exige `externalApp` (1..60);
  `externalOrderRef` es opcional (<= 60); la **comisión** (`appCommissionPct` 0..100) es
  **informativa** (no integra total, pagos, factura, asiento ni arqueo) y se conserva el snapshot al
  entregar. **Sin** API de la app, webhooks, importación automática ni sincronización de estados.
- **Dimensiones automáticas (2026-12-19).** El reparto no pide proyecto ni dimensiones: la factura
  POS los recibe por reglas de `POS_SALE` con el **canal** (`POS` en reparto propio, `APP` + app
  externa en reparto con `channel = APP`), la **terminal** y la **app externa**. Si un objetivo es
  obligatorio y ninguna regla lo cubre, la factura del reparto se rechaza (prepago al crear, COD al
  entregar); la comisión no cambia el asiento. Ver
  [`guia-dimensiones-automaticas.md`](guia-dimensiones-automaticas.md).
- **Sin cuentas, `EntryType`, mapeos ni migración contable nuevos.** La propina real no
  contabiliza; la reserva no es asiento; la comisión es informativa; la factura del reparto sigue
  siendo la FVE directa POS normal con la línea de servicio de envío.
- **Defaults apagados:** sin fila o con los interruptores en `false`, el delivery se comporta
  **igual que en 2.6**; los campos nuevos de la API son aditivos.
- **Sin `SalesOrder`/`DeliveryOrder` del ERP, sin entregas parciales, sin reapertura, sin lealtad
  canjeable, sin propina del cajero, sin `corte X/Z` de delivery y sin QR dinámico (2.8).**

---

## 26. Errores, validaciones y literales de 2.6-b

Los literales del **backend** usan **2 decimales con punto** cuando incluyen un importe; los
importes **en pantalla** usan coma decimal. El backend revalida todo y es autoritativo.

### 26.1 Configuración

| Situación | Mensaje (400) |
|---|---|
| `distanceFeeEnabled = true` y `distanceFeePerKm = 0` | `La tarifa por distancia necesita un importe por kilómetro mayor a cero.` |
| `distanceBaseKm` fuera de `0..9999` o con más de 2 decimales | `La distancia base (distanceBaseKm) debe ser un número entre 0 y 9999 con hasta 2 decimales.` |
| `distanceFeePerKm` negativo, no numérico o con más de 2 decimales | `La tarifa por kilómetro (distanceFeePerKm) debe ser un número mayor o igual a 0 con hasta 2 decimales.` |
| `appCommissionPct` fuera de `0..100` o con más de 2 decimales | `La comisión de apps (appCommissionPct) debe ser un número entre 0 y 100 con hasta 2 decimales.` |
| Un booleano nuevo que no es booleano (`courierTipReal`, `reserveStockOnCod`, `distanceFeeEnabled`, `externalChannelsEnabled`) | `El campo <campo> debe ser booleano.` |

### 26.2 Crear el reparto

| Situación | Mensaje (400 salvo indicación) |
|---|---|
| `distanceFeeEnabled = true` y falta `distanceKm` (o es inválida: `<= 0`, `> 9999`, más de 2 decimales) | `La distancia en km es obligatoria para calcular la tarifa por distancia.` |
| Se envía `distanceKm` con valor y `distanceFeeEnabled = false` | `La tarifa por distancia no está habilitada.` |
| `channel = APP` con `externalChannelsEnabled = false` | `El canal de apps externas no está habilitado.` |
| `channel` distinto de `POS` o `APP` | `El canal del reparto debe ser "POS" o "APP".` |
| `channel = APP` sin `externalApp` | `El nombre de la app externa es obligatorio para el canal APP.` |
| `channel = APP` con `externalApp` de más de 60 | `El nombre de la app externa debe tener entre 1 y 60 caracteres.` |
| `externalOrderRef` de más de 60 | `La referencia del pedido externo no puede superar los 60 caracteres.` (se valida si viene, aun con `channel = POS`) |
| Reserva de stock COD sin almacén efectivo para el reparto | `La reserva de stock requiere un almacén para el reparto.` |
| Reserva COD sin disponible suficiente | El literal del motor de stock: `Stock disponible insuficiente …` |
| Resto de validaciones de 2.6 (política, zona, mínimo, envío, artículos, datos, pagos, propina) | Las de §18.1–§18.2, sin cambios |

### 26.3 Entrega, no entregado y cancelación

| Situación | Mensaje / efecto |
|---|---|
| Re-precio al entregar un COD con distancia y el envío cambia | Los pagos deben sumar el total nuevo: `Los pagos deben sumar el total de la venta (Bs <total>).` |
| Propina real `PENDING` al marcar **No entregado** o **Cancelar** | Pasa a `VOID` (no se cobra); el reparto sigue su curso normal |
| Propina real `PENDING` y al **Entregar** se deja la propina en 0 | Pasa a `VOID` (no se cobra); si la propina real al entregar es `> 0`, pasa a `PAID` con `courierTipPaidAt` |
| Propina real `PAID` | No se revierte al anular/no entregar (el reparto ya se entregó) |
| Reserva COD al **Entregar** | Se libera el compromiso y la reserva queda **`CONSUMED`**; la factura mueve el stock físico; si la factura falla, la reserva se restaura **`ACTIVE`** |
| Reserva COD al **Anular** o **No entregado** | Se **libera** (`RELEASED`) y el disponible vuelve |
| Reserva COD al **Entregar** con stock físico insuficiente (ajuste manual posterior) | La entrega falla con el error de stock del motor; la reserva se restaura `ACTIVE`: corrija stock y reintente, o anule/no entregue |

### 26.4 Comprobante y reporte

| Situación | Mensaje / efecto |
|---|---|
| Comprobante de un reparto con propina real | Fila `Propina al repartidor (cobrada en efectivo por el repartidor): Bs <importe>` (`PAID`), `Propina al repartidor (a cobrar en efectivo al entregar): Bs <importe>` (`PENDING`), `Propina al repartidor (anulada): Bs <importe>` (`VOID`) o `Propina al repartidor: Bs <importe>` (`INFO`); con propina, fila `Estado de la propina` (`Pendiente de cobro`/`Pagada al repartidor`/`Anulada`/`Informativa`) y nota de que la propina real no integra total, factura, asiento ni arqueo |
| Comprobante de un reparto con distancia | Meta `Distancia: <km> km` y, si `distanceSurcharge > 0` y no es envío gratis, `Recargo por distancia (incluido en envío): Bs <importe>` |
| Comprobante de un reparto APP | Meta `Canal` (`App externa`), `App externa`, `Ref. pedido externo`; total `Comisión app (informativa): Bs <importe>` si es `> 0` y nota de que no integra total, factura, pago, asiento ni arqueo. Con `channel = POS`, `Canal: Mostrador` (también con los campos apagados: aditivo) |
| Reporte de delivery | `totals` agrega `courierTipsPaid`, `courierTipsPending` y `commissionAmount`; `byCourier[]` agrega `courierTipsPaid`/`courierTipsPending`; nuevo `byChannel[]` con `{ channel, deliveries, delivered, salesTotal, commissionAmount }` (no cancelados; sumas de `DELIVERED`; orden `APP`, `POS`). La comisión **no** suma a `salesTotal`; `courierTips` se conserva |

**UI del reporte (pestaña «Resumen»).** Totales del rango: **«Propinas reales pagadas»**
(`totals.courierTipsPaid`), **«Propinas reales pendientes»** (`totals.courierTipsPending`) y
**«Comisión apps (informativa)»** (`totals.commissionAmount`), además de las métricas de 2.6.
**Por repartidor**: columnas **«Propinas pagadas»** y **«Propinas pendientes»**. **Por canal**
(tabla nueva, `pos-delivery-report-channels`): **«Canal»** (`App externa` / `Mostrador (POS)`),
**«Repartos»**, **«Entregados»**, **«Ventas»** y **«Comisión apps (informativa)»**. La tabla
**Repartos** agrega columnas `Canal`, `Distancia`, `Propina` (estado · importe) y `Comisión app`;
el modal de repartos del POS muestra `Canal: App · <app> · Ref. <ref>`, `Distancia: X,XX km`,
`Propina: <Pendiente|Pagada|Anulada> · Bs X,XX` y `Comisión app (informativa): Bs X,XX`.

**Validaciones de pantalla** (el backend revalida; la página usa **los mismos literales 400 del
backend**): `La distancia en km es obligatoria para calcular la tarifa por distancia.` (falta o es
inválida), `La tarifa por distancia no está habilitada.` (distancia con la tarifa apagada),
`El canal del reparto debe ser "POS" o "APP".`, `El canal de apps externas no está habilitado.`,
`El nombre de la app externa es obligatorio para el canal APP.`, `El nombre de la app externa debe
tener entre 1 y 60 caracteres.`, `La referencia del pedido externo no puede superar los 60
caracteres.`, `La reserva de stock requiere un almacén para el reparto.` y las de configuración
(`La distancia base (distanceBaseKm)…`, `La tarifa por kilómetro (distanceFeePerKm)…`, `La
tarifa por distancia necesita un importe por kilómetro mayor a cero.`, `La comisión de apps
(appCommissionPct)…`). Ayudas de la pantalla: `Obligatoria con tarifa por distancia. Base … km y
Bs … por km extra.`, `Recargo estimado: Bs …` y `Comisión app (informativa)`.

**Etiquetas visibles (FE).** En **Delivery → Configuración**: secciones **«Tarifa por
distancia»** (switch **«Habilitar tarifa por distancia»**, campos **«Km base incluidos»** y
**«Bs por km extra»**) y **«Canales externos / apps»** (switch **«Habilitar canales externos /
apps»**, campo **«Comisión de apps (%)»**). En **«Datos de entrega»**: **«Distancia (km)»**,
**«Canal del reparto»** (opciones **Mostrador (POS)** / **App externa**), **«App externa»** y
**«Referencia del pedido (opcional)»**; el resumen muestra `Recargo por distancia` y `Comisión
app (informativa)`. En el **detalle**: `Canal`, `App externa`, `Referencia del pedido`,
`Distancia`, `Recargo por distancia` y `Comisión app (informativa)`.

---

## 27. Para seguir (2.6-b)

- **Manual:** [cap. 13 §5.19 — Delivery avanzado](../user-manual/13-pos.md) y
  [cap. 13 §5.15 — Delivery](../user-manual/13-pos.md#515-delivery-incremento-26-de-fase-2).
- **Operación del cajero:** [guía rápida del cajero §4.16](guia-cajero-pos.md).
- **Contabilidad:** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) §25 (propina real
  no contabiliza; reserva no es asiento; comisión informativa).
- **Caja y arqueo:** [cap. 10 §5.12](../user-manual/10-tesoreria.md) (propina real fuera de caja;
  reserva no afecta caja).
- **Ventas:** [cap. 06 §7.1](../user-manual/06-ventas.md) y [§10](../user-manual/06-ventas.md).
- **Roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md).
- **Flujos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md) («POS → delivery avanzado»).
- **Ayuda de la aplicación:** tema `pos-delivery` («Delivery») actualizado.

---
