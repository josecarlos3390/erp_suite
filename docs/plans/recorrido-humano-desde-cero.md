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

## Criterio de terminado

- [ ] Todos los hitos de abajo en verde, con su captura.
- [ ] Cero errores de consola (tolerando solo el 403 declarado de `/alerts/evaluate`).
- [ ] Cero escrituras manuales a la base (solo la interfaz; la API solo para verificar). **T1218:
      la interfaz sólo cubre M0–M7; M7b–M13 escriben por API (18 `apiSendTenant`) — ver la nota
      T1218 de arriba.**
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
| M7 | Socios y artículos (matriz, lote, serie, servicio) | Centro → Partners / Artículos | Cliente+Proveedor y 4 artículos (`ART-INV`, `ART-LOTE`, `ART-SERIE`, `SERVICIO` con sus flags/tracking); ítems del Centro en OK | ✅ |
| M7b | **La parametrización de cuentas se respeta**: nivel del artículo (ITEM / ITEM_GROUP / WAREHOUSE), matriz artículo-almacén, cuentas del grupo y del almacén | Ficha de cada maestro + pestaña «Almacenes y cuentas» | Tres cuentas de inventario distintas (matriz 59296, grupo 59299, almacén 59297) y una **entrada de stock por artículo**: el debe del asiento salió EXACTAMENTE de la cuenta del nivel declarado | ✅ |
| M8 | Compra completa: recepción → factura (**confirmar**) → pago | Compras | Stock +2 y asiento cuadrado de la recepción; FPI `OPEN` (total 100) y asiento cuadrado; CxP del proveedor 100 → **0 tras el pago** (asiento del pago cuadrado) | ✅ |
| M9 | Inventario: salida, ajuste, **traspaso**, kardex | Inventario | Salida −1 (asiento cuadrado), ajuste +2 (borrador+confirmación, cuadrado), traspaso 1 entre ALM-01 y ALM-02 (cuadrado); stock final 5 en ALM-01 y 1 en ALM-02; **kardex `currentBalance` = stock** (6 movimientos) | ✅ |
| M10 | Venta completa: factura + cobro | Ventas | Factura 200, stock **5 → 3** (asiento cuadrado), CxC **0 → 200** y tras el cobro **→ 0** (asiento del cobro cuadrado); kardex `currentBalance` = stock | ✅ |
| M11 | Venta con **lote** y con **serie** trazada | Ventas + Seguimiento | Lote: recibido 2, vendido 1 → lote con **1** y asiento cuadrado; serie: recibida 1, vendida 1 → **SOLD** y asiento cuadrado; kardex leído **por lote** y **por serie** (2 movimientos cada uno) | ✅ |
| M12 | Venta **por vendedor** (comisión) | Ventas + Vendedores | Usuario vendedor + plan 5 %; factura atribuida (`salesPersonId`); reporte con comisión **5,00**; devengo del período con asiento **ASI-000017** cuadrado | ✅ |
| M13 | POS y cobros/pagos; estado de cuenta; kardex, balance y resultados | POS, Cobros, Reportes | POS con **serie** (el POS sí permite lote/serie: selector en el producto + «Asignar lotes/series» en el carrito): FVE-5 subtotal 87 + IVA 13 = **100**, serie **SOLD**, cierre de caja total 100 / esperado 100 / **diferencia 0**. Cierre global: balance de comprobación **14 cuentas, Σ debe = Σ haber = 1.240,73**; saldo del cliente en el reporte de cartera coincide con el maestro; stock = kardex en ambos almacenes | ✅ |

## Cierre del recorrido (M0–M13)

El tenant creado **desde cero por el Centro de Configuración** quedó operativo y consistente:
contabilidad (todos los asientos cuadran y el balance de comprobación cierra), inventario
(stock = kardex por almacén, con traspaso), cuentas por pagar (CxP 100 → 0), cuentas por
cobrar (CxC 0 → 200 → 0), lote y serie trazados, venta por vendedor con comisión devengada y
POS con serie. La spec `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` ejecuta el
recorrido completo (15 tests) y es la evidencia reproducible. **T1218:** la spec vigente tiene
**14 tests** (sin `auth.setup`) y se corre con `--no-deps`; su alcance real es **UI M0–M7 y API
M7b–M13** (ver la nota T1218 de arriba).

**Medición final (2026-12-01)**: con el recorrido cerrado se re-corrió el E2E completo del
backend → **102/102 suites y 631/631 tests en verde (exit 0)**. La spec del recorrido quedó
publicada y sus 15 tests pasan sobre `erp_test`.

> **T1218 (2026-12-22):** dato histórico. El E2E completo del backend **no** se re-corrió en
> T1218: se corrió una unión de 63 suites / 599 tests (en curso al corte) y la Fase A from-zero
> pasó **14/14** dos veces (intento 2 con `--no-deps` y run retenido para invariantes). Ver
> `docs/plans/certificacion-integral-t1218.md` **§8**.

## Evidencia y proceso

- Una **spec serial** (`erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts`) ejecuta el
  recorrido: **M0–M7 por la interfaz** y **M7b–M13 por API** (ver nota T1218); cada hito imprime su
  evidencia y guarda captura en `test-results/recorrido-humano/` (en T1218 las capturas **no**
  quedaron persistidas al cierre; ver §8.2 del plan de certificación).
- Lo que falle se trata como defecto: se aísla (producto o arnés), se corrige, se pasa
  `gate:rapido`/unitarias/E2E del backend y se registra en `AUDIT.md`.
- El avance de esta tabla es el estado del ejercicio; no se marca un hito sin su verificación.
