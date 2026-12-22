# Recorrido humano desde cero — configurar y operar el ERP como una persona

> **Objetivo.** Levantar un tenant **vacío** con el **Centro de Configuración**, por la
> interfaz, y operarlo paso a paso hasta registrar compras, ventas, inventario, traspasos,
> ventas con lote/serie, ventas por vendedor y el resto de opciones — **sin escribir maestros
> a mano en la base**. La evidencia es la pantalla (capturas) más la verificación por API/BD
> de los invariantes (stock, kardex, asiento, saldo).
>
> **Por qué ahora.** El E2E del backend quedó en **102/102 suites y 631/631 tests**. Un fallo
> en este recorrido ya no se puede atribuir a deuda conocida: es un hueco real de
> configuración o de operación.
>
> **Base.** `erp_test`, reseteada por el arnés de Playwright. **No se toca `erp_db`.** El
> tenant se crea con `seedData: false` (nace vacío, como un cliente nuevo).
>
> **Regla de oro.** El arnés **no siembra maestros**: los crea la interfaz. Lo único que se
> hace por API es **(a)** el alta del tenant (es el panel superadmin, paso previo al tenant) y
> **(b)** verificar después de cada hito.

---

## ⚠️ Corrección T1218 (2026-12-22) — leer antes que la tabla de hitos

> Este documento se conserva como **historia**; la corrida T1218 midió lo que la spec
> `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` hace realmente.
>
> | Bloque | Alcance real de la spec |
> |---|---|
> | **M0–M7** | **por interfaz** (`page.*`): tenant vacío + login por pantalla, Centro/maestros base, perfil, tasa, plan de cuentas, gestión/períodos, series, socios y artículos |
> | **M7b–M13** | **por API** (`apiSendTenant`): **18 escrituras** — niveles de cuenta, compra, inventario, venta, lote/serie, comisión, **POS + cierre** y consistencia global. El POS de M13 se crea y cierra por API, no por la pantalla del POS |
>
> Por tanto **no** es cierto que el recorrido completo sea «solo la interfaz» (frase histórica de
> la introducción y del criterio de terminado): la interfaz cubre la **configuración** (M0–M7); la
> **operación** (M7b–M13) va por API, además de las verificaciones. Sigue sin existir el escenario
> profundo B1 de `docs/plans/certificacion-integral-t1218.md` §4.4.
>
> **Cómo se corre (medido en T1218).** Con `--project=chromium --no-deps`: `auth.setup` es
> dependencia del proyecto `chromium` y gasta logins del cupo de **5 por minuto por IP**
> (`auth.controller.ts:53`); la spec from-zero no usa `e2e/.auth/user.json` (crea su propio
> contexto). El intento 1 encadenó `auth.setup` y falló con **429 TOO_MANY_REQUESTS** en el
> `beforeAll` de M0–M1 (**1 passed / 13 did not run**, 7,2 min; `t1218-humano-desde-cero-1.log`);
> con `--no-deps` el intento 2 y el run retenido pasaron **14/14** (9,9 y 9,3 min).
>
> ```powershell
> cd D:\ProyectosPython\erp_suite\erp-frontend
> npx playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --no-deps --workers=1 --reporter=line
> ```
>
> **Hueco/limitación de M7 (`trackingType`).** El control de `trackingType` de la ficha de
> artículo **no se setea**: el locator no encuentra el `select`; los 4 artículos quedan con
> `trackingType=NONE` (ART-INV 3235, ART-LOTE 3236, ART-SERIE 3237, SERVICIO 3238). Por eso **M11
> no prueba la configuración de seguimiento por UI** (sí la operación de lote/serie por API) y
> aparece **I02** en la batería independiente: `ART-LOTE` 3236 con `Stock` 2 vs `StockBatch` 1
> (entrada inicial `MANUAL_IN +1` sin lote; luego +2 con lote 45 y −1 de venta). **No es un error de
> saldo ni de GL**; próximo paso: corregir el locator del `select` en M7 y que la entrada inicial
> lleve lote (o declarar la cobertura de seguimiento con el E2E backend de lote/serie +
> `traceability-flow`, PASS).
>
> **Resultado T1218:** intento 2 **14 passed (9.9m)** · run retenido (tenant 218 `humano-828459`,
> sin teardown, para invariantes) **14 passed (9.3m)** · `RECORRIDO_CONSISTENCIA` 16 cuentas,
> Σdebe = Σhaber = **1.258,48**, cartera 3 filas · POS cierre `difference` **0** · comisión
> **4,35** / `ASI-000017`. Evidencia en `%TEMP%\purchase-audit-fase2\`
> (`t1218-humano-desde-cero-2.log`, `t1218-fromzero-retain.log`, `t1218-invariants-fromzero.log`,
> `t1218-restore-after-fromzero.log`); detalle en `docs/plans/certificacion-integral-t1218.md`
> **§8.2**.

## ✅ Actualización T1219 (2026-12-22) — tracking real, invariantes en verde y venta por UI

> La spec tenía **15 tests** al cierre de T1219 (hoy **22** con M15–M21, ver T1220–T1226). La corrida completa con `--project=chromium --no-deps
> --workers=1` pasó **15/15 en 14,9 min** (06:22:44→06:37:39, exit 0, base restaurada y
> verificada) y el run retenido (sin teardown, para invariantes) pasó **15/15 en 9,8 min**.

**M7 — el `trackingType` SÍ se configura por la interfaz (cierra el hueco que producía I02).**
La causa medida: «Tipo de seguimiento» vive en la pestaña **«Stock y logística»** de la ficha del
artículo; la ficha usa `@switch (activeTab)` y el `<select>` no está en el DOM hasta activar esa
pestaña. El locator anterior (`luna-select[formcontrolname="trackingType"] select`) se evaluaba en
«General», daba `count() === 0` y se omitía sin avisar ⇒ los 4 artículos quedaban `NONE`.
`crearItem` ahora abre la pestaña, elige el select nativo por su label **«Tipo de seguimiento»**
(opciones Ninguno/Lote/Serie; `elegirEnCampo` no aplica aquí porque ese helper abre los
`.les-selector` de `luna-entity-select`, no un `luna-select` nativo), afirma `LOT`/`SERIAL` antes
de guardar y deja constancia de que se reveló el checkbox «Valoración por lote/serie» (NO se
activa). M7b lo verifica contra el API: `ART-INV=NONE`, `ART-LOTE=LOT`, `ART-SERIE=SERIAL`,
`SERVICIO=NONE`.

**M7b — la entrada inicial de lote/serie lleva su traza.** Antes del loop de las tres entradas se
crean un lote inicial (`POST /batches`, `LOTE-INIT-…`) y una serie inicial (`POST
/serial-numbers`, `SER-INIT-…`, `AVAILABLE`, `purchaseCost 10`); la entrada de ART-LOTE lleva
`batchId` y la de ART-SERIE `serialNumberId` (ART-INV sigue sin traza). Así `Stock` de ART-LOTE
(2) = `Σ StockBatch` (lote inicial 1 + lote B 1) y la serie inicial queda `AVAILABLE`. M11 sigue
creando su **propio** lote B y serie B (`stockPhysical 1`, serie `SOLD`) y sus aserciones no
cambiaron; M12 y M13 también siguen verdes sin cambios.

**M14 — venta directa por INTERFAZ + cobro (nuevo).** En el mismo tenant from-zero, sin
`apiSendTenant` (la API sólo lee catálogos/ids y verifica después):

- **Factura de Venta manual** por `/sale-invoices/new?manual=1`: `Cliente Recorrido`, sucursal y
  almacén del usuario, línea `ART-INV` × 1 (precio 100 resuelto desde el maestro), guardar.
  La factura manual nace **OPEN y ya contabilizada**: el asiento `SALE_INVOICE` queda **POSTED** y
  cuadrado; el stock de ART-INV baja **2 → 1**; la CxC del cliente sube **200 → 300**. (El
  `POST /sale-invoices/:id/confirm` existe y es idempotente/sin efecto —la venta manual ya
  contabilizó—; la pantalla no tiene botón de confirmar.)
- **Cobro** desde la factura por `/incoming-payments/new?invoiceId=<id>`: etapa «Detalle» → fila
  de pago autocompletada (Efectivo, saldo 100) → «Crear Pago» → «Sí, registrar». El cobro queda
  **POSTED con `branchId` = sucursal del usuario** (`309`/`311` según corrida; nunca NULL), con
  asiento cuadrado; la factura pasa a **CLOSED** (`balanceDue 0`, `paidAmount 100`); la CxC
  vuelve a **200**; el kardex de ART-INV sigue igual a su stock. Evidencia de la corrida:
  `RECORRIDO_M14_UI` → `facturaId 308` (`FVE-6`), `facturaEstado CLOSED`, `total 100`,
  `pagoId 83`, `pagoEstado POSTED`, `saldoAntes 200 → saldoVenta 300 → saldoCobro 200`,
  `stockAntes 2 → stockFinal 1`, `facturasAntes 5 → facturasDespues 6`.
- **La CxC no queda en 0 al cerrar el recorrido**: M11 deja dos FV de 50 y M12 una de 100
  (**200 vivos**); M14 suma 100 y su cobro lo devuelve a 200. Es dato del diseño de los hitos, no
  un descuadre. La factura de M14 sí queda con saldo 0 y `CLOSED`.

**Invariantes (batería independiente corregida, versión del repo
`backend-erp/scripts/audit-certification-invariants.mjs`).** Sobre el tenant retenido `298`
(`humano-271967`), rango 2026-01-01..2026-12-31: **22 PASS · 0 FAIL · 7 NA** (29 invariantes
evaluadas; exit 0). En verde los cuatro hallazgos de T1218: **I02** (2 `StockBatch`, 0 pares con
`Σ lotes ≠ Stock`), **I04** (GL inventario **67,87** = stock×avgCost **67,87**; cuentas
`1.1.3.01.001` 47,87 + `1.1.3.02.001` 10,00 + `1.1.3.04.001` 10,00), **T02** (0 desvíos; excluye
del control comercial la línea de `2.1.4.01.004 Comisiones por Pagar` por 4,35) y **T15**
(0 documentos finales con `branchId NULL`). También S00 (41 columnas, 140 migraciones), C01–C07
(22 asientos POSTED; Σdebe = Σhaber = 1.480,41), I01/I03/I05/I06, T01/T03/T04/T12/T13/T14.
NA: T05–T11 (retenciones, IUE/RC-IVA/IT, importación/landed-cost y F4 no tienen escenario en
este tenant).

**Límites declarados tras T1219 (M15 se agregó en T1220, ver abajo).** **M15 (compra local y/o POS
por interfaz en el tenant from-zero) no se agregó en T1219**: M7b–M13 siguen operando por API y
M14 era el único tramo de operación
por interfaz. No se cubren importación/landed-cost, comisiones por UI ni NC/devoluciones por UI en
este tenant. La interfaz sí cubre toda la **configuración** (M0–M7) y la **venta directa + cobro
(M14)**.

**Hallazgo de arnés (T1219):** la captura que escribe M14 en
`test-results/recorrido-humano/m14-factura-<slug>.png` **no sobrevive al cierre de la corrida**:
Playwright limpia `test-results/` (verificado: el directorio no existe al terminar). Es lo mismo
que ya se anotó en T1218; la evidencia persistente es el log `RECORRIDO_M14_UI` (y los
`t1219-fromzero-*.log`). También se observaron timeouts transitorios de `pg-pool` en el log del
`webServer` (`GET /setup/status → 500: timeout exceeded when trying to connect`: 3 en la corrida
normal y 10 en la retenida) sin impacto en las aserciones (15/15 en ambas).

## ✅ Actualización T1220 (2026-12-22) — M15: compra local directa por interfaz (FCP manual → confirmar → pago)

> La spec tenía **16 tests** al cierre de T1220 (hoy **22** con M16–M21, ver T1221–T1226). La corrida completa (run 3, `--project=chromium --no-deps
> --workers=1`) pasó **16/16 en 16,4 min** (09:34:37→09:51:06, exit 0; base restaurada y
> verificada: huella `1581ebecc03b`, 230 tablas).

**M15 — compra local DIRECTA por interfaz + pago (nuevo).** En el mismo tenant from-zero, sin
`apiSendTenant` (API sólo lectura/verificación): **Factura de Compra manual** en
`/purchase-invoices/new?manual=1` con `Proveedor Recorrido`, sucursal y almacén del usuario,
línea `ART-INV` × 2 a **costo unitario 50** (total con IVA = **100**). La FCP manual nace
**DRAFT** (`FCP-2`, compraId 830): no mueve stock ni contabiliza. Se abre su ficha y se
**confirma por la pantalla** («Confirmar» → diálogo «Sí, confirmar»): recién ahí queda **OPEN**,
mueve stock **+2** (ART-INV **1 → 3**), contabiliza el asiento `PURCHASE_INVOICE` **POSTED** y
cuadrado (con la CxP `2.1.1.01.001` acreditada por 100) y la CxP del proveedor sube **0 → 100**.
Después se **paga por la pantalla** en `/outgoing-payments/new?invoiceId=<id>` (etapa «Detalle»,
fila autocompletada, «Crear Pago» → «Sí, crear»): el pago queda **POSTED con `branchId` =
sucursal** (362) y asiento cuadrado, la FCP pasa a **CLOSED** (saldo 0, pagado 100), la CxP
vuelve a **0** y el kardex de ART-INV sigue igual al stock (3). Evidencia: `RECORRIDO_M15_UI` →
`compraId 830` (`FCP-2`), `compraEstado CLOSED`, `total 100`, `pagoId 36`, `pagoEstado POSTED`,
`pagoSucursal 362`, `cxpAntes 0 → cxpCompra 100 → cxpPago 0`, `stockAntes 1 → stockTrasCompra 3
→ stockFinal 3`, `comprasAntes 1 → comprasDespues 2`.

**Hallazgo de producto/UX (T1220).** Tras confirmar la FCP directa, la pantalla **no refresca su
estado**: `PurchaseInvoicesFormComponent.confirmInvoice()` llama al API (el backend confirma) pero
no recarga ni actualiza `status`; navega a la **misma URL** y la ficha sigue ofreciendo
«Confirmar» y mostrando «Borrador» (medido: `RECORRIDO_M15_UI_TRAS_CONFIRMAR
{"botonConfirmarVisible":true}`). La spec espera un instante y, si el botón sigue, **recarga la
ficha** y verifica allí el estado emitido (sin «Confirmar»/«Borrador») antes de pagar; la fuente
de verdad es el API (`OPEN`, asiento, stock). Queda declarado para corregir en producto.

**Robustez M0-M1 ante un 500 transitorio de `/setup/status` (T1220).** En las corridas 1 y 2 el
hito M0-M1 falló por un `500` de `GET /setup/status` (`timeout exceeded when trying to connect`:
el pool del backend es `max 50 / connectionTimeoutMillis 5 s`; en la corrida 2 el trabajo de M1
sí terminó —pendientes 18→10— y sólo falló la aserción de errores de consola). En la corrida 3
volvió a aparecer un 500 transitorio y se recuperó (`RECORRIDO_SETUP_STATUS_500_TRANSITORIO
{"errores":1,"recuperado":true}`). La spec ahora, **sólo si todos** los errores de consola
registrados son `500` de `/setup/status`, sondea con la sesión del navegador que el endpoint
vuelva a responder 200 (12 intentos × 2 s); si se recupera descarta esos registros y lo loguea;
un 500 persistente o cualquier otro error sigue haciendo fallar. No se tocó ninguna aserción de
negocio.

**Límites declarados tras T1220.** M15 cubre la **compra directa** (FCP manual → confirmar →
pago). **No** recorre Pedido de compra → Recepción → FRC → FCP final ni el **GRIR** de la
recepción (M8 sigue ejercitando recepción/FCP por API). M7b–M13 siguen por API; M14 y M15 son los
tramos de operación por interfaz. No se cubren importación/landed-cost, comisiones por UI ni
NC/devoluciones por UI en este tenant. La CxC queda en 200 (M11/M12) y la CxP en 0 tras M15.

## ✅ Actualización T1221 (2026-12-22) — M16: POS por interfaz (abrir caja → vender → cerrar caja)

> La spec tenía **17 tests** al cierre de T1221 (hoy **22** con M17–M21, ver T1222–T1226). La corrida completa con `--project=chromium --no-deps
> --workers=1` pasó **17/17 en 10,9 min** (12:06:31→12:17:26, exit 0; base restaurada y
> verificada: huella `82058bd5d066`, 230 tablas).

**M16 — POS por INTERFAZ: abrir caja → vender → cerrar caja (nuevo).** En el mismo tenant
from-zero, sin `apiSendTenant` para operar (la API sólo lee catálogos/ids antes, hace el setup
imprescindible y verifica después):

- **Setup idempotente de la terminal.** Reutiliza `Caja Recorrido` (la creó y cerró M13; su
  sesión quedó `CLOSED`) y comprueba que está activa y asignada al admin (`/pos-terminals/mine`;
  el alta T495 ya asigna el creador; si faltara, se completa con `PATCH userIds:[admin]`).
- **Abrir caja** en `/pos`: se selecciona `Caja Recorrido` en el selector de terminal, «Abrir
  caja» → modal → «Abrir» (saldo inicial 0) → badge «Caja abierta»; la sesión nace `OPEN` en el
  backend.
- **Vender** en la pantalla: cliente `Cliente Recorrido` (por código `CLI-0001`), búsqueda de
  `ART-INV` por código en el catálogo, tarjeta → modal → «Agregar», FAB del carrito (1 artículo),
  «Cobrar» → «Finalizar Venta» → «Completar Venta» (efectivo por defecto) → confirmación «Sí,
  factura directa» → diálogo «¡Venta Exitosa!» → «Nueva Venta» (la caja sigue abierta). El
  `POST /pos` se captura de la respuesta de la propia UI.
- **Cerrar caja** por la pantalla: `/pos-sessions` → fila `Abierta` de `Caja Recorrido` →
  «Cerrar caja» → modal con «Efectivo contado» = esperado (100) → `PATCH
  /pos-sessions/:id/close` 200 → toast «Sesión cerrada».
- **Verificación (solo lecturas):** factura POS `CLOSED` total 100 (`ART-INV` × 1, precio 100,
  Cliente Recorrido, sucursal), stock ART-INV **3 → 2**, cobro `POSTED` con `branchId` = sucursal,
  asiento `SALE_INVOICE` **POSTED** y cuadrado, CxC del cliente sin cambio (contado), sesión
  `OPEN` con `totalSales`/`expectedBalance` 100 y la factura ligada; tras el cierre, sesión
  `CLOSED` con `closingBalance` 100 y `difference` 0, kardex = stock y ninguna sesión `OPEN` en
  la terminal.
- **Evidencia de la corrida:** `RECORRIDO_M16_UI_TERMINAL {"terminalId":17,"terminalNombre":"Caja
  Recorrido","adminId":481,"asignada":true,"sesionId":16}` (terminal de M13 reutilizada; **sin
  PATCH** correctivo: T495 ya la había asignado al admin); `RECORRIDO_M16_UI_VENTA {"ventaId":327,
  "code":"FVE-7","total":100,"incomingPaymentId":88,"sesionId":16}`; `RECORRIDO_M16_UI
  {"ventaEstado":"CLOSED","total":100,"pagoId":88,"pagoEstado":"POSTED","pagoSucursal":380,
  "sesionEstado":"CLOSED","totalSales":100,"esperado":100,"contado":100,"diferencia":0,
  "stockAntes":3,"stockTrasVenta":2}`.
