# T1219 — Profundización de la certificación integral: tracking real, M14 por UI, batería versionada y cobertura de producción/activos

> **Fecha:** 2026-12-22 (America/La_Paz) · **Dueño de la redacción:** `docs-t1219` (task-136) ·
> **Estado: CERRADO por el root** — resultados medidos con su log; BE `caca8538` (impl `abcaf849`),
> FE `78a6cbde` (impl `d7263d51`), raíz `10d1312`; **cierre verificado (root):** pre-push BE **438 suites / 6.141 tests PASS** (214,24 s; `root-be-push-t1219.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1219.log`), cobertura T1219 **27 suites · 110 tests PASS** (UI 13 + backend 14 suites/97 tests, incluida `commission-flows` 6/6), from-zero **15/15** ×2 + invariantes **22 PASS · 0 FAIL · 7 NA**, `ci:local` **13 pasos en verde** (`root-push-t1219.log`), BE origin=deploy `caca8538` (impl `abcaf849`), FE origin `78a6cbde` (impl `d7263d51`), raíz `10d1312`; **Railway diferido por decisión del usuario** (no reintentado; backend productivo sigue sin verificar; Vercel gules sirve T1217); on-prem b.44/b.45 sin cambios (T1219 no toca producto; health y conteos verificados en T1218).
> From-zero run retenido + invariantes: **22 PASS · 0 FAIL · 7 NA** (§3.2). Cobertura producción/
> activos + comisiones: **UI 13/13 + backend 14 suites/97 tests PASS** (§3.4; incluye la suite nueva
> `test/commission-flows.e2e-spec.ts`, 6/6 PASS) → **total cobertura T1219: 27 suites · 110 tests
> PASS** (UI 13 tests + backend 14 suites/97 tests).
>
> **Base:** raíz `5b133b4`; `backend-erp` `f77612b3`; `erp-frontend` `3a59f524` (cierre T1218).
> **Qué es.** Continuación de [`docs/plans/certificacion-integral-t1218.md`](certificacion-integral-t1218.md)
> §8: **no rehace** la corrida T1218 ni reescribe su historia; cierra los huecos que T1218 declaró
> (I02/tracking, I04/T02, script fuera del repo, Fase B parcial) y amplía cobertura a producción,
> activos fijos y apertura/tracking. La verificación productiva de **Railway queda diferida** por
> decisión del usuario.
>
> **Insumos leídos (2026-12-22):** T1218 §8; logs `%TEMP%\purchase-audit-fase2\t1219-*`
> (`fromzero-run1`, `invariants-check`, `invariants-demo-clone`, `coverage-inventario-plan`,
> `invariants-doc-para-docs`, `fromzero-retain`, `fromzero-invariants`, `fromzero-restore`);
> `git diff` de `erp-frontend` y `backend-erp`; el
> plan from-zero (sólo lectura; lo edita `t1219-fromzero`). Las cifras de este documento salen de
> esos logs/diffs; las no medidas se marcan como pendientes o como límites.

---

## 0. Resumen ejecutivo

**T1219 profundiza T1218 en cuatro frentes y difiere uno.** (1) La spec from-zero ahora configura el
seguimiento **por la UI** (abre la pestaña **«Stock y logística»**, elige Lote/Serie y lo afirma
contra la API), crea la **traza inicial** (lote + serie con su unidad en la entrada de stock) y añade
**M14: Factura de Venta manual + Pago Recibido por pantalla** (sin escrituras API). El run 1 —no
retenido— quedó **15/15 PASS** en **14.9 min** (`t1219-fromzero-run1.log`), con
`trackingType` real (`ART-LOTE=LOT`, `ART-SERIE=SERIAL`; `ART-INV`/`SERVICIO=NONE`) y `erp_test`
restaurada con huella idéntica `65cfdc4cb34e`. (2) La batería independiente de 28 invariantes quedó
**versionada** (`backend-erp/scripts/audit-certification-invariants.mjs` +
`npm run audit:certification:invariants` / `:self-test`), con **I04** y **T02** corregidos, `S00`
siempre visible, `--self-test` **20/20** sin BD, guardas anti-`erp_db`/`erp_uat2` (exit 2) y
declaración en el gate de detectores (26 detectores, 0 deuda). (3) El **run retenido** (sin teardown)
quedó **15/15 PASS** en **9.8 min** (06:38:06→06:47:53; tenant **298** `humano-271967`), y la batería
versionada sobre ese tenant dio **22 PASS · 0 FAIL · 7 NA**: **I02, T15, I04 y T02 en verde** (T05–T11
NA); `erp_test` volvió a la huella `63442405ab6c` (`t1219-fromzero-restore.log`). (4) La **cobertura
nueva** quedó verde: Playwright UI **13/13 PASS** (8m54s; `kardex` 5/5 + `production-full-journey-ui`
7/7 + setup; `erp_test` restaurada `1987e8da2d71`) y backend **13/13 suites · 91/91 tests PASS**
(Jest 612,522 s = 10m12,5s; pared 10m26s) — **26/26 suites · 104/104 tests PASS** en 19m20s de pared —
**más la suite nueva de comisiones `test/commission-flows.e2e-spec.ts` (6/6 PASS, 57,462 s;
07:19:56→07:20:55)**; total backend **14 suites · 97 tests PASS** y **total cobertura T1219: 27
suites · 110 tests PASS** (`t1219-coverage-*`). (5) **Railway: diferido** — el usuario dijo «railway
todavía no tenemos, vamos a dejarlo para después»; T1218 lo dejó no verificado y T1219 **no lo
intenta**.

| Hueco que dejó T1218 | Movimiento T1219 | Estado |
|---|---|---|
| `trackingType` no se seteaba en M7 (locator viejo en pestaña equivocada) → 4 ítems `NONE`; I02 | La spec abre «Stock y logística», elige Lote/Serie, afirma `LOT`/`SERIAL` contra API y crea lote/serie iniciales con la entrada (`MANUAL_IN` con `batchId`/`serialNumberId`) | **CERRADO**: run 1 15/15 y run retenido 15/15 con `RECORRIDO_TRACKING_API` y `RECORRIDO_TRAZA_INICIAL`; **I02 PASS** en la batería del tenant 298 |
| I04 (falso positivo: faltaba `1.1.3.*` y cuentas configuradas) | El script suma toda la clase `1.1.3.*` + cuentas de inventario configuradas (Item/ItemWarehouseAccount/ItemGroup/Warehouse); desglose por cuenta | **CORREGIDO**: **I04 PASS** en el tenant 298 (`GL 67,87 = stock×avgCost 67,87`; `1.1.3.01.001 47,87 + 1.1.3.02.001 10,00 + 1.1.3.04.001 10,00`); demo: falla sólo por el stock del seed sin GL/kardex |
| T02 (falso positivo: comisión manual `ASI-000017` en `Comisiones por Pagar`) | El script restringe T02 a cuentas de **control comercial** (`AccountMapping` + `Partner.*` + defaults) y excluye cuentas no comerciales (comisiones, retenciones, anticipos) | **CORREGIDO**: **T02 PASS** en el tenant 298 (0 desvíos; excluye 1 línea `2.1.4.01.004 Comisiones por Pagar` por 4,35) y en demo (0 excluidas) |
| Script de invariantes sólo en `%TEMP%` | Versionado en `backend-erp/scripts/audit-certification-invariants.mjs` (3.084 líneas) + scripts npm + `--help` + `--self-test` 20/20 + declaración/baseline de detectores | **CERRADO**; **no es gate de pre-push** |
| Fase B: operación por UI en tenant from-zero | **M14**: Factura de Venta manual por UI (`/sale-invoices/new?manual=1`) + cobro por UI (`/incoming-payments/new?invoiceId=`) con verificación API de sólo lectura | **PARCIAL**: M14 verde; M15 (POS por UI), importación, NC y cierre por UI siguen pendientes |
| Cobertura de producción/activos/apertura/ensamblaje y comisiones | Corrida de `cert-flows`: Playwright `kardex` + `production-full-journey-ui`; backend 13 suites / 91 tests (`production-*` ×7, `uat2-p2-d13`, activos, apertura/tracking, ensamblaje) + suite nueva `test/commission-flows.e2e-spec.ts` (6 tests) | **CERRADO**: UI **13/13 PASS** (8m54s) + backend **13/13 suites · 91/91 tests PASS** (10m12,5s Jest) + **comisiones 6/6 PASS** (57,462 s) → backend **14 suites/97 tests**, total **27 suites · 110 tests PASS** (suma de pared 20m19s); huecos sin E2E: importación masiva de maestros, CRUD retenciones/grupos; comisiones sin Playwright |
| Railway (T1218: 404 fallback, CLI Unauthorized) | **Diferido** por decisión del usuario; no se reintenta en T1219 | **DIFERIDO** (no pendiente de esta ronda) |

**En una frase:** T1219 convierte el hueco de seguimiento en cobertura real por UI (tracking + traza
inicial + M14 verde 15/15), arregla los dos falsos positivos del instrumento y lo deja en el repo con
autoprueba, suma **27 suites · 110 tests PASS** de cobertura (producción/activos + comisiones) y deja
declarados los límites que siguen abiertos (M15 POS/importación/NC/cierre por UI, Playwright de
comisiones, importación masiva de maestros, CRUD de retenciones/grupos, suite completa) y Railway
diferido por decisión del usuario.

---

## 1. Objetivo y alcance

**Objetivo.** Profundizar la certificación T1218 en lo que quedó débil o fuera del repo:

