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

## Criterio de terminado

- [ ] Todos los hitos de abajo en verde, con su captura.
- [ ] Cero errores de consola (tolerando solo el 403 declarado de `/alerts/evaluate`).
- [ ] Cero escrituras manuales a la base (solo la interfaz; la API solo para verificar).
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
recorrido completo (15 tests) y es la evidencia reproducible.

**Medición final (2026-12-01)**: con el recorrido cerrado se re-corrió el E2E completo del
backend → **102/102 suites y 631/631 tests en verde (exit 0)**. La spec del recorrido quedó
publicada y sus 15 tests pasan sobre `erp_test`.

## Evidencia y proceso

- Una **spec serial** (`erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts`) ejecuta el
  recorrido por la interfaz; cada hito imprime su evidencia y guarda captura en
  `test-results/recorrido-humano/`.
- Lo que falle se trata como defecto: se aísla (producto o arnés), se corrige, se pasa
  `gate:rapido`/unitarias/E2E del backend y se registra en `AUDIT.md`.
- El avance de esta tabla es el estado del ejercicio; no se marca un hito sin su verificación.