- **Hallazgos T1221:** ningún defecto de producto nuevo en M16. El guard de 500 transitorio de M0
  no se activó en esta corrida (sin `RECORRIDO_SETUP_STATUS_500_TRANSITORIO`); el log del
  webServer registró 8 `timeout exceeded when trying to connect` transitorios sin impacto en las
  17 aserciones.

**Límites declarados tras T1221.** M16 cubre la venta POS **directa al contado** (efectivo, un
`ART-INV` × 1 a 100) con apertura y cierre de caja por UI. No cubre por UI: crédito/QR, pago
parcial, multi-moneda, propina, delivery, lealtad, contingencia offline, ni la venta POS con
lote/serie (esa la ejercita M13 por API). M7b–M13 siguen por API; M14, M15 y M16 son los tramos
de operación por interfaz.

## ✅ Actualización T1222 (2026-12-22) — M17: NC de venta por interfaz (con restock) y M18: cierre/reapertura de gestión por interfaz

> La spec tenía **19 tests** al cierre de T1222 (hoy **22** con M19–M21, ver T1223/T1224/T1226). La corrida completa con `--project=chromium --no-deps
> --workers=1` pasó **19/19 en 10,5 min** (13:44:57→13:55:30, exit 0; base restaurada y
> verificada: huella `620c55a898d5`, 230 tablas). Hubo un run1 fallido (17 PASS; M17 falló por
> un supuesto del arnés —tomaba el débito del IT 3 % como COGS—, corregido en el spec; M18 no
> corrió por el modo serial).

**M17 — Nota de Crédito de venta por INTERFAZ (con reingreso al stock), sobre factura PAGADA.**
Las facturas de hoy (FVE-6, FVE-7) están **dentro del plazo de anulación** (RND 10-0016-17: hasta
el día 9 del mes siguiente): la UI deshabilita «Copiar a → Nota de Crédito» y el backend responde
que la corrección es **anular**, no acreditar. Sin tocar ajustes, M17 emite **por la interfaz**
una factura nueva con fecha **fuera del plazo** (día 15 de dos meses antes; período abierto), la
**cobra** por la interfaz y la **acredita total** por la interfaz:

- **Factura por UI:** `/sale-invoices/new?manual=1` con fecha histórica (2026-10-15), cliente
  `Cliente Recorrido`, línea `ART-INV` × 1; nace `OPEN` total 100 (neto 87 + IVA 13), stock
  **2 → 1**, CxC **200 → 300**, asiento `SALE_INVOICE` POSTED y cuadrado (CxC 100 / ingreso 87 /
  IVA 13 / COGS = inventario = costo de la venta).
- **Cobro por UI:** `/incoming-payments/new?invoiceId=...` → «Crear Pago» → «Sí, registrar» →
  pago `POSTED`, factura `CLOSED` (pagada 100, saldo 0), CxC de vuelta a **200**.
- **NC por UI:** factura en `?view=1` → «Copiar a → **Nota de Crédito**» →
  `/sales-credit-notes/new?invoiceId=...` (sin aviso de anulación, porque está fuera del plazo)
  → motivo obligatorio → «Crear Nota de Crédito» → «Sí, registrar» → éxito. El `POST
  /sales-credit-notes` se captura de la propia UI (sin `apiSendTenant` en el hito).
- **Verificación (solo lecturas):** NC `CLOSED` total 100 (neto 87 + IVA 13) ligada a la factura;
  stock **1 → 2** por restock y kardex = stock; la factura sigue `CLOSED` con `paidAmount` 100,
  `creditedAmount` 100 y `balanceDue` **−100** (saldo a favor del cliente, T266); **CxC 200 se
  mantiene** y `advanceAR` **0 → 100** con su `IncomingPayment` `isAdvance` + `paymentMethod
  CREDIT_NOTE` (anticipo) `POSTED`, sucursal heredada; asiento `SALES_CREDIT_NOTE` POSTED y
  cuadrado que **revierte ingreso 87 e IVA 13**, **reingresa inventario / revierte COGS** por el
  coste de la venta y **acredita Anticipo Clientes 100** (no CxC).
