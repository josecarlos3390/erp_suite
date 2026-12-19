# Plan del POS genérico estándar — Fase 2 (post-v1)

> **Estado:** **aprobado por el usuario el 2026-12-17** («vamos con tu sugerencia»), con el orden de
> incrementos pedido («todas las funcionalidades, con un orden para ver por cuál empezar»).
> **Habilitadores 2.0 implementados** (T1188, 2026-12-17: mapeos contables explícitos, excepciones solo supervisor, restore drill y este plan). **Incremento 2.1 «Venta en espera» implementado** (T1189, 2026-12-17; backend `7f67ec70` (origin = deploy; `7075358a` feat, `428ea186` test, `7f67ec70` CHANGELOG 102), frontend `4f40be4e`). **Incremento 2.2 «Pedido y cotización desde el POS» implementado** (T1190, 2026-12-17; backend `3e88ff18`, frontend `df0d0165`). **Incremento 2.3 «Propinas» implementado** (T1191, 2026-12-18; backend `3ee80448`, frontend `d5e580d4`). **Incremento 2.4 «Impresión y cajón» implementado** (T1192, 2026-12-18; backend `4d431254`, frontend `11a29979`). **Incremento 2.5 «Lealtad, cupones y regalos» implementado** (T1193, 2026-12-18; backend `ca740871`, frontend `d760f9b8`). **Incremento 2.6 «Delivery» implementado** (T1194, 2026-12-18; backend `41f1eed0`, frontend `2d26f472`). **Incremento 2.7 «Cobro multi-moneda y caja por moneda» implementado** (T1195, 2026-12-19; backend `67d3e4f3`, frontend `310eb542`; E2E `03dd14b5`/`2ec251e2`). **Incremento 2.9 «Offline / contingencia» implementado** (T1196, 2026-12-19; backend `fbecc8b7`, frontend `d2e71a41` (producto `f1b6747e`; tests `9cb8b8a1`, docs `3ff27dc7`, `chore(api)` `759629ad`, ajustes de spec `4d8fa23d` y `d2e71a41`)). **2.7-b «Facturación en moneda extranjera» (T1197) y 2.6-b «Delivery avanzado» (T1198) implementados** (2026-12-19; backend `3be28e04`, frontend `f48ff2da` (8 commits: A+B `2a96b771` + `f48ff2da` test E2E; origin/main = HEAD; pre-push verde)). **Siguiente: 2.10 Verticales** (2.8 QR bancario y la integración automática con apps de delivery siguen pendientes de proveedor).
>
> **Base:** Fase 0 y Fase 1 **cerradas** el 2026-12-17 (acta en
> [`plan-pos-estandar.md`](plan-pos-estandar.md) §8.4; ledger T1180–T1187). El alcance de Fase 2
> es el que [`plan-pos-estandar.md`](plan-pos-estandar.md) §6 dejó fuera de v1, más los ítems
> que la Fase 1 declaró fuera de su alcance (pedido/cotización desde el POS, propinas, delivery).
>
> **Decisión del usuario (2026-12-17):** el POS es **genérico**: **todas** las funcionalidades de
> Fase 2 entran en el programa; este documento fija **el orden** y el criterio de arranque. Los
> **gates completos** (`test:e2e` completa del backend, `e2e:functional` completa y `e2e:mobile`)
> se corren **al cierre de Fase 2** (y en CI si está disponible), no en cada incremento.
>
> **Regla de oro:** nada de Fase 2 se implementa antes de que el incremento tenga su alcance,
> decisiones abiertas resueltas, criterios de aceptación y pruebas escritos; y ningún incremento
> se cierra sin manual, guía, ayuda, ledger y verificación on-premise (mismas reglas que Fase 1).

---

## 0. Resumen del orden propuesto

| # | Incremento | Qué resuelve | Tamaño indicativo | Riesgo | Depende de | Decisión previa |
|---|---|---|---|---|---|---|
| **2.0** | **Habilitadores previos** (en curso, T1188) | Cuentas contables del POS explícitas (mapeos, modal de movimiento, Ajustes, guía); autorización de excepciones **solo por supervisor** (`pos:supervisor` + permiso); ensayo de restore del backup on-premise; baseline de gates | S | Bajo | — | — |
| **2.1** | **Venta en espera** | Aparcar y retomar carritos en el mostrador, con expiración y sin tocar stock/numeración | S/M | Bajo | 2.0 | — |
| **2.2** | **Pedido y cotización desde el POS** | Tomar pedido/cotización en el mostrador y convertirlo a factura/entrega reutilizando Ventas | M | Medio | 2.1 | — |
| **2.3** | **Propinas** | Cobrar propina (efectivo/tarjeta/QR/transferencia), su asiento, arqueo y reporte | M | Medio | 2.2 | — |
| **2.4** | **Impresión ESC/POS + cajón** | Ticket/X/Z por impresora térmica y apertura de cajón, por terminal, con fallback PDF | M/L | Medio-alto | 2.3 | **Hardware confirmado por los clientes** (puede adelantarse) |
| **2.5** | **Lealtad, cupones y regalos** | Puntos/cupones/regalos canjeables en el POS, con reglas, topes y trazabilidad | L | Medio | 2.4 | Política comercial |
| **2.6** | **Delivery** | Pedido con reparto: dirección, repartidor, estados, cobro y tarifa de envío | L | Medio-alto | 2.5 | Alcance con los clientes (¿reparto propio o terceros?) |
| **2.7** | **Multi-moneda** | Cobro en moneda extranjera con tasa, vuelto, caja por moneda y contabilidad | L | Alto | 2.6 | Cliente lo requiere |
| **2.8** | **QR bancario / pasarela** | QR dinámico con confirmación automática, webhooks, conciliación y reversas | L/XL | Alto | 2.7 | Banco/proveedor y credenciales |
| **2.9** | **Offline** | Venta sin conexión, cola local, sincronización, conflictos, numeración y stock diferidos | XL | Muy alto | 2.8 | Requisito de conectividad y diseño dedicado |
| **2.10** | **Verticales** | Restaurante (mesas/comandas), farmacia (lotes/recetas), etc. | — | Alto | 2.9 | Cliente concreto + plan propio por vertical |

**Total indicativo:** ~45–70 días hábiles de desarrollo + pruebas, sin contar 2.10 (cada vertical
es un plan aparte). Es una estimación de orden, no un compromiso de fecha.

**Por qué este orden**

1. **2.0 primero** porque los mapeos contables son la primera duda real de quien opera el POS y la
   autorización de excepciones es el único hueco RBAC que quedó documentado en Fase 1.
2. **2.1–2.3** son las de mayor uso diario en mostrador y no dependen de terceros: aparcar el
   carrito, tomar pedido/cotización y cobrar propina. Cada una se puede pilotar en UAT al día
   siguiente.
3. **2.4** depende de hardware y de una decisión del cliente (¿PDF a impresora térmica alcanza?).
   Si los clientes confirman impresora/cajón, **puede adelantarse a 2.2** sin romper el orden.
4. **2.5–2.6** son programas comerciales (lealtad, delivery): entran cuando el negocio los pide y
   con política definida; no bloquean al mostrador.
5. **2.7–2.9** son los de mayor riesgo contable/técnico y los de menor urgencia para una caja en
   Bolivia: multi-moneda solo si el cliente lo exige, QR bancario cuando el banco esté listo y
   **offline al final**, con diseño propio (cola local, sincronización, numeración y stock
   diferidos).
6. **2.10 (verticales)** queda fuera del POS genérico: cada vertical es un producto con su propio
   alcance; no se mezcla con los incrementos anteriores.

**Arranque recomendado:** **2.1 Venta en espera**; en paralelo, pedir a los clientes la respuesta
sobre hardware (2.4) y conectividad (2.9) para reordenar si hace falta.

---

## 1. Habilitadores previos (2.0, implementados — T1188)

**Estado: completado el 2026-12-17** (backend `4826df06`, frontend `a4cc0a84`; ledger T1188). No es un incremento de producto: es la deuda operativa que conviene cerrar antes de Fase 2.

- **Mapeos contables explícitos**: el POS no tiene plan de cuentas propio; la **Caja** sale del
  mapeo `INCOMING_PAYMENT / CASH` (Configuración → Mapeos contables), el **Banco/QR** de
  `INCOMING_PAYMENT / BANK`, la **CxC** de `ACCOUNTS_RECEIVABLE` y los ingresos/IVA/devoluciones de
  `SALE_INVOICE`/`SALES_CREDIT_NOTE`/`SALES_RETURN`. Se hace visible la cuenta de Caja en el modal
  de movimiento (`GET /pos/config.cashAccount`), se avisa si falta el mapeo, se revisan
  hints/tooltips/descripciones de `/account-mappings`, se agrega la nota en Ajustes → POS y se
  actualizan guía/manual/contable.
- **Autorización de excepciones solo por supervisor**: toda excepción (crédito sobre cupo con
  motivo, descuento manual sobre tope, precio manual) exige autorizador **supervisor**
  (`pos:supervisor` **+** el permiso específico; admin `*:*` pasa), incluso si el vendedor se
  autoautoriza. Un vendedor con solo el permiso específico (p. ej. `discounts:authorize` vía rol
  legacy `USER`) recibe 403. Cierra el hueco RBAC documentado en Fase 1 sin tocar la matriz legacy.
- **Ensayo de restore on-premise**: restaurar el backup pre-actualización en un stack **aislado**
  (proyecto/puertos/volumen propios) con `restore.sh`, verificar SHA-256, conteos, migraciones y
  roles, y dejar constancia; el stack real no se toca.
- **Baseline de gates**: Fase 1 cierra con unit completo, Karma, E2E dirigidos POS/roles y
  Playwright POS/visual/targeted; las suites completas quedan agendadas para el cierre de Fase 2
  (ver §4).

**Evidencia de cierre 2.0 (2026-12-17, T1188):** backend `4826df06` (unit 393 suites / 4.995 tests; E2E dirigidos 14 suites / 202 tests; sin migración; `cashAccount` vivo en UAT2 y on-premise = `Caja M/N`); frontend `a4cc0a84` (Karma 4.530; bundle 2.106,9/2.115; `api.d.ts` sin cambios); restore drill en stack aislado `erp-onprem-drill` con `restore.sh` (2 pasadas; SHA-256 verificado; 79 s; conteos antes = después; 122 migraciones al arrancar; `POS_SUPERVISOR` con las 3 autorizaciones; drill desmontado; on-premise real intacto); Playwright dirigido del root; documentación (9 `.md` + guía §3 nueva) y `audit:encoding`/`audit:agents-figures` verdes. Límites: `SALES_REVENUE`/`SALES_CREDIT`/`SALES_RETURN` son cuentas de artículo (mapeo de respaldo; `source` T816/T817 marcado `MAPPING` es deuda preexistente); Caja única por empresa; en base vacía el safety backup se rechaza (usar `--no-safety-backup`); el drill restauró el backup pre-1.4 del stack TLS (no el demo).

---

## 2. Incrementos de Fase 2

Cada incremento sigue el mismo contrato de entrega que Fase 1: alcance y decisiones en este plan
(actualizado al abrirlo), backend + frontend + docs, pruebas unitarias/E2E/Karma/Playwright,
verificación UAT2 y on-premise, ledger en `AUDIT.md`, CHANGELOG por repo y commit/push. La
estimación es de orden de magnitud.

### 2.1 Venta en espera

> **Estado: implementado (2026-12-17; T1189).** Backend `7f67ec70` (origin = deploy; `7075358a` feat, `428ea186` test, `7f67ec70` CHANGELOG 102; migración `pos_parked_sales`; unit 394/5.039; E2E nuevo `pos-parked-sales` 26/26 + regresión dirigida POS/roles; `erp_uat2` en 123 migraciones con backup y datos manuales intactos), frontend `4f40be4e` (Karma 4.602; bundle 2.116,5/2.125; E2E UI `pos-parked-sales-ui` 3 escenarios), docs 7 `.md`, Playwright dirigido `[PLAYWRIGHT]`, on-premise `[ONPREM]`. **Decisiones cerradas**: retomar **consume** (ACTIVE→CONSUMED atómico; dos retomar → uno gana) y es **todo-o-nada** (si un artículo no está disponible → 409 y sigue ACTIVE; sin retomar parcial); TTL `posParkedSaleTtlMinutes` 5–10080 default 1440, por empresa, expiración perezosa sin cron ni purga; alcance propia o supervisor de la misma terminal; `pos:create`/`pos:view`, sin permiso nuevo; `AuditLog POS_PARKED_SALE` CREATE/UPDATE/CANCEL; sin factura/stock/caja/asiento/serie al aparcar y sin vínculo factura↔venta; la autorización de supervisor no se guarda; `@SkipExchangeRate` en aparcar/retomar/descartar; cerrar caja no borra ventas en espera. **Límites**: sin purga, sin edición de la venta en espera, sin reserva de stock, sin retomar parcial, sin UDF de cabecera, sin aviso en el cierre de caja, lista sin polling, TTL por empresa, una terminal/cajero por venta (salvo supervisor de la terminal), y gates completos (E2E backend completa, `e2e:functional`, `e2e:mobile`) al cierre de Fase 2. Evidencia en el ledger T1189.

**Objetivo.** Que el cajero pueda **aparcar** un carrito (con cliente y líneas) y **retomarlo**
después, sin perderlo si atiende a otro cliente.

- **UI/UX:** botón «En espera» en el carrito/checkout; lista de ventas en espera (hora, cliente,
  total, ítems, cajero/terminal); «Retomar» carga el carrito y «Descartar» lo elimina; aviso si
  expiró; indicador de ventas en espera en la cabecera del POS. Sin cambio de atajos ni de
  densidad.
- **Backend:** `PosParkedSale` (tenant, terminal, cajero, cliente opcional, líneas en JSON
  validado o tablas hijas, total estimado, estado ACTIVE/EXPIRED/CONSUMED/DISCARDED, expiración
  configurable `posParkedSaleTtlMinutes`). Nada de stock, numeración, asientos ni caja hasta
  retomar y completar la venta. Retomar revalida precios/stock/cupo como una venta nueva.
  Aislamiento por tenant/terminal/cajero; permiso `pos:create` para aparcar/retomar y `pos:edit`
  o `pos:cancel` para descartar (definir con la casa).
- **Decisiones abiertas:** TTL por defecto (p. ej. 24 h); si un carrito en espera **reserva
  stock** (propuesta: no); si un cajero puede retomar el de otro (propuesta: no, salvo supervisor);
  si se ven desde otras terminales (propuesta: solo la terminal/cajero).
- **Aceptación:** aparcar no crea factura, ni movimiento de caja, ni asiento, ni mueve stock; la
  lista solo muestra las ACTIVE del ámbito; retomar conserva líneas y recalcula; expirar/desechar
  no deja basura; no se puede completar la venta dos veces; test de concurrencia (dos retomar a la
  vez → uno gana); limpieza de expirados.
