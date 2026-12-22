# Plan — parametrización contable: P1 (E1/E2/E3/E4/E9, T1213–T1214), P2 (E6–E8/E10–E16 + informe de clearing E17/C7, T1215) y provisión estimada de costos de importación (T1216–T1217: cierre del alcance aprobado)

> **Estado (2026-12-21, cierre T1217: la provisión estimada está COMPLETA en su alcance aprobado
> T1216+T1217).** **T1213** (E1/E2/E4) y **T1214** (E3/E9) dejaron resueltos los huecos P1.
> **T1215** cierra el **P1 restante** —**E17/C7**, informe de saldo de tránsito/clearing (backend +
> pantalla + CSV)**— y el **hardening P2 E6–E8 y E10–E16** (ajuste de inventario, ensamblaje, G2,
> extracto, conciliación, cobros/pagos a cuenta, indicador de impuesto, FX global, retiro del rol
> muerto `ICE_EXPENSE` y drift de comentarios). **T1216** implementa la **primera versión aprobada
> de la provisión estimada de costos de importación** (§9–§10): captura del estimado en la
> **recepción (FRC)** antes de confirmar, **devengo atómico** al confirmar (PDE estimado
> `isEstimate=true`, `status=APPLIED`, asiento Dr Inventario/COGS · Cr Provisión), **PDE final** que
> anula el estimado y aplica el costo real en la misma transacción (`estimateId`), **anulación
> manual** del estimado por el flujo existente, y **reporte de provisiones**
> (`GET /reports/landed-cost-provisions`) + sección en la pantalla de clearing. **T1217** completa
> el alcance aprobado (§10.11): **variación P&L opcional por tipo** (`varianceAccountId`, modo
> variación homogéneo, estimado **`SETTLED`**, asiento único de regularización, reversión al anular
> el final y 400 al anular un estimado regularizado), **plantillas de costo estimado por tipo**
> (`estimateDefaultMode`/`estimateDefaultValue`: `NONE`/`FIXED`/`PERCENT_VALUE`, solo precarga en
> UI), **costos estimados planificados en el Pedido de Compra** y su copia a la recepción,
> **`POST /landed-costs/:id/apply-estimate`** (PDE estimado manual desde un DRAFT de recepción o de
> **FCP directa**), **reporte de provisiones completo** (filtros UI tipo/proyecto, origen FCP
> directa, CSV propio, historial **estimado vs real** `settled[]`, resumen `settledEstimates`/
> `settledVarianceBase`) y **F4 con `varianceTotal`** e identidad
> `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`. **Schema aditivo** con
> migración `20261221210000_t1217_estimate_completion` (`erp_db` y `erp_test` en **140**; UAT/on-prem
> y `erp_test` de UAT pendientes root). **Sin cuentas fijas, `EntryType`, mapeos ni permisos
> nuevos**: `varianceAccountId` y la plantilla son opt-in por `LandedCostType` (la cuenta de
> provisión sigue siendo opt-in). **Lo que queda como límite declarado** (política mixta, IVA
> estimado, G2 automática, CSV maestro sin cuentas/plantilla, un solo estimado por origen, sin
> Playwright nuevo, etc.) está en **§10.10** (se retiraron los límites que T1217 resolvió).
>
> **Origen.** Auditoría independiente de T1212 (solo lectura,
> `%TEMP%\purchase-audit-fase2\audit-acct-report.md` §3 y §6): 33 familias de asientos automáticos,
> 17 excepciones **E1–E17** y 7 hallazgos **C1–C7** (+ C8). T1213 es el incremento P1 que saca los
> **últimos códigos fijos** de apertura/cierre (E1/E2) y hace **visible y creable** la
> parametrización contable (E4); T1214 valida cuentas de maestros y asientos (E3/E9); T1215 cierra
> el informe de clearing (E17/C7) y el hardening P2 (E6–E8, E10–E16); T1216 materializa la
> **decisión del usuario** sobre la provisión estimada, con la captura en la recepción y la
> regularización por el PDE final; T1217 cierra el alcance aprobado con la variación P&L, las
> plantillas, el Pedido de Compra, la FCP directa estimada, el reporte completo y F4 con variación.
>
> **Guías y ledger.** Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
> **§7.f** (T1213), **§7.g** (T1214), **§7.h** (T1215), **§7.i** (T1216) y **§7.j** (T1217) nuevas,
> §7.d.6/§7.e.6/§7.e.8/§7.f.6/§7.g.6/§7.h.7 actualizadas; parametrización:
> [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) **§2.5–§2.11/§9/§10**;
> manuales: [`03-contabilidad-e-impuestos.md`](../user-manual/03-contabilidad-e-impuestos.md)
> §2.3–2.8 y [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md)
> §2.4/§3/§5.7/§6 y [`07-compras.md`](../user-manual/07-compras.md) **§9.7**/§10/§13/§14;
> flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §4 y
> [`matriz-flujos.md`](matriz-flujos.md) **§7.10–§7.14**; ledger: [`AUDIT.md`](../../AUDIT.md)
> **T1213**, **T1214**, **T1215**, **T1216**, **T1217**; CHANGELOG backend **#122/#123/#124/#125/#126**
> y frontend **#137/#138/#139/#140**. Hashes/cierre root: `ab6ab8d8` (BE; impl. `4ac71371`), `027954c6` (FE; impl. `db2021e2`),
> `PENDIENTE_HASH_ROOT` (raíz); cierre verificado (ver `AUDIT.md` **T1217**).

---

## 0. Resumen ejecutivo

| Pieza | Hallazgo de la auditoría T1212 | Estado tras T1213–T1215 | Dónde se ve |
|---|---|---|---|
| **E1** | Apertura de inventario contra el código fijo `3.1.4.01.001` (409 si el plan no lo tiene) | **RESUELTO**: fila `OPENING_BALANCE / INVENTORY_OPENING`; fallback legado por código; sin cuenta → **400 accionable** (antes 409) | §2.3; guía de parametrización §2.6 |
| **E2** | Cierre/apertura de ejercicio con códigos fijos `3.1.3.02.001/002`; en apertura la pata del resultado se **omitía en silencio** y luego fallaba «no balancea» | **RESUELTO**: filas `OPENING_BALANCE / RETAINED_EARNINGS`, `OPENING_BALANCE / ACCUMULATED_LOSS`, `YEAR_CLOSING / RETAINED_EARNINGS`, `YEAR_CLOSING / ACCUMULATED_LOSS`; fallback legado; **400 accionable** si falta | §2.4–§2.5; guía de parametrización §2.6 |
| **E4** | `coverage` solo recorría roles de artículo; la pantalla solo dibujaba placeholders de `STOCK_ENTRY/EXIT/ADJUSTMENT` y dejaba documentos inalcanzables | **RESUELTO**: catálogo dinámico por documento (`GET /account-mappings/document-entry-types`), `coverage` extendido (`documentos[]`, `maestros[]`, resúmenes y faltantes), tarjeta **«Cobertura de parametrización»** y placeholders creables en `/account-mappings` | §3; guía de parametrización §2.7 |
| **E3 / E9** | Cuentas de maestros leídas «en crudo» y `persistManualJournalEntry` sin validar cuentas | **RESUELTO EN T1214** (mismo cierre, backend): validador central `account-usage-validation.util.ts` en `asset-categories`, `banks`, `withholding-taxes`, `contraAccountId` del alta de activo y en `persistManualJournalEntry` / `POST/PATCH /journal-entries` | §7; guía §10 |
| **E6–E8 / E10–E16** | Huecos de validación (ajuste de inventario, ensamblaje, G2, extracto, conciliación, cobros/pagos a cuenta, indicador de impuesto, FX global), rol muerto `ICE_EXPENSE`, drift de comentarios | **RESUELTO EN T1215 (§8.4)**: naturaleza/moneda en E6–E8; validador central en E10–E14; `ICE_EXPENSE` retirado (51 → 50 `EntryType`); comentarios E16 corregidos. Límites declarados en §8.4 | §8.4; guía §10 |
| **Provisión estimada** | Devengo/variación al recibo; G2 automática | **COMPLETA EN SU ALCANCE APROBADO T1216+T1217 (§9–§10.11)**: T1216 puso la captura en la recepción (FRC), el devengo atómico (PDE estimado `isEstimate=true`/`APPLIED`, Dr Inventario/COGS · Cr Provisión), el PDE final (`estimateId`), la anulación manual y el reporte de provisiones; **T1217** suma **variación P&L** (`varianceAccountId`, modo homogéneo, estimado `SETTLED`, asiento único, reversión al anular el final), **plantillas por tipo**, **costos estimados en el Pedido de Compra** (copia a recepción), **`apply-estimate`** (PDE estimado manual desde DRAFT de recepción o FCP directa), **reporte con filtros UI/CSV/historial estimado vs real** y **F4 con `varianceTotal`**. **G2 automática sigue manual** (límites §10.10) | §10–§10.11; `ACCOUNTING_ENTRIES_GUIDE.md` §7.i–§7.j; guía §2.10–§2.11 |
| **Reporte de saldo de clearing** (C7/E17) | Conciliación guiada del saldo de tránsito | **RESUELTO EN T1215 (§8.1–§8.3)**: `GET /reports/landed-cost-clearing` + pantalla `/reports/landed-cost-clearing` + CSV | `ACCOUNTING_ENTRIES_GUIDE.md` §7.h; manual 11 §5.7 |
| **Provisiones de costos estimados** (T1216) | Ver el pasivo devengado pendiente de regularizar | **RESUELTO EN T1216 (§10.7) y AMPLIADO EN T1217 (§10.11.7)**: `GET /reports/landed-cost-provisions` + sección **«Provisiones de costos estimados»** en `/reports/landed-cost-clearing`; T1217 agrega filtros UI `expenseTypeId`/`projectId`, origen FCP directa, `varianceMode`, **CSV propio**, **historial `settled[]` estimado vs real** y resumen `settledEstimates`/`settledVarianceBase` | `ACCOUNTING_ENTRIES_GUIDE.md` §7.i.6 y §7.j.6; manual 11 §5.7 |

**Lo que gana el usuario.** Las cinco cuentas de apertura/cierre se configuran en **Configuración →
Mapeos contables** (pestaña **General**), con el mismo patrón que el resto de mapeos: una fila
activa manda; si no hay fila activa, el motor conserva el comportamiento anterior por **código
legado**; si no hay ninguna, el error dice **qué fila, qué código legado y qué pantalla** tocar. La
pantalla de Mapeos publica **todos** los documentos y roles que el motor espera —incluso los que no
tienen fila— y una tarjeta de **cobertura** de solo lectura dice qué falta por mapear y qué maestros
tienen cuentas sin configurar.

**Lo que gana el usuario con T1215.** En **Informes → Reportes → «Saldos de tránsito / clearing»**
ve, por cuenta de tránsito, cuánto gasto de importación está **facturado pendiente de capitalizar**,
de dónde viene (FCP/FRC/PDE/NC/devolución) y con qué movimientos y saldo corrido; puede exportarlo a
CSV y conciliarlo contra el mayor. Y las cuentas que captura a mano en ajustes de inventario,
ensamblaje, revalorización G2, extractos, conciliaciones, cobros/pagos a cuenta, indicadores de
impuesto y diferencia de cambio dejan de saltarse la naturaleza/moneda o la usabilidad: o se usa la
cuenta correcta determinada o el sistema responde **400** diciendo cuál y por qué.

**Lo que gana el usuario con T1216.** En la **Recepción de Compra** captura, antes de confirmar, los
**costos estimados de importación** (flete, aduana, agente…) por tipo de gasto con cuenta de
provisión configurada. Al confirmar, el inventario entra valorizado con el estimado y se devenga el
pasivo (**Dr Inventario/COGS · Cr Provisión**) en la misma transacción del stock y del asiento de
recepción. Cuando llega la factura real y se aplica el **PDE final** (con los costos reales), el
estimado se **anula** y el costo real queda en Inventario/COGS: la provisión y el clearing quedan en
cero y el inventario queda al costo real, sin importar si el real fue mayor o menor. El PDE estimado
se ve como **«Estimado»** en el listado/detalle y se puede **anular** con motivo (revierte devengo y
valoración). El informe de clearing suma la sección **«Provisiones de costos estimados»** con la
lista de PDE estimados vigentes y su total pendiente por cuenta de provisión.

**Lo que gana el usuario con T1217 (cierre del alcance aprobado).** El estimado ya no tiene una sola
política: si **todos** los tipos del estimado declaran una **cuenta de variación P&L**
(`varianceAccountId`, EXPENSE/COST), el PDE final **regulariza** el estimado en un **asiento único**
(Dr Provisión + Dr variación por el exceso / Cr variación por el defecto / Cr cuentas reales) y el
**inventario/COGS queda al estimado** (estimado `SETTLED`); si ninguno la declara, se conserva el
modo estándar T1216 (anular estimado + aplicar real). Los **tipos de gasto** pueden guardar una
**plantilla** (importe fijo o % del valor de la mercadería) que **sugiere líneas** en la recepción y
en el **Pedido de Compra** (editable/borrable; no contabiliza sola); el pedido **planifica** los
costos estimados y la recepción que nace de él los **copia como borrador editable**; el **PDE
estimado manual** se aplica desde un DRAFT de recepción o de **FCP directa** con
`POST /landed-costs/:id/apply-estimate` y el PDE final de la misma FCP lo regulariza; el **reporte de
provisiones** filtra por tipo y proyecto, exporta **CSV** e incluye el **historial estimado vs
real** de los regularizados (estándar y variación); y **F4** muestra una columna y totales de
**variación P&L** (`expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`).

**Lo que NO cambia.** El resto del asiento de apertura (Dr Inventario por jerarquía del artículo,
balance, período, exclusiones T149/T121, idempotencia), el cierre (cuentas de resultado, D2,
idempotencia), el clearing de T1212, la determinación de cuentas, los asientos de los caminos que ya
validaban y los límites declarados (C6, C8, ND, devolución logística, G2 automática). Quien no
captura `estimatedCosts` (recepción sin estimado, FCP directa de T1209 sin `apply-estimate`, PDE
manual) sigue con el flujo actual sin cambios; la provisión, la variación y la plantilla son
**opt-in por tipo** y no hay cuentas fijas, `EntryType`, mapeos ni permisos nuevos.

---

## 1. Contexto, alcance y no-alcance

### 1.1 Lo que pedía la auditoría (§6, P1 y P2)

1. Sacar los códigos fijos de apertura/cierre a parametrización (E1/E2).
2. Validar las cuentas de los maestros que hoy se leen en crudo (E3/E9).
3. Extender la cobertura de parametrización y publicar los roles esperados por documento (E4).
4. Reporte de saldo de clearing (C7/E17) — P1; y el hardening P2: E6–E8, E10–E16.
5. Provisión estimada / devengo y variación (evolución; decisión del usuario, **no** es un bug) —
   **implementada en T1216 (§10) y completada en T1217 (§10.11)** en el alcance aprobado.

**T1213 toma 1 y 3** (E1/E2/E4). **T1214, en el mismo cierre, toma 2** (E3/E9). **T1215 toma el
punto 4** (informe de clearing C7/E17 + hardening E6–E8/E10–E16, §8). **T1216 toma el punto 5**:
la **provisión estimada** aprobada por el usuario se implementa en su primera versión (**§9–§10**),
con captura en la recepción, devengo atómico, PDE final y reporte de provisiones. **T1217 cierra el
punto 5** con lo que T1216 dejó fuera (**§10.11**): variación a cuenta P&L (`varianceAccountId`,
modo homogéneo, `SETTLED`), plantillas por tipo, costos estimados en el Pedido de Compra, PDE
estimado manual desde FCP directa (`apply-estimate`), reporte con filtros UI/CSV/historial y F4 con
variación. Lo que sigue fuera (G2 automática, IVA estimado, política mixta, CSV maestro sin
cuentas/plantilla, etc.) está declarado en **§10.10**. Los límites C6, C8, ND, devolución
logística, G2 automática y estándar/moving-average siguen declarados como límites.

### 1.2 Alcance exacto de T1213

| Dentro de T1213 | Fuera de T1213 (T1214 en el mismo cierre / pendiente) |
|---|---|
| 3 `EntryType` nuevos y 2 `documentType` nuevos | E3/E9 (los toma T1214 en el mismo cierre: `asset-categories`, `banks`, `withholding-taxes`, `contraAccountId` del alta de activo, `persistManualJournalEntry`/`journal-entries`); E13 (`tax-indicators` al guardar) sigue pendiente |
| 5 filas nuevas en `DEFAULT_MAPPINGS_BO` (códigos BO existentes) | E6–E8/E10–E17 (naturaleza/moneda de capturadas, extracto, conciliación, cobros a cuenta, indicador, FX global, `ICE_EXPENSE`, drift de comentarios, reporte de saldo de clearing) |
| Resolución única `resolveParametricAccount` (mapeo → legado → `null`) | E17/C7: reporte de saldo de clearing |
| `createOpeningJournalEntry`, `generateOpeningEntry`, `generateClosingEntry` con 400 accionables | Provisión estimada / devengo y variación / G2 automática |
| Catálogo `document-entry-types` y cobertura extendida (`documentos`, `maestros`) | Migración de schema, cuentas nuevas, permisos nuevos, `seed`/backfill |
| Pantalla `/account-mappings`: catálogo, placeholders de todos los documentos, tarjeta de cobertura | Rehacer el diagnóstico de artículo (`explain`) ni la determinación de cuentas |
| Docs, manuales, flujos, ledger, CHANGELOGs | Cualquier cambio de asientos para el resto de familias |

> **T1214 (mismo cierre; solo backend)** toma **E3/E9**: valida con el validador central las cuentas
> de los maestros `asset-categories`, `banks`, `withholding-taxes` y el `contraAccountId` del alta
> de activo, y las cuentas de las líneas (y contra-cuentas) de los asientos manuales en
> `persistManualJournalEntry` y `POST/PATCH /journal-entries`. Detalle en **§7**.
>
> **T1215 (backend + frontend)** toma el **informe de saldo de clearing** (`GET /reports/landed-cost-clearing`
> + pantalla `/reports/landed-cost-clearing` + CSV, **§8.1–§8.3**) y el **hardening P2**:
> **E6–E8** (ajuste de inventario, ensamblaje, G2), **E10–E14** (extracto, conciliación, cobros/pagos
> a cuenta, indicador de impuesto, FX global), **E15** (retiro de `ICE_EXPENSE`) y **E16** (drift de
> comentarios) — **§8.4**. **No** toca schema/migración/cuentas/permisos nuevos ni la provisión
> estimada (propuesta en §9).
>
> **T1216 (backend + frontend)** implementa la **provisión estimada de costos de importación** en su
> primera versión aprobada (**§9–§10**): captura en la recepción (FRC), devengo atómico con PDE
> estimado, regularización con el PDE final, anulación del estimado, reporte de provisiones y
> sección en el informe de clearing. **Schema aditivo** (migración
> `20261221180000_t1216_estimated_landed_costs`, `erp_test` en **139**), **sin cuentas fijas ni
> mapeos nuevos** (`accrualAccountId` opt-in por `LandedCostType`).
>
> **T1217 (backend + frontend)** completa la provisión estimada en su alcance aprobado
> (**§10.11**): **variación P&L por tipo** (`varianceAccountId`, modo homogéneo, `SETTLED`, asiento
> de regularización, reversión al anular el final, 400 al anular un estimado regularizado),
> **plantillas** (`estimateDefaultMode`/`estimateDefaultValue`), **costos estimados en el Pedido de
> Compra** con copia a la recepción, **`POST /landed-costs/:id/apply-estimate`** (PDE estimado
> manual desde DRAFT de recepción o FCP directa), **reporte** con filtros UI `expenseTypeId`/
> `projectId`, origen FCP directa, CSV propio e historial `settled[]`, y **F4 con `varianceTotal`**.
> **Schema aditivo** (migración `20261221210000_t1217_estimate_completion`, `erp_db` y `erp_test` en
> **140**; UAT/on-prem pendientes root), **sin cuentas fijas, `EntryType`, mapeos ni permisos
> nuevos** (`varianceAccountId` y la plantilla son opt-in por `LandedCostType`). Backend CHANGELOG
> **#126**; frontend **#140**.

### 1.3 Invariantes que se conservan

- **Un solo motor** de resolución para las cuentas paramétricas de apertura/cierre
  (`src/common/parametric-account.util.ts`): no hay búsquedas por código suelto en los servicios.
- **Mapeo activo manda**: si la fila existe y está activa, la cuenta apuntada se valida (existe en
  el tenant, activa, no bloqueada, de detalle y **EQUITY**); un mapeo activo inválido **no cae al
  legado** (es una configuración a corregir, no ausencia de configuración).
- **Fallback legado** solo si **no hay fila activa** (ausente o `isActive=false`): se busca la cuenta
  del tenant con el código legado y se valida con las mismas reglas.
- **Sin fallback silencioso**: si ni mapeo ni legado resuelven, el llamador responde **400** con
  fila, código legado y pantalla; no se omite una pata ni se devuelve un 409 genérico.
- **No hay cuentas nuevas ni migración**: los cinco códigos (`3.1.4.01.001`, `3.1.3.02.001`,
  `3.1.3.02.002`) ya existen en el plan BO y en `DEFAULT_MAPPINGS_BO` los usa la plantilla.
- **Naturaleza EQUITY**: los tres roles nuevos esperan `['EQUITY']` en `EXPECTED_ACCOUNT_TYPES`.

---

## 2. E1/E2 — Apertura y cierre sin códigos fijos

### 2.1 Roles, documentos y filas por defecto

**`EntryType` nuevos (3)** en `src/common/accounting-entry-types.ts`:

| `EntryType` | Etiqueta de pantalla | Naturaleza esperada | Uso |
|---|---|---|---|
| `INVENTORY_OPENING` | «Saldos iniciales de inventario» | `EQUITY` | contrapartida de la apertura de saldos de inventario |
| `RETAINED_EARNINGS` | «Utilidad / resultado acumulado» | `EQUITY` | destino del resultado en apertura y cierre (ganancia) |
| `ACCUMULATED_LOSS` | «Pérdida acumulada» | `EQUITY` | destino del resultado en apertura y cierre (pérdida) |

**`documentType` nuevos (2)** y **5 filas** en `DEFAULT_MAPPINGS_BO`
(`src/common/account-mappings.util.ts`), todas con cuentas que **ya existían** en el plan BO:

| `documentType` | `entryType` | Cuenta por defecto | Código legado | Cuándo se usa |
|---|---|---|---|---|
| `OPENING_BALANCE` | `INVENTORY_OPENING` | `3.1.4.01.001` «Saldos Iniciales» | `3.1.4.01.001` | **E1**: contrapartida de la apertura de saldos de inventario |
| `OPENING_BALANCE` | `RETAINED_EARNINGS` | `3.1.3.02.001` «Utilidad Acumulada» | `3.1.3.02.001` | **E2 apertura**: resultado > 0 (Cr) y fallback de pérdida (Dr) |
| `OPENING_BALANCE` | `ACCUMULATED_LOSS` | `3.1.3.02.002` «Pérdida Acumulada» | `3.1.3.02.002` | **E2 apertura**: resultado < 0 (Dr) si se resuelve |
| `YEAR_CLOSING` | `RETAINED_EARNINGS` | `3.1.3.02.001` «Utilidad Acumulada» | `3.1.3.02.001` | **E2 cierre**: ganancia (Cr); se exige siempre, también con resultado 0 |
| `YEAR_CLOSING` | `ACCUMULATED_LOSS` | `3.1.3.02.002` «Pérdida Acumulada» | `3.1.3.02.002` | **E2 cierre**: pérdida (Dr) |

**Cifras de la plantilla tras T1213 (medidas del árbol):** `DEFAULT_MAPPINGS_BO` **96 filas**
(91 + 5), **20 documentos** (18 + 2), **41 entry types con fila** (38 + 3); el union `EntryType` pasa
de 47 a **50** y los que no tienen fila siguen siendo **10** (9 de artículo + `ICE_EXPENSE`, E15).
El spec T243 (`account-entry-types-coverage.spec.ts`) no cambia: su escaneo mide los pares que piden
los builders por `resolveAccount` (59 pares / 40 entry types usados), y los roles nuevos no pasan
por ese camino. Detalle en guía de parametrización §9.

**Sin cuentas nuevas:** `3.1.4.01.001` ya está en `chart-of-accounts.data.ts` y en
`master-accounts.util.ts`; `3.1.3.02.001/002` en `chart-of-accounts.data.ts`. **Sin migración de
schema** (los `EntryType`/`documentType` son strings; `AccountMapping` ya existe) y **sin permisos
nuevos** (se usan los de `accounts`/`account-mappings` vigentes).

### 2.2 Resolución única (`src/common/parametric-account.util.ts`, NUEVO)

- `PARAMETRIC_LEGACY_CODES`: única tabla de códigos legados de los roles paramétricos
  (`OPENING_BALANCE` → `INVENTORY_OPENING: 3.1.4.01.001`, `RETAINED_EARNINGS: 3.1.3.02.001`,
  `ACCUMULATED_LOSS: 3.1.3.02.002`; `YEAR_CLOSING` → `RETAINED_EARNINGS: 3.1.3.02.001`,
  `ACCUMULATED_LOSS: 3.1.3.02.002`). Un caso del spec comprueba que **no diverja** de las filas por
  defecto de `DEFAULT_MAPPINGS_BO`.
- `parametricLegacyCode(documentType, entryType)`: devuelve el código legado del rol o `null`.
- `resolveParametricAccount(db, tenantId, { documentType, entryType, legacyCode? })`:
  1. **Mapeo activo** (`findFirst` por `tenantId + documentType + entryType`; si `isActive !== false`):
     busca la cuenta por `id + tenantId`; si no existe o no es válida → lanza **400 accionable**
     (`mappingAccountError`); si es válida devuelve `{ id, code, name, type, source: 'MAPPING', … }`.
  2. **Sin fila activa** (ausente o inactiva): busca la cuenta legada por `tenantId + code`
     (`legacyCode` explícito o derivado de `PARAMETRIC_LEGACY_CODES`); si existe pero no es válida →
     **400 accionable** (`legacyAccountError`); si es válida devuelve `{ …, source: 'LEGACY', … }`.
  3. Si tampoco existe la legada → `null` y el llamador decide el error con su contexto.
- **Validación de la cuenta** (`accountProblem`): inactiva, bloqueada, agrupadora (`isLeaf=false`),
  y naturaleza fuera de `EXPECTED_ACCOUNT_TYPES[entryType]` (para los tres roles: `EQUITY`).