- **Evidencia T1222 (M17):** `RECORRIDO_M17_UI_FACTURA {"facturaId":328,"facturaCodigo":"FVE-8",
  "fechaFactura":"2026-10-15","facturaEstado":"CLOSED","total":100,"pagoId":89,"pagoEstado":
  "POSTED","costoFactura":35.31,"ingreso":87,"iva":13,"stockAntes":2,"stockTrasFactura":1,
  "cxcAntes":200,"cxcTrasFactura":300,"cxcTrasPago":200}`; `RECORRIDO_M17_UI {"facturaId":328,
  "facturaCodigo":"FVE-8","fechaFactura":"2026-10-15","ncId":61,"ncCodigo":"NCR-1","ncEstado":
  "CLOSED","ncTotal":100,"ncSubtotal":87,"ncIva":13,"ncRazon":"Devolución total por garantía
  (recorrido T1222)","facturaEstadoTrasNc":"CLOSED","facturaSaldo":-100,"facturaAcreditado":100,
  "anticipoId":90,"anticipoEstado":"POSTED","anticipoMetodo":"CREDIT_NOTE","anticipoTotal":100,
  "anticipoSaldo":100,"cxcAntes":200,"cxcTrasNc":200,"advanceAR":100,"netBalance":100,
  "stockAntes":2,"stockTrasFactura":1,"stockTrasNc":2,"ingreso":87,"iva":13,"costoFactura":35.31,
  "asientoNcId":3424}`. El asiento de la factura debita también **IT 3 % = 3** (cuenta
  `6.1.4.01.001`) y la NC **no lo revierte** (regla BO del builder): quedan IT gasto 3 e IT por
  pagar 3; ingreso 87, IVA 13 y COGS/inventario 35.31 sí se revierten exactos.

**M18 — Cierre de gestión y reapertura por INTERFAZ (gestión aislada 2032).** El from-zero tiene
la gestión real **2026** (con los movimientos de M8–M17); para no alterar su cierre se crea por
API como **setup** una gestión aislada en un año libre (2032) con sus 12 períodos y se cierran
por API los 11 primeros. Por la interfaz: se **genera el asiento de cierre** (confirmación →
`YEAR_CLOSING` POSTED, la app navega al asiento), se **cierra el último período** (botón candado
de la tabla → confirmar → fila «Cerrado»; queda `isClosed`/`LOCKED`), se **cierra la gestión**
(modal → selector del asiento de cierre → confirmar → «Cerrar gestión»; `isClosed=true`,
`closingEntryId` = asiento) y se **reabre** con motivo + fecha (la reversa se fecha **hoy** y cae
en el período abierto 2026-12 de la gestión real): gestión `Abierta`, asiento de cierre
`CANCELLED`, reversa `POSTED` tipo `REVERSAL` apuntando al cierre y en el período de hoy.
- **Verificación (solo lecturas):** `isClosed`, `closingEntryId`, asiento `YEAR_CLOSING` POSTED →
  CANCELLED, reversa POSTED REVERSAL (cuadrada, fecha y período de hoy), período del cierre
  `LOCKED`, `validate-date?date=hoy` abierto.
- **Evidencia T1222 (M18):** `RECORRIDO_M18_UI_CIERRE {"fyId":135,"fyCodigo":
  "CIERRE-2032-7C1V","anioCierre":2032,"periodos":12,"ultimoPeriodoId":354,
  "ultimoPeriodoNombre":"Diciembre 2032","asientoCierreId":3425,"asientoCierreCodigo":
  "CIERRE-CIERRE-2032-7C1V","asientoCierreEstado":"POSTED","fyCerrada":true,
  "closingEntryId":3425}`; `RECORRIDO_M18_UI {"fyId":135,"fyCodigo":"CIERRE-2032-7C1V",
  "anioCierre":2032,"periodos":12,"ultimoPeriodoId":354,"ultimoPeriodoNombre":"Diciembre 2032",
  "asientoCierreId":3425,"asientoCierreCodigo":"CIERRE-CIERRE-2032-7C1V",
  "asientoCierreEstadoTrasReabrir":"CANCELLED","reversaId":3426,"reversaEstado":"POSTED",
  "reversaTipo":"REVERSAL","reversaFecha":"2026-12-22","periodoReversaId":342,
  "fyCerradaEstado":true,"fyCerradaClosingEntryId":3425,"fyReabiertaEstado":false,
  "periodosCerradosTrasReabrir":12}`.
- **Hallazgos T1222:** ningún defecto de producto nuevo. (a) La NC **no revierte el IT** (3 % = 3)
  de la venta: la factura lo debita en `6.1.4.01.001` y la NC no genera línea de IT (regla BO del
  builder); quedan IT gasto 3 e IT por pagar 3 — el resto (ingreso 87, IVA 13,
  COGS/inventario 35.31) se revierte exacto. (b) El guard de 500 transitorio de M0 no se activó
  en run2 (sin `RECORRIDO_SETUP_STATUS_500_TRANSITORIO`; 2 `timeout exceeded` transitorios en el
  log del webServer sin impacto). (c) run1: fallo de aserción del arnés (el débito del IT tomado
  como COGS), corregido en el spec; M18 no corrió por el modo serial.

**Límites declarados tras T1222.** M17 cubre la **NC total con restock sobre factura pagada**
(un `ART-INV` × 1); no cubre NC parcial, NC sin restock (financiera), devolución desde entrega,
ni anulación de factura (la regla del plazo queda ejercitada: dentro del plazo la vía es anular).
M18 cubre el cierre/reapertura de una **gestión aislada sin actividad** (asiento de cierre de
comprobación, sin resultado) con el asiento de cierre y los 11 primeros períodos preparados por
API; no cierra la gestión real 2026 ni recorre el cierre de una gestión con resultado (eso lo
cubren las suites de backend). M7b–M13 siguen por API; M14–M18 son los tramos por interfaz (M18
con scaffolding de setup).

## ✅ Actualización T1223 (2026-12-22) — M19: NC parcial por interfaz (factura de 2 unidades a crédito → NC de 1 con restock parcial)

> La spec tenía **20 tests** al cierre de T1223 (hoy **22** con M20 y M21, ver T1224/T1226). La corrida completa con `--project=chromium --no-deps
> --workers=1` pasó **20/20 en 11,3 min** (14:36:05→14:47:26, exit 0; base restaurada y
> verificada: huella `34c56decd51f`, 230 tablas). Sin runs fallidos previos; tenant
> `humano-943686` (tenantId 370, branchId 390, almacén 403).

**M19 — NC PARCIAL por INTERFAZ (restock parcial e importes proporcionales).** Sobre el mismo
tenant from-zero, sin `apiSendTenant` para operar (la API sólo lee catálogos/ids antes y verifica
después):

- **Factura por UI:** `/sale-invoices/new?manual=1` con fecha **2026-10-15** (fuera del plazo de
  anulación, como M17), `Cliente Recorrido` y **2 × ART-INV** (total **200** = neto 174 + IVA 26) →
  `OPEN` (a crédito, sin cobrar), stock **2 → 0**, CxC **200 → 400**, asiento `SALE_INVOICE`
  POSTED y cuadrado (CxC 200 / ingreso 174 / IVA 26 / COGS = inventario = 70.62 = 2 × 35.31; el
  IT 3 % = 6 se debita aparte).
- **NC parcial por UI:** factura `?view=1` → «Copiar a → Nota de Crédito» → motivo → etapa
  **Detalle** → la celda **Cant.** de la línea es un input editable (la tabla de líneas de la NC
  lo permite con `canEdit`): se cambia **2 → 1** → el total en pantalla baja **200 → 100** →
  «Crear Nota de Crédito» → «Sí, registrar». Se captura el `POST /sales-credit-notes` de la UI y
  se verifica en su cuerpo que viajó `quantity: 1`.
- **Verificación (solo lecturas):** NC **CLOSED** total **100** (87 + 13) ligada a la factura, con
  **cantidad 1**; stock **0 → 1** (restock parcial) y kardex = stock; factura **OPEN** con
  `balanceDue` **100**, `creditedAmount` 100, `paidAmount` 0; CxC **400 → 300**; `advanceAR`
  **sin cambio** (100, no se genera anticipo: `incomingPaymentId` null); `netBalance` 300 − 100 =
  200; asiento `SALES_CREDIT_NOTE` POSTED y cuadrado: **revierte ingreso 87, IVA 13 y COGS
  35.31** (1 unidad; reingresa inventario 35.31) y **acredita CxC 100** (sin pata de anticipo); el
  IT 6 de la factura no se revierte.
- **Evidencia T1223:** `RECORRIDO_M19_UI_FACTURA {"facturaId":329,"facturaCodigo":"FVE-9",
  "fechaFactura":"2026-10-15","facturaEstado":"OPEN","total":200,"subtotal":174,"iva":26,
  "cantidad":2,"costoFactura":70.62,"costoUnitario":35.31,"stockAntes":2,"stockTrasFactura":0,
  "cxcAntes":200,"cxcTrasFactura":400,"advanceAntes":100,"advanceTrasFactura":100}`;
  `RECORRIDO_M19_UI_PARCIAL {"cantidadPrecargada":2,"cantidadEditada":1,
  "totalPantallaTrasEditar":"Total 100,00 Bs."}`; `RECORRIDO_M19_UI {"facturaId":329,
  "facturaCodigo":"FVE-9","fechaFactura":"2026-10-15","facturaTotal":200,"facturaCantidad":2,
  "ncId":62,"ncCodigo":"NCR-2","ncEstado":"CLOSED","ncTotal":100,"ncSubtotal":87,"ncIva":13,
  "ncCantidad":1,"ncCantidadEnviada":1,"ncRazon":"Devolución parcial de 1 unidad por garantía
  (recorrido T1223)","ncIncomingPaymentId":0,"facturaEstadoTrasNc":"OPEN","facturaSaldo":100,
  "facturaAcreditado":100,"facturaPagado":0,"cxcAntes":200,"cxcTrasFactura":400,"cxcTrasNc":300,
  "advanceAntes":100,"advanceTrasFactura":100,"advanceTrasNc":100,"netBalance":200,"stockAntes":2,
  "stockTrasFactura":0,"stockTrasNc":1,"ingresoNc":87,"ivaNc":13,"costoNc":35.31,
  "costoFactura":70.62,"costoUnitario":35.31,"asientoNcId":3430,"facturasAntes":8,
  "facturasDespues":9,"ncsAntes":1,"ncsDespues":2}`. Asiento NC **3430** POSTED y cuadrado
  (revierte ingreso 87, IVA 13, COGS/inventario 35.31; acredita CxC 100; sin pata de anticipo).
- **Hallazgos T1223:** ningún defecto de producto nuevo. (a) La NC parcial **no revierte el IT
  3 %** de la venta (6 = 3 % de 200): el asiento de la factura lo debita en `6.1.4.01.001` y la
  NC no genera línea de IT (misma regla BO de T1222); quedan IT gasto 6 e IT por pagar 6. (b) La
  celda `Cant.` del **Detalle** de la NC es un `input[type=number]` editable (el `@case
  ('quantity')` read-only del template pertenece a las tablas de Descuentos/Costos, no al
  Detalle): la NC parcial con restock parcial se hace por UI sin tocar la base. (c) El guard de
  500 de M0 no se activó (sin `RECORRIDO_SETUP_STATUS_500_TRANSITORIO`; 10 `timeout exceeded`
  transitorios en el log del webServer sin impacto).

**Límites declarados tras T1223.** M19 cubre **una NC parcial (1 de 2 unidades) con restock** sobre
una factura a crédito; no cubre NC sin restock (financiera), devoluciones desde entrega, NC
parciales sucesivas ni anulación. M17/M18 siguen igual (M17: NC total sobre factura pagada; M18:
cierre de gestión aislada).

## ✅ Actualización T1224 (2026-12-22) — M20: anulación de factura de venta por interfaz (dentro del plazo); M21 no incluido (se retoma en T1226)