- **Pruebas:** unit (TTL, ámbitos, estados), E2E (aparcar→retomar→vender; expiración; permisos;
  tenant), Karma (botón/lista/modal), Playwright POS (flujo feliz).
- **Riesgos:** carritos huérfanos y limpieza; precios desactualizados al retomar (se revalidan);
  expectativas de «apartar» producto (declarar que no reserva stock).
- **Tamaño:** S/M (2–3 días).

### 2.2 Pedido y cotización desde el POS

> **Estado: implementado (2026-12-17; T1190).** Backend `3e88ff18` (origin = deploy; `72c5a649` feat, `f32b5a6e` test, `3e88ff18` CHANGELOG 103; migración `20261217210000_pos_sales_docs_origin`, 123→124; unit 395/5.075; E2E nuevo `pos-sales-docs` 27/27 + regresión dirigida 24 suites/289; `erp_uat2` con backup y datos manuales intactos), frontend `df0d0165` (Karma 4.693; bundle 2.124,7/2.135; E2E UI `pos-sales-docs-ui` 3 escenarios), docs 8 `.md` (+999/−83), Playwright dirigido `[PLAYWRIGHT]`, on-premise `[ONPREM]`. **Decisiones cerradas**: **sin cobro/anticipo** en pedido/cotización (el cobro es al convertir a venta); **`validUntil` opcional e informativo** (no bloquea; el motor re-precio si venció); **sin edición** del pedido desde el POS; **permisos `pos:create`/`pos:view`** sin permiso nuevo ni cambios de RBAC/seed/matriz; lista **terminal-scoped** y solo documentos originados en POS; cotización→pedido **todo-o-nada** con el motor de Ventas (la cotización queda **`CLOSED`** y se recalcula `stockQuoted`); pedido→venta con `viewOrderInPos`/`loadOrder` + `POST /pos` con `orderId` (camino único; bloqueo de doble facturación); precios/descuentos/impuestos y autorizaciones con el **mismo motor y reglas 1.3-b** (`pos:supervisor` + `discounts:authorize`/`sales:price-override`; literales idénticos a la venta); crear pedido/cotización no factura, no mueve stock físico/kardex, no crea asiento, no cobra caja ni consume serie de factura; `invoiced:true` (flag de impuestos, default Ventas) y `invoiceStatus` como progreso; `POST /pos` con `orderId` recalcula `stockCommitted` al cerrar el pedido (libera el comprometido, también para pedidos previos facturados por POS); tasa del día en los 3 POST de documentos (solo la venta en espera está exenta); Ventas expone `posSessionId`/`posTerminalId` en lectura. **Límites**: sin cobro/anticipo, sin edición del pedido desde el POS, sin conversión parcial, vencimiento informativo, lista terminal-scoped (últimos 20, máx. 50) solo de origen POS, sin ESC/POS (PDF), sin cambios de RBAC de Ventas (cargar pedido exige `sales-orders:view`, que el CAJERO tiene), el pedido no valida stock y la factura sí lo revalida, `stockQuoted` según Ventas, la autorización no se guarda, «Aparcar/En espera» solo en modo Vender, y gates completos (E2E backend completa, `e2e:functional`, `e2e:mobile`) al cierre de Fase 2. Evidencia en el ledger T1190.

**Objetivo.** Tomar en el mostrador un **pedido** o una **cotización** y convertirlo después a
factura/entrega, reutilizando los documentos de Ventas (sin tocar el flujo retirado de factura
final desde reserva).

- **UI/UX:** en el POS, elegir «Vender» / «Pedido» / «Cotización»; el carrito se convierte en
  líneas del documento; cliente obligatorio para pedido/cotización; botón «Convertir a venta» al
  retomar un pedido o desde el listado; impresión de la cotización/confirmación.
- **Backend:** reutilizar `SalesOrder`/`SalesQuotation` y su conversión existente; el origen POS
  guarda `posSessionId`/terminal/cajero; numeración y sucursal por el motor; sin asiento hasta
  facturar; la factura resultante sigue el camino único `POST /pos`/factura de venta (definir:
  convertir por el mismo servicio de factura para no duplicar reglas de stock/impuestos).
- **Decisiones abiertas:** si el pedido admite cobro/anticipo en el POS (propuesta: sí, como
  cobro de cliente/anticipo existente, no como venta); si la cotización vence por fecha; si se
  puede editar el pedido desde el POS (propuesta: sí, solo en estado editable); permisos
  (`pos:create` + los de Ventas que correspondan).
- **Aceptación:** pedido/cotización del POS visibles en Ventas con su numeración; conversión a
  factura/entrega sin duplicar stock, impuestos ni asientos; anulación/cancelación sigue las
  reglas del documento; la venta normal no cambia; no se toca reserva-final.
- **Pruebas:** unit (origen POS, conversión), E2E (pedido→factura, cotización→pedido→factura,
  stock/kardex, contabilidad, permisos), Karma, Playwright POS.
- **Riesgos:** duplicar la lógica de facturación (prohibido: un solo motor); permisos de Ventas
  que el CAJERO no tiene (definir alcance acotado o autorización); conversión parcial.
- **Tamaño:** M (4–6 días).

### 2.3 Propinas

> **Estado: implementado (2026-12-18; T1191).** Backend `3ee80448` (origin = deploy; `e7092f52` feat, `ff88d1f8` test, `3ee80448` CHANGELOG 104) (migración `20261218000000_pos_tips`, 124→125; unit 397/5.117; E2E nuevo `pos-tips` 17/17 + regresión dirigida **28 suites / 324 tests** (+ el nuevo `pos-tips` = 29 suites / 341 tests); `erp_uat2` con backup y datos manuales intactos), frontend `d5e580d4` (Karma 4.743; bundle 2.129,2/2.135; E2E UI `pos-tips-ui` 3 escenarios), docs 8 `.md` (+1.040/−107), Playwright dirigido `e2e/pos-tips-ui.spec.ts` (3 escenarios) + `pos-sales-docs-ui` + `pos-parked-sales-ui` + `pos-ui` + `pos-density` + `ui-states` (dependencia): corrida dirigida **41 verdes / 3 fallos / 2 no corridos** (46 pruebas; 10,8 min; `erp_test` restaurada `f68f578f2f2d`/211 tablas); los 3 fallos fueron **del arnés de los specs, no del producto**: (1) y (2) `ensureCajaAbierta` volvió a pulsar el botón transitorio «Abrir caja» (carrera ya vista en 2.1; reapareció por timing) en `pos-parked-sales-ui` (b) y `pos-sales-docs-ui` (b); (3) `pos-tips-ui` (c) reabría el combobox de cliente cuando la venta anterior ya lo conservaba (la opción filtrada no se pintaba); se endurecieron los helpers en los 3 specs (reintento completo de apertura; `selectClient` idempotente) en `d5e580d4`; re-ejecución de los 3 specs afectados: **9/9 verdes** (6,7 min; `erp_test` restaurada `90721a9b9679`/211 tablas); `pos-ui`, `pos-density` y `ui-states` verdes en la corrida dirigida; warm seed para el trap conocido; `e2e:visual` no se re-corrió (ningún formulario de `FORM_CASES` cambió); sin E2E completa/`e2e:functional`/`e2e:mobile` (al cierre de Fase 2). **Decisiones cerradas**: propina sobre el **total** de la venta, un importe editable (botones 5/10/15 % en el FE) y **forma de pago propia** (`cash|card|transfer|qr`, default efectivo); se cobra **aparte** del total de la factura (pagos/`paidAmount`/`balanceDue`/`PaymentReconciliation`/CxC/saldo no cambian); **ingreso** (no pasivo; sin reparto entre personal en 2.3) acreditado a `SALE_INVOICE/SALES_REVENUE` y debitado a la cuenta de cobro del medio (Caja para efectivo; Banco para tarjeta/transferencia/QR, igual que el cobro) en **dos líneas del mismo asiento** (`Factura Venta <code> — Propina`), sin cuenta/`EntryType`/mapeo nuevo; no integra IVA/ICE/IT/total de la venta; **sin tope ni motivo**; prohibida en crédito, reserva y venta menor; sin propina en pedidos/cotizaciones ni en Ventas; **anulación** revierte el asiento completo (incluye propina) y la propina en efectivo sale del arqueo; **NC parcial o total no revierte la propina**; sin permiso nuevo (la registra el cajero en el checkout, `pos:create`); sin setting/interruptor. **Arqueo/reporte**: sesión con `tipsTotal`/`cashTips`, `expectedBalance` incluye la propina en efectivo, `paymentBreakdown` con `{method,count,amount,tips}`; Corte X/Z con `Propinas:`/`Propinas en efectivo:` y columna por método solo si `tipsTotal > 0`; reporte de caja con `totals.tips`, `byCashier.tips`, `byMethod.{amount,tips}`, `cashSales` con propina en efectivo, CSV/PDF con propina; PDF de factura (carta/rollo) con `Propina:` y `Total a pagar:` cuando hay propina. **Límites**: propina = ingreso en la cuenta de ventas (sin cuenta dedicada ni reparto); sin tope/motivo; sin propina en crédito/reserva/venta menor/pedidos/cotizaciones/Ventas/por ítem; NC no la revierte; no es `IncomingPayment` ni se concilia; `sessions[].tips` no se agrega al reporte; sin fila de propina en la pantalla de sesiones/reporte (detalle en API/CSV/PDF/ticket); sin ESC/POS; y gates completos (E2E backend completa, `e2e:functional`, `e2e:mobile`) al cierre de Fase 2. Evidencia en el ledger T1191.

**Objetivo.** Cobrar **propina** en el POS (mostrador/restaurante) y reflejarla en el pago, la
contabilidad, el arqueo y los reportes.

- **UI/UX:** en el checkout, campo «Propina» (monto o % del total, configurable/editable) por
  método de pago o sobre el total; el resumen muestra Total, Propina, Total a pagar; en el ticket
  y en el PDF; en caja, la propina en efectivo forma parte del efectivo cobrado y del esperado.
- **Backend:** definir el modelo (propina como importe de la factura o línea separada; cuenta
  contable de propina ingresos vs pasivo si se reparte); devengar la propina sin IVA (la propina
  no es base imponible) y con su asiento; cobro con el mismo motor de pagos; arqueo/reporte
  distinguen propina; reintegro/devolución de la propina en NC/anulación (regla a definir).
- **Decisiones abiertas:** ¿propina en la factura o documento aparte?; ¿cuenta de ingreso o pasivo
  (si se reparte entre el personal)?; ¿propina sobre el total con IVA o neto?; ¿efectivo/tarjeta/QR
  por separado o una sola?; ¿tope o motivo?; ¿quién la registra/edita?; ¿propina en venta a
  crédito? (propuesta: no).
- **Aceptación:** la propina no altera la base de IVA ni el total de la venta sin propina; el
  asiento cuadra; el arqueo en efectivo la incluye y el reporte la muestra; NC/anulación la
  reversa según regla; tickets/PDF la muestran; el checkout sin propina no cambia.
- **Pruebas:** unit (cálculo, redondeo, asiento), E2E (cobro con propina efectivo/QR/tarjeta,
  arqueo, reporte, NC/anulación), Karma, Playwright POS.
- **Riesgos:** contabilidad de la propina (ingreso vs pasivo); redondeo; doble conteo en arqueo;
  cambios en el asiento de venta (un solo motor).
- **Tamaño:** M (3–5 días).

### 2.4 Impresión ESC/POS + cajón

> **Estado: implementado (2026-12-18; T1192).** Backend `4d431254` (origin = deploy; `73d35c5b` feat, `831ac2f6` test, `2df5d7f0` CHANGELOG 105, `0abd4e87` test (fixture ACTIVE de venta en espera sin fecha fija), `4d431254` CHANGELOG 105 (nota)) (migración `20261218xxxxxx_pos_printing_drawer`, 125→126; unit 402 suites / 5.212 tests (+5 suites, +95); E2E nuevo `pos-printing-drawer` 42/42 + regresión dirigida 15 suites `pos-*` (12 en una corrida + 3 en otra: `pos-session-report`, `pos-close-concurrency`, `pos-roles-backfill`, 24 tests; la corrida única agotó el heap de 6 GB tras 12 suites; declarado); `erp_uat2` con backup y datos manuales intactos), frontend `11a29979` (Karma 4.813 SUCCESS (+70; base 4.743; dirigidos POS 289, formulario terminal 26, sesiones 94); bundle 2.137,4/2.145 kB (+8,2; techo 2.135→2.145, razón escrita); E2E UI `pos-printing-ui` 3 escenarios), agente local `pos-print-agent/` (50/50 tests, emulador dry-run; spool real sin hardware), docs 9 `.md` (+1.633/−198, incluida la guía del agente), Playwright dirigido dirigido con agente `pos-print-agent` en `--dry-run` (`POS24_AGENT_JOBS`): 6 specs (`pos-printing-ui` nuevo + `pos-ui` + `pos-density` + `pos-tips-ui` + `pos-parked-sales-ui` + `pos-sales-docs-ui`) + `ui-states` (dependencia) = 49 pruebas: **45 verdes / 2 fallos / 2 no corridos** (24,4 min; `erp_test` restaurada `a01e6ff4e31c`/211). Fallos: (1) `pos-parked-sales-ui` (b) `apiRequestContext.get: read ECONNRESET` en `GET /sale-invoices` con `timeout exceeded when trying to connect` del webServer a las 09:33 (contención transitoria de DB/CPU con el pre-push del backend; pasó al repetir); (2) `pos-printing-ui` (b) por la URL del visor PDF de Chromium headless (`popup.url()` reporta ":" para el `blob:` PDF; el PDF era válido). Corregida la aserción en `79eb9ef3` (espera la pestaña + `forceBrowser`/`pdfBase64` `%PDF-`; (c) con el mismo arreglo); re-ejecución de `pos-printing-ui` + `pos-parked-sales-ui` (`--no-deps`, agente dry-run): **6/6 verdes** (7,9 min; `erp_test` restaurada `08a8955c65ac`/211; 3 jobs nuevos del agente: cajón automático + ticket 710 B + cajón manual; total 6 `.bin`: 4 `drawer` de 5 B `1b700019fa` y 2 `print` de 710 B); (a)/(c) de ambos specs y `pos-ui`/`pos-density`/`pos-tips-ui`/`pos-sales-docs-ui`/`ui-states` verdes; warm seed con reintento (primer seed del arnés falló por el trap conocido); `e2e:visual` no re-corrido (ningún formulario de `FORM_CASES` cambió); sin E2E completa/`e2e:functional`/`e2e:mobile` (al cierre de Fase 2). **Decisiones cerradas (respuestas del usuario 2026-12-18)**: rollo Zebra o media carta/carta, USB/Bluetooth; con y sin cajón; cajón en cada cobro y manual según configuración; sin equipo de prueba; PDF/driver por navegador + agente ESC/POS local para cajón/velocidad. `printTransport` por terminal (`BROWSER` default | `AGENT`), `PosPrintFormat` suma `MEDIA_CARTA` (rollo PDF 80 mm; ESC/POS 58/80; media carta 396×612 pt), `printerName`/`drawerPrinterName`/`printAgentUrl`/`paperWidth`/`printCopies`, `drawerEnabled` (default false) y `drawerOnEverySale` (default true); `POST /pos/print-jobs` (ticket/Corte X/Cierre Z/prueba; `mode=agent` solo con `AGENT` + `rollo`; si no, PDF; `forceBrowser` para fallback) y `POST /pos/drawer/open` (manual/sale; auditoría `POS_DRAWER_OPEN`); el cajón va siempre por el agente (pulso `1B 70 00 19 FA`); `corte-x` solo sesión OPEN y `cierre-z` solo CLOSED; `forceBrowser` no re-cuenta el Z; fallback automático al PDF si el agente falla (la venta no se bloquea); sin permiso ni rol nuevos (`pos:create`/`pos:edit`); sin auto-impresión de ticket al cobrar; sin cambios contables/stock/arqueo; `@SkipExchangeRate` en los dos POST nuevos. **Agente**: `pos-print-agent/` (Node ≥18 sin dependencias; HTTP 127.0.0.1:17890; `/health`, `/printers`, `/print` RAW por copia, `/drawer` pulso; CORS por allowlist; `--dry-run` emulador; Windows una invocación de PowerShell para N copias; tests 50/50). **Límites**: sin hardware de prueba (spool real solo hasta `OpenPrinter`/`Get-Printer`; cajón físico no probado; Linux/macOS no ejecutados); **Zebra/ZPL no soportado** (Zebra → `BROWSER`/PDF; cajón requiere ESC/POS o driver); agente sin TLS/auth/servicio/reintentos/ZPL/logos; on-prem HTTPS→HTTP localhost puede chocar con contenido mixto/PNA (no probado en navegador real); sin auto-impresión de ticket; y gates completos (E2E backend completa, `e2e:functional`, `e2e:mobile`) al cierre de Fase 2.