- **Mensajes accionables**: nombran la fila `documentType / entryType`, la cuenta (código — nombre)
  o el `#id`, el motivo y **«Configuración → Mapeos contables»**; en el legado, nombran el código
  legado y la fila. Ejemplos (texto del árbol):
  - Mapeo a cuenta inexistente: «El mapeo OPENING_BALANCE / INVENTORY_OPENING (fila #N) apunta a la
    cuenta #X, que no existe en el plan de cuentas de esta empresa (o pertenece a otra). Corrija la
    fila en Configuración → Mapeos contables.»
  - Mapeo a cuenta inválida: «… apunta a la cuenta 3.1.4.01.001 — Saldos Iniciales, que está
    inactiva / está bloqueada / es agrupadora (no imputable) … / es de tipo EXPENSE, pero
    INVENTORY_OPENING espera EQUITY. Corrija la fila en Configuración → Mapeos contables.»
  - Legado inválido: «La cuenta legada 3.1.4.01.001 (…) del rol OPENING_BALANCE / INVENTORY_OPENING
    está inactiva. Configure la fila OPENING_BALANCE / INVENTORY_OPENING en Configuración → Mapeos
    contables o corrija la cuenta en el plan de cuentas.»
- `accountProblem` trata `undefined` en los booleanos como válidos solo para mocks de tests; en la
  BD real `isLeaf`/`isActive`/`isBlocked` vienen informados.

### 2.3 E1 — apertura de saldos de inventario (`createOpeningJournalEntry`)

**Antes (T1212):** `account.findFirst({ tenantId, code: '3.1.4.01.001' })`; si no existía →
`ConflictException` 409 «Falta la cuenta de apertura 3.1.4.01.001 (Saldos Iniciales) en el plan de
cuentas». Un plan personalizado sin ese código exacto no podía cargar aperturas.

**Ahora (T1213):**

- La contrapartida se resuelve con
  `resolveParametricAccount(tx, tenantId, { documentType: 'OPENING_BALANCE', entryType: 'INVENTORY_OPENING', legacyCode: '3.1.4.01.001' })`
  dentro de la **misma transacción** del asiento.
- **Dr Inventario** sigue saliendo de la jerarquía/mapeo del artículo (sin cambios); el **Cr** va a
  la cuenta mapeada (o a la legada si no hay fila activa).
- Si no hay cuenta → **`BadRequestException` 400**:
  «No se encontró la cuenta de contrapartida de la apertura de saldos de inventario (fila
  OPENING_BALANCE / INVENTORY_OPENING). Configure una cuenta de patrimonio (EQUITY) en
  Configuración → Mapeos contables, o cree la cuenta legada 3.1.4.01.001 (Saldos Iniciales) en el
  plan de cuentas.»
- El fallo revierte la transacción: **no queda kardex ni asiento** (E2E lo verifica).
- Endpoint: `POST /api/opening-balances` (la pantalla **Saldos iniciales**). El resto del asiento
  (líneas de inventario, sucursal, fecha/período, idempotencia) **no cambia**.

**Ejemplo.** Plan con «Saldos Iniciales» en otro código `3.5.1.01.001` (EQUITY) y la fila
`OPENING_BALANCE / INVENTORY_OPENING` apuntando a ella; carga de 10 u a costo 100:

| Asiento de apertura de inventario | Debe | Haber |
|---|---|---|
| Inventario (cuenta del artículo/almacén) | 1.000,00 | — |
| `3.5.1.01.001` — Saldos Iniciales (cuenta mapeada) | — | 1.000,00 |

Si la fila no existe (o está inactiva) y el plan tiene `3.1.4.01.001`, el Cr va a `3.1.4.01.001`
(legado). Si la fila está activa apuntando a una cuenta `EXPENSE` → 400 accionable y sin asiento.

### 2.4 E2 — apertura de ejercicio (`generateOpeningEntry`)

**Antes (T1212):** buscaba `3.1.3.02.001` «Utilidad Acumulada»; si faltaba y el resultado era
distinto de cero, **la pata del resultado se omitía en silencio** (`if (utilidadAcumulada && …)`); el
asiento quedaba desbalanceado y fallaba después con «no balancea» (sin nombrar la causa). La pérdida
se registraba debitando la misma Utilidad Acumulada.

**Ahora (T1213):** el resultado del ejercicio anterior se resuelve con `resolveParametricAccount`
según su signo:

| Resultado | Fila resuelta | Lado | Fallback / error |
|---|---|---|---|
| **> 0** (ganancia) | `OPENING_BALANCE / RETAINED_EARNINGS` | **Cr** por el importe | Si no hay cuenta → **400** accionable nombrando la fila y el legado `3.1.3.02.001` |
| **< 0** (pérdida) | `OPENING_BALANCE / ACCUMULATED_LOSS` | **Dr** por el importe | Si no se resuelve (mapeo ni legado `3.1.3.02.002`) → **fallback** a `OPENING_BALANCE / RETAINED_EARNINGS` **debitada** (comportamiento previo: planes que solo tienen Utilidad Acumulada). Si tampoco hay utilidad → **400** que nombra **ambas** filas (`ACCUMULATED_LOSS` y `RETAINED_EARNINGS`) y los legados `3.1.3.02.002`/`3.1.3.02.001` |
| **= 0** | no hay pata de resultado | — | no exige ni consulta cuentas de resultado |

- Un mapeo **activo** que apunta a una cuenta inválida → 400 accionable (no cae al fallback).
- Un mapeo **inactivo** equivale a ausencia de fila → legado / fallback.
- El **fallback de pérdida** a `RETAINED_EARNINGS` debitada se conserva a propósito; el E2E tiene
  un caso con la cuenta de pérdida ausente (mapeo y legado) que acredita/debita la de utilidad.
- El resto del asiento de apertura (arrastre de cuentas de balance, balance, período, idempotencia)
  **no cambia**. Endpoint: `POST /api/fiscal-years/:id/generate-opening-entry`.
- **Se eliminó la omisión silenciosa**: resultado ≠ 0 sin cuenta resoluble → **400** (nunca «no
  balancea» por esta causa).

**Ejemplo.** Resultado del ejercicio anterior **+250** y fila `OPENING_BALANCE / RETAINED_EARNINGS`
apuntando a `3.1.3.05.001` «Resultados Acumulados» (EQUITY): la pata del resultado va **Cr
`3.1.3.05.001` 250,00**. Con resultado **−120** y `OPENING_BALANCE / ACCUMULATED_LOSS` → **Dr
3.1.3.05.002 120,00**; si no hay cuenta de pérdida y sí la de utilidad mapeada → **Dr
`OPENING_BALANCE / RETAINED_EARNINGS` 120,00** (fallback). Con resultado 0 no hay pata de resultado.

### 2.5 E2 — cierre de ejercicio (`generateClosingEntry`)

**Antes (T1212):** `account.findMany({ code: { in: ['3.1.3.02.001','3.1.3.02.002'] } })`; la
utilidad se exigía siempre (también con resultado 0, asiento de comprobación) y la pérdida solo si
el resultado era negativo; el error decía «No existe la cuenta 3.1.3.02.001 (Utilidad Acumulada).
Genere el plan de cuentas en Parametrización → Contabilidad.»

**Ahora (T1213):**

- **Siempre** se exige `YEAR_CLOSING / RETAINED_EARNINGS` (también con resultado 0, para el asiento
  de comprobación). Si no se resuelve → **400** accionable:
  «No se encontró la cuenta de destino de la utilidad del cierre (fila YEAR_CLOSING /
  RETAINED_EARNINGS). Configure una cuenta de patrimonio (EQUITY) en Configuración → Mapeos
  contables, o cree la cuenta legada 3.1.3.02.001 (Utilidad Acumulada) en el plan de cuentas.»
- Si el resultado es **negativo**, además se exige `YEAR_CLOSING / ACCUMULATED_LOSS` (Dr). Si no se
  resuelve → **400** accionable:
  «No se encontró la cuenta de destino de la pérdida del cierre (fila YEAR_CLOSING /
  ACCUMULATED_LOSS). Configure una cuenta de patrimonio (EQUITY) en Configuración → Mapeos
  contables, o cree la cuenta legada 3.1.3.02.002 (Pérdida Acumulada) en el plan de cuentas.»
- Ganancia → **Cr** `YEAR_CLOSING / RETAINED_EARNINGS`; pérdida → **Dr**
  `YEAR_CLOSING / ACCUMULATED_LOSS`; resultado 0 → asiento de comprobación que igualmente usa la
  cuenta `RETAINED_EARNINGS` resuelta (decisión D2).
- Mapeo activo inválido → 400 accionable; sin fila activa → legado; si tampoco → 400.
- El resto del cierre **intacto**: se ponen en cero las cuentas de resultado, período abierto que
  cubra el cierre, idempotencia (devuelve el `YEAR_CLOSING` existente), `YEAR_CLOSING` POSTED, T149
  (anulación) y T121 (exclusiones). Endpoint: `POST /api/fiscal-years/:id/generate-closing-entry`.

**Ejemplo.** Cierre con utilidad **+400**: filas de resultado a cero y **Cr** a la cuenta mapeada de
`YEAR_CLOSING / RETAINED_EARNINGS` (p. ej. `3.1.3.05.001`) por 400. Cierre con pérdida **−90**:
**Dr** `YEAR_CLOSING / ACCUMULATED_LOSS` (p. ej. `3.1.3.05.002`) por 90. Si el mapeo de utilidad
apunta a una cuenta `INCOME` → 400 accionable (naturaleza esperada `EQUITY`).

### 2.6 Cuenta legada, tenants existentes y cuándo aparecen las filas

- Un tenant **ya configurado** que no tenga las 5 filas sigue funcionando: la resolución cae al
  **código legado** (`3.1.4.01.001`, `3.1.3.02.001`, `3.1.3.02.002`) y la cobertura las muestra como
  **`LEGADO`** (no faltantes), siempre que la cuenta exista y sea válida.
- `ensureAccountMappingsForTenant` (invocado por `ensure-defaults` / **Generar maestros base** /
  alta de tenant) **solo crea las que faltan**; con la plantilla nueva crea las 5 filas → el tenant
  queda en `MAPEADO`. `restore-defaults` (**Restaurar Defaults**) crea las faltantes y devuelve
  las existentes a su cuenta por defecto (acción destructiva y confirmada).
- El tenant puede **crear la fila a mano** desde `/account-mappings` (pestaña **General**): las 5
  filas aparecen como placeholders aunque no existan (E4).
- No hay seed ni backfill automático que pise personalizaciones.

---

## 3. E4 — Catálogo de roles por documento y cobertura de parametrización

### 3.1 Catálogo derivado (`src/account-mappings/document-entry-types.util.ts`, NUEVO)

- **Fuente única:** se deriva **en cada llamada** de `DEFAULT_MAPPINGS_BO` (no es una copia
  congelada; si la plantilla suma una fila, aparece sin tocar el catálogo). Deduplica por
  `(documentType, entryType)`.
- `DOCUMENT_TYPE_LABELS`: etiqueta de pantalla de los 20 documentos (ventas, compras, inventario,
  cobros/pagos, activos, importación/PDE, comisiones, bancos, apertura/cierre).
- `ENTRY_TYPE_LABELS` (alias `ACCOUNT_ENTRY_TYPE_LABELS`): parte de `ITEM_ENTRY_TYPE_LABELS` y suma
  los roles de socio, impuestos, banco/caja, redondeo, pronto pago, ITF, baja de activos y los tres
  nuevos de apertura/cierre; un rol desconocido cae a su código crudo.
- **`mappingOnly`**: `true` exactamente cuando el rol **no** es de artículo
  (`ENTRY_TYPE_TO_ITEM_FIELD`), **no** es de socio (`ENTRY_TYPE_TO_PARTNER_FIELD`) y **no** es
  indicador de impuesto (`TAX_INPUT`/`TAX_OUTPUT`). Los roles `mappingOnly` son los únicos que la
  cobertura cuenta como faltantes si no tienen fila activa. En la plantilla son **47 de 96 roles**
  (medido; `mappingOnly === (resolvedBy === 'MAPPING')`).
- **`resolvedBy`**: `ITEM` | `PARTNER` | `TAX_INDICATOR` | `MAPPING` (derivado de la misma regla).
- **`defaultAccountCode`**: informativo (el `accountCode` de la plantilla); la cobertura **no**
  inventa un mapeo a partir de él.
- **`legacyFallbackCode`**: solo apertura/cierre (de `parametricLegacyCode`); el resto `null`.
- Orden de negocio (`DOCUMENT_TYPE_ORDER`): ventas → compras → inventario → cobros/pagos → activos
  → importación → comisiones → bancos → apertura/cierre; los documentos desconocidos van al final
  en orden de aparición. Los roles conservan el orden de la plantilla.
- **`GET /account-mappings/document-entry-types`** → `{ documents: [{ documentType, label, roles:
  [{ entryType, label, defaultAccountCode, legacyFallbackCode, mappingOnly, resolvedBy }] }] }`.
  Sin parámetros; mismo control de acceso que `/account-mappings` (`accounts`/`account-mappings`).

**Ejemplo (recorte real del contrato):**

```json
{
  "documents": [
    {
      "documentType": "OPENING_BALANCE",
      "label": "Apertura / Saldos Iniciales",
      "roles": [
        {
          "entryType": "INVENTORY_OPENING",
          "label": "Saldos iniciales de inventario",
          "defaultAccountCode": "3.1.4.01.001",
          "legacyFallbackCode": "3.1.4.01.001",
          "mappingOnly": true,
          "resolvedBy": "MAPPING"
        }
      ]
    }
  ]
}
```

*(El ejemplo muestra el shape de un rol; la respuesta real trae los 20 documentos y todos sus roles.)*

### 3.2 `GET /account-mappings/coverage` extendido (aditivo)

**No rompe** `items` ni `porRol` (informe de cuentas de artículo de T819, intacto). Agrega:

- **`documentos[]`**: una fila por `(documentType, entryType)` del catálogo:
  `{ documentType, documentLabel, entryType, roleLabel, mappingOnly, defaultAccountCode,
  legacyFallbackCode, estado, accountId, code, name, isActive }`.
- **Estados** (`estado`):

| Estado | Significado |
|---|---|
| `MAPEADO` | hay `AccountMapping` activo y la cuenta es utilizable (existe, activa; en roles paramétricos además no bloqueada, de detalle y de naturaleza esperada) |
| `LEGADO` | rol `mappingOnly` de apertura/cierre sin mapeo activo, con cuenta legada válida (lo que hace el motor) |
| `FALTA` | rol `mappingOnly` sin mapeo activo ni cuenta legada válida |
| `INACTIVO` | rol `mappingOnly` con fila de mapeo inactiva y sin legado válido (el motor la ignora) |
| `INVALIDO` | hay mapeo activo (o cuenta legada, en apertura/cierre) que apunta a una cuenta inexistente, inactiva, bloqueada, agrupadora o de naturaleza incorrecta en los roles paramétricos |
| `RESUELTO_POR_MAESTRO` | rol no `mappingOnly` sin fila: lo resuelve el artículo, el socio o el indicador de impuesto |
| `OPCIONAL` | rol no `mappingOnly` con fila de mapeo inactiva: el rol igual se resuelve por su maestro; la fila es un respaldo apagado |

- **`resumenDocumentos`**: `{ total, mapeados, legado, faltan, requiereMapeo, resueltosPorMaestro,
  opcionales, invalidos, inactivos }`. **`faltan` cuenta solo filas `mappingOnly` en
  `FALTA`/`INACTIVO`/`INVALIDO`** (= `faltantesDocumentos.length`); `requiereMapeo` es el total de
  filas `mappingOnly`; `invalidos`/`inactivos` son informativos (un mapeo inválido de un rol de
  maestro se publica como `INVALIDO` pero no suma a `faltan`).
- **`faltantesDocumentos[]`**: acciones concretas `{ documentType, entryType, documentLabel,
  roleLabel, estado: 'FALTA' | 'INACTIVO' | 'INVALIDO' }` (solo `mappingOnly`).
- **`maestros[]`** (7 grupos; solo registros **activos**; `count` para totales y `take: 10` para
  ejemplos; `total`, `configurados`, `faltan`, `ejemplosFaltantes[] { id, codigo, nombre, detalle? }`,
  `nota`):
  1. `cuentasBancarias` — «Cuentas bancarias»: configurada = `BankAccount.accountId` vinculada.
  2. `categoriasActivo` — «Categorías de activo fijo»: configurada = las **tres** cuentas
     obligatorias (activo, depreciación acumulada, gasto de depreciación); las de baja
     (`disposalGain/Loss`) son opcionales y no se evalúan (mapeo `FIXED_ASSET/DISPOSAL_*`).
  3. `tiposRetencion` — «Tipos de retención»: configurado = `accountId` (retención practicada);
     `receivableAccountId` es opcional e informativo (`conReceivable`).
  4. `tiposGastoImportacion` — «Tipos de gasto de importación»: `status='ACTIVE'`; configurado =
     `accountId`; `clearingAccountId` es optativo e informativo (`conClearing`, T1212).
  5. `indicadoresImpuesto` — «Indicadores de impuesto»: activos; un indicador **gravado**
     (`rate > 0`) requiere `salesAccountId` y `purchaseAccountId`; exentos/tasa cero no.
  6. `socios` — «Socios (clientes / proveedores)»: activos; cuentas **genéricas** según tipo
     (`CLIENT` → `receivableAccountId`, `SUPPLIER` → `payableAccountId`, `BOTH` → ambas); las
     variantes M/N–M/E **no** se evalúan (se mencionan en el detalle si existen).
  7. `recursosProduccion` — «Recursos de producción»: activos con al menos un componente de costo
     activo (`ResourceCostComponent.accountId`).
- **`resumenMaestros`**: `{ total, configurados, faltan, grupos: 7 }` (suma de los grupos).
- Criterio honesto: la cobertura lee los **mismos** datos que el motor; no crea ni corrige nada.
  Límite heredado de T819: el informe de artículos usa el **almacén por defecto** del artículo.

> **Medido en `erp_test` (smoke de lectura, `be-coverage-smoke-erp_test.log`):** `20 docs / 96
> roles` (`mappingOnly` **47**); `96 = 91 MAPEADO + 5 LEGADO + 0 FALTAN` (las 5 filas de
> apertura/cierre aún sin `AccountMapping` propio → legado), `requiereMapeo: 47`; maestros **29
> total / 28 configurados / 1 falta** (`indicadoresImpuesto` 3/4: falta `IVA13SIN`, con cuentas
> nulas); `items` 1, `porRol` 21. En el FE, `DELIVERY_ORDER`/`STOCK_TRANSFER`/`ASSEMBLY_ORDER` y
> reservas no están en el catálogo (no tienen fila en `DEFAULT_MAPPINGS_BO`): siguen visibles en
> **Inventario** con el comportamiento previo, sin placeholders.

### 3.3 Pantalla `/account-mappings`

- **Consume el catálogo** `GET /account-mappings/document-entry-types`: pinta **todos** los
  documentos y roles esperados, aunque no tengan fila. Las etiquetas del backend mandan; los mapas
  locales quedan de respaldo si el endpoint falla (degradación sin romper la pantalla).
- **Categorías/tabs:** **Ventas** suma `SALES_DEBIT_NOTE`; **Compras** suma `PURCHASE_DEBIT_NOTE`;
  **Inventario** sigue con sus documentos; **General** reúne `FIXED_ASSET`, `LANDED_COST`,
  `BANK_STATEMENT`, `COMMISSION_ACCRUAL`, `OPENING_BALANCE`, `YEAR_CLOSING`, **todos** los documentos
  del catálogo que no pertenezcan a Ventas/Compras/Inventario y los `documentType` existentes fuera
  de catálogo (datos viejos/personalizados no se pierden). Antes `FIXED_ASSET`, `LANDED_COST`,
  `BANK_STATEMENT`, `COMMISSION_ACCRUAL`, `PURCHASE_DEBIT_NOTE`, `SALES_DEBIT_NOTE` solo aparecían si
  ya tenían fila y no había control para crear la faltante.
- **Placeholders creables:** para cada rol del catálogo sin fila se muestra la fila
  `account-mappings-missing-<documentType>-<entryType>` con su etiqueta y el selector para crear el
  mapeo (mismo flujo que los placeholders de stock). Crear un mapeo refresca la cobertura en
  segundo plano.
- **Tarjeta «Cobertura de parametrización»** (`luna-form-section`, solo lectura; arriba del listado,
  `data-testid="account-mappings-coverage"`):
  - **Resumen de roles por documento:** 5 cifras — *Roles esperados*, *Mapeados*, *Con cuenta
    legada*, *Faltan por mapear*, *Requieren mapeo* (`account-mappings-coverage-count-total`,
    `-mapeados`, `-legado`, `-faltan`, `-requiere-mapeo`).
  - **Documentos con roles faltantes:** lista con documento, rol, `DOCUMENT / ENTRY`, estado
    legible (*Sin mapeo* / *Mapeo inactivo* / *Cuenta inválida*) y botón **«Ver en <pestaña>»** que
    lleva a la pestaña donde se configura (`account-mappings-coverage-missing-docs`, filas
    `account-mappings-coverage-missing-<documentType>-<entryType>`, vacío
    `account-mappings-coverage-missing-empty`).
  - **Cuentas en maestros:** resumen (`N grupos · X de Y registros con cuenta configurada; faltan
    Z`), una tarjeta por grupo (`account-mappings-coverage-master-<clave>`) con
    `configurados / total configurados`, insignia *Faltan N* / *Completo* / *Sin registros*,
    `nota`, ejemplos (código, nombre, detalle) y, si hay ruta conocida, botón para abrir el maestro
    (`/banks`, `/asset-categories`, `/withholding-taxes`, `/landed-cost-types`, `/tax-indicators`,
    `/partners`, `/resources`). Testids: `-master-count-<clave>`, `-master-faltan-<clave>`,
    `-master-ok-<clave>`, `-master-examples-<clave>`, `-masters-summary`.
  - **No bloquea la lista ni la creación:** el catálogo, la cobertura y los mapeos se piden en
    llamadas separadas; mientras la cobertura carga se muestra
    `account-mappings-coverage-loading` («Cargando cobertura de parametrización…»); si falla o el
    backend no trae los campos extendidos, la tarjeta se oculta **sin toast de error** y la lista
    sigue viva. En una recarga en segundo plano se conserva la última cobertura visible.
  - También se agregaron testids a las cabeceras de documento (`account-mappings-doc-<documentType>`)
    y a las filas (`account-mappings-row-<id>`) para las pruebas.
- `api.d.ts` de frontend no cambió por T1213: los tipos del catálogo/cobertura son modelos a mano
  (`account-mappings.service.ts`); el `api.d.ts` lo regenera el root con el backend al cerrar.

**Límites de la pantalla (declarados):** (a) el catálogo **solo deriva de `DEFAULT_MAPPINGS_BO`**:
`DELIVERY_ORDER`, `STOCK_TRANSFER`, `ASSEMBLY_ORDER` y reservas no tienen fila allí y **no** vienen
en el catálogo; siguen visibles en **Inventario** con el comportamiento previo (sin placeholders);
(b) `INCOMING_PAYMENT_ADVANCE`/`OUTGOING_PAYMENT_ADVANCE` se quitaron de las listas fijas de
Ventas/Compras (no son `documentType` del backend: los anticipos son roles dentro de
`INCOMING_PAYMENT`/`OUTGOING_PAYMENT`); filas viejas con esos tipos caen en **General** por la unión
con `mappings`; (c) **«Ver en <pestaña>»** cambia la pestaña pero **no hace scroll** hasta el
documento; (d) `coverage` es costoso en backend (100 artículos × roles): se carga en llamada aparte
y no bloquea `getAll`; el refresco tras crear/alternar/restaurar corre en segundo plano; (e) si el
catálogo falla, las etiquetas locales de respaldo pueden diferir de las del backend (p. ej.
`STOCK_ENTRY` «Entrada de Inventario» vs «Entrada de Mercadería»); (f) sin Playwright nuevo; la UI
se valida con Karma focal (template real) + build AOT.

---

## 4. Archivos y contrato (mapa rápido)

**Backend (`backend-erp`)** — sin schema ni migración:

| Archivo | Cambio |
|---|---|
| `src/common/parametric-account.util.ts` (+ `.spec.ts`) | **NUEVO**: `resolveParametricAccount`, `parametricLegacyCode`, `PARAMETRIC_LEGACY_CODES` |
| `src/common/account-mappings.util.ts` | +5 filas en `DEFAULT_MAPPINGS_BO` (sección «Apertura de saldos y cierre de ejercicio») |
| `src/common/accounting-entry-types.ts` | +3 `EntryType` (`INVENTORY_OPENING`, `RETAINED_EARNINGS`, `ACCUMULATED_LOSS`) |
| `src/common/accounting-account-types.ts` | `EXPECTED_ACCOUNT_TYPES` para los 3 roles = `['EQUITY']` |
| `src/common/accounting-engine.service.ts` (+ `.spec.ts`) | `createOpeningJournalEntry` usa el resolvedor; 409 → 400 accionable |
| `src/fiscal-years/fiscal-years.service.ts` (+ `.spec.ts`) | `generateOpeningEntry` / `generateClosingEntry` con mapeo + legado; sin omisión silenciosa |
| `src/account-mappings/document-entry-types.util.ts` (+ `.spec.ts`) | **NUEVO**: catálogo derivado de `DEFAULT_MAPPINGS_BO` y etiquetas |
| `src/account-mappings/account-mappings.service.ts` (+ `.spec.ts`, `account-mappings-coverage.spec.ts` **NUEVO**) | `documentEntryTypes()`; `coverage()` extendido (`documentos`, `maestros`, resúmenes y faltantes) |
| `src/account-mappings/account-mappings.controller.ts` (+ `.spec.ts`) | `GET /account-mappings/document-entry-types` |
| `test/opening-closing-parametric.e2e-spec.ts` | **NUEVO** E2E de E1/E2 (apertura de inventario, apertura y cierre) |

**Frontend (`erp-frontend`)**:

| Archivo | Cambio |
|---|---|
| `src/app/pages/account-mappings/account-mappings.service.ts` (+ `.spec.ts` **NUEVO**) | tipos y `getDocumentEntryTypes()` / `getCoverage()` |
| `src/app/pages/account-mappings/account-mappings.component.ts` | catálogo, etiquetas backend, categorías/General, cobertura y estados, refresco |
| `src/app/pages/account-mappings/account-mappings.component.html` | tarjeta de cobertura, placeholders de catálogo, `data-testid` |
| `src/app/pages/account-mappings/account-mappings.component.scss` | estilos de la tarjeta (tokens; sin px crudos) |
| `src/app/pages/account-mappings/account-mappings.component.spec.ts` | casos T1213 (catálogo, cobertura, degradación) |

**Contrato resumido:**

- `GET /account-mappings/document-entry-types` → `{ documents: DocumentEntryTypeGroup[] }`.
- `GET /account-mappings/coverage` → `{ items, porRol }` (intactos) + `{ documentos,
  resumenDocumentos, faltantesDocumentos, maestros, resumenMaestros }`.
- `POST /api/opening-balances` → E1 (sin cambio de payload; 400 accionable en vez de 409).
- `POST /api/fiscal-years/:id/generate-opening-entry` / `.../generate-closing-entry` → E2 (sin
  cambio de payload; 400 accionable si falta cuenta).
- **Sin cuentas nuevas, sin migración, sin permisos nuevos, sin cambio de otros asientos.**

---

## 5. Pruebas, gates y evidencia

> **Estado de la evidencia:** lo medido en árbol está abajo; **cierre verificado (root):** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). No se inventan cifras.

**Backend — unit focal (árbol de trabajo):**
`parametric-account.util.spec.ts` (precedencia mapeo → legado, cuenta inválida, mapeo inactivo,
sin cuenta → null, los tres roles EQUITY, que los legados no diverjan de la plantilla),
`accounting-engine.service.spec.ts` (T1213 E1: usa el mapeo, fallback legado, sin cuenta → 400
accionable, naturaleza incorrecta → 400), `fiscal-years.service.spec.ts` (T1213 E2 apertura: mapeo
de utilidad, pérdida mapeada, pérdida sin cuenta de pérdida → fallback, resultado 0, 400 sin cuenta;
cierre: utilidad, pérdida, sin `RETAINED_EARNINGS`, sin `ACCUMULATED_LOSS`, resultado 0 con y sin
movimientos), `document-entry-types.util.spec.ts` (cobertura exacta de `DEFAULT_MAPPINGS_BO` y del
union, etiquetas, `mappingOnly`, orden, códigos legados, respuesta `{ documents }`),
`account-mappings-coverage.spec.ts` (estados, faltantes, maestros, resumen, `take: 10`, conserva
`items`/`porRol`), `account-mappings.service.spec.ts` y `account-mappings.controller.spec.ts`.

**Backend — E2E nuevo** `test/opening-closing-parametric.e2e-spec.ts`:
E1 (mapeo a una cuenta EQUITY distinta de `3.1.4.01.001` → Cr mapeada; fila inactiva/ausente →
legado; mapeo a EXPENSE → 400 accionable sin kardex ni asiento; sin mapeo ni legado → 400 que nombra
fila/código/pantalla, no 409) + E2 apertura (positivo, negativo, pérdida sin cuenta de pérdida →
fallback, resultado 0 sin cuentas, 400 sin cuenta / con ambas filas) + E2 cierre (utilidad, pérdida,
sin `RETAINED_EARNINGS` → 400, sin `ACCUMULATED_LOSS` con pérdida → 400, resultado 0 → comprobación
en la cuenta mapeada). **Medido en árbol:** **15/15 PASS** (154,589 s; `be-opening-e2e-parametric.log`).
Regresiones E2E: las de apertura/cierre y contabilidad vigentes (a confirmar cuáles y sus conteos en
el cierre).

> **Medido en árbol (se completa al cerrar):** unit T1213 `parametric-account.util.spec.ts` **16/16**,
> `fiscal-years.service.spec.ts` **45/45** (33 + 12 T1213), `accounting-engine.service.spec.ts`
> **174/174** (4 nuevos), specs de cobertura/defaults/chart `account-entry-types...` **33/33**;
> `be-coverage-unit-3.log` **4 suites / 50/50** (19,979 s; `account-mappings-coverage.spec.ts`,
> `document-entry-types.util.spec.ts`, `account-mappings.service.spec.ts`,
> `account-mappings.controller.spec.ts`); E2E `opening-closing-parametric` **15/15** (154,589 s);
> **regresiones E2E 2 suites / 13/13 PASS** (96,695 s; `be-opening-e2e-regresiones.log`:
> `opening-balances.e2e-spec.ts` + `fiscal-years-reopen.e2e-spec.ts`); **smoke de lectura en
> `erp_test`** (`be-coverage-smoke-erp_test.log`): catálogo **20 docs / 96 roles**,
> **`mappingOnly` 47/96**; cobertura `96 = 91 MAPEADO + 5 LEGADO + 0 FALTAN` (las 5 de
> apertura/cierre aún sin fila propia), `requiereMapeo: 47`; maestros **29 / 28 configurados / 1
> falta** (`indicadoresImpuesto` 3/4: falta `IVA13SIN`). `estado` (derivado de cobertura) se declaró
> en `scripts/derived-invariants.declarations.json` (diana **83/83**, deuda 0). Faltan: cierre de
> gates/pre-push y evidencia de cierre del root (abajo).