1. **Seguimiento real** (lote/serie) en el tenant from-zero: configurar `trackingType` por la UI y
   dar traza inicial al stock de esos artículos para que `Σ StockBatch = Stock` (I02) sea verificable.
2. **Batería independiente versionada**: pasar el borrador `t1218-invariants-check.mjs` a
   `backend-erp/scripts/`, corregir I04 y T02, añadir `S00` de drift y autoprueba pura.
3. **Fase B parcial**: operar por pantalla, en el mismo tenant from-zero, al menos una venta directa
   y su cobro (M14), con la API sólo para verificar.
4. **Cobertura nueva**: producción (G3), activos fijos, apertura/tracking, ensamblaje **y comisiones**;
   e inventariar los huecos que sigan sin E2E (importación masiva, CRUD de retenciones/grupos).
5. **Railway diferido**: registrar la decisión del usuario y no gastar la ronda en verificarlo.

**No es objetivo de T1219:** re-correr la unión E2E backend de 63 suites ni el Playwright funcional
completo; tocar producto, tests de producto o scripts de gate; commitear (lo hace el root); verificar
Railway, UAT o on-prem (diferidos o fuera de alcance).

**Alcance real de la spec from-zero tras T1219:** UI en **M0–M7** (configuración) **y M14** (venta
directa + cobro); **M7b–M13 siguen siendo API** (nivel de cuenta, compra, inventario, venta, lote/
serie, comisión, POS y cierre). **M15** (POS por UI), importación desde cero y NC/cierre por UI **no**
se hicieron.

---

## 2. Cambios T1219

### 2.1 From-zero: tracking real, traza inicial y M14 por UI (`erp-frontend`)

Archivo único tocado en frontend: `e2e/recorrido-humano-desde-cero.spec.ts` (**+607 / −7**; ningún
archivo de producto). `e2e-cert-retain.config.ts` sigue siendo el config temporal (untracked) del run
retenido; **no se commitea**.

- **Causa I02 (diagnóstico T1218, confirmado):** el `select` «Tipo de seguimiento» vive en la
  pestaña **«Stock y logística»** de la ficha de artículo; la ficha usa `@switch (activeTab)` y el
  `<select>` no existe en el DOM hasta abrirla. El locator viejo
  (`luna-select[formcontrolname="trackingType"] select` sin abrir la pestaña) daba `count() === 0`,
  se omitía en silencio y los 4 artículos quedaban `trackingType=NONE`.
- **Corrección M7:** para los artículos con seguimiento se pulsa la pestaña «Stock y logística», se
  espera `aria-selected="true"`, se localiza el campo «Tipo de seguimiento», se comprueban las
  opciones (`Ninguno`, `Lote`, `Serie`), se selecciona Lote/Serie y se afirma el valor (`LOT`/
  `SERIAL`) **antes de guardar**. Se registra además si se reveló el checkbox «Valoración por lote/
  serie» (`RECORRIDO_ITEM_TRACKING`).
- **Afirmación contra API (M7b):** `RECORRIDO_TRACKING_API` afirma `ART-LOTE=LOT`,
  `ART-SERIE=SERIAL`, `ART-INV=NONE`, `SERVICIO=NONE`; es la verificación independiente de la
  pantalla.
- **Traza inicial (M7b):** se crean un **lote inicial** y una **serie inicial** de los artículos
  `ART-LOTE`/`ART-SERIE` y se pasan en `batchId`/`serialNumberId` de las entradas iniciales de
  `/stock-entries/manual`; se afirma stock 1, lote con 1 unidad y serie `AVAILABLE`
  (`RECORRIDO_TRAZA_INICIAL`). M11 sigue creando su propio lote/serie B (no reutiliza el inicial).
- **M14 — venta directa por interfaz + cobro (nuevo test, 15.º):**
  1. Factura de Venta manual por `/sale-invoices/new?manual=1`: cliente «Cliente Recorrido» por el
     selector, una línea `ART-INV` × 1 (precio 100 resuelto del maestro), sucursal/almacén del
     usuario, sin elegirlos a mano; se verifica el POST `/sale-invoices(/manual)` → 201, la factura
     nace `OPEN` con total 100, saldo 100, `branchId`, `warehouseId`, una línea, y su asiento
     `POSTED` cuadrado; stock baja 1.
  2. Cobro por `/incoming-payments/new?invoiceId=<id>`: la fila de método se autocompleta, se confirma
     «Sí, registrar» (`POST /incoming-payments/batch` → 201) y se verifica el pago `POSTED` con
     `branchId`, asiento cuadrado, factura `CLOSED`/saldo 0, CxC de vuelta a su valor previo, kardex
     = stock y el conteo de facturas.
  3. **Sin `apiSendTenant` en M14**: la API sólo lee catálogos/ids antes y verifica después. Es el
     primer tramo de operación por UI tras M0–M7; no sustituye a M15.

### 2.2 Batería independiente versionada (`backend-erp`)

- **Archivo:** `backend-erp/scripts/audit-certification-invariants.mjs` (3.084 líneas, 195.174 B,
  sha256 `b57cf8a87e705e22a2a067d1a2ce95db3fca311b0efebdf41a6feb1e943056e5`; SQL con `pg`, **sin**
  servicios de dominio ni Prisma; **sólo lectura**: `SET default_transaction_read_only = on`).
  **Scripts npm** en `backend-erp/package.json`: `audit:certification:invariants` y
  `audit:certification:invariants:self-test`.
- **Qué cubre:** **28 invariantes** + preflight **S00** + snapshot **SN00/SN01**:
  C01–C07 (contabilidad), I01–I06 (inventario/costos), T01–T15 (terceros, impuestos, importación,
  anulación, período, series, multi-tenant/sucursal). Salida `PASS/FAIL/NA` con detalle y muestras;
  `RESUMEN: N PASS · M FAIL · K NA`; exit 1 si hay FAIL, 0 si no, 2 si error de uso/BD; `--json`,
  `--show-sql`, `--samples=N`, `--only=…`.
- **Guardas:** rechaza `erp_db` y `erp_uat2` salvo `--allow-erp-db` / `--allow-uat`; imprime BD/host/
  tenant; `--tenant=<id>` o `--slug=<slug>` obligatorio. Rango `--from/--to` en días del tenant
  (inclusivos) para C02/C03/T06/snapshot; la integridad es de todo el histórico. Tolerancias
  declaradas por chequeo (asiento/documento 0,005 Bs; agregados 0,02–0,05 Bs; inventario
  `max(0,05, 0,01×pares)`; COGS `max(0,10, 0,01×salidas)`; cantidades 1e-4).
- **Correcciones T1219 sobre la v1 (borrador T1218):**
  - **I04:** suma **todas las cuentas de inventario usadas**: toda la clase `1.1.3.*` (01
    Mercaderías, 02 Tránsito, 03 Productos en Proceso, 04 Productos Terminados; padres y hojas) **más**
    las configuradas como `inventoryAccountId` en Item/ItemWarehouseAccount/ItemGroup/Warehouse.
    Excluye sólo cuentas de tránsito/clearing puras (su control es T07). En el tenant from-zero 218
    del T1218: `1.1.3.01.001 66,80 + 1.1.3.02.001 10,00 + 1.1.3.04.001 10,00 = 86,80 = stock×avgCost`.
    El resumen muestra desglose por cuenta con saldo/configurada.
  - **T02:** el mayor se restringe a las **cuentas de control comercial CxC/CxP** derivadas de
    `AccountMapping` activo (`ACCOUNTS_RECEIVABLE`/`ACCOUNTS_PAYABLE`) + `Partner.receivableAccountId`/
    `payableAccountId` (+ Local/Foreign) + defaults `1.1.2.01.001`/`2.1.1.01.001`. Se excluyen cuentas
    con socio no comerciales (p. ej. `2.1.4.01.004 Comisiones por Pagar`, devengo manual `ASI-000017`,
    socio 362, 4,35; retenciones; anticipos) y se listan en el resumen. Limitación declarada: una
    cuenta de control no mapeada ni en `Partner.*` ni en defaults no se incluiría.
  - **S00** se reporta siempre: PASS si están las 41 columnas exigidas e informa migraciones
    registradas; FAIL si falta alguna; los chequeos que usen la columna faltante pasan a **NA
    (drift)**, no FAIL.
  - **I02** no cambia (control de dato `StockBatch` ↔ Stock/kardex); con el spec corregido pasa.
  - **Sin dependencias nuevas.** Flags de escenarios especiales: `--baseline=<foto>`,
    `--allow-unvalued-opening`, `--strict-gaps`, `--snapshot`/`--check-snapshot`.
- **Gate de detectores:** por llamarse `audit-*.mjs`, está declarado en
  `scripts/detectors-self-test.declarations.json` con `aplica: []` (no es detector de patrones de
  código) y `scripts/detectors-self-test-baseline.json` se refrescó (`--update-baseline`):
  **26 detectores, 0 sin self-test, 0 sin caso difícil, 0 deuda**. `npm run audit:detectors:check`
  verde.
- **NO es gate de pre-push ni de CI**: es instrumento de certificación a demanda; no sustituye a
  `audit:reconcile` / `audit:independent` / `audit:invariants` / `audit:flows` / `audit:tracking` /
  `audit:series-gaps`.

### 2.3 Cobertura nueva: producción, activos fijos, apertura/tracking, comisiones y huecos

Plan: `t1219-coverage-inventario-plan.md` (inventario read-only; ejecución a cargo de `cert-flows` con
`erp_test` liberada tras el run retenido). **Resultado: 27 suites · 110 tests PASS** (§3.4): 26/26 de
la cobertura + la suite nueva de comisiones **6/6**.