> La spec tenía **21 tests** al cierre de T1224 (hoy **22** con M21, ver T1226). La corrida completa con `--project=chromium --no-deps
> --workers=1` pasó **21/21 en 11,8 min** (16:03:28→16:15:17, exit 0; base restaurada y
> verificada: huella `adbdec4b62ef`, 230 tablas). Hubo un run1 fallido **por orden de
> declaración de M20** (quedó entre M17 y M18: 18 PASS; M20 falló en su 1.ª aserción de stock
> —expected 1, received 2— y M18/M19 no corrieron; se movió M20 al final del archivo y el run2
> pasó 21/21). Tenant `humano-187870` (tenantId 373, branchId 396).

**M20 — ANULACIÓN DE FACTURA DE VENTA por INTERFAZ (dentro del plazo de anulación).** Sobre el
mismo tenant from-zero, sin `apiSendTenant` para operar (la API sólo lee catálogos/ids antes y
verifica después):

- **Setup por UI — serie «Anulación de venta».** El from-zero sólo tiene las 14 series de los
  tipos que usa M6; la de `SALE_CANCELLATION` **no está** y el backend rechaza la anulación
  («Defina primero una serie de numeración para SALE_CANCELLATION…»). M20 la crea por la pantalla
  **Series de numeración** (tipo «Anulación de venta», `CAN-2026`, prefijo `CAN`, gestión 2026,
  por defecto) de forma idempotente: se consulta por API si ya existía
  (`RECORRIDO_M20_SERIE`).
- **Factura de HOY por UI:** `/sale-invoices/new?manual=1` con fecha de hoy, `Cliente Recorrido`
  y `ART-INV` × 1 → **OPEN** total **100** (87 + 13), stock **1 → 0**, CxC **300 → 400**, asiento
  POSTED con CxC 100 / ingreso 87 / IVA 13 / COGS = inventario 35.31 + **IT 3 % = 3** (gasto) y su
  pasivo 3.
- **Anular por UI:** `/sale-invoices` → filtro por código → menú de la fila → sólo «Anular
  factura» (sin «Nota de crédito…») → diálogo que avisa del plazo y que «no se puede deshacer» →
  motivo → fecha de contabilización propuesta = hoy → «Sí, anular» (`POST
  /sale-invoices/:id/cancel` 201; la UI envía el motivo y `postingDate=hoy`) → toast «Factura …
  anulada» → la fila pasa a **Cancelada**; la ficha muestra «Anulada por CAN-…».
- **Verificación (solo lecturas):** factura **CANCELLED** con `balanceDue`/`paidAmount`/
  `creditedAmount` 0, `cancellationReason` y `cancelledAt`; stock **0 → 1** y kardex = stock; CxC
  **400 → 300**, `advanceAR` **100 sin cambio** (`netBalance` 200); asiento original
  **CANCELLED** y su **reversa POSTED** `SALE_CANCELLATION` (fecha hoy, **espejo exacto** cuenta a
  cuenta: incluye el **IT 3 %**, que la anulación SÍ revierte); documento de cancelación `CAN-…`
  con su `journalEntry` espejo (totales D = C = 138.31), motivo y fecha; **sin NC ni
  anticipo/pago nuevos**.
- **Evidencia T1224 (M20):** `RECORRIDO_M20_SERIE {"existiaAntes":false,"codigo":"CAN-2026",
  "activas":1}`; `RECORRIDO_M20_UI_FACTURA {"facturaId":330,"facturaCodigo":"FVE-10",
  "fecha":"2026-12-22","facturaEstado":"OPEN","total":100,"subtotal":87,"iva":13,
  "costoFactura":35.31,"it":3,"stockAntes":1,"stockTrasFactura":0,"cxcAntes":300,
  "cxcTrasFactura":400,"advanceAntes":100,"advanceTrasFactura":100,"asientoFacturaId":3434}`;
  `RECORRIDO_M20_UI {"facturaId":330,"facturaCodigo":"FVE-10","facturaEstadoTrasAnular":
  "CANCELLED","motivo":"Error de emisión: factura duplicada (recorrido T1224)","total":100,
  "stockAntes":1,"stockTrasFactura":0,"stockTrasAnulacion":1,"cxcAntes":300,
  "cxcTrasFactura":400,"cxcTrasAnulacion":300,"advanceAntes":100,"advanceTrasAnulacion":100,
  "netBalance":200,"asientoFacturaId":3434,"asientoFacturaEstado":"CANCELLED","reversaId":3435,
  "reversaEstado":"POSTED","reversaTipo":"SALE_CANCELLATION","reversaFecha":"2026-12-22",
  "lineasFactura":7,"lineasReversa":7,"cancelacionId":68,"cancelacionCodigo":"CAN-1",
  "cancelacionFecha":"2026-12-22","itFactura":3,"itCodigos":["6.1.4.01.001","2.1.2.01.003"],
  "itLineasEnCancelacion":2,"ncsAntes":2,"ncsDespues":2,"pagosAntes":6,"pagosDespues":6,
  "facturasAntes":9,"facturasDespues":10,"costoUnitario":35.31,"ingreso":87,"iva":13}`.
- **Hallazgos T1224:** ningún defecto de producto nuevo. (a) El from-zero **no tenía serie
  `SALE_CANCELLATION`** (M6 creó sólo las 14 de los tipos usados): sin ella el backend rechaza la
  anulación con «Defina primero una serie de numeración para SALE_CANCELLATION…»; M20 la crea por
  UI («Anulación de venta», `CAN-2026`, prefijo `CAN`, gestión 2026, por defecto). (b) La
  **anulación SÍ revierte el IT 3 %** (`6.1.4.01.001` / `2.1.2.01.003`, 2 líneas espejadas), a
  diferencia de la NC (T1222/T1223) que no lo revierte; asiento espejo exacto 7↔7 líneas,
  D = C = 138.31, original `CANCELLED` + reversa `POSTED`. (c) La anulación por UI sólo se ofrece
  con la factura **OPEN y sin dinero aplicado**; con cobro, la UI manda a anular primero el cobro.
  (d) El run1 falló por **orden de declaración** (M20 insertado tras M17 en vez de tras M19 →
  stock 2 en vez de 1): error de ubicación del spec, corregido moviendo el bloque al final; no
  es producto. Sin `timeout exceeded` transitorios en run2.

**M21 — importación/landed-cost por UI: NO incluido en T1224 (límite declarado y propuesta).** El
from-zero no tiene los maestros que el recorrido exige y la cadena es pesada: proyecto con código
de importación, FCP de gasto confirmada con cuenta de flete, OC con proyecto, FRC desde la OC,
recepción multi desde la FRC y PDE por UI (`purchase-import-frc-ui` / `purchase-import-fase2-ui`
se apoyan en el seed y crean buena parte del scaffold por API), además de configurar por UI los
tipos de costo de importación con cuentas de provisión/variación y plantilla (T1216/T1217).
Forzarlo dentro del spec from-zero (serial) habría exigido un setup de varios maestros y rutas
que hoy no están cubiertas y que no son acotadas para este incremento. **Propuesta:** un spec
Playwright propio sobre el tenant seed (reutilizando `purchase-import-frc-ui.spec.ts` /
`purchase-import-fase2-ui.spec.ts`), o una fase M21 con setup por API de proyecto/OC/FRC/recepción
y la configuración de tipos de costo por UI, declarando límites; no se fuerza ahora.
**Retomado y cubierto en T1226** (ver la nota siguiente): con la plantilla T1225 ya en el repo
(`purchase-import-estimate-ui.spec.ts`: variación desde FCP directa) y el fix FE de «Aplicar
estimado» directo, M21 se recorre por interfaz sobre el from-zero con setup acotado por API
(proyecto, tipo de gasto con provisión/variación, FCP directa de mercadería y FCP de gasto real).

**Límites declarados tras T1224.** M20 cubre la anulación de una factura de venta **a crédito
(OPEN, sin cobrar)** de hoy, con la serie de anulación creada por UI; no cubre anular una factura
cobrada o parcialmente cobrada (la UI manda a anular primero el cobro) ni la compra. **M21
(importación/landed-cost por UI) no se incluye en T1224** (se retoma y cubre en T1226). M17–M19
siguen igual.

## ✅ Actualización T1226 (2026-12-22) — M21: importación / landed-cost por interfaz en el from-zero (estimado 200 → gasto real 260 → variación 26,20; F4 y provisiones)

> La spec vigente tiene **22 tests**. La corrida completa con `--project=chromium --no-deps
> --workers=1` pasó **22/22 en 12,7 min** (19:08:13→19:20:57, exit 0; base restaurada y
> verificada: huella `667e15ae5df7`, 230 tablas). Hubo dos runs fallidos previos de M21, ambos
> por **aserciones del arnés** (producto OK): run1 (21 PASS) falló en la precondición de stock
> —ALM-02 conserva **1 u.** del traspaso de M9, no 0—; run2 (21 PASS) en `project-expenses`:
> publica `amount` = **neto 226,20** (no el bruto 260 de la FCP). Corregidos: promedio ponderado
> derivado del kardex real y `realAmount == 226,20`. Tenant `humano-312183` (tenantId 380,
> branchId 410).

**M21 — IMPORTACIÓN / LANDED-COST por INTERFAZ (variación desde FCP directa, plantilla T1225).**
`erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` (test 22, al final tras M20), sobre el mismo
tenant from-zero. Plantilla directa: `erp-frontend/e2e/purchase-import-estimate-ui.spec.ts` (T1225)
+ el fix FE `23e881d1` («Aplicar estimado» directo sobre PDE nuevo).

- **Maestros reales (solo lectura):** chart M4 con `6.1.2.01.011` «Fletes y Transporte (Com.)»
  (`EXPENSE`), `2.1.4.01.001` «Servicios Básicos por Pagar» (`LIABILITY`, provisión),
  `6.1.2.01.013` «Material de Oficina (Com.)» (`EXPENSE`, variación) y `1.1.3.01.001` «Inventario
  General» (`ASSET`); `Proveedor Recorrido`/`Cliente Recorrido`, `ART-INV` (nivel `ITEM` → su
  cuenta de inventario en la matriz de ALM-02 es 1.1.3.01.001), almacén principal y **ALM-02**
  (transitorio, creado en M9).
- **Setup por UI — serie «Precio de entrega» (`LANDED_COST`).** El from-zero tiene las 14 series
  de M6 (más `CAN-2026` de M20); **no tiene la de `LANDED_COST`** y `nextDocumentCode(LANDED_COST)`
  no tiene fallback → sin ella el PDE falla con «Defina primero una serie de numeración para
  LANDED_COST…». M21 la crea por la pantalla **Series de numeración** (tipo «Precio de entrega»,
  `PDE-2026`, prefijo `PDE`, gestión 2026, por defecto; idempotente: consulta API previa →
  `RECORRIDO_M21_SERIE`); los PDE salen `PDE-1`, `PDE-2`.
- **Setup por API (documentado):** proyecto propio `IMP-T1226-*` (`POST /projects`); tipo de gasto
  propio `T1226-F-*` (`POST /landed-cost-types`) con `accountId` = gasto, `accrualAccountId` =
  provisión, `varianceAccountId` = variación y `defaultAllocationMethod: ROW_TOTAL`; **FCP directa
  de mercadería** (`POST /purchase-invoices/manual` + `/confirm`, `isReserve 'N'`, sin recepción,
  10 × ART-INV a 100 en **ALM-02**, `projectId`+`projectCode`) y **FCP de gasto real 260** (línea
  de servicio `acctCode` = 6.1.2.01.011, `projectCode`; neto 226,20 = 260 con IVA 13 % incluido).
  La API sólo hace ese setup y lee/verifica; **la operación del costeo es toda por interfaz**.