**Frontend (medido en árbol; logs `%TEMP%\fe-mappings-*`):** Karma focal `account-mappings`
**30/30 SUCCESS** (28 del componente + 2 del servicio; 1,825 s), que incluye los 9 casos T1213
(catálogo, etiquetas backend, documentos nuevos alcanzables, placeholders creables, cobertura y sus
testids, carga paralela sin bloquear, fallo de cobertura y backend viejo → tarjeta oculta, refresco
tras crear); `tsc --noEmit` app y spec **exit 0**; `eslint` focal **0/0**; `prettier --check` de los
6 archivos **OK**; `npm run audit:ci` **exit 0**; `ng build` (AOT) **exit 0** (165,379 s; Initial
total 1.39 MB / 279,06 kB raw); `audit:bundle:check` **exit 0**: arranque **158,6 kB** (techo 163),
total **2.338,3 kB** (techo 2.345; sin cambiar budgets); `typecheck:e2e` no se corrió (sin cambios
en `e2e/`); sin Playwright nuevo (la UI se valida con Karma focal + build AOT).

**Gates BE:** `build`, `typecheck:all`, `lint:ci`, auditorías del pre-push (collection-caps,
census:bulk, census:inmemory, money, non-null, explicit-any, suppressions, branch-required,
derived-invariants, single-engine, spec-clock, fixtures, …), `test:e2e` focal + regresiones.

**Cierre (root):** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). Hashes: backend **`c87ec3c2`** (impl. `e79a858a`), frontend **`6acfd629`** (impl. `869d6303`), raíz **`437afde`**.

**Gates de documentación (raíz):** `npm run audit:encoding:check`, `npm run audit:agents-figures`,
`git diff --check` — resultado al cierre (ver reporte de `docs-t1213` y `AUDIT.md` T1213).

---

## 6. Próximos pasos y estado tras T1215