- **Playwright UI (1 invocación, setup normal):** `e2e/kardex.spec.ts` (5 tests: carga, paginación,
  filtro, columna Documento → origen, CSV) + `e2e/production-full-journey-ui.spec.ts` (7 tests
  seriales: alta DRAFT → planificar/liberar → emisión parcial → recibo parcial con subproducto y
  merma → partes de horas → cierre WIP 0 → reapertura/recierre). **13/13 PASS** (8m54s).
- **Backend E2E (13 suites / 91 tests):** `production-*.e2e-spec.ts` ×7 + `uat2-p2-d13-produccion` +
  `fixed-asset-acquisition`, `fixed-asset-disposal`, `stock-initial-tracking`, `stock-opening`,
  `assembly-exchange-rate`. **13/13 suites · 91/91 tests PASS** (Jest 612,522 s = 10m12,5s). (Nota:
  `production-*.e2e-spec.ts` son **7**; con `uat2-p2-d13` son 8 de producción, no 9.)
- **Comisiones — suite nueva E2E:** `test/commission-flows.e2e-spec.ts` (nuevo; 587 líneas, 23.179 B;
  **6/6 PASS**, suite 56,241 s, Jest **57,462 s**, `JEST_EXIT=0`, 07:19:56→07:20:55; log
  `t1219-coverage-commission-e2e.log/.meta`): plan (`pct`/`tiers` excluyentes → 400; alta/lista/
  edición), factura atribuida → comisión **5 % del neto** en el reporte, guarda sin socio de
  comisiones → **400 sin asiento**, devengo `COM-AAAAMM` cuadrado con CxP por socio y 2.º devengo
  **409**, liquidación (borrador con total del motor, solapamiento 409, contabilizar 409 con período
  ya devengado), tenant B con liquidación `POSTED` + asiento + CxP y `accrue` 409, aislamiento entre
  tenants. Dos tenants porque devengo y liquidación son alternativas en el mismo período. **Sin
  Playwright de comisiones.**
- **Huecos confirmados que siguen sin E2E:** importación masiva de ítems/socios
  (`/items/bulk-import`, `/partners/bulk-import`; `bulk-import-stock` sí tiene E2E); CRUD/lifecycle de
  tipos de retención y de grupos de descuento (sólo UI y unitarios/efecto indirecto). Comisiones ya
  tiene E2E backend (14.ª suite); falta su Playwright.
- **Resultado:** **27 suites · 110 tests PASS** (UI 13 tests + backend 14 suites/97 tests; suma de
  pared 20m19s = UI 8m54s + backend 10m26s + comisiones 59s); logs `t1219-coverage-*`.

### 2.4 Railway: diferido

El usuario dijo textualmente «railway todavía no tenemos, vamos a dejarlo para después». Por eso:
T1218 dejó el backend productivo **no verificado** (404 con `x-railway-fallback: true`; `railway
whoami` Unauthorized) y **T1219 no lo intenta** ni lo trata como pendiente de esta ronda. Cuando se
retome: `railway login`/panel, `/health` 200 `prisma: up`, `/api-json`, logs, build y los dos espejos.

---

## 3. Resultados medidos

### 3.1 From-zero run 1 (no retenido) — 15/15 PASS

| Medida | Resultado | Evidencia |
|---|---|---|
| Invocación | `npx playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --workers=1 --reporter=line` (teardown normal) | `t1219-fromzero-run1.log` (487.514 B), `t1219-fromzero-run1.meta` |
| Resultado | **15 passed (14.9m)**; exit 0; 06:22:44 → 06:37:39 (-04:00), `durationMin=14.92` | `t1219-fromzero-run1.meta`, cola del log |
| Tests | 14 previos + **M14** (15/15); M7b–M13 verdes sin cambios funcionales (M7/M7b modificados en esta ronda) | nombres de test en el log |
| `erp_test` | restaurada y verificada: huella idéntica **`65cfdc4cb34e`** en 230 tablas | `[arnes]` del log |
| Tenant | id **297** · slug **`humano-629544`** · admin «Admin Recorrido» (sub 382) · `defaultBranchId` 309 · almacén 320 | `RECORRIDO_CONTEXTO` |

**Evidencia de UI/tracking (líneas `RECORRIDO_*`, run 1):**

| Línea | Valor |
|---|---|
| `RECORRIDO_ITEM_TRACKING` | `ART-LOTE` → `LOT`, `batchCostingRevelado=true`; `ART-SERIE` → `SERIAL`, `batchCostingRevelado=true` |
| `RECORRIDO_TRACKING_API` | `{"ART-INV":"NONE","ART-LOTE":"LOT","ART-SERIE":"SERIAL","SERVICIO":"NONE"}` |
| `RECORRIDO_TRAZA_INICIAL` | `loteInicialId` **97** · `loteInicialStock` **1** · `serieInicialId` **40** · `serieInicialEstado` **`AVAILABLE`** |
| `RECORRIDO_CUENTAS_NIVEL` | `ART-INV` ITEM 95578=95578 · `ART-LOTE` ITEM_GROUP 95581=95581 (`batchId` 97) · `ART-SERIE` WAREHOUSE 95579=95579 (`serialNumberId` 40) |
| `RECORRIDO_LOTE_SERIE` | `loteItemId` 3709 · `serieItemId` 3710 · `loteStock` **1** · `serieEstado` **`SOLD`** · `kardexLote` **2** · `kardexSerie` **2** (M11 intacto) |
| `RECORRIDO_COMPRA` | total 100 · stock 1→3 · CxP 100→0 (M8 intacto) |
| `RECORRIDO_INVENTARIO` | stockBase1 5 · stockBase2 0 · stockFinal 5 · stockAlmacen2 1 · kardexFilas 6 (M9 intacto) |
| `RECORRIDO_VENTA` | total 200 · stock 5→3 · CxC 0→200→0 (M10 intacto) |
| `RECORRIDO_VENDEDOR` | `salesPersonId` 383 · comisión **4,35** · `ASI-000017` (M12 intacto) |
| `RECORRIDO_POS` | `FVE-5` · subtotal 87 + IVA 13 = 100 · cierre 100/100/100 · **`difference` 0** · `CLOSED` · serie `SOLD` (M13 intacto) |
| `RECORRIDO_CARTERA` | cliente 517: `balanceAR` 200 · proveedor 518: `balanceAP` 0 |
| `RECORRIDO_CONSISTENCIA` | `cuentasTb` **16** · `sumaDebe` **1.258,48** = `sumaHaber` **1.258,48** · `carteraFilas` 3 |

**Evidencia de M14 (venta directa + cobro por UI; API sólo de lectura en el hito):**

| Línea | Valor |
|---|---|
| `RECORRIDO_M14_UI_SUCURSAL` | rama «Sucursal Principal» · `branchId` **309** |
| `RECORRIDO_M14_UI_FORM` | `/sale-invoices/new?manual=1` · `totalVisible=true` (100,00 en pantalla) |
| `RECORRIDO_M14_UI_FACTURA_CREADA` | facturaId **308** · **`FVE-6`** · `status` **`OPEN`** · total **100** |
| `RECORRIDO_M14_UI` | factura **`FVE-6`** → `facturaEstado` **`CLOSED`** · total 100 · pagoId **83** · `pagoEstado` **`POSTED`** · `pagoSucursal` **309** · `saldoAntes` 200 → `saldoVenta` 300 → `saldoCobro` **200** · `stockAntes` 2 → `stockFinal` **1** · `facturasAntes` 5 → `facturasDespues` **6** |

Lectura: la factura `FVE-6` (308) creada por UI nace `OPEN` con saldo 100; el cobro 83 la deja
`CLOSED` con saldo 0 y `branchId` 309; la CxC global queda en 200 (M11/M12) porque la factura de M14
nace y se cobra en el hito; el stock de `ART-INV` baja 2→1; ambos asientos cuadran y el kardex = stock
(aserción del spec). `erp_test` queda restaurada en la misma huella.

*Nota de entorno (no producto):* el log del `webServer` registró timeouts transitorios de `pg-pool`
(`GET /setup/status → 500: timeout exceeded when trying to connect`: 3 en el run 1 y 10 en el
retenido) sin impacto en las aserciones: **15/15** en ambas corridas. `AGENTS.md` ya documenta que
estos timeouts de conexión no se diagnostican como producto.

### 3.2 Run retenido + invariantes sobre el tenant from-zero — CERRADO

| Medida | Resultado | Evidencia |
|---|---|---|
| Run retenido (sin teardown, `e2e-cert-retain.config.ts`) | **15 passed (9.8m)**; exit 0; 06:38:06 → 06:47:53 (-04:00), `durationMin=9.77`; `t1219-fromzero-retain.log` (487.928 B) | `t1219-fromzero-retain.log`, `t1219-fromzero-retain.meta` |
| Tenant retenido | id **298** · slug **`humano-271967`** · «Comercial Recorrido S.R.L.» · admin sub 385 · `defaultBranchId` 311 · almacén 322 | `RECORRIDO_CONTEXTO`, cabecera de `t1219-fromzero-invariants.log` |
| Invariantes sobre el tenant from-zero (script versionado, read-only) | **22 PASS · 0 FAIL · 7 NA · 29 evaluadas**; `S00` PASS (41 columnas, 140 migraciones); **I02 PASS · T15 PASS · I04 PASS · T02 PASS** | `t1219-fromzero-invariants.log` (15.148 B; 148 consultas SQL; generado 2026-12-22T10:48:13.841Z) |
| `NA` | T05, T06, T07, T08, T09, T10, T11 (no ejercitados en from-zero) | `t1219-fromzero-invariants.log` |
| Restauración de `erp_test` tras el run retenido | restaurada y verificada: huella idéntica **`63442405ab6c`** en 230 tablas (`changed: []`, `ok: true`); **0 tenants `humano-%`**; puertos libres | `t1219-fromzero-restore.log`, `t1219-verify-restore.sql` |
| Corrección de T15 (fix T1218 del cobro POS) | **T15 PASS**: 14 controles de referencia cruzada · **0 documentos finales con `branchId` NULL** · 0 asientos sin sucursal / desalineados · 0 líneas con sucursal distinta | `t1219-fromzero-invariants.log` |