- **Estado previo (tras M20):** stock ART-INV **1** en principal y **1** en ALM-02 (la unidad que
  pasó el traspaso de M9; no se consumió), CxC **300**, `advanceAR` **100**, CxP **0**, kardex de
  ALM-02 = 1 con promedio 35,31.
- **Por UI — estimado:** FCP directa → «Copiar a → Precio de Entrega» → «Detalle» sin gastos
  («Sin gastos pendientes del proyecto») → «+ Agregar gasto» manual 200 con el tipo propio (la
  cuenta pasa a la de gasto; el asiento del estimado usa la de **provisión**) → **«Aplicar
  estimado» directo** sobre el PDE nuevo (sin guardar antes; fix T1225) → `APPLIED`,
  `isEstimate=true`, `varianceMode=true`, `varianceTotal=0`, `capitalizedTotal=200`, `cogsTotal=0`;
  asiento POSTED **Dr Inventario 200 / Cr Provisión 200** (sin gasto ni variación); provisiones
  pendiente 200; **F4 excluye** (`pdeCount=0`); UI «Estimado devengado», badge «Estimado», URL
  `/landed-costs/:id` sin recargar, y exactamente 2 POST (`/landed-costs` y `/apply-estimate`).
  La compra de 10 u. lleva el stock de ALM-02 **1 → 11** y el costo promedio ponderado a
  **82,300909** ((35,31 × 1 + 87 × 10) / 11; valorización 905,31); el estimado revalúa a
  **≈ 100,482727** ((82,300909 × 11 + 200) / 11; valorización **1.105,31**) sin mover cantidades.
- **Por UI — PDE final en variación:** segunda copia de la misma FCP → la auto-carga trae **1
  gasto** real (la FCP de gasto) → tipo propio → «Guardar borrador» → `DRAFT` → «Aplicar costeo»
  (confirmación «Sí, aplicar»): el estimado pasa a **`SETTLED`** (conserva su asiento) y el final
  queda `APPLIED`, `isEstimate=false`, `varianceMode=true`, `estimateId`, **`varianceTotal`
  26,20** (realBase 226,20 − 200), `capitalizedTotal=200`, `cogsTotal=0`, identidad 200 + 0 +
  26,20 = 226,20; asiento **ÚNICO POSTED Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20**
  (sin Inventario); provisiones **settled** (sin pendientes; estimado 200 vs real 226,20;
  variación 26,20); **F4** por UI y API: tarjeta «Variación P&L» `Bs +26,20`, 1 PDE (`pdeCount`
  1) con variación `+26,20`, `capitalizedTotal=200`, `cogsTotal=0`; **clearing** por UI: fila
  `clearing-report-settled-row-<finalId>` con final, estimado y `+26,20`, modo «Variación», sin
  provisiones pendientes. La variación no revalúa: ALM-02 sigue **11** u., promedio ≈ 100,482727,
  valorización 1.105,31. **Saldos:** CxC 300 y `advanceAR` 100 intactos; CxP **0 → 1.000 → 1.260**
  (las dos FCP quedan OPEN sin pagar).
- **Evidencia T1226 (M21):** `RECORRIDO_M21_SERIE {"existiaAntes":false,"codigo":"PDE-2026",
  "activas":1}`; `RECORRIDO_M21_MAESTROS {"tenantSlug":"humano-312183","branchId":410,
  "proveedorId":660,"clienteId":659,"itemId":6330,"almacenPrincipalId":423,
  "almacenTransitoId":424,"cuentas":{"gasto":"6.1.2.01.011:128168",
  "provision":"2.1.4.01.001:128088","variacion":"6.1.2.01.013:128170",
  "inventario":"1.1.3.01.001:128027"},"projectId":129,"projectCode":"IMP-T1226-ZBTMXC",
  "typeId":304,"typeCode":"T1226-F-ZBTMXC","goodsInvoiceId":833,"goodsInvoiceCode":"FCP-3",
  "goodsTotal":1000,"goodsItemId":870,"costoUnitarioCompra":87,"stockPrincipalAntes":1,
  "stockTransitoAntes":1,"stockTransitoTrasCompra":11,"cxcAntes":300,"advanceAntes":100,
  "cxpAntes":0,"cxpTrasCompra":1000}`; `RECORRIDO_M21_UI_ESTIMADO {"estimateId":578,
  "estimateCode":"PDE-1","estimateTransactionId":3444,"estado":"APPLIED","isEstimate":true,
  "varianceMode":true,"expenseTotalBase":200,"capitalizedTotal":200,"cogsTotal":0,
  "asientoId":3444,"debeInventario":200,"haberProvision":200,"lineas":2,
  "stockTransitoAntes":1,"stockTransito":11,"costoUnitarioCompra":87,
  "avgCostTransitoAntes":18.933333,"avgCostTrasCompra":80.812121,
  "valuedBalanceTrasCompra":888.93,"avgCostTrasEstimado":98.993939,"valuedBalance":1088.93,
  "provisionesPendientes":1,"provisionPendienteBase":200,"f4PdeCount":0}`;
  `RECORRIDO_M21_UI_FINAL {"finalId":579,"finalCode":"PDE-2","estado":"APPLIED",
  "isEstimate":false,"varianceMode":true,"estimateId":578,"varianceTotal":26.2,
  "expenseTotalBase":226.2,"capitalizedTotal":200,"cogsTotal":0,"asientoId":3446,
  "debeProvision":200,"debeVariacion":26.2,"haberGasto":226.2,"lineasFinal":3,
  "estimadoEstado":"SETTLED","avgCost":98.993939,"valuedBalance":1088.93,
  "provisionesPendientes":0,"settledEstimates":1,"settledVarianceBase":26.2,"f4PdeCount":1,
  "f4VarianceTotal":26.2,"cxc":300,"advanceAR":100,"cxp":1260}`; `RECORRIDO_M21_UI
  {"projectId":129,"projectCode":"IMP-T1226-ZBTMXC","typeId":304,"typeCode":"T1226-F-ZBTMXC",
  "expenseAccountId":128168,"accrualAccountId":128088,"varianceAccountId":128170,
  "inventoryAccountId":128027,"goodsInvoiceId":833,"goodsInvoiceCode":"FCP-3",
  "goodsTotal":1000,"expenseInvoiceId":834,"expenseInvoiceCode":"FCP-4","expenseTotal":260,
  "expenseItemLineId":871,"realAmount":226.2,"realBase":226.2,"varianceEsperada":26.2,
  "estimateId":578,"estimateCode":"PDE-1","estimateTransactionId":3444,"finalId":579,
  "finalCode":"PDE-2","stockPrincipalAntes":1,"stockTransitoAntes":1,
  "stockTransitoTrasCompra":11,"stockTransitoTrasEstimado":11,"stockTransitoTrasFinal":11,
  "costoUnitarioCompra":87,"costoPromedioTrasEstimado":98.99393936363636,"cxcAntes":300,
  "advanceAntes":100,"cxpAntes":0,"cxpTrasCompra":1000,"cxpTrasGasto":1260,"cxpFinal":1260,
  "provisionesAntes":0,"provisionesPendientesEstimado":1,"provisionesPendientesFinal":0,
  "settledFinal":1}`.
- **Hallazgos T1226:** ningún defecto de producto nuevo (el fix FE de T1225 «Aplicar estimado»
  directo ya estaba en `23e881d1` y funcionó). (a) El from-zero **no tenía serie `LANDED_COST`**
  (M6 creó las 14 de los tipos usados; M20 agregó `CAN-2026`): sin ella `nextDocumentCode`
  falla con «Defina primero una serie de numeración para LANDED_COST…»; M21 la crea por UI
  («Precio de entrega», `PDE-2026`, prefijo `PDE`, gestión 2026, por defecto). (b)
  `GET /landed-costs/project-expenses` publica `amount` = **subtotal neto** de la línea
  (226,20), no el bruto 260 de la FCP (que es su `total`); la fila del gasto del PDE muestra
  `amount`/`amountBase` = 226,20 (TC 1). (c) El from-zero ya tenía **1 u. de ART-INV en ALM-02**
  (traspaso de M9) con `avgCost` **18,933333** (no 35,31): la compra de 10 u. a 87 lo lleva a
  **80,812121** (valorización 888,93) y el estimado 200 lo revalúa a **98,993939** (1.088,93);
  la variación no revalúa. (d) M21 usa setup API acotado (proyecto `IMP-T1226-ZBTMXC` 129, tipo
  `T1226-F-ZBTMXC` 304, FCP-3/833 y FCP-4/834); la serie, el costeo, F4 y clearing son UI. (e)
  Los runs 1 y 2 fallaron sólo por aserciones del arnés (stock inicial de ALM-02; `amount` neto
  vs bruto); nada de producto. 3 timeouts `pg-pool` transitorios en el webServer sin impacto;
  guard M0 no se activó.

**Límites declarados tras T1226.** M21 cubre la **cadena de costeo de importación en modo
variación desde una FCP directa**: gasto estimado manual → «Aplicar estimado» → gasto real → «Aplicar
costeo» → variación P&L → F4 y clearing, con el setup de proyecto/tipo/FCPs por API y la serie
`LANDED_COST` por UI. No cubre: captura de costos en la **recepción (FRC)** ni en el **Pedido de
Compra**; edición del tipo/cuentas por UI (se configura por API); modo **estándar** (sin
`varianceAccountId`); políticas mixtas o rechazos 400 (los cubre el E2E backend); ni la anulación
del PDE. M17–M20 siguen igual. **M21 ya no es un límite abierto**: queda cubierto por la spec
from-zero (22 tests).

## Criterio de terminado

- [ ] Todos los hitos de abajo en verde, con su captura.
- [ ] Cero errores de consola (tolerando solo el 403 declarado de `/alerts/evaluate`).
- [ ] Cero escrituras manuales a la base (solo la interfaz; la API solo para verificar). **T1226:
      la interfaz cubre M0–M7 (configuración), M14 (Factura de Venta + cobro), M15 (compra
      directa: Factura de Compra manual → confirmar → pago), M16 (POS: abrir caja → vender →
      cerrar caja), M17 (NC de venta con restock sobre factura pagada), M18 (cierre y reapertura
      de gestión; setup de gestión aislada y 11 períodos por API), M19 (NC parcial con restock
      parcial sobre factura a crédito), M20 (anulación de factura de venta dentro del plazo) y
      M21 (importación/landed-cost: FCP directa → Precio de Entrega estimado 200 → gasto real 260
      → variación 26,20; serie `LANDED_COST` creada por UI); M7b–M13 siguen escribiendo por API
      (18 `apiSendTenant`) y M21 usa setup API acotado (proyecto, tipo de gasto con
      provisión/variación y FCPs) — ver las notas T1218–T1226 de arriba.**
- [ ] Facturas de venta y compra **confirmadas y contabilizadas**, stock y kardex cuadrados,
      traspaso entre almacenes, venta con **lote** y con **serie** trazada, venta **por
      vendedor** con su comisión, y el estado de cuenta del socio cuadrado.

## Hitos