1. **E3/E9 — implementado en T1214 (§7)**, en el mismo cierre (backend, CHANGELOG **#123**):
   validador central `account-usage-validation.util.ts` en `asset-categories`, `banks`,
   `withholding-taxes`, `contraAccountId` del alta de activo y en los asientos
   (`persistManualJournalEntry` y `POST/PATCH /journal-entries`). No repetir como pendiente.
2. **E6–E8, E10–E16 — implementado en T1215 (§8.4)** (backend, CHANGELOG **#124**; sin schema ni
   migración): ajuste de inventario DECREASE/INCREASE por rol del signo (E6), ensamblaje con
   naturaleza ASSET y **moneda** (E7), G2 con naturaleza INCOME/EXPENSE|COST y moneda más
   `EXPECTED_ACCOUNT_TYPES` de los dos roles (E8), extracto bancario (E10), conciliación DRAFT (E11),
   cobros/pagos a cuenta (E12), indicador de impuesto al guardar (E13), FX global (E14),
   `ICE_EXPENSE` retirado del catálogo (E15; unión `EntryType` **51 → 50**), drift de comentarios
   (E16). Límites en §8.4 y en `guia-parametrizacion-cuentas.md` §10.
3. **E17/C7 — informe de saldo de clearing — implementado en T1215 (§8.1–§8.3)**: backend
   `GET /reports/landed-cost-clearing` (+ DTO, unit, E2E) y pantalla
   `/reports/landed-cost-clearing` en Reportes con CSV (CHANGELOG frontend **#138**); sin schema ni
   migración; sigue sin existir generación automática de G2 desde el PDE.
4. **Provisión estimada / devengo y variación — NO implementada, decisión pendiente del usuario**:
   diseño propuesto en **§9** (`accrualAccountId` + `varianceAccountId` por tipo, hito del estimado,
   devengo, variación, G2 automática opt-in y las 10 decisiones de producto a confirmar). No es un
   bug ni está aprobada; `ACCOUNTING_ENTRIES_GUIDE.md` §7.d.6 y
   `guia-parametrizacion-cuentas.md` §10.
5. **Límites que siguen abiertos (declarados, no resueltos por T1215):** C6 (el CSV de tipos no
   revalida la ambigüedad de ruteo), C8 (el preview de NC en borrador no transporta la factura
   origen), la **ND de compra** no rutea y la **devolución** es logística y no rutea; **G2
   automática** desde el PDE y separación estándar/moving-average (evolución, no T1215); E13: sin
   `TAX_INPUT` declarado (fallback ASSET), exentos sin cuentas y sin backfill de indicadores;
   E6–E8: naturaleza incompatible de capturada ⇒ fallback (moneda incompatible ⇒ 400); moneda en
   E10–E14 fuera del validador central; E10–E12: sin backfill de documentos existentes.
6. **Mantenimiento documental**: `docs/guides/guia-implementacion-configuracion.md` y
   `docs/plans/plan-cierre-ejercicio.md` todavía describen `3.1.3.02.001/002` como destino fijo del
   cierre (es el default/legado; hoy es configurable). Actualizarlos cuando se toque esa guía/plan.
   La pantalla **Saldos iniciales** habla de «Saldos Iniciales» como nombre de la contrapartida; con
   un mapeo a otra cuenta el nombre cambia y el texto de la UI podría mencionar la fila
   `OPENING_BALANCE / INVENTORY_OPENING` (mejora de copy, fuera de T1213).

---

## 7. T1214 (E3/E9) — validación de cuentas en maestros y asientos manuales (2026-12-21, mismo cierre; solo backend)

> **Estado.** Implementado en el mismo cierre que T1213, **solo `backend-erp`** (CHANGELOG backend
> **#123**; **sin cambios de frontend**): un **validador central** (`account-usage-validation.util.ts`,
> NUEVO) es la única regla de «¿esta cuenta se puede usar?», aplicada al **guardar los maestros de
> cuentas** (categorías de activo, cuentas bancarias, tipos de retención y la contrapartida
> capturada del alta de activo) y a los **asientos** que se persisten
> (`persistManualJournalEntry` y `POST/PATCH /journal-entries`). **Cierra E3 y E9** de la auditoría
> T1212. **Sin schema, sin migración, sin cuentas ni permisos nuevos.** No toca **E13**
> (`tax-indicators` al guardar), **E6–E8, E10–E12, E14–E17**, la provisión estimada ni el reporte de
> saldo de clearing.

### 7.1 Validador central (`src/common/account-usage-validation.util.ts`, NUEVO; + `.spec.ts`)

- `accountUsageProblem(account, accountId, opts)` — regla pura: devuelve el motivo o `null`.
- `assertUsableAccountingAccount(db, tenantId, accountId, opts)` — una cuenta contra la BD;
  devuelve `{ id, code, name, type }` o lanza **400 accionable**.
- `assertUsableAccountingAccounts(db, tenantId, refs, opts)` — **lote en una sola consulta**
  (`findMany` por `in:` de los ids únicos), dedupe, contexto de la **primera aparición** por id,
  devuelve `Map<id, cuenta>`; ignora `accountId` nulos/indefinidos; ids no enteros/≤0 → 400.
- **Opciones** (`AccountUsageOptions`): `contexto` (obligatorio; nombra maestro/campo o asiento/línea),
  `expectedTypes` (si se declara, la naturaleza `Account.type` debe estar entre las aceptadas; si no,
  no se opina), `requireLeaf` (por defecto `true`), `allowInactive` (por defecto `false`),
  `allowBlocked` (por defecto `false`).
- **Reglas:** existe en el **tenant** (una cuenta de otra empresa se trata como inexistente, sin
  filtrar datos de otro inquilino); es de **detalle** (hoja/imputable) salvo `requireLeaf:false`;
  está **activa** y **no bloqueada** salvo que el uso lo permita; si hay `expectedTypes`, la
  naturaleza corresponde. En mocks, booleanos `undefined` son válidos (solo `isLeaf === false`,
  `isActive === false`, `isBlocked === true` invalidan); `type` sí se exige cuando se declara
  `expectedTypes`.
- **Lo que NO valida (declarado):** la **moneda** de la cuenta respecto de la línea (sigue en
  `journal-entries.service` `validateAccountCurrencies` y en la determinación; `persistManualJournalEntry`
  no conoce una moneda por línea antes de resolver las tasas) ni `requiresPartner`. **No restringe
  naturaleza** en asientos manuales ni en `contraAccountId`: cualquier cuenta imputable sirve.
- **Mensajes** (400): `contexto: la cuenta <código> — <nombre> es agrupadora / está inactiva / está
  bloqueada / es de tipo X, pero se requiere una cuenta de tipo …` o `la cuenta contable <id> no
  existe en el plan de cuentas de esta empresa o pertenece a otra empresa`. El `contexto` nombra el
  maestro/campo (p. ej. «La cuenta bancaria «Banco X» (campo accountId)», «La categoría de activo
  «…» (campo assetAccountId, cuenta del activo)», «El tipo de retención «…» (campo accountId)») o el
  asiento y la línea («El asiento manual ASI-…, línea 2», «… (contra-cuenta)»).

### 7.2 Maestros validados (E3)

| Maestro / campo | Naturalezas aceptadas | Alta / edición |
|---|---|---|
| **Categorías de activo** (`asset-categories.service.ts`) — `assetAccountId` | `ASSET` | obligatoria; `null`/ausencia → 400 |
| — `accumulatedDepreciationAccountId` | `ASSET` (contra-activo; p. ej. `1.2.1.02.002`) | obligatoria; `null`/ausencia → 400 |
| — `depreciationExpenseAccountId` | `EXPENSE` o `COST` | obligatoria; `null`/ausencia → 400 |
| — `disposalGainAccountId` | `INCOME` | opcional; `null` la limpia sin validar |
| — `disposalLossAccountId` | `EXPENSE` o `COST` | opcional; `null` la limpia sin validar |
| **Cuentas bancarias** (`banks.service.ts`, `createAccount`/`updateAccount`) — `accountId` | `ASSET` o `LIABILITY` (se admite pasivo por línea de crédito/sobregiro) | si viene no-null se valida; `undefined` no toca; `null` limpia el vínculo sin validar (vuelve al default del mapeo); en el PATCH el mensaje usa el nombre nuevo o el actual |
| **Tipos de retención** (`withholding-taxes.service.ts`, `create`/`update`) — `accountId` | `LIABILITY` (retención practicada/pasivo) | no-null se valida; null/undefined se omite (se conserva el default del mapeo) |
| — `receivableAccountId` | `ASSET` (retención sufrida/activo) | no-null se valida; null/undefined se omite |
| **Alta de activo fijo** (`fixed-assets.service.ts`, `create`) — `dto.contraAccountId` | **sin restricción de naturaleza** (CxP, banco/caja o aporte de capital) | si viene no-null se valida **solo usabilidad** (existe/tenant/activa/hoja/no bloqueada) antes de abrir la transacción; si falla no nace ni el activo ni su asiento. Sin `contraAccountId` la contrapartida sale de la determinación (`FIXED_ASSET/ACCOUNTS_PAYABLE`), que ya valida naturaleza |

- En **edición parcial** (`asset-categories.update`) solo se validan los campos **presentes**;
  `undefined` no toca la columna; en las **obligatorias** `null` → 400 (no se pueden vaciar); en las
  **opcionales** `null` limpia. El mensaje usa el nombre nuevo del PATCH si viene; si no, el actual.
- **Antes (T1212):** estas cuentas se guardaban sin validar (categoría de activo), o con una
  comprobación parcial de existencia/tenant (bancos, retenciones); una cuenta agrupadora, inactiva,
  bloqueada o de naturaleza equivocada llegaba tal cual al asiento del alta/depreciación/baja, del
  cobro/pago o de la retención. Ahora el alta/edición responde **400** y no escribe el maestro.

### 7.3 Asientos manuales y persistencia automática (E9)

- **`persistManualJournalEntry`** (`accounting-engine.service.ts`): antes de validar el balance, y
  **también para DRAFT**, valida en lote todas las cuentas de las líneas (`accountId` y
  `contraAccountId` no-null) con `assertUsableAccountingAccounts(tx, tenantId, refs)` —**una consulta
  para todo el asiento**, sin `expectedTypes` (cualquier cuenta imputable sirve)—. Aplica a **todos**
  los llamadores: familias automáticas (activos fijos, extractos, conciliación, FX, landed costs,
  remediación, anticipos…) y asientos manuales. Mensaje: «El asiento manual <código>, línea N: …» (o
  «… (contra-cuenta)»). Un borrador con cuenta inválida tampoco se persiste.
- **`POST /api/journal-entries` y `PATCH /api/journal-entries/:id`** (`journal-entries.service.ts`):
  el API de asientos manuales no pasa por `persistManualJournalEntry` (persiste con Prisma directo);
  por eso **también** valida con el mismo validador en `create` (dentro de la transacción, después de
  generar el código y antes de escribir) y en `update` de un borrador (antes de validar monedas).
  Ordena las referencias: primero las cuentas principales de todas las líneas y después las
  contra-cuentas (que `autoAssignContraAccounts` copia de otra línea), para que el error nombre la
  línea donde el usuario escribió la cuenta inválida (p. ej. línea 2, no la contra-cuenta asignada de
  la línea 1). `validateAccountCurrencies` sigue siendo la regla de moneda.
- **Efecto en familias automáticas:** un extracto bancario que intenta postear con una cuenta
  inactiva/agrupadora/ajena recibe **400** y el extracto sigue en `DRAFT` (defensa central, E2E);
  activos fijos, conciliación, FX y demás callers de `persistManualJournalEntry` quedan cubiertos por
  la misma regla. La determinación de cuentas (socio/artículo/indicador/mapeo) mantiene sus propias
  validaciones (no cambia).

### 7.4 Límites declarados de T1214

1. **Moneda y `requiresPartner`** quedan fuera del validador: la moneda sigue validándose en
   `validateAccountCurrencies`/determinación; `persistManualJournalEntry` no conoce una moneda por
   línea antes de resolver tasas; `requiresPartner` no se chequea aquí.
2. **E13 (`tax-indicators` al guardar)** no entra: el alta/edición del indicador sigue sin validar
   `salesAccountId`/`purchaseAccountId`; el posteo sí exige imputable. Sigue **pendiente**.
3. **E6–E8, E10–E12, E14–E17** (ajuste DECREASE, ensamblaje, G2 capturadas, extracto/conciliación
   más allá de la defensa central, cobros a cuenta, FX global, `ICE_EXPENSE`, drift de comentarios,
   reporte de saldo de clearing) **siguen pendientes**.
4. **Datos existentes:** no hay migración ni backfill que corrija maestros ya guardados con cuentas
   inválidas; la validación actúa al **crear/editar** el maestro y al **postear/persistir** el
   asiento. `ensureDefaultForTenant` (backfill por códigos del plan) no revalida; los mapeos siguen
   con **aviso** de naturaleza T803 (no bloquean; E4 los muestra). Los **defaults del mapeo** de
   bancos (`INCOMING_PAYMENT/BANK`) y retenciones no se validan al guardar el maestro (sí al
   postear); las cuentas de una **categoría de activo** se validan al guardarla y, en el punto de
   uso (alta/depreciación/baja), otra vez al postear vía `persistManualJournalEntry`.
5. **Naturalezas conservadoras:** `banks` admite `LIABILITY` (línea de crédito/sobregiro);
   `contraAccountId` del alta de activo no restringe naturaleza; los asientos manuales tampoco
   (cualquier cuenta imputable). Si se quiere una política más estricta, es un cambio de regla.
6. **Sin schema/migración/cuentas/permisos nuevos; sin cambios de frontend**; CHANGELOG backend
   **#123**.

**Archivos T1214 (backend; sin schema ni migración):**

| Archivo | Cambio |
|---|---|
| `src/common/account-usage-validation.util.ts` (+ `.spec.ts`) | **NUEVO**: `accountUsageProblem`, `assertUsableAccountingAccount`, `assertUsableAccountingAccounts` |
| `src/asset-categories/asset-categories.service.ts` (+ `.spec.ts` **NUEVO**) | `create`/`update` validan las 5 cuentas de la categoría con naturalezas esperadas |
| `src/banks/banks.service.ts` (+ `.spec.ts`) | `createAccount`/`updateAccount`: `accountId` no-null → `ASSET\|LIABILITY` |
| `src/withholding-taxes/withholding-taxes.service.ts` (+ `.spec.ts`) | `create`/`update`: `accountId`→`LIABILITY`, `receivableAccountId`→`ASSET` |
| `src/fixed-assets/fixed-assets.service.ts` (+ `.spec.ts`) | `create`: `contraAccountId` no-null → usabilidad (sin restringir naturaleza), antes de la transacción |
| `src/common/accounting-engine.service.ts` (+ `.spec.ts`) | `persistManualJournalEntry`: valida en lote todas las líneas y contra-cuentas, también DRAFT |
| `src/journal-entries/journal-entries.service.ts` (+ `.spec.ts`) | `create`/`update`: valida las cuentas de asientos manuales (el API no pasa por el motor) |
| `test/account-master-validation.e2e-spec.ts` | **NUEVO** E2E de E3/E9 (11 casos) |
| `scripts/derived-invariants.declarations.json` / `derived-invariants-baseline.json` | `estado` declarado (T1213; diana 82→83) y citas reancladas por el corrimiento de líneas de T1214 |

### 7.5 Pruebas, gates y evidencia (T1214)

> **Medido en árbol (2026-12-21; logs `%TEMP%\purchase-audit-fase2\be-validations-*`):** unit focal
> `account-usage-validation.util.spec.ts` **19** + `asset-categories.service.spec.ts` **20** (2
> suites / 39; `be-validations-unit-util-asset-1.log`), `banks.service.spec.ts` **22**,
> `withholding-taxes.service.spec.ts` **21**, `fixed-assets.service.spec.ts` **13**,
> `journal-entries.service.spec.ts` **42** (34 previos + 8 T1214), `accounting-engine.service.spec.ts`
> **181** (174 previos + 7 T1214; `be-validations-unit-engine-full-1.log`); **callers del motor 237
> en 8 suites** (`bank-statements`, `bank-reconciliation`, `exchange-rate-adjustments`,
> `landed-costs`, `incoming/outgoing-payments`, `depreciation-math`, `fixed-assets-totals`). **E2E nuevo**
> `test/account-master-validation.e2e-spec.ts` **11/11 PASS** (62,88 s;
> `be-validations-e2e-new-2.log`: bancos, categorías de activo, tipos de retención, asiento manual
> create/update, `contraAccountId` de activo fijo y extracto bancario como caller de la defensa
> central). **Regresiones E2E 7 suites / 21/21 PASS** (396,862 s;
> `be-validations-e2e-reg-1.log`: `fixed-asset-acquisition`, `fixed-asset-disposal`,
> `bank-statements`, `bank-reconciliation`, `t270-enters-purchase-books`,
> `exchange-rate-adjustments`, `uat2-p2-n11-base-column`). **Gates BE (medidos, verdes):**
> `build` 0; `typecheck:all` 0; `lint:ci` 0/0; `audit:money` 0; `non-null` 0; `explicit-any` 0; `collection-caps` 0; `census:inmemory` 0 movibles (107→109); `census:bulk` 0 movibles; `spec-clock` 0; `branch-required` 0; `single-engine` 0; `fixtures` 0; `suppressions` 0; `derived-invariants` **VERDE** (diana 83, `sinDeclarar` 0; citas reancladas).
> **Pre-push/UAT/on-prem/ci:local:** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). **Sin migración nueva**
> (`erp_test` sigue en **138**).

---

## 8. T1215 — informe de saldo de clearing (C7/E17) y hardening P2 (E6–E8, E10–E16) (2026-12-21)

> **Estado.** T1215 cierra el **P1 restante** de la auditoría T1212 —**E17/C7**, el informe de saldo
> de tránsito/clearing— y el **hardening P2** **E6–E8, E10–E16**. **T1215 no implementa la provisión
> estimada**: su diseño propuesto está en **§9** y sigue siendo **decisión pendiente del usuario**.
> **Sin schema, sin migración, sin cuentas ni permisos nuevos** (`erp_test` sigue en **138**); se
> retira el rol muerto `ICE_EXPENSE` del catálogo de `EntryType` (E15; cifra exacta al cierre).
> Backend (#124) + frontend (#138, pantalla del informe). Detalle contable:
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.h**.

### 8.1 Informe de saldo de clearing (C7/E17) — backend

**Qué responde.** «¿Cuánto gasto de importación está **facturado y todavía no capitalizado** por
cuenta de tránsito, y de dónde viene ese saldo?» El informe lista las **cuentas de tránsito** (las
`LandedCostType.clearingAccountId` configuradas, o una cuenta explícita) con su **saldo inicial**,
**débitos** del período (FCP/FRC), **créditos** del período (PDE/NC/devolución/otros), **saldo
final**, **estado** y los **movimientos** que componen el saldo con **saldo corrido**. Es de
**solo lectura**: no crea asientos ni modifica documentos.

| Capa | Contrato |
|---|---|
| **Endpoint** | `GET /reports/landed-cost-clearing` (controller `reports`; JWT + permiso **`reports:view`** del controller) |
| **Filtros** (`LandedCostClearingReportFiltersDto`, todos opcionales; ausente o cadena vacía = sin filtro) | `from?: string` y `to?: string` — día del tenant `AAAA-MM-DD`, `@IsTenantDay`; filtran **`journalEntry.postingDate`** (fecha contable: `from` desde el inicio del día del tenant, `to` hasta el fin del día), **no** la fecha del documento. `branchId?: number` (`@IsInt @Min(1)`) — `journalEntry.branchId`. `clearingAccountId?: number` (`@IsInt @Min(1)`) — fuerza esa cuenta aunque ya no esté configurada en un tipo. `projectId?: number` (`@IsInt @Min(1)`) — `line.projectId`. **Todos** delimitan el alcance completo (saldo inicial + período + movimientos + `sourceTotals`) |
| **Respuesta** | `filters { from, to, branchId, clearingAccountId, projectId }` (claves presentes; `null` si no se filtró) · `generatedAt` (ISO-8601) · `summary` · `accounts[]` · `movements[]` · `notes[]` |
| **`summary`** | `accounts`, `openingBalance`, `periodDebit`, `periodCredit`, `closingBalance`, `pendingBalance` (Σ saldos finales > 0), `overAppliedBalance` (Σ \|saldo final < 0\|, positivo), `pendingAccounts`, `balancedAccounts`, `overAppliedAccounts`, `movements` (total real de líneas del período, sin cap), `truncated` (`movements > 2000`). Importes `number` en **moneda base**, 2 decimales |
| **`accounts[]`** | `accountId`, `code`, `name`, `types: [{ id, code, name, status }]` (tipos que referencian la cuenta, **ACTIVE e INACTIVE**), `openingBalance`, `periodDebit`, `periodCredit`, `closingBalance`, `sourceTotals { fcpDebit, frcDebit, pdeCredit, ncCredit, returnCredit, otherDebit, otherCredit }`, `status: 'PENDIENTE' \| 'SOBREAPLICADO' \| 'CUADRADO'`, `movementCount` (total real de líneas del período para la cuenta, sin cap). Ordenadas por `code` asc; se publican **todas** las candidatas aunque queden en 0 |
| **`movements[]`** | `journalEntryId`, `entryCode`, `date` (día del tenant `AAAA-MM-DD` de `postingDate`), `postingDate` (ISO), `sourceDocumentType`, `sourceDocumentId`, `sourceDocumentCode` (`string \| null`), `description` (`string \| null`), `lineNum`, `debit`, `credit`, `balance` (saldo corrido **por cuenta** desde su `openingBalance`), `category: 'FCP' \| 'FRC' \| 'PDE' \| 'NC' \| 'DEVOLUCION' \| 'OTRO'`, `accountId`, `branchId` (`journalEntry.branchId`), `projectId` (`line.projectId`), `projectCode` (`string \| null`). Solo del período; orden `postingDate asc, journalEntryId asc, lineNum asc`; **cap duro 2000** (`MOVEMENTS_LIMIT` exportado) |
| **`notes[]`** | 7 notas fijas (signo del saldo, filtro por fecha contable, alcance reportable, cuentas candidatas y su limitación histórica, cap de movimientos, moneda base, clasificación por lado) + avisos dinámicos: truncado de movimientos, tope defensivo del maestro (`CLEARING_TYPES_LIMIT` = 5000), cuenta explícita sin tipos (`clearingAccountId`). Sin cuentas candidatas: 200 con `accounts: []` y 3 notas propias (`EMPTY_REPORT_NOTES`) |

**Cuentas candidatas.** Si viene `clearingAccountId` → esa cuenta (validada del tenant). Si no →
**todas** las cuentas de `LandedCostType` del tenant con `clearingAccountId != null`, **en todos los
estados** (ACTIVE/INACTIVE), para no perder el saldo histórico de un tipo inactivo. Si no hay
ninguna → **200** con `accounts: []`, `movements: []`, resumen en 0 y `notes` explicativas (no es
404). **Limitación declarada:** si se quitó el clearing de **todos** los tipos, la cuenta deja de
descubrirse; el histórico sigue en el mayor y se consulta pasando `clearingAccountId`.

**Qué líneas cuentan.** Solo líneas de **asientos reportables** (`reportableJournalEntryWhere()`):
`POSTED` y excluye `REVERSAL`, `SALE_CANCELLATION` y `PURCHASE_CANCELLATION`; incluye
`sourceDocumentType = null` (asientos manuales). El par original `CANCELLED` + su reversa queda
fuera. El saldo inicial es Σ(debit − credit) de la cuenta en el mismo alcance con
`postingDate < inicio de from` (0 si no hay `from`); los débitos/créditos del período son las
sumas del rango; **`closingBalance = openingBalance + periodDebit − periodCredit`** (Decimal,
redondeo a centavos en la frontera). **Saldo deudor** = gasto facturado pendiente de capitalizar;
**acreedor** (negativo) = sobre-aplicación a revisar. **Estado** por signo del saldo final:
`PENDIENTE` (> 0), `SOBREAPLICADO` (< 0), `CUADRADO` (≈ 0, tolerancia al centavo).

**Clasificación por fuente y lado** (cuadra siempre: `periodDebit = fcpDebit + frcDebit + otherDebit`
y `periodCredit = pdeCredit + ncCredit + returnCredit + otherCredit`):

- **Débitos:** `PURCHASE_INVOICE` → `fcpDebit` / `FCP`; `PURCHASE_RESERVE_INVOICE` → `frcDebit` / `FRC`;
  cualquier otro → `otherDebit` / `OTRO`.
- **Créditos:** `LANDED_COST` → `pdeCredit` / `PDE`; `PURCHASE_CREDIT_NOTE` → `ncCredit` / `NC`;
  `PURCHASE_RETURN` → `returnCredit` / `DEVOLUCION`; cualquier otro → `otherCredit` / `OTRO`.
- Los cruces (p. ej. un crédito con `sourceDocumentType = PURCHASE_INVOICE`) caen en `other*` para
  que el total cuadre; un asiento manual en la cuenta de tránsito aparece como `OTRO` y suma al
  saldo.

**`sourceDocumentCode`** se resuelve **en lote** (sin N+1): `PURCHASE_INVOICE` → `PurchaseInvoice.code`;
`PURCHASE_RESERVE_INVOICE` → `PurchaseReserveInvoice.code`; `LANDED_COST` → `LandedCost.code`;
`PURCHASE_CREDIT_NOTE` → `PurchaseCreditNote.code`; `PURCHASE_RETURN` → `PurchaseReturn.code`; otros o
`sourceDocumentId` nulo/0 → `null`.

**Validaciones 400.** `from`/`to` con forma inválida o día inexistente (`2026-02-30`) →
`VALIDATION_ERROR` de `@IsTenantDay` («La fecha "<valor>" no es un día válido; se espera el día del
tenant con la forma AAAA-MM-DD.»); `branchId`/`clearingAccountId`/`projectId` no enteros ≥ 1 → 400 del
DTO; `clearingAccountId` inexistente o de otro tenant → 400 «La cuenta de tránsito/clearing
solicitada (clearingAccountId=<id>) no existe en este tenant.».

**Límites declarados del informe.** (1) Solo descubre cuentas configuradas en algún
`LandedCostType`; si se quitó el clearing de todos, hay que pasar `clearingAccountId`. (2) El cap de
2000 movimientos solo recorta la **lista**; el resumen y `movementCount` se calculan con el total
real. (3) Moneda base: no convierte ni separa por moneda. (4) No es un estado financiero: es una
conciliación guiada del saldo de tránsito; los importes cuentan líneas de asientos reportables,
no documentos. (5) Los cruces y asientos manuales se agrupan en `other*`/`OTRO`; no se reinterpretan.

### 8.2 Pantalla `/reports/landed-cost-clearing` y CSV (frontend)

**Dónde.** **Informes → Reportes**, tarjeta nueva **«Saldos de tránsito / clearing»**
(`data-testid="report-card-landed-cost-clearing"`; subtítulo «Costos de importación pendientes de
capitalizar»; icono `sync`) que navega a la ruta lazy **`/reports/landed-cost-clearing`**
(`reports.routes.ts`, `loadComponent` → `LandedCostClearingReportComponent`; standalone, `OnPush`).
No se agrega al sidebar (los reportes se entran por el hub).

**Componente y servicio.** `src/app/pages/reports/landed-cost-clearing-report/` (`.ts/.html/.scss`,
sigue el patrón del F4); `ReportsService.getLandedCostClearingReport(filters)` hace
`GET <api>/reports/landed-cost-clearing` y **solo envía los filtros definidos y no vacíos**; sin
filtros no manda query string (backend: todo el histórico). Tipos manuales en `reports.service.ts`
(`LandedCostClearingReportResponse`, `LandedCostClearingAccountRow`, `LandedCostClearingMovementRow`,
`LandedCostClearingSourceTotals`, etc.; `api.d.ts` lo regenera el root).

**Cabecera y filtros.** H1 **«Saldos de tránsito / clearing»** (`clearing-report-title`), texto de
ayuda (`clearing-report-help`: saldo deudor = facturado pendiente de capitalizar; acreedor =
sobre-aplicación; cuentas configuradas; fechas por fecha contable) y barra de filtros:

| Control | `data-testid` | Comportamiento |
|---|---|---|
| **Desde** / **Hasta** (`type="date"`, opcionales) | `clearing-report-from` / `clearing-report-to` | Días del tenant; vacío = sin filtro. Con `from > to` avisa por toast **«La fecha desde no puede ser posterior a la hasta»** y **no consulta** |
| **Sucursal** (`app-branch-selector`, `allowNone`, «Todas las sucursales») | `clearing-report-branch` | `branchId` opcional; sin sucursal = todas |
| **Consultar / Actualizar** | `clearing-report-run` | Lanza la consulta (la pantalla **carga al iniciar sin filtros**: todo el histórico). Descarta respuestas viejas (`requestSeq`) |
| **Limpiar** | `clearing-report-clear` | Vacía fechas y sucursal y vuelve a consultar sin filtros |
| **Exportar CSV** | `clearing-report-export-csv` | Habilitado solo con informe y al menos una cuenta (`canExport`) |

La UI **no** expone selector de cuenta ni de proyecto: la tabla muestra todas las cuentas candidatas.
Por API se puede pasar `clearingAccountId` (cuenta histórica) y `projectId` (filtra también el saldo
inicial); se documenta como consulta avanzada.

**Resumen** (`Resumen del período`): cuatro tarjetas — `clearing-report-card-opening` (**Saldo
inicial**), `-card-debit` (**Débitos del período (FCP/FRC)**), `-card-credit` (**Créditos del período
(PDE/NC/devolución)**) y `-card-closing` (**Saldo final pendiente** = `summary.pendingBalance`);
línea de meta `clearing-report-summary-meta` con `clearing-report-counts` («Cuentas · Pendientes ·
Cuadradas · Sobre-aplicadas · Sobre-aplicación a revisar: Bs …», que incluye
`summary.overAppliedAccounts` y `summary.overAppliedBalance`), `-movement-count`, `-net-balance`
(saldo neto = `summary.closingBalance`) y `-generated-at` (fecha del tenant, `dd/MM/yyyy`). Si
`summary.truncated`, aviso `clearing-report-truncated` «Mostrando los primeros N de M movimientos;
acote el rango (fechas o sucursal) para ver el resto.».

**Tabla de cuentas** (`clearing-report-accounts-table`; filas
`clearing-report-account-row-<accountId>`): columnas **Código · Cuenta · Tipos de gasto · Saldo
inicial (Bs) · Débitos (Bs) · Créditos (Bs) · Saldo final (Bs) · Estado · Movimientos**. Los tipos se
muestran `CÓDIGO — Nombre` unidos por `·`, con « (inactivo)» si el tipo no está `ACTIVE`, y «—» si la
cuenta es histórica sin tipos. Débitos/créditos llevan subtexto con el desglose solo de componentes
no nulos (`FCP`, `FRC`, `Otros` / `PDE`, `NC`, `Devolución`, `Otros`). **Estado** es un badge con
texto (`clearing-report-status-<accountId>`): **Pendiente** (`PENDIENTE`), **Cuadrado** (`CUADRADO`),
**Sobre-aplicado** (`SOBREAPLICADO`); nunca solo color. No hay fila de totales en la tabla (los
totales del período están en el resumen y el CSV).

**Tabla de movimientos** (`clearing-report-movements-table`; filas
`clearing-report-movement-row-<journalEntryId>-<lineNum>`): **Fecha contable · Asiento · Documento ·
Descripción · Cuenta · Proyecto · Débito (Bs) · Crédito (Bs) · Saldo corrido (Bs)**. Documento =
chip de categoría (`FCP`/`FRC`/`PDE`/`NC`/`Devolución`/`Otro`) + `sourceDocumentCode` (o el
`sourceDocumentType` si no hay código) + subtexto con tipo y `#id`; proyecto = `projectCode` o
`Proyecto <id>` o «—». Sin movimientos en el período: fila `clearing-report-movements-empty` («Sin
movimientos en el período para las cuentas de tránsito / clearing.»).

**Estados.** Carga: `clearing-report-loading` (role=status). Error: `clearing-report-error`
(role=alert) con botón `clearing-report-retry` (**Reintentar**) y toast. **Sin cuentas**
(`accounts.length === 0`, también cuando el backend devuelve `notes` de «sin cuentas»): bloque
`clearing-report-empty` con título «Sin cuentas de tránsito configuradas», texto y **CTA**
`clearing-report-config-cta` («Configurar cuenta de tránsito/clearing») → `/landed-cost-types`. Las
**notas del backend** se listan en `clearing-report-notes` («Notas del informe»).

**CSV (cliente, sin endpoint extra).** `downloadCsv` (BOM UTF-8, separador `;`) con nombre
**`saldos-clearing-<from|inicio>-<to|hoy>.csv`**, tres líneas de cabecera (importes en moneda base y
fechas del tenant; criterio del saldo; filtro por fecha contable y tope de 2000) y **tres bloques**
(el resumen ya está en las tarjetas y metadatos de la pantalla: el CSV **no** lleva bloque Resumen):
**Cuentas de tránsito / clearing** (Código, Cuenta, Tipos de gasto, Saldo inicial, Débitos, Débito
FCP, Débito FRC, Débito otros, Créditos, Crédito PDE, Crédito NC, Crédito devolución, Crédito otros,
Saldo final, Estado, Movimientos); **Movimientos del período** (Fecha contable, Asiento, Categoría,
Documento, Tipo documento, Id documento, Descripción, Cuenta, Proyecto, Débito, Crédito, Saldo
corrido); **Notas del informe**. Los importes viajan como número sin formatear.

**Límites de la pantalla.** No hay selector de cuenta/proyecto ni drill-down al asiento desde la
tabla (se consulta el `entryCode` en Asientos); sin paginación: el tope de 2000 es del backend y se
avisa; no genera asientos ni revaloriza; `api.d.ts` se regenera en el root; Playwright no forma
parte de T1215 (se declara si el root no lo agrega).

### 8.3 Cómo usarlo para conciliar (lectura para el usuario)

**Cabecera del período.** Tome el saldo **inicial** (lo que ya estaba pendiente antes de `from`),
los **débitos** (FCP/FRC de servicio que entraron al puente), los **créditos** (PDE que
capitalizaron, NC/devoluciones que revirtieron) y el **saldo final**. Si `to` es hoy, el saldo
final es «lo que falta capitalizar»; si `desde` es el inicio de la cuenta, el inicial es 0 y el final
es el saldo acumulado.

**Contra el mayor.** El saldo final por cuenta debe coincidir con el **Mayor General** de esa
cuenta a la fecha de corte (mismo `postingDate`, mismo `branchId`/`projectId` si se filtraron). Si
no coincide: revise que esté mirando la cuenta correcta (código/nombre), que los filtros de
sucursal/proyecto sean los mismos, y que no haya asientos en la cuenta fuera de los tipos de
documento clasificados (caerían en `OTRO` y el informe los muestra igual).

**Ejemplo numérico (cifras redondas; el caso medido está en el E2E del informe).** Tipo «Flete
internacional» con cuenta de tránsito `1.1.3.02.001`, FCP de servicio por **100**:

| Momento | Movimiento | `opening` → débitos − créditos → `closing` | Estado |
|---|---|---|---|
| FCP confirmada (100) | débito `FCP` 100, asiento `ASI-…` | 0 → +100 − 0 → **100** | **PENDIENTE** (facturado, sin capitalizar) |
| PDE aplicado (100, todo a inventario) | crédito `PDE` 100, saldo corrido 0 | 100 → +0 − 100 → **0** | **CUADRADO** |
| En lugar del PDE: NC de la FCP (100) | crédito `NC` 100 | 100 → +0 − 100 → **0** | **CUADRADO** |
| PDE anulado | el original `CANCELLED` y su reversa **no cuentan**; queda el débito de la FCP | 0 → +100 − 0 → **100** (vuelve) | **PENDIENTE** |
| Asiento manual que debita la cuenta de tránsito | débito `OTRO` | suma al saldo | según saldo |

**Sobre-aplicación.** Un saldo **acreedor** (`SOBREAPLICADO`) suele significar que se acreditó
(PDE/NC) más de lo que se debitó (FCP/FRC): por ejemplo, un PDE sobre una FCP histórica que debitó
gasto, una NC duplicada o un débito que no pasó por clearing. El informe lo aísla por cuenta y
muestra el movimiento con saldo corrido que cruza a negativo.

### 8.4 Hardening P2 (E6–E8, E10–E16): qué se cerró y con qué decisión

**Regla común.** Se reutiliza el **validador central** de T1214
(`src/common/account-usage-validation.util.ts`: existe en el tenant, de detalle, activa, no bloqueada
y —si se declara— de la naturaleza esperada; 400 accionable con contexto) y el patrón de cuentas
capturadas de los builders (`capturedAccountIfCompatible` + `assertAccountAcceptsCurrency`).
**Decisión de validación:** una cuenta capturada de **naturaleza incompatible** se **ignora** y el
camino **cae a la determinación** (fallback), igual que en ventas/compras/inventario; una cuenta
capturada en **moneda incompatible** responde **400 accionable** (no se corrige en silencio); una
cuenta **inactiva/bloqueada/agrupadora/ajena** responde **400** del validador central. En E10–E14 la
naturaleza es **libre** salvo donde el rol la fija (cuenta bancaria, ITF, indicador de impuesto, FX).

| ID | Antes (auditoría T1212) | Ahora (T1215) | Decisión / límite |
|---|---|---|---|
| **E6** — ajuste de inventario DECREASE | La cuenta capturada `acctCode` se validaba siempre contra `INVENTORY_OFFSET` (admite INCOME/EQUITY); en un decremento pasaba una cuenta de ingreso/patrimonio | `src/common/accounting/inventory.journal-builder.ts:394-406`: el rol depende del signo — **INCREASE** → `INVENTORY_OFFSET` (COST/EXPENSE/INCOME/EQUITY); **DECREASE** → `INVENTORY_OFFSET_EXIT` (COST/EXPENSE). Capturada incompatible → fallback a determinación; moneda incompatible (`adjustment.currency`) → **400** (`assertAccountAcceptsCurrency`) | La cuenta capturada se valida por **naturaleza del rol del signo** y **moneda**; no se rechaza el ajuste por una captura de otra naturaleza: se usa la determinada |
| **E7** — ensamblaje | `order.kitAcctCode`/`component.acctCode` se usaban directos (`?? resolve`), sin naturaleza ni moneda | `inventory.journal-builder.ts:710-745` (helper `_capturedInventoryAccount` en `:54-81`): capturada contra **`INVENTORY`** (ASSET) y moneda `order.currency`; incompatible → determinación; moneda incompatible → **400** | **Moneda implementada** (no quedó como límite): la capturada que no admite la moneda de la orden responde 400. Incluye kit y componentes |
| **E8** — revalorización G2 | `increaseAccountId`/`decreaseAccountId` directas, sin naturaleza/moneda; además los roles no estaban en `EXPECTED_ACCOUNT_TYPES` | `src/common/accounting-account-types.ts:74-75`: `STOCK_REVALUATION_INCREASE` → **INCOME**; `STOCK_REVALUATION_DECREASE` → **EXPENSE\|COST**. `stock-revaluation.journal-builder.ts:71-104, 139-166`: capturada compatible + moneda `doc.currency`; incompatible → determinación; moneda incompatible → **400**. `stock-revaluations.service.ts:387-420, 748-772`: al guardar la línea se resuelve la cuenta del signo (capturada compatible o determinación) y se persiste —el detalle muestra la cuenta efectiva—; la otra pata va `null` | La cuenta capturada del signo equivocado se ignora y la línea guarda/usa la determinación; moneda incompatible → 400. `EXPECTED_ACCOUNT_TYPES` ahora declara los dos roles (antes `null` = el motor no opinaba) |
| **E15** — rol muerto `ICE_EXPENSE` | En la unión `EntryType` y en `EXPECTED_ACCOUNT_TYPES`, sin builder ni mapeo por defecto (el ICE se registra con `ICE_PAYABLE`) | Retirado de `src/common/accounting-entry-types.ts` (unión), `src/common/accounting-account-types.ts` (`EXPECTED_ACCOUNT_TYPES`) y de la etiqueta muerta `ENTRY_TYPE_LABELS` (`account-mappings/document-entry-types.util.ts`). **El ICE se sigue registrando con `ICE_PAYABLE`** (`LIABILITY`); `DEFAULT_MAPPINGS_BO` no cambia (nunca tuvo fila `ICE_EXPENSE`) | **Medido:** la unión `EntryType` pasa de **51 a 50** valores (T1213 la dejó en 51 = 48 + 3; la guía §9 decía 50 — se corrige la cifra). `EXPECTED_ACCOUNT_TYPES` 35 → 34 claves. Sin mapper/seed/migración: solo se retira el rol que ningún builder usaba |
| **E16** — drift de comentarios | (a) `resolveExpenseAccountIds` decía que si falta `LANDED_COST/PURCHASES` cae al «genérico de PURCHASES»; (b) `accounting-settings.util.ts` describía Ajustes→mapeo cuando el orden real es mapeo→Ajustes→histórico | (a) `src/landed-costs/landed-costs.service.ts:4300-4312`: la determinación es el **mapeo exacto** `LANDED_COST/PURCHASES`; desde T248 **no hay respaldo genérico** (sin fila → 400 accionable). (b) `src/common/accounting-settings.util.ts:5-33`: orden real **mapeo del signo** (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`) → claves legacy de **Ajustes** → mapeo histórico `EXCHANGE_DIFFERENCE` | **Solo docstrings**: no cambia comportamiento ni cuentas. El código de `accounting-settings.util.ts` conserva el pre-cargado de claves legacy y siembra las filas por signo sin pisar lo elegido |
| **E10** — extracto bancario | `line.accountId` capturado sin validar; el mapeo ITF se leía con `findFirst` directo; `statement.bankAccount.accountId` en crudo | `src/bank-statements/bank-statements.service.ts`: al **crear** el extracto se validan todas las cuentas capturadas en lote (`:265-279`, naturaleza libre); al **editar** una línea, `accountId` (`:377-390`); al **postear**: la cuenta del banco contra **`ASSET\|LIABILITY`** (`BANK_ACCOUNT_ACCOUNT_TYPES`, `:46`; banco `:493-498`), las contrapartidas capturadas (naturaleza libre, `:547`) y la contrapartida del cargo **ITF** contra **`EXPENSE`** (`ITF_ACCOUNT_TYPES`, `:54`; `:559-561`). El mapeo ITF se lee con `findMappingAccountId` (respeta `isActive`); sin mapeo activo → **400** «Línea N: cargo ITF sin cuenta asignada. No hay un mapeo activo BANK_STATEMENT / FINANCIAL_TRANSACTION_TAX con cuenta contable. Configúrelo en Configuración → Mapeos contables o asigne la cuenta en la línea.» | El extracto sigue en `DRAFT` si falla una validación (no se escribe ningún asiento). El banco exige naturaleza bancaria; ITF exige gasto; contrapartida libre. **La defensa central de T1214** (`persistManualJournalEntry`) sigue validando la usabilidad al persistir |
| **E11** — ajuste de conciliación | `line.accountId` del DTO solo `@IsInt`; un id de otro tenant podía quedar referenciado en un DRAFT | `src/bank-reconciliation/bank-reconciliation.service.ts:1348-1365`: antes de persistir —también en **DRAFT**— se validan todas las cuentas de las líneas en una consulta (`assertUsableAccountingAccounts`); contexto «La línea N del ajuste de conciliación #<id> (campo accountId)»; naturaleza libre (un ajuste puede mover banco, gasto, ingreso o tránsito) | No nace el ajuste ni el borrador con una cuenta ajena/agrupadora/inactiva/bloqueada; 400 que nombra la línea |
| **E12** — cobros/pagos «a cuenta» | `accountLines` solo existía+tenant; el `accountId` legacy validaba hoja pero no activa/bloqueada; el builder escribía esas cuentas directo | `src/incoming-payments/incoming-payments.service.ts` (`:1354-1363`, `:1467-1479`, `:1970-1981`, `:2428-2442`) y `src/outgoing-payments/outgoing-payments.service.ts` (`:1408-1415`, `:1489-1501`, `:1997-2008`, `:2427-2440`): el `accountId` legacy y cada línea de `accountLines` pasan por el validador central (tenant/hoja/activa/no bloqueada; **naturaleza libre**), en alta y edición, también en la rama de solo cabecera; contextos «El cobro/pago a cuenta (campo accountId)», «La línea N del cobro/pago a cuenta (campo accountId)» y «El cobro/pago a cuenta #<id> (campo accountId)» | Se conservan las validaciones de monto/moneda/socio; 400 que nombra el cobro/pago y la línea. La naturaleza es libre: un cobro/pago a cuenta puede abonar ingreso, gasto, activo o pasivo |
| **E13** — indicador de impuesto al guardar | `create/update` aceptaban `salesAccountId`/`purchaseAccountId` sin validar (el posteo sí exigía imputable) | `src/tax-indicators/tax-indicators.service.ts`: `TAX_SALES_ACCOUNT_TYPES` = `EXPECTED_ACCOUNT_TYPES.TAX_OUTPUT` (**LIABILITY**: impuesto por pagar — IVA débito, IT, ICE); `TAX_PURCHASE_ACCOUNT_TYPES` = `EXPECTED_ACCOUNT_TYPES.TAX_INPUT ?? ['ASSET']` (**ASSET**: crédito fiscal) (`:51-54`). En **create** valida las cuentas efectivas (las del DTO o las precargadas del mapeo) (`:106-120`); en **update** valida las cuentas presentes y no-null (`:261-270`); helper `_assertIndicatorAccounts` (`:316-335`) con contexto «El indicador de impuesto «<CÓDIGO>» (campo salesAccountId\|purchaseAccountId)» | `null` limpia y no valida; un update que no toca cuentas no revalida las existentes; los indicadores **exentos** sin cuentas no se validan. `TAX_INPUT` no estaba declarado en `EXPECTED_ACCOUNT_TYPES`: se usa el fallback **ASSET** documentado. **Límite:** no se revalida al postear más allá de lo que ya hacía `resolveAccount` |
| **E14** — FX global (revaluación/remediación) | Las cuentas de ganancia/pérdida salían de `resolveExchangeDifferenceAccounts` leyendo mapeos directo, sin hoja/activa/naturaleza; luego `persistManualJournalEntry` | `src/common/exchange-difference-accounts.util.ts:38-41, 130-180`: tras resolver (misma precedencia: **mapeo del signo** → **clave legacy de Ajustes** → **mapeo histórico** → `null`) se valida cada cuenta con el validador central y el **origen** en el contexto: ganancia (`EXCHANGE_GAIN`) → **INCOME**; pérdida (`EXCHANGE_LOSS`) → **EXPENSE\|COST**; el respaldo histórico `EXCHANGE_DIFFERENCE` conserva la naturaleza declarada en `EXPECTED_ACCOUNT_TYPES` (**INCOME\|EXPENSE**) | 400 accionable que dice qué cuenta, de qué origen (mapeo/clave de Ajustes/mapeo histórico) y qué naturaleza se espera; la precedencia y el fallback **no cambian**; `null` (sin configuración) sigue devolviendo «falta cuenta» al llamador. Dedupe de validación si ganancia y pérdida comparten cuenta y expectativa |

**Límites declarados del hardening.**

1. **Naturaleza de cuentas capturadas en E6–E8:** incompatible ⇒ **fallback** a determinación, no 400;
   la moneda incompatible sí es 400. No cambia el asiento cuando la capturada es compatible.
2. **Moneda en E10–E14:** el validador central de T1214 no chequea moneda; estas validaciones cubren
   existencia/tenant/hoja/activa/no bloqueada y la naturaleza donde el rol la fija. La moneda de la
   cuenta bancaria, del ajuste o de cobros/pagos a cuenta sigue por los caminos de determinación /
   `validateAccountCurrencies` existentes.
3. **E13:** el fallback de `purchaseAccountId` es **ASSET** porque `TAX_INPUT` no está declarado en
   `EXPECTED_ACCOUNT_TYPES`; los indicadores exentos sin cuentas no se validan; no hay backfill de
   indicadores ya guardados con cuentas inválidas (se valida al crear/editar y al postear).
4. **E10–E12:** no hay migración ni backfill de extractos, ajustes o cobros/pagos existentes; la
   validación actúa al crear/editar/postear. Las contrapartidas «libres» no restringen naturaleza.
5. **E14:** el mapeo histórico `EXCHANGE_DIFFERENCE` puede ser INCOME o EXPENSE (una sola cuenta
   heredada que no distingue signo); los tenants nuevos usan las filas por signo.
6. **E15:** sin schema, seed, migración ni mapeos nuevos; solo se retira `ICE_EXPENSE` del catálogo
   de roles (y su etiqueta muerta). **E16:** solo comentarios, sin cambio de comportamiento.
7. **Sin cambios de frontend** para E6–E16 (el único FE de T1215 es la pantalla del informe).

---

### 8.5 Evidencia, pruebas, gates y cierre (T1215)

> **Medido en árbol (2026-12-21; logs en `%TEMP%\purchase-audit-fase2\` y `%TEMP%\`):**
>
> - **Informe de clearing — backend (`be-clearing-report`):** unit
>   `landed-cost-clearing-report.service.spec.ts` **9/9 PASS** (9,513 s; `be-clearing-report-unit-4.log`);
>   **E2E nuevo** `test/landed-cost-clearing-report.e2e-spec.ts` **6/6 PASS** (suite 86,891 s; jest 90,716 s;
>   `be-clearing-report-e2e-4.log`: FCP→PDE→anular, filtros `from`/`to` por `postingDate`,
>   branch/project/`clearingAccountId`, NC + asientos manuales `OTRO`, tipo sin clearing / 200 vacío /
>   cuenta explícita / 400, auth 401/403/200); **regresiones E2E 2 suites / 12 tests PASS**
>   (226,979 s; `be-clearing-report-e2e-regression-1.log`: `landed-cost-clearing.e2e-spec.ts` 8 +
>   `purchase-import-report.e2e-spec.ts` 4); `derived-invariants` **VERDE** con `pendingBalance` y
>   `pendingAccounts` declarados (diana **85**, `sinDeclarar=0`; baseline congelada;
>   `be-clearing-report-derived-after-baseline.log`); `build` 0, `typecheck:all` 0, `lint:ci` 0/0 y
>   auditorías del pre-push verdes (incluida `branch-required` tras cambiar
>   `landed-cost-clearing-report.service.ts:517` a `branchId: entry.branchId`).
> - **Hardening A (`be-hardening1`):** unit focal **5 suites / 64 tests PASS** (11,538 s;
>   `be-hardening1-unit-focused-2.log`: `inventory.journal-builder.spec.ts`,
>   `stock-revaluation.journal-builder.spec.ts`, `account-entry-types-coverage.spec.ts`,
>   `stock-revaluations.service.spec.ts`, `accounting-account-types.spec.ts`) y **13 suites / 135 tests
>   PASS** en las suites contables (`be-hardening1-unit-accounting-all-1.log`, 14,99 s); `build 0`,
>   `typecheck:all 0`, `audit:money`, `non-null`, `explicit-any`, `collection-caps`, `census`,
>   `spec-clock`, `single-engine`, `fixtures`, `suppressions`, `derived-invariants`, `detectors`,
>   `date-class`, `day-helpers` verdes; `lint:ci` 0/0 (`be-hardening1-lint-ci-final.log`); **E2E focal 5 suites /
>   56 tests PASS** (402,199 s; `be-hardening1-e2e-focal-1.log`: `inventory-exchange-rate`,
>   `stock-revaluations`, `assembly-exchange-rate`, `line-account-override`,
>   `t816-adjustment-account-nature`).
> - **Hardening B (`be-hardening2`):** unit focal **6 suites / 229 tests PASS** (12,784 s;
>   `be-hardening2-unit-focal-2.log`: bank-statements 44, bank-reconciliation 53, tax-indicators 29,
>   exchange-rate-adjustments 28, incoming-payments 36, outgoing-payments 39) y **17 suites / 313
>   tests PASS** en los módulos tocados (21,072 s; `be-hardening2-unit-modules-full-1.log`) +
>   `exchange-difference-accounts.util.spec.ts` **10/10 PASS** (8,219 s; `be-hardening2-unit-fxutil-1.log`);
>   `build 0`, `typecheck:all 0`, `lint:ci 0/0`; `money`, `non-null` 1093, `explicit-any`,
>   `collection-caps`, `census`, `spec-clock`, `single-engine`, `fixtures`, `suppressions`,
>   `derived-invariants` (diana 85), `date-class`, `day-helpers` verdes; **E2E focal 6 suites / 42 tests
>   PASS** (471,069 s; `be-hardening2-e2e-focal-1.log`: `exchange-rate-adjustments`,
>   `bank-reconciliation`, `bank-statements`, `incoming-payments`, `exchange-rate-remediation`,
>   `tax-indicator-resolution`).
> - **Frontend (`fe-clearing-report`):** Karma focal `src/app/pages/reports/**/*.spec.ts` **111/111
>   SUCCESS** (17 casos nuevos del informe: 14 del componente + 3 del servicio; 3 del hub;
>   `%TEMP%\fe-clearing-report-karma.log`); `tsc` app/spec 0, `eslint` 0/0, `prettier` OK, `audit:ci`
>   verde, `ng build` AOT OK; bundle **158,6 / 2344,9 kB** (techos 163 / 2345; **sin subir techo**,
>   margen 0,1 kB; chunk lazy nuevo 6,64 kB gz; `%TEMP%\fe-clearing-report-bundle.log`).
> - **Pre-push BE/FE, UAT `erp_uat2` sin migración nueva, on-prem demo/TLS, `ci:local` y commits:**
>   Cierre verificado (root): pre-push BE **431 suites / 6.059 tests PASS** (165,65 s; `root-be-push-t1215.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.685 SUCCESS** y bundle **158,6 / 2.344,9 kB** (techos 163 / 2345; `root-fe-push-t1215.log`; sin subir techo; `smoke:routes` y `smoke:routes:ids` verdes); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: `GET /reports/landed-cost-clearing` 200 vacío (0 cuentas/0 movimientos, 3 notas; UAT no tiene tipos de gasto de importación), `from` inválido → 400 y `clearingAccountId` ajeno → 400, catálogo 20/96, cobertura 89 MAPEADO + 5 LEGADO + 2 FALTAN; API :3000 pid 18120 y FE :4200 pid 28120 sanos; sin mutar datos; on-prem demo **b.38** (:4300, 557 s; `SaleInvoice=1`; migración 138/138; informe 200 vacío con 3 notas, catálogo 20/96, cobertura 91 MAPEADO + 5 LEGADO + 0 FALTAN, F4 `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.39** (:8443, 192 s; `SaleInvoice=2`; migración 138/138; health 200; sin smoke autenticado: credenciales por defecto no válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1215.log`); BE `52c8a886` (impl. `30ebcf3f`; origin = deploy), FE `68174e43` (impl. `8d75addd`; origin). **Hashes:** backend **`52c8a886`** (#124), frontend
>   **`68174e43`** (#138), raíz **`8d3d7fc`**. Logs: `%TEMP%\purchase-audit-fase2\be-*`,
>   `%TEMP%\fe-clearing-report-*`, `docs-t1215-*`.

### 8.6 Límites declarados de T1215

1. **Provisión estimada (al cerrar T1215): NO implementada** (decisión pendiente del usuario, no un
   bug). Diseño propuesto en **§9**; al cerrar T1215 no había devengo/provisión ni G2 automática —
   el PDE manda a COGS la parte vendida al aplicar y la G2 es manual (su lectura F4 × G2 es T1211).
   **Actualizado en T1216:** implementada en su primera versión; ver **§10**.
2. **Informe de clearing:** solo descubre cuentas configuradas en algún `LandedCostType` (si se quitó
   el clearing de todos → `clearingAccountId`); cap de 2000 movimientos solo en la lista (resumen y
   conteos = total real); moneda base; no es un estado financiero; cruces y manuales →
   `other*`/`OTRO`; sin selector de cuenta/proyecto en la UI ni enlace al asiento; sin aviso nuevo en
   el detalle del PDE (el F4 ya publica `accountSource: 'JOURNAL'`).
3. **E6–E8:** naturaleza incompatible de la cuenta capturada ⇒ **fallback** a determinación (no 400);
   moneda incompatible ⇒ **400**. E7 incluye moneda (implementada, no límite). Detalles: (a) el
   chequeo de moneda de la capturada corre solo si el documento informa `currency` (los documentos
   persistidos la pasan —ajuste `adjustment.currency ?? baseCurrency`, ensamblaje
   `effectiveCurrency`, G2 `moneda.fromCurrency`—; un preview de borrador sin moneda lo omite, igual
   que ventas); (b) **E7 no tiene E2E propio** de capturada incompatible/moneda (unit
   `inventory.journal-builder.spec.ts` + regresión `assembly-exchange-rate`); E6/E8 moneda solo
   unit (E2E focal sin caso de divisa); (c) **G2:** la naturaleza de la cuenta **determinada** no se
   añadió a `NATURE_CHECKED_ITEM_ENTRY_TYPES` (`account-determination.service.ts`, fuera de E8): E8
   cubre la **capturada**; (d) `stock-adjustments.service.ts` y `assembly-orders.service.ts` no
   cambiaron: su `assertCapturedAccounts` sigue validando solo existe/tenant/activa/hoja y la
   decisión de naturaleza/moneda vive en el builder.
4. **E10–E14:** la moneda de las cuentas no la valida el validador central (sigue en determinación /
   `validateAccountCurrencies`); E13 usa fallback `ASSET` para `purchaseAccountId` porque `TAX_INPUT`
   no está declarado, no valida exentos sin cuentas ni revalida en updates que no tocan cuentas;
   E10–E12 sin backfill de extractos/ajustes/cobros existentes (se valida al crear/editar/postear).
   Tampoco se valida `requiresPartner`. **`outgoing-payments` no tiene suite E2E propia** (solo unit:
   7 casos E12; el comportamiento compartido se cubre con el E2E de `incoming-payments`); E11 DRAFT
   conserva `branchId: null` en las líneas (no tocado); E13 `bulkImport` hereda la validación vía
   create/update; no se corrió `account-master-validation.e2e-spec.ts` (T1214) en el lote focal de
   hardening B. E14: el fallback histórico `EXCHANGE_DIFFERENCE` admite INCOME o EXPENSE (cuenta
   única de ingreso que cubre también la pérdida); ganancia/pérdida de mapeo y legacy son estrictos
   (INCOME / EXPENSE|COST).
5. **E15/E16:** sin schema, seed, migración, cuentas ni permisos nuevos; E16 solo comentarios.
   **Residuo de drift (fuera de E16, declarado):** `src/common/accounting/journal-entry-core.ts:295-307`
   conserva un docstring T1029 que describe el orden «1. Ajustes → 2. mapeo», mientras el código real
   (`:308-331`) es mapeo del signo → claves legacy de Ajustes → mapeo histórico; no cambia
   comportamiento. E16 corrigió los dos sitios auditados (`landed-costs.service.ts`,
   `accounting-settings.util.ts`); este tercer comentario queda para autorización/otro incremento.
6. **C6/C8, ND de compra, devolución logística, G2 automática, estándar/moving-average:** siguen
   como límites declarados (no los resuelve T1215); ver §6 y `guia-parametrizacion-cuentas.md` §10.

---

## 9. Provisión estimada de costos de importación — diseño propuesto en T1215 e implementado en T1216

> **Estado (actualizado en T1217, 2026-12-21): COMPLETA EN SU ALCANCE APROBADO T1216+T1217.**
> Esta sección conserva —como **registro histórico de la propuesta**— el diseño que T1215 dejó para
> decisión del usuario. El usuario aprobó la recomendación el 2026-12-21 y **T1216** la implementó
> en su primera versión; **T1217** cerró lo que T1216 dejó fuera. El **diseño final**, el flujo, los
> asientos, las cuentas, los estados, el contrato, la UI, la evidencia y los límites están en **§10**
> (T1216) y **§10.11** (T1217). Lo que se resolvió respecto de la propuesta: la captura va en la
> **recepción (FRC)** antes de confirmar; el devengo es **atómico** al confirmar; el PDE final
> **reemplaza** al estimado en modo estándar y lo **regulariza** en modo variación; no hay IVA
> estimado; la G2 sigue siendo manual; y las cuentas siguen siendo **opt-in por tipo**
> (`accrualAccountId`; desde T1217 también `varianceAccountId` opcional y plantilla). **Lo que T1217
> cambió respecto de T1216:** ya **hay `varianceAccountId`** (modo homogéneo; la diferencia
> real−estimado puede ir a resultado y el inventario queda al estimado), hay **plantillas** y
> **costos estimados en el Pedido de Compra**, la **FCP directa** admite un PDE estimado manual
> (`apply-estimate`), el reporte suma filtros/CSV/historial y F4 suma `varianceTotal`.
> Base: auditoría T1212 §5 (SAP B1, Odoo, NetSuite, Dynamics 365) y §6 recomendación 12; contratos
> T1216 y T1217 y decisiones del usuario del 2026-12-21.

### 9.1 Qué existe hoy (y qué NO)

| Pieza | Estado real hoy | Dónde |
|---|---|---|
| **Clearing** (cuenta de tránsito por tipo de gasto, opt-in) | **Implementado en T1212**. FCP de servicio debita clearing; PDE acredita clearing; NC de servicio también. Es una cuenta **real** de balance, no una estimación | §7.e de la guía contable; `guia-parametrizacion-cuentas.md` §2.5 |
| **Informe de saldo de clearing** (débitos FCP/FRC − créditos PDE/NC) | **Implementado en T1215** (C7/E17); ver **§8** | `ACCOUNTING_ENTRIES_GUIDE.md` §7.h |
| **Split Inventario/COGS al aplicar el PDE** | **Implementado (T1210)**: el PDE manda a **COGS** la parte ya vendida y a Inventario la que queda en stock, **con el gasto real** | §7.e.2 de la guía contable |
| **Revalorización de inventario (G2)** | Módulo propio, **manual** (documento `STOCK_REVALUATION`); el F4 × G2 (T1211) solo **lee** las G2 del período. **No** hay G2 automática desde el PDE | `ACCOUNTING_ENTRIES_GUIDE.md` §9.b y §7.d |
| **Estimado / devengo del costo antes de la factura** | **NO existe**: ni campo en la recepción, ni tipo de gasto con cuenta de provisión, ni asiento de devengo, ni ajuste de variación | — |
| **Variación estimado vs real** | **NO existe**: cuando llega la FCP real, el gasto se registra por el importe real; no hay comparación contra un estimado previo | — |

**Consecuencia práctica.** Si el flete/aduana se conoce al recibir la mercadería pero la factura
del proveedor llega días o semanas después, hoy el inventario queda valorizado **solo con lo
facturado** hasta que se aplique el PDE con el gasto real; no hay un pasivo devengado ni una
estimación de costo en el activo. El circuito sin clearing (FCP Dr gasto · PDE Cr gasto con split
Inventario/COGS) y el circuito con clearing (FCP Dr clearing · PDE Cr clearing) son **válidos y
consistentes**; la provisión es una **mejora de oportunidad de la información**, no un defecto de
los circuitos actuales.

### 9.2 Por qué se propone (prácticas públicas; auditoría §5 y §6)

- **SAP Business One** permite cargar un *landed cost* con importes **estimados** y ajustarlo cuando
  llegan los definitivos (el saldo de la *allocation account* es «pendiente de facturar»; el flujo
  de estimados se apoya en el documento de landed costs). ([Landed Costs – Setup](https://help.sap.com/saphelp_sbo91/helpdata/en/45/07dde4cc1a2462e10000000a1553f7/content.htm?no_cache=true))
- **NetSuite** permite costos landed **«Estimated» o «Actual»**: el estimado se ingresa al recibo, se
  reparte y se incluye en el activo de inventario contra una **holding/clearing account**; cuando
  llega la factura real se debita la holding y, si el real difiere, se **re-valúa** el costo (incluido
  el COGS ya reconocido). ([Landed Cost Billed Separately With a Cost Estimate](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/article_162021562398.html))
- **Dynamics 365 Supply Chain** tiene, por tipo de costo, **Charge accrual account** (devengo de
  estimados), **Variance account** (variación estimado vs real) y **Clearing account**; el devengo
  se activa por parámetro y permite ajustes de mayor. ([Costing parameter values setup — Dynamics 365](https://learn.microsoft.com/en-us/dynamics365/supply-chain/landed-cost/costing-parameters-setup))
- La auditoría T1212 (§5.5 y §6 recomendación 12) concluye que lo que NetSuite/D365 hacen y el ERP
  aún no tiene es **la provisión estimada con cuenta de devengo y de variación**, la
  **re-valoración automática (G2 generada)** cuando el real difiere y la conciliación guiada del
  clearing; esta última ya la cubre T1215.

### 9.3 Modelo recomendado (propuesta a validar, NO aprobada)

**Opt-in por `LandedCostType`** (no global, no obligatorio): el tipo de gasto que quiera estimar
declara, además de `accountId` (gasto) y de su `clearingAccountId` opcional de T1212:

- **`accrualAccountId`** — cuenta de **pasivo** (`LIABILITY`; p. ej. «Costos de importación por
  aplicar» / «Provisión de fletes y aduana»), contrapartida del devengo;
- **`varianceAccountId`** — cuenta de **resultado** (`EXPENSE` o `COST`, o un par ganancia/pérdida a
  decidir), para la diferencia entre el estimado y el real cuando no deba capitalizarse;
- opcionalmente un indicador de **habilitación** (`estimateEnabled` o la sola presencia de
  `accrualAccountId`) — a decidir; sin cuenta de provisión el tipo se comporta **exactamente** como
  hoy.

Mismas reglas de cuenta que T1214: existe en el tenant, de detalle, activa, no bloqueada y de la
naturaleza esperada; se validan **al guardar el tipo** (alta/edición/CSV) y otra vez al postear.
**Sin cuentas fijas ni defaults** en el seed: nace `null` (misma filosofía que el clearing).
`clearingAccountId` y la provisión son **independientes** pero se combinan: el clearing es «gasto
real facturado pendiente de capitalizar»; la provisión es «costo estimado pendiente de factura».

**Asientos candidatos (a confirmar; cifras ilustrativas).** Tipo «Flete internacional» con provisión:
estimado **100** al recibir (bien en stock); después llega la FCP real por **120**.

| Momento | Propuesta de asiento | Nota |
|---|---|---|
| **1. Devengo del estimado** (hito a definir: recepción, FRC, proyecto o línea del tipo) | **Dr Inventario** (o **WIP** si está en producción; **COGS** si el bien ya se vendió) **100** / **Cr Provisión** (`accrualAccountId`) **100** | El estimado entra al costo del activo (o al resultado si ya se vendió) sin IVA; la distribución entre artículos/lotes usaría la misma base del PDE (a decidir) |
| **2. Llegada de la FCP real** (`120` + IVA) | **Dr Provisión** (estimado) **100** + **Dr Variación** (exceso) **20** / **Cr CxP** **120** · Dr IVA crédito | Si el real fuera **80**: Dr Provisión **100** / Cr Variación (defecto) **20** + Cr CxP **80**. La variación puede ir a resultado (`varianceAccountId`) o capitalizarse (decisión) |
| **3. Ajuste por la diferencia** | Si el bien sigue en stock: **Dr Inventario 20** / **Cr Variación 20** (o al revés si el real fue menor). Si ya se vendió: **Dr COGS 20** / **Cr Variación 20** | Aquí es donde se decide si la variación **ajusta inventario/COGS** o **queda en resultado**; con G2 automática (a decidir) se generaría una revalorización en vez de este asiento manual |
| **4. PDE** | Con clearing: **Dr Inventario** (lo que queda) + **Dr COGS** (lo vendido) / **Cr Clearing** (gasto real), como hoy; la provisión se consume contra el clearing/inventario para no duplicar costo | **Punto abierto**: la interacción exacta provisión ↔ clearing ↔ PDE es la decisión de diseño principal; con clearing el gasto real ya pasa por el puente y la provisión debe reversarse al capitalizar |
| **5. Reversa / anulación** | Anular la estimación: **Dr Provisión / Cr Inventario** (o COGS). Anular la FCP/NC: espeja provisión y variación como hoy se espeja el gasto | La NC del gasto real ajusta la variación; el PDE anulado devuelve Inventario/COGS (D8) |

**Lo que NO debe hacer la provisión:** no reemplaza al clearing (son dos puentes distintos: estimado
por facturar vs. real pendiente de capitalizar); no inventa una G2; no cambia el circuito actual de
quien no la configura; no convierte el PDE en un documento estimado.

### 9.4 Decisiones de producto que se deben confirmar antes de codificar

| # | Decisión | Opciones / impacto |
|---|---|---|
| 1 | **Dónde se captura el estimado** | Recepción (por línea/lote), FRC, proyecto, o «línea de tipo» del PDE; cambia el esquema, la UI y el hito del devengo |
| 2 | **¿Se permite estimar sin FCP?** | Sí (estimado al recibo aunque la factura nunca llegue → luego se revierte) o solo con una FCP/FRC de referencia |
| 3 | **IVA del estimado** | Solo el **neto** (IVA se registra con la factura real) o también un IVA crédito estimado; y tratamiento del exento/ICE/IT |
| 4 | **Naturaleza y fecha del devengo** | Fecha del hito (recepción/FRC/proyecto) o fecha contable; asiento DRAFT/POSTED; aprobación por rol; período abierto |
| 5 | **Cuentas** | `accrualAccountId` y `varianceAccountId` **por tipo de gasto** (recomendado) o por empresa/Ajustes; una sola cuenta de variación o par ganancia/pérdida |
| 6 | **¿La variación ajusta inventario/COGS o resultado?** | Capitalizar la diferencia en el costo (NetSuite) o llevarla a resultado (`varianceAccountId`, D365); si el bien ya se vendió, ¿COGS, variación o G2? |
| 7 | **¿Genera G2 automática?** | No (manual/lectura T1211, como hoy) o sí: revalorización automática por proyecto/lote/serie cuando el real difiere tras la venta |
| 8 | **Reversa / anulación / aprobación** | Cómo se anula un estimado (¿solo si no hay FCP?), quién aprueba, qué pasa con un PDE/NC posterior, y si el estimado genera un documento o es un campo |
| 9 | **UI y permisos** | Dónde se captura (recepción, tipo de gasto, PDE, una pantalla de «Provisiones de importación»), qué permisos (`landed-costs:create/update` vs nuevos), auditoría y reporte de provisión |
| 10 | **Backfill y migración** | Estimar solo a partir de la implantación; no hay datos históricos que estimar; migración aditiva y sin default; backfill de tipos existentes (opt-in, `null`) |

**Recomendación de la auditoría (§6.12):** empezar por **devengo + variación opt-in por tipo** y
dejar la **G2 automática** como fase posterior; no bloquea T1212 ni T1215. Cualquier implementación
debería traer: cuenta de provisión validada por naturaleza, asiento de devengo reversible, ajuste
de variación, reporte de provisiones pendientes y E2E de «estimado → FCP real → PDE → anulación».

**Resolución en T1216 (2026-12-21) — qué se decidió sobre las 10 preguntas de §9.4:**

| # | Decisión de §9.4 | Resuelto en T1216 |
|---|---|---|
| 1 | Dónde se captura | En la **Recepción de Compra (FRC)**, en el payload de creación (`estimatedCosts`), antes de confirmar (§10.4) |
| 2 | ¿Se permite estimar sin FCP? | **Sí**: se devenga al confirmar la recepción con lo capturado; el real llega con la FCP y el PDE final |
| 3 | IVA del estimado | **Sin IVA**: solo el neto del gasto estimado; el IVA se registra con la factura real |
| 4 | Naturaleza y fecha del devengo | **Al confirmar la recepción**, en la **misma transacción** del stock y del asiento de recepción; fecha contable = `postingDate` de la recepción (o su `date`); asiento POSTED; sin aprobación nueva |
| 5 | Cuentas | **`accrualAccountId` (LIABILITY) por tipo de gasto**; **no** hay `varianceAccountId` ni cuenta global/por empresa |
| 6 | ¿La variación ajusta inventario/COGS o resultado? | **Se capitaliza / va a COGS**: al aplicar el PDE final se anula el estimado (Dr Provisión / Cr Inventario-COGS) y se aplica el real (Dr Inventario + Dr COGS / Cr clearing-o-gasto). Provisión y clearing netean 0; inventario/COGS quedan al costo real. Sin asiento en cuenta de resultado por la variación |
| 7 | ¿Genera G2 automática? | **No** (sigue manual; su lectura F4 × G2 es T1211). Límite declarado §10.10 |
| 8 | Reversa / anulación / aprobación | El estimado es un `LandedCost` `APPLIED` con `isEstimate=true`: se **anula** por `POST /landed-costs/:id/cancel` con motivo (revierte devengo y valoración); anular la recepción mientras el estimado está APPLIED sigue bloqueado; el PDE final anula el estimado en su misma transacción con motivo `Reemplazado por el PDE final <CODE>` |
| 9 | UI y permisos | Recepción (sección **«Costos estimados de importación»**), tipos de gasto (cuenta de provisión), PDE (estado **«Estimado»**, anulación, aviso de reemplazo) y sección **«Provisiones de costos estimados»** en el informe de clearing. **Sin permisos nuevos** (`purchase-receipts:create`, `landed-costs:*`, `reports:view` los existentes) |
| 10 | Backfill y migración | Migración **aditiva e idempotente** `20261221180000_t1216_estimated_landed_costs`; **sin** datos iniciales, defaults ni backfill: los tipos nacen `accrualAccountId=null` (opt-out) y los documentos históricos quedan `isEstimate=false` |

**Resolución en T1217 (2026-12-21) — qué cambió respecto de T1216 en las preguntas de §9.4:**

| # | Decisión de §9.4 | Resuelto en T1217 |
|---|---|---|
| 1 | Dónde se captura | Se suma el **Pedido de Compra** (planificación) y la **FCP directa** (PDE estimado manual con `apply-estimate`); la recepción sigue siendo el hito del devengo automático (§10.11.5–§10.11.6) |
| 5 | Cuentas | Se agrega **`varianceAccountId` opcional por tipo** (EXPENSE/COST, distinta de gasto/clearing/provisión) y la **plantilla** `estimateDefaultMode`/`estimateDefaultValue`; sigue sin cuentas fijas ni mapeos nuevos (§10.11.3–§10.11.4) |
| 6 | ¿La variación ajusta inventario/COGS o resultado? | **Dos modos homogéneos:** si **ningún** tipo del estimado tiene `varianceAccountId` → modo estándar T1216 (anula estimado, aplica real, Inv/COGS al real); si **todos** lo tienen → **modo variación**: el estimado queda `SETTLED`, el inventario/COGS queda al estimado y `real − estimado` va a variación P&L en un **asiento único**; la mezcla → 400 (§10.11.3) |
| 7 | ¿Genera G2 automática? | **No** (sigue manual; F4 × G2 es T1211). En modo variación no se revaloriza inventario/COGS: la diferencia va a resultado |
| 8 | Reversa / anulación / aprobación | Anular el **PDE final en modo variación** revierte su asiento y devuelve el estimado `SETTLED` a `APPLIED` (revive); anular un estimado `SETTLED` → **400** «…anule primero el PDE final.»; el estimado `APPLIED` se anula como siempre; el PDE estimado manual se aplica con `POST /landed-costs/:id/apply-estimate` |
| 9 | UI y permisos | Tipos: cuenta de variación + plantilla; recepción y PO: «Agregar costos sugeridos» y copia PO→recepción; PDE: «Aplicar estimado», estados `SETTLED`/variación y avisos; reporte: filtros tipo/proyecto, origen FCP, historial y CSV; F4: columna/totales Variación. **Sin permisos nuevos** |
| 10 | Backfill y migración | Migración **aditiva e idempotente** `20261221210000_t1217_estimate_completion`; **sin** datos iniciales ni backfill: tipos nacen `varianceAccountId=null`, `estimateDefaultMode='NONE'`; documentos históricos `varianceMode=false`, `varianceTotal=0` |

---

## 10. T1216 — Provisión estimada de costos de importación: diseño final implementado (2026-12-21)

> **Estado: IMPLEMENTADO en T1216 (primera versión aprobada) y COMPLETADO en T1217** — backend
> (CHANGELOG **#125** + **#126**) + frontend (CHANGELOG **#139** + **#140**). **Migraciones
> aditivas**: `20261221180000_t1216_estimated_landed_costs` y `20261221210000_t1217_estimate_completion`
> (`erp_db` y `erp_test` en **140**; UAT/on-prem pendientes root). **Sin cuentas, `EntryType`,
> mapeos ni permisos nuevos.** Detalle contable:
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.i** (T1216) y **§7.j**
> (T1217). Captura manual: [`07-compras.md`](../user-manual/07-compras.md) **§9.7**. Reporte y
> pantalla: [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) **§5.7**.
> **Lo que T1217 agregó y cambió está en §10.11; los límites vigentes, en §10.10.**

### 10.1 Decisión, alcance y estado

**Problema.** Si el flete/aduana se conoce al recibir la mercadería pero la factura real llega
después, el inventario quedaba valorizado solo con lo facturado hasta aplicar el PDE real: no había
pasivo devengado ni estimación de costo en el activo. La propuesta de T1215 (§9) se aprobó el
2026-12-21 y T1216 la implementa en su **primera versión**.

| Pieza | Estado tras T1216 |
|---|---|
| Captura del estimado en la **recepción (FRC)** antes de confirmar (`estimatedCosts`) | **RESUELTO** — payload de creación (los 5 endpoints de alta), `PurchaseReceiptEstimatedCost`, `GET :id` lo devuelve; en una recepción guardada es solo lectura y el PATCH no lo envía |
| Cuenta de provisión **opt-in por tipo** (`LandedCostType.accrualAccountId`, LIABILITY) | **RESUELTO** — campo opcional en el maestro (`/landed-cost-types`), validado al guardar (LIABILITY, detalle, activa, no bloqueada, distinta de gasto y clearing) |
| **Devengo atómico** al confirmar la recepción | **RESUELTO** — en la MISMA transacción del stock y del asiento de recepción: crea y aplica un **PDE estimado** (`isEstimate=true`, `status=APPLIED`); asiento **Dr Inventario/COGS · Cr Provisión**; valoración estimada; si falla, rollback total |
| **PDE final** que regulariza | **RESUELTO** — al aplicar un PDE real de la misma recepción, **anula el estimado vigente** (misma tx; motivo `Reemplazado por el PDE final <CODE>`) y deja `estimateId` en el final; luego aplica el real (Dr Inv/COGS · Cr clearing/gasto). Si el apply final falla, rollback: el estimado sigue APPLIED |
| **Anulación manual** del estimado | **RESUELTO** — mismo endpoint `POST /landed-costs/:id/cancel` con motivo obligatorio; revierte devengo y valoración; el estimado queda CANCELLED. Anular la recepción con el estimado APPLIED sigue bloqueado por las guardas existentes (primero se anula el estimado) |
| **Reporte de provisiones** | **RESUELTO** — `GET /reports/landed-cost-provisions` + sección **«Provisiones de costos estimados»** en `/reports/landed-cost-clearing` (mismos filtros from/to/branch; estados y error propios) |
| **F4 «Importación por proyecto»** | **RESUELTO** — cuenta solo PDE reales: `isEstimate:false` en el filtro común (los estimados no suman ni se informan como borradores/anulados) |
| **Sin estimados** (recepción sin `estimatedCosts`, FCP directa T1209 sin `apply-estimate`, PDE manual) | **SIN CAMBIOS** — el método devuelve `null`; no se crea PDE estimado |
| **Variación a cuenta P&L**, plantillas/PO, FCP directa estimada, IVA estimado, G2 automática | **EN T1216 quedó fuera; T1217 resuelve variación, plantillas/PO y FCP directa estimada (§10.11)**. Siguen como límites: IVA/tributos estimados y G2 automática (y los demás de §10.10) |

### 10.2 Schema y migración

`prisma/schema.prisma` (root) + migración **`20261221180000_t1216_estimated_landed_costs`**
(aditiva e idempotente: `IF NOT EXISTS` + guardas de `pg_constraint`; **sin datos iniciales**):

| Objeto | Cambio |
|---|---|
| `LandedCostType.accrualAccountId Int?` | cuenta de provisión del tipo; relación `accrualAccount` (`ON DELETE SET NULL`, `ON UPDATE CASCADE`); índice `(tenantId, accrualAccountId)`. `null` = tipo no disponible para estimados (opt-out) |
| `LandedCost.isEstimate Boolean @default(false)` | `true` = PDE estimado devengado desde una recepción; los documentos históricos quedan `false` |
| `LandedCost.estimateId Int?` | en el **PDE final**: id del PDE estimado que reemplazó; se escribe recién al **aplicar** el final (el borrador nace `null`) |
| `PurchaseReceiptEstimatedCost` | `id`, `tenantId`, `purchaseReceiptId` (FK Cascade), `lineNum` (default 0), `expenseTypeId` (FK Restrict a `LandedCostType`), `description?`, `amount Decimal(14,2)`, `amountBase Decimal(14,2)`, `currency VarChar(3)`, `exchangeRate Decimal(18,6)` default 1, `allocationMethod AllocationMethod` default `ROW_TOTAL`, `createdAt`; índices `(tenantId, purchaseReceiptId)`, `(tenantId, expenseTypeId)`; inversas en `PurchaseReceipt.estimatedCosts` y `LandedCostType.estimatedReceiptCosts` |
| Índice | `LandedCost (tenantId, isEstimate, status)` |

**Aplicación:** `erp_db` (migración aplicada; **139**) y `erp_test` vía `prepare-test-db` (**139**);
**UAT `erp_uat2` y on-prem: pendientes root** (ver §10.9 y `AUDIT.md` T1216). No toca
`src/generated` a mano (lo regenera `prisma generate`).

### 10.3 Configuración: cuenta de provisión por tipo de gasto

**Contrato del maestro** (`LandedCostType`, `/landed-cost-types`):

- `POST/PATCH` aceptan `accrualAccountId?: number | null` (`@IsOptional @IsInt`): `number` = cuenta;
  `null` explícito = quita la provisión; **ausente en el PATCH = no cambia**.
- `GET` (lista y detalle), `POST` y `PATCH` responden con `accrualAccountId` y
  `accrualAccount { id, code, name }` (mismo patrón que `clearingAccount`).
- **Opt-in:** sin `accrualAccountId` (`null`) el tipo no se ofrece en la recepción y el API rechaza un
  estimado con él; no cambia ningún flujo existente. No hay default, seed ni backfill.
- **Validaciones (400 accionable)** en `create`/`update` (`_assertAccrualAccount` /
  `_assertClearingAccount`, `src/landed-costs/landed-cost-types.service.ts:289-415, 762-835`):
  existe en el tenant, **activa**, **no bloqueada**, **de detalle** (imputable), naturaleza
  **`LIABILITY`**; **distinta** de la cuenta de gasto (`accountId`) y de la de tránsito/clearing
  (`clearingAccountId`). Si cambia `accountId`, `clearingAccountId` o `accrualAccountId` se
  revalidan las dos relaciones cruzadas.
- **Mensajes:** «La cuenta de provisión de costos estimados no puede ser la misma que la cuenta de
  gasto del tipo: …»; «La cuenta de provisión de costos estimados no puede ser la misma que la
  cuenta de tránsito/clearing del tipo: …»; «La cuenta de tránsito/clearing no puede ser la misma
  que la cuenta de provisión de costos estimados del tipo: …»; «La cuenta de provisión de costos
  estimados <código> — <nombre> es de tipo <TIPO>: la cuenta de provisión de costos estimados debe
  ser una cuenta de pasivo (LIABILITY). …»; y los de cuenta no usable/bloqueada/inactiva/agrupadora
  con el contexto «de provisión de costos estimados».
- **CSV del maestro:** no transporta la columna `accrualAccountId`; el upsert (`ON CONFLICT DO
  UPDATE SET name, description, accountId, defaultAllocationMethod, status, updatedAt`) **no toca**
  `accrualAccountId` ni `clearingAccountId`: un tipo existente conserva su provisión y un código
  nuevo nace `null`. Se configura por la pantalla/API. (Igual que el clearing: C6 sigue como límite.)
- **UI:** campo **«Cuenta de provisión de costos estimados (opcional)»**
  (`data-testid="landed-cost-type-accrual-account"`) con selector que **solo ofrece cuentas
  `LIABILITY` activas**, placeholder «Sin cuenta de provisión (no disponible para costos
  estimados)», ayuda `landed-cost-type-accrual-hint` («… Debe ser una cuenta de pasivo (LIABILITY)
  activa y de detalle. Si se define, este tipo puede usarse en costos estimados de importación; el
  devengo acredita esta cuenta (Dr Inventario / Cr Provisión).»), validación cruzada en el
  formulario (`sameAsExpenseAccount` / `sameAsClearingAccount`), payload con la clave `number`/`null`
  siempre, y columna **«Cuenta de provisión de costos estimados»** en el listado (`código — nombre`
  o «—»).

### 10.4 Captura y persistencia en la recepción (FRC)

**Contrato de creación (aditivo).** `SapPurchaseHeaderCreateFieldsDto` (heredado por los 5 endpoints
de alta: `manual`, `from-order`, `from-multi-order`, `from-multi-quotation`,
`from-multi-reserve-invoice`) acepta:

```ts
estimatedCosts?: Array<{
  lineNum?: number;            // si no viene, el índice de la línea
  expenseTypeId: number;       // LandedCostType ACTIVE con accrualAccountId
  description?: string;        // ≤ 500; trim; vacío → null
  amount: number;              // > 0 (mín. 0.01), en la moneda del DOCUMENTO de la recepción
  allocationMethod?: string;   // método de reparto; si no viene, defaultAllocationMethod del tipo
}>;                            // @ArrayMaxSize(50) — MAX_RECEIPT_ESTIMATED_COSTS
```

`PurchaseReceiptEstimatedCostDto` (`src/purchase-receipts/dto/purchase-receipt-estimated-cost.dto.ts`)
define `lineNum`, `expenseTypeId`, `description`, `amount`, `allocationMethod`; la cota es **50**
líneas por recepción. El PATCH de la recepción **no** acepta ni envía `estimatedCosts`; el alta
responde con el detalle (`findOneTx`) que incluye `estimatedCosts[]` ordenado `lineNum, id` con
`expenseType { id, code, name, accrualAccountId }` (en `PURCHASE_RECEIPT_DETAIL_INCLUDE`,
`purchase-receipts.service.ts:304-354`). `GET /purchase-receipts/:id` es la fuente de lectura; la
lista (`findAll`) no lo incluye.

**Validación y normalización ANTES de crear la recepción** (`resolveReceiptEstimatedCosts` /
`normalizeReceiptEstimatedCosts` / `persistReceiptEstimatedCosts`,
`src/purchase-receipts/purchase-receipt-estimated-costs.helper.ts:65-226`), en la misma transacción
y antes de cualquier efecto (recepción, stock, asiento, PDE):

- sin `estimatedCosts` (o `[]`) → no consulta nada, no persiste y el flujo queda intacto;
- `expenseTypeId` inexistente o de otro tenant → **400** nombrando línea y tipo;
- tipo `INACTIVE` → **400** «…está inactivo; actívelo en Tipos de gasto de importación o quite el
  costo estimado.»;
- tipo sin `accrualAccountId` → **400** exacto: «El tipo de gasto <code> — <name> no tiene cuenta de
  provisión de costos estimados configurada; configúrela en Tipos de gasto de importación o quite
  el costo estimado.»;
- `amount ≤ 0` / no finito → **400** (además del DTO `@Min(0.01)`); método de reparto inválido →
  **400**; más de 50 líneas → **400**;
- `amount` se redondea a 2 decimales (`Money.roundMoney`), `exchangeRate` a 6; `amountBase =
  roundMoney(toBaseCurrency(amount, rate))` (se deriva del importe ya redondeado a centavos, no se
  redondea dos veces el bruto); `currency` = moneda del documento; `description` trim→`null`;
  `lineNum` = el enviado o el índice.
- **Atomicidad:** cualquier 400 o fallo del devengo revierte **todo**: no queda recepción, ni stock,
  ni asiento de recepción, ni PDE, ni línea estimada (cubierto por E2E).

**Persistencia:** `createMany` en `PurchaseReceiptEstimatedCost` tras crear la cabecera, dentro de la
misma transacción, en todos los caminos de alta.

**Devolución al frontend:** `create` y `GET :id` devuelven `estimatedCosts[]`; en una recepción
guardada la sección se muestra en **solo lectura** (tabla tipo · descripción · importe en moneda del
documento · método de reparto + total).

### 10.5 Devengo atómico al confirmar: PDE estimado

**Dónde.** `PurchaseReceiptsService.confirmWithinTx` — después de marcar la recepción `CLOSED` y de
crear su asiento de recepción (`createPurchaseReceiptJournalEntry`), y dentro de la **misma `tx`**,
llama a `applyReceiptEstimatedCosts` → `LandedCostsService.createAndApplyEstimateFromReceipt(tx,
{ receiptId, tenantId, userId })` (`purchase-receipts.service.ts:2471-2490, 2990-3009`). Los caminos
que nacen `CLOSED` llaman al mismo helper dentro de su transacción (`:5155, :6019, :6774`). Sin filas
estimadas el método devuelve `null` (flujo actual intacto).

**Qué hace `createAndApplyEstimateFromReceipt`** (`landed-costs.service.ts:1107-1378`):

1. Lee `purchaseReceiptEstimatedCost` por `(tenantId, purchaseReceiptId)` orden `lineNum, id`; si no
   hay filas → `null`.
2. **Revalida** dentro de la tx (defensa; el maestro pudo cambiar): tipo existente/ACTIVE/con
   `accrualAccountId`; cuenta de provisión existente en el tenant, activa, no bloqueada, de detalle,
   LIABILITY; distinta de la cuenta de gasto y del clearing. **400 accionable** si no.
3. Lee la recepción con sus líneas: no anulada, con líneas y con almacén (cabecera o primera línea);
   deriva moneda/TC/fecha/`postingDate`/proyecto/`projectCode` y **`branchId` con el motor único**
   (`resolveDocumentBranchId(receipt.branchId, null)`; una recepción sin sucursal no puede devengar).
4. **Un solo estimado vigente por recepción:** si ya existe un PDE estimado no `CANCELLED` → **400**
   (no se duplica el devengo).
5. Crea el **`LandedCost`** estimado: `code` con `documentSeries.nextDocumentCode(tx, tenantId,
   DocumentType.LANDED_COST, date, userId, null, branchId)`, `objectType: LANDED_COST`,
   `status: DRAFT`, **`isEstimate: true`**, `date: receipt.date`,
   `postingDate: receipt.postingDate ?? receipt.date`, `projectId/projectCode` de la recepción,
   `purchaseReceiptId: receipt.id`, `purchaseInvoiceId: null`, `supplierId`,
   `warehouseId` (cabecera o primera línea), `branchId`, `currency`, `exchangeRate`,
   `documentSeriesId`, `createdById: userId`.
6. **Gastos**: una línea por fila estimada con `expenseTypeId`, **`accountId =
   type.accrualAccountId`** (la cuenta de provisión), `description`, `amount` (moneda del documento),
   `amountBase` congelado de la fila, `currency`, `allocationMethod`, `projectCode`; se persisten con
   `persistExpenses` (mismo camino que el alta de PDE).
7. **Ítems**: copia las líneas de mercadería de la recepción con `buildCostLines` (misma forma que el
   alta de PDE desde recepción: `purchaseReceiptItemId`, `lineNum`, `itemId`, `itemCode`,
   `itemName`, `warehouseId` — con caída al de cabecera—, `quantity`, `baseValue`, `trackingAssignments`,
   `batchId`, `serialNumberId`) y los persiste con `persistItems`; `refreshTotals`.
8. `linkDocuments` recepción→PDE y `recordDocumentAudit` (`CREATE`).
9. **Aplica** con `applyWithinTx(tx, created.id, userId, tenantId)` en la **misma transacción**: el
   estimado pasa a **`APPLIED`**; se actualiza la valoración con el estimado (`Stock.avgCost`,
   kardex `LANDED_COST`, `PurchaseReceiptItem.cost/totalCost` y `PurchaseReceipt.totalCost`) y se
   emite el asiento **Dr Inventario + Dr COGS / Cr Provisión** (reparto Inventario/COGS y
   lote/serie por el mismo motor del PDE). Devuelve `{ id, code }`.

**Asiento del estimado.** Como cualquier PDE, el builder usa `expense.accountId` persistido (aquí
`accrualAccountId`) como contrapartida: **Dr Inventario (lo que queda en stock) + Dr COGS (lo ya
vendido) / Cr Provisión (`accrualAccountId`)**; proyecto en todas las líneas y dimensiones en las
cuentas de resultado. La provisión es LIABILITY (se acredita). Ejemplos numéricos en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.i.

**Estados:** el estimado nace `DRAFT` y queda `APPLIED` en la misma transacción — nunca queda un
borrador suelto. `status` sigue siendo el enum existente (sin cambios): el estimado **vigente** es
`isEstimate=true` + `status=APPLIED`; si se anula o lo reemplaza el final queda `isEstimate=true` +
`status=CANCELLED`. La UI lo rotula **«Estimado»** (o «Estimado anulado» si `CANCELLED`) aunque
`status=APPLIED`.

### 10.6 PDE final: regularización, `estimateId` y anulación

**Aplicar el PDE final** (`apply`/`applyWithinTx`, `landed-costs.service.ts:2389-2464`): `apply()`
sigue envolviendo `applyWithinTx` en su propia transacción. `applyWithinTx` usa **solo** el `tx`
recibido, toma el lock `lockDocument(tx, 'lc', id)` y, para un PDE **real** de recepción
(`!doc.isEstimate && purchaseReceiptId != null`), **antes de leer la recepción y su costo de
entrada**:

1. busca el estimado vigente `{tenantId, purchaseReceiptId, isEstimate: true, status: APPLIED}`,
   orden `id desc`;
2. si existe y es otro documento, llama a **`cancelWithinTx(tx, estimate.id, userId, tenantId,
   'Reemplazado por el PDE final ' + doc.code, settlementDay)`** — con `settlementDay =
   formatTenantDateOnly(doc.postingDate ?? doc.date, settings.timeZone)` — en la **misma transacción**;
   la anulación revierte el devengo (Dr Provisión / Cr Inventario-COGS), restaura la valoración y
   deja el estimado `CANCELLED` con ese motivo;
3. escribe **`estimateId = estimate.id`** en el PDE final;
4. sigue el apply normal: lee la recepción, recalcula el costo de entrada (ya restaurado al de
   mercadería), reparte y emite el asiento real **Dr Inventario + Dr COGS / Cr clearing (o cuenta
   de gasto según la FCP trazada)**; actualiza stock, kardex y `totalCost` al costo real;
5. **Si algo falla, rollback total:** el estimado sigue `APPLIED` y el final no queda aplicado.
   `estimateId` se escribe recién en el **apply** del final; el borrador nace con `estimateId=null`.

**Neto contable del reemplazo:** el estimado se revierte (provisión 0) y el real se aplica por la
cuenta que corresponda (clearing o gasto): las cuentas de provisión y clearing quedan en **0** y
**Inventario/COGS quedan al costo real** (sea mayor o menor que el estimado; no hay cuenta de
variación). Ejemplo: estimado 300 (Inv 300 / Provisión 300), FCP real 420 con clearing, final →
provisión 0, clearing 0, inventario 420. Si el real es menor (300 → 180), inventario 180 y provisión
0.

**Anular el estimado manualmente:** `POST /landed-costs/:id/cancel` (con motivo obligatorio;
`cancel()` valida motivo y envuelve `cancelWithinTx`; `:3319-3355`). Sobre un estimado `APPLIED`:
revierte el asiento (original CANCELLED + espejo REVERSAL), devuelve la valoración/costo al de
mercadería, y el estimado queda `CANCELLED` con el motivo indicado; el PDE final posterior ya no
encuentra estimado vigente y aplica normal (sin `estimateId`). **Guardas:** anular la recepción
mientras el estimado está `APPLIED` sigue bloqueado por `findAppliedLandedCostForReceipt` (400: «No
se puede cancelar la recepción porque tiene el Precio de Entrega PDE-… aplicado. Anule primero el
Precio de Entrega.»); el usuario primero anula el estimado. No se cambiaron esas guardas.

**Efecto en F4:** `purchase-import-report.service.ts:388-395` agrega `isEstimate: false` al
`baseWhere` común (aplicados e ignorados): un estimado vigente no se cuenta como costeo aplicado y
un estimado reemplazado no se informa como anulación real; la primera nota del informe lo explica.

### 10.7 Reporte de provisiones y pantalla

**Endpoint:** `GET /reports/landed-cost-provisions` (controller `reports`; JWT + `reports:view`,
`reports.controller.ts:430-446`). **Solo lectura**; no crea asientos.

- **Filtros** (`LandedCostProvisionsReportFiltersDto`): `from?`/`to?` (días del tenant `AAAA-MM-DD`,
  `@IsTenantDay`; vacío = sin filtro; filtran por **`LandedCost.postingDate`** anclado con
  `tenantDateRange`), `branchId?` (`LandedCost.branchId`), `expenseTypeId?` (restringe el universo a
  estimados con alguna línea de ese tipo **y limita las líneas publicadas** a ese tipo),
  `projectId?` (`LandedCost.projectId`). Todos acotan el universo completo (`provisions`, `byType`,
  `summary`). Enteros ≥ 1 → 400 del DTO; fechas inválidas → 400 (`@IsTenantDay` /
  `BadRequestException` si el día no existe).
- **Universo:** `LandedCost { tenantId, isEstimate: true, status: APPLIED }` + filtros. Los
  estimados anulados (manual o reemplazados) y los PDE reales no cuentan. **Lectura completa sin
  `take`** (declarada `collection-caps-ok`): el resumen y `byType` son el total real del filtro; un
  recorte escondería provisiones y publicaría un saldo falso (límite: no pagina).
- **Respuesta** (`LandedCostProvisionsReportResponse`): `filters {from, to, branchId,
  expenseTypeId, projectId}` (claves presentes; `null` si no se filtró) · `generatedAt` (ISO) ·
  `summary { estimates, receipts, pendingAmountBase }` · `byType[]` · `provisions[]` · `notes[]`.
  - `summary.estimates` = cantidad de PDE estimados vigentes; `receipts` = recepciones distintas con
    al menos un estimado vigente; **`pendingAmountBase` = Σ `amountBase` de las líneas publicadas**
    (moneda base; invariante declarada en `derived-invariants`, diana **86**).
  - `byType[]`: `expenseTypeId`, `expenseTypeCode`, `expenseTypeName`, `accrualAccountId`,
    `accrualAccountCode`, `accrualAccountName`, `estimates` (PDE distintos del tipo), `amountBase`;
    orden por `expenseTypeCode` asc y `expenseTypeId`.
  - `provisions[]`: `landedCostId`, `code`, `date` (día del tenant de `LandedCost.date`),
    `postingDate` (ISO), `receiptId`, `receiptCode`, `receiptDate`, `projectId`, `projectCode`,
    `branchId`, `supplierId`, `supplierName`, `currency`, `exchangeRate`, `totalBase`, `lines[]`.
  - `lines[]`: `expenseTypeId`, `expenseTypeCode`, `expenseTypeName`, `description`, `amount` (moneda
    del documento), `amountBase`, `allocationMethod`, `accrualAccountId`, `accrualAccountCode`,
    `accrualAccountName`. **La cuenta publicada es la real que acreditó el asiento**
    (`expense.accountId`), no la configuración actual del tipo (si el maestro cambió después, la
    historia manda; fallback a `expenseType.accrualAccount`).
  - Orden `postingDate desc, code desc, id desc`; líneas `lineNum asc, id asc`; importes en base
    redondeados a 2 decimales en la frontera (aritmética en Decimal); `exchangeRate` a 6.
  - `notes[]`: 4 notas fijas (universo `isEstimate=true && APPLIED`; filtros y `postingDate`;
    moneda base/redondeo; definición de `pendingAmountBase`/`estimates`/`receipts`/`byType`) + la
    nota de vacío **«No hay provisiones de costos estimados pendientes en el filtro.»** cuando no
    hay provisiones. Sin provisiones: **200** con `provisions: []`, `byType: []`, `summary` en 0 (no
    404).
- **Pantalla:** dentro de `/reports/landed-cost-clearing` (sin ruta nueva), debajo del informe de
  clearing y con los **mismos filtros `from`/`to`/`branchId`**: sección
  `clearing-report-provisions` («Provisiones de costos estimados»), con carga/error/reintento
  **independientes** del clearing (`clearing-report-provisions-loading`, `-error`, `-retry`),
  tarjetas `-count` («PDE estimados vigentes») y `-total` («Total pendiente (Bs)» =
  `summary.pendingAmountBase`), tabla `-table` con filas **`-provision-row-<landedCostId>`** (PDE
  estimado, Recepción, Fecha, Proyecto, Tipo(s) de gasto, Importe base (Bs), Cuenta de provisión),
  vacío `-empty` («Sin provisiones de costos estimados») y notas `-notes`. La pantalla **no** expone
  `expenseTypeId`/`projectId` (por API); sin CSV propio de provisiones.

### 10.8 UI de captura, PDE y tipos (frontend)

- **Recepción** (`purchase-receipts-form`): sección **«Costos estimados de importación»**
  (`receipt-estimated-costs`) visible al crear (y en lectura si la recepción guardada trae
  `estimatedCosts`), con la ayuda `receipt-estimated-hint` («Al confirmar la recepción se devenga
  Dr Inventario / Cr Provisión. El PDE final con los costos reales reemplaza este estimado.»).
  Filas editables al crear con: tipo (`receipt-estimated-type-<i>`, solo tipos ACTIVE con
  `accrualAccountId`; al elegirlo se precarga su `defaultAllocationMethod`), descripción
  (`receipt-estimated-description-<i>`, ≤ 500), importe (`receipt-estimated-amount-<i>`, > 0, en la
  moneda del documento), método de reparto (`receipt-estimated-method-<i>`), quitar
  (`receipt-estimated-remove-<i>`), agregar (`receipt-estimated-add`), fila
  `receipt-estimated-row-<i>` y total `receipt-estimated-total`. Sin tipos con provisión:
  `receipt-estimated-empty` («No hay tipos de gasto con cuenta de provisión de costos estimados
  configurada.») + enlace `receipt-estimated-config-link` → `/landed-cost-types`. Recepción
  guardada: `receipt-estimated-readonly` (solo lectura). Los 5 caminos de creación envían la MISMA
  forma (`buildEstimatedCostsPayload`: `{ expenseTypeId, description?, amount, allocationMethod? }`);
  el PATCH no la envía. Validaciones de fila en cliente: tipo obligatorio, importe > 0, descripción
  ≤ 500.
- **Tipos de gasto** (`landed-cost-types`): campo/ayuda/columna descritos en §10.3.
- **PDE** (`landed-costs` lista y form): chip **«Estimado»** (o «Estimado anulado») aunque
  `status=APPLIED`; en el form, banner `landed-cost-status-banner` «**Estimado devengado:** Dr
  Inventario / Cr Provisión. Se regulariza al aplicar el PDE final con los costos reales. Para
  cambiarlo hay que *anularlo* (revierte el devengo y devuelve el costo).»; acciones **Anular**
  (mismo `confirm.askWithReason`, motivo obligatorio; mensaje «Se reversará el asiento del estimado
  (Dr Inventario / Cr Provisión) y se devolverá el costo aplicado al inventario. Indique el
  motivo.», toast «Precio de Entrega estimado <code> anulado y devengo revertido»); en el PDE final
  con `estimateId`, aviso `landed-cost-replaces-estimate` «**Reemplaza al PDE estimado #<id>.** El
  estimado quedó anulado y el costo se regularizó con los costos reales.». El estimado APPLIED no es
  editable (mismo bloqueo que un aplicado).
- **Informe de clearing** (`landed-cost-clearing-report`): sección de provisiones descrita en §10.7.

### 10.9 Evidencia, pruebas, gates y cierre (T1216)

> **Medido en árbol (2026-12-21; logs en `%TEMP%\purchase-audit-fase2\`):**
>
> - **Backend — recepción (`be-receipt-estimate`):** unit focal `src/purchase-receipts/`
>   (`purchase-receipt-estimated-costs.helper.spec.ts`, `purchase-receipts.controller.spec.ts`,
>   `purchase-receipts.service.spec.ts`) **3 suites / 25 tests PASS** (21,579 s;
>   `be-t1216-receipt-unit.log`); **E2E** `test/purchase-receipt-estimated-costs.e2e-spec.ts`
>   **8/8 PASS** (suite 92,111 s; jest 94,822 s; `be-t1216-receipt-e2e-2.log`: 2 líneas estimadas →
>   GET/PDE estimado APPLIED/asiento Dr Inventario `1.1.3.01.001` · Cr Provisión `2.1.4.01.001`/
>   stock y `totalCost`; tipo sin provisión → 400 atómico sin recepción/stock/asiento/PDE/línea;
>   **desde orden (from-order) y consolidada (from-multi-order): persistencia y devengo del
>   estimado en ambos caminos**; sin `estimatedCosts` → flujo intacto; tipo inactivo y tipo ajeno →
>   400 atómicos; DTO `amount ≤ 0` → 400 sin efectos; saldos POSTED de provisión y cuenta de gasto).
>   La 1.ª corrida **7/7** (suite 230,689 s; jest 233,225 s; `be-t1216-receipt-e2e.log`) quedó
>   superada por la ampliación con from-order/from-multi-order; `build` 0, `typecheck:all` 0,
>   `lint:ci` 0/0; auditorías verdes (`money`, `non-null` 1093, `explicit-any` 1, `collection-caps` 0,
>   `census:inmemory` 107→109/0 movibles, `census:bulk` 282/0, `branch-required`, `derived-invariants`
>   diana 86, `spec-clock`, `single-engine`, `fixtures`, `suppressions`, `date-class` 0 hallazgos,
>   `day-helpers`, `tenant-isolation`).
> - **Backend — core (`be-estimate-core`):** unit focal `landed-cost-types.service.spec.ts`
>   **32/32**, `landed-cost-provisions-report.service.spec.ts` **5/5**, `landed-costs.service.spec.ts`
>   **54/54**, `purchase-import-report.service.spec.ts` **28/28** y clearing **9/9**; **E2E**
>   `test/landed-cost-estimates.e2e-spec.ts` **7/7 PASS** (suite 124,062 s; jest 125,351 s;
>   `be-t1216-core-e2e-2.log`: maestro `accrualAccountId`/`accrualAccount` y 400 de choque/LIABILITY;
>   recepción con estimado → PDE estimado APPLIED, asiento Dr Inv/Cr Provisión, stock y `totalCost`,
>   provisiones lo publica y F4 lo excluye; FCP real con clearing + PDE final → estimado CANCELLED
>   con motivo y `estimateId`, provisión 0, clearing 0, Inv/COGS reales, F4 solo el final; real menor
>   300 → 180 → inventario 118/u, provisión y clearing 0; con estimado APPLIED anular la recepción
>   sigue bloqueado y anular el estimado revierte devengo/valoración; recepción sin `estimatedCosts`
>   → flujo intacto; tipo sin provisión → 400 atómico). La 1.ª corrida (`be-t1216-core-e2e-1.log`)
>   fue 4/7 con 3 fallos del **test/fixture** (regex del mensaje, `expenseTypeId` ausente en el
>   payload del PDE del test, `unitCost` nulo hasta que un PDE lo escribe), corregidos; no eran
>   defectos de producto. **Regresión focal:** `test/landed-costs.e2e-spec.ts` +
>   `test/purchase-import-report.e2e-spec.ts` **2 suites / 15 tests PASS** (184,593 s;
>   `be-t1216-core-regression-1.log`). `derived-invariants` VERDE con **`pendingAmountBase`**
>   declarado (diana **86**, `sinDeclarar=0`; `totalAllocated`/`totalExpenses` re-ancladas a
>   `landed-costs.service.ts:2341/2343`); `branch-required` y `collection-caps` verdes.
> - **Frontend (`fe-estimate-config-receipt` + `fe-estimate-pde-report`):** Karma focal:
>   `landed-cost-types` **33/33** (`fe-t1216-receipt-karma-types.log`), `purchase-receipts-form-estimated-costs.spec.ts`
>   **15/15** (`fe-t1216-receipt-karma-estimated.log`), receipt form + estimated **64/64**
>   (`fe-t1216-receipt-karma-receipts.log`), receipt list + `landed-costs.service` **17/17**
>   (`fe-t1216-receipt-karma-related.log`), `landed-costs/**` **99/99**
>   (`fe-t1216-pde-karma-landed-costs.log`), `reports/**` **120/120**
>   (`fe-t1216-pde-karma-reports.log`); `tsc` app/spec 0, `eslint` 0/0, prettier OK, `audit:ci`
>   verde; **`ng build` AOT OK** tras corregir el `TS2739` de `[formControl]="row.get(...)"` con
>   `estimatedControl(i, campo)` (139,260 s; `root-fe-build-t1216.log`); **bundle ARRANQUE 158,6 kB**
>   (techo 163) · **TOTAL 2350,5 kB** (techo **2360**, subido por root de 2345 a 2360 con razón
>   escrita en `scripts/audit-bundle-budget.mjs`: +5,6 kB vs 2344,9 de T1215, sin dependencia nueva,
>   arranque sin cambio; `root-fe-bundle-t1216.log`, `audit:bundle:check` VERDE, 453 ficheros JS).
> - **Migración:** `20261221180000_t1216_estimated_landed_costs` aplicada a **`erp_db`** y a
>   **`erp_test`** vía `prepare-test-db` (**139** migraciones). UAT `erp_uat2` y on-prem: pendientes
>   root.
> - **Cierre root (verificado):** pre-push BE **433 suites / 6.085 tests PASS** (145,94 s; `root-be-push-t1216.log`; 21 auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.725 SUCCESS** (3m06 s; `root-fe-push-t1216.log`) + bundle **158,6 / 2.350,5 kB** (techos **163 / 2360**; `audit:bundle:check` verde; 453 ficheros JS) + `audit:ci` y `smoke:routes` verdes; UAT `erp_uat2` con migración **139** aplicada y smoke de lectura: `GET /landed-cost-types` total=0 (sin tipos), `GET /reports/landed-cost-provisions` 200 vacío (estimates=0, receipts=0, pendingAmountBase=0; 5 notas), `from` inválida → 400, sin token → 401, clearing vacío (3 notas), catálogo 20/96; API :3000 pid 25116 y FE :4200 pid 24316 sanos; sin mutar datos; on-prem demo **b.40** (:4300, 472 s; `SaleInvoice=1`; migración **139/139**; 3 tipos con `accrualAccountId=null`; provisiones 200 vacío 5 notas; clearing vacío; catálogo 20/96; cobertura 91/5/0; F4 `notes=6`/`projects=0`; health 200) y TLS **b.41** (:8443, 569 s; `SaleInvoice=2`; migración 139/139; health 200 y cabeceras TLS; sin smoke autenticado: credenciales default no válidas), `ci:local` **13 pasos en verde** (ver `root-push-t1216.log`); BE `3da0da2a` (impl. `1627c23f`; origin = deploy), FE `a4f5fb30` (impl. `6fe282a9`; origin). **Hashes:** BE **`3da0da2a`** (impl. `1627c23f`; CHANGELOG #125), FE **`a4f5fb30`** (impl. `6fe282a9`; CHANGELOG #139), raíz **`c49b0fb`**.

### 10.10 Límites declarados vigentes (actualizados en T1217)

> **Qué cambió aquí.** Se retiraron los límites que **T1217** resolvió (antes 1, 2 y parte de 3, 7 y
> 8 de T1216: variación P&L, plantillas, PO, FCP directa estimada, filtros UI/CSV/historial del
> reporte, columna de variación en F4). Lo que sigue es lo **vigente tras T1216+T1217**; el detalle
> de cada pieza nueva está en **§10.11**.

1. **Política mixta no permitida.** Un estimado exige que **todos** sus tipos tengan
   `varianceAccountId` (modo variación) o que **ninguno** lo tenga (modo estándar T1216). Si unos sí
   y otros no → **400** con el literal «Los tipos de un costo estimado deben usar la misma política
   de variación: todos con cuenta de variación P&L o todos sin ella. Tipos con variación: <codes>;
   sin variación: <codes>.» No hay variación «por línea» ni mezcla de modos en un mismo estimado.
2. **Sin IVA estimado ni impuestos.** El estimado es el **neto** del gasto; IVA, IT, ICE y
   retenciones siguen con la factura real. No hay estimación de diferencia de cambio.
3. **G2 automática: no.** Sigue manual (lectura F4 × G2 es T1211). En **modo variación** el
   inventario/COGS queda al estimado y la diferencia va a resultado: **no** se revaloriza inventario,
   no se crea `StockRevaluation` ni se toca `Stock.avgCost`/kardex/recepción/FCP por la
   regularización; si se quiere ajustar inventario, se hace con una **G2 manual**.
4. **Un solo estimado vigente por origen** (recepción **o** FCP directa; el siguiente devengo/apply
   se rechaza con 400). El estimado automático nace y se aplica en la misma tx; el estimado manual
   (`apply-estimate`) exige un **DRAFT** con gastos e ítems y queda `APPLIED` en la misma tx (no
   queda DRAFT estimado suelto).
5. **Captura y edición de estimados.** En la recepción: solo al crear (`estimatedCosts` en los 5
   endpoints); una recepción guardada es **solo lectura** y el PATCH no los envía; **un solo juego
   de estimados por recepción**. En el PO: se capturan al crear/editar un pedido **OPEN** y el PATCH
   con `estimatedCosts` **reemplaza** el juego completo (`undefined` conserva; `[]` limpia); en
   pedidos cerrados/anulados se muestran solo lectura. El backend **no calcula plantillas** ni crea
   líneas por sí solo: la UI las sugiere y el usuario puede editarlas/borrarlas antes de guardar.
6. **PO solo copia a recepción desde pedidos.** La copia automática PO→recepción aplica en
   `createFromOrder` y `createFromMultiOrder` **solo si la recepción no envía la clave
   `estimatedCosts`** (un array explícito —incluido `[]`— manda y no copia). **No** hay copia en
   `from-multi-quotation` ni `from-multi-reserve-invoice`; el PO **no** contabiliza ni valoriza
   stock; no hay reserva de stock por el estimado; el pedido no genera PDE ni asiento.
7. **CSV del maestro:** no transporta cuentas (`accrualAccountId`, `varianceAccountId`) ni la
   plantilla (`estimateDefaultMode`/`estimateDefaultValue`); conserva lo existente y los códigos
   nuevos nacen `null`/`NONE`; no revalida la ambigüedad de ruteo (C6).
8. **Reporte de provisiones:** lectura **completa sin paginación** (el filtro es la cota; un `take`
   falsearía `pendingAmountBase`/`settledVarianceBase`); **moneda base** (no separa por moneda ni
   convierte); la cuenta publicada es la real que acreditó el asiento; en `settled[]` el filtro
   `expenseTypeId` incluye finales cuyo estimado **o** final tenga una línea del tipo (no filtra las
   líneas del final); no hay detalle por línea del final en el reporte; no hay enlace al asiento
   desde la tabla.
9. **F4:** los estimados (`isEstimate=true`, vigentes **y `SETTLED`**) quedan fuera del costeo
   aplicado y de los ignorados; **no hay vista «estimado vs real» en F4** (sí en el reporte de
   provisiones); la variación es informativa para `expenseTotalBase`/`capitalizedTotal`/`cogsTotal`
   (la identidad y el CSV la incluyen) y no genera G2.
10. **`apply-estimate` (estimado manual):** solo sobre un `DRAFT` no estimado; origen **recepción xor
    FCP directa**; con gastos y ítems; cada gasto con `expenseTypeId` de un tipo **ACTIVE del tenant
    con `accrualAccountId`**; **prohibidos los gastos trazados a factura real** (`purchaseInvoiceId`/
    `purchaseInvoiceItemId` no nulos → 400); no se admite si el origen ya tiene un estimado APPLIED.
    En **modo variación**, el PDE final solo puede regularizar **tipos ya estimados** (los estimados
    ausentes se tratan como real 0; un tipo nuevo o una línea sin tipo → 400). El flujo normal de
    `apply` no cambia: sigue usando la cuenta capturada/determinada.
11. **Anulaciones:** anular un estimado **`SETTLED`** → **400** «El Precio de Entrega estimado <CODE>
    ya fue regularizado por el PDE final <FINAL>; anule primero el PDE final.»; anular el **PDE final
    en modo variación** revierte solo su asiento y devuelve el estimado a `APPLIED` (sin tocar
    stock/recepción/factura ni D8); un estimado `APPLIED` se anula como siempre; anular la
    recepción/FCP con estimado `APPLIED` o final `APPLIED` sigue bloqueado por las guardas
    existentes. Un estimado `CANCELLED` sigue fuera del reporte.
12. **Período contable del PDE final:** si la fecha contable (`postingDate`) del final cae en un
    período cerrado, el apply final falla (409) y **todo hace rollback**: el estimado sigue en su
    estado previo (`APPLIED` o `SETTLED` según el caso) y no se escribe `estimateId`; reabra/ajuste
    la fecha contable del final y reintente.
13. **Siguen como límites declarados** C6, C8, la ND de compra, la devolución logística, la
    separación estándar/moving-average y la separación de circuitos actuales; no se tocaron las
    guardas de anulación de recepción/FCP/NC con PDE aplicado. **No hay Playwright nuevo de T1217**
    (UI cubierta por Karma sobre el template real + build AOT; flujos completos por E2E backend).
14. **UAT/on-prem/pre-push/`ci:local`:** cierre verificado por root; ver
    `AUDIT.md` **T1217**.

---

### 10.11 T1217 — cierre de la provisión estimada: variación P&L, plantillas, PO, FCP directa, reporte y F4 (2026-12-21)

> **Estado: IMPLEMENTADO — la provisión estimada queda COMPLETA en su alcance aprobado T1216+T1217**
> — backend (CHANGELOG **#126**) + frontend (CHANGELOG **#140**). **Una migración aditiva**
> (`20261221210000_t1217_estimate_completion`; `erp_db` y `erp_test` en **140**; UAT/on-prem
> pendientes root). **Sin cuentas, `EntryType`, mapeos ni permisos nuevos**: `varianceAccountId` y la
> plantilla son opt-in por `LandedCostType`. Detalle contable:
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.j**; captura:
> [`07-compras.md`](../user-manual/07-compras.md) **§9.7**; reporte:
> [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) **§5.7**; ledger:
> [`AUDIT.md`](../../AUDIT.md) **T1217**. Backend `ab6ab8d8`; frontend `027954c6`;
> raíz `PENDIENTE_HASH_ROOT`; cierre verificado por root (ver `AUDIT.md` **T1217**).

#### 10.11.1 Decisión, alcance y estado

**Problema que cierra.** T1216 dejó la provisión estimada en su primera versión con una sola
política (la diferencia real−estimado va a Inventario/COGS) y con la captura solo en la recepción.
T1217 completa el alcance aprobado: la diferencia puede ir a **resultado** (modo variación), los
tipos pueden tener **plantilla**, el **Pedido de Compra** planifica los costos estimados, la **FCP
directa** puede originar un PDE estimado manual, el **reporte** compara estimado vs real y **F4**
publica la variación.

| Pieza | Estado tras T1217 |
|---|---|
| **Variación P&L** (`varianceAccountId`) | **RESUELTO** — cuenta opcional EXPENSE/COST por tipo, distinta de gasto/clearing/provisión; política homogénea (todos o ninguno; mixta → 400); `LandedCostExpense.varianceAccountId` snapshot; `LandedCost.varianceMode`/`varianceTotal`; asiento único de regularización; estimado `SETTLED`; reversión al anular el final; 400 al anular un estimado `SETTLED` |
| **Plantillas por tipo** | **RESUELTO** — `estimateDefaultMode` (`NONE`/`FIXED`/`PERCENT_VALUE`) + `estimateDefaultValue`; validaciones; solo **precarga** (la UI ofrece «Agregar costos sugeridos»; el backend no calcula plantillas) |
| **Pedido de Compra** | **RESUELTO** — `PurchaseOrderEstimatedCost` + `estimatedCosts` en alta/edición/lectura; no contabiliza ni valoriza stock; copia como borrador editable a la recepción que nace del pedido |
| **`apply-estimate` (PDE estimado manual)** | **RESUELTO** — `POST /landed-costs/:id/apply-estimate` sobre un DRAFT de recepción **o FCP directa**; fuerza cuenta de provisión, snapshot de variación y `isEstimate=true`; auto-settle generalizado por recepción **o** FCP directa |
| **Reporte de provisiones** | **AMPLIADO** — filtros UI `expenseTypeId`/`projectId`; origen FCP directa; `varianceMode`; `settled[]` (historial estimado vs real, estándar y variación); resumen `settledEstimates`/`settledVarianceBase`; CSV propio |
| **F4 «Importación por proyecto»** | **AMPLIADO** — `varianceTotal` por PDE/proyecto/resumen; columna/tarjeta/CSV; identidad `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`; los estimados (`isEstimate=true`, incluidos `SETTLED`) siguen fuera |
| **Modo estándar y flujos sin estimado** | **SIN CAMBIOS** — sin `varianceAccountId` en ninguno de los tipos: T1216 intacto; sin `estimatedCosts`/`apply-estimate`: flujo actual intacto |

#### 10.11.2 Schema y migración

`prisma/schema.prisma` (root) + migración **`20261221210000_t1217_estimate_completion`** (aditiva e
idempotente: `IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, guardas de `pg_constraint`; **sin datos
iniciales/default/seed/backfill**):

| Objeto | Cambio |
|---|---|
| `LandedCostStatus` | suma **`SETTLED`** (PDE estimado regularizado en modo variación) |
| `LandedCostType.varianceAccountId Int?` | cuenta de variación P&L opcional; relación `varianceAccount` (`ON DELETE SET NULL`, `ON UPDATE CASCADE`); índice `(tenantId, varianceAccountId)`; `null` = sin variación (modo estándar si ningún tipo la trae) |
| `LandedCostType.estimateDefaultMode` / `estimateDefaultValue` | `String @default("NONE") @db.VarChar(20)` y `Decimal? @db.Decimal(14,4)`; plantilla de precarga |
| `LandedCost.varianceMode Boolean @default(false)` | el PDE final se regularizó en modo variación |
| `LandedCost.varianceTotal Decimal(14,2)` default 0 | `actualBase − estimateBase` del final (puede ser negativo o 0); 0 en los demás PDE; identidad de F4 |
| `LandedCost.settledAt DateTime?` / `settledById Int?` / `settledByLandedCostId Int?` | en el estimado `SETTLED`: cuándo, quién y qué PDE final lo regularizó (para revertir la regularización al anular el final) |
| Índice `LandedCost (tenantId, estimateId)` | acelera el historial del reporte y la búsqueda del final |
| `LandedCostExpense.varianceAccountId Int?` | snapshot de la cuenta de variación del tipo al crear/aplicar el estimado (`null` si no aplica); el final lee el snapshot, no la configuración actual |
| `PurchaseOrderEstimatedCost` | `id`, `tenantId`, `purchaseOrderId` (FK Cascade), `lineNum` default 0, `expenseTypeId` (FK Restrict a `LandedCostType`), `description?`, `amount Decimal(14,2)`, `amountBase Decimal(14,2)`, `currency VarChar(3)`, `exchangeRate Decimal(18,6)` default 1, `allocationMethod AllocationMethod` default `ROW_TOTAL`, `createdAt`; índices `(tenantId, purchaseOrderId)`, `(tenantId, expenseTypeId)`; inversas `PurchaseOrder.estimatedCosts` y `LandedCostType.purchaseOrderEstimatedCosts` |
| `Account` | inversa `landedCostTypeVarianceAccounts` |

**Aplicación:** `erp_db` (migración aplicada; **140**) y `erp_test` vía `prepare-test-db` (**140**);
**UAT `erp_uat2` y on-prem: pendientes root** (b.42/b.43; ver `AUDIT.md` T1217). `src/generated` lo
regenera `prisma generate` (**236 → 237** ficheros; `PurchaseOrderEstimatedCost` + `SETTLED`).

#### 10.11.3 Variación P&L (`varianceAccountId`) y modo homogéneo

**Configuración del tipo** (`LandedCostType`, `/landed-cost-types`):

- `POST/PATCH` aceptan `varianceAccountId?: number | null`: `number` = cuenta; `null` explícito =
  quita la variación; **ausente en PATCH = no cambia**. `GET`/`POST`/`PATCH` responden con
  `varianceAccountId` y `varianceAccount { id, code, name }` (mismo patrón que provisión/clearing).
- **Validación (400 accionable, `_assertVarianceAccount`):** existe en el tenant, **activa**, **no
  bloqueada**, **de detalle**, naturaleza **`EXPENSE` o `COST`** (`isLandedCostExpenseAccountType`),
  y **distinta** de `accountId` (gasto), `clearingAccountId` (tránsito) y `accrualAccountId`
  (provisión). Si cambia `accountId`/`clearingAccountId`/`accrualAccountId`, se revalidan las
  relaciones cruzadas.
- **Mensajes:** «La cuenta de variación P&L no puede ser la misma que la cuenta de gasto del tipo:
  …»; «…la misma que la cuenta de tránsito/clearing del tipo: …»; «…la misma que la cuenta de
  provisión de costos estimados del tipo: …»; «La cuenta de variación P&L <código> — <nombre> es de
  tipo <TIPO>: la cuenta de variación P&L debe ser de resultado de gasto o costo (EXPENSE o COST).
  Elija una cuenta de resultado o deje la cuenta de variación vacía.»; los de cuenta no
  usable/bloqueada/inactiva/agrupadora con el contexto «de variación P&L». En el **PATCH**, si el
  tipo ya tenía variación y se toca gasto/clearing/provisión, se revalida contra la variación.
- **UI:** campo **«Cuenta de variación P&L (opcional)»** (`data-testid="landed-cost-type-variance-account"`,
  selector solo cuentas EXPENSE/COST activas, placeholder «Sin cuenta de variación (modo estándar)»),
  ayuda `landed-cost-type-variance-hint`, validaciones cruzadas (`sameAsExpenseAccount`,
  `sameAsClearingAccount`, `sameAsAccrualAccount` y las recíprocas), y columna **«Cuenta de variación
  P&L»** en el listado. El CSV del maestro **no** transporta `varianceAccountId`.

**Política homogénea** (`resolveEstimateVariancePolicy`, `src/landed-costs/landed-cost-variance.util.ts`).
Al crear un estimado (automático desde la recepción o manual con `apply-estimate`), se miran los
tipos usados: **todos con `varianceAccountId` → `varianceMode=true`**; **ninguno → `varianceMode=false`**
(flujo T1216 sin cambios); **alguno sí y otro no → 400** exacto: «Los tipos de un costo estimado deben
usar la misma política de variación: todos con cuenta de variación P&L o todos sin ella. Tipos con
variación: <codes>; sin variación: <codes>.». Al crear/aplicar se guarda en cada línea
`LandedCostExpense.varianceAccountId = type.varianceAccountId ?? null` y el modo en
`LandedCost.varianceMode`. Las cuentas de provisión/variación se revalidan dentro de la tx
(LIABILITY / EXPENSE|COST, activa, de detalle, no bloqueada; y las relaciones cruzadas).

**Modo estándar (`varianceMode=false`) — T1216 sin cambios.** El PDE final anula el estimado
(`CANCELLED`, motivo `Reemplazado por el PDE final <CODE>`), revierte su asiento y valoración y
aplica el real contra Inventario/COGS; `varianceTotal=0`; `estimateId` queda en el final.

**Modo variación (`varianceMode=true`) — regularización del PDE final.** El estimado **NO se anula**:
pasa a **`SETTLED`**. El PDE final emite **un asiento único** (`LANDED_COST`, `doc.id`; fecha/
`postingDate`/TC/sucursal/proyecto del final) con
`buildLandedCostVarianceJournalEntryLines` (`src/common/accounting/landed-cost.journal-builder.ts`):

- **Dr Provisión**: Σ `estimateBase` del estimado agrupado por cuenta de provisión (una línea por
  cuenta; la cuenta es `expense.accountId` del estimado = `accrualAccountId`);
- **Dr Variación** si `delta = actualBase − estimateBase > 0` / **Cr Variación** si `delta < 0`, por
  cuenta de variación (`varianceAccountId` snapshot), una línea por cuenta y signo (no netea tipos
  distintos; importe `|delta|`);
- **Cr cuentas reales**: las líneas de gasto del PDE final (`expense.accountId`, `amountBase`) con
  sus descripciones/dimensiones/proyecto;
- cuadre: `ΣProvisión + Σdelta+ = Σactual + Σ|delta−|`; importes en base con representación en
  moneda del documento por mayor residuo; `_assertBalanced` del motor.

**Ejemplo numérico (sin IVA; mercadería 10 u @ 100 = 1.000, todo en stock).** Tipo «Flete
internacional» con provisión `2.1.4.01.001`, variación `6.3.9.01.001` y clearing `1.1.3.02.001`.
Estimado **150** (Devengo: Dr Inventario 150 / Cr Provisión 150; inventario 1.150, 10 u @ 115).
Llega FCP real **180** (Dr clearing 180 / Cr CxP 180). Al aplicar el PDE final en modo variación:

| Asiento único del PDE final (`varianceMode=true`) | Debe | Haber |
|---|---|---|
| Provisión de costos estimados `2.1.4.01.001` | 150,00 | — |
| **Variación P&L** `6.3.9.01.001` (delta = 180 − 150 = +30) | 30,00 | — |
| Clearing `1.1.3.02.001` (cuenta real del gasto del final) | — | 180,00 |

Neto: provisión **0**, clearing **0**, **inventario sigue en 1.150** (10 u @ 115: al estimado) y
**variación P&L 30** (gasto). Si el real fuera **120**: Dr Provisión 150 / **Cr Variación 30** / Cr
clearing 120; inventario sigue en 1.150 y la variación es **−30** (ingreso). Si real = estimado
(150): Dr Provisión 150 / Cr clearing 150; `varianceTotal=0` y sin línea de variación.

**Totales y traza del final.** `refreshTotals` deja `expenseTotalBase`/`expenseTotal` = actuales;
`capitalizedTotal` y `cogsTotal` = los del **estimado** (copia la foto valorizada de sus líneas con
`copyEstimateAllocationToFinalItems`, sin crear allocations ni tocar stock/kardex/recepción/FCP);
`varianceTotal = actualBaseTotal − estimateBaseTotal` (puede ser negativo o 0); `varianceMode=true`;
`estimateId=estimate.id`; `status=APPLIED`; `transactionId` del asiento; `appliedAt/appliedById`.
El estimado queda `SETTLED` con `settledAt`, `settledById`, `settledByLandedCostId=final.id`; **no** se
modifican su `transactionId`, totales, `capitalizedTotal`/`cogsTotal` ni su asiento; su `varianceTotal`
queda 0. **No** se toca `Stock`/`Stock.avgCost`/`StockMovement`/`PurchaseReceiptItem`/`PurchaseInvoiceItem`
ni se crean `LandedCostTrackingAllocation` para el final: el inventario/COGS queda al estimado.

**Validación del final en modo variación.** Cada línea del final debe tener `expenseTypeId` no nulo y
su tipo debe estar entre los tipos estimados; los tipos estimados que no vengan en el final se
tratan como real 0. Si falta tipo o hay uno nuevo → 400: «En modo variación, el PDE final solo puede
regularizar tipos ya estimados; faltan tipos o hay tipos nuevos: …» (detalle con líneas sin tipo,
tipos nuevos y tipos estimados). Si un gasto estimado no tiene `varianceAccountId` snapshot → 400 de
error de datos.

**Anular el PDE final en modo variación** (`cancelWithinTx`, `doc.varianceMode && !doc.isEstimate`):
revierte **solo** su asiento (`reverseJournalEntry`, `LANDED_COST`, `doc.id`, `postingDate` recibido,
descripción «Anulación de <code>: <motivo>»), **sin** tocar stock/recepción/factura ni D8; si el
estimado con `settledByLandedCostId=doc.id` está `SETTLED`, lo devuelve a **`APPLIED`** y limpia
`settledAt/settledById/settledByLandedCostId`; el final queda `CANCELLED` con el motivo. El estimado
vuelve a quedar vigente (reporte de provisiones) y a bloquear la anulación de la recepción.

**Anular un estimado `SETTLED`** (manual): **400** «El Precio de Entrega estimado <CODE> ya fue
regularizado por el PDE final <FINAL>; anule primero el PDE final.» (se busca el final por
`settledByLandedCostId` y, por si el enlace faltara, por `estimateId` APPLIED). Un estimado `APPLIED`
se anula como siempre. **Guardas:** anular la recepción/FCP con estimado `APPLIED` o final `APPLIED`
sigue bloqueado; si se anula el final, el estimado vuelve a `APPLIED` y vuelve a bloquear.

**Estados en UI:** `SETTLED` → chip **«Estimado regularizado»** (badge `info`); no ofrece **Anular**
(no es `APPLIED`); el estimado `CANCELLED` sigue **«Estimado anulado»**; el final `varianceMode`
muestra la variación con signo (banner `landed-cost-variance-banner`, total
`landed-cost-variance-total`, resumen `pde-variance-summary` y columna **«Variación P&L (Bs)»** en
la lista) y el aviso «Regularizado en modo variación: inventario al estimado y diferencia a cuentas
de variación P&L.»; el aviso `landed-cost-replaces-estimate` distingue «quedó regularizado (no
anulado)» de «quedó anulado».

#### 10.11.4 Plantillas de costo estimado por tipo

**Contrato** (`LandedCostType`): `estimateDefaultMode` ∈ `NONE` | `FIXED` | `PERCENT_VALUE`
(opcional; default `NONE`) y `estimateDefaultValue?: number | null`. `undefined` en PATCH conserva;
pasar a `NONE` limpia el valor (`null`). Validación (`normalizeEstimateTemplate`,
`src/landed-costs/landed-cost-estimate-template.util.ts`): `NONE` → valor `null`; `FIXED` → `> 0` y
`≤ 9.999.999.999,99`; `PERCENT_VALUE` → `> 0`, `≤ 100` y hasta 4 decimales. Mensajes: «La plantilla
de costo estimado «Importe fijo» requiere un valor (estimateDefaultValue mayor a 0).»; «…«% del valor
de la mercadería» requiere un porcentaje (estimateDefaultValue mayor a 0 y hasta 100).»; «La
plantilla de costo estimado tiene un valor no numérico.»; «…«Importe fijo» requiere un valor mayor a 0
y hasta 9.999.999.999,99.»; «…«% del valor de la mercadería» requiere un porcentaje mayor a 0 y hasta
100.»; «…admite hasta 4 decimales.». `GET/findOne/create/update` publican `estimateDefaultMode` y
`estimateDefaultValue`.

**La plantilla no contabiliza ni crea líneas por sí sola.** Es una **precarga** que la UI ofrece con
el botón **«Agregar costos sugeridos»** en la recepción (`receipt-estimated-suggest`) y en el Pedido
de Compra (`po-estimated-suggest`): agrega **una línea por tipo** ACTIVE con `accrualAccountId` y
plantilla ≠ `NONE` que no esté ya cargado; `FIXED` = importe fijo en la moneda del documento;
`PERCENT_VALUE` = `round((valor / 100) × subtotal de mercadería, 2)` (subtotal = Σ subtotales/neto de
líneas); descripción = nombre del tipo; método = `defaultAllocationMethod`; el usuario puede editar o
quitar antes de guardar. Si no hay plantilla, el botón queda deshabilitado con hint
(`receipt-estimated-suggest-hint` / `po-estimated-suggest-hint`); si no hay subtotal > 0, los tipos
`PERCENT_VALUE` se omiten con aviso (no se agrega una línea en 0). El backend no calcula plantillas.
**CSV del maestro:** no transporta ni la plantilla ni la variación; conserva lo existente y los
códigos nuevos nacen `NONE`/`null`.

**UI de tipos:** campo **«Plantilla de costo estimado»** (`data-testid="landed-cost-type-estimate-mode"`,
opciones `NONE`/`FIXED`/`PERCENT_VALUE`), valor `landed-cost-type-estimate-value` visible solo si el
modo no es `NONE` (etiqueta «Importe fijo (moneda del documento)» o «% del valor de la mercadería»,
paso/validaciones por modo), ayuda `landed-cost-type-estimate-hint` («Solo precarga: no contabiliza
ni crea líneas automáticamente; el importe fijo va en moneda del documento y el % sobre el valor de
la mercadería.») y resumen en el listado (p. ej. «Fijo: 150,00» / «12 % del valor» o «—»).

#### 10.11.5 Pedido de Compra: costos estimados planificados y copia a la recepción

**Contrato del pedido (aditivo).** `estimatedCosts?: PurchaseOrderEstimatedCostDto[]` en
`CreatePurchaseOrderFromQuotationDto` (la hereda `CreatePurchaseOrderFromDraftDto`),
`CreatePurchaseOrderManualDto`, `CreatePurchaseOrderFromMultiQuotationDto` y `UpdatePurchaseOrderDto`:
`{ lineNum?: number; expenseTypeId: number; description?: string (≤ 500); amount: number (> 0, en la
moneda del documento); allocationMethod?: string }`, cota **50** (`MAX_PURCHASE_ORDER_ESTIMATED_COSTS`),
validación anidada. **El pedido no contabiliza ni valoriza stock**: solo persiste la planificación
(no crea PDE, ni `StockMovement`, ni asiento, ni toca `PurchaseReceiptEstimatedCost`).

**Helper** `src/purchase-orders/purchase-order-estimated-costs.helper.ts` (`normalize…`,
`resolve…`, `persist…`, `replace…`): el tipo debe existir en el tenant, estar **ACTIVE** y tener
`accrualAccountId` (si no → 400 accionable: «El tipo de gasto <code> — <name> no tiene cuenta de
provisión de costos estimados configurada; configúrela en Tipos de gasto de importación o quite el
costo estimado.»); `amount` > 0; método válido; `amountBase = roundMoney(toBaseCurrency(amount, PO.exchangeRate ?? 1))`; `currency` del PO; `allocationMethod` cae al default del tipo; `lineNum` cae al
índice; `description` trim→`null`. En `create` (manual/from-draft/from-multi-quotation) se persiste
con `createMany` tras la cabecera, en la misma tx; en `update` **si `estimatedCosts !== undefined`
reemplaza** las filas (borra y crea), si `undefined` las conserva. `findOne` y `GET :id/draft`
incluyen `estimatedCosts` con `expenseType { id, code, name, accrualAccountId }` ordenadas
`lineNum, id`; `findAll` no.

**Copia a la recepción.** `GET /purchase-orders/:id/draft` devuelve `estimatedCosts` del pedido;
`POST /purchase-receipts/draft/multi-order` agrega los `estimatedCosts` agregados de los pedidos
(con `purchaseOrderId`/`purchaseOrderCode` opcionales por línea). En `createFromOrder` y
`createFromMultiOrder`: si `dto.estimatedCosts === undefined` (no vino la clave) se **copian** los
costos estimados de los PO de origen a `PurchaseReceiptEstimatedCost`; si `dto.estimatedCosts` es
array (incluido `[]`) se usa **exactamente** lo enviado (la UI hidrata desde el draft y lo envía
explícito). Conversión (`buildCopiedReceiptEstimatedCosts`,
`src/purchase-receipts/purchase-receipt-estimated-costs-copy.helper.ts`): **misma moneda** → mismo
`amount`; **moneda distinta** → `amount = roundMoney(toDocumentCurrency(amountBase del PO, tasa de la
recepción))` (la recepción recalcula su `amountBase` con su TC); `lineNum` se renumera `0..n-1`;
se conservan `allocationMethod` y `description`. **No** se copia en `from-multi-quotation` ni
`from-multi-reserve-invoice` (solo pedidos). No se copia dos veces: la recepción creada ya no vuelve
a leer el PO. La validación de tipos (ACTIVE + provisión) la hace `resolveReceiptEstimatedCosts` al
crear la recepción (400 atómico si un tipo del pedido ya no sirve).

**UI del pedido** (`purchase-orders-form`, sección **«Costos estimados de importación»**,
`po-estimated-costs`): visible en creación/edición (`OPEN`) y en solo lectura
(`po-estimated-readonly`) en pedidos cerrados/anulados; ayuda `po-estimated-hint` («Planificación:
no contabiliza ni valoriza stock; se copia como borrador editable a la recepción del pedido.»);
botón `po-estimated-suggest` («Agregar costos sugeridos»), `po-estimated-add` («+ Agregar costo
estimado»), filas `po-estimated-row-<i>` con tipo (`po-estimated-type-<i>`), descripción
(`-description-<i>`, ≤ 500), importe (`-amount-<i>`, > 0, moneda del documento), método
(`-method-<i>`), quitar (`-remove-<i>`), total (`po-estimated-total`), vacío
(`po-estimated-empty` + `po-estimated-config-link` → `/landed-cost-types`), hint de sugeridos
(`po-estimated-suggest-hint`). El payload `estimatedCosts` viaja en **todos** los caminos de alta
(manual, desde cotización/draft, multi-cotización) y en el **PATCH** si el pedido es editable; no se
envía en estados no editables. **Recepción:** `loadDraft`/`loadDraftMultiOrder` hidratan
`estimatedCosts` del draft como líneas editables (reemplaza el FormArray, no duplica; omite con
aviso tipos que ya no son elegibles o importes ≤ 0; espera al catálogo de tipos). Guardar la
recepción ya copia/envía la colección al backend.

#### 10.11.6 `apply-estimate`: PDE estimado manual desde un DRAFT (recepción o FCP directa)

**Endpoint:** `POST /landed-costs/:id/apply-estimate` (`@RequirePermission('landed-costs', 'edit')`,
igual que `:id/apply`), llama `landedCosts.applyEstimate(id, userId, tenantId)` (una transacción;
`applyEstimateWithinTx` usa solo el `tx`). Aplica un **DRAFT** como **PDE estimado**.

**Requisitos y validaciones (400 accionable):**

- documento **`DRAFT`**, no estimado (`isEstimate=true` → «…ya es un costo estimado: no se puede
  volver a aplicar como estimado.»; estado distinto → «Solo se puede aplicar como costo estimado un
  Precio de Entrega en borrador (estado actual: <ESTADO>).»);
- **origen válido**: exactamente una **recepción** o una **FCP directa** (el mismo que exige `apply`;
  si no: «No se puede aplicar el Precio de Entrega como estimado: el documento no tiene un origen
  válido (recepción o Factura de Compra directa).»); la elegibilidad de la recepción/FCP la revalida
  `applyWithinTx` en la misma tx;
- **gastos e ítems** no vacíos («…no tiene gastos…» / «…no tiene líneas de costo…»);
- **sin otro estimado vigente** (`isEstimate=true, status=APPLIED`) del mismo origen → 400 «El origen
  del Precio de Entrega ya tiene un costo estimado vigente (<CODE>): no se puede aplicar otro
  estimado sobre el mismo origen.»;
- cada gasto con **`expenseTypeId`** no nulo, tipo **ACTIVE** del tenant, con **`accrualAccountId`**
  y sin choques con gasto/clearing; y **sin traza a factura real** (`purchaseInvoiceId` o
  `purchaseInvoiceItemId` no nulos → 400 «La línea de gasto <N> está trazada a una factura real
  (<ref>): un estimado no puede estar vinculado a una factura real. Quite la traza de la línea o use
  el flujo normal de Precio de Entrega.»);
- **política de variación homogénea** (todos con `varianceAccountId` → `varianceMode=true`; ninguno
  → `false`; mezcla → 400 de §10.11.3), más la revalidación de cuentas de provisión/variación
  (activas, de detalle, no bloqueadas, LIABILITY / EXPENSE|COST, relaciones cruzadas);
- **forzar** en cada gasto: `accountId = type.accrualAccountId`, `varianceAccountId = type.varianceAccountId ?? null`
  (los importes NO se tocan; `amountBase` ya está persistido); documento: `isEstimate=true`,
  `varianceMode`, `estimateId=null`, `varianceTotal=0`, `settled*=null`; llama a `applyWithinTx` en
  la **misma tx** → `APPLIED` + `isEstimate`, asiento **Dr Inventario/COGS · Cr Provisión**, stock/
  valoración con el estimado.

**Flujo FCP directa (manual).** En la FCP directa: **Copiar a → Precio de Entrega**, en el DRAFT
**agregar gastos estimados manuales** (sin traza a facturas reales; no usar «Cargar gastos del
proyecto» con gastos trazados) y pulsar **«Aplicar estimado»**. El botón del formulario PDE
(`data-testid="pde-apply-estimate"`, texto «Aplicar estimado» / «Aplicando estimado...», visible en
DRAFT editable, deshabilitado sin gastos o con acción en vuelo; confirmación
`confirm.askWithReason`/ask y toast/recarga) está acompañado por la ayuda `pde-estimate-help`
(«Aplicar estimado. Devenga Dr Inventario / Cr Provisión con las cuentas de provisión de los tipos (no
usa las cuentas de gasto capturadas). Agregue gastos estimados manuales, sin traer líneas de
facturas reales; luego aplique el PDE final con los costos reales. *FCP directa:* «Copiar a → Precio
de Entrega», agregue los gastos estimados a mano (no use «Cargar gastos del proyecto») y pulse
«Aplicar estimado».»; avisa si hay gastos trazados: «Hay gastos trazados a facturas reales: el
backend rechazará «Aplicar estimado»; quítelos o use «Aplicar costo»»).

**Auto-settle generalizado** (`applyWithinTx`, para el final `!doc.isEstimate`): busca el estimado
`APPLIED` del **mismo origen** — por `purchaseReceiptId` si el final es de recepción, o por
`purchaseInvoiceId` si es de FCP directa. Si existe: si `estimate.varianceMode` → camino modo
variación (§10.11.3); si no → cancela el estimado (`cancelWithinTx`, motivo `Reemplazado por el PDE
final <CODE>`, día del final) y sigue el apply real. Para FCP directa el apply real ya actualiza
ítems/costos de la factura (T1209); cancelar el estimado restaura los costos de la factura (T1216).
Un `apply` normal sobre un DRAFT con gastos de tipo con provisión **no cambia**: sigue usando la
cuenta capturada/determinada. El estimado manual **no** queda DRAFT: `apply-estimate` lo aplica en la
misma tx.

#### 10.11.7 Reporte de provisiones: filtros UI, origen FCP, CSV e historial estimado vs real

**Endpoint:** `GET /reports/landed-cost-provisions` (`reports:view`; solo lectura). **Filtros** (`from`,
`to`, `branchId`, `expenseTypeId`, `projectId`; días del tenant `AAAA-MM-DD`; `from`/`to` filtran
**`LandedCost.postingDate`**): los cinco acotan **ambas partes**: en `provisions` sobre el estimado,
en `settled[]` sobre el **PDE final**; `expenseTypeId` restringe pendientes a estimados con una
línea del tipo **y limita las líneas publicadas** a ese tipo; en `settled[]` incluye finales cuyo
**estimado o final** tenga una línea de ese tipo. Enteros ≥ 1 → 400 del DTO; fecha inválida → 400.

**Pendientes (`provisions[]`):** universo `{ tenantId, isEstimate: true, status: APPLIED }` + filtros
(los `SETTLED`/`CANCELLED` y los reales no cuentan). Cada fila: igual que T1216 **más**
`varianceMode: boolean` y origen FCP directa `purchaseInvoiceId`/`purchaseInvoiceCode`/
`purchaseInvoiceDate` (con `receiptId/receiptCode/receiptDate` en null en ese caso). `byType[]` igual
que T1216 (cuenta real que acreditó el asiento). **Resumen ampliado:**
`summary { estimates, receipts, pendingAmountBase, settledEstimates, settledVarianceBase }`
(`settledEstimates = settled.length`; `settledVarianceBase = Σ varianceBase` de `settled[]`; puede
ser negativa). **`notes`:** 5 fijas (universo, historial, filtros, moneda base, definiciones) + la
nota de vacío **«No hay provisiones de costos estimados pendientes en el filtro.»** cuando no hay
pendientes; sin provisiones → 200 con listas vacías y resumen en 0. **Lectura completa sin `take`**
en ambas consultas (declarada `collection-caps-ok`; el filtro es la cota).

**Historial regularizado (`settled[]`):** PDE finales `{ tenantId, isEstimate:false, status:APPLIED,
estimateId not null }` con filtros de fecha/sucursal/proyecto sobre el **final** (y tipo según
arriba), orden `final.postingDate desc, final.code desc, id desc`. Cada fila:
`{ finalLandedCostId, finalCode, finalDate (día tenant), finalPostingDate (ISO), estimateId,
estimateCode, receiptId, receiptCode, receiptDate, purchaseInvoiceId?, purchaseInvoiceCode?,
projectId?, projectCode?, branchId?, supplierId?, supplierName?, currency, exchangeRate,
estimatedBase (= estimate.expenseTotalBase), actualBase (= final.expenseTotalBase), differenceBase
(= actualBase − estimatedBase), varianceBase (= final.varianceTotal), varianceMode, settledAt
(= estimate.settledAt ?? final.appliedAt) }`. Incluye **también las regularizaciones estándar**
(`varianceMode=false`, `varianceBase=0`) para comparar estimado vs real; `settledAt` cae a
`final.appliedAt` si faltara `settledAt` del estimado.

**Pantalla (`/reports/landed-cost-clearing`, sin ruta nueva):** mismos filtros que el clearing
(`from`/`to`/`branchId`) **más** `Tipo de gasto` (`data-testid="clearing-report-expense-type"`;
`GET /landed-cost-types?limit=100`, incluye inactivos para histórico) y `Proyecto`
(`data-testid="clearing-report-project"`; catálogo de proyectos); «Consultar/Actualizar» recarga
ambos informes y «Limpiar» resetea todos los filtros (incluidos tipo/proyecto); el clearing recibe
también `projectId` (su endpoint lo soporta) y `expenseTypeId` aplica solo a provisiones; fallo de
catálogo → aviso no bloqueante `clearing-report-catalog-warning` y los informes siguen cargando.
**Tarjetas:** `clearing-report-provisions-count` («PDE estimados vigentes», `estimates`),
`clearing-report-provisions-total` («Total pendiente (Bs)», `pendingAmountBase`),
`clearing-report-settled-count` («Regularizados (estimado vs real)», `settledEstimates`),
`clearing-report-settled-variance-total` («Variación P&L total (Bs)», `settledVarianceBase` con
signo). **Tabla de pendientes** `clearing-report-provisions-table`, filas
`clearing-report-provision-row-<landedCostId>` con columnas **PDE estimado · Origen · Fecha ·
Proyecto · Tipo(s) de gasto · Importe base (Bs) · Cuenta de provisión · Modo**; el origen muestra
`Recepción REC-…` o `FCP directa FCP-…`; `varianceMode=true` → badge **«Modo variación»**
(`clearing-report-provision-variance-<id>`); si no, «—». Vacío
`clearing-report-provisions-empty` («Sin provisiones de costos estimados»).

**Sección «Estimado vs real (regularizados)»** (`clearing-report-settled`), debajo de pendientes y
con su mismo estado de carga/error/reintento: ayuda (diferencia = real − estimado; la variación P&L
solo existe en modo variación), tabla `clearing-report-settled-table` con columnas **PDE final (con
fecha) · PDE estimado · Origen · Proyecto · Estimado (Bs) · Real (Bs) · Diferencia (Bs) ·
Variación P&L (Bs) · Modo · Fecha regularización**; filas
`clearing-report-settled-row-<finalLandedCostId>`, modo
`clearing-report-settled-mode-<id>` («Variación»/«Estándar»), variación con signo o «—» en estándar;
vacío `clearing-report-settled-empty` («Sin regularizaciones estimado vs real»). **CSV de
provisiones** (propio; el CSV del clearing queda intacto): botón
`clearing-report-provisions-export-csv` («Exportar CSV», deshabilitado si no hay pendientes ni
regularizados o durante carga/error), archivo
`provisiones-costos-importacion-<from>-<to>.csv` (BOM UTF-8, `;`, `\r\n`; escape propio de comas,
`;`, comillas y saltos), con bloque **«Provisiones pendientes de costos estimados»** (PDE; Origen;
Fecha; Proyecto; Tipos; Importe base; Cuenta de provisión; Modo variación Sí/No) y bloque
**«Regularizados — estimado vs real»** (PDE final; PDE estimado; Origen; Fecha final; Proyecto;
Estimado base; Real base; Diferencia base; Variación P&L; Modo; variación 0 en estándar).

#### 10.11.8 F4 con variación y UI de tipos, recepción, PO y PDE

**F4 «Importación por proyecto»** (`purchase-import-report.service.ts` + componente): agrega
`varianceTotal` por PDE (`pdes[].varianceTotal`), por proyecto y en `summary`; los PDE normales = 0;
el PDE final en modo variación lleva `capitalizedTotal`/`cogsTotal` del estimado, `expenseTotalBase`
real y `varianceTotal = actualBase − estimateBase` (puede ser negativo). **Identidad actualizada:**
`expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal` (notas, tarjeta, columna y CSV).
UI: tarjeta `purchase-import-card-variance` («Variación P&L (regularización)», con signo), columna
**«Variación P&L (Bs)»** en la tabla de proyectos y en los PDE (`purchase-import-pde-variance`), y
en el CSV (resumen, proyectos, PDE y una línea de identidad en las notas). Sigue excluyendo
`isEstimate=true` (los `SETTLED` también quedan fuera del costeo aplicado); no genera asientos ni G2.

**UI de tipos:** campo de cuenta de variación + plantilla (§10.11.3–§10.11.4); listado con
«Cuenta de variación P&L» y resumen de plantilla.

**UI de recepción:** además de lo de T1216, botón «Agregar costos sugeridos» (§10.11.4) e
hidratación editable de `estimatedCosts` del borrador de PO / multi-pedido (§10.11.5); la recepción
guardada sigue siendo solo lectura.

**UI de PDE:** botón **«Aplicar estimado»** y ayuda (§10.11.6); etiqueta **«Estimado regularizado»**
para `SETTLED` (sin acción de anular), chip «Estimado anulado» para `CANCELLED`; aviso y total de
variación en el final `varianceMode`; la lista muestra la columna «Variación P&L (Bs)» y el final en
modo variación ofrece Anular con mensaje («Se reversará el asiento de la regularización en modo
variación (sin tocar stock ni la factura); el inventario queda al estimado y el PDE estimado vuelve
a quedar vigente como «Estimado». Indique el motivo.»). Anular un final en modo variación y recargar
devuelve el estimado a «Estimado» (`APPLIED`).

#### 10.11.9 Evidencia, pruebas, gates y cierre (T1217)

> **Medido en árbol (2026-12-21; logs en `%TEMP%\purchase-audit-fase2\`):**
>
> - **Backend — core (`be-core-t1217`):** E2E nuevos `test/landed-cost-estimates-variance.e2e-spec.ts`
>   **6/6 PASS** (suite 105,761 s; `be-t1217-core-e2e-2.log`: modo variación estimado 150 → real 180,
>   asiento único Dr Provisión/Dr Variación/Cr reales, inventario al estimado, estimado `SETTLED`,
>   `settledByLandedCostId`, reversión al anular el final, real menor, 400 de política mixta, 400 al
>   anular `SETTLED`), `test/landed-cost-apply-estimate.e2e-spec.ts` **5/5 PASS** (77,192 s;
>   `be-t1217-core-e2e-3.log`: aplicar DRAFT de recepción y de **FCP directa**, auto-settle por
>   `purchaseInvoiceId`, rechazo de gastos trazados, un solo estimado por origen, 400 de tipo sin
>   provisión), y regresión `test/landed-cost-estimates.e2e-spec.ts` **7/7 PASS** (54,377 s; jest
>   55,948 s; `be-t1217-core-e2e-4.log`). Unit focal final **7 suites / 160 tests PASS**
>   (`be-t1217-core-unit-final.log`: `landed-costs.service.spec.ts`,
>   `purchase-import-report.service.spec.ts`, `landed-cost-types.service.spec.ts`,
>   `landed-cost-estimate-template.util.spec.ts`, `landed-cost.journal-builder.spec.ts`,
>   `landed-cost-provisions-report.service.spec.ts`, `landed-cost-variance.util.spec.ts`); suite
>   unitaria **completa 438 suites / 6.141 tests PASS** (155,659 s; `be-t1217-core-unit-full.log`). La
>   primera corrida (`be-t1217-core-e2e-variance-1.log`) fue 5/6 y las corridas `e2e-2`/`e2e-3`
>   fallaron una suite cada una por **expectativas del test** (campos nuevos `settled`/`summary` y
>   mocks), no por defecto de producto; corregidas. `build` 0, `typecheck:all` 0
>   (`be-t1217-core-build-final2.log`, `be-t1217-core-typecheck-all-2.log`), `lint:ci` 0/0 y
>   `gate:rapido` **7/7** (94 s; `be-t1217-core-gate-rapido.log`); auditorías verdes (`money` 0,
>   `non-null` 1093, `explicit-any` 1, `collection-caps` 0, `census:inmemory` 0 movibles [base 107,
>   hoy 109], `census:bulk` 282/0, `branch-required`, `derived-invariants` diana **86**
>   `sinDeclarar=0` con baseline sin cambios y solo 3 citas reancladas (`be-t1217-core-derived-final.log`),
>   `spec-clock`, `single-engine`, `fixtures`, `suppressions`, `date-class` 0 hallazgos,
>   `day-helpers`, `tenant-isolation`, `detectors`, `security-headers`, `exit-codes`). **Preexistente
>   y fuera de T1217 (no forma parte del pre-push):** `audit:copiar-a:check` falla en
>   `src/sales-orders/sales-orders.service.ts:2749` (`toOptionalInputJson(lr.customFields)`), archivo
>   sin diff en el árbol; no se tocó.
> - **Backend — Pedido de Compra (`be-po-t1217`):** E2E `test/purchase-order-estimates.e2e-spec.ts`
>   **10/10 PASS** (suite 102,164 s; jest 105,798 s; `be-t1217-po-e2e-2.log`: PO manual/draft/multi
>   con 2 líneas estimadas → GET/draft; update reemplaza/omite; recepción from-order y
>   from-multi-order copia del PO y devenga; `estimatedCosts: []` no copia; tipo sin provisión → 400;
>   crear el PO no contabiliza ni mueve stock), regresión T1216
>   `test/purchase-receipt-estimated-costs.e2e-spec.ts` **8/8** (`be-t1217-po-e2e-t1216-regression-1.log`),
>   `purchase-flow` + `document-copy-purchases` **2 suites / 31 tests** (180,543 s;
>   `be-t1217-po-e2e-purchase-regression-1.log`). Unit nuevos **3 suites / 28 tests**
>   (`be-t1217-po-unit-new-1.log`: `purchase-order-estimated-costs.helper.spec.ts`,
>   `purchase-order-estimated-cost.dto.spec.ts`,
>   `purchase-receipt-estimated-costs-copy.helper.spec.ts`); `purchase-receipts.service.spec.ts`
>   **7/7** tras ajustar el mock (`be-t1217-po-unit-receipts-2.log`); `build`/`typecheck:all`/
>   `lint:ci` 0/0; auditorías verdes (`derived-invariants`, `money`, `non-null` 1093, `explicit-any`
>   1, `collection-caps` 0, `census:bulk` 282/0, `census:inmemory`, `branch-required`, `date-class`,
>   `detectors`, `exit-codes`, `security-headers`, `single-engine`, `fixtures`, `suppressions`,
>   `spec-clock`, `day-helpers`, `tenant-isolation`). **Preexistente y fuera de T1217:** `audit:copiar-a:check`
>   falla en `src/sales-orders/sales-orders.service.ts:2749` (archivo sin diff; no está en el pre-push;
>   no se tocó).
> - **Frontend (`fe-config-receipt-t1217`, `fe-po-t1217`, `fe-pde-f4-t1217`, `fe-report-t1217`):**
>   Karma focal: config+receipt **124 SUCCESS** (`fe-t1217-config-karma.log`; `landed-cost-types`
>   form 25 + list 18; receipt form 64 + estimated-costs 27), PO **54 SUCCESS**
>   (`fe-t1217-po-karma-purchase-orders-2.log`: 24 nuevos + 30; spec estimados 22/22 en
>   `fe-t1217-po-karma-estimated-3.log`), PDE `landed-costs/**` **113/113**
>   (`fe-t1217-pde-karma-landed-costs.log`) y F4 **24/24** (`fe-t1217-pde-karma-reports.log`),
>   reporte componente+util **40** (`fe-t1217-report-karma-focused.log`) y `reports/**` **137/137**
>   (`fe-t1217-report-karma-reports.log`); `tsc` app/spec 0, `eslint` 0/0, `audit:ci` verde,
>   `format:check:touched` OK 33 archivos; **`ng build` AOT OK** (`root-fe-build-t1217.log`);
>   **bundle ARRANQUE 158,6 kB** (techo 163) · **TOTAL 2361,8 kB** (techo **2375**, subido por root
>   de 2360 a 2375 con razón escrita en `scripts/audit-bundle-budget.mjs`: T1217 +11,3 kB vs 2350,5,
>   sin dependencia nueva, arranque sin cambio; `root-fe-bundle-t1217.log`, `audit:bundle:check`
>   verde, 453 ficheros JS).
> - **Migración:** `20261221210000_t1217_estimate_completion` aplicada a **`erp_db`** (**140**) y a
>   **`erp_test`** vía `prepare-test-db` (**140**). UAT `erp_uat2` y on-prem: pendientes root
>   (versiones b.42/b.43).
> - **Cierre root (verificado):** pre-push BE **438 suites / 6.141 tests PASS** (174,43 s; `root-be-push-t1217.log`; 21 auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** (2m54 s; `root-fe-push-t1217.log`) + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `audit:bundle:check` verde; 453 ficheros JS) + `audit:ci` y `smoke:routes` verdes (AOT build OK); UAT `erp_uat2` con migración **140 finalizadas / 141 filas** (1 `rolled_back` histórica) y smoke de lectura: `GET /landed-cost-types` total=0, `GET /reports/landed-cost-provisions` 200 con summary `{estimates:0,receipts:0,pendingAmountBase:0,settledEstimates:0,settledVarianceBase:0}`, `settled=[]`, 6 notas; `from` inválida → 400, sin token → 401, `POST /landed-costs/999999/apply-estimate` → 404 con token (ruta viva) y 403 sin token; F4 con `varianceTotal=0` y 1 proyecto; API :3000 pid 27100 y FE :4200 pid 6068 sanos; sin mutar datos; on-prem demo **b.42** (:4300, 629 s; `SaleInvoice=1`; migración **140/140**; 3 tipos con `varianceAccountId=null`/`estimateDefaultMode=NONE`; provisiones 200 con summary ampliado, `settled=[]`, 6 notas; F4 `varianceTotal=0`, 0 proyectos, 7 notas; `apply-estimate` 404; health 200; columnas/tabla verificadas) y TLS **b.43** (:8443, 97 s; `SaleInvoice=2`; migración 140/140; health 200 y cabeceras TLS; sin smoke autenticado: credenciales default no válidas), `ci:local` **13 pasos en verde** (ver `root-push-t1217.log`); BE `ab6ab8d8` (impl. `4ac71371`; origin = deploy), FE `027954c6` (impl. `db2021e2`; origin); nota: `format:check:touched` en FE solo marca el `CHANGELOG.md` histórico (no corre en pre-push; entradas T1217 formateadas) y `audit:copiar-a:check` sigue rojo preexistente en `sales-orders.service.ts:2749` (fuera del pre-push; archivo sin diff).. **Hashes:** backend
>   `ab6ab8d8` (impl. `4ac71371`), frontend `027954c6` (impl. `db2021e2`), raíz `PENDIENTE_HASH_ROOT`.
> - **Documentación/cifras:** `audit:agents-figures` **30/30 VERDE** tras actualizar
>   `date-class-apariciones` **1754 → 1765** (`npm run audit:date-class:check`: 1765 apariciones,
>   1523 ambiguos, 0 hallazgos), `eslint-disable-generados` y `comentario-generados-207` **236 → 237**
>   (Prisma regenerado por `PurchaseOrderEstimatedCost`), y el número del comentario en
>   `backend-erp/scripts/audit-explicit-any.mjs:27` (autorizado por lead; solo el número).

#### 10.11.10 Límites propios de T1217

Los límites **vigentes** están consolidados en **§10.10**. Los propios de este incremento:

1. **Política mixta:** no se admite; el estimado se rechaza con 400 (§10.11.3). No hay variación por
   línea ni dos asientos de variación en un mismo estimado.
2. **Modo variación deja inventario/COGS al estimado** y la diferencia en resultado; no hay G2
   automática ni revalorización de existencia posterior (si se necesita, G2 manual).
3. **Sin IVA/tributos estimados** ni diferencia de cambio estimada.
4. **G2 automática** sigue manual; **sin Playwright nuevo** de T1217 (Karma + AOT + E2E backend).
5. **Reporte:** sin paginación (el filtro es la cota); moneda base; sin CSV de F4 con detalle de
   todos los proyectos (el CSV de F4 incluye el proyecto seleccionado, como antes); en `settled[]`
   el filtro por tipo no recorta las líneas del final; no hay enlace al asiento.
6. **CSV del maestro** no transporta cuentas (`accrualAccountId`, `varianceAccountId`) ni plantilla.
7. **`apply-estimate`:** solo DRAFT con origen recepción xor FCP directa, con gastos e ítems, sin
   gastos trazados a factura real; un solo estimado vigente por origen; en modo variación el final
   solo puede traer tipos ya estimados.
8. **Período contable del PDE final** cerrado → 409 y rollback total (el estimado conserva su estado
   previo; no se escribe `estimateId`); reabra/ajuste fecha y reintente.
9. **Cierre UAT/on-prem/pre-push/`ci:local`:** verificado por root; ver `AUDIT.md` **T1217**.

---

## 11. Enlaces

- Auditoría T1212: `%TEMP%\purchase-audit-fase2\audit-acct-report.md` §3 (E1/E2/E4) y §6 (P1).
- Matriz de fuentes y estado E1–E17/C1–C8:
  [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) **§9–§10**.
- Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.f**
  (T1213), **§7.g** (T1214), **§7.h** (T1215; incluye el informe y el hardening), **§7.i** (T1216;
  provisión estimada, PDE estimado/final, reporte de provisiones) y **§7.j** (T1217; variación P&L,
  `SETTLED`, `apply-estimate`, F4 con variación, reporte con historial/CSV).
- Manuales: [`03-contabilidad-e-impuestos.md`](../user-manual/03-contabilidad-e-impuestos.md)
  §2.3–2.8; [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md)
  §2.4/§3/§5.7/§6; [`07-compras.md`](../user-manual/07-compras.md) §9.6/§9.7/§10/§13/§14.
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §4–§5;
  [`matriz-flujos.md`](matriz-flujos.md) §7.10–§7.14.
- Configuración:
  [`guia-implementacion-configuracion.md`](../guides/guia-implementacion-configuracion.md)
  A.5.5–A.5.7, Checklist A y Anexo B.
- Ledger: [`AUDIT.md`](../../AUDIT.md) **T1213**, **T1214**, **T1215**, **T1216** y **T1217**;
  CHANGELOG backend **#122** (T1213), frontend **#137** (T1213), backend **#123** (T1214), backend
  **#124** y frontend **#138** (T1215), backend **#125** y frontend **#139** (T1216), backend
  **#126** y frontend **#140** (T1217). Hashes/cierre root: `ab6ab8d8` (BE; impl. `4ac71371`),
  `027954c6` (FE; impl. `db2021e2`), `PENDIENTE_HASH_ROOT` (raíz); cierre verificado (ver `AUDIT.md` **T1217**).
- Planes que continúan aquí: [`plan-importacion-f3.md`](plan-importacion-f3.md) §20,
  [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) §10,
  [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §13.12 (nota breve en cada uno).