**Detalle medido de los invariantes que T1218 dejó en rojo o pendientes (tenant 298):**

| Inv. | Resultado medido |
|---|---|
| `I01` | Σ kardex **5,0000** u = Σ Stock **5,0000** u en 6 pares · 0 con desvío |
| **`I02`** | **PASS**: 2 filas `StockBatch` · **0 pares Σ-lotes ≠ Stock** · 0 lotes con kardex ≠ `StockBatch` · 0 existencias negativas |
| `I03` | 2 artículos con seguimiento · 2 filas de lote · 3 series · 0 hallazgos |
| **`I04`** | **PASS**: GL inventario **67,87 Bs** = Σ stock×avgCost **67,87 Bs** · diferencia 0,00 · 4 pares con existencia · 0 sin costo · cuentas `1.1.3.01.001` **47,87** + `1.1.3.02.001` **10,00** + `1.1.3.04.001` **10,00** |
| `I05` | 6 pares Stock · 0 con `avgCost` ≠ promedio corrido · 0 no reconstruibles |
| `I06` | GL COGS **105,73 Bs** = salidas valorizadas **105,73 Bs** + COGS PDE 0,00 · diferencia −0,00 |
| `C01` | 22 asientos POSTED · 0 desbalanceados o sin líneas |
| `C02` | 1 período con asientos reportables · 0 descuadrado · documento **1.480,41/1.480,41** · base **1.480,41/1.480,41** |
| `C03` | Activo **580,87** = Pasivo **120,35** + Patrimonio **0,00** + Resultado **460,52** (Ing 522,00 − Costo 39,13 − Gasto 22,35) · residuo **0,00** |
| `T01` | 6 FV + 0 ND venta + 1 FCP + 0 ND compra · 0 con `balanceDue` incoherente |
| **`T02`** | **PASS**: 3 socios · 2 claves socio\|lado comparadas · 0 con desvío · control `1.1.2.01.001`, `2.1.1.01.001` · **1 línea excluida** con socio fuera del control comercial: `2.1.4.01.004 Comisiones por Pagar`, 1 línea, neto **4,35** |
| `T03` | `balanceAR` 200,00 vs 200,00 · `balanceAP` 0,00 vs 0,00 · 2 filas |
| `T04` | 7 documentos contabilizados · 7 asientos con movimiento en cuentas de IVA · 0 desvíos |
| `T12` | 0 asientos POSTED de documento CANCELLED · 0 originales CANCELLED · 0 reversas huérfanas |
| `T13` | 1 gestión · 12 períodos · 0 asientos tras cierre · 0 sin período · 0 fuera de su período |
| `T14` | 14 series · 0 códigos duplicados · 0 contadores atrasados · 0 huecos · cola reservada 0 |

Lectura: el run retenido reprodujo los 15/15 del run 1 (con `pagoSucursal` 311 y cuentas de asiento
distintas por tenant; p. ej. `RECORRIDO_CUENTAS_NIVEL`: `ART-INV` ITEM 96214=96214, `ART-LOTE`
ITEM_GROUP 96217=96217 (`batchId` 97), `ART-SERIE` WAREHOUSE 96215=96215 (`serialNumberId` 40);
`RECORRIDO_LOTE_SERIE`: lote 3814 / serie 3815, loteStock 1, `SOLD`, kardex 2 y 2; `RECORRIDO_M14_UI`:
`FVE-6` (308) `CLOSED`, pago 83 `POSTED` sucursal 311, CxC 200→300→200, stock 2→1). Con el
`trackingType` real y la traza inicial, **I02 deja de fallar**; el fix `branchId` del POS de T1218
queda **validado por la batería (T15 PASS)**; y las correcciones de alcance del script dan **I04 y
T02 PASS** sobre datos reales del flujo (no sólo en la demo). `erp_test` quedó restaurada en la
misma huella que el run retenido encontró al empezar (`63442405ab6c`).

### 3.3 Batería versionada — autoverificación y corrida demo

| Medida | Resultado | Evidencia |
|---|---|---|
| `node --check scripts/audit-certification-invariants.mjs` | exit 0 | `t1219-invariants-check.log` |
| `--help` | exit 0; uso, 28 invariantes + S00 + SN00/SN01, flags y guardas | `t1219-invariants-check.log` |
| `--self-test` (puro, sin BD) | **20/20 casos OK**, exit 0: día del tenant→UTC, redondeo de dinero, `within`, serialización, 28 DEFS↔CHECKS, kardex, `reportable()`, DOC_TYPE_TABLE, S00, `rangeFilter` | `t1219-invariants-check.log` |
| Guarda `erp_db` | **ABORTADO: la base es "erp_db"…**, exit 2, sin conectar (`npm run audit:certification:invariants -- --tenant=1`, `.env`→`erp_db`) | `docs-t1219-invariants-guard.log` |
| `audit:detectors:check` | **OK**: `detectores=26 sinSelfTest=0 sinCasoDificil=0`; autoprueba del evaluador OK | salida de `npm run audit:detectors:check` (T1219) |
| Corrida demo (`erp_certificacion_demo`, tenant 1, 140 migraciones, read-only) | **20 PASS · 2 FAIL · 7 NA · 29 invariantes evaluadas**; `S00` PASS (41 columnas, 140 migraciones); `T02` PASS; `I01`/`I04` FAIL | `t1219-invariants-demo-clone.log` |
| Snapshot demo | `t1219-demo-snapshot.json` (version 1, tenant 1, `takenAt` 2026-12-22T10:31:45.769Z) | archivo |

**Detalle de la corrida demo (lo que sí mide):**

- `S00` PASS: 41 columnas exigidas presentes · 140 migraciones registradas.
- `C01`–`C07` PASS (2 asientos POSTED, 0 desbalanceados; documento/base 257,50/257,50; ecuación
  Activo 250,00 = Pasivo 40,00 + Patrimonio 0,00 + Resultado 210,00, residuo 0,00; 0 duplicados/
  huérfanos; 15 familias contabilizadas sin asiento 0; C07 heurística 1 asiento, 0 modificados).
- `I02` PASS, `I03` PASS, `I05` PASS, `I06` PASS (COGS GL 0,00 = salidas 0,00), `T01`, `T03`, `T04`,
  `T12`–`T15` PASS.
- **`T02` PASS:** 14 socios · 1 clave socio|lado comparada · 0 con desvío · control
  `1.1.2.01.001`, `2.1.1.01.001` · **0 líneas con socio fuera del control comercial excluidas**.
- **`I01` FAIL (limitación del demo):** Σ kardex 0,0000 u vs Σ Stock 3.085,0000 u en 212 pares;
  192 pares con desvío — stock del seed sin kardex.
- **`I04` FAIL (limitación del demo):** GL inventario 0,00 Bs vs Σ stock×avgCost 4.123.965,00 Bs;
  diferencia −4.123.965,00; 192 pares con existencia, 0 sin costo; cuentas `1.1.3.01.001` 0,00 y
  `1.1.3.04.001` 0,00 — stock del seed sin GL de apertura (en T1218 el demo daba 19 PASS/2 FAIL/7 NA
  con el script viejo; con I04 corregido sigue fallando por el mismo motivo, no por cuentas faltantes).
- `T05`–`T11` NA (no ejercitados en el demo: sin retenciones/IUE-RC-IVA-IT/importación).

**Lo que la autoprueba NO cubre:** el `--self-test` es puro (utilidades y catálogo); **no** prueba las
consultas SQL ni los datos. La corrida real es la demo y la del tenant from-zero (§3.2: **22 PASS ·
0 FAIL · 7 NA**).

### 3.4 Cobertura nueva (producción, activos, apertura/tracking) + comisiones — CERRADA

Corrida de `cert-flows`/`t1219-coverage` con `erp_test` liberada tras el run retenido. Plan:
`t1219-coverage-inventario-plan.md`. **Resultado: 27 suites · 110 tests PASS** (UI 13 tests + backend
14 suites/97 tests; 0 FAIL). Suma de pared de las tres corridas: **20m19s** = UI 8m54s + backend
10m26s + comisiones 59s.