| # | Hito | Dónde (interfaz) | Verificación (API/BD) | Estado |
|---|------|------------------|-----------------------|--------|
| M0 | Alta del tenant vacío + entrar por login | Panel superadmin (`POST /tenants`, `seedData:false`) | 0 maestros; Centro con 17 pendientes | ✅ |
| M1 | «Generar maestros base» | Centro → botón | pendientes 17 → 9; monedas/impuestos/UoM/sucursal/almacén/condiciones/listas/grupos en OK | ✅ |
| M2 | Perfil fiscal de la empresa | Centro → Completar perfil | guardado; ítem en OK | ✅ |
| M3 | Tasa de cambio del día | Centro → Tipos de cambio → + Nueva Tasa | USD→BOB 6,96 guardada; ítem en OK | ✅ |
| M4 | Plan de cuentas + mapeos | Centro → Ir a Contabilidad → Generar Plan de Cuentas | plan generado; ítem en OK | ✅ |
| M5 | Gestión (año fiscal) + períodos | Centro → Crear gestión → Generar Períodos | gestión y 12 períodos; ambos ítems en OK | ✅ |
| M6 | Series de numeración (solo los tipos que el negocio usa) | Centro → Documentos que usaré (14) → Definir series | 14 series creadas; ítem en OK; pendientes 5 → **4** (solo los flujos) | ✅ |
| M7 | Socios y artículos (matriz, lote, serie, servicio) | Centro → Partners / Artículos (pestaña «Stock y logística» para el seguimiento) | Cliente+Proveedor y 4 artículos (`ART-INV`, `ART-LOTE`, `ART-SERIE`, `SERVICIO` con sus flags); **tracking real verificado por API (T1219): `ART-LOTE=LOT`, `ART-SERIE=SERIAL`, resto `NONE`**; ítems del Centro en OK | ✅ |
| M7b | **La parametrización de cuentas se respeta**: nivel del artículo (ITEM / ITEM_GROUP / WAREHOUSE), matriz artículo-almacén, cuentas del grupo y del almacén | Ficha de cada maestro + pestaña «Almacenes y cuentas» | Tres cuentas de inventario distintas (matriz 59296, grupo 59299, almacén 59297) y una **entrada de stock por artículo** con su traza (lote inicial `LOTE-INIT` para ART-LOTE; serie inicial `SER-INIT` para ART-SERIE; T1219): el debe del asiento salió EXACTAMENTE de la cuenta del nivel declarado | ✅ |
| M8 | Compra completa: recepción → factura (**confirmar**) → pago | Compras | Stock +2 y asiento cuadrado de la recepción; FPI `OPEN` (total 100) y asiento cuadrado; CxP del proveedor 100 → **0 tras el pago** (asiento del pago cuadrado) | ✅ |
| M9 | Inventario: salida, ajuste, **traspaso**, kardex | Inventario | Salida −1 (asiento cuadrado), ajuste +2 (borrador+confirmación, cuadrado), traspaso 1 entre ALM-01 y ALM-02 (cuadrado); stock final 5 en ALM-01 y 1 en ALM-02; **kardex `currentBalance` = stock** (6 movimientos) | ✅ |
| M10 | Venta completa: factura + cobro | Ventas | Factura 200, stock **5 → 3** (asiento cuadrado), CxC **0 → 200** y tras el cobro **→ 0** (asiento del cobro cuadrado); kardex `currentBalance` = stock | ✅ |
| M11 | Venta con **lote** y con **serie** trazada | Ventas + Seguimiento | Lote B (además del lote inicial de M7b, 1): recibido 2, vendido 1 → lote con **1** y asiento cuadrado; serie B (además de `SER-INIT` `AVAILABLE`): recibida 1, vendida 1 → **SOLD** y asiento cuadrado; kardex leído **por lote** y **por serie** (2 movimientos cada uno) | ✅ |
| M12 | Venta **por vendedor** (comisión) | Ventas + Vendedores | Usuario vendedor + plan 5 %; factura atribuida (`salesPersonId`); reporte con comisión **5,00**; devengo del período con asiento **ASI-000017** cuadrado | ✅ |
| M13 | POS y cobros/pagos; estado de cuenta; kardex, balance y resultados | POS, Cobros, Reportes | POS con **serie** (el POS sí permite lote/serie: selector en el producto + «Asignar lotes/series» en el carrito): FVE-5 subtotal 87 + IVA 13 = **100**, serie **SOLD**, cierre de caja total 100 / esperado 100 / **diferencia 0**. Cierre global: balance de comprobación **14 cuentas, Σ debe = Σ haber = 1.240,73**; saldo del cliente en el reporte de cartera coincide con el maestro; stock = kardex en ambos almacenes | ✅ |
| M14 | **Venta directa por interfaz + cobro** | Ventas → `/sale-invoices/new?manual=1` · Cobros → `/incoming-payments/new?invoiceId=` | Factura manual `FVE-6` (total **100**, `ART-INV` × 1): asiento `SALE_INVOICE` **POSTED** y cuadrado, stock ART-INV **2 → 1**, CxC **200 → 300**; cobro por UI **POSTED con `branchId` = sucursal** y asiento cuadrado; factura **CLOSED** (saldo 0, pagado 100); CxC **→ 200**; kardex = stock. Sin `apiSendTenant` en el hito | ✅ |
| M15 | **Compra local directa por interfaz + pago** | Compras → `/purchase-invoices/new?manual=1` (confirmar en la ficha) · Pagos → `/outgoing-payments/new?invoiceId=` | FCP manual `FCP-2` (total **100**, `ART-INV` × 2 a costo 50) nace **DRAFT** (sin stock ni asiento) → confirmada por UI: **OPEN**, asiento `PURCHASE_INVOICE` **POSTED** y cuadrado con la CxP acreditada por 100, stock ART-INV **1 → 3**, CxP **0 → 100**; pago por UI **POSTED con `branchId` = sucursal** y asiento cuadrado; FCP **CLOSED** (saldo 0, pagado 100), CxP **→ 0**; kardex = stock. Sin `apiSendTenant` en el hito | ✅ |
| M16 | **POS por interfaz: abrir caja → vender → cerrar caja** | POS → `/pos` (terminal `Caja Recorrido`, «Abrir caja», cliente, `ART-INV`, Cobrar → Finalizar Venta → Completar Venta) · Cierre → `/pos-sessions` («Cerrar caja») | Terminal `Caja Recorrido` (id 17, de M13; ya asignada por T495, **sin PATCH**), sesión **16** `OPEN` → venta POS **FVE-7** (id 327) total **100** (`ART-INV` × 1 a 100, `Cliente Recorrido`), factura **CLOSED**, cobro **88 POSTED con `branchId` = sucursal 380**, asiento `SALE_INVOICE` **POSTED** y cuadrado, CxC del cliente sin cambio (contado), stock ART-INV **3 → 2**; cierre por UI (`/pos-sessions`, «Cerrar caja», efectivo contado 100) → sesión **CLOSED** con totalSales/esperado/contado **100**, diferencia **0**; kardex = stock; 0 sesiones `OPEN`. Sin `apiSendTenant` para operar | ✅ |
| M17 | **NC de venta por interfaz (devolución total con restock) sobre factura pagada** | Ventas → `/sale-invoices/new?manual=1` (fecha fuera del plazo) · Cobros → `/incoming-payments/new?invoiceId=` · Factura `?view=1` → «Copiar a → Nota de Crédito» | Factura por UI **FVE-8** (id 328) fecha **2026-10-15** (fuera del plazo de anulación), total **100** (neto 87 + IVA 13), stock ART-INV **2 → 1**, CxC **200 → 300**; cobro por UI pago **89 POSTED** (`branchId` = sucursal 386), factura **CLOSED**, CxC **→ 200**; NC por UI **NCR-1** (id 61) **CLOSED** total **100** (87 + 13) con motivo, ligada a la factura; stock **1 → 2** (restock) y kardex = stock; factura **CLOSED**, `paidAmount` 100, `creditedAmount` 100, `balanceDue` **−100**; CxC **200** intacta, `advanceAR` **100**, `netBalance` 100; anticipo **90** POSTED `isAdvance`/`CREDIT_NOTE` 100; asiento NC **3424** POSTED y cuadrado: revierte ingreso 87 e IVA 13, reingresa inventario / revierte COGS **35.31**, acredita Anticipo Clientes 100 (no CxC); el IT 3 % de la venta **no** se revierte (regla BO). Sin `apiSendTenant` en el hito | ✅ |
| M18 | **Cierre de gestión por interfaz: asiento de cierre + último período + cierre + reapertura** | Gestión aislada → `/fiscal-years/:id`: «Generar asiento de cierre», tabla de períodos («Cerrar período»), «Cerrar gestión», «Reabrir gestión» (motivo + fecha) | Gestión aislada **`CIERRE-2032-7C1V`** (id 135, 12 períodos; 11 cerrados por setup API); por UI: asiento de cierre **3425** `CIERRE-CIERRE-2032-7C1V` **YEAR_CLOSING POSTED** (fecha 2032-12-31, cuadrado); último período **«Diciembre 2032»** (id 354) cerrado por la tabla → `isClosed`/`LOCKED`; «Cerrar gestión» con el asiento → `isClosed=true`, `closingEntryId=3425`; «Reabrir gestión» con motivo + fecha **2026-12-22** → 201, `isClosed=false`, cierre **CANCELLED**, reversa **3426 POSTED REVERSAL** (mismo `sourceDocumentId` 3425, fecha 2026-12-22, período **342** abierto de hoy; `validate-date` abierto), 12 períodos siguen cerrados. Setup de gestión/períodos por API; cierre de período, asiento, cierre y reapertura por UI | ✅ |

| M19 | **NC parcial por interfaz (factura de 2 × ART-INV a crédito → NC de 1 con restock parcial)** | Ventas → `/sale-invoices/new?manual=1` (fecha fuera del plazo, cantidad 2) · Factura `?view=1` → «Copiar a → Nota de Crédito» → etapa Detalle: celda `Cant.` 2 → 1 | Factura por UI **FVE-9** (id 329) fecha **2026-10-15**, **2 × ART-INV**, total **200** (174 + 26), **OPEN** (a crédito, sin cobrar), stock ART-INV **2 → 0**, CxC **200 → 400**, asiento con CxC 200 / ingreso 174 / IVA 26 / COGS = inventario = 70.62 (2 × 35.31) + IT 6; NC por UI **NCR-2** (id 62) **CLOSED** total **100** (87 + 13), **cantidad 1** (celda `Cant.` del Detalle editada 2 → 1; total en pantalla 200 → 100; `quantity: 1` en el POST), ligada a la factura; stock **0 → 1** (restock parcial) y kardex = stock; factura **OPEN** con `balanceDue` **100**, `creditedAmount` 100, `paidAmount` 0; CxC **400 → 300**; `advanceAR` **sin cambio** (100; `incomingPaymentId` null → sin anticipo); `netBalance` 200; asiento NC **3430** POSTED y cuadrado: revierte ingreso 87, IVA 13 y COGS 35.31 (1 unidad; reingresa inventario 35.31) y acredita CxC 100; el IT 6 de la venta no se revierte. Sin `apiSendTenant` en el hito | ✅ |

| M20 | **Anulación de factura de venta por interfaz (dentro del plazo)** | Ventas → `/sale-invoices/new?manual=1` (hoy) · Lista `/sale-invoices` → menú de fila → «Anular factura» (motivo + fecha) · Ficha `?view=1` | Serie «Anulación de venta» creada por UI (`CAN-2026`, prefijo CAN, gestión 2026; **no existía**: `RECORRIDO_M20_SERIE existiaAntes:false`); factura de HOY por UI **FVE-10** (id 330) total **100** (87 + 13), **OPEN**, stock ART-INV **1 → 0**, CxC **300 → 400**, asiento POSTED (CxC 100 / ingreso 87 / IVA 13 / COGS = inventario 35.31 + **IT 3 % = 3** y su pasivo 3); menú de la fila: sólo «Anular factura» (sin NC) → diálogo (plazo, «no se puede deshacer», motivo, fecha = hoy) → «Sí, anular» → POST 201 → toast «anulada» → fila **Cancelada**; ficha «Anulada por CAN-1». API: factura **CANCELLED** con saldos 0, `cancellationReason` y `cancelledAt`; stock **0 → 1** y kardex = stock; CxC **400 → 300**; `advanceAR` **100 sin cambio** (`netBalance` 200); asiento original **3434 CANCELLED** + reversa **3435 POSTED `SALE_CANCELLATION`** (fecha 2026-12-22) **espejo exacto 7↔7 líneas** (incluye el IT: códigos 6.1.4.01.001 y 2.1.2.01.003 → 2 líneas espejadas; D = C = 138.31); documento **CAN-1** (id 68) con motivo y fecha; **sin NC (2 → 2) ni pagos/anticipos nuevos (6 → 6)**. Sin `apiSendTenant` en el hito | ✅ |