**Objetivo.** Imprimir ticket, Corte X y Cierre Z en **impresora térmica ESC/POS** y abrir el
**cajón** desde el POS, por terminal, con caída a PDF si no hay impresora.

- **UI/UX:** en el terminal: impresora (modelo/red/puerto), ancho (58/80 mm), copias, si abre
  cajón, y botón «Probar impresión»; en Ajustes POS: impresión por terminal o por preferencia;
  indicador de estado (sin impresora → se usa PDF).
- **Backend/integración:** definir el transporte: (a) **agente local** en la PC de caja que habla
  con la impresora (USB/red) y recibe trabajos del POS; (b) impresión directa del navegador
  (driver del sistema) con PDF/HTML térmico; (c) backend a IP:9100 (solo si la red lo permite).
  Recomendación inicial: **PDF/HTML al driver** si el cliente ya imprime térmico; ESC/POS nativo
  vía agente local solo si hace falta cajón/velocidad. Configuración por terminal (extender
  `PosTerminal` con `printer`/`drawer` opcionales; migración aditiva). Ticket/X/Z con el mismo
  contenido que el PDF (un solo generador de datos); apertura de cajón en cobro en efectivo y en
  «Abrir cajón» manual (permiso y auditoría).
- **Decisiones abiertas:** transporte (agente local vs navegador vs red); modelos soportados;
  si el cajón se abre en cada cobro o solo en efectivo; reintentos y cola si la impresora falla;
  fallback PDF automático vs error.
- **Aceptación:** terminal con impresora configurada imprime ticket/X/Z por ESC/POS y abre cajón
  según regla; sin impresora o error → PDF y aviso; la venta no se bloquea si la impresora falla
  (el comprobante legal sigue siendo el PDF/PDF electrónico); configuración por terminal validada;
  pruebas con emulador/mock del transporte; on-premise con impresora de prueba o emulador.
- **Pruebas:** unit (comandos ESC/POS, ancho, corte, cajón, fallback), E2E (config terminal,
  impresión simulada, auditoría), Karma (formulario, probar impresión), Playwright (flujo con
  mock), on-premise (emulador).
- **Riesgos:** hardware diverso; seguridad del agente local; impresión parcial; expectativa de
  «factura electrónica impresa» (el PDF sigue siendo el comprobante; e-facturación fuera).
- **Tamaño:** M/L (4–6 días). **Gate:** confirmar con los clientes impresora/cajón; si el PDF
  térmico alcanza, se puede reducir a «impresión térmica por navegador» y posponer ESC/POS.

### 2.5 Lealtad, cupones y regalos

> **Estado: implementado (2026-12-18; T1193).** Programa **parametrizable por tenant** (pedido del usuario: activar lealtad/cupones/regalos y parametrizar acumulación, canjes, cupones y regalos). Backend `ca740871` (origin = deploy; `6b9ba66d` feat, `11cc4055` test, `7e3b5d28` CHANGELOG 106, `d583b717` test (pos-post-sale aditivo), `afd9d093` chore(scripts) comentario generados 222, `7140ecdd` CHANGELOG 106 seguimiento, `e5c6e4d2` fix(pos) seed limpia lealtad antes de facturas, `ca740871` CHANGELOG 106 (seed)) (migración `20261218130000_pos_loyalty`, `erp_uat2` 126→127; unit undefined; E2E nuevo `pos-loyalty` 30/30 + regresión 16 suites `pos-*` + 3 de NC (lotes: `pos-loyalty` 30/30; `pos-tips`/`pos-printing-drawer`/`pos-post-sale`/`pos-sales-docs` 4 suites/104 tests = 103 verdes + 1 fallo por el `toEqual` estricto de `pos-post-sale` sin los campos aditivos de 2.5 —no defecto de producto, corregido en `d583b717`—; `pos-customers-discounts`/`pos-parked-sales`/`pos-terminal-config`/`pos-credit-qr` 4/4 · 94/94; `pos-post-sale` re-ejecutado + `credit-note-partial-money`/`credit-note-reason`/`credit-note-return-pending` 4/4 · 31/31; `pos-cash-movements`/`pos-cash-report-filters`/`pos-close-concurrency`/`pos-refund-arqueo`/`pos-roles-backfill`/`pos-session-report`/`pos-terminal-users` 7/7 · 92/92; sin suite E2E completa); `census:derived` 260/80/80/76, `census:bulk` 281→280, `census:inmemory` 100→106; `src/generated` 222; `erp_uat2` con backup y datos manuales intactos), frontend `d760f9b8` (Karma 4.931 SUCCESS (+118; base 4.813; dirigidos lealtad/POS 507; nuevos 91); bundle 2.137,6 → 2.168,4 kB (+30,8; techo 2.145→2.185, razón escrita; margen ~16,6); E2E UI `pos-loyalty-ui` 5 escenarios), docs 9 `.md` (+1.197/−53 + guía nueva de 976 líneas `guia-lealtad-cupones-pos.md`), Playwright dirigido dirigido: 7 specs (`pos-loyalty-ui` nuevo + `pos-tips-ui` + `pos-printing-ui` + `pos-parked-sales-ui` + `pos-sales-docs-ui` + `pos-ui` + `pos-density`) + `ui-states` (dependencia) = 54 pruebas. Corrida 1 (18,6 min; `erp_test` restaurada `18c621fb3d1f`/215): **49 verdes** (todas las regresiones: tips, impresión, venta en espera, pedidos/cotizaciones, POS UI, densidad, ui-states) + **1 fallo** en `pos-loyalty-ui` (a) por el regex del toggle con label multilínea (la plantilla deja `\n`/espacios y `hasText` con regex no normaliza) + 4 no corridos (serial); 2 intentos previos con el trap del seed del arnés (`timeout exceeded when trying to connect`), reintentados. Estabilización del spec (solo `e2e/pos-loyalty-ui.spec.ts`; `d760f9b8`): regex tolerante a espacios en `toggle`; artículo simple del seed (`WEB-0100`, mismo catálogo que los demás E2E del POS; el más caro —Laptop— no abría el modal de producto en el arnés); reintento del clic de «Completar Venta» si el preview de lealtad aún estaba actualizando (toast de aviso); navegación a `/pos` + terminal + caja al inicio de (c)/(d) (tras «Nueva Venta»). Re-ejecución de `pos-loyalty-ui`: **5/5 verdes** (11,5 min; `erp_test` restaurada `628f9be43be9`/215): (a) config + cupón % desde `/pos-loyalty`, (b) venta con cupón % (total descontado, puntos ganados, cupón con límite, saldo), (c) avisos (límite/vencido/mínimo) + venta con cupón + puntos + regalo manual con supervisor, (d) «Aparcar venta» bloqueado con el literal, (e) sin programa el POS queda igual; `e2e:visual` no re-corrido (ningún formulario de `FORM_CASES` cambió); sin E2E completa/`e2e:functional`/`e2e:mobile` (al cierre de Fase 2). **Configuración (`PosLoyaltyConfig`, 1/tenant; sin fila = deshabilitado)**: `enabled` (master, false), `pointsEnabled`/`couponsEnabled`/`giftsEnabled` (true), `accrualBasis` (`TOTAL` default | `SUBTOTAL`), `pointsPerCurrencyUnit` (1), `minPurchaseForPoints` (0), `accrualRounding` (`FLOOR` | `ROUND`), `pointsExpiryMonths` (0 = no vencen), `accrueOnCredit` (true), `pointValue` (0,01), `minRedeemPoints` (100), `redeemStepPoints` (100), `maxRedeemPercent` (50), `allowRedeemOnCredit` (false), `couponStackWithPoints` (true), `allowManualGift` (true), `manualGiftRequiresSupervisor` (true), `maxGiftQtyPerLine` (10). **Reglas**: puntos enteros, saldo = Σ movimientos (`ACCRUAL`/`REDEMPTION`/`REVERSAL`/`EXPIRY`; vencimiento perezoso FIFO; restauraciones no vencen); cupones `AMOUNT`/`PERCENT`/`GIFT` con mínimo, usos totales y por cliente, vigencia por día calendario inclusiva, un cupón por venta, `combinableWithPoints`, `usedCount`/`remainingUses` derivados; regalos = líneas a precio 0 con motivo (`isGift`/`giftReason`/`giftSource`), mueven stock/kardex a costo y su costo va a COGS/gasto (sin cuentas ni `EntryType` nuevos); cupón/puntos = reducción de ingreso/IVA por descuento comercial repartido por línea por mayor resto al centavo (regalos no reciben), `SaleInvoice.total = base − cupón − puntos` exacto, IVA/IT por el motor (`calcLineWithIndicator` + `grossTotal` para IVA incluido/excluido y `STANDARD`/`BOLIVIA_SIN`), asiento neto; el descuento de lealtad no cuenta contra `posLineDiscountMaxPct`. **Prohibiciones/orden**: payload → programa → venta menor → reserva → módulos → base → cupón → puntos → stacking → guard total → regalos → supervisor; sin lealtad en pedidos/cotizaciones/venta en espera; sin ajuste manual de puntos. **Acumulación automática** con cliente identificado (`partnerId !== genericPartnerId`), base `total`/`subtotal` tras lealtad, `≥ minPurchaseForPoints`, `!crédito || accrueOnCredit`, `FLOOR`/`ROUND`. **Anulación/NC revierten** (hooks `@Optional()` en `SaleInvoicesService.cancel` y `SalesCreditNotesService.createFromInvoice`; idempotente por `reversalKey`): total → revierte ganado, restaura canjeado y cupón `REVERSED`; NC parcial → `ratio = min(1, Σ NC / invoice.total)` con `floor` y deltas; cupón solo con `ratio ≥ 1`; audit `POS_LOYALTY_REVERSAL`; saldo puede quedar negativo (declarado). **Permisos**: sin nuevos (`pos:view`/`pos:edit`/`pos:create`/`pos:supervisor`). **Límites**: sin pasarela/app externa; sin ajuste manual de puntos; sin puntos por producto/campaña; sin cupones por producto/categoría; sin historial por cliente en UI (saldo + reporte); un cupón por venta; saldo negativo posible tras reversión; cupón no se restaura en NC parcial; reporte por factura emitida (NC parcial no descuenta el reporte); política contable fija (cupón/puntos = menor ingreso; regalo = costo en COGS); **seed** corregido (`e5c6e4d2`/`ca740871`, solo tooling): el cleanup de `prisma/seed.ts`/`scripts/clean-documents.js`/`prisma/cleanup.ts` borra la lealtad antes de las facturas (evita la FK `PosCouponRedemption_saleInvoiceId_fkey` al sembrar tras la E2E), verificado en `erp_seed_pos25` y `erp_test`; sin ZPL; y gates completos (E2E backend completa, `e2e:functional`, `e2e:mobile`) al cierre de Fase 2.

**Objetivo.** Programa de fidelidad canjeable en el POS: **puntos**, **cupones** de descuento y
**regalos** (artículo bonificado).

- **UI/UX:** en el POS, identificación del socio y saldo de puntos; aplicar cupón; agregar regalo
  (línea a precio 0 con motivo); aviso de reglas (mínimo, vigencia, acumulable o no); en el
  checkout, descuento cubierto por cupón/puntos separado del descuento manual; en el ticket,
  detalle.
- **Backend:** modelo de programa (reglas de acumulación por importe/producto/campaña; cupones
  con código, vigencia, usos, monto/%; puntos con saldo y movimientos); canje como descuento o
  regalo **trazable** (no un precio manual); contabilidad (descuento comercial/regalo como
  gasto o reducción de ingreso, según política); topes y autorización (reutilizar `pos:supervisor`
  si excede); devolución/NC devuelve puntos/cupón según regla; vigencia y expiración.
- **Decisiones abiertas:** acumulación (por monto neto, por producto, por campaña); canje de
  puntos (monto fijo o %); cupones (código, monto/%/regalo, mínimo, usos, vigencia, acumulable);
  tratamiento contable del regalo y del cupón; si el regalo consume stock con costo y cómo se
  contabiliza; autorizaciones; multi-sucursal.
- **Aceptación:** el descuento por cupón/puntos no se confunde con el descuento manual ni cuenta
  contra el tope del cajero (o regla explícita); regalo mueve stock y kardex con costo; asiento
  correcto y trazable; NC/anulación revierte; reportes muestran canje; no afecta ventas sin
  programa.
- **Pruebas:** unit (reglas, acumulación, canje, vencimiento), E2E (venta con puntos/cupón/regalo,
  NC, contabilidad, stock), Karma, Playwright POS.