| Medida | Resultado | Evidencia |
|---|---|---|
| Playwright UI-1 (`kardex` + `production-full-journey-ui` + `auth.setup`; config default, `--project=chromium --workers=1`) | **13/13 PASS** (8m54s; exit 0): `auth.setup` 1/1 (10,2 s), `kardex` **5/5** (9,9 s), `production-full-journey-ui` **7/7** (33,4 s); 0 skipped, 0 unexpected, 0 flaky | `t1219-coverage-ui-1.log` (449.264 B), `.json`, `-summary.json`, `.meta` (`EXIT=0 END=06:59:05`) |
| `erp_test` tras UI-1 | restaurada y verificada: huella idéntica **`1987e8da2d71`** en 230 tablas | `t1219-coverage-ui-1.log` (`[arnes]`) |
| Backend E2E prepare | OK; `erp_test` en sync, **140** migraciones | `t1219-coverage-backend-prepare.log` (`PREP_EXIT=0`) |
| Backend E2E cobertura (13 suites / 91 tests) | **13/13 suites PASS · 91/91 tests PASS**; Jest **612,522 s = 10m12,5s**; pared **10m26s** (06:59:16→07:09:42); `JEST_EXIT=0`; **0 FAIL** | `t1219-coverage-backend-e2e.log`, `.meta` |
| **Comisiones — suite nueva** (`test/commission-flows.e2e-spec.ts`, 6 tests) | **6/6 PASS**; suite 56,241 s; Jest **57,462 s**; pared 59 s (07:19:56→07:20:55); `JEST_EXIT=0`; **0 FAIL** | `t1219-coverage-commission-e2e.log`, `.meta` |
| **Total cobertura T1219** | **27 suites · 110 tests PASS** (UI 13 tests + backend 14 suites/97 tests); suma de pared **20m19s** | logs anteriores |

**Suites backend (todas PASS; tiempo de suite):** `production-masters` 36,987 s · `production-orders`
49,973 s · `production-issues` 65,292 s · `production-receipts` 56,861 s · `production-resources`
66,954 s · `production-close` 43,571 s · `production-tracking` 48,454 s · `uat2-p2-d13-produccion`
46,525 s · `fixed-asset-acquisition` 43,431 s · `fixed-asset-disposal` 35,476 s ·
`stock-initial-tracking` 35,86 s · `stock-opening` 31,254 s · `assembly-exchange-rate` 36,483 s ·
**`commission-flows` 56,241 s** (6 tests).

**Qué cubre:** el ciclo G3 completo por pantalla (orden DRAFT → planificar/liberar → emisión parcial →
recibo parcial con subproducto y merma → partes de horas → cierre WIP 0 → reapertura/recierre) y la
pantalla de kardex (carga, paginación, filtro, columna Documento → origen, CSV); y por backend los 7
`production-*` + `uat2-p2-d13` + activos fijos (alta/baja), carga inicial de lote/serie, apertura de
stock y ensamblaje con tipo de cambio.

**Comisiones (suite nueva `test/commission-flows.e2e-spec.ts`, 587 líneas, 23.179 B; dos tenants
porque devengo y liquidación son alternativas en el mismo período):** `plan` (`pct` y `tiers`
excluyentes → 400; crea el plan vigente, lo lista y lo edita); factura atribuida → comisión **5 % del
neto** en `/reports/commissions`; sin socio de comisiones el devengo es **400 y no crea asiento**;
con empleado y socio, el devengo postea el asiento `COM-AAAAMM` cuadrado con CxP por socio y el
segundo devengo es **409**; con el período ya devengado, la liquidación nace borrador, no admite
solaparse y contabilizarla es **409**; tenant B: la liquidación toma el total del motor, se
contabiliza `POSTED` con asiento cuadrado y CxP por socio, y el devengo del período ya liquidado es
**409**; aislamiento: cada tenant ve sólo sus planes, liquidaciones y comisiones.

**La base de test:** tras la suite de comisiones el lead dejó `erp_test` libre (limpieza de
leftovers; `t1219-cleanup-leftovers.ts`), y el arnés Playwright restauró y verificó `erp_test` en
UI-1 (`1987e8da2d71`). El archivo de la suite nueva quedó en `backend-erp/test/commission-flows.e2e-spec.ts`
(untracked al escribir; lo commitea el root).

**Huecos que siguen sin E2E (inventariados; no cubiertos por esta corrida):** importación masiva de
ítems/socios (`/items/bulk-import`, `/partners/bulk-import`; `bulk-import-stock` sí tiene E2E);
CRUD/lifecycle de retenciones y grupos de descuento. **Comisiones** ya tiene E2E backend (14.ª suite);
sigue **sin Playwright de comisiones** (pantallas `/commission-plans`, `/commission-settlements`,
reporte).

### 3.5 Railway

**Diferido** por decisión del usuario (ver §2.4). T1218 dejó la evidencia del 404
`x-railway-fallback` y `railway whoami` Unauthorized; T1219 no la repite ni la supera.

### 3.6 Gates de documentación T1219

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 0 hallazgos sin declarar, 0 declaraciones huérfanas; raíz 369 ficheros, backend 1.768, frontend 2.205 (el gate no ve `.md` anidados ni untracked) | `docs-t1219-encoding.log` |
| R1/R2 sobre lo añadido/new (mismo regex del gate) | **LIMPIO**: plan T1219, T1218, fila T1219 de AUDIT, entradas nuevas de ambos CHANGELOGs → 0 controles y 0 mojibake | `docs-t1219-encoding-untracked.log` |
| `npm run audit:agents-figures` | **VERDE** — `figuras=30 verdes=30 rojas=0 no_medidas=0`; **sin cambios** en `AGENTS.md` ni en `scripts/audit-agents-figures.declarations.json` | `docs-t1219-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | exit 0 en los tres | `docs-t1219-diff-check.log` |
| `npm run typecheck:e2e` (frontend) | exit 0, 0 errores | `docs-t1219-typecheck-e2e.log` |
| `npm run audit:detectors:check` (backend) | OK (26/0/0), autoprueba del evaluador OK | `t1219-invariants-gates.log` |
| `audit:workflow-inputs` / `audit:encoding:self-test` | no ejecutados por `docs-t1219` (fuera del alcance de esta redacción) | — |

*Nota sobre `AGENTS.md`:* `audit:agents-figures` no exige cambios (30/30 verdes antes y después del
instrumento nuevo). La frase histórica del gate de detectores («20 `audit-*.mjs`, 2 sin self-test…»
medida el 2026-10-25) no es una figura vigilada por ese gate y **no se tocó** en esta ronda; hoy el
gate publica 26/0/0. Queda a decisión del root refrescar esa frase.

---

## 4. Qué sigue

> **Actualización T1220 (2026-12-22) — ver [`certificacion-integral-t1220.md`](certificacion-integral-t1220.md).**
> Los puntos de abajo son la foto al cierre de T1219 y **no se reescriben**; T1220 cierra o mueve:
> - **Comisiones — CERRADO**: PATCH parcial (`{notes}` → 200), `validTo` que corría un día, tasa
>   validada sobre el estado resultante, `employeeId` fuera del PATCH (400) y `cleanupAllTestData`
>   con `CommissionSettlementLine/Settlement/PlanTier/Plan` (sin workaround local); E2E
>   `commission-flows` **6/6 PASS** (133,486 s), unit **6 suites/60 tests PASS**.
> - **Importación masiva de maestros — CERRADA en backend**: `test/bulk-import.e2e-spec.ts`
>   **20/20 PASS** (78,236 s) + 4 fixes de producto (códigos de socios en lote, `sapCardCode`
>   duplicado → 400 por fila, monedas re-import; items celda vacía → `null` + fallback); unit
>   partners **40/40**, items **80/80**. Sigue sin Playwright de la pantalla de importación.
> - **CRUD retenciones/grupos — CERRADO**: suites nuevas `withholding-taxes-crud.e2e-spec.ts` +
>   `discount-groups-crud.e2e-spec.ts` (**15/15 PASS** iniciales; final **17/17** = WHT **10/10** +
>   discount **7/7** aislado tras un timeout Prisma de entorno en `effective-price` en la combinada) +
>   **9 hallazgos** de sonda corregidos y re-sonda 1/1; sin Playwright de retenciones/grupos.
> - **M15 — CERRADO**: run 3 **16/16 PASS** (16.4 min; exit 0; tenant 350 `humano-198277`; `FCP-2`/
>   830 `DRAFT`→`CLOSED`, pago 36 `POSTED` `branchId` 362, CxP 0→100→0, stock 1→3; `erp_test`
>   restaurada `1581ebecc03b`); compra local **directa** por UI (FCP manual → confirmar → pago), sin
>   recepción/GRIR/PO; robustez M0 para el 500 transitorio de `/setup/status` (en run 3:
>   `{"errores":1,"recuperado":true}`); runs 1 y 2 fallaron sólo M0 por timeouts Prisma del entorno.
>   El **POS por UI**, la importación desde cero y la NC/cierre por UI siguen pendientes.
> - **e2e-spec: 194 → 197** (194 + `bulk-import`, `withholding-taxes-crud`, `discount-groups-crud`);
>   `date-class-apariciones` y la diana de `derived-invariants` (82/78 → 86/81) se midieron y
>   corrigieron en `AGENTS.md`. **Railway sigue diferido** por decisión del usuario; **on-prem
>   actualizado y verificado a b.46/b.47** (health 200, conteos idénticos); hashes BE `b88547ac` ·
>   FE `9edaa707` · raíz `93eb05c`; cierre verificado (root): pre-push BE **440 suites / 6.161 tests PASS** (319,33 s; `root-be-push-t1220.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1220.log`), `ci:local` **13 pasos en verde** (`root-push-t1220.log`), **on-prem demo b.46** (468 s; `SaleInvoice=1`) y **TLS b.47** (450 s; `SaleInvoice=2`) con health 200 y conteos idénticos, cobertura T1220: comisiones **6/6**, importación masiva **20/20**, CRUD retenciones/grupos **17/17**, from-zero run3 **16/16** (M15), BE origin=deploy `b88547ac`, FE origin `9edaa707`, raíz `93eb05c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217)..