| M21 | **Importación / landed-cost por interfaz (estimado 200 → gasto real 260 → variación P&L 26,20)** | Compras → FCP directa `/purchase-invoices/:id` → «Copiar a → Precio de Entrega» → `/landed-costs/new?invoiceId=` («Detalle»: + Agregar gasto 200 → «Aplicar estimado»; 2.ª copia → auto-carga → tipo → «Guardar borrador» → «Aplicar costeo») · F4 `/reports/purchase-imports` · `/reports/landed-cost-clearing` · Serie «Precio de entrega» por UI en `/document-series` | Serie «Precio de entrega» creada por UI (`PDE-2026`, prefijo PDE, gestión 2026; **no existía**: `RECORRIDO_M21_SERIE existiaAntes:false`); setup API: proyecto **IMP-T1226-ZBTMXC** (129), tipo **T1226-F-ZBTMXC** (304; gasto 6.1.2.01.011:128168 / provisión 2.1.4.01.001:128088 / variación 6.1.2.01.013:128170), FCP directa **FCP-3** (833; 10 × ART-INV a 100 en ALM-02, proyecto, total 1.000, costo 87/u.) y FCP de gasto **FCP-4** (834; total 260 = 226,20 + IVA 33,80, cuenta 6.1.2.01.011). Por UI: «Copiar a → Precio de Entrega» → gasto manual 200 → **«Aplicar estimado» directo** → **PDE-1** (578) `APPLIED`/`isEstimate`/`varianceMode`, asiento **3444** Dr Inventario 200 / Cr Provisión 200 (2 líneas), provisiones pendiente 200, **F4 lo excluye** (`pdeCount` 0); stock ALM-02 **1 → 11** (kardex 11; el principal sigue 1), avgCost 18,933333 → **80,812121** → **98,993939** (valorización 888,93 → 1.088,93). Segunda copia → auto-carga **1 gasto real** (226,20) → tipo → «Guardar borrador» → **«Aplicar costeo»** → **PDE-2** (579) `APPLIED`, `isEstimate=false`, `varianceMode=true`, `estimateId` 578, **`varianceTotal` 26,20**, `expenseTotalBase` 226,20, `capitalizedTotal` 200, `cogsTotal` 0, asiento **3446** Dr Provisión 200 + Dr Variación 26,20 / Cr Gasto 226,20 (3 líneas, sin Inventario); PDE-1 **SETTLED**; provisiones settled (1; variación 26,20; pendientes 0); **F4** UI+API: tarjeta `Bs +26,20`, `pdeCount` 1, PDE-2 `+26,20`; **clearing** UI: fila settled PDE-2 con PDE-1 y `+26,20`, modo variación, sin pendientes; CxC 300 y `advanceAR` 100 intactos, CxP **0 → 1.000 → 1.260**; stock/kardex/costo sin cambios por el costeo (11; 98,993939; 1.088,93). 3 timeouts `pg-pool` transitorios sin impacto | ✅ |

## Cierre del recorrido (M0–M21)

El tenant creado **desde cero por el Centro de Configuración** quedó operativo y consistente:
contabilidad (todos los asientos cuadran y el balance de comprobación cierra), inventario
(stock = kardex por almacén, con traspaso), cuentas por pagar (CxP 100 → 0), cuentas por
cobrar (CxC 0 → 200 → 0), lote y serie trazados, venta por vendedor con comisión devengada y
POS con serie, y (T1219) la venta directa y su cobro también por la interfaz; (T1220) la compra
directa (FCP manual → confirmar → pago) también por la interfaz; (T1221) el POS completo (abrir
caja → vender → cerrar caja) también por la interfaz; (T1222) la NC de venta (total y parcial) y
el cierre/reapertura de gestión también por la interfaz; (T1224) la anulación de factura de
venta dentro del plazo también por la interfaz; (T1226) la importación/landed-cost (estimado →
gasto real → variación P&L, F4 y provisiones) también por la interfaz. La spec
`erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` ejecuta el recorrido completo y es la
evidencia reproducible. **T1226:** la spec vigente tiene **22 tests** (sin `auth.setup`) y se
corre con `--no-deps`; su alcance real es **UI M0–M7 + M14 + M15 + M16 + M17 + M18 + M19 + M20 +
M21** y **API M7b–M13** (ver las notas T1218–T1226 de arriba). M21 usa setup API acotado
(proyecto, tipo de gasto con provisión/variación y las dos FCP) y la serie `LANDED_COST` por UI;
el costeo (estimado, gasto real, variación, F4 y clearing) es por interfaz.

**Medición final (2026-12-01)**: con el recorrido cerrado se re-corrió el E2E completo del
backend → **102/102 suites y 631/631 tests en verde (exit 0)**. La spec del recorrido quedó
publicada y sus 15 tests pasan sobre `erp_test`.

> **T1218 (2026-12-22):** dato histórico. El E2E completo del backend **no** se re-corrió en
> T1218: se corrió una unión de 63 suites / 599 tests (en curso al corte) y la Fase A from-zero
> pasó **14/14** dos veces (intento 2 con `--no-deps` y run retenido para invariantes). Ver
> `docs/plans/certificacion-integral-t1218.md` **§8**.

> **T1219 (2026-12-22):** corrida completa **15/15** (14,9 min) y run retenido **15/15** (9,8 min);
> batería independiente **22 PASS · 0 FAIL · 7 NA** sobre el tenant retenido `humano-271967`
> (I02, I04, T02 y T15 en verde). Detalle en la nota T1219 de arriba y en
> `%TEMP%\purchase-audit-fase2\t1219-fromzero-*.log`.

> **T1220 (2026-12-22):** corrida completa **16/16** (16,4 min) con **M15** (compra directa por
> UI: FCP manual → confirmar → pago) y la robustez de M0-M1; `erp_test` restaurada y verificada
> (huella `1581ebecc03b`, 230 tablas). Evidencia en
> `%TEMP%\purchase-audit-fase2\t1220-fromzero-*.log` (run 1 y run 2 fallaron **sólo en M0-M1**
> por 500 transitorios de `/setup/status` ajenos a M15; ver nota T1220).

> **T1221 (2026-12-22):** corrida completa **17/17** (10,9 min) con **M16** (POS por UI: abrir caja
> → vender ART-INV → cerrar caja); sin runs fallidos previos; `erp_test` restaurada y verificada
> (huella `82058bd5d066`, 230 tablas). Evidencia en
> `%TEMP%\purchase-audit-fase2\t1221-fromzero-run1.log` (+ `.meta`); ver nota T1221.

> **T1222 (2026-12-22):** corrida completa **19/19** (10,5 min) con **M17** (NC de venta por UI
> con restock sobre factura pagada) y **M18** (cierre y reapertura de gestión por UI); run1
> fallido (17 PASS; M17 por aserción del arnés —IT tomado como COGS—, M18 no corrió); `erp_test`
> restaurada y verificada (huella `620c55a898d5`, 230 tablas). Evidencia en
> `%TEMP%\purchase-audit-fase2\t1222-fromzero-run2.log` (+ `.meta`); ver nota T1222.

> **T1223 (2026-12-22):** corrida completa **20/20** (11,3 min) con **M19** (NC parcial por UI:
> factura de 2 × ART-INV a crédito → NC de 1 unidad con restock parcial); sin runs fallidos
> previos; `erp_test` restaurada y verificada (huella `34c56decd51f`, 230 tablas). Evidencia en
> `%TEMP%\purchase-audit-fase2\t1223-fromzero-run1.log` (+ `.meta`); ver nota T1223.

> **T1224 (2026-12-22):** corrida completa **21/21** (11,8 min) con **M20** (anulación de factura
> de venta por UI dentro del plazo: FVE-10/330 → CANCELLED, reversa 3435 POSTED
> `SALE_CANCELLATION` espejo, CAN-1/68, stock 1→0→1, CxC 300→400→300); run1 fallido por orden de
> declaración de M20 (18 PASS; M20 fail, M18/M19 did not run; corregido moviendo M20 al final);
> `erp_test` restaurada y verificada (huella `adbdec4b62ef`, 230 tablas). Evidencia en
> `%TEMP%\purchase-audit-fase2\t1224-fromzero-run2.log` (+ `.meta`); ver nota T1224.

> **T1226 (2026-12-22):** corrida completa **22/22** (12,7 min) con **M21** (importación/landed-cost
> por UI: FCP directa FCP-3/833 → PDE estimado **PDE-1/578** → gasto real FCP-4/834 → PDE final
> **PDE-2/579** en variación **26,20**; asientos 3444 y 3446; stock ALM-02 1→11, avgCost
> 18,933333→80,812121→98,993939; F4 y clearing); runs 1 y 2 fallidos sólo por aserciones del
> arnés (stock inicial de ALM-02 = 1 del traspaso de M9; `project-expenses.amount` neto 226,20);
> `erp_test` restaurada y verificada (huella `667e15ae5df7`, 230 tablas). **M21 ya está cubierto**
> (la spec tiene 22 tests y el límite de T1224 queda cerrado). Evidencia en
> `%TEMP%\purchase-audit-fase2\t1226-fromzero-run3.log` (+ `.meta`); ver nota T1226.

## Evidencia y proceso

- Una **spec serial** (`erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts`) ejecuta el
  recorrido: **M0–M7, M14, M15, M16, M17, M18, M19, M20 y M21 por la interfaz** y **M7b–M13 por
  API** (ver notas T1218–T1226); cada hito imprime su evidencia y guarda captura en
  `test-results/recorrido-humano/` (en T1218 las capturas **no** quedaron persistidas al cierre;
  ver §8.2 del plan de certificación; en T1219 se escribe `m14-factura-<slug>.png`, en T1220
  `m15-compra-<slug>.png`, pero tampoco sobreviven: `test-results/` no existe al cerrar).