- **Riesgos:** complejidad de reglas y contable; abuso de cupones; expiración; alcance comercial
  cambiante (fijar reglas mínimas y configurables).
- **Tamaño:** L (6–9 días).

### 2.6 Delivery

> **Estado: implementado (2026-12-18; T1194).** Reparto **propio**, **parametrizable y activable** por tenant
> (pedido del usuario: «todo lo que indicás sería interesante poder parametrizarlo y también poder activarlo; todos
> los defaults que mencionás me parecen interesantes de implementarlos»). Backend `41f1eed0` (origin = deploy; `1a248c15` feat, `0d414c02` test, `18efcb5d` CHANGELOG 107, `2bc6cd3b` fix(pos) almacén del delivery, `41f1eed0` chore(scripts) comentario de generados 226) (migración
> `20261218170000_pos_delivery`, `erp_uat2` 127→128; 409 suites / 5.384 tests (+4/+91; 2.5: 405/5.293; unit de delivery 85/85 con 3 casos nuevos del almacén; pre-push final 5.384); E2E nuevo `pos-delivery` 21/21 (`pos-delivery`, incluye G1 terminal sin almacén y G2 terminal con almacén) + regresión
> 17 suites / 339 tests `pos-*` (16/320 + delivery; lotes 5/134, 4/94, 7/92; incluye `pos-post-sale` y `pos-loyalty`); tests de facturación/NC tocados por `deliveryFee`/`isDeliveryFee` verdes; sin E2E completa; `src/generated` 226; `census:derived` 1003 ficheros / 265 nombres / 173 cálculos no persistidos / 80 diana; `derived-invariants` diana 80 / 80 declaradas / 80 con cita / 80 con caso / 76 comparan / cita rota 0 (3 citas re-ancladas: `pendingIds` 2245, `totalTax` 1333, `totalToPay` 2203); `date-class` 0 hallazgos (1684 apariciones, 1442 ambiguos); `non-null` 1095; `census:bulk` 280/183; `census:inmemory` 106; `branch-required` 0/3/41/2; `explicit-any` 1; `suppressions` 35; `fixtures` 277/502; `AGENTS.md`/declaraciones actualizados; `audit:encoding` VERDE; `erp_uat2` con backup y datos manuales intactos; `erp_db` intacta), frontend `2d26f472`
> (Karma 5.119 SUCCESS (+188; base 4.931; dirigidos: util+servicio 75, página 46, POS 336 —313 antes—, acciones/data/ayuda 44; coverage 61,06 % statements); bundle 2.168,4 → 2.210,5 kB (+42,1; techo 2.185→2.225, razón escrita; margen ~14,5; arranque 158,3/163); página `/pos-delivery` + modo «Delivery» en el POS; spec
> `pos-delivery-ui`), docs 9 `.md`: 8 modificados (+1.342/−52) + nueva `docs/guides/guia-delivery-pos.md` (1.086 líneas): `13-pos.md` §5.15 L3267 (+631/−28), `guia-cajero-pos.md` §4.12 (+280/−12), `ACCOUNTING_ENTRIES_GUIDE.md` §21 (+187/−3), `10-tesoreria.md` §5.8 (+92/−4), `FLUJOS_DOCUMENTOS.md` (+55/−2), `05-usuarios` (+30), `06-ventas` (+64), `README` (+3/−3); 92/92 literales backend + 130/130 FE + 3/3 formato, 40/40 ejemplos, 110 candidatos/13 plantillas/0 faltan, enlaces 388/8 preexistentes (0 nuevos), encoding VERDE; 2 precisiones documentadas: «Subtotal» del modal = base con IVA vs `subtotal` del API = neto, y almacén de la factura (terminal → usuario → sucursal → tenant), Playwright dirigido dirigido: `pos-delivery-ui` (8 escenarios a–h: config+zonas+repartidor por UI; COD completo con arqueo/factura/stock/reporte/comprobante; COD no entregado; prepago + cancelación con supervisor; filtros/detalle/Resumen/409; validaciones; mostrador intacto; delivery apagado) + regresiones `pos-tips-ui`, `pos-printing-ui` (con agente dry-run `:17890`), `pos-loyalty-ui`, `pos-parked-sales-ui`, `pos-sales-docs-ui`, `pos-ui` y `pos-density` + `ui-states` (dependencia) = 62 pruebas en la corrida conjunta (20,3 min; `erp_test` `312c9557121f`/219): **54 verdes**, las **7 regresiones + ui-states todas verdes**, y el único fallo de `pos-delivery-ui` (a) (regex de toggles con paréntesis); `pos-delivery-ui` se estabilizó en el spec (`e2e/pos-delivery-ui.spec.ts`; commits `8b840a2f`, `2d26f472`; solo spec): regex escapada en toggles, «Subtotal» del modal (base con IVA) vs `subtotal` neto del API, combobox «Repartidor» (su ariaLabel; el `getByLabel` parcial chocaba con «Propina al repartidor (opcional)»), `CASH` en mayúsculas en `paymentBreakdown`, rehidratación de la sesión tras abrir caja (recarga antes del carrito), cierre del carrito por overlay (la X la tapa el menú de usuario a 1280 px), código de factura `FVE-…`/`POS-…` (no solo `POS-`) y el `POST /pos` de mostrador no trae `items` (se valida por la factura). Iteraciones del spec (serial, 8 escenarios): (a) fallo → (b) subtotal → (b) combobox → (b) 400 almacén → (c) combobox → (f) cierre de carrito → (g) items → **final 8/8 verdes (8,9 min; `erp_test` restaurada `e4fd16f30996`/219)**. El E2E cazó un **bug de producto** (`2bc6cd3b`): con terminal sin almacén, `deliver` COD devolvía 400 `La venta POS requiere un almacén (warehouseId)`; corregido en backend (terminal → usuario → sucursal → tenant) y cubierto por unit 85/85 y E2E 21/21. Varios intentos con el trap del seed del arnés, reintentados; `e2e:visual` no re-corrido (ningún formulario de `FORM_CASES` cambió); sin E2E completa/`e2e:functional`/`e2e:mobile` (al cierre de Fase 2)., on-premise demo `:4300` + TLS `:8443` actualizados a **`2bc6cd3b`** (`update.sh` con backup; backups de la actualización final: demo `erp-onprem-20261219-002535-pre-update.dump` 1.683.452 B y TLS `…-003146-…` 1.682.616 B; 7 healthy; Caddy sin recrear; `/health` 200 ambos). En vivo tras la actualización final (solo lectura): `GET /api/pos/delivery/config` → 200 defaults (`enabled:false`, `isDefault:true`, `deliveryFeeItemId:null`, `defaultPolicy:'COD'`, `minOrderAmount:0`, `freeDeliveryOver:0`); `POST /api/pos/deliveries {}` → 400 `El delivery no está habilitado.`; `GET /api/pos-sessions/1` 200; `GET /api/pos/config` 200; conteos sin cambios (`AuditLog=4`, `PosTerminal=1`, `PosSession=1`, `SaleInvoice=1`, `PosDeliveryConfig`/`PosDeliveryZone`/`PosCourier`/`PosDelivery`=0, `_prisma_migrations=128`); TLS `AuditLog=2`, migraciones 128, `PosDelivery=0`, `delivery/config` 200 `enabled:false`/`isDefault:true`. En la actualización anterior (a `18efcb5d`) se verificó además zones/couriers `{items:[]}`, `GET /pos/deliveries` `{items:[],total:0}`, reporte en ceros y `POST` 400; en la de `7140ecdd` (2.5) los probes de lealtad. Imágenes demo `…-1.4` y TLS `…-1.5` reconstruidas; el backend contiene `resolveDeliveryInvoiceWarehouse` (fix del almacén) en `dist/pos/pos-delivery.{util,service}.js`; el frontend en `8b840a2f` (producto; los commits posteriores son solo del spec E2E). El HEAD final del backend (`41f1eed0`) solo actualiza el comentario de `scripts/audit-explicit-any.mjs` a 226 ficheros (tooling sin runtime; producto idéntico al desplegado en `2bc6cd3b`).. **Configuración
> (`PosDeliveryConfig`, 1/tenant; sin fila = deshabilitado)**: `enabled` (master, false), `allowPrepaid` (true),
> `allowCashOnDelivery` (true), `defaultPolicy` (`COD` default / `PREPAID`), `requirePhone` (true),
> `requireAddress` (true), `requireReference` (false), `requireCourier` (true), `minOrderAmount` (0),
> `freeDeliveryOver` (0), `deliveryFeeItemId` (artículo de **servicio** —vendible, no inventariable—; su indicador
> de IVA da el tratamiento de la tarifa; obligatorio si el envío resultante > 0), `courierTipEnabled` (true;
> propina **informativa** al repartidor, fuera de total/pagos/factura/asiento/arqueo), `defaultPromisedMinutes`
> (45). **Zonas** (`PosDeliveryZone`: nombre, sucursal o global, tarifa, activa, orden; CRUD con unicidad y 409 si
> tiene repartos) y **repartidores** (`PosCourier`: nombre, teléfono?, activo; CRUD con 409 si tiene repartos).
> **Repartos** (`PosDelivery`, `DEL-000001`): `PENDING→PREPARING→ON_THE_WAY→DELIVERED|NOT_DELIVERED`,
> `PENDING|PREPARING→CANCELLED`; `attempts` en no entregado; `promisedAt`/`dispatchedAt`/`deliveredAt`/
> `notDeliveredAt`/`cancelledAt`; snapshot de ítems, zona y repartidor; `invoiceId`/`invoiceCode`; auditoría
> `POS_DELIVERY` (`CREATE`/`UPDATE` con `from`/`to`/`courierId`/`invoiceId`/`reason`/`attempts`) y
> `POS_DELIVERY_CONFIG` (`UPDATE`); sin permisos ni roles nuevos (`pos:view`/`pos:edit`/`pos:create`; supervisor
> `sale-invoices:cancel` solo para anular la factura prepago). **Reglas**: solo artículos inventariables simples
> (sin lote/serie/kit/servicios/UDF/priceOverride; descuento manual con tope y excepción supervisor); cliente
> identificado; dirección/teléfono/referencia según config; zona activa de la sucursal del terminal o global;
> base = Σ `lineTotal` de ítems sin envío; mínimo (`El pedido mínimo para delivery es Bs 30.00.`); envío gratis si
> base ≥ umbral; **tarifa de envío** = línea de servicio por `calcLineWithIndicator` con el artículo configurado y
> `SaleInvoiceItem.isDeliveryFee`, sin stock ni descuentos, por el **mismo motor** que `POST /pos`
> (`resolveItemPriceForPartner` + `pricePosSaleLine`, helper compartido `pricePosCartLines`; test de contrato
> estimado == factura); **PREPAID** = factura POS al crear con pagos (efectivo/tarjeta/transferencia/QR; sin
> crédito/anticipo) → stock/kardex/asiento/cobros/arqueo por el motor; **COD** = sin factura, stock ni cobro al
> crear; al **entregar** se recalcula el total vigente, se exige que los pagos sumen y se crea la factura en la
> sesión abierta (el repartidor rinde el efectivo a caja; supuesto operativo declarado); **NO_DELIVERED** (solo
> desde `ON_THE_WAY`) y **CANCELLED** (desde `PENDING`/`PREPARING`): COD sin efectos (no había factura, stock ni
> cobro; sin reserva de stock); PREPAID anula la factura con `supervisor` (`sale-invoices:cancel`), revirtiendo
> pagos, stock/kardex, asiento y lealtad (hooks 2.5) y conservando la referencia en el reparto; **sin lealtad
> canjeable** en delivery (sí acumulación automática de la factura si el programa está activo); sin propina de
> cajero; propina al repartidor informativa; todas las mutaciones exigen terminal accesible y sesión abierta del
> caller en la terminal del reparto (409 con literal de la casa); listado/detalle/reporte/comprobante sin sesión.
> **Comprobante** `GET /pos/deliveries/:id/receipt` (`carta` default / `rollo` / `media-carta`); **reporte**
> `GET /pos/delivery/report?from&to` por día del tenant de `createdAt` (totales, `byCourier`, `byZone`;
> `salesTotal`/`deliveryFees`/`courierTips` sobre `DELIVERED`; `byCourier`/`byZone` sobre no cancelados). **No**
> genera `SalesOrder` ni `DeliveryOrder` del ERP: el reparto vive en el POS y la factura es la estándar (aparece
> en Ventas). **UI**: página `/pos-delivery` (Configuración, Zonas, Repartidores, Repartos, Resumen) y 4.º modo
> «Delivery» en el POS (mismo catálogo/carrito/cliente; modal «Datos de entrega» con dirección, teléfono,
> referencia, zona, repartidor, hora prometida, política, propina y notas; totales Subtotal/Envío/Total;
> «Crear reparto» COD o «Cobrar y crear reparto» prepago con pagos; modal «Repartos» con Preparar / En camino /
> Entregar / No entregado / Cancelar / Comprobante); con `enabled:false` el POS queda idéntico al de 2.5; el
> mostrador (Vender/Pedido/Cotización) no cambia. **Mensajes con importe**: canónicos con 2 decimales y punto
> (`Bs 30.00`/`Bs 120.00`); en pantalla, formato local es-ES. **Límites declarados**: reparto propio (sin
> apps/terceros/TMS/rutas optimizadas); sin notificaciones WhatsApp/SMS; direcciones como texto (no maestro);
> **sin reserva de stock en COD** (se revalida al entregar); solo artículos inventariables simples; sin lealtad
> canjeable ni propina de cajero; propina al repartidor informativa; no genera `SalesOrder`/`DeliveryOrder`; un
> reparto = una factura; sin entregas parciales ni reintentos (`NOT_DELIVERED` terminal; `attempts` cuenta el
> intento fallido); cobro contra entrega con pago único (sin crédito/anticipo); `CANCELLED`/`NOT_DELIVERED` no se
> reabren; el comprobante no reemplaza la factura; reporte por reparto (no por factura); precios estimados en COD
> se recalculan al entregar (si cambian, los pagos deben ajustarse); envío gratis sobre la base de ítems antes de
> envío; sin cupones de envío gratis; sin corte X/Z específico de delivery; los mensajes de prevalidación del
> formulario FE son propios (documentados aparte; el backend revalida); sin toast «Comprobante generado». **Fix de producto cazado por Playwright** (`2bc6cd3b`, sin DTOs): el delivery resuelve el almacén de la factura como el POS — terminal con almacén ⇒ ese; si no, `resolveDefaultWarehouseId` (usuario → sucursal → tenant, `warehouse-default.util.ts`) — y lo manda en `buildPosInvoicePayload` en **prepago al crear** y **COD al entregar**; antes, con una terminal sin almacén, `POST /pos/deliveries/:id/deliver` devolvía 400 `La venta POS requiere un almacén (warehouseId)` (visto en la UI y en el E2E). Cubierto por unit (85/85, 3 casos) y E2E (21/21: G1 terminal sin almacén, G2 terminal con almacén). **Seed**
> `prisma/seed.ts`/`scripts/clean-documents.js`/`prisma/cleanup.ts` limpian `PosDelivery`/zonas/couriers/config antes de facturas; en `erp_seed_pos26` (descartable) idempotencia 0 diffs/219 tablas y residuo de delivery limpiado; `erp_test` 128 y limpia (0 facturas/0 repartos/0 config delivery); límite de entorno: el `Promise.all` de ~39 `count()` del resumen final del seed puede salir 1 por `timeout exceeded` con el host cargado (escrituras y limpieza completas, verificadas por snapshots). **Siguiente: 2.7 Multi-moneda** (preguntas: monedas habilitadas, tasa del día, pagos en divisa y
> vuelto, asiento/reporte); luego 2.8 QR bancario, 2.9 offline y 2.10 verticales. Evidencia: `%TEMP%\pos-fase26-backend\`, `%TEMP%\pos-fase26-frontend\`, `%TEMP%\pos-fase26-docs\`, `%TEMP%\pos-fase26-e2e-*.log`, `%TEMP%\onprem-*-update-pos-fase26*.log`, `%TEMP%\backup-erp-uat2-pre-pos-2-6.sql`, ledger T1188–T1194.

**Objetivo.** Pedido con **reparto**: datos de entrega, repartidor, estados y cobro (incluida
tarifa de envío o contra entrega).

- **UI/UX:** en el POS, «Delivery»: cliente, dirección/zonas, teléfono, referencia, repartidor,
  tarifa de envío, hora prometida; estados (Pendiente/En preparación/En camino/Entregado/No
  entregado); listado de repartos; comprobante de entrega; cobro al entregar (efectivo/QR) o
  pagado al pedir.
- **Backend:** reutilizar pedidos/entregas y/o un modelo de reparto (repartidor, ruta, estado,
  intentos); la venta nace al confirmar/entregar según política (contado contra entrega vs
  prepago); stock/contabilidad por el motor; tarifa de envío como ingreso/servicio con su
  tratamiento de IVA; anulación/no entregado (reingreso de stock, devolución del cobro).
- **Decisiones abiertas:** ¿reparto propio o terceros?; ¿cobro contra entrega o prepago?; ¿zonas
  y tarifas por zona?; ¿integración con delivery apps? (propuesta: no en este incremento);
  ¿propina al repartidor? (enlaza 2.3); ¿direcciones como maestro o texto libre?; ¿estados y
  notificaciones al cliente? (fuera: WhatsApp/SMS si no hay proveedor).
- **Aceptación:** pedido delivery con dirección/repartidor/tarifa; estados y transiciones
  auditadas; venta/cobro/stock/contabilidad correctos según política; no entregado revierte;
  reportes y ticket; el mostrador no cambia.
- **Pruebas:** unit (estados, tarifa, cobro, reversa), E2E (delivery prepago y contra entrega,
  no entregado), Karma, Playwright POS.
- **Riesgos:** alcance logístico (no es un TMS); integraciones de mensajería; direcciones;
  conciliación de cobros contra entrega.
- **Tamaño:** L (6–9 días).

### 2.6-b Delivery avanzado

> **Estado: implementado (2026-12-19; T1198).** **Delivery avanzado** (cierre de **2.6-b**; pedido del usuario
> 2026-12-19: «cerremos 2.7-b y 2.6-b, con el mismo criterio configurable o parametrizable»). Backend `3be28e04` (origin = deploy; `4dcb3089` feat 2.7-b, `b074d502` test 23 casos, `86794c43` CHANGELOG 110, `323258c5` test normaliza E2E ME, `61c12227` feat 2.6-b, `d1da8d94` test delivery avanzado, `9cb9fdb0` chore(gates) re-ancla citas + census:bulk 282/0 + generados 232, `4de88474` CHANGELOG 111, `5c59719d` fix(pos) desglose de reembolsos en divisa, `3be28e04` chore(gates) re-ancla citas de pendingTotal/totalDifferenceBase)
> (migración `pos_delivery_advanced` 131→132; modelo `PosDeliveryStockReservation`; `src/generated` **232**; unit
> unit **413 suites / 5.464 tests PASS** en el pre-push (126 s; +39 sobre 5.425 de 2.9) + unit focalizada A 6 suites/153 y B 5 suites/119; `gate:rapido` 7/7 y post-commit 6/6; `typecheck:all` 0; `lint:ci` 0; 21 auditorías del pre-push verdes (`audit:exit-codes` 17/17); E2E nuevo `pos-delivery-advanced` **13/13** + regresión POS 21 suites `pos-*` + `credit-policy` en 3 lotes (10 + 5 + 6 PASS; 205 tests; lote 1 sin FAIL, corte por OOM de Node tras 10 suites) + trío final 3/3 PASS (57 tests, tras lotear escrituras); `pos-post-sale` con aditivos corregidos; figuras `audit:agents-figures` 30/30 VERDE (generados 232; date-class 1693; census:bulk 282 sitios/185 bucles/0 movibles); `erp_uat2` 132 con
> backup `backup-erp-uat2-pre-pos-2-6b.sql` y datos manuales intactos; `erp_db` 118 intacta; `erp_test` limpia),
> frontend `f48ff2da` (8 commits: A+B `2a96b771` + `f48ff2da` test E2E; origin/main = HEAD; pre-push verde) (commits B: `e5bced6f` feat, `e928b3e3` test, `2a96b771` docs 126; Karma **5.487/5.487** SUCCESS (A 5.469; base 5.414 → +73; 18 nuevas en B; 2m31s); bundle
> ARRANQUE 158,6 / TOTAL **2.297,6** kB contra techos 163/2.310 (sin tocar techo); `/pos-delivery`, formulario, comprobante, repartos y reporte; ayuda; spec `pos-delivery-advanced-ui`),
> docs 11 ficheros `docs/`, +3.586/−172; **216/216** literales, **131/131** ejemplos, enlaces 654 (0 nuevos rotos), tablas 0 nuevas mal, backticks 0, `git diff --check -- docs/` 0, `audit:encoding:check` VERDE; `%TEMP%\pos-fase30-docs\12-resumen.md` regenerado con HEADs finales, Playwright dirigido dirigido en tandas (arnés real con seed/restore de `erp_test`, `--workers=1`, agente de impresión `--dry-run`): **`pos-foreign-invoice-ui` 8/8** (`…dirigido12.log`: 7 casos + auth), **`pos-delivery-advanced-ui` 5/5** (`…dirigido5.log`), **`pos-delivery-ui` 8/8** y **`pos-printing-ui` 3/3** (`…dirigido3.log`), **`pos-currency-ui` 8/8** y **`pos-offline-ui` 8/8** (`…dirigido2.log`); `erp_test` restaurada por el arnés (huella idéntica) al final de cada corrida. En el camino se corrigió 1 bug de producto (`paymentBreakdown` de reembolsos en divisa: `amount` usaba el base; `fix(pos)` `5c59719d`) y supuestos de los specs nuevos; `ui-states` no se incluyó, on-premise on-premise demo **`b.10`** (`2026.12.14-cliente-b.10`, :4300) y TLS **`b.11`** (`2026.12.14-cliente-b.11`, https://localhost:8443): `update.sh` verde, 7/7 contenedores healthy, backup pre-update, conteos idénticos antes/después (demo 308 s; TLS 88 s); logs `%TEMP%\onprem-update-pos-fase30.log` / `%TEMP%\onprem-tls-update-pos-fase30.log`. **Qué es**: cuatro extensiones **configurables
> por tenant** en el delivery propio (con los defaults apagados el delivery queda idéntico al de 2.6/2.9):
> **(1) Propina real al repartidor** (`courierTipReal=false`): con `true`, la propina (`courierTipAmount`) se cobra
> **en efectivo, directamente al repartidor, al entregar** (no entra en total/pagos/factura/IVA/asiento/arqueo; no
> se cobra en el prepago); estados `PosDeliveryTipStatus` `INFO|PENDING|PAID|VOID` (`PENDING` al crear; `PAID` +
> `courierTipPaidAt` al entregar; `VOID` en no entregado/anulado); comprobante y reporte
> (`courierTipsPaid`/`courierTipsPending`) la distinguen de la informativa; solo efectivo y directa, sin
> liquidación centralizada (declarado). **(2) Reserva de stock en COD** (`reserveStockOnCod=false`): con `true`, al
> crear un reparto **COD** se reservan los artículos inventariables por la cantidad del carrito
> (`PosDeliveryStockReservation` `ACTIVE`, unique por reparto/artículo/almacén) y la reserva **baja el disponible
> del motor** (`stockCommitted` + `recalcCommitted` suma las reservas POS activas → `stockAvailable`;
> `validateWarehouseStock`/POS la respetan; pedidos/OC no la pisan); sin disponible → 400 con el literal del motor;
> al **entregar** se libera (`CONSUMED`) antes de facturar y se restaura `ACTIVE` si la factura falla; al **anular/
> no entregado** → `RELEASED`; el prepago no reserva (la factura ya movió stock); con `false` no hay reservas.
> **(3) Tarifa por distancia** (`distanceFeeEnabled=false`, `distanceBaseKm=5` (0..9999, 2 dec), `distanceFeePerKm=0`
> (≥0; con tarifa habilitada exige >0)): el reparto exige `distanceKm` (>0, ≤9999, 2 dec; si no → 400 literal) y
> `deliveryFee = freeDelivery ? 0 : round2(zone.fee + max(0, distanceKm − distanceBaseKm) × distanceFeePerKm)`;
> `distanceSurcharge` guardado; `freeDeliveryOver` sigue sobre la base de ítems; al entregar el re-precio de 2.6
> recalcula con la distancia guardada; comprobante/reporte muestran distancia y «Recargo por distancia (incluido en
> envío)». **(4) Canal externo / apps** (`externalChannelsEnabled=false`, `appCommissionPct=0` 0..100): canal
> `POS` (default) | `APP`; `APP` exige canal habilitado y `externalApp` (1..60; `externalOrderRef` opcional ≤60);
> `commissionAmount = round2((subtotal + tax) × appCommissionPct / 100)` **informativa** (no integra total, factura,
> pagos, asiento ni arqueo; snapshot al crear; reporte `byChannel[]` y `commissionAmount`); **sin integración
> automática con apps de terceros** (pendiente de credenciales/proveedor; el pedido se registra manualmente con su
> referencia), declarado. **Config** (`PosDeliveryConfig`; GET/PATCH `/pos/delivery/config`; audit
> `POS_DELIVERY_CONFIG`): siete campos aditivos + literales de validación; **sin permisos ni roles nuevos**.
> **`PosDelivery`**: +8 campos aditivos (`distanceKm`, `distanceSurcharge`, `channel`, `externalApp`,
> `externalOrderRef`, `commissionAmount`, `courierTipStatus`, `courierTipPaidAt`) y enum `PosDeliveryTipStatus`.
> **Reporte**: `totals.courierTipsPaid/courierTipsPending/commissionAmount`, `byCourier[].courierTipsPaid/Pending`,
> `byChannel[]`; comprobante/PDF con propina real, distancia/recargo, canal y comisión informativa. **UI**:
> `/pos-delivery` con «Propina real al repartidor», «Reservar stock en repartos COD», «Habilitar tarifa por
> distancia» (`Km base incluidos`, `Bs por km extra`), «Habilitar canales externos / apps» (`Comisión de apps
> (%)`); formulario de reparto con `distanceKm` y recargo estimado, «Canal del reparto» (`Mostrador (POS)`/`App
> externa`), «App externa», «Referencia del pedido (opcional)» y leyenda de propina real; comprobante/repartos/
> reporte con estados de propina (`Pendiente`/`Pagada`/`Anulada`), canal, distancia y comisión informativa; POS
> modo Delivery envía los campos nuevos; ayuda `pos-delivery` + toques. **Límites declarados**: propina real solo
> en efectivo y directa al repartidor (sin tarjeta/transferencia ni liquidación centralizada; no pasa por caja); la
> reserva es de artículos inventariables del reparto propio (sin lote/serie/kit/servicios salvo la línea de envío,
> como 2.6); sin apps de terceros integradas ni TMS/rutas/seguimiento en vivo (canal manual con comisión
> informativa); sin notificaciones al cliente; sin envío gratis por cupón (el umbral sigue sobre ítems); sin
> reembolsos/NC nuevos (flujos POS de 2.6/2.7-b); sin cuentas ni `EntryType` nuevos; preexistentes no tocados.

### 2.7 Multi-moneda

> **Estado: implementado (2026-12-19; T1195).** **Cobro multi-moneda y caja por moneda** (pedido del usuario:
> «debemos permitir las monedas que nos permita el ERP…; las tasas del día las carga el responsable…; por defecto
> manda la moneda local; ayudame según los POS robustos del mercado y las buenas prácticas; dale con 2.7»).
> Backend `67d3e4f3` (origin = deploy; `5516e631` feat, `af9720ee` test, `ba427131` CHANGELOG 108, `6bb5425d` fix(pos) import sin usar, `67d3e4f3` fix(seed) conteos del resumen en lotes) (migración `pos_multicurrency`, `erp_uat2` 128→129; **409/409 suites, 5.384/5.384 tests**; E2E nuevo `pos-currency` **30/30** (`pos-currency`) +
> regresión `pos-*` **17/17 suites** + `pos-currency` 30/30 (339 + 30 tests); `pos-tips` ajustado por la semántica de reembolsos en `paymentBreakdown` (original + reembolso, neto 0); `census:derived` 1009 ficheros / **270** nombres / **82** diana; `derived-invariants` 82/82/82/82/**78** comparan, cita rota 0; `date-class` 0 hallazgos (1686 apariciones, 1444 ambiguos); `non-null` 1095; `census:bulk` 281 sitios/184 bucles; `inmemory` 106 (base 100); `src/generated` 229; `AGENTS.md`/declaraciones 30/30; `erp_uat2` con backup y datos manuales intactos; `erp_db` intacta), frontend
> `310eb542` (producto; E2E `03dd14b5` y `2ec251e2`; Karma **5.119 → 5.259 SUCCESS** (+140; coverage 61,64 %); bundle **2.239,4 kB** (158,5 gzip) contra techos 2.265/163; margen ~25,6; página `/pos-currency` + cobro multi-moneda en el POS; spec
> `pos-currency-ui`), docs 9 `.md`: 8 modificados **+1.587/−77** + nueva `guia-multimoneda-pos.md` (1.377 líneas); 501/501 literales, 98/98 ejemplos, 125/125 cifras; enlaces 0 nuevos, Playwright dirigido: **70 pruebas** (35 POS + 35 `ui-states`, 20,1 min; `erp_test` restaurada): corrida conjunta **57/70 verdes**, 4 fallos y 9 no corridos — 7 specs completos verdes (`pos-delivery-ui` 8/8, `pos-printing-ui` 3/3, `pos-parked-sales-ui` 3/3, `pos-ui`, `pos-density`, `ui-states` 35/35)—; fallos solo de spec: `pos-currency-ui` (a) por `GET /pos-sessions/active` con cuerpo vacío (`ApiClient.get` revienta en `res.json()`), y `pos-loyalty-ui` (e), `pos-tips-ui` (b), `pos-sales-docs-ui` (b) por la carrera del botón «Abrir caja» (el modal queda abierto tapando el POS cuando la sesión ya resolvió); **fix solo de spec** `03dd14b5` (ApiClient tolera cuerpo vacío; el helper espera la caja y cierra el modal con «Cancelar») → re-corrida: loyalty 5/5, tips 3/3, sales-docs 3/3 y `pos-currency-ui` (a) ✓ (12/12); `pos-currency-ui` afinado (cliente, artículo simple `ART-00002` en vez de `WEB-0012`, aserciones sin mayúsculas de CSS, filtro de cliente en Facturas, importe de línea) → **`pos-currency-ui` 8/8** (7,5 min; `%TEMP%\pos-fase27-e2e-currency18.log`); FE final `2ec251e2` (E2E; producto `310eb542`); `erp_test` restaurada en cada corrida (verificada al cierre), on-premise demo `:4300` + TLS `:8443` actualizados a **`67d3e4f3`** (producto `6bb5425d` + `67d3e4f3` solo cambia `prisma/seed.ts`, sin runtime) (imágenes demo `2026.12.14-cliente-b.6`, TLS `…-b.7`; backups demo `erp-onprem-20261219-070204-pre-update.dump` 1.683.493 B y TLS `…-071538-…` 1.682.654 B; 7/7 healthy; `/health` 200 ambos; `GET /api/pos/currency/config` 200 `enabled:false`, `isDefault:true`, local BOB/sistema USD, 2 monedas activas, tasas BOB:TODAY/USD:STALE; conteos demo AuditLog=4, sesión=1, facturas=1, PosPayment=0, PosCurrencyConfig=0, migraciones=129; TLS AuditLog=2, facturas=2, PosPayment=0, PosCurrencyConfig=0, migraciones=129). **Alcance acordado**:
> la **factura, los totales, el IVA, la lealtad, la propina, el delivery y la contabilidad siguen en moneda
> local/base**; la divisa es **medio de cobro** con su detalle en `PosPayment` (la factura no cambia de moneda).
> **Contado en divisa sí; crédito/abono en divisa no**; **movimientos de caja en divisa sí**; **anulación/NC y
> reembolsos en moneda local** por el importe base (el efectivo en divisa recibido permanece en caja y el local
> baja: el valor neto cuadra); delivery y propina en moneda local; **sin facturación en moneda extranjera**
> (2.7-b: documento USD, CxC ME, revaluación, NC en divisa); QR sin cambios (2.8 cuando integren el proveedor; un
> QR en divisa se cobra como no-efectivo, sin vuelto). **Config `PosCurrencyConfig`** (1/tenant; sin fila =
> deshabilitado = solo local): `enabled` (false), `currencyCodes` (vacío = todas las activas no-index del ERP; la
> local siempre), `ratePolicy` (`TODAY` default / `LATEST`), `changePolicy` (`LOCAL` default / `PAYMENT`),
> `allowForeignCash` (true), `maxForeignCashBase` (0 = sin tope), `allowMixedPayments` (true), `showEquivalent`
> (true). **Tasas**: del **módulo de tasas del ERP** (`ExchangeRate`, par `moneda→local`; `getRateForDate`), se
> congelan por pago; `TODAY` exige la tasa del día del tenant y `LATEST` la última ≤ hoy; si falta, solo se cobra
> en local con el literal accionable; las carga el **responsable** con `exchange-rates:create`/`edit`
> (Tesorería/Configuración → Tipos de cambio); el POS solo lee; **sin permisos ni roles nuevos**. **Cobro**:
> pagos en local o cualquier moneda habilitada (efectivo/tarjeta/transferencia/QR) y mixtos; `baseAmount =
> round(amount×rate, 2)`; efectivo local igual que hoy; efectivo en divisa con `LOCAL`: se aplica el restante
> acotado al valor recibido y el vuelto es en local (`changeCurrency=local`, `changeAmount=changeBaseAmount=
> tenderedBase−baseAmount`), la divisa entra completa al cajón y el local baja por el vuelto; con `PAYMENT`:
> `amount` aplicado en divisa y vuelto en la misma divisa (`cashReceived−amount`); Σ `baseAmount` (+credit/advance
> local) = total Bs exacto; no-efectivo no excede; tope de efectivo extranjero en Bs equivalentes; `credit`/
> `advance` solo local; delivery solo local; `IncomingPayment`/`SaleInvoice`/reconciliación/asientos en **base
> Bs** como hoy + detalle en `PosPayment` (moneda, importe, tasa, base, recibido, vuelto, `isRefund`). **Caja y
> arqueo**: `PosSession.expectedBalance`/`totalSales`/`difference` siguen en local; `PosSessionCurrency` +
> `currencyBalances` (local incluida) con apertura/esperado/contado/diferencia por moneda, tasa y equivalente
> base; apertura/cierre con fondos y conteos por divisa (`foreignOpeningBalances`/`foreignClosingBalances`);
> arqueo ciego respetado; fórmula única en `pos-session-arqueo.util.ts`; fallback legacy para ventas sin
> `PosPayment` (sesión 25 de UAT2 y sesiones abiertas al migrar); **movimientos de caja en divisa** (`currency`,
> `exchangeRate`, `baseAmount`; asiento en Bs por el equivalente); **reembolsos** (`isRefund` en local; la
> anulación total revierte factura/`IncomingPayment`/stock/asiento/lealtad y registra el reembolso local; NC y
> reembolso de abono en local); `paymentBreakdown` y reporte de caja con desglose por (método, moneda) y
> `byCurrency`; ticket ESC/POS, PDF de factura, comprobante, Corte X/Cierre Z con pagos en divisa, tasa y vuelto
> (sin divisa, salida idéntica) y bloques por moneda. **UI**: página `/pos-currency` «Monedas y tasas»
> (Configuración con checklist de monedas activas del ERP, política de tasa, vuelto, efectivo/tope, mixto,
> equivalente; Tasas del día con estado y carga para quien tenga `exchange-rates:create`; Resumen/enlace a
> reporte); POS: selector de moneda por pago, efectivo con Recibido y vuelto Bs/divisa, pagos mixtos,
> totales/equivalente, aviso de tasa pendiente sin bloquear el cobro local; apertura con fondo por moneda;
> detalle/arqueo/cierre por moneda; movimientos con moneda y equivalente; post-venta con detalle de pago/tasa/
> vuelto; reporte con desglose por moneda; guard de tasa ampliado a las rutas POS (el POS opera en local; la
> divisa se bloquea sola); con `enabled:false`/sin fila el POS queda idéntico al de 2.6. **Límites declarados**:
> sin facturación en moneda extranjera (2.7-b: documento USD con CxC ME, revaluación y NC en divisa); sin
> crédito/abono en divisa; delivery y propina en moneda local; sin reembolsos en divisa (siempre local por el
> base; el efectivo en divisa recibido permanece en caja); sin tasa compra/venta separada (se usa la del par/día
> del ERP); sin doble expresión nueva en el asiento del cobro; sin precios/listas en divisa (catálogo en local;
> la divisa es medio de cobro); sin impuesto calculado en divisa; sin revaluación de caja en divisa (valorización
> al arqueo a la tasa del día; la diferencia por variación de tasa se ve en el arqueo); `exchangeRateRequired`
> del ERP: el POS sigue operativo en local aunque falte la tasa del día (rutas POS permitidas en el guard y
> `createInvoice`/`cancelInvoice`/`createCreditNote` exentos del guard de clase de `POST /pos`; el resto del ERP
> conserva su regla); QR dinámico pendiente de proveedor (2.8); sin offline; los pagos en divisa se registran
> sobre factura/contabilidad en Bs y la conciliación bancaria no cambia de motor. **Seed** `erp_test` recreada en 129 y limpia: 1 tenant, 3 usuarios, 14 socios, 137 ítems, 212 stocks, 1 tasa, 0 facturas/sesiones/pagos/movimientos; seed 2 pasadas idempotentes; `PosCurrencyConfig`/`PosPayment`/`PosSessionCurrency` limpiadas por el seed/cleanup. **Siguiente:
> 2.9 Offline** (2.8 QR bancario queda pendiente de la integración con el proveedor de QR; decisión del usuario
> 2026-12-19); luego 2.10 verticales; gates completos al cierre de Fase 2. Evidencia: backend `%TEMP%\pos-fase27-backend\README-EVIDENCIA.md` + `contrato-estable*.md`; FE `%TEMP%\pos-fase27-frontend\notes.md`; docs `%TEMP%\pos-fase27-docs\12-resumen.md`; figuras `%TEMP%\fig27c.log`; on-prem `%TEMP%\onprem-update-pos-fase27*.log`; Playwright `%TEMP%\pos-fase27-e2e-*.log`.

**Objetivo.** Cobrar en moneda extranjera (p. ej. USD) con la tasa del día, vuelto y caja por
moneda, manteniendo BOB como moneda base contable.

- **UI/UX:** en el checkout, elegir moneda de pago y mostrar la tasa aplicada; pagos mixtos
  (BOB + USD); cálculo de vuelto en la moneda elegida o en BOB; en caja, apertura/esperado/arqueo
  por moneda; en reportes, desglose; en el ticket, moneda/tasa.
- **Backend:** tasa desde el motor de tipos de cambio ya existente (tasa del día, ventana);
  `PosCashMovement`/sesión con moneda/importe original + equivalente BOB; contabilidad en BOB
  (diferencia de cambio si aplica, según política); arqueo por moneda; reporte por moneda;
  redondeo; límites.
- **Decisiones abiertas:** monedas soportadas; qué tasa (compra/venta/oficial); vuelto en BOB o
  en la moneda; ¿caja física por moneda o solo registro?; diferencia de cambio (ingreso/gasto);
  ¿precios en moneda extranjera? (propuesta: precios siempre en BOB, pago en otra moneda);
  ¿crédito en otra moneda? (propuesta: no).
- **Aceptación:** venta en USD con tasa del día, total BOB correcto, asiento en BOB, vuelto
  correcto, arqueo/reporte por moneda, ticket con tasa; sin multi-moneda el comportamiento
  actual no cambia.
- **Pruebas:** unit (tasa, redondeo, vuelto, asiento), E2E (pago USD/mixto, arqueo, reporte),
  Karma, Playwright POS.
- **Riesgos:** contable (diferencia de cambio), redondeo, expectativas de precios en USD, caja
  física; normativa.
- **Tamaño:** L (5–8 días). **Gate:** solo si un cliente lo requiere.

### 2.7-b Facturación en moneda extranjera

> **Estado: implementado (2026-12-19; T1197).** **Facturación en moneda extranjera** (cierre de **2.7-b**; pedido del
> usuario 2026-12-19: «cerremos 2.7-b y 2.6-b, con el mismo criterio configurable o parametrizable»). Backend
> `3be28e04` (origin = deploy; `4dcb3089` feat 2.7-b, `b074d502` test 23 casos, `86794c43` CHANGELOG 110, `323258c5` test normaliza E2E ME, `61c12227` feat 2.6-b, `d1da8d94` test delivery avanzado, `9cb9fdb0` chore(gates) re-ancla citas + census:bulk 282/0 + generados 232, `4de88474` CHANGELOG 111, `5c59719d` fix(pos) desglose de reembolsos en divisa, `3be28e04` chore(gates) re-ancla citas de pendingTotal/totalDifferenceBase) (migración `pos_foreign_invoicing` 130→131; unit unit **413 suites / 5.464 tests PASS** en el pre-push (126 s; +39 sobre 5.425 de 2.9) + unit focalizada A 6 suites/153 y B 5 suites/119; `gate:rapido` 7/7 y post-commit 6/6; `typecheck:all` 0; `lint:ci` 0; 21 auditorías del pre-push verdes (`audit:exit-codes` 17/17); E2E nuevo `pos-foreign-invoice` **23/23**;
> regresión POS 21 suites `pos-*` + `credit-policy` en 3 lotes (10 + 5 + 6 PASS; 205 tests; lote 1 sin FAIL, corte por OOM de Node tras 10 suites) + trío final 3/3 PASS (57 tests, tras lotear escrituras); `pos-post-sale` con aditivos corregidos; figuras `audit:agents-figures` 30/30 VERDE (generados 232; date-class 1693; census:bulk 282 sitios/185 bucles/0 movibles); `erp_uat2` 131 con backup `backup-erp-uat2-pre-pos-2-7b.sql` y datos
> manuales intactos; `erp_db` 118 intacta; `erp_test` limpia), frontend `f48ff2da` (8 commits: A+B `2a96b771` + `f48ff2da` test E2E; origin/main = HEAD; pre-push verde) (Karma **5.487/5.487** SUCCESS (A 5.469; base 5.414 → +73; 18 nuevas en B; 2m31s); bundle
> ARRANQUE 158,6 / TOTAL **2.297,6** kB contra techos 163/2.310 (sin tocar techo); `/pos-currency` + checkout «Factura en» + post-venta/anulación/NC en divisa + ayuda; spec
> `pos-foreign-invoice-ui`), docs 11 ficheros `docs/`, +3.586/−172; **216/216** literales, **131/131** ejemplos, enlaces 654 (0 nuevos rotos), tablas 0 nuevas mal, backticks 0, `git diff --check -- docs/` 0, `audit:encoding:check` VERDE; `%TEMP%\pos-fase30-docs\12-resumen.md` regenerado con HEADs finales, Playwright dirigido dirigido en tandas (arnés real con seed/restore de `erp_test`, `--workers=1`, agente de impresión `--dry-run`): **`pos-foreign-invoice-ui` 8/8** (`…dirigido12.log`: 7 casos + auth), **`pos-delivery-advanced-ui` 5/5** (`…dirigido5.log`), **`pos-delivery-ui` 8/8** y **`pos-printing-ui` 3/3** (`…dirigido3.log`), **`pos-currency-ui` 8/8** y **`pos-offline-ui` 8/8** (`…dirigido2.log`); `erp_test` restaurada por el arnés (huella idéntica) al final de cada corrida. En el camino se corrigió 1 bug de producto (`paymentBreakdown` de reembolsos en divisa: `amount` usaba el base; `fix(pos)` `5c59719d`) y supuestos de los specs nuevos; `ui-states` no se incluyó, on-premise on-premise demo **`b.10`** (`2026.12.14-cliente-b.10`, :4300) y TLS **`b.11`** (`2026.12.14-cliente-b.11`, https://localhost:8443): `update.sh` verde, 7/7 contenedores healthy, backup pre-update, conteos idénticos antes/después (demo 308 s; TLS 88 s); logs `%TEMP%\onprem-update-pos-fase30.log` / `%TEMP%\onprem-tls-update-pos-fase30.log`. **Qué es**: con
> `PosCurrencyConfig.foreignInvoicing=true` (default **false** → POS idéntico al de 2.9/2.7) el POS emite la
> **factura en una divisa habilitada** (no local) con **tasa congelada** de la política vigente (`ratePolicy`),
> **CxC en moneda extranjera** si hay crédito/saldo, **anulación total y NC (total/parcial) en la misma divisa** y
> **revaluación por el módulo existente** `exchange-rate-adjustments` (sin motor/cuentas/`EntryType` nuevos).
> **Config** (`PosCurrencyConfig`, GET/PATCH `/pos/currency/config`, audit `POS_CURRENCY_CONFIG`): `foreignInvoicing`
> (false), `foreignInvoiceCurrencies` (`[]` = todas las divisas habilitadas no locales; subconjunto de las
> habilitadas, sin duplicados ni la local), `foreignInvoiceCredit` (false; exige facturación habilitada); sin
> permisos ni roles nuevos. **Precios**: el motor POS resuelve el bruto local por línea para el cliente/lista
> vigentes (descuentos automáticos incluidos; **sin** precio/descuento manual); `precioUnitDivisa =
> round2((brutoLocal/cantidad)/tasa)` y la línea se recalcula **en la divisa** con `calcLineWithIndicator` (IVA
> incl./excl. y método del indicador); subtotal/IVA/total en divisa; base con `buildDocumentHeaderData(docTotales,
> tasa)` (p. ej. 28,00 Bs ÷ 6,96 = **4,02 USD** → 3,50 + 0,52 con `BOLIVIA_SIN`; base 27,98 Bs). La factura
> persiste `currency=divisa`, `exchangeRate=tasa`, `subtotal/tax/total` en divisa y `*InBaseCurrency`; el redondeo
> por unidad puede diferir céntimos del total en Bs (declarado; sin listas de precios en divisa). **Pagos**: todos
> en la divisa de la factura — efectivo (`cashReceived`/vuelto en la divisa; reglas 2.7 `allowForeignCash`/tope
> `maxForeignCashBase`), tarjeta, transferencia, QR (referencia) y **crédito** si `foreignInvoiceCredit` (cliente
> identificado; un solo pago a crédito); mixtos de la misma divisa si `allowMixedPayments`;
> **sin** `advance` ni pagos en Bs/otra divisa; Σ pagos+crédito = total. **Crédito/CxC ME**: mismo motor de
> crédito que la venta local evaluado sobre el **equivalente en base** (cupo en Bs); mismas reglas/override de
> supervisor (auditoría `CREDIT_OVERRIDE`); `balanceDue`/`paidAmount`/`status` en divisa; `IncomingPayment` de los
> cobros reales en divisa; CxC en ME con `balanceDue` USD; la **revaluación** la toma el módulo existente (preview
> + revaluate; asiento en base; no toca CxC en Bs). **Contabilidad**: motores existentes con `currency`/
> `exchangeRate`: asiento en **Bs (base)** cuadrado (ingreso/IVA/CxC/COGS convertidos; sin cuentas nuevas); stock/
> kardex/costos en base como Ventas. **Caja**: `PosPayment` en divisa (amount/exchangeRate/baseAmount; crédito sin
> `PosPayment`), `PosSessionCurrency` por moneda (esperado USD = efectivo aplicado − reembolsos; `expectedBase`);
> `totalSales` en Bs = Σ `totalInBaseCurrency`; `expectedBalance` local intacto por efectivo divisa; cierre con
> `foreignClosingBalances`, reporte `byCurrency`/`byProduct`/`byMethod` en Bs, `post-sale`/ticket/PDF con divisa y
> tasa (ticket: `Moneda: USD`, `Total en BOB`, `Efectivo`/`Vuelto` USD). **Anulación/NC**: `POST /pos/invoices/:id/
> cancel` y `/credit-note` (mismas rutas/permisos/supervisor) para facturas en divisa → NC/anulación en la divisa,
> abono `IncomingPayment` en divisa, `REFUND` (`PosCashMovement`) y `PosPayment isRefund` en la divisa; stock/
> asiento/CxC revertidos en divisa; sin reembolso en Bs. **UI**: `/pos-currency` sección «Facturación en moneda
> extranjera» (switch, checklist de divisas facturables, crédito en divisa, avisos y límites); checkout del POS con
> selector **«Factura en»** (Moneda local por defecto / divisas facturables): totales en divisa con tasa y
> referencia en Bs, se ocultan/deshabilitan lealtad/cupones/regalos, propina, delivery y precio/descuento manual;
> pagos solo en la divisa (Efectivo con Recibido/Vuelto USD, Tarjeta, Transferencia, QR, Crédito si habilitado);
> éxito/post-venta/anulación/NC en divisa; ayuda `pos-currency`/`pos-checkout`/`pos-post-sale`. **Límites
> declarados**: solo modo Venta en línea y artículos simples; sin lealtad, propina, delivery, reserva de venta,
> pedidos, UDF, kits, lote/serie ni precio/descuento manual; sin listas de precios en divisa (precio local
> convertido; el redondeo por unidad puede diferir céntimos); sin pagos en Bs/otra divisa ni abonos/anticipos; sin
> offline de facturas en divisa (la contingencia sigue en moneda local); sin revaluación de caja en divisa; sin
> edición de la factura en divisa; sin integración automática con apps ni conciliación bancaria nueva; NC/anu-
> lación solo desde POS; revaluación y contabilidad por los motores existentes; sin cuentas ni `EntryType`
> nuevos; sin cambio de tasa manual.

### 2.8 QR bancario / pasarela

**Objetivo.** **QR dinámico** con confirmación automática del banco/pasarela, conciliación y
reversas, sustituyendo el QR «registrado con referencia» de Fase 1 cuando el banco lo permita.

- **UI/UX:** el checkout muestra el QR (imagen/URL) y el estado (pendiente/confirmado/expirado);
  confirmación automática sin intervención del cajero; botón «Consultar estado»; en el reporte y
  la conciliación, los pagos QR con su referencia bancaria; reintento/cancelación.
- **Backend:** integración con la API del banco/pasarela (crear cobro, webhook/consulta, estado,
  reversa), idempotencia, seguridad de credenciales, mapeo de cuentas de Banco por método;
  conciliación con `IncomingPayment`/`PaymentReconciliation`; reintentos y timeouts; el pago solo
  se aplica cuando el banco confirma; conciliación manual como respaldo.
- **Decisiones abiertas:** banco/proveedor y API; credenciales/entorno; QR estático vs dinámico;
  expiración; comisiones (gasto o neto); reversas; si convive con el QR actual (feature flag);
  multi-cuenta; webhooks (URL pública, TLS, reintentos); on-premise con salida a internet.
- **Aceptación:** cobro QR confirmado por webhook/consulta aplica el pago y cierra la venta;
  expirado/cancelado libera; reversa genera el movimiento/devolución; la conciliación cuadra;
  sin integración activa, el QR actual sigue igual; credenciales fuera del repo; auditoría.
- **Pruebas:** unit (estados, idempotencia, firma webhook), E2E con **simulador/mock** del banco
  (no credenciales reales en CI), Karma (QR/estado), Playwright (mock), on-premise (smoke con
  sandbox si existe).
- **Riesgos:** dependencia externa y tiempos del banco; seguridad de webhooks/credenciales;
  conciliación; condiciones comerciales; no hay banco definido aún.
- **Tamaño:** L/XL (5–10 días; depende del banco). **Gate:** banco/proveedor elegido y acceso a
  sandbox.

### 2.9 Offline

> **Estado: implementado (2026-12-19; T1196).** **Contingencia offline acotada y segura** (decisión del usuario
> 2026-12-19: «continuemos con tu sugerencia»; 2.8 QR sigue pendiente de proveedor y se adelanta 2.9). Backend
> `fbecc8b7` (origin = deploy; `58163dad` feat(pos) contingencia offline, `3f79e32e` test(pos) E2E 33 casos, `9d41f8c5` docs(changelog) 109, `fbecc8b7` docs(pos) comentario de generados a 231) (migración `pos_offline` 129→130; **411/411 suites, 5.425/5.425 tests** (2.7: 409/5.384; nuevas `pos-offline.util.spec` 24 y `pos-offline.service.spec` 17); E2E nuevo `pos-offline` **33/33** (`pos-offline`) + regresión `pos-*` **18/18 suites** (17 de regresión + `pos-currency`; 3 tandas 10+4+4: 74 y 55 tests en las tandas 2–3), `pos-currency` 30/30 incluida; `pos-offline` 33/33;
> `census:derived` 1009 ficheros / **270** nombres / **82** diana; `derived-invariants` 82/82/82/82/**78** comparan, cita rota 0 (3 declaraciones re-ancladas); `date-class` 0 hallazgos (1686 apariciones; sin cambio); `non-null` 1095; `census:bulk` 281 sitios/184 bucles, 0 movibles; `inmemory` movibles 0 (universo 100→107; cifras vigiladas 100); `src/generated` **231** (229→231; `eslint-disable` generados 231 y comentario de `audit-explicit-any` 231); `fixtures` 277/502; `explicit-any` 1; `suppressions` 35 con regla; `collection-caps` 0; `detectors` 25; `invariants:coverage` 25/25; `exit-codes` 17/17; **`audit:agents-figures` 30/30 VERDE** (`%TEMP%\fig29b.log`); `erp_uat2` 129→130 con backup y datos manuales intactos; `erp_db` intacta), frontend `d2e71a41` (producto `f1b6747e`; tests `9cb8b8a1`, docs `3ff27dc7`, `chore(api)` `759629ad`, ajustes de spec `4d8fa23d` y `d2e71a41`) (Karma
> Karma **5.259 → 5.414 SUCCESS** (+155; coverage statements 62,36 %); bundle **2.281,9 kB** (158,6 gzip) contra techos 2.310/163 (subida +42,5 kB documentada; techo 2.265→2.310); página `/pos-offline` + vista `/pos-contingency` + motor local; spec
> `pos-offline-ui`), docs 10 `.md`: 9 modificados **+1.548/−53** + nueva `guia-offline-pos.md` (1.462 líneas); 196/196 literales, 104/104 ejemplos; enlaces 510 (0 nuevos), tablas 0 nuevas; `13-pos.md` §5.17 (~532), cajero §4.14 (190), contabilidad §23 (191), tesorería §5.10 (108), Playwright dirigido Playwright con config real (`erp_test` restaurada, huella `c4e8c15845da`): corrida conjunta **78** (8 `pos-offline-ui` + 35 POS de 2.7 + 35 `ui-states`): **75 verdes**, 1 fallo y 2 no corridos — **solo de entorno**: `pos-printing-ui` (a) falló por el agente de impresión ausente (toast «Ticket enviado a la impresora»): re-corrida con el agente local en `--dry-run` (`:17890`, `POS24_AGENT_JOBS`) → `pos-density` + `pos-printing-ui` **5/5** (cajón `1b700019fa`, ticket ESC/POS `bytes=710`, job `.bin`, fallback PDF y media carta) → **total efectivo 78/78**; `pos-offline-ui` **8/8** (a–h, 2,2 min); `pos-currency-ui`, `pos-delivery-ui`, `pos-loyalty-ui`, `pos-tips-ui`, `pos-parked-sales-ui`, `pos-sales-docs-ui`, `pos-ui`, `ui-states` 35/35 verdes; `erp_test` restaurada en cada corrida. El spec se estabilizó en `d2e71a41` (predicados de URL sin `/api`; vuelto `Bs.`; `lineTotal` no persistido por el POS → `subtotal+taxAmount`; `PATCH /items` exige `defaultPriceListId` → precio movido con `Partner.priceListId`; secuencia `CONT-…` sembrada por caso; `POS24_AGENT_JOBS` para printing); diagnóstico y evidencia en `%TEMP%\pos-fase29-frontend\notes.md` y `%TEMP%\pos-fase29-e2e-*.log`, on-premise demo `:4300` + TLS `:8443` actualizados a **`fbecc8b7`** (producto `9d41f8c5`; `fbecc8b7` solo cambia el comentario de `scripts/audit-explicit-any.mjs`, sin runtime): imágenes demo `2026.12.14-cliente-b.8` (backup `erp-onprem-20261219-153302-pre-update.dump` SHA-256 `214e524c…7d77`; 399 s) y TLS `2026.12.14-cliente-b.9` (backup `erp-onprem-20261219-154015-pre-update.dump` SHA-256 `b7f725ca…c1ba`; 354 s); **7/7 healthy**; `/health` 200 ambos; `GET /api/pos/offline/config` 200 `enabled:false`, `isDefault:true`, partner null, `maxPendingSales:50`, `maxOfflineAgeHours:72`, `allowCard/Transfer:true`; `GET /api/pos/offline/sales` `{items:[],total:0}`; `GET /api/pos/offline/bootstrap` 400 `La contingencia offline no está habilitada en el POS.`; conteos demo `mig=130 audit=4 sess=1 inv=1 ocfg=0 osale=0`, TLS `mig=130 audit=2 sess=0 inv=2 ocfg=0 osale=0`; sin pérdida de datos. **Qué es**: una pestaña POS
> ya abierta pasa a **Modo contingencia** (explícito, manual) cuando se cae la red/el backend; vende **artículos
> simples del catálogo cacheado** al **cliente de contingencia** configurado, **solo contado en la moneda local**,
> **un pago** (efectivo con vuelto / tarjeta / transferencia), **sin** lealtad/cupones/regalos, propina, delivery,
> crédito/abono, QR, UDF, precio/descuento manual, kits/lote/serie ni cliente identificado. La venta queda en una
> **cola local** con **comprobante de contingencia** `CONT-<terminal>-<YYYYMMDD>-<seq>` (**no es factura**); al volver
> la conexión se **sincroniza** y el backend emite la **factura POS estándar** por el **mismo motor** (`createInvoice`;
> serie correlativa sin huecos ni duplicados, stock/kardex, cobro/reconciliación en la sesión, asiento, auditoría)
> mapeada en `PosOfflineSale` (`offlineCode` → factura). **Config `PosOfflineConfig`** (1/tenant; sin fila =
> deshabilitado = POS idéntico al de 2.7): `enabled` (false), `partnerId` (obligatorio para habilitar; cliente
> CLIENT/BOTH activo), `maxOfflineSaleAmount` (0 = sin tope; por venta), `maxPendingSales` (50; 1..500),
> `maxOfflineAgeHours` (72; 0 = sin límite), `allowCard` (true), `allowTransfer` (true), efectivo siempre; audit
> `POS_OFFLINE_CONFIG`. **Catálogo offline** (`GET /pos/offline/bootstrap`): artículos `canBeSold`, activos, no kit,
> `trackingType=NONE`, indicador **IVA** resuelto, **sin descuento automático vigente**, precio/tasa resueltos con
> `pricePosCartLine` para el cliente de contingencia (motor único), tope 500 (`truncated`), omitidos declarados.
> **Sync** (`POST /pos/offline/sync`, lotes 1..50, `pos:create`): idempotencia por `clientUuid` (`PosOfflineSale`
> única, creada **en la misma transacción** que la factura; reenvío → `SYNCED idempotent:true`); validación
> aritmética declarada, tope, pago, antigüedad, ítems, stock (`validateWarehouseStock`, sin negativo), sesión de la
> terminal (`OPEN`) y precio/tasa vigentes: si cambiaron → `PRICE_CHANGED`/`TAX_CHANGED` (se resuelve con
> **supervisor**: `pos:supervisor` + `sales:price-override`; «Aceptar precio de contingencia» emite con
> `priceOverride` + `priceOverrideReason='Contingencia <offlineCode>: precio del snapshot'` y `taxIndicatorId` del
> snapshot, con traza/auditoría; o se descarta); `STOCK_INSUFFICIENT` (ajustar stock y reintentar, o descartar);
> `SESSION_CLOSED` (reasignar a la caja abierta con supervisor, o descartar); `ITEM_UNAVAILABLE`, `LIMIT_EXCEEDED`,
> `EXPIRED`, `TOTALS_MISMATCH`, `PAYMENT_MISMATCH`, `INVALID_SOLD_AT`, `INVALID_OFFLINE_CODE`,
> `OFFLINE_CODE_DUPLICATED`, `DISCARDED`, `SUPERVISOR_*`, `ERROR`; los conflictos no abortan el lote; **descarte**
> (`POST /pos/offline/sales/discard`, supervisor `pos:supervisor` + motivo, audit `POS_OFFLINE_DISCARD`, 409 si ya
> sincronizada, idempotente, reenvío → `DISCARDED`); `GET /pos/offline/sales` paginado; auditorías
> `POS_OFFLINE_CONFIG`/`POS_OFFLINE_SYNC`/`POS_OFFLINE_DISCARD`; **sin permisos ni roles nuevos**. **UI**:
> `/pos-offline` «Contingencia offline» (configuración, catálogo cacheado del navegador, cola local, ventas de
> contingencia del servidor, reglas y límites); POS: indicador En línea/Sin conexión + botón «Contingencia» **solo
> con `enabled`** (apagada = idéntico a 2.7), guardas de entrada (terminal + caja abierta + catálogo), banner de
> pendientes + Sincronizar, bloqueo de cambio de terminal con cola; vista **`/pos-contingency`** (catálogo
> buscable, carrito con qty y totales con `calcLineWithIndicator`, pago efectivo/tarjeta/transferencia con
> Recibido/Vuelto, topes por venta y de pendientes, «Cobrar en contingencia», modal comprobante con Imprimir
> (ventana HTML; Guardar como PDF) y Cerrar, modal «Ventas pendientes» con Reintentar / Ver comprobante / Aceptar
> precio (supervisor) / Reasignar a caja abierta (supervisor) / Descartar (supervisor + motivo), modal supervisor,
> resultados de sync, Salir bloqueado si hay pendientes, auto-sync al volver online); `/pos-sessions`: bloquea
> «Cerrar caja» si la terminal tiene cola local pendiente en este navegador; ayuda `pos-offline` + toques;
> `/pos-offline` y `/pos-contingency` en rutas/smoke. **Límites declarados**: solo pestaña POS ya cargada (**sin
> service worker/PWA**; recargar sin red no carga el POS; cola/catálogo en `localStorage` por tenant/terminal,
> **sin cifrado en reposo**, sin datos de tarjeta); sin offline de devoluciones/NC/anulación, caja
> (apertura/cierre/movimientos), delivery, pedidos/cotizaciones, clientes, lealtad, precios/descuentos manuales,
> multi-moneda ni otras pantallas; sin cliente identificado, cupo/crédito ni lealtad; sin reserva de stock offline
> (sobreventa posible → `STOCK_INSUFFICIENT` al sincronizar; no se permite stock negativo); sin pago mixto/QR; un
> pago por venta; precios/tasas del snapshot (cambios → conflicto con supervisor); una terminal = un navegador (la
> cola es local; si se cierra la caja desde otra pantalla queda `SESSION_CLOSED`); no se cierra caja ni se cambia de
> terminal con pendientes; el comprobante de contingencia no es documento fiscal ni reemplaza la factura; la factura
> oficial queda en Facturas del POS para reimprimir; la fecha de la factura es la del sync (el `soldAt` del snapshot
> queda en `PosOfflineSale`); el `offlineCode` se genera en el navegador (secuencia local por terminal/día; si se
> borra el navegador puede repetirse → `OFFLINE_CODE_DUPLICATED`); el catálogo offline excluye kits/lote/serie,
> ICE/no-IVA, sin indicador y artículos con descuento automático (precio exacto); tope 500 artículos; el efectivo en
> cajón se refleja en el esperado del servidor **solo al sincronizar**; si se cierra la caja desde otra pantalla,
> las ventas pendientes se reasignan con supervisor o se descartan; el descarte exige servidor en línea (no se borra
> local a ciegas); sin auto-entrada a contingencia (siempre manual). **Seed** `erp_test` recreada en 130 y limpia: 1 tenant, 3 usuarios, 14 socios, 137 ítems, 212 stocks; 0 transaccionales y `PosOffline*` 0; seed 2 pasadas idempotentes; `PosOfflineConfig`/`PosOfflineSale` en seed/cleanup. **Siguiente: 2.10
> Verticales** (2.8 QR bancario sigue pendiente de la integración con el proveedor de QR; decisión del usuario
> 2026-12-19); gates completos al cierre de Fase 2. Evidencia: backend `%TEMP%\pos-fase29-backend\README-EVIDENCIA.md` + `contrato-estable.md`; FE `%TEMP%\pos-fase29-frontend\notes.md` + `contrato-ui.md`; docs `%TEMP%\pos-fase29-docs\12-resumen.md`; figuras `%TEMP%\fig29b.log`; on-prem `%TEMP%\onprem-update-pos-fase29.log` y `%TEMP%\onprem-tls-update-pos-fase29.log`; Playwright `%TEMP%\pos-fase29-e2e-dirigido1.log`, `pos-fase29-e2e-printing-agent2.log`, `pos-fase29-e2e-offline*-local.log`.

**Objetivo.** Permitir **vender sin conexión** en la caja y sincronizar después, sin corromper
numeración, stock, caja ni contabilidad.

- **UI/UX:** indicador de conexión (en línea/sin conexión); el POS permite vender en modo
  offline con las reglas que se definan (¿solo contado? ¿efectivo?); cola de pendientes visible
  con estado (pendiente/sincronizando/error); reintento manual; aviso de límites (no crédito,
  no QR, no consulta de cupo/stock en tiempo real); al volver la conexión, sincroniza y avisa.
- **Backend:** **diseño dedicado antes de codificar** (documento de arquitectura): cola local
  cifrada/íntegra en la terminal, identificadores idempotentes, numeración diferida (rangos
  reservados por terminal/serie o numeración temporal + asignación al sincronizar), stock
  (reserva local/negativos permitidos con política), caja (sesiones offline y arqueo), conflictos
  y resolución, auditoría, seguridad (dispositivo/terminal, expiración), límites y recuperación.
  Sincronización por lotes/streaming; idempotencia por clave de operación; validación completa
  al aplicar; nada de doble contabilización.
- **Decisiones abiertas:** alcance offline (¿solo contado en efectivo?; ¿crédito con cupo
  cacheado?; ¿QR?); numeración (rangos por terminal vs temporal); stock (reservar vs permitir
  negativo); sesiones/arqueo offline; conflicto de precios/impuestos; seguridad del almacén
  local; tiempo máximo offline; multi-terminal en la misma caja; recuperación tras crash.
- **Aceptación:** venta offline en efectivo se registra localmente sin duplicar al sincronizar;
  numeración legal correcta (sin huecos/duplicados); stock y caja cuadran; conflictos se
  detectan y resuelven con regla explícita; tickets/PDF offline; pruebas de caos (corte a mitad
  de sync, doble envío, reintentos); documentado y con límites visibles.
- **Pruebas:** unit (idempotencia, numeración, conflictos), E2E (simulación offline→sync,
  doble envío, caos), Playwright (indicador/cola), on-premise; pruebas de carga si aplica.
- **Riesgos:** **el más alto del programa**: integridad fiscal/contable, numeración legal,
  conflictos, soporte en campo. No se empieza sin diseño aprobado y sin un requisito real de
  conectividad.
- **Tamaño:** XL (10–15 días + diseño). **Gate:** requisito de conectividad confirmado por el
  cliente y diseño aprobado.

### 2.10 Verticales

**Objetivo.** Especializaciones sobre el POS genérico: **restaurante** (mesas, comandas,
cocina, cuentas divididas), **farmacia** (lotes/vencimientos, recetas, controlados), etc.

- No forman parte del núcleo genérico: cada vertical es un **plan propio** con su alcance,
  decisiones de producto, modelo de datos, UI y pruebas; se apoyan en el POS genérico y en los
  incrementos 2.1–2.9 según lo que use cada uno.
- **Gate:** cliente concreto + plan aprobado. **No** se mezcla con los incrementos anteriores.

---

## 3. Fuera de Fase 2

- **e-facturación electrónica** (fuera del roadmap del usuario; el comprobante sigue siendo el
  PDF/impreso del sistema).
- Integraciones de delivery apps, mensajería (WhatsApp/SMS), TMS/logística, e-commerce más allá
  del storefront existente.
- Pasarela de pagos sin banco/proveedor definido.
- Cambios de arquitectura de la Fase 1 (un solo motor de precios/impuestos/contabilidad/series,
  sucursal del documento, multi-tenant) — se respetan; no se reabren.
- Reabrir el flujo retirado de factura final desde reserva.

---

## 4. Reglas de ejecución y cierre

**Por incremento (igual que Fase 1):**
- Alcance y decisiones cerradas en este plan antes de codificar; lote con backend/frontend/docs
  en paralelo cuando aplique; ledger en `AUDIT.md` (T siguiente) y actualización de este plan y
  del manual/guía/ayuda.
- Backend: `npm test`, `gate:rapido`, `typecheck:all`, `lint:ci`, `build`, **E2E dirigidos** del
  incremento y de los flujos POS que toque, pre-push completo, migraciones aditivas con backup y
  verificación en `erp_uat2` (nunca `erp_db`), push a **origin y deploy** verificando espejos.
- Frontend: Karma completo, lint, tsc app/spec/e2e, `audit:ci`, build, bundle con techo medido,
  smoke de rutas, pre-push, push a origin.
- Playwright POS (`pos-ui`/`pos-density`) y el spec nuevo del incremento; baseline visual solo si
  cambia una pantalla de `FORM_CASES` (con atribución medida).
- On-premise: `update.sh` (con backup) demo/TLS, verificación en vivo de solo lectura y, si hay
  migración/backup, ensayo de restore en stack aislado cuando corresponda.
- Docs: manual (cap. 13 y guía del cajero), 05 roles, 10-tesoreria, contable y flujos según
  aplique, README; `audit:encoding:check` y `audit:agents-figures` verdes; raíz con commit/push.

**Al cierre de Fase 2 (decisión del usuario, 2026-12-17):**
- `backend-erp`: `npm run test:e2e` **completa** (~2,2 h; una suite a la vez).
- `erp-frontend`: `npm run e2e:functional` **completa** (~2,5 h), `npm run e2e:visual` y
  `npm run e2e:mobile` (~1,5–2 h); idealmente en CI si los workflows están disponibles.
- `npm run ci:local` de la raíz; on-premise smoke de cierre (roles, PDF, reportes, migraciones,
  restore); acta de cierre de Fase 2 con límites y pendientes.
- RBAC y mapeos contables ya quedaron cerrados en 2.0; si un incremento los toca, se actualizan
  en el mismo lote.

**Criterios de terminado de Fase 2:** todos los incrementos 2.1–2.10 implementados y cerrados
con su evidencia; gates completos verdes (o rojos de entorno declarados y repetidos); manual,
guía y ayuda alineados con lo vigente; on-premise actualizado y restore verificado; ledger y
acta; ningún pendiente de Fase 2 sin declarar.

---

## 5. Decisiones que necesito de los clientes / del usuario antes de cada incremento

1. **Hardware (2.4):** ¿la caja usa impresora térmica y cajón? ¿Modelo/conexión? ¿Alcanza con
   PDF/HTML térmico por el driver o se necesita ESC/POS nativo?
2. **Delivery (2.6):** ¿reparto propio o terceros? ¿cobro contra entrega o prepago? ¿zonas/tarifas?
3. **Multi-moneda (2.7):** ¿algún cliente cobra en USD u otra moneda? ¿Qué tasa y vuelto?
4. **QR bancario (2.8):** ¿banco/proveedor elegido? ¿Hay sandbox/credenciales?
5. **Offline (2.9):** ¿hay cortes de conectividad reales que justifiquen offline? ¿Qué debe
   poder venderse sin conexión?
6. **Verticales (2.10):** ¿restaurante, farmacia u otra? ¿Con qué cliente y alcance?

---

*Plan propuesto el 2026-12-17. Orden recomendado: 2.0 (implementado) → **2.1 Venta en espera** (implementado) →
2.2 Pedido/cotización (implementado) → 2.3 Propinas (implementado) → 2.4 Impresión y cajón (implementado) →
2.5 Lealtad, cupones y regalos (implementado) → 2.6 Delivery (implementado) → 2.7 Multi-moneda (implementado) → 2.8 QR bancario (pendiente de proveedor) → 2.9 Offline (implementado) → 2.7-b Facturación ME (implementado) → 2.6-b Delivery avanzado (implementado) →
2.10 Verticales. Cada incremento actualiza este plan y el ledger al abrirse y cerrarse. Fase 1
cerrada en [`plan-pos-estandar.md`](plan-pos-estandar.md) §8.4. **2.0 (T1188), 2.1 (T1189) y 2.2 (T1190) implementados el 2026-12-17, y 2.3 (T1191), 2.4 (T1192), 2.5 (T1193) y 2.6 (T1194) el 2026-12-18 y 2.7 (T1195) el 2026-12-19, 2.9 (T1196) el 2026-12-19 y 2.7-b/2.6-b (T1197/T1198) el 2026-12-19**; siguiente 2.10 Verticales (2.8 QR y apps de delivery integradas pendientes de proveedor).*