> **Actualización T1221 (2026-12-22) — ver [`certificacion-integral-t1221.md`](certificacion-integral-t1221.md).**
> Los puntos de abajo son la foto al cierre de T1219 y **no se reescriben**. T1221 mueve:
> - **M16 POS por interfaz — CERRADO**: run 1 **17/17 PASS** (10,9 min; exit 0; tenant 365
>   `humano-992102`; `erp_test` restaurada `82058bd5d066`); test 17.º del from-zero (abrir caja →
>   vender `ART-INV` → cerrar caja por `/pos-sessions`, con verificación API); la spec queda en **17 tests**.
> - **Playwright de comisiones + CRUD UI — CERRADO**: run3 **22/22 PASS** (21 tests + `auth.setup`;
>   0 failed / 0 skipped; 637,3 s / 10,6 min; `erp_test` restaurada `2983d4ae834a`); nuevo
>   `e2e/commission-plans-ui.spec.ts` (5/5, 14,2 s) + `withholding-taxes-crud-ui` 6/6 (13,8 s) +
>   `discount-groups-ui` 3/3 (13,5 s) + `landed-cost-ui` 2/2 (9,5 s) + `credit-note-return-pending-ui`
>   5/5 (17,2 s); run1: 3 PASS / 1 FAIL de spec (corregido) / 2 skip; run2 abortado a propósito (sin
>   tests).
> - **Residuales backend — CERRADOS (unit + E2E 18/18 PASS, 85,3 s)**: vigencia invertida de
>   `discount-groups` → **400** (`assertVigenciaCoherente`, upsert/bulk, +7 unit y caso E2E con
>   rollback); `cleanupAllTestData` borra `PartnerWithholdingTax` (WHT sin suplemento local); `PUT` sin
>   `discountPct` = 0 % (límite). Unit descuentos **25/25**, WHT **50/50**; 13 auditorías exit 0.
> - **Recuento:** `e2e-spec` sigue en **197**; from-zero **17 tests**; Playwright **+1 spec**;
>   `date-class-apariciones` 1764 → **1768** (`audit:agents-figures` 30/30).
> - **On-prem actualizado y verificado a b.48/b.49** (341 s / 327 s; health 200; conteos idénticos);
>   **Railway diferido**; hashes BE `d1b3e5c5` · FE `0b138dba` · raíz `911d417`; cierre
>   verificado (root): pre-push BE **440 suites / 6.168 tests PASS** (268,45 s; `root-be-push-t1221.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1221.log`), `ci:local` **13 pasos en verde** (`root-push-t1221.log`), **on-prem demo b.48** (341 s; `SaleInvoice=1`) y **TLS b.49** (327 s; `SaleInvoice=2`) con health 200 y conteos idénticos, M16 **17/17** (10,9 min; tenant 365 `humano-992102`; `FVE-7`/327 CLOSED; stock 3→2; sesión 16 CLOSED `difference` 0), Playwright **22/22** (5 specs; 10,6 min; `commission-plans-ui` 5/5 + CRUD UI + landed-cost + NC UI), residuales E2E **18/18** (85,3 s; WHT 10/10 + discount 8/8), BE origin=deploy `d1b3e5c5`, FE origin `0b138dba`, raíz `911d417`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).

> **Actualización T1222 (2026-12-22) — ver [`certificacion-integral-t1222.md`](certificacion-integral-t1222.md).**
> Los puntos de abajo son la foto al cierre de T1219 y **no se reescriben**. T1222 mueve:
> - **Playwright de comisiones con datos reales — CERRADO**: nuevo `e2e/commission-settlements-ui.spec.ts`
>   (3 tests: reporte real al 7,5 % del neto y totales; borrador por UI; contabilizar por UI →
>   POSTED, «Contabilizada» y asiento cuadrado con CxP al socio); run 1 **9/9 PASS** (574,3 s /
>   9,6 min; `commission-plans-ui` 5/5 + `commission-settlements-ui` 3/3 + `auth.setup`; `erp_test`
>   restaurada `68fe2c6211de`).
> - **From-zero M17/M18 por UI — CERRADO** (run 2 **19/19 PASS**, 10,55 min; exit 0; tenant 368
>   `humano-845549`; `erp_test` restaurada `620c55a898d5`; run 1: 17 passed · M17 FAIL de spec · M18
>   `did not run`): **M17** NC total de venta por UI
>   con restock y saldo a favor (factura nueva fuera de plazo 2026-10-15 → cobro → NC); **M18**
>   cierre de gestión/período y reapertura por UI (gestión aislada 2032); la spec queda en **19 tests**.
> - **Recuento:** `e2e-spec` sigue **197**; from-zero **17 → 19 tests**; Playwright **190 → 191**
>   specs; `date-class-apariciones` 1768; `audit:agents-figures` 30/30.
> - **Sin cambios de producto**: BE queda `d1b3e5c5`; **on-prem b.48/b.49 sin re-despliegue**;
>   **Railway diferido**; hashes FE `5c3656ea` · raíz `2e9d72b`; **cierre
>   verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1222.log`), `ci:local` **13 pasos en verde** (`root-push-t1222.log`), Playwright comisiones **9/9** (5 planes + 3 liquidaciones/reporte + `auth.setup`; 574,3 s / 9,5 min; reporte real 66,37 = 7,5 % del neto; borrador; contabilizar POSTED con asiento cuadrado 66,37 = 66,37 y CxP al socio), from-zero **19/19** (10,5 min; tenant 368 `humano-845549`; M17 `FVE-8`/328 → `NCR-1`/61 CLOSED con restock, saldo a favor/anticipo 100 y asiento 3424; M18 gestión 2032 `CIERRE-2032-7C1V` → cierre 3425 → reversa 3426, `isClosed` false), **sin cambios de producto** (BE queda `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `5c3656ea`, raíz `2e9d72b`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **19 tests**.