- **T1219 — cómo se reproduce:** corrida normal
  `npx playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --no-deps
  --workers=1 --reporter=line` (el arnés vuelca y restaura `erp_test`; **no** encadenar
  `auth.setup`: gasta el cupo de 5 logins/min). Run retenido: config **temporal** no versionada
  `e2e-cert-retain.config.ts` (importa `./playwright.config`, `globalTeardown: undefined`,
  `reporter:'line'`) y el mismo comando con `-c e2e-cert-retain.config.ts`; deja el tenant
  `humano-%`; luego, desde `backend-erp` con `DATABASE_URL` apuntando a `erp_test`,
  `node scripts/audit-certification-invariants.mjs --tenant=<id> --from=2026-01-01
  --to=2026-12-31` y, de vuelta en `erp-frontend`, `npm run e2e:restore-db` +
  `node e2e/harness/db-snapshot.mjs status`. Evidencia T1219 en
  `%TEMP%\purchase-audit-fase2\`: `t1219-fromzero-run1.log`, `t1219-fromzero-retain.log`,
  `t1219-fromzero-invariants.log`, `t1219-fromzero-restore.log` (huella restaurada idéntica,
  230 tablas, `pending: null`).
- **T1220 — M15 y evidencia:** run completo **16/16** en 16,4 min (log `t1220-fromzero-run3.log`
  + `.meta`); `erp_test` restaurada (huella idéntica `1581ebecc03b` en 230 tablas). Los runs 1 y
  2 (`t1220-fromzero-run1.log`, `t1220-fromzero-run2.log`) fallaron **sólo en M0-M1** por 500
  transitorios de `/setup/status` (timeouts de `pg-pool`; en run 2 M1 terminó 18→10 y sólo cayó
  la aserción de consola) y **M15 no llegó a ejecutarse**. En run 3 el guard de M0 registró
  `RECORRIDO_SETUP_STATUS_500_TRANSITORIO {"errores":1,"recuperado":true}` y pasó. M15:
  `RECORRIDO_M15_UI` (FCP-2/830, pago 36, CLOSED, CxP 0→100→0, stock 1→3) y
  `RECORRIDO_M15_UI_TRAS_CONFIRMAR {"botonConfirmarVisible":true}` (hallazgo de refresco).
- **Límites T1220 (M15 ya está):** M15 cubre la compra **directa** (FCP manual → confirmar →
  pago); no recorre Pedido → Recepción → FRC → FCP final ni GRIR (M8 cubre recepción/FCP por
  API). M7b–M13 siguen por API; M14 y M15 son los tramos de operación por interfaz. No se cubren
  importación/landed-cost, comisiones por UI ni NC/devoluciones por UI en este tenant.
- **T1221 — M16 y evidencia:** run completo **17/17** en 10,9 min (log `t1221-fromzero-run1.log`
  + `.meta`; sin runs fallidos previos de T1221); `erp_test` restaurada (huella idéntica
  `82058bd5d066` en 230 tablas; 0 tenants `humano-%`; `pending:null`). M16:
  `RECORRIDO_M16_UI_TERMINAL` (terminal 17 `Caja Recorrido`, `asignada:true` sin PATCH, sesión
  16), `RECORRIDO_M16_UI_VENTA` (FVE-7/327, total 100, cobro 88), `RECORRIDO_M16_UI` (venta
  CLOSED, pago POSTED sucursal 380, sesión CLOSED totalSales 100 / esperado 100 / contado 100 /
  diferencia 0, stock 3→2). El guard de M0 no se activó (sin
  `RECORRIDO_SETUP_STATUS_500_TRANSITORIO`); 8 timeouts `pg-pool` transitorios en el log del
  webServer sin impacto. Sin defectos de producto nuevos.
- **Límites T1221:** M16 cubre la venta POS **directa al contado** con apertura y cierre de caja
  por UI; no cubre por UI crédito/QR, pago parcial, multi-moneda, propina, delivery, lealtad,
  contingencia offline ni POS con lote/serie (esa la ejercita M13 por API). El setup de la
  terminal es por API sólo si la asignación al admin faltara (idempotente); la operación es toda
  por pantalla.
- **T1222 — M17/M18 y evidencia:** run2 completo **19/19** en 10,5 min (log
  `t1222-fromzero-run2.log` + `.meta`; run1 fallido documentado arriba); `erp_test` restaurada
  (huella idéntica `620c55a898d5` en 230 tablas; `pending:null`; 0 tenants `humano-%`). M17:
  `RECORRIDO_M17_UI_FACTURA` (FVE-8/328, 2026-10-15, pago 89, costo 35.31, ingreso 87, IVA 13,
  stock 2→1, CxC 200→300→200) y `RECORRIDO_M17_UI` (NCR-1/61 CLOSED 100, anticipo 90
  `CREDIT_NOTE`, `advanceAR` 100, factura `balanceDue` −100, stock 1→2, asiento 3424). M18:
  `RECORRIDO_M18_UI_CIERRE` (gestión 2032 id 135, 12 períodos, cierre 3425 POSTED,
  `closingEntryId` 3425) y `RECORRIDO_M18_UI` (cierre CANCELLED, reversa 3426 POSTED REVERSAL
  fecha 2026-12-22 período 342, `isClosed=false`). Hallazgo: la NC no revierte el IT 3 % de la
  venta (regla BO; quedan IT gasto 3 e IT por pagar 3). Sin defectos de producto nuevos.
- **Límites T1222:** M17 cubre la NC **total con restock sobre factura pagada** (no NC parcial,
  NC sin restock, devolución desde entrega ni anulación); M18 cubre el cierre/reapertura de una
  **gestión aislada sin actividad** (asiento de cierre de comprobación, sin resultado) con el
  asiento y los 11 primeros períodos preparados por API; no cierra la gestión real 2026.
- **T1223 — M19 y evidencia:** run completo **20/20** en 11,3 min (log `t1223-fromzero-run1.log`
  + `.meta`; sin runs fallidos previos); `erp_test` restaurada (huella idéntica
  `34c56decd51f` en 230 tablas; `pending:null`; 0 tenants `humano-%`). Tenant `humano-943686`.
  M19: `RECORRIDO_M19_UI_FACTURA` (FVE-9/329, 2026-10-15, OPEN, 200 = 174+26, 2 unidades, costo
  70.62 = 2×35.31, stock 2→0, CxC 200→400), `RECORRIDO_M19_UI_PARCIAL` (cantidad 2→1, total en
  pantalla 100,00) y `RECORRIDO_M19_UI` (NCR-2/62 CLOSED 100 = 87+13, cantidad 1, factura OPEN
  saldo 100/acreditado 100, CxC 300, `advanceAR` 100 sin cambio, stock 1, asiento 3430). 10
  timeouts `pg-pool` transitorios en el webServer sin impacto; guard M0 no se activó. Hallazgo:
  la NC (total o parcial) no revierte el IT 3 % de la venta (regla BO). Sin defectos de producto
  nuevos.
- **Límites T1223:** M19 cubre una **NC parcial (1 de 2 unidades) con restock** sobre una factura
  a crédito; no cubre NC sin restock (financiera), devoluciones desde entrega, NC parciales
  sucesivas ni anulación.
- **T1224 — M20 y evidencia:** run2 completo **21/21** en 11,8 min (log `t1224-fromzero-run2.log`
  + `.meta`); run1 fallido por **orden de declaración** de M20 (18 PASS; M20 falló en «ART-INV
  debe quedar con 1 tras M19»: expected 1, received 2; M18/M19 did not run; `erp_test` restaurada
  con huella `990b22dd5277`; se movió M20 al final → M17 L4136, M18 L4946, M19 L5455, M20 L6246).
  `erp_test` restaurada en run2: huella idéntica `adbdec4b62ef` en 230 tablas; `pending:null`; 0
  tenants `humano-%`. Tenant `humano-187870` (tenantId 373, branchId 396). M20:
  `RECORRIDO_M20_SERIE` (serie `CAN-2026` creada por UI; no existía), `RECORRIDO_M20_UI_FACTURA`
  (FVE-10/330, 2026-12-22, OPEN, 100 = 87+13, costo 35.31, IT 3, stock 1→0, CxC 300→400,
  asiento 3434) y `RECORRIDO_M20_UI` (CANCELLED, motivo, stock 0→1, CxC 400→300, `advanceAR` 100
  sin cambio, `netBalance` 200, original CANCELLED, reversa 3435 POSTED `SALE_CANCELLATION`,
  7↔7 líneas, CAN-1/68, IT 3 revertido en 6.1.4.01.001 y 2.1.2.01.003, NC 2→2, pagos 6→6). Sin
  timeouts transitorios; guard M0 no se activó. Hallazgos: falta de serie `SALE_CANCELLATION`
  (se crea por UI), la anulación **sí revierte el IT** (a diferencia de la NC), y anulación UI
  sólo con factura OPEN sin dinero aplicado. **M21 no incluido en T1224** (límite y propuesta;
  retomado en T1226). Sin defectos de producto nuevos.
- **Límites T1224:** M20 cubre la anulación de una factura de venta **a crédito (OPEN, sin
  cobrar)** de hoy, con la serie «Anulación de venta» creada por UI; no cubre anular una factura
  cobrada/parcialmente cobrada (la UI manda a anular primero el cobro) ni la compra. **M21
  (importación/landed-cost por UI) no se incluye en T1224** (se retoma y cubre en T1226):
  requiere proyecto/OC/FRC/recepción con proyecto, FCP de gasto con cuenta de flete, PDE por UI y
  tipos de costo con cuentas de provisión/variación/plantilla; propuesta: spec Playwright propio
  sobre el seed o fase M21 con setup por API y configuración por UI.
- **T1226 — M21 y evidencia:** run3 completo **22/22** en 12,7 min (log `t1226-fromzero-run3.log`
  + `.meta`; 19:08:13→19:20:57). Runs previos: **run1** (21 PASS; M21 falló en «ART-INV en ALM-02
  debe estar en 0»: received **1** — la unidad del traspaso de M9; `erp_test` restaurada huella
  `8c08ef86b3a0`) y **run2** (21 PASS; M21 falló en `realAmount`: expected 260, received **226.2**
  — `project-expenses.amount` es el neto de la línea; `erp_test` restaurada huella `172a90b6e329`);
  corregidas las dos aserciones del arnés (el estimado y su asiento ya pasaban en run2). `erp_test`
  restaurada en run3: huella idéntica `667e15ae5df7` en 230 tablas; `pending:null`; 0 tenants
  `humano-%`; puertos libres. Tenant `humano-312183` (tenantId 380, branchId 410). M21:
  `RECORRIDO_M21_SERIE` (serie `PDE-2026` creada por UI; no existía), `RECORRIDO_M21_MAESTROS`
  (cuentas del chart 6.1.2.01.011:128168 gasto / 2.1.4.01.001:128088 provisión /
  6.1.2.01.013:128170 variación / 1.1.3.01.001:128027 inventario; proyecto 129
  `IMP-T1226-ZBTMXC`; tipo 304 `T1226-F-ZBTMXC`; FCP-3/833 mercadería 1.000; FCP-4/834 gasto
  260), `RECORRIDO_M21_UI_ESTIMADO` (PDE-1/578 APPLIED/isEstimate, asiento 3444 Dr Inv 200/Cr
  Provisión 200, provisiones pendiente 200, F4 pdeCount 0, avgCost 18,933333→80,812121→98,993939,
  valorización 888,93→1.088,93, stock ALM-02 1→11), `RECORRIDO_M21_UI_FINAL` (PDE-2/579 APPLIED,
  estimateId 578, varianceTotal 26,2, expenseTotalBase 226,2, capitalizedTotal 200, cogsTotal 0,
  asiento 3446 Dr Provisión 200 + Dr Variación 26,2 / Cr Gasto 226,2 (3 líneas, sin Inventario),
  PDE-1 SETTLED, provisiones settled 1 / variación 26,2, F4 pdeCount 1 / variance 26,2, CxC 300,
  advanceAR 100, CxP 1.260, avgCost 98,993939, valorización 1.088,93) y `RECORRIDO_M21_UI`
  (FCP-3/833, FCP-4/834, realAmount=realBase=226.2, varianceEsperada 26.2, stockTransito
  1→11→11→11, cxp 0→1.000→1.260, provisiones 0→1→0, settled 1). 3 timeouts `pg-pool`
  transitorios en el webServer sin impacto; guard M0 no se activó. Hallazgos: falta de serie
  `LANDED_COST` (se crea por UI), `project-expenses.amount` = neto 226,20 (no el bruto 260), y
  ALM-02 ya tenía 1 u. (traspaso M9) con avgCost 18,933333. **M21 cubierto**; sin defectos de
  producto nuevos.
- **Límites T1226:** M21 cubre la cadena de **costeo de importación en modo variación desde una
  FCP directa** (estimado manual → gasto real → variación P&L → F4 y clearing) con setup API de
  proyecto/tipo/FCPs y la serie `LANDED_COST` creada por UI; no cubre costos capturados en
  recepción (FRC) o pedido de compra, edición del tipo por UI, modo estándar, políticas mixtas ni
  anulación del PDE.
- **Límites T1226:** M21 cubre la cadena de **costeo de importación en modo variación desde una FCP
  directa** (estimado manual → gasto real → variación P&L → F4 y clearing) con setup API de
  proyecto/tipo/FCPs y la serie `LANDED_COST` creada por UI; no cubre costos capturados en
  recepción (FRC) o pedido de compra, edición del tipo por UI, modo estándar, políticas mixtas ni
  anulación del PDE.
- Lo que falle se trata como defecto: se aísla (producto o arnés), se corrige, se pasa
  `gate:rapido`/unitarias/E2E del backend y se registra en `AUDIT.md`.
- El avance de esta tabla es el estado del ejercicio; no se marca un hito sin su verificación.