> **Actualización T1223 (2026-12-22) — ver [`certificacion-integral-t1223.md`](certificacion-integral-t1223.md).**
> Los puntos de abajo son la foto al cierre de T1219 y **no se reescriben**. T1223 mueve:
> - **Playwright de comisiones — CERRADO**: `e2e/commission-settlements-ui.spec.ts` pasa a **4
>   tests** (3 → 4) con el **borrado de un borrador por UI** (segundo borrador de ayer con factura
>   propia → «Borrar borrador» sin confirmación → DELETE 200, fila fuera, GET 404, período
>   re-liquidable; el `POSTED` no ofrece anular/reversar/borrar —límite— y su DELETE da 409); run 1
>   **10/10 PASS** (1 `auth.setup` + 5 `commission-plans-ui` + 4 `commission-settlements-ui`;
>   423,5 s / 7,0 min; `EXIT=0`; `erp_test` restaurada `ee98c68b6a9c`).
> - **From-zero M19 (NC parcial por UI) — CERRADO**: run 1 **20/20 PASS** (11,35 min; `exit=0`; tenant 370 `humano-943686`; `erp_test` restaurada `34c56decd51f`); factura nueva 2 × ART-INV a crédito
>   (fecha 2026-10-15) → «Copiar a → Nota de Crédito» → **Cant. 2 → 1** → NC 100 = 87 + 13; stock
>   2 → 0 → 1, kardex = stock; factura OPEN saldo/acreditado 100, pagado 0; CxC 400 → 300;
>   `advanceAR` 100 intacto; asiento NC que acredita CxC 100 y revierte ingreso 87, IVA 13 y COGS
>   35,31; IT 6 no revertido; la spec queda en **20 tests**.
> - **Recuento:** `e2e-spec` sigue **197**; from-zero **19 → 20 tests**; Playwright **191** specs
>   (spec modificado, no nuevo); `date-class-apariciones` 1768; `audit:agents-figures` 30/30.
> - **Sin cambios de producto**: BE queda `d1b3e5c5`; **on-prem b.48/b.49 sin re-despliegue**;
>   **Railway diferido**; hashes FE `4be538c9` · raíz `PENDIENTE_HASH_ROOT`; **cierre
>   verificado (root):** pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1223.log`), `ci:local` **13 pasos en verde** (`root-push-t1223.log`), Playwright comisiones **10/10** (5 planes + 4 liquidaciones + `auth.setup`; 423,5 s / 7,0 min; nuevo borrar borrador por UI: DELETE 200 sin confirmación, fila fuera, GET 404, período re-liquidable; POSTED sin anular/reversar/borrar → 409 esperado), from-zero **20/20** (11,3 min; tenant 370 `humano-943686`; M19: `FVE-9`/329 OPEN 200 → `NCR-2`/62 CLOSED 100 con cantidad 1, stock 2→0→1, CxC 400→300, `advanceAR` 100, asiento NC 3430 cuadrado, IT 6 no revertido), **sin cambios de producto** (BE `d1b3e5c5`, origin=deploy; pre-push BE de T1221 ya verde), on-prem **b.48/b.49** sin re-despliegue (health 200; verificado en T1221), FE origin `4be538c9`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217); `e2e-spec` **197**; Playwright **191** specs; from-zero **20 tests**.

**P0 — pendientes de esta misma ronda (los cierra el root/lead con su log):**

1. **Run retenido + invariantes del tenant from-zero — CERRADO** (ver §3.2): run retenido **15/15**
   (9.8 min; tenant 298 `humano-271967`); batería versionada **22 PASS · 0 FAIL · 7 NA** con
   **I02, T15, I04 y T02 PASS** (`t1219-fromzero-invariants.log`); `erp_test` restaurada en
   `63442405ab6c` (`t1219-fromzero-restore.log`). Sin acción pendiente.
2. **Cobertura de producción/activos y comisiones — CERRADO** (ver §3.4): Playwright UI **13/13
   PASS** (8m54s; `kardex` 5/5, `production-full-journey-ui` 7/7, `erp_test` restaurada
   `1987e8da2d71`); backend cobertura **13/13 suites · 91/91 tests PASS** (Jest 612,522 s;
   `JEST_EXIT=0`); **suite nueva de comisiones `test/commission-flows.e2e-spec.ts` 6/6 PASS** (Jest
   57,462 s); total backend **14 suites · 97 tests PASS** y **total cobertura 27 suites · 110 tests
   PASS**. Sin FAIL que triar; `erp_test` libre. Sin acción pendiente.
3. **Hashes/cierre — cerrados por root:** BE `caca8538` (impl `abcaf849`), FE `78a6cbde` (impl `d7263d51`), raíz `10d1312`; **cierre verificado (root):** pre-push BE **438 suites / 6.141 tests PASS** (214,24 s; `root-be-push-t1219.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1219.log`), cobertura T1219 **27 suites · 110 tests PASS** (UI 13 + backend 14 suites/97 tests, incluida `commission-flows` 6/6), from-zero **15/15** ×2 + invariantes **22 PASS · 0 FAIL · 7 NA**, `ci:local` **13 pasos en verde** (`root-push-t1219.log`), BE origin=deploy `caca8538` (impl `abcaf849`), FE origin `78a6cbde` (impl `d7263d51`), raíz `10d1312`; **Railway diferido por decisión del usuario** (no reintentado; backend productivo sigue sin verificar; Vercel gules sirve T1217); on-prem b.44/b.45 sin cambios (T1219 no toca producto; health y conteos verificados en T1218). **Sin pendientes de esta ronda.**

*Nota:* la suite nueva de comisiones quedó **incluida** en T1219 (6/6 PASS; archivo
`backend-erp/test/commission-flows.e2e-spec.ts`); `cert-flows` estaba confirmando sus gates estáticos
al cierre (no forman parte de los gates de esta redacción). El total backend pasó de 13/91 a
**14 suites/97 tests**, y el total de cobertura de **26 suites/104 tests** a **27 suites/110 tests**.

**P1 — próximos incrementos (huecos concretos):**

4. **M15 — POS por UI en el tenant from-zero** (abrir caja, vender, cobrar, cerrar) y, después,
   **importación desde cero** (FRC/FCP/PDE/clearing/provisión/variación/F4) y **NC/cierre/reapertura
   por UI**. Hoy la operación from-zero por pantalla es M14 (venta directa + cobro) y el resto de
   M7b–M13 es API.
5. **Comisiones — E2E backend CERRADO en T1219**: `test/commission-flows.e2e-spec.ts` **6/6 PASS**
   (plan/validaciones, factura atribuida → reporte, guarda sin socio, devengo `COM-AAAAMM`,
   liquidación/contabilización, alternatividad devengo↔liquidación y aislamiento). Sigue pendiente el
   **Playwright de comisiones** (pantallas `/commission-plans`, `/commission-settlements`, reporte).
6. **Importación masiva de maestros**: E2E de `POST /items/bulk-import` y
   `POST /partners/bulk-import` (multipart/XLSX, vacío→400, límite de filas, atomicidad,
   duplicados, aislamiento). `bulk-import-stock` ya tiene E2E.
7. **CRUD/lifecycle de retenciones y grupos de descuento** (create→list→update→delete, guarda en
   uso, aislamiento).
8. **Retenciones, IUE/RC-IVA/IT e importación (T05–T11) en el tenant from-zero** (siguen NA).
9. **Cobertura pendiente de T1218**: suite backend completa (**197 e2e-spec** al cierre T1220:
   194 de T1218 + `commission-flows` (T1219) + `bulk-import`, `withholding-taxes-crud` y
   `discount-groups-crud` (T1220); T1218 medía ~1.523 declaraciones `it/test`) y Playwright funcional
   completo; capturas durables y aserción global de consola; inmutabilidad criptográfica; `erp_db`
   con `prisma migrate status` en el checklist (no usarlo como base de certificación).

**Hallazgos de la suite de comisiones (`cert-flows`; T1219 — a tener en cuenta al seguir):**

- **(a) Helper de limpieza:** `cleanupAllTestData` no borra `CommissionSettlement`/`CommissionPlan`
  → FK `CommissionSettlement_employeeId_fkey` en `afterAll` y tenants huérfanos; la suite nueva lo
  resuelve con un **workaround local** (borra settlement + plan antes de `cleanupAllTestData`).
  **Propuesta:** incorporar ambos modelos al helper (**no hecho** en T1219).
- **(b) Hallazgo de producto — NO corregido en T1219 (queda para el siguiente):**
  `PATCH /api/commission-plans/:id` con sólo `{notes}` responde **400** (`salesPersonId`/`validFrom`
  requeridos) pese al DTO `PartialType` («todos opcionales»).
- **(c) Precondiciones del flujo:** `accrue`/`contabilizar` exigen **gestión + período abiertos**, y
  la factura debe crearse **después del `Employee`** (la liquidación detalla por
  `SaleInvoice.employeeId`).

**P2 — cuando se retome:**

10. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
11. UAT `erp_uat2`/on-prem: re-sondear cuando corresponda; backfill de los 49 cobros históricos con
    `branchId` NULL sólo si se migra esa base.

---

## 5. Evidencia y logs

Directorio: `%TEMP%\purchase-audit-fase2\` (salvo los gates de la raíz, `docs-t1219-*`).

| Archivo | Qué contiene |
|---|---|
| `t1219-fromzero-run1.log` | From-zero run 1 (no retenido): **15 passed (14.9m)**; `RECORRIDO_*` (tracking, traza inicial, M14); `erp_test` restaurada `65cfdc4cb34e` |
| `t1219-fromzero-run1.meta` | `exit=0 start=2026-12-22T06:22:44-04:00 end=06:37:39 durationMin=14.92` |
| `t1219-fromzero-retain.log` | Run retenido (sin teardown): **15 passed (9.8m)**; tenant 298 `humano-271967`; `RECORRIDO_TRACKING_API`/`TRAZA_INICIAL`/`M14_UI` |
| `t1219-fromzero-retain.meta` | `exit=0 start=2026-12-22T06:38:06-04:00 end=06:47:53 durationMin=9.77` |
| `t1219-fromzero-invariants.log` | Batería versionada sobre tenant 298: **22 PASS · 0 FAIL · 7 NA**; S00 PASS; I02/T15/I04/T02 PASS; T05–T11 NA |
| `t1219-fromzero-restore.log` | Restauración de `erp_test` tras el run retenido: huella idéntica `63442405ab6c`, 230 tablas, `changed: []` |
| `t1219-tenant.sql`, `t1219-verify-restore.sql` | SQL auxiliar para localizar el tenant retenido y verificar la restauración |
| `t1219-invariants-check.log` | `node --check` OK; `--help` OK; `--self-test` 20/20 |
| `t1219-invariants-demo-clone.log` | Corrida demo `erp_certificacion_demo` (tenant 1, 140 migraciones): **20 PASS · 2 FAIL · 7 NA**; S00/T02 PASS; I01/I04 FAIL por stock demo sin kardex/GL |
| `t1219-invariants-doc-para-docs.md` | Bloque de documentación entregado por `cert-invariants` (uso, cambios I04/T02/S00, evidencia, límites) |
| `t1219-invariants-resultado.md` | Resultado consolidado de `cert-invariants`: entregables, correcciones I04/T02, veredicto from-zero 22 PASS/0 FAIL/7 NA y demo |
| `t1219-invariants-gates.log` | sha256 del script/package/declarations/baseline, `git status`/`diff --stat` y `audit:detectors:check` verde (26/0/0) |
| `t1219-demo-snapshot.json` | Snapshot local de la demo (version 1, tenant 1, `takenAt` 2026-12-22T10:31:45.769Z) |
| `t1219-coverage-inventario-plan.md` | Inventario y plan de cobertura (Playwright `kardex` + `production-full-journey-ui`; backend 13 suites / 91 tests; huecos: comisiones, bulk import, CRUD retenciones/grupos) |
| `t1219-coverage-ui-1.log` / `.json` / `-summary.json` / `.meta` | Playwright UI-1: **13/13 PASS** (8m54s; `auth.setup` 1/1, `kardex` 5/5, `production-full-journey-ui` 7/7; 0 unexpected/flaky); `erp_test` restaurada `1987e8da2d71` |
| `t1219-coverage-backend-prepare.log` | `test:e2e:prepare`: OK; `erp_test` en sync (140 migraciones); `PREP_EXIT=0` |
| `t1219-coverage-backend-e2e.log` / `.meta` | Backend E2E cobertura: **13/13 suites · 91/91 tests PASS**; Jest 612,522 s (10m12,5s); pared 10m26s; `JEST_EXIT=0`; 0 FAIL |
| `t1219-coverage-commission-e2e.log` / `.meta` | Comisiones (suite nueva): **6/6 PASS**; suite 56,241 s; Jest 57,462 s; pared 59 s (07:19:56→07:20:55); `JEST_EXIT=0`; dos tenants (devengo / liquidación) |
| `t1219-cleanup-leftovers.ts` | Limpieza de leftovers en `erp_test` tras la suite de comisiones; el lead dejó `erp_test` libre |
| `t1219-inventory.cjs`, `t1219-backend-list.txt` | Inventario read-only de specs y lista de suites backend de la cobertura |
| `docs-t1219-invariants-guard.log` | Guarda `erp_db` del instrumento versionado: `ABORTADO`, exit 2 sin conectar |
| `docs-t1219-encoding.log` | `npm run audit:encoding:check`: VERDE (369 root + 1.768 BE + 2.205 FE ficheros; 0 sin declarar, 0 huérfanas) |
| `docs-t1219-encoding-untracked.log` | R1/R2 (mismo regex del gate) sobre lo no cubierto: plan T1219/T1218, fila T1219 de AUDIT, entradas nuevas de CHANGELOGs: 0 controles, 0 mojibake |
| `docs-t1219-agents-figures.log` | `npm run audit:agents-figures`: VERDE, `figuras=30 verdes=30 rojas=0 no_medidas=0` |
| `docs-t1219-diff-check.log` | `git diff --check` exit 0 en raíz, `backend-erp` y `erp-frontend` |
| `docs-t1219-typecheck-e2e.log` | `npm run typecheck:e2e` (frontend): exit 0, 0 errores |

**Fuera del repo / temporales:** `erp-frontend/e2e-cert-retain.config.ts` (untracked; config temporal
del run retenido; no commitear sin decisión). La spec escribe capturas en
`erp-frontend/test-results/recorrido-humano/` (p. ej. `m1-centro-humano-271967.png` durante el run),
pero **no sobreviven al cierre**: Playwright limpia `test-results/` (verificado por `t1219-fromzero`;
la evidencia persistente es el log `RECORRIDO_*`).

---

## 6. Límites honestos

- **La corrida from-zero sigue sin ser «todo por interfaz».** UI: **M0–M7** (configuración) y
  **M14** (venta directa + cobro). **M7b–M13 son API** (nivel de cuenta, compra, inventario, venta,
  lote/serie, comisión, POS y cierre). **M15 (POS por UI)**, la **importación desde cero** y la
  **NC/cierre por UI** **no** se hicieron; quedan como pendientes.
- **M14 es una venta directa manual + su cobro**, no una venta completa con pedido/reserva/entrega ni
  NC. La API sólo lee/verifica en M14 (no escribe), pero la factura manual no ejercita el circuito
  completo de M15.
- **La traza inicial (lote/serie) se crea por API** en M7b y se pasa en la entrada de stock: lo que
  se configura **por UI** es el `trackingType` (M7). No se declara la creación de lote/serie por
  pantalla.
- **Run retenido e invariantes: medidos, con sus NA.** 22 PASS · 0 FAIL · **7 NA** (T05–T11 no
  ejercitados en from-zero): no es «todo verificado», es «todo lo ejercitado cuadra». El resultado
  (22 PASS) supera la expectativa (~21) porque I01 e I05 también quedaron en PASS; la evidencia es
  `t1219-fromzero-invariants.log` y la restauración `63442405ab6c`.
- **Cobertura: 27 suites · 110 tests PASS (UI 13 tests + backend 14 suites/97 tests), pero acotada a
  lo corrido.** Cubre G3 por UI, kardex por UI, 7 `production-*`, `uat2-p2-d13`, activos fijos,
  apertura/tracking, ensamblaje y comisiones (E2E backend); **no** cubre importación masiva de
  maestros, lifecycle de retenciones/grupos, Playwright de comisiones, la suite completa de backend
  ni el Playwright funcional completo.
- **Batería demo:** 2 FAIL (I01/I04) por el stock del seed demo (4.123.965) sin kardex ni GL de
  apertura: es limitación del demo, **no** certificación del flujo; con el script corregido el demo
  sigue sin ser base de certificación. `T05`–`T11` NA (no ejercitados).
- **La batería versionada no es gate de pre-push/CI** y su `--self-test` es puro (no toca SQL/datos);
  no sustituye a los instrumentos existentes. Tiene tolerancias declaradas por chequeo y límites
  conocidos (p. ej. T02 no ve una cuenta de control no mapeada ni en `Partner.*` ni en defaults;
  I04 excluye clearing puro que no sea inventario).
- **Railway diferido** por decisión del usuario: el backend productivo sigue **sin verificar** desde
  T1218 (404 fallback, CLI sin sesión). No es pendiente de esta ronda; cuando se retome hay que
  verificar `/health`, `/api-json`, logs, build y espejos.
- **Hallazgos de comisiones (T1219, `cert-flows`):** (a) `cleanupAllTestData` no borra
  `CommissionSettlement`/`CommissionPlan` → FK `CommissionSettlement_employeeId_fkey` en `afterAll` y
  tenants huérfanos; la suite nueva lo rodea con un **workaround local** (borra settlement + plan
  antes del cleanup); **propuesta:** incorporarlos al helper (no hecho). (b) **Hallazgo de producto
  NO corregido en T1219:** `PATCH /api/commission-plans/:id` con sólo `{notes}` → **400**
  (`salesPersonId`/`validFrom` requeridos) pese al DTO `PartialType` («todos opcionales»); queda
  para el siguiente incremento. (c) `accrue`/`contabilizar` exigen **gestión + período abiertos**, y
  la factura debe crearse **después del `Employee`** (la liquidación detalla por
  `SaleInvoice.employeeId`).
- **Huecos sin E2E al cierre de T1219:** importación masiva de ítems/socios, lifecycle de
  retenciones y grupos de descuento; **Playwright de comisiones** (su E2E backend ya existe); suite
  backend completa (**197 e2e-spec** al cierre T1220; 194 en T1218) y Playwright funcional completo
  no corridos; inmutabilidad criptográfica no existe; `erp_db` con drift (no es base de
  certificación). **[Actualización T1220:** la importación masiva y el CRUD ya tienen E2E backend
  (`bulk-import` 20/20; `withholding-taxes-crud` + `discount-groups-crud`; ver plan T1220 §2.2/§2.3);
  siguen sin Playwright.]
- **Sin cambios de producto en T1219:** sólo spec from-zero
  (`erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts`), **test nuevo**
  (`backend-erp/test/commission-flows.e2e-spec.ts`, 6 tests), script nuevo + scripts npm +
  declarations/baseline de detectores (`backend-erp`) y documentación. `e2e-cert-retain.config.ts`
  sigue untracked; no se commitea.
- **`AGENTS.md` / `audit-agents-figures.declarations.json` no se tocaron**: el gate quedó 30/30 verde
  antes y después. La cifra histórica del gate de detectores en `AGENTS.md` (20 `audit-*.mjs`, 2 sin
  self-test, medida 2026-10-25) no es una figura vigilada y hoy el gate publica 26/0/0; se deja
  anotado para que el root decida si la refresca.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  suites completas. Los `docs-t1219-*` son de la redacción, no sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| ~~placeholder de invariantes (I02/T15/I04/T02)~~ | **RESUELTO** en §0/§3.2/§4 | Ya no es placeholder: run retenido **15/15** (9.8 min) + invariantes **22 PASS · 0 FAIL · 7 NA** (I02/T15/I04/T02 PASS) + `erp_test` restaurada `63442405ab6c` |
| ~~placeholder de cobertura~~ | **RESUELTO** en §0/§2.3/§3.4/§4 | Ya no es placeholder: UI **13/13 PASS** (8m54s) + backend cobertura **13/13 suites · 91/91 tests** (10m12,5s Jest) + **comisiones 6/6 PASS** (57,462 s) = backend **14 suites/97 tests**, total **27 suites · 110 tests PASS**; `erp_test` restaurada `1987e8da2d71`; logs `t1219-coverage-*` |
| `caca8538` (impl `abcaf849`) | este plan, `AUDIT.md` T1219, `backend-erp/CHANGELOG.md` #128 | **Puesto**: commit backend T1219 (batería versionada + suite nueva `commission-flows` + package + declarations + baseline + CHANGELOG; cierre `caca8538`) |
| `78a6cbde` (impl `d7263d51`) | este plan, `AUDIT.md` T1219, `erp-frontend/CHANGELOG.md` #142 | **Puesto**: commit frontend T1219 (spec from-zero + CHANGELOG; cierre `78a6cbde`) |
| `10d1312` | este plan, `AUDIT.md` T1219 | **Puesto**: SHA del commit raíz (commit D + cierre) |
| cierre verificado (root) | este plan, `AUDIT.md` T1219, CHANGELOGs | **Puesto**: pre-push BE **438 suites / 6.141 tests PASS** (214,24 s; `root-be-push-t1219.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1219.log`), cobertura T1219 **27 suites · 110 tests PASS** (UI 13 + backend 14 suites/97 tests, incluida `commission-flows` 6/6), from-zero **15/15** ×2 + invariantes **22 PASS · 0 FAIL · 7 NA**, `ci:local` **13 pasos en verde** (`root-push-t1219.log`), BE origin=deploy `caca8538` (impl `abcaf849`), FE origin `78a6cbde` (impl `d7263d51`), raíz `10d1312`; **Railway diferido por decisión del usuario** (no reintentado; backend productivo sigue sin verificar; Vercel gules sirve T1217); on-prem b.44/b.45 sin cambios (T1219 no toca producto; health y conteos verificados en T1218). |

**Cierre de la redacción:** `docs-t1219` (task-136) creó este plan, actualizó T1218 §8.7/§8.8 con
referencias a T1219, añadió la fila T1219 a `AUDIT.md` (2 celdas, CRLF preservado, pipes escapados),
y las entradas #128 (backend) y #142 (frontend) de los CHANGELOG. **No tocó** producto, tests,
scripts, `docs/plans/recorrido-humano-desde-cero.md`, `AGENTS.md` ni
`scripts/audit-agents-figures.declarations.json`; **no commiteó**. La suite nueva
`backend-erp/test/commission-flows.e2e-spec.ts` la creó `cert-flows` (no `docs-t1219`). Los hashes y
el cierre pendientes los cierra el root.
